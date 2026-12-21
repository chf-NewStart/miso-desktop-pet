// Offline artwork source. The desktop apps only load the resulting PNG.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

function draw({ icon, samples, peek }) {
  const canvas = document.createElement('canvas');
  const rows = peek ? 1 : 6, columns = samples ? 4 : 16;
  canvas.width = icon || columns * 320;
  canvas.height = icon || rows * 256;
  const c = canvas.getContext('2d');
  c.lineJoin = c.lineCap = 'round';
  const { sin, cos, PI, max, min } = Math;
  const TAU = PI * 2;
  const ink = '#563123', brown = '#ad4d22', stripe = '#df641d', fur = '#ffab39';
  const cream = '#fffae8', milk = '#ffe2b4', toast = '#d68e50';
  function group(x,y,r,fn) {
    c.save(); c.translate(x,y); c.rotate(r); fn(); c.restore();
  }
  function paint(p,color,edge,width) {
    if (color) { c.fillStyle = color; c.fill(p); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(p); }
    return p;
  }
  function path(d,color,edge,width=1.4) {
    return paint(new Path2D(d),color,edge,width);
  }
  function line(d,color=ink,width=1.4) { return path(d,null,color,width); }
  function oval(x,y,w,h,color,edge,width=1.4,r=0) {
    const p = new Path2D();
    p.ellipse(x,y,w,h,r,0,TAU);
    return paint(p,color,edge,width);
  }
  function clipped(p,fn) { c.save(); c.clip(p); fn(); c.restore(); }
  function shade(y1,y2,...colors) {
    const g = c.createLinearGradient(0,y1,0,y2);
    colors.forEach((col,i) => g.addColorStop(i/(colors.length-1),col));
    return g;
  }

  function eye(x,y,size,open,look,gaze) {
    group(x,y,-.045,() => {
      c.scale(size,size);
      if (open < .15) {
        line('M-6 -1 Q0 4 6 -1',ink,2.1);
        return;
      }
      c.scale(1,open);
      const iris = shade(-5,7,gaze?'#679153':'#354936','#8baf64','#ece584');
      const shape = oval(0,0,6.8,7.6,iris,'#3b281f',1.6);
      clipped(shape,() => {
        const px = gaze ? 2.95*gaze.x : look, py = gaze ? 2.9*gaze.y : 0;
        oval(px,py,4.6,gaze?5.8:7.3,'#292128');
        oval(px-1.8,py-(gaze?2.4:3.4),2.2,2.2,'#fffef2');
        oval(px+2.4,py+2.1,.9,1,'#fff5d7');
      });
      line('M-7 -1 C-7 -10 5 -11 6.5 -2','#432922',1.9);
    });
  }

  function head(x,y,angle,open,ears=0,look=1.4,gaze=null) {
    group(x,y,angle,() => {
      // Far ear and a separately articulated near ear.
      path('M5 -18 Q14 -32 23 -34 Q27 -33 26 -9 L16 -6Z',fur,ink,1.8);
      path('M12 -18 Q18 -27 22 -29 Q24 -25 23 -13Z','#ec8a70');
      group(-19,-13,ears,() => {
        path('M-8 7 Q-13 -13 -9 -23 Q-6 -26 10 -6Z',shade(-23,1,'#e47727','#ffb335'),ink,1.8);
        path('M-6 2 Q-10 -10 -7 -18 Q-2 -17 6 -4Z',shade(-18,1,'#e96f5d','#ffbc91'));
        path('M-5 2 L-7 -8 L-3 -5 L-2 -9 L4 -2Z',cream);
      });
      const cheeks = 'M-27 -7 C-24 -21 -13 -24 -4 -23 L-6 -26 Q-1 -25 2 -23 C17 -24 27 -17 28 -5 L31 1 L28 1 L32 7 L28 7 C25 25 -10 27 -23 16 L-30 14 L-27 11 L-33 7 L-29 5 L-32 0 L-28 0Z';
      const face = path(cheeks,shade(-23,17,'#ffbe4d','#ff9d24','#ffca60'));
      clipped(face,() => {
        path('M-22 -20 Q-12 -19 -10 -12 Q-16 -14 -22 -12Z M-10 -25 Q-6 -18 -3 -15 L-2 -22 L4 -10 L6 -23 L12 -15 L13 -25Z M16 -24 L17 -14 Q21 -19 25 -17Z',stripe);
        path('M-32 -6 Q-21 -5 -17 1 L-30 -1Z M-33 1 Q-22 1 -19 6 L-32 6Z M29 -7 L24 -1 L31 -3Z',stripe);
        path('M-34 9 Q-24 6 -14 11 Q-5 15 0 7 Q3 4 5 -2 Q8 6 12 8 Q19 12 32 5 L34 28 L-34 27Z',cream);
        path('M-22 -9 Q-19 -17 -10 -17 Q-16 -15 -22 -9', '#ffe396');
        oval(-16,8,5,2.3,'#ff9271');
        oval(24,7,3.8,2,'#ff9e72');
      });
      path(cheeks,null,ink,1.8);
      if (gaze) c.translate(2*gaze.x,1.5*gaze.y);
      eye(-7,.5,1.05,open,look,gaze);
      eye(16,-.2,.93,open,look,gaze);
      line('M-14 -10 Q-11 -12 -8 -11 M13 -11 Q16 -13 19 -11',brown,1.5);
      path('M2 8 Q5 6 9 7.6 Q9 10 5.8 11 Q3 11 2 8Z','#fa8876',ink,1.2);
      line('M5.8 11 L6 12.5 Q2 16 -1 13 M6 12.5 Q10 16 12 12.5',ink,1.35);
      for (const side of [-1,1]) {
        group(5 + side*16,10,side*.02,() => {
          c.scale(side,1);
          const whiskers = side>0 ? 'M1 0 Q9 -3 15 -3 M2 3 Q10 3 15 6' :
                                   'M3 0 Q14 -4 26 -3 M4 3 Q17 3 24 7';
          line(whiskers,'#65381eb3',1.7);
          line(whiskers,'#fffce9',.86);
        });
      }
    });
  }

  // Cubic tail centreline. Advect the bands with the curve as the tip sways.
  function tail(points,thickness=1) {
    const [a,b,d,e] = points;
    function point(t) {
      const u=1-t;
      return a.map((v,i)=>u*u*u*v+3*u*u*t*b[i]+3*u*t*t*d[i]+t*t*t*e[i]);
    }
    function section(start,end,width,col,flat=false) {
      const p = new Path2D();
      for (let i=0;i<=32;i++) p.lineTo(...point(start+(end-start)*i/32));
      c.lineCap=flat ? 'butt' : 'round';
      paint(p,null,col,width*thickness);
      c.lineCap='round';
    }
    section(0,1,18,ink);
    section(0,1,14.8,'#ffac36');
    for (const t of [.22,.49,.74]) section(t,t+.103,14.9,stripe,true);
    section(.91,1,14.8,cream,true);
    section(.999,1,14.8,cream);
  }

  function paw(x,y,far,angle=0) {
    group(x,y,angle,() => {
      path('M-7 -4 C-5 -9 6 -7 8 -3 Q12 4 5 5 L-3 5 Q-10 5 -7 -4Z',
           far ? '#ecc295' : cream, ink,1.45);
      oval(-2,-5,5.6,3.5,far ? '#ecc295' : cream);
      if (!far) line('M2 4 Q1 2 2 1 M6 4 Q5.5 2 6 1',toast,.94);
    });
  }

  function leg(x,y,footX,footY,front,far,reach) {
    const dx=footX-x, dy=footY-y;
    const bend = front ? -4-7*reach : 8;
    const knee = x+dx*.43+bend, joint = x+dx*.72+(front ? -3 : -9);
    const ankle = footX-2;
    const bone = 'M'+x+' '+y+' Q'+knee+' '+(y+dy*.34)+' '+joint+' '+(y+dy*.62)+' L'+ankle+' '+(footY-2);
    const color=far ? '#cd6d2b' : shade(y-14,y+15,fur,fur,'#ffa02a');
    line(bone,ink,front?16:17);
    line(bone,color,front?12.9:13.9);
    if (!front) {
      oval(x+2,y+3,14,15,color,ink,1.35);
      oval(x,y+7,11,11,color);
    }
    if(!far) {
      // The thigh/shoulder merges into the body above the lower leg.
      oval(x+1,y-1,front?9:14,front?10:14,color);
      if(!front) group(x,y,0,()=> {
        path('M-13 -6 Q-5 -7 0 -2 Q-6 -3 -12 -2Z M-13 0 Q-7 0 -4 4 L-12 4Z',stripe);
      });
    }
    const t = max(.56,1-12/max(15,dy));
    const sockX = joint + (ankle-joint)*(t-.62)/.38;
    line('M'+sockX+' '+(y+dy*t)+' L'+ankle+' '+(footY-2),
      far ? '#ecc295' : cream,front?12.9:13.9);
    paw(footX,footY,far,-reach*.3);
  }

  function shadow(x,width,depth) {
    group(x,121,0,() => {
      c.scale(width,depth);
      const blur=c.createRadialGradient(0,0,0,0,0,1);
      blur.addColorStop(0,'#3b201a55');
      blur.addColorStop(1,'#3b201a00');
      oval(0,0,1,1,blur);
    });
  }

  function asleep(t) {
    const breath = 1.4*sin(t);
    shadow(84,60,6);
    group(0,breath*.5,0,() => {
      path('M29 100 Q24 69 57 61 C85 52 116 64 118 93 Q120 119 73 118 Q34 121 29 100Z',
           shade(57,116,'#ffbc4d','#f69421','#de6c21'),ink,1.7);
      path('M54 62 Q49 71 54 80 Q54 69 63 60 M68 60 Q62 70 67 81 Q69 66 77 59 M37 73 Q35 82 42 88 L41 69Z',stripe);
      line('M43 99 Q43 85 57 83 Q67 82 71 89',brown,1.4);
    });
    paw(122,115,false);
    paw(108,116,false);
    head(99,91+breath*.5,.14,0,-.3);
    tail([[37,91],[13,118],[65,117],[82+sin(t)*2,111-cos(t)*2]],1.16);
  }

  function frame(row,col) {
    // The final row encodes clockwise directions from right. Hold the idle
    // body at phase zero so moving the pointer only turns the head and eyes.
    const angle=col*TAU/16;
    const gaze=row===5 ? {x:cos(angle),y:sin(angle)} : null;
    const t=gaze ? 0 : angle;
    if (peek) {
      // Keep the ears and chin above the desktop edge. One ear flicks
      // independently of the slower breathing motion and soft blink.
      const ear = col===4 ? -.21 : col===5 ? .045 : .016*sin(t);
      const open = col===11 ? 0 : col===10 ? .74 : 1;
      c.scale(1,.96); // Fit the chin inside the 65-point peek.
      return head(80,43+.52*sin(t),.017*cos(t),open,ear,1.1);
    }
    if (row===4) return asleep(t);
    const run=row===2, walk=row===1, still=!run&&!walk;
    const swipe=row===3 ? [0,0,.02,.1,.28,.65,1,.9,.68,.49,.32,.25,.14,.05,0,0][col] : 0;
    const crouch=row===3 ? [0,.3,.7,1,.65,.2,0,0,0,.12,.2,.25,.16,.1,0,0][col] : 0;
    const blink=row===0 && col===11 ? 0 : row===0 && col===10 ? .75 : 1;
    const fly=run ? (1+cos(2*t))*.5 : 0;
    const bob=run ? 6-12*fly : walk ? -2*sin(2*t) : 1.3*sin(t);
    const arch=run ? 7*(1-cos(t))*.5 : 0;
    const bodyY=78+bob;
    const hx=54+arch, fx=100-arch*.53;
    const hipY=bodyY+(run ? 4*sin(t) : 0);
    const shoulderY=bodyY+(run ? -4*sin(t) : 0) + 9*crouch - 6*swipe;
    shadow(81,run ? 71 : 56,6-fly*2);

    if (run) {
      tail([[hx,hipY],[hx-26,hipY-4],[29,46+14*sin(t-.7)],[13,42+15*sin(t-1.2)]]);
    } else {
      tail([[hx,hipY],[8,hipY+5],[26+9*cos(t),39],[19+7*sin(t+.8),19+4*cos(t)]]);
    }
    function limb(front,far) {
      const x=(front?fx:hx)+(far?4:-2), y=(front?shoulderY:hipY)+4;
      let ox=(far?9:-4)+(front?1:-2), oy=0;
      if (walk) {
        // Two diagonal pairs, each stance phase travelling back along the ground.
        const phase=(t+(far?PI:0)+(front ? 0 : .82*PI))%TAU;
        ox=(far?3:0)+18*cos(phase);
        oy=14*max(0,-sin(phase));
      } else if (run) {
        // Bound, collect, then reach out. Offset the lands of the trailing paws.
        const a=t+(far ? .55 : -.13);
        ox=(front ? 1 : -1)*(8+21*cos(a));
        oy=12*fly+6*max(0,front ? -sin(a) : sin(a));
      } else if(front && !far) {
        ox+=50*swipe; oy=37*swipe;
      }
      leg(x,y,x+ox,116-oy,front,far,front&&!far?swipe:0);
    }

    limb(false,true);
    limb(true,true);
    const back='M'+(hx-17)+' '+(hipY+5)+
      ' Q'+(hx-24)+' '+(hipY-23)+' '+hx+' '+(hipY-24)+
      ' Q79 '+(bodyY-22-arch)+' '+fx+' '+(shoulderY-24)+
      ' C'+(fx+23)+' '+(shoulderY-23)+' '+(fx+26)+' '+(shoulderY+21)+' '+fx+' '+(shoulderY+24)+
      ' Q80 '+(bodyY+25)+' '+(hx-4)+' '+(hipY+18)+'Z';
    const body=path(back,shade(bodyY-24,bodyY+22,'#ffbb49',fur,'#ff9f27'),ink,1.8);
    clipped(body,() => {
      group(hx,hipY,0,()=>{
        path('M-12 -26 L-14 -16 Q-6 -22 -2 -25 M-2 -29 Q-5 -17 0 -14 Q2 -22 7 -27 M14 -29 Q9 -18 16 -9 Q15 -20 23 -27 M29 -29 Q24 -18 32 -12 Q32 -22 41 -28',stripe);
      });
      group(fx,shoulderY,0,()=>{
        path('M-63 7 Q-36 16 -19 13 Q-2 9 -1 -8 L24 -18 L29 32 L-62 35Z',shade(-9,23,cream,milk));
        path('M-1 -9 Q9 24 20 16 L28 -4 L8 -20Z',cream);
      });
    });
    limb(false,false);
    limb(true,false);
    if (gaze) return head(fx+16+1.7*gaze.x,shoulderY-19+4*gaze.y,
      .13*gaze.y+.025*gaze.x,1,-.08*gaze.x+.06*gaze.y,0,gaze);
    head(fx+17+(run?4:0)+swipe*2,shoulderY-19+(run?4:0),
      (run ? .1-.09*sin(t) : .023*cos(t))-.18*swipe+.11*crouch,
      blink,run ? -.27 : still && col===4 ? -.19 : .02*sin(t),still?1.1:1.9);
  }

  if (icon) {
    c.scale(icon/100,icon/100);
    const tile = new Path2D();
    tile.roundRect(5,5,90,90,21);
    paint(tile,shade(5,95,'#236b70','#09343f'),'#123939',.8);
    clipped(tile,() => {
      c.translate(48,59);
      c.scale(1.22,1.22);
      oval(0,40,28,29,fur,ink,1.5);
      oval(5,40,18,24,cream);
      head(0,0,-.07,1,0,.6);
    });
  } else {
    for(let row=0;row<rows;row++) {
      for(let col=0;col<columns;col++) {
        group(col*320,row*256,0,()=>{
          c.scale(2,2);
          frame(row,samples ? (row===5 ? col*4 : [0,4,6,11][col]) : col);
        });
      }
    }
  }
  return canvas.toDataURL().split(',')[1];
}

async function main() {
  process.chdir(__dirname+'/..');
  fs.mkdirSync('build',{recursive:true});
  const browser = await chromium.launch(process.env.CHROME_PATH ?
    {executablePath:process.env.CHROME_PATH} : {channel:'chrome'});
  try {
    const page = await browser.newPage();
    async function render(name,options={}) {
      const png = await page.evaluate(draw,options);
      fs.writeFileSync(name,Buffer.from(png,'base64'));
    }
    await render('peek.png',{peek:true});
    if (process.argv.includes('--peek-only')) return;
    await render('build/poses.png',{samples:true});
    await render('miso.png');
    await require('./plush.cjs')(page);
    if(process.platform==='darwin') {
      fs.mkdirSync('build/Miso.iconset',{recursive:true});
      for(const n of [16,32,128,256,512]) for(const zoom of [1,2]) {
        const name='icon_'+n+'x'+n+(zoom===2?'@2x':'')+'.png';
        await render('build/Miso.iconset/'+name,{icon:n*zoom});
      }
      execFileSync('iconutil',['-c','icns','build/Miso.iconset','-o','mac/Miso.icns']);
    }
  } finally { await browser.close(); }
}
main().catch(e=>{ console.error(e); process.exitCode=1; });
