// Interpretive elevations in metres; dimensions describe the mesh, not a survey.
export function grand(id, k) {
  const { box, cyl, wall, win, roof, rail, tri, arch, ball } = k;
  const pi = Math.PI, sides = [-1, 1];
  const light = '#f2e7d0', limestone = '#ddd1ba', shadow = '#a99d89';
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
      slab(y + r, top - y - 1.3 * r, 2.05, 'stone');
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
    box(0, 8.5, -4.5, 56, 17, 24, 'stone');
    box(0, 1.27, -4.5, 56.34, 2.54, 24.34, shadow);
    box(0, 2.6, -4.5, 56.6, .2, 24.6, light);
    box(0, 10.45, -4.5, 56.4, .34, 24.4, limestone);
    surround(56, 24, -4.5, (_, face) => {
      const front = face === 'front', n = face === 'side' ? 6 : 15;
      row(n, n === 6 ? 3.8 : 3.6, (x, i) => {
        const door = front && (i === 0 || i === 7 || i === 14);
        if (!front) sash(x, .63, .17, 1.54, 1.13);
        if (face==='rear') sash(x,3.55,0,2,5.38);
        else win(x, door ? 2.7 : 3.55, 0, door ? 2.58 : 2, door ? 6.3 : 5.38, {door, arch:true, trim:light});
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
      box(x, 1.26, mid, w, 2.52, d, 'stone');
      box(x, 2.61, mid, w + .05, .18, d + .18, light);
      cornice(x, 16.8, mid, w, d);
      const h = x === 0 ? 2.26 : 1.02;
      box(x, 18.14 + h/2, mid, w - .08, h, d, limestone);
      box(x, 18.24 + h, mid, w + .34, .2, d + .35, light);
      if (Math.abs(x) < 1 || Math.abs(x) > 20) {
        stair(x, z, x ? 3.26 : 11.32, 2.7, 15, 4.56);
        box(x, 18.15 + h/2, z, w - 1.8, h * .7, .16, shadow);
        box(x, 18.15 + h/2, z + .08, w - 2.08, h * .7 - .2, .12, light);
      } else {
        row(3, 3.6, u => win(x + u, .7, z, 1.6, 1, {trim:limestone}));
        rail(x, 2.7, z - .18, w, 1.12, iron);
      }
    }
    row(16, 3.6, x => {
      const u = Math.abs(x);
      ionic(x, u < 7 ? 11.44 : u > 22 ? 10.55 : 9.52, 2.7, 16.8, .75, u > 22 || Math.abs(u - 9) < .1);
    });
    return {w:57.12, d:34.12, h:20.6, pins:[[-16.2,16.25,10.6],[0,1.7,14.6],[23.4,8.3,11.5]]};
  }

  if (id === 'citi') {
    // Projecting corner piers enclose three superposed open galleries.
    box(0, 12, -3, 35, 24, 23, 'stone');
    box(0, 3.2, 10, 35, 6.4, 3, 'stone');
    box(0, .5, -1.5, 35.34, 1, 26.34, shadow);
    box(0, 6.48, -1.5, 35.6, .38, 26.6, light);
    for (const s of sides) box(15.6 * s, 14.67, 10, 3.8, 16, 3, 'stone');
    surround(35,26,-1.5, (_, face) => {
      const front = face === 'front', n = face === 'side' ? 6 : 9;
      row(n, n === 6 ? 4.2 : 3.8, (x, i) => {
        const door = front && i === 4, end = i === 0 || i === n-1;
        if (face==='rear') sash(x,1.39,0,2.08,4.25);
        else {
          win(x, door ? .9 : 1.39, 0, door ? 2.6 : 2.08, door ? 4.75 : 4.25, {arch:true,door,trim:light});
          box(x, 5.72, .13, .42, .74, .44, limestone);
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
      ionic(s * 3.2, 13.15, .9, 5.93, .43, true);
    }
    box(0, .45, 12.76, 7.69, .9, 2.52, limestone);
    stair(0,14.02,7.69,.9,5,1.55);
    box(0, 6.3, 12.64, 8.05, .74, 2.98, limestone);
    box(0, 6.72, 12.64, 8.36, .14, 3.18, light);
    rail(0,6.79,14,7.85,.87,iron);
    cornice(0,22.67,-1.5,35,26);
    box(0,26.03,-1.5,34.76,4.06,25.76,'stone');
    box(0,28.16,-1.5,35.42,.22,26.42,light);
    box(0,28.78,-1.5,34.81,1.02,25.81,limestone);
    box(0,29.39,-1.5,35.2,.22,26.2,light);
    return {w:36.12, d:30.63, h:29.5, pins:[[-9.5,22.04,11.9],[7.6,12.55,11.12],[0,4.12,13.42]]};
  }

  if (id === 'orient') {
    // The open loggia wraps all four walls of a smaller brick core.
    const z = -1.5;
    box(0,5.68,z,20.2,11.36,13.4,'brick');
    box(0,.85,z,24.55,1.7,17.75,'stone');
    for (const y of [1.8,6.57,11.34]) {
      box(0,y-.08,z,24.92,.24,18.12,limestone);
      box(0,y+.09,z,25.16,.13,18.36,light);
    }
    surround(20.2,13.4,z,(_,face) => {
      row(face==='side'?4:5,face==='side'?3.17:3.72,x=>{
        if (face!=='front') {
          sash(x,1.97,0,1.8,3.56);
          sash(x,7,0,1.64,3.42);
          return;
        }
        win(x,1.97,0,1.8,3.56,{arch:true,trim:light,door:!x});
        win(x,7,0,1.64,3.42,{arch:true,trim:light,frame:green});
      });
    });
    surround(23.8,17,z,(_,face) => {
      const n = face==='side'?5:7;
      row(n,3.4,x=>{
        const entrance = face==='front' && !x;
        if (!entrance) sash(x,.47,.38,1.54,.7);
        for (const y of [1.95,6.72]) {
          if(face==='front') arch(x,y+3.12,.06,2.84,1.04,.29,light);
          else {
            for(let j=0;j<8;j++){
              const t=pi*(j+.5)/8, u=Math.cos(t), v=Math.sin(t);
              box(x+1.56*u,y+3.12+1.16*v,.06,.41*Math.hypot(1.56*v,1.16*u),.31,.19,light,0,Math.atan2(1.16*u,-1.56*v));
            }
          }
          box(x,y+4.24,.18,.29,.52,.28,limestone);
          if (face!=='front') {
            for (const v of [.08,.96]) box(x,y+v,.03,3.04,.074,.081,green);
            row(8,.342,u=>box(x+u,y+.49,.03,.06,.91,.06,green));
          } else if (y>2 || !entrance) rail(x,y,.03,3.03,.97,green);
        }
      });
      row(n+1,3.4,(x,i)=>{
        if (i===n) return;
        for (const y of [1.95,6.72]) {
          box(x,y+1.54,0,.56,3.16,.56,'brick');
          for (const t of [.12,.89,2.76,3.08]) box(x,y+t,0,.75,.19,.75,light);
          box(x,y+3.28,0,.93,.18,.93,limestone);
        }
      });
    });
    stair(0,7.56,3.23,1.95,11,3.12);
    roof(0,11.72,z,25.6,18.8,2.59,'tiles');
    box(0,11.55,z,25,.32,18.2,red);
    for (const s of sides) {
      const front = z + 8.9*s;
      tri(0,11.57,front,10.72,2.83,1.18,light);
      tri(0,11.73,front+.59*s,9.04,2.21,.15,'brick');
      ball(0,12.61,front+.69*s,.7,.7,.16,light);
      ball(0,12.61,front+.8*s,.47,.47,.11,iron);
      for (const x of [-11.9,-5.1,5.1,11.9]) {
        box(x,11.87,front,.7,.62,.7,limestone);
        ball(x,12.34,front,.28,.39,.28,light);
      }
    }
    return {w:25.72,d:21.99,h:14.4,pins:[[-6.8,7.32,7.19],[0,12.62,8.38],[5.1,4.24,7.34]]};
  }

  if (id === 'consulate') {
    // Tangent bays join along a curved street wall; the lantern makes the fourth level.
    const a=.225,r=17,bay=2*r*Math.tan(a/2);
    box(0,7,-2.85,24,14,16.9,'brick');
    const belts = [[.44,.88,shadow],[4.98,.32,light],[5.35,.13,limestone],
                   [9.47,.34,light],[9.88,.12,limestone],[13.98,.47,light],[14.34,.26,limestone]];
    for (const [y,h,c] of belts) box(0,y,-2.85,24.55,h,17.44,c);
    surround(24,16.9,-2.85,(_,face)=>{
      if (face==='front') return;
      row(face==='side'?4:6,3.78,x=>{
        for (const y of [1.27,5.94,10.43]) {
          if (face==='rear') sash(x,y,0,1.8,2.88);
          else win(x,y,0,1.8,2.88,{arch:true,trim:light});
        }
      });
    });
    row(7,a,(theta,i)=>{
      wall(r*Math.sin(theta),r*Math.cos(theta)-7,theta,()=>{
        const door = Math.abs(i-3)<=1, center=i===3;
        box(0,7,-2.7,bay+.025,14,5.4,'brick');
        for (const [y,h,c] of belts) box(0,y,-2.55,bay+.17,h,5.73,c);
        const w = center?2.86:2.01;
        win(0,door?.34:1.22,0,w,center?4.19:door?3.79:2.91,{arch:true,door,trim:light});
        if(door) {
          arch(0,(center?4.53:4.13)-w/2,.14,w+.19,w/2+.07,.2,limestone);
          stair(0,0,bay,.34,2,.72);
        }
        for (const y of [5.89,10.43]) {
          win(0,y,0,2.03,2.96,{arch:true,trim:light});
          box(0,y-.16,.1,2.53,.16,.45,light);
          box(0,y+3.06,.24,.36,.42,.23,limestone);
        }
        for (const y of [3.11,7.85,12.39]) {
          for (const s of sides) box(s*1.57,y,.08,.62,.18,.35,light);
        }
        for (const s of [-1,0,1]) box(s*1.14,13.72,.19,.32,.43,.42,light);
      });
    });
    roof(0,14.48,-2.85,24.63,17.55,1.51,'tiles');
    // Octagon: the eight tangent window planes use the apothem, not the radius.
    const radius=3.65, inset=radius*Math.cos(pi/8);
    cyl(0,16.16,5.81,radius,radius,3.65,'brick',8);
    for (let i=0;i<8;i++) {
      const t=(i+.5)*pi/4;
      wall(inset*Math.sin(t),5.81+inset*Math.cos(t),t,()=>{
        win(0,14.92,0,1.51,2.42,{arch:true,trim:light});
        box(1.31,16.16,.06,.24,3.52,.25,limestone);
      });
    }
    cyl(0,18.07,5.81,3.95,3.72,.36,light,8);
    cyl(0,18.38,5.81,4.05,4.05,.26,limestone,8);
    cyl(0,19.52,5.81,1.43,4.08,2.06,'copper',8);
    cyl(0,20.67,5.81,1.53,1.53,.28,iron,8);
    ball(0,20.87,5.81,.89,.63,.89,'copper');
    return {w:24.77,d:22.41,h:21.5,pins:[[-7.4,8.43,8.78],[0,4.56,10.58],[0,18.49,10]]};
  }

  if (id === 'dazhi') {
    // Recessed connecting wings, taller end pavilions, four square helmet towers.
    function stationBlock(x,w,d,h,pitch) {
      box(x,h/2,0,w,h,d,'stone');
      for(const [y,dh,col] of [[.56,1.12,shadow],[4.92,.27,light],[h-.51,.23,limestone],[h-.12,.27,light]]) {
        box(x,y,0,w+.49,dh,d+.49,col);
      }
      wall(x,0,w<d?pi/2:0,()=>roof(0,h+.12,0,Math.max(w,d)+.82,Math.min(w,d)+.82,pitch,'tiles'));
      for(const s of sides) {
        wall(x,s*d/2,s*pi/2-pi/2,()=>{
          if(x===0){
            win(0,.51,0,8,9.22,{arch:true,trim:light});
            arch(0,6.51,.19,8.28,3.36,.52,light);
            for(const u of [-3.92,-1.34,1.34,3.92]) {
              box(u,3.51,.19,.35,6,.47,light);
              box(u,6.41,.27,.61,.31,.65,limestone);
            }
            box(0,6.36,.24,8.73,.27,.59,light);
            for(const u of [-2.64,0,2.64]) win(u,.51,.22,2.04,3.92,{door:true});
            stair(0,0,9.22,.51,3,1.15);
            if (s<0) return;
            // Recessed clock dial, twelve gold hour marks and hands.
            ball(0,9.81,.42,1.33,1.33,.22,iron);
            ball(0,9.81,.56,1.14,1.14,.14,light);
            for(let i=0;i<12;i++){
              const t=i*pi/6;
              box(.91*Math.sin(t),9.81+.91*Math.cos(t),.72,.084,.21,.07,brass,0,-t);
            }
            box(-.25,9.98,.8,.11,.76,.09,iron,0,.98);
            box(.34,10.01,.8,.11,.93,.09,iron,0,-1.02);
          } else {
            const end=Math.abs(x)>20;
            row(end?3:4,end?2.94:3.18,u=>{
              if(s<0) {
                sash(u,1.21,0,1.72,3.01);
                sash(u,5.62,0,1.72,end?3:2.18);
                return;
              }
              win(u,1.21,0,1.72,3.01,{arch:true,trim:light});
              win(u,5.62,0,1.72,end?3:2.18,{arch:end,trim:light});
            });
            if(end) {
              tri(0,h,.08,w+.38,1.89,.8,light);
              tri(0,h+.15,.46,w-1.4,1.39,.21,limestone);
              ball(0,h+.76,.54,.5,.5,.17,iron);
            }
          }
        });
      }
    }
    stationBlock(0,16,17,11.73,2.31);
    for(const s of sides) {
      stationBlock(14.5*s,13,11.7,8.82,2.04);
      stationBlock(26*s,10,14.2,9.81,2.37);
      wall(31*s,0,s*pi/2,()=>row(4,3.32,x=>{
        for(const y of [1.24,5.62]) win(x,y,0,1.82,3.01,{arch:true,trim:light});
      }));
      for(const sign of sides) {
        const x=6.75*s,z=7.43*sign;
        box(x,6.89,z,3.48,13.78,3.48,'stone');
        for(const y of [.48,4.92,9.67,11.33,13.54]) {
          box(x,y,z,3.84,y<1?.96:.31,3.84,y<1?shadow:light);
        }
        for(const rot of [sign>0?0:pi,s*pi/2]) {
          wall(x+1.74*Math.sin(rot),z+1.74*Math.cos(rot),rot,()=>{
            if(sign<0) {
              for(const y of [1.36,5.73]) sash(0,y,0,1.21,2.93);
              for(const dx of [-.54,.54]) sash(dx,11.75,0,.63,1.36);
              return;
            }
            for(const y of [1.36,5.73]) win(0,y,0,1.21,2.93,{arch:true,trim:light});
            for(const dx of [-.54,.54]) win(dx,11.75,0,.63,1.36,{arch:true,trim:light});
            for(const dx of [-1.4,1.4]) box(dx,6.98,.08,.26,12.8,.27,light);
          });
        }
        wall(x,z,pi/4,()=>{
          cyl(0,13.92,0,2.99,2.99,.37,iron,4);
          cyl(0,14.49,0,2.24,3.01,.82,'copper',4);
          cyl(0,16.68,0,.56,2.24,3.58,'copper',4);
          cyl(0,18.61,0,.61,.61,.31,iron,4);
          cyl(0,19.25,0,.046,.42,1.02,'copper',4);
          ball(0,19.83,0,.17,.17,.17,brass);
        });
      }
    }
    return {w:62.94,d:19.3,h:20,pins:[[-6.75,15.87,9.52],[0,8.95,9.16],[25.9,10.61,7.86]]};
  }
}
