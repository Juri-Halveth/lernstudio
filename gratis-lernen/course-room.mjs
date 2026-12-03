import { COURSE_ID, COURSE_VERSION, COURSE_STAGES } from "./catalog/course.mjs";
import { courseText } from "./course-copy.mjs";
import { chapterPosition, mountChapter } from "./course-chapter.mjs";
import { mountObservationRoom } from "./observation-room.mjs";
import { learningFileLink } from "./offline.mjs";

const fileLimit = 128000;

function saveJSON(value, name) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], {type:"application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function isReadableChallenge(data) {
  return data?.schema === "halveth.exam.challenge.v1" && data.courseId === COURSE_ID &&
    data.courseVersion === COURSE_VERSION && COURSE_STAGES.some(stage => stage.id === data.stageId) &&
    typeof data.account === "string" && Array.isArray(data.questions) && data.questions.length > 0 &&
    data.questions.length <= 64 && data.questions.every(q =>
      typeof q?.id === "string" && /^[a-zA-Z0-9._-]{1,120}$/.test(q.id) &&
      ["de","en","ar","ru"].every(lang => typeof q.prompt?.[lang] === "string" && q.prompt[lang].trim().length)) &&
    new Set(data.questions.map(q => q.id)).size === data.questions.length;
}

export function mountCourse(container, {el, button, link, lang, profile, section, library, returnToStation, replayId}) {
  if (section !== "files" && section !== "chapter") return mountObservationRoom(container,{el,button,link,lang,profile,library,returnToStation,replayId});
  const files = section === "files";
  const t = key => courseText(key, lang);
  const status = el("p", {role:"status", class:"course-status"});
  const panel = el("section", {class:"course-panel"});
  const shelf = el("nav", {class:"course-nav"}, files
    ? link(t("resume"), "#course/beobachtung", "text-link") : link(t("more"), "#course/files", "text-link"));
  const home = el("div", {class:"course-page"}, panel, status, shelf);
  container.replaceChildren(home);

  function inputField(text, options = {}) {
    const input = el("input", {type:"text", required:"", maxlength:512, dir:"auto", autocomplete:"off", ...options});
    return {input, label:el("label", {class:"course-field"}, text, input)};
  }
  function focusHeading() {
    const h = panel.querySelector("h1");
    h.tabIndex = -1;
    h.focus({preventScroll:true});
  }
  function formButton(text) {
    return el("button", {type:"submit", class:"button primary"}, text);
  }
  function persistMessage(msg) {
    status.textContent = profile.snapshot().persistent ? msg : msg + " " + t("notPersistent");
  }
  function showExam(task) {
    const fields = task.questions.map(q => ({id:q.id, ...inputField(q.prompt[lang])}));
    const form = el("form", {}, fields.map(f => f.label), formButton(t("sendFile")));
    panel.replaceChildren(el("h1",{},t("preview")),
      el("p",{},t("forAccount")+" ",el("bdi",{},task.account)), form);
    form.addEventListener("submit", e => {
      e.preventDefault();
      const answers = Object.fromEntries(fields.map(f => [f.id,f.input.value]));
      saveJSON({schema:"halveth.exam.submission.v1", challenge:task, answers}, "halveth-exam-submission.json");
    });
    focusHeading();
  }
  if (section === "chapter") { mountChapter(panel,{el, button, link, lang, profile, t}); return; }
  const input = el("input", {type:"file", accept:".json,application/json"});
  const preview = el("div");
  let readGeneration = 0;
  input.addEventListener("change", async () => {
    const generation = ++readGeneration;
    const account = profile.snapshot();
    const file = input.files[0];
    status.textContent = "";
    preview.replaceChildren();
    if (!file) return;
    try {
      if (file.size > fileLimit) throw new Error();
      const raw = await file.text();
      const current = profile.snapshot();
      if (!home.isConnected || generation !== readGeneration || current.kind !== account.kind || current.identity.id !== account.identity.id) return;
      const data = JSON.parse(raw);
      if (data?.schema === "halveth.course.practice.v1") {
        profile.mergeCoursePractice(data);
        persistMessage(t("imported"));
      } else if (data?.schema === "lernstudio.learning-packet.v1") {
        profile.importProgress(raw);
        preview.append(el("h2", {}, data.title), el("p", {}, data.observation), el("p", {}, data.question));
        if (chapterPosition(data) >= 0) preview.append(link(t("chapter"), "#course/chapter", "button primary"));
        persistMessage(t("note"));
      } else if (isReadableChallenge(data)) showExam(data);
      else throw new Error();
    } catch { status.textContent = t("invalid"); }
    finally { if (generation === readGeneration) input.value = ""; }
  });
  panel.replaceChildren(el("h1", {}, t("exchange")),
    el("label", {class:"course-field"}, t("file"), input),
    button(t("practiceFile"), () => saveJSON(profile.coursePractice(),"halveth-course-practice.json"), "button simple"),
    el("p",{},learningFileLink(el("a",{href:new URL("../ath/kursanfang/leviathan-klasse.sh",import.meta.url).href,download:"leviathan-klasse.sh",class:"text-link"},t("native")))),preview);
  if (profile.legacyArchive().some(raw => chapterPosition(JSON.parse(raw)) >= 0))
    preview.append(link(t("chapter"), "#course/chapter", "text-link"));
}
