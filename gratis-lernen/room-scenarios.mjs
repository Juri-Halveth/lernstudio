// Two lesson-bound experiments. Their state changes the answer shown in the room;
// the ordinary lesson remains available without completing either experiment.
const text = {
  de:{leave:"Zurück zur Auswahl",enter:"Zur Lektion",area:"Lege eine Reihe",reset:"Neu legen",placed:"gelegte Plättchen",first:"Lege die Reihen und beobachte, wie die Anzahl wächst.",
    early:"Früher",late:"Später",low:"Ungünstigstes Paar prüfen",high:"Günstigstes Paar prüfen",rise:"Anstieg",noRise:"kein Anstieg",both:"Prüfe beide Grenzpaare, bevor du entscheidest.",
    verdict:"Ergebnis",lowPair:"Späteres Minimum gegen früheres Maximum",highPair:"Späteres Maximum gegen früheres Minimum"},
  en:{leave:"Back to selection",enter:"Enter lesson",area:"Lay one row",reset:"Lay again",placed:"tiles placed",first:"Lay the rows and watch the count grow.",
    early:"Earlier",late:"Later",low:"Test least favourable pair",high:"Test most favourable pair",rise:"increase",noRise:"no increase",both:"Test both endpoint pairs before deciding.",
    verdict:"Conclusion",lowPair:"Later minimum versus earlier maximum",highPair:"Later maximum versus earlier minimum"},
  ar:{leave:"العودة إلى الاختيار",enter:"ادخل الدرس",area:"ضع صفًا",reset:"إعادة المحاولة",placed:"بلاطات وُضعت",first:"ضع الصفوف ولاحظ كيف يزداد العدد.",
    early:"سابقًا",late:"لاحقًا",low:"اختبر الزوج الأقل ملاءمة",high:"اختبر الزوج الأكثر ملاءمة",rise:"زيادة",noRise:"لا زيادة",both:"افحص زوجي الحدود قبل أن تستنتج.",
    verdict:"النتيجة",lowPair:"الحد الأدنى اللاحق مقابل الحد الأعلى السابق",highPair:"الحد الأعلى اللاحق مقابل الحد الأدنى السابق"},
  ru:{leave:"Назад к выбору",enter:"Перейти к уроку",area:"Уложить ряд",reset:"Уложить заново",placed:"плиток уложено",first:"Укладывай ряды и следи, как растёт число плиток.",
    early:"Раньше",late:"Позже",low:"Проверить худшую пару",high:"Проверить лучшую пару",rise:"рост",noRise:"нет роста",both:"Проверь обе пары границ перед выводом.",
    verdict:"Вывод",lowPair:"Поздний минимум и ранний максимум",highPair:"Поздний максимум и ранний минимум"}
};
const local=(value,lang)=>typeof value==='string'?value:value?.[lang]??value?.de??'';
function roomController(root){
  const dispose=()=>root.remove();
  dispose.dispose=dispose;
  dispose.show=()=>{root.hidden=false;};
  dispose.hide=()=>{root.hidden=true;};
  return dispose;
}
export function intervalBounds(params){
  const parse=value=>/^\[(-?\d+), (-?\d+)\]$/.exec(value)?.slice(1).map(Number);
  const early=parse(params?.early),late=parse(params?.late);
  if(!early||!late||early[0]>early[1]||late[0]>late[1])throw new TypeError('Invalid lesson interval');
  return {a:early[0],b:early[1],c:late[0],d:late[1]};
}
export function intervalConclusion({a,b,c,d}){
  if(c>b)return 'forced';
  if(d<=a)return 'impossible';
  return 'possible';
}
export function mountScenarioRoom(host,{lang,entry,onScreen,onExit}){
  if(!['area','interval'].includes(entry?.id))return null;
  const d=host.ownerDocument,w=text[lang]??text.de,question=entry.questions[entry.id==='area'?0:2];
  const node=(tag,cls,content)=>{const item=d.createElement(tag);if(cls)item.className=cls;if(content!==undefined)item.textContent=content;return item;};
  const button=(label,fn)=>{const item=node('button','room-button',label);item.type='button';item.addEventListener('click',fn);return item;};
  const root=node('section','scenario-room scenario-'+entry.id);
  const top=node('header','scenario-top');
  top.append(button('← '+w.leave,onExit),node('h1','',local(entry.title,lang)));
  const intro=node('p','scenario-intro',local(entry.intro,lang));
  const stage=node('section','scenario-stage');
  const next=button(w.enter,onScreen);next.classList.add('room-primary');
  const actions=node('div','scenario-actions');actions.append(next);
  root.append(top,intro,stage,actions);host.append(root);
  if(entry.id==='area'){
    const h=Number(question.params.h),width=Number(question.params.w);
    if(!Number.isSafeInteger(h)||!Number.isSafeInteger(width)||h<1||width<1||h*width>400)throw new TypeError('Invalid mosaic lesson');
    let rows=0;
    const picture=node('div','scenario-mosaic');picture.style.setProperty('--mosaic-columns',String(width));
    for(let i=0;i<h*width;i++)picture.append(node('span','mosaic-tile'));
    const count=node('output','scenario-feedback');count.setAttribute('aria-live','polite');
    const lay=button(w.area,()=>{rows=Math.min(h,rows+1);paint();});
    const reset=button(w.reset,()=>{rows=0;paint();});
    function paint(){
      picture.querySelectorAll('.mosaic-tile').forEach((tile,i)=>tile.classList.toggle('is-placed',i<rows*width));
      count.textContent=`${rows*width} / ${h*width} ${w.placed}`+(rows===h?' · '+local(question.explanation,lang):'');
      lay.disabled=rows===h;
    }
    stage.append(node('p','scenario-task',local(question.prompt,lang)),picture,node('p','scenario-method',w.first),lay,reset,count);
    paint();
  }else{
    const bounds=intervalBounds(question.params),shown=new Set();
    const pairs=node('div','scenario-pairs');
    for(const [name,first,last] of [[w.early,bounds.a,bounds.b],[w.late,bounds.c,bounds.d]]){
      const row=node('div','scenario-pair');row.append(node('strong','',name),node('span','',`[${first}, ${last}]`));pairs.append(row);
    }
    const sample=node('output','scenario-sample');sample.setAttribute('aria-live','polite');
    const verdict=node('p','scenario-feedback',w.both);verdict.setAttribute('aria-live','polite');
    function inspect(kind){
      shown.add(kind);
      const earlier=kind==='low'?bounds.b:bounds.a,later=kind==='low'?bounds.c:bounds.d;
      sample.textContent=`${kind==='low'?w.lowPair:w.highPair}: ${later} ${later>earlier?'>':'≤'} ${earlier} · ${later>earlier?w.rise:w.noRise}`;
      if(shown.size===2){
        const conclusion=intervalConclusion(bounds);
        verdict.dataset.result=conclusion;
        const answer=local(question.choices[question.correct],lang);
        verdict.textContent=`${w.verdict}: ${answer}. ${local(question.explanation,lang)}`;
      }
    }
    stage.append(node('p','scenario-task',local(question.prompt,lang)),pairs,
      node('div','scenario-pair-actions'),sample,verdict);
    stage.querySelector('.scenario-pair-actions').append(button(w.low,()=>inspect('low')),button(w.high,()=>inspect('high')));
  }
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
