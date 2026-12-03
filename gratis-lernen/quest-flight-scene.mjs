// The flight camera, station and classroom share a right-handed world measured in metres.
export const add = (a,b) => a.map((v,i)=>v+b[i]);
export const sub = (a,b) => a.map((v,i)=>v-b[i]);
export const mul = (a,s) => a.map(v=>v*s);
export const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const unit = a => mul(a,1/(Math.hypot(...a)||1));
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const clamp = (v,lo=0,hi=1) => Math.min(hi,Math.max(lo,v));
const smooth = t => t*t*(3-2*t);
const TAU=Math.PI*2;

// Each approach surveys a different physical part of the same station. Only the
// final four waypoints share coordinates so every route fits through the glazed bay.
const approaches=[
  {name:"wheel-crossing", span:4450, shots:[
    [[33,12,40],[-1,0,-6],42,0], [[8,16,34],[-5,1.4,-9.5],43,-.035],
    [[-21,8,27],[-4,1,-7],48,-.045], [[-12,5,19],[5,.3,.2],51,.025]]},
  {name:"solar-wing", span:4150, shots:[
    [[-34,6,36],[-6,1,-8],46,0], [[-21,5,22],[-13,2,-11],50,.025],
    [[-1,4,30],[2,1,-7],44,.038], [[24,3,20],[8,.3,1.5],49,-.034]]},
  {name:"dish-overflight", span:4600, shots:[
    [[18,32,31],[-1,3,-7],46,0], [[3,28,21],[1,5.6,-7.2],49,-.035],
    [[-17,21,15],[-3,5,-8],47,-.028], [[-8,11,19],[8,2,2],52,.027]]},
  {name:"lower-hull", span:4350, shots:[
    [[-19,-22,35],[-2,-1,-6],48,0], [[-8,-18,24],[-6,-4,-8],49,.045],
    [[15,-11,25],[8,-2,-4],48,.025], [[19,-4,18],[8,-1,2],51,-.029]]},
  {name:"antenna-pass", span:4520, shots:[
    [[34,10,26],[4,2,-7],46,0], [[27,8,15],[11,5,-3],51,-.030],
    [[20,7,23],[6,2,-4],47,-.024], [[1,5,21],[8,1,1],49,.018]]},
  {name:"panorama", span:4750, shots:[
    [[-48,23,48],[-2,1,-6],43,0], [[-24,28,40],[-1,2,-7],38,-.018],
    [[10,22,32],[5,1,-3],43,-.025], [[26,9,21],[8,1,1],50,.025]]},
  {name:"busbar-sweep", span:4250, shots:[
    [[-32,16,24],[-10,2,-10],47,0], [[-27,10,14],[-16,2,-11],50,.025],
    [[-14,4,19],[-5,1,-8],49,.040], [[1,-2,19],[8,-1,1],53,-.022]]},
  {name:"wheel-rim", span:4580, shots:[
    [[-33,-10,29],[-8,-1,-9],46,0], [[-28,3,22],[-13,2,-8],50,-.028],
    [[-16,16,20],[-5,8,-9],46,-.045], [[8,12,19],[8,2,1],50,.024]]},
  {name:"horizon-cross", span:4300, shots:[
    [[25,-9,34],[1,1,-7],44,0], [[11,-7,26],[4,0,-6],48,.032],
    [[-14,-4,23],[-5,1,-8],46,.043], [[-15,4,18],[6,0,1.8],50,-.025]]},
  {name:"radiator-descent", span:4550, shots:[
    [[-12,31,34],[2,4,-4],46,0], [[4,24,21],[8,3,0],48,-.024],
    [[19,17,14],[11,3,-2],50,-.027], [[16,9,19],[8,2,2],51,.017]]},
  {name:"hub-flyby", span:4270, shots:[
    [[-9,3,46],[-5,1,-7],37,0], [[-7,1,25],[-5,1.4,-5.5],43,.020],
    [[-17,7,17],[-5,1,-7],52,.035], [[-4,9,19],[7,.5,1],48,-.030]]},
  {name:"window-rise", span:4620, shots:[
    [[36,-16,31],[8,-1,-4],46,0], [[25,-12,20],[8,-2,2],49,-.025],
    [[15,-7,16],[7,1,1],51,-.031], [[5,.5,23],[7,.3,2],49,.016]]}
];
const corridor=[
  [[6.5,1.15,16.9],[8.2,.15,2],53,.012],
  [[8.24,.32,10.6],[8.05,.20,-.5],55,.004],
  [[8.09,.02,6.1],[7.6,.32,-4],58,-.006],
  [[7.8,-.25,2.5],[7.7,.03,-5.7],63,0]
];
// A known stage keeps its own authored camera choreography even if the course
// order changes. New course stages still receive a stable parameterised survey.
const stageRoutes={
  "computer-power":"wheel-crossing","computer-find":"antenna-pass",
  "fusion-table":"dish-overflight","fusion-ruler":"solar-wing","fusion-poster":"panorama",
  "bash-desk":"lower-hull","bash-data":"busbar-sweep","bash-node":"wheel-rim",
  "stage-01":"horizon-cross","stage-04":"radiator-descent","stage-07":"hub-flyby","stage-10":"window-rise"
};
const trackOffset={computer:0,fusion:2,bash:4,beobachtung:3};

export function createFlightPlan(track="computer",stage=0) {
  const index=Math.max(0,Number.isInteger(stage)?stage:stage?.index || 0);
  const id=typeof stage?.id==="string"?stage.id:String(index);
  const key=track+"/"+id;
  let seed=2166136261;
  for(const character of key)seed=Math.imul(seed^character.charCodeAt(0),16777619)>>>0;
  const route=approaches.find(candidate=>candidate.name===stageRoutes[id])
    ?? approaches[(index+(trackOffset[track] || 0))%approaches.length];
  const lateral=(seed%101-50)/13, height=((seed>>>8)%101-50)/22;
  const depth=((seed>>>18)%101-50)/18;
  const cadence=(seed%23-11)*.0016;
  const knots=[0,.205+cadence,.425+cadence,.625+cadence,.768,.859,.932,1];
  const survey=route.shots.map(([eye,gaze,lens,roll],i)=>{
    const strength=1-i*.20;
    // Line up with the bay during the last exterior turn, while there is room to bank.
    const align = i === route.shots.length - 1 ? 0.4 : 0;
    return [
      mix(add(eye,mul([lateral,height,depth],strength)),corridor[0][0],align),
      mix(add(gaze,mul([lateral*.24,height*.16,0],strength)),corridor[0][1],align),lens,roll
    ];
  });
  const shots=[...survey,...corridor].map((shot,i)=>[knots[i],...shot]);
  return {key,family:route.name,duration:route.span+(seed%13-6)*24,shots};
}

const defaultFlight=createFlightPlan();
// Scale Hermite tangents to the knot spacing so motion stays continuous at each waypoint.
function interpolate(shots,k,u,column) {
  const a=shots[Math.max(0,k-1)], b=shots[k], c=shots[k+1], d=shots[Math.min(k+2,shots.length-1)];
  const dt=c[0]-b[0], u2=u*u, u3=u2*u;
  const before=k===0?0:dt/(c[0]-a[0]);
  const after=k===shots.length-2?0:dt/(d[0]-b[0]);
  const spline=(av,bv,cv,dv)=>
    (2*u3-3*u2+1)*bv+(u3-2*u2+u)*before*(cv-av)+(-2*u3+3*u2)*cv+(u3-u2)*after*(dv-bv);
  return Array.isArray(b[column])
    ?b[column].map((v,i)=>spline(a[column][i],v,c[column][i],d[column][i]))
    :spline(a[column],b[column],c[column],d[column]);
}
// The remaining spline parameter falls quadratically with time to contact.
// Together with the zero end tangent this docks with zero velocity and acceleration.
function flightPathPosition(time) {
  const remaining=1-time;
  return 1-remaining*remaining*(1+.4*time);
}
export function cameraAt(progress,aspect=1.6,plan=defaultFlight,roomFocus=0,checkpointDepth=0) {
  const time=clamp(progress),p=flightPathPosition(time);
  const shots=(typeof plan==="number"?createFlightPlan("computer",plan):plan).shots;
  let k=0;
  while(k<shots.length-2 && p>shots[k+1][0])k++;
  const u=(p-shots[k][0])/(shots[k+1][0]-shots[k][0]);
  let eye=interpolate(shots,k,u,1);
  const target=interpolate(shots,k,u,2);
  const survey=1-smooth(clamp((p-.42)/.40));
  const portrait=clamp((1.30-aspect)/.84);
  eye=add(target,mul(sub(eye,target),1+portrait*.90*survey));
  const inside=portrait*smooth(clamp((p-.81)/.19));
  eye=add(eye,mul([-1.53,1.53,2.4],inside));
  const sight=add(target,mul([2.8,-3.93,2.25],inside));
  // Pitch into thrust, lean with the authored turn, then level before the sill.
  const thrust=smooth(clamp(time/.14))*(1-smooth(clamp((time-.32)/.43)));
  const roll=interpolate(shots,k,u,4)*(1+.85*thrust);
  const fov=interpolate(shots,k,u,3)+inside*7+6*thrust;
  sight[1]-=Math.hypot(...sub(sight,eye))*.050*thrust;
  if(time===1 && roomFocus){
    eye[0]+=roomFocus*.24;eye[1]+=.06*roomFocus;
    sight[0]+=roomFocus*.97;sight[1]-=roomFocus*.19;
  }
  // A checkpoint moves the eye towards the desk in the room's world coordinates.
  if(time===1 && checkpointDepth>0) {
    const forward=sub(sight,eye);
    const distance=Math.min(checkpointDepth*.38,Math.hypot(...forward)*.17);
    eye=add(eye,mul(unit(forward),distance));
  }
  return {eye,target:sight,roll,fov,
    shift:[.22*survey*(1-portrait), (.15+.12*portrait)*survey]};
}
export function flightShot(time) {
  if(time>=.997)return "classroom";
  const p=flightPathPosition(clamp(time));
  if(p>=.86)return "threshold";
  if(p>=.54)return "approach";
  if(p>=.16)return "orbit";
  return "exterior";
}
export function viewBasis(camera) {
  const front=unit(sub(camera.target,camera.eye));
  const horizontal=unit(cross(front,[0,1,0])), vertical=cross(horizontal,front);
  const c=Math.cos(camera.roll),s=Math.sin(camera.roll);
  return {front,right:add(mul(horizontal,c),mul(vertical,s)),up:sub(mul(vertical,c),mul(horizontal,s))};
}
export function createStation(track) {
  const faces=[];
  let furnishings=false;
  const hull=0,steel=1,solar=2,light=3,wood=4,floor=5,display=6,window=7,matte=8,glass=9;
  const colorCache=new Map();
  const accent=({computer:"#aebeff",fusion:"#9ce8d7",bash:"#f6c285"})[track] || "#a7e7d9";
  const ivory="#cecab8",silk="#e1decf",silver="#acb6b9",iron="#455465",dark="#242f3b",bronze="#ad7950",gold="#e1ad62";
  function face(points,hex,mat=0,solid=false) {
    const normal=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
    const u=unit(sub(points[1],points[0])),v=cross(normal,u);
    if(!colorCache.has(hex)){
      const n=parseInt(hex.slice(1),16);
      colorCache.set(hex,[(n>>16)/255,(n>>8&255)/255,(n&255)/255]);
    }
    const coords=points.map(p=>{const d=sub(p,points[0]);return [dot(d,u),dot(d,v)]});
    const center=mul(points.reduce((sum,p)=>add(sum,p),[0,0,0]),1/points.length);
    const radius=Math.max(...points.map(p=>Math.hypot(...sub(p,center))));
    faces.push({points,normal,color:colorCache.get(hex),mat,coords,center,radius,solid,furnishings});
  }
  function block(c,axes,half,paint,mat=hull) {
    const pts=Array.from({length:8},(_,i)=>axes.reduce((p,axis,k)=>add(p,mul(axis,(i&(1<<k)?1:-1)*half[k])),c));
for(const ids of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])face(ids.map(i=>pts[i]),paint,mat,true);
  }
  const axes=[[1,0,0],[0,1,0],[0,0,1]];
  function box(x,y,z,w,h,d,paint,mat=hull){block([x,y,z],axes,[w/2,h/2,d/2],paint,mat)}
  function shaft(a,b,r,paint,mat=steel,n=8,r2=r) {
    const axis=unit(sub(b,a)), h=unit(cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0])), v=cross(axis,h);
    const ring=(base,radius)=>Array.from({length:n},(_,i)=>add(base,add(mul(h,radius*Math.cos(i*TAU/n)),mul(v,radius*Math.sin(i*TAU/n)))));
    const from=ring(a,r),to=ring(b,r2);
    face(from.slice().reverse(),paint,mat,true);face(to,paint,mat,true);
    for(let i=0;i<n;i++){const j=(i+1)%n;face([from[i],from[j],to[j],to[i]],paint,mat,true)}
  }
  function beam(a,b,w,paint=iron,d=w) {
    const axis=unit(sub(b,a)), h=unit(cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0]));
    block(mix(a,b,.5),[h,cross(axis,h),axis],[w/2,d/2,Math.hypot(...sub(b,a))/2],paint,steel);
  }
  const wheel=[-5,1.4,-9.5];
  const polar=(r,a,z)=>add(wheel,[r*Math.cos(a),r*Math.sin(a),z]);
  const ring=(r1,r2,z1,z2,paint,segments=32,mat=hull)=>{
    for(let i=0;i<segments;i++){
      const a=i/segments*TAU,b=(i+1)/segments*TAU;
      face([polar(r1,a,z1),polar(r1,b,z1),polar(r2,b,z2),polar(r2,a,z2)],paint,mat);
    }
  };
  // Pressurised habitation wheel with recessed glazing and paired structural spokes.
  ring(7.10,7.10,-1.30,1.34,iron);
  ring(7.1,7.54,1.34,1.78,silver); ring(7.54,8.05,1.78,1.78,ivory);
  ring(8.05,8.52,1.78,1.78,"#263944",32,steel);
  ring(8.52,8.91,1.78,1.65,silk); ring(8.91,9.3,1.65,1.12,silver);
  ring(9.3,9.3,1.12,-1.1,ivory);ring(9.3,8.85,-1.1,-1.63,silver);ring(8.85,7.10,-1.63,-1.30,iron);
  for(let i=0;i<60;i++){
    const a=TAU*(i+.1)/60,b=TAU*(i+.74)/60;
    face([polar(8.12,a,1.8),polar(8.12,b,1.8),polar(8.38,b,1.8),polar(8.38,a,1.8)],
      i%8===0?"#ffe3b1":i%3===0?"#788a8c":"#a8c3c5",window);
    if(i%5===0){
      const radial=[Math.cos(a),Math.sin(a),0],tangent=[-radial[1],radial[0],0];
      block(polar(8.2,a,0),[radial,tangent,axes[2]],[1.18,.24,1.87],silver,steel);
    }
  }
  for(let i=0;i<6;i++) {
    const a=i*TAU/6+.19;
    beam(polar(1.65,a,1),polar(7.5,a,.9),.43,silver,.68);
    beam(polar(1.2,a,-1.1),polar(7.5,a,-.7),.38,iron);
    beam(polar(3.2,a,-.8),polar(5.5,a,.9),.18,bronze);
    beam(polar(1.8,a+.20,.96),polar(6.6,a,.96),.16,ivory);
  }
  const hub=(z1,z2,r,r2,paint)=>shaft(polar(0,0,z1),polar(0,0,z2),r,paint,hull,20,r2);
  hub(-6,-4,1.3,2.1,silver);hub(-4,3.5,2.1,2.1,ivory);hub(3.5,4.2,2.65,2.65,iron);hub(4.2,5.1,2.61,1.73,silk);hub(5.1,5.6,1.68,1.45,bronze);
  for(const z of [-3.6,-2.8,-1.9,2.8])hub(z,z+.18,2.23,2.23,silver);
  hub(5.58,5.72,1.43,1.34,iron);
  for(let i=0;i<10;i++){
    const a=TAU*i/10,b=a+TAU/10;
    face([polar(1.33,a,5.72),polar(1.33,b,5.72),polar(.70,b,6.62),polar(.70,a,6.62)],"#384c60",steel);
    beam(polar(1.34,a,5.71),polar(.70,a,6.64),.068,silver);
  }
  hub(6.6,6.67,.74,.72,ivory);hub(6.67,6.71,.56,.52,"#223040");
  // A working photovoltaic array has two articulated wings, busbars and blanket divisions.
  for(const side of [-1,1]){
    const x0=side<0?-12:5.8,z=-11, tip=x0+side*14;
    beam([x0,2,z],[tip,2,z],.42,ivory);
    beam([x0,1.1,z],[tip,1.7,z],.19,iron);
    for(let i=0;i<7;i++){
      const x=x0+side*(i*1.9+.9); const panelDepth=3.5;
      for(const wing of [-1,1]){
        const a=[x-side*.84,2.12,z+wing*.43],b=[x+side*.84,2.12,z+wing*.43];
        const c=add(b,[0,panelDepth*.43,wing*panelDepth]),d=add(a,[0,panelDepth*.43,wing*panelDepth]);
        face([a,b,c,d],i%3?"#354960":"#485468",solar);
        beam(c,d,.085,bronze);beam(a,d,.085,bronze);
      }
    }
  }
  // Observatory spine, equipment canisters and a parabolic radio telescope.
  shaft([-4,.9,-6.8],[8,.3,-6.8],1.28,ivory,hull,14);
  for(let x=-3;x<=8;x+=1.38)shaft([x,.72,-6.8],[x+.16,.72,-6.8],1.39,silver,steel,14);
  for(const x of [3.7,12.7]){
    shaft([x,-1.65,-4.8],[x,-1.65,-8.6],1.04,silver,hull,12,.87);
    shaft([x,-1.65,-8.6],[x,-1.65,-9.1],.87,bronze,steel,12,.53);
  }
  beam([1,1,-7],[1,5.9,-7],.28,ivory);
  const dishAxis=unit([.34,.72,.48]), dishCenter=[1,5.6,-7.2];
  const da=unit(cross(dishAxis,[0,1,0])),db=cross(dishAxis,da);
  const dish=(r,a)=>add(dishCenter,add(add(mul(da,r*Math.cos(a)),mul(db,r*Math.sin(a))),mul(dishAxis,r*r*.19)));
  for(let i=0;i<18;i++){
    const a=i*TAU/18,b=(i+1)*TAU/18;
    face([dish(0,0),dish(1,a),dish(1,b)],ivory);
    face([dish(1,a),dish(2.12,a),dish(2.12,b),dish(1,b)],i%3?silk:silver);
    if(i%6===0)beam(dish(1.98,a),add(dishCenter,mul(dishAxis,1.48)),.067,iron);
  }
  shaft(add(dishCenter,mul(dishAxis,1.34)),add(dishCenter,mul(dishAxis,1.70)),.17,bronze,steel);

  // The cutaway teaching bay has one open viewing face. Its outer walls also form the indoor world.
  const cx=8, front=7, back=-5.7;
  box(cx,-2.92,.55,10.8,.46,13.4,silver,steel);
  box(cx,-2.66,.53,10.35,.08,13.18,"#667275",floor);
  box(cx,3.29,.58,10.65,.43,13.3,ivory);
  box(cx,3.03,.60,10.1,.08,12.9,"#d4c8b3",matte);
  box(cx,.13,back,10.65,6.44,.36,silver,steel);
  box(cx,.12,back+.20,10.14,5.74,.07,"#b5b5a3",matte);
  for(const side of [-1,1]){
    const x=cx+side*5.13;
    box(x,-1.98,.65,.38,1.30,12.76,ivory);
    box(x,2.59,.65,.38,.99,12.76,silver);
    for(const z of [-5.4,-2.9,-.35,2.19,4.72,6.93]){
      box(x,.49,z,.48,4.33,.21,silver,steel);
      beam([x-side*.01,2.1,z],[x-side*.76,3.02,z],.22,ivory);
      box(x-side*.15,-1.30,z,.21,.08,.28,accent,light);
    }
    box(x,0,front,.55,5.94,.76,iron,steel);
    box(x,.4,front+.42,.23,4.33,.07,ivory);
    box(x,.42,front+.48,.075,2.47,.05,accent,light);
    beam([x,2.36,front+.04],[x-side*.84,3.25,front+.04],.41,silver);
    for(let i=0;i<6;i++)box(x+side*.24,-2.14,-4.26+2*i,.12,.47,1.54,i%3?iron:bronze,steel);
  }
  // Faceted glazing, narrow mullions and tapered sponsons follow the pressure shell.
  for(const side of [-1,1]){
    const x=cx+side*5.14;
    for(const z of [-5.36,-2.86,-.31,2.22,4.76]){
      const end=Math.min(z+2.42,front-.13);
      face([[x,-1.34,z],[x,-1.34,end],[x,2.15,end],[x,2.15,z]],"#70a4b1",glass);
    }
    const inner=cx+side*1.77,outer=cx+side*4.92;
    const a=[inner,-2.52,front+.10],b=[outer,-2.52,front+.10],c=[outer,2.18,front+.08],d=[cx+side*4.30,2.99,front-.02],e=[inner,2.99,front-.02];
    face([a,b,c,d,e],"#73a4b4",glass);
    beam(a,e,.14,iron);beam(b,c,.085,silver);beam(c,d,.11,silver);
    const chin=[cx+side*4.16,-2.81,front+.22],belly=[cx+side*4.15,-3.65,front-.66];
    face([chin,belly,[cx+side*5.05,-3.46,front-.82],[x,-2.81,front+.04]],iron,steel);
    const haunch=[x,2.45,front],peak=[cx+side*4.33,3.49,front-.22];
    face([haunch,peak,[cx+side*4.32,3.49,-5.35],[x,2.45,-5.35]],silver,steel);
    beam([x+side*.12,-2.56,-4.95],[x+side*.12,-2.56,6.7],.14,bronze);
    for(let i=0;i<4;i++){
      const z=-3.9+i*2.85;
      box(cx+side*3.71,3.56,z,1.11,.16,2.32,iron,steel);
      for(let j=0;j<7;j++)box(cx+side*3.71,3.68,z-.89+j*.29,.94,.085,.12,silver,steel);
    }
    beam([cx+side*2.73,3.62,-4.59],[cx+side*2.73,3.62,5.65],.125,bronze);
    box(cx+side*1.75,3.55,-4.85,1.34,.19,.86,silver,steel);
  }
  // The head of the observation window is continuous above the central flight path.
  face([[cx-1.77,2.24,front+.07],[cx+1.77,2.24,front+.07],[cx+1.77,2.99,front-.02],[cx-1.77,2.99,front-.02]],"#8db3ba",glass);
  box(cx,2.22,front+.09,3.54,.065,.09,iron,steel);
  box(cx,3.29,front,10.8,.60,.84,silver);
  box(cx,-2.80,front+.05,10.8,.48,.83,iron,steel);
  for(let i=-4;i<=4;i++)box(cx+i*1.02,-2.54,front+.14,.45,.025,.32,gold,steel);
  // Layered warm timber desktops with graphite chair shells, a wall slate and strip lights.
  furnishings=true;
  box(cx,1.06,back+.30,5.42,2.48,.13,iron,steel);
  face([[cx-2.58,-.04,back+.39],[cx+2.58,-.04,back+.39],[cx+2.58,2.14,back+.39],[cx-2.58,2.14,back+.39]],"#264c53",display);
  box(cx,-.30,back+.52,5.7,.12,.48,"#ab865e",wood);
  for(const side of [-1,1]){
    const x=cx+side*2.88;
    for(const z of [-1.76,2.44]){
      box(x,-1.60,z,2.5,.15,1.17,"#bb9972",wood);
      box(x,-1.71,z,2.39,.14,1.06,iron,steel);
      for(const dx of [-.99,.99])box(x+dx,-2.16,z,.10,.9,.78,silver,steel);
      box(x,-1.46,z-.10,.70,.075,.46,"#394a56",steel);
      box(x-.77,-1.44,z+.03,.43,.075,.42,"#c8d0b6",matte);
      box(x,-1.99,z+1.00,.77,.13,.61,iron);
      box(x,-1.71,z+1.28,.77,.58,.095,"#8c664f",wood);
      shaft([x,-2.58,z+1],[x,-2.05,z+1],.075,silver,steel);
      box(x,-2.57,z+1,.65,.065,.51,dark);
    }
    const shelfX=cx+side*3.86;
    for(let j=0;j<3;j++){
      const y=-1.52+j*.63;
      box(shelfX,y,-5.19,1.76,.11,.64,bronze,wood);
      for(let b=0;b<6;b++){
        const color=[ivory,"#596c6d","#98735e","#83919b"][Math.abs(j+b)%4];
        box(shelfX-.65+b*.19,y+.24,-5.18,.13,.32+(b%3)*.06,.38,color,matte);
      }
    }
    for(const z of [-3.9,.2,4.25]){
      box(cx+side*2.84,2.97,z,.23,.09,2.52,iron);
      box(cx+side*2.84,2.90,z,.14,.035,2.36,"#ffe7b9",light);
    }
  }
  // Compact planters make the scale of the benches and the daylight windows readable.
  for(const [x,z] of [[4.13,-3.51],[11.96,-3.5],[12.10,5.31]]){
    shaft([x,-2.60,z],[x,-1.95,z],.36,"#9f835f",wood,10,.48);
    shaft([x,-1.99,z],[x,-1.94,z],.46,"#35463b",matte,10);
    for(let i=0;i<11;i++){
      const a=i*2.399,b=1+(i%3)*.13;
      const base=[x,-1.93,z],mid=[x+Math.cos(a)*.32,-1.93+b*.64,z+Math.sin(a)*.32];
      const tip=[x+Math.cos(a)*.70,-1.93+b*.83,z+Math.sin(a)*.70];
      const wing=[Math.sin(a)*.14,.045,-Math.cos(a)*.14];
      face([base,add(mid,wing),tip,mid],i%2?"#719475":"#4d7866",matte);
      face([base,mid,tip,sub(mid,wing)],i%2?"#547e67":"#81a383",matte);
    }
  }
  furnishings=false;
  // Low-profile mast and antennas break the silhouette without adding navigable objects.
  beam([11,3.51,-3.18],[11,7.46,-3.18],.16,ivory);
  beam([10.25,6.42,-3.18],[11.81,6.42,-3.18],.14,silver);
  box(11,7.53,-3.18,.15,.13,.15,gold,light);
  return faces;
}
