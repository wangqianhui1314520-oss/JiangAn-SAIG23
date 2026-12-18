// Interpretive elevations in metres; dimensions describe the mesh, not a survey.
export function grand(id, k) {
  const { box, cyl, wall, win, roof, rail, tri, arch, ball } = k;
  const pi = Math.PI, sides = [-1, 1];
  const light = '#edece7', limestone = '#cececa', shadow = '#93918b';
  const ashlar = id==='dazhi'?'#c2c0bc':'#bfbeb9';
  const iron = '#314c47', green = '#316651', red = '#963d2d', brass = '#bd8b46';
  const row = (n, pitch, fn) => {
    for (let i = 0; i < n; i++) fn((i - (n - 1) / 2) * pitch, i);
  };
  function surround(w, d, z, fn) {
    wall(0, z + d / 2, 0, () => fn(w, 'front'));
    wall(0, z - d / 2, pi, () => fn(w, 'rear'));
    for (const s of sides) wall(s * w / 2, z, s * pi / 2, () => fn(d, 'side'));
  }
  function stair(x, z, w, h, n, run) {
    for (let i = 0; i < n; ++i) {
      const step = h * (1 - i / n);
      box(x, step / 2, z + run * (i + .5) / n, w + .055 * i, step, run / n, limestone);
    }
  }
  // Low-cost sash for service elevations and shaded openings behind the arcade.
  function sash(x,y,z,w,h) {
    box(x,y+h/2,z+.04,w+.25,h+.28,.16,light);
    box(x,y+h/2,z+.13,w,h,.05,'glass');
    box(x,y+h/2,z+.17,.074,h,.046,iron);
    box(x,y+h*.66,z+.17,w,.072,.046,iron);
    box(x,y-.08,z+.11,w+.43,.16,.31,limestone);
  }
  function cornice(x, y, z, w, d) {
    for (const [dy, h, lip, color] of [
      [.09, .18, .12, light], [.43, .5, .05, limestone], [.74, .12, .18, shadow],
      [.89, .18, .29, light], [1.07, .18, .48, limestone], [1.25, .18, .56, light]
    ]) box(x, y + dy, z, w + 2 * lip, h, d + 2 * lip, color);
    row(Math.floor(w / .72), .72, u => box(x + u, y + .82, z + d / 2 + .26, .27, .28, .32, light));
  }
  function ionic(x, z, y, top, r, square = false) {
    const cap = top - 1.25 * r, foot = y + 1.45 * r;
    const slab = (base, h, width, c) => box(x, base + h / 2, z, width * r, h, width * r, c);
    slab(y, r * .38, 2.76, light);
    slab(y + r * .38, r * .64, 2.43, limestone);
    slab(top - .25 * r, .25 * r, 2.9, light);
    if (square) {
      slab(y + r, top - y - 1.3 * r, 2.05, ashlar);
      slab(y + r, .4 * r, 2.6, light);
      slab(cap, .43 * r, 2.45, light);
      slab(top - .58 * r, .34 * r, 2.64, limestone);
      return;
    }
    cyl(x, y + 1.19 * r, z, r, 1.24 * r, .44 * r, light, 24);
    cyl(x, foot - .04 * r, z, 1.09 * r, 1.09 * r, .16 * r, shadow, 24);
    cyl(x, (foot + cap) / 2, z, .88 * r, r, cap - foot, limestone, 24);
    cyl(x, cap + .1 * r, z, 1.02 * r, .91 * r, .24 * r, shadow, 24);
    cyl(x, cap + .46 * r, z, 1.3 * r, .98 * r, .52 * r, light, 24);
    slab(top - .58 * r, .34 * r, 2.52, limestone);
    for (const s of sides) {
      const u = x + s * 1.06 * r, v = top - .72 * r;
      ball(u, v, z, .46 * r, .45 * r, 1.14 * r, light);
      ball(u, v, z + r, .32 * r, .32 * r, .18 * r, shadow);
      ball(u - s * .035 * r, v, z + 1.12 * r, .19 * r, .19 * r, .11 * r, light);
    }
  }

  if (id === 'hsbc') {
    // A tall banking hall over a low plinth. The porch steps forward in five sections.
    box(0, 8.5, -4.5, 56, 17, 24, ashlar);
    box(0, 1.27, -4.5, 56.34, 2.54, 24.34, shadow);
    box(0, 2.6, -4.5, 56.6, .2, 24.6, light);
    box(0, 10.45, -4.5, 56.4, .34, 24.4, limestone);
    surround(56, 24, -4.5, (_, face) => {
      const front = face === 'front', n = face === 'side' ? 6 : 15;
      row(n, n === 6 ? 3.8 : 3.6, (x, i) => {
        const door = front && (i === 0 || i === 7 || i === 14);
        if (!front) sash(x, .63, .17, 1.54, 1.13);
        if (face==='rear') sash(x,3.55,0,2,5.38);
        else win(x, door ? 2.7 : 3.55, 0, door ? 2.58 : 2, door ? 6.3 : 5.38, {door, arch:!front, trim:light,frame:'#2f3032'});
        win(x, 11.45, 0, 1.88, 3.67, {trim:light});
        box(x, 15.35, .12, 2.38, .22, .42, light);
        if (door) tri(x, 9.36, .15, 3.44, .75, .53, light);
      });
    });
    cornice(0, 16.8, -4.5, 56, 24);
    box(0, 18.62, -4.5, 55.7, .96, 23.7, limestone);
    box(0, 19.19, -4.5, 56.07, .18, 24.07, light);
    for (const [x, w, z] of [[-25.2,5.6,11.5],[-15.1,14.6,10.3],[0,15.6,12.5],[15.1,14.6,10.3],[25.2,5.6,11.5]]) {
      const d = z - 7.5, mid = z - d/2;
      box(x, 1.26, mid, w, 2.52, d, ashlar);
      box(x, 2.61, mid, w + .05, .18, d + .18, light);
      cornice(x, 16.8, mid, w, d);
      const h = x === 0 ? 2.26 : 1.02;
      box(x, 18.14 + h/2, mid, w - .08, h, d, limestone);
      box(x, 18.24 + h, mid, w + .34, .2, d + .35, light);
      if (Math.abs(x) < 1 || Math.abs(x) > 20) {
        stair(x, z, x ? 3.26 : 11.32, 2.7, 15, 4.56);
        if(x) {
          box(x,18.65,z,4,.65,.16,shadow);
          box(x,18.65,z+.08,3.75,.43,.12,light);
        }
      } else {
        row(3, 3.6, u => win(x + u, .7, z, 1.6, 1, {trim:limestone}));
        rail(x, 2.7, z - .18, w, 1.12, iron);
      }
    }
    row(16, 3.6, x => {
      const u = Math.abs(x);
      ionic(x, u < 7 ? 11.44 : u > 22 ? 10.55 : 9.52, 2.7, 16.8, .75, u > 22 || Math.abs(u - 5.4) < .1);
    });
    // Raised centrepiece: fanlight, stepped shoulders and a round relief.
    box(0,10.22,8.47,53.7,.44,2.14,limestone);
    box(0,11.35,9.45,53.7,.15,.28,light);
    row(119,.45,x=>box(x,10.89,9.45,.18,.87,.18,light));
    for(const [y,width,height] of [[21.16,10.1,1.3],[22.24,8.8,1],[23.11,7.22,.87],[23.91,5.28,.77]]) {
      box(0,y,10.52,width,height,3.84,ashlar);
      box(0,y+height/2,10.55,width+.58,.2,4.21,light);
    }
    box(0,19.42,12.53,9.36,2.56,.28,limestone);
    win(0,18.37,12.7,4.49,3.76,{arch:true,frame:iron,trim:light});
    arch(0,20.32,12.89,4.93,1.99,.29,light);
    row(7,.54,u=>box(u,19.54,12.91,.053,2.4,.057,iron));
    for(const s of sides){
      box(3.47*s,19.67,12.69,1.65,2.94,.54,ashlar);
      sash(3.43*s,18.54,12.98,.72,2.1);
      for(const y of [13.8,14.24,14.68,15.12]) box(5.4*s,y,12.26,.73,.22,.23,light);
      box(5.4*s,15.68,12.27,.77,.75,.18,shadow);
      ball(5.4*s,15.68,12.36,.34,.34,.15,limestone);
      for(const x of [2.65,4.79]) box(s*x,19.67,12.96,.32,3.18,.48,light);
      box(s*2.65,21.56,12.68,1.65,.34,.46,light,0,-s*.63);
      box(s*3.05,.59,15.8,1.48,1.18,2.27,ashlar);
      box(s*3.05,1.23,15.8,1.58,.21,2.28,light);
      ball(s*3.05,1.92,15.8,.51,.69,.61,limestone);
      ball(s*3.05,2.59,16.08,.48,.5,.43,light);
    }
    for(const y of [10.97,23.21]) {
      const z=y>20?12.73:9.67;
      ball(0,y,z,1.02,1.02,.19,shadow);
      ball(0,y,z+.11,.89,.89,.2,light);
      ball(0,y,z+.21,.73,.73,.19,limestone);
    }
    box(0,24.56,10.7,.96,.87,1.4,limestone);
    return {w:57.12, d:34.12, h:25};
  }

  if (id === 'citi') {
    // Projecting corner piers enclose three superposed open galleries.
    box(0, 12, -3, 35, 24, 23, ashlar);
    box(0, 3.2, 10, 35, 6.4, 3, ashlar);
    box(0, .5, -1.5, 35.34, 1, 26.34, shadow);
    box(0, 6.48, -1.5, 35.6, .38, 26.6, light);
    for (const s of sides) box(15.6 * s, 14.67, 10, 3.8, 16, 3, ashlar);
    surround(35,26,-1.5, (_, face) => {
      const front = face === 'front', n = face === 'side' ? 6 : 9;
      row(n, n === 6 ? 4.2 : 3.8, (x, i) => {
        const door = front && i === 4, end = i === 0 || i === n-1;
        if (face==='rear') sash(x,1.39,0,2.08,4.25);
        else {
          win(x, door ? .9 : 1.39, 0, door ? 2.6 : 2.08, door ? 4.75 : 4.25, {arch:true,door,trim:light});
          box(x, 5.72, .13, .42, .74, .44, limestone);
          if(front) row(7,.26,u=>box(x+u,3.02,.24,.042,3.02,.046,iron));
        }
        for (const y of [7.69,12.99,18.29]) {
          if (front) win(x, y, !end ? -3 : 0, 1.9, 3.39, {trim:light});
          else sash(x,y,0,1.9,3.39);
        }
        sash(x,25.14,-.12,1.78,2.36);
      });
    });
    for (const y of [11.97,17.27]) {
      box(0, y - .17, 9.65, 27.4, .34, 2.32, shadow);
      box(0, y - .05, 10.8, 27.4, .15, .23, light);
    }
    for (const y of [6.67,11.97,17.27]) rail(0, y, 10.69, 27.4, 1.04, iron);
    row(8, 3.8, x => ionic(x, 10.74, 6.67, 22.67, .79));
    for (const s of sides) {
      ionic(s * 1.98, 13.15, .9, 5.93, .43);
      ionic(s * 5.56, 13.15, .9, 5.93, .43, true);
    }
    box(0, .45, 12.76, 12.4, .9, 2.52, limestone);
    stair(0,14.02,12.4,.9,5,1.55);
    box(0, 6.3, 12.64, 12.46, .74, 2.98, limestone);
    box(0, 6.72, 12.64, 12.8, .14, 3.18, light);
    row(21,.59,x=>box(x,6.57,14.2,.18,.18,.27,light));
    rail(0,6.79,14,12.45,.87,iron);
    cornice(0,22.67,-1.5,35,26);
    box(0,26.03,-1.5,34.76,4.06,25.76,ashlar);
    box(0,28.16,-1.5,35.42,.22,26.42,light);
    box(0,28.78,-1.5,34.81,1.02,25.81,limestone);
    box(0,29.39,-1.5,35.2,.22,26.2,light);
    // Stone numerals on the Citi parapet. The outline is interpretive.
    box(0,28.78,11.48,4.04,1.04,.22,light);
    const strokes={
      1:[[-.17,.21,.03,.39],[.03,.39,.03,-.39],[-.19,-.39,.23,-.39]],
      2:[[-.25,.22,-.12,.39],[-.12,.39,.12,.39],[.12,.39,.25,.24],[.25,.24,.2,.06],[.2,.06,-.25,-.39],[-.25,-.39,.25,-.39]],
      9:[[-.23,.1,-.23,.27],[-.23,.27,-.1,.39],[-.1,.39,.13,.39],[.13,.39,.25,.24],[.25,.24,.21,-.1],[.21,-.1,0,-.39],[-.23,.1,-.1,-.03],[-.1,-.03,.2,-.03]]
    };
    [1,9,2,1].forEach((n,i)=>{for(const [a,b,c,d] of strokes[n])
      box((i-1.5)*.79+(a+c)/2,28.78+(b+d)/2,11.66,Math.hypot(c-a,d-b)+.055,.095,.13,'#766754',0,Math.atan2(d-b,c-a))
    });
    return {w:36.12, d:30.63, h:29.5};
  }

  if (id === 'orient') {
    // A glazed arcade faces the river, with a low brick parapet above.
    const z = -1.5;
    box(0,5.68,z,20.2,11.36,13.4,'brick');
    box(0,.85,z,24.55,1.7,17.75,'stone');
    for (const y of [1.8,6.57,11.34]) {
      box(0,y-.08,z,24.92,.24,18.12,limestone);
      box(0,y+.09,z,25.16,.13,18.36,light);
    }
    surround(20.2,13.4,z,(_,face) => {
      if (face==='front') return;
      row(face==='side'?4:5,face==='side'?3.17:3.72,x=>{
        sash(x,1.97,0,1.8,3.56);
        sash(x,7,0,1.64,3.42);
      });
    });
    surround(23.8,17,z,(_,face) => {
      const n = face==='side'?5:7;
      row(n,3.4,x=>{
        const entrance = face==='front' && !x;
        if (!entrance) sash(x,.47,.38,1.54,.7);
        for (const y of [1.95,6.72]) {
          if(face==='front') {
            box(x,y+2.28,-.22,3.4,4.66,.44,'brick');
            win(x,y+.1,0,2.67,4.06,{arch:true,door:entrance&&y<2,trim:'#773e32',frame:'#213334'});
            for(const dir of sides) box(x+dir*.68,y+1.44,.19,.057,2.67,.067,iron);
          }
          else {
            for(let j=0;j<8;j++){
              const t=pi*(j+.5)/8, u=Math.cos(t), v=Math.sin(t);
              box(x+1.56*u,y+3.12+1.16*v,.06,.41*Math.hypot(1.56*v,1.16*u),.31,.19,red,0,Math.atan2(1.16*u,-1.56*v));
            }
          }
          box(x,y+4.24,.18,.29,.52,.28,limestone);
          if (face!=='front') {
            for (const v of [.08,.96]) box(x,y+v,.03,3.04,.074,.081,green);
            row(5,.49,u=>box(x+u,y+.49,.03,.078,.91,.078,green));
          } else if (y>2 || !entrance) rail(x,y,.35,3.03,.94,green);
        }
      });
      row(n+1,3.4,(x,i)=>{
        if (i===n) return;
        for (const y of [1.95,6.72]) {
          box(x,y+1.54,0,.66,3.16,.69,'brick');
          for (const t of [.12,.89,2.76,3.08]) box(x,y+t,0,.75,.19,.75,t<2?red:limestone);
          box(x,y+3.28,0,.93,.18,.93,limestone);
        }
      });
    });
    stair(0,7.56,3.23,1.95,11,3.12);
    box(0,11.55,z,25.37,.32,18.41,iron);
    box(0,12.89,-2.48,8.12,2.47,6.23,'brick');
    box(0,14.21,-2.48,8.52,.31,6.58,iron);
    row(4,1.78,x=>sash(x,12.34,.64,1.19,1.32));
    surround(23.8,17,z,(_,face)=>{
      const n=face==='side'?5:7;
      row(n,3.4,x=>{
        box(x,12.61,0,3.4,.18,.29,iron);
        row(6,.45,u=>box(x+u,12.12,0,.129,.89,.14,green));
      });
      row(n+1,3.4,(x,i)=>{
        if(i===n)return;
        box(x,12.2,0,.71,1.14,.71,'brick');
        box(x,12.8,0,.83,.17,.83,limestone);
      });
    });
    return {w:25.37,d:21.385,h:14.365};
  }

  if (id === 'consulate') {
    // Tangent bays join along a curved street wall; the lantern makes the fourth level.
    const a=.225,r=17,bay=2*r*Math.tan(a/2);
    box(0,7,-2.85,24,14,16.9,'brick');
    const belts = [[.44,.88,'#965341'],[4.98,.32,'#9d513c'],[5.35,.13,'#834330'],
                   [9.47,.34,'#ac533c'],[9.88,.12,'#7d4133'],[13.98,.47,'#a2543b'],[14.34,.26,limestone]];
    for (const [y,h,c] of belts) box(0,y,-2.85,24.55,h,17.44,c);
    surround(24,16.9,-2.85,(_,face)=>{
      if (face==='front') return;
      row(face==='side'?4:6,3.78,x=>{
        for (const y of [1.27,5.94,10.43]) {
          if (face==='rear') sash(x,y,0,1.8,2.88);
          else win(x,y,0,1.8,2.88,{arch:true,trim:'#814330'});
        }
      });
    });
    row(7,a,(theta,i)=>{
      wall(r*Math.sin(theta),r*Math.cos(theta)-7,theta,()=>{
        const door = Math.abs(i-3)<=1, center=i===3;
        box(0,7,-2.7,bay+.025,14,5.4,'brick');
        for (const [y,h,c] of belts) box(0,y,-2.55,bay+.17,h,5.73,c);
        const w = center?2.89:2.51;
        win(0,door?.34:.97,0,w,center?4.19:door?3.89:3.26,{arch:true,door,trim:'#8a422f',frame:'#25272a'});
        row(7,.295,u=>box(u,1.99,.27,.036,door?2.69:1.94,.056,iron));
        box(0,2.97,.17,w+.12,.23,.31,'brick');
        if(door) {
          arch(0,(center?4.53:4.23)-w/2,.14,w+.19,w/2+.07,.2,'#a65942');
          stair(0,0,bay,.34,2,.72);
        }
        for (const y of [5.89,10.43]) {
          win(0,y,0,2.23,2.96,{arch:true,trim:'#87432f',frame:'#26252b'});
          box(0,y-.16,.1,2.53,.16,.45,'#af6447');
          box(0,y+3.06,.24,.36,.42,.23,'#bb7854');
        }
        for (const y of [3.11,7.85,12.39]) {
          for (const s of sides) box(s*1.57,y,.08,.62,.18,.35,'#b56a4e');
        }
        for (const s of [-1,0,1]) box(s*1.14,13.72,.19,.32,.43,.42,red);
        row(4,.91,x=>box(x,5.17,.32,.53,.38,.096,'#803d2f'));
        box(0,15.19,.06,bay+.03,.114,.23,iron);
        row(9,.403,x=>box(x,14.81,.06,.065,.74,.078,iron));
      });
    });
    box(0,14.52,-2.85,24.63,.21,17.55,'#685649');
    // Octagon: the eight tangent window planes use the apothem, not the radius.
    const radius=3.65, inset=radius*Math.cos(pi/8);
    cyl(0,17.36,5.81,radius,radius,6.13,'brick',8);
    for (let i=0;i<8;i++) {
      const t=(i+.5)*pi/4;
      wall(inset*Math.sin(t),5.81+inset*Math.cos(t),t,()=>{
        win(0,15.96,0,1.67,3.17,{arch:true,trim:'#834535'});
        box(1.31,17.4,.06,.34,5.71,.25,'brick');
        row(7,.396,x=>box(x,20.97,.09,.063,.79,.086,iron));
      });
    }
    cyl(0,19.97,5.81,3.83,3.73,.24,'#8e4836',8);
    cyl(0,20.39,5.81,3.96,3.85,.47,limestone,8);
    cyl(0,21.41,5.81,3.84,3.84,.18,iron,8);
    return {w:24.77,d:22.345,h:21.5};
  }

  if (id === 'dazhi') {
    // Recessed connecting wings, taller end pavilions, four square helmet towers.
    function stationBlock(x,w,d,h,pitch) {
      const end=Math.abs(x)>20;
      box(x,h/2,0,w,h,d,ashlar);
      for(const [y,dh,col] of [[.42,.84,shadow],[4.92,.27,light],[h-.51,.23,limestone],[h-.12,.27,light]]) {
        box(x,y,0,w+.49,dh,d+.49,col);
      }
      wall(x,0,w<d?pi/2:0,()=>roof(0,h+.12,0,Math.max(w,d)-.3,Math.min(w,d)-.28,pitch,end?'copper':'tiles'));
      for(const s of sides) {
        wall(x,s*d/2,s*pi/2-pi/2,()=>{
          if(x===0){
            win(0,.51,0,8,9.22,{arch:true,trim:light});
            arch(0,6.51,.19,8.28,3.36,.52,light);
            arch(0,6.51,.14,9.42,3.97,.39,limestone);
            for(const u of [-2.8,-1.9,-.87,.87,1.9,2.8]) {
              const top=6.51+3.22*Math.sqrt(1-u*u/16);
              box(u,(4.86+top)/2,.24,.105,top-4.86,.23,iron);
            }
            for(const u of [-3.92,-1.34,1.34,3.92]) {
              box(u,3.51,.19,.35,6,.47,light);
              box(u,6.41,.27,.61,.31,.65,limestone);
            }
            for(const u of [-2.64,0,2.64]) win(u,.51,.22,2.04,3.92,{door:true});
            stair(0,0,9.22,.51,3,1.15);
            if (s<0) return;
            // Iron-and-glass entrance hood and dial within the tall fanlight.
            box(0,4.71,1.31,9.61,.21,2.73,iron);
            box(0,4.89,1.31,9.82,.16,2.82,'#35766f');
            row(13,.728,u=>box(u,4.59,1.33,.072,.14,2.65,iron));
            for(const sign of sides) wall(sign*3.91,.2,-pi/2,()=>{
              box(1,3.83,0,2.42,.13,.14,iron,0,.61);
            });
            box(0,6.26,.41,2.12,2.64,.31,limestone);
            arch(0,7.53,.49,1.92,.45,.17,light);
            ball(0,6.39,.57,.86,.86,.19,iron);
            ball(0,6.39,.7,.69,.69,.12,light);
            for(let i=0;i<12;i++){
              const t=i*pi/6;
              box(.56*Math.sin(t),6.39+.56*Math.cos(t),.82,.045,.12,.06,brass,0,-t);
            }
            box(-.15,6.49,.85,.08,.46,.09,iron,0,.98);
            box(.21,6.52,.85,.08,.54,.09,iron,0,-1.02);
            box(0,11.97,0,2.89,1.52,.81,limestone);
            tri(0,12.62,0,3.1,.64,.85,light);
            ball(0,13.46,0,.25,.45,.24,iron);
            for (const dir of sides) {
              box(dir*.59,13.58,0,1.29,.26,.34,iron,0,dir*.45);
              box(dir*1.33,13.82,0,.59,.18,.3,iron,0,-dir*.06);
            }
          } else {
            row(end?3:4,end?2.94:3.18,u=>{
              if(s<0) {
                sash(u,1.21,0,1.72,3.01);
                if(end) sash(u,5.62,0,1.72,3);
                return;
              }
              win(u,.91,0,2,3.56,{arch:true,trim:limestone});
              box(u,4.67,.13,.38,.48,.35,light);
              if(end) win(u,5.62,0,1.86,3.07,{trim:limestone});
            });
            box(0,h+.74,0,w,.12,.36,iron);
            row(Math.floor(w/.38),.38,u=>box(u,h+.37,0,.116,.7,.16,'#658777'));
            for(const dir of sides){
              box(dir*(w/2-.4),h+.47,0,.77,1,.73,limestone);
              box(dir*(w/2-.4),h+.96,0,.93,.15,.92,light);
              ball(dir*(w/2-.4),h+1.19,0,.2,.24,.2,shadow);
            }
            if(end){
              box(0,h+.66,0,2.55,1.52,1.22,ashlar);
              sash(0,h+.21,.64,1.74,1.04);
              arch(0,h+1.42,.61,2.58,.46,.2,light);
              box(0,h+1.44,.4,2.97,.17,.57,limestone);
            }
          }
        });
      }
    }
    stationBlock(0,16,17,11.73,2.31);
    for(const s of sides) {
      stationBlock(14.5*s,13,11.7,5.64,.93);
      stationBlock(26*s,10,14.2,9.81,2.37);
      wall(31*s,0,s*pi/2,()=>row(4,3.32,x=>{
        for(const y of [1.24,5.62]) sash(x,y,0,1.82,3.01);
      }));
      for(const sign of sides) {
        const x=6.75*s,z=7.43*sign;
        box(x,6.74,z,3.48,13.48,3.48,ashlar);
        for(const y of [.48,4.92,9.67,12.93,13.54]) {
          box(x,y,z,3.84,y<1?.96:.31,3.84,y<1?shadow:light);
        }
        box(x,15.26,z,2.58,3.28,2.58,limestone);
        box(x,16.74,z,2.94,.21,2.94,light);
        box(x,16.96,z,3.16,.19,3.16,shadow);
        for(const rot of [sign>0?0:pi,s*pi/2]) {
          wall(x+1.74*Math.sin(rot),z+1.74*Math.cos(rot),rot,()=>{
            sash(0,5.72,0,1.56,3.38);
            if(sign>0) win(0,1.01,0,1.21,3.18,{arch:true,trim:limestone});
            else sash(0,1.01,0,1.21,3.18);
            ball(0,11.17,.04,.52,.52,.17,light);
            ball(0,11.17,.14,.4,.4,.13,iron);
            row(6,.56,u=>box(u,13.19,.12,.23,.44,.34,light));
            if(sign>0) win(0,13.99,-.45,1.08,2.18,{arch:true,trim:light});
            else sash(0,13.99,-.45,1.08,2.18);
            for(const dx of [-1.08,1.08]) box(dx,15.22,-.42,.19,2.85,.23,light);
          });
        }
        wall(x,z,pi/4,()=>{
          cyl(0,17.27,0,1.91,1.98,.46,'#338981',4);
          cyl(0,17.86,0,1.54,1.91,.72,'#399f97',4);
          cyl(0,18.62,0,.64,1.54,.8,'#4baa9e',4);
          cyl(0,19.18,0,.32,.64,.32,'#388d83',4);
          cyl(0,19.56,0,.083,.29,.44,iron,8);
          ball(0,19.83,0,.17,.17,.17,brass);
        });
      }
    }
    return {w:62.53,d:20.87,h:20};
  }
}
