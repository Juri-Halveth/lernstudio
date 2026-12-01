// Recreate the catalogue from trusted, local checkouts of the three named projects.
// node build-heritage.mjs PATH_TO_LERNSTUDIO PATH_TO_PORTAL PATH_TO_LAB [--check]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const [studio, portal, lab, flag] = process.argv.slice(2);
if (![studio,portal,lab].every(Boolean) || (flag && flag !== '--check')) throw Error('Expected three local repository paths and optional --check');
const read = (repo,file) => fs.readFileSync(path.join(repo,file),'utf8');
const git = (repo,...args) => execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
const json = (repo,file) => JSON.parse(read(repo,file));
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])) : value;
const eq = (a,b) => JSON.stringify(canonical(a))===JSON.stringify(canonical(b));

// Only bind an input to a commit that actually contains the selected bytes.
function bind(repo, files) {
  const head = git(repo,'rev-parse','HEAD');
  for(const file of files) {
    const blob = git(repo,'rev-parse',head+':'+file);
    if(git(repo,'hash-object','--no-filters',file)!==blob && git(repo,'hash-object','--path='+file,file)!==blob) throw Error('Modified catalogue input: '+file);
  }
  // Keep the existing provenance revision stable across unrelated commits.
  return head;
}
const tracks = root => {
  const context = {window:{},document:{getElementById:()=>({})}};
  vm.runInNewContext(read(root,'curriculum.js'),context,{filename:'curriculum.js',timeout:10000});
  return context.window.CURRICULUM.tracks;
};
const lookup = new Map(), historical = new Map();
for(const track of tracks(portal)) for(const stage of track.stages) for(const lesson of stage.lessons) {
  if(historical.has(lesson.id)) throw Error('Duplicate portal ID: '+lesson.id);
  historical.set(lesson.id,lesson);
}
const tracksAr = {
  einstieg:'البداية والحياة اليومية', ki:'فهم الذكاء الاصطناعي واستخدامه', machine:'داخل الحاسوب',
  html:'HTML والويب',python:'بايثون',js:'جافاسكربت',sec:'الأمن المعلوماتي',math:'روح الرياضيات',
  mktg:'التسويق والنمو',seo:'البحث وتحسين الظهور',proj:'مشاريع لبناء برامج حقيقية',srv:'الطرفية ولينكس والخوادم',
  matheanfassen:'رياضيات بالتجربة',atelier:'ورشة التفكير والبناء',ideenwerkstatt:'ورشة الأفكار من التصور إلى الأثر'
};
const dict = json(studio,'languages/catalog.json').strings;
const localized = de => [de,dict[de]?.en||null,dict[de]?.ru||null];
const trackRows = [], rows = [];
for(const track of tracks(studio)) {
  if(!Object.hasOwn(tracksAr,track.id)) throw Error('Missing Arabic track name: '+track.id);
  trackRows.push([track.id,...localized(track.name),tracksAr[track.id]]);
  for(const stage of track.stages) for(const lesson of stage.lessons) {
    if(lookup.has(lesson.id)) throw Error('Duplicate studio ID: '+lesson.id);
    lookup.set(lesson.id,lesson);
    rows.push([lesson.id,track.id,...localized(lesson.title),historical.has(lesson.id)&&!eq(lesson,historical.get(lesson.id))?1:0]);
  }
}
for(const id of historical.keys()) if(!lookup.has(id)) throw Error('Portal-only lesson requires explicit integration: '+id);
const paths = json(lab,'catalog/learning-paths.json').entries.map(({id,title,docs,source,tests})=>{
  for (const file of [docs,source,...tests]) if(!file || !fs.existsSync(path.join(lab,file))) throw Error('Missing resource in '+id+': '+file);
  return [id,title,docs];
});
const bindToken = (repo,file) => createHash('sha256').update(read(repo,file).replace(/\r\n/g,'\n')).digest('hex');
const outPath = path.join(path.dirname(fileURLToPath(import.meta.url)),'heritage.mjs');
let retained = {};
if (fs.existsSync(outPath)) retained = (await import('./heritage.mjs')).revisions;
function revision(name,repo,files) {
  const head=bind(repo,files), old=retained[name];
  if(old && files.every(file=>git(repo,'rev-parse',old+':'+file)===git(repo,'rev-parse',head+':'+file))) return old;
  return head;
}
const revisions = {
  studio:revision('studio',studio,['curriculum.js','languages/catalog.json']),
  portal:revision('portal',portal,['curriculum.js','ath/index.html','big-bang/index.html']),
  lab:revision('lab',lab,['catalog/learning-paths.json','branches/exact-percent-kernel/exact-percent.mjs','branches/endeck-observer/model.mjs','branches/endeck-observer/learning.mjs',...paths.map(p=>p[2])])
};
const table = (name, data) => 'export const '+name+' = [\n'+data.map(row=>'  '+JSON.stringify(row)).join(',\n')+'\n];\n';
const metadata = {
  studioTracks:trackRows.length,studioLessons:rows.length,portalLessons:historical.size,onlyStudio:lookup.size-historical.size,
  sharedIdentical:[...historical].filter(([id,item])=>eq(lookup.get(id),item)).length,sharedRevised:rows.filter(r=>r[5]).length,
  researchPaths:paths.length,exactPercentSha256LF:bindToken(lab,'branches/exact-percent-kernel/exact-percent.mjs'),
  endeckSha256LF:Object.fromEntries(['model.mjs','learning.mjs'].map(file=>[file,bindToken(lab,'branches/endeck-observer/'+file)]))
};
const output = '// Generated by build-heritage.mjs. Original texts and credits are retained in the source readers.\n'
  +'export const revisions = '+JSON.stringify(revisions)+';\nexport const inventory = '+JSON.stringify(metadata)+';\n'
  +table('trackRows',trackRows)+table('lessonRows',rows)+table('researchRows',paths);
if(flag==='--check') {
  if(read(path.dirname(outPath),path.basename(outPath)).replace(/\r\n/g,'\n')!==output) throw Error('Catalogue has drifted');
} else fs.writeFileSync(outPath,output);
console.log(JSON.stringify(metadata));
