// node tests/recording.cjs — synthetic QuickTime tables. No media files required.
const assert=require('node:assert/strict');
const {recordingAudio}=require('../art/beat/recording.js');
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
const join=(...parts)=>Buffer.concat(parts.map(p=>typeof p==='string'?Buffer.from(p):p));
const box=(name,...parts)=>{const body=join(...parts);return join(u32(body.length+8),name,body)};
const table=(name,n,...parts)=>box(name,u32(0),u32(n),...parts);
const marker=Buffer.from('keep audio edits');
function movie(wide,audioFirst,invalid=false){
  const ft=box('ftyp','qt  ',u32(0),'qt  ');
  const data=box('mdat','videoABCDhiddenEFGmore video');
  const pos=ft.length+8+5;
  const offset=n=>wide?join(u32(0),u32(n)):u32(n);
  const entry=box('mp4a',Buffer.alloc(8),u32(65536),Buffer.alloc(32),box('wave',box('esds','settings')));
  const tables=box('stbl',table('stsd',1,entry),table('stsc',2,
    u32(1),u32(2),u32(1),u32(2),u32(1),u32(1)),
    box('stsz',u32(0),u32(0),u32(3),u32(1),u32(3),u32(3)),
    table(wide?'co64':'stco',2,offset(pos),offset(invalid?999999:pos+10)));
  const handler=name=>box('hdlr',u32(0),u32(0),name);
  const sound=box('trak',box('tkhd','header'),box('edts',marker),
    box('mdia',handler('soun'),box('minf',tables)));
  const video=box('trak',box('mdia',handler('vide')));
  const tracks=audioFirst?[sound,video]:[video,sound];
  return new Blob([ft,data,box('moov',box('mvhd','clock'),...tracks)]);
}
(async()=>{
  for(const wide of [true,false])for(const audioFirst of [true,false]){
    const file=movie(wide,audioFirst);
    file.arrayBuffer=()=>assert.fail('Do not read an entire video');
    const remux=await recordingAudio(file);
    assert.equal(remux.type,'audio/mp4');
    const out=Buffer.from(await remux.arrayBuffer());
    assert(out.includes(marker));
    assert(out.includes('settings'));
    assert(!out.includes('vide')&&!out.includes('wave')&&!out.includes('hidden'));
    const off=out.indexOf(wide?'co64':'stco')+12;
    const start=out.indexOf('mdat')+4;
    assert.equal(out.readUInt32BE(off+(wide?4:0)),start);
    assert.equal(out.readUInt32BE(off+(wide?12:4)),start+4);
    assert.equal(out.subarray(start).toString(),'ABCDEFG');
  }
  await assert.rejects(recordingAudio(movie(false,true,true)),/Unsupported/);
  const silent=new Blob([box('moov',box('trak',box('mdia',box('hdlr',u32(0),u32(0),'vide'))))]);
  assert.equal(await recordingAudio(silent),null);
  const fragmented=new Blob([box('moov',box('mvex'))]);
  assert.equal(await recordingAudio(fragmented),fragmented);
  console.log('QuickTime audio extraction, chunk offsets, edits and silent clip checks passed');
})().catch(error=>{console.error(error);process.exitCode=1});
