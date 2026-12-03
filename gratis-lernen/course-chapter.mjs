import { checkpointTrail, setCheckpoint } from "./lesson-checkpoints.mjs";

// Bookmarks from the original five-station Bash exercise carry no exam credit.
const nativeRef = "urn:lernstudio:exercise:leviathan-klasse-v1";
const browserRef = "urn:lernstudio:exercise:leviathan-klasse-v1:campus";
const noteText = n => "Der lokale Probefortschritt meldet " + n + " von 5 bearbeiteten Stationen. Diese Notiz ist kein signierter Leistungsnachweis und kein Zertifikat.";
export function chapterPosition(note) {
  if (note?.schema !== "lernstudio.learning-packet.v1" || note.publication !== "LOCAL_DRAFT_ONLY" ||
      note.source?.kind !== "LOCAL_EXERCISE" || ![nativeRef,browserRef].includes(note.source.ref)) return -1;
  for (let n = 0; n <= 5; n++) {
    if (note.observation === noteText(n) && note.lessonId === (n === 5 ? "math-2-3" : null)) return n;
  }
  return -1;
}
const stations = [
  {
    title:["Eine Karte drucken","Print a card","اطبع بطاقة","Напечатай карточку"],
    scene:["Auf der Karte steht »Hallo!«.", "The card reads “Hallo!”.", "على البطاقة كلمة «Hallo!».", "На карточке написано «Hallo!»."],
    action:["Karte drucken","Print the card","اطبع البطاقة","Напечатать карточку"],
    ask:["Welcher Befehl druckt Hallo! mit einem Zeilenumbruch?","Which command prints Hallo! followed by a newline?","ما الأمر الذي يطبع Hallo! وينهي السطر؟","Какая команда выводит Hallo! с переводом строки?"],
    example:"printf 'Hallo!\\n'", expected:["printf 'Hallo!\\n'"], steps:1
  },
  {
    title:["Plättchen dazulegen","Add counters","أضف قطعًا","Добавь фишки"],
    scene:["Drei Plättchen liegen auf dem Tisch. Zwei kommen dazu.","Three counters are on the table. Two more are arriving.","على الطاولة ثلاث قطع. ستصل قطعتان.","На столе три фишки. Добавятся ещё две."],
    action:["Ein Plättchen dazulegen","Add one counter","أضف قطعة واحدة","Добавить одну фишку"],
    ask:["Wie viele Plättchen liegen jetzt auf dem Tisch?","How many counters are on the table now?","كم قطعة على الطاولة الآن؟","Сколько фишек теперь на столе?"],
    example:"3 + 2",expected:["5"],steps:2
  },
  {
    title:["Zwischen zwei Tischen umverteilen","Move counters between tables","انقل قطعًا بين طاولتين","Переложи фишки между столами"],
    scene:["Auf A liegen fünf Plättchen, auf B keines. Zwei sollen nach B wandern.","A holds five counters and B holds none. Move two to B.","على A خمس قطع وعلى B لا شيء. انقل قطعتين إلى B.","На A пять фишек, на B пусто. Переложи две на B."],
    action:["Ein Plättchen von A nach B legen","Move one counter from A to B","انقل قطعة من A إلى B","Переложить фишку с A на B"],
    ask:["Wie viele liegen auf A, auf B und auf beiden zusammen?","How many are on A, on B and on both together?","كم قطعة على A ثم B ثم عليهما معًا؟","Сколько фишек на A, на B и всего?"],
    example:"A = 5, B = 0",expected:["3","2","5"],steps:2
  },
  {
    title:["Gleichmäßig verteilen","Deal equal shares","وزّع بالتساوي","Раздай поровну"],
    scene:["Verteile erst sechs, dann fünf ganze Plättchen gleich auf zwei Tische.","Divide six whole counters equally between two tables, then try five.","وزّع ست قطع كاملة بالتساوي على طاولتين، ثم كرّر بخمس.","Раздай поровну на два стола сначала шесть целых фишек, затем пять."],
    action:["Eine Runde verteilen","Deal one round","وزّع جولة واحدة","Раздать по одной"],
    ask:["Wie viele bekommt jeder bei sechs und bei fünf Plättchen? Gib danach den Rest für fünf an.","How many does each table get with six and with five counters? Then enter the remainder for five.","كم تحصل كل طاولة عند توزيع ست قطع ثم خمس؟ اكتب بعدها الباقي للخمس.","Сколько получает каждый стол при шести и при пяти фишках? Затем укажи остаток для пяти."],
    example:"6 ÷ 2   ·   5 ÷ 2",expected:["3","2","1"],steps:5
  },
  {
    title:["Schichten halbieren","Split the layers","نصّف الطبقات","Раздели слои"],
    scene:["Beginne mit einer 8 mm dicken Schicht und halbiere jede Lage zweimal parallel zur Fläche.","Start with one 8 mm layer and split every layer twice, parallel to its face.","ابدأ بطبقة سمكها 8 مم ونصّف كل طبقة مرتين بموازاة سطحها.","Начни со слоя в 8 мм и дважды раздели каждый слой пополам вдоль его поверхности."],
    action:["Alle Lagen halbieren","Split every layer","نصّف جميع الطبقات","Разделить все слои"],
    ask:["Gib die Zahl der Lagen, die Dicke einer Lage und die Gesamtdicke in mm an.","Enter the layer count, one layer’s thickness and total thickness in mm.","اكتب عدد الطبقات وسماكة الواحدة ثم السماكة الكلية بالمليمتر.","Введи число слоёв, толщину одного и общую толщину в мм."],
    example:"1 × 8 mm",expected:["4","2","8"],steps:2
  }
];
const chamberCopy = {
  inspect:["Versuch öffnen","Open the experiment","افتح التجربة","Открыть опыт"],
  response:["Antwort eingeben","Enter your answer","أدخل إجابتك","Ввести ответ"],
  store:["Vorrat","Supply","المخزون","Запас"],
  second:["Fünf Plättchen verteilen","Deal five counters","وزّع خمس قطع","Раздать пять фишек"],
  finish:["Zum Kursabschluss","Finish starter chapter","أكمل الفصل التمهيدي","Завершить вводную главу"]
};

export function mountChapter(panel, {el, button, link, lang, profile, t}) {
  const language = ["de","en","ar","ru"].indexOf(lang);
  const local = words => words[language];
  const w = key => local(chamberCopy[key]);
  const fmt = new Intl.NumberFormat(lang).format;
  let index=Math.max(0,...profile.legacyArchive().map(raw=>chapterPosition(JSON.parse(raw))));
  let phase=0,steps=0;
  panel.classList.add("starter-room");
  function nextPhase(value) {phase=value;draw(true);}

  function board() {
    const model=el("div",{class:"starter-model","data-checkpoint-surface":"",role:"group","aria-label":local(stations[index].title)});
    const tray=(label,count)=>el("div",{class:"starter-tray",role:"img","aria-label":label+" "+fmt(count)},
      el("span",{"aria-hidden":"true"},label),el("b",{"aria-hidden":"true"},"●".repeat(count)||"—"));
    if(index===0) {
      model.append(el("code",{dir:"ltr"},stations[0].example),el("samp",{dir:"ltr"},steps?"Hallo!":"▍"));
    } else if(index===1) model.append(tray("A",3+steps));
    else if(index===2) model.append(tray("A",5-steps),tray("B",steps));
    else if(index===3) {
      const first=steps<=3, amount=first?6:5, dealt=first?steps:steps-3;
      model.append(tray(w("store")+" "+fmt(amount),amount-dealt*2),tray("A",dealt),tray("B",dealt));
    } else {
      const layers=2**steps;
      model.append(el("span",{class:"obs-sheet-stack","aria-hidden":"true"},Array.from({length:layers},()=>el("i"))),
        el("samp",{dir:"ltr"},fmt(layers)+" × "+fmt(8/layers)+" mm"));
    }
    return model;
  }
  function draw(focus) {
    if(index>=stations.length) {
      const title=el("h1",{tabindex:"-1"},t("chapter"));
      panel.removeAttribute("data-checkpoint");
      panel.replaceChildren(title,el("p",{},t("practiceDone")),link(t("resume"),"#course/beobachtung","button primary"));
      if(focus) title.focus({preventScroll:true});
      return;
    }
    const step=stations[index];
    const title=el("h1",{tabindex:"-1"},local(step.title));
    panel.replaceChildren(el("small",{},t("lesson")+" "+fmt(index+1)+" / "+fmt(stations.length)),
      title,checkpointTrail(el,lang,phase));
    if(phase===0) {
      panel.append(el("p",{},local(step.scene)),board(),button(w("inspect"),()=>nextPhase(1),"button primary starter-advance"));
    } else if(phase===1) {
      const model=board();
      const action=button(local(step.action),()=>{
        if(steps>=step.steps) {nextPhase(2);return;}
        steps++;
        model.replaceChildren(...board().childNodes);
        updateAction();
      },"button primary starter-advance");
      function updateAction() {
        action.textContent=steps===step.steps?w("response"):index===3 && steps===3?w("second"):local(step.action);
      }
      updateAction();
      panel.append(model,action);
    } else if(phase===2) {
      const input=el("input",{type:"text",required:"",maxlength:512,dir:"auto",autocomplete:"off"});
      if(step.expected.length>1) {input.placeholder=step.expected.map(()=>"…").join("  ");input.title=t("separate");}
      const status=el("p",{role:"status"});
      const form=el("form",{"data-checkpoint-surface":""},
        el("label",{class:"course-field"},local(step.ask),input),
        el("button",{type:"submit",class:"button primary"},t("check")),status);
      panel.append(board(),form);
      form.addEventListener("submit",event=>{
        event.preventDefault();
        const value=input.value.trim().replace(/[٠-٩]/gu,c=>String(c.charCodeAt(0)-1632)).replace(/\s+/gu," ");
        if(value!==step.expected.join(" ")) {status.textContent=t("retry");input.setAttribute("aria-invalid","true");input.focus();return;}
        const completed=index+1;
        const note={schema:"lernstudio.learning-packet.v1",id:"campus-probe-"+completed,
          title:"Forschungstisch · Campus",lessonId:completed===5?"math-2-3":null,observation:noteText(completed),
          question:"Welche Größe bleibt erhalten?",source:{kind:"LOCAL_EXERCISE",ref:browserRef},
          publication:"LOCAL_DRAFT_ONLY",recordedAt:new Date().toISOString()};
        try {profile.importProgress(JSON.stringify(note));}
        catch {status.textContent=t("notPersistent");return;}
        nextPhase(3);
      });
    } else {
      panel.append(el("p",{role:"status"},t("saved")),el("samp",{class:"starter-result",dir:"auto"},step.expected.join(" ")),
        button(index+1===stations.length?w("finish"):t("next"),()=>{index++;steps=0;nextPhase(0);},"button primary starter-advance"));
    }
    setCheckpoint(panel,phase);
    if(focus) title.focus({preventScroll:true});
  }
  draw(false);
}
