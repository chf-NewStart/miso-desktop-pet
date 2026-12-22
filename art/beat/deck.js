// The existing game owns settings, including replay locks and race resets.
// Each rocker mirrors one of those settings, with a detent for each value.
function installSelector(input, caption, labels) {
  input.hidden=true;
  const assembly=document.createElement('div');
  assembly.className='rocker '+input.id+'-rocker';
  assembly.setAttribute('role','group');
  const legend=document.createElement('span');
  const strip=document.createElement('div');
  assembly.append(legend,strip);
  input.before(assembly);
  const switches=labels.map((name,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.innerText=name;
    button.onclick=()=>{
      if(!ready||input.disabled||i===input.selectedIndex)return;
      input.selectedIndex=i;
      input.dispatchEvent(new Event('change'));
      button.blur();
    };
    strip.appendChild(button);
    return button;
  });
  function sync(){
    assembly.setAttribute('aria-label',input.getAttribute('aria-label'));
    legend.textContent=input===level?(localSong?'AI':caption)+' · '+(localSong?.bpm??levels[input.selectedIndex].bpm)+' BPM':caption;
    switches.forEach((button,i)=>{
      button.setAttribute('aria-label',input.options[i].textContent);
      button.disabled=input.disabled||!ready;
      button.setAttribute('aria-pressed',String(input.selectedIndex===i));
    });
  }
  new MutationObserver(sync).observe(input,{attributes:true,attributeFilter:['disabled']});
  input.addEventListener('change',sync);
  sync();
  return sync;
}
const syncPads=installSelector(mode,'Pads',['2','1']);
const syncTempo=installSelector(level,'Speed',['Easy','Normal','Hard']);
// The roster and track share one physical display. Keep both pads mounted
// throughout the race, even when either hand can play a single-pad chart.
const glass=track.querySelector('.glass'),backKey=$('back');
glass.append(lobby);
// Remove the text nodes as well. A zero-size text label would still
// occupy a second grid row and push the note above the key's centre.
for(const [id,label] of [['songs','Music'],['invite','Invite a friend']]){
  const key=$(id);
  key.replaceChildren(key.querySelector('svg'));
  key.setAttribute('aria-label',label);
  key.setAttribute('aria-haspopup','dialog');
  tips.append(key);
}
const pickerActions=lobby.querySelector('.actions'),playing=$('selectedSong');
for(const dir of [-1,1]){
  const arrow=document.createElement('button');
  arrow.className='rosterArrow';
  arrow.setAttribute('aria-label',dir<0?'Previous racer':'Next racer');
  arrow.innerHTML='<svg viewBox="0 0 28 18" aria-hidden="true"><path fill="currentColor" d="M0 9 9 0h5L7 7h20v4H7l7 7H9Z"/></svg>';
  arrow.onclick=()=>moveSelection(dir);
  if(dir<0)pickerActions.prepend(arrow);else pickerActions.append(arrow);
}
pads.append($('pause'));
function moveSelection(direction){
  if(!canConfirm()||readyTimer!==null)return;
  const other=selectors[1-choosing].value;
  const available=racers.filter(name=>name!==other);
  const pos=available.indexOf(selectors[choosing].value);
  pick(available[(pos+direction+available.length)%available.length]);
}
for(const [id,dir] of [['beat',-1],['snap',1]]){
  $(id).addEventListener('pointerdown',e=>{if(e.button===0)moveSelection(dir)});
  $(id).addEventListener('click',e=>{if(e.detail===0)moveSelection(dir)});
}
backKey.onclick=()=>{if(lobby.hidden)showLobby();else if(canConfirm()&&!ghost)selectSide(1-choosing)};
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||!canConfirm()||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
  const dir={ArrowLeft:-1,KeyD:-1,KeyF:-1,ArrowRight:1,KeyJ:1,KeyK:1}[e.code];
  if(dir){
    e.preventDefault();
    if(!e.repeat){
      const button=$(dir<0?'beat':'snap');
      button.classList.add('pressed');clearTimeout(button.release);
      button.release=setTimeout(()=>button.classList.remove('pressed'),100);
      moveSelection(dir);
    }
  }else if(!ghost&&(e.code==='ArrowUp'||e.code==='ArrowDown')){
    e.preventDefault();if(!e.repeat)selectSide(1-choosing);
  }else if(e.code==='Enter'&&e.target.tagName!=='BUTTON'){
    e.preventDefault();if(!e.repeat)pressReady();
  }
});
function songLabel(){
  $('songs').title=localSong?.map.name||'Music';
  playing.hidden=!localSong;
  playing.textContent=localSong?'♫ '+localSong.map.name:'';
}
songBox.addEventListener('close',songLabel);
const baseSyncRoster=syncRoster;
syncRoster=()=>{
  baseSyncRoster();syncPads();syncTempo();
  const picking=!lobby.hidden;
  track.hidden=tips.hidden=$('pause').hidden=false;
  track.setAttribute('aria-label',picking?'Choose racers':'Rhythm race');
  track.classList.toggle('selecting',picking);
  $('songs').hidden=false;
  $('songs').disabled=!!ghost;
  songLabel();
  $('controls').classList.add('dual');
  pads.hidden=false;go.hidden=true;
  pads.setAttribute('aria-label',picking?'Racer selection':'Drum pads');
  backKey.disabled=picking&&!!ghost;
  backKey.setAttribute('aria-label',picking?'Switch between you and the AI':'Racers');
  start.setAttribute('aria-label',picking?'Continue to the starting line':'Start race');
  $('beat').setAttribute('aria-label',picking?'Previous racer':'Left pad, circle');
  $('snap').setAttribute('aria-label',picking?'Next racer':race.dual?'Right pad, diamond':'Right pad, same beat');
  if(!picking)scoreDisplay(0);
  if(picking){
    $('beat').disabled=$('snap').disabled=false;
    $('choose').textContent=ghost?'Beat your friend':choosing?'Choose rival':'Choose racer';
    scoreDisplay(racers.indexOf(selectors[choosing].value)+1);
    $('charge').querySelectorAll('i').forEach(el=>el.classList.remove('lit'));
  }
};
// Stepped game volume never changes device volume. A tap cycles the knob,
// and dragging or arrow keys choose a position without wrapping.
const volumeKnob=$('sound');
volumeKnob.title='Game volume · tap or drag';
volumeKnob.removeAttribute('aria-pressed');
volumeKnob.innerHTML='<span></span><i aria-hidden="true"></i>';
function setVolume(step) {
  soundStep=Math.max(0,Math.min(3,step));
  muted=soundStep===0;
  volumeKnob.querySelector('span').textContent='VOL '+(soundStep||'OFF');
  volumeKnob.setAttribute('aria-label','Game volume, '+(soundStep?soundStep+' of 3':'off')+'. Tap to change');
  volumeKnob.style.setProperty('--knob-angle',(-120+80*soundStep)+'deg');
  updateMusic();
}
let grip;
volumeKnob.addEventListener('pointerdown',event=>{
  if(grip||event.button!==0)return;
  volumeKnob.setPointerCapture(event.pointerId);
  grip={id:event.pointerId,x:event.clientX,y:event.clientY,step:soundStep,moved:false};
});
volumeKnob.addEventListener('pointermove',event=>{
  if(!grip||grip.id!==event.pointerId)return;
  const d=(event.clientX-grip.x)+(grip.y-event.clientY);
  if(Math.abs(d)>8)grip.moved=true;
  if(grip.moved)setVolume(grip.step+Math.round(d/16));
});
volumeKnob.addEventListener('pointerup',event=>{
  if(grip?.id!==event.pointerId)return;
  if(!grip.moved)setVolume((soundStep+1)%4);
  grip=null;
});
function releaseDial(event){
  if (grip?.id===event.pointerId)grip=null;
}
volumeKnob.onlostpointercapture=releaseDial;
volumeKnob.onpointercancel=releaseDial;
volumeKnob.onclick=e=>{if(e.detail===0)setVolume((soundStep+1)%4);volumeKnob.blur()};
volumeKnob.onkeydown=e=>{
  const step={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
  if(step){e.preventDefault();setVolume(soundStep+step)}
};
setVolume(soundStep);
