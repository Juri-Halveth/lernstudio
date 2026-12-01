import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { library, sources, revisions, replacementFor } from "../gratis-lernen/catalog/index.mjs";
const require=createRequire(import.meta.url);
const parents=require("../eltern/lessons.js").lessons;
const recipes=JSON.parse(readFileSync(new URL("../big-bang/catalog.json",import.meta.url),"utf8")).recipes;
const {stations}=require("../expedition.js");
const map={
  schema:"gratis-lernen/migration-map/v1", revisions,
  lessons:library.map(l=>{
    const route="#read/"+encodeURIComponent(l.id);
    const row={id:l.id,track:l.track,route,edition:replacementFor(l.id)?"defensive":"reader"};
    if(l.variant)row.portalRoute=route+"/portal";
    return row;
  }),
  parents:parents.map(l=>({id:l.id,route:"eltern/#lesson/"+encodeURIComponent(l.id),language:"ru"})),
  recipes:recipes.map(r=>({id:r.id,route:"big-bang/#"+encodeURIComponent(r.id),language:"de"})),
  arrival:stations.map(s=>({id:s.id,questionId:"arrival-"+s.id,route:"#play/arrival"})),
  research:sources.filter(s=>s.kind==="research").map(s=>({id:s.id,route:s.url}))
};
writeFileSync(new URL("../gratis-lernen/migration-map.json",import.meta.url),JSON.stringify(map,null,1)+"\n");
