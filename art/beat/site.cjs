// From the release repo, build a static home-screen edition alongside the
// self-contained HTML. Node.js and rsvg-convert (librsvg) are build tools only.
// node art/beat/site.cjs ../Beat-Sprint.html ../beat-public
const {readFileSync, writeFileSync, mkdirSync} = require('node:fs');
const {resolve, join} = require('node:path');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');

const [input, directory] = process.argv.slice(2);
if (!input || !directory) throw Error('Expected a bundled game HTML file and an output directory');
const dest = resolve(directory);
let html = readFileSync(input, 'utf8');
if (!html.includes('data:image/webp;base64,') || html.includes('/*ATLAS*/{}'))
  throw Error('Build the standalone game first');
if (!html.includes('</head>') || !html.includes('</body>') || html.includes('rel="manifest"'))
  throw Error('Expected the standalone Beat Sprint HTML');

const theme = html.includes('class="glass"') ? '#15142c' : '#fbf6e9';
const meta = `<meta name="application-name" content="Beat Sprint">
<meta name="theme-color" content="${theme}">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Beat Sprint">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png">
<link rel="manifest" href="./manifest.webmanifest">`;
const registration = `<script>
if (window.isSecureContext && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'})
    .catch(error => console.warn('Offline play unavailable', error));
}
</script>`;

// Limit the new permissions to the local manifest, worker and icons.
// Keep the original script, storage and network restrictions intact.
const policy = /(<meta http-equiv="Content-Security-Policy" content=")([^"]+)(")/i;
if (!policy.test(html)) throw Error('Missing game content security policy');
html = html.replace(policy, (_, start, rules, end) => {
  if (!rules.includes('img-src data:') || /(?:manifest|worker)-src/.test(rules))
    throw Error('Check the changed game content security policy');
  return start + rules.replace('img-src data:', "img-src data: 'self'").replace(/;\s*$/, '') +
    "; manifest-src 'self'; worker-src 'self'" + end;
}).replace('</head>', meta + '\n</head>').replace('</body>', registration + '\n</body>');

const manifest = {
  name:'Beat Sprint', short_name:'Beat Sprint',
  description:'Race a musical rival. Tap to the beat to dash past the finish line.',
  id:'./', start_url:'./', scope:'./', display:'standalone',
  background_color:theme, theme_color:theme, lang:'en',
  categories:['games','music'],
  icons:[
    {src:'./icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
    {src:'./icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
    {src:'./icon-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}
  ]
};
const contents = {
  'index.html': html,
  'manifest.webmanifest': JSON.stringify(manifest, null, 2) + '\n'
};
for (const size of [180,192,512]) {
  const name = size === 180 ? 'apple-touch-icon.png' : 'icon-' + size + '.png';
  contents[name] = execFileSync('rsvg-convert', [
    '--width',String(size),'--height',String(size),join(__dirname,'icon.svg')
  ]);
}

const worker = readFileSync(join(__dirname,'sw.js'), 'utf8');
if (!worker.includes('/*BUNDLE*/{}')) throw Error('Missing worker bundle marker');
const files = {};
for (const [name, bytes] of Object.entries(contents))
  files[name] = 'sha256-' + createHash('sha256').update(bytes).digest('base64');
const revision = createHash('sha256').update(worker).update(JSON.stringify(files)).digest('hex').slice(0,20);
contents['sw.js'] = worker.replace('/*BUNDLE*/{}', JSON.stringify({revision, files}));

mkdirSync(dest,{recursive:true});
for (const [name, bytes] of Object.entries(contents)) {
  if (resolve(input) === join(dest,name)) throw Error('Choose a separate output directory');
  writeFileSync(join(dest,name),bytes);
}
console.log('Beat Sprint ' + revision + ' written to ' + dest);
