import {compileFormula,formulaLimit} from "./plot-formula.mjs";
import {plotCopy} from "./plot-copy.mjs";

const shapes=["up-wide","up-narrow","down-wide","down-narrow"];
const decimal = value => {
  if(typeof value !== "string" || value.length > 24) return NaN;
  const normalized=value.trim().replace(/[\u0660-\u0669]/gu,c=>String(c.charCodeAt(0)-0x660))
    .replace(/[\u06f0-\u06f9]/gu,c=>String(c.charCodeAt(0)-0x6f0))
    .replace(/[−﹣]/gu,"-").replace(/[,\u066b]/gu,".");
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/u.test(normalized)?Number(normalized):NaN;
};
const onlyA=proof=>proof?.values && Object.keys(proof.values).length===1 && Object.hasOwn(proof.values,"a");
export function passedParabolaOriginal(proof){
  return Boolean(onlyA(proof) && proof.values.a===2);
}
export function passedParabolaTransfer(proof){
  return Boolean(onlyA(proof) && proof.values.a===-1.5 && decimal(proof.answer)===-13.5 && proof.shape==="down-narrow");
}
function allowedValue(param,value){
  if(!Number.isFinite(value)||value<param.min||value>param.max)return false;
  const steps=(value-param.min)/param.step;
  return Math.abs(steps-Math.round(steps))<1e-8;
}
export function passedGoal(spec,proof){
  if(!spec.challenge || !proof?.values) return false;
  const params=spec.params||[];
  if(Object.keys(proof.values).length!==params.length || !params.every(p=>allowedValue(p,proof.values[p.name])))return false;
  return Object.entries(spec.challenge.target).every(([name,target])=>Math.abs(proof.values[name]-target)<=spec.challenge.tol+1e-12);
}
function tickValues(low,high,count){
  const ideal=(high-low)/count,unit=10**Math.floor(Math.log10(ideal));
  const size=[1,2,5,10].find(n=>n*unit>=ideal)*unit;
  const ticks=[];
  for(let n=Math.ceil(low/size);n<=Math.floor(high/size);n++)ticks.push(n*size);
  return ticks;
}
const formatValue=n=>Number(n.toPrecision(6)).toString().replace("-","−");
function curves(calculate,view,steps){
  if(!calculate)return {path:"",roots:[],flat:false};
  const {xmin,xmax,ymin,ymax}=view;
  const span=ymax-ymin;
  const points=[],roots=[];
  let previous,pen=false,allZero=true;
  const addRoot=x=>{
    if(!roots.length || Math.abs(roots.at(-1)-x)>(xmax-xmin)/steps*1.1)roots.push(x);
  };
  for(let i=0;i<=steps;i++){
    const x=xmin+(xmax-xmin)*i/steps, y=calculate(x);
    if(!Number.isFinite(y)||y!==0)allZero=false;
    if(Number.isFinite(y)){
      if(y===0)addRoot(x);
      else if(previous && previous.y*y<0 && Math.abs(y-previous.y)<2*span){
        let left=previous.x,right=x;
        for(let j=0;j<35;j++){
          const mid=(left+right)/2;
          const val=calculate(mid);
          if(!Number.isFinite(val))break;
          if(val*previous.y<=0) right=mid;
          else left=mid;
        }
        const root=(left+right)/2;
        if(Math.abs(calculate(root))<Math.min(1e-6,span*1e-7))addRoot(root);
      }
    }
    const visible=Number.isFinite(y) && y>=ymin-span && y<=ymax+span;
    if(visible){
      const jump=previous && Math.abs(y-previous.y)>span*2;
      points.push((pen&&!jump?"L":"M")+(i*600/steps).toFixed(2)+" "+((ymax-y)*280/span).toFixed(2));
    }
    previous=Number.isFinite(y)?{x,y}:null;
    pen=visible;
  }
  return {path:points.join(" "),roots:allZero?[]:roots,flat:allZero};
}

// The host owns per-block persistence. Keep all event handlers within the mounted section.
export function mountPlot(container,spec,{lang="de",read=()=>null,write=()=>{},onStatus=()=>{}}={}){
  const doc=container.ownerDocument;
  const {text:T,label:labelText,goal}=plotCopy(lang);
  const el=(name,attrs={},...children)=>{
    const node=doc.createElement(name);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    node.append(...children);
    return node;
  };
  const svgEl=(name,attrs={},value)=>{
    const node=doc.createElementNS("http://www.w3.org/2000/svg",name);
    for(const [key,val] of Object.entries(attrs))node.setAttribute(key,String(val));
    if(value!==undefined)node.textContent=value;
    return node;
  };
  const button=(title,fn)=>{
    const b=el("button",{type:"button"},title);
    b.addEventListener("click",fn);
    return b;
  };
  const transfer=spec.transfer==="parabola-stretch-sign";
  const firstPrediction=!transfer&&spec.lesson==="matheanfassen-1-2";
  const assessed=Boolean(spec.challenge||transfer);
  const params=spec.params||[];
  const saved=read()||{};
  const values=Object.fromEntries(params.map(p=>[p.name,allowedValue(p,saved.values?.[p.name])?saved.values[p.name]:p.value]));
  const state={values,zoom:Number.isInteger(saved.zoom)&&Math.abs(saved.zoom)<=4?saved.zoom:0};
  if(spec.editable)state.formula=typeof saved.formula==="string"&&saved.formula.length<=formulaLimit?saved.formula:spec.fn;
  if(transfer){
    state.answer=typeof saved.answer==="string"&&saved.answer.length<=24?saved.answer:"";
    state.shape=shapes.includes(saved.shape)?saved.shape:"";
  }
  const verified=proof=>transfer?passedParabolaTransfer(proof):passedGoal(spec,proof);
  if(verified(saved.proof))state.proof=structuredClone(saved.proof);
  if(firstPrediction){
    if(shapes.includes(saved.prediction)){
      state.prediction=saved.prediction;
      if(saved.predictionTested===true)state.predictionTested=true;
    }else if(saved.prediction==="skipped"||values.a!==1||state.proof)state.prediction="skipped";
  }
  const scope={...values,x:0};
  const save=()=>write(structuredClone(state));
  const section=el("section",{class:"plot-desk","data-plot":spec.id,"aria-label":T(transfer?"transfer":"title")});
  const changed=(kind,parameter)=>section.dispatchEvent(new doc.defaultView.CustomEvent("reading-plot-change",{
    bubbles:true,detail:{kind,parameter},
  }));
  if(transfer)section.classList.add("plot-transfer");
  container.append(section);
  const task=()=>transfer?T("task"):spec.challenge?goal(spec):T("explore");
  const heading=el("h2",{},T(transfer?"transfer":"title"));
  function mathText(value){
    if(lang!=="ar")return [value];
    // Isolate each mathematical expression in bidirectional Arabic prose.
    const math=/(P\(2, −6\)|f\(−3\)|y = [a-z²·]+|[−+]?\d+(?:\.\d+)? × \d+ = −\d+(?:\.\d+)?|(?:4a|[a-z]) = [−+]?\d+(?:\.\d+)?|[−+]?\d+(?:\.\d+)?[²³ⁿ]?|\|a\||[a-zA-Z][²³ⁿ]?)/gu;
    return value.split(math).map((part,i)=>i%2?el("bdi",{dir:"ltr",class:"plot-math"},part):part);
  }
  section.append(heading);
  if(assessed)section.append(el("p",{class:"plot-instruction"},...mathText(task())));
  let updatePrediction;
  if(firstPrediction){
    const select=el("select",{"data-prediction":"a"},el("option",{value:""},T("select")),
      ...shapes.map(key=>el("option",{value:key},T(key))));
    const result=el("p",{role:"status"});
    const record=button(T("savePrediction"),()=>{
      if(state.prediction||!shapes.includes(select.value))return;
      state.prediction=select.value;updatePrediction();save();
    });
    const panel=el("div",{class:"plot-prediction"},el("label",{},el("span",{},...mathText(T("predict"))),select),record,result);
    section.append(panel);
    updatePrediction=()=>{
      panel.hidden=state.prediction==="skipped";
      select.disabled=Boolean(state.prediction);
      select.value=state.prediction||"";
      record.disabled=true;record.hidden=Boolean(state.prediction);
      const observed=state.prediction==="down-narrow"?"predictionMatched":"predictionDiffers";
      result.replaceChildren(...(state.prediction?mathText(T(state.predictionTested?observed:"comparePrediction")):[]));
    };
    select.addEventListener("change",()=>{
      record.disabled=Boolean(state.prediction)||!shapes.includes(select.value);
    });
    updatePrediction();
  }
  const formulaError=el("p",{class:"plot-error",role:"status"});
  let calc=null;
  function compilePrimary(){
    try{
      calc=compileFormula(spec.editable?state.formula:spec.fn,params.map(p=>p.name));
      formulaError.textContent="";
    }catch{
      calc=null;
      formulaError.textContent=T("invalid");
    }
  }
  compilePrimary();
  const secondary=spec.fn2?compileFormula(spec.fn2,params.map(p=>p.name)):null;
  if(spec.editable){
    const input=el("input",{type:"text",dir:"ltr",maxlength:String(formulaLimit),spellcheck:"false",autocomplete:"off"});
    input.value=state.formula;
    input.addEventListener("input",()=>{
      if (state.formula===input.value) return;
      const before=plottedResult();
      state.formula=input.value;compilePrimary();input.setAttribute("aria-invalid",String(!calc));render();save();
      if(calc && before!==plottedResult()) changed("formula");
    });
    input.setAttribute("aria-invalid",String(!calc));
    section.append(el("label",{class:"plot-formula"},T("fn"),input),formulaError);
  }else if(!spec.fn2){
    section.append(el("code",{class:"plot-legend",dir:"ltr"},"y = "+spec.fn));
  }
  const graph=svgEl("svg",{class:"plot-graph",viewBox:"0 0 600 280",tabindex:0,role:"img","aria-label":T("graph"),direction:"ltr"});
  section.append(graph);
  if(spec.fn2){
    section.append(el("div",{class:"plot-keys"},
      el("span",{class:"plot-key-f"},labelText(spec.label1||spec.fn)),
      el("span",{class:"plot-key-g"},labelText(spec.label2||spec.fn2))));
  }
  const zeros=el("p",{class:"plot-roots"});
  const pan=state.pan={x:0,y:0};
  for(const axis of ["x","y"]){
    if(Number.isFinite(saved.pan?.[axis])&&Math.abs(saved.pan[axis])<=20)pan[axis]=saved.pan[axis];
  }
  function zoomBy(n){
    const zoom=Math.max(-4,Math.min(4,state.zoom+n));
    if(zoom===state.zoom) return;
    state.zoom=zoom;render();save();changed("zoom");
  }
  const zoomIn=button(T("zoomIn"),()=>zoomBy(1)),zoomOut=button(T("zoomOut"),()=>zoomBy(-1));
  function reset(){
    state.zoom=0;pan.x=0;pan.y=0;render();save();
  }
  section.append(el("div",{class:"plot-navigation"},zoomIn,zoomOut,button(T("reset"),reset)),zeros);
  if(params.length){
    const field=el("div",{class:"plot-sliders"});
    for(const p of params){
      const id=el("span",{},labelText(p.label));
      const output=el("output",{dir:"ltr","aria-hidden":"true"},formatValue(values[p.name]));
      const slider=el("input",{type:"range",dir:"ltr",min:p.min,max:p.max,step:p.step,"aria-label":labelText(p.label),"data-param":p.name});
      slider.value=String(values[p.name]);
      slider.addEventListener("input",()=>{
        const value=slider.valueAsNumber;
        if(!allowedValue(p,value)||values[p.name]===value)return;
        const before=plottedResult();
        scope[p.name]=values[p.name]=value;output.textContent=formatValue(value);
        if(firstPrediction){
          state.prediction??="skipped";
          if(shapes.includes(state.prediction)&&value===-2)state.predictionTested=true;
          updatePrediction();
        }
        render();
        if(before!==plottedResult()) changed("parameter",p.name);
        if(spec.challenge&&passedGoal(spec,{values}))check();
        else save();
      });
      field.append(el("label",{class:"plot-slider"},id,slider,output));
    }
    section.append(field);
  }
  const table=el("table",{class:"plot-table",dir:"ltr"});
  function plottedResult(){
    return JSON.stringify([table.textContent,zeros.textContent,...Array.from(
      graph.querySelectorAll(".plot-curve"),curve=>curve.getAttribute("d")
    )]);
  }
  const details=el("details",{class:"plot-values"},el("summary",{},T("table")),table);
  if(spec.table || transfer)details.open=true;
  section.append(details);
  const feedback=el("p",{class:"plot-feedback",role:"status"});
  function check(){
    const attempt={values:{...values}};
    if(transfer)Object.assign(attempt,{answer:state.answer,shape:state.shape});
    const ok=verified(attempt);
    if(ok)state.proof=attempt;
    const hint=values.a!==-1.5?"hintA":decimal(state.answer)!==-13.5?"hintY":"hintShape";
    feedback.replaceChildren(...mathText(ok?(transfer?T("transferDone"):goal(spec,true)):(transfer?T(hint):T("wrongGoal"))));
    feedback.dataset.result=ok?"correct":"retry";
    save();onStatus(Boolean(state.proof));
  }
  if(transfer){
    const answer=el("input",{type:"text",dir:"ltr",maxlength:24,autocomplete:"off","data-transfer-answer":"y"});
    answer.value=state.answer;
    answer.addEventListener("input",()=>{state.answer=answer.value;save();});
    const shape=el("select",{"data-transfer-answer":"shape"},el("option",{value:""},T("select")),
      ...shapes.map(key=>el("option",{value:key},T(key))));
    shape.value=state.shape;
    shape.addEventListener("change",()=>{state.shape=shape.value;save();});
    section.append(el("div",{class:"plot-response"},
      el("label",{},el("bdi",{dir:"ltr"},"f(−3) ="),answer),el("label",{},T("shape"),shape)));
  }
  if(assessed)section.append(button(T(transfer?"check":"goalCheck"),check),feedback);
  if(state.proof){
    feedback.replaceChildren(...mathText(transfer?T("transferDone"):goal(spec,true)));
    feedback.dataset.result="correct";
  }
  const base=spec.view;
  function bounds(){
    const factor=1.5**(-state.zoom);
    const interval=(low,high,offset)=>{
      const half=(high-low)/2,mid=low+half+offset*(high-low);
      return [mid-factor*half,mid+factor*half];
    };
    const [xmin,xmax]=interval(base.xmin,base.xmax,pan.x);
    const [ymin,ymax]=interval(base.ymin,base.ymax,pan.y);
    return {xmin,xmax,ymin,ymax};
  }
  function panBy(x,y){
    const clamp=n=>Math.max(-20,Math.min(n,20));
    const factor=1.5**(-state.zoom);
    pan.x=clamp(pan.x+x*factor);
    pan.y=clamp(pan.y+y*factor);
    render();
  }
  graph.addEventListener("keydown",event=>{
    const moves={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowDown:[0,-.12],ArrowUp:[0,.12]};
    if(Object.hasOwn(moves,event.key)){event.preventDefault();panBy(...moves[event.key]);save();}
    if(event.key==="Home"){event.preventDefault();reset();}
  });
  let drag=null;
  graph.addEventListener("pointerdown",e=>{
    if(e.button!==0||drag)return;
    graph.setPointerCapture?.(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  graph.addEventListener("pointermove",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const rect=graph.getBoundingClientRect();
    if(rect.width&&rect.height)panBy((drag.x-e.clientX)/rect.width,(e.clientY-drag.y)/rect.height);
    drag.x=e.clientX;drag.y=e.clientY;
  });
  for(const name of ["pointerup","pointercancel","lostpointercapture"])graph.addEventListener(name,e=>{
    if(drag?.id===e.pointerId){drag=null;save();}
  });
  graph.addEventListener("wheel",e=>{
    if(!e.deltaY)return;
    e.preventDefault();zoomBy(e.deltaY<0?1:-1);
  },{passive:false});
  const sample=(fn,x)=>{scope.x=x;return fn(scope);};
  function render(){
    const v=bounds(),sx=x=>600*(x-v.xmin)/(v.xmax-v.xmin),sy=y=>280*(v.ymax-y)/(v.ymax-v.ymin);
    const grid=svgEl("g",{class:"plot-grid"});
    for(const x of tickValues(v.xmin,v.xmax,8)){
      const px=sx(x);
      grid.append(svgEl("line",{x1:px,x2:px,y1:0,y2:280,class:x===0?"axis":"grid"}),
        svgEl("text",{x:Math.min(580,Math.max(3,px+3)),y:Math.max(16,Math.min(275,sy(0)+15))},formatValue(x)));
    }
    for(const y of tickValues(v.ymin,v.ymax,5)){
      const py=sy(y);
      grid.append(svgEl("line",{x1:0,x2:600,y1:py,y2:py,class:y===0?"axis":"grid"}));
      if(y!==0)grid.append(svgEl("text",{x:Math.max(5,Math.min(550,sx(0)+5)),y:Math.min(276,Math.max(14,py-4))},formatValue(y)));
    }
    const draw=fn=>curves(fn?x=>sample(fn,x):null,v,480);
    const first=draw(calc);
    graph.replaceChildren(grid);
    if(secondary)graph.append(svgEl("path",{class:"plot-curve second",d:draw(secondary).path}));
    graph.append(svgEl("path",{class:"plot-curve",d:first.path}));
    if(sy(0)>=0&&sy(0)<=280){
      for(const x of first.roots.slice(0,40))graph.append(svgEl("circle",{class:"plot-root-dot",cx:sx(x),cy:sy(0),r:3.2}));
    }
    if(transfer)graph.append(svgEl("circle",{class:"plot-target",cx:sx(2),cy:sy(-6),r:5}),
      svgEl("text",{class:"plot-target-label",x:sx(2)+7,y:sy(-6)-6},"P"));
    graph.append(svgEl("text",{class:"plot-axis-label",x:8,y:20},"y ↑"),svgEl("text",{class:"plot-axis-label",x:558,y:271},"x →"));
    zeros.textContent=T("zeros")+" · "+(first.flat?T("zeroLine"):first.roots.length?first.roots.slice(0,40).map(formatValue).join(", "):T("noZeros"));
    const xs=transfer?[-2,-1,0,1,2]:[-3,-2,-1,0,1,2,3];
    const row=(head,cells,tag)=>el("tr",{},el("th",{scope:"row"},head),...cells.map(value=>el(tag,tag==="th"?{scope:"col"}:{},value)));
    const vals=fn=>xs.map(x=>{
      const y=fn?sample(fn,x):NaN;
      return Number.isFinite(y)?formatValue(y):T("outside");
    });
    table.replaceChildren(row("x",xs.map(formatValue),"th"),row("f(x)",vals(calc),"td"));
    if(secondary)table.append(row("g(x)",vals(secondary),"td"));
    zoomIn.disabled=state.zoom===4;zoomOut.disabled=state.zoom===-4;
  }
  render();
  onStatus(!assessed||Boolean(state.proof));
  return ()=>{
    const fields=[spec.editable?"y = "+state.formula:"y = "+spec.fn,
      ...params.map(p=>p.name+" = "+formatValue(values[p.name]))];
    if(transfer&&state.answer)fields.push("f(−3) = "+state.answer);
    if(transfer&&state.shape)fields.push(T(state.shape));
    if(firstPrediction&&shapes.includes(state.prediction))fields.push("a = −2 · "+T(state.prediction));
    return {task:task(),attempt:fields.join(" · ")};
  };
}
