// A procedural etching of a ringed planet. The seed fixes the print across visits.
function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function paintOrrery(canvas) {
  if (!canvas) return;
  const g = canvas.getContext("2d");
  if (!g) return;
  const W = 680, H = 430;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * scale;
  canvas.height = H * scale;
  g.scale(scale, scale);
  const random = randomSource(198811);
  const X = 351, Y = 211, radius = 111;
  function ellipse(x,y,rx,ry,angle,color,width=1,from=0,to=Math.PI*2) {
    g.beginPath(); g.ellipse(x,y,rx,ry,angle,from,to);
    g.strokeStyle=color; g.lineWidth=width; g.stroke();
  }
  function star(x,y,r,color) {
    g.strokeStyle=color; g.lineWidth=0.85;
    g.beginPath(); g.moveTo(x-r,y); g.lineTo(x+r,y);
    g.moveTo(x,y-r); g.lineTo(x,y+r); g.stroke();
  }
  const halo = g.createRadialGradient(X,Y,25,X,Y,275);
  halo.addColorStop(0,"#ab73a336"); halo.addColorStop(1,"#61308b00");
  g.fillStyle=halo; g.fillRect(0,0,W,H);
  for(let i=0;i<500;i++) {
    const x=random()*W, y=random()*H, r=random();
    if(r>0.977) star(x,y,2.1+3.1*random(),"#e6d9fcaa");
    else {g.fillStyle="rgba(226,216,240,"+(0.18+0.65*r)+")";g.fillRect(x,y,0.65+r,0.65+r);}
  }
  const orbit=-0.42;
  ellipse(X,Y,296,145,orbit,"#c0a3f648",0.85);
  g.setLineDash([2,6]);
  ellipse(X,Y,308,151,orbit,"#c0a3f664",0.85);
  ellipse(X,Y,261,175,0.69,"#ffe6c34c",0.75);
  g.setLineDash([]);
  function rings(front) {
    for(let i=0;i<104;i++) {
      const r=145+i*1.03;
      const dust=(Math.sin(i*1.73)+1)/2;
      const alpha=(i<13||i>89?0.33:0.68)*(0.35+0.65*dust);
      const stroke=(i%19===0||i>73&&i<81)?"rgba(255,218,156,"+alpha+")":"rgba(196,166,251,"+alpha+")";
      ellipse(X,Y,r,r*0.215,orbit,stroke,i%9===0?1.4:0.73,front?0:Math.PI,front?Math.PI:2*Math.PI);
    }
  }
  rings(false);
  g.save();
  g.beginPath();g.arc(X,Y,radius,0,Math.PI*2);g.clip();
  const body=g.createRadialGradient(X-51,Y-66,3,X+6,Y+7,143);
  body.addColorStop(0,"#ffe3bd");body.addColorStop(0.35,"#efb99e");
  body.addColorStop(0.65,"#bc86aa");body.addColorStop(0.89,"#77648e");body.addColorStop(1,"#342947");
  g.fillStyle=body;g.fillRect(X-radius,Y-radius,2*radius,2*radius);
  g.translate(X,Y);g.rotate(-0.3);
  // Project latitudes on the visible hemisphere. Vary their tilt and amplitude to form bands.
  for(let row=-133;row<=132;row+=1.38) {
    g.beginPath();
    for(let x=-114;x<=114;x+=2) {
      const depth=Math.sqrt(Math.max(0,1-(x/113)**2));
      const y=row+11*Math.sin(row/17+x/58)+5*Math.sin(row/11-x/26)+20*(1-depth);
      if(x===-114) g.moveTo(x,y); else g.lineTo(x,y);
    }
    const shade=(1+Math.sin(row*.14+1.6*Math.sin(row*.09)))/2;
    g.strokeStyle="rgba(57,34,72,"+(0.13+shade*0.47)+")";
    g.lineWidth=0.42+shade*.88;g.stroke();
  }
  for(let i=0;i<18000;i++){
    const x=random()*227-114,y=random()*227-114;
    g.fillStyle=random()>.37?"#25162d36":"#fff7dd48";g.fillRect(x,y,.76,.76);
  }
  g.restore();
  ellipse(X,Y,radius,radius,0,"#fbdabb99",1.3);
  rings(true);
  for(const [x,y,r] of [[535,66,8],[112,310,5],[471,346,3.8]]) {
    const moon=g.createRadialGradient(x-r*.4,y-r*.5,.5,x,y,r);
    moon.addColorStop(0,"#ffe8ba");moon.addColorStop(1,"#9f6dac");
    g.fillStyle=moon;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  star(573,128,8,"#fccf83");star(190,71,5,"#f6d9be");
}

