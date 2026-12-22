// File bytes, decoded PCM and beat maps live only in this page. Invitations
// and the offline cache never receive a file, its name or its timestamps.
const songBox=$('songBox'),songFile=$('songFile'),songStart=$('songStart');
const lights=Array.from({length:8},()=>{
  const light=document.createElement('i');
  $('songLights').append(light);
  return light;
});
let draftSong=null,preview=null,previewTimer,loadTicket=0;
const songTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function setSong(section){
  localSong=section;
  level.setAttribute('aria-label',section?'AI difficulty':'AI difficulty and music tempo');
  ['Easy','Normal','Hard'].forEach((name,i)=>{
    level.options[i].textContent=name+' · '+(section?.bpm??levels[i].bpm)+' BPM';
  });
  badInvite=false;
}
function stopPreview(){
  clearTimeout(previewTimer);
  if(preview)preview.stop();
  preview=null;
  $('previewSong').textContent='▶ Preview';
  lights.forEach(el=>el.classList.remove('lit'));
}
function renderSong(){
  stopPreview();
  const s=draftSong;
  $('songKind').textContent=s?'AUTO · '+s.notes.length+' HITS':'BUILT-IN';
  $('songBpm').textContent=(s?.bpm??levels[Number(level.value)].bpm)+' BPM';
  $('songName').textContent=s?s.map.name:'Meadow Hop';
  $('songAdjust').hidden=$('songActions').hidden=!s;
  $('restoreSong').hidden=!localSong&&!s;
  $('pickSong').classList.toggle('primary',!s);
  $('songStatus').textContent=s?(muted?'Sound is off. Turn up the console volume to hear a preview.':
    'Preview plays eight clicks on the detected beat. Use − or + to adjust the timing.'):
    'Choose a song or a screen recording with sound. Beat Sprint finds the beat automatically.';
  $('previewSong').disabled=muted;
  lights.forEach((el,i)=>el.dataset.pad=s?s.notes[i].pad:(i%4<2?'beat':'snap'));
  if(!s)return;
  songStart.max=String(Math.max(0,s.map.times.length-beats));
  songStart.value=String(s.index);
  songStart.disabled=songStart.max==='0';
  const time=songTime(s.first)+'.'+(Math.floor(s.first*10)%10);
  $('songTime').textContent=time+' / '+songTime(s.map.buffer.duration);
  songStart.setAttribute('aria-valuetext',time);
  $('songShift').textContent='Timing '+(s.shift>0?'+':'')+s.shift+' ms';
  $('earlier').disabled=s.shift<=-200||s.first<.02;
  $('later').disabled=s.shift>=200;
}
$('songs').onclick=()=>{
  if(!ready||!isOn()||ghost||lobby.hidden)return;
  draftSong=localSong;
  renderSong();
  songBox.showModal();
};
$('songClose').onclick=()=>songBox.close();
songBox.onclose=()=>{
  ++loadTicket;
  stopPreview();
  draftSong=null;
  songFile.value='';
  $('songName').textContent='';
  $('pickSong').disabled=false;
};
$('pickSong').onclick=()=>{stopPreview();songFile.value='';songFile.click()};
// Check duration before expanding compressed audio into PCM. Some containers
// have no usable duration until they have actually been decoded.
function mediaDuration(file){
  if(!window.Audio)return Promise.resolve(0);
  return new Promise(resolve=>{
    const probe=new Audio(),url=URL.createObjectURL(file);
    const timeout=setTimeout(finish,3500);
    function finish(){
      const duration=probe.duration;
      clearTimeout(timeout);
      probe.onloadedmetadata=probe.onerror=null;
      probe.removeAttribute('src');
      probe.load();
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(duration)?duration:0);
    }
    probe.preload='metadata';
    probe.onloadedmetadata=probe.onerror=finish;
    probe.src=url;
  });
}
async function decodeSong(source,current){
  // Keep memory use low on long songs. If the offline decoder fails, try the
  // playback context at the device sample rate. Decoding consumes its input.
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  const Audio=window.AudioContext||window.webkitAudioContext;
  const bytes=await readMediaBytes(source);
  if(!current())return;
  if(Offline){
    try{return await new Offline(2,1,32000).decodeAudioData(bytes)}
    catch{/* Try the device decoder below. */}
  }
  if(!current())return;
  if(!context||context.state==='closed')context=new Audio({latencyHint:'interactive'});
  return context.decodeAudioData(bytes.byteLength?bytes:await readMediaBytes(source));
}
songFile.onchange=async()=>{
  const file=songFile.files[0];
  if(!file||!songBox.open)return;
  const ticket=++loadTicket;
  const current=()=>songBox.open&&ticket===loadTicket;
  $('songActions').hidden=$('songAdjust').hidden=$('restoreSong').hidden=true;
  $('pickSong').disabled=true;
  const video=file.type?.startsWith('video/')||/\.(mp4|mov|m4v)$/i.test(file.name);
  $('songStatus').textContent=video?'Reading the recording’s audio track…':'Reading the song…';
  let error='Couldn’t open this file. Save it to Files and choose it again.';
  try{
    if(!file.size||file.size>200*1024*1024){
      error='Choose a non-empty file up to 200 MB. For video, try trimming to the chorus.';
      return;
    }
    let source=file;
    if(video){
      try{source=await recordingAudio(file)}
      catch(e){
        // Leave other containers and uncommon layouts to the native decoder.
        if(e.name==='NotReadableError'||e.name==='NotFoundError')return;
      }
      if(!current())return;
      if(!source){error='This video has no audio track. Choose a recording with sound.';return}
    }
    const duration=await mediaDuration(source);
    if(!current())return;
    if(duration>600){error='Choose a clip up to 10 minutes long.';return}
    error=video?'This browser couldn’t decode the recording. Try an M4A, MP3 or WAV file.':
      'This browser couldn’t decode the song. Try an M4A, MP3 or WAV file.';
    const buffer=await decodeSong(source,current);
    if(!current())return;
    if(buffer.duration>600){error='Choose a clip up to 10 minutes long.';return}
    $('songStatus').textContent='Finding the beat…';
    error='Couldn’t find a steady beat. Try a section with clearer drums.';
    const channels=Array.from({length:Math.min(2,buffer.numberOfChannels)},(_,i)=>buffer.getChannelData(i));
    const map=detectSong(channels,buffer.sampleRate);
    if(map.times.length<16){
      error='That clip has fewer than 16 beats. Try a longer section with clear drums.';
      return;
    }
    map.name=file.name.replace(/\.[^.]+$/,'')||'Local song';
    map.buffer=buffer;
    // Leave four beats of audio for the approach where possible.
    draftSong=songSection(map,Math.min(4,Math.max(0,map.times.length-beats)));
    error='';
  }catch(e){
    if(e.name==='NotReadableError'||e.name==='NotFoundError')error='Couldn’t open this file. Save it to Files and choose it again.';
    if(e.message?.startsWith('No steady beat'))error=e.message;
  }finally{
    if(current()){
      songFile.value='';
      $('pickSong').disabled=false;
      renderSong();
      if(error)$('songStatus').textContent=error;
    }
  }
};
function adjustSong(delta){
  const index=Number(songStart.value);
  const earliest=-20*Math.floor(50*draftSong.map.times[index]);
  const shift=Math.min(200,Math.max(-200,earliest,draftSong.shift+delta));
  draftSong=songSection(draftSong.map,index,shift);
  renderSong();
}
songStart.oninput=()=>adjustSong(0);
$('earlier').onclick=()=>adjustSong(-20);
$('later').onclick=()=>adjustSong(20);
$('previewSong').onclick=()=>{
  if(preview){stopPreview();return}
  if(!draftSong||muted)return;
  try{
    preview=openAudio();
    if(!preview)throw Error();
    const {map,first,q,notes}=draftSong;
    const from=Math.max(0,first-.15),start=context.currentTime+.07;
    const marks=notes.slice(0,8).map(n=>start+(first-from)+n.at*q);
    const end=marks[7]+q;
    preview.playSection(map.buffer,start,from,end-start);
    marks.forEach((t,i)=>preview.schedule(-4+i%4,t,q));
    $('previewSong').textContent='■ Stop';
    const deadline=timestamp()+end-start+2;
    const animate=()=>{
      const t=context.currentTime;
      lights.forEach((el,i)=>el.classList.toggle('lit',t>=marks[i]&&t<marks[i]+.18));
      if(timestamp()>deadline){
        stopPreview();
        $('songStatus').textContent='Playback paused. Check your audio and tap Preview to retry.';
      }else if(t>=end||!songBox.open)stopPreview();
      else previewTimer=setTimeout(animate,25);
    };
    animate();
  }catch{
    stopPreview();
    $('songStatus').textContent='Preview unavailable. Check audio playback on this device.';
  }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()});
function confirmSong(section){
  stopPreview();
  setSong(section);
  songBox.close();
  reset();
}
$('restoreSong').onclick=()=>confirmSong(null);
$('applySong').onclick=()=>confirmSong(draftSong);
