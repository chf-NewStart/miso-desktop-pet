// Invitations are self-contained. The fragment is never sent to the web server.
const lobby=$('lobby'),roster=$('roster'),track=$('raceStage'),tips=$('tips'),level=$('level');
const shareBox=$('shareBox'),hero=[$('hero0'),$('hero1')];
let choosing=0,ghost=null,tiles=[],badInvite=false;
const label=()=>ghost?'Friend':'AI';
function inviteIn(){
  if(!location.hash)return;
  const match=/^#race=([0-6])([0-6])([012])([12])(?:\.([A-Za-z0-9_-]{1,1024}))?$/.exec(location.hash);
  if(!match||match[1]===match[2]){badInvite=true;return}
  const [,host,guest,tempo,style,code]=match;
  if(!racers.includes(names[host])||!racers.includes(names[guest])){
    badInvite=true;
    return;
  }
  if(code){
    ghost=decodeReplay(code,Number(tempo),style==='2');
    if(!ghost){badInvite=true;return}
  }
  level.value=tempo;mode.value=style==='2'?'two':'one';
  selectors[0].value=names[guest];selectors[1].value=names[host];
}
function openInvitation(){
  if(localSong)return;
  const played=state==='done'&&race.over;
  const base=location.protocol==='https:'?
    location.origin+location.pathname:'https://houfu72.com/miso-desktop-pet/';
  const code=played?race.replayCode():'';
  const players=selectors.map(s=>names.indexOf(s.value)).join('');
  const url=base+'#race='+players+level.value+(race.dual?'2':'1')+(code?'.'+code:'');
  $('shareTitle').textContent=played?'Challenge a friend':'Invite a friend';
  $('inviteText').textContent=played?'Your friend races a replay of your run as '+selectors[0].value+'. The link stores your timing and race settings.':'Share this matchup. Your friend picks a racer and faces '+selectors[0].value+' as an AI opponent. Finish a race to send your own run.';
  $('link').value=url;$('copyStatus').textContent='';
  $('share').hidden=typeof navigator.share!=='function';
  shareBox.showModal();
}
$('link').onclick=()=>$('link').select();
$('closeLink').onclick=()=>shareBox.close();
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('link').value);
    $('copyStatus').textContent='Link copied!';
  }catch{
    $('link').select();$('copyStatus').textContent='Select Copy to share the highlighted link.';
  }
};
$('share').onclick=async()=>{
  try{
    await navigator.share({title:'Beat Sprint',text:state==='done'?'Can you beat my run?':'Pick a racer and try Beat Sprint!',url:$('link').value});
  }catch(e){if(e.name!=='AbortError')$('copyStatus').textContent='Try Copy link instead.'}
};
$('challenge').onclick=$('invite').onclick=openInvitation;
const headCrop={
  Houfu:[66,0,188],Ittisak:[70,0,188],Nasser:[59,0,202],Husam:[71,0,178],
  Sardaar:[76,0,169],Miso:[139,28,165],Maple:[68,0,183]
};
function portrait(canvas,name){
  const c=canvas.getContext('2d'),[x,y,w]=headCrop[name];
  c.clearRect(0,0,canvas.width,canvas.height);
  c.drawImage(images[name],x,y,w,w,0,0,canvas.width,canvas.height);
}
function drawSelection(time){
  const frame=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.floor(time*.005)%16;
  hero.forEach((canvas,i)=>{
    const name=selectors[i].value,cat=name==='Miso',c=canvas.getContext('2d');
    const offset=cat?38:0;
    c.clearRect(0,0,600,500);
    c.drawImage(images[name],frame*320+offset,cat?8:0,cat?282:320,cat?235:256,-75,-3,750,612);
  });
}
function syncRoster(){
  cancelReady();
  const picks=selectors.map(s=>s.value);
  for(const [i,name] of picks.entries())$('name'+i).textContent=name;
  for(const i of [0,1])$('side'+i).setAttribute('aria-pressed',String(i===choosing));
  $('side1').disabled=!!ghost;
  lobby.dataset.edit=String(choosing);
  $('enemy').textContent=ghost?'Replay':'AI RIVAL';$('opponent').textContent=ghost?'FRIEND':'AI';
  $('swap').hidden=!ghost;
  $('songs').hidden=!!ghost;
  $('songs').disabled=false;
  $('songs').setAttribute('aria-pressed',String(!!localSong));
  $('invite').hidden=!!localSong;
  $('choose').textContent=ghost?'Beat your friend':choosing?'Choose your rival':'Choose your racer';
  $('play').textContent='Ready';
  $('play').setAttribute('aria-label',ghost?'Ready for replay':'Ready, line up racers');
  $('play').disabled=$('swap').disabled=$('invite').disabled=false;
  $('lobbyTip').textContent=localSong?'♫ '+localSong.map.name+' · '+localSong.bpm+' BPM':
    badInvite?'That matchup is unavailable. Pick two racers to play.':ghost?
    'Your friend’s recorded run as '+picks[1]+' is ready. Pick your racer to challenge it.':
    'Tap a large portrait to switch sides, then pick a racer from the grid.';
  for(const [i,button] of tiles.entries()){
    const side=picks.indexOf(racers[i]);
    if(side===-1)delete button.dataset.side;else button.dataset.side=String(side);
    button.dataset.tag=side===0?'YOU':ghost?'VS':'AI';
    button.setAttribute('aria-pressed',String(side===choosing));
    button.disabled=!!ghost&&side===1;
  }
  level.disabled=mode.disabled=selectors[1].disabled=!!ghost;
  if(lobby.hidden===false)drawSelection(performance.now());
}
function selectSide(i){
  if(!ready||ghost&&i===1)return;
  choosing=i;syncRoster();
}
function pick(name){
  if(!racers.includes(name))return;
  const other=selectors[1-choosing],active=selectors[choosing];
  if(ghost&&other.value===name)return;
  if(name===other.value)other.value=active.value;
  active.value=name;
  badInvite=false;reset();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    hero[choosing].animate([{opacity:.4,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:175});
}
function prepareLobby(){
  inviteIn();
  for(const name of names){
    if(!racers.includes(name)){
      const slot=document.createElement('button');
      slot.className='tile pending';
      slot.disabled=true;
      slot.title=name+' · Pending permission';
      slot.setAttribute('aria-label',slot.title);
      // A simple ponytail outline, independent of the private character art.
      slot.innerHTML=`<svg viewBox="0 0 100 90" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
        <path fill="#101327" d="M3 90Q4 76 31 72L35 66Q26 60 24 49Q17 49 17 39Q9 45 12 57Q2 52 4 39Q5 30 17 27C19 8 32 2 50 2Q82 1 84 32Q93 38 84 47L80 48Q76 60 67 66L72 72Q96 75 99 90Z"/>
        <g fill="#ffdb83"><path d="M42 37V33a9 9 0 0 1 18 0v4h-4v-4a5 5 0 0 0-10 0v4Z"/>
        <rect x="39" y="36" width="24" height="18" rx="4"/></g>
        <path fill="#292137" d="M50 46a3 3 0 1 1 2 0v4h-2Z"/>
      </svg><span><strong></strong>Pending<span class="permission"> permission</span></span>`;
      slot.querySelector('strong').textContent=name;
      roster.append(slot);
      continue;
    }
    const tile=document.createElement('button'),face=document.createElement('canvas'),tag=document.createElement('b');
    tile.className='tile';tile.setAttribute('aria-label',name);tile.title=tag.textContent=name;
    face.width=face.height=180;portrait(face,name);
    tile.append(face,tag);tile.onclick=()=>pick(name);roster.append(tile);tiles.push(tile);
  }
  const random=document.createElement('button');
  random.className='tile';random.innerHTML='<em>?</em><b>Random</b>';random.setAttribute('aria-label','Random racer');
  random.onclick=()=>{
    const pool=racers.filter(n=>!selectors.some(s=>s.value===n));
    pick(pool[Math.floor(Math.random()*pool.length)]);
  };
  roster.append(random);
  for(let i=0;i<4;i++){
    const empty=document.createElement('button');
    empty.className='tile locked';empty.disabled=true;empty.title='Future racer';
    empty.setAttribute('aria-label','Future racer');
    empty.innerHTML='<svg viewBox="0 0 100 90" aria-hidden="true"><path fill="#090f1e" d="M0 90Q1 76 29 72L34 65Q27 60 26 52Q15 52 18 37L21 35'+
      ['Q10 24 24 13L22 4L36 10Q60 -6 76 16L88 14L80 31','L13 8Q27 6 39 16Q51 11 60 16L84 5L79 33','Q12 31 16 22Q12 8 34 14Q42 -4 57 9Q71 1 76 17Q92 17 79 33','L14 25L26 26L23 10L40 13L54 4L69 15L81 12L79 32'][i]+
      'Q91 49 75 51Q72 61 66 65L73 72Q98 76 100 90Z"/></svg><strong>?</strong><b>Locked</b>';
    roster.append(empty);
  }
}
function showLobby(){
  lobby.hidden=false;track.hidden=tips.hidden=$('pause').hidden=true;
  choosing=0;reset();window.scrollTo(0,0);
}
function showTrack(){
  lobby.hidden=true;track.hidden=tips.hidden=$('pause').hidden=false;
  window.scrollTo(0,0);size();
}
for(const i of [0,1])$('side'+i).onclick=()=>selectSide(i);
window.addEventListener('hashchange',()=>{
  if(!ready)return;
  if(shareBox.open)shareBox.close();
  if($('songBox').open)$('songBox').close();
  if(localSong)setSong(null);
  ghost=null;badInvite=false;inviteIn();showLobby();
});
$('swap').onclick=()=>{
  ghost=null;choosing=0;
  if(location.protocol.startsWith('http'))history.replaceState(null,'',location.pathname);
  reset();
};
// Touch :active is inconsistent on iOS. Show contact on pointerdown, but
// only a completed click (or the keyboard shortcut) can confirm the roster.
const readyKey=$('play');
let readyTimer=null,readyClick=null;
function cancelReady(){
  clearTimeout(readyTimer);readyTimer=null;
  delete readyKey.dataset.down;
  try{readyClick?.stop()}catch{}
  readyClick=null;
}
readyKey.onpointerdown=e=>{
  if(e.button===0&&e.isPrimary)readyKey.dataset.down='';
};
readyKey.onpointercancel=readyKey.onpointerleave=readyKey.onpointerup=e=>{
  if(e.isPrimary&&readyTimer===null)delete readyKey.dataset.down;
};
function canConfirm(){
  return ready&&isOn()&&!document.hidden&&!lobby.hidden&&!shareBox.open&&!$('songBox').open;
}
function pressReady(){
  if(readyTimer!==null||!canConfirm())return;
  readyKey.dataset.down='';
  // Give even the quickest tap a visible bottom and a short spring back.
  readyTimer=setTimeout(()=>{
    delete readyKey.dataset.down;
    readyTimer=setTimeout(()=>{
      cancelReady();
      if(canConfirm())lineUp();
    },65);
  },96);
  if(!muted){
    try{readyClick=openAudio();readyClick?.pad('snap')}catch{}
  }
}
readyKey.onclick=pressReady;
powerKey.addEventListener('click',cancelReady);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelReady()});
$('back').onclick=showLobby;
