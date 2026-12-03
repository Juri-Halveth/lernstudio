import { gameCase } from "./game-cases.mjs";
import { parseDecimal, parsePercent, portion, formatDecimal } from "./catalog/exact-percent.mjs";

const directions = {
  binary:["Schalte von rechts eine Stelle nach der anderen frei. Addiere die eingeschalteten Werte.","Reveal the bits from the right. Add the values of the lit bits.","اكشف البتات من اليمين واجمع قيم البتات المضيئة.","Открывай разряды справа и складывай веса единиц."],
  percent:["Stelle den gefragten Prozentsatz ein. Beobachte den Anteil am Vorrat.","Set the requested percentage. Watch the share of the stock change.","اضبط النسبة المطلوبة ولاحظ كيف تتغير الحصة من المخزون.","Выставь заданный процент и проследи за долей запаса."],
  area:["Lege das Rechteck Reihe für Reihe aus. Zähle die belegten Felder.","Lay down the rows. Count the tiles covered.","أضف الصفوف واحدًا تلو الآخر وعدّ البلاطات المغطاة.","Выкладывай ряды и считай покрытые плитки."],
  interval:["Teste je einen früheren und späteren Messwert. Gilt der Anstieg bei jeder Paarung?","Try pairs of earlier and later readings. Does every pair rise?","جرّب أزواجًا من القياسات السابقة واللاحقة. هل ترتفع القيمة في كل زوج؟","Перебери пары ранних и поздних значений. Всегда ли есть рост?"],
  rotation:["Gehe die genannten Schritte. Beobachte den Sprung zurück auf null.","Take the given number of steps. Watch where the ring returns to zero.","تقدّم بعدد الخطوات المطلوب ولاحظ أين تعود الحلقة إلى الصفر.","Пройди заданное число шагов и проследи за возвратом к нулю."],
  distance:["Vergleiche die beiden Muster Stelle für Stelle. Sammle die Abweichungen.","Compare one position at a time. Count the mismatches.","قارن موضعًا تلو الآخر وعدّ الاختلافات.","Сверяй позиции по очереди и считай расхождения."],
  arrays:["Bewege die Markierung zum gesuchten Index. Lies dort den Wert.","Move the marker to the requested index. Read the value there.","انقل المؤشر إلى الفهرس المطلوب واقرأ قيمته.","Передвинь указатель к нужному индексу и прочти значение."],
  time:["Lass den Wagen sekundenweise fahren. Wann erreicht er das Ziel?","Move the cart one second at a time. When does it reach the goal?","حرّك العربة ثانية تلو الأخرى. متى تصل إلى الهدف؟","Двигай тележку по секундам. Когда она достигнет цели?"],
  sets:["Lege A und B zusammen. Ziehe die doppelt gezählten Stücke ab.","Combine A and B. Remove the items counted twice.","اجمع المجموعتين ثم اطرح العناصر التي عُدّت مرتين.","Сложи A и B. Вычти элементы, посчитанные дважды."],
  paths:["Fahre beide Wege ab. Vergleiche ihre Gesamtlängen.","Follow each route. Compare their total lengths.","اتبع كلا الطريقين وقارن طولهما الإجمالي.","Пройди оба пути и сравни их длины."],
  bytes:["Fülle das Bild zeilenweise. Beobachte den Speicherbedarf.","Fill the image a row at a time. Watch the byte count.","املأ الصورة صفًا تلو الآخر وراقب عدد البايتات.","Заполняй изображение строками и следи за числом байтов."],
  query:["Füge Ja/Nein-Fragen hinzu, bis die Antwortmuster für alle Fälle reichen.","Add yes/no questions until there are enough answer patterns for every case.","أضف أسئلة نعم أو لا حتى تكفي أنماط الإجابات لجميع الحالات.","Добавляй вопросы с ответом да или нет, пока комбинаций не хватит на все случаи."],
  joker:["Schalte T um. Vergleiche die Zahl der Belegungen beider Fälle.","Switch T. Compare the number of assignments in the two cases.","بدّل قيمة T وقارن عدد التعيينات في الحالتين.","Переключи T и сравни число допустимых наборов в двух случаях."],
};
const ix={de:0,en:1,ar:2,ru:3};

function model(family, p) {
  switch(family) {
    case "binary": return [8,n=>{
      const part=p.bits.slice(8-n); return [p.bits.slice(0,8-n)+"│"+part,part?parseInt(part,2):0]; }];
    case "percent": return [p.rate,n=>[p.base+" × "+n+" %",formatDecimal(portion(parseDecimal(String(p.base)),parsePercent(String(n))))]];
    case "area": return [p.h,n=>["▦  "+n+" × "+p.w,n*p.w]];
    case "interval": {
      const [a,b]=JSON.parse(p.early), [c,d]=JSON.parse(p.late), width=d-c+1;
      return [(b-a+1)*width-1,n=>{const early=a+Math.floor(n/width),late=c+n%width;return [early+" → "+late,"Δ = "+(late-early)];}];
    }
    case "rotation": return [p.steps,n=>[p.start+" + "+n+"  ↻ "+p.m,(p.start+n)%p.m]];
    case "distance": return [8,n=>[p.left.slice(0,n)+"│"+p.left.slice(n)+"\n"+p.right.slice(0,n)+"│"+p.right.slice(n),[...p.left.slice(0,n)].filter((v,i)=>v!==p.right[i]).length]];
    case "arrays": {
      const entries=JSON.parse(p.items);
      return [entries.length-1,n=>[entries.map((v,i)=>i===n?"["+v+"]":v).join("  "),"["+n+"] = "+entries[n]]];
    }
    case "time": return [p.value,n=>[n+" s × "+p.speed+" m/s",n*p.speed+" / "+p.distance+" m"]];
    case "sets": return [p.overlap,n=>[p.a+" + "+p.b+" − "+n,p.a+p.b-n]];
    case "paths": return [1,n=>{const [a,b]=n?[p.c,p.d]:[p.a,p.b];return [n?"B":"A",a+" + "+b+" = "+(a+b)+" min"]; }];
    case "bytes": return [p.h,n=>[n+" × "+p.w+" × "+p.channels,n*p.w*p.channels+" B"]];
    case "query": return [p.value,n=>["2 ^ "+n,2**n+" / "+p.count]];
    case "joker": return [1,n=>[n?"T = 1":"T = 0",n?"2 ^ ("+p.m+" + "+p.n+") = "+p.open:p.aa+" + "+p.bb+" − 1 = "+(p.aa+p.bb-1)]];
  }
}

export function gameExperiment(lessonId, q, lang) {
  const language=ix[lang]??0;
  if (Object.hasOwn(directions,lessonId)) {
    const [max,sample]=model(lessonId,q.params);
    return {instruction:directions[lessonId][language], max, sample};
  }
  return gameCase(q.id, language);
}

// Re-use the exact numbers shown in the question to draw the manipulable object.
function instrument(family, p, el) {
  const panel=el("div",{class:"game-instrument","aria-hidden":"true",dir:"ltr"});
  const chips=(values,on)=>panel.replaceChildren(...values.map((v,i)=>
    el("i",{class:on(i)?"is-on":""},String(v))));
  if (family==="area" || family==="bytes") {
    panel.classList.add("game-grid");
    panel.style.setProperty("--columns",p.w);
    panel.style.setProperty("--rows",p.h);
    return {panel, draw:n=>panel.style.setProperty("--extent",(100*n/p.h)+"%")};
  }
  if (family==="time" || family==="percent" || family==="query") {
    panel.classList.add("game-track");
    if (family==="time") panel.classList.add("with-cart");
    const scale=family==="time"?p.distance:family==="query"?p.count:100;
    return {panel,draw:n=>{
      const amount=family==="time"?n*p.speed:family==="query"?2**n:n;
      panel.style.setProperty("--extent",Math.min(100,100*amount/scale)+"%");
    }};
  }
  if (family==="binary") return {panel,draw:n=>chips([...p.bits],i=>i>=8-n && p.bits[i]==="1")};
  if (family==="distance") return {panel,draw:n=>chips([...p.left].map((bit,i)=>bit+"/"+p.right[i]),i=>i<n && p.left[i]!==p.right[i])};
  if (family==="arrays") return {panel,draw:n=>chips(JSON.parse(p.items),i=>i===n)};
  if (family==="rotation") {
    const labels=Array.from({length:p.m},(_,i)=>i);
    panel.classList.add("game-ring");
    return {panel,draw:n=>{
      chips(labels,i=>i===(p.start+n)%p.m);
      Array.from(panel.children).forEach((chip,i)=>{
        const angle=i*2*Math.PI/p.m-Math.PI/2;
        chip.style.left=(50+39*Math.cos(angle))+"%";
        chip.style.top=(50+38*Math.sin(angle))+"%";
      });
    }};
  }
  if (family==="sets") return {panel,draw:n=>chips(["A","A ∩ B","B"],i=>i===1 && n>0)};
  if (family==="paths") return {panel,draw:n=>chips(["A · "+p.a+" + "+p.b,"B · "+p.c+" + "+p.d],i=>i===n)};
  if (family==="joker") return {panel,draw:n=>chips(["T = 0","T = 1"],i=>i===n)};
  return null;
}

export function gameSpecimen(lesson, question, lang, el) {
  const experiment=gameExperiment(lesson.id,question,lang);
  const picture=instrument(lesson.id,question.params,el);
  picture?.draw(0);
  return el("div",{class:"game-specimen",dir:"ltr"},picture?.panel,
    el("samp",{dir:"auto"},String(experiment.sample(0)[0])));
}

export function gameWorkbench(lesson, question, lang, el, {value=0,onMove}={}) {
  const experiment=gameExperiment(lesson.id,question,lang);
  const picture=instrument(lesson.id,question.params,el);
  const control=el("input",{type:"range",min:0,max:experiment.max,step:1,value,"aria-label":experiment.instruction,dir:"ltr"});
  const output=el("output",{class:"game-readout",dir:"ltr"});
  const legend=el("legend",{},experiment.instruction);
  const words=[["Zurück","Back","السابق","Назад"],["Weiter","Forward","التالي","Дальше"]];
  const language=ix[lang]??0;
  const left=el("button",{type:"button","aria-label":words[0][language],dir:"ltr",click:()=>move(-1)},"−");
  const right=el("button",{type:"button","aria-label":words[1][language],dir:"ltr",click:()=>move(1)},"+");
  function paint() {
    const n=Number(control.value), [state,result]=experiment.sample(n);
    output.replaceChildren(el("samp",{dir:"auto"},String(state)),el("strong",{dir:"auto"},String(result)));
    picture?.draw(n);
    left.disabled=n===0;
    right.disabled=n===experiment.max;
    control.setAttribute("aria-valuetext",String(state)+" · "+String(result));
  }
  function change() {
    paint();
    onMove?.(Number(control.value));
  }
  function move(amount) {
    control.value=String(Number(control.value)+amount);
    change();
  }
  control.addEventListener("input",change);
  paint();
  return el("fieldset",{class:"game-experiment"},legend,picture?.panel,output,el("div",{class:"game-adjust",dir:"ltr"},left,control,right));
}
