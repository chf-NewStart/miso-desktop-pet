// Create the standalone handheld edition or the local native game's resources.
const {readFileSync,writeFileSync,copyFileSync}=require('node:fs');
const {join,dirname,resolve}=require('node:path');
const [src,out,target]=process.argv.slice(2);
if(!src||!out||resolve(src)===resolve(out)) throw Error('Expected separate classic input and handheld output paths');
const include=file=>readFileSync(join(__dirname,file),'utf8');
let text=readFileSync(src,'utf8');
function replace(from,to){
  if(!text.includes(from))throw Error('Missing game source: '+from);
  text=text.replace(from,()=>to);
}
// Pocket uses the red plunger for both roster confirmation and the start.
replace('<button id="play" disabled>Loading…</button>',
  '<div id="pickerHelp"><span id="continueHint">Press <i role="img" aria-label="red button"></i> to continue</span><span id="selectedSong" hidden></span></div>');
replace('const $=id=>document.getElementById(id);',`const $=id=>document.getElementById(id);
const touchDeck = navigator.maxTouchPoints > 0 || matchMedia('(any-pointer:coarse)').matches || !!window.webkit?.messageHandlers?.beat;
if(touchDeck) document.documentElement.classList.add('touchDeck');
let soundStep=3;`);
replace("'Tap or press Space at the gold ring.'","(touchDeck?'Tap as each note reaches the gold ring.':'Tap or press Space at the gold ring.')");
replace("lane.setAttribute('aria-label',race.dual?", "lane.setAttribute('aria-label',touchDeck?$('hint').textContent:race.dual?");
replace("function display(){",include("counter.js")+'\nfunction display(){');
replace("$('combo').textContent=p.streak+'×';","scoreDisplay(p.streak);");
replace("https://houfu72.com/miso-desktop-pet/';","https://houfu72.com/miso-desktop-pet/Pocket/';");
replace("if (!playing.size) out.gain.value = muted ? 0 : 1;\n    else fade(muted ? 0 : 1);",
  "const gain = muted ? 0 : [0,.18,.48,1][soundStep];\n    if (!playing.size) out.gain.value = gain;\n    else fade(gain);");
const old=text.slice(text.indexOf("$('sound').onclick=()=>{"),text.indexOf("$('pause').onclick=()=>{"));
if(!old.startsWith("$('sound').onclick")||old.length>700)throw Error('Sound control changed');
replace(old,'');
replace('</script>','\n'+include('deck.js')+'\n</script>');
if(target==='ios')copyFileSync(join(__dirname,'pocket.css'),join(dirname(out),'Pocket.css'));
else replace('</style>',include('pocket.css')+'\n</style>');
const js=text.match(/<script>([\s\S]*?)<\/script>/)[1];
new Function(js); // parse without starting the game
writeFileSync(out,text);
