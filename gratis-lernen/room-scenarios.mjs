import { createBench } from "./workshop-models.mjs";

const local=(value,lang)=>typeof value==='string'?value:value?.[lang]??value?.de??'';
function roomController(root){
  const dispose=()=>root.remove();
  dispose.dispose=dispose;
  dispose.show=()=>{root.hidden=false;};
  dispose.hide=()=>{root.hidden=true;};
  return dispose;
}
export function mountScenarioRoom(host,{lang,entry,onScreen,onExit}){
  if(!entry?.workshop || !["area","interval"].includes(entry.id))return null;
  const el=(tag,attrs={},...children)=>{
    const node=host.ownerDocument.createElement(tag);
    for(const [key,value] of Object.entries(attrs)){
      if(value==null)continue;
      if(key==="click")node.addEventListener("click",value);
      else node.setAttribute(key,value);
    }
    node.append(...children);
    return node;
  };
  const [back,open]={
    de:["Zurück","Lektion öffnen"],en:["Back","Open lesson"],
    ar:["رجوع","افتح الدرس"],ru:["Назад","Открыть урок"]
  }[lang];
  const root=el("section",{class:"scenario-room scenario-"+entry.id},
    el("header",{class:"scenario-top"},el("button",{type:"button",class:"room-button",click:onExit},"← "+back),
      el("h1",{},local(entry.title,lang))),
    el("p",{class:"scenario-intro"},local(entry.intro,lang)),
    el("section",{class:"scenario-stage"},createBench(entry,lang,el,{},()=>{})),
    el("div",{class:"scenario-actions"},el("button",{type:"button",class:"room-button room-primary",click:onScreen},open)));
  host.append(root);
  return roomController(root);
}

// Old room links for lessons without their own experiment stay usable. They
// lead to the actual lesson and do not display the shared corridor as if it
// were a different simulation for every subject.
export function mountGeneralEntrance(host,{lang,entry,onScreen,onExit}){
  const d=host.ownerDocument;
  const words={
    de:{back:'Zurück zur Auswahl',enter:'Lektion öffnen',label:'Lernschritt',note:'Dieser Lernschritt beginnt auf dem Lernbildschirm. Eine eigene begehbare Station gibt es für dieses Thema noch nicht.'},
    en:{back:'Back to selection',enter:'Open lesson',label:'Learning step',note:'This lesson begins on the learning screen. There is no separate walkable station for this topic yet.'},
    ar:{back:'العودة إلى الاختيار',enter:'افتح الدرس',label:'خطوة تعلم',note:'تبدأ هذه الخطوة على شاشة الدرس. لا توجد بعد محطة مستقلة يمكن التجول فيها لهذا الموضوع.'},
    ru:{back:'Назад к выбору',enter:'Открыть урок',label:'Шаг обучения',note:'Этот урок начинается на учебном экране. Отдельной проходимой станции для этой темы пока нет.'}
  }[lang]??null;
  const w=words??{back:'Back to selection',enter:'Open lesson',label:'Learning step',note:'This lesson begins on the learning screen. There is no separate walkable station for this topic yet.'};
  const root=d.createElement('section');root.className='room-entrance';
  const make=(tag,cls,value)=>{const item=d.createElement(tag);item.className=cls;item.textContent=value;return item;};
  const back=make('button','room-button','← '+w.back);back.type='button';back.addEventListener('click',onExit);
  const next=make('button','room-button room-primary',w.enter);next.type='button';next.addEventListener('click',onScreen);
  root.append(back,make('p','room-entrance-label',w.label),make('h1','',local(entry.title,lang)));
  if(entry.intro)root.append(make('p','room-entrance-intro',local(entry.intro,lang)));
  root.append(make('p','room-entrance-note',w.note),next);
  host.append(root);
  return roomController(root);
}
