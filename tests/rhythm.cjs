// Run with node tests/rhythm.cjs. No browser, network, or audio device needed.
const assert=require('node:assert/strict');
const {Match,decodeReplay,levels,beats}=require('../art/beat/game.js');
const names=['Houfu','Sardaar'];
const noAI=()=>assert.fail('ghost races must not roll AI grades');
const allMiss=()=>.999,allPerfect=()=>0;

function play(race,taps){
  for(const [beat,pad] of taps)race.tap(beat,pad);
  race.advance(beats);
  assert(race.over);
  return race;
}
function identical(race){
  const [a,b]=race.players;
  assert.deepEqual({...a,name:b.name},b);
  assert.equal(race.result(),'tie');
}
function rematch(original,level,dual,taps){
  const code=original.replayCode();
  assert.match(code,/^[A-Za-z0-9_-]{1,1024}$/);
  assert.equal(original.replayCode(),code);
  const replay=decodeReplay(code,level,dual);
  assert(replay);
  assert.deepEqual(replay.events.slice(0,original.recording.length),original.recording);
  const race=new Match(names,level,noAI,dual,replay);
  for(const [beat,pad] of taps){
    race.advance(beat-.03);
    race.tap(beat,pad);
    identical(race);
  }
  race.advance(beats);
  identical(race);
  assert.equal(race.replayCode(),code);
  return replay;
}
for(const level of levels.keys())for(const dual of [false,true]){
  const race=new Match(names,level,allMiss,dual);
  assert.equal(race.replayCode(),'');
  const taps=race.chart.map(({at,pad})=>[at,pad]);
  assert.equal(taps.length,64);
  assert.equal(taps.some(t=>t[1]==='snap'),dual);
  play(race,taps);
  assert.equal(race.result(),'win');
  assert(race.players[0].bursts>0&&race.players[0].finished);
  assert.equal(race.players[0].perfect,race.next);
  identical(play(new Match(names,level,allPerfect,dual),taps));
  const fast=rematch(race,level,dual,taps);
  assert.equal(play(new Match(names,level,noAI,dual,fast),[]).result(),'loss');
  const idle=play(new Match(names,level,allPerfect,dual),[]);
  assert.equal(idle.result(),'loss');
  assert(idle.b<beats);
  const slow=rematch(idle,level,dual,[]);
  assert.equal(play(new Match(names,level,noAI,dual,slow),taps).result(),'win');

  // Two identical ticks can have different grades right at the 78 ms
  // boundary. Also include an early extra tap, ignored repeat, and a timeout.
  const mixed=[[-.07801/race.q,'beat'],[.15,'beat'],[.16,'beat'],
    [1+.07799/race.q,'beat'],[2+.07801/race.q,'snap'],[4,'beat']];
  const partial=play(new Match(names,level,allMiss,dual),mixed);
  assert.deepEqual(partial.recording.slice(0,5).map(e=>e.quality),
    ['good','early','perfect','good','miss']);
  assert.equal(partial.recording.length,65);
  rematch(partial,level,dual,mixed);

  // Rewinding the audio clock for the resume countdown must add no time.
  const paused=new Match(names,level,allMiss,dual);
  paused.tap(0);
  paused.advance(.5);
  const snapshot=JSON.stringify(paused);
  for(let beat=-1.5;beat<=.5;beat+=.125){
    paused.advance(beat);
    if(beat<.5)paused.tap(beat);
  }
  assert.equal(JSON.stringify(paused),snapshot);
  assert.equal(play(paused,taps.slice(1)).replayCode(),race.replayCode());

  // A sustained stream of off-beat presses still fits the bounded link.
  const rapid=[];
  for(let t=-.15/race.q;t<beats;t+=.08501/race.q)rapid.push([t,'beat']);
  rematch(play(new Match(names,level,allMiss,dual),rapid),level,dual,rapid);
}
const pads=new Match(names,2,allMiss,true);
const reasons=[];
pads.feedback=reason=>reasons.push(reason);
pads.tap(0,'snap');pads.tap(.01,'beat');pads.tap(1,'beat');pads.tap(2,'snap');
assert.deepEqual(reasons,['wrong','perfect','perfect']);
assert.equal(pads.players[0].miss,1);
// At the midpoint between a swung pair the late first note expires on the
// very tick of the next hit. Both events have to survive the round trip.
const pair=new Match(names,2,allMiss,true);
const index=pair.chart.findIndex((n,i,a)=>i>0&&n.at-a[i-1].at<.6);
const pickup=pair.chart[index],prev=pair.chart[index-1];
const between=[[(pickup.at+prev.at)/2+.00001,pickup.pad]];
play(pair,between);
assert.equal(pair.recording[index-1].tick,pair.recording[index].tick);
assert.equal(pair.recording[index-1].quality,'miss');
assert.equal(pair.recording[index].quality,'good');
rematch(pair,2,true,between);

const code=pair.replayCode();
for(const bad of [null,undefined,12,[],{},'', 'A', '___', '🍀', 'A'.repeat(1025),code+'=',
  code+'\n',code.slice(1),code.slice(0,-2),code.slice(0,9)+'!'+code.slice(10),
  code.slice(0,12)+(code[12]==='A'?'B':'A')+code.slice(13)])assert.equal(decodeReplay(bad,2,true),null);
for(const level of [-1,1,3,'2',2.1,NaN])assert.equal(decodeReplay(code,level,true),null);
for(const dual of [false,1,null,'true'])assert.equal(decodeReplay(code,2,dual),null);

// Deliberately give malformed streams valid checksums. The decoder must
// also enforce the chart, timing windows, canonical encoding and note count.
const bytes=Array.from(Buffer.from(code,'base64url')).slice(0,-2);
function pack(body){
  let a=0,b=0;
  for(const n of body){a=(a+n)%255;b=(b+a)%255}
  return Buffer.from([...body,a,b]).toString('base64url');
}
assert.equal(pack(bytes),code);
for(const broken of [
  [bytes[0],0,...bytes.slice(3)], // before the first legal press
  [bytes[0],255,255,...bytes.slice(3)], // well after the last note
  [bytes[0],bytes[1]|3,...bytes.slice(2)], // extra tap before note one
  [bytes[0],128,0,...bytes.slice(3)], // overlong varint
  [...bytes,0],bytes.slice(0,-1),bytes.slice(0,-2)
])assert.equal(decodeReplay(pack(broken),2,true),null);
console.log('Beat Sprint timing, AI, pads and replay checks passed');

// Equal streak and no speed cap. Verify the Perfect boundary and the two
// speed gains on the same input in the handheld and classic rules.
{
  function speedAt(ms) {
    const race = new Match(names,1,allMiss,true);
    race.tap(ms / (1000 * race.q), race.chart[0].pad);
    return race.players[0].speed;
  }
  assert.equal(speedAt(0),speedAt(78));
  assert(Math.abs(speedAt(78)/speedAt(79)-39/28)<1e-9);
  assert.equal(speedAt(170),0);
}
