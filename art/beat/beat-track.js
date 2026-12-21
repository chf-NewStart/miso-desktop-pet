// The host supplies atlas images, a DPR-scaled canvas, and the music clock.
// Cache the painted layers at the visible resolution. Only the foreground
// runners, hit effects and scroll offsets animate during a song.
const misoTrackPainter = (() => {
'use strict';
const H=440,top=158,bottom=405,lane=(bottom-top)/2;
const colors=['#fa574b','#247ce0'],ink='#243044';
let g,W,small,seed,cache;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const mix=(a,b,t)=>a+(b-a)*t;
const cap=t=>Math.max(0,Math.min(1,t));

function box(x,y,w,h,fill,r=0,stroke,l=2){
  g.beginPath();g.roundRect(x,y,w,h,r);paint(fill,stroke,l)
}
function dot(x,y,r,fill,h=r,stroke,l=2){
  g.beginPath();g.ellipse(x,y,r,h,0,0,Math.PI*2);paint(fill,stroke,l)
}
function paint(fill,stroke,l){
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=l;g.stroke()}
}
function path(d,fill,stroke,l=2){
  const p=new Path2D(d);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=l;g.stroke(p)}
}
function line(x,y,u,v,c,l=2){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);paint(null,c,l)}
function local(x,y,s,fn,angle=0){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore()}
function text(t,x,y,n,color,edge){
  g.font='900 '+n+'px ui-rounded,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  if(edge){g.strokeStyle=edge;g.lineWidth=4;g.strokeText(t,x,y)}
  g.fillStyle=color;g.fillText(t,x,y)
}
function gradient(y,h,...c){
  const b=g.createLinearGradient(0,y,0,y+h);
  c.forEach((x,i)=>b.addColorStop(i/(c.length-1),x));return b
}
function star(x,y,r,c){local(x,y,r,()=>path('M0 -1 Q.13 -.12 .83 0 Q.13 .12 0 1 Q-.13 .12 -.83 0 Q-.13 -.12 0 -1',c))}
function cloud(x,y,s){
  local(x,y,s,()=>{
    path('M-70 0Q-77-15-50-17C-47-35-32-35-22-33C-10-68 40-55 40-27Q62-28 68-13Q98-12 87 0Z','#fffef6')
    box(-52,5,70,4,'#fffef6',4)
  })
}
function tree(x,y,s){
  local(x,y,s,()=>{
    box(-5,-55,10,57,'#9c6140',5)
    dot(0,-62,31,'#338573',38);dot(-15,-58,28,'#418f72')
    dot(17,-55,26,'#3e9670');dot(3,-78,29,'#69b65f')
    dot(-17,-68,23,'#77c661');dot(19,-67,19,'#76c863')
    dot(-6,-90,13,'#abe36f',9);dot(-22,-79,7,'#b3df6e',5)
    path('M0 -20L-3 -52L1 -40L12 -47L3 -35L3 -20','#965739')
  })
}
function house(x,y,s,roof){
  local(x,y,s,()=>{
    box(-27,-35,60,36,'#ffeec5');box(10,-35,25,36,'#e0b38c')
    box(18,-60,8,19,roof)
    path('M-33 -33L-8 -61H18L41 -33Z',roof)
    path('M-30 -33L-8 -58L12 -33','#fff7da')
    path('M-32 -31L-8 -58L14 -31',null,'#b45d42',4)
    for(let t of [-23,-7,19])box(t,-23,8,12,'#709daa',2)
    dot(-8,-40,4,'#699aaf')
  })
}
function flags(side){
  g.save(); if(side){g.translate(W,0);g.scale(-1,1)}
  const span=Math.min(W*.28,375),n=Math.max(5,Math.ceil(span/35));
  const y=t=>10+25*Math.sin(t*Math.PI)-t*29;
  for(let i=0;i<n;i++){
    const t=i/n,next=(i+1)/n;
    line(t*span,y(t),next*span,y(next),'#396078',2.5);
    local((t+next)/2*span,(y(t)+y(next))/2,.81,()=>{
      path('M-13 0H13L0 25Z',['#ff704c','#fff3b9','#2688e5','#ffca38','#fb6c88'][i%5],'#285574',1.6)
    },Math.atan2(y(next)-y(t),span/n))
  }
  g.restore()
}
function fan(x,y,s){
  const color=['#ffcc6f','#fff7d8','#9e6b54','#ff976b','#bb9acd','#f1c59f'][Math.floor(rand()*6)];
  local(x,y,s,()=>{
    if(rand()<.5){
      dot(-9,-17,6,color,6,'#825b45');dot(9,-17,6,color,6,'#825b45');
    }else path('M-12 -8L-11 -24L-2 -18H3L11 -24L13 -8',color,'#825b45')
    dot(0,-8,14,color,12,'#825b45');dot(-5,-9,1.5,ink,2);dot(5,-9,1.5,ink,2)
    dot(-9,-6,2.5,'#fa8577',1.5);dot(9,-6,2.5,'#fa8577',1.5)
    path('M-2 -6Q0 -2 2 -6',null,ink,1.4)
  })
}
function flower(x,y,n,a){
  const c=['#fffce1','#ffca3a','#ff8a73','#fffce1'][n%4];
  local(x,y,a,()=>{
    line(0,0,0,13,'#41945a',2);
    for(let j=0;j<5;j++)dot(Math.cos(j*1.256)*3,Math.sin(j*1.256)*3,3,c)
    dot(0,0,2.5,'#e99c24')
  })
}
function layer(ctx,draw){
  const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1,1):document.createElement('canvas');
  canvas.width=Math.ceil(W*cache.res);
  canvas.height=Math.ceil(H*cache.res);
  g=canvas.getContext('2d');
  g.scale(canvas.width/W,canvas.height/H);
  g.lineCap='round';g.lineJoin='round';seed=845;
  draw();
  return canvas
}
function sky(){
  box(0,0,W,top+2,gradient(0,top,'#65cefa','#bbecfc','#fff0b0'));
  const sx=W*.676;
  dot(sx,68,63,'#fff3a655');dot(sx,68,48,'#fff2af');dot(sx,68,40,'#ffdb5e');
  local(W*.53,44,.92,()=>path('M0 9Q7 6 12 14Q14 7 25 5M35 0Q41 -2 45 5Q47 -2 54 -3',null,'#4b8090',3));
}
function shore(){
  for(let i=0;i<5;i++)cloud(W*(i+.5)/5,51+rand()*28,.38+rand()*.51);
  const n=Math.ceil(W/145),step=W/n;
  for(let i=0;i<2;i++){
    const y=top-55+10*i;
    g.beginPath();g.moveTo(0,y);
    for(let j=0;j<n;j++)g.quadraticCurveTo((j+.5)*step,y-rand()*60-24,(j+1)*step,y);
    g.lineTo(W,top);g.lineTo(0,top);g.fillStyle=i?'#70bdac':'#8dc9ce';g.fill()
  }
  box(0,top-65,W,50,gradient(top-65,50,'#4ebcd5','#baf5df'));
  for(let i=0;i<n*5;i++)box(rand()*W,top-63+rand()*24,8+rand()*32,2,'#eafff7a8',1);
  local(W*.55,top-42,.88,()=>{
    path('M-19 -6H19L12 2H-12Z','#dd6847');path('M-14 -9L1 -36V-9Z','ivory');
    path('M4 -27L15 -9H4Z','#fff7d2');path('M1 -38L-9 -35L1 -32Z','#ff5744')
  });
  for(let s=0;s<2;s++){
    g.save();if(s){g.translate(W,0);g.scale(-1,1)}
    const end=s?W*.22:W*.38;
    g.beginPath();g.moveTo(0,top-83);g.bezierCurveTo(end*.72,top-100,end*.57,top-51,end,top-40);
    g.lineTo(0,top-40);g.fillStyle='#90cd75';g.fill();
    g.beginPath();g.moveTo(0,top-68);g.quadraticCurveTo(end*.58,top-87,end,top-40);g.lineTo(0,top-40);g.fillStyle='#4f9b6a';g.fill();
    for(let x=32;x<end-50;x+=44)house(x,top-48-rand()*10,.63+rand()*.21,rand()>.5?'#ff7655':'#3b84b0');
    tree(end*.61,top-43,.64);tree(end*.85,top-41,.48);
    g.restore()
  }
}
function note(x,y,size,color,angle){
  local(x,y,size,()=>{
    dot(-4,7,6,color,4.5);line(1,7,1,-12,color,3);
    path('M1 -13Q10 -12 11 -4L1 -7Z',color)
  },angle)
}
function crowds(){
  const rail=top-24;
  box(0,top-43,W,44,gradient(top-43,44,'#98cf61','#bce877'));
  const n=Math.max(2,Math.round(W/395)),span=W/n;
  for(let i=0;i<n;i++){
    const x=(i+.16)*span;
    tree(x,rail-11,.86);tree(x+44,rail-9,.61);
    const seats=Math.floor((span-139)/24);
    for(let j=0;j<seats;j++){
      const u=x+83+j*24;
      if(j%5===2)local(u,rail,1,()=>{
        line(0,0,-12,-48,'#895c3c',3);
        path('M-11 -46L-35 -33L-7 -28Z',j%10===2?'#fa5351':'#358cf1')
      });
      if(j%5===3)note(u+8,rail-39,.69,i%2?'#7852b4':'#277daa',.18);
      fan(u,rail,.76+rand()*.24)
    }
  }
  for(let x=10;x<W;x+=57)box(x,rail-2,8,20,'#b5784e',2);
  box(0,rail+1,W,10,'#cc9459');box(0,rail,W,6,'#fff4d3');
  for(let i=0;i<W/14;i++){
    const x=rand()*W;
    if(i%5===0)flower(x,top-9,i,.5+rand()*.25);
    else box(x,top-12+rand()*7,6,3,'#64aa57',2)
  }
}
function grass(){
  for(let i=0;i<W*.13;i++){
    let x=rand()*W,y=bottom+12+rand()*23;
    if(i%5)path('M'+x+' '+y+'q-9 -14 -7 -3l8 5l6 -11l-2 10Z','#68b461')
    else flower(x,y,i,.85+rand()*.65)
  }
}
function course(){
  box(0,bottom,W,H-bottom,gradient(bottom,H-bottom,'#c7e779','#90cb67'));
  box(0,top-4,W,bottom-top+10,'#c15c3a');
  box(0,top,W,bottom-top,gradient(top,bottom-top,'#f79966','#ffb982','#fb9969'));
  for(let y of [top,top+lane,bottom])line(0,y,W,y,'#fffbe5',5);
}
function scroll(layer,amount){
  const x=(amount%W+W)%W;
  g.drawImage(layer,-x,0,W+.3,H);
  if(x)g.drawImage(layer,W-x,0,W+.3,H)
}
function markers(begin,end,offset){
  const h=(bottom-top)/22;
  for(let i=0;i<2;i++){
    const y=top+lane*(i+.5);
    for(let x=-(offset%112);x<W+45;x+=112){
      box(x,y+41,32,4,'#ffedbf91',3);
      box(x+46,y-44,22,4,'#ffedbf91',3)
    }
    for(let k=1;k<=3;k++){
      const x=mix(begin,end,k/4);
      for(let j=-1;j<=1;j+=2)local(x+j*9,y,1,()=>path('M-8 -13L5 0L-8 13',null,'#fffbe980',7))
    }
  }
  line(begin,top,begin,bottom,'#fffce5',6);
  box(end-1.5*h,top,h*3,bottom-top,'#fffdf0');
  for(let i=0;i<22;i++)for(let j=0;j<3;j++)if((i+j)%2===0)box(end-1.5*h+j*h,top+h*i,h+.2,h+.3,ink);
  box(end-5,top-90,10,90,ink,4);box(end-2,top-90,4,90,'#fff4c4',2);
  dot(end,top-90,8,'#ffc933',8,ink,3);
  path('M'+(end-3)+' '+(top-80)+'q-17 -7 -32 0t-31 0v27q17 7 31 0t32 0Z','#f9554c',ink,2);
  for(let [x,label] of [[begin,'START'],[end,'FINISH']])local(x,top-25,1,()=>{
    box(-49,-16,98,32,x===end?'#ffce3a':'#fffce2',10,ink,3);text(label,0,1,18,ink)
  },x===end?.03:-.03)
}
function racer(p,i,x,t,images,reduced){
  const id=p.name,age=2.4*(1-p.boost),fast=p.boost>0&&!p.finished;
  const y=top+(i+1)*lane-9;
  const hit=cap(p.hit||0),active=p.speed>.015&&!p.finished;
  let h=small?117:127,lift=0,key=id,row=active?1:0;
  let col=Math.floor((active?p.phase*23:t*5))%16;
  if(fast){
    row=2;col=Math.floor(age*25)%16;
    if(id==='Sardaar'){
      key='persian';h-=9;
      if(age<.45){row=0;col=Math.floor(age/.45*16)}
      else if(age>=1.95){row=2;col=Math.floor((age-1.95)/.45*16)}
      else{
        const u=((age-.45)*2)%1;row=1;col=Math.floor(u*16);lift=4*u*(1-u)*26;
        if(!reduced)x+=5*(u*u*(3-2*u)-u)
      }
    }
    if(id==='Ittisak'){
      let k=Math.floor(age*25);
      key='skate';if(k>=8)k=k<40?k+8:8+(k-40)%8;
      row=Math.floor(k/16);col=k%16
    }
    if(id==='Nasser'&&age<.48){key='engine';row=0;col=Math.floor(age/.48*16)}
    if(id==='Houfu'){
      if(age<.44)col=Math.floor(age/.44*7);
      else if(age>2.20)col=13+Math.floor((age-2.2)*15);
      else col=7+Math.floor((age-.44)*20)%6
    }
  }
  if(p.finished)lift=Math.abs(Math.sin(t*7))*15;
  if(reduced)lift=0;
  if(fast&&!reduced){
    for(let j=0;j<11;j++){
      const u=(age*2.55+j*.31)%1;
      const tx=x-32-u*119,ty=y-7-(j%6)*14;
      g.globalAlpha=1-u;
      if(id==='Sardaar')star(tx,ty-lift+Math.sin(j+age*6)*9,7+j%3*3,j%2?'#fffbea':'#ffdf12');
      else if(id==='Husam')dot(tx,ty+10,3+(j%4),j%2?'#fffdf7':'#3ed8f5');
      else line(tx,ty,tx+29,ty,j%2?'white':colors[i],4)
    }
    g.globalAlpha=1
  }
  if(active||hit>0){
    const a=g.createLinearGradient(x-130,y,x+30,y);
    a.addColorStop(0,colors[i]+'00');a.addColorStop(1,colors[i]+'ed');
    box(x-130,y-6,163,11,a,5)
  }
  dot(x,y-1,40-lift*.5,'#69361c42',7);
  if(hit>0&&!reduced){
    g.globalAlpha=hit;
    dot(x,y-1,86-hit*41,null,10+7*(1-hit),'#fff3bd',4);
    const u=x+40+25*(1-hit),v=y-64-42*(1-hit);
    note(u,v,1.35,colors[i],.22);
    if(p.streak>=4)star(u+21,v-13,10,'#fff7aa');
    if(p.streak>=8)star(u+27,v+6,6,'#fffdee');
    g.globalAlpha=1
  }
  const source=images[key];
  if(source)g.drawImage(source,Math.min(15,col)*320,row*256,320,256,x-h*.625,y-lift-h*.94,h*1.25,h);
  if(key==='persian')for(let j=0;j<5;j++){
    let a=age*3+j*Math.PI*.4;
    const u=x+Math.cos(a)*63,v=y-50-lift+Math.sin(a)*43,r=10+Math.sin(a*4)*4;
    star(u,v,r+3,'#d68418');star(u,v,r,'#ffed63');star(u,v,r*.55,'white')
  }
}
return function drawTrack(ctx,w,h,images,players,t){
  if(!(w>0&&h>0))return;
  W=H*w/h;small=W<850;
  const res=Math.min(2.5,Math.max(.68,h/H*(ctx.getTransform?.().a||1)));
  if(!cache||cache.w!==W||cache.res!==res){
    cache={w:W,res,reduced:typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches};
    cache.sky=layer(ctx,sky);cache.shore=layer(ctx,shore);cache.crowds=layer(ctx,crowds);
    cache.front=layer(ctx,()=>{flags(0);flags(1);course()});cache.grass=layer(ctx,grass)
  }
  g=ctx;g.save();g.scale(h/H,h/H);g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.rect(0,0,W,H);g.clip();
  const offset=cache.reduced?0:(players[0].phase+players[1].phase)*.5;
  scroll(cache.sky,0);scroll(cache.shore,offset*10);scroll(cache.crowds,offset*51);scroll(cache.front,0);
  scroll(cache.grass,offset*235);
  const begin=small?149:169,end=W-(small?90:104);
  markers(begin,end,offset*187);
  const lead=Math.max(...players.map(p=>cap(p.progress)));
  players.forEach((p,i)=>{
    const gap=lead-cap(p.progress);
    // Expand close races while preserving the start and finish positions.
    const place=lead?lead-2.8*gap/(1+1.8*gap/lead):0;
    racer(p,i,mix(begin,end,place),t,images,cache.reduced)
  });
  for(let i=0;i<2;i++){
    const y=top+lane*(i+.5);
    const size=small?22:19;
    box(-12,y-18,small?83:78,36,colors[i],11,ink,2.5);
    text(i?(players[i].ghost?'VS':'AI'):'YOU',small?34:31,y+1,size,'#fff')
  }
  g.restore()
};
})();

function drawTrack(ctx,w,h,images,players,t){
  misoTrackPainter(ctx,w,h,images,players,t);
}
