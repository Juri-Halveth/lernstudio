import test from "node:test";
import assert from "node:assert/strict";
import { createWalletProviders } from "./wallet-directory.mjs";

const provider = () => ({request() {}, on() {}, removeListener() {}});
const settle = () => new Promise(resolve => setTimeout(resolve, 15));
const uuid = "12345678-1234-4123-8123-123456789abc";
function announce(target, wallet, name, id = uuid) {
  const event = new Event("eip6963:announceProvider");
  event.detail = {info:{name,uuid:id},provider:wallet};
  target.dispatchEvent(event);
}

test("one discovery pass waits for announcements, prefers them over legacy and makes no RPC call", async () => {
  const target = new EventTarget();
  let requests = 0, rpc = 0;
  target.ethereum = {request() { rpc++; }, on() {}, removeListener() {}};
  const announced = provider();
  target.addEventListener("eip6963:requestProvider", () => { requests++; announce(target, announced, "Aurora"); });
  const wallets = createWalletProviders({target,searchMs:0});
  assert.equal(requests,1);
  assert.equal(rpc,0);
  assert.deepEqual(wallets.snapshot(),[{id:"wallet-2",name:"Aurora"}]);
  assert.equal(wallets.getProvider("wallet-1"),null);
  assert.equal(wallets.getProvider("wallet-2"),announced);
  await settle();
  assert.equal(wallets.isSearching(),false);
  assert.deepEqual(wallets.snapshot(),[{id:"wallet-2",name:"Aurora"},{id:"wallet-1",name:"Browser-Wallet"}]);
  assert.equal(wallets.getProvider("wallet-1"),target.ethereum);
  wallets.dispose();
});

test("legacy fallback appears only after discovery ends and replaced provider goes stale", async () => {
  const target = new EventTarget();
  const first = provider(), second = provider();
  target.ethereum = first;
  const wallets = createWalletProviders({target,searchMs:0});
  assert.deepEqual(wallets.snapshot(),[]);
  assert.equal(wallets.isSearching(),true);
  await settle();
  const oldId = wallets.snapshot()[0].id;
  assert.equal(wallets.getProvider(oldId),first);
  target.ethereum = second;
  wallets.refresh();
  assert.equal(wallets.getProvider(oldId),null);
  assert.deepEqual(wallets.snapshot(),[]);
  await settle();
  assert.deepEqual(wallets.snapshot().map(item=>item.name),["Browser-Wallet"]);
  assert.equal(wallets.getProvider(wallets.snapshot()[0].id),second);
  wallets.dispose();
});

test("late EIP announcement coexists with an independent legacy provider", async () => {
  const target = new EventTarget();
  const legacy = provider(), newWallet = provider();
  target.ethereum = legacy;
  const wallets = createWalletProviders({target,searchMs:0});
  await settle();
  const legacyId = wallets.snapshot()[0].id;
  announce(target,newWallet,"New Wallet");
  assert.deepEqual(wallets.snapshot().map(item=>item.name),["New Wallet","Browser-Wallet"]);
  assert.equal(wallets.getProvider(legacyId),legacy);
  assert.equal(wallets.getProvider(wallets.snapshot()[0].id),newWallet);
  wallets.dispose();
});

test("an announced provider absent from the next search cannot be selected", async () => {
  const target = new EventTarget();
  const item = provider();
  let requests = 0;
  target.addEventListener("eip6963:requestProvider",()=>{ if(++requests===1)announce(target,item,"Once"); });
  const wallets = createWalletProviders({target,searchMs:0});
  const oldId = wallets.snapshot()[0].id;
  wallets.refresh();
  assert.deepEqual(wallets.snapshot(),[]);
  assert.equal(wallets.getProvider(oldId),null);
  await settle();
  assert.deepEqual(wallets.snapshot(),[]);
  wallets.dispose();
});

test("legacy aggregate parent is not another wallet when usable children exist", async () => {
  const target = new EventTarget();
  const first = provider(), second = provider(), parent = {...provider(),providers:[first,second]};
  target.ethereum = parent;
  const wallets = createWalletProviders({target,searchMs:0});
  await settle();
  const listed = wallets.snapshot();
  assert.deepEqual(listed.map(item=>item.name),["Browser-Wallet · 1","Browser-Wallet · 2"]);
  assert.equal(wallets.getProvider(listed[0].id),first);
  assert.equal(wallets.getProvider(listed[1].id),second);
  assert.equal(listed.some(item=>wallets.getProvider(item.id)===parent),false);
  wallets.dispose();
});

test("the same provider object announced through EIP and legacy has one selectable entry", async () => {
  const target = new EventTarget();
  const same = provider();
  target.ethereum = same;
  target.addEventListener("eip6963:requestProvider",()=>announce(target,same,"Aurora"));
  const wallets = createWalletProviders({target,searchMs:0});
  await settle();
  assert.deepEqual(wallets.snapshot().map(item=>item.name),["Aurora"]);
  assert.equal(wallets.getProvider(wallets.snapshot()[0].id),same);
  wallets.dispose();
});

test("a parent remains the fallback if its child array has no usable providers", async () => {
  for (const children of [[],[{request(){}}]]) {
    const target = new EventTarget();
    target.ethereum = {...provider(),providers:children};
    const wallets = createWalletProviders({target,searchMs:0});
    await settle();
    assert.equal(wallets.snapshot().length,1);
    assert.equal(wallets.getProvider(wallets.snapshot()[0].id),target.ethereum);
    wallets.dispose();
  }
});

test("a repeated UUID from different objects is held instead of silently switching providers", async () => {
  const target = new EventTarget();
  const first = provider(), second = provider();
  target.addEventListener("eip6963:requestProvider",()=>{
    announce(target,first,"First",uuid);
    announce(target,second,"Second",uuid);
  });
  const wallets = createWalletProviders({target,searchMs:0});
  assert.deepEqual(wallets.snapshot(),[]);
  announce(target,first,"First",uuid);
  assert.deepEqual(wallets.snapshot(),[]);
  await settle();
  assert.deepEqual(wallets.snapshot(),[]);
  assert.equal(wallets.hasConflict(),true);
  wallets.dispose();
});

test("an alternate UUID cannot revive a provider involved in a collision", () => {
  const target = new EventTarget();
  const first = provider(), second = provider();
  const otherUuid = "87654321-4321-4213-8213-cba987654321";
  const wallets = createWalletProviders({target,searchMs:0});
  announce(target,first,"First",uuid);
  announce(target,second,"Second",otherUuid);
  assert.equal(wallets.snapshot().length,2);
  announce(target,first,"First",otherUuid);
  assert.deepEqual(wallets.snapshot(),[]);
  announce(target,first,"First",uuid);
  assert.deepEqual(wallets.snapshot(),[]);
  wallets.dispose();
});

test("repeated object retains its selectable identity and self-reported name is sanitized", () => {
  const target = new EventTarget();
  const item = provider();
  const wallets = createWalletProviders({target,searchMs:0});
  announce(target,item,"  Nebula\u202e Wallet  ");
  const firstId = wallets.snapshot()[0].id;
  announce(target,item,"Nebula Wallet");
  assert.deepEqual(wallets.snapshot(),[{id:firstId,name:"Nebula Wallet"}]);
  wallets.dispose();
  announce(target,item,"Late wallet");
  assert.deepEqual(wallets.snapshot(),[]);
});

test("direct Trust injection is a fallback and a malformed provider is omitted", async () => {
  const target = new EventTarget();
  const trust = provider();
  target.trustwallet = {ethereum:trust};
  target.ethereum = Object.defineProperty({},"request",{get() { throw Error("bad provider"); }});
  const wallets = createWalletProviders({target,searchMs:0});
  announce(target,{request() {}},"Incomplete provider");
  const event = new Event("eip6963:announceProvider");
  Object.defineProperty(event,"detail",{get() { throw Error("bad metadata"); }});
  target.dispatchEvent(event);
  await settle();
  assert.deepEqual(wallets.snapshot().map(item=>item.name),["Trust Wallet"]);
  assert.equal(wallets.getProvider(wallets.snapshot()[0].id),trust);
  wallets.dispose();
});

test("the direct Trust label survives a second legacy alias for the same object", async () => {
  const target = new EventTarget();
  const trust = provider();
  target.trustwallet = {ethereum:trust};
  target.ethereum = trust;
  const wallets = createWalletProviders({target,searchMs:0});
  await settle();
  assert.deepEqual(wallets.snapshot().map(item=>item.name),["Trust Wallet"]);
  assert.equal(wallets.getProvider(wallets.snapshot()[0].id),trust);
  wallets.dispose();
});

test("an injected announcement flood is bounded", () => {
  const target = new EventTarget();
  const wallets = createWalletProviders({target,searchMs:0});
  for (let i=0;i<40;i++) announce(target,provider(),"Wallet " + i,`00000000-0000-4000-8000-${String(i).padStart(12,"0")}`);
  assert.equal(wallets.snapshot().length,32);
  wallets.dispose();
});
