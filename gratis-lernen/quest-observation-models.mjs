// The examples and transfer benches use separate state. Handling a model never awards a course answer.
const captions = {
  each:["Je Tisch","Per table","لكل طاولة","На стол"],
  cuts:["Schnitte","Cuts","عدد القطوع","Разрезы"],
  balance:["Wasser zwischen A und B verteilen","Share water between A and B","وزّع الماء بين A وB","Раздели воду между A и B"],
  passes:["Durchläufe","Passes","مرّات القراءة","Проходы"],
  inspect:["Zeilenenden markieren","Mark line endings","حدّد نهايات الأسطر","Выделить концы строк"],
  tail:["Letzten Umbruch umschalten","Toggle the last newline","بدّل نهاية السطر الأخير","Переключить последний перенос"],
  missingFile:["Hier liegt die Datei nicht.","The file is elsewhere.","الملف ليس هنا.","Здесь нет этого файла."],
  split:["Plättchen verschieben","Move tokens","انقل القطع","Перемести фишки"],
  until:["Übrig","Left","الباقي","Остаток"],
  onePass:["Gesamten Stapel lesen","Read the stack","اقرأ الكومة","Прочитать стопку"],
  lab:["Versuchstisch","Experiment bench","طاولة التجربة","Стол для опытов"],
  reset:["Zurücksetzen","Reset","أعد الضبط","Сбросить"],
  count:["Berührte Plättchen","Counters touched","القطع التي لمستها","Отмечено фишек"],
  dot:["Plättchen","Counter","قطعة","Фишка"],
  reservoir:["Vorrat","Supply","المخزون","Запас"],
  incoming:["Von außen dazu","Add from outside","أضف من الخارج","Добавить извне"],
  outgoing:["Aus dem Raum nehmen","Remove from the room","أخرج من الغرفة","Убрать со стола"],
  move:["Ein Plättchen von A nach B legen","Move one counter from A to B","انقل قطعة واحدة من A إلى B","Переложить фишку из A в B"],
  deal:["Eine Runde verteilen","Deal one round","وزّع جولة واحدة","Раздать по одной"],
  water:["Wasserkrug","Water jug","إبريق ماء","Кувшин"],
  pour:["In diesen Becher gießen","Pour into this beaker","اسكب في هذا الكأس","Налить в этот стакан"],
  beaker:["Messbecher","Beaker","كأس مدرّج","Мерный стакан"],
  slice:["Alle Schichten halbieren","Split every layer in half","اقسم كل طبقة نصفين","Разделить все слои пополам"],
  sheet:["Schichten im Querschnitt","Layers in cross-section","مقطع عرضي للطبقات","Слои в разрезе"],
  unit:["Einheit wechseln","Change unit","غيّر الوحدة","Сменить единицу"],
  card:["Druckvorlage","Printing card","بطاقة الطباعة","Карточка для печати"],
  print:["Karte im Terminal ausgeben","Print the card to the terminal","اطبع البطاقة في الطرفية","Вывести карточку в терминал"],
  append:["Pfad","Path","المسار","Путь"],
  folder:["Ordner öffnen","Open folder","افتح المجلد","Открыть папку"],
  drawer:["Speicherfach","Storage drawer","درج التخزين","Ячейка"],
  write:["Speichern","Write","احفظ","Записать"],
  read:["Lesen","Read","اقرأ","Прочитать"],
  temperature:["Thermometer","Thermometer","مقياس الحرارة","Термометр"],
  lower:["Untergrenze ablesen","Inspect the lower limit","اقرأ الحد الأدنى","Посмотреть нижнюю границу"],
  upper:["Obergrenze ablesen","Inspect the upper limit","اقرأ الحد الأعلى","Посмотреть верхнюю границу"],
  length:["Länge","Length","الطول","Длина"],
  time:["Zeit","Time","الزمن","Время"],
  ruler:["Auf das Lineal legen","Place on the ruler","ضع على المسطرة","Приложить к линейке"],
  gate:["Grenze","Threshold","الحد","Порог"],
  sample:["Probe","Sample","عيّنة","Образец"],
  missing:["keine Messung","no reading","لا يوجد قياس","нет измерения"],
  current:["Aktiv","Active","نشطة","Активна"],
  chooseVersion:["Welche Version liest der Neustart? Wähle sie aus.","Which version will restart load? Select it.","أي نسخة تُقرأ عند إعادة التشغيل؟ اخترها.","Какую версию прочитает перезапуск? Выбери её."],
  retryVersion:["Die ältere Version kommt erst bei der Rücknahme zurück. Wähle noch einmal.","The older version returns only after a rollback. Choose again.","لا ترجع النسخة السابقة إلا عند التراجع. اختر مجددًا.","Прежняя версия вернётся только при откате. Выбери ещё раз."],
  YES:["Ja","Yes","نعم","Да"],
  NO:["Nein","No","لا","Нет"],
  UNKNOWN:["Offen","Unknown","غير معروف","Неизвестно"],
  test:["Prüfen","Check","افحص","Проверить"],
  scale:["Waage","Scale","ميزان","Весы"],
  bytes:["Zeichen einzeln lesen","Read characters one at a time","اقرأ المحارف واحدًا تلو الآخر","Читать символы по одному"],
  next:["Nächstes Zeichen","Next character","المحرف التالي","Следующий символ"],
  breaks:["Zeilenumbrüche","Newlines","فواصل الأسطر","Переводы строк"],
  tool:["Werkzeug","Tool","أداة","Инструмент"],
  run:["Ausführen","Run","شغّل","Запустить"],
  files:["Dateien","Files","الملفات","Файлы"],
  copy:["Kopie anlegen","Make a copy","أنشئ نسخة","Скопировать"],
  measure:["Neu messen","Take a new reading","خُذ قياسًا جديدًا","Измерить заново"],
  source:["Messung","Measurement","القياس","Измерение"],
  view:["Ansehen","Inspect","اعرض","Посмотреть"],
  author:["Herkunft","Origin","المصدر","Происхождение"],
  packet:["Paket","Packet","الحزمة","Пакет"],
  signature:["Signaturmodell","Signature model","نموذج التوقيع","Модель подписи"],
  role:["Rolle","Role","الدور","Роль"],
  permission:["Freigabe prüfen","Check permission","تحقّق من الإذن","Проверить разрешение"],
  update:["Korrektur anwenden","Apply correction","طبّق التصحيح","Внести поправку"],
  written:["Schreiben","Write version","اكتب النسخة","Записать версию"],
  abort:["Schreiben unterbrechen","Interrupt write","اقطع الكتابة","Прервать запись"],
  activate:["Geprüfte Version aktivieren","Activate checked version","فعّل النسخة المفحوصة","Активировать проверенную версию"],
  restart:["Neu starten","Restart","أعد التشغيل","Перезапустить"],
  restore:["Zur vorherigen Version","Restore previous version","استرجع النسخة السابقة","Вернуть прошлую версию"],
  scan:["Nächste Zeile lesen","Read next row","اقرأ السطر التالي","Прочитать следующую строку"],
  rows:["Zeilen gelesen","Rows read","الأسطر المقروءة","Прочитано строк"],
  counter:["Zähler","Counter","العدّاد","Счётчик"],
  budget:["Lesebudget","Read budget","ميزانية القراءة","Лимит чтений"],
  control:["Gegenprobe messen","Measure the counterexample","قِس العينة المقابلة","Измерить контрольную пробу"],
  verify:["Paket vergleichen","Compare packet","قارن الحزمة","Сравнить пакет"],
  compare:["Vergleichen","Compare","قارن","Сравнить"],
  wrongUnit:["Zeit lässt sich mit dem Lineal nicht messen.","A ruler measures length. Use a clock for time.","المسطرة للطول. يُقاس الزمن بالساعة.","Линейкой измеряют длину. Для времени нужны часы."],
  integer:["Anzeige in ganzen mm","Whole-mm display","العرض بالمليمترات الصحيحة","Показание в целых мм"],
  printout:["Ausgabe","Output","الناتج","Вывод"],
  record:["Ergebnis prüfen","Check my result","تحقّق من نتيجتي","Проверить мой результат"],
  lookup:["Namenszuordnung nachsehen","Look up the name","تحقّق من ارتباط الاسم","Проверить привязку имени"]
};

// Bind the transition to what was actually observed. Resetting the object
// clears the observation, while the independent transfer keeps its old ID.
export function observationMade(id,x){
  switch(id){
    case "stage-01-a":return x.k===1;
    case "stage-01-b":return x.seen?.length===3;
    case "stage-02-a":return x.a===5;
    case "stage-02-b":return x.k===2;
    case "stage-03-a":return x.k===2;
    case "stage-03-b":return x.k===2500;
    case "stage-04-a":return x.k===2;
    case "stage-04-b":return x.k===1&&x.micro===true;
    case "stage-05-a":return x.k===3;
    case "stage-05-b":return !!(x.A&&x.B&&x.open==="A");
    case "stage-06-a":return !!(x.low&&x.high);
    case "stage-06-b":return x.open==="C";
    case "stage-07-a":return !!(x.samples?.includes(0)&&x.samples.includes(1)&&x.samples.includes(2));
    case "stage-07-b":return x.open===1;
    case "stage-08-a":return !!x.read&&!x.short;
    case "stage-08-b":return x.k===2;
    case "stage-09-a":return x.copy===true;
    case "stage-09-b":return !!(x.cmp&&x.origin);
    case "stage-10-a":return x.checked?.length===2&&new Set(x.checked).size===2;
    case "stage-10-b":return !!(x.verified&&x.asked);
    case "stage-11-a":return x.corrected===true;
    case "stage-11-b":return !!(x.abort&&x.last==="v1"&&!x.written);
    case "stage-12-a":return !!(x.four&&x.eight);
    case "stage-12-b":return x.events?.join(" ")==="check change restart restore";
    default:throw new RangeError("No experiment for "+id);
  }
}

export function observationModel({el,lang,lessonId,transfer=false,state={},onRecord,onExplore}) {
  const pos = {de:0,en:1,ar:2,ru:3}[lang];
  const t = key => captions[key][pos];
  const fmt = new Intl.NumberFormat(lang,{maximumFractionDigits:3}).format;
  const host = el("section",{class:"observation-bench","data-model":lessonId,"aria-label":t("lab")});
  const board = el("div",{class:"observation-model-board"});
  const controls = el("div",{class:"observation-model-controls"});
  const result = el("output",{class:"observation-model-output","aria-live":"polite"});
  const reset = el("button",{type:"button",class:"observation-model-reset","aria-label":t("reset"),title:t("reset")},"↺");
  host.append(board,controls,result,reset);
  const x = state;
  // Keep the native handle mounted during input, including a continuous drag.
  let rail;
  function adjust(key,label,max,increment=1){
    if(!rail){
      rail=el("input",{type:"range","aria-label":label,dir:"ltr",min:0,max,step:increment,"data-dial":key});
      rail.addEventListener("input",()=>{
        x.k=Number(rail.value);
        refresh();
      });
      host.insertBefore(el("label",{class:"obs-rail"},el("span",{},label),rail),controls);
    }
    rail.value=String(x.k??0);
  }
  function refresh(focusKey) {
    board.replaceChildren();
    controls.replaceChildren();
    result.textContent = "";
    render();
    reset.disabled = !Object.keys(x).length;
    reset.hidden=reset.disabled;
    if(!transfer)onExplore?.(observationMade(lessonId,x));
    const target = focusKey && Array.from(host.querySelectorAll("button")).find(b => b.dataset.part === focusKey && !b.disabled);
    if (target) target.focus({preventScroll:true});
    else if (focusKey) (host.querySelector("button.obs-revision,.observation-model-controls button:enabled")??reset).focus({preventScroll:true});
  }
  reset.onclick = () => {
    for (const key of Object.keys(x)) delete x[key];
    refresh();
    host.querySelector("button:not(:disabled),input[type=range]")?.focus({preventScroll:true});
  };
  function bind(node,part,change,disabled=false) {
    node.dataset.part = part;
    node.disabled = disabled;
    node.onclick = () => {change();refresh(part);};
    return node;
  }
  function act(part,text,change,disabled=false) {
    controls.append(bind(el("button",{type:"button"},text),part,change,disabled));
  }
  function object(kind,label,body,{id,action,selected,disabled=false}={}) {
    const tag = action ? "button" : "div";
    const attrs = {class:"obs-object obs-"+kind, ...(action?{type:"button"}:{})};
    const node = el(tag,attrs,el("span",{class:"obs-object-label"},label),el("span",{class:"obs-object-body"},body));
    if (action) {
      bind(node,id,action,disabled);
      if (selected !== undefined) node.setAttribute("aria-pressed",String(selected));
    }
    board.append(node);
    return node;
  }
  function tokens(n, fn, seen=[]) {
    const tray = el("span",{class:"obs-tokens"});
    for (let i=0;i<n;i++) {
      if (fn) {
        const node=el("button",{type:"button",class:"obs-token","aria-pressed":String(seen.includes(i)),
          "aria-label":t("dot")+" "+fmt(i+1)},seen.includes(i)?"✓":"");
        tray.append(bind(node,"token-"+i,()=>fn(i)));
      } else tray.append(el("i",{class:"obs-token","aria-hidden":"true"}));
    }
    return tray;
  }
  function stock(label,n) {
    object("tray",label+" · "+fmt(n),tokens(n));
  }
  function vessel(label,value,max,options) {
    const water=el("span",{class:"obs-water"});water.style.height=(100*value/max)+"%";
    return object("vessel",label,el("span",{class:"obs-vessel-body"},water,el("b",{},fmt(value)+" mL")),options);
  }
  const set = (key,n) => () => {x[key]=n;};
  const line = str => { result.textContent=str; };
  function record(value) {
    if (!transfer || !onRecord || !Object.keys(x).length) return;
    const use = el("button",{type:"button",class:"obs-record"},t("record"));
    use.onclick = () => onRecord(String(value));
    controls.append(use);
  }
  function render() {
    const k=x.k??0;
    switch (lessonId) {
      case "stage-01-a": {
        const value=transfer?"OK":"A";
        object("card",t("card"),value,{id:"print",action:set("k",1)});
        object("terminal",t("printout"),k?value:"▮");
        if(k)line("printf '"+value+"\\n'");
        break;
      }
      case "stage-01-b": {
        const seen=x.seen??[], table=transfer?"B":"A";
        object("tray",table,tokens(transfer?4:3,i=>{x.seen=seen.includes(i)?seen.filter(n=>n!==i):[...seen,i]},seen));
        line(t("count")+" · "+fmt(seen.length));
        record(seen.length+" "+table);
        break;
      }
      case "stage-02-a": {
        const a=x.a??(transfer?8:3);
        stock("A",a);
        const delta=transfer?1:2;
        if(!transfer||x.removed)act("add","+"+fmt(delta)+" · "+t("incoming"),set("a",a+delta),a+delta>12);
        if(transfer&&!x.removed)act("remove","−"+fmt(3)+" · "+t("outgoing"),()=>{x.a=a-3;x.removed=true;});
        if(!transfer)act("remove","−1 · "+t("outgoing"),set("a",a-1),a===0);
        if(x.removed)record(a);
        break;
      }
      case "stage-02-b": {
        const total=transfer?6:5,a=total-k,b=(transfer?2:0)+k;
        stock("A",a);stock("B",b);
        adjust("move",t("split"),total);
        line(fmt(a)+" + "+fmt(b)+" = "+fmt(a+b));
        record([a,b,a+b].join(" "));break;
      }
      case "stage-03-a": {
        const count=transfer?4:2, total=transfer?14:5,left=total-count*k;
        for(let i=0;i<count;i++)stock("ABCD"[i],k);
        stock(t("until"),left);
        adjust("deal",t("each"),Math.floor(total/count));
        line(fmt(count)+" × "+fmt(k)+" + "+fmt(left)+" = "+fmt(total));
        record(k+" "+left);break;
      }
      case "stage-03-b": {
        const total=transfer?7000:5000;
        vessel("A",k,total);
        vessel("B",total-k,total);
        adjust("balance",t("balance"),total,250);
        line("A "+(k===total-k?"=":k>total-k?">":"<")+" B");
        record(k+" mL");break;
      }
      case "stage-04-a":
      case "stage-04-b": {
        const uneven=lessonId.endsWith("b"), total=uneven?(transfer?5:3):(transfer?24:8);
        const unit = x.micro?"µm":"mm", scale=x.micro?1000:1, n=2**k;
        const stack=el("span",{class:"obs-sheet-stack","aria-hidden":"true"});
        for(let i=0;i<n;i++) stack.append(el("i"));
        object("sheets",t("sheet")+" · "+fmt(n),stack);
        if(uneven) object("terminal",t("integer"),fmt(Math.floor(total/n))+" mm");
        line(fmt(total*scale/n)+" "+unit+" × "+fmt(n)+" = "+fmt(total*scale)+" "+unit);
        adjust("cut",t("cuts"),4);
        if(uneven)act("units",t("unit")+" · "+(x.micro?"mm":"µm"),()=>{x.micro=!x.micro});
        if(!uneven || x.micro) record(uneven ? total*1000/n : [n,total/n,total].join(" "));
        break;
      }
      case "stage-05-a": {
        const path=["lab", transfer?"Tisch B":"Tisch A", transfer?"r.txt":"n.txt"];
        object("file",t("append"),k?path.slice(0,k).join("/"):"/");
        if(k<path.length){
          const other=["log",transfer?"Tisch A":"Tisch B",transfer?"n.txt":"r.txt"];
          const choices=[path[k],other[k]].sort();
          for(const name of choices)act(name===path[k]?"open":"elsewhere",name+(k<2?" /":""),()=>{
            x.missing=name!==path[k];
            if(!x.missing)x.k=k+1;
          });
          if(x.missing)line(t("missingFile"));
        }else record(path.join("/"));
        break;
      }
      case "stage-05-b": {
        const payload=transfer?["03 blue","05 red"]:["3 blue","7 red"];
        for(const [i,id] of ["A","B"].entries()) {
          object("drawer",t("drawer")+" "+id,x[id]?"▤":"—");
          act("save"+id,t("write")+" "+id+" · "+payload[i],()=>{x[id]=payload[i];x.open=null});
          act("read"+id,t("read")+" "+id,set("open",id));
        }
        if(x.open) line("READ "+x.open+" → "+(x[x.open]??"∅"));
        if(x.A&&x.B&&x[x.open]) record(x[x.open]);break;
      }
      case "stage-06-a": {
        const degrees=transfer?16:20, error=transfer?2:1, shown=degrees+k*error;
        const level=el("i");level.style.height=(shown*3)+"%";
        object("thermometer",transfer?"T2 · B · 10:00":"T1 · A · 09:00",el("span",{class:"obs-thermo-tube"},level));
        line(fmt(degrees)+" °C ± "+fmt(error)+" °C"+"   ·   "+fmt(shown)+" °C");
        act("lower",t("lower"),()=>{x.k=-1;x.low=true;});
        act("upper",t("upper"),()=>{x.k=1;x.high=true;});
        if(x.low && x.high) record((degrees-error)+" "+(degrees+error));break;
      }
      case "stage-06-b": {
        const data=transfer?[["D",4,"s"],["E",70,"mm"]]:[["B",2,"s"],["C",30,"mm"]];
        object("rule","A · "+fmt(2)+" cm",el("span",{class:"obs-rule-scale"},"0     2     4     6     8 cm"));
        for(const [id,n,unit] of data) act(id,id+" · "+fmt(n)+" "+unit,set("open",id));
        const picked=data.find(([id])=>id===x.open);
        line(!picked?t("ruler"):picked[2]==="s"?t("wrongUnit"):fmt(picked[1])+" mm = "+fmt(picked[1]/10)+" cm");
        if(picked?.[2]==="mm") record(picked[0]+" "+picked[1]/10);
        break;
      }
      case "stage-07-a":
      case "stage-07-b": {
        const volume=lessonId.endsWith("a");
        const values=volume?(transfer?[19,null,22]:[0,null,20]):(transfer?[8,null,9]:[6,4]);
        const ids=volume?["1","2","3"]:(transfer?["A","B","C"]:["P","Q"]);
        const unit=volume?"mL":"g", limit=volume?20:transfer?8:5;
        const verdict=value=>value===null?"UNKNOWN":((!volume&&transfer?value<=limit:value>=limit)?"YES":"NO");
        values.forEach((value,i)=>{
          const label=t("sample")+" "+ids[i];
          const pick=()=>{
            x.open=i;
            x.samples=[...(x.samples??[]).filter(n=>n!==i),i];
          };
          const opts={id:ids[i],action:pick,selected:x.samples?.includes(i)};
          const sample=volume && value!==null?vessel(label,value,25,opts):
            object("sample",label,value==null?t("missing"):fmt(value)+" "+unit,opts);
          if(x.samples?.includes(i)){
            sample.append(el("span",{class:"obs-verdict",dir:"auto","data-verdict":verdict(value)},t(verdict(value))));
          }
        });
        const val=values[x.open];
        line(t("gate")+" "+(!volume&&transfer?"≤":"≥")+" "+fmt(limit)+" "+unit);
        if(x.open!=null)result.append(el("span",{class:"quest-sr-only"}," "+t("sample")+" "+ids[x.open]+" "+t(verdict(val))));
        if(volume&&x.samples?.length===values.length)record(x.samples.map(i=>verdict(values[i])).join(" "));
        if(!volume && x.open!=null) record(verdict(val)+" "+ids[x.open]);
        break;
      }
      case "stage-08-a": {
        const bytes=["A","↵","B","↵","C"];
        if(!transfer&&!x.short)bytes.push("↵");
        const strip=el("span",{class:"obs-stream"});
        bytes.forEach(ch=>strip.append(el("i",{class:x.read&&ch==="↵"?"is-read":""},ch)));
        object("terminal","wc -l",strip);
        if(!x.read)act("read",t("inspect"),set("read",true));
        else{
          const n=bytes.filter(c=>c==="↵").length;
          line(t("breaks")+" · "+fmt(n));
          if(!transfer)act("tail",t("tail"),()=>{x.short=!x.short;});
          record(n);
        }
        break;
      }
      case "stage-08-b": {
        const codes=transfer?[4,9,0]:[7,0], message=transfer?"BAD":"MISSING";
        for(const [i,v] of codes.entries())object("machine",t("tool")+" "+fmt(i+1),k?"exit "+v:"·",
          k&&transfer?{id:"pipe-"+i,action:set("pick",i),selected:x.pick===i}:{});
        if(!k)act("run",t("run"),set("k",codes.length));
        else{
          line("stderr: "+message+(transfer?"":"   ·   pipefail: "+codes.filter(Boolean).at(-1)));
          if(x.pick!=null)record(codes[x.pick]+" "+message);
        }
        break;
      }
      case "stage-09-a": {
        const files=transfer?[["P","S1"],["Q","S1"]]:[["P","S1"]];
        if(x.copy)files.push([transfer?"R":"Q","S1"]);if(x.measured)files.push(["U","S2"]);
        // A copy joins an existing measurement. A new measurement starts its own group.
        const origins=new Set(files.map(([,src])=>src));
        for(const src of origins){
          const copies=files.filter(([,id])=>id===src).map(([name])=>el("span",{class:"obs-document"},name));
          object("origin",t("source")+" "+src,el("span",{class:"obs-copies"},...copies));
        }
        act("copy",t("copy")+" · "+(transfer?"Q → R":"P → Q"),set("copy",true),x.copy);
        if(transfer)act("measure",t("measure")+" · U",set("measured",true),x.measured);
        if(x.copy&&x.measured)record(files.length+" "+origins.size);
        break;
      }
      case "stage-09-b": {
        const names=transfer?["X","Y"]:["P","Q"];
        const samples=transfer?["01100001","01100001"]:["h₁","h₂"];
        const equal=samples[0]===samples[1], authors=[null,null];
        const origin=authors.some(author=>author===null)?"UNKNOWN":authors[0]===authors[1]?"YES":"NO";
        for(const [i,id] of names.entries()) object("file",id,samples[i]);
        act("cmp",t("compare"),set("cmp",true));
        act("author",t("author"),set("origin",true));
        line([x.cmp?(equal?names.join(" ≡ "):samples.join(" ≠ ")):"",x.origin?t("author")+" · "+origin:""].filter(Boolean).join("   ·   "));
        if(x.cmp && x.origin) record((equal?"YES":"NO")+" "+origin);break;
      }
      case "stage-10-a": {
        const original=transfer?"31|CLASS":"20|CLASS", altered=transfer?"31|PUBLIC":"21|CLASS";
        object("seal",t("signature"),original);
        [original,altered].forEach(value=>act(value,t("verify")+" · "+value,()=>{
          x.open=value;x.checked=[...(x.checked??[]),value===original?"VALID":"INVALID"].slice(-2);
        }));
        if(x.open)line(x.open+"   ·   "+(x.open===original?"VALID":"INVALID"));
        if(x.checked?.length===2&&new Set(x.checked).size===2)record(x.checked.join(" "));
        break;
      }
      case "stage-10-b": {
        const key=transfer?"J":"K";
        const roles={K:"READ"}, checkedNames={};
        // The premise of this lesson supplies a successful signature check.
        // Permission and name association must each be established separately.
        const signature="VALID";
        const known=Object.hasOwn(checkedNames,key)?"KNOWN":"UNKNOWN";
        const decision=roles[key]==="REVIEW"?"ALLOW":"DENY";
        object("seal",t("signature"),key);
        object("file",t("role")+" · "+key,roles[key]??"?");
        act("verify",t("test")+" · "+key,set("verified",true));
        if(transfer)act("name",t("lookup")+" · Mina",set("looked",true));
        act("approve",t("permission"),set("asked",true));
        line([x.verified?signature:"",x.looked?"Mina · "+known:"",x.asked?key+" · "+(roles[key]??"?")+" → "+decision:""].filter(Boolean).join("   ·   "));
        if(x.verified && x.looked && x.asked) record([signature,known,decision].join(" "));break;
      }
      case "stage-11-a": {
        const a=transfer?7:x.corrected?6:4, b=transfer?(x.corrected?3:6):9;
        const ids=transfer?["X","Y","R","S"]:["A","B","P","Q"];
        object("machine",ids[2]+" · "+ids[0]+" ≥ 5",fmt(a)+(x.corrected?" → "+(a>=5?"YES":"NO"):""));
        object("machine",ids[3]+" · "+ids[1]+" ≥ 5",fmt(b)+(x.corrected?" → "+(b>=5?"YES":"NO"):""));
        act("update",t("update")+" · "+(transfer?"Y":"A"),set("corrected",true),x.corrected);
        if(transfer && x.corrected) {
          ids.slice(2).forEach(id=>act(id,t("test")+" · "+id,set("checked",id)));
          if(x.checked) {line(t("test")+" · "+x.checked);record([x.checked,a>=5?"YES":"NO",b>=5?"YES":"NO"].join(" "));}
        }
        break;
      }
      case "stage-11-b": {
        const old=transfer?"v3":"v1", candidate=transfer?"v4":"v2";
        object("file","HEAD",x.active?candidate:old);
        object("drawer",candidate,["∅","…","✓"][x.written??0]);
        if(transfer) {
          act("write",t("written"),set("written",2),x.written===2);
          act("activate",t("activate"),set("active",true),x.written!==2||x.active||x.restored);
          act("restore",t("restore"),()=>{x.active=false;x.restored=true;},!x.active||x.last!==candidate);
        } else {
          act("write",t("written"),()=>{x.written=1;x.last=null;x.abort=false;},x.written===1);
          act("abort",t("abort"),()=>{x.written=0;x.abort=true;},x.written!==1);
        }
        act("restart",t("restart"),()=>{x.last=x.active?candidate:old;},transfer?!x.active:!x.abort);
        if(x.last)line(t("restart")+" → "+x.last);
        if(x.last===candidate&&x.restored) record(x.last+" "+(x.active?candidate:old));break;
      }
      case "stage-12-a": {
        const n=transfer?12:(x.long?8:4), reads=n*k;
        const strip=el("span",{class:"obs-row-strip"});
        for(let i=0;i<n;i++)strip.append(el("i",{class:k?"is-read":""},fmt(i+1)));
        object("file",t("rows")+" · "+fmt(reads),strip);
        object("machine",t("counter"),"1");
        if(transfer){
          adjust("passes",t("passes"),3);
          const outcome=reads>20?"FAIL":"PASS";
          line(fmt(k)+" × "+fmt(n)+" = "+fmt(reads)+" · "+t("budget")+" "+fmt(20));
          const gauge=el("meter",{min:0,max:36,high:20,low:0,optimum:0,value:reads,"aria-label":t("budget")});
          board.append(gauge);
          if(k)record(reads+" 1 "+outcome);
        }else{
          act("size",x.long?"4":"8",()=>{x.long=!x.long;x.k=0});
          act("scan",t("onePass"),()=>{x.k=1;x[x.long?"eight":"four"]=true;},!!k);
          if(x.four||x.eight)line([x.four?"4 × 1 = 4":"",x.eight?"8 × 1 = 8":""].filter(Boolean).join("   ·   "));
        }
        break;
      }
      case "stage-12-b": {
        const old=transfer?"v7":"v1", candidate=transfer?"v8":"v2";
        const observations={[old]:transfer?20:22,[candidate]:transfer?null:18};
        const active=x.changed?candidate:old;
        const reading=value=>value===null?"UNKNOWN":value>=20?"YES":"NO";
        const order=transfer?["check","control","change","restart","restore"]:["check","change","restart","restore"];
        const next=order[x.events?.length??0];
        const inspect=(key,value)=>{
          x.events=[...(x.events??[]),key];
          x.readings=[...(x.readings??[]),value];
        };
        const choosing=next==="restart";
        for(const [version,value] of Object.entries(observations)){
          const current=version===active;
          const label=(!choosing&&current?t("current")+" · ":"")+version;
          // A missing measurement must never be shown as an empty vessel.
          const level=el("span",{class:"obs-level"},value===null?t("missing"):fmt(value)+" mL");
          if(value!==null)level.style.setProperty("--fill",(value/25*100)+"%");
          else level.classList.add("obs-unknown");
          const tile=object("revision",label,level,choosing?{
            id:current?"restart":"restart-other",action:()=>{
              if(current)inspect("restart",reading(value));
              else x.retry=true;
            }
          }:{});
          tile.dataset.version=version;
          if(!choosing&&current)tile.dataset.active="true";
        }
        const actions={
          check:[t("test"),()=>inspect("check",reading(observations[active]))],
          control:[t("control")+" · 19 mL",()=>inspect("control",reading(19))],
          change:[t("update")+" · "+candidate,()=>{x.changed=true;inspect("change",reading(observations[candidate]));}],
          restore:[t("restore"),()=>{x.changed=false;inspect("restore",reading(observations[old]));}]
        };
        if(choosing)line(t(x.retry?"retryVersion":"chooseVersion"));
        else {
          if(next)act(next,...actions[next]);
          const last=x.events?.at(-1);
          const origin=last==="control"?t("control")+" · 19 mL":last==="restart"?t("restart")+" · "+active:active;
          line((last?origin+" · ":"")+t("gate")+" ≥ 20 mL"+(last?" · "+t(x.readings.at(-1)):""));
        }
        if(!next)record([...x.readings,active].join(" "));
        break;
      }
      default: throw new RangeError("No experiment for "+lessonId);
    }
  }
  refresh();
  return host;
}
