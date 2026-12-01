const domain="https://gratis-lernen.de/";
const codes=["de","en","ar","ru"];
export function movedRoute(href, routes, preference) {
  const old=new URL(href);
  const destination=new URL(domain);
  const lang = old.searchParams.get("lang") || preference;
  if(codes.includes(lang))destination.searchParams.set("lang",lang);
  const local=old.pathname.replace(/^\/(?:mein-lernportal|lernstudio)(?:\/|$)/,"");
  let fragment="";
  try{
    const parts=old.hash.slice(1).replace(/^\//,"").split("/").map(decodeURIComponent);
    if(!parts.some(part=>part.includes("/")))fragment=parts.join("/");
  }catch{ /* Unknown or invalid fragments fall back to the new entry. */ }
  if(/(?:^|[&?])(?:access_token|refresh_token|code|token|error|type)=/i.test(fragment)
      || [...old.searchParams.keys()].some(k=>/^(?:code|token|access_token|refresh_token|error|type)$/i.test(k))) {
    return {href:destination.href,hold:true,lang};
  }
  const routeset = new Set(routes);
  if(/^(?:ath|big-bang|eltern)(?:\/|$)/.test(local)){
    const dir=local.split("/")[0];
    destination.pathname="/"+dir+(local==="big-bang/canonical.html"?"/canonical.html":"/");
    if(/^[a-z0-9][a-z0-9_/-]{0,90}$/i.test(fragment))destination.hash=fragment;
  } else {
    let route=fragment.replace(/^lesson\//,"read/");
    if(old.pathname.startsWith("/mein-lernportal/") && fragment.startsWith("lesson/") && routeset.has(route+"/portal")) route+="/portal";
    if(["map","bibliothek"].includes(route))route="atlas/library";
    if(routeset.has(route))destination.hash=route;
  }
  return {href:destination.href,hold:false,lang};
}

export function hasLocalProgress(store) {
  const pattern=/^(?:gratis-lernen:local-profile:v1:(?:guest|wallet-[a-f0-9]{64})$|gratis-lernen:progress:v1:(?:guest|wallet-[a-f0-9]{64}):|(?:lernstudio_guest:)?lernstudio_(?:open_v1|v1)(?::|$)|lernstudio_expedition_v1:guest$|lernstudio\.eltern\.progress\.v1(?:\.previous)?$|lernstudio_guest:extra$|ls_mktg$|lernstudio_code_drafts:guest$|lernstudio_(?:account_|v2_account_)|ls_session$)/;
  for(let i=0;i<store.length;i++) if(pattern.test(store.key(i)))return true;
  return false;
}
