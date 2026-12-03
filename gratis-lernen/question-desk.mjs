import {word} from "./campus-tools.mjs";
const text={
  story:["Zwei verdeckte Schalter bestimmen ein Signal. Es leuchtet genau dann, wenn A und B verschieden stehen. Sensor C zeigt das Signal in 12 von 16 gleich wahrscheinlichen Fällen richtig an. Wähle vor der Auswertung, was du messen willst.","Two hidden switches control a signal. It lights up when A and B differ. Sensor C predicts the signal in 12 of 16 equally likely cases. Choose what to observe before evaluating.","يتحكم مفتاحان مخفيان بإشارة تضيء عندما يختلف A وB. يتنبأ الحساس C بالإشارة بشكل صحيح في 12 من 16 حالة متساوية الاحتمال. اختر ما ستقيسه قبل التقييم.","Два скрытых переключателя задают сигнал. Он загорается, когда A и B различаются. Датчик C верен в 12 из 16 равновероятных случаев. Выберите измерения перед проверкой."],
  budget:["Fragenbudget","Question budget","عدد الأسئلة المتاحة","Лимит вопросов"],
  choose:["Messung wählen","Select measurement","اختر القياس","Выберите измерение"],
  run:["Plan an allen 16 Fällen prüfen","Test plan on all 16 cases","اختبر الخطة على الحالات الـ١٦","Проверить план на всех 16 случаях"],
  result:["maximal richtig mit diesen Messungen","maximum correct using these observations","أقصى عدد صحيح بهذه القياسات","максимум верных ответов при этих измерениях"],
  ask:["Wie viele Zielwerte kann ich mit meinen Messungen richtig vorhersagen?","How many targets can my observations predict correctly?","كم نتيجة أستطيع توقعها بهذه القياسات؟","Сколько результатов можно предсказать по выбранным измерениям?"]
};
export function bestScore(questions){
  const groups=new Map();
  for(let n=0;n<16;n++){
    const A=n&1,B=(n>>1)&1,Y=A^B,C=Y^(((n>>2)&1)&((n>>3)&1));
    const key=questions.map(k=>({A,B,C})[k]).join("");
    if(!groups.has(key))groups.set(key,[0,0]);
    groups.get(key)[Y]++;
  }
  return [...groups.values()].reduce((sum,group)=>sum+Math.max(...group),0);
}
export function questionDesk(host,{lang,el,read,write,onCheckpoint}){
  const w=k=>word(text[k],lang), saved=read()||{};
  let cap=[1,2].includes(saved.cap)?saved.cap:1;
  let chosen=Array.isArray(saved.chosen)?[...new Set(saved.chosen.filter(q=>["A","B","C"].includes(q)))].slice(0,cap):[];
  let tested=saved.tested===true && chosen.length===cap;
  const budget=el("select",{"aria-label":w("budget")},...[1,2].map(n=>el("option",{value:n},String(n))));budget.value=String(cap);
  const fields=el("fieldset",{},el("legend",{},w("choose"))), result=el("output",{"aria-live":"polite"});
  const run=el("button",{type:"button",class:"button violet"},w("run"));
  const widgets=["A","B","C"].map(q=>{
    const input=el("input",{type:"checkbox"});fields.append(el("label",{},input," "+q+" "));
    input.addEventListener("change",()=>{chosen=input.checked?[...chosen,q]:chosen.filter(id=>id!==q);tested=false;update(true);});return [q,input];
  });
  const task=()=>w("story")+" "+w("budget")+" "+cap+". "+w("ask");
  function update(persist){
    for(const [q,input] of widgets){input.checked=chosen.includes(q);input.disabled=!input.checked && chosen.length>=cap;}
    run.disabled=chosen.length!==cap;
    result.textContent=tested?bestScore(chosen)+"/16 · "+w("result"):"";
    onCheckpoint?.(tested?3:chosen.length?2:1);
    if(persist)write({cap,chosen:[...chosen],tested});
  }
  budget.addEventListener("change",()=>{cap=Number(budget.value);chosen=chosen.slice(0,cap);tested=false;update(true);});
  run.addEventListener("click",()=>{tested=true;update(true);});
  host.append(el("p",{},word([
    "A und B liefern zusammen die genaue Antwort. Sensor C allein liegt in 12 von 16 Fällen richtig.",
    "Together A and B determine the answer. Sensor C alone is right in 12 of 16 cases.",
    "يكشف A وB معًا الإجابة الدقيقة. يصيب الحسّاس C وحده في ١٢ من ١٦ حالة.",
    "Вместе A и B дают точный ответ. Датчик C сам по себе прав в 12 случаях из 16."
  ],lang)),el("label",{},w("budget")+" ",budget),fields,run,result);
  update(false);
  return ()=>({task:task(),attempt:chosen.join(" + ")+(tested?" · "+result.textContent:"")});
}
