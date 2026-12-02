// Only EVM providers exposed to this page can be discovered. Extension names
// and UUIDs are self-reported display data, not proof of identity or unlock.
const fallbackName = "Browser-Wallet";
const discoveryMs = 400;

function usable(provider) {
  try {
    return provider && typeof provider.request === "function"
      && typeof provider.on === "function" && typeof provider.removeListener === "function";
  } catch { return false; }
}
function displayName(value) {
  if (typeof value !== "string") return fallbackName;
  const clean = value.slice(0, 256).replace(/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/gu, " ").trim().replace(/\s+/gu, " ");
  return [...clean].slice(0, 48).join("") || fallbackName;
}
function announcedId(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    ? value.toLowerCase() : null;
}

export function createWalletProviders({target = globalThis.window, searchMs = discoveryMs} = {}) {
  if (!Number.isSafeInteger(searchMs) || searchMs < 0 || searchMs > 5000) throw new RangeError("Wallet discovery window is invalid.");
  const entries = [];
  const listeners = new Set();
  const conflictedUuids = new Set();
  const conflictedProviders = new Set();
  let next = 1, generation = 0, searching = false, disposed = false, timer;
  const attached = target && typeof target.addEventListener === "function"
    && typeof target.removeEventListener === "function" && typeof target.dispatchEvent === "function";

  function visible() {
    const announced = entries.filter(entry => entry.generation === generation && entry.source === "announcement" && !entry.conflict && !conflictedProviders.has(entry.provider));
    if (searching) return announced;
    // An independent legacy-only object remains usable beside EIP-6963
    // announcements. The same provider object is upgraded instead of repeated.
    return [...announced, ...entries.filter(entry => entry.generation === generation && entry.source === "legacy" && !entry.conflict && !conflictedProviders.has(entry.provider))];
  }
  function snapshot() {
    const shown = visible();
    const totals = new Map(), seen = new Map();
    for (const entry of shown) totals.set(entry.name, (totals.get(entry.name) ?? 0) + 1);
    return shown.map(entry => {
      const count = (seen.get(entry.name) ?? 0) + 1;
      seen.set(entry.name, count);
      return Object.freeze({id:entry.id, name:totals.get(entry.name) > 1 ? `${entry.name} · ${count}` : entry.name});
    });
  }
  function notify() {
    const current = snapshot();
    for (const listener of listeners) listener(current);
  }
  function add(provider, name, source, uuid = null) {
    if (disposed || !usable(provider)) return;
    if (source === "announcement" && uuid) {
      if (conflictedUuids.has(uuid)) {
        conflictedProviders.add(provider);
        const existing = entries.find(entry => entry.generation === generation && entry.provider === provider);
        if (existing) existing.conflict = true;
        notify();
        return;
      }
      const collision = entries.find(entry => entry.generation === generation && entry.source === "announcement"
        && entry.uuid === uuid && entry.provider !== provider);
      if (collision) {
        conflictedUuids.add(uuid);
        conflictedProviders.add(collision.provider);
        conflictedProviders.add(provider);
        collision.conflict = true;
        const second = entries.find(entry => entry.generation === generation && entry.provider === provider);
        if (second) second.conflict = true;
        notify();
        return;
      }
    }
    if (conflictedProviders.has(provider)) return;
    const existing = entries.find(entry => entry.provider === provider);
    if (existing) {
      const fromOlderSearch = existing.generation !== generation;
      existing.generation = generation;
      if (source === "announcement" || fromOlderSearch || existing.source !== "announcement") {
        existing.source = source;
        // Do not replace a direct-injection label with the generic alias.
        if (!(source === "legacy" && name === fallbackName && !fromOlderSearch && existing.name !== fallbackName)) existing.name = name;
        existing.uuid = uuid;
      }
      existing.conflict = false;
      notify();
      return;
    }
    // A replacement search must never offer an old injected provider object.
    if (entries.length >= 32) {
      for (let i=entries.length-1;i>=0;i--) if (entries[i].generation !== generation) entries.splice(i,1);
    }
    if (entries.length >= 32) return;
    entries.push({id:`wallet-${next++}`, provider, name, source, uuid, generation, conflict:false});
    notify();
  }
  function announced(event) {
    try {
      const detail = event?.detail;
      if (!detail?.info || !detail?.provider) return;
      add(detail.provider, displayName(detail.info.name), "announcement", announcedId(detail.info.uuid));
    } catch { /* A malformed injected announcement must not break the page. */ }
  }
  if (attached) target.addEventListener("eip6963:announceProvider", announced);

  function refresh() {
    if (disposed) return snapshot();
    clearTimeout(timer);
    generation++;
    conflictedUuids.clear();
    conflictedProviders.clear();
    searching = attached;
    notify();
    let legacy, trust, children;
    try { legacy = target?.ethereum; } catch { legacy = null; }
    try { trust = target?.trustwallet?.ethereum; } catch { trust = null; }
    if (usable(trust)) add(trust, "Trust Wallet", "legacy");
    try { children = Array.isArray(legacy?.providers) ? legacy.providers.slice(0,20).filter(usable) : []; }
    catch { children = []; }
    // The aggregate parent routes to a child; do not offer it as another wallet.
    for (const child of children.length ? children : [legacy]) if (usable(child)) add(child, fallbackName, "legacy");
    if (attached) {
      try { target.dispatchEvent(new Event("eip6963:requestProvider")); } catch { /* Continue with legacy fallback. */ }
      timer = setTimeout(() => {
        if (disposed) return;
        searching = false;
        for (let i=entries.length-1;i>=0;i--) if (entries[i].generation !== generation) entries.splice(i,1);
        notify();
      }, searchMs);
    } else searching = false;
    notify();
    return snapshot();
  }
  refresh();
  return Object.freeze({
    snapshot,
    isSearching() { return searching; },
    hasConflict() { return entries.some(entry => entry.generation === generation && entry.source === "announcement" && entry.conflict); },
    getProvider(id) { return visible().find(entry => entry.id === id)?.provider ?? null; },
    subscribe(listener) {
      if (typeof listener !== "function" || disposed) throw new TypeError("Wallet listener unavailable.");
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      clearTimeout(timer);
      if (attached) target.removeEventListener("eip6963:announceProvider", announced);
      listeners.clear();
      entries.length = 0;
    }
  });
}
