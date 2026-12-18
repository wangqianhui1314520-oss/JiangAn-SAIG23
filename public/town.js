import { CylinderGeometry, IcosahedronGeometry } from 'three';

// Only add geometry to the supplied batch. The caller owns lighting and disposal.
export function town(k, info, id) {
  const { box, cyl, ball, roof, tri, wall, draw, faces } = k;
  const tau = 2 * Math.PI, lights = [], signs = [-1, 1];
  const wedge = id === 'bagong', w = info.w / 2, d = info.d / 2;
  const front = wedge ? 14 : d, ground = -.375, paving = -.015;
  const iron = '#31413c', bronze = '#af8b52', granite = '#b2a797', clay = '#995c41';
  // Keep scenery stable when an unrelated building detail changes its random calls.
  let seed = 937;
  for (const c of id) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
  const pick = a => a[Math.floor(random() * a.length)];
  const leaf = new IcosahedronGeometry(1, 0), branch = new CylinderGeometry(.63,1,1,6);
  const tuft = (x,y,z,a,b,c,tint) => draw(leaf,x,y,z,a,b,c,tint,tau * random(),.25 * (random()-.5));
  function rod(x,y,z,dx,dy,dz,r,color) {
    const len = Math.hypot(dx,dy,dz);
    draw(branch,x+dx/2,y+dy/2,z+dz/2,r,len,r,color,
      Math.atan2(-dz,dx),-Math.atan2(Math.hypot(dx,dz),dy));
  }

  // A bevelled sidewalk, with a much narrower rounded prow at Bagong's fork.
  box(0,ground-.2,0,440,.4,440,'road');
  const b = Math.max(w,wedge ? 15 : 0)+4.7, back = -d-3.75, f = front+4.1;
  const line = wedge
    ? [[-3,f],[3,f],[5.9,f-2],[b,back+3],[b-1.15,back],[1.15-b,back],[-b,back+3],[-5.9,f-2]]
    : [[2-b,f],[b-2,f],[b,f-2],[b,back+2],[b-2,back],[2-b,back],[-b,back+2],[-b,f-2]];
  const n = line.length;
  const normal = line.map(([x,z],i)=>{
    const [u,v] = line[(i+1)%n], l = Math.hypot(u-x,v-z);
    return [(z-v)/l,(u-x)/l];
  });
  function ring(offset,y) {
    return line.map(([x,z],i)=>{
      const [u,v]=normal[i], [a,c]=normal[(i+n-1)%n], t=offset/(1+u*a+v*c);
      return [x+t*(u+a),y,z+t*(v+c)];
    });
  }
  function strip(r1,r2,tint) {
    const indices=[];
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      indices.push(i,j,n+j, i,n+j,n+i);
    }
    faces([...r1,...r2],indices,tint);
  }
  const surface=ring(0,paving),indices=[];
  for(let j=1;j<n-1;j++) indices.push(0,j,j+1);
  faces(surface,indices,'walk');
  strip(ring(.28,paving),surface,'#d2c6b0');
  strip(ring(.28,-.18),ring(.28,paving),granite);
  strip(ring(.64,-.18),ring(.28,-.18),'#cbbfa9');
  strip(ring(.64,ground-.01),ring(.64,-.18),'#938879');
  strip(ring(.93,ground+.009),ring(.64,ground+.009),'#757770');
  strip(ring(-.24,paving+.005),ring(-.34,paving+.005),'#978975');
  strip(ring(-.43,paving+.005),ring(-.465,paving+.005),'#a39580');
  line.forEach(([x,z],i)=>{
    const [u,v]=line[(i+1)%n], span = Math.hypot(u-x,v-z);
    wall((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>{
      const m=Math.ceil(span/1.75);
      for(let j=1;j<m;j++) box(span*(j/m-.5),paving+.003,.14,.02,.008,.27,'#908674');
      if (span>10) for(const s of signs) {
        const a=span*.32*s;
        box(a,ground+.014,.79,.85,.013,.26,iron);
        for(let j=-4;j<=4;j++) box(a+j*.086,ground+.024,.79,.028,.013,.22,'#79796c');
      }
    });
  });

  function lamp(x,z) {
    wall(x,z,0,()=>{
      const shaft=(y,a,b,h,c=iron)=>cyl(0,y,0,a,b,h,c,8);
      shaft(.065,.29,.32,.16,iron);
      shaft(.2,.19,.26,.13);
      shaft(.47,.134,.17,.45);
      shaft(.73,.172,.17,.09,bronze);
      shaft(.83,.084,.14,.13);
      shaft(1.94,.062,.085,2.12);
      for(const y of [1.06,2.78,2.9]) shaft(y,.105,.105,.047,bronze);
      shaft(3.04,.226,.071,.18);
      shaft(3.16,.256,.25,.082);
      shaft(3.51,.304,.201,.65,'lamp');
      for(let j=0;j<8;j++) {
        const a=tau*j/8,dx=Math.sin(a),dz=Math.cos(a);
        rod(.21*dx,3.19,.21*dz,.108*dx,.65,.108*dz,.026,iron);
      }
      shaft(3.86,.385,.364,.09);
      shaft(3.99,.109,.398,.21,'copper');
      shaft(4.13,.041,.117,.113);
      ball(0,4.214,0,.063,.081,.063,bronze);
    });
    lights.push([x,3.51,z]);
  }
  function seat(x,z,angle) {
    wall(x,z,angle,()=>{
      for(let i=0;i<5;i++) box(0,.43,.224-i*.114,2.17,.065,.098,i%2?'#965732':'#a46943');
      for(let i=0;i<3;i++) box(0,.646+i*.133,-.286-i*.025,2.17,.103,.052,'#935638');
      for(const s of signs) {
        const a=.86*s;
        box(a,.357,0,.074,.076,.618,iron);
        for(const dir of signs) {
          box(a,.17,.191*dir,.073,.36,.069,iron);
          box(a,.022,.191*dir,.119,.074,.147,iron);
        }
        rod(a,.35,-.24,0,.64,-.12,.048,iron);
        rod(a,.399,.204,0,.26,0,.036,iron);
        box(a,.661,-.045,.077,.052,.543,iron);
        box(a,.69,-.027,.098,.028,.56,'#a37143');
      }
    });
  }
  function planter(x,z) {
    cyl(x,.24,z,.36,.257,.51,clay,10);
    cyl(x,.48,z,.398,.389,.095,'#b87750',10);
    cyl(x,.115,z,.307,.304,.055,'#b9784e',10);
    cyl(x,.534,z,.358,.358,.022,'#51483a',10);
    tuft(x,.732,z,.519,.383,.513,'#536842');
    for(let i=0;i<9;i++){
      const a=i*tau/9,u=x+.295*Math.sin(a),v=z+.295*Math.cos(a);
      tuft(u,.702,v,.219,.208,.243,pick(['#687c46','#788851','#445f40']));
      tuft(u,.907+random()*.062,v,.093,.077,.11,pick(['#dca25f','#efe1bb','#c8714c']));
    }
  }
  function tree(x,z,s) {
    const bark='#5c4c3a';
    box(x,-.001,z,1.62,.039,1.62,granite);
    box(x,.014,z,1.44,.046,1.44,'#635c47');
    for(let j=-5;j<=5;j++) box(x+j*.124,.049,z,.065,.033,1.42,iron);
    cyl(x,.367,z,.197*s,.337*s,.71,bark,7);
    rod(x,.66,z,.19*s,2.55*s,-.11*s,.213*s,bark);
    const h=.66+2.36*s,u=x+.18*s,v=z-.1*s;
    for(let i=0;i<7;i++){
      const a=tau*(i/7+random()*.056), dx=Math.cos(a),dz=Math.sin(a);
      const length=(1.02+.68*random())*s, dy=(1.24+i*.29)*s;
      const px=u+dx*length, py=h+dy, pz=v+dz*length;
      rod(u,h,v,dx*length,dy,dz*length,.112*s,bark);
      rod(u+dx*length*.57,h+dy*.57,v+dz*length*.57,dz*.78*s,.95*s,-dx*.78*s,.067*s,bark);
      tuft(px,py,pz,1.52*s,1.24*s,1.51*s,pick(['#526a43','#67784b','#536945','#647740']));
      tuft(px-.27*dx*s,py+.735*s,pz-.24*dz*s,1.41*s,1.15*s,1.36*s,pick(['#869354','#778a54','#7b8c4c']));
      for(let j=-1;j<=1;j++) {
        const f=.56+.36*random();
        tuft(px+s*(.75*dx+.54*dz*j),py+s*(random()-.27),pz+s*(.75*dz-.54*dx*j),
             s*f,s*f*.89,s*f,pick(['#8b975a','#576f44','#72874c','#718152']));
      }
    }
    tuft(u,h+3.19*s,v,2.05*s,1.77*s,2.02*s,'#728449');
    tuft(u+.32*s,h+4.2*s,v,1.54*s,.94*s,1.52*s,'#8c9b59');
  }
  for(const s of signs){
    if (wedge) {
      lamp(s*4.19,front+1.14);
      planter(s*2.83,front+1.69);
      seat(s*7.6,8.1,s*1.19);
      tree(12.7*s,-5,s<0?1.18:.98);
    } else {
      const a=Math.max(w*.69,4);
      lamp(s*a,front+2.95);
      seat(s*(a+2.18),front+1.78,-s*.12);
      planter(s*(a+3.83),front+1.9);
      planter(s*Math.min(a-1.41,Math.max(2.49,w*.36)),front+1.24);
      tree(s*(w+3.07),front-2.27,s<0?1.21:1.07);
    }
    tree(s*(b-2.03),back+4.11,s<0?1.09:1.31);
  }
  branch.dispose();
  leaf.dispose();

  // Two staggered, broken rows. Their inward elevations read through the fog.
  const distance=121;
  for(let layer=0;layer<2;layer++) {
    const radius=distance+layer*21, count=layer?34:28;
    for(let i=0;i<count;i++){
      const a=(i+.4*layer)*tau/count, r=radius+6*random();
      const width=Math.min(24,radius*tau/count*(.62+.29*random()));
      const height=(layer?11:7)+random()*(layer?5:7);
      const finish=pick(['#d2c5b1','#c4b6a5','#bcae9b','#ccc4b5','#bcb7ab']);
      wall(Math.sin(a)*r,Math.cos(a)*r,a+Math.PI,()=>{
        box(0,(height+ground)/2,0,width,height-ground,10,finish);
        box(0,height-.13,0,width+.57,.38,10.6,'#d9cdbd');
        roof(0,height+.18,0,width+.72,10.75,2.47+random(),pick(['#8c7970','#9b8574','#93897f']));
        if(layer) return;
        if(i%3===0) tri(0,height,5.01,width*.49,2.22,.71,'#cfc3ae');
        if(i%2===0) box(width*.26,height+1.63,1,1.15,3.26,1.23,finish);
        const bays=Math.floor(width/3.53);
        for(let j=0;j<bays;j++) {
          const x=(j-(bays-1)/2)*width/bays;
          for(let y=height-2.26;y>1.39;y-=3.97) box(x,y,5.058,1.51,2.31,.143,'#89867d');
        }
      });
    }
  }
  return lights;
}
