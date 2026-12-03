import {add,sub,mul,dot,cross,unit,viewBasis} from "./quest-flight-scene.mjs";

const SUN=unit([-.58,.65,.60]);
const LIGHT_RIGHT=unit(cross([0,1,0],SUN));
const LIGHT_UP=cross(SUN,LIGHT_RIGHT);
const lightFunction=`
vec3 lightSpace(vec3 p){
  return vec3(dot(p,vec3(${LIGHT_RIGHT}))/34.0,dot(p,vec3(${LIGHT_UP}))/30.0,-dot(p,vec3(${SUN}))/37.0);
}`;
const skyVertex=`
attribute vec2 corner;
varying vec2 screen;
void main(){ screen=corner; gl_Position=vec4(corner,1.0,1.0); }`;
const skyFragment=`
precision highp float;
varying vec2 screen;
uniform vec3 front,right,up;
uniform vec2 lens,shift;
uniform sampler2D sky;
uniform float loaded;
void main(){
  vec2 slope=(screen-shift)*lens;
  vec3 ray=normalize(front+right*slope.x+up*slope.y);
  vec2 uv=vec2(.5+atan(ray.x,-ray.z)/6.2831853,.5-asin(ray.y)/3.14159265);
  vec3 night=mix(vec3(.045,.065,.115),vec3(.11,.18,.25),clamp(-ray.y,0.,1.));
  gl_FragColor=vec4(mix(night,texture2D(sky,uv).rgb,loaded),1.);
}`;
const shadowVertex=`
attribute vec3 place;
${lightFunction}
void main(){gl_Position=vec4(lightSpace(place),1.);}`;
const shadowFragment=`
precision highp float;
void main(){
  vec2 depth=fract(gl_FragCoord.z*vec2(1.,255.));depth.x-=depth.y/255.;
  gl_FragColor=vec4(depth,0.,1.);
}`;
const sceneVertex=`
attribute vec3 place,normal,albedo;
attribute vec2 surface;
attribute float material;
uniform vec3 eye,front,right,up;
uniform vec2 lens,shift;
varying vec3 world,norm,tint,shadowPoint;
varying vec2 uv;
varying float kind;
${lightFunction}
void main(){
  world=place; norm=normal; tint=albedo; uv=surface; kind=material;
  shadowPoint=lightSpace(place)*.5+.5;
  vec3 offset=place-eye;
  float depth=dot(offset,front);
  vec2 frame=vec2(dot(offset,right),dot(offset,up))/lens+shift*depth;
  gl_Position=vec4(frame,depth*1.00096-.24012,depth);
}`;
const sceneFragment=`
precision highp float;
varying vec3 world,norm,tint,shadowPoint;
varying vec2 uv;
varying float kind;
uniform sampler2D shadowMap,skyMirror;
uniform vec3 eye;
uniform float shadowOn;
float hash(vec2 p){return fract(sin(dot(mod(p,200.),vec2(12.9898,78.233)))*4375.5);}
float border(vec2 q,float edge){
  vec2 f=min(fract(q),1.-fract(q));
  return 1.-smoothstep(edge,edge*2.+.001,min(f.x,f.y));
}
float shadowTap(vec2 delta,float bias){
  vec2 packedDepth=texture2D(shadowMap,shadowPoint.xy+delta).rg;
  return step(shadowPoint.z-bias,dot(packedDepth,vec2(1.,1./255.)));
}
void main(){
  vec3 view=normalize(eye-world),n=normalize(norm);
  if(dot(n,view)<0.)n=-n;
  vec3 sun=vec3(${SUN});
  float incidence=max(0.,dot(n,sun)),bias=.0013+.0026*(1.-incidence);
  float cover=(shadowTap(vec2(-.65,-.65)/1024.,bias)+shadowTap(vec2(.65,-.65)/1024.,bias)
    +shadowTap(vec2(-.65,.65)/1024.,bias)+shadowTap(vec2(.65,.65)/1024.,bias))*.25;
  cover=mix(1.,cover,shadowOn);
  float diffuse=incidence*cover;
  vec3 base=tint;
  float polish=.16,shine=28.;
  float distanceToEye=length(eye-world);
  float detail=1.-smoothstep(16.,72.,distanceToEye);
  if(kind>8.5){
    vec3 reflected=reflect(-view,n);
    vec2 sampleUV=vec2(.5+atan(reflected.x,-reflected.z)/6.2831853,.5-asin(reflected.y)/3.14159265);
    vec3 env=texture2D(skyMirror,sampleUV).rgb;
    float fresnel=pow(1.-clamp(dot(n,view),0.,1.),2.);
    gl_FragColor=vec4(mix(vec3(.24,.41,.47),env,.68)+vec3(.075,.13,.14)*fresnel,.17+.36*fresnel);
    return;
  }
  if(kind<.5){
    vec2 q=uv/vec2(2.15,1.34);
    base*=.98+.028*hash(floor(q))-.11*detail*border(q,.008);
    float rivet=1.-smoothstep(.012,.036,length((fract(q)-.04)*vec2(1.7,1.)));
    base*=1.-rivet*.2*detail;
  }else if(kind<1.5){
    base*=.96+.035*detail*sin(uv.y*39.+uv.x*2.7);polish=.35;shine=52.;
  }else if(kind<2.5){
    vec2 q=uv*vec2(3.6,4.2);
    base=mix(base*(.70+.14*hash(floor(q))),vec3(.68,.53,.32),border(q,.014)*(.4+.6*detail));
    polish=.58;shine=65.;
  }else if(kind<3.5){gl_FragColor=vec4(base,1.);return;}
  else if(kind<4.5){
    float grain=sin(uv.x*49.+1.8*sin(uv.y*4.+uv.x*2.2));
    base*=.96+.05*grain*detail;polish=.10;
  }else if(kind<5.5){
    base*=.94-.24*border(uv/vec2(1.36,1.82),.009);polish=.09;
  }else if(kind<6.5){
    vec2 d=uv-vec2(2.64,1.05);
    float orbit=1.-smoothstep(.012,.033,abs(length(d*vec2(.65,1.45))-.73));
    orbit=max(orbit,1.-smoothstep(.012,.027,abs(length(d*vec2(.83,1.27))-.46)));
    float globe=1.-smoothstep(.19,.21,length(d));
    float dot1=1.-smoothstep(.043,.058,length(d-vec2(.80,.35)));
    base=mix(base,vec3(.58,.78,.70),max(orbit*.74,max(globe*.82,dot1)));
    base+=vec3(.018,.032,.029)*(1.-border(uv*5.,.025));
    gl_FragColor=vec4(base,1.);return;
  }else if(kind<7.5){gl_FragColor=vec4(base*(.80+.20*max(n.y,0.)),1.);return;}
  else polish=.055;
  float interior=step(2.67,world.x)*step(world.x,13.3)*step(-5.65,world.z)*step(world.z,7.1)*step(-2.70,world.y)*step(world.y,3.10);
  vec3 ambient=mix(vec3(.24,.32,.43),vec3(.53,.56,.54),interior);
  float nearWindows=clamp(abs(world.x-8.)/5.,0.,1.);
  ambient+=interior*mix(vec3(.066,.043,.012),vec3(.025,.065,.09),nearWindows);
  vec3 lighting=ambient+vec3(.98,.85,.66)*diffuse;
  float spec=pow(max(0.,dot(n,normalize(sun+view))),shine)*polish*cover;
  float edge=pow(1.-clamp(dot(n,view),0.,1.),3.)*.085;
  vec3 result=base*lighting+vec3(1.,.89,.71)*spec+vec3(.48,.64,.80)*edge;
  gl_FragColor=vec4(min(result,vec3(1.)),1.);
}`;

function makeProgram(gl,vs,fs) {
  const program=gl.createProgram();
  const shaders=[];
  try{
    for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type);
      shaders.push(shader);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    return program;
  }catch(error){gl.deleteProgram(program);throw error}
  finally{for(const shader of shaders)gl.deleteShader(shader)}
}
function cameraSettings(camera,width,height) {
  const basis=viewBasis(camera), tangent=Math.tan(camera.fov*Math.PI/360);
  return {...basis,eye:camera.eye,lens:[tangent*width/height,tangent],shift:camera.shift};
}
export function gpuRenderer(gl,faces) {
  const programs=[],buffers=[],textures=[];
  let fbo,depthBuffer,ready=false,haveShadow=false;
  function dispose() {
    programs.forEach(v=>gl.deleteProgram(v));buffers.forEach(v=>gl.deleteBuffer(v));textures.forEach(v=>gl.deleteTexture(v));
    if(fbo)gl.deleteFramebuffer(fbo);
    if(depthBuffer)gl.deleteRenderbuffer(depthBuffer);
  }
  function program(vertex,fragment,attributes,uniforms){
    const id=makeProgram(gl,vertex,fragment);programs.push(id);
    return {id,attrs:Object.fromEntries(attributes.map(n=>[n,gl.getAttribLocation(id,n)])),u:Object.fromEntries(uniforms.map(n=>[n,gl.getUniformLocation(id,n)]))};
  }
  function buffer(data){const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return b}
  function texture(w,h,filter,pixels){
    const t=gl.createTexture();textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return t;
  }
  const enabled=new Set();
  function attributes(p,b,layout,stride){
    gl.useProgram(p.id);gl.bindBuffer(gl.ARRAY_BUFFER,b);
    const next=new Set();
    for(const [key,[size,offset]] of Object.entries(layout)){
      const loc=p.attrs[key];
      if(!(loc>=0))continue;
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,offset*4);next.add(loc);
    }
    for(const loc of enabled)if(!next.has(loc))gl.disableVertexAttribArray(loc);
    enabled.clear();next.forEach(loc=>enabled.add(loc));
  }
  const layout={place:[3,0],normal:[3,3],albedo:[3,6],surface:[2,9],material:[1,11]};
  const cameraNames=["eye","front","right","up","lens","shift"];
  function cameraUniforms(p,view) {
    for(const name of ["eye","front","right","up"])if(p.u[name]!=null)gl.uniform3fv(p.u[name],view[name]);
    for(const name of ["shift","lens"])gl.uniform2fv(p.u[name],view[name]);
  }
  try{
    const sky=program(skyVertex,skyFragment,["corner"],[...cameraNames,"sky","loaded"]);
    const station=program(sceneVertex,sceneFragment,Object.keys(layout),[...cameraNames,"shadowMap","shadowOn","skyMirror"]);
    const shadows=program(shadowVertex,shadowFragment,["place"],[]);
    const corners=buffer([-1,-1,3,-1,-1,3]);
    const mesh=[];
    function append(f){
      for(let i=1;i<f.points.length-1;i++)for(const j of [0,i,i+1])mesh.push(...f.points[j],...f.normal,...f.color,...f.coords[j],f.mat);
    }
    faces.filter(f=>f.mat!==9).forEach(append);
    const opaque=mesh.length/12;
    faces.filter(f=>f.mat===9).forEach(append);
    const vertices=buffer(mesh),length=mesh.length/12;
    const background=texture(1,1,gl.LINEAR,new Uint8Array([9,15,28,255]));
    const map=texture(1024,1024,gl.NEAREST,null);
    fbo=gl.createFramebuffer();depthBuffer=gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depthBuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0);
    haveShadow=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    if(haveShadow){
      gl.viewport(0,0,1024,1024);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DITHER);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.7,2.0);
      gl.enable(gl.DEPTH_TEST);attributes(shadows,vertices,{place:layout.place},12);gl.drawArrays(gl.TRIANGLES,0,opaque);
      gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.DITHER);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    return {kind:"webgl",dispose,
      skyImage(img){
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,background);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);ready=true;
      },
      draw(camera,w,h){
        const view=cameraSettings(camera,w,h);
        gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
        attributes(sky,corners,{corner:[2,0]},2);cameraUniforms(sky,view);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,background);
        gl.uniform1i(sky.u.sky,0);gl.uniform1f(sky.u.loaded,ready?1:0);gl.drawArrays(gl.TRIANGLES,0,3);
        gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);attributes(station,vertices,layout,12);cameraUniforms(station,view);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,map);
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,background);gl.uniform1i(station.u.skyMirror,1);
        gl.uniform1i(station.u.shadowMap,0);gl.uniform1f(station.u.shadowOn,haveShadow?1:0);gl.drawArrays(gl.TRIANGLES,0,opaque);
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES,opaque,length-opaque);
        gl.depthMask(true);gl.disable(gl.BLEND);
      }
    };
  }catch(error){dispose();throw error}
}

function nearClip(vertices) {
  const clipped=[];
  let a=vertices.at(-1);
  for(const b of vertices){
    if((a[2]>.12)!==(b[2]>.12)){
      const t=(.12-a[2])/(b[2]-a[2]);
      clipped.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.12]);
    }
    if(b[2]>.12)clipped.push(b);
    a=b;
  }
  return clipped;
}
export function cpuRenderer(ctx,faces) {
  let panorama=null;
  function sky(view,camera,w,h){
    const night=ctx.createLinearGradient(0,0,0,h);
    night.addColorStop(0,"#090f20");night.addColorStop(1,"#243b4c");ctx.fillStyle=night;ctx.fillRect(0,0,w,h);
    if(!panorama)return;
    const {front,lens,shift}=view, yaw=Math.atan2(front[0],-front[2]),pitch=Math.asin(front[1]);
    const focal=h/(2*lens[1]);
    const imgW=focal*2*Math.PI*Math.cos(pitch),imgH=focal*Math.PI;
    const x=(.5+yaw/(Math.PI*2))*imgW,y=(.5-pitch/Math.PI)*imgH;
    ctx.save();ctx.translate(w*(.5+shift[0]/2),h*(.5-shift[1]/2));ctx.rotate(camera.roll);
    ctx.drawImage(panorama,-x,-y,imgW,imgH);
    if(-x>-w)ctx.drawImage(panorama,-x-imgW,-y,imgW,imgH);
    if(imgW-x<w)ctx.drawImage(panorama,imgW-x,-y,imgW,imgH);
    ctx.restore();
  }
  return {kind:"canvas2d",dispose(){panorama=null},skyImage(img){panorama=img},
    draw(camera,w,h){
      const v=cameraSettings(camera,w,h);sky(v,camera,w,h);
      const focal=h/(2*v.lens[1]),cx=w*(.5+v.shift[0]/2),cy=h*(.5-v.shift[1]/2);
      const orbit=world=>{const d=sub(world,camera.eye);return [dot(d,v.right),dot(d,v.up),dot(d,v.front)]};
      const project=([x,y,z])=>[cx+focal*x/z,cy-focal*y/z];
      const visible=[];
      const [x,y,z]=camera.eye;
      const inRoom=x>2.9 && x<13.1 && y>-2.66 && y<3.04 && z>-5.5 && z<7.08;
      for(const f of faces){
        if(f.solid && dot(f.normal,sub(camera.eye,f.center))<=0)continue;
        const center=orbit(f.center),depth=center[2],r=f.radius;
        if(depth+r<=.12||Math.abs(center[0])>(depth+r)*v.lens[0]*1.3+r||Math.abs(center[1])>(depth+r)*v.lens[1]*1.3+r)continue;
        visible.push([depth,f]);
      }
      // Inside this convex room the envelope is behind its furnishings, including
      // large floor polygons whose centroids can lie closer than distant chairs.
      visible.sort((a,b)=>(inRoom && a[1].furnishings!==b[1].furnishings ? Number(a[1].furnishings)-Number(b[1].furnishings) : b[0]-a[0]));
      ctx.lineJoin="round";
      for(const [depth,f] of visible){
        const verts=f.points.map(orbit);
        const poly=(verts.some(p=>p[2]<=.12)?nearClip(verts):verts).map(project);
        if(poly.length<3)continue;
        const towards=unit(sub(camera.eye,f.center)),n=dot(f.normal,towards)<0?mul(f.normal,-1):f.normal;
        const light=Math.max(0,dot(n,SUN)), indoor=f.center[0]>2.67&&f.center[2]>-5.65&&f.center[2]<7.1&&f.center[1]<3.10;
        const ambient=indoor?[.63,.63,.58]:[.30,.39,.48];
        const sunshine=indoor?.42*light:light;
        const shade=f.mat===3||f.mat===7?[1,1,1]:ambient.map((c,i)=>c+sunshine*[.88,.77,.61][i]);
        const rgb=f.color.map((c,i)=>Math.min(255,Math.round(c*shade[i]*255)));
        ctx.fillStyle=f.mat===9?"rgba(73,121,136,"+(.18+.30*Math.pow(1-Math.max(0,dot(n,towards)),2))+")":"rgb("+rgb.join(",")+")";
        ctx.beginPath();
        poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
        if(f.mat===2||f.mat===6){
          ctx.save();ctx.clip();ctx.strokeStyle=f.mat===2?"#b69c645c":"#9acdc4";ctx.lineWidth=f.mat===2?.55:1.2;
          const point=(u,t)=>project(orbit(add(f.points[0],add(mul(sub(f.points[1],f.points[0]),u),mul(sub(f.points.at(-1),f.points[0]),t)))));
          ctx.beginPath();
          if(f.mat===2 && depth>1){
            for(let j=1;j<8;j++){ctx.moveTo(...point(0,j/8));ctx.lineTo(...point(1,j/8))}
            for(let j=1;j<5;j++){ctx.moveTo(...point(j/5,0));ctx.lineTo(...point(j/5,1))}
          }
          if(f.mat===6 && depth>1){
            for(const r of [.17,.31])for(let a=0;a<=40;a++){
              const p=point(.5+Math.cos(a*Math.PI/20)*r,.48+Math.sin(a*Math.PI/20)*r*.69);
              if(a)ctx.lineTo(...p);else ctx.moveTo(...p);
            }
          }
          ctx.stroke();ctx.restore();
        }
      }
    }
  };
}
