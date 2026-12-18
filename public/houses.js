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
  prism(0,h,'brick');prism(0,1,'stone',1.006);prism(h,h+.2,'#5b5149',1.013);
  for(let i=0;i<3;i++)prism(15.16+i*.2,15.34+i*.2,[clay,cream,clay][i],1.017+i*.008);
  function wing(w,backside){
   for(let y of [1,4.18,7.95,11.72,15.18])lines(w,0,y,y===1?'stone':clay);
   row(9,(w-2)/8,(x,i)=>{
    for(let f=0;f<4;f++){
     const door=f===0&&(i===2||i===6),y=door?.22:1.04+3.74*f;
     win(x,y,.02,door?1.7:1.34,door?3.33:2.32,{door,arch:f===0||f===3,trim:f===0?'#d4ad85':'#bd7052',frame:'#3e2922'});
     if(f!==3)box(x,y+2.52,.135,1.91,.105,.2,clay)
    }
    if(!backside&&(i===1||i===4||i===7)){
     for(let f=1;f<=3;f++){let y=.56+3.74*f;box(x,y,.5,2.5,.16,1.16,'stone');rail(x,y+.07,1.024,2.4,.85,iron);
      for(let s of [-1,1])wall(x+s*1.2,.5,pi/2,()=>rail(0,y+.07,0,1,.85,iron))}
     box(x,15.6,0,3,.86,.44,clay);tri(x,16.03,0,3.4,.86,.39,'brick');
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
  round(7.85,3.31,15.7,'brick');round(.36,3.4,.72,'stone');
  for(let y of [4.2,7.94,11.68,15.42]){round(y,3.75,.29,'stone');round(y+.15,3.93,.125,cream);
   for(let j=-5;j<=5;j++)wall(0,front,j*.231,()=>rail(0,y+.19,3.811,.91,.85,iron))}
  for(let i=-2;i<=2;i++)wall(0,front,i*.54,()=>{
    for(let f=0;f<4;f++)win(0,.23+f*3.74,3.24,1.29,3.12,{door:!i&&!f,arch:!f||f===3,trim:'#be7960',frame:'#392d24'});
    column(.81,.05,3.48,4.04,.15,'stone');for(let f=1;f<4;f++)column(.81,.46+f*3.74,3.48,3.56,.099,clay)
  });
  round(15.86,3.47,.56,clay);round(16.17,3.67,.2,'#403835');
  let rr=[3.58,3.51,3.15,2.68,1.95,1.14,.56,.29];
  for(let j=0;j<rr.length-1;j++)cyl(0,16.45+.43*j,front,rr[j+1],rr[j],.45,'#57463e',24);
  cyl(0,19.86,front,.04,.2,1.32,iron);ball(0,20.4,front,.195,.19,.195,'#d5a652');
  steps(0,14.1,2.75,.22,2);
  return {w:30,h:20.6,d:28,pins:[[0,13.7,14.2],[9.1,8.75,.0],[0,2.4,14.78]],yaw:.48}
 }
 if(id==='shunfeng'){
  let w=24,d=13,h=15.1;
  box(0,h/2,0,w,h,d,'#c6bfac');box(0,.55,0,w+.13,1.1,d+.14,'stone');
  for(let i=1;i<=4;i++){box(0,i*3.76,0,w+.26,.15,d+.26,gray)}
  box(0,h+.13,0,w+.75,.31,d+.78,'#e1d7bc');
  box(0,h+.61,0,w+.15,.72,d+.16,'#aaa38d');box(0,h+1,0,w+.26,.18,d+.28,'#d4ccbc');
  box(0,16.21,-1,w*.42,1.2,d*.54,'#b2aa9c');roof(0,16.83,-1,w*.45,d*.6,1.24,'#62564c');
  sides(w,d,(span,index)=>{
   const n=index%2?4:8;
   row(n,span/n,(x,i)=>{
    for(let f=0;f<4;f++){let door=f===0&&i===Math.floor(n/2);
    win(x,door?.16:.99+3.74*f,0,1.8,door?3:2.1,{door,trim:'#ddd3ba',frame:'#51463b'});}
    box(x-span/(2*n),8.03,.1,.21,14.55,.23,'#cfc4b0')
   });
   if(index===0||index===3){box(0,7.72,.82,span-.75,.28,1.93,'stone');rail(0,7.86,1.68,span-.84,1.03,iron);
    row(n,span/n,x=>{box(x,7.21,.55,.22,1.02,.83,gray);box(x,9.57,1.58,.11,3.45,.11,iron)});
    box(0,11.31,.8,span-.41,.19,1.87,'#c8bca2')
   }
  });return {w,d,h:18,pins:[[-6.1,8.45,8.3],[4,13.43,6.6],[1.45,1.78,6.7]]}
 }
 if(id==='yuantai'){
  let w=22,d=14;
  box(0,4.65,0,w,9.3,d,'#d2ad7a');box(0,.54,0,w+.16,1.08,d+.22,'stone');roof(0,9.48,0,w+.52,d+.5,3.28,'#5d5a51');
  for(let h of [1.1,4.5,8.76,9.18])box(0,h,0,w+.66,.21,d+.61,cream);
  sides(w,d,(span,index)=>{
   let n=index%2?4:7;
   row(n,span/n,(x,i)=>{
    if(index===0&&i===2)return;
    win(x,1.25,0,1.51,2.43,{trim:snow});tri(x,3.87,.14,2.28,.5,.23,snow);
    win(x,5.1,0,1.52,2.65,{trim:snow,arch:true});arch(x,7.41,.04,2,.65,.16,snow)
   })
  });
  wall(-3.14,7,0,()=>{
   box(0,4.82,.65,3.66,9.67,1.32,'#ba8556');
   win(0,.38,1.33,2.14,3.62,{door:true,arch:true,trim:cream});arch(0,2.93,1.46,2.71,1.26,.18,snow);
   win(0,4.98,1.33,2.14,3.3,{arch:true,trim:cream});arch(0,7.21,1.39,2.8,1.37,.18,snow);lines(3.85,1.36,4.51,snow);
   for(let s of [-1,1])column(s*1.62,.11,1.46,9.3,.18,cream);tri(0,9.45,.84,4.28,1.78,1.42,cream);steps(0,1.36,2.64,.45,3)
  });
  box(8.84,6.47,5.3,4.58,12.94,4.69,'#d0a16c');
  wall(8.84,5.3,0,()=>sides(4.58,4.69,()=>{for(let i=0;i<3;i++)win(0,1.3+i*3.87,0,1.87,2.56,{arch:true,trim:cream})}));
  for(let h of [4.5,8.61,12.81])box(8.84,h,5.3,5.01,.22,5.18,cream);
  cyl(8.84,14.34,5.3,1.19,3.34,3.06,'copper',8);ball(8.84,16.19,5.3,1.18,1.41,1.18,'copper');cyl(8.84,17.85,5.3,.03,.23,1.98,iron);
  return {w:23,d:17,h:19,pins:[[-3.14,2.6,8.8],[8.9,13.72,7.32],[3.5,.86,7.1]]}
 }
 if(id==='zhan'){
  const w=13,d=11.5;
  box(0,4.51,0,w,9.02,d,snow);box(0,.54,0,17.2,1.08,15.25,'stone');
  for(let y of [1.06,5.1,9.14])box(0,y,0,17.34,.24,15.5,gray);
  sides(w,d,(span,index)=>{
   row(5,(span-.9)/5,(x,i)=>{for(let f=0;f<2;f++){let door=i===2&&index===0;
    win(x,(door?1.19:1.93)+f*4.06,0,1.22,door?2.88:2.23,{door,trim:gray,shutter:!door,frame:iron})}});
   row(7,(span+3.72)/6,(x,i)=>{
    column(x,1.17,1.73,3.83,.19,snow);column(x,5.22,1.73,3.78,.17,snow);
    if(i<6&&index===0)arch(x+(span+3.72)/12,4.17,1.76,(span+3.72)/6-.27,.7,.17,snow)
   });
   rail(0,5.2,1.73,span+3.72,.91,iron)
  });
  roof(0,9.42,0,18.6,16.33,4.38,'tiles');
  box(0,10.81,6.51,2.91,2.7,2.22,snow);tri(0,12.15,6.51,3.57,1.37,2.48,clay);win(0,10.02,7.62,1.6,1.86,{arch:true,trim:gray});
  for(let s of [-1,1])box(5.12*s,11.3,-1.02,.75,4.29,.78,'brick');
  steps(0,7.61,4.35,1.13,7);
  return {w:18.7,h:14,d:18,pins:[[0,11.57,7.8],[0,3.41,7.46],[5.62,6.65,7.65]]}
 }
 if(id==='august'){
  const w=29,d=12;
  box(0,6.47,0,w,12.94,d,'brick');box(0,.35,0,w+.15,.7,d+.16,'stone');
  roof(0,13.29,0,w+.72,d+.84,2.14,'#5a534a');
  sides(w,d,(span,index)=>{
   const n=index%2?3:8;
   row(n,span/n,(x,i)=>{for(let f=0;f<3;f++){
     let door=!f&&index===0&&i%2===0;
     win(x,(door?.23:1.04)+f*4.16,.03,1.89,door?3.18:2.54,{trim:'#c9baa0',frame:iron,door})}});
   for(let y of [4.16,8.32,12.48,12.92])lines(span,0,y,snow)
  });
  row(4,7.25,(x,i)=>{
   box(x,4.24,6.64,6.63,.24,1.61,snow);box(x,8.4,6.64,6.63,.24,1.61,snow);
   for(let y of [4.35,8.53])rail(x,y,7.36,6.5,.9,iron);
   for(let s of [-1,1]){box(x+3.13*s,8.52,7.2,.34,8.38,.39,'stone');box(x+3.62*s,6.6,6.11,.34,13.2,.31,snow)}
   box(x,12.87,6.69,7.22,.38,1.66,snow);
   if(i===1||i===2)box(x,3.74,6.34,5.77,.66,.31,'#702b24');
   box(x,14.24,-1.2,.86,3.34,.91,'brick')
  });return {w,d:15,h:16,pins:[[-5.43,6.31,7.5],[5.86,10.5,7.5],[1.85,2.5,6.31]]}
 }
 return grand(id,k)
}
