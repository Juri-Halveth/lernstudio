import {word} from "./campus-tools.mjs";
const text={
  story:["Zwei verdeckte Schalter bestimmen ein Signal. Es leuchtet genau dann, wenn A und B verschieden stehen. Sensor C zeigt das Signal in 12 von 16 gleich wahrscheinlichen Fällen richtig an. Wähle vor der Auswertung, was du messen willst.","Two hidden switches control a signal. It lights up when A and B differ. Sensor C predicts the signal in 12 of 16 equally likely cases. Choose what to observe before evaluating.","يتحكم مفتاحان مخفيان بإشارة تضيء عندما يختلف A وB. يتنبأ الحساس C بالإشارة بشكل صحيح في 12 من 16 حالة متساوية الاحتمال. اختر ما ستقيسه قبل التقييم.","Два скрытых переключателя задают сигнал. Он загорается, когда A и B различаются. Датчик C верен в 12 из 16 равновероятных случаев. Выберите измерения перед проверкой."],
  budget:["Fragenbudget","Question budget","عدد الأسئلة المتاحة","Лимит вопросов"],
  choose:["Messung wählen","Select measurement","اختر القياس","Выберите измерение"],
  run:["Plan an allen 16 Fällen prüfen","Test plan on all 16 cases","اختبر الخطة على الحالات الـ١٦","Проверить план на всех 16 случаях"],
  result:["maximal richtig mit diesen Messungen","maximum correct using these observations","أقصى عدد صحيح بهذه القياسات","максимум верных ответов при этих измерениях"],
  ask:["Wie viele Zielwerte kann ich mit meinen Messungen richtig vorhersagen?","How many targets can my observations predict correctly?","كم نتيجة أستطيع توقعها بهذه القياسات؟","Сколько результатов можно предсказать по выбранным измерениям?"],
  investigate:["Messwerte vergleichen","Compare readings","قارن القراءات","Сравнить показания"],
  riddle:["Zwei Fälle liefern dieselben gewählten Messwerte. Kann die Lampe trotzdem einmal an und einmal aus sein?","Two cases give the same selected readings. Could the lamp be on in one and off in the other?","تعطي حالتان القراءات المختارة نفسها. هل يمكن أن يضيء المصباح في إحداهما وينطفئ في الأخرى؟","В двух случаях выбранные датчики показывают одно и то же. Может ли лампа в одном случае гореть, а в другом нет?"],
  yes:["Ja","Yes","نعم","Да"],no:["Nein","No","لا","Нет"],
  lamp:["Lampe","Lamp","المصباح","Лампа"], on:["an","on","مضيء","горит"], off:["aus","off","مطفأ","не горит"],
  pair:["Vergleiche die gewählten Sensorwerte in diesen beiden Fällen.","Compare the selected sensor readings in these two cases.","قارن قراءات المستشعرات المختارة في هاتين الحالتين.","Сравни показания выбранных датчиков в двух случаях."],
  exact:["Alle 16 Fälle sind geprüft. Jede Kombination der gewählten Messwerte hat genau einen Lampenzustand.","All 16 cases were checked. Each combination of the selected readings has exactly one lamp state.","فُحصت الحالات الـ16 كلّها. لكل مجموعة من القراءات المختارة حالة واحدة للمصباح.","Проверены все 16 случаев. Каждой комбинации выбранных показаний соответствует ровно одно состояние лампы."],
  correct:["Richtig.","Correct.","صحيح.","Верно."],
  tryAgain:["Prüfe deine Vorhersage noch einmal.","Reconsider your prediction.","راجع توقّعك مرة أخرى.","Проверь свой прогноз ещё раз."]
};
function measurements(questions){
  const groups=new Map();
  for(let n=0;n<16;n++){
    const A=n&1,B=(n>>1)&1,Y=A^B,C=Y^(((n>>2)&1)&((n>>3)&1));
    const row={A,B,C,Y};
    const key=questions.map(k=>row[k]).join("");
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row);
  }
  return groups.values();
}
export function bestScore(questions){
  let score=0;
  for(const rows of measurements(questions)){
    const on=rows.filter(row=>row.Y===1).length;
    score+=Math.max(on,rows.length-on);
  }
  return score;
}
export function conflictingPair(questions){
  for(const rows of measurements(questions)){
    const other=rows.find(row=>row.Y!==rows[0].Y);
    if(other)return [rows[0],other];
  }
  return null;
}
export function questionDesk(host,{lang,el,read,write,onCheckpoint}){
  const w=k=>word(text[k],lang), saved=read()||{};
  let cap=[1,2].includes(saved.cap)?saved.cap:1;
  let chosen=Array.isArray(saved.chosen)?[...new Set(saved.chosen.filter(q=>["A","B","C"].includes(q)))].slice(0,cap):[];
  let tested=saved.tested===true && chosen.length===cap;
  const budget=el("select",{"aria-label":w("budget")},...[1,2].map(n=>el("option",{value:n},String(n))));budget.value=String(cap);
  const fields=el("fieldset",{},el("legend",{},w("choose"))), result=el("output",{"aria-live":"polite"});
  const prompt=el("p",{});
  const run=el("button",{type:"button",class:"button violet"},w("run"));
  const challenge=el("div",{class:"sensor-challenge"});
  const compare=el("button",{type:"button",class:"button simple"},w("investigate"));
  compare.addEventListener("click",()=>{
    const pair=conflictingPair(chosen);
    const legend=el("legend",{},w("riddle"));
    const feedback=el("div",{role:"status"});
    const options=el("fieldset",{},legend);
    for (const [label,predicted] of [["yes",true],["no",false]]) {
      const choice=el("button",{type:"button",class:"button simple"},w(label));
      choice.addEventListener("click",()=>{
        const correct=predicted===Boolean(pair);
        feedback.replaceChildren(el("p",{},w(correct?"correct":"tryAgain")+" "+w(pair?"pair":"exact")));
        if (pair) {
          const columns=[...new Set([...chosen,"A","B"])];
          const table=el("table",{},el("thead",{},el("tr",{},...columns.map(key=>el("th",{scope:"col"},key)),el("th",{scope:"col"},w("lamp")))));
          table.append(el("tbody",{},pair.map(row=>el("tr",{},...columns.map(key=>el("td",{},String(row[key]))),el("td",{},w(row.Y?"on":"off"))))));
          feedback.append(table);
        }
      });
      options.append(choice);
    }
    challenge.replaceChildren(options,feedback);
    options.querySelector("button").focus();
  });
  const widgets=["A","B","C"].map(q=>{
    const input=el("input",{type:"checkbox"});fields.append(el("label",{},input," "+q+" "));
    input.addEventListener("change",()=>{chosen=input.checked?[...chosen,q]:chosen.filter(id=>id!==q);tested=false;update(true);});return [q,input];
  });
  const task=()=>w("story")+" "+w("budget")+" "+cap+". "+w("ask");
  function update(persist){
    prompt.textContent=word(cap===1 ? [
      "A und B messen je einen Schalter, C schätzt den Lampenzustand. Welcher einzelne Sensor liefert die beste Vorhersage?",
      "A and B each read one switch, while C estimates the lamp state. Which single sensor predicts it best?",
      "يقيس كلّ من A وB مفتاحًا، ويقدّر C حالة المصباح. أي مستشعر منفرد يعطي أدق توقّع؟",
      "A и B измеряют по одному переключателю, C оценивает состояние лампы. Какой датчик в одиночку даёт лучший прогноз?"
    ] : [
      "Jetzt darfst du zwei Sensoren wählen. Mit welchem Paar triffst du alle 16 Fälle?",
      "Now you can choose two sensors. Which pair predicts all 16 cases correctly?",
      "يمكنك الآن اختيار مستشعرين. أي زوج يتوقّع الحالات الـ16 كلّها بشكل صحيح؟",
      "Теперь можно выбрать два датчика. Какая пара даст верный прогноз во всех 16 случаях?"
    ],lang);
    for(const [q,input] of widgets){input.checked=chosen.includes(q);input.disabled=!input.checked && chosen.length>=cap;}
    run.disabled=chosen.length!==cap;
    result.textContent=tested?bestScore(chosen)+"/16 · "+w("result"):"";
    challenge.replaceChildren();
    if(tested)challenge.append(compare);
    onCheckpoint?.(tested?3:chosen.length?2:1);
    if(persist)write({cap,chosen:[...chosen],tested});
  }
  budget.addEventListener("change",()=>{cap=Number(budget.value);chosen=chosen.slice(0,cap);tested=false;update(true);});
  run.addEventListener("click",()=>{tested=true;update(true);});
  host.append(prompt,el("label",{},w("budget")+" ",budget),fields,run,result,challenge);
  update(false);
  return ()=>({task:task(),attempt:chosen.join(" + ")+(tested?" · "+result.textContent:"")});
}
