// Foreground strip for pets without their own office scenes. Regenerate offline.
const {chromium} = require('playwright');
const fs = require('node:fs');

function render() {
  const canvas = document.createElement('canvas');
  canvas.width = 5120;
  canvas.height = 256;
  const c = canvas.getContext('2d');
  c.scale(2,2);
  c.lineCap = c.lineJoin = 'round';
  const ink='#392c36', wood='#6c3e2e';
  function path(d, fill, line, w=1.45) {
    const p=new Path2D(d);
    if(fill){ c.fillStyle=fill; c.fill(p); }
    if(line){ c.lineWidth=w; c.strokeStyle=line; c.stroke(p); }
  }
  function gradient(y, h, start, end) {
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,start); g.addColorStop(1,end); return g;
  }
  for(let i=0;i<16;i++){
    const t=i*Math.PI/8;
    // Round oak writing desk, small brass foot caps.
    for(const x of [18,136]){
      c.save();c.translate(x,0);
      path('M0 105h7l-1 17H1Z','#c17647',wood);
      path('M1 119h5v3H1Z','#fdd77e',wood,.9);
      c.restore();
    }
    path('M11 102L18 96H142L149 102Z','#ffc581',wood);
    path('M10 102H150V106Q150 108 147 108H13Q10 108 10 106Z',gradient(102,6,'#ffb869','#b9653c'),wood);
    path('M14 103H78M93 103H144',null,'#ffde95',1);
    // Pocket notebook and pencil
    path('M43 96H71V101H43Q40 98 43 96Z','#ffefc8','#8b4341',1.1);
    path('M43 96H71M43 101H71',null,'#d9554c',1.3);
    path('M46 93L64 94L68 93L64 92L46 91Z','#ffbd42',wood,.9);
    // Mug and rising steam
    path('M25 87Q15 85 19 92Q21 95 26 93',null,ink,3.5);
    path('M25 87Q15 85 19 92Q21 95 26 93',null,'#fff1cc',1.4);
    path('M23 84Q30 82 37 84L36 95Q30 100 24 95Z','#fff4db',ink);
    path('M24 85Q30 87 36 85',null,'#95523e',2);
    path('M26 93L34 93',null,'#45938b',2);
    for(let j=0;j<2;j++){
      c.save();
      const f=((i+8*j)%16)/16;
      c.globalAlpha=.9*Math.sin(f*Math.PI);
      c.translate(28+4*j+Math.sin(t),82-f*13);
      path('M0 0C5 -4 -3 -4 1 -9',null,'#60415088',2.5);
      path('M0 0C5 -4 -3 -4 1 -9',null,'#fffcf3',1.6);c.restore();
    }
    // Lid, little heart sticker and cycling status indicator
    path('M77 98H139L136 101H79Z','#c1d4df',ink);
    path('M90 98L96 78Q97 76 99 76H140Q143 76 142 79L136 98Z',gradient(76,23,'#abc6d9','#557fa0'),ink);
    path('M98 78H139',null,'#def5f8',1);
    c.save();c.translate(116,87);c.transform(1,0,-.25,1,0,0);
    const s=1+.12*Math.sin(t*2);c.scale(s,s);
    path('M0 5C-13 -3 -4 -8 0 -4C4 -8 13 -3 0 5Z','#ff7774','#fff4d8',1.1);c.restore();
    path('M126 95h6',null,i<12?'#83ffdf':'#56728c',1.5);
    c.translate(160,0);
  }
  return canvas.toDataURL().split(',')[1];
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();
    fs.writeFileSync(__dirname+'/../work.png',Buffer.from(await page.evaluate(render),'base64'));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
