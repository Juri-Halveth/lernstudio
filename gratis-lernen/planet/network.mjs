import { angle, latlon, C, R, RHINE, FRA, swarm, station, look, version } from "./orbit.mjs";
import { track, link } from "./radio.mjs";
export const arcKm = (a, b) => (angle(latlon(...a), latlon(...b)) * Math.PI * R) / 180;
export const fiberMs = (km, n = 1.47) => (km * n * 1000) / C;
export function resolve({ af = 4, cache = false, status = "OK", locations = [] } = {}) {
  if (![4, 6].includes(af) || !["OK", "NXDOMAIN", "TIMEOUT"].includes(status)) throw Error("DNS");
  const stages = cache
    ? ["stub", "cache"]
    : status === "TIMEOUT"
      ? ["stub", "resolver"]
      : ["stub", "resolver", ".", "TLD", "authority"];
  return {
    af,
    stages,
    status,
    resolved: status === "OK",
    instance: "UNKNOWN",
    locations,
    realHops: null,
  };
}
export function edge(from, to, budget, options = {}) {
  const q = { start: 0, end: 1000, queued: 0, buffer: 65536, loss: 0, ...options };
  const valid =
    budget?.ok === true &&
    budget.margin >= 0 &&
    budget.delayMs > 0 &&
    budget.params?.bps > 0 &&
    [budget.delayMs, budget.margin, budget.params.bps, ...Object.values(q)].every(Number.isFinite) &&
    q.end > q.start &&
    q.queued >= 0 &&
    q.buffer >= 0 &&
    q.loss >= 0 &&
    q.loss <= 1;
  return {
    id: from + ">" + to + "@" + q.start,
    from,
    to,
    budget,
    ...q,
    ok: !!valid,
    quality: budget ? "SIMULATED" : "UNKNOWN",
    freshness: budget ? "FRESH" : "UNAVAILABLE",
    source: "RF / " + version,
  };
}
// Time-dependent Dijkstra on FIFO contacts. Times in ms, queue in bytes.
// A single packet can wait at an intermediate vertex in contact-plan mode.
export function route(edges, from, to, { now = 0, size = 16, ttl = 10000, wait = false } = {}) {
  if (
    !Number.isSafeInteger(size) ||
    size <= 0 ||
    !Number.isFinite(now) ||
    !Number.isFinite(ttl) ||
    ttl < 0 ||
    from === to
  )
    throw RangeError("packet");
  const best = new Map([[from, { at: now, legs: [] }]]),
    seen = new Set();
  while (true) {
    const next = [...best].filter(([k]) => !seen.has(k)).sort((a, b) => a[1].at - b[1].at)[0];
    if (!next) return null;
    const [id, { at, legs }] = next;
    if (id === to) return { arrival: at, legs };
    seen.add(id);
    for (const e of edges) {
      if (
        !e.ok ||
        e.from !== id ||
        e.quality !== "SIMULATED" ||
        e.freshness !== "FRESH" ||
        e.loss >= 1 ||
        e.queued + size > e.buffer ||
        (!wait && e.start > now)
      )
        continue;
      const tx = Math.max(e.start, at),
        cost = e.budget.delayMs + (8000 * (size + e.queued)) / e.budget.params.bps;
      const arrival = tx + cost;
      if (
        !Number.isFinite(arrival) ||
        arrival > e.end ||
        arrival > now + ttl ||
        arrival >= (best.get(e.to)?.at ?? Infinity)
      )
        continue;
      best.set(e.to, {
        at: arrival,
        legs: [
          ...legs,
          { id: e.id, from: id, to: e.to, tx, wait: tx - at, cost, arrival, loss: e.loss },
        ],
      });
    }
  }
}
export function handover(
  prev,
  links,
  now,
  { minHold = 8000, hysteresis = 3, delay = 500, dual = false } = {},
) {
  const candidates = links
    .filter((x) => x.ok && x.margin >= 0 && x.ready === true)
    .sort((a, b) => b.margin - a.margin);
  const old = candidates.find((x) => x.id === prev.id),
    first = candidates[0];
  if (!first) return { id: null, since: now };
  if (prev.pending) {
    const next = candidates.find((x) => x.id === prev.pending);
    if (next && now >= prev.readyAt) return { id: next.id, since: now };
    if (next)
      return {
        ...prev,
        id:
          old && dual && old.terminal && next.terminal && old.terminal !== next.terminal ? old.id : null,
      };
  }
  if (
    old &&
    (first.id === old.id || now - prev.since < minHold || first.margin <= old.margin + hysteresis)
  )
    return { id: old.id, since: prev.since };
  const keep = dual && old?.terminal && first.terminal && old.terminal !== first.terminal;
  return { id: keep ? old.id : null, since: prev.since ?? now, pending: first.id, readyAt: now + delay };
}
export function canonical(v) {
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (v !== null && typeof v === "object")
    return (
      "{" +
      Object.keys(v)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + canonical(v[k]))
        .join(",") +
      "}"
    );
  if (
    (v !== null && !["number", "boolean", "string"].includes(typeof v)) ||
    (typeof v === "number" && !Number.isFinite(v))
  )
    throw Error("not JSON");
  return JSON.stringify(v);
}
export async function digest(data) {
  const bytes = data instanceof Uint8Array ? data : new TextEncoder().encode(canonical(data));
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
export async function transmit(
  edges,
  from,
  to,
  { id, body, now = 0, ttl = 10000, seed = 17, retries = 1, wait = false },
) {
  const bytes = new TextEncoder().encode(body);
  if (
    !id ||
    typeof body !== "string" ||
    !Number.isSafeInteger(retries) ||
    retries < 0 ||
    retries > 8 ||
    !Number.isSafeInteger(seed)
  )
    throw Error("packet");
  const hash = await digest(bytes);
  const packet = { id, body, hash, size: bytes.length, now, ttl, seed, path: [], retries: 0 };
  let start = now,
    vertex = from;
  while (start < now + ttl) {
    const plan = route(edges, vertex, to, {
      now: start,
      size: bytes.length,
      ttl: now + ttl - start,
      wait,
    });
    if (!plan) break;
    for (const leg of plan.legs) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const lost = seed / 4294967296 < leg.loss;
      packet.path.push({ ...leg, lost });
      start = leg.arrival;
      if (lost) {
        if (packet.retries >= retries) return { ...packet, status: "LOST" };
        packet.retries++;
        break;
      }
      vertex = leg.to;
      if (vertex === to)
        return { ...packet, at: start, receivedHash: await digest(bytes.slice()), status: "DELIVERED" };
    }
  }
  return {
    ...packet,
    at: vertex,
    status: start >= now + ttl || wait ? "EXPIRED" : "HOLD",
    deadline: now + ttl,
  };
}
// Two independent ground drives and two ideal, independent satellite feeds.
// Pre-roll in 0.1 s increments. The model assumes a fixed one-second contact.
export function demo({
  rain = 0,
  freq = 30,
  offset = 0,
  offsetB = 0,
  queue = 0,
  tec = 20,
  t = 0,
  lag = 0,
  down = 20,
  cloud = 0,
  water = 5,
  pol = 0,
} = {}) {
  const g = [station(RHINE), station(FRA)],
    sat = swarm(t)[0],
    previous = swarm(t - 1)[0];
  const drives = [
    { az: 0, el: 60 },
    { az: 0, el: 60 },
  ];
  for (let k = 200; k >= 0; k--) {
    const s = swarm(t - k / 10)[0];
    g.forEach((v, j) => (drives[j] = track(drives[j], look(s, v), 0.1)));
  }
  const views = g.map((v, j) => ({
    ...look(sat, v),
    previousRate: look(previous, v).rate,
    drive: drives[j],
  }));
  const budgets = views.map((v, j) =>
    link(j ? "down" : "up", v, {
      freq: j ? down : freq,
      offset: v.drive.error + Math.abs(j ? offsetB : offset),
      rain,
      cloud,
      water,
      pol,
      vtec: tec,
    }),
  );
  const edges = [
    edge("A", sat.id, budgets[0], { queued: queue, start: lag, end: lag + 1000 }),
    edge(sat.id, "B", budgets[1], { start: lag, end: lag + 1000 }),
  ];
  return { sat, views, edges, budgets, km: arcKm(RHINE, FRA), fiberMs: fiberMs(arcKm(RHINE, FRA)) };
}
export async function receipt(prior, input, result, meta) {
  const inputHash = await digest(input);
  const context = { ...meta, version, inputHash };
  const data = {
    seq: prior.length,
    previous: prior.at(-1)?.hash ?? null,
    ...context,
    stateRef: { ...context },
    input,
    result,
    links: (result.edges ?? []).map((e) => ({
      ...context,
      ...e,
      source: context.source,
      model: e.source,
      dataFreshness: context.freshness,
    })),
  };
  return { ...data, hash: await digest(data) };
}
export async function verify(rows) {
  if (!Array.isArray(rows)) return false;
  for (let i = 0; i < rows.length; i++) {
    const { hash, ...data } = rows[i];
    if (
      data.seq !== i ||
      data.previous !== (rows[i - 1]?.hash ?? null) ||
      hash !== (await digest(data)) ||
      data.inputHash !== (await digest(data.input))
    )
      return false;
  }
  return true;
}

// Illustrative policies only, RFC 6996 private ASNs and RFC 5737 TEST-NET-1.
export function bgpLesson(localPreference = 100, withdraw = false) {
  if (![80, 100, 120].includes(localPreference) || typeof withdraw !== "boolean") throw Error("policy");
  const offers = [
    { path: [64513, 64516], preference: 100 },
    { path: [64514, 64515, 64516], preference: localPreference },
  ];
  const available = withdraw ? offers.slice(1) : offers;
  const [chosen] = available
    .slice()
    .sort((a, b) => b.preference - a.preference || a.path.length - b.path.length);
  return {
    quality: "SIMULATED",
    prefix: "192.0.2.0/24",
    observer: 64512,
    offers,
    withdraw,
    chosen,
    physical: "UNKNOWN",
  };
}
