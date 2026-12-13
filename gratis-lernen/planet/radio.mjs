// V3 five-layer path integral and legacy microwave fits.
import { R, C, DEG, clamp } from "./orbit.mjs";
const IONO_LAYERS = [
  [100, 200, 0.08],
  [200, 300, 0.25],
  [300, 400, 0.32],
  [400, 600, 0.25],
  [600, 1000, 0.1],
];
function shellDistance(h, el) {
  const q = R * Math.sin(clamp(el, 0, 90) * DEG),
    d = h * (2 * R + h);
  return d === 0 ? 0 : d / (Math.sqrt(q * q + d) + q);
}
function shellPath(lo, hi, el, range) {
  return Math.max(0, Math.min(range, shellDistance(hi, el)) - Math.min(range, shellDistance(lo, el)));
}
function slantTEC(el, range, vtec) {
  return (
    vtec *
    IONO_LAYERS.reduce((sum, [lo, hi, w]) => sum + (w * shellPath(lo, hi, el, range)) / (hi - lo), 0)
  );
}
function rainCoefficients(f) {
  const x = Math.log10(f),
    fit = (a, b, c, m, k) =>
      a.reduce((v, y, j) => v + y * Math.exp(-(((x - b[j]) / c[j]) ** 2)), m * x + k);
  const kh =
    10 **
    fit(
      [-5.3398, -0.35351, -0.23789, -0.94158],
      [-0.10008, 1.2697, 0.86036, 0.64552],
      [1.13098, 0.454, 0.15354, 0.16817],
      -0.18961,
      0.71147,
    );
  const kv =
    10 **
    fit(
      [-3.80595, -3.44965, -0.39902, 0.50167],
      [0.56934, -0.22911, 0.73042, 1.07319],
      [0.81061, 0.51059, 0.11899, 0.27195],
      -0.16398,
      0.63297,
    );
  const ah = fit(
    [-0.14318, 0.29591, 0.32177, -5.3761, 16.1721],
    [1.82442, 0.77564, 0.63773, -0.9623, -3.2998],
    [-0.55187, 0.19822, 0.13164, 1.47828, 3.4399],
    0.67849,
    -1.95537,
  );
  const av = fit(
    [-0.07771, 0.56727, -0.20238, -48.2991, 48.5833],
    [2.3384, 0.95545, 1.1452, 0.791669, 0.791459],
    [-0.76284, 0.54039, 0.26809, 0.116226, 0.116479],
    -0.053739,
    0.83433,
  );
  // Circular polarization (tau=45°): average H/V as specified in P.838-3.
  return { kh, kv, ah, av, k: (kh + kv) / 2, alpha: (kh * ah + kv * av) / (kh + kv) };
}
function cloudCoefficient(f) {
  // 0°C liquid water, double Debye dielectric model
  const th = 300 / 273.15 - 1,
    e0 = 77.66 + 103.3 * th,
    e1 = 0.0671 * e0,
    e2 = 3.52,
    fp = 20.2 - 146 * th + 316 * th * th,
    fs = 39.8 * fp,
    a = f / fp,
    b = f / fs;
  const ep = (e0 - e1) / (1 + a * a) + (e1 - e2) / (1 + b * b) + e2,
    ei = ((e0 - e1) * a) / (1 + a * a) + ((e1 - e2) * b) / (1 + b * b);
  return (0.819 * f * ei) / (ei * ei + (2 + ep) ** 2);
}
function gasCoefficients(f, rho) {
  // P.676-11 Annex 2, fixed surface P=1013 hPa, T=288 K; f<=40 GHz.
  const dry = f * f * 0.001 * (7.2 / (f * f + 0.34) + 0.62 / ((54 - f) ** 1.16 + 0.83));
  const a = 0.955 + 0.006 * rho,
    b = 0.735 + 0.0353 * rho,
    asym = (x) => 1 + ((f - x) / (f + x)) ** 2;
  const terms =
    ((3.98 * a) / ((f - 22.235) ** 2 + 9.42 * a * a)) * asym(22) +
    (11.96 * a) / ((f - 183.31) ** 2 + 11.14 * a * a) +
    (0.081 * a) / ((f - 321.226) ** 2 + 6.29 * a * a) +
    (3.66 * a) / ((f - 325.153) ** 2 + 9.22 * a * a) +
    (25.37 * a) / (f - 380) ** 2 +
    (17.4 * a) / (f - 448) ** 2 +
    ((844.6 * a) / (f - 557) ** 2) * asym(557) +
    ((290 * a) / (f - 752) ** 2) * asym(752) +
    ((83328 * b) / (f - 1780) ** 2) * asym(1780);
  const wet = terms * f * f * rho * 0.0001;
  // Equivalent heights approximated as uniform curved layers, not a full vertical profile.
  const hd = Math.min(
    10.7,
    (6.1 / 1.17) *
      (1 +
        (4.64 / 1.066) * Math.exp(-(((f - 59.7) / (2.87 + 12.4 * Math.exp(-7.9))) ** 2)) +
        (0.14 * Math.exp(2.21)) / ((f - 118.75) ** 2 + 0.031 * Math.exp(2.2)) +
        ((0.0114 / 1.14) * f * (-0.0247 + 0.0001 * f + 1.61e-6 * f * f)) /
          (1 - 0.0169 * f + 4.1e-5 * f * f + 3.2e-7 * f ** 3)),
  );
  const sigma = 1.013 / (1 + Math.exp(-8.6 * 0.43)),
    hw =
      1.66 *
      (1 +
        (1.39 * sigma) / ((f - 22.235) ** 2 + 2.56 * sigma) +
        (3.37 * sigma) / ((f - 183.31) ** 2 + 4.69 * sigma) +
        (1.58 * sigma) / ((f - 325.1) ** 2 + 2.89 * sigma));
  return { dry, wet, hd, hw };
}
function coefficients(f, water) {
  return { ...rainCoefficients(f), ...gasCoefficients(f, water), cloudK: cloudCoefficient(f) };
}
function rfPropagation(el, range, rate, q) {
  if (
    ![el, range, rate, q.freq, q.budget, q.vtec, q.rain, q.water, q.cloud, q.rainH, q.capture].every(
      Number.isFinite,
    ) ||
    el < 0 ||
    el > 90 + 1e-8 ||
    range <= 0 ||
    q.freq < 1 ||
    q.freq > 40
  )
    return null;
  const f = q.freq * 1e9,
    k = coefficients(q.freq, q.water),
    dryPath = shellPath(0, k.hd, el, range),
    wetPath = shellPath(0, k.hw, el, range),
    rainPath = shellPath(0, q.rainH, el, range),
    cloudPath = shellPath(1, 3, el, range);
  const gas = k.dry * dryPath + k.wet * wetPath,
    rain = k.k * q.rain ** k.alpha * rainPath,
    cloud = (k.cloudK * q.cloud * cloudPath) / 2,
    atmos = gas + rain + cloud;
  const stec = slantTEC(el, range, q.vtec),
    ionoMeters = (40.3 * stec * 1e16) / (f * f),
    ionoNs = (ionoMeters / (C * 1000)) * 1e9;
  const fspl = 20 * Math.log10((4 * Math.PI * range * f) / C),
    total = fspl + atmos,
    margin = q.budget - total,
    df = (-f * rate) / C,
    residual = df;
  return {
    el,
    range,
    rate,
    freq: q.freq,
    gas,
    rain,
    cloud,
    atmos,
    stec,
    ionoMeters,
    ionoNs,
    phaseAdvanceNs: -ionoNs,
    fspl,
    total,
    margin,
    df,
    residual,
    delay: (range / C) * 1000 + ionoNs / 1e6,
    usable: margin >= -1e-8 && Math.abs(residual) <= q.capture * 1000 + 1e-8,
    dryPath,
    wetPath,
    rainPath,
    cloudPath,
  };
}

import { angle, latlon, sub, dot, unit, add, mul, norm, clear } from "./orbit.mjs";
export { rainCoefficients, slantTEC, rfPropagation };
export function interpolate(grid, lat, lon, ms) {
  if (![lat, lon, ms].every(Number.isFinite) || grid.length !== 2) return null;
  const [a, b] = grid;
  if (ms < a.time || ms > b.time || b.time <= a.time) return null;
  const x = (lon - 2.5) / 5,
    y = (lat - 48.75) / 2.5;
  if (x < 0 || x > 2 || y < 0 || y > 1) return null;
  const i = Math.min(1, Math.floor(x)),
    f = x - i;
  const rows = grid.map(({ cells }) => {
    const q = [i, i + 1, i + 3, i + 4].map((k) => cells[k]);
    if (
      !q.every(
        (c) => c && Number.isFinite(c.tec) && c.tec >= 0 && Number.isInteger(c.flag) && c.flag > 0,
      )
    )
      return null;
    return (1 - y) * ((1 - f) * q[0].tec + f * q[1].tec) + y * ((1 - f) * q[2].tec + f * q[3].tec);
  });
  if (rows.includes(null)) return null;
  return rows[0] + ((rows[1] - rows[0]) * (ms - a.time)) / (b.time - a.time);
}
export const wrap = (x) => ((((x + 180) % 360) + 360) % 360) - 180;
const mechanics = { speed: 24, accel: 12, lag: 0.2, dead: 0.02, min: 5, max: 89, limit: 270 };
export function track(old, target, dt, limits = {}) {
  const q = { ...mechanics, ...limits };
  if (
    ![dt, old.az, old.el, target.el, target.az, old.va ?? 0, old.ve ?? 0, ...Object.values(q)].every(
      Number.isFinite,
    ) ||
    dt <= 0 ||
    dt > 1 ||
    q.lag < 0 ||
    q.speed <= 0 ||
    q.accel <= 0 ||
    q.dead < 0 ||
    q.min >= q.max ||
    q.limit <= 0
  )
    throw RangeError("servo");
  const axis = (p, v, d, min, max) => {
    const e = Math.abs(d) <= q.dead ? 0 : d,
      goal = clamp(e / (q.lag + dt), -q.speed, q.speed);
    const rate = clamp(goal, v - q.accel * dt, v + q.accel * dt);
    const x = clamp(p + dt * rate, min, max);
    return [x, x === min || x === max ? 0 : rate];
  };
  const [az, va] = axis(old.az, old.va ?? 0, wrap(target.az - old.az), -q.limit, q.limit);
  const [el, ve] = axis(old.el, old.ve ?? 0, target.el - old.el, q.min, q.max);
  return { az, el, va, ve, error: angle(latlon(el, az, 1), latlon(target.el, target.az, 1)) };
}
export const profiles = {
  up: { freq: 30, eirp: 40, rx: 30 },
  down: { freq: 20, eirp: 37, rx: 32 },
  isl: { freq: 26, eirp: 50, rx: 42 },
};
export function link(kind, sight, settings = {}) {
  if (!Object.hasOwn(profiles, kind)) throw RangeError("RF");
  const q = {
    ...profiles[kind],
    temp: 290,
    width: 20e6,
    bps: 1e7,
    threshold: 8,
    line: 2,
    offset: 0,
    beam: 6,
    pol: 0,
    oscPpm: 0.1,
    noiseHz: 70,
    lag: 0.25,
    capture: 50000,
    rain: 0,
    rainH: 4,
    water: 5,
    cloud: 0,
    vtec: 20,
    ...settings,
  };
  const { el, range, rate, previousRate } = sight;
  if (
    ![el, range, rate, previousRate, ...Object.values(q)].every(Number.isFinite) ||
    sight.clear !== true ||
    range <= 0 ||
    q.freq < 1 ||
    q.freq > 40 ||
    ["temp", "width", "beam", "bps", "capture", "rainH"].some((k) => q[k] <= 0) ||
    ["vtec", "rain", "water", "cloud", "line", "lag"].some((k) => q[k] < 0) ||
    Math.abs(q.pol) > 90 ||
    Math.abs(q.offset) > 180 ||
    el > 90 ||
    (kind !== "isl" && el < 5)
  )
    return null;
  const hz = q.freq * 1e9,
    df = (-hz * rate) / C;
  const path =
    kind === "isl"
      ? {
          gas: 0,
          rain: 0,
          cloud: 0,
          stec: 0,
          ionoNs: 0,
          phaseAdvanceNs: 0,
          ionoMeters: 0,
          atmos: 0,
          fspl: 20 * Math.log10((4 * Math.PI * range * hz) / C),
        }
      : rfPropagation(el, range, rate, { ...q, budget: 0 });
  if (!path) return null;
  const residualHz =
    df + (hz * (rate + q.lag * (previousRate - rate))) / C + hz * q.oscPpm * 1e-6 + q.noiseHz;
  const pointing = 12 * (q.offset / q.beam) ** 2,
    polarization = -20 * Math.log10(Math.max(1e-12, Math.cos(q.pol * DEG)));
  const cn0 =
    q.eirp +
    q.rx -
    q.line -
    pointing -
    polarization -
    path.fspl -
    path.atmos +
    228.599167 -
    10 * Math.log10(q.temp);
  const ebn0 = cn0 - 10 * Math.log10(q.bps),
    margin = ebn0 - q.threshold;
  const maxBps = q.width * Math.log2(1 + 10 ** (cn0 / 10) / q.width);
  if (![maxBps, margin, residualHz].every(Number.isFinite)) return null;
  const ok = margin >= 0 && Math.abs(residualHz) <= q.capture && q.bps <= maxBps;
  return {
    kind,
    ok,
    params: q,
    df,
    residualHz,
    pointing,
    polarization,
    cn0,
    ebn0,
    margin,
    maxBps,
    delayMs: (range * 1000) / C + path.ionoNs / 1e6,
    fspl: path.fspl,
    gas: path.gas,
    rain: path.rain,
    cloud: path.cloud,
    stec: path.stec,
    ionoNs: path.ionoNs,
    phaseAdvanceNs: path.phaseAdvanceNs,
    ionoMeters: path.ionoMeters,
  };
}
export function intersat(a, b, previousA, previousB, settings = {}) {
  const v = sub(b.pos, a.pos),
    d = unit(v);
  const min = norm(add(a.pos, mul(d, clamp(-dot(a.pos, d), 0, norm(v)))));
  const rate = (p, q, u) => dot(sub(q.velocity, p.velocity), u);
  return link(
    "isl",
    {
      el: 0,
      range: norm(v),
      rate: rate(a, b, d),
      previousRate: rate(previousA, previousB, unit(sub(previousB.pos, previousA.pos))),
      clear: min > 7379 && clear(a.pos, b.pos),
    },
    settings,
  );
}
