// Offline rendering of the bedding layer shared by both desktop hosts.
const {chromium}=require('playwright');
const fs=require('node:fs');
async function main(){
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const page=await browser.newPage();
    const png=await page.evaluate(()=>{
      const canvas=document.createElement('canvas');
      canvas.width=320;canvas.height=256;
      const c=canvas.getContext('2d');
      c.scale(2,2);
      c.lineCap=c.lineJoin='round';
      function gradient(y1,y2,...colors){
        const g=c.createLinearGradient(0,y1,0,y2);
        colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
        return g;
      }
      function draw(d,color,edge,width=1.5){
        const p=new Path2D(d);
        if(color){c.fillStyle=color;c.fill(p);}
        if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
        return p;
      }
      const navy='#304666';
      const mat='M8 116 L19 101 Q21 99 29 99 L139 99 Q143 99 145 102 L155 116 Q158 121 150 121 L13 121 Q6 121 8 116Z';
      c.save();c.translate(0,3);draw(mat,'#5585b5',navy,1.8);c.restore();
      const surface=draw(mat,gradient(99,121,'#6899ce','#9dc5e4','#85b6de'),navy);
      c.save();c.clip(surface);
      for(let y=101;y<121;y+=2) draw('M8 '+y+'h150',null,'#38679544',.65);
      draw('M133 100 L144 120 M137 100 L148 120',null,'#deeaf6',1.2);
      c.restore();
      draw('M4 111 Q10 95 17 92 Q27 89 30 99 L20 117Z',gradient(92,119,'#aecfeb','#6a9ac9'),navy);
      draw('M18 105 C11 100 3 105 3 113 C3 124 20 126 22 115 Q23 108 18 105Z','#a2c9e6',navy);
      draw('M17 105 C24 110 16 121 10 116 C5 111 12 106 15 110 Q17 113 13 113',null,'#416995',1.5);
      // Piped, oatmeal-coloured pillow with pinched corners.
      const pillow='M84 95 Q82 89 90 91 Q111 86 134 88 Q149 84 147 94 Q153 100 149 109 Q153 116 143 115 Q125 119 103 116 L88 116 Q80 116 84 110 Q80 104 84 95Z';
      draw(pillow,gradient(87,118,'#fffcf0','#f6e9cf','#cfb999'),'#604638',1.65);
      draw('M87 108 Q108 114 134 110 Q146 109 149 105 M146 94 L141 97 M143 112 L146 114 M88 93 L94 96',null,'#be9f7a',1.1);
      draw('M109 92 Q128 89 138 91',null,'#fffdf5',2);
      draw('M115 45 l7 -1 -5 9 8 -1 M128 34 l9 -2 -6 12 10 -2 M137 19 l11 -2 -7 13 12 -2',null,'#fffff3',4.4);
      draw('M115 45 l7 -1 -5 9 8 -1 M128 34 l9 -2 -6 12 10 -2 M137 19 l11 -2 -7 13 12 -2',null,'#385b89',2.4);
      return canvas.toDataURL().split(',')[1];
    });
    fs.writeFileSync(__dirname+'/../bed.png',Buffer.from(png,'base64'));
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
