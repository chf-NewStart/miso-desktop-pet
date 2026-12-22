const $=id=>document.getElementById(id);
const images={},names=['Houfu','Ittisak','Nasser','Husam','Sardaar','Miso','Maple'];
// Keep invitation IDs stable, even when the beta omits a racer's artwork.
const racers=names.filter(name=>Object.hasOwn(atlas,name));
const selectors=[$('player'),$('rival')],go=$('go'),lane=$('lane'),course=$('course');
const mode=$('mode'),start=$('start'),pads=$('pads'),settings=[...selectors,$('level'),mode];
let localSong=null;
let ready=false,state='idle',race,context,music,muted=false,origin=0,nextNote=-4,lastFeedback=-1,flash=0,lastDraw=0;
const powerKey=$('powerKey'),powerSetting='beat-sprint:power';
let chime=null,powerSince=0,frameQueued=false;
const isOn=()=>document.body.dataset.console==='on';
function setPower(phase){
  document.body.dataset.console=phase;
  powerSince=performance.now();
  powerKey.setAttribute('aria-pressed',String(phase==='on'||phase==='boot'));
  powerKey.disabled=phase==='boot'||phase==='shutdown';
  $('powerArt').hidden=phase!=='boot'&&phase!=='shutdown';
  if(phase!=='off'&&!frameQueued){
    frameQueued=true;
    requestAnimationFrame(loop);
  }
  // The volume knob still works before power-on and during the chime.
  for(const id of ['raceSettings','pause','controls','tips'])$(id).inert=phase!=='on';
  if(phase==='on'&&ready)size();
}
function switchPower(){
  if(powerKey.disabled)return;
  const turningOn=!isOn();
  try{localStorage.setItem(powerSetting,turningOn?'on':'off')}catch{} // Private or offline storage may be unavailable.
  if(!turningOn){
    if(state==='run')togglePause();
    stopMusic();
  }
  setPower(turningOn?'boot':'shutdown');
  // Bound each cue even if the browser leaves audio suspended.
  setTimeout(()=>{
    setPower(turningOn?'on':'off');
    try{chime?.stop()}catch{}
    chime=null;
  },turningOn?900:1100);
  if(!muted){
    try{
      chime=openAudio();
      if(turningOn)chime?.boot();else chime?.shutdown();
    }catch{} // The console also works without Web Audio.
  }
  powerKey.blur();
}
powerKey.onclick=switchPower;
let rememberedPower=false;
try{rememberedPower=localStorage.getItem(powerSetting)==='on'}catch{}
setPower(rememberedPower?'on':'off');
const timestamp=()=>performance.now()/1000;
function fit(canvas){
  const rect=canvas.getBoundingClientRect();
  const d=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(rect.width*d);canvas.height=Math.round(rect.height*d);
  canvas.ctx=canvas.getContext('2d');canvas.ctx.setTransform(d,0,0,d,0,0);
  canvas.w=rect.width;canvas.h=rect.height;
}
function size(){
  fit(lane);fit(course);lastDraw=0;
  if(ready&&race&&state==='paused'){
    drawTrack(course.ctx,course.w,course.h,images,race.players,timestamp());showLane(race.b);
  }
}
function feedback(quality,offset,boosted){
  const words={held:'Held!',dropped:'Released early',sustain:'Hold…',perfect:'Perfect!',good:offset<0?'Good · a little early':'Good · a little late',early:'Too early',miss:'Miss',wrong:'Other pad!'};
  $('feedback').textContent=boosted?'Fast mode!':words[quality];
  $('feedback').style.color=boosted?'#ffe053':quality==='perfect'?'#aaffd6':'#fff';
  if(quality==='held'||quality==='sustain'||quality==='dropped'){
    if(boosted)music?.hit('boost');
    else if(quality==='dropped')music?.hit('miss');
    flash=quality==='dropped'?-1:1;
    lastFeedback=timestamp();
    return;
  }
  if(quality!=='early')music?.hit(boosted?'boost':quality==='wrong'?'miss':quality);
  flash=quality==='perfect'||quality==='good'?1:-1;
  lastFeedback=timestamp();
}
function configure(){
  race=new Match(selectors.map(s=>s.value),Number($('level').value),Math.random,mode.value==='two',ghost,localSong);
  race.players[1].ghost=!!ghost;
  course.setAttribute('aria-label','You run in the top lane. '+(ghost?'A replay of your friend':'Your AI rival')+' runs in the bottom lane.');
  $('controls').classList.toggle('dual',race.dual);
  pads.hidden=!race.dual;go.hidden=race.dual;
  $('hint').textContent=race.dual?'Circle on the left, diamond on the right. Tap at the ring.':'Tap or press Space at the gold ring.';
  lane.setAttribute('aria-label',race.dual?'Match circles with the left pad or F and diamonds with the right pad or J at the gold ring.':'Press Space or tap when each note reaches the gold ring.');
  if(race.chart.some(n=>n.end!=null)){
    const tip=' Hold through each long tail.';
    $('hint').textContent+=tip;
    lane.setAttribute('aria-label',lane.getAttribute('aria-label')+tip);
  }
  lane.style.cursor=race.dual?'default':'pointer';
  race.feedback=feedback;
  race.players.forEach((p,i)=>portrait($('portrait'+i),p.name));
  syncRoster();
  lastDraw=0;
}
function reset(){
  clearPadPress();
  stopMusic();
  state='idle';flash=0;
  $('pause').disabled=true;$('pause').textContent='Pause';
  $('result').hidden=true;$('feedback').textContent=$('cue').textContent='';
  for(const s of settings)s.disabled=false;
  start.disabled=!ready;start.setAttribute('aria-label','Start race');
  $('startPrompt').hidden=!lobby.hidden;
  $('startPrompt').disabled=false;
  $('startPrompt').setAttribute('aria-label','Press the red button to start');
  $('promptVerb').textContent='to start';
  for(const el of [go,$('beat'),$('snap')])el.disabled=true;
  go.querySelector('span').textContent='Tap to the beat';
  if(ready)configure();
}
function lineUp(){
  if(!ready||!isOn())return;
  showTrack();reset();
  track.focus({preventScroll:true});
}
// Taps, movement and count-ins share a monotonic clock. WebKit can leave
// resume() pending or report a running audio context with a frozen playhead.
function beatNow(){return (timestamp()-origin)/race.q}
// Beat zero is the first scoring target. The lane opens four beats earlier.
const approach=4;
let lastPlayhead=-1,remainingClicks=0,releaseBeat=-approach,countLength=4;
let fileQueued=false;
function stopMusic(){
  const previous=music;
  music=null;
  try{previous?.stop()}catch{} // A disconnected audio route may already be closed.
}
function openAudio(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return null;
  if(!context||context.state==='closed')context=new Audio({latencyHint:'interactive'});
  // Request playback in the user gesture, without gating the first frame.
  context.resume().catch(()=>{});
  const sound=createMusic(context);
  sound.mute(false);
  return sound;
}
function updateMusic(){
  if(chime)chime.mute(muted);
  if(muted){stopMusic();return}
  if(state!=='run')return;
  if(music){music.mute(false);return}
  try{
    music=openAudio();
    if(!music)return;
    fileQueued=false;
    lastPlayhead=-1;
    schedule();
  }catch{stopMusic()}
}
function begin(){
  if(!ready||!isOn()||!lobby.hidden||state!=='idle')return;
  $('startPrompt').hidden=true;
  start.setAttribute('aria-label','Return to starting line');
  for(const el of [go,$('beat'),$('snap')])el.disabled=false;
  for(const s of settings)s.disabled=true;
  releaseBeat=-approach;
  countLength=remainingClicks=4;
  origin=timestamp()+.105+(countLength-releaseBeat)*race.q;
  nextNote=releaseBeat-countLength;state='run';$('pause').disabled=false;
  syncSharing();
  go.querySelector('span').textContent='Tap to the beat';
  updateMusic();
}
function schedule(){
  if(!music)return;
  try{
    const head=context.currentTime;
    if(head===lastPlayhead||context.state!=='running')return;
    lastPlayhead=head;
    // Map each upcoming beat to the audio output timeline. On recovery
    // skip expired sounds rather than playing a backlog or shifting the race.
    const now=timestamp();
    let heard=head-Math.min(.18,context.outputLatency||0);
    const sample=context.getOutputTimestamp?.();
    if(sample&&sample.contextTime>0&&sample.performanceTime>0){
      const at=sample.contextTime+(now-.001*sample.performanceTime);
      if(at<=head+.01&&at>=head-.32)heard=at;
    }
    const first=heard+(origin-now),q=race.q;
    while(remainingClicks){
      const when=first+(releaseBeat-remainingClicks)*q;
      // The backing track runs underneath these clicks from the first 4.
      if(when>head+.32)break;
      if(when>=head-.04)music.schedule(-remainingClicks,when,q);
      remainingClicks--;
    }
    if(race.song){
      if(fileQueued)return;
      const {map,first:offset}=race.song;
      // Only a fresh race has a musical countdown. Resume from the
      // paused sample after its two clicks, even mid-approach.
      const from=countLength===4?releaseBeat-countLength:releaseBeat;
      const when=Math.max(head+.005,first+from*q);
      music.playRace(map.buffer,when,offset+(when-first),first-approach*q,q,map.times[0]);
      fileQueued=true;
      return;
    }
    while(nextNote<=beats&&first+nextNote*q<=head+.32){
      const when=first+nextNote*q;
      if(when>=head-.04){
        if(nextNote<0)music.intro(nextNote,when,q);
        else music.schedule(nextNote,when,q);
      }
      nextNote++;
    }
  }catch{stopMusic()}
}
function done(){
  clearPadPress();
  state='done';const outcome=race.result(),p=race.players[0],r=race.players[1];
  if(music){
    stopMusic();
    try{music=createMusic(context);music.mute(muted);music.hit(outcome)}catch{stopMusic()}
  }
  $('result').hidden=false;$('resume').hidden=true;$('pause').disabled=true;
  for(const button of [go,$('beat'),$('snap')])button.disabled=true;
  start.setAttribute('aria-label','Replay race');
  $('promptVerb').textContent='to replay';
  $('startPrompt').setAttribute('aria-label','Press the red button to replay');
  $('startPrompt').disabled=true;
  $('startPrompt').hidden=false;
  $('feedback').textContent=$('cue').textContent='';
  $('title').textContent={win:'You win!',loss:label()+' wins',tie:'Dead heat!'}[outcome];
  $('details').textContent='You '+(p.progress*100).toFixed(1)+' m · '+label()+' '+(r.progress*100).toFixed(1)+' m';
  $('details').append(document.createElement('br'),p.perfect+' perfect · '+p.best+'× best combo · '+p.bursts+' boosts');
  go.querySelector('span').textContent='Tap to the beat';
  syncSharing();
  for(const p of race.players){p.speed=p.boost=p.hit=0}
  lastDraw=0;
}
// Only the pointer or physical key that started a hold can release it.
let heldButton=null;
function clearPadPress(){
  if(heldButton)heldButton.classList.remove('pressed','holding');
  heldButton=null;
}
function syncHold(){
  const next=race.hold&&race.hold.source!=null&&state==='run'?
    (pads.hidden?go:$(race.hold.pad)):null;
  if(next===heldButton)return;
  clearPadPress();
  if(next){
    heldButton=next;
    clearTimeout(next.release);
    next.classList.add('pressed','holding');
  }
}
function releaseInput(source){
  if(state!=='run'||!race.hold||race.hold.source!==source)return;
  const b=beatNow();
  if(b<releaseBeat)race.hold.source=null;
  else race.release(b,source);
  syncHold();
  if(race.over)done();
}
function press(pad='beat',source='tap'){
  if(!ready||!isOn()||state==='idle')return;
  if(state==='done')return;
  if(state==='paused'){togglePause();return}
  const b=beatNow(),button=pads.hidden?go:$(pad);
  if(race.hold&&race.hold.source==null&&(!race.dual||pad===race.hold.pad)){
    race.hold.source=source;
    race.hold.pad=pad;
    syncHold();
    return;
  }
  if(button!==heldButton){
    button.classList.add('pressed');clearTimeout(button.release);
    button.release=setTimeout(()=>button.classList.remove('pressed'),86);
  }
  if(b<releaseBeat)return;
  if(race.dual)music?.pad(pad);
  race.tap(b,pad,source);syncHold();if(race.over)done();
}
function togglePause(){
  if(state==='run'){
    state='paused';stopMusic();
    if(race.hold)race.hold.source=null;
    clearPadPress();
    $('cue').textContent='';$('feedback').textContent='';
    $('pause').textContent='Resume';$('result').hidden=false;$('resume').hidden=false;
    $('resume').textContent='Resume';$('title').textContent='Paused';$('details').textContent=race.hold?'Press and hold the same pad during the count-in.':'Resume with a two-beat count-in.';
    go.querySelector('span').textContent='Resume';
  }else if(state==='paused'){
    releaseBeat=Math.max(-approach,race.b);
    countLength=remainingClicks=2;
    origin=timestamp()+.09+(countLength-releaseBeat)*race.q;
    nextNote=race.b<-approach?-approach:Math.floor(race.b)+1;
    $('pause').textContent='Pause';$('result').hidden=true;state='run';updateMusic();
    go.querySelector('span').textContent='Tap to the beat';
  }
}
function showLane(b){
  const c=lane.ctx,w=lane.w,h=lane.h,cy=h/2,x=w*.18,step=w*.205;
  const radius=Math.min(29,h*.307,w*(race.dual?.052:.069));
  c.fillStyle='#202c45';c.fillRect(0,0,w,h);
  const nearest=race.song?race.chart.reduce((d,n)=>Math.min(d,Math.abs(n.at-b)),.5):b;
  const pulse=.5+.5*Math.cos(2*Math.PI*nearest);
  const recent=Math.max(0,1-(timestamp()-lastFeedback)*4);
  c.fillStyle='#384761';c.fillRect(0,cy-1,w,2);
  function circle(cx,r,fill,line,weight){
    c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=weight;c.stroke()}
  }
  const accent=recent&&flash<0?'#ff7e6b':'#ffda44';
  circle(x,radius+5+pulse*3,'#ffd65321',accent,3);
  circle(x,radius+1,'#202c45','#ffffff59',1);
  c.fillStyle=accent;
  for(const s of [-1,1]){
    c.beginPath();const y=cy+s*(radius+10);
    c.moveTo(x,y);c.lineTo(x-6,y+s*7);c.lineTo(x+6,y+s*7);c.fill();
  }
  if(b < -approach)return;
  for(let i=0;i<race.chart.length;i++){
    const note=race.chart[i];
    if(note.heldBy!=null)continue;
    const active=race.hold?.index===i;
    const center=active?x:x+(note.at-b)*step;
    const hit=race.notes[i];
    if(center<-radius||center>w+radius||(hit&&hit!=='miss'&&!active))continue;
    c.globalAlpha=(hit&&!active) ? .30 : 1;
    if(note.end!=null){
      const tail=x+(note.end-b)*step,half=radius*.35;
      const tint=race.dual?(note.pad==='snap'?'#6ed8ff':'#ff9c76'):'#ffda44';
      if(tail>center){
        c.fillStyle=active?'#85ffcd':tint;
        c.strokeStyle=active?'#defff0':'#fcf9ef';c.lineWidth=2;
        c.beginPath();c.roundRect(center,cy-half,tail-center+half,half*2,half);c.fill();c.stroke();
        c.fillStyle='#1b2546';
        for(let j=i+1;race.chart[j]?.heldBy===i;j++){
          const tick=x+(race.chart[j].at-b)*step;
          if(tick>center+radius)c.fillRect(tick-1.5,cy-half*.55,3,half*1.1);
        }
      }
      if(active)circle(x,radius+4,null,'#85ffcd',3);
    }
    c.fillStyle='#74819a';c.fillRect(center-1,5,2,6);c.fillRect(center-1,h-11,2,6);
    const r=radius*.73;
    if(race.dual){
      // Silhouettes match the pads without relying on colour or text.
      c.save();c.translate(center,cy);c.lineWidth=2.5;c.strokeStyle='#fcf9ef';
      if(note.pad==='snap'){
        c.rotate(Math.PI/4);c.fillStyle='#6ed8ff';
        c.beginPath();c.roundRect(-r*.81,-r*.81,r*1.62,r*1.62,r*.2);c.fill();c.stroke();
        c.fillStyle='#202c45';c.fillRect(-r*.36,-r*.36,r*.72,r*.72);
      }else{
        c.fillStyle='#ff9c76';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();
        c.fillStyle='#202c45';c.beginPath();c.arc(0,0,r*.45,0,Math.PI*2);c.fill();
      }
      c.restore();c.globalAlpha=1;
      continue;
    }
    circle(center,r+2,'#11192b');
    circle(center,r,i%4?'#f5f8ff':'#ffda44');
    c.save();c.translate(center,cy);c.scale(r/21,r/21);c.fillStyle='#20304b';
    c.beginPath();c.ellipse(-4,6,6,4.8,-.3,0,Math.PI*2);c.fill();c.fillRect(-1,-10,3,16);
    c.beginPath();c.moveTo(1,-10);c.lineTo(10,-6);c.lineTo(10,0);c.lineTo(1,-4);c.fill();
    c.restore();c.globalAlpha=1;
  }
  if(recent&&flash){
    c.globalAlpha=recent;circle(x,radius+(1-recent)*19+3,null,flash>0?'#84fcd5':'#ff9688',3);c.globalAlpha=1;
  }
}
function display(){
  const p=race.players[0];
  race.players.forEach((r,i)=>{
    $('meters'+i).textContent=Math.floor(r.progress*100)+' m';
    $('distance'+i).style.width=(r.progress*100)+'%';
  });
  $('combo').textContent=p.streak+'×';
  $('beats').textContent=String(race.song?race.chart.reduce((n,note)=>n+(note.at>race.b),0):
    Math.max(0,beats-Math.max(0,Math.floor(race.b)+1)));
  $('power').textContent=p.boost>0?'BOOST!':'FAST MODE';
  [...$('charge').children].forEach((el,i)=>el.classList.toggle('lit',i<p.energy||p.boost>.80));
}
function loop(now){
  if(document.body.dataset.console==='off'){frameQueued=false;return}
  requestAnimationFrame(loop);
  if(!isOn()){
    drawPowerScreen(document.body.dataset.console,Math.max(0,now-powerSince));
    return;
  }
  if(ready&&!lobby.hidden){
    if(now-lastDraw>=110){drawSelection(now);lastDraw=now}
    return;
  }
  if(!ready||state==='paused'||(state!=='run'&&now-lastDraw<75))return;
  lastDraw=now;
  let b=race.b;
  if(state==='run'){
    schedule();b=beatNow();
    const held=b<releaseBeat;
    if(!held){
      if(race.hold?.source===null)race.release(releaseBeat,null);
      race.advance(b);
      syncHold();
    }
    if(race.over)done();
    else{
      $('cue').textContent=held?String(Math.min(countLength,Math.ceil(releaseBeat-b)))
        :b<releaseBeat+.82?'GO!':'';
      if(timestamp()-lastFeedback>.38)$('feedback').textContent=race.hold?'Hold…':'';
    }
    if(held&&releaseBeat>-approach)b=releaseBeat;
  }
  drawTrack(course.ctx,course.w,course.h,images,race.players,now/1000);
  showLane(b);display();
}
$('sound').onclick=()=>{
  muted=!muted;updateMusic();
  $('sound').setAttribute('aria-pressed',String(!muted));
  $('sound').querySelector('span').textContent=muted?'Sound off':'Sound on';
  $('waves').setAttribute('opacity',muted?'0':'1');
  $('sound').blur();
};
$('pause').onclick=()=>{togglePause();$('pause').blur()};
$('resume').onclick=()=>{togglePause();$('resume').blur()};
function pressStart(){
  if(!isOn())return;
  if(!lobby.hidden){
    if(handheld)pressReady();
    return;
  }
  const launch=state==='idle'||state==='done';
  if(state!=='idle')lineUp();
  if(launch)begin();
  start.blur();
}
start.onclick=pressStart;
$('startPrompt').onclick=begin;
for(const el of [go,lane,$('beat'),$('snap')]){
  const hit=source=>press(el.id==='snap'?'snap':'beat',source);
  el.addEventListener('pointerdown',e=>{
    // A second thumb can land while the other is still down.
    if(e.button!==0||(el===lane&&race?.dual))return;
    e.preventDefault();
    el.setPointerCapture?.(e.pointerId);
    hit(e.pointerId);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    el.addEventListener(type,e=>releaseInput(e.pointerId));
  }
  el.addEventListener('contextmenu',e=>e.preventDefault());
  // A screen-reader activation is a single action, with no matching up event.
  el.addEventListener('click',e=>{if(e.detail===0&&el!==lane)hit('activate')});
}
const keys={Space:'beat',KeyD:'beat',KeyF:'beat',KeyJ:'snap',KeyK:'snap'};
window.addEventListener('keydown',e=>{
  if(!isOn()||shareBox.open||$('songBox').open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
  if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
  if(!lobby.hidden){
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)pressReady()}
    return;
  }
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON'&&!e.repeat&&(state==='idle'||state==='done')){
    e.preventDefault();pressStart();return;
  }
  if(keys[e.code]){e.preventDefault();if(!e.repeat)press(keys[e.code],e.code)}
  if(!e.repeat&&(e.code==='KeyP'||e.code==='Escape')){e.preventDefault();togglePause()}
});
window.addEventListener('keyup',e=>{if(keys[e.code])releaseInput(e.code)});
window.addEventListener('blur',()=>{if(state==='run'&&race.hold)togglePause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='run')togglePause()});
window.addEventListener('resize',size);
async function load(){
  await Promise.all(Object.keys(atlas).map(async name=>{
    const img=images[name]=new Image();img.src=atlas[name];await img.decode();
  }));
  selectors.forEach((sel,i)=>{
    for(const name of racers)sel.add(new Option(name,name));
    sel.value=i?'Ittisak':'Houfu';
    sel.onchange=()=>{if(sel.value===selectors[1-i].value){
      if(ghost){sel.value=race.players[i].name;return}
      selectors[1-i].value=race.players[i].name;
    }reset();sel.blur()};
  });
  for(const select of [$('level'),mode])select.onchange=()=>{reset();select.blur()};
  prepareLobby();size();ready=true;reset();
  document.body.dataset.ready='true';
}
load().catch(error=>{console.error(error);($('play')||$('continueHint')).textContent='Reload the file';$('details').textContent='Artwork unavailable.'});

