// Keep the whole detector inside this function so it can run in a Web Worker.
// Sample positions refer to the original file, including any silence up front.
function detectSong(channels,sampleRate){
  'use strict';
  const unusable=()=>{throw Error('No steady beat found. Try a song with a clearer rhythm.')};
  const length=channels?.[0]?.length;
  if(!length||!Number.isFinite(sampleRate)||sampleRate<8000||length<sampleRate*3||
     channels.some(ch=>ch.length!==length))unusable();

  // Five millisecond frames. Measure channels independently so antiphase
  // stereo and hard-panned drums survive. No FFT or extra PCM buffer needed.
  const hz=200, hop=sampleRate/hz, n=Math.ceil(length/hop);
  const frames=()=>new Float32Array(n);
  const bass=frames(),full=frames(),bright=frames();
  const lo=1-Math.exp(-2*Math.PI*190/sampleRate);
  const hi=1-Math.exp(-2*Math.PI*2400/sampleRate);
  for(const samples of channels){
    let low=0,mid=0,i=0;
    for(let f=0;f<n;f++){
      const end=Math.min(length,Math.floor((f+1)*hop));
      let b=0,m=0,h=0;
      for(;i<end;i++){
        const x=samples[i];
        low+=lo*(x-low);
        mid+=hi*(x-mid);
        b+=low*low;m+=x*x;h+=(x-mid)*(x-mid);
      }
      bass[f]+=b;full[f]+=m;bright[f]+=h;
    }
  }
  // Detect new attacks, not loud sustained notes. A local peak reference
  // keeps quieter verses playable without giving every hi-hat equal weight.
  function attacks(band){
    for(let f=n-1;f>=0;f--){
      let prev=0;
      for(let i=Math.max(0,f-6);i<f;i++)prev=Math.max(prev,band[i]);
      band[f]=Math.max(0,Math.sqrt(band[f])-1.14*Math.sqrt(prev));
    }
  }
  attacks(bass);attacks(full);attacks(bright);
  const strength=frames(),peaks=[];
  for(let f=0;f<n;f++)strength[f]=.6*full[f]+.65*bass[f]+.7*bright[f];
  const floor=.0001*Math.sqrt(hop*channels.length);
  for(let f=0;f<n;f++){
    const s=strength[f];
    if(!(s>floor))continue;
    let peak=true;
    for(let j=Math.max(0,f-10);j<=Math.min(n-1,f+10);j++){
      if(strength[j]>s||(j<f&&strength[j]===s)){peak=false;break}
    }
    if(!peak)continue;
    let ref=s;
    for(let j=Math.max(0,f-hz);j<=Math.min(n-1,f+hz);j++)ref=Math.max(ref,strength[j]);
    if(s<.12*ref)continue;
    peaks.push({f,w:s/ref});
  }
  if(peaks.length<6)unusable();

  // Each overlapping window votes for a pulse period using onset pairs
  // one to four beats apart. Multiple lags bridge missing kicks and rests.
  const min=62,max=174,step=2*hz,radius=5*hz;
  const windows=[],kernel=[];
  for(let i=-7;i<=7;i++)kernel.push(Math.exp(-i*i/12));
  for(let center=0,left=0;center<n;center+=step){
    while(left<peaks.length&&peaks[left].f<center-radius)left++;
    const hist=new Float32Array(4*max+kernel.length),scores=new Float32Array(max+1);
    let energy=0;
    for(let i=left;i<peaks.length&&peaks[i].f<center+radius;i++){
      const p=peaks[i];
      energy+=p.w*p.w;
      for(let j=i+1;j<peaks.length&&peaks[j].f<center+radius;j++){
        const q=peaks[j],lag=q.f-p.f;
        if(lag>4*max+7)break;
        for(let k=0;k<kernel.length;k++)hist[lag+k-7]+=p.w*q.w*kernel[k];
      }
    }
    let best=0,total=0;
    for(let p=min;p<=max;p++){
      const match=hist[p]+.7*hist[2*p]+.5*hist[3*p]+.4*hist[4*p];
      // A mild pop-tempo preference only breaks ties between octaves.
      const score=match/(Math.max(4,energy)*2.6)*(1-.17*Math.abs(Math.log(p/100)));
      scores[p]=score;
      total+=score;
      best=Math.max(score,best);
    }
    windows.push({scores,clear:best>.24&&best>2.1*total/(max-min+1)});
  }
  if(!windows.some(w=>w.clear))unusable();

  // Follow the most consistent sequence of local tempos. A brief fill
  // should not change the clock but a sustained halftime outro should.
  let previous=new Float32Array(max+1);
  for(const win of windows){
    const next=new Float32Array(max+1);
    win.from=new Uint8Array(max+1);
    for(let p=min;p<=max;p++){
      let best=-Infinity;
      for(let q=min;q<=max;q++){
        const score=previous[q]-Math.min(.85,.055*Math.abs(p-q));
        if(score>best){best=score;win.from[p]=q}
      }
      next[p]=best+win.scores[p];
    }
    previous=next;
  }
  let period=previous.indexOf(Math.max(...previous));
  for(let i=windows.length-1;i>=0;i--){
    windows[i].period=period;period=windows[i].from[period];
  }

  // Find one continuous beat grid. Reward attacks, penalise stretching a
  // beat, and allow a change near either side of a window boundary.
  const pulse=frames();
  for(const {f,w} of peaks){
    for(let i=Math.max(0,f-9);i<=Math.min(f+9,n-1);i++){
      const value=w*Math.exp(-((i-f)**2)/24);
      pulse[i]=Math.max(pulse[i],value);
    }
  }
  const path=frames(),back=new Uint8Array(n);
  let end=0;
  for(let w=0;w<windows.length;w++){
    const p=windows[w].period,a=windows[w-1]?.period||p,b=windows[w+1]?.period||p;
    const cost=new Float32Array(max+20);
    const first=Math.floor(Math.min(p,a,b)*.9),last=Math.ceil(Math.max(p,a,b)*1.1);
    for(let d=first;d<=last;d++)cost[d]=Math.min(32*(1-d/p)**2,
      .28+32*(1-d/a)**2,.28+32*(1-d/b)**2);
    const start=w?step*w-step/2:0;
    const stop=w===windows.length-1?n:w*step+step/2;
    for(let i=start;i<stop;i++){
      let score=0;
      for(let d=first;d<=last&&d<=i;d++){
        const candidate=path[i-d]-cost[d];
        if(candidate>score){score=candidate;back[i]=d}
      }
      path[i]=score+pulse[i];
      if(path[i]>path[end])end=i;
    }
  }
  // Ignore isolated noises outside the rhythmic passage. Keep interior
  // rests so the beat continues through a fill or a missing kick.
  const grid=[];
  for(let i=end;;i-=back[i]){
    grid.push(i);
    if(!back[i])break;
  }
  function trim(){
    while(grid.length>=6){
      const last=grid.length-1;
      if(pulse[grid[last]]>.1&&(pulse[grid[last-1]]>.1||pulse[grid[last-2]]>.1))break;
      grid.pop();
    }
  }
  trim();grid.reverse();trim();
  if(grid.length<6)unusable();
  const times=[],pads=[];
  for(const i of grid){
    // Revisit even faint attacks that could not set the tempo themselves.
    // A quiet snare behind a bass line still belongs on the bright pad.
    let high=0,low=0;
    for(let j=Math.max(0,i-5);j<=Math.min(n-1,i+5);j++){
      high=Math.max(high,bright[j]);low=Math.max(low,bass[j]);
    }
    times.push(i/hz);pads.push(high>.52*low?'snap':'beat');
  }
  const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
  const median=gaps[Math.floor(gaps.length/2)];
  const typical=gaps.filter(g=>Math.abs(g-median)<median*.05);
  const bpm=Math.round(60*typical.length/typical.reduce((sum,g)=>sum+g,0));
  return {bpm,times,pads};
}
if(typeof module!=='undefined'&&module.exports)module.exports={detectSong};
