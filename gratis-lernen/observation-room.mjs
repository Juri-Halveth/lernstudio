import { COURSE_VERSION, COURSE_STAGES, checkCourseAnswer } from "./catalog/course.mjs";
import { courseText } from "./course-copy.mjs";
import { getJourneyStages, makeJourneySchedule } from "./catalog/quests.mjs";
import { courseReplay, mountQuestChamber } from "./quest-chamber.mjs";
import { observationModel } from "./quest-observation-models.mjs";
import { copyAttemptPreference, mountCopy } from "./campus-tools.mjs";

import { checkpointTrail, setCheckpoint } from "./lesson-checkpoints.mjs";
import { observationCues } from "./observation-cues.mjs";
import { lessonPractice } from "./lesson-practice.mjs";

const track = "beobachtung";
const copy = {
  tools:["Hilfe und Dateien","Help and files","المساعدة والملفات","Помощь и файлы"],
  material:["Ausprobieren","Explore","جرّب","Попробуй"],
  predict:["Was ist passiert?","What happened?","ماذا حدث؟","Что произошло?"],
  trace:["Am Beispiel nachprüfen","Check the example","تحقّق من المثال","Проверить на примере"],
  test:["Selbst lösen","Solve it","حلّ بنفسك","Реши сам"],
  earned:["Ergebnis","Result","النتيجة","Итог"],
  manual:["Antwort selbst eingeben","Type my answer","أدخل إجابتي بنفسي","Ввести ответ вручную"],
  own:["Deine Lösung","Your solution","حلّك","Твой ответ"],
  log:["Gelöste Aufgaben","Completed tasks","المهام المكتملة","Решённые задания"],
  compare:["Mit der Ausgabe vergleichen","Compare with the output","قارِن توقّعك بالناتج","Сравнить с результатом"],
  toTest:["Selbst eine Aufgabe lösen","Try a similar task","حلّ مسألة مشابهة بنفسك","Решить похожую задачу"],
  previous:["Beispiel noch einmal ansehen","Revisit the example","اعرض المثال مجددًا","Посмотреть пример ещё раз"],
  entries:["Gespeicherte Antworten ansehen","View saved answers","اعرض الإجابات المحفوظة","Посмотреть сохранённые ответы"],
  next:["Nächste Aufgabe","Next exercise","التمرين التالي","Следующее задание"],
  fly:["Zur nächsten Etappe fliegen","Fly to the next stage","انطلق إلى المرحلة التالية","Лететь к следующему этапу"],
  stageDone:["Etappe abgeschlossen","Stage complete","اكتملت المرحلة","Этап пройден"],
  finish:["Kursabschluss ansehen","View course completion","اعرض ملخّص إكمال الدورة","Посмотреть итоги курса"],
};
let currentCourseDraft;

export function mountObservationRoom(container,{el, button, link, lang, profile, library, returnToStation, replayId}) {
  const journeys = getJourneyStages(track, lang);
  const sequence = makeJourneySchedule(journeys, COURSE_STAGES, chapter => chapter.lessons);
  const lf = {de:0,en:1,ar:2,ru:3}[lang];
  const w = key => copy[key][lf];
  const t = key => courseText(key,lang);
  const local = text => typeof text === "string" ? text : text[lang];
  const format = new Intl.NumberFormat(lang).format;
  const names = [w("material"),w("predict"),w("test"),w("earned")];
  const progress = () => profile.coursePractice();
  const attemptPreference = copyAttemptPreference(container.ownerDocument,lang,true);
  const records = progress().answers;
  const replay = courseReplay({link,lang,track},records,"lessonId",replayId);
  if (replay.unavailable) {
    container.replaceChildren(el("h1",{tabindex:"-1"},replay.unavailableText),replay.back("button"));
    return;
  }
  let draft = replay.active ? null : currentCourseDraft;
  let index = replay.active ? replay.index : records.length;
  let station = index === sequence.length ? 3 : 0;
  let current = sequence[index];
  const {consolePanel:panel,lookAt,writeText,project,stageLesson,showSummary,dispose} = mountQuestChamber(container,{
    el,button,link,lang,track,returnToStation,replay,initialStation:station,
    onArrive:id => profile.markArrival(track,id),
    onLook:(next,focus) => { station=next; draw(focus); }
  });
  const primary = (label,fn) => button(label,fn,"quest-button quest-primary");
  function readDraft() {
    if (!current) return;
    const account = profile.snapshot();
    const key = [account.kind,account.identity.id,COURSE_VERSION,current.step.id].join("/");
    if (draft?.key !== key) draft = {key,prediction:"",answer:"",phase:"brief",invalid:false};
    if (!replay.active) currentCourseDraft = draft;
  }
  function openCurrent(launch) {
    if (!current) {showSummary(3); return;}
    readDraft();
    const lessonStation = {brief:0,predict:1,example:1,transfer:2}[draft.phase] ?? 0;
    const {step, journey, stageIndex, withinStage} = current;
    stageLesson({id:step.id, title:journey.title, index:stageIndex, stageId:journey.id,
      station:lessonStation, launch, resume:replay.active || withinStage > 0 || profile.hasArrived(track,journey.id)});
  }
  function next() {
    index = progress().answers.length;
    current = sequence[index];
    openCurrent(true);
  }
  function question(prompt,key,example) {
    const id = "observation-"+key;
    const input = el("input",{id,type:"text",class:"quest-editor",maxlength:512,required:"",dir:"auto",autocomplete:"off"});
    input.value = draft[key];
    input.addEventListener("input",() => {draft[key]=input.value; input.removeAttribute("aria-invalid");});
    return {input,field:el("div",{class:"observation-input"},el("label",{for:id},prompt),example,input)};
  }
  function help(prompt,key) {
    const tools = el("details",{class:"quest-lesson-tools"},el("summary",{},w("tools")));
    mountCopy(tools,{lang,goal:t(current.step.id),attemptPreference,
      getContext:()=>({task:prompt,attempt:draft[key]})});
    tools.querySelector(".context-copy").append(attemptPreference.label);
    if (index > 0 && !replay.active) tools.append(button(w("entries"),() => lookAt(3),"quest-text-link"));
    panel.append(tools);
  }
  function form(field,label,submit) {
    const action = el("form",{class:"quest-action"},field,
      el("button",{type:"submit",class:"quest-button quest-primary"},label));
    action.addEventListener("submit",event => {event.preventDefault();submit();});
    return action;
  }
  function material() {
    const advance = primary(w("predict"),() => {
      if (!draft.explored) return;
      draft.phase="predict";
      lookAt(1);
    });
    const instrument=bench(false,undefined,ready=>{
      draft.explored=ready;
      advance.hidden=advance.disabled=!ready;
    });
    panel.append(writeText(observationCues(current.step.id,lang).explore),instrument,advance);
  }
  function bench(transfer,onRecord,onExplore) {
    const key = transfer ? "transferExperiment" : "exampleExperiment";
    return observationModel({el,lang,lessonId:current.step.id,transfer,state:draft[key]??={},onRecord,onExplore});
  }
  function prediction() {
    const {step:lesson} = current;
    const prompt = local(lesson.prediction);
    const example = el("pre",{class:"quest-scene",dir:"ltr","aria-label":t(lesson.operationKind === "bash" ? "bashExample" : "modelExample")},lesson.operation);
    // The source forecast is optional. Only the transfer checks a new answer.
    const extra=el("details",{class:"observation-source"},el("summary",{},w("trace")));
    const {input,field} = question(prompt,"prediction",example);
    const output=el("div",{class:"observation-comparison",role:"status"});
    extra.append(form(field,w("compare"),()=>{
      if (!input.value.trim()) {input.focus();return;}
      output.replaceChildren(el("samp",{class:"quest-output",dir:"auto"},lesson.output),
        el("p",{},local(lesson.explanation)));
    }),output);
    panel.append(writeText(observationCues(lesson.id,lang).insight),
      primary(w("toTest"),()=>{draft.phase="transfer";lookAt(2);}),extra);
    help(local(lesson.situation)+" "+prompt,"prediction");
  }
  function test() {
    const {step:lesson} = current;
    const prompt = observationCues(lesson.id,lang).transfer;
    const command=lesson.id==="stage-01-a";
    const {input,field}=question(command?t("answer"):local(lesson.transfer.prompt),"answer");
    const status=el("p",{role:"status",class:"quest-feedback","data-ok":"false"});
    function check(answer) {
      draft.answer=answer;
      if (/[\u0000-\u001f\u007f-\u009f]/u.test(answer) || !checkCourseAnswer(lesson.id,answer)) {
        draft.invalid=true;status.textContent=local(lesson.transfer.hint);
        if (input.isConnected && !input.closest("details:not([open])")) {
          input.setAttribute("aria-invalid","true");input.focus();
        }
        return;
      }
      if (!replay.active) {
        const packet=progress();
        if (packet.answers.length!==index) {next();return;}
        profile.mergeCoursePractice({...packet,answers:[...packet.answers,{lessonId:lesson.id,answer}]});
      }
      draft.phase="solved";draft.invalid=false;lookAt(3);
    }
    const manual=form(field,t("check"),()=>check(input.value));
    if (draft.invalid) {status.textContent=local(lesson.transfer.hint);input.setAttribute("aria-invalid","true");}
    panel.append(writeText(prompt));
    if (command) {
      input.dir="ltr";
      panel.append(el("code",{class:"observation-template",dir:"ltr"},"printf '…\\n'"),manual);
    } else {
      const instrument=bench(true,value=>{input.value=String(value);check(input.value);});
      instrument.addEventListener("click",event=>{
        if(event.target.closest(".obs-record"))return;
        draft.invalid=false;status.textContent="";input.removeAttribute("aria-invalid");
      },true);
      instrument.addEventListener("input",()=>{
        draft.invalid=false;status.textContent="";input.removeAttribute("aria-invalid");
      });
      panel.append(instrument,el("details",{class:"observation-manual"},el("summary",{},w("manual")),manual));
    }
    panel.append(status,button(w("previous"),()=>{draft.phase="predict";lookAt(1);},"quest-text-link quest-revisit"));
    help(local(lesson.situation)+" "+prompt,"answer");
  }
  function transferReason(step) {
    return el("p",{class:"observation-solution"},observationCues(step.id,lang).solution);
  }
  function log() {
    if (replay.active && draft.phase==="solved") {
      panel.append(el("p",{role:"status"},replay.success),el("samp",{class:"quest-output",dir:"auto"},draft.answer),
        transferReason(current.step),replay.back("quest-button quest-primary"));
      return;
    }
    const packet=progress();
    if (!current) panel.append(el("p",{},t("finish")));
    else if (draft.phase === "solved") {
      const {step:lesson,stage,journey}=current;
      const upcoming = sequence[index+1];
      const stageDone = !upcoming || upcoming.journey !== journey;
      panel.append(el("p",{class:"quest-save-state",role:"status"},t("saved")+(profile.snapshot().persistent ? "" : " "+t("notPersistent"))),
        el("div",{class:"observation-earned"},el("span",{"aria-hidden":"true"},"✓"),el("div",{},el("small",{},w("own")),
          el("samp",{dir:"auto"},packet.answers[index].answer))));
      panel.append(transferReason(lesson));
      if (stageDone) panel.append(el("p",{class:"quest-stage-complete"},w("stageDone")+" · "+journey.title));
      panel.append(primary(w(upcoming ? (stageDone ? "fly" : "next") : "finish"),next),replay.again(lesson.id));
      const resources = el("details",{class:"quest-lesson-tools"},el("summary",{},w("tools")));
      if (stage.id === "stage-04") resources.append(link(t("lab"),
        "https://juri-halveth.github.io/halveth-forschungslabor/faltgrenze/","quest-text-link"));
      const source = stage.sourceRefs.map(ref=>library.find(item=>item.id===ref.anchor)).find(Boolean);
      if (source) resources.append(link(local(source.title),"#read/"+encodeURIComponent(source.id),"quest-text-link"));
      resources.append(...lessonPractice(el,lesson.id,lang,local(lesson.title)),
        el("p",{},local(lesson.connection)));
      addRecords(resources,packet);
      panel.append(resources);
      return;
    } else panel.append(primary(t("resume"),() => lookAt({brief:0,predict:1,example:1,transfer:2}[draft.phase])));
    addRecords(panel,packet);
  }
  function addRecords(host,packet) {
    if (packet.answers.length) host.append(el("details",{class:"quest-log-entry",open:current && draft.phase!=="solved" ? "" : null},el("summary",{},w("entries")+" · "+format(packet.answers.length)),
      el("ol",{},packet.answers.map((record,i) => {
        const step = sequence[i].step;
        return el("li",{},t(step.id)+" · ",el("bdi",{},record.answer)," ",replay.again(step.id),...lessonPractice(el,step.id,lang,local(step.title)));
      }))));
    host.append(link(t("more"),"#course/files","quest-text-link"));
    host.append(el("fieldset",{class:"quest-copy-preference"},
      el("legend",{},attemptPreference.heading),attemptPreference.label));
  }
  function draw(focus=false) {
    const position = current ? t("stage")+" "+format(current.stageIndex+1)+" / "+format(journeys.length)+
      " · "+t("lesson")+" "+format(current.withinStage+1)+" / "+format(current.stageSize) : format(sequence.length)+" / "+format(sequence.length);
    const phase = current ? draft.phase : "result";
    project(phase,position);
    const reviewing = station === 3 && current && phase !== "solved";
    const checkpoint={brief:0,predict:1,example:1,transfer:2,solved:3}[phase];
    panel.replaceChildren(el("p",{class:"quest-eyebrow"},reviewing ? t("title") : position),
      el("h1",{tabindex:"-1",class:"quest-title"},reviewing ? w("log") : current ? t(current.step.id) : t("title")));
    if (current && !reviewing) panel.append(checkpointTrail(el,lang,checkpoint,names));
    else panel.removeAttribute("data-checkpoint");
    [material,prediction,test,log][station]();
    if (current && !reviewing) {
      panel.querySelector(".observation-bench,.quest-narration,.observation-comparison,.quest-action,.observation-earned")?.setAttribute("data-checkpoint-surface","");
      setCheckpoint(panel,checkpoint);
    }
    if (focus) panel.querySelector("h1").focus({preventScroll:true});
  }
  openCurrent(false);
  return dispose;
}
