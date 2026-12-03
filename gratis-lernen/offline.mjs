const words={
  title:["Offline lernen","Learn offline","التعلّم دون اتصال","Учиться без сети"],
  intro:["Lernräume, Aufgaben und Bibliothek auf diesem Gerät speichern. Der Lernstand bleibt in deinem lokalen Profil.","Save the rooms, exercises and library on this device. Progress stays in your local profile.","احفظ الغرف والتمارين والمكتبة على هذا الجهاز. يبقى تقدّمك في ملفك المحلي.","Сохраните комнаты, задания и библиотеку на этом устройстве. Прогресс остаётся в локальном профиле."],
  install:["Lernpaket speichern","Save learning pack","حفظ حزمة التعلّم","Сохранить учебный пакет"],
  check:["Paket aktualisieren","Check for an update","التحقق من تحديث الحزمة","Проверить обновление"],
  loading:["Öffentliche Lerndateien werden geladen und geprüft …","Downloading and verifying public learning files …","جارٍ تنزيل ملفات التعلّم العامة والتحقق منها…","Загружаем и проверяем общедоступные учебные файлы…"],
  active:["Das geprüfte Paket ist auf diesem Gerät verfügbar.","The verified pack is available on this device.","الحزمة المتحقَّق منها متاحة على هذا الجهاز.","Проверенный пакет доступен на этом устройстве."],
  waiting:["Neue Fassung gespeichert. Schließe alle Tabs dieser Lernplattform und öffne sie erneut, um die Fassung zu wechseln.","New edition saved. Close all tabs for this learning platform, then reopen it to switch editions.","حُفظ الإصدار الجديد. أغلق جميع تبويبات منصة التعلّم ثم أعد فتحها للانتقال إليه.","Новая версия сохранена. Закройте все вкладки платформы и откройте её снова для перехода."],
  open:["Gespeicherte Fassung öffnen","Open the saved edition","فتح الإصدار المحفوظ","Открыть сохранённую версию"],
  failed:["Das Paket konnte nicht vollständig geprüft und gespeichert werden. Prüfe Verbindung und freien Speicher. Du kannst es erneut versuchen.","The complete pack could not be verified and saved. Check your connection and free storage, then try again.","تعذّر التحقق من الحزمة كاملةً وحفظها. تحقّق من الاتصال ومساحة التخزين ثم أعد المحاولة.","Не удалось проверить и сохранить весь пакет. Проверьте соединение и свободную память, затем повторите попытку."],
  unavailable:["Dieser Browser bietet an dieser Adresse keine Offline-Speicherung an.","This browser does not support offline storage at this address.","لا يدعم هذا المتصفح التخزين دون اتصال على هذا العنوان.","Этот браузер не поддерживает автономное хранение по этому адресу."],
  busy:["Für diese Adresse ist ein anderer Offline-Dienst eingerichtet.","A different offline service is registered at this address.","هناك خدمة أخرى للتخزين دون اتصال مسجَّلة على هذا العنوان.","Для этого адреса зарегистрирован другой автономный сервис."]
};
const langIndex={de:0,en:1,ar:2,ru:3};
const base=new URL("./",import.meta.url);

// Navigating to ../ath can leave a Pages worker's scope. Fetch from the
// controlled document so the installed edition can supply its verified bytes.
export function learningFileLink(anchor){
  const doc=anchor.ownerDocument,win=doc.defaultView;
  let preview;
  anchor.addEventListener("click",async event=>{
    const worker=win.navigator.serviceWorker?.controller;
    if(!worker||!new URL(worker.scriptURL).pathname.endsWith("/offline-worker.js")||
        event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    try{
      const response=await win.fetch(anchor.href,{mode:"same-origin",credentials:"omit"});
      if(!response.ok)throw Error("Unavailable file");
      if(!anchor.isConnected)return;
      if(anchor.download){
        const url=win.URL.createObjectURL(await response.blob());
        const save=doc.createElement("a");
        save.href=url;save.download=anchor.download;
        doc.body.append(save);save.click();save.remove();
        win.setTimeout(()=>win.URL.revokeObjectURL(url),2000);
      }else{
        const body=await response.text();
        if(!preview){preview=doc.createElement("pre");preview.dir="auto";preview.tabIndex=-1;preview.style.whiteSpace="pre-wrap";anchor.after(preview);}
        preview.textContent=body;preview.focus();
      }
    }catch{
      if(!preview){preview=doc.createElement("p");preview.setAttribute("role","status");anchor.after(preview);}
      preview.textContent=words.failed[langIndex[doc.documentElement.lang]??0];
    }
  });
  return anchor;
}

export function mountOffline(host,lang){
  const d=host.ownerDocument,w=d.defaultView,l=k=>words[k][langIndex[lang]??0];
  const supported=w.isSecureContext&&w.navigator.serviceWorker&&w.caches&&w.crypto?.subtle;
  const sw=w.navigator.serviceWorker,root=base.pathname==="/gratis-lernen/"&&["/","/index.html"].includes(w.location.pathname);
  const scope=root?new URL("/",base):base;
  const worker=new URL("offline-worker.js",scope);
  const mine=reg=>reg&&reg.scope===scope.href;
  const isMineWorker=wk=>wk&&new URL(wk.scriptURL).pathname===worker.pathname;
  const idOf=wk=>isMineWorker(wk)?new URL(wk.scriptURL).searchParams.get("edition"):null;
  const make=(tag,txt,cls)=>{const a=d.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;return a;};
  const panel=make("section",null,"section offline-panel");
  const title=make("h2",l("title")),intro=make("p",l("intro")),button=make("button",l("install"),"button simple");
  button.type="button";const status=make("p");status.setAttribute("role","status");
  const open=make("a",l("open"),"text-link");
  const link=new URL(scope);link.searchParams.set("lang",lang);link.searchParams.set("offline","1");
  link.hash="home";open.href=link.href;open.hidden=true;
  panel.append(title,intro,button,status,open);host.append(panel);let alive=true,busy=false;
  function show(reg){
    if(!alive||busy)return;
    if(reg?.waiting&&isMineWorker(reg.waiting))status.textContent=l("waiting");
    else if(reg?.active&&isMineWorker(reg.active))status.textContent=l("active");
    open.hidden=!isMineWorker(reg?.active);
    button.textContent=isMineWorker(reg?.active)?l("check"):l("install");
  }
  async function current(){const r=await sw.getRegistration(scope.href);return mine(r)?r:null;}
  if(!supported){button.disabled=true;status.textContent=l("unavailable");}
  else current().then(show).catch(()=>{if(alive)status.textContent=l("unavailable");});
  async function run(){
    if(busy||!supported)return;
    busy=true;button.disabled=true;status.textContent=l("loading");
    try{
      const prev=await current();
      if(prev&&[prev.active,prev.waiting,prev.installing].some(x=>x&&!isMineWorker(x)))throw Error("OTHER");
      const res=await fetch(new URL("offline-edition.json",base),{cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
      if(!res.ok)throw Error("MANIFEST");
      const manifest=await res.json();
      if(manifest.schema!=="gratis-lernen/offline/v1"||!Array.isArray(manifest.assets)||!/^[a-f0-9]{64}$/.test(manifest.id))throw Error("MANIFEST");
      worker.searchParams.set("edition",manifest.id);if(root)worker.searchParams.set("layout","domain");
      const reg=await sw.register(worker.href,{scope:scope.href,updateViaCache:"none"});
      const candidate=[reg.installing,reg.waiting,reg.active].find(x=>idOf(x)===manifest.id);
      if(!candidate)throw Error("WORKER");
      await new Promise((resolve,reject)=>{
        const timer=w.setTimeout(()=>finish(false),180000);
        const test=()=>{
          if(candidate.state==="redundant")finish(false);
          else if(candidate.state==="activated"||(candidate.state==="installed"&&reg.active))finish(true);
        };
        function finish(ok){w.clearTimeout(timer);candidate.removeEventListener("statechange",test);ok?resolve():reject(Error("DOWNLOAD"));}
        candidate.addEventListener("statechange",test);test();
      });
      busy=false;show(reg);
    }catch(error){if(alive)status.textContent=l(error.message==="OTHER"?"busy":"failed");}
    finally{busy=false;if(alive)button.disabled=false;}
  }
  button.addEventListener("click",run);
  return ()=>{alive=false;button.removeEventListener("click",run);panel.remove();};
}
