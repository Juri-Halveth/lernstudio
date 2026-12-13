// All geometry is derived from the displayed parameters. No canvas hit testing is required.
const tau=2*Math.PI;
const radians=a=>a*tau/360;
const near=x=>Math.abs(x)<1e-10?0:x;
const n=(x,places=2)=>Number(near(x).toFixed(places));
const T=(de,en,ar,ru)=>({de,en,ar,ru});
export function point(angle){
  return [near(Math.cos(radians(angle))),near(Math.sin(radians(angle)))];
}
export function series(turns,terms){
  let y=0;
  for(let i=0;i<terms;i++){
    const k=2*i+1;
    y+=Math.sin(tau*k*turns)/k;
  }
  return 4*y/Math.PI;
}
export function sampleGaps(rate){
  return Array.from({length:rate},(_,i)=>near(Math.sin(tau*i/rate)-Math.sin(tau*9*i/rate)));
}
// Overlap of two discs divided by the unit star's area. The outer and inner
// contact cases precede the lens formula so the central case never divides by 0.
export function lightLoss(radius,d){
  if(d>=1+radius)return 0;
  if(d<=1-radius)return radius**2;
  const x=(d*d+1-radius*radius)/(2*d);
  const clipped=a=>Math.min(1,Math.max(-1,a));
  return (Math.acos(clipped(x))+radius**2*Math.acos(clipped((d-x)/radius))
    -d*Math.sqrt(Math.max(0,1-x*x)))/Math.PI;
}
const range=(key,title,start,min,max,step=1)=>({key,title,start,min,max,step});
const toggled=(key,title,start=false)=>({key,title,start,toggle:true});
const angle=range("angle",T("Winkel","Angle","الزاوية","Угол"),0,0,360);

const grid="#34505f",light="#e6f4f4",mint="#6de5ce",gold="#ffcb70",blue="#86bfff",paper="#0d2430";
export function drawing(doc,label){
  const node=(name,attrs={},text)=>{
    const el=doc.createElementNS("http://www.w3.org/2000/svg",name);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    if(text!==undefined)el.textContent=text;
    return el;
  };
  const svg=node("svg",{viewBox:"0 0 720 310",role:"img","aria-label":label,dir:"ltr"});
  function paint(name,attrs,text){
    const el=node(name,attrs,text);svg.append(el);return el;
  }
  function line(x1,y1,x2,y2,stroke=grid,width=2,dash=""){
    paint("line",{x1,y1,x2,y2,stroke,"stroke-width":width,"stroke-dasharray":dash});
  }
  function circle(cx,cy,r,fill=mint,stroke="none",width=2){
    paint("circle",{cx,cy,r,fill,stroke,"stroke-width":width});
  }
  function rect(x,y,width,h,fill=grid,r=5){
    paint("rect",{x,y,width,height:h,fill,rx:r});
  }
  function text(x,y,value,fill=light,size=23,anchor="middle"){
    paint("text",{x,y,fill,"font-family":"system-ui,sans-serif","font-size":size,
      "text-anchor":anchor,"font-weight":600},value);
  }
  function curve(x,width,fn,stroke=mint,weight=4,end=1,count=300){
    const points=[];
    for(let i=0;i<=count;i++){
      const t=end*i/count;
      points.push(n(x+width*t)+","+n(fn(t)));
    }
    paint("polyline",{points:points.join(" "),stroke,fill:"none","stroke-width":weight,
      "stroke-linecap":"round","stroke-linejoin":"round"});
  }
  function arrow(x,y,a,b,color){
    const angle=Math.atan2(b-y,a-x);
    line(x,y,a,b,color,5);
    for(const sign of [-1,1])line(a,b,a-15*Math.cos(angle+sign*.55),b-15*Math.sin(angle+sign*.55),color,5);
  }
  return {svg,paint,line,circle,rect,text,curve,arrow};
}
function axes(d,x,width,y,amp){
  for(const delta of [-amp,0,amp])d.line(x,y+delta,x+width,y+delta,delta?grid:"#708998");
  for(let i=0;i<=4;i++)d.line(x+width*i/4,y-amp,x+width*i/4,y+amp,grid,2,i%2?"5 6":"");
}
const clock=T("Drehwinkel","Rotation","الدوران","Поворот");
// The same geometry drives drawing and touch hit testing. The track is fixed
// throughout a gesture. A second, explicit action opens the projection.
export const orbit={cx:176,cy:176,r:128,start:365,width:440};
export function turnAt(x,y,previous,trace){
  const u=x-orbit.cx,v=orbit.cy-y;
  if(Math.hypot(u,v)<orbit.r*.25)return previous;
  let a=Math.round(Math.atan2(v,u)*360/tau);
  if(!trace)return a>=86?90:Math.max(0,a);
  if(a<0)a+=360;
  if(previous>=340&&a<25)return 360;
  if(previous<=20&&a>335)return 0;
  if(a<4||a>356)return previous>180?360:0;
  return a;
}
function drawTurn(d,{angle:a},l,trace=a>90){
  const {cx,cy,r,start,width}=orbit;
  const [x,y]=point(a),u=cx+x*r,v=cy-y*r,w=start+width*a/360;
  d.svg.setAttribute("viewBox",trace?"0 0 846 352":"0 0 352 352");
  const halo=(x,y,radius,color,opacity)=>{
    d.paint("circle",{cx:x,cy:y,r:radius,fill:color,opacity});
  };
  if(trace){
    d.line(start,cy,start+width,cy,"#597d89",1.5);
    d.line(start,cy-r,start,cy+r,"#597d89",1.5);
    for(let i=1;i<=4;i++)d.line(start+i*width/4,cy-5,start+i*width/4,cy+5,"#84aab5");
    // Only the interval the learner has traversed is visible.
    d.curve(start,width,t=>cy-r*Math.sin(t*tau),mint,4,a/360);
    d.line(u,v,w,v,"#ffe1a3",2,"5 6");
    d.circle(w,v,8,mint,paper,2);
  }
  halo(cx,cy,r,"#276c78",.09);
  d.circle(cx,cy,r,"none","#79b9bf",1.8);
  for(let i=0;i<12;i++){
    const [dx,dy]=point(30*i);
    if(i%3===0)d.line(cx+dx*(r-5),cy+dy*(r-5),cx+dx*(r+5),cy+dy*(r+5),"#a3d8d9",2);
    else d.circle(cx+dx*(r-10),cy+dy*(r-10),1.7,"#76aeb6");
  }
  if(a>0){
    d.paint("path",{d:"M "+(cx+r)+" "+cy+" A "+r+" "+r+" 0 0 0 "+(a>=180?cx-r:u)+" "+(a>=180?cy:v)
      +(a>180?" A "+r+" "+r+" 0 0 0 "+u+" "+v:""),stroke:mint,"stroke-width":3,fill:"none"});
    d.line(u,cy,u,v,mint,3);
  }
  if(trace||a>0)d.line(cx-r,cy,cx+r,cy,"#618b9a",1.3,"3 5");
  d.line(cx,cy,u,v,"#e8c786",2);
  d.circle(cx,cy,5,"#eefbf9",paper,2);
  if(!trace&&a<90){
    d.paint("circle",{cx,cy:cy-r,r:14,fill:"#0b2333",stroke:gold,"stroke-width":2,"stroke-dasharray":"4 3",class:"idea-target"});
    if(a<45){
      for(let deg=13;deg<=63;deg+=5){
        const [dx,dy]=point(deg);
        if(deg>a+9)halo(cx+r*dx,cy-r*dy,2.4,gold,.34+deg/100);
      }
      d.paint("path",{d:"M 228 49 L 217 54 L 222 65",fill:"none",stroke:gold,"stroke-linecap":"round","stroke-linejoin":"round","stroke-width":3});
    }
  }
  const size=trace?14:12;
  for(const [scale,opacity] of [[2.55,.055],[1.73,.14]])halo(u,v,size*scale,gold,opacity);
  d.paint("circle",{cx:u,cy:v,r:size,fill:"#ffbe57",stroke:"#ffe5a7","stroke-width":2,class:"idea-bead"});
  halo(u-3,v-4,4,"#fff4c9",.81);
  return [["cos θ",n(x,3)],["sin θ",n(y,3)],[T("Drehung","Turn","دورة","Оборот")[l],n(a/360,3)]];
}
export const instruments={
  kreis:{controls:[angle],play:"angle",draw:drawTurn},
  rad:{
    drag:(x,y,{r})=>(x-89)*360/(tau*26*r),
    controls:[{...angle,title:clock,start:0},range("r",T("Radius (m)","Radius (m)","نصف القطر (m)","Радиус (м)"),1,1,3)],play:"angle",
    draw(d,{angle:a,r},l){
      const rad=26*r,dist=rad*radians(a),x=89+dist,y=246-rad;
      d.line(16,246,700,246);d.line(89,246,x,246,gold,7);
      d.circle(x,y,rad,"#163847",mint,4);
      for(let i=0;i<8;i++){
        const [dx,dy]=point(a+i*45);
        d.line(x,y,x+dx*rad,y+dy*rad,"#7193a4");
      }
      d.circle(x,y,6,light);
      d.circle(x-rad*Math.sin(radians(a)),y+rad*Math.cos(radians(a)),8,gold,paper);
      d.text(89,283,"0",light);
      d.text(355,42,"s = "+n(dist/26)+" m",gold,27);
      return [["r",r+" m"],["s",n(dist/26)+" m"],["U",n(tau*r)+" m"]];
    }
  },
  klang:{
    controls:[range("k",T("Anzahl der Töne","Number of tones","عدد النغمات","Число тонов"),1,1,12)],
    draw(d,{k},l){
      axes(d,36,648,153,95);
      for(let i=0;i<k;i++){
        const h=2*i+1;
        d.curve(36,648,t=>153-95*4/(h*Math.PI)*Math.sin(t*tau*h),i===0?blue:grid,2,1,480);
      }
      d.curve(36,648,t=>153-95*series(t,k),gold,4,1,720);
      d.text(36,293,"0",light);d.text(360,293,"π");d.text(684,293,"2π");
      return [[T("Höchster Ton","Highest tone","أعلى نغمة","Верхняя гармоника")[l],(2*k-1)+" f"],
        ["y(π/2)",n(series(.25,k),3)]];
    }
  },
  abtasten:{
    controls:[range("rate",T("Messungen pro Sekunde","Samples per second","عيّنات في الثانية","Отсчётов в секунду"),8,4,32)],
    draw(d,{rate},l){
      axes(d,40,640,145,98);
      for(const [f,color] of [[9,gold],[1,mint]]){
        const y=t=>145-98*Math.sin(t*tau*f);
        d.curve(40,640,y,color,3);
        for(let i=0;i<rate;i++)d.circle(40+i*640/rate,y(i/rate),f===9?10:5,f===9?paper:mint,color,3);
      }
      d.text(100,289,"1 Hz",mint);d.text(595,289,"9 Hz",gold);d.text(360,289,"1 s");
      return [[T("Verschiedene Messwerte","Unequal samples","عيّنات مختلفة","Разных отсчётов")[l],
        sampleGaps(rate).filter(Boolean).length+" / "+rate]];
    }
  },
  messung:{
    controls:[range("count",T("Messungen","Readings","القياسات","Измерения"),1,1,10),
      toggled("correct",T("Versatz abziehen","Subtract offset","اطرح الانحراف","Вычесть смещение"))],
    draw(d,{count,correct},l){
      const readings=[.4,-.2,.3,-.5,.1,-.1,.2,-.4,.5,-.3].slice(0,count).map(x=>x+20+(correct?0:2));
      const mean=readings.reduce((a,b)=>a+b)/count;
      const y=x=>239-(x-20)*78;
      for(let i=20;i<=22;i++){d.line(80,y(i),690,y(i),i===20?mint:grid,2);d.text(43,y(i)+8,i);}
      readings.forEach((v,i)=>d.circle(108+i*62,y(v),9,light,paper));
      d.line(80,y(mean),690,y(mean),gold,4,"9 6");
      return [[T("Mittelwert","Mean","المتوسط","Среднее")[l],n(mean)+" °C"],["Δ",n(mean-20)+" °C"]];
    }
  },
  transit:{
    drag:x=>(x-165)/.9,
    controls:[range("pos",T("Position (% R)","Position (% R)","الموضع (% R)","Положение (% R)"),-150,-150,150,5),
      range("size",T("Radius (% R)","Radius (% R)","نصف القطر (% R)","Радиус (% R)"),10,5,30)],play:"pos",
    draw(d,{pos,size},l){
      const r=size/100,x=342+(pos+150)*1.13;
      const y=t=>63+2000*lightLoss(r,Math.abs(3*t-1.5));
      d.circle(165,155,96,"#503f30");d.circle(165,155,90,gold);
      d.line(21,155,308,155,paper,2,"6 6");
      d.circle(165+pos*.9,155,r*90,paper,"#7698a9");
      d.line(342,63,681,63);d.line(342,263,681,263);
      d.curve(342,339,y,mint);
      d.line(x,46,x,265,blue,2,"5 6");d.circle(x,y((pos+150)/300),8,light,paper);
      d.text(512,39,"100 %");d.text(512,293,"90 %");
      const loss=lightLoss(r,Math.abs(pos/100))*100;
      return [[T("Licht","Light","الضوء","Свет")[l],n(100-loss,3)+" %"],
        [T("Verdeckt","Blocked","محجوب","Закрыто")[l],n(loss,3)+" %"]];
    }
  },
  bindung:{
    drag:(x,y)=>Math.atan2(Math.abs(x-360),Math.max(0,256-y))*720/tau,
    controls:[range("angle",T("Bindungswinkel","Bond angle","زاوية الروابط","Угол связи"),180,60,180,.5)],
    draw(d,{angle:a},l){
      const [x,y]=point(a/2);
      for(const sign of [-1,1]){
        const end=360+sign*y*125;
        d.line(end,256-x*125,360,256-x*250,grid,3,"6 6");
        d.arrow(360,256,end,256-x*125,mint);
        d.text(end,292,"μ"+(sign<0?"₁":"₂"),mint);
      }
      if(x>0)d.arrow(360,256,360,256-250*x,gold);
      d.circle(360,256,7,light);
      d.text(615,75,a+"°",gold,28);
      return [[T("Betrag der Summe","Net magnitude","مقدار المحصلة","Модуль суммы")[l],n(2*x,3)+" μ"]];
    }
  },
  leben:{
    controls:[range("a",T("Pflanzen → Pflanzenfresser (%)","Plants → grazers (%)","النباتات ← العواشب (%)","Растения → травоядные (%)"),20,5,50,5),
      range("b",T("Pflanzenfresser → Räuber (%)","Grazers → predators (%)","العواشب ← المفترسات (%)","Травоядные → хищники (%)"),10,5,50,5)],
    draw(d,{a,b}){
      const values=[1000,10*a,a*b/10];
      values.forEach((value,i)=>{
        const y=49+i*100;
        d.text(49,y+7,["E₀","E₁","E₂"][i]);
        d.rect(93,y-16,486,32,grid,2);d.rect(93,y-16,value*.486,32,[mint,blue,gold][i],1);
        d.text(648,y+7,n(value));
      });
      return [["η₁",a+" %"],["η₂",b+" %"],["E₂ / E₀",n(a*b/100)+" %"]];
    }
  },
  viertel:{
    controls:[range("voters",T("Stimmen in B","Votes in B","الأصوات في B","Голоса в B"),10,10,90,10)],
    draw(d,{voters:v},l){
      const yes=9+.4*v,total=10+v;
      [[10,9],[v,.4*v],[total,yes]].forEach(([count,support],i)=>{
        const y=51+98*i;
        d.text(45,y+8,["A","B","A+B"][i]);
        d.rect(98,y-18,count*4.8,36,blue);d.rect(98,y-18,support*4.8,36,mint);
        d.line(98+count*2.4,y-27,98+count*2.4,y+27,gold,4);
        d.text(644,y+7,support+"/"+count);
      });
      return [[T("Ja","Yes","نعم","За")[l],yes],[T("Nein","No","لا","Против")[l],total-yes],
        [T("Anteil Ja","Yes share","نسبة التأييد","Доля за")[l],n(100*yes/total,1)+" %"]];
    }
  },
  spuren:{
    controls:[toggled("round",T("Rund","Round","دائري","Круглый")),
      toggled("stripe",T("Mit Strich","With a line","بخط","С чертой")),
      toggled("dot",T("Mit Punkt","With a dot","بنقطة","С точкой"))],
    draw(d,{round,stripe,dot},l){
      let matches=0;
      for(let i=0;i<8;i++){
        const x=99+(i%4)*174,y=i<4?82:230;
        const match=(!round||i&1)&&(!stripe||i&2)&&(!dot||i&4);
        if(match)matches++;
        const color=match?mint:"#526878";
        if(i&1)d.circle(x,y,49,color);else d.rect(x-47,y-47,94,94,color,4);
        if(i&2)d.line(x-25,y+11,x+25,y+11,paper,7);
        if(i&4)d.circle(x,y-12,9,paper);
        if(match)d.circle(x+64,y-45,6,gold);
      }
      return [[T("Passende Zeichen","Matching signs","الرموز المطابقة","Совпадения")[l],matches+" / 8"]];
    }
  },
  lernen:{
    drag:x=>(x-40)/66,
    controls:[range("x",T("Testwert","Test value","قيمة الاختبار","Проверочное число"),3,1,9)],
    draw(d,{x},l){
      for(const [j,label] of ["A","B"].entries()){
        d.text(41,143+j*93,label);
        for(let i=1;i<=9;i++){
          const u=40+i*66,y=135+j*93;
          const prediction=i>=(j?7:4);
          if(!j){
            d.text(u,39,i);
            const known=i<=2||i>=8;
            d.text(u,83,known?(i<=2?"0":"1"):"?",known?(i<=2?blue:gold):light);
          }
          d.circle(u,y,23,prediction?gold:blue);d.text(u,y+8,Number(prediction),paper);
        }
      }
      const xx=40+x*66;
      for(const off of [-30,30])d.line(xx+off,97,xx+off,263,mint,4);
      return [["A("+x+")",Number(x>=4)],["B("+x+")",Number(x>=7)]];
    }
  },
  denken:{
    drag:x=>2*Math.abs(x-360)/53,
    controls:[range("width",T("Breite","Width","العرض","Ширина"),3,1,7),
      toggled("reverse",T("Umkehren","Reverse","اعكس","Обратить"))],
    draw(d,{width,reverse},l){
      const w=width*53,left=360-w/2;
      d.rect(left,78,w,159,"#236256",0);
      for(const y of [78,237])d.line(left,y,left+w,y,mint,4);
      for(const x of [left,left+w])d.line(x,78,x,237,mint,4);
      d.line(left+20,237,left+20,217);d.line(left+20,217,left,217);
      d.text(360,55,width);d.text(left-29,165,"3");d.text(360,287,reverse?"R ⇒ Q ?":"Q ⇒ R ?",gold);
      const result=reverse&&width!==3?
        T("Gegenbeispiel","Counterexample","مثال مضاد","Контрпример"):
        T("Kein Gegenbeispiel","No counterexample","ليس مثالًا مضادًا","Не контрпример");
      return [[T("Figur","Shape","الشكل","Фигура")[l],width===3?"Q, R":"R"],["",result[l]]];
    }
  }
};
export const initialState=id=>Object.fromEntries(instruments[id].controls.map(c=>[c.key,c.start]));
