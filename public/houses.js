// Study models. Dimensions and unseen elevations are artistic approximations.
import {grand} from './grand.js';
export function houses(id,k){
 const {box,wall,win,arch,roof,rail,tri,ball,cyl,faces}=k;
 const brown='#603b2a',cream='#f5e0b8',clay='#8a3e2a',iron='#293d36',gray='#b2aea2',snow='#e9e2cd';
 const pi=Math.PI;
 const row=(n,step,fn)=>{for(let i=0;i<n;i++)fn((i-(n-1)/2)*step,i)};
 const sides=(w,d,fn)=>{for(let i=0;i<4;i++)wall([0,w/2,0,-w/2][i],[d/2,0,-d/2,0][i],i*pi/2,()=>fn(i%2?d:w,i))};
 function column(x,y,z,h,r,c){cyl(x,y+h/2,z,r*.83,r,h,c);for(let i of [0,.17,h-.3,h-.14])box(x,y+i+.07,z,r*2.7,.145,r*2.7,c)}
 function steps(x,z,w,h,n){for(let i=0;i<n;i++){let a=h*(n-i)/n;box(x,a/2,z+.15+i*.31,w+i*.24,a,.34,'stone')}}
 function lines(w,z,y,c){box(0,y,z,w+.3,.17,.32,c);box(0,y+.16,z,w+.55,.1,.53,c)}
 if(id==='bagong'){
  // Two long elevations meet at a cylindrical, belvedere-like bow.
  const a=3.25,b=15,front=10.8,back=-14,len=Math.hypot(b-a,front-back),h=15.6;
  let poly=[[-a,front],[a,front],[b,back],[-b,back]];
  function prism(y1,y2,c,scale=1){
    let pts=[y1,y2].flatMap(y=>poly.map(([x,z])=>[x*scale,y,z*scale]));
    faces(pts,[4,5,6,4,6,7,0,3,2,0,2,1,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7],c)
  }
  prism(0,h,'brick');prism(0,4.22,'#a99b85',1.006);prism(h,h+.2,'#5b5149',1.013);
  for(let i=0;i<3;i++)prism(15.16+i*.2,15.34+i*.2,[clay,cream,clay][i],1.017+i*.008);
  function wing(w,backside){
   for(let y of [.88,1.51,2.14,2.77,3.4,4.18,7.95,11.72,15.18]){if(y<4)box(0,y,0,w,.022,.068,'#675d54');else lines(w,0,y,y===7.95?clay:'#b5a488')}
   row(9,(w-2)/8,(x,i)=>{
    for(let f=0;f<4;f++){
     const door=f===0&&(i===2||i===6),y=door?.22:1.04+3.74*f;
     win(x,y,.02,door?1.7:1.34,door?3.33:2.32,{door,arch:f===0,trim:f===0?'#d4ad85':'#bd7052',frame:'#3e2922'});
     if(f!==3)box(x,y+2.52,.135,1.91,.105,.2,clay)
    }
    if(!backside&&(i===1||i===4||i===7)){
     for(let f=1;f<=2;f++){let y=.56+3.74*f;box(x,y,.5,2.5,.16,1.16,'stone');rail(x,y+.07,1.024,2.4,.85,iron);
      for(let s of [-1,1])wall(x+s*1.2,.5,pi/2,()=>rail(0,y+.07,0,1,.85,iron))}
     box(x,15.61,0,3,.35,.44,'#a9998b');
    }
    if(i===0||i===8||i===3||i===5){box(x-.96,8,.08,.24,14.2,.18,clay);box(x-.96,15.95,0,.54,.7,.58,'brick')}
   })
  }
  for(let s of [-1,1]){
   let rot=s*Math.atan2(front-back,b-a);
   wall(s*(a+b)/2,(front+back)/2,rot,()=>wing(len,false))
  }
  wall(0,back,pi,()=>wing(b*2,true));
  const round=(y,r,h,c)=>cyl(0,y,front,r,r,h,c,40);
  round(7.85,3.31,15.7,'brick');round(2.1,3.36,4.2,'#a99b85');for(let i=1;i<7;i++)round(i*.59,3.368,.032,'#675d54');
  for(let y of [4.2,11.68,15.42]){
    round(y,3.57,.29,'stone');round(y+.15,3.69,.125,'#d1c8b8');
    if(y===4.2)for(let j=-5;j<=5;j++)wall(0,front,j*.231,()=>rail(0,y+.19,3.61,.86,.85,iron))
  }
  for(let i=-1;i<=1;i++)wall(0,front,i*.99,()=>{
    for(let f=0;f<4;f++){
     const y=f===0?.24:1+f*3.74,ww=f===0&&!i?1.88:1.23,hh=f===0?3.11:2.54;
     win(0,y,3.36,ww,hh,{door:!i&&!f,trim:f===3?'#783821':'#ccb598',frame:'#2b201f'});
     box(0,y+hh+.23,3.45,ww+.48,.14,.4,f===3?clay:'#c3b194');
     if(f===2){box(0,y-.24,3.66,2.16,.22,.96,'stone');rail(0,y-.13,4.08,2.09,.76,iron);
      for(let s of [-1,1])box(s*.78,y-.56,3.58,.18,.61,.53,'#b5a089')}
     if(f===1||f===2){
      box(0,y+.11,3.79,1.39,.32,.29,'#594031');
      for(let j=0;j<8;j++)ball(-.54+j*.158,y+.32+.05*Math.cos(j),3.79,.19,.155,.23,['#466132','#627746','#527040'][j%3])
     }
    }
    for(let j of [-1,1])wall(0,0,j*.432,()=>{
     box(0,7.95,3.32,.23,7.17,.19,'#d9c8a7');for(let y of [4.61,11.23])box(0,y,3.32,.4,.29,.36,cream)
    })
  });
  const silver='#c5c5be';
  round(16.35,3.34,1.69,'#adaea6');round(15.67,3.57,.19,'#676d69');round(17.22,3.58,.24,silver);
  for(let i=0;i<38;i++)wall(0,front,i*pi/19,()=>box(0,16.46,3.34,.068,1.6,.1,silver));
  const rr=[3.45,3.39,3.23,2.94,2.49,1.84,1.07,.28];
  for(let j=0;j<rr.length-1;j++)cyl(0,17.52+.326*j,front,rr[j+1],rr[j],.336,'#d4d6d4',32);
  for(let j=0;j<16;j++)wall(0,front,j*pi/8,()=>{for(let u=0;u<7;u++){
    let a=rr[u],b=rr[u+1];box(0,17.52+.326*u,(a+b)/2,.047,.05,.056,'#7d817c');
    wall(0,(a+b)/2+.01,pi/2,()=>box(0,17.52+.326*u,0,Math.hypot(a-b,.326),.03,.041,'#898e90',0,Math.atan2(.326,a-b)))
  }});
  cyl(0,20.04,front,.04,.15,1.21,iron);ball(0,19.92,front,.177,.16,.177,silver);
  box(0,3.28,14.79,2.88,.14,1.28,iron);roof(0,3.37,14.72,2.96,1.39,.4,'#405e58');
  steps(0,14.1,2.75,.22,2);
  box(0,16.44,-6.82,10.2,1.61,9.9,'brick');roof(0,17.29,-6.82,10.54,10.19,1.21,'tiles');
  return {w:30,h:20.6,d:28,pins:[[0,13.7,14.2],[9.1,8.75,.0],[0,2.4,14.78]],yaw:.48}
 }
 if(id==='shunfeng'){
  const w=11.6,d=16.2,ivory='#e4dfd4',grey='#bcb8af',trim='#f6eee1',red='#5a362c';
  box(0,5.41,0,w,10.82,d,'#cbc5b8');box(0,1.48,0,w+.07,2.96,d+.08,'stone');
  for(let y of [3,10.69,10.97])box(0,y,0,w+.49,.17,d+.52,ivory);
  // The raised street entrance, solid balconies, open parapet and recessed fourth floor.
  sides(w,d,(span,index)=>{
    const n=index%2?5:2,front=index===0;
    row(n,span/n,(x,i)=>{
     for(let f=0;f<3;f++){
      let entry=front&&i===1&&f===1;
      if(front&&i&&f===0)continue;
      let height=f===0?1.11:entry?3.03:2.35;
      let y=f===0?.96:entry?3.18:f===1?3.92:7.85;
      win(x,y,.025,f===0?1.5:entry?1.69:front?2.42:1.85,height,{door:entry,trim:grey,frame:red});
      if(!entry&&f>0)for(let s of [-1,1])box(x+s*.58,y+1.18,.18,.065,2.36,.08,red);
      if(front&&i===1&&f===2)for(let a=0;a<4;a++){
       const u=x-.9+.6*a;box(u,9.02,.23,.57,2.38,.1,'#714d3c');
       for(let j=0;j<10;j++)box(u,7.99+j*.23,.298,.48,.052,.041,'#523528')
      }
     }
    });
    for(let i=0;i<16;i++)box(0,3.31+i*.46,.003,span,.014,.018,'#a19583');
    row(Math.floor(span/.98),.98,(x,i)=>{box(x,11.45,.04,.28,.86,.22,ivory);box(x+.47,11.48,.03,.038,.79,.06,grey);for(let s of [-1,1])box(x+.47,11.44,.03,.046,.42,.06,ivory,0,s*.79)});
    box(0,11.93,.04,span+.4,.13,.45,ivory);
    if(front)for(let x of [-2.92,2.92]){
     box(x,7.16,.81,4.06,.24,1.78,ivory);box(x,7.74,1.61,4.04,.98,.22,ivory);
     for(let s of [-1,1])box(x+s*1.94,7.74,.77,.18,.98,1.7,ivory);
     box(x,8.24,1.6,4.16,.12,.32,trim);
     row(14,.26,u=>box(x+u,7.29,1.78,.05,.16,.12,grey))
    }
  });
  box(3,1.6,9.13,3.36,3.2,2.22,'stone');
  for(let x of [1.52,4.46])box(x,5.08,9.4,.47,3.84,.5,ivory);
  wall(1.36,9.27,-pi/2,()=>{steps(0,0,1.78,3.21,16);for(let j=0;j<16;j++)box(.88,3.77-j*.2,.16+j*.31,.19,1.17,.33,ivory)});
  box(-1.3,12.4,-.7,7.86,2.95,13.96,grey);
  wall(-1.3,-.7,0,()=>sides(7.86,13.96,(span,index)=>row(index%2?4:2,span/(index%2?4:2),x=>win(x,11.52,0,2.19,1.83,{trim:ivory,frame:iron}))));
  for(let h of [13.87,14.05])box(-1.3,h,-.7,8.24,.16,14.46,'#7a796e');
  return {w:12.1,d:19,h:14.3,pins:[[-2.93,7.75,9.9],[-.85,12.79,6.6],[3,4.68,10.1]],yaw:.54}
 }
 if(id==='yuantai'){
  const w=21.8,d=12,g='#aaa99f',p='#eee7d2',r='#692e26';
  box(0,5.65,0,w,11.3,d,g);box(0,.9,0,w+.14,1.8,d+.17,'stone');
  for(let h of [1.71,2.02,5.45,6.43,11.18,11.4])box(0,h,0,w+.54,.18,d+.54,p);
  sides(w,d,(span,index)=>{
    let n=index%2?3:6,front=index===0;
    row(n,span/n,(x,i)=>{
     if(front&&(i===2||i===3))return;
     for(let y of [2.14,6.75]){
      win(x,y,.04,1.48,2.54,{trim:p,frame:r});
      for(let s of [-1,1]){
       box(x+s*.354,y+1.27,.24,.68,2.53,.09,r);
       for(let j=0;j<13;j++)box(x+s*.354,y+.14+.187*j,.3,.59,.036,.046,'#904839');
      }
      box(x,y+2.82,.22,2.51,.13,.36,p);
      if(y<4){tri(x,y+2.89,.19,2.61,.68,.31,p);tri(x,y+2.97,.36,1.97,.4,.06,g)}
      else arch(x,y+2.89,.22,2.25,.48,.145,p)
     }
    });
    for(let i=0;i<=n;i++){
     if(front&&i===3)continue;
     const x=span*(i/n-.5);
     for(let j=0;j<23;j++)box(x,1.43+j*.43,.12,.76,.398,.31,'#c1bfb4');
     box(x,6,.18,.93,.94,.38,p);box(x,6,.39,.56,.55,.06,g);
     if(!i||i===n||i===2||i===4){box(x,11.88,0,.78,.88,.73,p);box(x,12.33,0,.94,.13,.86,p);cyl(x,12.8,0,.04,.22,.91,p,5)}
    }
    rail(0,11.49,0,span,.82,iron);
  });
  win(0,.68,6.07,3.79,3.84,{door:true,arch:true,frame:iron,trim:p});
  win(0,6.55,6.07,4.41,3.4,{arch:true,trim:p});
  for(let x of [-2.79,2.79])column(x,.54,7.21,4.96,.24,p);
  box(0,5.57,6.77,6.31,.32,1.95,g);rail(0,5.74,7.68,6.32,.83,iron);
  for(let s of [-1,1])wall(3.11*s,6.78,pi/2,()=>rail(0,5.74,0,1.84,.83,iron));
  arch(0,9.78,6.16,5.28,.87,.17,p);steps(0,6.1,4.6,.68,4);
  box(-9.35,12.16,-4.22,3.8,2.33,3.72,g);
  wall(-9.35,-4.22,0,()=>sides(3.8,3.72,()=>{for(let x of [-.57,.57])win(x,11.54,.03,.64,1.33,{arch:true,trim:p,frame:r})}));
  roof(-9.35,13.45,-4.22,4.14,4.18,2.91,'tiles');
  return {w:22.4,d:15.6,h:16.4,pins:[[0,2.56,6.65],[7.29,9.18,6.42],[4.67,.85,6.31]],yaw:-.51}
 }
 if(id==='zhan'){
  const w=14.4,d=11.5,white='#f6f2e6';
  box(0,4.51,0,w,9.02,d,'#a19a88');box(0,.39,0,17.2,.78,15.25,'#aaa699');
  for(let y of [.82,4.99,9.14])box(0,y,0,17.34,.21,15.5,white);
  sides(w,d,(span,index)=>{
   const z=index?0:1.58,wide=span+2.49;
   if(!index)box(0,4.89,.81,wide,8.22,1.6,'#9f9988');
   row(5,wide/5,(x,i)=>{
    for(let f=0;f<2;f++){
     const door=i===2&&index===0&&!f,y=(door?.94:1.66)+f*3.95;
     win(x,y,z,2.03,door?3.19:2.49,{door,trim:white,frame:'#272b27',arch:true});
     if(!door){
      for(let s of [-1,1])box(x+s*.52,y+.88,z+.18,.049,1.75,.07,iron);
      for(let j=0;j<3;j++)box(x,y+.34+j*.45,z+.19,2.05,.039,.05,iron)
     }
     box(x,4.18+4*f,1.8,.21,.47,.21,white);
    }
    for(let f=0;f<2;f++)arch(x,3.71+4.05*f,1.74,wide/5-.6,.73,.19,white);
    if(index!==0||i!==2)box(x,1.24,1.68,.48,.48,.16,white,0,.785)
   });
   row(6,wide/5,(x,i)=>{
    box(x,4.91,1.7,.49,8.34,.54,white);
    for(let y of [3.72,5.01,7.76,8.91])box(x,y,1.7,.56,.18,.63,white)
   });
   rail(0,5.06,1.96,wide,.77,iron);
   row(15,wide/15,x=>{for(let s of [-1,1])box(x,5.45,2,.53,.045,.04,'#cdad80',0,.84*s)});
  });
  box(0,4.84,7.88,3.14,.66,.22,'#4c2a23');
  roof(0,9.3,0,18.6,16.33,3.46,'tiles');
  box(0,10.21,6.52,2.59,1.99,2.48,white);tri(0,11.21,6.52,2.99,.82,2.57,'#614839');tri(0,11.21,7.83,2.54,.58,.11,white);
  win(0,9.48,7.79,1.15,1.45,{trim:white,frame:iron});
  steps(0,7.61,3.28,.94,6);
  return {w:18.7,h:13,d:18,pins:[[0,10.29,7.95],[0,4.84,8],[5.62,6.65,7.65]],yaw:.21}
 }
 if(id==='august'){
  const w=30,d=12,yellow='#dfae67',sand='#f1c688',dark='#292525';
  box(0,6.47,0,w,12.94,d,yellow);box(0,.35,0,w+.15,.7,d+.16,'stone');
  roof(0,13.21,0,w+.72,d+.84,1.03,'#67615a');
  sides(w,d,(span,index)=>{
   const n=index%2?6:15,front=index===0;
   row(n,span/n,(x,i)=>{
    for(let f=0;f<3;f++){
     let door=!f&&front&&i===7;
     const y=f?4.83+f*3.46-3.46:.22,h=door?3.23:!f?3.86:2.53;
     win(x,y,.04,1.52,h,{trim:dark,frame:dark,door});
     if(!door)for(let a=1;a<4;a++)box(x,y+h*a/4,.26,1.53,.055,.056,dark)
    }
    if(front){
     box(x,7.68,.42,2.03,.18,.99,sand);rail(x,7.81,.86,1.94,.69,dark);
     for(let s of [-1,1])box(x,8.16,.95,1.38,.05,.055,dark,0,.38*s);
    }
   });
   row(n+1,span/n,(x,i)=>{
    box(x,8.55,.21,.29,8.41,.35,sand);
    box(x,12.25,.31,.48,.23,.38,snow);
    if(front&&i%3===0){
     box(x,8.55,.52,.55,8.6,.59,yellow);
     for(let y of [4.65,8.52,12.23,13.06])box(x,y,.51,.68,.18,.7,snow);
     tri(x,13.15,.38,1.53,.73,1.1,snow);tri(x,13.15,.98,1.19,.56,.09,sand);
     if(i>0&&i<n)box(x,2.26,.27,.57,4.4,.62,yellow)
    }
   });
   for(let y of [4.25,4.5,12.45,12.96])lines(span,.16,y,snow)
  });
  box(0,4.36,6.55,4.36,1.16,.21,'#a4281c');box(0,3.55,6.78,4,.26,1.64,snow);
  for(let x of [-1.62,1.62])column(x,.27,7.31,3.18,.18,snow);
  steps(0,6.24,3,.27,2);
  return {w,d:15,h:14.4,pins:[[-5.43,6.31,7.07],[5.86,10.5,7.06],[0,2.53,6.41]],yaw:.29}
 }
 return grand(id,k)
}
