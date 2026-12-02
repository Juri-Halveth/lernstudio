// EIP-6963 discovers installed EVM wallets without choosing one for the learner.
// Announced names are display data, never proof of a wallet's identity.
const fallbackName = "Browser-Wallet";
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

export function createWalletProviders({target = globalThis.window} = {}) {
  const entries = [];
  const listeners = new Set();
  let next = 1, disposed = false;
  function snapshot() {
    const totals = new Map();
    for (const entry of entries) totals.set(entry.name, (totals.get(entry.name) ?? 0) + 1);
    const seen = new Map();
    return entries.map(entry => {
      const count = (seen.get(entry.name) ?? 0) + 1;
      seen.set(entry.name, count);
      return Object.freeze({id:entry.id, name:totals.get(entry.name) > 1 ? `${entry.name} · ${count}` : entry.name});
    });
  }
  function notify() {
    const current = snapshot();
    for (const listener of listeners) listener(current);
  }
  function add(provider, name, announced) {
    if (disposed || !usable(provider)) return;
    const existing = entries.find(entry => entry.provider === provider);
    if (existing) {
      if (announced && (existing.name !== name || !existing.announced)) {
        existing.name = name;
        existing.announced = true;
        notify();
      }
      return;
    }
    if (entries.length >= 32) return;
    entries.push({id:`wallet-${next++}`, provider, name, announced});
    notify();
  }
  function announced(event) {
    try {
      const detail = event?.detail;
      if (!detail?.info || !detail?.provider) return;
      add(detail.provider, displayName(detail.info.name), true);
    } catch { /* A malformed injected announcement must not break the page. */ }
  }
  const attached = target && typeof target.addEventListener === "function"
    && typeof target.removeEventListener === "function" && typeof target.dispatchEvent === "function";
  if (attached) target.addEventListener("eip6963:announceProvider", announced);
  function refresh() {
    if (disposed) return snapshot();
    let legacy, trust, injected;
    try { legacy = target?.ethereum; } catch { legacy = null; }
    try { trust = target?.trustwallet?.ethereum; } catch { trust = null; }
    if (usable(trust)) add(trust, "Trust Wallet", false);
    // Older extensions may share window.ethereum and expose their individual
    // providers only through its non-standard providers array. LEVIATHAN uses
    // the same fallback, while EIP-6963 announcements remain authoritative for
    // the displayed name when the same object announces itself later.
    try { injected = Array.isArray(legacy?.providers) ? [...legacy.providers.slice(0, 20), legacy] : [legacy]; }
    catch { injected = [legacy]; }
    for (const candidate of injected) if (usable(candidate)) add(candidate, fallbackName, false);
    if (attached) target.dispatchEvent(new Event("eip6963:requestProvider"));
    return snapshot();
  }
  refresh();
  return Object.freeze({
    snapshot,
    getProvider(id) { return entries.find(entry => entry.id === id)?.provider ?? null; },
    subscribe(listener) {
      if (typeof listener !== "function" || disposed) throw new TypeError("Wallet listener unavailable.");
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      if (attached) target.removeEventListener("eip6963:announceProvider", announced);
      listeners.clear();
      entries.length = 0;
    }
  });
}
