// Draw only the selected measurement or comparison. The adjacent accessible
// output owns the numbers, units and strings from the original experiment.
import { project, source } from "./catalog/endeck/model.mjs";

export function gameDiagram(doc,id,n){
  const mint="#88eed2",amber="#ffcc81",soft="#9bbac6",dim="#315361",deep="#0c2531",light="#effaff";
  function shape(tag,attrs){
    const object=doc.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [key,value] of Object.entries(attrs))object.setAttribute(key,value);
    return object;
  }
  const svg=shape("svg",{viewBox:"0 0 320 110","aria-hidden":"true",class:"case-scene"});
  function draw(tag,attrs){const node=shape(tag,attrs);svg.append(node);return node;}
  const line=(x1,y1,x2,y2,stroke=soft,width=2,dashes="none")=>
    draw("line",{x1,y1,x2,y2,stroke,"stroke-width":width,"stroke-dasharray":dashes,"stroke-linecap":"round"});
  const dot=(cx,cy,r=5,fill=mint)=>draw("circle",{cx,cy,r,fill});
  const rect=(x,y,width,height,fill=dim,rx=4)=>draw("rect",{x,y,width,height,fill,rx});
  const label=(x,y,string,fill=light,size=15)=>{
    draw("text",{x,y,fill,"font-size":size,"text-anchor":"middle"}).textContent=String(string);
  };
  const path=(d,stroke=mint,width=2)=>draw("path",{d,stroke,fill:"none","stroke-width":width});
  const each=(count,act)=>{for(let i=0;i<count;i++)act(i);};
  function pair(a,b,colour=mint){
    for(const [x,word,ink] of [[85,a,light],[235,b,colour]]){
      rect(x-59,29,118,52,dim);label(x,61,word,ink,17);
    }
    line(145,55,175,55,colour);
  }
  const time=(length,step,names)=>{
    const x=i=>36+248*i/(length-1);
    line(x(0),54,x(length-1),54,dim,4);
    each(length,i=>{
      dot(x(i),54,i===step?10:5,i===step?amber:soft);
      label(x(i),88,names?.[i]??i,i===step?light:soft);
    });
  };
  switch(id){
    case "optics-1":{
      const angle=n*Math.PI/18,dx=83*Math.sin(angle),dy=83*Math.cos(angle);
      line(24,93,296,93,soft,5);
      line(160,6,160,91,soft,1.5,"4 4");
      for(const sign of [-1,1]){
        const end=160+sign*dx,ink=sign===1?mint:amber;
        line(end,93-dy,160,93,ink,3);
        const x=160+sign*dx*.67,y=93-dy*.67;
        line(x,y,x-9*Math.sin(angle)-sign*5*Math.cos(angle),y+9*sign*Math.cos(angle)-5*Math.sin(angle),ink,2.5);
        line(x,y,x-9*Math.sin(angle)+sign*5*Math.cos(angle),y+9*sign*Math.cos(angle)+5*Math.sin(angle),ink,2.5);
        if(n)label(end+sign*24,Math.max(20,93-dy+6),n*10+"°",ink);
      }
      break;
    }
    case "optics-2": case "optics-3":{
      line(24,84,296,84);line(160,4,160,100);
      each(9,i=>{line(48+i*28,80,48+i*28,88);label(48+i*28,104,i-4,soft,12);});
      const a=id==="optics-2"?n:3,b=id==="optics-2"?-n:n%2?-3:3;
      if(id==="optics-3" && n===2){
        // The second reflection returns to the start. Keep a trace of the first.
        dot(76,28,7,soft);
        path("M244 28 Q160 -14 76 28 L85 18",amber);
        path("M76 28 Q160 85 244 28 L233 31",mint);
      }else line(160+a*28,28,160+b*28,28,dim,2,"4 4");
      dot(160+a*28,28,10,amber);dot(160+b*28,28,6,mint);label(144,33,2);
      break;
    }
    case "botany-1":{
      const scale=n+1;
      draw("ellipse",{cx:160,cy:40,rx:20*scale,ry:10*scale,stroke:mint,"stroke-width":2,fill:"#174744"});
      dot(160-5*scale,40,4*scale,amber);
      line(160-40*scale,83,160+40*scale,83);
      for(const i of [-1,1])line(160+i*40*scale,77,160+i*40*scale,89);
      label(160,104,"100 µm");break;
    }
    case "botany-2":
      path("M32 71 Q114 -39 282 46 Q152 148 32 71Z","#88c79d",3);
      line(18,76,281,46,"#548d6e",3);
      each(20,i=>rect(95+26*(i%5),28+14*Math.floor(i/5),23,12,i<=n?mint:dim,4));break;
    case "botany-3":
      rect(44,30,232,18,dim);rect(44,30,n*58,18,mint);line(44+58*n,15,44+58*n,70,amber,3);
      line(44,70,276,70);each(5,i=>{line(44+58*i,66,44+58*i,77);label(44+58*i,96,25*i);});label(301,96,"µm",soft,12);break;
    case "civic-1":
      each(40,i=>dot(34+(i%10)*28,19+24*Math.floor(i/10),8,i<n?mint:dim));break;
    case "civic-2":case "civic-4":{
      const vote=id==="civic-2",counts=vote?[n,11]:[4,3,3];
      counts.forEach((v,i)=>{
        const y=14+31*i;label(28,y+14,"ABC"[i]);
        rect(49,y,230,18);rect(49,y,230*v/(vote?13:10),18,(vote?i===0:i===n)?mint:soft);
      });
      if(!vote){line(164,6,164,101,amber,2,"4 3");label(185,105,"½",amber);}
      break;
    }
    case "civic-3":
      path("M66 74 Q150 74 246 27",mint,4);label(260,32,"+",mint,22);
      if(n){path("M66 74 Q147 74 246 91",amber,4);label(260,96,"−",amber,22);}
      label(50,81,"?",light,22);break;
    case "evidence-1":{
      const a=1+Math.floor(n/2),b=3+n%2;
      for(const z of [1,3])line(z*64,62,(z+1)*64,62,dim,12);
      line(a*64,45,b*64,45,amber,3);
      each(4,i=>{const x=i+1;dot(64*x,62,7,x===a||x===b?mint:soft);label(64*x,91,x);});break;
    }
    case "evidence-2":pair("1 + 1",n?"2  ✓":"1  ×",n?mint:amber);break;
    case "evidence-3":dot(112,54,13);dot(145,54,13);if(n)dot(210,54,13,amber);break;
    case "lab-system-essence-detector-01":
      each(2,i=>{
        const y=19+43*i;rect(27,y,266,25);rect(27+263*n/199,y,3,25,n===199&&i?amber:mint);
        label(12,y+18,i?"B":"A");label(309,y+18,n===199&&i?42:41,light,12);
      });break;
    case "lab-1001-doors-01":
      each(5,i=>{
        const v=Math.max(0,Math.min(996,n-2))+i,x=17+59*i;
        rect(x,16,50,73,v===n?mint:dim,2);dot(x+41,53,3,deep);label(x+25,103,v,v===n?mint:light,14);
      });break;
    case "lab-ath-01":
      rect(103,7,114,96,light);each(3,i=>{line(115,28+26*i,203,28+26*i,"#a4b7bc");if(i<n)label(158,26+26*i,"+ 1",deep);});break;
    case "lab-big-bang-01":pair(n?"'4 m'":"'4'",n?"NaN":4,n?amber:mint);break;
    case "lab-genesis-state-lab-01":
      for(const [j,list] of [["A","B","D"],["A","C","D"]].entries()){
        each(3,i=>{const x=85+75*i,y=31+j*49;dot(x,y,20,i===n?(i===1&&j?amber:mint):dim);
          label(x,y+5,list[i],i===n?deep:light);});
      }break;
    case "lab-lucinet-script-lab-01":
      label(90,74,"e",light,56);if(n)label(125,68,"◌́",amber,30);label(226,74,n?"é":"e",mint,56);break;
    case "lab-lucinet-core-rust-01":case "lab-signal-coupling-01":
      each(5,i=>{
        const x=48+56*i;line(x,29,106+108*(i%2),80,i===n?amber:dim,i===n?3:1.5);
        label(x,23,i,i===n?amber:light);
      });
      each(2,i=>{dot(106+108*i,83,15,i===n%2?mint:dim);label(106+108*i,88,i,i===n%2?deep:light);});break;
    case "lab-network-candidate-01":
      line(24,56,124,56,mint,4);line(74,14,74,98,amber,4);
      line(169,84,297,84,mint,4);line(194,100-21*n,275,68-21*n,amber,4);break;
    case "lab-light-time-model-01":
      line(25,55,145,55,light,9);dot(150,55,12,soft);
      if(n)line(159,52,285,22,mint,2*n);if(n<4)line(159,58,285,89,amber,2*(4-n));break;
    case "lab-exact-percent-kernel-01":
      rect(10,36,300,32);each(n+1,i=>rect(10+i*99.99,36,99.99,32,[mint,soft,amber][i],0));
      label(160,89,"100 %");break;
    case "lab-temporal-clock-01":
      for(const [i,t] of [n+12,n].entries()){
        const x=90+140*i;dot(x,54,42,dim);each(12,j=>dot(x+35*Math.sin(j*Math.PI/6),54-35*Math.cos(j*Math.PI/6),1.6,soft));
        line(x,54,x+29*Math.sin(t*Math.PI/30),54-29*Math.cos(t*Math.PI/30),i?mint:amber,3);
        label(x-57,60,i?"B":"A");
      }break;
    case "lab-fold-resolution-lab-01":
      each(2**n,i=>rect(160-126/(1+n),91-i*2.5,252/(1+n),2.1,i%2?amber:mint,0));break;
    case "lab-security-research-hub-01":
      line(47,94,283,94);each(4,i=>{const x=60+i*66;dot(x,94-9*i,6,i===n?mint:dim);dot(x,94-9*i*i,4,i===n?amber:soft);});break;
    case "lab-security-workbench-01":
      rect(50,44,220,18);line(50,33,50,73);line(270,33,270,73);
      label(50,94,1);label(270,94,20);dot([30,50,270,290][n],53,9,n===1||n===2?mint:amber);break;
    case "lab-endeck-observer-01":
      dot(91,55,36);draw("ellipse",{cx:226,cy:55,rx:36,ry:n?3:36,fill:amber});break;
    case "lab-endeck-history":{
      const t=n/2, straight=source("history",t)[0], arc=source("history",t,"arc")[0];
      const x=160+80*(straight.x+1),y=val=>77-48*(val+1);
      draw("polyline",{points:Array.from({length:51},(_,i)=>(60+4*i)+","+y(source("history",i/50,"arc")[0].y)).join(" "),stroke:dim,fill:"none","stroke-width":2});line(60,77,260,77,dim);
      dot(x,y(straight.y),8);dot(x,y(arc.y),5,amber);break;
    }
    case "lab-endeck-shrink":case "lab-endeck-merge":case "lab-endeck-projection":{
      const kind=id.slice("lab-endeck-".length),two=kind==="projection";
      const p=source(kind,n/(kind==="merge"?3:6));
      for(const [x,tilt] of (two?[[80,0],[240,72]]:[[160,0]])){
        line(x,9,x,91,dim);line(x-66,50,x+66,50,dim);
        for(const v of p){const w=project(v,tilt);dot(x+31*w.x,50-31*w.y,6,[mint,amber,light,"#cea2fd"][v.id.charCodeAt(0)-65]);}
        if(two)label(x,105,tilt?"XYZ":"XY",soft,12);
      }break;
    }
    case "lab-encounter-systems-01":time(4,n,["v1","v1","v2","v2"]);break;
    case "lab-lifecycle-echo-01":
      pair("exit 0",n?"B.txt":"A.txt");label(235,101,n?"∅":"Luna 7",n?amber:mint);break;
    case "lab-codec-001-01":time(5,n,["?","?","?","?","?"]);break;
    case "lab-focus-kernel-01":case "lab-binary-inquiry-loop-01":
      dot(97,52,30,mint);label(97,58,"A ✓",deep);dot(222,52,30,n?mint:amber);label(222,58,n?"B ✓":"B ?",deep);
      if(n)line(131,52,188,52,mint,4);break;
    case "lab-document-issue-reference-verifier-01":
      rect(49,33,67,44);label(82,60,n?"#8":"#7",n?amber:mint);
      rect(199,11,69,88);label(233,42,"#7");label(233,79,"#9");if(!n)line(115,55,198,36,mint);break;
    case "lab-bounded-knowledge-reuse-inventory-01":pair(n?"B · MIT":"A · ?",n?"✓":"?",n?mint:amber);break;
    case "lab-pixel-region-change-observer-01":
      each(2,i=>each(6,j=>{
        const active=Math.floor(j/3)===n,on=j===1||j===3||i&&j===4;
        rect(33+144*i+(j%3)*38,19+38*Math.floor(j/3),34,34,active?(on?amber:light):dim);
      }));break;
    case "lab-eye-optics-and-prediction-01":
      line(60,62,260,62);
      each(3,i=>label(60+100*i,98,i+1));dot(60+100*n,39,9,amber);dot(60+100*(n===2?0:n),65,9);break;
    case "lab-banana-transition-field-01":
      each(2,i=>{const x=75+i*170;label(x,90,i?"B":"A");rect(x-58,27,116,43,dim);
        each(i?2+n:5-n,j=>dot(x-40+20*j,48,8,i&&j>=2?amber:mint));});break;
    case "lab-fegefeuer-provenance-transducer-01":time(2,n,["A · v1","A · v2"]);break;
    case "lab-normenwerk-rule-universe-01":
      line(43,63,277,63);line(161,33,161,79,amber);label(161,98,2);
      if(n)dot(n===1?98:225,63,8,n===1?amber:mint);else label(160,20,"?",light,20);break;
    case "lab-aster-source-lens-01":
      label(80,24,n?"A₁":"A");label(240,24,n?"A₂":"B");
      if(!n){line(96,18,221,18,amber);path("M212 11 L221 18 L212 25",amber);}
      each(2,i=>{const x=80+i*160;line(x,34,x,61);rect(x-33,61,66,33);label(x,83,"h",mint);});break;
    case "lab-security-impact-learning-01":pair(["3","abc","…"][n],["✓","×","?"][n],n?amber:mint);break;
    case "lab-documents-excavation-01":
      each(3,i=>{const x=20+99*i;rect(x,27,36,14,i===n?amber:dim);rect(x,35,81,48,i===n?amber:dim);
        label(x+40,65,"ABC"[i]+"/",i===n?deep:light);});break;
    case "lab-three-actor-fork-01":
      each(2+n,i=>{const x=68+92*i;line(160,86,x,28,i===2?amber:mint);dot(x,28,17,i===2?amber:mint);label(x,33,"ABC"[i],deep);});break;
    case "lab-next-action-navigator-01":
      pair("X ✓",n?"Y ×":"Y ✓",n?amber:mint);break;
    case "arrival-signal-order":
      if(n)line(64,55,256,55,n===2?mint:soft,4);dot(64,55,17,soft);dot(256,55,23,n===2?amber:dim);
      if(n===2)path("M153 43 L168 55 L153 67",mint,5);break;
    case "arrival-repeat-steps":
      each(3,i=>rect(67+64*i,26,56,56,i<n?mint:dim));
      label(30+n*64,62,"◆",n?deep:amber,20);break;
    case "arrival-permission-check":pair("[A]",n?"B ×":"A ✓",n?amber:mint);break;
    default:throw new Error("Missing diagram for "+id);
  }
  return svg;
}
