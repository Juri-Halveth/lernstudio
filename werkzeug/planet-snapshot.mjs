// Optional one-shot, local-only export. Never started by the site or the build.
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { resolve, join } from "node:path";
import { homedir } from "node:os";
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { feeds, normalize, freshness } from "../gratis-lernen/planet/sources.mjs";
import { digest } from "../gratis-lernen/planet/network.mjs";

async function atomic(path, record) {
  const tmp = path + "." + randomUUID() + ".tmp";
  await writeFile(tmp, JSON.stringify(record, null, 2), { flag: "wx", mode: 0o600 });
  await rename(tmp, path);
}
async function optional(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
export async function collect(
  key,
  { dir = join(homedir(), ".cache", "learning-planet"), get = fetch, now = Date.now() } = {},
) {
  if (!Object.hasOwn(feeds, key)) throw Error("not allowed");
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const cache = join(dir, key + ".json"),
    prior = await optional(cache);
  const limit = key === "gp" ? 7200000 : 900000;
  const stamp = (r) => ({
    ...r,
    freshness: r.error ? "STALE" : freshness(r.value.time, now, key === "gp" ? 86400000 : 3600000),
  });
  if (prior?.next > now) return prior.value ? stamp(prior) : prior;
  // One lease per time bucket, shared between simultaneous CLI invocations.
  await writeFile(join(dir, key + "-" + Math.floor(now / limit) + ".lease"), String(now), {
    flag: "wx",
    mode: 0o600,
  });
  const base = { key, source: feeds[key], attempt: now, next: now + limit };
  let result;
  try {
    const res = await get(feeds[key], {
      redirect: "error",
      signal: AbortSignal.timeout(12000),
      headers: prior?.etag ? { "If-None-Match": prior.etag } : {},
    });
    if (res.status === 304 && prior?.value)
      result = stamp({ ...prior, ...base, error: null, failures: 0 });
    else {
      if (!res.ok || Number(res.headers.get("content-length")) > 262144) throw Error("response");
      let n = 0;
      const chunks = [];
      for await (const part of res.body) {
        n += part.length;
        if (n > 262144) throw Error("limit");
        chunks.push(part);
      }
      const raw = Buffer.concat(chunks),
        sha256 = await digest(raw),
        file = key + "-" + now + "-" + sha256 + ".raw";
      await writeFile(join(dir, file), raw, { flag: "wx", mode: 0o600 });
      const value = normalize(key, new TextDecoder("utf-8", { fatal: true }).decode(raw));
      if (value.time > now + 300000 || prior?.value?.time > value.time) throw Error("clock");
      result = stamp({ ...base, value, sha256, file, etag: res.headers.get("etag"), failures: 0 });
    }
  } catch (e) {
    const failures = (prior?.failures ?? 0) + 1;
    result = {
      ...prior,
      ...base,
      failures,
      error: e.name,
      next: now + limit * 2 ** Math.min(4, failures - 1),
      freshness: prior?.value ? "STALE" : "UNAVAILABLE",
    };
  }
  await atomic(join(dir, key + "-" + now + ".json"), result);
  await atomic(cache, result);
  return result;
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const r = await collect(process.argv[2]);
  console.log(
    JSON.stringify({
      key: r.key,
      freshness: r.freshness,
      sha256: r.sha256,
      localFile: r.file,
      error: r.error,
    }),
  );
  if (r.error) process.exitCode = 1;
}
