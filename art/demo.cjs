// Run from the repo with Node.js, cwebp and the public release PNGs.
// node art/demo.cjs [output.html] [pets-directory]
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve, join } = require('node:path');
const { execFileSync } = require('node:child_process');
const root = resolve(__dirname, '..');
const out = resolve(process.argv[2] || 'Miso-Demo.html');
const pets = resolve(process.argv[3] || join(root, 'pets'));
const beat = process.argv[4] === "--beat";
const plain = process.argv[4] === "--plain";
const atlas = {};
function add(key, name, rows = 3, folder = root) {
  // The playground uses just idle, walk and run plus the five special strips.
  const bytes = execFileSync('cwebp', ['-quiet', '-mt', '-q', '92', '-alpha_q', '97',
    '-crop', '0', '0', '5120', String(rows * 256), join(folder, name), '-o', '-'],
    {maxBuffer: 16 * 1024 * 1024});
  atlas[key] = 'data:image/webp;base64,' + bytes.toString('base64');
}
if (!plain) add('Miso', 'miso.png');
if (!plain) add('Maple', 'bear.png');
add('Ittisak', 'Ittisak (Cute).png', 3, pets);
add('Sardaar', 'sardaar-chibi.png');
// The race beta reserves Nasser's slot pending permission. Omit his
// artwork entirely from every race edition, including offline downloads.
if (!beat) add('Nasser', 'Nasser (Rider).png', 3, pets);
add('Husam', 'Husam (Swimmer).png', 3, pets);
add('Houfu', 'Houfu (Fighter).png', 3, pets);
add('skate', 'ittisak-skating.png');
add('persian', 'sardaar-persian.png');
if (!beat) add('engine', 'nasser-start.png', 1);
add('roll', 'houfu-roll.png', 1);
let source = readFileSync(join(__dirname, beat ? 'beat/index.html' : plain ? 'fast.html' : 'demo.html'), 'utf8');
if (beat) {
  for (const [token, file] of Object.entries({TRACK:'beat-track', MUSIC:'beat-audio', RULES:'game', POWER:'power', PLAYER:'player', LOBBY:'lobby', DETECT:'detect', RECORDING:'recording', SONG:'song'}))
    source = source.replace('/*'+token+'*/', () => readFileSync(join(__dirname,'beat',file+'.js'),'utf8'));
  const read=name=>readFileSync(join(__dirname,'beat',name),'utf8');
  source=source.replace('<!--SELECT-->',()=>read('lobby.html').replace('<!--ARENA-->',()=>read('arena.svg')))
    .replace('/*LOBBY_CSS*/',()=>read('lobby.css')+'\n'+read('library.css'));
}
if (!source.includes('/*ATLAS*/{}')) throw new Error('Missing artwork placeholder');
writeFileSync(out, source.replace('/*ATLAS*/{}', JSON.stringify(atlas)));
console.log('Wrote ' + out);
