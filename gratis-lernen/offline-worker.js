"use strict";
const script=new URL(self.location.href), canonical=script.searchParams.get("layout")==="domain";
// Browsers re-fetch the original registration URL, including its old edition query.
// A published worker always installs and serves its own build's verified assets.
const id=self.LERNSTUDIO_OFFLINE_EDITION || script.searchParams.get("edition"), scope=self.registration.scope;
const base=new URL(canonical?"./gratis-lernen/":"./",scope).href;
const prefix="gratis-lernen:edition:v1:"+encodeURIComponent(scope)+":",name=prefix+id;
const manifestKey=base+"offline-edition.json";
const limit=24*1024*1024, perFile=8*1024*1024;
const sha=async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),b=>b.toString(16).padStart(2,"0")).join("");
let admitted;
const additionalPaths=new Set(["../expedition.js","../ath/kursanfang/leviathan-klasse.sh",
  "../ath/quest/README.md","../ath/quest/animation.sh","../ath/quest/werkstatt.sh"]);
const additionalURLs=new Set([...additionalPaths].map(path=>new URL(path,base).href));
function validPath(path){
  return additionalPaths.has(path)||(typeof path==="string"&&/^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(path)&&!path.split("/").some(s=>s==="."||s===".."));
}
async function bounded(response,max){
  if(!response.ok||response.type==="opaque"||!response.body)throw Error("Unavailable resource");
  const reader=response.body.getReader(), chunks=[];let size=0;
  for(;;){
    const {value,done}=await reader.read();if(done)break;
    size+=value.byteLength;
    if(size>max){await reader.cancel();throw Error("Resource exceeds release size");}
    chunks.push(value);
  }
  const bytes=new Uint8Array(size);let offset=0;
  for(const part of chunks){bytes.set(part,offset);offset+=part.length;}
  return bytes;
}
async function fetchPublic(url){
  return fetch(url,{mode:"same-origin",credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer"});
}
function type(path){
  if(path.endsWith(".mjs")||path.endsWith(".js"))return "text/javascript; charset=utf-8";
  if(path.endsWith(".html"))return "text/html; charset=utf-8";
  if(path.endsWith(".css"))return "text/css; charset=utf-8";
  if(path.endsWith(".json"))return "application/json; charset=utf-8";
  if(path.endsWith(".webp"))return "image/webp";
  return "text/plain; charset=utf-8";
}
function cleanResponse(data,mime,source){
  const headers=new Headers({"Content-Type":mime,"X-Content-Type-Options":"nosniff","Cache-Control":"no-cache"});
  for(const key of ["Content-Security-Policy","Referrer-Policy","Permissions-Policy","X-Frame-Options","Cross-Origin-Opener-Policy","Cross-Origin-Embedder-Policy","Cross-Origin-Resource-Policy"]){
    if(source?.has(key))headers.set(key,source.get(key));
  }
  return new Response(data,{headers});
}
async function install(){
  if(!/^[a-f0-9]{64}$/.test(id))throw Error("Invalid edition");
  const manifestBytes=await bounded(await fetchPublic(manifestKey),65536);
  const manifest=JSON.parse(new TextDecoder().decode(manifestBytes)), assets=manifest.assets;
  if(manifest.schema!=="gratis-lernen/offline/v1"||manifest.id!==id||!Array.isArray(assets)||assets.length<1||assets.length>180) throw Error("Invalid edition manifest");
  if(await sha(new TextEncoder().encode(JSON.stringify(assets)))!==id)throw Error("Edition identity mismatch");
  const seen=new Set();let sum=0;
  for(const entry of assets){
    if(!Array.isArray(entry)||entry.length!==3)throw Error("Invalid member");
    const [path,hash,len]=entry;
    if(!validPath(path)||seen.has(path)||!/^[a-f0-9]{64}$/.test(hash)||!Number.isSafeInteger(len)||len<0||len>perFile)throw Error("Invalid member");
    seen.add(path);sum+=len;
  }
  if(!seen.has("index.html")||sum>limit)throw Error("Incomplete or oversized edition");
  const cache=await caches.open(name);
  // The marker is written last. A browser may update the worker script while
  // a tab still uses this same content edition. Keep its completed cache intact.
  if(await cache.match(manifestKey))return;
  try{
    for(const [path,hash,len] of assets){
      const url=new URL(path,base).href,response=await fetchPublic(url),bytes=await bounded(response,len);
      if(bytes.byteLength!==len||await sha(bytes)!==hash)throw Error("Release byte mismatch: "+path);
      await cache.put(url,cleanResponse(bytes,type(path),response.headers));
      if(canonical&&path==="index.html"){
        const domainHTML=new TextDecoder().decode(bytes).replace(/(\b(?:src|href)=")\.\/(?!\.)/g,'$1./gratis-lernen/');
        await cache.put(scope,cleanResponse(domainHTML,type(path),response.headers));
      }
    }
    await cache.put(manifestKey,cleanResponse(manifestBytes,type("edition.json")));
  }catch(error){await caches.delete(name);throw error;}
}
self.addEventListener("install",event=>event.waitUntil(install()));
// No skipWaiting: running tabs finish on their original edition.
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key!==name&&key.startsWith(prefix)&&/^[a-f0-9]{64}$/.test(key.slice(prefix.length)))await caches.delete(key);
  }
})()));
async function staticResponse(key,request){
  const cache=await caches.open(name);
  admitted ||= (async()=>{
    const r=await cache.match(manifestKey);if(!r)throw Error("Missing edition");
    return new Set((await r.json()).assets.map(a=>new URL(a[0],base).href));
  })();
  let valid;try{valid=await admitted;}catch{return new Response("Offline edition unavailable",{status:503});}
  if(!valid.has(key)&&!(canonical&&key===scope))return fetch(request);
  return await cache.match(key)||new Response("Offline edition incomplete",{status:503});
}
self.addEventListener("fetch",event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=="GET"||u.origin!==self.location.origin||req.headers.has("Authorization")||u.username||u.password)return;
  const validQuery=[...u.searchParams.keys()].every(k=>k==="lang"||k==="offline");
  if(req.mode==="navigate"&&validQuery){
    if(canonical&&(u.pathname===new URL(scope).pathname||u.pathname===new URL("index.html",scope).pathname)){
      event.respondWith(staticResponse(scope,req));return;
    }
    if(u.pathname===new URL(base).pathname||u.pathname===new URL("index.html",base).pathname){
      event.respondWith(staticResponse(base+"index.html",req));return;
    }
  }
  if(!u.search&&additionalURLs.has(u.href)){event.respondWith(staticResponse(u.href,req));return;}
  if(!u.search&&u.href.startsWith(base)&&u.href!==manifestKey&&validPath(u.href.slice(base.length))&&/\.(?:mjs|css|json|txt|md|html|webp|rs|swift|kt|lean)$/.test(u.pathname)){
    event.respondWith(staticResponse(u.href,req));
  }
});
