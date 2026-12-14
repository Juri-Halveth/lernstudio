import test from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createSocket } from "node:dgram";
import { once } from "node:events";
import {
  records,
  ARCHIVE,
  DAY,
  R,
  MU,
  station,
  height,
  ray,
  clear,
  swarm,
  look,
  RHINE,
  propagator,
  norm,
  unit,
  rotate,
  crossings,
  dist,
} from "./planet/orbit.mjs";
import { link, intersat, wrap, track, slantTEC, rfPropagation, interpolate } from "./planet/radio.mjs";
import {
  transmit,
  route,
  edge,
  handover,
  digest,
  resolve,
  verify,
  receipt,
  canonical,
  demo,
} from "./planet/network.mjs";
import { sample, grids } from "./planet/earth.mjs";
import { defaults, orbitState, radioState, inspect } from "./planet/experiments.mjs";
import { normalize, freshness } from "./planet/sources.mjs";
import { collect } from "../werkzeug/planet-snapshot.mjs";
const near = (x, y, e = 1e-8) => assert.ok(Math.abs(x - y) < e, x + " vs " + y);
const read = (name) => readFile(new URL(name, import.meta.url));
test("offline SGP4 and MIT licence match lockfile install", async () => {
  for (const [target, src] of [
    ["satellite.mjs", "dist/satellite.es.js"],
    ["satellite-LICENSE.txt", "LICENSE.md"],
  ])
    assert.deepEqual(
      await read("./vendor/" + target),
      await read("../node_modules/satellite.js/" + src),
    );
});
const data = JSON.parse(await read("./planet-vectors.json"));
for (const { n, tle, vectors } of data.cases)
  test("Vallado WGS72 " + n + " position and velocity", () => {
    const [r] = records(tle),
      predict = propagator(r);
    for (const [m, x, y, z, u, v, w] of vectors) {
      const s = predict(r.epoch + m * 60000);
      near(dist(s.inertial, [x, y, z]), 0, 0.0001);
      const omega = 7.2921151467e-5;
      near(
        dist(
          rotate(
            [s.velocity[0] - omega * s.pos[1], s.velocity[1] + omega * s.pos[0], s.velocity[2]],
            -s.g,
          ),
          [u, v, w],
        ),
        0,
        1e-6,
      );
    }
  });
test("TLE, strict GP, stale epoch and no silent Kepler", () => {
  const [r] = records(ARCHIVE);
  assert.equal(records(ARCHIVE).length, 4);
  for (const x of [
    ARCHIVE.replace("9998", "9999"),
    ARCHIVE + "\nfoo",
    "[]",
    ARCHIVE + "\n" + ARCHIVE,
    ...[
      { BSTAR: null },
      { MEAN_MOTION: 19 },
      { MEAN_ELEMENT_THEORY: "X" },
      { ECCENTRICITY: -1 },
      { EPOCH: "2026-02-31T12:00:00" },
    ].map((q) => JSON.stringify({ ...sample.gp[0], ...q })),
  ])
    assert.throws(() => records(x));
  assert.throws(() => propagator(r)(r.epoch + 7 * DAY + 1));
  assert.throws(() => propagator(r, "auto"));
});
test("ideal closure and Kepler energy conservation", () => {
  const t = 2 * Math.PI * Math.sqrt((R + 1200) ** 3 / MU);
  near(dist(swarm(0)[0].inertial, swarm(t)[0].inertial), 0, 1e-7);
  const [r] = records(data.cases[3].tle),
    calc = propagator(r, "Kepler");
  const energy = (s) => s.speed ** 2 / 2 - MU / norm(s.pos);
  for (let i = 0; i < 48; i++) {
    const s = calc(r.epoch + i * 3600000);
    near(energy(s), energy(calc(r.epoch)));
    assert.ok(s.km > 0);
  }
});
test("ellipsoid, tangency, limits, symmetry and station ENU", () => {
  const a = 6378.137;
  near(height(station([90, 0, 1]).pos), 1);
  near(height(station([50.11, 8.68, 0.7]).pos), 0.7);
  near(ray([a, 10, 0], [0, -1, 0]), 10, 1e-4);
  assert.equal(ray([a + 0.01, 10, 0], [0, -1, 0]), null);
  assert.ok(clear([a, 10, 0], [a, -10, 0]));
  assert.ok(!clear([a - 0.01, 20, 0], [a - 0.01, -20, 0]));
  assert.throws(() => unit([0, 0, 0]));
  assert.throws(() => ray([1, 0, 0], [0, 0, 0]));
  const g = station(RHINE),
    s = swarm(45)[0];
  near(dist(g.pos, s.pos), dist(s.pos, g.pos));
  near(
    look(s, g).rate,
    (dist(g.pos, swarm(45.01)[0].pos) - dist(g.pos, swarm(44.99)[0].pos)) / 0.02,
    1e-5,
  );
});
test("horizon brackets converge and detect a short interior pass", () => {
  const f = (x) => 1 - ((x - 2190) / 2) ** 2;
  for (const step of [500, 250]) {
    const e = crossings(f, 0, 4000, step, 0.01);
    assert.equal(e.length, 2);
    near(e[0].ms, 2188, 0.02);
    near(e[1].ms, 2192, 0.02);
  }
  const [r] = records(JSON.stringify(sample.gp)),
    calc = propagator(r);
  const pass = (t) => look(calc(t), station(RHINE)).el;
  const e = (step) => crossings(pass, r.epoch, r.epoch + 86400000, step);
  const coarse = e(60000),
    fine = e(10000);
  assert.ok(fine.length > 0);
  assert.equal(coarse.length, fine.length);
  fine.forEach((v, i) => near(v.ms, coarse[i].ms, 20));
});
test("drive wrap, slew, end stops and dead zone", () => {
  assert.equal(wrap(360), 0);
  assert.equal(wrap(180), -180);
  assert.equal(wrap(-359), 1);
  const slow = track({ az: -179, el: 80 }, { az: 179, el: 90 }, 0.1);
  near(slow.va, -1.2);
  near(slow.ve, 1.2);
  const stop = track({ az: 270, el: 89 }, { az: 280, el: 90 }, 0.1);
  near(stop.el, 89);
  near(stop.az, 270);
  near(track({ az: 0, el: 20 }, { az: 0.01, el: 20 }, 0.1).va, 0);
});
const q = { freq: 1.57542, budget: 190, vtec: 20, rain: 0, water: 5, cloud: 0, rainH: 4, capture: 50 };
test("SI and V3 microwave controls", () => {
  const rf = (opts) => rfPropagation(90, 1200, 0, { ...q, ...opts });
  const a = rf({});
  near(a.ionoMeters, 3.24744895);
  near(a.ionoNs, 10.83232371);
  near(a.phaseAdvanceNs, -a.ionoNs);
  near(a.fspl, 157.97933523);
  near(rf({ freq: q.freq * 2 }).ionoMeters, 0.81186224);
  near(rf({ freq: 30 }).margin, 6.23212778);
  near(rf({ freq: 30, rain: 50, water: 15, cloud: 2 }).margin, -31.38306929);
  assert.ok(slantTEC(90, 400, 20) < 20);
  near(slantTEC(90, 99, 20), 0);
});
test("GloTEC four neighbours, time interpolation, missing data", () => {
  const value = (m) => interpolate(grids, ...RHINE, grids[0].time + m * 60000);
  near(value(5), (value(0) + value(10)) / 2);
  near(interpolate(grids, 48.75, 2.5, grids[0].time), grids[0].cells[0].tec);
  const bad = structuredClone(grids);
  bad[0].cells[0] = null;
  assert.equal(interpolate(bad, ...RHINE, grids[0].time), null);
  assert.equal(value(11), null);
});
const sight = { el: 90, clear: true, range: 1200, rate: -7, previousRate: -7.1 };
test("signed Doppler, tracking error, pointing, polarization and Shannon limit", () => {
  const s = link("up", sight, { freq: 12 });
  near(s.df, 280193.84, 0.01);
  assert.notEqual(s.residualHz, 0);
  near(link("down", { ...sight, rate: 7 }, { freq: 12 }).df, -s.df);
  for (const x of [{ capture: 1 }, { offset: 14 }, { pol: 90 }, { bps: 1e10 }])
    assert.equal(link("up", sight, x).ok, false);
  assert.equal(link("up", { ...sight, clear: false }), null);
  assert.throws(() => link("optical", sight));
});
test("first and second antenna and ISL can each veto transfer", () => {
  const path = (opts) => route(demo(opts).edges, "A", "B");
  assert.ok(path({}));
  for (const q of [{ offset: 24 }, { offsetB: 24 }, { rain: 50 }, { t: 640 }])
    assert.equal(path(q), null);
  const sat = (x) => ({ pos: [8000, x, 0], velocity: [0, 1, 0] });
  const a = sat(1),
    b = sat(1000);
  assert.ok(intersat(a, b, a, b).ok);
  assert.equal(intersat(a, b, a, b, { eirp: -10 }).ok, false);
  assert.equal(intersat(a, { ...b, pos: [-8000, 200, 0] }, a, b), null);
});

const contact = (u, v, d, opt) =>
  edge(u, v, { ok: true, params: { bps: 128000 }, delayMs: d, margin: 4 }, opt);
test("all simple three-node directed graphs vs explicit alternatives, packet 16 bytes", () => {
  const all = ["AB", "BA", "AC", "CA", "BC", "CB"];
  for (let mask = 0; mask < 64; mask++) {
    const e = all.flatMap(([u, v], k) => (mask & (1 << k) ? [contact(u, v, k === 2 ? 9 : 2)] : []));
    const expected = Math.min(mask & 4 ? 10 : Infinity, (mask & 17) === 17 ? 6 : Infinity);
    assert.equal(route(e, "A", "C")?.arrival ?? Infinity, expected);
  }
});
test("DTN wait, expiry, buffer, hold, retry and missing evidence", async () => {
  const e = [contact("A", "B", 1), contact("B", "C", 1, { start: 20, end: 30 })],
    p = { id: "p", body: "x".repeat(16) };
  assert.equal(route(e, "A", "C"), null);
  assert.equal(route(e, "A", "C", { wait: true }).arrival, 22);
  assert.equal((await transmit(e, "A", "C", p)).status, "HOLD");
  assert.equal((await transmit(e, "A", "C", { ...p, wait: true, ttl: 21 })).status, "EXPIRED");
  const ok = await transmit(e, "A", "C", { ...p, wait: true });
  assert.equal(ok.status, "DELIVERED");
  assert.equal(ok.receivedHash, ok.hash);
  assert.equal((await transmit([contact("A", "B", 1, { loss: 0.99 })], "A", "B", p)).status, "LOST");
  for (const bad of [
    edge("A", "B", null),
    contact("A", "B", 1, { queued: 50, buffer: 60 }),
    contact("A", "B", 1, { end: 1 }),
    { ...e[0], freshness: "STALE" },
  ])
    assert.equal(route([bad], "A", "B"), null);
});
test("hysteresis, hardware independence and break delay", () => {
  const prev = { id: "X", since: 0 },
    x = { id: "X", terminal: 1, ready: true, ok: true, margin: 3 },
    y = { ...x, id: "Y", margin: 8 };
  assert.equal(handover(prev, [x, y], 7000).id, "X");
  assert.equal(handover(prev, [x, { ...y, margin: 5 }], 9000).id, "X");
  const gap = handover(prev, [x, y], 9000, { dual: true });
  assert.equal(gap.id, null);
  assert.equal(handover(gap, [x, y], 9499).id, null);
  assert.equal(handover(gap, [x, y], 9500).id, "Y");
  assert.equal(handover(prev, [x, { ...y, terminal: 2 }], 9000, { dual: true }).id, "X");
  assert.equal(handover(gap, [], 9500).id, null);
});
test("DNS does not establish a forwarding, anycast or geographical path", () => {
  for (const af of [4, 6]) {
    assert.equal(resolve({ af, cache: true }).stages.length, 2);
    for (const status of ["TIMEOUT", "NXDOMAIN"]) assert.ok(!resolve({ af, status }).resolved);
    assert.equal(resolve({ af, locations: ["a", "b"] }).instance, "UNKNOWN");
    assert.equal(resolve({ af }).realHops, null);
  }
  assert.throws(() => resolve({ af: 5 }));
});
test("mock adapters, cache across restart, ETag, fail closed, backoff", async () => {
  const dir = await mkdtemp(join(tmpdir(), "planet-check-")),
    now = Date.parse(sample.gp[0].EPOCH + "Z") + 1000;
  let calls = 0;
  const get = async (url, opt) => {
    calls++;
    assert.equal(url, sample.url);
    assert.equal(opt.redirect, "error");
    if (calls === 2) {
      assert.equal(opt.headers["If-None-Match"], "test");
      return new Response(null, { status: 304 });
    }
    return new Response(JSON.stringify(sample.gp), { headers: { etag: "test" } });
  };
  await assert.rejects(collect("https://example.test/", { dir, now, get }));
  const a = await collect("gp", { dir, now, get });
  assert.equal(a.freshness, "FRESH");
  assert.equal((await collect("gp", { dir, now: now + 1, get })).sha256, a.sha256);
  assert.equal(calls, 1);
  const b = await collect("gp", { dir, now: a.next, get });
  assert.equal(b.sha256, a.sha256);
  assert.ok(!b.error);
  const down = async () => new Response("failure", { status: 503 });
  const c = await collect("gp", { dir, now: b.next, get: down });
  assert.equal(c.freshness, "STALE");
  assert.equal(c.sha256, a.sha256);
  const d = await collect("gp", { dir, now: c.next, get: down });
  assert.ok(d.next - c.next > 7200000);
  assert.equal((await collect("ris", { dir, now, get: down })).freshness, "UNAVAILABLE");
  assert.equal(freshness(20, 19, 10), "UNAVAILABLE");
  assert.equal(freshness(20, 31, 10), "STALE");
  for (const key of ["ris", "atlas", "atlas6"]) assert.throws(() => normalize(key, "[]"));
});
test("same input without camera, canonical evidence and tamper signal", async () => {
  const a = defaults(),
    b = orbitState(a);
  assert.equal(canonical(b), canonical(orbitState({ ...a, camera: 135 })));
  const { meta, input, result } = await inspect("radio", a, radioState(a), 1),
    rows = [];
  for (let i = 0; i < 2; i++) rows.push(await receipt(rows, input, result, meta));
  assert.ok(await verify(rows));
  assert.ok(!(await verify(rows.slice(1))));
  rows[0].result.packet.path[0].cost = 0;
  assert.ok(!(await verify(rows)));
});
test("real UDP payload confined to own loopback", { timeout: 3000 }, async () => {
  const sock = createSocket("udp4");
  try {
    sock.bind(0, "127.0.0.1");
    await once(sock, "listening");
    const sent = Buffer.from("planet-local-16B"),
      rx = once(sock, "message");
    sock.send(sent, sock.address().port, "127.0.0.1");
    const [data, peer] = await rx;
    assert.equal(peer.address, "127.0.0.1");
    assert.deepEqual(sent, data);
    assert.equal(await digest(sent), await digest(data));
  } finally {
    sock.close();
  }
});
import { footprint } from "./planet/orbit.mjs";
import { bgpLesson } from "./planet/network.mjs";
test("scanner footprint intersects WGS84 and separates aim from visibility", () => {
  const g = station(RHINE),
    s = swarm(120)[0],
    f = footprint(s.pos, g.pos);
  assert.ok(f.inside);
  for (const p of f.rim) near(height(p), 0, 1e-6);
  assert.equal(footprint(s.pos, g.pos, 8).inside, false);
});
test("policy can deliberately select longer AS paths and cannot establish a cable", () => {
  assert.equal(bgpLesson(100).chosen.path.length, 2);
  assert.equal(bgpLesson(120).chosen.path.length, 3);
  assert.equal(bgpLesson(80, true).chosen.path.length, 3);
  assert.equal(bgpLesson(120).physical, "UNKNOWN");
});
test("GP exports only orbit fields and an explicit time series", async () => {
  const q = defaults();
  q.record = records(JSON.stringify({ ...sample.gp[0], unexpected: "unused-metadata" }))[0];
  const { result, input } = await inspect("orbit", q, orbitState(q), q.record.epoch);
  assert.equal(JSON.stringify(input).includes("unused-metadata"), false);
  assert.equal(result.series.length, 61);
  assert.equal(result.series[1][0] - result.series[0][0], 20000);
  near(result.series[30][1], result.look.el);
});

test("packet uses the captured TTL while digest is pending", async () => {
  const q = { ...defaults(), ttl: 3, delay: 4000 };
  const pending = inspect("net", q, radioState(q), 1);
  q.ttl = 8;
  const { input, result } = await pending;
  assert.equal(input.ttl, 3);
  assert.equal(result.packet.ttl, 3000);
  assert.equal(result.packet.status, "EXPIRED");
  const later = await inspect("net", q, radioState(q), 2);
  assert.equal(later.result.packet.ttl, 8000);
  assert.equal(later.result.packet.status, "DELIVERED");
});
