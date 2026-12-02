import test from "node:test";
import assert from "node:assert/strict";
import { createWalletProviders } from "./wallet-providers.mjs";

const provider = () => ({request() {}, on() {}, removeListener() {}});
function announce(target, wallet, name) {
  const event = new Event("eip6963:announceProvider");
  event.detail = {info:{name},provider:wallet};
  target.dispatchEvent(event);
}

test("discovery asks for announcements, keeps the legacy provider and makes no RPC call", () => {
  const target = new EventTarget();
  let requests = 0, rpc = 0;
  target.ethereum = {request() { rpc++; }, on() {}, removeListener() {}};
  target.addEventListener("eip6963:requestProvider", () => { requests++; });
  const wallets = createWalletProviders({target});
  const first = wallets.snapshot();
  assert.equal(requests, 1);
  assert.equal(rpc, 0);
  assert.deepEqual(first, [{id:"wallet-1",name:"Browser-Wallet"}]);
  assert.equal(wallets.getProvider(first[0].id), target.ethereum);
  wallets.refresh();
  assert.equal(requests, 2);
  assert.deepEqual(wallets.snapshot(), first);
  wallets.dispose();
});

test("announced EIP-6963 wallets have stable distinct ids and names are display data", () => {
  const target = new EventTarget();
  const wallets = createWalletProviders({target});
  const a = provider(), b = provider();
  const notifications = [];
  const unsubscribe = wallets.subscribe(list => notifications.push(list));
  announce(target,a,"  Nebula\u202e Wallet  ");
  announce(target,a,"Nebula Wallet");
  announce(target,b,"Nebula Wallet");
  const list = wallets.snapshot();
  assert.deepEqual(list.map(x=>x.name),["Nebula Wallet · 1","Nebula Wallet · 2"]);
  assert.notEqual(list[0].id,list[1].id);
  assert.equal(wallets.getProvider(list[0].id),a);
  assert.equal(wallets.getProvider(list[1].id),b);
  assert.ok(notifications.length>=2);
  unsubscribe();
  wallets.dispose();
  announce(target,provider(),"Late wallet");
  assert.deepEqual(wallets.snapshot(),[]);
  assert.equal(wallets.getProvider(list[0].id),null);
});

test("a legacy provider announced later is deduplicated and renamed without changing its id", () => {
  const target = new EventTarget();
  const injected = provider();
  target.ethereum = injected;
  const wallets = createWalletProviders({target});
  const original = wallets.snapshot()[0].id;
  announce(target,injected,"Aurora");
  assert.deepEqual(wallets.snapshot(),[{id:original,name:"Aurora"}]);
  assert.equal(wallets.getProvider(original),injected);
  wallets.dispose();
});

test("LEVIATHAN legacy provider array keeps two selectable wallet objects", () => {
  const target = new EventTarget();
  const first = provider(), second = provider();
  target.ethereum = {providers:[first,second]};
  const wallets = createWalletProviders({target});
  const listed = wallets.snapshot();
  assert.deepEqual(listed.map(item=>item.name),["Browser-Wallet · 1","Browser-Wallet · 2"]);
  assert.equal(wallets.getProvider(listed[0].id),first);
  assert.equal(wallets.getProvider(listed[1].id),second);
  announce(target,second,"Second Wallet");
  assert.equal(wallets.getProvider(listed[1].id),second);
  assert.equal(wallets.snapshot()[1].name,"Second Wallet");
  wallets.dispose();
});

test("an empty legacy providers array cannot hide a usable parent wallet", () => {
  for (const children of [[],[{request(){}}]]) {
    const target = new EventTarget();
    target.ethereum = {...provider(),providers:children};
    const wallets = createWalletProviders({target});
    assert.equal(wallets.snapshot().length,1);
    assert.equal(wallets.getProvider(wallets.snapshot()[0].id),target.ethereum);
    wallets.dispose();
  }
});

test("LEVIATHAN Trust direct injection remains selectable beside the legacy slot", () => {
  const target = new EventTarget();
  const trust = provider(), legacy = provider();
  target.trustwallet = {ethereum:trust};
  target.ethereum = legacy;
  const wallets = createWalletProviders({target});
  const listed = wallets.snapshot();
  assert.deepEqual(listed.map(item=>item.name),["Trust Wallet","Browser-Wallet"]);
  assert.equal(wallets.getProvider(listed[0].id),trust);
  assert.equal(wallets.getProvider(listed[1].id),legacy);
  wallets.dispose();
});

test("malformed announcements are ignored rather than offered for sign-in", () => {
  const target = new EventTarget();
  target.ethereum = Object.defineProperty({},"request",{get() { throw Error("bad provider"); }});
  const wallets = createWalletProviders({target});
  announce(target,{request() {}},"Incomplete provider");
  const event = new Event("eip6963:announceProvider");
  Object.defineProperty(event,"detail",{get() { throw Error("bad metadata"); }});
  target.dispatchEvent(event);
  assert.deepEqual(wallets.snapshot(),[]);
  wallets.dispose();
});

test("an injected announcement flood cannot grow the visible chooser without bound", () => {
  const target = new EventTarget();
  const wallets = createWalletProviders({target});
  for (let i=0;i<40;i++) announce(target,provider(),"Wallet " + i);
  assert.equal(wallets.snapshot().length,32);
  wallets.dispose();
});
