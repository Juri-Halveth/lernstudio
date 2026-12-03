import {mkdir,readFile,writeFile} from "node:fs/promises";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {lessons,library} from "../gratis-lernen/catalog/index.mjs";
import {practical} from "../gratis-lernen/practical.mjs";
import {arrival} from "../gratis-lernen/arrival.mjs";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
// Recovery reads the same saved profile and validates its course records with the same rules as the campus.
const recovery=[
  "umzug.html","pages-umzug.mjs","profile.mjs","profile-data.mjs","course-practice.mjs","quest-frames.mjs",
  "catalog/course.mjs","catalog/quests.mjs","catalog/quest-fields.mjs","catalog/quest-bash.mjs",
  "catalog/quest-computer.mjs","catalog/quest-fusion.mjs","vendor/wallet-verifier.mjs","vendor/wallet-verifier-LICENSE.txt"
];
const pages=["index.html","studio.html","404.html","gratis-lernen/index.html","eltern/index.html","ath/index.html","big-bang/index.html","big-bang/canonical.html"];
const msg={
  de:["Der Lernort ist umgezogen.","Weiter zu gratis-lernen.de","Lernstand auf diesem Gerät sichern"],
  en:["Learning has moved.","Continue to gratis-lernen.de","Save learning progress on this device"],
  ar:["انتقلت منصة التعلّم.","انتقل إلى gratis-lernen.de","احفظ تقدّم التعلّم على هذا الجهاز"],
  ru:["Учебная площадка переехала.","Перейти на gratis-lernen.de","Сохранить прогресс на этом устройстве"]
};
export async function build(project,out) {
  if(!["lernstudio","mein-lernportal"].includes(project))throw Error("Unknown previous project.");
  await mkdir(out,{recursive:false});
  const base="/"+project+"/";
  const routes=new Set(["home","profile","atlas","atlas/game","atlas/library","atlas/sources"]);
  for(const x of library) {
    routes.add("read/"+x.id);routes.add("room/"+x.id);routes.add("atlas/library/"+x.track);
    if(x.variant)routes.add("read/"+x.id+"/portal");
  }
  for(const x of [arrival,...lessons,...practical]){
    routes.add("play/"+x.id);routes.add("room/"+x.id);
  }
  async function emit(name,bytes) {
    const dest=join(out,name);
    await mkdir(dirname(dest),{recursive:true});await writeFile(dest,bytes,{flag:"wx"});
  }
  const source=await readFile(join(root,"werkzeug/move-route.mjs"),"utf8");
  const script=source+"\nconst routes="+JSON.stringify([...routes].sort())+";\nconst labels="+JSON.stringify(msg)+`;\nlet hold=false,pref;
try{pref=localStorage.getItem("halveth-gratis-lernen-language");hold=hasLocalProgress(localStorage)||hasLocalProgress(sessionStorage);}catch{hold=true;}
const next=movedRoute(location.href,routes,pref);
const l=Object.hasOwn(labels,next.lang)?next.lang:"de";
document.documentElement.lang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr";
document.querySelector("h1").textContent=labels[l][0];
const go=document.querySelector("#go");go.href=next.href;go.textContent=labels[l][1];
const save=document.querySelector("#save");save.textContent=labels[l][2];
if(!hold&&!next.hold)location.replace(next.href);
`;
  const html=`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,follow"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><link rel="canonical" href="https://gratis-lernen.de/"><title>Gratis lernen · HALVETH</title><style>body{font:1.15rem/1.5 system-ui,sans-serif;max-width:38rem;margin:14vh auto;padding:1.5rem;color:#242031;background:#fffaf0}a{display:block;width:fit-content;margin:1.3rem 0;color:#433277}</style><script type="module" src="${base}umzug.mjs"></script></head><body><main><h1>Der Lernort ist umgezogen.</h1><a id="go" href="https://gratis-lernen.de/">Weiter zu gratis-lernen.de</a><a id="save" href="${base}gratis-lernen/umzug.html">Lernstand auf diesem Gerät sichern</a></main></body></html>\n`;
  await emit("umzug.mjs",script);
  for(const p of pages) await emit(p,html);
  for(const p of recovery) await emit("gratis-lernen/"+p,await readFile(join(root,"gratis-lernen",p)));
  const worker=await readFile(join(root,"werkzeug/move-worker.js"));
  for(const name of ["sw.js","gratis-lernen/offline-worker.js"])await emit(name,worker);
  await emit(".nojekyll","");
}
if(process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  if(process.argv.length!==4)throw Error("Expected previous project and new output directory.");
  await build(process.argv[2],resolve(process.argv[3]));
}
