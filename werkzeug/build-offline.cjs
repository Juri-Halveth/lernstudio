"use strict";
const fs=require("node:fs"),path=require("node:path"),{createHash}=require("node:crypto");
const allowed=require("./gratis-files.js");
const digest=bytes=>createHash("sha256").update(bytes).digest("hex");
// Only the specific public downloads linked by the learning rooms cross the app directory.
const additionalAssets=["../expedition.js","../ath/kursanfang/leviathan-klasse.sh",
  "../ath/quest/README.md","../ath/quest/animation.sh","../ath/quest/werkstatt.sh"];

function build(dist) {
  const dir=path.join(path.resolve(dist),"gratis-lernen");
  const files=allowed.filter(name=>name.startsWith("gratis-lernen/")&&!name.endsWith("/offline-worker.js")&&!name.endsWith("/offline-edition.json"))
    .map(name=>name.slice("gratis-lernen/".length)).sort();
  if(additionalAssets.some(name=>!allowed.includes(name.slice(3))))throw Error("Missing public learning resource");
  files.unshift(...additionalAssets);
  for(const name of ["index.html","ui.mjs","offline.mjs","room.mjs","reader.mjs"]) if(!files.includes(name)) throw Error("Missing required offline asset: "+name);
  const assets=files.map(name=>{
    if(!additionalAssets.includes(name)&&(!/^[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)*$/.test(name)||name.split("/").some(part=>part==="."||part===".."))) throw Error("Invalid offline path");
    const bytes=fs.readFileSync(path.join(dir,name));
    return [name,digest(bytes),bytes.length];
  });
  if(assets.length>180||assets.some(a=>a[2]>8*1024*1024)||assets.reduce((n,a)=>n+a[2],0)>24*1024*1024) throw Error("Offline edition exceeds storage budget");
  const edition={schema:"gratis-lernen/offline/v1",id:digest(JSON.stringify(assets)),assets};
  const worker=fs.readFileSync(path.join(__dirname,"../gratis-lernen/offline-worker.js"));
  const binding=Buffer.from('"use strict";\nself.LERNSTUDIO_OFFLINE_EDITION="'+edition.id+'";\n');
  fs.writeFileSync(path.join(dir,"offline-worker.js"),Buffer.concat([binding,worker]));
  fs.writeFileSync(path.join(dir,"offline-edition.json"),JSON.stringify(edition)+"\n");
  return edition;
}
module.exports={build,additionalAssets};
if(require.main===module){
  if(!process.argv[2]||process.argv.length!==3) throw Error("Expected one distribution directory");
  const {id,assets}=build(process.argv[2]);console.log("Offline: "+assets.length+" public assets, edition "+id);
}
