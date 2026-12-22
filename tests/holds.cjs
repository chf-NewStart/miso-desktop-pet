// Run with node tests/holds.cjs. All times are synthetic.
const assert=require('node:assert/strict');
const {Match,songSection,beats}=require('../art/beat/game.js');
const names=['Houfu','Ittisak'],first=4;
const times=Array.from({length:beats+12},(_,i)=>.25+i*.5);
const map={times,pads:times.map((_,i)=>i%2?'beat':'snap'),holds:times.map(()=>0)};
map.holds[first]=1.2;
map.holds[first+beats-2]=4;
const section=songSection(map,first,-40);
const match=dual=>new Match(names,1,()=>0,dual,null,section);

for(const dual of [false,true]){
  const race=match(dual),[p,ai]=race.players;
  const [head,a,b,next]=race.chart,pad=dual?'snap':'beat';
  assert.equal(race.chart.length,beats);
  assert.equal(head.pad,pad);
  assert.equal(head.end,section.notes[0].end);
  assert.equal(a.heldBy,0);
  assert.equal(b.heldBy,0);
  assert(next.heldBy==null);
  assert(head.end>=b.at&&(next.at-head.end)*race.q>=.14);
  race.tap(0,pad,'thumb');
  assert(race.hold);
  assert.equal(p.perfect,1,'score the head without prepaying the tail');
  race.tap(.4,'beat','other');
  race.release(.5,'other');
  race.advance(1);
  assert(race.hold,'an unrelated finger must not break the hold');
  assert.equal(p.perfect,2);
  assert.equal(p.streak,2);
  race.advance(head.end+.02);
  assert.equal(race.hold,null,'finish automatically without requiring an exact release');
  assert.equal(p.perfect,3);
  race.release(head.end+.1,'thumb');
  race.tap(next.at,next.pad,'thumb');
  assert.equal(p.streak,4);
  assert.equal(p.bursts,1);
  assert.equal(p.speed,ai.speed);
  assert.equal(p.progress,ai.progress);
  assert.equal(p.miss,0);

  const good=match(dual);
  good.tap(.2,pad,'key'); // 100 ms late
  good.advance(head.end+.02);
  assert.equal(good.players[0].good,3);
  assert.equal(good.players[0].perfect,0);

  const grace=match(dual);
  grace.tap(0,pad,'thumb');
  grace.release(head.end-.08/grace.q,'thumb');
  grace.advance(head.end+.02);
  assert.equal(grace.hold,null);
  assert.equal(grace.players[0].streak,3,'allow a slight lift at the end of the tail');

  const dropped=match(dual);
  dropped.tap(0,pad,'thumb');
  dropped.release(.4,'thumb');
  assert.equal(dropped.hold,null);
  assert.equal(dropped.players[0].streak,0);
  dropped.advance(head.end+.02);
  assert.equal(dropped.players[0].perfect,1,'released tails give no free beats');
  dropped.tap(next.at,next.pad,'thumb');
  assert.equal(dropped.players[0].streak,1,'the next tap remains playable');
}

const wrong=match(true);
wrong.tap(0,'beat','left');
assert.equal(wrong.hold,null);
assert.equal(wrong.players[0].miss,1);
wrong.tap(1,'snap','right');
wrong.tap(2,'snap','right');
assert.equal(wrong.players[0].perfect,0,'no tapping through a missed hold');
assert.equal(wrong.players[0].miss,1,'a missed hold costs only one miss');
wrong.tap(3,wrong.chart[3].pad,'right');
assert.equal(wrong.players[0].streak,1);
for(const note of section.notes)if(note.end!=null)
  assert(note.end<beats&&note.end>note.at,'a tail must fit in the selected excerpt');
for(const note of songSection(map,first+1).notes.slice(0,2))
  assert(note.heldBy==null,'a section beginning mid-hold has no dangling continuation');

const duration=times[first+beats-1]+.12;
const clipped=songSection({...map,buffer:{duration}},first,40);
const tail=clipped.notes.at(-2);
assert(tail.end>=tail.at);
assert(clipped.first+tail.end*clipped.q<=duration+1e-8);

// Exercise varying gaps, adjacent detections and a long final sound.
const varying=times.map((_,i)=>i*.5+Math.sin(i)*.12);
const dense=songSection({...map,times:varying,holds:times.map(()=>.96)},first,60);
let until=-Infinity;
dense.notes.forEach((n,i)=>{
  assert(Math.abs(dense.first+n.at*dense.q-varying[first+i]-.06)<1e-8);
  if(n.heldBy!=null){
    const owner=dense.notes[n.heldBy];
    assert(n.heldBy<i&&owner.end>=n.at);
    return;
  }
  assert((n.at-until)*dense.q>=.14,'leave space for the next tap');
  if(n.end!=null)until=n.end;
});
assert(Number.isFinite(until));
assert(until<beats);

for(const song of [null,songSection({times,pads:map.pads})]){
  const race=new Match(names,1,()=>0,true,null,song);
  assert(race.chart.every(n=>n.end==null&&n.heldBy==null));
}
console.log('Imported hold timing, ownership, scoring and excerpt checks passed');
