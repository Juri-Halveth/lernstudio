const locales = ["de","en","ar","ru"];
export const word = (row, lang) => row[locales.indexOf(lang)] ?? row[0];
export const subjects = {
  math: {
    title:["Mathematik","Mathematics","الرياضيات","Математика"],
    location:["Kartentisch","Map table","طاولة الخرائط","Картографический стол"],
    rooms:["matheanfassen-1-2","botany-lab","fragenbudget"],
    tracks:["math","matheanfassen"]
  },
  biology: {
    title:["Biologie","Biology","علم الأحياء","Биология"],
    location:["Gewächshaus","Greenhouse","الدفيئة","Оранжерея"],
    rooms:["botany-lab","passage","botany","lab-banana-transition-field"]
  },
  physics: {
    title:["Physik","Physics","الفيزياء","Физика"],
    location:["Optikwerkstatt","Optics workshop","ورشة البصريات","Оптическая мастерская"],
    rooms:["optics","passage","botany-lab","lab-eye-optics-and-prediction","lab-light-time-model"]
  }
};
export const labEntries = [
  ["botany-lab","botany","onion-v1",["Eine Zwiebelzelle vermessen","Measure an onion cell","قِس خلية بصل","Измеряем клетку лука"]],
  ["passage","passage","passage-v1",["Passt sie durch?","Will it fit?","هل يمكنها المرور؟","Пройдёт ли она?"]],
  ["fragenbudget","questions",null,["Welche erste Frage lohnt sich?","Which question comes first?","ما السؤال الأول الأنسب؟","Какой вопрос задать первым?"]]
].map(([id,tool,skillId,title])=>({id,tool,skillId,title:Object.fromEntries(locales.map((l,i)=>[l,title[i]]))}));
const mathGames = new Set(["binary","percent","area","interval","rotation","distance","time","sets","paths","bytes","query","joker","lab-exact-percent-kernel"]);
export function hasSubject(item, id) {
  const subject=subjects[id];
  return Boolean(subject && (subject.tracks?.includes(item.track) || subject.rooms.includes(item.id) ||
    id==="math" && mathGames.has(item.id)));
}
export function searchMatches(item,query,lang) {
  const term=query.trim().normalize("NFKC").toLocaleLowerCase(lang);
  if(!term)return true;
  const fields=[item.id,...Object.values(item.title||{}),...Object.values(item.trackTitle||{}),...Object.values(item.intro||{})];
  for(const [id,subject] of Object.entries(subjects))if(hasSubject(item,id))fields.push(...subject.title);
  return fields.some(field=>field.normalize("NFKC").toLocaleLowerCase(lang).includes(term));
}

const copyWords = {
  button:["Frage für meine KI kopieren","Copy question for my AI","انسخ السؤال لمساعدي الذكي","Скопировать вопрос для моего ИИ"],
  include:["Meinen sichtbaren Versuch einschließen","Include my visible attempt","أضف محاولتي الظاهرة","Добавить мою видимую попытку"],
  copied:["Frage kopiert.","Question copied.","نُسخ السؤال.","Вопрос скопирован."],
  manual:["Hier zum manuellen Kopieren auswählen.","Select this text to copy it manually.","حدّد هذا النص لنسخه يدويًا.","Выделите текст, чтобы скопировать вручную."],
  goal:["Lernziel","Learning goal","هدف التعلّم","Цель"],
  ask:["Meine Aufgabe","My task","مهمتي","Моя задача"],
  tried:["Mein Versuch","My attempt","محاولتي","Моя попытка"],
  request:["Gib mir eine Rückfrage, mit der ich selbst den nächsten Schritt finde. Lass mich die Lösung selbst herleiten.","Ask me one question that helps me find my next step and work out the solution myself.","اطرح عليّ سؤالًا يساعدني على إيجاد الخطوة التالية واستنتاج الحل بنفسي.","Задай один наводящий вопрос, чтобы я самостоятельно нашёл следующий шаг и решение."]
};
export function promptText(lang,goal,context,includeAttempt) {
  const w=k=>word(copyWords[k],lang);
  const lines=[w("goal")+" · "+goal,w("ask")+" · "+context.task];
  if(includeAttempt && context.attempt)lines.push(w("tried")+" · "+context.attempt);
  return [...lines,w("request")].join("\n\n");
}
export function mountCopy(host,{lang,goal,getContext}) {
  const d=host.ownerDocument;
  const w=k=>word(copyWords[k],lang);
  const panel=d.createElement("section");panel.className="context-copy";
  const label=d.createElement("label"),include=d.createElement("input");include.type="checkbox";
  label.append(include," "+w("include"));
  const button=d.createElement("button");button.type="button";button.className="button simple";button.textContent=w("button");
  const status=d.createElement("p");status.setAttribute("role","status");
  const manual=d.createElement("textarea");manual.readOnly=true;manual.hidden=true;manual.setAttribute("aria-label",w("manual"));
  button.addEventListener("click",async()=>{
    const context=getContext();
    const text=promptText(lang,goal,context,include.checked);
    manual.hidden=true;manual.value="";status.textContent="";
    try {
      await d.defaultView.navigator.clipboard.writeText(text);
      if(panel.isConnected)status.textContent=w("copied");
    } catch {
      if(!panel.isConnected)return;
      manual.hidden=false;manual.value=text;status.textContent=w("manual");manual.focus();manual.select();
    }
  });
  panel.append(button,label,status,manual);host.append(panel);
}
