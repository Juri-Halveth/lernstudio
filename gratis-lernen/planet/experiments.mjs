import {
  RHINE,
  FRA,
  DAY,
  version,
  R,
  records,
  propagator,
  rotate,
  station,
  look,
  swarm,
  dist,
  crossings,
  footprint,
  MU,
  ARCHIVE,
} from "./orbit.mjs";
import { interpolate } from "./radio.mjs";
import { website } from "./sources.mjs";
import { bgpLesson, demo, digest, resolve, route, transmit } from "./network.mjs";
import { grids, sample } from "./earth.mjs";
import { freshness } from "./sources.mjs";

const ground = station(RHINE),
  first = records(JSON.stringify(sample.gp))[0];
export const archived = records(ARCHIVE);
export const defaults = () => ({
  model: "SGP4",
  record: first,
  source: "CelesTrak · ISS",
  rawHash: sample.sha256,
  dt: 1740,
  scanner: 0,
  rain: 0,
  freq: 30,
  down: 20,
  offset: 0,
  offsetB: 0,
  tec: 20,
  grid: false,
  gridMinute: 5,
  t: 120,
  queue: 0,
  delay: 0,
  ttl: 3,
  status: "OK",
  cache: false,
  af: 4,
  physical: true,
  logical: true,
  preference: 100,
  withdraw: false,
  measured: true,
});
export function orbitState(q) {
  const circle = q.model === "circle",
    r = q.record;
  const time = (circle ? 0 : r.epoch) + q.dt * 1000;
  const calc = circle ? (ms) => swarm(ms / 1000)[0] : propagator(r, q.model);
  const s = calc(time),
    view = look(s, ground),
    period = circle ? 2 * Math.PI * Math.sqrt((R + 1200) ** 3 / MU) : s.period;
  const sharedFrame = (ms) => rotate(calc(ms).inertial, s.g);
  const track = Array.from({ length: 181 }, (_, i) =>
    sharedFrame(time + period * 1000 * (i / 180 - 0.5)),
  );
  const events = crossings(
    (ms) => look(calc(ms), ground).el,
    circle ? 0 : r.epoch,
    (circle ? 0 : r.epoch) + DAY,
    60000,
  );
  const diff = q.model === "Kepler" ? dist(s.pos, propagator(r)(time).pos) : null;
  return {
    s,
    view,
    events,
    diff,
    period,
    scene: {
      satellite: s,
      ground: ground.pos,
      track,
      scan: footprint(s.pos, ground.pos, q.scanner),
      swarm: circle ? swarm(q.dt) : [],
      visible: view.clear && view.el >= 0,
      mode: "orbit",
    },
  };
}
export function radioState(q) {
  const when = grids[0].time + q.gridMinute * 60000;
  const tec = q.grid ? interpolate(grids, ...RHINE, when) : q.tec;
  if (tec === null) throw Error("VTEC");
  // Independent inputs: a GloTEC subset at A is a proxy only, also used at B.
  const options = {
    rain: q.rain,
    freq: q.freq,
    offset: q.offset,
    offsetB: q.offsetB,
    queue: q.queue,
    tec,
    t: q.t,
    lag: q.delay,
    down: q.down,
    cloud: q.rain * 0.04,
    water: 5 + q.rain * 0.2,
  };
  const g = demo(options),
    r = route(g.edges, "A", "B", { size: 16, wait: true, ttl: q.ttl * 1000 });
  const [up, down] = g.budgets;
  return {
    ...g,
    options,
    r,
    tec,
    when,
    bgp: bgpLesson(q.preference, q.withdraw),
    dns: resolve(q),
    scene: {
      ground: ground.pos,
      satellite: g.sat,
      swarm: swarm(q.t),
      visible: g.views[0].clear && g.views[0].el >= 0,
      blocked: !up?.ok,
      scan: footprint(g.sat.pos, ground.pos),
      rain: q.rain,
      mode: "radio",
    },
  };
}
export async function inspect(mode, q, state, now, observation = null) {
  const orbit = mode === "orbit",
    circle = q.model === "circle",
    real = orbit && !circle;
  const input = orbit
    ? {
        model: q.model,
        seconds: q.dt,
        scanner: q.scanner,
        station: RHINE,
        record: circle ? null : q.record,
        raw: circle ? null : q.rawHash,
      }
    : {
        stations: [RHINE, FRA],
        ...state.options,
        grid: q.grid ? grids : null,
        gridTime: q.grid ? state.when : null,
        ttl: q.ttl,
        observation: observation
          ? { ...observation, freshness: freshness(observation.time, now, 3600000) }
          : null,
        website:
          mode === "net" && q.measured
            ? { ...website, freshness: freshness(Date.parse(website.start), now, 3600000) }
            : null,
        bgp: mode === "net" ? state.bgp : null,
        dns: state.dns,
      };
  const at = real ? q.record.epoch : q.grid && !orbit ? state.when : null;
  const meta = {
    id: orbit ? state.s.id : "A/S1-01/B",
    version,
    source: real ? q.source : q.grid && !orbit ? "NOAA GloTEC + control" : "V3 control",
    dataTime: at,
    evaluatedAt: now,
    quality: real ? "PREDICTED" : "SIMULATED",
    freshness: at === null ? "UNAVAILABLE" : freshness(at, now, orbit ? 86400000 : 3600000),
    fields: {
      record: real ? "CATALOG" : "UNKNOWN",
      geometry: real ? "PREDICTED" : "SIMULATED",
      vtec: orbit ? "UNKNOWN" : q.grid ? "INFERRED" : "SIMULATED",
      hardware: "UNKNOWN",
      budget: orbit ? "UNKNOWN" : "SIMULATED",
      route: orbit ? "UNKNOWN" : "SIMULATED",
      cable: "UNKNOWN",
      observed: observation?.quality ?? "UNKNOWN",
      website: input.website ? "MEASURED" : "UNKNOWN",
      bgp: input.bgp ? "SIMULATED" : "UNKNOWN",
      dns: orbit ? "UNKNOWN" : "SIMULATED",
    },
    assumptions: orbit
      ? [q.model, "UTC ~ UT1", "WGS84", "window sampling + refinement"]
      : ["assumed RF hardware", "V3 fits", "DTN single-packet fixed contact", "no hardware access"],
  };
  if (orbit) {
    const calc = circle ? (ms) => swarm(ms / 1000)[0] : propagator(q.record, q.model);
    const start = Math.max(circle ? 0 : q.record.epoch, state.s.ms - 600000);
    const series = Array.from({ length: 61 }, (_, i) => {
      const ms = start + i * 20000,
        sample = look(calc(ms), ground);
      return [ms, sample.el, sample.range, sample.rate];
    });
    return {
      meta,
      input,
      result: {
        position: state.s,
        look: state.view,
        events: state.events,
        modelDifference: state.diff,
        scanner: state.scene.scan,
        series,
        columns: ["ms", "deg", "km", "km/s"],
        stepMs: 20000,
        coverage: "discrete",
      },
    };
  }
  const packet = await transmit(state.edges, "A", "B", {
    id: (await digest(input)).slice(0, 16),
    body: "0123456789ABCDEF",
    ttl: 1000 * input.ttl,
    wait: true,
  });
  return {
    meta,
    input,
    result: {
      packet,
      position: state.sat,
      views: state.views,
      edges: state.edges,
      dns: state.dns,
      arcKm: state.km,
      fiberMs: state.fiberMs,
    },
  };
}
