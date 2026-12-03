import { getQuestCampaign, getJourneyStages, makeJourneySchedule, checkQuestStep } from "./catalog/quests.mjs";
import { library } from "./catalog/index.mjs";
import { copyAttemptPreference, mountCopy } from "./campus-tools.mjs";
import { mountQuestChamber } from "./quest-chamber.mjs";
import { defaultAnswer, makeQuestWidget, laptopView } from "./quest-widgets.mjs";
import { makeDesktopWidget, desktopResult, firstDesktop } from "./quest-desktop.mjs";
import { makeWorkshopWidget, workshopResult, workshopAction } from "./quest-workshop.mjs";
import { QUEST_FRAME_MS } from "./quest-frames.mjs";
import { learningFileLink } from "./offline.mjs";
import { courseText } from "./course-copy.mjs";
import { checkpointTrail, setCheckpoint } from "./lesson-checkpoints.mjs";
import { questCue } from "./quest-cues.mjs";
import { computerPractice } from "./catalog/praxis-computer.mjs";
import { otherPractice } from "./catalog/praxis-weitere.mjs";
import { lessonPractice, makePracticeDialog } from "./lesson-practice.mjs";

import { createLearningShell } from "./linux-shell.mjs";
import { linuxWorkstation } from "./linux-workstation.mjs";
import { mountComputerExterior } from "./computer-exterior.mjs";

const words = {
  terminalIntro:["Diese Arbeitsfläche heißt Desktop. Öffne das Terminal mit einem Klick auf sein Symbol.","This workspace is called the desktop. Click the Terminal icon once to open it.","تُسمّى مساحة العمل هذه سطح المكتب. انقر مرة واحدة على أيقونة الطرفية لتفتحها.","Это рабочий стол. Щёлкни один раз по значку «Терминал», чтобы открыть его."],
  desktopName:["Der Desktop ist deine Arbeitsfläche","The desktop is your workspace","سطح المكتب هو مساحة عملك","Рабочий стол — твоё место для работы"],
  desktopMouse:["Bewege die Maus, bis der Pfeil auf dem gelben Ordner steht. Klicke einmal mit der linken Maustaste.","Move the mouse until the arrow points at the yellow folder. Click the left mouse button once.","حرّك الفأرة حتى يشير السهم إلى المجلد الأصفر. اضغط زر الفأرة الأيسر مرة واحدة.","Передвинь мышь так, чтобы стрелка указывала на жёлтую папку. Нажми левую кнопку мыши один раз."],
  desktopTouch:["Tippe einmal auf den gelben Ordner „Mein Heft“.","Tap the yellow My notebook folder once.","المس المجلد الأصفر «دفتري» مرة واحدة.","Коснись жёлтой папки «Моя тетрадь» один раз."],
  desktopOpened:["Du hast den Ordner geöffnet. Das Fenster zeigt, was darin liegt.","You opened the folder. The window shows what's inside.","فتحت المجلد. تعرض النافذة ما بداخله.","Папка открыта. В окне видно её содержимое."],
  understood:["Weiter","Continue","متابعة","Дальше"],
  listingIntro:["pwd hat dir den Ort gezeigt. Mit ls findest du heraus, was in diesem Ordner liegt.","pwd showed you where you are. Use ls to see what is inside that folder.","أظهر لك pwd موقعك. استخدم ls لترى ما بداخل هذا المجلد.","pwd показала, где ты находишься. Команда ls покажет содержимое этой папки."],
  nextListing:["Du bist in /werkstatt. Als Nächstes siehst du nach, welche Ordner hier liegen.","You are in /werkstatt. Next, see which folders are inside.","أنت الآن في ‎/werkstatt. في الخطوة التالية سترى المجلدات الموجودة فيه.","Ты в /werkstatt. Дальше посмотришь, какие папки в ней лежат."],
  listingResult:["Im Dateifenster ist projekt geöffnet. Die nächste Aufgabe startet dort im Terminal.","Files now shows projekt. Your next terminal exercise starts there.","يعرض مدير الملفات الآن المجلد projekt. سيبدأ تمرين الطرفية التالي فيه.","В файловом менеджере открыта папка projekt. Следующее задание в терминале начнётся в ней."],
  fileSaveFailed:["Die Übungsdatei konnte in diesem Ordner nicht gespeichert werden.","The practice file could not be saved in this folder.","تعذّر حفظ ملف التدريب في هذا المجلد.","Не удалось сохранить учебный файл в этой папке."],
  shellLocation:["Zurück zum Übungsordner mit","Return to the practice folder with","ارجع إلى مجلّد التمرين بالأمر","Вернись в учебную папку командой"],
  shellTry:["Die Ausgabe steht im Terminal. Probiere jetzt den Befehl aus der Aufgabe.","Your output is in the terminal. Now try the command in the exercise.","ظهر الناتج في الطرفية. جرّب الآن أمر التمرين.","Результат появился в терминале. Теперь попробуй команду из задания."],
  terminalOpen:["Terminal öffnen","Open the terminal","افتح الطرفية","Открыть терминал"],
  inspectComputer:["Rechner und Tastatur ansehen","Explore the computer and keyboard","استكشف الحاسوب ولوحة المفاتيح","Осмотреть компьютер и клавиатуру"],
  deviceOpen:["Laptop benutzen","Use the laptop","استخدم الحاسوب","Открыть ноутбук"],
  fileOpen:["Datei öffnen","Open the file","افتح الملف","Открыть файл"],
  "computer-move":["Schreibtisch ansehen","Look at the desktop","انتقل إلى سطح المكتب","Перейти на рабочий стол"],
  "computer-edit":["Notiz öffnen","Open the note","افتح الملاحظة","Открыть заметку"],
  "computer-open":["Ordner ansehen","Explore the folder","استعرض المجلد","Осмотреть папку"],
  "computer-scale":["Anzeige einstellen","Open display settings","افتح إعدادات الشاشة","Открыть настройки экрана"],
  "computer-backup":["USB-Laufwerk ansehen","Inspect the USB drive","تفقّد وحدة USB","Осмотреть USB-накопитель"],
  "fusion-label":["Töpfe markieren","Mark the pots","ضع علامات على الأصص","Пометить горшки"],
  "fusion-share":["Samen verteilen","Share out the seeds","وزّع البذور","Разложить семена"],
  "fusion-control":["Pflanzen vergleichen","Compare the plants","قارِن بين النبتتين","Сравнить растения"],
  "fusion-measure":["Lineal anlegen","Place the ruler","ضع المسطرة","Приложить линейку"],
  "fusion-function":["Wachstum untersuchen","Explore the growth","ادرس النمو","Изучить рост"],
  "fusion-index":["Messreihe öffnen","Open the measurements","افتح القياسات","Открыть измерения"],
  "fusion-layout":["Schild gestalten","Design the sign","صمّم اللافتة","Оформить вывеску"],
  "fusion-rate":["Gäste zählen","Count the visitors","عُدّ الزوار","Посчитать гостей"],
  retryResult:["Schau noch einmal auf das Ergebnis.","Look at the result again.","ألقِ نظرة أخرى على النتيجة.","Ещё раз посмотри на результат."],
  material:["Zum Thema nachlesen","Read about this topic","اقرأ عن الموضوع","Почитать о теме"],
  action:["Aufgabe bearbeiten","Do the exercise","حلّ التمرين","Выполнить упражнение"],
  review:["Ergebnis ansehen","See your result","اعرض النتيجة","Посмотреть результат"],
  log:["Gelöste Aufgaben ansehen","See completed exercises","اعرض التمارين المكتملة","Посмотреть решённые задания"],
  tools:["Hilfe und Dateien","Help and files","المساعدة والملفات","Помощь и файлы"],
  stage:["Etappe","Stage","المرحلة","Этап"],
  step:["Aufgabe","Exercise","التمرين","Упражнение"],
  selectionCheck:["Auswahl prüfen","Check my choices","تحقّق من اختياراتي","Проверить выбор"],
  settingsCheck:["Einstellung prüfen","Check my settings","تحقّق من الإعدادات","Проверить настройки"],
  textCheck:["Eingabe prüfen","Check my answer","تحقّق من إجابتي","Проверить ответ"],
  run:["Befehl ausführen","Run command","نفّذ الأمر","Выполнить команду"],
  next:["Nächste Aufgabe","Next exercise","التمرين التالي","Следующее задание"],
  fly:["Zur nächsten Etappe fliegen","Fly to the next stage","انطلق إلى المرحلة التالية","Лететь к следующему этапу"],
  stageDone:["Etappe abgeschlossen","Stage complete","اكتملت المرحلة","Этап пройден"],
  continue:["Zur aktuellen Aufgabe","Return to the exercise","ارجع إلى التمرين","Вернуться к упражнению"],
  okay:["Geschafft!","You did it!","أحسنت!","Готово!"],
  booted:["Der Laptop läuft","The laptop is on","الحاسوب يعمل الآن","Ноутбук включён"],
  wrongPower:["Der Bildschirm bleibt aus. Nimm die letzte Auswahl zurück und versuche es noch einmal.","The screen is still off. Undo your last choice and try again.","بقيت الشاشة مطفأة. تراجع عن آخر اختيار وحاول مجددًا.","Экран пока не включился. Отмени последний выбор и попробуй снова."],
  wrongChoice:["Das passt noch nicht. Ändere deine Auswahl und versuche es noch einmal.","That doesn't match yet. Change your choices and try again.","لم يطابق اختيارك المطلوب بعد. عدّل اختيارك وحاول مجددًا.","Пока не совпадает. Измени выбор и попробуй ещё раз."],
  wrongValue:["Die Werte passen noch nicht. Vergleiche sie mit den Angaben und stelle sie neu ein.","The values don’t match yet. Compare them with the instructions and adjust them.","القيم لا تطابق المطلوب بعد. قارنها بالتعليمات وعدّلها.","Значения пока не совпадают. Сверь их с условием и измени настройки."],
  wrongCommand:["Dieser Befehl erfüllt die Aufgabe noch nicht. Du kannst ihn direkt in der Eingabezeile ändern.","That command doesn't complete the exercise yet. Edit it on the command line and try again.","لم ينفّذ هذا الأمر المطلوب بعد. عدّله في سطر الأوامر وحاول مجددًا.","Эта команда пока не выполняет задание. Исправь её прямо в строке ввода."],
  wrongText:["Deine Eingabe passt noch nicht. Du kannst sie direkt im Textfeld ändern.","Your answer doesn't match yet. You can edit it in the same field.","الإجابة لا تطابق المطلوب بعد. يمكنك تعديلها في حقل النص نفسه.","Ответ пока не подходит. Исправь его в том же поле."],
  saved:["Im Lernprofil gespeichert.","Saved in your learning profile.","حُفظ في ملفك التعليمي.","Сохранено в учебном профиле."],
  volatile:["Für diese Sitzung gemerkt. Mit dem Download kannst du deine Arbeit behalten.","Kept for this session. Download your work to keep a copy.","حُفظ لهذه الجلسة. نزّل عملك للاحتفاظ بنسخة.","Сохранено на время сеанса. Скачай работу, чтобы оставить себе копию."],
  conflict:["Dein Lernstand hat sich inzwischen geändert. Öffne deine aktuelle Aufgabe.","Your progress has changed. Open your current exercise.","تغيّر تقدّمك. افتح تمرينك الحالي.","Твой прогресс изменился. Открой текущее упражнение."],
  completed:["Schritte abgeschlossen","steps completed","خطوات مكتملة","шагов пройдено"],
  finish:["Lernpfad abgeschlossen","Learning path completed","اكتمل مسار التعلّم","Учебный маршрут пройден"],
  finished:["Du hast alle Aufgaben in diesem Kurs gelöst.","You’ve completed every exercise in this course.","أكملت جميع تمارين هذه الدورة.","Ты выполнил все упражнения курса."],
  export:["Meine Antworten herunterladen (.json)","Download my answers (.json)","نزّل إجاباتي (‎.json)","Скачать мои ответы (.json)"],
  download:["Datei herunterladen","Download file","نزّل الملف","Скачать файл"],
  archive:["Passende Leselektionen","Related reading","دروس للقراءة","Уроки для чтения"],
  command:["Befehl eingeben","Enter a command","أدخل أمرًا","Введи команду"],
  text:["Deine Eingabe","Your text","نصّك","Твой текст"],
  increase:["Wert erhöhen","Increase value","زِد القيمة","Увеличить значение"],
  decrease:["Wert verringern","Decrease value","خفّض القيمة","Уменьшить значение"],
  stock:["Saatgutvorrat","Seed supply","مخزون البذور","Запас семян"],
  span:["Abstand","Distance","المسافة","Расстояние"],
  undo:["Letzte Auswahl zurücknehmen","Undo last selection","تراجع عن آخر اختيار","Отменить последний выбор"],
  emptyTray:["Noch nichts gewählt","Nothing selected yet","لم تختر شيئًا بعد","Пока ничего не выбрано"],
  native:["Auf dem eigenen Rechner","On your own computer","على حاسوبك","На своём компьютере"],
  guide:["Anleitung öffnen","Open instructions","افتح الإرشادات","Открыть инструкцию"],
  courseData:["Übungsdaten öffnen","Open practice files","افتح ملفات التمرين","Открыть файлы упражнений"],
  frames:["Alle Einzelbilder ansehen","View all frames","اعرض جميع الإطارات","Посмотреть все кадры"],
  observationCount:["24 Aufgaben","24 tasks","٢٤ مهمة","24 задания"]
};
const tracksWithFiles = new Set(["fusion", "bash"]);
const languageIndex = {de:0, en:1, ar:2, ru:3};

function download(doc, name, data, mime) {
  const url = URL.createObjectURL(new Blob([data], {type:mime}));
  const anchor = doc.createElement("a");
  anchor.href = url;
  anchor.download = name;
  doc.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function describeAnswer(step, answer, format) {
  if (Array.isArray(answer)) return answer.map(id => step.items.find(item => item.id === id)?.label ?? id).join(" · ");
  if (step.kind === "dials") return step.dials.map(dial =>
    dial.label + " " + format(answer[dial.id]) + (dial.unit ? " " + dial.unit : "")).join(" · ");
  return String(answer);
}

export function mountQuestRoom(container, {el, button, link, lang, track, profile, returnToStation}) {
  const doc = container.ownerDocument;
  const campaign = getQuestCampaign(track, lang);
  const journeys = getJourneyStages(track, lang);
  const schedule = makeJourneySchedule(journeys, campaign.stages, stage => stage.steps);
  const t = key => words[key][languageIndex[lang] ?? 0];
  const format = new Intl.NumberFormat(lang).format;
  const progress = () => profile.questProgress(track);
  const shell = track === "bash" ? createLearningShell({answers:progress().answers,lang}) : null;
  let exteriorView;
  const bootState={};
  let inspectionState;
  let index = progress().answers.length;
  let station = index === schedule.length ? 3 : 0;
  let auxiliary = null;
  let credited = false;

  let draft = schedule[index] ? defaultAnswer(schedule[index].step) : null;
  let review = null;
  let errorText = "";
  const entry = () => schedule[index];
  const attemptPreference = copyAttemptPreference(doc,lang,true);

  const {consolePanel, lookAt, writeText, project, stageLesson, showSummary, dispose} = mountQuestChamber(container,{
    el, button, link, lang, track, returnToStation, initialStation:station,
    onArrive:id => profile.markArrival(track,id),
    onLook:(next,focus) => { station = next; draw(focus); }
  });

  function title(text) {
    return el("h1", {tabindex:"-1",class:"quest-title"}, text);
  }
  const primary = (text, next) => button(text, next, "quest-button quest-primary");
  function openCurrent(launch) {
    const current = entry();
    if (!current) {showSummary(3); return;}
    const {step, journey, stageIndex, withinStage} = current;
    stageLesson({id:step.id, title:journey.title, index:stageIndex, stageId:journey.id,
      station:0, launch, resume:withinStage > 0 || profile.hasArrived(track,journey.id)});
  }
  function resume() {
    index = progress().answers.length;
    review = null;
    errorText = "";
    draft = entry() ? defaultAnswer(entry().step) : null;
    auxiliary = null;
    credited = false;
    openCurrent(true);
  }
  function returnToExercise() {
    auxiliary = null;
    lookAt(credited ? 3 : review?.ok ? 2 : station);
  }
  function check(status) {
    const {step} = entry();
    const result = checkQuestStep(step,draft);
    if (!result.ok) {
      const byKind = {terminal:"wrongCommand", typing:"wrongText", dials:"wrongValue"};
      errorText = t(step.id === "computer-boot" ? "wrongPower" : byKind[step.kind] || "wrongChoice");
      status.textContent = errorText;
      const instruction=consolePanel.querySelector(".quest-instruction");
      if (instruction) instruction.hidden=true;
      return;
    }
    if (shell && step.kind==="typing" && !shell.save(shell.locationFor(step.id)+"/"+step.fileName,draft)) {
      status.textContent=t("fileSaveFailed");return;
    }
    review = result;
    errorText = "";
    lookAt(2);
  }
  function workFile(step, answer) {
    return button(t("download") + " · " + step.fileName, () => download(doc, step.fileName, answer,
      step.fileName.endsWith(".json") ? "application/json" : "text/plain;charset=utf-8"), "quest-button");
  }
  function lessonTools(step) {
    const tools = el("details",{class:"quest-lesson-tools"},el("summary",{},t("tools")));
    mountCopy(tools,{lang,goal:step.title,attemptPreference,getContext:() => ({
      task:step.instruction,attempt:describeAnswer(step,draft,format)
    })});
    tools.querySelector(".context-copy").append(attemptPreference.label);
    if (track==="computer") tools.append(button(t("inspectComputer"),()=>openExterior(false),"quest-text-link"));
    if (tracksWithFiles.has(track)) tools.append(nativeDownloads());
    if (index > 0) tools.append(button(t("log"),() => {auxiliary="log";draw(true);},"quest-text-link"));
    return tools;
  }
  function exportLog() {
    const packet = {schema:"halveth.quest-log.v1", track, ...progress()};
    download(doc, "quest-" + track + ".json", JSON.stringify(packet, null, 2) + "\n", "application/json");
  }
  function archiveLinks(stage) {
    const items = (stage.lessonIds ?? []).map(id => library.find(item => item.id === id)).filter(Boolean);
    return el("ul",{},items.map(item => el("li",{},link(item.title[lang] ?? item.title.de,
      "#read/"+encodeURIComponent(item.id),"quest-text-link"))));
  }
  function guideFor(step,device) {
    return computerPractice(step.id,lang,device) ?? otherPractice(step.id,lang);
  }
  function showEncounter() {
    const {step}=entry();
    const id=step.id;
    const guide=guideFor(step);
    const open=button(t(words[id] ? id : "deviceOpen"),()=>lookAt(1),"quest-object-open");
    open.setAttribute("data-lesson-object",id);
    const prop=el("span",{class:"quest-prop","aria-hidden":"true",dir:"ltr"});
    if (track==="computer") {
      const laptop=laptopView(el,id!=="computer-boot");
      const glyph={"computer-edit":"¶","computer-scale":"☀","computer-backup":"USB"}[id];
      if (glyph) laptop.querySelector(".quest-laptop-desktop").replaceChildren(el("i",{class:"quest-screen-glyph"},glyph));
      prop.append(laptop);
    } else if (["fusion-label","fusion-share","fusion-control"].includes(id)) {
      const pots=id==="fusion-control" ? ["A","B"] : ["A","B","C"];
      if (id==="fusion-share") prop.append(el("span",{class:"quest-seed-store"},Array.from({length:6},()=>el("i"))));
      prop.append(el("span",{class:"quest-prop-garden"},pots.map(n=>el("i",{},n))));
    } else if (id==="fusion-measure") {
      prop.append(el("span",{class:"quest-ruler-prop"},el("i",{class:"quest-ruler-stem"}),el("b",{},"mm")));
    } else if (id==="fusion-layout") {
      prop.append(el("span",{class:"quest-sign-prop"},Array.from({length:3},()=>el("i"))));
    } else if (id==="fusion-rate") {
      prop.append(el("span",{class:"quest-visitors-prop"},Array.from({length:20},(_,i)=>el("i",{class:i<5?"joining":""}))));
    } else {
      prop.append(el("span",{class:"quest-prop-chart"},[0,1,2].map(n=>el("i",{},String((n+3)*2)))));
    }
    open.prepend(prop);
    consolePanel.append(title(step.title),open);
    if (guide?.why) consolePanel.append(el("p",{class:"quest-purpose"},guide.why));
  }
  function showMaterial() {
    const {stage,step} = entry();
    consolePanel.append(title(stage.title),writeText(stage.brief),archiveLinks(stage),
      primary(t("continue"),returnToExercise));
  }
  function sceneContext() {
    const {answers} = progress();
    const noteText = answers.find(row => row.stepId === "computer-edit")?.answer;
    return {el, button, t, format, lang, noteText, answers, shell};
  }
  function exerciseForm() {
    const {step} = entry();
    const direct = track === "computer" || step.id === "fusion-label";
    const cue=questCue(step.id,lang).instruction;
    const instruction = el("p",{class:"quest-instruction"},cue);
    if (step.chargingCue) instruction.setAttribute("aria-live","polite");
    const form = el("form",{class:"quest-action","data-kind":step.kind});
    const status = el("p",{class:"quest-feedback","data-ok":"false",role:"status"},errorText);
    const checkLabels = {terminal:"run",typing:"textCheck",dials:"settingsCheck"};
    const submit = direct ? null : el("button",{type:"submit",class:"quest-button quest-primary"},
      workshopAction(step,lang) ?? t(checkLabels[step.kind] || "selectionCheck"));
    let mounted = false;
    const context = {...sceneContext(),
      onChange(value) {
        draft = value;
        if (step.chargingCue) {
          instruction.textContent = value.length === 1 && value[0] === "charger" ? step.chargingCue : cue;
        }
        if (mounted) {errorText = "";status.textContent = "";instruction.hidden=false;}
        if (submit) submit.disabled = Array.isArray(value) ? value.length !== (step.required ?? step.items.length) :
          typeof value === "string" && !value.trim();
      },
      onComplete:direct ? () => check(status) : undefined
    };
    const widget = track === "computer"
      ? makeDesktopWidget(step,draft,context) ?? makeQuestWidget(step,draft,context)
      : makeWorkshopWidget(step,draft,context,makeQuestWidget);
    mounted = true;
    if (submit && typeof draft === "string") submit.disabled = !draft.trim();
    form.append(widget,status);
    if (submit) form.append(submit);
    form.addEventListener("submit",event => {
      event.preventDefault();
      if (submit && !submit.disabled) check(status);
    });
    return {instruction,form};
  }
  function showExercise() {
    const {step}=entry();
    const {instruction,form}=exerciseForm();
    consolePanel.append(title(step.startLabel),instruction,form,lessonTools(step));
  }
  function showReview() {
    const {step} = entry();
    if (step.id === "computer-boot") {
      const touch = doc.defaultView.matchMedia("(pointer: coarse)").matches;
      const cue = el("p", {class:"quest-instruction",role:"status"}, t(touch ? "desktopTouch" : "desktopMouse"));
      const next = primary(t("understood"), acceptReading);
      next.setAttribute("data-desktop-continue", "");
      next.hidden = true;
      const desktop = firstDesktop({el, lang, onOpen() {
        cue.textContent = t("desktopOpened");
        next.hidden = false;
      }});
      const guide = el("header",{class:"desk-first-guide"},title(t("desktopName")),cue);
      const stage = desktop.querySelector(".desk-stage");
      stage.before(guide);
      stage.append(next);
      consolePanel.append(desktop);
      return;
    }
    const cue=questCue(step.id,lang);
    consolePanel.append(title(cue.question));
    const context = sceneContext();
    const resultScene = track === "computer" ? desktopResult(step,draft,context) : workshopResult(step,draft,context);
    if (resultScene) {
      // The completed instrument is evidence in this checkpoint.
      for (const control of resultScene.querySelectorAll("button,input,textarea")) control.disabled=true;
      consolePanel.append(resultScene);
    }
    if (!resultScene) consolePanel.append(el("pre",{class:"quest-output",dir:"auto"},describeAnswer(step,draft,format)));
    const choices=el("div",{class:"quest-result-options"});
    const status=el("p",{class:"quest-feedback",role:"status"});
    for (const value of reviewChoices(cue)) {
      choices.append(button(value,()=>{
        if (value!==cue.correct) status.textContent=t("retryResult");
        else acceptReading();
      },"quest-button quest-result-pick"));
    }
    consolePanel.append(choices,status);
  }
  function reviewChoices(cue) {
    return index%2 ? [cue.correct,cue.other] : [cue.other,cue.correct];
  }
  function acceptReading() {
    const {step}=entry();
    if (!credited && !profile.recordQuestStep(track,step.id,draft,lang)) {
      consolePanel.replaceChildren(title(t("conflict")),primary(t("continue"),resume)); return false;
    }
    credited=true;
    lookAt(3);
    return true;
  }
  function transferControls(host) {
    const {step}=entry();
    const next = schedule[index+1];
    const stageDone = !next || next.journey !== entry().journey;
    if (stageDone) host.append(el("p",{class:"quest-stage-complete"},t("stageDone")+" · "+entry().journey.title));
    const actions = el("div",{class:"quest-actions"},
      primary(next ? t(stageDone ? "fly" : "next") : t("log"),resume));
    actions.firstElementChild.classList.add("quest-next-step");
    const {opener,dialog}=makePracticeDialog(el,lang,step.title,device=>guideFor(step,device));
    actions.append(opener);
    if (step.fileName) actions.append(workFile(step,draft));
    host.append(actions,dialog);
    if (!profile.snapshot().persistent) host.append(el("p",{class:"quest-save-state"},t("volatile")));
    const links = el("details",{class:"quest-lesson-tools"},el("summary",{},t("tools")),
      button(t("log"),() => {auxiliary="log";draw(true);},"quest-text-link"));
    host.append(links);
  }
  function showTransfer() {
    const feedback=writeText(review.feedback);
    feedback.classList.add("quest-feedback");
    feedback.dataset.ok="true";
    consolePanel.append(title(t("okay")),feedback);
    transferControls(consolePanel);
  }
  function framePlayer(output) {
    const lines=output.split("\n");
    const reel=el("span",{class:"quest-signal-reel"},lines.map(line=>el("span",{},line)));
    reel.style.setProperty("--frame-steps",String(lines.length-1));
    reel.style.setProperty("--play-time",QUEST_FRAME_MS*(lines.length-1)+"ms");
    return el("div",{class:"quest-output quest-signal-player",dir:"ltr","aria-hidden":"true"},reel);
  }
  function showWorkstation() {
    const {step}=entry();
    const cue=questCue(step.id,lang);
    shell.enter(step.id);
    let transfer, editor;
    if(station===3) {
      transfer=el("div",{class:"linux-transfer-actions"});
      transferControls(transfer);
    }
    if(station===1 && step.kind==="typing") editor=exerciseForm().form;
    const intro=step.id==="bash-location"?t("terminalIntro"):step.id==="bash-list"?t("listingIntro"):guideFor(step)?.why;
    const receipt=step.id==="bash-location"?t("nextListing"):step.id==="bash-list"?t("listingResult"):review?.feedback;
    consolePanel.append(linuxWorkstation({
      el,lang,step,session:shell,phase:station,editor,transfer,draft,writeText,reviewOutput:review?.output,
      heading:[step.title,step.startLabel,cue.question,t("okay")][station],
      instruction:[intro,cue.instruction,"",receipt][station] ?? "",
      choices:reviewChoices(cue), tools:station===1 ? lessonTools(step) : null,
      evidence:station===2 && step.id==="bash-frames" ? framePlayer(review.output) : null,
      onDraft:value=>{draft=value;},
      onEnter:()=>lookAt(1),
      onSubmit(command, result) {
        draft=command;
        const checked=checkQuestStep(step,command);
        if(checked.ok && result.ok && result.meetsGoal) {
          review={...checked,output:result.output}; lookAt(2); return;
        }
        if(shell.cwd!==shell.locationFor(step.id)) return t("shellLocation")+" cd "+shell.locationFor(step.id);
        return result.ok ? t("shellTry") : cue.instruction;
      },
      onReview:value=>value===cue.correct && acceptReading(),
      onHardware:()=>openExterior(false)
    }));
  }
  function openExterior(boot) {
    const host=el("div",{class:"quest-computer-hardware"});
    const active=doc.activeElement;
    const room=consolePanel.closest(".quest-room");
    const underlying=Array.from(room.children).filter(node=>!node.inert);
    underlying.forEach(node=>{node.inert=true;});
    room.append(host);
    const state=boot?bootState:{...inspectionState};
    function close() {
      exteriorView?.destroy();exteriorView=null;
      if(active?.isConnected)active.focus({preventScroll:true});
    }
    const mounted=mountComputerExterior(host,{lang,state,mode:boot?"boot":"inspect",
      onClose:()=>{
        close();
        if(boot) {lookAt(0);return;}
        inspectionState={...state};
        if(!state.powered || !state.display || !state.keyboard) {
          doc.defaultView.location.hash=returnToStation?"#atlas/station/"+encodeURIComponent(returnToStation):"#course";
        }
      },
      onEnter:outcome=>{
        if(!outcome.power || !outcome.powered || !outcome.display || !outcome.keyboard)return;
        if(!boot) {inspectionState={...state}; close();return;}
        draft=outcome.bootSequence;
        const checked=checkQuestStep(entry().step,draft);
        if(checked.ok) {review=checked;close();lookAt(2);}
      }
    });
    exteriorView={destroy(){
      mounted.destroy();host.remove();underlying.forEach(node=>{node.inert=false;});
    }};
  }
  function nativeDownloads() {
    const files = track === "bash" ? ["werkstatt.sh","animation.sh"] : ["animation.sh"];
    const location = name => new URL("../ath/quest/" + name, import.meta.url).href;
    return el("details", {class:"quest-native"}, el("summary",{},t("native")), el("div",{class:"quest-actions"},
      files.map(name => learningFileLink(el("a", {href:location(name),download:name,class:"quest-button"}, "↓ " + name))),
      learningFileLink(link(t("guide"), location("README.md"), "quest-text-link"))));
  }
  function showLog() {
    const records = progress().answers;
    const done = records.length === schedule.length;
    consolePanel.append(title(t(done ? "finish" : "log")),
      el("p",{class:"quest-progress"},format(records.length) + " / " + format(schedule.length) + " · " + t("completed")));
    if (entry()) consolePanel.append(primary(t("continue"),returnToExercise),
      button(t("material"),() => {auxiliary="material";draw(true);},"quest-text-link"));
    if (done) consolePanel.append(el("p",{},t("finished")));
    if (records.length) consolePanel.append(button(t("export"),exportLog,"quest-button" + (done ? " quest-primary" : "")));
    if (records.length) {
      const log = el("div",{class:"quest-log"});
      for (const [i, record] of records.entries()) {
        const {step} = schedule[i];
        const entry = el("details",{class:"quest-log-entry"},el("summary",{},step.title),
          el("pre",{dir:"auto",class:"quest-output"},describeAnswer(step, record.answer,format)));
        entry.append(...lessonPractice(el,step.id,lang,step.title));
        if (step.fileName) entry.append(workFile(step, record.answer));
        log.append(entry);
      }
      consolePanel.append(log);
      const visited = new Set(schedule.slice(0,records.length).map(({stage}) => stage));
      const reading = el("details",{class:"quest-native"},el("summary",{},t("archive")));
      for (const stage of visited) {
        if (stage.lessonIds?.length) reading.append(el("h2",{},stage.title),archiveLinks(stage));
      }
      if (reading.childElementCount > 1) consolePanel.append(reading);
    }
    if (tracksWithFiles.has(track)) consolePanel.append(nativeDownloads());
    if (track === "bash") consolePanel.append(el("div",{class:"quest-archive-links"},
      link(t("courseData"),"#course/files","quest-text-link"),
      link(courseText("title",lang) + " · " + t("observationCount"),"#course/beobachtung","quest-text-link")));
  }
  function draw(focus = false) {
    const current = entry();
    const positionText = current ? t("stage")+" "+format(current.stageIndex+1)+" / "+format(journeys.length)+" · "+t("step")+" "+format(current.withinStage+1)+" / "+format(current.stageSize) : t("finish");
    project(current && !auxiliary ? ["encounter","action","review","result"][station] : "summary",positionText);
    exteriorView?.destroy();exteriorView=null;
    consolePanel.replaceChildren();
    if (!current || auxiliary==="log") showLog();
    else if (auxiliary==="material") showMaterial();
    else {
      consolePanel.append(checkpointTrail(el,lang,station));
      setCheckpoint(consolePanel,station);
      if (shell) showWorkstation();
      else if (current.step.id==="computer-boot" && station===1) openExterior(true);
      else [showEncounter,showExercise,showReview,showTransfer][station]();
    }
    if (focus) {
      const target = consolePanel.querySelector("[data-lesson-focus]") ?? consolePanel.querySelector("h1");
      target?.focus({preventScroll:true});
    }
  }
  openCurrent(false);
  return () => {exteriorView?.destroy();dispose();};
}
