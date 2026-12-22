// node tests/countdown.cjs — run the game's actual animation loop without a browser.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const source=['game.js','player.js','lobby.js']
  .map(file=>readFileSync(join(__dirname,'../art/beat',file),'utf8')).join('\n');
const settle=()=>new Promise(resolve=>setImmediate(resolve));

async function test(scenario){
  let now=1000,frame,contexts=0,tiles=[];
  const width=375,beat=60000/138,goAt=105+4*beat,firstNote=goAt+4*beat;
  class AudioContext {
    constructor(){contexts++}
    currentTime=0;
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
    add(){},append(){},blur(){},focus(){},addEventListener(type,fn){this[type]=fn},setAttribute(key,value){this[key]=value},
    querySelector(){return this.span??={}},
    getBoundingClientRect(){return {width,height:200}},getContext(){return canvas}
  });
  const $=id=>nodes[id]??=element();
  const sandbox=vm.createContext({
    document:{body:element(),createElement:element,getElementById:$,addEventListener(){}},
    window:{AudioContext,scrollTo(){},addEventListener(){}},location:{hash:''},
    performance:{now:()=>now},requestAnimationFrame(fn){frame=fn},
    Image:class {async decode(){}},Option:class {},atlas:{},devicePixelRatio:2,
    matchMedia:()=>({matches:true}),console,drawTrack(){},setTimeout(){},clearTimeout(){},
    createMusic:()=>({mute(){},stop(){},schedule(){},hit(){},pad(){}})
  });
  const run=code=>vm.runInContext(code,sandbox);
  $('mode').value='two';
  $('level').value='2';
  run(source);
  await settle();
  assert.equal(sandbox.document.body.dataset.ready,'true');
  assert.equal($('name0').textContent,'Houfu');
  assert.equal($('name1').textContent,'Ittisak');
  const matchup=scenario==='frozen'?'Houfu,Sardaar':'Houfu,Ittisak';
  if(scenario==='frozen'){
    $('side1').onclick();
    run("pick('Sardaar')");
  }
  if(scenario==='muted')$('sound').onclick();
  const tap=(pad='beat')=>$(pad).pointerdown({button:0,preventDefault(){}});
  function checkMatchup(){
    assert.equal(run('race.players.map(p=>p.name).join()'),matchup);
    assert.ok(run('race.dual && race.level.bpm===138'));
    assert.equal(run('muted'),scenario==='muted');
  }
  function tick(){
    now+=50;
    tiles=[];
    const next=frame;
    frame=null;
    next(now);
    return $('cue').textContent;
  }
  async function countdown(button){
    // Never await an event handler. Safari may leave audio.resume() pending forever.
    assert.ok(!$(button).hidden&&!$(button).disabled,button+' is available');
    $(button).onclick();
    await settle();
    checkMatchup();
    assert.equal($('start')['aria-label'],'Restart race');
    const start=now,cues=new Set();
    while(now-start+50<goAt){
      cues.add(tick());
      assert.equal(tiles.length,0,'no tiles before GO');
    }
    tap();
    assert.equal(run('race.recording.length'),0,'ignore count-in taps');
    assert.deepEqual([...cues],['4','3','2','1'],scenario+' '+button);
    assert.equal(tick(),'GO!');
    assert.ok(tiles[0]>.95*width,'first tile enters on the right');
    const entry=tiles[0];
    while(now-start<firstNote)tick();
    assert.ok(tiles[0]<entry && Math.abs(tiles[0]-.18*width)<6,'first tile reaches the ring after four beats');
    assert.ok(!$('beat').disabled&&!$('snap').disabled,'both pads are available to score');
    tap();
    assert.equal(run('race.players[0].perfect'),1);
    assert.equal(run('state'),'run');
    assert.ok(run('race.b>0'));
  }
  await countdown('play');
  $('pause').onclick();
  const paused=run('race.b');
  for(let i=0;i<40;i++)tick();
  assert.equal(run('state'),'paused');
  assert.equal(run('race.b'),paused);
  $('resume').onclick();
  await settle();
  const resumeCues=new Set();
  for(let i=0;i<18;i++)resumeCues.add(tick());
  assert.deepEqual([...resumeCues],['2','1']);
  assert.equal(run('race.b'),paused,'hold position during the two-beat count-in');
  for(let i=0;i<20;i++)tick();
  assert.ok(run('race.b')>paused);
  for(let i=0;i<600&&run('state')!=='done';i++)tick();
  assert.equal(run('state'),'done');
  assert.equal($('resume').textContent,'Race again');
  assert.ok(!$('result').hidden&&!$('resume').hidden);
  $('resume').onclick();
  await settle();
  assert.equal(run('state'),'idle');
  assert.ok($('lobby').hidden&&!$('raceStage').hidden&&$('result').hidden);
  assert.equal($('start')['aria-label'],'Start race');
  checkMatchup();
  const waitingBeat=run('race.b');
  // Wait past the first scoring opportunity and try both pads before Start.
  for(let i=0;i<90;i++){
    if(i===20)tap();
    if(i===40)tap('snap');
    assert.equal(tick(),'','no countdown until Start race');
    assert.equal(tiles.length,0,'no tile previews while waiting');
    assert.equal(run('state'),'idle');
    assert.ok(!$('start').hidden&&!$('start').disabled);
  }
  assert.equal(run('race.b'),waitingBeat);
  assert.ok(run('race.players.every(p=>p.progress===0 && p.perfect===0)'));
  assert.equal(run('race.recording.length'),0);
  await countdown('start');
  await countdown('start'); // the same physical key restarts a run in progress
  assert.equal(contexts===0,scenario==='muted','only muted games skip audio setup');
  console.log('PASS countdown, pause/resume, replay and restart with '+scenario+' audio');
}
(async()=>{for(const scenario of ['muted','frozen','pending'])await test(scenario)})()
  .catch(error=>{console.error(error);process.exitCode=1});
