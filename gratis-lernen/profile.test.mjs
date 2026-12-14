import { workshopRequirements } from "./workshop-models.mjs";
import { lessons as workshops } from "./catalog/missions.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createProfile, makeLegacyTransfer } from "./profile.mjs";

const origin = "https://gratis-lernen.de";
const issued = Date.parse("2026-01-01T00:00:00Z");
// Signatures for this single public test message. These are isolated fixtures.
const addresses = ["0x5A69d9b19A515BB18459B6B7FDd219F4d7adD66e", "0x0cCafEb7f1aFcC9bE80998902D1EfCbF71FE91B7"];
const signatures = [
  "0xacf420aa33a6aec02a2322545a3b730c5d4f43f57bdee21419d1eb64bded6523131e1bff686786dd1218d9be965a4ac497bc695ad3c986646614160da6d547231c",
  "0xe550850c5a012d336d4b9e688dcb0b32698b6a9b916b7ba5b30330d9445e427c7fc52426d709fd483baca1ceec61fb8a85f1fa8755387795608d56cae50e35f81b"
];
class Storage {
  values = new Map();
  get length() { return this.values.size; }
  key(index) { return [...this.values.keys()][index] ?? null; }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
}
function setup(overrides = {}) {
  const storage = new Storage();
  const provider = new EventEmitter();
  const methods = [];
  provider.request = async ({ method, params }) => {
    methods.push(method);
    if (method === "eth_chainId") return "0x1";
    if (method === "eth_requestAccounts") return [addresses[0]];
    assert.equal(method, "personal_sign");
    assert.equal(params[1], addresses[0].toLowerCase());
    const message = Buffer.from(params[0].slice(2), "hex").toString("utf8");
    assert.match(message, /Open the local learning profile on this device/);
    assert.match(message, /Origin: https:\/\/gratis-lernen.de/);
    return signatures[0];
  };
  const crypto = { subtle: globalThis.crypto.subtle, getRandomValues: bytes => bytes.fill(0x5a) };
  const options = { storage, provider, crypto, origin, now: () => issued, events: new EventTarget(), ...overrides };
  return { profile: createProfile(options), options, methods };
}
test("guest marks are independent keys, retained across tabs and reloads", () => {
  const { profile, options, methods } = setup();
  const second = createProfile(options);
  profile.complete("eins");
  second.complete("zwei");
  profile.complete("eins");
  options.events.dispatchEvent(Object.assign(new Event("storage"), { key: "gratis-lernen:progress:v1:guest:zwei" }));
  assert.deepEqual(profile.snapshot().completed, ["eins", "zwei"]);
  assert.deepEqual(createProfile(options).snapshot().completed, ["eins", "zwei"]);
  assert.deepEqual(methods, []);
});
test("local signature unlocks the correct namespace; no automatic sign-in after reload", async () => {
  const { profile, options, methods } = setup();
  profile.complete("guest-first");
  assert.deepEqual((await profile.connect("en")).completed, []);
  profile.complete("wallet-only");
  assert.deepEqual(methods, ["eth_requestAccounts", "eth_chainId", "personal_sign"]);
  assert.doesNotMatch(JSON.stringify([...options.storage.values]), /0x5A69|0xacf4/i);
  assert.deepEqual(createProfile(options).snapshot().completed, ["guest-first"]);
  assert.deepEqual((await profile.connect("en")).completed, ["wallet-only"]);
  options.provider.emit("accountsChanged", [addresses[1]]);
  assert.equal(profile.snapshot().kind, "guest");
  assert.deepEqual(profile.snapshot().completed, ["guest-first"]);
  options.provider.request = async ({ method }) => method === "eth_requestAccounts" ? [addresses[1]] : method === "eth_chainId" ? "0x1" : signatures[1];
  assert.deepEqual((await profile.connect("en")).completed, []);
});
test("explicit wallet choice uses only the chosen provider and retains account-change protection", async () => {
  const { profile, options, methods } = setup();
  const chosen = new EventEmitter();
  const chosenMethods = [];
  chosen.request = async ({method}) => {
    chosenMethods.push(method);
    if (method === "eth_requestAccounts") return [addresses[0]];
    if (method === "eth_chainId") return "0x1";
    if (method === "personal_sign") return signatures[0];
    throw Error("Unexpected RPC");
  };
  assert.equal((await profile.connect("en", chosen)).kind,"wallet");
  assert.deepEqual(chosenMethods,["eth_requestAccounts","eth_chainId","personal_sign"]);
  assert.deepEqual(methods,[]);
  assert.equal(options.provider.listenerCount("accountsChanged"),0);
  chosen.emit("accountsChanged",[addresses[1]]);
  assert.equal(profile.snapshot().kind,"guest");
  assert.equal(chosen.listenerCount("accountsChanged"),0);
  await assert.rejects(() => profile.connect("en", null),{code:"NO_WALLET"});
});
test("fresh nonce, address, origin and deadline all bind a signature", async () => {
  for (const mismatch of ["nonce", "origin", "chain", "signer", "expired"]) {
    let calls = 0;
    const overrides = mismatch === "origin" ? { origin: "https://not-the-signed-origin.example" }
      : mismatch === "expired" ? { now: () => calls++ ? issued + 300000 : issued } : {};
    const { profile, options } = setup(overrides);
    if (mismatch === "nonce") options.crypto.getRandomValues = bytes => bytes.fill(0x33);
    options.provider.request = async ({ method }) => method === "eth_requestAccounts" ? [addresses[0]]
      : method === "eth_chainId" ? mismatch === "chain" ? "0x2" : "0x1"
      : mismatch === "signer" ? signatures[1] : signatures[0];
    await assert.rejects(() => profile.connect("en"), { code: mismatch === "expired" ? "EXPIRED" : "INVALID_SIGNATURE" });
    assert.equal(profile.snapshot().kind, "guest");
  }
});
test("reject, malformed signature, missing wallet and insecure origin keep guest usable", async () => {
  for (const reason of ["NO_WALLET", "UNAVAILABLE", "INVALID_SIGNATURE", "REJECTED"]) {
    const { profile, options } = setup(reason === "NO_WALLET" ? { provider: {} } : reason === "UNAVAILABLE" ? { origin: "http://example.test" } : {});
    options.provider.request &&= async ({ method }) => {
      if (method === "eth_chainId") return "0x1";
    if (method === "eth_requestAccounts") return [addresses[0]];
      if (reason === "REJECTED") throw Object.assign(new Error(), { code: 4001 });
      return "bad";
    };
    await assert.rejects(() => profile.connect("en"), { code: reason });
    assert.deepEqual(profile.complete("keep-learning").completed, ["keep-learning"]);
  }
});
test("unsupported personal_sign reports the missing wallet capability", async () => {
  for (const rpcCode of [-32601, 4200]) {
    const { profile, options } = setup();
    options.provider.request = async ({ method }) => {
      if (method === "eth_requestAccounts") return [addresses[0]];
      if (method === "eth_chainId") return "0x1";
      throw Object.assign(new Error("unsupported method"), { code: rpcCode });
    };
    await assert.rejects(() => profile.connect("en"), { code: "SIGNATURE_UNSUPPORTED" });
    assert.equal(profile.snapshot().kind, "guest");
  }
});
test("wallet permission, pending request and connection failures remain distinct", async () => {
  for (const [rpcCode, expected] of [[-32002,"WALLET_REQUEST_PENDING"],[4100,"WALLET_UNAUTHORIZED"],[4900,"WALLET_DISCONNECTED"],[4901,"WALLET_DISCONNECTED"]]) {
    const { profile, options } = setup();
    options.provider.request = async () => { throw Object.assign(new Error("wallet refused"), {code:rpcCode}); };
    await assert.rejects(() => profile.connect("en"), {code:expected});
    assert.equal(profile.snapshot().kind,"guest");
  }
});
test("a silent wallet request times out while local guest progress remains usable", async () => {
  const { profile, options } = setup({ walletTimeoutMs: 5 });
  options.provider.request = async () => new Promise(() => {});
  await assert.rejects(() => profile.connect("en"), { code: "WALLET_TIMEOUT" });
  assert.equal(profile.snapshot().kind, "guest");
  assert.deepEqual(profile.complete("after-timeout").completed, ["after-timeout"]);
});
test("account changed while the wallet dialog was open cancels even a valid pending signature", async () => {
  const { profile, options } = setup();
  let resolveSignature, ready;
  const waiting = new Promise(resolve => { ready = resolve; });
  options.provider.request = async ({ method }) => {
    if (method === "eth_chainId") return "0x1";
    if (method === "eth_requestAccounts") return [addresses[0]];
    ready();
    return new Promise(resolve => { resolveSignature = resolve; });
  };
  const pending = profile.connect("en");
  await waiting;
  options.provider.emit("accountsChanged", [addresses[1]]);
  resolveSignature(signatures[0]);
  await assert.rejects(pending, { code: "ACCOUNT_CHANGED" });
  assert.equal(profile.snapshot().kind, "guest");
});
test("first permission notification for the chosen account is accepted", async () => {
  const { profile, options } = setup();
  options.provider.request = async ({ method }) => {
    if (method === "eth_chainId") return "0x1";
    if (method === "eth_requestAccounts") {
      options.provider.emit("accountsChanged", [addresses[0]]);
      return [addresses[0]];
    }
    return signatures[0];
  };
  assert.equal((await profile.connect("en")).kind, "wallet");
  profile.dispose();
  assert.equal(options.provider.listenerCount("accountsChanged"), 0);
});
test("denied storage retains in-session data and permits a portable local backup", () => {
  const { profile } = setup({ storage: { get length() { throw Error("denied"); }, setItem() { throw Error("denied"); } } });
  assert.equal(profile.complete("lesson-1").persistent, false);
  assert.deepEqual(JSON.parse(profile.exportProgress()), { schema: "gratis-lernen/profile-backup/v2", completed: ["lesson-1"], identity:profile.snapshot().identity, legacy:[] });
  const { profile: restored } = setup();
  restored.complete("lesson-2");
  assert.deepEqual(restored.importProgress(profile.exportProgress()).completed, ["lesson-1", "lesson-2"]);
  assert.throws(() => restored.importProgress('{"schema":"gratis-lernen/progress/v1","completed":["valid","/invalid"]}'), { code: "INVALID_PROGRESS" });
  assert.deepEqual(restored.snapshot().completed, ["lesson-1", "lesson-2"]);
});
test("legacy guest scopes follow current generation and explicitly selected IDs", () => {
  const { profile, options: { storage } } = setup();
  const legacyIds = ["old-a", "old-b", "old-c", "private"];
  storage.setItem("lernstudio_guest:lernstudio_open_v1", JSON.stringify({ version: 1, generation: "g_now", done: { "old-a": true } }));
  storage.setItem("lernstudio_guest:lernstudio_open_v1:g_now:done:old-b", "1");
  storage.setItem("lernstudio_guest:lernstudio_open_v1:g_retired:done:old-c", "1");
  storage.setItem("lernstudio_account_other:lernstudio_open_v1", JSON.stringify({ version: 1, done: { private: true } }));
  assert.deepEqual(profile.legacyCompleted({ legacyIds }), ["old-a", "old-b"]);
  assert.deepEqual(profile.snapshot().completed, []);
  const file = JSON.stringify({ dv: 5, name: "unnecessary", done: { "old-c": true, "old-a": false } });
  assert.deepEqual(profile.importProgress(file, { legacyIds }).completed, ["old-c"]);
  assert.equal(profile.importProgress(file, { legacyIds: ["unknown"] }).legacyCount, 1);
  assert.deepEqual(JSON.parse(profile.legacyArchive()[0]).unmapped, ["old-c"]);
  assert.doesNotMatch(profile.exportProgress(), /unnecessary|private/);
});
test("local identity and archives persist with the selected wallet or guest", async () => {
  const {profile,options}=setup();
  const guestId=profile.snapshot().identity.id;
  profile.setIdentity({alias:"Igel",avatar:"owl",color:"mint"});
  assert.equal(createProfile(options).snapshot().identity.alias,"Igel");
  assert.equal((await profile.connect("en")).identity.alias,"");
  profile.setIdentity({alias:"Stern",avatar:"star"});
  options.provider.emit("chainChanged","0x2");
  assert.equal(profile.snapshot().kind,"guest");
  assert.equal(profile.snapshot().identity.id,guestId);
  assert.equal(profile.snapshot().identity.alias,"Igel");
  assert.equal((await profile.connect("en")).identity.alias,"Stern");
  for(const update of [{color:"url(https://example.test)"},{avatar:"remote"},{alias:"bad\u202ealias"},{alias:"A".repeat(41)},{id:"another"}])
    assert.throws(()=>profile.setIdentity(update),{code:"INVALID_IDENTITY"});
  assert.equal(profile.snapshot().identity.alias,"Stern");
  const file=JSON.parse(profile.exportProgress());
  file.identity.image="https://example.test/picture";
  assert.throws(()=>profile.importProgress(JSON.stringify(file)));
  await assert.rejects(()=>profile.setImage(new Blob(["<svg xmlns='http://www.w3.org/2000/svg'/>"],{type:"image/svg+xml"})),{code:"INVALID_IMAGE"});
});

test("older notes, expedition and parent course stay in the local archive as selected", () => {
  const {profile,options}=setup();
  const note={schema:"lernstudio.learning-packet.v1",id:"notiz-1",title:"Mein Lernweg",lessonId:null,observation:"Abstand messen",question:"Wie weit?",source:{kind:"USER_NOTE",ref:null},publication:"LOCAL_DRAFT_ONLY",recordedAt:"2026-01-01T12:00:00Z"};
  const expedition={version:1,solved:["arrival-1"]};
  const parents={format:"lernstudio.eltern.progress",version:1,done:["mail"],cursor:{id:"photos",step:2},theme:"dark",large:true};
  options.storage.setItem("lernstudio.eltern.progress.v1",JSON.stringify(parents));
  options.storage.setItem("lernstudio_expedition_v1:guest",JSON.stringify(expedition));
  options.storage.setItem("lernstudio_expedition_v1:someone-else",JSON.stringify({version:1,solved:["secret"]}));
  assert.deepEqual(profile.snapshot().completed,[]);
  assert.equal(profile.legacyArchive().length,0);
  assert.equal(profile.legacyFiles().length,2);
  for(const text of [...profile.legacyFiles(),JSON.stringify(note)])profile.importProgress(text);
  assert.equal(profile.legacyArchive().length,3);
  assert.doesNotMatch(profile.exportProgress(),/secret/);
  assert.deepEqual(profile.snapshot().completed,[]);
  assert.deepEqual(createProfile(options).legacyArchive(),profile.legacyArchive());
  assert.throws(()=>profile.importProgress(JSON.stringify({...note,publication:"PUBLIC"})),{code:"INVALID_PROGRESS"});
  assert.throws(()=>profile.importProgress(JSON.stringify({...parents,cursor:{id:"x",step:-1}})),{code:"INVALID_PROGRESS"});
});

test("encrypted backup restores the complete profile and rejects tampering before writes",async()=>{
  const {profile}=setup({crypto:globalThis.crypto});
  profile.setIdentity({alias:"Tani",color:"rose"});profile.complete("lesson-a");
  const locked=await profile.exportEncrypted("correct horse battery");
  assert.doesNotMatch(locked,/Tani|lesson-a|correct horse/);
  const target=setup({crypto:globalThis.crypto}).profile;
  target.complete("lesson-b");
  const before=target.exportProgress();
  const altered=JSON.parse(locked);
  altered.data=(altered.data[0]==="A"?"B":"A")+altered.data.slice(1);
  for(const [text,pass] of [[locked,"wrong horse battery"],[JSON.stringify(altered),"correct horse battery"]]){
    await assert.rejects(()=>target.importEncrypted(text,pass),{code:"BAD_BACKUP"});
    assert.equal(target.exportProgress(),before);
  }
  await assert.rejects(()=>target.exportEncrypted("short"),{code:"PASSPHRASE_LENGTH"});
  assert.deepEqual((await target.importEncrypted(locked,"correct horse battery")).completed,["lesson-a","lesson-b"]);
  assert.deepEqual(target.snapshot().identity,profile.snapshot().identity);
});
test("original Unicode lesson IDs survive legacy import, completion and backup",()=>{
  const id="math-realität-3", opts={legacyIds:[id],validIds:[id]};
  const {profile,options}=setup();profile.complete(id);
  const target=setup().profile;
  assert.deepEqual(target.importProgress(profile.exportProgress(),opts).completed,[id]);
  assert.deepEqual(createProfile(options).snapshot().completed,[id]);
  const legacy=setup().profile;
  assert.deepEqual(legacy.importProgress(JSON.stringify({version:1,done:{[id]:true}}),opts).completed,[id]);
  for(const unsafe of [id+"\u202e",id+"\u0000","/bad","a".repeat(161)])assert.throws(()=>legacy.complete(unsafe));
});

test("an explicit old-studio transfer preserves work and never copies a session",()=>{
  const profile=setup().profile, lessonId="einstieg-0-1";
  const old={version:1,dv:5,name:"Alpaka",avatar:"🦊",color:"mint",accessory:"🌱",theme:"dark",
    done:{[lessonId]:true,"out-of-print":true},perfect:{[lessonId]:true},lastLesson:"out-of-print",session:"outside"};
  const drafts={python:"print('Hallo')",js:"console.log('Hallo');",access_token:"outside"};
  const marketing={brief:{produkt:"Tee",kunde:"Lesende",internal:"outside"},serp:{title:"Tee",desc:"Mein Entwurf"},checks:{"check_2":[false,true]},origin:"outside"};
  const backup=makeLegacyTransfer(old,{drafts,expedition:{version:1,solved:["landfall"]},marketing});
  assert.doesNotMatch(backup,/outside|access_token/);
  const scope={validIds:[lessonId],legacyIds:[lessonId]};
  assert.deepEqual(profile.importProgress(backup,scope).completed,[lessonId]);
  const records=profile.legacyArchive().map(JSON.parse);
  assert.deepEqual(records.find(x=>x.format==="lernstudio.code-drafts.v1").drafts,{python:drafts.python,js:drafts.js});
  assert.deepEqual(records.find(x=>x.format==="lernstudio.marketing.v1").checks,marketing.checks);
  assert.deepEqual(records.find(x=>x.format==="lernstudio.archived-marks").perfect,[lessonId]);
  assert.deepEqual(records.find(x=>x.format==="lernstudio.archived-marks").unmapped,["out-of-print"]);
  assert.equal(records.find(x=>x.format==="lernstudio.appearance.v1").name,"Alpaka");
  assert.equal(records.find(x=>x.solved).solved[0],"landfall");
  assert.equal(profile.importProgress(backup,scope).legacyCount,5);
  const invalid=JSON.parse(backup);invalid.records.push(JSON.stringify({format:"lernstudio.code-drafts.v1",drafts:{py:"x"}}));
  const before=profile.exportProgress();
  assert.throws(()=>profile.importProgress(JSON.stringify(invalid),scope),{code:"INVALID_PROGRESS"});
  assert.equal(profile.exportProgress(),before);
  assert.throws(()=>makeLegacyTransfer(old,{drafts:{python:"x".repeat(50001)}}),{code:"INVALID_PROGRESS"});
});

test("same-origin guest selection retains separate-generation marks and only this tab's drafts",()=>{
  const sessionStorage=new Storage();
  const {profile,options:{storage}}=setup({sessionStorage});
  storage.setItem("lernstudio_guest:lernstudio_open_v1",JSON.stringify({version:1,generation:"g_now",done:{}}));
  storage.setItem("lernstudio_guest:lernstudio_open_v1:g_now:done:math-realität-3","1");
  storage.setItem("lernstudio_guest:lernstudio_open_v1:g_now:perfect:math-realität-3","1");
  storage.setItem("lernstudio_guest:lernstudio_open_v1:g_now:done:retired","1");
  storage.setItem("lernstudio_guest:lernstudio_open_v1:g_old:done:other","1");
  storage.setItem("lernstudio_account_other:lernstudio_open_v1:g_now:done:another","1");
  const parent={format:"lernstudio.eltern.progress",version:1,done:["obsolet"],cursor:null,theme:"light",large:false};
  storage.setItem("lernstudio.eltern.progress.v1.previous",JSON.stringify(parent));
  sessionStorage.setItem("lernstudio_code_drafts:guest",JSON.stringify({python:"print(2)"}));
  sessionStorage.setItem("lernstudio_code_drafts:someone",JSON.stringify({python:"UNSELECTED"}));
  const files=profile.legacyFiles();
  assert.equal(profile.legacyArchive().length,0);
  assert.doesNotMatch(JSON.stringify(files),/UNSELECTED|another|other/);
  files.forEach(file=>profile.importProgress(file,{legacyIds:["math-realität-3"],validIds:["math-realität-3"]}));
  assert.deepEqual(profile.snapshot().completed,["math-realität-3"]);
  const archive=profile.legacyArchive().map(JSON.parse);
  assert.deepEqual(archive.find(x=>x.format==="lernstudio.archived-marks"),{format:"lernstudio.archived-marks",unmapped:["retired"],perfect:["math-realität-3"],lastLesson:null});
  assert.equal(archive.find(x=>x.drafts).drafts.python,"print(2)");
  assert.deepEqual(archive.find(x=>x.format==="lernstudio.eltern.progress"),parent);
});
test("when a Pages edition has an additional ID, import known progress and archive the exact older name",async()=>{
  const {profile:old}=setup({crypto:globalThis.crypto});
  old.setIdentity({alias:"Pages"});
  old.complete("einstieg-0-1");old.complete("retired-game-stage");
  const validIds=["einstieg-0-1"];
  const file=await old.exportEncrypted("eine lokale passphrase");
  const {profile:target}=setup({crypto:globalThis.crypto});
  const imported=await target.importEncrypted(file,"eine lokale passphrase",{validIds});
  assert.equal(imported.identity.alias,"Pages");
  assert.deepEqual(imported.completed,validIds);
  assert.deepEqual(JSON.parse(target.legacyArchive()[0]),{format:"gratis-lernen.archived-completions.v1",completed:["retired-game-stage"]});
  target.importProgress(target.exportProgress(),{validIds});
  assert.equal(target.legacyArchive().length,1);
});

test("A retired series survives backup and restore without completing the replacement",()=>{
  const requirements=workshops.map(workshopRequirements);
  const {id,previousRequired,credentialId,required}=requirements.find(row=>row.id==="game/area");
  const old=setup({lessonRequirements:[{id,required:previousRequired}]}).profile;
  old.setNote(id,"My garden");
  previousRequired.forEach(mark=>old.complete(mark));
  assert.ok(old.snapshot().credentials[id]);
  const validIds=new Set([...previousRequired,...required]);
  const target=setup({lessonRequirements:requirements}).profile;
  target.importProgress(old.exportProgress(),{validIds});
  assert.equal(target.snapshot().credentials[id],undefined);
  assert.deepEqual(target.lessonProgress(id),{done:0,total:1});
  assert.match(target.exportProgress(),/My garden/);
  target.complete(required[0]);
  const backup=target.exportProgress();
  const keys=JSON.parse(backup).notebook.records.map(([key])=>key);
  for(const key of [id,credentialId])assert.ok(keys.includes("credential|"+key));
  const reopened=setup({lessonRequirements:requirements}).profile;
  reopened.importProgress(backup,{validIds});
  assert.ok(reopened.snapshot().credentials[id]);
  assert.deepEqual(reopened.lessonProgress(id),{done:1,total:1});
  assert.equal(reopened.snapshot().completed.length,97);
});

test("planet journals separate accounts even with identical local identity IDs", async () => {
  const {profile, options} = setup();
  const guest = profile.storageScope();
  assert.equal(createProfile(options).storageScope(), guest);
  const identity = profile.snapshot().identity.id;
  await profile.connect("en");
  assert.equal(profile.snapshot().identity.id, identity); // deterministic fixture
  const wallet = profile.storageScope();
  assert.notEqual(wallet, guest);
  profile.disconnect();
  assert.equal(profile.storageScope(), guest);
  await profile.connect("en");
  assert.equal(profile.storageScope(), wallet);
  const other = setup({crypto:globalThis.crypto}).profile;
  profile.importProgress(other.exportProgress());
  assert.notEqual(profile.storageScope(), wallet);
});

test("planet save, export and settings follow the current learner", async (t) => {
  const { JSDOM } = await import("jsdom");
  const { mountPlanet } = await import("./planet/lab.mjs");
  const { profile, options: {storage} } = setup();
  const dom = new JSDOM("<main></main>");
  const doc = dom.window.document;
  t.after(() => dom.window.close());
  const globals = {
    document: doc, localStorage: storage, requestAnimationFrame: () => 1,
    cancelAnimationFrame() {}, ResizeObserver: class { observe() {} disconnect() {} },
  };
  for (const [k,v] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{value:v,configurable:true});
    t.after(() => old ? Object.defineProperty(globalThis,k,old) : delete globalThis[k]);
  }
  const el = (tag, attrs, ...children) => {
    const node = doc.createElement(tag);
    for (const [k,v] of Object.entries(attrs)) if (v != null) node.setAttribute(k,v);
    node.append(...children);
    return node;
  };
  const button = (text, fn) => Object.assign(el("button",{},text),{onclick:fn});
  const link = (text,href) => el("a",{href},text);
  const mount = () => mountPlanet(doc.querySelector("main"),{el,button,link,lang:"en",id:"net",profile});
  const evidence = i => doc.querySelectorAll(".p-evidence button")[i].onclick();
  const ttl = () => doc.querySelector('[data-field="ttl"]');
  const downloads = [];
  t.mock.method(URL,"createObjectURL",blob => { downloads.push(blob); return "blob:test"; });
  t.mock.method(dom.window.HTMLAnchorElement.prototype,"click",() => {});
  storage.setItem("planet.evidence.v1","[]");
  let dispose = mount();
  const file = doc.querySelector('.p-file input[type="file"]');
  const source = JSON.stringify({status:"ok", data:{
    resource:"193.0.14.0/24", timestamp:"2026-01-01T00:00:00Z",
    bgp_state:[{target_prefix:"193.0.14.0/24",source_id:"01-test",path:[64512]}],
  }});
  const bytes = new TextEncoder().encode(source);
  Object.defineProperty(file,"files",{value:[{size:bytes.length,arrayBuffer:async()=>bytes.buffer}]});
  await file.onchange();
  assert.match(doc.querySelector(".p-readout").textContent,/RRC01/);
  ttl().value = "6";
  ttl().oninput();
  await evidence(0);
  assert.match(doc.querySelector(".p-notes").textContent,/№ 1/);
  dispose();
  dispose = mount();
  assert.equal(ttl().value,"6");
  const pendingSave = evidence(0);
  dispose();
  await profile.connect("en");
  await pendingSave;
  dispose = mount();
  await evidence(1);
  assert.deepEqual(JSON.parse(await downloads.at(-1).text()),[]);
  assert.equal(ttl().value,"3");
  const pending = evidence(1);
  dispose();
  await pending;
  assert.equal(downloads.length,1);
  dispose = mount();
  await evidence(0);
  await evidence(2);
  const saved = JSON.parse(await downloads.at(-1).text());
  assert.equal(saved.input.ttl,3);
  assert.equal(saved.input.observation,null);
  dispose();
  profile.disconnect();
  dispose = mount();
  assert.equal(ttl().value,"3");
  await evidence(1);
  const rows = JSON.parse(await downloads.at(-1).text());
  assert.deepEqual(rows.map(row => row.input.ttl),[6]);
  assert.equal(rows[0].input.observation.collector,"RRC01");
  assert.doesNotMatch(doc.querySelector(".p-readout").textContent,/RRC01/);
  assert.equal(storage.getItem("planet.evidence.v1"),"[]");
  dispose();
});
