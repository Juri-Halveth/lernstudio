import {cameraAt,createStation,createFlightPlan,flightShot} from "./quest-flight-scene.mjs";
import {gpuRenderer,cpuRenderer} from "./quest-flight-renderer.mjs";
import {lessonSound} from "./lesson-sound.mjs";

const VIEW_SHIFT_MS=1300;
const roomViews=[-.56,0,.78,-.31];
const skyURL=new URL("./quest-orbit-sky.webp",import.meta.url).href;

export function mountQuestFlight(canvas,{track}) {
  const doc=canvas.ownerDocument,win=doc.defaultView;
  const motion=win.matchMedia("(prefers-reduced-motion: reduce)");
  const faces=createStation(track);
  const scope=new win.AbortController();
  const bind=(node,event,handler)=>node.addEventListener(event,handler,{signal:scope.signal});
  let gl,renderer,backup,image,disposed=false;
  let endWind;
  let progress=0,plan=createFlightPlan(track),startTime=null,onLand=null,revision=0,frame=0;
  let view=0,viewFrom=0,viewTo=0,viewStart=null;
  let depth=0,depthFrom=0,depthTo=0;
  let width=0,height=0,scale=1,lastFrame=0,slowFrames=0;
  const target=()=>backup || canvas;
  function fit() {
    const rect=canvas.getBoundingClientRect();
    width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    const budget=renderer?.kind==="webgl"?1_600_000:840_000;
    const dpr=Math.min(win.devicePixelRatio || 1,1.65,Math.sqrt(budget/(width*height)))*scale;
    const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));
    if(target().width!==w)target().width=w;
    if(target().height!==h)target().height=h;
  }
  function record(state) {
    const shot=flightShot(progress),kind=renderer?.kind || "static";
    if(canvas.dataset.route===plan.key && canvas.dataset.motion===state &&
       canvas.dataset.shot===shot && canvas.dataset.renderer===kind)return;
    canvas.dataset.route=plan.key;
    canvas.dataset.routeFamily=plan.family;
    canvas.dataset.flightMs=String(plan.duration);
    canvas.dataset.motion=state;
    canvas.dataset.shot=shot;
    canvas.dataset.visibleTargets=state==="docked"?"0":"1";
    canvas.dataset.renderer=kind;
    canvas.dataset.arrived=String(state==="docked");
  }
  function paint() {
    if(disposed || !renderer)return;
    const c=target();
    renderer.draw(cameraAt(progress,width/height,plan,view,depth),c.width,c.height);
  }
  function queue() {if(!disposed && !doc.hidden && !frame)frame=win.requestAnimationFrame(render)}
  function silence() {
    endWind?.();
    endWind=null;
  }
  function finish() {
    silence();
    const callback=onLand,token=revision;
    progress=1;startTime=null;onLand=null;
    record("docked");if(!doc.hidden)paint();
    if(callback)win.queueMicrotask(()=>{if(!disposed && token===revision)callback()});
  }
  function updateView(now) {
    if(viewStart===null)return;
    const t=Math.max(0,Math.min(1,(now-viewStart)/VIEW_SHIFT_MS));
    const blend=t*t*(3-2*t);
    view=viewFrom+(viewTo-viewFrom)*blend;
    depth=depthFrom+(depthTo-depthFrom)*blend;
    if(t===1)viewStart=null;
  }
  function settleView() {
    view=viewTo;depth=depthTo;viewStart=null;
  }
  function render(now) {
    frame=0;
    if(disposed||doc.hidden)return;
    if(startTime!==null){
      if(now-startTime>=plan.duration){finish();return}
      progress=Math.max(0,(now-startTime)/plan.duration);
      record("travelling");
      // Reduce fill cost when the actual frame cadence drops on an integrated GPU.
      if(lastFrame && now-lastFrame>83)slowFrames++;
      if(slowFrames>=5 && scale>.65){scale=Math.max(.65,scale*.82);slowFrames=0;fit()}
      lastFrame=now;
    }
    updateView(now);
    paint();if(startTime!==null || viewStart!==null)queue();
  }
  function clearBackup(){
    if(backup){backup.remove();backup=null}
  }
  function fallback(needsSurface=false) {
    renderer?.dispose();renderer=null;
    if(needsSurface && !backup){
      backup=doc.createElement("canvas");
      backup.setAttribute("aria-hidden","true");
      Object.assign(backup.style,{position:"absolute",inset:"0",width:"100%",height:"100%",pointerEvents:"none"});
      canvas.after(backup);
    }
    const ctx=target().getContext("2d",{alpha:false});
    if(ctx)renderer=cpuRenderer(ctx,faces);
    else {
      clearBackup();
      canvas.style.backgroundImage="url("+skyURL+")";
      canvas.style.backgroundSize="450% auto";
      canvas.style.backgroundPosition="39% 57%";
    }
    if(image && renderer)renderer.skyImage(image);
  }
  function init() {
    try{gl=canvas.getContext("webgl",{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:"low-power"})}
    catch {gl=null}
    if(gl){
      try{renderer=gpuRenderer(gl,faces)}
      catch {fallback(true)}
    }else fallback();
  }
  init();
  bind(canvas,"webglcontextlost",event=>{
    event.preventDefault();fallback(true);record(startTime===null?(progress===1?"docked":"staged"):"travelling");fit();queue();
  });
  bind(canvas,"webglcontextrestored",()=>{
    if(disposed)return;
    try{
      const restored=gpuRenderer(gl,faces);
      renderer?.dispose();renderer=restored;clearBackup();
      if(image)renderer.skyImage(image);
      fit();record(startTime===null?(progress===1?"docked":"staged"):"travelling");queue();
    }catch{ /* The current CPU surface continues to present the scene. */ }
  });
  const sky=new win.Image();
  sky.onload=()=>{if(!disposed){image=sky;renderer?.skyImage(sky);queue()}};
  sky.src=skyURL;
  const sizes=new win.ResizeObserver(()=>{fit();queue()});sizes.observe(canvas);
  bind(motion,"change",()=>{
    if(!motion.matches)return;
    settleView();
    if(startTime!==null)finish();else queue();
  });
  bind(doc,"visibilitychange",()=>{
    if(doc.hidden){
      settleView();
      if(startTime!==null)finish();
    }else queue();
  });
  function selectStage(stage,landed) {
    silence();
    revision++;
    plan=createFlightPlan(track,stage);
    progress=landed?1:0;startTime=null;onLand=null;lastFrame=0;slowFrames=0;
    viewTo=0;depthTo=0;settleView();record(landed?"docked":"staged");
  }
  function enterRoomView(nextView,nextDepth) {
    if(disposed || progress!==1 || (viewTo===nextView && depthTo===nextDepth))return;
    updateView(win.performance.now());
    viewFrom=view;viewTo=nextView;depthFrom=depth;depthTo=nextDepth;
    if(motion.matches || doc.hidden || !renderer)settleView();
    else viewStart=win.performance.now();
    queue();
  }
  bind(canvas.parentElement,"lesson-checkpoint",({detail})=>{
    if(Number.isInteger(detail?.index) && detail.index>=0 && detail.index<=3)
      enterRoomView(viewTo,detail.index);
  });
  fit();record("staged");queue();
  return {
    stage(next) {
      if(disposed)return;
      selectStage(next,false);queue();
    },
    dock(next) {
      if(disposed)return;
      selectStage(next,true);fit();paint();
    },
    shiftView(station) {
      if(roomViews[station]!==undefined)enterRoomView(roomViews[station],depthTo);
    },
    launch(next,callback) {
      if(disposed||startTime!==null||progress===1)return;
      selectStage(next,false);
      onLand=callback;
      if(motion.matches || doc.hidden || !renderer){finish();return}
      startTime=win.performance.now();lastFrame=0;
      endWind=lessonSound(doc).beginWind("approach",plan.duration);
      record("travelling");queue();
    },
    dispose() {
      silence();
      disposed=true;revision++;onLand=null;scope.abort();sizes.disconnect();
      sky.onload=null;win.cancelAnimationFrame(frame);renderer?.dispose();clearBackup();
      const context=gl;
      if(context)win.queueMicrotask(()=>{if(!canvas.isConnected)context.getExtension("WEBGL_lose_context")?.loseContext()});
    }
  };
}
