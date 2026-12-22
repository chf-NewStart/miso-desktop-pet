import {setup,applyAction} from './logic.js?v=ring3';
import {drawBoxer} from './boxers.js?v=ring3';
import {unlock,mute,music,sound} from './audio.js?v=ring3';

const $=id=>document.getElementById(id);
const names=['Houfu','Ittisak','Husam','Sardaar'];
const glass=$('glass'),ring=$('ring'),ctx=ring.getContext('2d'),levelButtons=[...$('levels').children];
const heads=[], slots=[], choice=[0,1], heroes=[$('you'),$('rival')], bars=[$('p1'),$('p2')];
let stage, mode='loading',side=0,level=1,ready=false,help=false,muted=false;
let s,clock=0,anim=0,shake=0,fx=[],lastTime=0,acc=0;
let hintTimeout,moveUntil=0,stickId=null,stickX=0,stickY=0;
const held=new Set(),touches=new Map(),punchEdges=[];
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
 held.clear();touches.clear();punchEdges.length=0;stickId=null;joystick(0,0);
 for(const id of ['block','punch','start'])$(id).classList.remove('pressed');
}
function change(next){
 if(next!=='pick')clearTimeout(hintTimeout);
 mode=next;clock=0;
 if(next==='intro'||next==='over'||next==='pick'){$('move').hidden=true;moveUntil=0}$('machine').dataset.mode=next;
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
// Run the same simulation as a bout against a stationary partner.
// Keep lesson time and input separate from any paused round.
let practice=null
const drill=$('drill'), marker=$('drillName')
for(const key of document.querySelectorAll('.moveKey')){
 key.onclick=()=>{
   if(!help)return
   closeLesson()
   const move=key.dataset.move
   marker.textContent=key.textContent.toUpperCase()+'  ·  ½×'
   drill.hidden=marker.hidden=$('study').hidden=false
   clip.hidden=true
   practice={move,elapsed:0,state:null}
 }
}
function playDrill(dt){
 const d=practice, m=d.move
 d.elapsed+=dt*.5
 if(!d.state||d.elapsed>=78){
   d.elapsed=0
   d.state=applyAction(setup(['local']),'local',{type:'start',you:choice[0],cpu:choice[1],seed:1})
   d.state.f[0].x=327;d.state.f[1].x=473
   d.state.ai.wait=1000
 }
 while(d.state.t<Math.floor(d.elapsed)){
   const t=d.state.t
   const punch=m==='heavy'?(t>=10&&t<35):(t===12||m==='combo'&&t===22)
   d.state=applyAction(d.state,'local',{type:'step',x:punch&&m==='hook'?1:0,
    y:!punch?0:m==='body'?1:m==='uppercut'?-1:0,punch,block:false})
 }
 const c=drill.getContext('2d'),[l,r]=d.state.f
 const width=drill.clientWidth,height=drill.clientHeight
 const k=Math.min(width/425,height/335)
 if(!k)return
 const w=Math.round(width*2),h=Math.round(height*2)
 if(drill.width!==w||drill.height!==h){drill.width=w;drill.height=h}
 c.resetTransform();c.clearRect(0,0,w,h)
 c.translate(w/2,h*.88);c.scale(k*2,k*2);c.translate(-400,-386)
 for(const side of [1,0])drawBoxer(c,d.state.f[side],side,d.state.t,heads,r.x-l.x)
}
function closeLesson(){
 practice=null;drill.hidden=marker.hidden=true;clip.hidden=false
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
function direction(){
 const key=(k,d)=>Number(held.has('Key'+k)||held.has('Arrow'+d));
 return {x:stickX||(key('D','Right')-key('A','Left')),y:stickY||(key('S','Down')-key('W','Up'))};
}
// A press and the stick can both end before the next 60 Hz frame.
function punchDown(){
 if(punchEdges.length<2)punchEdges.push(direction());
}
function refreshPads(){
 for(const id of ['block','punch'])$(id).classList.toggle('pressed',pressed(id))
}
for(const id of ['block','punch']){
 $(id).onpointerdown=e=>{
  if(!active()||help)return;
  e.preventDefault();$(id).setPointerCapture(e.pointerId);
  touches.set(e.pointerId,id);refreshPads();
  if(mode==='pick'){if(id==='block'){side=1-side;updatePick();sound('press')}else stepRoster(1)}
  else if(id==='punch'&&canPlay())punchDown();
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
 held.add(k);refreshPads();if(k==='KeyF'&&canPlay())punchDown();
});
document.addEventListener('keyup',e=>{
 held.delete(e.code);refreshPads();
 if(e.code==='Enter'||e.code==='Space')$('start').classList.remove('pressed')
});
function suspend(){resetInput();if(live())pause()}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
const moveNames={jab:'JAB',cross:'JAB → CROSS',hook:'HOOK',uppercut:'UPPERCUT',heavy:'POWER'};
function tick(){
 if(help||mode==='paused')return;
 clock++;
 if(mode==='over'){anim++;return}
 if(mode==='intro'){anim++;if(clock>=52){change('fight');sound('bell')}return}
 if(!canPlay())return;
 if(clock===25)banner();
 const tap=punchEdges.shift(), {x,y}=tap||direction();
 const blocking=pressed('block');
 if(blocking)punchEdges.length=0;
 const frozen=s.freeze>0;
 s=applyAction(s,'local',{type:'step',x,y,punch:pressed('punch'),pressed:!!tap,block:blocking});
 const player=s.f[0];
 if(!frozen&&player.frame===1&&moveNames[player.pose]){
  const name=player.low&&player.pose==='jab'?'BODY JAB':moveNames[player.pose];
  $('move').textContent=name;
  $('move').hidden=false;
  moveUntil=s.t+41;
 }else if(s.t>=moveUntil&&!$('move').hidden)$('move').hidden=true;
 if(!s.freeze)anim++;
 for(const e of s.events){
  const strike=e.low?'body':e.move;
  if(e.type==='whiff'){sound('whiff',strike);continue}
  const f=s.f[e.target],heavy=e.move==='heavy',hit=e.type==='hit';
  sound(e.type,strike);
  const combo=s.f[1-e.target].combo;
  fx.push({x:f.x+(e.target?-34:34),y:e.low?260:e.move==='uppercut'?201:215,dir:e.target?1:-1,age:0,heavy,hit,move:strike,
    text:e.type==='parry'?'PARRY!':e.type==='block'?'GUARD':combo>=2?combo+' HIT!':heavy?'BOOM!':''});
  shake=hit?(heavy?8:e.move==='jab'?2:e.move==='cross'?5:6):2;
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
  c.save()
  c.globalAlpha=1-frac*frac;
  const small=a.move==='jab'||a.move==='body'
  const rays=small?8:12
  c.scale(a.dir,1)
  if(a.move==='uppercut')c.rotate(-1.22)
  if(!small&&a.hit){
    c.save()
    c.scale(a.move==='hook'?1.48:.72,1)
    c.beginPath();c.arc(0,0,9+frac*59,0,Math.PI*2)
    c.strokeStyle='#fff2bd';c.lineWidth=(1-frac)*3.2;c.stroke();c.restore()
  }
  for(let i=0;i<rays;i++){
   const angle=i*Math.PI*2/rays+.11
   c.save();c.rotate(angle);
   const strength=small?.64:a.heavy?1.45:1
   const start=frac*48,end=start+(i%2?38:24)*strength*(1-frac)*(1+.56*Math.cos(angle));
   c.beginPath();c.moveTo(start,-6*(1-frac));c.lineTo(end,0);c.lineTo(start,6*(1-frac));c.closePath();
   c.fillStyle=i%3?tone:'#fff6d0';c.fill();c.restore()
  }
  c.restore()
 }
 if(a.text){
  c.globalAlpha=Math.max(0,Math.min(1,(37-age)/11));c.rotate(-.14*a.dir);
  c.font='italic 1000 29px system-ui';c.textAlign='center';c.strokeStyle='#15102a';c.lineWidth=7;c.lineJoin='round';
  c.fillStyle=tone;c.strokeText(a.text,0,-76-age*.82);c.fillText(a.text,0,-76-age*.82)
 }
 c.restore();
}
// A short push on hard contact follows the glove. Keep the HUD and
// controls fixed, and reserve the central area for the two silhouettes.
function impactCamera(c,w,h,focusX,focusY){
 if(!shiftOK)return
 const hit=fx.find(a=>a.hit&&a.age<15&&['cross','heavy','hook','uppercut'].includes(a.move))
 if(!hit)return
 const progress=hit.age/15
 const punch=hit.heavy?.085:hit.move==='cross'?.037:.062
 const kick=punch*(1-progress)**2
 c.translate(focusX,focusY);c.scale(1+kick,1+kick);c.translate(-focusX,-focusY)
}
function streaks(c,a,w,h,x,y){
 if(!shiftOK||!a.hit||a.age>=12||!['heavy','hook','uppercut'].includes(a.move))return
 const {min,max,cos,sin,PI}=Math
 const fade=1-a.age/12
 c.save();c.translate(x,y)
 c.globalAlpha=fade*.72
 for(let i=0;i<36;i++){
  const angle=i*PI/18+.035*sin(i*7)
  const dx=cos(angle),dy=sin(angle)
  const radius=min((dx<0?x:w-x)/max(.01,Math.abs(dx)),(dy<0?y:h-y)/max(.01,Math.abs(dy)))
  const len=(.14+.18*(.5+sin(i*147)*.5))*fade
  c.save();c.rotate(angle)
  c.beginPath();c.moveTo(radius*(1-len),0)
  c.lineTo(radius+60,-1.5);c.lineTo(radius+60,i%3?3:9);c.closePath()
  c.fillStyle=i%3?'#fff7d6':a.dir===1?'#ffce57':'#9ceaff';c.fill();c.restore()
 }
 c.restore()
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
 impactCamera(c,w,h,w/2+center-mid,floor-145)
 if(shiftOK&&shake)c.translate(Math.sin(clock*2)*shake,Math.cos(clock*3)*shake*.53);
 const bw=Math.max(800,h*16/9)+20,bh=bw*9/16;
 c.drawImage(stage,(w-bw)/2-(mid-400)*.35,(h-bh)*.84,bw,bh);
 for(const a of fx)streaks(c,a,w,h,w/2+a.x-mid,a.y+floor-386)
 c.translate(w/2-mid,floor-386);
 const lead=s.f[1].pose==='hit'&&moveNames[s.f[0].pose]
 for(const i of (lead?[1,0]:[0,1])){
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
 if(help&&practice&&!document.hidden)playDrill(elapsed)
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
