import { computerPractice } from "./catalog/praxis-computer.mjs";
import { otherPractice } from "./catalog/praxis-weitere.mjs";

const translations = {
  open:["Selbst ausprobieren","Try it yourself","جرّب بنفسك","Попробовать самому"],
  close:["Zurück zur Lektion","Back to the lesson","العودة إلى الدرس","Вернуться к уроку"],
  device:["Mein Gerät","My device","جهازي","Моё устройство"],
  choose:["Gerät wählen","Choose a device","اختر جهازاً","Выбрать устройство"],
  desktop:["Computer oder Laptop","Computer or laptop","حاسوب مكتبي أو محمول","Компьютер или ноутбук"],
  phone:["Telefon","Phone","هاتف","Телефон"],
  step:["Schritt","Step","الخطوة","Шаг"],
  next:["Weiter","Next","التالي","Дальше"],
  back:["Zurück","Back","السابق","Назад"],
  help:["Herstellerhilfe","Device help","دليل الشركة","Справка производителя"],
  pointer:["Zeiger","Pointer","المؤشر","Указатель"],
  brightness:["Helligkeit","Brightness","السطوع","Яркость"]
};
const names = {windows:"Windows 11",mac:"Mac",linux:"Linux · GNOME",android:"Android",iphone:"iPhone"};
const preferredDevice = new Map();

export function makePracticeDialog(el, lang, title, getGuide) {
  const pos = {de:0,en:1,ar:2,ru:3}[lang];
  const word = key => translations[key][pos];
  const button = (text, className) => el("button",{type:"button",class:className},text);
  const opener = button(word("open"),"practice-open");
  opener.setAttribute("aria-haspopup","dialog");
  const dialog = el("dialog",{class:"practice-dialog","aria-label":word("open")+" · "+title,lang,dir:lang === "ar" ? "rtl" : "ltr"});
  const exit = button(word("close"),"practice-close");
  exit.addEventListener("click",() => dialog.close());
  dialog.addEventListener("close",() => {if (opener.isConnected) opener.focus({preventScroll:true});});
  const body = el("div",{"aria-live":"polite","aria-atomic":"true",class:"practice-step"});
  const back = button(word("back"),"practice-back");
  const next = button(word("next"),"practice-next");
  const nav = el("div",{class:"practice-nav"},back,next);
  const sources = el("div",{class:"practice-sources"});
  let index = 0;
  let guide;
  function paint() {
    const total = guide.steps.length;
    body.replaceChildren();
    sources.replaceChildren();
    nav.hidden = !total;
    exit.hidden = total > 0 && index+1 === total;
    if (!total) return;
    const fmt = new Intl.NumberFormat(lang);
    body.append(el("small",{},word("step")+" "+fmt.format(index+1)+" / "+fmt.format(total)),
      el("p",{},guide.steps[index]));
    back.disabled = index === 0;
    next.textContent = index+1 === total ? word("close") : word("next");
    if (index+1 === total && guide.sources?.length) {
      const topics = guide.sourceTopics ?? [];
      for (const [i,url] of guide.sources.entries()) {
        const label = word("help") + (topics[i] ? " · "+word(topics[i]) : "");
        sources.append(el("a",{href:url,target:"_blank",rel:"noreferrer"},label));
      }
    }
  }
  back.addEventListener("click",() => {index--;paint();if (back.disabled) next.focus();});
  next.addEventListener("click",() => {
    if (index+1 === guide.steps.length) {dialog.close(); return;}
    index++;paint();
  });
  opener.addEventListener("click",() => {
    if (dialog.open) return;
    index = 0;
    guide = getGuide();
    const header = el("header",{},el("small",{},word("open")),el("h2",{},title));
    dialog.replaceChildren(header);
    if (guide.devices?.length) {
      const family = guide.devices.join(",");
      const select = el("select",{},el("option",{value:""},word("choose")),guide.devices.map(id =>
        el("option",{value:id},names[id] ?? word(id))));
      select.value = preferredDevice.get(family) ?? "";
      guide = getGuide(select.value);
      select.addEventListener("change",() => {
        preferredDevice.set(family,select.value);
        guide = getGuide(select.value); index=0; paint();
      });
      dialog.append(el("label",{class:"practice-platform"},word("device"),select));
    }
    dialog.append(body,nav,sources,exit);
    paint();
    dialog.showModal();
  });
  return {opener,dialog};
}

export function lessonPractice(el,id,lang,title) {
  const get = device => computerPractice(id,lang,device) ?? otherPractice(id,lang);
  const guide = get();
  if (!guide) return [];
  const {opener,dialog} = makePracticeDialog(el,lang,title,get);
  return [el("div",{class:"practice-context"},el("p",{},guide.why),opener),dialog];
}
