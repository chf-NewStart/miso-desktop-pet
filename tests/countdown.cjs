// node tests/countdown.cjs — run the game's actual animation loop without a browser.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const source=['game.js','power.js','player.js','lobby.js','recording.js','song.js']
  .map(file=>readFileSync(join(__dirname,'../art/beat',file),'utf8')).join('\n');
const settle=()=>new Promise(resolve=>setImmediate(resolve));

// Check automation on the actual song bus as well as calls from the game.
// The metronome can mask a dip if we only inspect the combined output.
function checkSongGain(){
  const gains=[],starts=[];
  const ctx={
    currentTime:0,sampleRate:8000,
    createPeriodicWave(){},
    createBuffer(_,size){return {getChannelData:()=>new Float32Array(size)}},
    createGain(){
      const events=[];
      gains.push(events);
      return {connect(){},gain:{
        setValueAtTime(v,t){events.push(['set',v,t])},
        linearRampToValueAtTime(v,t){events.push(['ramp',v,t])}
      }};
    },
    createBufferSource(){return {connect(){},start(...args){starts.push(args)}}}
  };
  const create=vm.runInNewContext(readFileSync(join(__dirname,'../art/beat/beat-audio.js'),'utf8')+'\ncreateMusic');
  for(const offset of [.23,-1.76,-3.98]){
    starts.length=gains.length=0;
    create(ctx).playRace({duration:50},0,offset,2,.5);
    assert.equal(starts.length,offset>=0?1:2,'only fill missing audio before file time zero');
    const [when,from]=starts.at(-1);
    assert.ok(Math.abs(from-when-offset)<1e-7,'the original song stays aligned');
    const bus=gains[1];
    assert.equal(bus.filter(e=>e[0]==='ramp').length,1,'a single volume lift');
    assert.ok(bus[0][1]>0&&bus[0][1]<.4);
    assert.ok(bus.slice(0,-1).every(e=>e[1]===bus[0][1]),'stay quiet until the lift');
    assert.deepEqual(bus.at(-1),['ramp',1,2]);
  }
}

async function test(scenario,customIndex=null){
  let now=1000,frame,contexts=0,tiles=[];
  let power=scenario==='remembered'?'on':null;
  let audioAttempts=0;
  const scheduled=[],intros=[],starts=[];
  const chimes=[],powerTimers=[],pressTimers=new Set(),clicks=[],durations={boot:900,shutdown:1100};
  const localStorage={
    getItem(key){
      if(scenario==='muted')throw Error('Storage blocked');
      assert.equal(key,'beat-sprint:power');return power;
    },
    setItem(key,value){
      if(scenario==='muted')throw Error('Storage blocked');
      assert.equal(key,'beat-sprint:power');power=value;
    }
  };
  const custom=customIndex!==null,silent=scenario==='muted'||scenario==='blocked'||scenario==='pending';
  const width=375,beat=60000/(custom?135:138),goAt=105+4*beat,firstNote=goAt+4*beat;
  class AudioContext {
    constructor(){
      audioAttempts++;
      if(scenario==='blocked')throw Error('Audio blocked');
      contexts++;
    }
    get currentTime(){return this.state==='running'&&scenario!=='frozen'?now/1000:0}
    state=scenario==='pending'?'suspended':'running';
    resume(){return scenario==='pending'?new Promise(()=>{}):Promise.resolve()}
  }
  // Each dual-pad tile is painted at a translated origin on the lane.
  const canvas={
    translate(x){tiles.push(x)},setTransform(){},clearRect(){},drawImage(){},
    fillRect(){},beginPath(){},arc(){},fill(){},stroke(){},moveTo(){},lineTo(){},
    save(){},restore(){},rotate(){},roundRect(){}
  };
  const nodes={};
  const element=()=>({
    hidden:false,dataset:{},children:[],classList:{toggle(){},add(){},remove(){}},style:{},
    add(){},append(){},animate(){},blur(){},focus(){},addEventListener(type,fn){this[type]=fn},setAttribute(key,value){this[key]=value},
    showModal(){this.open=true},close(){this.open=false;this.onclose?.()},
    querySelector(){return this.span??={}},
    getBoundingClientRect(){return {width,height:200}},getContext(){return canvas}
  });
  const pocket=scenario==='handheld';
  const $=id=>pocket&&id==='play'?null:(nodes[id]??=element());
  const key=$(pocket?'start':'play');
  const sandbox=vm.createContext({
    document:{body:element(),createElement:element,getElementById:$,addEventListener(){}},
    window:{AudioContext,scrollTo(){},addEventListener(type,fn){this[type]=fn},
      OfflineAudioContext:class {async decodeAudioData(){return {sampleRate:32000,duration:42,numberOfChannels:1,getChannelData(){return []}}}}},
    location:{hash:''},
    detectSong:()=>({times:Array.from({length:93},(_,i)=>.59+i*60/135),pads:Array.from({length:93},(_,i)=>i%2?'snap':'beat')}),
    performance:{now:()=>now},requestAnimationFrame(fn){frame=fn},
    Image:class {async decode(){}},Option:class {},devicePixelRatio:2,
    atlas:Object.fromEntries(['Houfu','Ittisak','Husam','Sardaar','Miso','Maple'].map(name=>[name,name])),
    localStorage,matchMedia:()=>({matches:scenario==='muted'}),console,drawTrack(){},
    setTimeout(fn,delay){
      const timer={fn,delay};
      if(Object.values(durations).includes(delay))powerTimers.push(timer);
      else if(delay===96||delay===65)pressTimers.add(timer);
      return timer;
    },
    clearTimeout(timer){pressTimers.delete(timer)},
    createMusic:()=>({
      mute(value){this.muted=value},
      boot(){chimes.push({name:'boot',sound:this})},
      shutdown(){chimes.push({name:'shutdown',sound:this})},
      stop(){this.stopped=true},
      schedule(n,when,q){scheduled.push({n,when,q,queuedAt:now})},
      intro(n,when,q){intros.push({n,when,q,queuedAt:now})},
      playRace(buffer,when,offset,goAt,q){starts.push({buffer,when,offset,goAt,q,queuedAt:now,transport:this})},
      hit(){},pad(name){clicks.push({name,sound:this})}
    })
  });
  const run=code=>vm.runInContext(code,sandbox);
  $('mode').value='two';
  $('powerArt').clientWidth=320;
  $('powerArt').clientHeight=300;
  $('level').value='2';
  $('level').options=[{},{},{}];
  $('startPrompt').hidden=true;
  run(source);
  await settle();
  assert.equal(sandbox.document.body.dataset.ready,'true');
  const phase=()=>sandbox.document.body.dataset.console;
  if(phase()==='off'){
    assert.equal(frame,undefined,'no display animation while powered off');
    assert.equal($('powerArt').hidden,true);
    assert.equal($('powerScreen').onclick,undefined,'the dark screen cannot turn on the console');
  }
  assert.equal(audioAttempts,0,'loading the page is silent');
  assert.equal(chimes.length,0);
  async function changePower(button,target){
    const before=chimes.length,turningOn=target==='on';
    const transition=turningOn?'boot':'shutdown',duration=durations[transition];
    $(button).onclick();
    await settle();
    assert.equal(phase(),transition);
    assert.ok($('controls').inert);
    assert.ok($('powerKey').disabled&&!$('powerArt').hidden);
    assert.equal(powerTimers.length,1,transition+' does not wait for audio');
    for(const ms of [0,150,300,550,duration-1])frame(now+ms);
    assert.equal($('powerArt').width,82);
    if(scenario!=='muted')assert.equal(power,target);
    if(scenario==='running'){
      assert.equal(chimes.length,before+1,'the chime begins in the power gesture');
      $('sound').onclick();
      assert.equal(chimes[before].sound.muted,true,'volume changes reach the active chime');
      $('sound').onclick();
    }
    // Taps during either transition must never wake or power down the console.
    $('powerKey').onclick();
    assert.equal(phase(),transition);
    assert.equal(powerTimers.length,1,'no additional power transitions queued');
    const timer=powerTimers.shift();
    assert.equal(timer.delay,duration);
    now+=duration;
    timer.fn();
    await settle();
    assert.equal(phase(),target);
    assert.equal($('powerArt').hidden,true);
    if(!turningOn){
      const last=frame;frame=null;last(now);
      assert.equal(frame,null,'the display stops drawing after shutdown');
    }
    assert.equal($('controls').inert,!turningOn);
    assert.ok(!$('powerKey').disabled);
    if(scenario!=='muted')assert.equal(power,target);
    if(scenario==='muted'||scenario==='blocked')assert.equal(chimes.length,before);
    else if(scenario==='pending')assert.ok(chimes.length<=before+1);
    else assert.equal(chimes.length,before+1,'one chime per '+transition);
    for(const {name,sound} of chimes.slice(before)){
      assert.equal(name,transition,'play the correct power cue');
      assert.equal(sound.muted,false);
      assert.ok(sound.stopped,'release the '+transition+' sound at the end of its animation');
    }
  }
  if(scenario==='remembered')assert.equal(phase(),'on','previously powered on');
  else{
    assert.equal(phase(),'off');
    key.onclick();
    assert.ok(!$('lobby').hidden,'cannot race with power off');
    if(scenario==='muted')$('sound').onclick();
    await changePower('powerKey','on');
    assert.equal(audioAttempts,scenario==='muted'?0:1);
  }
  const bootCount=chimes.length;
  if(custom){
    $('songs').onclick();
    $('songFile').files=[{size:32000,name:'local.wav',async arrayBuffer(){return new ArrayBuffer(1)}}];
    await $('songFile').onchange();
    assert.equal($('songBpm').textContent,'135 BPM');
    assert.equal(run('draftSong.index'),8,'keep a continuous recording under the count and approach');
    $('songStart').value=String(customIndex);
    $('songStart').oninput();
    $('later').onclick();
    $('applySong').onclick();
    assert.ok($('invite').hidden);
    assert.equal($('level').options[2].textContent,'Hard · 135 BPM');
    assert.equal(run('race.song.shift'),20);
  }
  assert.equal($('name0').textContent,'Houfu');
  assert.equal($('name1').textContent,'Ittisak');
  assert.equal(run("racers.includes('Nasser')"),false);
  assert.equal(run("names.indexOf('Sardaar')"),4,'preserve existing racer IDs');
  run("pick('Nasser')");
  assert.equal($('name0').textContent,'Houfu');
  for(const code of ['2012','1212']){
    sandbox.location.hash='#race='+code;
    run('inviteIn()');
    assert.ok(run('badInvite && !ghost'));
    assert.equal($('player').value,'Houfu');
    assert.equal($('rival').value,'Ittisak');
  }
  sandbox.location.hash='';
  run('badInvite=false');
  const matchup=scenario==='frozen'?'Houfu,Sardaar':'Houfu,Ittisak';
  if(scenario==='frozen'){
    $('side1').onclick();
    run("pick('Sardaar')");
  }
  const tap=(pad='beat')=>$(pad).pointerdown({button:0,preventDefault(){}});
  const space=()=>sandbox.window.keydown({code:'Space',target:{tagName:'BODY'},preventDefault(){}});
  function checkMatchup(){
    assert.equal(run('race.players.map(p=>p.name).join()'),matchup);
    assert.ok(run('race.dual && race.level.bpm===138'));
    assert.equal(run('muted'),scenario==='muted');
  }
  function tick(elapsed=50){
    now+=elapsed;
    tiles=[];
    const next=frame;
    frame=null;
    next(now);
    return $('cue').textContent;
  }
  async function checkLineup(){
    await settle();
    assert.equal(run('state'),'idle');
    assert.ok($('lobby').hidden&&!$('raceStage').hidden&&$('result').hidden);
    assert.equal($('start')['aria-label'],'Start race');
    checkMatchup();
    const waitingBeat=run('race.b');
    // Wait past the first scoring opportunity and try both pads and Space.
    for(let i=0;i<90;i++){
      if(i===20)tap();
      if(i===40)tap('snap');
      if(i===60)space();
      assert.equal(tick(),'','no countdown until Start race');
      assert.equal(tiles.length,0,'no tile previews while waiting');
      assert.equal(run('state'),'idle');
      assert.ok(!$('startPrompt').hidden&&!$('start').hidden&&!$('start').disabled);
    }
    assert.equal(run('race.b'),waitingBeat);
    assert.ok(run('race.players.every(p=>p.progress===0 && p.perfect===0)'));
    assert.equal(run('race.recording.length'),0);
  }
  async function countdown(key='start'){
    const notesBefore=scheduled.length,introsBefore=intros.length,startsBefore=starts.length;
    // Never await an event handler. Safari may leave audio.resume() pending forever.
    $(key).onclick();
    await settle();
    if(pocket)assert.ok($('invite').disabled&&!$('invite').hidden,'share key stays in place while racing');
    checkMatchup();
    assert.ok($('startPrompt').hidden);
    const start=now,cues=new Set();
    while(now-start+50<goAt){
      cues.add(tick());
      assert.equal(tiles.length,0,'no tiles before GO');
    }
    tap();
    assert.equal(run('race.recording.length'),0,'ignore count-in taps');
    assert.deepEqual([...cues],['4','3','2','1'],scenario);
    assert.equal(tick(),'GO!');
    assert.ok(tiles[0]>.95*width,'first tile enters on the right');
    const entry=tiles[0];
    while(now-start+50<firstNote)tick();
    tick(firstNote+5-(now-start));
    assert.ok(tiles[0]<entry && Math.abs(tiles[0]-.18*width)<6,'first tile reaches the ring after four beats');
    // Inspect the actual calls, including replays. The transport must never
    // restart when the quiet count-in gives way to the moving tiles.
    const notes=scheduled.slice(notesBefore),intro=intros.slice(introsBefore);
    assert.equal(starts.length-startsBefore,custom&&!silent?1:0,'one file start per audible imported race');
    if(silent){
      assert.equal(notes.length+intro.length,0);
    }else if(scenario!=='frozen'){
      const checkTime=(event,ms)=>{
        assert.ok(event,'missing audio at '+ms+' ms');
        assert.ok(event.queuedAt<=event.when*1000+.001,'schedule before playback is due');
        assert.ok(Math.abs(event.when*1000-start-ms)<.001,'audio and tiles share the race clock');
        assert.ok(Math.abs(event.q*1000-beat)<.001);
      };
      const count=notes.filter(e=>e.n<0);
      assert.deepEqual(count.map(e=>e.n),[-4,-3,-2,-1],'no second count-in at GO');
      count.forEach(e=>checkTime(e,goAt+e.n*beat));
      if(custom){
        const file=starts.at(-1);
        assert.equal(file.buffer,run('race.song.map.buffer'));
        checkTime(file,goAt-4*beat);
        assert.ok(Math.abs(file.goAt*1000-start-goAt)<.001,'full volume when the first tile enters');
        assert.equal(file.offset<0,.61+customIndex*beat/1000<8*beat/1000,'early clips need signed time before the first sample');
        assert.ok(Math.abs(file.offset+8*beat/1000-(.61+customIndex*beat/1000))<1e-6,'first hit maps to selected sample');
      }else{
        assert.deepEqual(intro.map(e=>e.n),[-8,-7,-6,-5,-4,-3,-2,-1],'four quiet beats then four full beats');
        intro.forEach(e=>checkTime(e,firstNote+e.n*beat));
        checkTime(notes.find(e=>e.n===0),firstNote);
      }
    }
    assert.ok(!$('beat').disabled&&!$('snap').disabled,'both pads are available to score');
    tap();
    assert.equal(run('race.players[0].perfect'),1);
    assert.equal(run('state'),'run');
    assert.ok(run('race.b>0'));
  }
  assert.ok(!key.hidden&&!key.disabled);
  if(pocket)assert.equal($('invite')['aria-label'],'Invite a friend');
  if(scenario==='remembered')assert.equal(contexts,0,'saved power-on skips audio setup');
  const finger={button:0,isPrimary:true};
  key.onpointerdown(finger);
  assert.ok('down' in key.dataset,'touch sinks the key immediately');
  key.onpointercancel(finger);
  assert.ok(!('down' in key.dataset)&&!$('lobby').hidden&&!pressTimers.size,'cancel leaves roster open');
  assert.equal(clicks.length,0);
  if(scenario==='running'){
    key.onclick();
    assert.equal(pressTimers.size,1);
    $('side1').onclick();
    assert.equal(pressTimers.size,0,'changing selection cancels a pending confirmation');
    assert.ok(clicks.pop().sound.stopped);
  }
  if(scenario==='muted')space();
  else{
    key.onpointerdown(finger);
    key.onpointerup(finger);
    key.onclick();
  }
  assert.ok('down' in key.dataset&&!$('lobby').hidden,'fast taps and Space show key travel');
  key.onclick();
  function pressPhase(delay){
    assert.equal(pressTimers.size,1,'exactly one pending Ready transition');
    const [timer]=pressTimers;
    assert.equal(timer.delay,delay);
    pressTimers.delete(timer);
    now+=delay;
    timer.fn();
  }
  pressPhase(96);
  assert.ok(!('down' in key.dataset)&&!$('lobby').hidden,'show the key rising before switching screens');
  key.onclick();
  pressPhase(65);
  assert.equal(pressTimers.size,0);
  assert.equal(clicks.length,scenario==='muted'||scenario==='blocked'?0:1);
  if(clicks.length)assert.ok(clicks[0].name==='snap'&&clicks[0].sound.stopped,'one bounded click');
  await checkLineup();
  assert.equal(scheduled.length+intros.length+starts.length,0,'no count-in or race music before Start');
  await countdown(scenario==='frozen'?'startPrompt':'start');
  if(scenario==='running'||scenario==='remembered')assert.ok(scheduled.length>0,'race music starts');
  $('pause').onclick();
  const paused=run('race.b');
  if(custom&&!silent)assert.ok(starts[0].transport.stopped);
  for(let i=0;i<40;i++)tick();
  assert.equal(run('state'),'paused');
  assert.equal(run('race.b'),paused);
  const resumedAt=now;
  $('resume').onclick();
  await settle();
  const resumeCues=new Set();
  for(let i=0;i<18;i++)resumeCues.add(tick());
  assert.deepEqual([...resumeCues],['2','1']);
  assert.equal(run('race.b'),paused,'hold position during the two-beat count-in');
  for(let i=0;i<20;i++)tick();
  assert.ok(run('race.b')>paused);
  if(custom&&!silent){
    assert.equal(starts.length,2);
    assert.ok(Math.abs(starts[1].when*1000-resumedAt-90-2*beat)<.001,'resume only after the two-beat count-in');
    const aligned=()=>{
      const {when,offset}=starts.at(-1);
      assert.ok(Math.abs((when-offset)-run('origin-race.song.first'))<1e-6);
    };
    aligned();
    $('sound').onclick();
    assert.ok(starts[1].transport.stopped);
    for(let i=0;i<11;i++)tick();
    $('sound').onclick();
    assert.equal(starts.length,3);
    aligned();
  }
  for(let i=0;i<600&&run('state')!=='done';i++)tick();
  assert.equal(run('state'),'done');
  if(pocket){
    assert.ok($('challenge').hidden&&!$('invite').disabled&&!$('invite').hidden);
    assert.equal($('invite')['aria-label'],'Challenge a friend');
  }
  if(custom){
    assert.ok($('challenge').hidden);
    assert.equal(run('race.replayCode()'),'');
    if(!silent)assert.ok(starts.at(-1).transport.stopped);
  }
  assert.ok(!$('result').hidden&&$('resume').hidden);
  assert.ok(!$('startPrompt').hidden&&$('startPrompt').disabled);
  assert.equal($('promptVerb').textContent,'to replay');
  assert.equal($('start')['aria-label'],'Replay race');
  tick(1000);tap();space();
  assert.equal(run('state'),'done','stray pad presses do not replay');
  // The physical red key goes directly to a clean countdown.
  await countdown();
  for(const state of ['run','paused']){
    if(state==='paused')$('pause').onclick();
    assert.equal(run('state'),state);
    assert.ok(!$('start').hidden&&!$('start').disabled);
    $('start').onclick();
    await checkLineup();
    await countdown();
  }
  assert.equal(chimes.length,bootCount,'new races never play power cues');
  await changePower('powerKey','off');
  assert.equal(run('state'),'paused');
  await changePower('powerKey','on');
  if(custom){
    assert.equal(intros.length,0);
    assert.ok(scheduled.every(e=>e.n<0),'no built-in score during imported playback');
    assert.equal(new Set(starts.map(s=>s.transport)).size,starts.length,'one file start per transport');
    if(silent)assert.equal(starts.length,0,'no file playback while muted or blocked');
  }
  assert.equal(contexts,scenario==='muted'||scenario==='blocked'?0:1,'reuse the audio context');
  console.log('PASS boot, Ready press, lineup, countdown, pause/resume, replay, restart and shutdown with '+scenario+' audio'+(custom?' at selection '+customIndex:''));
}
(async()=>{
  checkSongGain();
  for(const scenario of ['running','remembered','muted','frozen','pending','blocked','handheld'])await test(scenario);
  await test('custom',10);
  await test('custom',4);
  for(const scenario of ['custom','muted','blocked'])await test(scenario,0);
})()
  .catch(error=>{console.error(error);process.exitCode=1});
