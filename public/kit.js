import * as T from 'three';
const matMap=new Map();
function mapped(kind,rand){
 let can=document.createElement('canvas'),g=can.getContext('2d');can.height=can.width=512;
 let base={brick:'#aa5035',stone:'#cfbd9d',tiles:'#904732',road:'#8a8c86',walk:'#c9c2b2',copper:'#4b8276'}[kind];
 let [nx,ny,line]={brick:[9,24,1.7],stone:[4,10,1.25],tiles:[16,14,3],road:[11,18,2],walk:[5,5,1.5],copper:[8,3,1.5]}[kind];
 g.fillStyle=base;g.fillRect(0,0,512,512);g.fillStyle=kind==='brick'?'#cb9070':'#59504b';g.globalAlpha=.72;g.fillRect(0,0,512,512);
 let w=512/nx,h=512/ny;for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){
 let x=(i+(kind==='copper'||kind==='tiles'?0:(j%2)*.5))*w,y=j*h;
 g.globalAlpha=1;g.fillStyle=base;g.fillRect(x,y,w-line,h-line);
 g.fillStyle=rand()<.55?'#3b2818':'#fff2de';g.globalAlpha=rand()*(kind==='brick'?.28:.115);g.fillRect(x,y,w-line,h-line);
 g.globalAlpha=.18;g.fillStyle='#fff4dc';g.fillRect(x,y,w,1.5);
 if(kind==='tiles'){g.globalAlpha=.28;g.fillStyle='#361e1a';g.fillRect(x,y,5,h);g.fillStyle='#e88f64';g.fillRect(x+8,y,4,h)}
 }
 let pix=g.getImageData(0,0,512,512);for(let i=0;i<pix.data.length;i+=4){let v=(rand()-.5)*20;for(let j=0;j<3;j++)pix.data[i+j]+=v}g.putImageData(pix,0,0);
 let map=new T.CanvasTexture(can);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
export function kit(seed=17){
 let rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,12,8),cache=new Map();
 let ox=0,oz=0,angle=0,groups={};
 const white='#eed6aa',bronze='#294541',timber='#422b23';
 function wall(x,z,rot,fn){let prev=[ox,oz,angle];ox+=x*Math.cos(angle)+z*Math.sin(angle);oz+=z*Math.cos(angle)-x*Math.sin(angle);angle+=rot;fn();[ox,oz,angle]=prev}
 let p=new T.Vector3(),n=new T.Vector3(),v=new T.Vector3(),mt=new T.Matrix4(),normal=new T.Matrix3(),color=new T.Color();
 function draw(geo,x,y,z,w,h,d,tint,ry=0,rz=0){
   if(w<=0||h<=0||d<=0)return;
   let kind=typeof tint==='string'&&!tint.startsWith('#')&&/^(brick|stone|tiles|glass|copper|road|walk|lamp|leaves)$/.test(tint)?tint:'plain';
   let a=groups[kind]??={p:[],c:[],n:[],uv:[],idx:[]};
   if(kind==='plain')color.set(tint||'#f2dfc3');
   else if(kind==='glass')color.set(['#264353','#43616c','#2e4c59','#263b48','#394e57'][Math.floor(rand()*5)]);
   else if(kind==='lamp')color.set('#fff1bf');
   else color.set(0xffffff);
   const c=Math.cos(angle),s=Math.sin(angle),pt=geo.attributes.position,nm=geo.attributes.normal,st=a.p.length/3;
   mt.makeRotationFromEuler(new T.Euler(0,angle+ry,rz,'YXZ')).scale(v.set(w,h,d)).setPosition(ox+x*c+z*s,y,oz-x*s+z*c);
   normal.getNormalMatrix(mt);
   for(let i=0;i<pt.count;i++){
     p.fromBufferAttribute(pt,i).applyMatrix4(mt);n.fromBufferAttribute(nm,i).applyNormalMatrix(normal);
     a.p.push(p.x,p.y,p.z);a.n.push(n.x,n.y,n.z);
     let ao=(.8+.2*Math.min(1,Math.max(0,p.y/3)))*(kind==='glass'?1+pt.getY(i)*.86:1);
     a.c.push(color.r*ao,color.g*ao,color.b*ao);
     let scale=kind==='stone'?5:kind==='tiles'?5:kind==='road'?3.5:3.2;
     const horiz=Math.abs(n.y)>.7;
     const u=horiz?p.x:Math.abs(n.z)>Math.abs(n.x)?p.x+Math.sign(n.z)*p.z*(-n.x/n.z):p.z+Math.sign(n.x)*p.x*(-n.z/n.x);
     a.uv.push(u/scale,(horiz?p.z:p.y)/scale);
   }
   if(geo.index){for(let i of geo.index.array)a.idx.push(st+i)}else for(let i=0;i<pt.count;i++)a.idx.push(st+i)
 }
 function box(x,y,z,w,h,d,tint,ry=0,rz=0){draw(cube,x,y,z,w,h,d,tint,ry,rz)}
 function ball(x,y,z,a,b,c,col){draw(round,x,y,z,a,b,c,col)}
 function cyl(x,y,z,t,b,h,col,sides=16){
  let key=[t,b,sides].join(':');if(!cache.has(key))cache.set(key,new T.CylinderGeometry(t,b,1,sides));
  draw(cache.get(key),x,y,z,1,h,1,col)
 }
 function faces(points,triangles,col){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(triangles.flatMap(i=>points[i]),3));g.computeVertexNormals();draw(g,0,0,0,1,1,1,col);g.dispose()}
 function tri(x,y,z,w,h,d,col=white){
   let p=[];for(let v of [z+d/2,z-d/2])p.push([x-w/2,y,v],[x+w/2,y,v],[x,y+h,v]);
   faces(p,[0,1,2,3,5,4,0,2,5,0,5,3,1,4,5,1,5,2,0,3,4,0,4,1],col)
 }
 function roof(x,y,z,w,d,h,col='tiles'){
   let a=w/2,b=d/2,r=Math.max(.01,a-b)*.88;
   faces([[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],[x-r,y+h,z],[x+r,y+h,z]],[0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4],col);
   box(x,y-.05,z,w+.12,.14,d+.12,'#574136');if(r)box(x,y+h,z,2*r+.16,.15,.16,'#614537');
 }
 function arch(x,y,z,w,h,r,col=white){
   let a=w/2+r/2,b=h+r/2;
   for(let i=0;i<14;i++){
    let q=i*Math.PI/14,k=(i+1)*Math.PI/14,dx=a*(Math.cos(k)-Math.cos(q)),dy=b*(Math.sin(k)-Math.sin(q));
    box(x+a*Math.cos(q)+dx/2,y+b*Math.sin(q)+dy/2,z,Math.hypot(dx,dy)+r*.13,r,.19,col,0,Math.atan2(dy,dx))
   }
 }
 function win(x,y,z,w,h,o={}){
   const {trim=white,frame=timber,door=false,shutter=false}=o;
   const ar=o.arch?Math.min(h*.35,w*.5):0,nh=h-ar,m=y+nh/2,r=Math.min(.14,w*.10);
   box(x,m,z+.05,w,nh,.135,door?frame:'glass');
   if(ar){
     const s=new T.Shape();s.moveTo(-w/2,0);s.absellipse(0,0,w/2,ar,Math.PI,0,true,0);s.lineTo(-w/2,0);
     const g=new T.ShapeGeometry(s,12);draw(g,x,y+nh,z+.08,1,1,1,'glass');g.dispose();
     arch(x,y+nh,z+.09,w,ar,r,trim);
     for(let j=1;j<4;j++){let a=j*Math.PI/4,dx=w/2*Math.cos(a),dy=ar*Math.sin(a);box(x+dx/2,y+nh+dy/2,z+.135,Math.hypot(dx,dy),.045,.055,frame,0,Math.atan2(dy,dx))}
     box(x,y+h+.055,z+.155,.22,.27,.2,trim)
   }else box(x,y+nh+r/2,z+.105,w+r*3,r,.25,trim);
   for(let sign of [-1,1]){
     box(x+sign*(w+r)/2,m,z+.075,r,nh+.05,.21,trim);
     box(x+sign*(w-.07)/2,m,z+.146,.065,nh,.068,frame);
     if(shutter){box(x+sign*(w*.69+.1),m,z+.095,w*.34,nh,.095,bronze);for(let j=1;j<7;j++)box(x+sign*(w*.69+.1),y+j*nh/7,z+.15,w*.32,.035,.04,'#526c55')}
     if(door){
      box(x+w*.242*sign,y+nh*.64,z+.141,w*.37,nh*.55,.06,'glass');
      box(x+w*.242*sign,y+nh*.19,z+.155,w*.36,nh*.225,.082,'#714332');
      box(x+sign*.095,y+1.03,z+.2,.035,.32,.07,'#d1a461')
     }
   }
   box(x,m,z+.15,.065,nh,.07,frame);
   box(x,y+nh-.035,z+.15,w,.075,.065,frame);
   box(x,y+nh*.69,z+.15,w,.055,.065,frame);
   box(x,y-.054,z+.138,w+3.25*r,.14,.33,trim)
 }
 function rail(x,y,z,w,h,col=bronze){
  let m=Math.max(2,Math.floor(w/.25));
  box(x,y+h,z,w+.046,.073,.085,col);box(x,y+.1,z,w,.045,.07,col);
  box(x,y+h*.79,z,w,.04,.05,col);
  for(let i=0;i<=m;i++){let s=i%5===0?.061:.031;box(x-w/2+i*w/m,y+h/2,z,s,h,s,col)}
 }
 function finish(){
  let root=new T.Group();
  for(let [key,b] of Object.entries(groups)){
    const g=new T.BufferGeometry();
    for(let [attr,arr,sz] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(attr,new T.Float32BufferAttribute(arr,sz));
    g.setIndex(b.idx);
    let m=matMap.get(key);
    if(!m){m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:key==='glass'?48:5,specular:key==='glass'?0x8ba1a4:0x0d1010});
     if(['brick','tiles','stone','copper','walk','road'].includes(key))m.map=mapped(key,rand);
     if(key==='lamp')m.emissive.set('#ffc263');
     matMap.set(key,m)}
    let mesh=new T.Mesh(g,m);mesh.castShadow=key!=='road'&&key!=='walk';mesh.receiveShadow=true;
    mesh.name=key;root.add(mesh)
  }
  groups={};return root;
 }
 return {box,ball,cyl,wall,win,roof,tri,arch,rail,finish,rand,faces,draw}
}
export function lightMaterials(night){
 for(let [key,m] of matMap){if(key==='glass')m.emissive.set(night?'#cf8642':'#050d11');if(key==='lamp')m.emissive.set(night?'#ffb044':'#4f4029')}
}

