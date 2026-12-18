import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {kit,lightMaterials} from './kit.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {town} from './town.js';
import {houses} from './houses.js';
export function viewer(host,select){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;canvas.id='world';host.prepend(canvas);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.12,410),target=new T.Vector3();
 const controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.minPolarAngle=.045;controls.maxPolarAngle=1.66;
 controls.rotateSpeed=.61;controls.zoomSpeed=.88;controls.autoRotateSpeed=.65;controls.enableDamping=false;
 const sky=new T.Mesh(new T.SphereGeometry(315,44,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform float night;
  float rand(vec2 s){return fract(sin(dot(s, vec2(12.9898,78.233)))*43758.5453);}
  float noise(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+vec2(1)),f.x),f.y);}
  void main(){vec3 u=normalize(dir);float h=clamp(u.y*1.85,0.,1.);
  vec2 v=u.xz*2./(max(u.y,0.)+.13);float m=noise(v)*.55+noise(v*2.6)*.28+noise(v*5.)*.17;
  vec3 day=mix(vec3(1.,.939,.82),vec3(.32,.64,.81),sqrt(h));day=mix(day,vec3(1.,.985,.94),smoothstep(.49,.78,m)*.6);
  vec3 dusk=mix(vec3(.92,.57,.43),vec3(.044,.117,.227),pow(h,.45));dusk+=vec3(.25,.18,.22)*smoothstep(.54,.85,m);
  gl_FragColor=vec4(mix(day,dusk,night),1.);}`}));
 scene.add(sky);
 const sun=new T.DirectionalLight('#fff0d4',2.1),ambient=new T.HemisphereLight(0xfffafa,0xeacdaa,1.67);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.00028;renderer.shadowMap.autoUpdate=false;
 Object.assign(sun.shadow.camera,{top:46,bottom:-46,left:-46,right:46,near:.5,far:155});sun.shadow.camera.updateProjectionMatrix();
 scene.add(sun,ambient);let building,street,info,markers=[],lamps=[],id,night=false,walking=false,auto=false,tween=null;
 let moved=false,down=null,seq=0,dirty=true,focus=-1,look=0,tilt=0,last=performance.now(),turn=0,scale=1,pan=null;
 const keys=new Set(),ray=new T.Raycaster(),pt=new T.Vector2();
 const clamp=T.MathUtils.clamp,Vec=T.Vector3;
 function paint(){dirty=true}
 function day(on){
  night=on;sky.material.uniforms.night.value=on?1:0;
  scene.fog=new T.Fog(on?'#9d7482':'#f4e4cd',58,175);
  sun.position.set(on?-40:39,on?22:52,46);
  sun.color.set(on?'#ffac79':'#fff0d9');sun.intensity=on?.87:2.08;
  ambient.intensity=on?.59:1.57;ambient.color.set(on?'#96bbff':'#e9f6ff');ambient.groundColor.set(on?'#34314e':'#e6cdb7');
  for(let l of lamps)l.visible=on;lightMaterials(on);renderer.shadowMap.needsUpdate=true;paint()
 }
 function dispose(g){if(!g)return;scene.remove(g);g.traverse(m=>m.geometry?.dispose())}
 function rebuild(name,labels,anchors){
  id=name;dispose(building);dispose(street);for(let l of lamps)scene.remove(l);lamps=[];
  let k=kit(52);info=houses(name,k);building=k.finish();scene.add(building);
  const lampsAt=town(k,info,name);street=k.finish();scene.add(street);
  for(let pos of lampsAt){let l=new T.PointLight('#ffbf73',34,11);l.position.set(...pos);lamps.push(l);scene.add(l)}
  for(let m of markers){m.el.remove();m.line.remove()}
  markers=anchors.map((p,i)=>{
    let el=document.createElement('button');el.className='pin';el.dataset.n=i;el.title=labels[i];el.setAttribute('aria-label',labels[i]);el.innerHTML='<em></em><span></span>';el.lastChild.textContent=labels[i];el.onclick=()=>go(i,true);host.append(el);
    el.firstChild.textContent=String(i+1);
    const line=document.createElement('i');line.setAttribute('aria-hidden','true');line.className='stopLine';host.prepend(line);
    return {el,line,p:new Vec(...p)}
  });
  day(night);resize(true);reset(true);seq++;
 }
 function setAuto(v){auto=v;controls.autoRotate=v;document.getElementById('auto').setAttribute('aria-pressed',v);paint()}
 function mode(w){
  walking=w;host.classList.toggle('walking',w);controls.enabled=!w;
  document.getElementById('walk').setAttribute('aria-pressed',w);setAuto(false);keys.clear();down=null;pan=null;
 }
 function view(end,to,instant=false){
  tween=null;
  if(instant){controls.target.copy(to);camera.position.copy(end);controls.update();paint();return}
  tween={from:camera.position.clone(),to:end,a:controls.target.clone(),b:to,start:performance.now()};paint()
 }
 function reset(instant=false){
  mode(false);focus=-1;
  target.set(id==='bagong'?2.64:0,info.h*.438,0);
  const a=info.yaw??.38;const w=info.w,d=info.d;
  const needW=(w*Math.cos(a)+d*Math.abs(Math.sin(a)))*(id==='bagong'?.8:1);
  let r=Math.max(info.h*1.38,needW*1.18/camera.aspect)/(.65)+d*.39;
  // Long street fronts need a wider initial view on portrait screens.
  r=Math.min(153,r);scale=r;
  controls.maxDistance=Math.max(99,r);controls.minDistance=Math.min(w,d)*.31;
  const pos=new Vec(target.x+Math.sin(a)*r,target.y+r*.195,Math.cos(a)*r);
  view(pos,target.clone(),instant)
 }
 function go(i,emit){
  mode(false);focus=i;const p=markers[i].p.clone();
  const angle=id==='bagong'&&p.x>3?.945:id==='yuantai'?-.24:.19;
  const n=new Vec(Math.sin(angle),p.y>info.h*.74?.21:.08,Math.cos(angle));
  view(p.clone().addScaledVector(n,Math.max(10,info.h*.72)),p);
  if(emit)select(i)
 }
 function walk(){
  if(walking){reset();return}
  mode(true);focus=-1;tween=null;look=-.1;tilt=.31;
  camera.position.set(-info.w*.13,1.67,info.d/2+Math.max(10,info.h*.83));
  orient();paint()
 }
 function orient(){camera.rotation.order='YXZ';camera.rotation.set(tilt,look,0,'YXZ');paint()}
 function move(dt){
  let dx=(keys.has('a')?-1:0)+(keys.has('d')?1:0)+(pan?.x||0),dz=(keys.has('w')?-1:0)+(keys.has('s')?1:0)+(pan?.y||0);
  if(!dx&&!dz)return;
  let x=camera.position.x+dt*7*(dx*Math.cos(look)+dz*Math.sin(look)),z=camera.position.z+dt*7*(dz*Math.cos(look)-dx*Math.sin(look));
  let w=info.w/2+.8,d=info.d/2+1;
  if(id==='bagong')w=Math.min(16,5+Math.max(0,11-z)*.49);
  const inside=(x,z)=>Math.abs(x)<w&&Math.abs(z)<d;
  if(!inside(x,camera.position.z))camera.position.x=clamp(x,-56,56);
  if(!inside(camera.position.x,z))camera.position.z=clamp(z,-56,56);paint()
 }
 function resize(first){
  const w=host.clientWidth,h=host.clientHeight;if(!h||!w)return;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);paint();
  if(!first&&info&&focus===-1&&!walking&&!auto)reset(true)
 }
 new ResizeObserver(()=>resize(false)).observe(host);
 controls.addEventListener('change',paint);
 controls.addEventListener('start',()=>{tween=null;setAuto(false);focus=-1});
 canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,a:look,b:tilt};moved=false;if(walking)canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!down)return;const a=e.clientX-down.x,b=e.clientY-down.y;if(Math.hypot(a,b)>5)moved=true;if(walking){look=down.a-a*.006;tilt=clamp(down.b-b*.006,-1,1.4);orient()}});
 canvas.addEventListener('pointercancel',()=>down=null);
 canvas.addEventListener('pointerup',e=>{
  if(!down)return;down=null;if(moved||walking||!building)return;
  const b=canvas.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pt,camera);
  const hit=ray.intersectObject(building,true)[0];
  if(hit){let p=hit.point;let best=markers.map(m=>m.p.distanceTo(p));let i=best.indexOf(Math.min(...best));
   if(p.z<0||best[i]>info.h*.65){focus=-1;view(p.clone().lerp(camera.position,.39),p)}
   else go(i,true)}
 });
 const joy=document.getElementById('joy');
 const release=()=>{pan=null;joy.style.setProperty('--x','0px');joy.style.setProperty('--y','0px')};
 function joyMove(e){let r=joy.getBoundingClientRect();pan={x:clamp((e.clientX-r.left-r.width/2)/35,-1,1),y:clamp((e.clientY-r.top-r.height/2)/35,-1,1)};
  joy.style.setProperty('--x',pan.x*22+'px');joy.style.setProperty('--y',pan.y*22+'px')}
 joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joyMove(e)};
 joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))joyMove(e)};joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=release;
 window.addEventListener('keydown',e=>{if(walking&&!/INPUT|TEXTAREA/.test(e.target.tagName))keys.add(e.key.toLowerCase())});
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();release()});
 function tick(now){
  requestAnimationFrame(tick);
  let dt=Math.min(.06,(now-last)/1000);last=now;
  if(tween){let u=clamp((now-tween.start)/670,0,1);u=u*u*(3-2*u);camera.position.lerpVectors(tween.from,tween.to,u);controls.target.lerpVectors(tween.a,tween.b,u);if(u>=1)tween=null;dirty=true}
  if(walking)move(dt);else if(auto||dirty)controls.update(dt);
  if(!dirty&&!auto)return;dirty=false;
  // Keep the foreground facade clear even at portrait overview distances.
  scene.fog.near=Math.max(58,camera.position.length()-32);
  scene.fog.far=scene.fog.near+117;
  sky.position.copy(camera.position);renderer.render(scene,camera);
  const w=host.clientWidth,h=host.clientHeight;
  // Screen-space separation for narrow phones. A thin leader still ends at
  // the projected position on the mesh when a pin has to move.
  const placed=[],small=w<600,space=small?37:43;
  const avoid=Array.from(document.querySelectorAll('#stage .left,#stage .right,#stage .zoom,#stage .tools,#spotBar')).filter(e=>e.offsetWidth).map(e=>{
    const r=e.getBoundingClientRect(),box=host.getBoundingClientRect();return [r.x-box.x,r.y-box.y,r.width,r.height]
  });
  markers.forEach((m,i)=>{
    const p=m.p.clone().project(camera),x=(1+p.x)*w/2,y=(1-p.y)*h/2;
    m.el.hidden=walking||(focus<0&&camera.position.z<info.d/2-.1)||p.z>1||p.z<0||x<-5||x>w+5||y<0||y>h||(focus>=0&&focus!==i);
    m.line.hidden=true;
    if(m.el.hidden)return;
    let X=x,Y=y;
    const clear=(a,b)=>(focus!==i||Math.hypot(a-x,b-y)>48)&&a>19&&a<w-19&&b>19&&b<h-24&&
      !placed.some(([u,v])=>Math.hypot(a-u,b-v)<space)&&
      !avoid.some(([u,v,w,h])=>a>=u-19&&a<=u+w+19&&b>=v-19&&b<=v+h+19);
    if(!clear(x,y)){
     let ok=false;
     for(let r=8;r<=132&&!ok;r+=6)for(let j=0;j<24;j++){
       const a=x+Math.cos((j-6)*Math.PI/12)*r,b=y+Math.sin((j-6)*Math.PI/12)*r;
       if(clear(a,b)){X=a;Y=b;ok=true;break}
     }
     if(ok){
       m.line.hidden=false;m.line.style.width=Math.hypot(Y-y,X-x)+'px';
       m.line.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(Y-y,X-x)+'rad)'
     }
    }
    placed.push([X,Y]);
    m.el.classList.toggle('selected',focus===i);m.el.style.transform='translate('+X+'px,'+Y+'px) translate(-50%,-50%)'

  })
 }
 requestAnimationFrame(tick);
 async function download(){
   let copy=building.clone();copy.name='JiangAn-'+id;copy.userData={kind:'Illustrative 3D building, not a survey',site:id};
   copy.children.forEach(m=>{m.material=new T.MeshStandardMaterial({vertexColors:true,map:m.material.map,roughness:.82,metalness:0,side:T.DoubleSide})});
   let bin=await new GLTFExporter().parseAsync(copy,{binary:true,onlyVisible:true});
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bin],{type:'model/gltf-binary'}));
   a.download=copy.name+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);copy.children.forEach(m=>m.material.dispose())
 }
 return {load:rebuild,day,walk,go,download,auto(){if(walking||focus!==-1)reset(true);setAuto(!auto)},reset:()=>reset(),
  zoom(factor){if(walking){keys.add(factor<1?'w':'s');move(.24);keys.clear();return}
   setAuto(false);tween=null;let v=camera.position.clone().sub(controls.target);v.setLength(clamp(v.length()*factor,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(v);paint()},
  labels(arr){markers.forEach((m,i)=>{m.el.title=m.el.lastChild.textContent=arr[i];m.el.setAttribute('aria-label',arr[i])})}
 }
}
