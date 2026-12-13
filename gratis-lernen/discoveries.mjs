import { discoveries, topics } from "./catalog/discoveries.mjs";
import { initialState, drawing, instruments, orbit, turnAt } from "./discovery-models.mjs";

const T=(de,en,ar,ru)=>({de,en,ar,ru});
export const atlasName=T("Wissensatlas","Discovery atlas","أطلس المعرفة","Атлас знаний");
export const archiveName=T("Frühere Lernstationen","Earlier stations","محطات سابقة","Прежние станции");
const names={
  choose:T("Fach wechseln","Change subject","غيّر المجال","Сменить область"),
  why:T("Was steckt dahinter?","Why does this happen?","ما التفسير؟","Почему так?"),
  depth:T("Genauer hinschauen","Take a closer look","تعمّق أكثر","Разобраться глубже"),
  reset:T("Zurücksetzen","Reset","إعادة الضبط","Сбросить"),
  run:T("Abspielen","Play","تشغيل","Пуск"),stop:T("Pause","Pause","إيقاف مؤقت","Пауза"),
  compare:T("Stand merken","Keep this reading","احفظ القراءة مؤقتًا","Запомнить показания"),
  previous:T("Zum Vergleich","For comparison","للمقارنة","Для сравнения"),
  follow:T("Wohin führt die Frage?","Where does this question lead?","إلى أين يقودنا السؤال؟","Куда ведёт вопрос?"),
  reading:T("Weiterlesen","Read further","اقرأ المزيد","Читать дальше"),
  origin:T("Quelle","Source","المصدر","Источник"),
  own:T("Welche Frage möchtest du als Nächstes untersuchen?","What would you like to investigate next?","ما السؤال الذي تودّ بحثه بعد ذلك؟","Что ещё ты хочешь проверить?"),
  ephemeral:T("Deine Notiz bleibt nur in dieser Ansicht.","Your note stays only in this view.","تبقى ملاحظتك في هذه الصفحة فقط.","Заметка сохраняется только в этом окне до перехода."),
  intro:T("Hier findest du frühere Zugänge zu denselben Inhalten. Deine Notizen und Abschlüsse gehören weiterhin zu ihrer ursprünglichen Station.",
    "These earlier links lead to shared material. Notes and records stay with the original stations.",
    "تؤدي هذه الروابط السابقة إلى محتوى مشترك. تظل ملاحظاتك وإنجازاتك مرتبطة بالمحطة الأصلية.",
    "Старые ссылки ведут к общим материалам. Записи и достижения остаются привязаны к прежним станциям."),
  main:T("Heutiger Einstieg","Current entry","المدخل الحالي","Основной вход")
};
const turnMilestones={
  0:T("Ganz rechts. Die Höhe ist null.","Far right. The height is zero.","أقصى اليمين. الارتفاع صفر.","Крайняя правая точка. Высота равна нулю."),
  90:T("Nach einer Vierteldrehung ist die Höhe am größten.","At a quarter turn the height is greatest.","بعد ربع دورة يبلغ الارتفاع أقصاه.","После четверти оборота высота максимальна."),
  180:T("Wieder auf Höhe null, jetzt auf der anderen Seite.","Back at zero height, on the opposite side.","عاد الارتفاع إلى الصفر، لكن على الجانب الآخر.","Высота опять нулевая, теперь с другой стороны."),
  270:T("Drei Viertel einer Runde. Die Höhe ist am kleinsten.","Three quarters of a turn. The height is lowest.","ثلاثة أرباع دورة. الارتفاع في أدنى قيمة.","Три четверти оборота. Высота минимальна."),
  360:T("Eine volle Runde. Der Punkt ist wieder am Start, die Kurve zeigt den ganzen Weg.",
    "One complete turn. The point is back at the start and the curve shows its whole journey.",
    "دورة كاملة. عادت النقطة إلى البداية ويعرض المنحنى مسارها كاملًا.",
    "Полный оборот. Точка вернулась к началу, а кривая сохранила весь путь.")
};
const href=id=>"#wissen/"+id;
export function showArchive(host,{el,link,lang,groups}){
  const blocks=groups.map(([first,...others])=>el("section",{class:"archive-group"},
    el("h2",{},first.title[lang]),
    link(names.main[lang]+" · "+first.id,first.url),
    el("ul",{},others.map(row=>el("li",{},link(row.id,"#atlas/station/"+encodeURIComponent("read/"+row.id)),
      " · ",link(names.reading[lang],row.url+"/frei"))))));
  host.append(el("section",{class:"idea-archive"},link("← "+atlasName[lang],"#wissen"),
    el("h1",{},archiveName[lang]),el("p",{},names.intro[lang]),blocks));
}


// One invitation per manipulation. The longer question is available in the
// notebook. No answer or numeric threshold locks another subject.
const invitations={
  kreis:[
    T("Zieh den Punkt nach oben.","Drag the dot to the top.","اسحب النقطة إلى الأعلى.","Перетащи точку наверх."),
    T("Ganz oben. Eine Vierteldrehung!","At the top. A quarter turn!","وصلت إلى الأعلى. ربع دورة!","Наверху. Четверть оборота!"),
    T("Dreh weiter. Folge der Höhe.","Keep turning. Follow the height.","واصل الدوران وتتبّع الارتفاع.","Вращай дальше. Следи за высотой."),
    T("Deine Spur ist eine Sinuskurve.","Your trace is a sine curve.","الأثر الذي رسمته منحنى جيبي.","Твой след — синусоида.")
  ],
  rad:[
    T("Rolle das Rad eine Runde weit.","Roll the wheel one turn.","دحرج العجلة دورة كاملة.","Прокати колесо на один оборот."),
    T("Was ändert ein größeres Rad?","What changes with a larger wheel?","ماذا يتغيّر مع عجلة أكبر؟","Что меняет радиус колеса?")
  ],
  klang:[T("Füge der Welle einen Ton hinzu.","Add a tone to the wave.","أضف نغمة إلى الموجة.","Добавь к волне ещё один тон.")],
  abtasten:[T("Miss die beiden Wellen öfter.","Sample both waves more often.","خذ عيّنات أكثر من الموجتين.","Измеряй обе волны чаще.")],
  messung:[
    T("Das Wasser hat 20 °C. Miss mehrmals.","The water is at 20 °C. Measure it again.","حرارة الماء 20 °C. كرّر القياس.","Вода при 20 °C. Измерь ещё раз."),
    T("Zieh den Messfehler von 2 °C ab.","Subtract the 2 °C offset.","اطرح انحراف القياس البالغ درجتين.","Вычти погрешность в 2 °C.")
  ],
  transit:[
    T("Schieb den Planeten vor den Stern.","Move the planet in front of the star.","حرّك الكوكب أمام النجم.","Проведи планету перед звездой."),
    T("Wie viel Licht verdeckt ein größerer Planet?","How much light does a larger planet block?","كم من الضوء يحجب كوكب أكبر؟","Сколько света закроет бо́льшая планета?")
  ],
  bindung:[T("Knicke die beiden Pfeile ein.","Bend the two arrows inward.","قرّب السهمين بتصغير الزاوية.","Уменьши угол между стрелками.")],
  leben:[
    T("Gib den Pflanzenfressern mehr Energie.","Give the grazers more energy.","امنح العواشب مزيدًا من الطاقة.","Дай травоядным больше энергии."),
    T("Wie viel erreicht die Räuber?","How much reaches the predators?","كم يصل إلى المفترسات؟","Сколько достанется хищникам?")
  ],
  viertel:[T("Lass mehr Menschen in B abstimmen.","Let more people in B vote.","زِد عدد المصوّتين في B.","Добавь голоса в районе B.")],
  spuren:[
    T("Finde die runden Zeichen.","Find the round shapes.","اعثر على الأشكال الدائرية.","Найди круглые знаки."),
    T("Welche haben auch einen Strich?","Which also have a line?","أيّها يحمل خطًا أيضًا؟","У каких ещё есть черта?"),
    T("Welche haben auch einen Punkt?","Which also have a dot?","أيّها يحمل نقطة أيضًا؟","У каких ещё есть точка?")
  ],
  lernen:[T("Wo zeigen A und B verschiedene Farben?","Where do A and B show different colours?","أين يختلف لون A عن لون B؟","Где цвета A и B различаются?")],
  denken:[
    T("Zieh das Quadrat in die Breite.","Stretch the square sideways.","مدّد المربّع أفقيًا.","Растяни квадрат в ширину."),
    T("Ist jedes Rechteck ein Quadrat?","Is every rectangle a square?","هل كل مستطيل مربّع؟","Каждый ли прямоугольник — квадрат?")
  ]
};
const sceneWords={
  back:T("Lernuniversum","Universe","كون التعلّم","Вселенная"),
  menu:T("Menü","Menu","القائمة","Меню"),
  site:T("Sprache und Navigation","Language and navigation","اللغة والتصفّح","Язык и навигация"),
  close:T("Schließen","Close","إغلاق","Закрыть"),
  show:T("Höhe aufzeichnen","Trace the height","ارسم الارتفاع","Показать след высоты"),
  again:T("Noch einmal","Try again","من جديد","Ещё раз"),
  next:T("Weiter","Next","التالي","Дальше"),
  first:T("Zum ersten Schritt","First step","الخطوة الأولى","К первому шагу"),
  hint:T("Warum?","Why?","لماذا؟","Почему?"),
  values:T("Werte vergleichen","Compare readings","قارن القيم","Сравнить значения"),
  note:T("Eigene Frage","My question","سؤالي","Мой вопрос"),
  keys:T("Tippe auf den Kreis oder nutze die Pfeiltasten.","Tap the circle or use the arrow keys.","المس الدائرة أو استخدم مفاتيح الأسهم.","Коснись окружности или используй клавиши со стрелками.")
};

// Replace the instruction with a short observation when the model warrants it.
// Transient readings never create completion records.
function observation(id,s,step){
  switch(id){
    case "rad":
      if(s.angle===360&&step===0)return T("Eine Runde, ein Radumfang.","One turn, one circumference.","دورة واحدة تساوي محيط العجلة.","Один оборот — одна длина окружности.");
      break;
    case "klang":
      if(s.k>=4)return T("Die Welle wird kantiger.","The wave becomes more angular.","تبدو الموجة أقرب إلى شكل مستطيل.","Волна становится угловатее.");
      break;
    case "abtasten":
      if(s.rate===20)return T("Jetzt trennen sich die Messpunkte.","Now the samples separate.","الآن تتباعد نقاط القياس.","Теперь точки измерений расходятся.");
      break;
    case "messung":
      if(s.count===10)return s.correct?
        T("Der Mittelwert passt zu den 20 °C.","The mean matches 20 °C.","يطابق المتوسط 20 °C.","Среднее совпало с 20 °C."):
        step===0?T("Zehn Messungen. Immer noch 2 °C zu viel.","Ten readings. Still 2 °C too high.","عشرة قياسات والمتوسط أعلى بدرجتين.","Десять замеров. Всё ещё на 2 °C выше."):null;
      break;
    case "transit":
      if(step===1&&Math.abs(s.pos)>=100+s.size)return T("Neben dem Stern bleibt das Licht gleich.","Beside the star, the light stays the same.","بجانب النجم يبقى الضوء ثابتًا.","Рядом со звездой свет не меняется.");
      if(step===1&&s.size===20&&Math.abs(s.pos)<=80)return T("Doppelter Radius, viermal so viel Schatten.","Twice the radius, four times the shadow.","ضعف نصف القطر يعني أربعة أضعاف الظل.","Радиус вдвое больше, тень вчетверо больше.");
      break;
    case "bindung":
      if(s.angle<150)return T("Der goldene Pfeil zeigt die Summe.","The gold arrow shows the sum.","يبيّن السهم الذهبي المحصّلة.","Золотая стрелка показывает сумму.");
      break;
    case "leben":
      if(step===1&&s.b!==10)return T("Nur der letzte Balken ändert sich.","Only the last bar changes.","يتغيّر الشريط الأخير فقط.","Меняется только последняя полоска.");
      break;
    case "viertel":
      if(s.voters===40)return T("Gleichstand!","A tie!","تعادل!","Поровну!");
      if(s.voters>40)return T("Die Mehrheit ist jetzt dagegen.","Now the majority is against it.","الآن صارت الأغلبية ضدّ القرار.","Теперь большинство против.");
      break;
    case "spuren":
      if(s.round&&s.stripe&&s.dot)return T("Drei Hinweise, ein Zeichen.","Three clues, one shape.","ثلاثة أدلّة ورمز واحد.","Три подсказки, один знак.");
      break;
    case "lernen":
      if(s.x>=4&&s.x<=6)return T("A sagt Gold, B sagt Blau.","A predicts gold, B predicts blue.","يتوقع A الذهبي وB الأزرق.","А выбрала золотой, B — синий.");
      break;
    case "denken":
      if(s.width!==3&&s.reverse)return T("Ein Rechteck mit ungleichen Seiten.","A rectangle with unequal sides.","مستطيل بأضلاع غير متساوية.","Прямоугольник с разными сторонами.");
      break;
  }
}

// A single native dialog shows one page at a time. Borrow the existing site
// controls instead of copying their state or binding a second set of handlers.
function notebook({host,el,link,button,topic,lang,w,entry,readings,comparison,save,reset,precision,stop}){
  const doc=host.ownerDocument;
  const subject=el("select",{"aria-label":w("choose")},discoveries.map(t=>el("option",{value:t.id},t.world[lang])));
  subject.value=topic.id;
  subject.addEventListener("change",()=>{doc.defaultView.location.hash=href(subject.value);});
  const reference=link(topic.source[0]+" ↗",topic.source[1]);
  reference.setAttribute("rel","noreferrer");
  const openButton=(page,label=w(page),kind="")=>button(label,()=>open(page),"idea-item "+kind);
  const title=el("h2",{id:"idea-heading",tabindex:-1});
  const close=button("×",dismiss,"idea-close");
  close.setAttribute("aria-label",w("close"));
  const back=button(w("menu"),()=>open("menu"),"idea-menu-back");
  const dialog=el("dialog",{class:"idea-book","aria-labelledby":title.id},el("div",{class:"idea-bar"},back,close),title);
  const site=el("div",{class:"idea-site"});
  const pages={
    menu:el("div",{class:"idea-nav"},el("label",{},w("choose"),subject),
      openButton("why"),openButton("values"),openButton("note"),openButton("follow"),
      button(w("reset"),()=>{dismiss();reset();},"idea-item idea-reset"),
      link(archiveName[lang],"#archiv","idea-item"),openButton("site")),
    why:el("div",{class:"idea-guide"},el("p",{},topic.idea[lang]),
      openButton("depth",w("depth"),"idea-depth"),openButton("follow")),
    depth:el("div",{},el("p",{class:"idea-formula",dir:"ltr"},topic.formula),
      el("p",{},topic.depth[lang]),el("p",{class:"idea-source"},w("origin")+" · ",reference)),
    values:el("div",{class:"idea-values"},el("p",{},topic.tryIt[lang]),precision,readings,save,comparison),
    note:el("label",{class:"idea-note"},w("own"),
      el("textarea",{rows:5,maxlength:400,autocomplete:"off",dir:"auto"}),el("small",{},w("ephemeral"))),
    follow:el("div",{class:"idea-links"},topic.next.map(k=>link(topics.get(k).title[lang],href(k),"idea-item idea-link")),
      link(w("reading")+" · "+entry.title[lang],entry.url+"/frei","idea-item idea-reading")),
    site
  };
  dialog.append(...Object.values(pages));
  const borrowed=[];
  for(const node of doc.querySelectorAll("body > .masthead, body > footer")){
    const marker=doc.createComment("site");
    node.replaceWith(marker);site.append(node);borrowed.push([marker,node]);
  }
  function dismiss(){
    if(dialog.close)dialog.close();
    else dialog.removeAttribute("open");
  }
  function open(page){
    stop();
    for(const [key,node] of Object.entries(pages))node.hidden=key!==page;
    back.hidden=page==="menu";
    title.textContent=page==="menu"?atlasName[lang]:page==="why"?topic.title[lang]:w(page);
    if(!dialog.open){
      if(dialog.showModal)dialog.showModal();
      else dialog.setAttribute("open","");
    }
    dialog.scrollTop=0;title.focus({preventScroll:true});
  }
  dialog.addEventListener("click",event=>{
    if(event.target.closest("a[href^='#']"))dismiss();
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss();
  });
  return {dialog,open,dispose(){
    if(dialog.open)dismiss();
    for(const [marker,node] of borrowed)marker.replaceWith(node);
  }};
}

function bindDrag(figure,project,change){
  let drag=null;
  function steer(e){
    const svg=figure.firstElementChild,ctm=svg.getScreenCTM();
    if(!ctm)return;
    const p=svg.createSVGPoint();
    p.x=e.clientX;p.y=e.clientY;
    const {x,y}=p.matrixTransform(ctm.inverse());
    const value=project(x,y,e.type==="pointerdown");
    if(value==null)return;
    if(e.type==="pointerdown"){
      drag=e.pointerId;
      figure.setPointerCapture(drag);
      figure.focus({preventScroll:true});
    }
    change(value);
  }
  figure.addEventListener("pointerdown",e=>{if(e.isPrimary&&e.button===0)steer(e);});
  figure.addEventListener("pointermove",e=>{if(e.pointerId===drag)steer(e);});
  for(const name of ["pointercancel","lostpointercapture","pointerup"]){
    figure.addEventListener(name,e=>{if(e.pointerId===drag)drag=null;});
  }
}

function bindTurn(figure,angle,trace,change){
  bindDrag(figure,(x,y,first)=>{
    if(trace()&&x>=orbit.start)return Math.min(360,Math.round((x-orbit.start)*360/orbit.width));
    if(first&&Math.abs(Math.hypot(x-orbit.cx,y-orbit.cy)-orbit.r)>48)return null;
    return turnAt(x,y,angle(),trace());
  },change);
  figure.addEventListener("keydown",e=>{
    const a=angle(),max=trace()?360:90;
    const keys={Home:0,End:max,ArrowRight:a+1,ArrowUp:a+1,ArrowLeft:a-1,ArrowDown:a-1,PageUp:a+15,PageDown:a-15};
    if(Object.hasOwn(keys,e.key)){
      e.preventDefault();change(Math.max(0,Math.min(max,keys[e.key])));
    }
  });
}

export function mountDiscovery(host,{el,button,link,lang,library,id}){
  const doc=host.ownerDocument,view=doc.defaultView;
  const topic=topics.get(id??"kreis");
  const w=k=>(sceneWords[k]??names[k])[lang];
  if(!topic){
    host.append(link(atlasName[lang],"#wissen","button violet"));
    return;
  }
  doc.title=topic.title[lang]+" · "+atlasName[lang];
  const model=instruments[topic.id],state=initialState(topic.id);
  const circle=topic.id==="kreis",prompts=invitations[topic.id];
  let step=0,trace=false,moved=false,frame=null,destroyed=false;
  const cue=el("h1",{class:"idea-cue","aria-live":"polite"});
  const figure=el("div",{class:"idea-figure",dir:"ltr"});
  const controls=el("div",{class:"idea-controls"});
  const reading=el("output",{class:"idea-result",dir:"auto"});
  const readings=el("div",{class:"idea-readings"});
  const comparison=el("div",{class:"idea-compare",role:"status"});
  const milestone=el("span",{class:"sr idea-turn"});
  const precision=el("div",{class:"idea-precision"});
  const save=button(w("compare"),()=>{
    const snapshot=[...readings.children].map(node=>Array.from(node.children,child=>child.textContent).join(" ")).join("   ·   ");
    const params=model.controls.map(c=>c.title[lang]+" "+(c.toggle?(state[c.key]?"✓":"–"):state[c.key])).join("   ·   ");
    comparison.replaceChildren(el("strong",{},w("previous")),el("span",{dir:"auto"},params),el("span",{dir:"auto"},snapshot));
  },"idea-save");
  const book=notebook({host,el,link,button,topic,lang,w,entry:library.find(l=>l.id===topic.read),
    readings,comparison,save,reset,precision,stop});
  const menu=button(w("menu"),()=>book.open("menu"),"idea-menu");
  const why=button(w("hint"),()=>book.open("why"),"idea-why");
  const next=button(w("next"),advance,"idea-next");
  const play=button(w("run"),toggle,"idea-run");
  const back=link(w("back"),"#atlas","idea-back");
  const bench=el("div",{class:"idea-bench"},cue,figure,controls,reading,milestone,
    el("div",{class:"idea-actions"},model.play?play:null,next,why));
  const deck=el("section",{class:"idea-atlas","data-discovery":topic.id},
    el("div",{class:"idea-top"},back,link(T("Planetenlabor","Planet lab","مختبر الكوكب","Лаборатория планеты")[lang],"#planet/orbit","button violet"),menu),bench,book.dialog);
  const fields=[];
  for(const [index,c] of model.controls.entries()){
    const {key,title,min,max,step:increment}=c;
    function change(value){
      stop();state[key]=value;moved=true;
      if(circle&&value>90)trace=true;
      render();
    }
    if(c.toggle){
      const b=button(title[lang],()=>change(!state[key]),"idea-switch");
      controls.append(b);
      fields.push(()=>{b.hidden=step!==index;b.setAttribute("aria-pressed",String(state[key]));});
    }else{
      const input=el("input",{type:"range",min,max,step:increment,dir:"ltr","aria-label":title[lang]});
      const value=el("bdi",{dir:"ltr"});
      const field=el("label",{class:"idea-range"},el("span",{},title[lang],value),input);
      input.addEventListener("input",()=>change(Number(input.value)));
      fields.push(()=>{
        field.hidden=step!==index;
        input.value=String(state[key]);value.textContent=state[key]+(key==="angle"?"°":"");
      });
      if(circle){
        precision.append(field);
        figure.tabIndex=0;
        figure.setAttribute("role","slider");figure.setAttribute("aria-valuemin","0");
        figure.setAttribute("aria-label",title[lang]+" · "+w("keys"));
        bindTurn(figure,()=>state.angle,()=>trace,change);
      }else{
        controls.append(field);
        if(index===0&&model.drag){
          bindDrag(figure,(x,y)=>{
            if(step!==0)return null;
            const stops=Math.round((model.drag(x,y,state)-min)/increment);
            return Math.max(min,Math.min(max,min+stops*increment));
          },change);
        }
      }
    }
  }
  function focusTool(){
    const tool=circle?figure:controls.children[step];
    (tool.querySelector("input")??tool).focus({preventScroll:true});
  }
  function reset(){
    stop();Object.assign(state,initialState(topic.id));comparison.replaceChildren();
    trace=false;moved=false;step=0;render();focusTool();
  }
  function advance(){
    stop();
    if(circle){
      if(trace){reset();return;}
      trace=true;
    }else step=(step+1)%model.controls.length;
    render();focusTool();
  }
  function stop(){
    if(frame!==null)view.cancelAnimationFrame(frame);
    frame=null;play.textContent=w("run");
  }
  function toggle(){
    if(play.hidden||!model.play)return;
    if(frame!==null){stop();return;}
    const c=model.controls.find(item=>item.key===model.play);
    if(state[c.key]>=c.max)state[c.key]=c.min;
    const start=state[c.key];
    let begin;
    function tick(now){
      if(destroyed)return;
      begin??=now;
      const v=Math.min(c.max,start+c.step*Math.floor((now-begin)*(c.max-c.min)/9000/c.step));
      if(state[c.key]!==v){state[c.key]=v;moved=true;render();}
      if(v<c.max)frame=view.requestAnimationFrame(tick);
      else{
        stop();
        if(circle&&doc.activeElement===doc.body)next.focus({preventScroll:true});
      }
    }
    play.textContent=w("stop");
    frame=view.requestAnimationFrame(tick);
  }

  function render(){
    for(const sync of fields)sync();
    const d=drawing(doc,topic.title[lang]);
    const values=model.draw(d,state,lang,trace);
    figure.replaceChildren(d.svg);
    readings.replaceChildren(...values.map(([label,value])=>
      el("span",{},label?el("small",{dir:"auto"},label):null,el("strong",{dir:"auto"},String(value)))));
    let prompt=prompts[step];
    why.hidden=circle?!trace:!moved;
    if(circle){
      const a=state.angle,done=a===360;
      deck.dataset.trace=String(trace);
      prompt=prompts[trace?(done?3:2):(a===90?1:0)];
      figure.setAttribute("aria-valuemax",trace?"360":"90");
      figure.setAttribute("aria-valuenow",String(a));
      const mark=turnMilestones[a]?.[lang]??"";
      figure.setAttribute("aria-valuetext",a+"° "+mark);
      milestone.textContent=mark;
      next.hidden=trace?!done:a!==90;
      next.textContent=w(trace?"again":"show");
      play.hidden=!trace||done;
      controls.hidden=true;reading.hidden=true;
    }else{
      figure.toggleAttribute("data-grab",!!model.drag&&step===0);
      if(moved)prompt=observation(topic.id,state,step)??prompt;
      next.hidden=!moved||model.controls.length===1;
      next.textContent=w(step===model.controls.length-1?"first":"next");
      play.hidden=!moved||!model.play||model.controls[step].key!==model.play;
      const chosen={messung:0,abtasten:0,transit:0,bindung:0,leben:2,viertel:2,spuren:0,denken:1}[topic.id];
      reading.hidden=chosen===undefined||!moved;
      if(!reading.hidden)reading.textContent=values[chosen].join(" ");
    }
    if(cue.textContent!==prompt[lang])cue.textContent=prompt[lang];
  }
  doc.body.classList.add("in-discovery");
  host.append(deck);
  render();
  return ()=>{
    destroyed=true;stop();book.dispose();
    doc.body.classList.remove("in-discovery");
  };
}
