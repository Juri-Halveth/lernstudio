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
  [["Gib Hallo! mit dem gezeigten Befehl aus.", "Print Hallo! using the command shown.", "اطبع Hallo! باستخدام الأمر المعروض.", "Выведи Hallo! показанной командой."], "printf 'Hallo!\\n'", ["printf 'Hallo!\\n'"]],
  [["Auf dem Tisch liegen drei Plättchen. Zwei kommen dazu. Wie viele liegen jetzt dort?", "Three tiles are on the table. Add two. How many are there now?", "على الطاولة ثلاث قطع. أضف قطعتين. كم قطعة أصبحت هناك؟", "На столе три фишки. Добавь ещё две. Сколько теперь?"], "3 + 2", ["5"]],
  [["Auf A liegen fünf Plättchen. Zwei wandern auf B. Gib die Anzahl auf A, auf B und insgesamt an.", "A holds five tiles. Move two to B. Give the counts on A, on B and in total.", "على A خمس قطع. انقل قطعتين إلى B. اكتب عدد القطع على A ثم B ثم المجموع.", "На A пять фишек. Переложи две на B. Укажи количество на A, на B и общее."], "A = 5, B = 0", ["3","2","5"]],
  [["Verteile zuerst sechs, dann fünf ganze Plättchen gleich auf zwei Tische. Wie viele bekommt jeder beim ersten Mal, wie viele beim zweiten und wie viele bleiben dann übrig?", "Share six whole tiles, then five, between two tables. How many per table the first time, how many the second, and how many are left over the second time?", "وزّع ست قطع كاملة ثم خمسًا بالتساوي على طاولتين. اكتب نصيب كل طاولة في المرة الأولى ثم الثانية ثم الباقي في المرة الثانية.", "Раздели поровну между двумя столами сначала шесть целых фишек, затем пять. Сколько на каждом столе в первом и втором случаях и сколько останется во втором?"], "6 / 2 · 5 / 2", ["3","2","1"]],
  [["Lagen parallel zur Fläche trennen, ohne Verlust. Nach zwei Halbierungen: Wie viele Lagen, wie dick ist jede und wie dick sind sie zusammen?", "Split parallel to the face with no loss. After two splits, how many layers, how thick is each, and how thick are they together?", "اقسم الطبقات بموازاة السطح من دون فاقد. بعد تقسيمين، كم طبقة توجد وما سماكة كل طبقة وما مجموع سماكاتها؟", "Раздели лист параллельно поверхности без потерь. После двух делений сколько слоёв, какова толщина одного и общая толщина?"], "1 × 8", ["4","2","8"]]
];
export function mountChapter(panel, {el, button, link, lang, profile, t}) {
  const language = ["de","en","ar","ru"].indexOf(lang);
  let done = Math.max(0, ...profile.legacyArchive().map(raw => chapterPosition(JSON.parse(raw))));
  function draw(focus) {
    const title = el("h1",{tabindex:"-1"},t("chapter"));
    panel.replaceChildren(title);
    if (done === stations.length) {
      panel.append(el("p",{},t("practiceDone")),link(t("resume"),"#course/beobachtung","button primary"));
    } else {
      const [words, example, expected] = stations[done];
      const input = el("input",{type:"text",required:"",maxlength:512,dir:"auto",autocomplete:"off"});
      const status = el("p",{role:"status"});
      const form = el("form",{},
        el("p",{},t("lesson")+" "+(done+1)+" / 5"), el("p",{},words[language]),
        el("pre",{class:"course-command",dir:"ltr"},example),
        el("label",{class:"course-field"},expected.length===1?t("answer"):t("separate"),input),
        el("button",{type:"submit",class:"button primary"},t("check")),status);
      panel.append(form);
      form.addEventListener("submit", e => {
        e.preventDefault();
        const value = input.value.trim().replace(/[٠-٩]/gu,c=>String(c.charCodeAt(0)-1632));
        if (value.replace(/\s+/gu," ") !== expected.join(" ")) {status.textContent=t("retry");input.focus();return;}
        const completed = done+1;
        const note = {schema:"lernstudio.learning-packet.v1", id:"campus-probe-"+completed,
          title:"Forschungstisch · Campus", lessonId:completed===5?"math-2-3":null, observation:noteText(completed),
          question:"Welche Größe bleibt erhalten?",source:{kind:"LOCAL_EXERCISE",ref:browserRef},
          publication:"LOCAL_DRAFT_ONLY",recordedAt:new Date().toISOString()};
        try { profile.importProgress(JSON.stringify(note)); }
        catch { status.textContent=t("notPersistent"); return; }
        done=completed;
        draw(true);
      });
    }
    if (focus) title.focus();
  }
  draw(false);
}
