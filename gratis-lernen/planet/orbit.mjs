// V3 control orbit and two-body model. Positions in km, velocities in km/s.
const R = 6371,
  MU = 398600.4418,
  C = 299792.458,
  OMEGA = (2 * Math.PI) / 86164,
  DEG = Math.PI / 180,
  INC = 65 * DEG;
const add = (a, b) => a.map((v, i) => v + b[i]),
  sub = (a, b) => a.map((v, i) => v - b[i]),
  mul = (a, s) => a.map((v) => v * s),
  dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm = (a) => Math.hypot(...a),
  unit = (a) => {
    const n = norm(a);
    if (!Number.isFinite(n) || n === 0) throw RangeError("zero vector");
    return mul(a, 1 / n);
  },
  clamp = (x, l, h) => Math.max(l, Math.min(h, x)),
  acos = (x) => Math.acos(clamp(x, -1, 1)),
  angle = (a, b) => acos(dot(unit(a), unit(b))) / DEG,
  dist = (a, b) => norm(sub(a, b));
const stations = { rhein: [50.8, 6.9] };
const latlon = (lat, lon, r = R) => [
  r * Math.cos(lat * DEG) * Math.cos(lon * DEG),
  r * Math.cos(lat * DEG) * Math.sin(lon * DEG),
  r * Math.sin(lat * DEG),
];
function gmst(ms) {
  const jd = ms / 86400000 + 2440587.5,
    d = jd - 2451545,
    T = d / 36525;
  return (
    ((((280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - (T * T * T) / 38710000) % 360) +
      360) %
      360) *
    DEG
  );
}
const u0 = Math.asin(Math.sin(stations.rhein[0] * DEG) / Math.sin(INC)),
  raan0 = stations.rhein[1] * DEG - Math.atan2(Math.cos(INC) * Math.sin(u0), Math.cos(u0));
function satellitesAt(t, alt, count) {
  const radius = R + alt,
    n = Math.sqrt(MU / radius ** 3),
    per = count / 4,
    ss = [];
  for (let p = 0; p < 4; p++) {
    const o = raan0 + (p * Math.PI) / 2,
      co = Math.cos(o),
      so = Math.sin(o),
      ci = Math.cos(INC),
      si = Math.sin(INC),
      P = [co, so, 0],
      Q = [-so * ci, co * ci, si];
    for (let j = 0; j < per; j++) {
      const u = u0 + n * t + (j * 2 * Math.PI) / per + (p * 2 * Math.PI) / count;
      ss.push({
        id: `S${p + 1}-${String(j + 1).padStart(2, "0")}`,
        plane: p,
        pos: mul(add(mul(P, Math.cos(u)), mul(Q, Math.sin(u))), radius),
        vel: unit(add(mul(P, -Math.sin(u)), mul(Q, Math.cos(u)))),
        velocity: mul(add(mul(P, -Math.sin(u)), mul(Q, Math.cos(u))), radius * n),
      });
    }
  }
  return ss;
}
// Real TLE examples, transcribed from Brahe docs, not current telemetry.
const ARCHIVE = `ISS (ZARYA)
1 25544U 98067A   25306.42331346  .00010070  00000+0  18610-3 0  9998
2 25544  51.6344 342.0717 0004969   8.9436 351.1640 15.49700017536601
HST (Hubble)
1 20580U 90037B   25306.35384425  .00007204  00000+0  25387-3 0  9994
2 20580  28.4668 187.2184 0001915 134.9270 225.1481 15.27276544753814
CAPELLA-11 (ACADIA-1)
1 57693U 23126A   25306.12190313 -.00002119  00000+0 -25509-3 0  9998
2 57693  53.0104  84.6427 0002550 126.4571 233.6640 14.78979627118491
NAVSTAR 60 (USA 196)
1 32260U 07047A   25305.87057871  .00000045  00000+0  00000+0 0  9996
2 32260  53.9265  89.4464 0164696  84.6485 277.2299  2.00566111132250`;
function tleChecksum(l) {
  return [...l.slice(0, 68)].reduce((a, c) => a + (/[0-9]/.test(c) ? +c : c === "-" ? 1 : 0), 0) % 10;
}
function validRecord(r) {
  if (
    !/^\d+$/.test(r.norad) ||
    ![r.epoch, r.n, r.e, r.i, r.raan, r.arg, r.M].every(Number.isFinite) ||
    r.n <= 0 ||
    r.n > 20 ||
    r.e < 0 ||
    r.e >= 1 ||
    r.i < 0 ||
    r.i > 180 ||
    [r.raan, r.arg, r.M].some((x) => x < 0 || x >= 360) ||
    Math.cbrt(MU / ((r.n * 2 * Math.PI) / 86400) ** 2) * (1 - r.e) < 6378.137
  )
    throw Error("Ungültige oder unterirdische Bahn: " + r.norad);
  return r;
}
function parseData(text) {
  let out = [];
  if (text.trim().startsWith("[") || text.trim().startsWith("{")) {
    let j = JSON.parse(text);
    if (!Array.isArray(j)) j = [j];
    for (const v of j) {
      const ep = String(v.EPOCH ?? "");
      if (!/^\d{4}-\d{2}-\d{2}T/.test(ep)) throw Error("OMM: EPOCH fehlt");
      const epoch = Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(ep) ? ep : ep + "Z");
      for (const k of [
        "NORAD_CAT_ID",
        "MEAN_MOTION",
        "ECCENTRICITY",
        "INCLINATION",
        "RA_OF_ASC_NODE",
        "ARG_OF_PERICENTER",
        "MEAN_ANOMALY",
      ])
        if (v[k] === undefined || v[k] === null || String(v[k]).trim() === "")
          throw Error("OMM: " + k + " fehlt");
      out.push(
        validRecord({
          norad: String(v.NORAD_CAT_ID),
          name: String(v.OBJECT_NAME || v.NORAD_CAT_ID).slice(0, 80),
          epoch,
          n: +v.MEAN_MOTION,
          e: +v.ECCENTRICITY,
          i: +v.INCLINATION,
          raan: +v.RA_OF_ASC_NODE,
          arg: +v.ARG_OF_PERICENTER,
          M: +v.MEAN_ANOMALY,
          omm: v,
        }),
      );
    }
  } else {
    const lines = text
      .split(/\r?\n/)
      .map((x) => x.trimEnd())
      .filter((x) => x.trim() && !x.startsWith("#"));
    let name = "";
    for (let i = 0; i < lines.length; i++) {
      let a = lines[i];
      if (!a.startsWith("1 ")) {
        name = a.replace(/^0 /, "").trim();
        continue;
      }
      let b = lines[++i];
      if (
        !b?.startsWith("2 ") ||
        a.length !== 69 ||
        b.length !== 69 ||
        a.slice(2, 7) !== b.slice(2, 7) ||
        tleChecksum(a) !== +a[68] ||
        tleChecksum(b) !== +b[68]
      )
        throw Error("TLE-Paar oder Prüfsumme ungültig: " + a.slice(2, 7));
      const yr = +a.slice(18, 20),
        year = yr >= 57 ? 1900 + yr : 2000 + yr,
        day = +a.slice(20, 32);
      if (day < 1 || day >= 1 + (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / DAY)
        throw Error("TLE-Epoche ungültig");
      const code = a.slice(2, 7).trim();
      const norad = /^[A-HJ-NP-Z]\d{4}$/.test(code)
        ? String(("ABCDEFGHJKLMNPQRSTUVWXYZ".indexOf(code[0]) + 10) * 10000 + +code.slice(1))
        : code;
      out.push(
        validRecord({
          norad,
          name: (name || norad).slice(0, 80),
          epoch: Date.UTC(year, 0, 1) + (day - 1) * DAY,
          n: +b.slice(52, 63),
          e: +("0." + b.slice(26, 33).trim()),
          i: +b.slice(8, 16),
          raan: +b.slice(17, 25),
          arg: +b.slice(34, 42),
          M: +b.slice(43, 51),
          tle: [a, b],
        }),
      );
      name = "";
    }
  }
  if (!out.length) throw Error("Keine gültigen Bahnelemente");
  let unique = new Map();
  for (let r of out) {
    if (!unique.has(r.norad) || unique.get(r.norad).epoch < r.epoch) unique.set(r.norad, r);
  }
  return [...unique.values()];
}
function kepler(r, ms) {
  const n = (r.n * 2 * Math.PI) / 86400,
    a = Math.cbrt(MU / (n * n)),
    M = (((r.M * DEG + (n * (ms - r.epoch)) / 1000) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  let E = r.e < 0.8 ? M : Math.PI;
  for (let j = 0; j < 40; j++) {
    const d = (E - r.e * Math.sin(E) - M) / (1 - r.e * Math.cos(E));
    E -= d;
    if (Math.abs(d) < 1e-12) break;
  }
  if (Math.abs(E - r.e * Math.sin(E) - M) > 1e-9) return null;
  const ce = Math.cos(E),
    se = Math.sin(E),
    q = Math.sqrt(1 - r.e * r.e),
    w = r.arg * DEG,
    o = r.raan * DEG,
    i = r.i * DEG;
  const P = [
      Math.cos(o) * Math.cos(w) - Math.sin(o) * Math.sin(w) * Math.cos(i),
      Math.sin(o) * Math.cos(w) + Math.cos(o) * Math.sin(w) * Math.cos(i),
      Math.sin(w) * Math.sin(i),
    ],
    Q = [
      -Math.cos(o) * Math.sin(w) - Math.sin(o) * Math.cos(w) * Math.cos(i),
      -Math.sin(o) * Math.sin(w) + Math.cos(o) * Math.cos(w) * Math.cos(i),
      Math.cos(w) * Math.sin(i),
    ];
  const pos = add(mul(P, a * (ce - r.e)), mul(Q, a * q * se)),
    fac = (n * a) / (1 - r.e * ce),
    velocity = add(mul(P, -fac * se), mul(Q, fac * q * ce));
  return { pos, velocity };
}

import { json2satrec, twoline2satrec, sgp4 } from "../vendor/satellite.mjs";
const DAY = 86400000,
  A = 6378.137,
  B = A * (1 - 1 / 298.257223563),
  E = 1 - (B / A) ** 2;
export {
  DEG,
  R,
  MU,
  C,
  clamp,
  unit,
  angle,
  norm,
  dist,
  dot,
  sub,
  add,
  mul,
  cross,
  latlon,
  gmst,
  ARCHIVE,
  DAY,
};
export const RHINE = [50.8, 6.9],
  FRA = [50.11, 8.68];
export const version = "planet-1.0.0";
export function records(text) {
  if (typeof text !== "string" || text.length > 128000) throw RangeError("GP");
  const json = /^\s*[\[{]/.test(text);
  if (json) {
    const input = JSON.parse(text),
      rows = Array.isArray(input) ? input : [input];
    if (rows.length > 48) throw RangeError("48");
    for (const v of rows) {
      if (
        !v ||
        typeof v.EPOCH !== "string" ||
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z?$/.test(v.EPOCH) ||
        new Date(v.EPOCH.replace(/Z?$/, "Z")).toISOString().slice(0, 19) !== v.EPOCH.slice(0, 19) ||
        ![
          "MEAN_MOTION",
          "ECCENTRICITY",
          "INCLINATION",
          "RA_OF_ASC_NODE",
          "ARG_OF_PERICENTER",
          "MEAN_ANOMALY",
          "BSTAR",
          "MEAN_MOTION_DOT",
          "MEAN_MOTION_DDOT",
        ].every((k) => Number.isFinite(v[k])) ||
        !Number.isSafeInteger(v.NORAD_CAT_ID) ||
        v.NORAD_CAT_ID <= 0 ||
        [
          ["REF_FRAME", "TEME"],
          ["CENTER_NAME", "EARTH"],
          ["TIME_SYSTEM", "UTC"],
          ["MEAN_ELEMENT_THEORY", "SGP4"],
        ].some(([k, q]) => k in v && v[k] !== q)
      )
        throw Error("OMM");
    }
  } else {
    const lines = text.split(/\r?\n/).filter((x) => x.trim());
    if (lines.at(-1)?.slice(0, 2) !== "2 " || lines.length > 144) throw Error("TLE");
    for (let i = 0; i < lines.length; i++) {
      const a = lines[i];
      if (!a.startsWith("1 ")) {
        if (!lines[i + 1]?.startsWith("1 ")) throw Error("TLE");
        continue;
      }
      const b = lines[++i];
      if (
        !/^1 [0-9A-HJ-NP-Z]\d{4}[A-Z] [A-Z0-9 ]{8} \d{5}\.\d{8} [ +\-]\.\d{8} [ +\-]\d{5}[+\-]\d [ +\-]\d{5}[+\-]\d 0 [ 0-9]{4}\d$/.test(
          a,
        ) ||
        !/^2 [0-9A-HJ-NP-Z]\d{4} [ \d]{3}\.\d{4} [ \d]{3}\.\d{4} \d{7} [ \d]{3}\.\d{4} [ \d]{3}\.\d{4} [ \d]\d\.\d{8}[ \d]{5}\d$/.test(
          b,
        )
      )
        throw Error("TLE");
    }
  }
  const list = parseData(text);
  const count = json
    ? [JSON.parse(text)].flat().length
    : text.split(/\r?\n/).filter((x) => x.startsWith("1 ")).length;
  if (list.length !== count || list.length > 48) throw Error("duplicate or excess ID");
  // Keep the orbital fields only. Other imported metadata is never part of a receipt.
  for (const item of list)
    if (item.omm) {
      const keys = [
        "EPOCH",
        "NORAD_CAT_ID",
        "MEAN_MOTION",
        "ECCENTRICITY",
        "INCLINATION",
        "RA_OF_ASC_NODE",
        "ARG_OF_PERICENTER",
        "MEAN_ANOMALY",
        "BSTAR",
        "MEAN_MOTION_DOT",
        "MEAN_MOTION_DDOT",
      ];
      item.omm = Object.fromEntries(keys.map((k) => [k, item.omm[k]]));
    }
  return list;
}
export function station([lat, lon, h = 0]) {
  if (![lat, lon, h].every(Number.isFinite) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || h < 0)
    throw RangeError("WGS84");
  const a = lat * DEG,
    l = lon * DEG,
    N = A / Math.sqrt(1 - E * Math.sin(a) ** 2);
  const up = latlon(lat, lon, 1),
    east = [-Math.sin(l), Math.cos(l), 0];
  return {
    pos: mul(up, N + h).map((v, i) => (i === 2 ? v - E * N * Math.sin(a) : v)),
    east,
    north: cross(up, east),
    up,
  };
}
export function height([x, y, z]) {
  const r = Math.hypot(x, y);
  if (r < 1e-10) return Math.abs(z) - B;
  let phi = Math.atan2(z, r * (1 - E));
  for (let k = 0; k < 8; k++)
    phi = Math.atan2(z + (E * A * Math.sin(phi)) / Math.sqrt(1 - E * Math.sin(phi) ** 2), r);
  return r * Math.cos(phi) + z * Math.sin(phi) - A * Math.sqrt(1 - E * Math.sin(phi) ** 2);
}
const scale = (p) => [p[0] / A, p[1] / A, p[2] / B];
export function ray(p, d) {
  const u = scale(unit(d)),
    v = scale(p),
    a = dot(u, u),
    b = dot(u, v),
    c = dot(v, v) - 1;
  const delta = b * b - a * c;
  if (delta < -a * 1e-12) return null;
  const root = Math.sqrt(Math.max(0, delta));
  const t = [(-b - root) / a, (-b + root) / a].find((x) => x >= -1e-8);
  return t === undefined ? null : Math.max(0, t);
}
// Satellite scanner geometry. Look angles are relative to the Earth-centred nadir axis.
export function footprint(s, target, tiltDeg = 0, halfAngleDeg = 3) {
  if (
    ![tiltDeg, halfAngleDeg].every(Number.isFinite) ||
    halfAngleDeg <= 0 ||
    halfAngleDeg >= 90 ||
    Math.abs(tiltDeg) > 90
  )
    throw RangeError("FOV");
  const centre = unit(sub(target, s)),
    lateral = unit(cross(centre, Math.abs(centre[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1]));
  const axis = add(mul(centre, Math.cos(tiltDeg * DEG)), mul(lateral, Math.sin(tiltDeg * DEG)));
  const u = unit(cross(axis, lateral)),
    v = unit(cross(axis, u));
  const rim = Array.from({ length: 73 }, (_, j) => {
    const theta = j * 5 * DEG,
      rimDir = add(mul(u, Math.cos(theta)), mul(v, Math.sin(theta)));
    const d = unit(
      add(mul(axis, Math.cos(halfAngleDeg * DEG)), mul(rimDir, Math.sin(halfAngleDeg * DEG))),
    );
    const t = ray(s, d);
    return t === null ? null : add(s, mul(d, t));
  });
  return {
    nadir: angle(mul(s, -1), axis),
    error: angle(centre, axis),
    rim,
    inside: clear(s, target) && Math.abs(tiltDeg) <= halfAngleDeg,
  };
}
export function clear(a, b) {
  const p = scale(a),
    u = scale(sub(b, a));
  if (!dot(u, u)) return false;
  return norm(add(p, mul(u, clamp(-dot(u, p) / dot(u, u), 0, 1)))) >= 1 - 1e-12;
}
export const rotate = ([x, y, z], g) => [
  x * Math.cos(g) + y * Math.sin(g),
  y * Math.cos(g) - x * Math.sin(g),
  z,
];
function state(id, raw, g, ms, model) {
  const pos = rotate(raw.pos, g),
    velocity = sub(rotate(raw.velocity, g), cross([0, 0, 7.2921151467e-5], pos));
  const h = height(pos);
  if (!(h >= 0) || !Number.isFinite(norm(velocity))) throw RangeError("orbit");
  return {
    id,
    ms,
    model,
    pos,
    velocity,
    km: h,
    speed: norm(raw.velocity),
    inertial: raw.pos,
    frame: "ECEF~",
    inertialFrame: model === "SGP4" ? "TEME" : "ideal",
    g,
  };
}
export function swarm(t, alt = 1200, count = 24) {
  if (
    !Number.isFinite(t) ||
    !Number.isFinite(alt) ||
    alt < 100 ||
    alt > 40000 ||
    count % 4 ||
    !Number.isInteger(count) ||
    count < 4 ||
    count > 96
  )
    throw RangeError("swarm");
  return satellitesAt(t, alt, count).map((s) => state(s.id, s, OMEGA * t, t * 1000, "circle"));
}
export function propagator(r, model = "SGP4") {
  if (!["SGP4", "Kepler"].includes(model)) throw Error("model");
  const rec = model === "SGP4" ? (r.tle ? twoline2satrec(...r.tle) : json2satrec(r.omm)) : null;
  if (rec?.error) throw Error("SGP4 init");
  const a = Math.cbrt(MU / ((r.n * 2 * Math.PI) / 86400) ** 2);
  return (ms) => {
    if (!Number.isFinite(ms) || Math.abs(ms - r.epoch) > 7 * DAY) throw RangeError("±7 d");
    let raw;
    if (rec) {
      const result = sgp4({ ...rec }, (ms - r.epoch) / 60000);
      if (!result?.position || !result.velocity) throw Error("SGP4");
      const vector = (v) => [v.x, v.y, v.z];
      raw = { pos: vector(result.position), velocity: vector(result.velocity) };
    } else raw = kepler(r, ms);
    return {
      ...state(r.norad, raw, gmst(ms), ms, model),
      epoch: r.epoch,
      ageHours: (ms - r.epoch) / 3600000,
      period: 86400 / r.n,
      meanExtremaKm: [a * (1 - r.e) - R, a * (1 + r.e) - R],
    };
  };
}
export function look(s, g) {
  const v = sub(s.pos, g.pos),
    d = unit(v);
  return {
    el: Math.asin(clamp(dot(d, g.up), -1, 1)) / DEG,
    az: (Math.atan2(dot(d, g.east), dot(d, g.north)) / DEG + 360) % 360,
    range: norm(v),
    rate: dot(d, s.velocity),
    clear: clear(g.pos, s.pos),
  };
}
// Bracket horizon crossings. Probe inter-sample local extrema for short grazing passes.
export function crossings(fn, start, end, step = 30000, tol = 10) {
  if (
    ![start, end, step, tol].every(Number.isFinite) ||
    tol <= 0 ||
    step <= tol ||
    start >= end ||
    (end - start) / step > 20000
  )
    throw RangeError("window");
  const points = [];
  const sample = (x) => {
    const y = fn(x);
    if (!Number.isFinite(y)) throw Error("gap");
    return [x, y];
  };
  for (let t = start; t < end; t += step) points.push(sample(t));
  points.push(sample(end));
  const extra = [];
  for (let i = 1; i < points.length - 1; i++) {
    let [l, a] = points[i - 1],
      [, b] = points[i],
      [r, c] = points[i + 1];
    const sign = b >= a && b >= c ? 1 : b <= a && b <= c ? -1 : 0;
    if (!sign || (a === b && b === c)) continue;
    for (let j = 0; j < 52 && r - l > tol; j++) {
      const m = (r - l) / 3;
      if (sign * sample(l + m)[1] < sign * sample(r - m)[1]) l += m;
      else r -= m;
    }
    extra.push(sample((l + r) / 2));
  }
  const results = [],
    all = points.concat(extra).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < all.length; i++) {
    let [l, a] = all[i - 1],
      [r, b] = all[i];
    if (a > 0 === b > 0) continue;
    for (let j = 0; j < 60 && r - l > tol; j++) {
      const m = (l + r) / 2;
      if (sample(m)[1] > 0 === a > 0) l = m;
      else r = m;
    }
    results.push({ event: b > 0 ? "AOS" : "LOS", ms: (l + r) / 2, bracket: [l, r] });
  }
  return results;
}
