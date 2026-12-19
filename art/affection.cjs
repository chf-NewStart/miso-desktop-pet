// Each group of three rows has one, two and three quick pats.
// The transparency lives in a separate layer so even a cloud of hearts
// leaves the original pet's clickable outline alone.
const {chromium} = require('playwright');
const fs = require('node:fs');
function render() {
  const surface = document.createElement('canvas');
  surface.width = 320 * 16;
  surface.height = 256 * 9;
  const c = surface.getContext('2d');
  c.lineCap = c.lineJoin = 'round';
  const {PI, sin, cos, pow} = Math;
  const heart = new Path2D('M0 -4 C-7 -13 -16 -4 -8 4 L0 11 L8 4 C16 -4 7 -13 0 -4Z');
  const shine = new Path2D('M-7 -2 Q-6 -5 -4 -4');
  const star = new Path2D('M0 -6 Q1 -1 5 0 Q1 1 0 6 Q-1 1 -5 0 Q-1 -1 0 -6');
  function accent(path,x,y,size,tilt,color,edge) {
    c.save();
    c.translate(x,y);
    c.rotate(tilt);
    c.scale(size,size);
    c.fillStyle=color;
    c.fill(path);
    c.strokeStyle=edge;
    c.lineWidth=1.7;
    c.stroke(path);
    if (path===heart) {
      c.strokeStyle='#fff5ec';
      c.lineWidth=2.2;
      c.stroke(shine);
    }
    c.restore();
  }
  for (let row=0;row<9;row++) {
    const mood=Math.floor(row/3), level=row%3;
    // Free pets greet toward the right. A monitor leaves a little gap
    // beside the worker's head. At bedtime hearts drift above the pillow.
    const [baseX,baseY]=[[122,48],[76,37],[88,68]][mood];
    for (let i=0;i<16;i++) {
      c.save();
      c.translate(i*320,row*256);
      c.scale(2,2);
      c.beginPath(); c.rect(0,0,160,128); c.clip();
      const t=i/15;
      const rise=1-pow(1-t,1.7);
      const alpha=Math.min(1,(1-t)*4);
      c.globalAlpha=alpha;
      const spring=1-.48*Math.exp(-9*t)*cos(t*PI*6);
      const x=baseX+sin(t*PI*2)*3, y=baseY-rise*(mood===2?41:baseY-12);
      accent(heart,x,y,spring*(mood===2?.74:.88),.15*sin(t*PI*2),'#ff5777','#76293d');
      for (let k=0;k<level;k++) {
        const phase=Math.max(0,t-.075*(k+1));
        const u=1-pow(1-phase,2);
        const side=k===0?1:-1;
        if (phase>0) accent(heart,x+side*(9+9*u),y+15-4*u,.54*Math.min(1,10*phase),
          side*.27,k===0?'#ff9678':'#ff779d','#76293d');
      }
      for (let j=0;j<3+level;j++) {
        const a=(j*2.4+.25*t)*PI;
        const sparkle=.8*Math.max(0,sin((t*1.55-j*.18)*PI));
        const sx=baseX+cos(a)*(13+10*rise),sy=baseY-rise*14+sin(a)*16;
        if (sparkle>.05 && sy>6 && sx<154)
          accent(star,sx,sy,sparkle,.45*t,'#ffdc73','#8f521b');
      }
      c.restore();
    }
  }
  return surface.toDataURL().split(',')[1];
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const page=await browser.newPage();
    const png=await page.evaluate(render);
    fs.writeFileSync(__dirname+'/../affection.png',Buffer.from(png,'base64'));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
