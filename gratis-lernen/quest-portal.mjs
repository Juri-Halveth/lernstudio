import { getQuestCampaign, QUEST_TRACK_IDS } from "./catalog/quests.mjs";

const copy = {
  de:{choose:"Was möchtest du lernen?",resume:"Weiterlernen",complete:"Abgeschlossen"},
  en:{choose:"What would you like to learn?",resume:"Resume",complete:"Completed"},
  ar:{choose:"ماذا تريد أن تتعلّم؟",resume:"تابع التعلّم",complete:"مكتمل"},
  ru:{choose:"Чему ты хочешь научиться?",resume:"Продолжить",complete:"Курс пройден"}
};

export function mountQuestPortal(host,{el,lang,profile}) {
  const words = copy[lang];
  const routes = el("nav",{class:"station-routes","aria-labelledby":"quest-portal-title"});
  const format = new Intl.NumberFormat(lang).format;
  for (const id of QUEST_TRACK_IDS) {
    const course = getQuestCampaign(id,lang);
    const total = course.stages.reduce((count,stage) => count + stage.steps.length,0);
    const done = profile.questProgress(id).answers.length;
    const goalId = "course-goal-" + id;
    const progressId = "course-progress-" + id;
    const progress = done ? el("small",{class:"station-progress",id:progressId},
      done === total ? words.complete : words.resume+" · "+format(done)+" / "+format(total)) : null;
    routes.append(el("a",{class:"quest-route",href:"#course/"+id,"data-track":id,
      "aria-labelledby":"course-name-"+id,"aria-describedby":done ? goalId+" "+progressId : goalId},
      el("span",{class:"course-route-copy"},
        el("strong",{class:"station-name",id:"course-name-"+id},course.title),
        el("span",{class:"station-caption",id:goalId},course.outcome),progress),
      el("span",{class:"course-route-arrow","aria-hidden":"true"},lang==="ar"?"←":"→")));
  }
  host.replaceChildren(el("section",{class:"quest-portal",dir:lang==="ar"?"rtl":"ltr"},
    el("div",{class:"course-selector"},
      el("h1",{id:"quest-portal-title"},words.choose),routes)));
}
