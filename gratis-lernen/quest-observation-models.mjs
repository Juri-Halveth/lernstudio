// The examples and transfer benches use separate state. Handling a model never awards a course answer.
const captions = {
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
  function refresh(focusKey) {
    board.replaceChildren();
    controls.replaceChildren();
    result.textContent = "";
    render();
    reset.disabled = !Object.keys(x).length;
    const target = focusKey && Array.from(host.querySelectorAll("button")).find(b => b.dataset.part === focusKey && !b.disabled);
    if (target) target.focus({preventScroll:true});
    else if (focusKey) reset.focus({preventScroll:true});
  }
  reset.onclick = () => {
    for (const key of Object.keys(x)) delete x[key];
    refresh();
    host.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
  };
  function bind(node,part,change,disabled=false) {
    node.dataset.part = part;
    node.disabled = disabled;
    node.onclick = () => {change();refresh(part);onExplore?.();};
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
    object("vessel",label,el("span",{class:"obs-vessel-body"},water,el("b",{},fmt(value)+" mL")),options);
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
        object("card",t("card"),value);
        object("terminal",t("printout"),k?value:"▮");
        act("print",t("print"),set("k",1));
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
        stock("A",a);act("add","+1 · "+t("incoming"),set("a",a+1),a>=12);
        act("remove","−1 · "+t("outgoing"),set("a",a-1),a===0);
        record(a);break;
      }
      case "stage-02-b": {
        const a=(transfer?6:5)-k,b=(transfer?2:0)+k;
        stock("A",a);stock("B",b);
        act("move",t("move"),set("k",k+1),!a);
        record([a,b,a+b].join(" "));break;
      }
      case "stage-03-a": {
        const count=transfer?4:2, left=(transfer?14:5)-count*k;
        stock(t("reservoir"),left);
        for(let i=0;i<count;i++) stock("ABCD"[i],k);
        act("deal",t("deal"),set("k",k+1),left<count);
        record(k+" "+left);break;
      }
      case "stage-03-b": {
        const total=transfer?7000:5000, a=x.a??0,b=x.b??0, left=total-a-b;
        vessel(t("water"),left,total);
        for(const [key,value] of [["a",a],["b",b]]) {
          const label=t("beaker")+" "+key.toUpperCase();
          vessel(label,value,total,{id:key,disabled:left<500,action:set(key,value+500)});
        }
        line(t("pour")+" · "+fmt(500)+" mL");
        if(a===b && a>0) record(a+" mL");break;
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
        act("cut",t("slice"),set("k",k+1),k>=4);
        act("units",t("unit")+" · "+(x.micro?"mm":"µm"),()=>{x.micro=!x.micro});
        if(!uneven || x.micro) record(uneven ? total*1000/n : [n,total/n,total].join(" "));
        break;
      }
      case "stage-05-a": {
        const path=["lab", transfer?"Tisch B":"Tisch A", transfer?"r.txt":"n.txt"];
        object("file",t("append"),k?path.slice(0,k).join("/"):"/");
        if(k<path.length) act("open",path[k]+(k<2?" /":""),set("k",k+1));
        record(path.slice(0,k).join("/"));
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
        if(x[x.open]) record(x[x.open]);break;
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
          const pick=()=>{x.open=i;x.readings=[...(x.readings??[]),verdict(value)].slice(-values.length);};
          if (volume && value!==null) vessel(label,value,25,{id:ids[i],action:pick,selected:x.open===i});
          else object("sample",label,value==null?t("missing"):fmt(value)+" "+unit,{id:ids[i],action:pick,selected:x.open===i});
        });
        const val=values[x.open];
        line(t("gate")+" "+(!volume&&transfer?"≤":"≥")+" "+fmt(limit)+" "+unit+
          (x.open==null?"":"   ·   "+ids[x.open]+": "+verdict(val)));
        if(volume && x.readings?.length===values.length) record(x.readings.join(" "));
        if(!volume && x.open!=null) record(verdict(val)+" "+ids[x.open]);
        break;
      }
      case "stage-08-a": {
        const bytes=transfer?["A","↵","B","↵","C"]:["A","↵","B","↵","C","↵"];
        const strip=el("span",{class:"obs-stream"});
        bytes.forEach((ch,i)=>strip.append(el("i",{class:i<k?"is-read":""},ch)));
        object("terminal","wc -l",strip);line(t("breaks")+" · "+fmt(bytes.slice(0,k).filter(c=>c==="↵").length));
        act("read",t("next"),set("k",k+1),k===bytes.length);
        record(bytes.slice(0,k).filter(c=>c==="↵").length);break;
      }
      case "stage-08-b": {
        const codes=transfer?[4,9,0]:[7,0], message=transfer?"BAD":"MISSING";
        for(const [i,v] of codes.entries()) object("machine",t("tool")+" "+fmt(i+1),i<k?"exit "+v:"·");
        act("run",t("run")+" "+fmt(Math.min(k+1,codes.length)),set("k",k+1),k===codes.length);
        const stderr=k>=(transfer?2:1)?message:"—";
        const pipeStatus=codes.filter(Boolean).at(-1)??0;
        line("stderr: "+stderr+(k===codes.length?"   ·   pipefail: "+pipeStatus:""));
        if(k===codes.length) record(pipeStatus+" "+stderr);break;
      }
      case "stage-09-a": {
        const files=transfer?[["P","S1"],["Q","S1"]]:[["P","S1"]];
        if(x.copy)files.push([transfer?"R":"Q","S1"]);if(x.measured)files.push(["U","S2"]);
        files.forEach(([id,src])=>object("file",id,src));
        act("copy",t("copy")+" · "+(transfer?"Q → R":"P → Q"),set("copy",true),x.copy);
        if(transfer)act("measure",t("measure")+" · U",set("measured",true),x.measured);
        record(files.length+" "+new Set(files.map(([,source])=>source)).size);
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
        if(x.checked?.length===2) record(x.checked.join(" "));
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
          act("activate",t("activate"),set("active",true),x.written!==2||x.active);
          act("restore",t("restore"),()=>{x.active=false;x.restored=true;},!x.active);
        } else {
          act("write",t("written"),set("written",1),x.written===1);
          act("abort",t("abort"),set("written",0),x.written!==1);
        }
        act("restart",t("restart"),()=>{x.last=x.active?candidate:old});
        if(x.last)line(t("restart")+" → "+x.last);
        if(x.last && x.restored) record(x.last+" "+(x.active?candidate:old));break;
      }
      case "stage-12-a": {
        const n=transfer?12:(x.long?8:4), end=transfer?24:n;
        const strip=el("span",{class:"obs-row-strip"});
        for(let i=0;i<n;i++)strip.append(el("i",{class:i<(k===0?0:((k-1)%n)+1)?"is-read":""},fmt(i+1)));
        object("file",t("rows")+" · "+fmt(k),strip);object("machine",t("counter"),"1");
        if(transfer)line(t("budget")+" · "+fmt(20));
        else act("size",x.long?"4":"8",()=>{x.long=!x.long;x.k=0});
        act("scan",t("scan"),set("k",k+1),k===end);
        if(transfer && k) record(k+" 1 "+(k>20?"FAIL":"PASS"));break;
      }
      case "stage-12-b": {
        const old=transfer?"v7":"v1", candidate=transfer?"v8":"v2";
        const observations={[old]:transfer?20:22,[candidate]:transfer?null:18};
        const active=x.changed?candidate:old;
        const reading=value=>value===null?"UNKNOWN":value>=20?"YES":"NO";
        object("file","HEAD",active);
        object("sample",t("source"),observations[active]===null?t("missing"):fmt(observations[active])+" mL");
        const inspect = value => {x.readings=[...(x.readings??[]),value].slice(-5);};
        const currentReading = () => reading(observations[x.changed?candidate:old]);
        act("check",t("test"),()=>inspect(currentReading()));
        if(transfer)act("control",t("control")+" · 19 mL",()=>inspect(reading(19)));
        act("change",t("update"),()=>{x.changed=true;inspect(currentReading());},x.changed);
        act("restart",t("restart"),()=>inspect(currentReading()));
        act("restore",t("restore"),()=>{x.changed=false;inspect(currentReading());},!x.changed);
        if(x.readings) line(x.readings.join(" · "));
        if(x.readings?.length===5) record([...x.readings,x.changed?candidate:old].join(" "));break;
      }
      default: throw new RangeError("No experiment for "+lessonId);
    }
  }
  refresh();
  return host;
}
