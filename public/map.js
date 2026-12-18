'use strict';
// Projected OSM way centres, not entrances. © OpenStreetMap contributors, ODbL 1.0.
const CENTRES={"bagong":[114.2945256,30.5887318],"shunfeng":[114.2946,30.5881706],"yuantai":[114.2953789,30.5894261],"zhan":[114.2938967,30.5877327],"august":[114.2944707,30.5890321],"hsbc":[114.2941124,30.5836012],"citi":[114.2937997,30.583016],"orient":[114.2981368,30.5915365],"consulate":[114.2978479,30.5911598],"dazhi":[114.2917138,30.5965538]};
function createAtlas({root,places,select}) {
 const $=k=>document.getElementById(k),canvas=$('base'),ctx=canvas.getContext('2d',{alpha:false}),m=$('landmarks');
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),project=([lon,lat])=>[(lon-114.295)*95910,(30.589-lat)*110860];
 const colors={
 normal:{land:'#f3f4f6',block:'#edf0f4',shop:'#f6f0ed',plaza:'#fbf6ee',public:'#eeeefa',green:'#bce9c5',building:'#e2e6ec',edge:'#d8dee6',sand:'#e4ecd9',water:'#a2d7fa',minor:'#ffffff',path:'#ffffff',major:'#ffe4a2',casing:'#dde1e4',outline:'#f3cc7a',road:'#7b8292',text:'#8491a3',halo:'#fff',park:'#409f67',river:'#448ac3'},
 quiet:{land:'#f3f4f6',block:'#edf0f3',shop:'#f0f1f4',public:'#eceef3',green:'#d5eddc',plaza:'#fff',sand:'#e4ecd9',water:'#b9ddf5',minor:'#fff',path:'#fff',major:'#fff',casing:'#e1e4e7',outline:'#d8dee5',road:'#828b9b',text:'#8190a1',halo:'#fff',park:'#589d78',river:'#538bb8'},
 dark:{land:'#172338',block:'#1d2b41',shop:'#272e41',plaza:'#222d44',public:'#2c344e',green:'#204a43',building:'#22354c',edge:'#1e2e45',water:'#10203a',sand:'#233a45',minor:'#384a64',path:'#38605f',major:'#78674b',casing:'#1d2939',outline:'#8e7854',road:'#b5c2d6',text:'#95abc9',halo:'#18263b',park:'#73d4a6',river:'#88b7e4'}
 };
 let w,h,dpr,s=1,cx=0,cy=0,active=0,eng=false,mode='normal',labels=true,iso=true,frame,camera=null,cursor=null,changed=false,initial=true;
 const bounds={left:-2600,right:3000,top:-3400,bottom:2520};
 let visitor=null;
 const paths=(groups,kind)=>groups.map(row=>{
   let path=new Path2D(),X=1e7,Y=1e7,U=-1e7,V=-1e7;
   for(const p of row.slice(kind?2:1)){
    path.moveTo(p[0],p[1]);
    for(let i=0;i<p.length;i+=2){let x=p[i],y=p[i+1];X=Math.min(x,X);Y=Math.min(y,Y);U=Math.max(x,U);V=Math.max(y,V);if(i)path.lineTo(x,y)}
    if(!kind)path.closePath()
   }
   return {path,k:row[0],name:kind?row[1]:'',p:kind?row[2]:null,X,Y,U,V}
 });
 const blocks=paths(ATLAS.blocks,0),roads=paths(ATLAS.roads,1);
 const items=places.map((b,i)=>{
  const n=document.createElement('button'),im=new Image(),cap=document.createElement('span');im.src='iso/'+b.id+'.webp';im.alt='';
  n.type='button';n.dataset.pin=b.id;n.className='poi';n.append(im,cap);m.append(n);n.onclick=()=>select(i);
  return {id:b.id,i,n,cap,pt:project(CENTRES[b.id])}
 });
 const pos=([x,y])=>[(x-cx)*s+w/2,(y-cy)*s+h/2];
 const mobile=()=>matchMedia('(max-width:760px)').matches;
 function area(){
  const small=mobile(),sheet=$('sheet'),folded=sheet.hidden,sw=sheet.offsetWidth||390;
  const a=small?0:folded?0:sw+38,b=small?0:52,X=a+(w-a-b)*.49;
  let top=small?70:82,bottom=small?(folded?76:sheet.clientHeight+39):75;
  const bar=visitor&&$('guideBar')?.getBoundingClientRect();
  if(bar?.width){
   if(bar.top-top<h-bottom-bar.bottom)top=Math.max(top,bar.bottom+8);
   else bottom=Math.max(bottom,h-bar.top+8)
  }
  return [X,top+(h-top-bottom)*.56,Math.max(120,w-a-b),Math.max(150,h-top-bottom)]
 }
 function size(){return Math.min(4,Math.max(visitor&&mobile() ? .125 : .235,w/4800,h/4600))}
 function limits(){
  s=clamp(s,size(),4.5);
  cx=clamp(cx,bounds.left+w/2/s,bounds.right-w/2/s);cy=clamp(cy,bounds.top+h/2/s,bounds.bottom-h/2/s);
  $('zoomOut').disabled=s<=size()+.001;$('zoomIn').disabled=s>=4.499;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 // The visitor lives only in this map instance. Never clamp a distant fix to the map edge.
 function setVisitor(fix,follow=false){
  const first=!visitor?.follow,pt=fix&&project([fix.longitude,fix.latitude]);
  const valid=pt&&pt[0]>=bounds.left&&pt[0]<=bounds.right&&pt[1]>=bounds.top&&pt[1]<=bounds.bottom;
  visitor=valid?{pt,accuracy:fix.accuracy,heading:fix.heading,follow}:null;
  if(!visitor?.follow&&camera?.following)camera=null;
  if(visitor?.follow)followVisitor(first);
  schedule();
  return !!visitor
 }
 function followVisitor(force,instant=false){
  if(!w||!h||root.hidden||contact.size||mobile()&&document.body.classList.contains('expanded'))return;
  const [X,Y,W,H]=area(),[x,y]=visitor.pt;
  // A dead zone around the target avoids re-panning on every metre of GPS jitter.
  const [u,v]=camera?.following?[(x-camera.tx)*camera.ts+w/2,(y-camera.ty)*camera.ts+h/2]:pos(visitor.pt);
  if(!force&&Math.abs(u-X)<Math.min(86,W*.18)&&Math.abs(v-Y)<Math.min(76,H*.17))return;
  goto(x,y,Math.max(s,mobile()?1.55:2.05),instant,true)
 }
 function drawVisitor([x,y]){
  if(x<-45||x>w+45||y<-45||y>h+45)return;
  const {heading,accuracy}=visitor,dark=mode==='dark';
  const directed=Number.isFinite(heading)&&heading>=0&&heading<360;
  ctx.save();ctx.translate(x,y);
  // The map projection is in metres; the accuracy circle uses the same scale as the ruler.
  if(Number.isFinite(accuracy)&&accuracy>0){
   ctx.beginPath();ctx.arc(0,0,Math.min(accuracy*s,Math.hypot(w,h)+90),0,Math.PI*2);
   ctx.fillStyle=dark?'#41b6ff31':'#1689ff24';ctx.fill();
   ctx.strokeStyle=dark?'#6fcdff99':'#0872fb75';ctx.lineWidth=1.3;ctx.stroke()
  }
  if(directed){
   ctx.rotate(heading*Math.PI/180);
   const beam=ctx.createRadialGradient(0,0,10,0,0,46);
   beam.addColorStop(0,dark?'#6acbffc0':'#1087ffb8');beam.addColorStop(1,'#159aff00');
   ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,46,-Math.PI*.68,-Math.PI*.32);
   ctx.fillStyle=beam;ctx.fill()
  }
  ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);
  ctx.shadowBlur=7*dpr;ctx.shadowColor='#00265d99';ctx.fillStyle='#057aff';ctx.fill();
  ctx.shadowBlur=0;ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.beginPath();
  if(directed){ctx.moveTo(0,-8);ctx.lineTo(6.5,6);ctx.lineTo(0,3);ctx.lineTo(-6.5,6)}
  else ctx.arc(0,0,3.5,0,Math.PI*2);
  ctx.fillStyle='#fff';ctx.fill();ctx.restore()
 }
 function draw(now){
  frame=null;
  if(camera){
   let a=clamp((now-camera.start)/430,0,1);a=a*a*(3-2*a);
   cx=camera.x+(camera.tx-camera.x)*a;cy=camera.y+(camera.ty-camera.y)*a;s=camera.s+(camera.ts-camera.s)*a;
   if(a===1)camera=null;else schedule()
  }
  limits();
  let c=colors[mode],x1=cx-w/(2*s),x2=cx+w/(2*s),y1=cy-h/(2*s),y2=cy+h/(2*s);
  const show=o=>o.X<=x2&&o.U>=x1&&o.Y<=y2&&o.V>=y1;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=c.land;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.scale(s,s);ctx.translate(-x1,-y1);
  let zones=blocks.filter(show),lines=roads.filter(show),minimal=mode==='quiet';
  for(let k of ['block','public','shop','plaza','green','sand','water','building']){
   if(k==='building'&&(minimal||s<.34))continue;
   ctx.fillStyle=c[k];ctx.strokeStyle=c.edge;ctx.lineWidth=.72/s;
   for(let z of zones)if(z.k===k){ctx.fill(z.path,'evenodd'); if(k==='building'&&s>.58)ctx.stroke(z.path)}
  }
  ctx.lineJoin='round';ctx.lineCap='round';
  for(let pass=0;pass<2;pass++){
   let last=0;
   for(let o of lines){
    if(o.k===1&&(minimal||s<.48||pass===0))continue;
    if(o.k===2&&s<.35)continue;
    if(last!==o.k){
     last=o.k;
     ctx.strokeStyle=pass?(last===6?c.major:last===1?c.path:c.minor):last===6?c.outline:c.casing;
     ctx.lineWidth=([0,2.1,3.6,5.8,9,12,17][last]*Math.pow(s,.66)+(pass?0:1.45))/s
    }
    ctx.stroke(o.path)
   }
  }
  ctx.restore();
  const occupied=[],pane=area(),tiny=mobile(),compact=tiny||pane[2]<650;
  const dense=visitor&&tiny&&s<.48&&pane[3]<360;
  const collides=(x,y,W,H,pad=0)=>occupied.some(r=>Math.abs(r.x-x)<(W+r.W)/2+pad&&Math.abs(r.y-y)<(H+r.H)/2+pad);
  const block=(x,y,W,H)=>occupied.push({x,y,W,H});
  const decals=[],visitorPin=visitor&&pos(visitor.pt);
  if(visitorPin)block(...visitorPin,39,39);
  const mapBar=root.querySelector('.mapbar').getBoundingClientRect(),stepBar=document.getElementById('stepper').getBoundingClientRect();
  const sheet=document.getElementById('sheet').getBoundingClientRect();
  if(!tiny&&sheet.width&&(visitor||sheet.x<20))block(sheet.x+sheet.width/2,sheet.y+sheet.height/2,sheet.width,sheet.height);
  for(const r of [mapBar,stepBar])if(r.width)block(r.x+r.width/2,r.y+r.height/2,r.width+4,r.height+4);
  const guide=$('guideBar')?.getBoundingClientRect();
  if(guide?.width)block(guide.x+guide.width/2,guide.y+guide.height/2,guide.width+4,guide.height+4);
  if(visitor&&tiny)block(w/2,31,w,62);
  if(tiny&&sheet.height&&!document.body.classList.contains('expanded'))block(w/2,sheet.y+h/2-19,w,h);
  if(!tiny){const r=document.querySelector('nav').getBoundingClientRect();block(r.x+r.width/2,r.y+r.height/2,r.width,r.height)}
  const Xmargin=tiny?10:6;
  function layout(o,showImage=iso){
   const [u,v]=pos(o.pt),main=o.i===active;
   const thumb=showImage&&!dense&&(main||!compact&&s>.315||tiny&&s>=.5&&pane[3]>388&&o.i<5);
   o.n.classList.toggle('illustrated',thumb);
   const width=o.n.offsetWidth,height=o.n.offsetHeight;
   if(u<-20||v<-22||u>w+20||v>h+24||tiny&&v>h-(sheet.height||0)+20&&!document.body.classList.contains("expanded")){o.n.style.visibility='hidden';return}
   const dirs=[[-.52,-1],[1,.74],[1,-.86],[-.92,.84],[-1,-1.09],[.9,-.55],[-.87,.52],[.97,-.81],[-.83,.77],[-.2,-.54]];
   let [dx,dy]=dirs[o.i],best=1e9,x=u,y=v;
   const spread=clamp(1.65-s,.04,1)*(compact?.8:1);
   let xx=u+(main?0:dx*124*spread),yy=v-(main?(height/2+10):0)+(main?0:dy*84*spread);
   if(!main&&s>1.25)yy-=height*.44;
   function consider(a,b){
    let X=Math.round(clamp(a,width/2+Xmargin,w-width/2-Xmargin)),Y=Math.round(clamp(b,height/2+5,h-height/2-6));
    let score=Math.hypot(X-xx,Y-yy)+Math.hypot(X-u,Y-v)*.14;
    if(collides(X,Y,width,height,dense?2:compact?5:14))score+=999;
    if(tiny&&Y<67+height/2)score+=185;
    if(!main&&Math.abs(X-pos(items[active].pt)[0])<width/2+10&&Math.abs(Y-pos(items[active].pt)[1])<height/2+9)score+=112;
    if(tiny&&Math.abs(X-u)+Math.abs(Y-v)>185)score+=110;
    if(score<best){best=score;x=X;y=Y}
   }
   consider(xx,yy);
   if(best>50)for(let r=1;r<=9||dense&&best>=950&&r<=20;r++)for(let j=0;j<20;j++){
     let t=j*Math.PI/10;consider(u+Math.cos(t)*r*(compact?17:24),v+Math.sin(t)*r*(compact?13:21))
   }
   if(best>=950&&thumb&&(visitor||guide?.width))return layout(o,false);
   o.n.style.visibility=best<950?'visible':'hidden';
   if(best>=950)return;
   o.n.classList.toggle('illustrated',thumb);
   o.n.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
   block(x,y,width+1,height+3);decals.push({x,y,u,v,main,height,width})
  }
  layout(items[active]);
  for(let i of [4,2,3,1,7,8,5,6,9,0])if(i!==active)layout(items[i]);
  function label(str,x,y,siz,color,weight=500,angle=0,outline=3.2){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font=weight+' '+siz+'px "Microsoft YaHei UI","Microsoft YaHei",sans-serif';ctx.fillStyle=color;ctx.strokeStyle=c.halo;ctx.lineJoin='round';ctx.lineWidth=outline;
   if(outline)ctx.strokeText(str,0,0);ctx.fillText(str,0,0);ctx.restore()
  }
  const waterText=(x,y,l,a,z,color)=>{
   let [u,v]=pos([x,y]);if(u<12||v<15||u>w-14||v>h-15||collides(u,v,z*3,z*4))return;
   label(l,u,v,z,color,600,a,0);block(u,v,z*3,z*4)
  };
  waterText(540,306,eng?'Yangtze River':'长　 江',-.996,compact?17:21,c.river);
  waterText(317,97,eng?'Hankou Riverfront':'汉 口 江 滩',-1.14,compact?13:16,c.park);
  if(labels){
   const seen=new Map();
   for(let k=6;k>=2;k--)for(let o of lines){
    if(o.k!==k||!o.name||o.name.length>12||k===2&&s<1.3)continue;
    let p=o.p,seg=[];
    for(let j=2;j<p.length;j+=2){
     let [x,y]=pos([p[j-2],p[j-1]]),[u,v]=pos([p[j],p[j+1]]),len=Math.hypot(u-x,v-y);
     if(len<Math.min(30,o.name.length*5.5))continue;
     for(let m=0,count=Math.ceil(len/320);m<count;m++){
      let f=(m+.5)/count;seg.push({x:x+(u-x)*f,y:y+(v-y)*f,a:Math.atan2(v-y,u-x),len})
     }
    }
    for(let rec of seg.sort((a,b)=>b.len-a.len)){
     let {x,y,a}=rec;if(x<20||x>w-15||y<12||y>h-12)continue;
     if(Math.abs(a)>Math.PI/2)a+=Math.PI;
     const sz=(k>4?14:k>3?13:12)-(compact?1:0),L=o.name.length*(sz+1);
     let W=Math.abs(Math.cos(a))*L+16,H=Math.abs(Math.sin(a))*L+18;
     if(collides(x,y,W,H,7)||(seen.get(o.name)||[]).some(([u,v])=>Math.hypot(x-u,y-v)<395))continue;
     label(o.name,x,y,sz,k===6&&mode==='normal'?'#997431':c.road,k>4?600:500,a,mode==='dark'?2:3);
     block(x,y,W,H);if(!seen.has(o.name))seen.set(o.name,[]);seen.get(o.name).push([x,y])
    }
   }
   if(!minimal)for(let [kind,name,lon,lat] of ATLAS.names){
    let [x,y]=pos([lon,lat]);if(x<4||x>w-10||y<8||y>h-7||name.length>11||seen.has(name))continue;
    let sz=kind==='rail'?14:12,len=name.length*sz+24;
    if(collides(x,y,len,24,compact?10:16))continue;
    let col=({park:c.park,rail:'#3872bd',health:'#d07980',ferry:'#3e97bf',food:'#dc904b',shop:'#bd83b7'})[kind]||c.text;
    label(name,x+8,y,sz,col,500,0,3.4);
    const u=x-len/2+7;ctx.beginPath();ctx.arc(u,y,kind==='area'?3.5:7,0,Math.PI*2);ctx.fillStyle=col;ctx.strokeStyle=c.halo;ctx.lineWidth=2.5;ctx.stroke();ctx.fill();
    if(kind==='rail')label('M',u,y,9,'#fff',700,0,0);
    else if(kind!=='area'){
     ctx.save();ctx.translate(u,y);ctx.lineWidth=1.05;ctx.strokeStyle='#fff';
     let paths={museum:'M-4 -1L0 -3.5L4 -1ZM-2.5 .3V2M0 .3V2M2.5 .3V2M-3.5 3.5H3.5',school:'M-4 -1L0 -3L4 -1L0 1L-4 -1M-2 1V2.5Q0 4 2 2.5V1',health:'M-3 0H3M0 -3V3',hotel:'M-3 -3V3M3 3V0H-3M-2 -2H-1',food:'M-2 -3V3M2 -3V3M0 -1H-3V-3',park:'M0 -4L-3 1H3ZM0 1V4'};
     ctx.stroke(new Path2D(paths[kind]||'M-3 -2H3V3H-3ZM-1 -2V-3H1V-2'));ctx.restore()
    }
    block(x,y,len,25);seen.set(name,[])
   }
  }
  for(let {x,y,u,v,width,height,main} of decals){
   if(main){ctx.beginPath();ctx.arc(u,v,15,0,Math.PI*2);ctx.fillStyle='#2165ff25';ctx.fill();ctx.strokeStyle='#2863ff45';ctx.lineWidth=1;ctx.stroke()}
   const inside=Math.abs(x-u)<width*.49&&Math.abs(y-v)<height*.48;
   if(!inside){
    ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(clamp(u,x-width*.38,x+width*.38),y+height/2-14);ctx.lineCap='round';
    ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=3.6;ctx.stroke();ctx.lineWidth=1.35;ctx.strokeStyle=main?'#1859ff':'#668add';ctx.stroke();
    ctx.beginPath();ctx.arc(u,v,main?6:4,0,Math.PI*2);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.fillStyle=main?'#1959fe':'#5983dc';ctx.stroke();ctx.fill()
   }
  }
  if(visitorPin)drawVisitor(visitorPin);
  let step=[10,20,50,100,200,500].filter(n=>s*n<108).pop()||10;
  $('scale').style.width=Math.round(step*s)+'px';$('scale').textContent=step+(eng?' m':' 米')
 }
 function goto(x,y,z,instant,following=false){
  const [X,Y]=area();const tx=x+(w/2-X)/z,ty=y+(h/2-Y)/z;
  if(instant||matchMedia('(prefers-reduced-motion:reduce)').matches){
   cx=tx;cy=ty;s=z;camera=null
  }else camera={x:cx,y:cy,s,tx,ty,ts:z,start:performance.now(),following};
  schedule()
 }
 function focus(instant=false,zoom=false){
  let [x,y]=items[active].pt,[X,Y,W,H]=area(),k=mobile()?(H<388?.73:.55):clamp(H/953,.69,1.12);
  if(zoom)k=Math.max(s,k);
  goto(x+(mobile()?(active===0?35:18)/k:Math.min(129,W*.125)/k),y,k,instant)
 }
 function fit(){
  const [X,Y,W,H]=area();
  if(visitor){
   // Leave room above the first point for the guide, below the last for the stepper.
   const z=Math.max(size(),Math.min((W-64)/735,(H-72)/1500));
   goto(-8,-88+(.06*H+14)/z,z,false)
  }else goto(5,-46,Math.min((W-48)/835,Math.max(175,H-48)/1640),false)
 }
 function resize(){
  let p=root.getBoundingClientRect();if(!p.width||!p.height)return;
  w=Math.round(p.width);h=Math.round(p.height);dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  focus(true);if(visitor?.follow)followVisitor(true,true);initial=false
 }
 function lang(en,names){
  eng=en;items.forEach(({n,cap,i})=>{cap.textContent=names[i];n.title=places[i].name[en];n.setAttribute('aria-label',n.title)});schedule()
 }
 function setActive(i,go=true){
  active=i;items.forEach(o=>o.n.setAttribute('aria-pressed',o.i===i));
  if(go&&w)focus(initial,true);else schedule()
 }
 const contact=new Map();
 function zoom(k,x=area()[0],y=area()[1]){
  camera=null;let z=clamp(s*k,size(),4.5);
  cx+=(x-w/2)*(1/s-1/z);cy+=(y-h/2)*(1/s-1/z);s=z;limits();schedule()
 }
 function gesture(){
  const [a,b]=Array.from(contact.values());if(!a)return null;
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{x:a.x,y:a.y,d:0}
 }
 root.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('.mapbar,#attribution'))return;
  camera=null;changed=false;contact.set(e.pointerId,{x:e.clientX,y:e.clientY});cursor=gesture();
  if(!e.target.closest('.poi'))canvas.setPointerCapture(e.pointerId)
 });
 root.addEventListener('pointermove',e=>{
  if(!contact.has(e.pointerId)||!cursor)return;
  contact.set(e.pointerId,{x:e.clientX,y:e.clientY});let next=gesture(),dx=next.x-cursor.x,dy=next.y-cursor.y;
  if(!changed&&Math.hypot(dx,dy)<3&&!next.d)return;
  changed=true;if(!canvas.hasPointerCapture(e.pointerId))canvas.setPointerCapture(e.pointerId);
  if(next.d&&cursor.d)zoom(next.d/cursor.d,cursor.x,cursor.y);
  cx-=dx/s;cy-=dy/s;cursor=next;limits();schedule()
 });
 function up(e){contact.delete(e.pointerId);cursor=gesture()}
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 root.addEventListener('wheel',e=>{if(e.target.closest('.mapbar'))return;e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-150,150)*.0025),e.clientX,e.clientY)},{passive:false});
 canvas.ondblclick=e=>zoom(1.55,e.clientX,e.clientY);
 canvas.onkeydown=e=>{
  if(e.key==='+'||e.key==='=')zoom(1.34);
  if(e.key==='-')zoom(1/1.34);
  if(e.key.startsWith('Arrow')){e.preventDefault();camera=null;cx+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*64/s;cy+=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*64/s;schedule()}
 };
 $('zoomIn').onclick=()=>zoom(1.4);$('zoomOut').onclick=()=>zoom(1/1.4);$('extent').onclick=fit;$('focus').onclick=()=>focus(false);
 $('layers').onclick=()=>$('layersPanel').hidden=!$('layersPanel').hidden;
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.layerWrap'))$('layersPanel').hidden=true});
 function style(k){
  mode=k;root.dataset.style=k;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));schedule()
 }
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>style(b.dataset.mode));
 $('showIso').onchange=e=>{iso=e.target.checked;schedule()};$('showNames').onchange=e=>{labels=e.target.checked;schedule()};
 style('normal');resize();new ResizeObserver(resize).observe(root);
 return {setActive,lang,fit,focus,resize,redraw:schedule,setVisitor}
}
