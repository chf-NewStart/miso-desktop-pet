// Generate the wheel once. Both hosts hit-test the same sectors in wheel.h.
const {chromium}=require('playwright');
const fs=require('node:fs');
function render() {
  const canvas=document.createElement('canvas');
  const sectors=7;
  canvas.width=600*(sectors+1);canvas.height=3000;
  const c=canvas.getContext('2d');
  c.lineJoin=c.lineCap='round';
  const ink='#223641',paper='#fffdf4',pink='#ff8681',yellow='#ffbf53',mint='#70d6bd';
  const {cos,sin,PI}=Math;
  function paint(p,fill,stroke,w=1.8){
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p);}
  }
  function path(d,...args){paint(new Path2D(d),...args);}
  function line(d,color=ink,w=1.8){path(d,null,color,w);}
  function rect(x,y,w,h,r,...a){const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,...a);}
  function circle(x,y,r,...a){const p=new Path2D();p.arc(x,y,r,0,PI*2);paint(p,...a);}
  function local(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore();}
  function text(s,x,y,sz,color){
    c.font='800 '+sz+'px "Avenir Next",system-ui,sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
  }
  function spark(x,y){
    local(x,y,0,()=>path('M0 -5L1.6 -1.6L5 0L1.6 1.6L0 5L-1.6 1.6L-5 0L-1.6 -1.6Z',yellow,ink,1.3));
  }
  function laptop(stop){
    rect(-15,-11,30,21,3,'#8abcc5',ink,2);
    rect(-12,-8,24,15,1.25,'#335566');
    if(stop)rect(-5,-5,10,10,1.9,pink,paper,1.2);
    else{
      line('M-7 -4L-3 0L-7 4M0 4H6',mint,2);
      spark(14,-11);
    }
    path('M-19 9H19Q18 14 14 14H-14Q-18 14 -19 9Z',paper,ink,1.9);
    line('M-4 10H4',ink,1.6);
  }
  function moon(wake){
    if(wake){
      for(let i=0;i<8;i++)local(0,0,i*PI/4,()=>line('M0 -16v3',ink,2.2));
      circle(0,0,10,yellow,ink);
      line('M-4 -2v1M4 -2v1M-3 3Q0 6 3 3');
    }else{
      path('M-2 -15C-18 -12 -19 8 -5 14C5 18 15 11 16 4C3 8 -6 -3 -2 -15Z','#ffcf62',ink,2);
      line('M-9 3Q-7 5 -5 3',ink,1.55);
      spark(8,-10);circle(15,-3,1.7,paper,ink,1.25);
    }
  }
  function camera(){
    rect(-13,-12,8,4,1.4,pink,ink);
    path('M-14 -9H-6L-4 -13H5L8 -9H14Q17 -9 17 -6V9Q17 12 14 12H-14Q-17 12 -17 9V-6Q-17 -9 -14 -9Z',paper,ink,2);
    rect(-16,-3,32,10,.5,'#70cabc');
    line('M-17 -4v12M17 -4v12');
    circle(0,1,8,'#a9dfea',ink,2);
    circle(0,1,5,'#426080');circle(-1,-1,1.7,paper);
    rect(9,-7,4,2.5,1,pink,ink,1);
  }
  function pets(){
    local(7,-3,.14,()=>{
      for(const x of [-8,8])circle(x,-7,4.7,'#ce804b',ink,1.7);
      circle(0,0,11,'#d89253',ink,1.7);
      for(const x of [-4,4])circle(x,-1,1.3,ink);
      circle(0,4,4,paper);circle(0,3,1.6,ink);
    });
    local(-7,5,-.14,()=>{
      path('M-10 -4L-10 -13L-4 -9Q0 -10 4 -9L10 -13V-4Q16 9 0 10Q-16 9 -10 -4Z','#ffb246',ink,1.8);
      line('M-2 -8l1 3M2 -8v2','#ba5b37',1.65);
      path('M-9 6Q-3 0 0 2Q3 0 9 6Q0 12 -9 6Z',paper);
      for(const x of [-5,5])circle(x,0,1.4,ink);
      line('M-2 3Q0 5 2 3',ink,1.5);
    });
  }
  function dots(){
    path('M-11 -12H11Q17 -12 17 -6V5Q17 11 11 11H0L-8 16L-7 11H-11Q-17 11 -17 5V-6Q-17 -12 -11 -12Z',paper,ink,2);
    for(let i=0;i<3;i++)circle(-8+i*8,0,2.5,[pink,yellow,mint][i],ink,1.2);
  }
  function coffee(){
    for(const s of [-1,1])local(8*s,4,-s*.29,()=>{
      c.scale(s,1);
      circle(7,-2,4.9,paper,ink,1.6);
      path('M-7 -8H7V3Q7 10 0 10Q-7 10 -7 3Z',s===1?mint:yellow,ink,1.8);
      line('M-3 -3H2',paper,1.6);
    });
    path('M0 -9Q-11 -16 -4 -18Q-2 -19 0 -16Q2 -19 4 -18Q11 -16 0 -9Z',pink,ink,1.6);
  }
  function resize(){
    rect(-14,-13,28,26,5,'#89c5ea',ink,2);
    line('M-8 2V7H-3M8 -2V-7H3M-8 7L8 -7',ink,2.3);
  }
  function power(){
    circle(0,1,15,'#fff6ed',ink,1.9);
    line('M-6 -6A9 9 0 1 0 6 -6','#bb3d4a',2.8);
    line('M0 -10V0','#bb3d4a',2.8);
  }
  function wedge(a,fill){
    const lo=a-PI/sectors,hi=a+PI/sectors;
    const at=(r,angle)=>[r*cos(angle),r*sin(angle)];
    const w=new Path2D();
    w.arc(0,0,140,lo+.05,hi-.05);
    w.quadraticCurveTo(...at(140,hi-.01),...at(134,hi-.01));
    w.lineTo(...at(52,hi-.027));
    w.quadraticCurveTo(...at(47,hi-.027),...at(47,hi-.13));
    w.arc(0,0,47,hi-.13,lo+.13,true);
    w.quadraticCurveTo(...at(47,lo+.027),...at(52,lo+.027));
    w.lineTo(...at(134,lo+.01));
    w.quadraticCurveTo(...at(140,lo+.01),...at(140,lo+.05));w.closePath();
    paint(w,fill);
  }
  const colors=['#ffe4a7','#e2dcfb','#c3efe2','#e3eced','#ffd3d6','#ffcfb7','#cbe7fa'];
  for(let row=0;row<5;row++)for(let col=0;col<=sectors;col++){
    const working=row===2||row===3,sleep=row===1,rest=row===3||row===4;
    const labels=[working?'Stop work':'Work',sleep?'Wake up':'Sleep','Shots','More','Quit','Pets',rest?'Break':'Size'];
    const icons=[()=>laptop(working),()=>moon(sleep),camera,dots,power,pets,rest?coffee:resize];
    local(col*600+300,row*600+300,0,()=>{
      c.scale(2,2);
      for(let i=6;i>0;i--)circle(0,1,142+i,'#1223310c');
      circle(0,0,143,paper,ink,1.7);
      for(let i=0;i<sectors;i++){
        const a=i*2*PI/sectors-PI/2,h=col===i+1;
        wedge(a,h?(i===4?'#ac3544':'#225858'):colors[i]);
        local(Math.round(99*cos(a)),Math.round(99*sin(a)),0,()=>{
          local(0,-9,0,()=>{if(h)c.scale(1.1,1.1); icons[i]();});
          text(labels[i],0,i===0?14:17,labels[i]==='Stop work'?12.5:14.5,h?paper:ink);
        });
      }
      circle(0,0,43.5,paper,'#d8d9d2',1);
      circle(0,-7,15,ink);
      line('M-5 -12L5 -2M5 -12L-5 -2',paper,2.3);
      text('Close',0,21,12,ink);
    });
  }
  return canvas.toDataURL().split(',')[1];
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();
    const png=await page.evaluate(render);
    fs.writeFileSync(__dirname+'/../wheel.png',Buffer.from(png,'base64'));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
