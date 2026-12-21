// Offline animation rig for the little long-armed desk bear. Every pose is
// drawn from joint positions. No reference photos are needed at runtime.
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

function draw() {
  const canvas = document.createElement('canvas');
  canvas.width = 16*320;
  canvas.height = 6*256;
  const c = canvas.getContext('2d');
  c.lineCap = c.lineJoin = 'round';
  const {PI, cos, sin, hypot, atan2, max, min, abs} = Math;
  const tau = PI*2;
  const ink = '#80462d', thread = '#713a27';
  const honey = ['#fff0c1','#f7d28e','#d39456','#b5713e'];
  const oat = ['#fff7cf','#ffdfa1','#e8aa67','#be7b48'];
  const wheat = ['#ffedb3','#e7ad6a','#cb804a','#a25937'];
  const milk = ['#fffde6','#ffefc4','#f4ce90','#dba069'];
  function joint(x,y,a,paint) {
    c.save(); c.translate(x,y); c.rotate(a); paint(); c.restore();
  }
  function shape(p,fill,edge,width=1.2) {
    if (typeof p === 'string') p = new Path2D(p);
    if (fill) { c.fillStyle=fill; c.fill(p); }
    if (edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(p); }
    return p;
  }
  function oval(x,y,w,h,fill,edge,width=1,angle=0) {
    const p = new Path2D();
    p.ellipse(x,y,w,h,angle,0,tau);
    return shape(p,fill,edge,width);
  }
  function line(d,color,width=1) { shape(d,null,color,width); }
  function color(g,stops) {
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function shade(x,y,X,Y,...stops) { return color(c.createLinearGradient(x,y,X,Y),stops); }

  // A soft oval sewn with occasional longer tufts. Seed in local bone
  // space so the pile stays attached through turns, blinks and bounces.
  function plush(x,y,rx,ry,colors,seed,edge=ink,rim=1.4,pear=0) {
    function rand() {
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    joint(x,y,0,()=>{
      function xy(a,r=1) {
        return [cos(a)*r*(rx+sin(a)*pear),sin(a)*ry*r];
      }
      const p = new Path2D(), n=27;
      p.moveTo(...xy(0));
      for (let i=0;i<n;i++) {
        const a=i*tau/n, d=tau/n;
        const tuft=rand()>.66;
        p.quadraticCurveTo(...xy(a+d*.51,1.01+rand()*.038),...xy(a+d*(tuft ? .66 : 1)));
        if (tuft) {
          p.lineTo(...xy(a+d*.84,1.055));
          p.lineTo(...xy(a+d*.79,.975));
          p.lineTo(...xy(a+d));
        }
      }
      p.closePath();
      const g=color(c.createRadialGradient(-.24,-.4,.08,-.18,-.34,1.46),colors);
      // An elliptical pool of light, then a warm contact shade near the seam.
      c.save(); c.clip(p);
      c.save(); c.scale(rx,ry); c.fillStyle=g; c.fillRect(-2,-2,4,4); c.restore();
      c.lineWidth=.78;
      for (const col of ['#fff9d863','#b96e392b','#fff8cc64']) {
        c.beginPath(); c.strokeStyle=col;
        for (let i=0;i<rx*ry*.082;i++) {
          const a=tau*rand(), k=Math.sqrt(rand());
          const X=rx*cos(a)*k, Y=ry*sin(a)*k;
          const dx=X/rx*1.42+rand()-.55, dy=.75+rand()*.7;
          c.moveTo(X,Y); c.quadraticCurveTo(X+dx*.42+.31,Y+dy*.55,X+dx,Y+dy);
        }
        c.stroke();
      }
      c.restore();
      if(edge) shape(p,null,edge,rim);
    });
  }
  function shadow(x,w,depth) {
    joint(x,121,0,()=>{
      c.scale(w,depth);
      oval(0,0,1,1,color(c.createRadialGradient(0,0,0,0,0,1),['#431f1763','#431f1738','#431f1700']));
    });
  }

  // Faces turn as a unit, with separate motion for the button eyes and
  // an extra parallax offset at the tip of the embroidered nose.
  function head(x,y,roll,turn,nod,blink,smile=false,nap=false) {
    joint(x,y,roll,()=>{
      for (const side of [-1,1]) {
        joint(side*22-1.2*turn,-17.6+side*turn*.95,side*.49,()=>{
          plush(0,0,8.8,9.5,oat,823);
          oval(0,1.1,5.3,5.9,shade(0,-5,0,6,'#c3734e','#ffa67a','#ffddab'));
          line('M-4 -2 Q-1 -5 2 -3','#ffe4b3',1.05);
        });
      }
      plush(0,0,29.5,27.7,oat,417,ink,1.55,1.2);
      line('M-16 -19 Q-10 -23 -4 -23 M-17 -16 l3 -1.7','#fff4ce',1.55);
      shape('M-6 -26 Q-3 -30 1 -29 Q0 -28 -.2 -26 Q4 -29 9 -26 L5 -25 Q1 -24 -6 -26','#ffebaf');
      line('M-6 -26 Q-3 -30 1 -29 L0 -26.5 Q4 -29 9 -26',ink,1.25);
      // A slightly off-centre crown seam and two tiny stitches.
      line('M5 -24 Q3 -21 4 -16 M2 -21 l3 .5 M2 -18 l3 .5','#c2783c5c',.8);
      joint(6.1*turn,3.8*nod,0,()=>{
        for (const s of [-1,1]) {
          const ex=s*15.2-.4*turn, ey=-1.4+abs(turn)*s*.38;
          oval(ex*1.12,ey+6.9,5.7,2.8,'#f4886180',null,1,-s*.16);
          line('M'+(ex-2)+' '+(ey+6.6)+' l-.4 1.4 m2 -1.8 l-.45 1.5','#ffd9a9',.83);
          joint(ex+1.25*turn,ey+.9*nod,-s*.07,()=>{
            if (blink) {
              line(smile?'M-4 1 Q0 -4 4 1':'M-4 -.6 Q-.2 3.6 4 -.7','#4c3027',1.85);
            } else {
              oval(0,.5,3.55,4.47,'#b87a3d67');
              oval(0,0,3.04,3.97,shade(0,-3,0,4,'#563126','#221c22','#392022'),'#422618',.75);
              oval(-.86,-1.5,1.04,1.16,'#fffdec');
              oval(.95,1.87,.56,.65,'#eda863');
            }
          });
        }
        joint(1.5*turn,11.4+(nap?2:0)+1.1*nod,0,()=>{
          oval(0,1,16.33,13.5,'#b8744248');
          plush(0,0,15.9,12.7,milk,93,'#d4935a96',.72);
          line('M0 1.2 L0 4.4 M-4.35 4.5 Q-2.4 7.5 0 4.4 Q2.4 7.5 4.35 4.5',thread,1.12);
          joint(.53*turn,-3.1+.88*nod,0,()=>{
            shape('M-6.5 -.6 C-7.5 -5.9 7.3 -5.8 6.5 -.6 C6 2.2 2.1 5.2 -.3 5.1 Q-5.6 3.7 -6.5 -.6Z',
              shade(0,-5,0,5,'#cf8551','#ad6034','#894527'),thread,1.1);
            line('M-4.4 -1.1 L-4.3 1 M-2.45 -2 L-2.4 2.6 M-.25 -2.6 L-.24 3.2 M1.8 -2.6 L1.9 2.8 M3.9 -2.3 L4 1.1','#f0b67370',.77);
            line('M-4 -2 Q-2.6 -2.9 -.9 -2.8','#ffcf97',1.16);
          });
        });
      });
    });
  }

  function tag(x,y,a) {
    joint(x,y,a,()=>{
      shape('M0 -4 L14 -3 L14 6 L1 5Z','#e8d9ce','#845136',.93);
      shape('M0 -5 Q9 -2 16 -5 L16 3 Q8 6 0 3Z','#fffdf6','#925a40',.9);
      shape('M8 -.8 C5 -4 3 0 8 2 C12.5 -.3 11 -3.9 8 -.8Z','#d76e58');
    });
  }
  // Stuffed limbs are tapered from their hinges to floppy rounded ends.
  function limb(x,y,X,Y,far,foot,wave=0) {
    const dx=X-x, dy=Y-y, length=hypot(dx,dy), r=foot?10.35:10;
    joint(x,y,atan2(-dx,dy),()=>{
      plush(0,length/2,r,(length+2*r)/2,far?wheat:honey,foot?42:298,ink,1.38,foot?1.2:1.96);
      line('M-5 '+(length+3.3)+' q2.2 1.9 4.2 1.7 M-6 '+(length+1.3)+' l.8 .65','#ffe5a1',1.2);
      if(wave>.16) {
        oval(0,length+1,6*wave,5*wave,'#f7ca9d','#cc8a5b',.86);
        oval(-1,length-1,2*wave,.8*wave,'#ffedc5');
      }
    });
  }
  function sleep(t) {
    const b=sin(t);
    shadow(77,72,6);
    // Flopped belly down. The far arm extends past the cheek and the
    // front one falls forward, like a toy laid over the edge of a table.
    limb(47,91,21,86+.6*b,true,true);
    limb(82,92,140,101+.9*b,true,false);
    plush(44,76+b,8.3,8.9,oat,21);
    joint(67,91+.88*b,.08,()=>plush(0,0,36,20.9,honey,9));
    limb(52,95,24,106,false,true);
    tag(49,97,.83+.03*b);
    limb(82,88,58,111,false,false);
    head(105,91+.65*b,.15+.02*b,.28,.40,true,false,true);
    // Quiet embroidered sleep marks, well inside the frame.
    for (let k=0;k<2;k++) joint(124+11*k,54-13*k+2*sin(t-.95*k),.13-.27*k,()=>{
      c.scale(1+.23*k,1+.23*k);
      const z='M-3 -4 L3 -4 L-3 4 L3 4';
      line(z,'#fff8eb',3.4); line(z,'#744738',1.66);
    });
  }
  function pose(row,i) {
    const phase=tau*i/16;
    if(row===4) return sleep(phase);
    const walking=row===1, running=row===2, gazing=row===5, moving=walking||running;
    const t=gazing?0:phase;
    const hug=row===3 ? [0,.05,.19,.52,.81,.97,1,1,.98,.9,.68,.43,.18,.07,.01,0][i] : 0;
    const turn=gazing ? cos(phase) : moving ? .82 : (.1+.065*sin(t));
    const nod=gazing ? sin(phase) : moving ? .04 : -.05;
    const bounce=running?4.3*cos(2*t):walking?2.2*cos(2*t):1.07*sin(t);
    const X=80+(moving?1.8*sin(t):1.1*sin(t));
    const Y=79+bounce-1.3*hug;
    shadow(80,41+(running?4*cos(2*t):0),5);
    function leg(side) {
      const a=t+(side===1?PI:0);
      // The planted paw moves back in proportion to the host stride. At
      // toe-off its partner touches down, with a short flight in the run.
      const u=(a%tau)/PI;
      const plant=running ? .75 : 1;
      const swing=max(0,(u-plant)/(2-plant));
      const reach=(running ? 146 : 76)*plant/4;
      const dx=u<plant ? reach*(1-2*u/plant) : -reach*cos(PI*swing);
      const lift=moving ? (running?17:11)*sin(PI*swing) : 0;
      const hip=side*(moving?7:9);
      const foot=moving ? side*2+dx : side*14;
      limb(X+hip,Y+9,80+foot,110.65-lift,moving&&side===1,true);
    }
    function arm(side) {
      const a=t+(side===1?PI:0)-.18;
      const stride=(running ? 1.05 : .78)*cos(a);
      const angle=moving ? side*.18-stride : side*(.33+.061*sin(t-.65)+hug*1.37);
      const sx=X+side*(moving?16:19), sy=Y-13;
      const length=moving?34:33.5+3.2*hug;
      limb(sx,sy,sx+sin(angle)*length,sy+cos(angle)*length,moving&&side===1,false,hug);
    }
    leg(1); leg(-1);
    if (moving) arm(1);
    // The fabric care label flicks slightly behind a moving body.
    tag(X+(moving?-19:19),Y+14,moving?PI-.21+.21*sin(2*t+.45):.68+.06*cos(t));
    joint(X,Y,moving?-.11:0,()=>{
      plush(0,0,22,26.5,honey,63,ink,1.5,3.3);
      oval(1,-14,17,8,'#ae5d3428');
      line('M-3 21 Q4 23 9 20','#b275426e',.85);
    });
    if (!moving) arm(1);
    arm(-1);
    const hx=X+(moving?6:0)+2.2*turn;
    const hy=36+(moving?bounce:1.27*sin(t-.26))+1.5*nod-1.7*hug+(running?1.3:0);
    const tilt=moving ? .04+.08*sin(t-.26) : .038*sin(t)+hug*.106+.04*turn;
    head(hx,hy,tilt,turn,nod,(row===0&&i===11)||hug>.7,hug>.7);
  }

  for(let row=0;row<6;row++) for(let i=0;i<16;i++) {
    joint(i*320,row*256,0,()=>{
      c.scale(2,2);
      pose(row,i);
    });
  }
  // Check the gutter on each side of every cell, before exporting.
  const pixels=c.getImageData(0,0,canvas.width,canvas.height).data;
  for (let y=0;y<canvas.height;y++) for (let x=0;x<canvas.width;x++) {
    if ((x%320===0 || x%320===319 || y%256===0 || y%256===255) && pixels[(y*canvas.width+x)*4+3]>24)
      throw Error('Clipped pose at row '+Math.floor(y/256)+', frame '+Math.floor(x/320)+' ('+x%320+', '+y%256+')');
  }
  const preview=document.createElement('canvas');
  preview.width=960; preview.height=6*192;
  const g=preview.getContext('2d');
  g.fillStyle='#253342'; g.fillRect(0,0,preview.width,preview.height);
  for(let r=0;r<6;r++) for(let j=0;j<4;j++) {
    g.drawImage(canvas,[0,4,7,11][j]*320,r*256,320,256,j*240,r*192,240,192);
  }
  return [canvas,preview].map(im=>im.toDataURL().split(',')[1]);
}

async function renderBear(page) {
  const [sheet,preview]=await page.evaluate(draw);
  const root=path.join(__dirname,'..');
  fs.writeFileSync(path.join(root,'bear.png'),Buffer.from(sheet,'base64'));
  fs.mkdirSync(path.join(root,'build'),{recursive:true});
  fs.writeFileSync(path.join(root,'build/bear-poses.png'),Buffer.from(preview,'base64'));
}

module.exports=renderBear;
if (require.main===module) (async()=>{
  const browser=await chromium.launch(process.env.CHROME_PATH?
    {executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
  try {
    await renderBear(await browser.newPage());
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
