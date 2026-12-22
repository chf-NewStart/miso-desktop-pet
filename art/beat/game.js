'use strict';
const levels=[
  {bpm:108, perfect:.31, good:.71},
  {bpm:120, perfect:.54, good:.86},
  {bpm:138, perfect:.77, good:.96}
];
const beats=64, charge=4, burstTime=2.4;
// Each pair is a downbeat and its swung pickup, matching the music's .55 subdivision.
// Every bar has four scoring chances, including bars with a rest and a quick pair.
function chart(level,dual){
  const bars=[
    'B-B-S-S-', 'B-S-B-S-', 'B-B-S-B-', 'S-B-S-S-',
    'B-S-B-S-', 'B-B-S-S-', 'B-S-S-B-', 'S-B-S-B-',
    'B-B-S-S-', 'B-S-B-B-', 'S-S-B-S-', 'B-S-S-B-',
    'B-S-B-S-', 'B-B-S-B-', 'S-B-S-S-', 'B-S-B-B-'
  ];
  if(dual && level>=1){
    bars[3]='B-S-BS--';bars[7]='S-B-SB--';bars[9]='BB--S-B-';
    bars[11]='S-B-SS--';bars[14]='BS--B-S-';
  }
  if(dual && level===2){
    bars[2]='B--SB-S-';bars[5]='SB--BS--';bars[6]='B-S--BS-';
    bars[8]='B--SS-B-';bars[10]='SS--B-S-';bars[12]='BS--SB--';
    bars[13]='B--SB-B-';bars[15]='B-SB--B-';
  }
  const notes=[];
  [...bars.join('')].forEach((symbol,i)=>{
    if(symbol==='-')return;
    notes.push({at:Math.floor(i/2)+(i%2?.55:0),pad:dual&&symbol==='S'?'snap':'beat'});
  });
  return notes;
}
function runner(name){
  return {name,progress:0,speed:0,boost:0,phase:0,streak:0,finished:false,hit:0,
    perfect:0,good:0,miss:0,best:0,bursts:0,energy:0};
}
function grade(p,quality){
  if(quality==='early'){
    p.streak=0;p.energy=0;p.speed*=.76;
    return false;
  }
  p[quality]++;
  if(quality==='miss'){
    p.streak=0;p.energy=0;p.speed*=.48;
    return false;
  }
  p.hit=1;
  p.streak++;
  p.best=Math.max(p.best,p.streak);
  p.speed=Math.min(1.4,p.speed+(quality==='perfect'?.39:.28)*(1+Math.min(8,p.streak)*.035));
  if(++p.energy>=charge){
    p.energy=0;p.boost=1;p.bursts++;
    return true;
  }
  return false;
}
function noteWindow(notes,i,side,q){
  const near=notes[i+side];
  return near?Math.min(.16,Math.abs(near.at-notes[i].at)*q*.5):.16;
}
// Store the grade actually applied on each physics tick. Rounding raw taps
// to ticks and judging them again would change hits on the window boundaries.
const replayGrades=['perfect','good','miss','early'];
const replayHeader=(level,dual)=>0x10+level+(dual?4:0);
function replayChecksum(bytes){
  // Fletcher-16 catches damaged or truncated links. This is an offline game,
  // so the result of a race is never treated as a verified score.
  let a=0,b=0;
  for(const byte of bytes){a=(a+byte)%255;b=(b+a)%255}
  return [a,b];
}
function replayBase64(bytes){
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function encodeReplay(events,level,dual){
  const bytes=[replayHeader(level,dual)];
  let previous=-120;
  for(const {tick,quality} of events){
    // Two grade bits, five bits of elapsed time, one extension bit.
    const value=(tick-previous)*4+replayGrades.indexOf(quality);
    if(value<128)bytes.push(value);
    else bytes.push(128|(value&127),value>>7);
    previous=tick;
  }
  return replayBase64(bytes.concat(replayChecksum(bytes)));
}
function decodeReplay(code,level,dual=false){
  if(!Number.isInteger(level)||!levels[level]||typeof dual!=='boolean'||
     typeof code!=='string'||code.length>1024||code.length%4===1||!/^[\w-]+$/.test(code))return null;
  const bytes=Array.from(atob(code.replace(/-/g,'+').replace(/_/g,'/')),ch=>ch.charCodeAt(0));
  if(bytes.length<beats+3||bytes[0]!==replayHeader(level,dual)||replayBase64(bytes)!==code)return null;
  const [a,b]=bytes.splice(-2),[x,y]=replayChecksum(bytes);
  if(a!==x||b!==y)return null;
  const notes=chart(level,dual),q=60/levels[level].bpm,events=[];
  // A sampled press can lag the clock by .015 beats. Allow two ticks
  // either side of a window, including a miss followed by a same-tick hit.
  const epsilon=2*q/120;
  let tick=-120,next=0,lastTap=-120;
  for(let i=1;i<bytes.length;i++){
    if(next>=notes.length)return null;
    let value=bytes[i];
    if(value&128){
      if(!bytes[++i])return null;
      value=(value&127)+(bytes[i]<<7);
    }
    tick+=value>>2;
    const quality=replayGrades[value&3],offset=(tick/120-notes[next].at)*q;
    const left=noteWindow(notes,next,-1,q),right=noteWindow(notes,next,1,q);
    if(offset>right+q/120+1e-9)return null;
    if(quality==='early'){
      if(!next||offset>=-left+epsilon)return null;
    }else{
      if(offset< -left-epsilon)return null;
      if(quality==='perfect'&&Math.abs(offset)>.078+epsilon)return null;
      if(quality==='good'&&Math.abs(offset)<.078-epsilon)return null;
      if(quality==='miss'&&!dual&&offset<right-epsilon)return null;
      next++;
    }
    if(quality!=='miss'||offset<right-epsilon){
      if((tick-lastTap)*q/120<.085-3*q/120)return null;
      lastTap=tick;
    }
    events.push({tick,quality});
  }
  return next===notes.length?{level,dual,events}:null;
}
// The course runs in beat units. Only the distance scale uses the average
// interval. Each target retains its own timestamp, even across tempo changes.
function songSection(map,index=0,shift=0){
  const times=map.times.slice(index,index+beats);
  const q=(times.at(-1)-times[0])/(times.length-1);
  const first=times[0]+shift/1000;
  const notes=times.map((t,i)=>({at:(t-times[0])/q,pad:map.pads[index+i]}));
  // Keep one scoring opportunity per beat for both racers. During a
  // sustained sound, one press covers the ticks inside its coloured tail.
  const limit=Math.min(notes.length-.04,((map.buffer?.duration??Infinity)-first)/q);
  for(let i=0;i<notes.length;i++){
    const seconds=map.holds?.[index+i];
    if(!(seconds>0))continue;
    const owner=i,head=notes[i];
    let end=Math.min(limit,head.at+Math.min(2.4,seconds)/q);
    let j=i+1;
    while(j<notes.length&&notes[j].at<=end+1e-8)j++;
    if(j<notes.length)end=Math.min(end,notes[j].at-.19/q);
    if((end-head.at)*q<.40)continue;
    head.end=end;
    while(i+1<j&&notes[i+1].at<=end+1e-8){
      const next=notes[++i];
      next.heldBy=owner;next.pad=head.pad;
    }
  }
  return {map,index,shift,q,bpm:Math.round(60/q),first,notes};
}
class Match {
  constructor(names,level,random=Math.random,dual=false,replay=null,song=null){
    this.players=names.map(runner);
    this.song=song;
    this.level=levels[level];this.q=song?song.q:60/this.level.bpm;
    this.dual=dual;
    this.chart=song?song.notes.map(n=>({...n,pad:dual?n.pad:'beat'})):chart(level,dual);
    this.hold=null;
    this.next=0;this.aiBeat=0;this.tick=-540;this.b=-4.5;this.over=false;this.lastPress=-100;
    this.notes=Array(this.chart.length).fill('');
    this.recording=[];
    this.ghost=!song&&replay?.level===level&&replay.dual===dual?replay.events:null;
    this.ai=this.ghost?null:this.chart.map(()=>{
      const r=random();return r<this.level.perfect?'perfect':r<this.level.good?'good':'miss';
    });
    this.feedback=()=>{};
  }
  judge(quality,offset=0,reason=quality){
    this.recording.push({tick:this.tick,quality});
    if(quality!=='early')this.notes[this.next++]=quality;
    const boosted=grade(this.players[0],quality);
    this.feedback(reason,offset,boosted);
  }
  window(side){
    return noteWindow(this.chart,this.next,side,this.q);
  }
  replayCode(){
    if(!this.over||this.song)return '';
    const events=this.recording.slice();
    // The rival may have crossed the finish early. During a longer rematch,
    // any unattended notes expire just as they would for a live player.
    for(let i=this.next;i<this.chart.length;i++){
      const at=this.chart[i].at,right=noteWindow(this.chart,i,1,this.q);
      let tick=Math.floor((at+right/this.q)*120);
      while((tick/120-at)*this.q<=right)tick++;
      events.push({tick,quality:'miss'});
    }
    return encodeReplay(events,levels.indexOf(this.level),this.dual);
  }
  advance(beat){
    if(this.over||beat<=this.b)return;
    // Race clock in 1/120-beat steps. A note is scored *after* travelling to
    // that instant, so equal hits at the same time give both racers equal distance.
    const target=Math.floor(beat*120+1e-7);
    const delta=1/120,dt=delta*this.q;
    while(this.tick<target&&!this.over){
      this.b=++this.tick/120;
      for(const p of this.players){
        p.hit=Math.max(0,p.hit-dt*4.5);
        p.boost=Math.max(0,p.boost-dt/burstTime);
        p.speed*=Math.exp(-delta*.50);
        const pace=p.speed*(p.boost>0?1.29:1);
        p.phase+=dt*pace;
        p.progress=Math.min(1,p.progress+pace*delta*.016*(beats/this.chart.length));
        if(p.progress>=1)p.finished=true;
      }
      this.over=this.players.some(p=>p.finished)||this.b>=this.chart.length;
      if(this.over)break;
      if(this.ghost){
        while(this.ghost[this.aiBeat]?.tick===this.tick)grade(this.players[1],this.ghost[this.aiBeat++].quality);
      }else if(this.b>=this.chart[this.aiBeat]?.at)grade(this.players[1],this.ai[this.aiBeat++]);
      while(this.next<this.chart.length){
        const note=this.chart[this.next];
        if(note.heldBy!=null){
          if(this.b<note.at)break;
          if(this.hold?.index===note.heldBy)this.judge(this.hold.quality,0,'sustain');
          else this.notes[this.next++]='miss'; // one dropped hold costs one combo
        }else if((this.b-note.at)*this.q>this.window(1))this.judge('miss');
        else break;
      }
      if(this.hold&&this.b>=this.hold.end){
        this.hold=null;
        this.feedback('held',0,false);
      }
    }
  }
  release(beat,source='tap'){
    if(!this.hold||source!==this.hold.source||!Number.isFinite(beat))return;
    this.advance(beat);
    if(!this.hold||this.over)return;
    // A thumb can lift slightly before the final edge leaves the ring.
    if((this.hold.end-beat)*this.q<=.09)return;
    this.hold=null;
    grade(this.players[0],'early');
    this.feedback('dropped',0,false);
  }
  tap(beat,pad='beat',source='tap'){
    if(!Number.isFinite(beat))return;
    this.advance(beat);
    if(this.over||this.hold||this.next>=this.chart.length||beat<-.16/this.q||beat<this.b-.015)return;
    if((beat-this.lastPress)*this.q<.085)return;
    this.lastPress=beat;
    // At a tightly spaced pair, a hit closer to the second note belongs to it.
    if((beat-this.chart[this.next].at)*this.q>this.window(1))this.judge('miss');
    if(this.next>=this.chart.length||this.chart[this.next].heldBy!=null)return;
    const note=this.chart[this.next],offset=(beat-note.at)*this.q;
    if(offset < -this.window(-1)){
      this.judge('early',offset);
      return;
    }
    if(this.dual&&pad!==note.pad){this.judge('miss',offset,'wrong');return}
    const quality=Math.abs(offset)<=.078?'perfect':'good';
    if(note.end!=null)this.hold={index:this.next,end:note.end,pad,source,quality};
    this.judge(quality,offset);
  }
  result(){
    const d=this.players[0].progress-this.players[1].progress;
    return Math.abs(d)<.0001?'tie':d>0?'win':'loss';
  }
}
if(typeof module!=='undefined'&&module.exports)module.exports={Match,decodeReplay,chart,levels,beats,songSection};
