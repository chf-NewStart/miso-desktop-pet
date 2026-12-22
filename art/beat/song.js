// Imports stay in memory unless the player explicitly saves a song.
// Invitations and the offline cache never receive files or their beat maps.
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
  $('songKind').textContent=s?'AUTO · '+s.notes.length+' BEATS':'BUILT-IN';
  const count=s?.notes.filter(n=>n.end!=null).length||0;
  $('songHolds').hidden=!count;
  $('songHolds').textContent=count?count+(count===1?' hold':' holds')+' · Hold the pad through each long tail.':'';
  $('songBpm').textContent=(s?.bpm??levels[Number(level.value)].bpm)+' BPM';
  $('songName').textContent=s?s.map.name:'Meadow Hop';
  $('editSong').hidden=!s;
  $('songAdjust').hidden=$('songActions').hidden=!s;
  $('restoreSong').hidden=!localSong&&!s;
  $('pickSong').classList.toggle('primary',!s);
  $('songStatus').textContent=s?(muted?'Sound is off. Turn up the console volume to hear a preview.':
    'Preview eight beats. Adjust timing with − and +.'):
    'Choose a song or a screen recording with sound. The game finds the beat automatically.';
  const saved=s?.map.saved;
  $('saveSong').hidden=!s?.map.source;
  $('songTemporary').hidden=!s||!!s.map.source;
  $('saveSong').disabled=!!saved&&saved.index===s.index&&saved.shift===s.shift;
  $('saveSong').textContent=!saved?'Save on this device':$('saveSong').disabled?'✓ Saved on this device':'Update saved timing';
  if(state==='paused')$('songStatus').textContent+=' Changing songs resets the race.';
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
  if(!ready||!isOn()||ghost)return;
  cancelReady();
  if(state==='run')togglePause();
  draftSong=localSong;
  showSongEditor();
  songBox.showModal();
};
$('songClose').onclick=()=>songBox.close();
songBox.onclose=()=>{
  ++loadTicket;
  stopPreview();
  draftSong=null;
  songFile.value='';
  $('songName').textContent='';
  if(!lobby.hidden&&localSong)syncRoster();
  clearRename();
  clearSongList();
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
// Unversioned maps predate the updated hold detector.
const songDetectorVersion=3;
function analyzeSong(buffer){
  const channels=Array.from({length:Math.min(2,buffer.numberOfChannels)},(_,i)=>buffer.getChannelData(i));
  return {...detectSong(channels,buffer.sampleRate),detectorVersion:songDetectorVersion};
}
// A movie may arrive with an audio extension or MIME type. Keep only formats
// identified as standalone audio here, or a new audio-only recordingAudio blob.
async function standaloneAudio(file){
  try{
    const header=new Uint8Array(await readMediaBytes(file.slice(0,12)));
    const tag=String.fromCharCode(...header);
    return /^(ID3|fLaC|(?:RIFF|RF64|BW64)....WAVE|FORM....AIF[FC])/s.test(tag)||
      (header[0]===255&&(header[1]&224)===224);
  }catch{return false}
}
songFile.onchange=async()=>{
  const file=songFile.files[0];
  if(!file||!songBox.open)return;
  const ticket=++loadTicket;
  const current=()=>songBox.open&&ticket===loadTicket;
  $('songActions').hidden=$('songAdjust').hidden=$('restoreSong').hidden=true;
  $('editSong').hidden=$('songHolds').hidden=$('saveSong').hidden=$('songTemporary').hidden=true;
  $('pickSong').disabled=$('mySongs').disabled=true;
  const video=file.type?.startsWith('video/')||/\.(mp4|mov|m4v|webm|mkv|avi|3gp)$/i.test(file.name);
  const container=video||/\.(m4a|m4b)$/i.test(file.name)||/^audio\/(mp4|x-m4a)$/i.test(file.type);
  $('songStatus').textContent=video?'Reading the recording’s audio track…':'Reading the song…';
  let error='Couldn’t open this file. Save it to Files and choose it again.';
  try{
    if(!file.size||file.size>200*1024*1024){
      error='Choose a non-empty file up to 200 MB. For video, try trimming to the chorus.';
      return;
    }
    let source=file;
    if(container){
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
    const map=analyzeSong(buffer);
    if(map.times.length<16){
      error='That clip has fewer than 16 beats. Try a longer section with clear drums.';
      return;
    }
    map.name=file.name.replace(/\.[^.]+$/,'')||'Local song';
    map.buffer=buffer;
    // recordingAudio returns the original file for unsupported layouts.
    // Allow native playback in that case, but never persist a movie.
    if(container?source!==file&&source.type==='audio/mp4':await standaloneAudio(file))map.source=source;
    if(!current())return;
    // Reserve one bar for the countdown and one for tile travel. Never
    // shorten a race for this, or move a saved or manually selected hit.
    draftSong=songSection(map,Math.min(4+approach,Math.max(0,map.times.length-beats)));
    error='';
  }catch(e){
    if(e.name==='NotReadableError'||e.name==='NotFoundError')error='Couldn’t open this file. Save it to Files and choose it again.';
    if(e.message?.startsWith('No steady beat'))error=e.message;
  }finally{
    if(current()){
      songFile.value='';
      $('pickSong').disabled=$('mySongs').disabled=false;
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

// The small catalogue can be listed without loading every song's audio.
// Both stores commit together, including on quota failure or cancellation.
function songStore(mode,work){
  return new Promise((resolve,reject)=>{
    const request=window.indexedDB.open('beat-sprint:songs',1);
    let blocked=false;
    request.onblocked=()=>{blocked=true;reject(Error('Storage busy'))};
    request.onerror=()=>reject(request.error);
    request.onupgradeneeded=()=>{
      if(blocked){request.transaction.abort();return}
      request.result.createObjectStore('catalog',{keyPath:'id'});
      request.result.createObjectStore('audio');
    };
    request.onsuccess=()=>{
      const db=request.result;
      let tx;
      try{
        if(blocked)return;
        tx=db.transaction(['catalog','audio'],mode);
        tx.onerror=e=>reject(e.target.error);
        tx.onabort=()=>reject(tx.error);
        const result=work(tx.objectStore('catalog'),tx.objectStore('audio'));
        tx.oncomplete=()=>resolve(result?.result);
      }catch(e){
        tx?.abort();
        reject(e);
      }finally{db.close()}
    };
  });
}
// A repeated import should update the same track, even under a new filename.
// Hash small blocks on explicit Save to bound memory on a phone.
async function songId(source){
  const parts=[],size=2*1024*1024;
  for(let start=0;start<source.size;start+=size){
    const bytes=await readMediaBytes(source.slice(start,start+size));
    parts.push(await crypto.subtle.digest('SHA-256',bytes));
  }
  const hash=await crypto.subtle.digest('SHA-256',await readMediaBytes(new Blob(parts)));
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
function clearSongList(){
  $('songList').textContent=$('removeTitle').textContent='';
  $('removeSong').onclick=null;
  $('songRemoval').hidden=true;
  $('songList').hidden=$('songList').inert=false;
}
function showSongEditor(){
  ++loadTicket;
  clearSongList();
  $('songTitle').textContent='Race to your music';
  $('songLibrary').hidden=true;
  $('songEditor').hidden=$('songEditor').inert=false;
  $('pickSong').disabled=$('mySongs').disabled=false;
  songBox.scrollTop=0;
  renderSong();
}
$('saveSong').onclick=async()=>{
  const section=draftSong;
  if(!section?.map.source||$('saveSong').disabled||$('songEditor').inert)return;
  const {source,name,bpm,times,pads,holds,detectorVersion,saved}=section.map;
  const {index,shift,first}=section;
  stopPreview();
  const ticket=++loadTicket;
  $('songEditor').inert=true;
  $('songStatus').textContent='Saving audio and timing…';
  let message='Saved in My songs on this device.';
  try{
    const id=saved?.id||await songId(source);
    // WebKit can stall on a Blob transaction. Store the encoded audio bytes
    // without a file handle, video frames or the much larger decoded PCM.
    const bytes=await readMediaBytes(source);
    if(ticket!==loadTicket||!songBox.open)return;
    let title=name;
    await songStore('readwrite',(catalog,audio)=>{
      const item=catalog.get(id);
      item.onsuccess=()=>{
        // Re-importing the original file should preserve a custom title.
        if(item.result&&!section.map.renamed)title=item.result.name;
        catalog.put({id,name:title,bpm:section.bpm,first,updated:Date.now()});
        audio.put({bytes,type:source.type,bpm,times,pads,holds,detectorVersion,saved:{id,index,shift}},id);
      };
    });
    section.map.name=title;
    section.map.renamed=false;
    section.map.saved={id,index,shift};
  }catch(e){
    message=e?.name==='QuotaExceededError'?'Storage is full. You can still play this song.':
      'Couldn’t save in this browser. You can still play this song.';
  }finally{
    if(ticket===loadTicket&&songBox.open){
      $('songEditor').inert=false;
      renderSong();
      $('songStatus').textContent=message;
    }
  }
};
async function reopenSong({id,name}){
  const ticket=++loadTicket;
  const current=()=>songBox.open&&ticket===loadTicket;
  $('songList').inert=true;
  $('libraryStatus').textContent='Opening the song…';
  try{
    const map=await songStore('readonly',(_,audio)=>audio.get(id));
    if(!current())return;
    map.name=name;
    map.source=new Blob([map.bytes],{type:map.type});
    delete map.bytes;
    map.buffer=await decodeSong(map.source,current);
    if(!current())return;
    // Refresh in memory only. Keep the saved chart playable if detection
    // fails or would cut short the player's selected excerpt.
    if((map.detectorVersion??1)<songDetectorVersion){
      try{
        const updated=analyzeSong(map.buffer);
        if(updated.times.length>=Math.min(map.times.length,map.saved.index+beats))Object.assign(map,updated);
      }catch{/* Fall back to the saved beat map. */}
    }
    draftSong=songSection(map,map.saved.index,map.saved.shift);
    showSongEditor();
    $('previewSong').focus();
  }catch{
    if(!current())return;
    $('songList').inert=false;
    $('libraryStatus').textContent='Couldn’t open this song. Try choosing the file again.';
  }
}
function confirmRemoval({id,name}){
  $('songList').hidden=true;
  $('songRemoval').hidden=false;
  $('removeTitle').textContent=name;
  $('libraryStatus').textContent='';
  $('cancelRemove').focus();
  $('removeSong').onclick=async()=>{
    const ticket=++loadTicket;
    $('songRemoval').inert=true;
    try{
      await songStore('readwrite',(catalog,audio)=>{
        catalog.delete(id);
        audio.delete(id);
      });
      if(localSong?.map.saved?.id===id){setSong(null);reset()}
      if(draftSong?.map.saved?.id===id)draftSong=null;
      if(ticket===loadTicket&&songBox.open)browseSongs();
    }catch{
      if(ticket===loadTicket)$('libraryStatus').textContent='Couldn’t delete this song. Try again.';
    }finally{$('songRemoval').inert=false}
  };
}
const pencil='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM14 5l5 5M4 15l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
$('editSong').innerHTML=pencil;
$('editSong').onclick=()=>renameSong(draftSong.map);
function clearRename(){
  $('trackTitle').value=$('renameStatus').textContent='';
  $('songRename').hidden=true;
  $('songRename').onsubmit=$('renameCancel').onclick=null;
}
function renameSong(track,fromList=false){
  stopPreview();
  const form=$('songRename'),input=$('trackTitle');
  const id=fromList?track.id:track.saved?.id;
  $('songEditor').hidden=$('songLibrary').hidden=true;
  $('songTitle').textContent='Rename song';
  $('renameStatus').textContent=id?'Changes the title in My songs.':'The original file keeps its name.';
  form.hidden=form.inert=false;
  songBox.scrollTop=0;
  input.value=track.name;
  input.focus();
  input.select();
  const back=()=>{
    clearRename();
    if(fromList)browseSongs();
    else{showSongEditor();$('editSong').focus()}
  };
  $('renameCancel').onclick=back;
  form.onsubmit=async e=>{
    e.preventDefault();
    const name=input.value.trim();
    if(!name){
      $('renameStatus').textContent='Enter a song title.';
      input.focus();
      return;
    }
    const ticket=++loadTicket;
    form.inert=true;
    try{
      // Renaming never needs to decode or rewrite the saved audio.
      if(id){
        await songStore('readwrite',catalog=>{
          const item=catalog.get(id);
          item.onsuccess=()=>{
            if(!item.result){catalog.transaction.abort();return}
            catalog.put({...item.result,name});
          };
        });
        for(const section of [localSong,draftSong]){
          if(section?.map.saved?.id===id)section.map.name=name;
        }
      }
      track.name=name;
      if(!id)track.renamed=true;
      if(ticket===loadTicket&&songBox.open)back();
    }catch{
      if(ticket===loadTicket)$('renameStatus').textContent='Couldn’t rename this song. Try again.';
    }finally{form.inert=false}
  };
}
function addSongRow(track){
  const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button');
  row.className='savedTrack';
  open.className='openTrack';
  const title=document.createElement('strong'),detail=document.createElement('small');
  title.dir='auto';
  title.textContent=track.name;
  detail.textContent=track.bpm+' BPM · Start '+songTime(track.first);
  open.append(title,detail);
  open.onclick=()=>reopenSong(track);
  remove.className='deleteTrack';
  remove.setAttribute('aria-label','Delete '+track.name);
  remove.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6H21 M9 6V3H15V6 M6 6L7 21H17L18 6 M10 10V17 M14 10V17" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>';
  remove.onclick=()=>confirmRemoval(track);
  const edit=document.createElement('button');
  edit.className='editTrack';
  edit.setAttribute('aria-label','Rename '+track.name);
  edit.innerHTML=pencil;
  edit.onclick=()=>renameSong(track,true);
  row.append(open,edit,remove);
  $('songList').append(row);
}
async function browseSongs(){
  stopPreview();
  const ticket=++loadTicket;
  clearSongList();
  $('songEditor').hidden=true;
  $('songLibrary').hidden=false;
  $('songTitle').textContent='My songs';
  $('libraryStatus').textContent='Loading songs…';
  songBox.scrollTop=0;
  try{
    const list=await songStore('readonly',catalog=>catalog.getAll());
    if(ticket!==loadTicket||!songBox.open)return;
    $('libraryStatus').textContent=list.length?'Saved in this browser. Clearing site data removes these songs.':
      'No songs saved yet. Choose a file, then tap “Save on this device”.';
    list.sort((a,b)=>b.updated-a.updated).forEach(addSongRow);
  }catch{
    if(ticket===loadTicket)$('libraryStatus').textContent='Storage is unavailable. You can still choose a file and play.';
  }
}
$('mySongs').onclick=$('cancelRemove').onclick=browseSongs;
$('libraryBack').onclick=()=>{showSongEditor();$('mySongs').focus()};
