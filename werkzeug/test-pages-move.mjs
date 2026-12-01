import test from "node:test";
import assert from "node:assert/strict";
import {movedRoute,hasLocalProgress} from "./move-route.mjs";
import {build} from "./build-move-pages.mjs";
import {mkdtemp,readFile,readdir,rm} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";

const root="https://juri-halveth.github.io/";
test("Pages replacement requires an accepted email account export before the deployment job can run", async () => {
  const workflow = (await readFile(new URL("../.github/workflows/umzug.yml", import.meta.url), "utf8")).replaceAll("\r\n", "\n");
  const sections = workflow.split("\njobs:\n")[1].split(/^  ([a-z][a-z-]*):\n/gm);
  const jobs = new Map();
  for (let i = 1; i < sections.length; i += 2) jobs.set(sections[i], sections[i + 1]);
  const guard = jobs.get("account-export");
  assert.match(guard, /^    if: inputs\.action == 'replace-existing-pages'$/m);
  assert.match(guard, /^    permissions: \{\}$/m);
  assert.match(guard, /^          exit 1\s*$/m);
  assert.doesNotMatch(guard, /continue-on-error|^      +(?:uses|if):/m);
  const deploy = jobs.get("move");
  assert.match(deploy, /^    needs: \[prepare, account-export\]$/m);
  assert.match(deploy, /^    if: success\(\) && inputs\.action == 'replace-existing-pages' && needs\.account-export\.result == 'success'$/m);
  assert.match(deploy, /uses: actions\/deploy-pages@/);
  assert.equal((workflow.match(/uses: actions\/deploy-pages@/g) || []).length, 1);
  assert.match(jobs.get("prepare"), /build-move-pages\.mjs lernstudio/);
  assert.doesNotMatch(jobs.get("prepare"), /needs:.*account-export/);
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
      assert.ok(!names.some(n=>/\b(?:ui|reader|room|expedition|curriculum|app)\.(?:mjs|js)$|reading\/|\/catalog\//.test(n)));
      assert.ok((await readFile(join(out,"gratis-lernen/offline-worker.js"),"utf8")).includes("registration.unregister()"));
    }
  }finally{await rm(temp,{recursive:true,force:true});}
});
