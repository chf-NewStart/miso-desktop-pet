// Each pose is drawn in a 160 × 128 coordinate space. This renderer accepts
// style parameters only, so exported sheets never contain the source photo.
(() => {
  const initial = {
    skin:'#db9e70', hair:'#442d29', top:'#437c72', pants:'#768899',
    shape:'soft', style:'swept', beard:'none', glasses:'none', outfit:'hoodie',
    eyes:'bright', greeting:'wave', idle:'phone', watch:false, width:100
  };

  function mix(a,b,f) {
    const color = [1,3,5].map(i => {
      const x = parseInt(a.slice(i,i+2),16), y = parseInt(b.slice(i,i+2),16);
      return Math.round(x+(y-x)*f).toString(16).padStart(2,'0');
    });
    return '#' + color.join('');
  }

  function frame(c,options,row,col) {
    const p = {...initial, ...options};
    const {sin,cos,PI,max} = Math;
    const angle = col*2*PI/16, tracking = row===5;
    const t = tracking ? 0 : angle;
    const dx = tracking ? cos(angle) : 0, dy = tracking ? sin(angle) : 0;
    const ink='#2c2226', white='#fff9eb', skin=p.skin, hair=p.hair;
    const light=mix(skin,white,.38), shade=mix(skin,'#7d2522',.38);
    const blush=mix(skin,'#fb6b69',.39), ear=mix(skin,'#6f2e2a',.25);
    const fabric=p.top, darkFabric=mix(fabric,'#201c2a',.3), pant=p.pants;
    const shoeColor=mix(fabric,ink,.68), tee=p.outfit==='tee';
    const hairLight=mix(hair,white,.21), hairDark=mix(hair,ink,.5);
    c.save();
    c.lineCap=c.lineJoin='round';

    function group(x,y,r,fn) { c.save();c.translate(x,y);c.rotate(r);fn();c.restore(); }
    function paint(path,color,edge,w) {
      if(color){c.fillStyle=color;c.fill(path);}
      if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path);}
      return path;
    }
    const path=(d,color,edge,w=1.45)=>paint(new Path2D(d),color,edge,w);
    const line=(d,color=ink,w=1.45)=>path(d,null,color,w);
    function oval(x,y,w,h,color,edge,width=1.45,r=0) {
      const b=new Path2D();
      b.ellipse(x,y,w,h,r,0,2*PI);
      return paint(b,color,edge,width);
    }
    function box(x,y,w,h,rad,color,edge,width=1.45) {
      const b=new Path2D();
      if (b.roundRect) b.roundRect(x,y,w,h,rad);
      else {
        const r=Math.min(rad,w/2,h/2);
        b.moveTo(x+r,y);b.arcTo(x+w,y,x+w,y+h,r);b.arcTo(x+w,y+h,x,y+h,r);
        b.arcTo(x,y+h,x,y,r);b.arcTo(x,y,x+w,y,r);b.closePath();
      }
      return paint(b,color,edge,width);
    }
    function clip(b,fn) {c.save();c.clip(b);fn();c.restore();}
    function grad(y,z,...colors) {
      const g=c.createLinearGradient(0,y,0,z);
      colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));
      return g;
    }

    function hairline() {
      const base = grad(-30,4,hairLight,hair,hairDark);
      if(p.style==='bald') return;
      if(p.style==='crop'){
        // Tapered sides, exposed temples and a high brushed forelock.
        path('M-23 5 L-27 -3 C-29 -13 -24 -24 -15 -26 Q-6 -33 7 -32 L4 -30 C16 -32 27 -23 27 -10 L25 -7 C24 -15 20 -19 16 -20 Q6 -24 -8 -21 Q-15 -19 -20 -12 L-21 4Z',base,ink,1.4);
        path('M-24 -14 Q-20 -20 -16 -20 L-17 -16 L-21 -10 L-22 2 L-25 -3Z',mix(hair,skin,.21));
        line('M-15 -24 Q-8 -28 2 -29 M-7 -25 Q3 -29 10 -27 M-24 -9 L-23 -13',hairLight,1.1);
      }else if(p.style==='short'){
        path('M-24 5 L-29 -3 Q-31 -24 -16 -28 Q-9 -34 2 -31 L1 -33 Q20 -32 26 -20 Q31 -16 28 -6 L20 -14 Q13 -19 -8 -14 L-17 -10 L-20 4Z',base,ink,1.6);
        line('M-19 -21 Q-14 -28 -5 -26 M-4 -24 Q6 -29 13 -24 M17 -22 L21 -19',hairLight,1.65);
      }else if(p.style==='curls'){
        const curls='M-23 5 Q-30 4 -30 -6 Q-37 -15 -28 -20 Q-29 -27 -20 -27 Q-18 -34 -10 -31 Q-4 -36 2 -31 Q13 -36 18 -28 Q29 -28 28 -19 Q35 -14 28 -7 L24 -3 Q24 -11 17 -12 Q9 -9 6 -14 Q1 -8 -6 -13 Q-14 -10 -16 -14 L-21 3Z';
        path(curls,base,ink,1.6);
        line('M-28 -14 Q-27 -21 -21 -21 M-16 -21 Q-17 -27 -9 -27 M-3 -22 Q0 -29 6 -25 M15 -24 Q21 -25 23 -19',hairLight,1.7);
      }else if(p.style==='long'||p.style==='bob'){
        path('M-30 10 C-36 -10 -27 -33 1 -31 C25 -31 32 -12 29 11 Q24 -7 21 -11 L20 -17 Q8 -8 -7 -7 Q-3 -10 0 -16 Q-17 -4 -20 -1 Q-25 9 -20 24 Q-29 20 -30 10Z',base,ink,1.45);
        line('M-25 -8 Q-19 -23 -5 -25 M-24 8 Q-24 -8 -14 -11 M22 -15 Q26 -12 27 -6',hairLight,1.25);
      }else{
        path('M-23 2 Q-27 -3 -31 2 Q-35 -11 -30 -18 L-33 -17 Q-30 -26 -21 -28 L-24 -30 Q-14 -34 -4 -31 Q3 -35 8 -32 Q23 -33 29 -20 L32 -17 L29 -16 Q32 -11 27 -6 Q23 -9 22 -15 Q18 -7 3 -6 Q10 -11 10 -16 Q0 -4 -12 -6 L-9 -9 Q-16 -9 -18 3 L-21 6Z',base,ink,1.55);
        path('M-26 -18 Q-19 -31 0 -30 Q-17 -27 -26 -18 M-20 -14 Q-11 -25 6 -28 Q-9 -21 -20 -14 M12 -29 Q22 -29 25 -19 Q20 -25 12 -29',hairLight);
      }
    }

    function face(x,y,r,shut,smile,look=0) {
      group(x+3.4*dx,y+2.6*dy,r+.2*dy,()=>{
        if (p.drawHead) {
          p.drawHead(c,{row,col,shut,smile,dx,dy});
          return;
        }
        look += 2.1*dy;
        const lean=p.shape==='long',soft=p.shape==='soft';
        const bright=p.eyes==='bright', relaxed=p.eyes==='relaxed';
        const full=p.beard==='full', stubble=p.beard==='trim';
        c.scale((lean?.83:soft?1.03:.96)*p.width/100,soft?.94:1);
        if(p.style==='long'||p.style==='bob'){
          const edge=p.style==='long'?39:23;
          path('M-32 3 C-34 -37 29 -41 30 -4 L34 '+edge+' Q0 '+(edge+6)+' -34 '+edge+'Z',hair,ink,1.7);
        }
        const jaw=lean?'Q24 19 16 25 Q7 32 -4 28 Q-15 24 -21 16 L-25 7Z':
          soft?'Q31 20 20 24 Q8 31 -9 26 Q-22 23 -25 10Z':
          'L23 20 L12 27 Q3 30 -8 26 L-22 17 L-25 6Z';
        const outline='M-26 0 C-28 -19 -15 -27 2 -27 C21 -27 27 -16 27 0 L26 8 '+jaw;
        oval(25,4,4.8,7,skin,ink,1.4);
        const shape=path(outline,grad(-28,30,shade,light,skin,skin,ear));
        clip(shape,()=>{
          path('M-29 -13 Q-18 -12 -18 5 Q-18 17 -5 26 L-7 35 L-33 31Z',ear);
          oval(-11,10,5.7,1.9,blush);
          oval(22,9,4.5,1.75,blush);
          if(full||stubble){
            const fade=mix(hair,skin,full?.13:.41);
            path('M-28 -2 L-21 1 Q-19 9 -14 11 L-14 9 Q-8 15 -4 14 Q3 12 7 13 Q16 15 20 13 L25 7 L29 1 L31 31 L-11 38 L-29 15Z',grad(3,28,fade,fade,full?hairDark:hair));
            path('M-19 13 L-14 17 L-17 17 M-12 18 L-8 20 L-10 21 M-5 24 L-1 25 L-3 26 M13 24 L19 20 L15 24 M19 18 L23 15 L21 18',mix(hair,skin,.35));
            path('M-4 17 Q7 13 17 16 L11 21 Q7 23 3 21Z',mix(hair,skin,.47));
          }
        });
        path(outline,null,ink,1.65);
        oval(-24,4,5.7,7.35,skin,ink,1.3);
        line('M-27 4 Q-26 0 -22 4 L-23 7',shade,1.5);
        hairline();
        const eyeY=lean?1:2.5;
        for(const side of [-1,1]){
          const ex=4.3+side*12.4;
          group(ex,eyeY-(side===1?.4:0),0,()=>{
            const arch=bright?7:5.7;
            group(0,-arch,0,()=>{
              c.scale(side<0?1:-1,1);
              path('M-7 1 Q-3 -3 1 -2 L6 -.7 Q7 1 5 1.6 L0 .3 Q-4 -.5 -7 1',hairDark);
            });
            if(shut){
              line(smile?'M-5 1 Q0 -2.5 5 1':'M-5 0 Q0 3.6 5 0',ink,1.3);
              if(smile)line('M-5 3 Q-2 4 1 3',shade,.9);
            }else{
              const ry=bright?5.1:relaxed?2.45:3.3;
              const socket=oval(0,0,5,ry,white);
              clip(socket,()=>{
                c.translate(tracking?dx*2.5-1:0,0);
                oval(1,look,ry*.64+1,ry+.2,grad(-ry,ry,ink,hairDark,'#965c34'),ink,.8);
                oval(1.2,look-.3,ry*.5+.5,ry*.72,ink);
                oval(.1,look-ry*.43,bright?1.25:.85,bright?1.2:.82,white);
              });
              if(!bright)line('M-5 0 Q-1 '+(-ry*1.85)+' 5 0',ink,1.15);
            }
          });
        }
        if(p.glasses!=='none'){
          const metal=p.glasses==='square'?'#313643':'#26252a';
          const rim=p.glasses==='square'?1.9:1.23;
          const gy=eyeY+.7;
          group(0,gy,0,()=>{
            line('M-24 -4 L-19 -2 M2 -2 Q4 -4 7 -2',metal,rim+.14);
            for(const ex of [-8.4,16]){
              const w=ex<0?10.75:9.6;
              const tint=p.glasses==='tinted'?'#21282e66':'#6a929a24';
              const lens=p.glasses==='square'?box(ex-w,-7.35,w*2,14.7,4.2,tint,metal,rim):
                oval(ex,0,w,8.5,tint,metal,rim);
              clip(lens,()=>{path('M'+(ex-11)+' -3 l7 -7 l4 0 l-10 11Z','#fffffc55');});
              line('M'+(ex-w+1)+' -4 q3 -6 10 -4',metal,1.75);
            }
          });
        }
        const nose=lean?'M6 3 Q6 6 9 9 L6 11 L3 10':'M6 5 L8 8 L5 10';
        path(nose,mix(skin,white,.22),mix(shade,ink,.14),1.15);
        if(lean)line('M1 10 Q2 9 3 10 M9 10 L10 10.6',mix(shade,ink,.36),.9);
        if(p.beard!=='none'){
          path('M-6 17 Q-3 12 4 12 L6 13 L8 12 Q15 12 18 16 Q13 15 10 15 L6 15.6 Q0 14 -6 17',hairDark);
        }
        const lip=mix(skin,'#bc5460',.46);
        if(smile) {
          path('M-5 15 Q5 20 17 14 Q9 23 -1 18Z',lip);
          line('M-5 15 Q6 20 17 14',ink,1.35);
          line('M-7 16 L-5 13 M16 12 L19 15',full||stubble?hairDark:shade,1.1);
        }else{
          path('M-1 16 Q7 14 13 16 Q8 20 2 18Z',lip);
          line('M-1 15.9 Q6 17 13 15.4',ink,1.08);
        }
      });
    }
 function checks(shape){
    if(p.outfit!=="plaid")return;
    clip(shape,()=>{
      for(let x=-32;x<=30;x+=15){
        c.fillStyle='#9f7644ab';c.fillRect(x,-27,5,55);
        c.fillStyle='#fddea38c';c.fillRect(x+5,-27,1.1,55);
      }
      for(let y=-25;y<=25;y+=14){
        c.fillStyle='#c28c54a3';c.fillRect(-34,y,68,4.5);
        c.fillStyle='#ffe6b873';c.fillRect(-34,y+4.5,68,1);
      }
    });
 }
 function torso(x,y,r){
   group(x,y,r,()=>{
     const body='M-12 -14 Q-5 -19 9 -16 Q16 -12 17 5 L18 15 Q11 21 -14 18 Q-19 14 -17 4Z';
     const region=path(body,grad(-12,19,fabric,fabric,darkFabric),ink,1.8);
     if(!tee) {
       checks(region);
       if(p.outfit==='plaid') path('M2 -16 L8 -16 L13 18 L2 18Z',white,ink,1.1);
       line('M-5 -10 L-3 1 M9 -10 L11 0',white,1.2);
       path('M-21 -12 Q-25 -24 -7 -20 Q0 -21 13 -18 L12 -10 Q6 -5 -3 -8 L-16 -6Z',white,ink,1.5);
       line('M-18 -12 Q-14 -13 -11 -11','#d8c09c',1.2);
     }else{
       path('M-6 -16 Q1 -6 10 -16',skin,darkFabric,1.5);
       box(6,-6,9,7,1.6,'#28534d');
       line('M7 -1 L14 -1',white,1.5);
       line('M-10 11 L-3 12 M3 14 L13 13',darkFabric,.85);
     }
     path(body,null,ink,1.4);
   });
 }
 function strokeLimb(x1,y1,x2,y2,w,color,outline=ink){
   const d='M'+x1+' '+y1+' L'+x2+' '+y2;
   line(d,outline,w+3.2);line(d,color,w);
 }
 function leg(hx,hy,kx,ky,ax,ay,far,r){
    const d='M'+hx+' '+hy+' L'+kx+' '+ky+' L'+ax+' '+ay;
    line(d,ink,15.2);line(d,far?mix(pant,ink,.24):pant,12);
    group(ax,ay,r,()=>{
       path('M-6 -5 L5 -5 Q6 -2 11 -1 Q15 0 13 5 Q10 7 -7 5 L-7 -1Z',far?'#c0b7ad':white,ink,1.65);
       path('M-6 -3 L-1 -3 L7 2 L-6 2Z',shoeColor);
       line('M-6 3 L12 3','#a4866e',1);
    });
 }
 function hand(x,y,far,wave=false){
   const color=far?ear:skin;
   oval(x,y,5.85,5.8,color,ink,1.4);
   if(wave){
     group(x,y,0,()=>{
       for(const a of [-.55,0,.55]) group(0,0,a,()=>strokeLimb(0,-3,0,-9,3.3,skin));
       oval(.5,.2,5.4,5.3,skin); oval(-5,-2,2.8,3.9,skin,ink,1.2,-.4);
     });
   }else line('M'+(x+3)+' '+(y-2)+' l1 2',ear,1.1);
 }
 function arm(sx,sy,ex,ey,px,py,far,wave=false){
    if(tee){
       const d='M'+sx+' '+sy+' L'+ex+' '+ey+' L'+px+' '+py;
       line(d,ink,12);line(d,far?ear:skin,8.8);
       strokeLimb(sx,sy,sx*.4+ex*.6,sy*.4+ey*.6,12,far?darkFabric:fabric);
       if(p.watch && !far) {
         const wx=ex*.32+px*.68,wy=ey*.32+py*.68;
         group(wx,wy,Math.atan2(py-ey,px-ex),()=>{
           box(-2,-5.9,4.3,12,1.8,'#262c33');
           box(-3.1,-4,6.2,7,2,'#95c5cd',ink,1.35);
         });
       }
    }else{
       const d='M'+sx+' '+sy+' L'+ex+' '+ey+' L'+(ex*.25+px*.75)+' '+(ey*.25+py*.75);
       line(d,ink,16);line(d,far?darkFabric:fabric,12.8);
       const segment=(x,y,xx,yy)=>group(x,y,Math.atan2(yy-y,xx-x),()=>{
          const len=Math.hypot(yy-y,xx-x);
          const panel=box(-2,-6,len+4,12,3,null);
          checks(panel);
       });
       segment(sx,sy,ex,ey);segment(ex,ey,ex*.25+px*.75,ey*.25+py*.75);
    }
    if(p.watch && far) {
      group(ex*.34+px*.66,ey*.34+py*.66,Math.atan2(py-ey,px-ex),()=>box(-1,-5,2.4,10,1,ink));
    }
    hand(px,py,far,wave);
 }
 function phone(x,y,r){
   group(x,y,r,()=>{
     box(-7,-11,14,22,3.3,tee?'#32333c':'#635a89',ink,1.5);
     box(-5,-9,6,6,1.7,'#aaa6bb');
     oval(-3.35,-7.2,1.4,1.4,ink);oval(-1.2,-5.3,1.3,1.3,ink);
     line('M5 -6 L5 0','#f6edf098',1);
   });
 }
 function ground(x,w){
  group(x,121,0,()=>{c.scale(w,5.8);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#39233254');g.addColorStop(1,'#39233200');
    oval(0,0,1,1,g);
  });
 }
 function crawl(t){
   const hip=85+2*sin(t*2+.3), shoulder=77-1.5*sin(t*2);
   function limbs(far){
     const a=t+(far?PI:0), step=cos(a), lift=11*max(0,-sin(a));
     const kneeX=53-step*13,kneeY=114-10*max(0,sin(a));
     leg(57+(far?3:0),hip,kneeX,kneeY,kneeX-25,kneeY-6-6*max(0,sin(a)),far,1.26);
     if(far) arm(99,shoulder,110+step*8,94,114+step*18,115-lift,true);
     else arm(86,shoulder,87+step*11-lift*.57,95,100+step*19,115-lift,false);
   }
   ground(77,68);
   limbs(true);
   group(76,hip-1,-.11,()=>{
      c.scale(1.03,1.26);torso(0,0,1.46);
   });
   limbs(false);
   face(111+1.8*cos(t),shoulder-20,-.1+.045*sin(2*t),false,true,.1);
 }
 function nap(t){
   const b=sin(t);
   ground(80,58);
   leg(58,102,43,105,33,114,true,.16);
   leg(62,104,53,114,33,111,false,.38);
   torso(72,96+b,1.24);
   arm(84,102,98,111,124,113,true);
   arm(70,93,75,113,100,114,false);
   face(105,87+b*1.3,.34,true,false);
   if(p.idle==='phone')phone(132,115,-1.4);
 }

    function clasp(amount,bob) {
      const x=85, y=88+bob-9*amount;
      for(const side of [-1,1]){
        const ex=x+side*23, ey=89+bob;
        const wrist=x+side*5.2;
        arm(x+side*16,74+bob,ex,ey,wrist,y+2,side<0);
        group(wrist,y,-side*.15*(1-amount),()=>{
          c.scale(side,1);
          path('M4 4 Q4 8 -3 6 L-5 2 L-5 -9 Q-3 -13 -1 -9 L3 -4Z',skin,ink,1.1);
          line('M-1 -5 L1 -3 M-2 -7 L1 -5',shade,.87);
        });
      }
      if(amount<.5) {
        oval(x,y,7,4.3,skin,ink,1.1);
        group(x,y,0,()=>line('M-4 -1 L0 2 M-1 -2 L3 2 M2 -2 L5 1',shade,1));
      }
    }
    function upright() {
      const run=row===2, wave=row===3, holding=(row===0||tracking)&&p.idle==='phone';
      const hello=wave&&p.greeting==='bow', together=hello||((row===0||tracking)&&p.idle==='clasp');
      const reach=wave ? [0,.15,.31,.65,.9,1,1,1,1,1,1,.94,.77,.44,.2,0][col] : 0;
      const bob=run?-4.6*(cos(2*t)*.5+.5):sin(t)*1.05;
      const hip=94+bob;
      ground(82,run?47:35);
      function stride(far) {
        const a=t+(far?PI:0);
        const x=far?91:73;
        if(!run)return leg(x,hip,x+(far?2:-1),104,x+(far?2:-3),115,far,0);
        const lift=max(0,-sin(a));
        leg(79,hip,80+14*cos(a)+10*lift,103+bob-5*lift,78+24*cos(a),115+bob-15*lift,far,
          .28-.53*cos(a)+.52*lift);
      }
      stride(true);stride(false);
      if(run)arm(95,74+bob,105-12*cos(t),85+bob,112-20*cos(t),78+bob-8*sin(t),true);
      else if(wave&&!hello)arm(92,72+bob,100+12*reach,87-11*reach,102+23*reach,87-31*reach+4*sin(t*4)*reach,true,reach>.4);
      else if(holding)arm(94,76+bob,106,87+bob,111,80+bob,true);
      else if(!together)arm(95,76+bob,100,85+bob,99,95+bob,true);
      group(82,78+bob,run?.28:-.035,()=>{
        c.scale(tee?1.17:1.08,1.07);
        torso(0,0,0);
      });
      if(together)clasp(hello?reach:(1+cos(t))*.5,bob);
      const tilt=tracking?0:hello?.18*reach:holding?.15:together?.1-.16*cos(t):-.13*reach;
      const grin=!holding&&(!together||hello||cos(t)<.05);
      const blink=(row===0&&col===12)||(together&&grin&&(hello?reach>.95:cos(t)<-.58));
      face(run?94:84,(run?43:39.5)+bob+(hello?2.4*reach:0),
        run?.05*sin(2*t):tilt+.024*cos(t),blink,grin,tracking?0:holding?1.1:.1);
      if(run)arm(70,75+bob,59+12*cos(t),86+bob,56+23*cos(t),83+bob-7*sin(t),false);
      else if(holding){
        const tap=1.1*sin(3*t);
        phone(103,80+bob+tap*.33,.23-tap*.044);
        arm(69,76+bob,69,92+bob,95,85+bob+tap,false);
        oval(109.5,84+bob,3.4,4.6,skin,ink,1.1,.27);
      }else if(!together)arm(68,76+bob,61,87+bob,62-6*reach,94+bob,false);
    }
    if(row===4)nap(t);
    else if(row===1)crawl(t);
    else upright();
    c.restore();
  }
  function sheet(options) {
    const canvas=document.createElement('canvas');
    canvas.width=5120;canvas.height=1536;
    const c=canvas.getContext('2d');
    for(let row=0;row<6;row++)for(let col=0;col<16;col++){
      c.setTransform(2,0,0,2,col*320,row*256);
      c.save();c.beginPath();c.rect(0,0,160,128);c.clip();
      frame(c,options,row,col);
      c.restore();
    }
    return canvas;
  }
  window.MisoCharacter={initial,frame,sheet};
})();
