import {setup,applyAction} from './logic.js?v=ring2';
import {drawBoxer} from './boxers.js?v=ring2';
import {unlock,mute,music,sound} from './audio.js';

const $=id=>document.getElementById(id);
const names=['Houfu','Ittisak','Husam','Sardaar'];
const glass=$('glass'),ring=$('ring'),ctx=ring.getContext('2d'),levelButtons=[...$('levels').children];
const heads=[], slots=[], choice=[0,1], heroes=[$('you'),$('rival')], bars=[$('p1'),$('p2')];
let stage, mode='loading',side=0,level=1,ready=false,help=false,muted=false;
let s,clock=0,anim=0,shake=0,fx=[],lastTime=0,acc=0;
let hintTimeout,pressedFrames=0,stickId=null,stickX=0,stickY=0;
const held=new Set(),touches=new Map();
const faceCache=new Map();
const decodeSprite=src=>new Promise((ok,fail)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=()=>fail(new Error(src));img.src=src});
async function load(src) {
 for(let retry=0; ; ++retry) {
   try {return await decodeSprite(retry ? src+(src.includes('?')?'&':'?')+'retry='+retry : src)}
   catch(error) {
     if(retry>=2)throw error;
     await new Promise(done=>setTimeout(done,160*(retry+1)));
   }
 }
}
const canPlay=()=>mode==='fight'&&!help;
const live=()=>mode==='fight'||mode==='intro';
const active=()=>ready&&mode!=='off';
const banner=(title='',sub='')=>{
 const b=$('banner'); b.hidden=!title;b.firstElementChild.textContent=title;b.lastElementChild.textContent=sub;
 b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash')
};
function resetInput(){
 held.clear();touches.clear();pressedFrames=0;stickId=null;joystick(0,0);
 for(const id of ['block','punch','start'])$(id).classList.remove('pressed');
}
function change(next){
 if(next!=='pick')clearTimeout(hintTimeout);
 mode=next;clock=0;$('machine').dataset.mode=next;
 resetInput();
 $('pick').hidden=next!=='pick';
 ring.hidden=!active()||next==='pick';
 $('hud').hidden=ring.hidden;
 $('pause').disabled=!live()&&mode!=='paused';
 $('pause').textContent=mode==='paused'?'▶':'Ⅱ';
 $('pause').setAttribute('aria-label',mode==='paused'?'Resume':'Pause');
 $('power').setAttribute('aria-label',active()?'Power off':'Power on');
 for(const b of levelButtons)b.disabled=!(next==='pick'||next==='over');
 if(next==='pick')updatePick();
 if(next==='intro')banner('ROUND 1');
 else if(next==='paused')banner('PAUSED','Press START to resume');
 else if(next==='fight')banner('FIGHT!');
 else banner();
 music(next==='fight');
}
function panelText(msg){
 clearTimeout(hintTimeout);
 if(msg){$('hint').textContent=msg;hintTimeout=setTimeout(()=>panelText(),2100);return}
 $('hint').innerHTML='Pick '+(side?'a rival':'your fighter')+' <i></i> <b>START</b> to fight';
}
// Reuse the actual in-ring pose, framed at the shoulders. No disconnected portrait heads.
function portrait(id,who){
 const key=who*10+id;
 if(faceCache.has(key))return faceCache.get(key);
 const pic=document.createElement('canvas');pic.width=608;pic.height=564;
 const c=pic.getContext('2d');c.scale(4,4);c.translate(76,-130);
 drawBoxer(c,{id,x:0,pose:'idle',phase:0,extend:0,charge:0,low:false},who,5,heads,204);
 const data=pic.toDataURL();faceCache.set(key,data);return data;
}
function updatePick(){
 heroes.forEach((el,i)=>{
  const id=choice[i], img=el.querySelector('img');
  el.classList.toggle('active',i===side);el.setAttribute('aria-pressed',i===side);
  if(el.dataset.id!==String(id)){
   img.src=portrait(id,i);img.classList.remove('swap');void img.offsetWidth;img.classList.add('swap');
   el.querySelector('strong').textContent=names[id];el.dataset.id=id;
  }
  el.setAttribute('aria-label','Choose '+(i?'rival':'your fighter')+', '+names[id]);
 });
 slots.forEach((el,id)=>{
  const team=choice.indexOf(id);
  el.classList.toggle('chosen',team>=0);
  el.setAttribute('aria-pressed',team>=0);
  el.style.setProperty('--accent',team===0?'#ff7056':'#62d8ff');
  el.querySelector('i').hidden=team<0;
  el.querySelector('i').textContent=team===0?'P1':'AI';
 });
 panelText();
}
function select(id,advance=true){
 if(!active()||mode!=='pick'||help)return;
 if(id===4){panelText('Locked · Awaiting permission');return}
 if(choice[1-side]===id)choice[1-side]=choice[side];
 choice[side]=id;
 if(advance&&side===0)side=1;
 sound('press');updatePick();
}
function stepRoster(dir){
 let id=(choice[side]+dir+4)%4;
 if(id===choice[1-side])id=(id+dir+4)%4;
 select(id,false)
}
function buttons(){
 heroes.forEach((el,i)=>el.onclick=()=>{side=i;sound('press');updatePick()});
 names.forEach((name,i)=>{
  const el=document.createElement('button');el.className='slot';el.setAttribute('aria-label',name);
  el.innerHTML='<img alt=""><i></i>';
  el.querySelector('img').src=heads[i][0].src;
  el.onclick=()=>select(i);$('slots').append(el);slots.push(el)
 });
 const lock=document.createElement('button');lock.className='slot locked';lock.setAttribute('aria-label','Fighter locked pending permission');
 lock.innerHTML='<svg><use href="#padlock"/></svg>';lock.onclick=()=>select(4);$('slots').append(lock);
 levelButtons.forEach((b,i)=>{
  b.setAttribute('aria-pressed',i===level);
  b.onclick=()=>{if(!active()||help||live()||mode==='paused')return;level=i;sound('press');levelButtons.forEach((el,k)=>el.setAttribute('aria-pressed',k===i))};
 });
}
function newFight(){
 s=applyAction(setup(['local']),'local',{type:'start',you:choice[0],cpu:choice[1],level,seed:Math.floor(Math.random()*2147483647)});
 anim=0;fx=[];shake=0;acc=0;cameraX=400;lens=0;
 bars.forEach((el,i)=>el.querySelector('b').textContent=names[s.f[i].id]);
 meters();change('intro');sound('start');
}
function start(){
 if(!active())return;
 if(help){showHelp(false);return}
 if(mode==='pick'||mode==='over')newFight();
 else pause();
}
let pausedAt='';
function pause(){
 if(!active()||help)return;
 if(live()){
  pausedAt=mode;change('paused');sound('press');
 }else if(mode==='paused'){
  change(pausedAt==='intro'?'intro':'fight');sound('press');
 }
}

const clip=$('lesson');
function closeLesson(){
 clip.pause();clip.removeAttribute('src');clip.load();
 $('study').hidden=true;
}
for(const b of document.querySelectorAll('[data-reel]')){
 b.onclick=()=>{
   if(!help)return;
   clip.src='art/drill'+b.dataset.reel+'.mp4';
   $('study').hidden=false;
   clip.muted=true;clip.play().catch(()=>{ if(!$('study').hidden)closeLesson() });
 }
}
$('backToHelp').onclick=closeLesson;
clip.onerror=()=>{if(clip.hasAttribute('src'))closeLesson()};

function showHelp(value){
 if(!value)closeLesson();
 if(!active())return;
 if(value&&live())pause();
 help=value;$('help').hidden=!help;resetInput();sound('press');
}
$('start').onclick=start;$('pause').onclick=pause;
$('guide').onclick=()=>showHelp(!help);$('closeHelp').onclick=()=>showHelp(false);
$('roster').onclick=()=>{
 if(!active())return;
 if(help)showHelp(false);
 if(live()){pause();banner('PAUSED','Press the fighters key again to leave');return}
 if(mode==='pick')side=1-side;else side=0;
 change('pick');sound('press');
};
$('sound').onclick=()=>{
 if(!active())return;
 muted=!muted;mute(muted);
 $('speaker').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M15 9q3 3 0 6m3-9q6 6 0 12');
 $('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
 if(!muted){sound('press');music(mode==='fight')}
};
$('power').onclick=()=>{
 if(!ready)return;
 if(help)showHelp(false);
 if(mode==='off'){change('pick');sound('on')}
 else{change('off');sound('off')}
};
function meters(){
 for(const [i,f] of s.f.entries()){
  bars[i].style.setProperty('--hp',f.hp/100);bars[i].style.setProperty('--en',f.energy/100);
  bars[i].setAttribute('aria-label',names[f.id]+' health '+f.hp);
 }
 const left=Math.ceil((3600-s.t)/60);
 $('timer').textContent=String(left).padStart(2,'0');$('timer').style.color=left<=10?'#ff7865':'#fff8e2';
}
function joystick(x,y){
 const m=Math.hypot(x,y),d=Math.max(1,m);
 x/=d;y/=d;
 stickX=Math.abs(x)>.36?Math.sign(x):0;stickY=Math.abs(y)>.43?Math.sign(y):0;
 const stick=$('stick');stick.classList.toggle('active',m>0);
 stick.querySelector('.ball').style.transform='translate('+x*34+'%,'+y*34+'%)';
 stick.querySelector('.shaft').style.transform='rotate('+x*37+'deg) scaleY('+(1-.38*y)+')';
}
function moveStick(e){
 const box=$('stick').querySelector('.well').getBoundingClientRect(),r=box.width*.31;
 joystick((e.clientX-box.left-box.width/2)/r,(e.clientY-box.top-box.height/2)/r);
}
const stick=$('stick');
stick.onpointerdown=e=>{
 if(!active()||help||stickId!==null)return;
 e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e);
 if(mode==='pick'){
  if(stickX)stepRoster(stickX);else if(stickY){side=1-side;updatePick()}
 }
};
stick.onpointermove=e=>{if(stickId===e.pointerId)moveStick(e)};
const pressed=id=>held.has(id==='punch'?'KeyF':'KeyJ')||[...touches.values()].includes(id);
function refreshPads(){
 for(const id of ['block','punch'])$(id).classList.toggle('pressed',pressed(id))
}
for(const id of ['block','punch']){
 $(id).onpointerdown=e=>{
  if(!active()||help)return;
  e.preventDefault();$(id).setPointerCapture(e.pointerId);
  touches.set(e.pointerId,id);refreshPads();
  if(mode==='pick'){if(id==='block'){side=1-side;updatePick();sound('press')}else stepRoster(1)}
  else if(id==='punch'&&canPlay())pressedFrames=1;
 }
}
function lift(e){
 if(e.pointerId===stickId){stickId=null;joystick(0,0)}
 touches.delete(e.pointerId);refreshPads();
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,lift);
for(const name of ['contextmenu','dragstart','gesturestart','gesturechange','selectstart','touchmove'])document.addEventListener(name,e=>e.preventDefault(),{passive:false});
document.addEventListener('pointerdown',()=>unlock(),{capture:true});
const controlKeys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyJ','KeyF','Enter','Space','Escape','KeyP','KeyH'];
document.addEventListener('keydown',e=>{
 const k=e.code;
 if(!controlKeys.includes(k)||e.ctrlKey||e.altKey||e.metaKey)return;
 if(k==='Space'&&e.target.matches('button:focus-visible')&&e.target.id!=='start')return;
 e.preventDefault();if(e.repeat)return;unlock();
 if(!active())return;
 if(k==='KeyH'){showHelp(!help);return}
 if(help){if(['Escape','Enter','Space'].includes(k))showHelp(false);return}
 if(k==='Enter'||k==='Space'){$('start').classList.add('pressed');start();return}
 if(k==='KeyP'||k==='Escape'){pause();return}
 if(mode==='pick'){
  if(['ArrowLeft','KeyA'].includes(k))stepRoster(-1);
  else if(['ArrowRight','KeyD','KeyF'].includes(k))stepRoster(1);
  else {side=1-side;updatePick();sound('press')}
  return;
 }
 held.add(k);refreshPads();if(k==='KeyF'&&canPlay())pressedFrames=1;
});
document.addEventListener('keyup',e=>{
 held.delete(e.code);refreshPads();
 if(e.code==='Enter'||e.code==='Space')$('start').classList.remove('pressed')
});
function suspend(){resetInput();if(live())pause()}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
function tick(){
 if(help||mode==='paused')return;
 clock++;
 if(mode==='over'){anim++;return}
 if(mode==='intro'){anim++;if(clock>=52){change('fight');sound('bell')}return}
 if(!canPlay())return;
 if(clock===25)banner();
 const key=(k,d)=>Number(held.has('Key'+k)||held.has('Arrow'+d));
 const x=stickX||(key('D','Right')-key('A','Left')),y=stickY||(key('S','Down')-key('W','Up'));
 s=applyAction(s,'local',{type:'step',x,y,punch:pressedFrames>0||pressed('punch'),block:pressed('block')});
 pressedFrames=0;
 if(!s.freeze)anim++;
 for(const e of s.events){
  if(e.type==='whiff'){sound('whiff');continue}
  const f=s.f[e.target],heavy=e.move==='heavy',hit=e.type==='hit';
  sound(hit&&heavy?'heavy':e.type);
  const combo=s.f[1-e.target].combo;
  fx.push({x:f.x+(e.target?-38:38),y:e.low?260:215,dir:e.target?1:-1,age:0,heavy,hit,
    text:e.type==='parry'?'PARRY!':e.type==='block'?'GUARD':combo>=2?combo+' HIT!':heavy?'BOOM!':''});
  shake=hit?(heavy?8:4):2;
 }
 meters();
 if(s.winner!==null){
  change('over');sound('bell');
 }
}


function sparks(a){
 const c=ctx,age=a.age,frac=Math.min(age/16,1),tone=a.hit?'#ffcd48':'#73ecff';
 c.save();c.translate(a.x,a.y);
 if(frac<1){
  c.globalAlpha=1-frac*frac;
  for(let i=0;i<12;i++){
   c.save();c.rotate(i*Math.PI/6+.11);
   const start=frac*58,end=start+(i%2?46:28)*(a.heavy?1.65:1)*(1-frac);
   c.beginPath();c.moveTo(start,-6*(1-frac));c.lineTo(end,0);c.lineTo(start,6*(1-frac));c.closePath();
   c.fillStyle=i%3?tone:'#fff6d0';c.fill();c.restore()
  }
 }
 if(a.text){
  c.globalAlpha=Math.max(0,Math.min(1,(37-age)/11));c.rotate(-.14*a.dir);
  c.font='italic 1000 29px system-ui';c.textAlign='center';c.strokeStyle='#15102a';c.lineWidth=7;c.lineJoin='round';
  c.fillStyle=tone;c.strokeText(a.text,0,-76-age*.82);c.fillText(a.text,0,-76-age*.82)
 }
 c.restore();
}
let width=0,height=0,cameraX=400, lens=0;
function size(){
 const ratio=Math.min(2.5,window.devicePixelRatio||1);
 lens=0;
 width=ring.width=Math.max(1,Math.round(ring.clientWidth*ratio));
 height=ring.height=Math.max(1,Math.round(ring.clientHeight*ratio));
}
new ResizeObserver(()=>{size();if(mode==='paused'&&s)render(0)}).observe(glass);
function render(dt){
 if(ring.hidden||!s||!stage)return;
 if(width<10)size();
 const gap=s.f[1].x-s.f[0].x;
 // The camera tracks footwork. Small changes of distance during a strike stay in frame.
 const target=Math.min(800,Math.max(500,450*width/height,gap+240));
 const lag=1-Math.exp(-dt/8);
 lens=lens?lens+(target-lens)*lag:target;
 const w=Math.min(800,Math.max(lens,gap+174)), h=w*height/width;
 const center=(s.f[0].x+s.f[1].x)*.5;
 const drift=center-cameraX;
 if(Math.abs(drift)>24)cameraX+=(drift-Math.sign(drift)*24)*lag;
 const margin=Math.max(0,(w-gap)/2-88);
 cameraX=Math.min(center+margin,Math.max(center-margin,cameraX));
 const mid=Math.max(w/2,Math.min(800-w/2,cameraX));

 const scale=width/w, floor=h*.855;
 const c=ctx;
 c.setTransform(scale,0,0,scale,0,0);
 c.save();
 if(shiftOK&&shake)c.translate(Math.sin(clock*2)*shake,Math.cos(clock*3)*shake*.53);
 const bw=Math.max(800,h*16/9)+20,bh=bw*9/16;
 c.drawImage(stage,(w-bw)/2-(mid-400)*.35,(h-bh)*.84,bw,bh);
 c.translate(w/2-mid,floor-386);
 for(const i of [0,1]){
  const f=s.f[i];
  const box=mode==='over'?{...f,phase:Math.min(1,clock/46)}:f;
  drawBoxer(c,box,i,anim,heads,gap);
 }
 for(const a of fx){sparks(a);a.age+=dt}
 fx=fx.filter(a=>a.age<37);
 shake=Math.max(0,shake-dt*.95);
 c.restore();
 if(mode==='over'&&clock>=32&&$('banner').hidden){
  banner(s.winner===-1?'DRAW':names[s.f[s.winner].id].toUpperCase()+' WINS!',
    (s.f.every(f=>f.hp>0)?'Decision':'KO')+' · Press START for a rematch');
  sound(s.winner===0?'win':'lose');
 }
}
const shiftOK=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(now){
 const elapsed=Math.max(0,Math.min(90,now-lastTime))*0.06;
 lastTime=now;
 if(active()&&!ring.hidden&&!help&&mode!=='paused'&&!document.hidden){
  acc+=elapsed;
  while(acc>=1){acc--;tick()}
  render(elapsed);
 }
 requestAnimationFrame(loop);
}
async function boot(){
 try{
  for(let i=0;i<names.length;i++)heads[i]=await Promise.all([0,1,2,3].map(j=>load('art/'+i+'-'+j+'.webp'+(i===3?'?v=stubble':''))));
  stage=await load('art/ring.webp');buttons();ready=true;change('pick');requestAnimationFrame(loop);
 }catch(error){
  console.error('Ring load failed',error);banner('TIME OUT','Press START to reload');$('start').onclick=()=>location.reload()
 }
}
boot();
