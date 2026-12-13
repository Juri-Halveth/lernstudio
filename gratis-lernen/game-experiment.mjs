import { gameCase } from "./game-cases.mjs";
import { gameDiagram } from "./game-diagram.mjs";
const ix={de:0,en:1,ar:2,ru:3};

// A question may require a particular measurement. The value is an input to
// the experiment, never the answer key. Untargeted comparisons need two states.
const targets={
  "lab-ath-01":3,"lab-system-essence-detector-01":199,"lab-genesis-state-lab-01":1,
  "lab-light-time-model-01":1,"lab-1001-doors-01":1000,"lab-exact-percent-kernel-01":2,
  "lab-fold-resolution-lab-01":5,"lab-endeck-merge":2,"lab-endeck-history":1,
  "lab-endeck-projection":6,"lab-endeck-shrink":6,"lab-eye-optics-and-prediction-01":2,
  "lab-banana-transition-field-01":3,"arrival-signal-order":2,"arrival-repeat-steps":3,
  "civic-1":30,"civic-2":13,"botany-2":19,"botany-3":2,
  "optics-1":3,"optics-2":3,"optics-3":2
};
export function gameExperiment(lessonId, q, lang) {
  return {...gameCase(q.id,ix[lang]??0),target:targets[q.id]};
}

export function gameSpecimen(lesson, question, lang, el) {
  const box=el("div",{class:"game-specimen",dir:"ltr"});
  box.append(gameDiagram(box.ownerDocument,question.id,0));
  return box;
}

export function gameWorkbench(lesson, question, lang, el, {value=0,onMove}={}) {
  const {id}=question;
  const {instruction,max,sample,target}=gameExperiment(lesson.id,question,lang);
  const local=(...labels)=>labels[ix[lang]??0];
  const output=el("output",{class:"game-readout",dir:"ltr"});
  const canvas=el("div",{class:"case-picture"});
  const adjust=el("div",{class:"game-adjust",dir:"ltr"});
  const selectors=[];
  let slider,less,more;
  const targetText={
    "lab-system-essence-detector-01":"[199]","lab-1001-doors-01":"1000",
    "lab-fold-resolution-lab-01":"5 ×","lab-light-time-model-01":"0.25",
    "lab-endeck-shrink":"t = 1","lab-endeck-projection":"t = 1",
    "civic-1":"30 / 40","civic-2":"A = 13","botany-2":"20","botany-3":"1 cm",
    "optics-1":"30°","optics-2":"x = 3"
  }[id];
  const goal={
    "lab-ath-01":"3","lab-light-time-model-01":"¼","lab-fold-resolution-lab-01":"5 ×",
    "lab-1001-doors-01":"0 … 1000","lab-endeck-merge":"t = ⅔","lab-banana-transition-field-01":"3",
    "civic-1":"30 / 40","civic-2":"A = 13","botany-2":"20","botany-3":"1 cm","optics-2":"x = 3",
    "arrival-repeat-steps":"■■■"
  }[id];
  const legend=el("legend",{},instruction,goal?el("bdi",{dir:"ltr"},"  ·  "+goal):null);
  function paint() {
    const [state,result]=sample(value);
    canvas.replaceChildren(gameDiagram(canvas.ownerDocument,id,value));
    output.replaceChildren(el("samp",{dir:"auto"},String(state)),el("strong",{dir:"auto"},String(result)));
    if(slider){
      slider.value=String(value);
      slider.setAttribute("aria-valuetext",String(state)+" · "+String(result));
      less.disabled=value===0;
      more.disabled=value===max;
    }
    for(const [index,b] of selectors){
      b.setAttribute("aria-pressed",String(index===value));
      if((id==="arrival-signal-order" || id==="optics-3") && index===2)b.disabled=value===0;
    }
  }
  function change(n) {
    if(!Number.isInteger(n) || n<0 || n>max || n===value)return;
    value=n;
    paint();
    onMove?.(value,target===undefined || target===value);
  }
  function select(index,label){
    const b=el("button",{type:"button","data-sample":index,click:()=>change(index)},label);
    selectors.push([index,b]);adjust.append(b);
  }
  if(max<=3){
    adjust.classList.add("case-options");
    const names={
      "arrival-signal-order":[local("Trennen","Disconnect","افصل","Отключить"),local("Verbinden","Connect","صِل","Соединить"),local("Senden","Send","أرسل","Послать")],
      "arrival-permission-check":["A","B"],"arrival-repeat-steps":["□","■","■■","■■■"],
      "lab-ath-01":["0","1","2","3"],"lab-endeck-observer-01":["0°","90°"],
      "lab-genesis-state-lab-01":["t = 0","t = 1","t = 2"],
      "lab-endeck-history":["t = 0","t = ½","t = 1"],
      "lab-endeck-merge":["0","⅓","⅔","1"],
      "lab-network-candidate-01":["z = 0","z = 1","z = 2","z = 3"],
      "lab-lucinet-script-lab-01":["e","e + ◌́"],
      "lab-banana-transition-field-01":["0","1","2","3"],
      "lab-binary-inquiry-loop-01":["B ?","B ✓"],"lab-focus-kernel-01":["B ?","B ✓"],
      "lab-document-issue-reference-verifier-01":["#7","#8"],
      "lab-bounded-knowledge-reuse-inventory-01":["A","B"],
      "lab-pixel-region-change-observer-01":["↑","↓"],
      "lab-three-actor-fork-01":["A · B","A · B · C"],
      "lab-lifecycle-echo-01":["A.txt","B.txt"],
      "botany-1":["1×","2×","3×"],"civic-3":["①","②"],"civic-4":["A","B","C"],
      "optics-3":["0","1×","2×"],
      "evidence-2":["v1","v2"],"evidence-3":["2","3"]
    }[id];
    for(let i=0;i<=max;i++)select(i,names?.[i]??String(sample(i)[0]));
  }else{
    slider=el("input",{type:"range",min:0,max,step:1,value,"aria-label":instruction,dir:"ltr"});
    slider.addEventListener("input",()=>change(Number(slider.value)));
    const step=(delta,label)=>el("button",{type:"button","aria-label":label,click:()=>change(value+delta)},delta<0?"−":"+");
    less=step(-1,local("Zurück","Back","السابق","Назад"));
    more=step(1,local("Weiter","Forward","التالي","Дальше"));
    adjust.append(less,slider,more);
    if(targetText)select(target,targetText);
  }
  paint();
  return el("fieldset",{class:"game-experiment"},legend,canvas,output,adjust);
}
