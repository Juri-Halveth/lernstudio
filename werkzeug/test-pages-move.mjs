import test from "node:test";
import assert from "node:assert/strict";
import {movedRoute,hasLocalProgress} from "./move-route.mjs";
import {build} from "./build-move-pages.mjs";
import {mkdtemp,readFile,readdir,rm} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {pathToFileURL} from "node:url";

const root="https://juri-halveth.github.io/";
test("The transition workflow only builds packages and verifies the domain", async () => {
  const workflow = await readFile(new URL("../.github/workflows/umzug.yml", import.meta.url), "utf8");
  assert.doesNotMatch(workflow, /deploy-pages@|pages: write|id-token: write|contents: write/);
  assert.match(workflow, /build-move-pages.mjs lernstudio/);
  assert.match(workflow, /build-move-pages.mjs mein-lernportal/);
  assert.match(workflow, /check-live-edition.py/);
});
const routes=["home","profile","read/m-1","read/m-1/portal","read/zählen","play/arrival","atlas/library"];
function destination(path,lang){return movedRoute(root+path,routes,lang);}
test("Only approved routes, languages and public anchors reach the new learning site",()=>{
  assert.equal(destination("lernstudio/gratis-lernen/?lang=ar#play/arrival").href,"https://gratis-lernen.de/?lang=ar#play/arrival");
  assert.equal(destination("lernstudio/studio.html#lesson/m-1","ru").href,"https://gratis-lernen.de/?lang=ru#read/m-1");
  assert.equal(destination("mein-lernportal/#lesson/m-1").href,"https://gratis-lernen.de/#read/m-1/portal");
  assert.equal(destination("lernstudio/#lesson/z%C3%A4hlen").href,"https://gratis-lernen.de/#read/z%C3%A4hlen");
  assert.equal(destination("lernstudio/#unrelated/data").href,"https://gratis-lernen.de/");
  assert.equal(destination("lernstudio/big-bang/canonical.html#grundlagen").href,"https://gratis-lernen.de/big-bang/canonical.html#grundlagen");
  for(const s of ["?code=private","#access_token=private","?lang=en&refresh_token=private"]){
    const next=destination("lernstudio/"+s);
    assert.equal(next.hold,true);assert.ok(!next.href.includes("private"));
  }
});
test("Checks only storage key names before offering local recovery",()=>{
  for(const key of ["gratis-lernen:progress:v1:guest:1","ls_session","lernstudio_account_123:lernstudio_open_v1","lernstudio_code_drafts:guest","lernstudio.eltern.progress.v1"])
    assert.ok(hasLocalProgress({length:1,key:()=>key,getItem:()=>{throw Error("read data");}}));
  assert.equal(hasLocalProgress({length:1,key:()=>"unrelated"}),false);
});
test("Both historical addresses produce only a transfer page and recovery dependencies",async()=>{
  const temp=await mkdtemp(join(tmpdir(),"lernstudio-move-"));
  try{
    for(const project of ["lernstudio","mein-lernportal"]){
      const out=join(temp,project);await build(project,out);
      const html=await readFile(join(out,"404.html"),"utf8");
      assert.ok(html.includes('src="/'+project+'/umzug.mjs"'));assert.ok(html.includes('/gratis-lernen/umzug.html'));
      assert.ok(html.includes('content="no-referrer"'));
      const names=(await readdir(out,{recursive:true})).map(n=>n.replaceAll("\\","/"));
      assert.ok(names.includes("gratis-lernen/pages-umzug.mjs"));assert.ok(names.includes("gratis-lernen/vendor/wallet-verifier.mjs"));
      assert.deepEqual(names.filter(n=>n.includes("/catalog/")).sort(),[
        "course","quest-bash","quest-computer","quest-fields","quest-fusion","quests"
      ].map(name=>"gratis-lernen/catalog/"+name+".mjs"));
      assert.ok(!names.some(n=>/\b(?:ui|reader|room|expedition|curriculum|app)\.(?:mjs|js)$|reading\//.test(n)));
      const {createProfile}=await import(pathToFileURL(join(out,"gratis-lernen/profile.mjs")).href);
      const source=createProfile(), restored=createProfile();
      try{
        source.complete("arrival");
        assert.equal(source.recordQuestStep("bash","bash-location","pwd","en"),true);
        restored.importProgress(source.exportProgress());
        assert.deepEqual(restored.snapshot().completed,["arrival"]);
        assert.deepEqual(restored.questProgress("bash").answers,[{stepId:"bash-location",answer:"pwd",lang:"en"}]);
      }finally{source.dispose();restored.dispose();}
      assert.ok((await readFile(join(out,"gratis-lernen/offline-worker.js"),"utf8")).includes("registration.unregister()"));
    }
  }finally{await rm(temp,{recursive:true,force:true});}
});
