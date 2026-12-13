import { records } from "./orbit.mjs";
const atlas = "https://atlas.ripe.net/api/v2/measurements/";
export const feeds = Object.freeze({
  gp: "https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=JSON",
  atlas: atlas + "1001/latest/?probe_ids=1&format=json",
  atlas6: atlas + "2001/latest/?probe_ids=1&format=json",
  ris: "https://stat.ripe.net/data/bgp-state/data.json?resource=193.0.14.0%2F24",
});
export function freshness(time, now, limit) {
  if (![time, now, limit].every(Number.isFinite) || time > now || limit < 0) return "UNAVAILABLE";
  return now - time <= limit ? "FRESH" : "STALE";
}
export function normalize(key, text) {
  if (!Object.hasOwn(feeds, key) || typeof text !== "string" || text.length > 262144)
    throw Error("feed");
  const raw = JSON.parse(text);
  if (key === "gp") {
    const r = records(text);
    if (r.length !== 1 || r[0].norad !== "25544") throw Error("ID");
    return { quality: "CATALOG", time: r[0].epoch, record: r[0] };
  }
  if (key === "ris") {
    const d = raw.data;
    if (
      raw.status !== "ok" ||
      d?.resource !== "193.0.14.0/24" ||
      !Array.isArray(d.bgp_state) ||
      d.bgp_state.length > 2500 ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ?$/.test(d.timestamp)
    )
      throw Error("RIS");
    const time = Date.parse(d.timestamp.replace(/Z?$/, "Z"));
    const row = d.bgp_state.find(
      (o) =>
        o.target_prefix === d.resource &&
        /^\d{2}-/.test(o.source_id) &&
        Array.isArray(o.path) &&
        o.path.length > 0 &&
        o.path.length < 100 &&
        o.path.every((a) => Number.isSafeInteger(a) && a > 0 && a < 4294967296),
    );
    if (!row || !Number.isFinite(time)) throw Error("no collector view");
    return {
      quality: "MEASURED",
      time,
      collector: "RRC" + row.source_id.slice(0, 2),
      prefix: d.resource,
      path: row.path,
    };
  }
  const v6 = key === "atlas6",
    r = raw?.[0];
  if (
    !Array.isArray(raw) ||
    raw.length !== 1 ||
    r?.type !== "ping" ||
    r.prb_id !== 1 ||
    r.af !== (v6 ? 6 : 4) ||
    r.msm_id !== (v6 ? 2001 : 1001) ||
    r.dst_addr !== (v6 ? "2001:7fd::1" : "193.0.14.129") ||
    ![r.timestamp, r.sent, r.rcvd].every(Number.isSafeInteger) ||
    r.timestamp <= 0 ||
    r.timestamp > 1e10 ||
    r.sent <= 0 ||
    r.rcvd < 0 ||
    r.rcvd > r.sent ||
    (r.rcvd > 0 && (!Number.isFinite(r.avg) || r.avg < 0))
  )
    throw Error("Atlas");
  return {
    quality: "MEASURED",
    time: r.timestamp * 1000,
    probe: 1,
    id: r.msm_id,
    af: r.af,
    sent: r.sent,
    received: r.rcvd,
    avgMs: r.rcvd ? r.avg : null,
  };
}

// One pre-release observation of the project website, stripped of addresses.
// These wall times do not identify a route or give segment propagation times.
export const website = {
  id: "web-20261213",
  quality: "MEASURED",
  observer: "test station",
  family: 4,
  start: "2026-12-13T18:29:18.218Z",
  source: "https://gratis-lernen.de/gratis-lernen/release.json",
  aMs: 2.592,
  aaaa: "ENODATA",
  status: 200,
  headersMs: 108.893,
  cache: "UNKNOWN",
  echoMs: [32, 32],
  route: "UNKNOWN",
};
