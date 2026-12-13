import { gameCase } from "./game-cases.mjs";
const ix={de:0,en:1,ar:2,ru:3};

export function gameExperiment(lessonId, q, lang) {
  return gameCase(q.id, ix[lang]??0);
}

export function gameSpecimen(lesson, question, lang, el) {
  const experiment=gameExperiment(lesson.id,question,lang);
  return el("div",{class:"game-specimen",dir:"ltr"},
    el("samp",{dir:"auto"},String(experiment.sample(0)[0])));
}

export function gameWorkbench(lesson, question, lang, el, {value=0,onMove}={}) {
  const experiment=gameExperiment(lesson.id,question,lang);
  const control=el("input",{type:"range",min:0,max:experiment.max,step:1,value,"aria-label":experiment.instruction,dir:"ltr"});
  const output=el("output",{class:"game-readout",dir:"ltr"});
  const legend=el("legend",{},experiment.instruction);
  const words=[["Zurück","Back","السابق","Назад"],["Weiter","Forward","التالي","Дальше"]];
  const language=ix[lang]??0;
  const left=el("button",{type:"button","aria-label":words[0][language],dir:"ltr",click:()=>move(-1)},"−");
  const right=el("button",{type:"button","aria-label":words[1][language],dir:"ltr",click:()=>move(1)},"+");
  function paint() {
    const n=Number(control.value), [state,result]=experiment.sample(n);
    output.replaceChildren(el("samp",{dir:"auto"},String(state)),el("strong",{dir:"auto"},String(result)));
    left.disabled=n===0;
    right.disabled=n===experiment.max;
    control.setAttribute("aria-valuetext",String(state)+" · "+String(result));
  }
  function change() {
    paint();
    onMove?.(Number(control.value));
  }
  function move(amount) {
    control.value=String(Number(control.value)+amount);
    change();
  }
  control.addEventListener("input",change);
  paint();
  return el("fieldset",{class:"game-experiment"},legend,output,el("div",{class:"game-adjust",dir:"ltr"},left,control,right));
}
