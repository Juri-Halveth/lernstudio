// The controls change a model, never a choice index. Transfer is graded separately.
const count = n => Array.from({length:n},(_,i)=>i);
const bits = (n,width) => n.toString(2).padStart(width,"0");
const flip = (s,i) => s ^ (1<<i);
const slots = (n,width) => count(width).map(i=>({label:String(2**(width-1-i)),pressed:Boolean(n & (1<<(width-1-i)))}));
const price = n => (64*(100+n)/100).toFixed(2);
const range = (name,min,max,value) => ({name,min,max,value});
const index = {de:0,en:1,ar:2,ru:3};
const names = ["Mia","Sam","Noa","Ali","Kim"];
const edges = {A:{B:2,C:6},B:{C:3,D:8},C:{D:2},D:{}};
function minutes(path) {
  return [...path.slice(1)].reduce((sum,end,i)=>sum+edges[path[i]][end],0);
}

export const models = {
  area:{
    initial:2, ranges:x=>[range(["Breite in m","Width in m","العرض بالمتر","Ширина в м"],1,9,x)],
    move:(_,i,x)=>x, solved:x=>x*(10-x)===25,
    read:x=>[x+" m × "+(10-x)+" m",x*(10-x)+" m²"],
    draw(x,el){
      const shape=el("div",{class:"garden-plot"});
      shape.style.width=x*10+"%";shape.style.height=(10-x)*10+"%";
      return el("div",{class:"garden-scene"},el("div",{class:"garden-field"},shape),
        el("div",{class:"garden-note"},el("span",{},"2 × ("+x+" + "+(10-x)+")"),el("strong",{},"20 m"),
          el("span",{},x+" × "+(10-x)),el("strong",{},x*(10-x)+" m²")));
    }
  },
  binary:{
    initial:0, buttons:x=>slots(x,4),
    move:(x,i)=>flip(x,3-i), solved:x=>x===13,
    read:x=>[bits(x,4),[8,4,2,1].filter(n=>x&n).join(" + ")+(x?" = ":"")+x]
  },
  percent:{
    initial:0, ranges:x=>[range(["Aufschlag in %","Increase in %","الزيادة ٪","Надбавка в %"],0,50,x)],
    move:(_,i,x)=>x, solved:x=>64*(100+x)===8000,
    read:x=>["64 € × "+(100+x)+" %",price(x)+" €"],
    draw:(x,el)=>tracks(el,[["80 €",80/96], [price(x)+" €",Number(price(x))/96]])
  },
  interval:{
    initial:[10,16], ranges:([a,b])=>[range(["Früher","Earlier","سابقًا","Раньше"],10,14,a),range(["Später","Later","لاحقًا","Позже"],12,16,b)],
    move:(s,i,x)=>s.map((v,j)=>j===i?x:v),solved:([a,b])=>b-a===-2,
    read:([a,b])=>["[10,14]    [12,16]","Δ = "+b+" − "+a+" = "+(b-a)],
    draw:([a,b],el)=>el("div",{class:"measure-pair"},...[10,11,12,13,14,15,16].map(n=>
      el("span",{},el("b",{},a===n?"▼":" "),n,el("b",{},b===n?"▲":" "))))
  },
  rotation:{
    initial:{at:2,steps:0},buttons:s=>s.steps>=4?[]:[{label:"↶ −1"},{label:"+1 ↷"}],
    move:(s,i)=>({at:(s.at+(i?1:11))%12,steps:s.steps+1}),
    solved:s=>s.at===10&&s.steps===4,
    read:s=>["2 → "+s.at+"   ⟳ 12","× "+s.steps+" / 4"],
    draw:(s,el)=>el("div",{class:"orbit-face"},...count(12).map(i=>{
      const a=i*Math.PI/6,mark=el("span",{class:i===s.at?"current":i===10?"goal":""},i);
      mark.style.left=(50+40*Math.sin(a))+"%";mark.style.top=(50-40*Math.cos(a))+"%";
      return mark;
    }))
  },
  distance:{
    initial:0b100001, buttons:x=>[...bits(x,6)].map((v,i)=>({label:v,pressed:v==="1",name:(i+1)+" · "+v})),
    move:(x,i)=>flip(x,5-i),solved:x=>x===0b101101,
    read:x=>["101101\n"+bits(x,6),"d = "+[...bits(x^0b101101,6)].filter(b=>b==="1").length]
  },
  arrays:{
    initial:{list:[7,24,18,11],first:null},
    buttons:s=>s.list.map((x,i)=>({label:String(x),name:"["+i+"] "+x,pressed:s.first===i})),
    move(s,i){
      if(s.first===null)return {...s,first:i};
      const list=s.list.slice();
      [list[i],list[s.first]]=[list[s.first],list[i]];
      return {list,first:null};
    },
    solved:s=>s.first===null&&s.list.every((x,i,a)=>i===0||x>a[i-1]),
    read:s=>[s.list.map((_,i)=>(i===s.first?"▸":"")+"["+i+"]").join("   "),s.list.join("   ")]
  },
  time:{
    initial:0,ranges:x=>[range(["Start von B in s","B starts at (s)","بداية B بالثواني","Старт Б в секундах"],0,7,x)],
    move:(_,i,x)=>x,solved:x=>x+36/6===36/4,
    read:x=>["A   36 ÷ 4 = 9 s","B   "+x+" + 6 = "+(x+6)+" s"],
    draw:(x,el)=>tracks(el,[["A   9 s",9/13],["B   "+(x+6)+" s",6/13,x/13]])
  },
  sets:{
    initial:0, buttons:x=>names.map((label,i)=>({label,pressed:Boolean(x & (1<<i))})),
    move:flip,solved:x=>x===0b11001,
    read:x=>["A   Mia · Sam · Noa\nB   Sam · Noa · Ali · Kim",names.filter((_,i)=>x&(1<<i)).join(", ")||"∅"]
  },
  paths:{
    initial:"A",
    buttons:s=>Object.entries(edges[s.at(-1)]).map(([v,n])=>({label:s.at(-1)+" → "+v+" · "+n})),
    move:(s,i)=>s+Object.keys(edges[s.at(-1)])[i],
    solved:s=>s.endsWith("D")&&minutes(s)===7,
    read:s=>[[...s].join(" → "),minutes(s)+" min"],
    draw:(s,el)=>el("div",{class:"route-map"},...["A → B  2","A → C  6","B → D  8","B → C  3","C → D  2"].map(label=>
      el("span",{class:s.includes(label[0]+label[4])?"used":""},label)))
  },
  bytes:{
    initial:1, buttons:x=>[1,2,3].map(n=>({label:(80*n)+" × "+(60*n),pressed:x===n})),
    move:(_,i)=>i+1,solved:x=>x===2,
    read:x=>[(80*x)+" × "+(60*x)+" × 4",19200*x*x+" B"],
    draw:(x,el)=>tracks(el,[["80 000 B",80000/172800],[(19200*x*x)+" B",x*x/9]])
  },
  query:{
    initial:1,ranges:x=>[range(["Grenze x","Boundary x","الحدّ x","Граница x"],1,9,x)],
    move:(_,i,x)=>x,solved:x=>Math.max(x,10-x)===5,
    read:x=>["≤ "+x+"   |   > "+x,"max("+x+", "+(10-x)+") = "+Math.max(x,10-x)],
    draw:(x,el)=>el("div",{class:"split-deck"},...count(10).map(i=>el("span",{class:i<x?"left-set":""},i+1)))
  },
  joker:{
    initial:1, buttons:x=>[..."ABCT"].map((label,i)=>({label,pressed:Boolean(x&(1<<i))})),
    move:flip,solved:x=>x===6,
    read:x=>["A ∨ B ∨ T   "+(x&11?"● 1":"○ 0")+"\nA ∨ C ∨ T   "+(x&13?"● 1":"○ 0"),
      [..."ABCT"].map((k,i)=>k+"="+((x>>i)&1)).join(" ")]
  }
};
function tracks(el,rows) {
  return el("div",{class:"metric-lanes"},...rows.map(([label,portion,delay=0])=>{
    const bar=el("i");bar.style.width=100*portion+"%";bar.style.marginLeft=100*delay+"%";
    return el("div",{},el("b",{},label),el("span",{},bar));
  }));
}

export function accepts(q,text) {
  const clean=text.trim().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/^−/,"-");
  return /^-?[0-9]+$/.test(clean)&&Number(clean)===q.answer;
}

export function createBench(lesson,lang,el,memory,ready) {
  const m=models[lesson.id],pick=values=>values[index[lang]??0];
  const feedback=el("span",{class:"bench-state",role:"status"});
  const insight=el("p",{class:"bench-insight"});
  const view=el("div",{dir:"ltr",class:"bench-view"});
  const output=el("output",{class:"bench-read",dir:"ltr"});
  const actions=el("div",{class:"bench-controls",dir:"ltr"});
  const reset=el("button",{type:"button",class:"text-link bench-reset",click:()=>{memory.value=m.initial;paint();}},
    pick(["Zurücksetzen","Reset","إعادة الضبط","Сбросить"]));
  const root=el("div",{class:"math-bench bench-"+lesson.id},
    el("p",{class:"bench-task"},lesson.task[lang]),view,output,actions,
    el("div",{class:"bench-footer"},reset,feedback),insight);
  function act(i,x){memory.value=m.move(memory.value,i,x);paint();}
  if(memory.value===undefined)memory.value=m.initial;
  const sliders=m.ranges?.(memory.value).map(({name,min,max},i)=>{
    const input=el("input",{type:"range",min,max,step:1,"aria-label":pick(name)});
    input.addEventListener("input",()=>act(i,Number(input.value)));
    const label=el("b",{dir:"auto"});
    actions.append(el("label",{},label,input));
    return {input,label};
  });
  function paint(){
    const s=memory.value,pass=m.solved(s);
    if(m.draw)view.replaceChildren(m.draw(s,el));
    output.replaceChildren(...m.read(s).map(text=>el("span",{},text)));
    if(sliders)m.ranges(s).forEach(({name,value},i)=>{
      sliders[i].input.value=String(value);sliders[i].label.textContent=pick(name)+" · "+value;
    });
    if(m.buttons){
      const at=Array.from(actions.children).indexOf(actions.ownerDocument.activeElement);
      const opts=m.buttons(s);
      actions.replaceChildren(...opts.map(({label,pressed,name},i)=>
        el("button",{type:"button","aria-pressed":pressed,"aria-label":name,click:()=>act(i)},label)));
      if(at>=0)(actions.children[Math.min(at,opts.length-1)]??reset).focus({preventScroll:true});
    }
    const blocked=(lesson.id==="paths"&&s.endsWith("D"))||(lesson.id==="rotation"&&s.steps>=4);
    feedback.textContent=pass?pick(["Ziel erreicht","Goal reached","تحقق الهدف","Цель достигнута"]):
      blocked?pick(["Setze zurück und versuche einen kürzeren Weg.","Reset and try a shorter route.","أعد الضبط وجرّب طريقًا أقصر.","Сбрось и попробуй путь короче."]):"";
    insight.textContent=pass?lesson.insight[lang]:"";
    root.classList.toggle("solved",pass);
    ready(pass);
  }
  paint();
  return root;
}


// Only for restoring old exports. Retired marks never enter the current task list.
export function workshopRequirements(lesson) {
  const id="game/"+lesson.id;
  const previousRequired=[];
  for(let n=1;n<=96;n++)previousRequired.push(lesson.id+"-"+String(n).padStart(3,"0"));
  return {id,previousRequired,credentialId:id+"/"+lesson.workshop,required:lesson.questions.map(q=>q.id)};
}
