// Run with node tests/detect.cjs. All audio below is synthesized in memory.
'use strict';
const assert=require('node:assert/strict');
const {detectSong}=require('../art/beat/detect.js');
let seed=803;
function noise(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/2147483648-1;
}
function track(rate,sections,start=.593){
  const times=[],pads=[],intervals=[];
  let time=start;
  for(const [bpm,count] of sections){
    for(let i=0;i<count;i++){
      pads.push(i%2?'snap':'beat');
      times.push(time);intervals.push(60/bpm);
      time+=60/bpm;
    }
  }
  const pcm=new Float32Array(Math.ceil(rate*(time+1.3)));
  return {times,pads,intervals,pcm,rate};
}
function check(song,expectedBpm,channels=[song.pcm]){
  const {bpm,times,pads}=detectSong(channels,song.rate);
  assert.equal(bpm,expectedBpm);
  assert.equal(times.length,song.times.length);
  assert.equal(pads.length,times.length);
  times.forEach((time,i)=>{
    assert(Math.abs(time-song.times[i])<.018,`beat ${i} at ${time}, wanted ${song.times[i]}`);
  });
  return pads;
}
for(const bpm of [75,90,119,135,158,180]){
  const song=track(22050,[[bpm,80]],1.737);
  // An isolated pickup or tail click should not start or extend the run.
  if(bpm===135){
    song.pcm[10]=.1;
    song.pcm[song.pcm.length-10]=.1;
  }
  song.times.forEach((time,i)=>{
    // A quieter offbeat should not double the tempo. Three unplayed beats
    // should still have a place on the grid, without losing phase.
    if(i>=33&&i<=35)return;
    song.pcm[Math.round(song.rate*time)]=.8;
    song.pcm[Math.round(song.rate*(time+song.intervals[i]/2))]=.16;
  });
  check(song,bpm);
}
for(const rate of [22050,44100]){
  const song=track(rate,[[135,96],[75,24]]);
  song.times.forEach((time,i)=>{
    const gain=i<12?.16:i<48?.75:.35;
    const hit=Math.round(time*rate),hat=Math.round((time+.5*song.intervals[i])*rate);
    for(let j=0;j<rate*.2;j++){
      const t=j/rate;
      const drum=i%2?noise()*Math.exp(-24*t):Math.sin(2*Math.PI*73*t)*Math.exp(-15*t);
      song.pcm[hit+j]+=gain*drum;
      song.pcm[hat+j]+=gain*.17*noise()*Math.exp(-90*t);
    }
  });
  // Stereo polarity inversion must not silence the drums.
  const pads=check(song,135,[song.pcm,song.pcm.map(x=>-x)]);
  assert.deepEqual(pads,song.pads);
}
const rate=22050;
for(const samples of [
  new Float32Array(rate/2),
  new Float32Array(rate*10),
  Float32Array.from({length:rate*16},noise),
  Float32Array.from({length:rate*12},(_,i)=>.4*Math.sin(2*Math.PI*56*i/rate))
])assert.throws(()=>detectSong([samples],rate),/steady beat/);
console.log('Auto beat detection passed');

// A race uses the real intervals, including a tempo change in the selected
// section. The opponent level and pad count never retime the audio.
const {Match,songSection}=require('../art/beat/game.js');
const map=track(8000,[[135,48],[75,48]]);
for(const count of [16,64]){
  const section=songSection(map,map.times.length-count,-40);
  for(const dual of [true,false])for(const level of [0,1,2]){
    const race=new Match(['Houfu','Ittisak'],level,()=>1,dual,null,section);
    assert.equal(race.chart.length,count);
    race.chart.forEach(({at,pad},i)=>{
      const sample=map.times[section.index+i]-.04;
      assert(Math.abs(section.first+race.q*at-sample)<1e-8);
      assert.equal(pad,dual?map.pads[section.index+i]:'beat');
      if(!race.over)race.tap(at,pad);
    });
    race.advance(count);
    assert(race.over);
    assert.equal(race.players[0].miss,0);
    assert.equal(race.players[0].good,0);
    assert(race.players[0].perfect>10);
    assert.equal(race.replayCode(),'');
  }
}
console.log('Custom tempo, excerpt, short clip and pad checks passed');
