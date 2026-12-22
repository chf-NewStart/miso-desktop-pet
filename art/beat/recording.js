// A Photos recording can have a .mp4 name but QuickTime tracks. Give Web
// Audio an ordinary M4A containing just the AAC packets. Keep the time tables
// and edit list (encoder delay) intact. No transcoding or disk writes.
async function readMediaBytes(blob){
  if(blob.arrayBuffer){
    try{return await blob.arrayBuffer()}catch{/* Some file providers require FileReader. */}
  }
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}
async function recordingAudio(file){
  const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
  const word=(b,i)=>view(b).getUint32(i);
  const wide=(b,i)=>word(b,i)*4294967296+word(b,i+4);
  const tag=(b,i)=>String.fromCharCode(...b.subarray(i,i+4));
  const bytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
  const requireValid=ok=>{if(!ok)throw Error('Unsupported movie layout')};
  const range=async(start,end)=>new Uint8Array(await readMediaBytes(file.slice(start,end)));
  function header(b,limit){
    const size=word(b,0),skip=size===1?16:8;
    const length=size===1?wide(b,8):size||limit;
    requireValid(length>=skip&&length<=limit);
    return {length,skip,type:tag(b,4)};
  }
  function *children(b){
    for(let pos=0;pos+8<=b.length;){
      const {length,skip,type}=header(b.subarray(pos),b.length-pos);
      yield {type,body:b.subarray(pos+skip,pos+length)};
      pos+=length;
    }
  }
  function child(b,name){
    for(const box of children(b))if(box.type===name)return box.body;
    return null;
  }
  function prefix(name,length){
    const b=new Uint8Array(8);
    view(b).setUint32(0,length+8);
    b.set(bytes(name),4);
    return b;
  }
  function box(name,...parts){
    const n=parts.reduce((k,p)=>k+p.length,0);
    const b=new Uint8Array(n+8);
    b.set(prefix(name,n));
    let i=8;
    for(const part of parts){b.set(part,i);i+=part.length}
    return b;
  }

  // Jump over video data, including files with the index at the end.
  let movie;
  for(let at=0,count=0;at+8<=file.size&&count<128;count++){
    const h=header(await range(at,at+16),file.size-at);
    if(h.type==='moov'){
      requireValid(h.length<=16*1024*1024);
      movie=await range(at+h.skip,at+h.length);
      break;
    }
    at+=h.length;
  }
  if(!movie||child(movie,'mvex'))return file; // Fragmented movie, use the native decoder.
  let audio;
  for(const {type,body} of children(movie)){
    if(type!=='trak')continue;
    const media=child(body,'mdia'),handler=media&&child(media,'hdlr');
    if(handler&&tag(handler,8)==='soun'){audio=body;break}
  }
  if(!audio)return null;
  const media=child(audio,'mdia'),info=child(media,'minf'),table=child(info,'stbl');
  const desc=child(table,'stsd');
  if(word(desc,4)!==1||tag(desc,12)!=='mp4a')return file;
  // QuickTime v1 puts the AAC configuration inside a wave box. Convert
  // that sample description to the v0 form used by standalone M4A files.
  function description(){
    const entry=child(desc.subarray(8),'mp4a');
    const version=view(entry).getUint16(8);
    if(version===0)return desc;
    requireValid(version===1);
    const wave=child(entry.subarray(44),'wave');
    const config=child(wave||entry.subarray(44),'esds');
    requireValid(config);
    const base=entry.slice(0,28);
    base.fill(0,8,16);
    base.fill(0,20,24);
    return box('stsd',desc.subarray(0,8),box('mp4a',base,box('esds',config))).subarray(8);
  }
  const sampleDescription=description();
  // Keep codec timing boxes and recalculate container lengths when the
  // audio description shrinks. Use only this track, never video metadata.
  function rebuild(name,b,replace){
    const parts=[];
    for(const {type,body} of children(b)){
      const next=replace[type] instanceof Uint8Array?replace[type]:body;
      parts.push(box(type,next));
    }
    return box(name,...parts).subarray(8);
  }
  function makeMovie(){
    const stbl=rebuild('stbl',table,{stsd:sampleDescription});
    const minf=rebuild('minf',info,{stbl});
    const mdia=rebuild('mdia',media,{minf});
    const track=[box('tkhd',child(audio,'tkhd'))],edits=child(audio,'edts');
    if(edits)track.push(box('edts',edits));
    track.push(box('mdia',mdia));
    return box('moov',box('mvhd',child(movie,'mvhd')),box('trak',...track));
  }
  const ftyp=box('ftyp',bytes('M4A '),new Uint8Array(4),bytes('M4A isommp42'));
  const sizes=child(table,'stsz'),runs=child(table,'stsc');
  const small=child(table,'stco'),offsets=small||child(table,'co64');
  const width=small?4:8,chunks=word(offsets,4),samples=word(sizes,8),fixed=word(sizes,4);
  const runCount=word(runs,4);
  requireValid(chunks>0&&chunks<=65536&&8+chunks*width<=offsets.length);
  requireValid(samples>0&&samples<=200000&&(fixed||12+4*samples<=sizes.length));
  requireValid(runCount>0&&8+12*runCount<=runs.length&&word(runs,8)===1);
  const begin=ftyp.length+makeMovie().length+8,parts=[];
  let total=0,sample=0,run=0;
  for(let i=0;i<chunks;i++){
    const pos=8+i*width,at=small?word(offsets,pos):wide(offsets,pos);
    if(run+1<runCount&&word(runs,8+12*(run+1))===i+1)run++;
    const count=word(runs,12+run*12);
    requireValid(count>0&&sample+count<=samples);
    let length=fixed*count;
    if(!fixed)for(let j=0;j<count;j++)length+=word(sizes,12+(sample+j)*4);
    sample+=count;
    requireValid(at+length<=file.size&&total+length<=file.size);
    parts.push(file.slice(at,at+length));
    if(!small)view(offsets).setUint32(pos,0);
    view(offsets).setUint32(pos+width-4,begin+total);
    total+=length;
  }
  requireValid(sample===samples&&total>0);
  return new Blob([ftyp,makeMovie(),prefix('mdat',total),...parts],{type:'audio/mp4'});
}
if(typeof module!=='undefined'&&module.exports)module.exports={recordingAudio};
