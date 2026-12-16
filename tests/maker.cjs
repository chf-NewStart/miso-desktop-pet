// Run with Node, Playwright and Chrome. All inputs are synthetic, including
// the portrait, and the browser is offline for the entire test.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const fs = require('node:fs/promises');

async function check(browser) {
  const page = await browser.newPage({offline:true, reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror', error=>errors.push(error.message));
  page.on('request', request=>{
    if (!/^(file|data|blob):/.test(request.url())) errors.push(request.url());
  });
  await page.goto(pathToFileURL(path.resolve(__dirname,'../maker/index.html')).href);
  const fixture=await page.evaluate(()=>{
    const test=document.createElement('canvas');
    test.width=200;
    test.height=320;
    const c=test.getContext('2d');
    c.fillStyle='#eff4fb';c.fillRect(0,0,200,320);
    c.fillStyle='#764a39';c.fillRect(71,17,58,22);
    c.fillStyle='#d78c63';c.fillRect(71,39,58,69);
    c.fillStyle='#327c75';c.fillRect(50,109,100,133);
    c.fillStyle='#47596e';c.fillRect(57,242,86,78);
    return test.toDataURL('image/jpeg',.98).split(',')[1];
  });
  const click=label=>page.getByRole('button',{name:label,exact:true}).click();
  const skin=page.getByLabel('Custom skin tone');
  const original=await skin.inputValue();
  await page.locator('#file').setInputFiles({
    name:'sample.jpg',mimeType:'image/jpeg',buffer:Buffer.from(fixture,'base64')
  });
  await page.locator('#photo').waitFor();
  assert.notEqual(await skin.inputValue(),original);
  await page.locator('#photo').press('ArrowLeft');
  await page.locator('#size').press('ArrowRight');
  await click('Oval');
  await click('Round');
  await click('Hair');
  await click('Curls');
  await click('Stubble');
  await click('Outfit');
  await click('T-shirt');
  await page.getByLabel('Wristwatch').check();
  await click('Poses');
  await click('Clasp hands');
  await click('Bow');
  const copies=new Set();
  for(const movement of ['Idle','Crawl','Run','Greet','Sleep','Look']) {
    await click(movement);
    copies.add((await page.locator('#stage').screenshot()).toString('base64'));
  }
  assert.equal(copies.size,6);
  await click('Remove');
  assert.equal(await page.locator('#photo').isVisible(),false);
  await click('Face');
  // Different lighting on the same synthetic portrait. The resulting
  // palette should use both samples and stay stable when switching guides.
  const photos=await page.evaluate(()=>{
    return ['#c08050','#f8aa85'].map(color=>{
      const image=document.createElement('canvas');
      image.width=200; image.height=320;
      const c=image.getContext('2d');
      c.fillStyle='#eff4fb';c.fillRect(0,0,200,320);
      c.fillStyle=color;c.fillRect(71,39,58,69);
      c.fillStyle='#327c75';c.fillRect(50,109,100,133);
      return image.toDataURL().split(',')[1];
    });
  });
  const refs=photos.map((data,i)=>({name:'ref'+i+'.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')}));
  const choose=async list=>{
    await page.locator('#file').setInputFiles(list);
    await page.locator('#save:enabled').waitFor();
  };
  await choose(refs);
  assert.equal(await skin.inputValue(),'#dc956b');
  const buttons=page.locator('#photos button');
  assert.equal(await buttons.count(),2);
  await page.locator('#size').fill('28');
  const size=await page.locator('#size').inputValue();
  await click('Photo 2');
  assert.notEqual(await page.locator('#size').inputValue(),size);
  await click('Photo 1');
  assert.equal(await page.locator('#size').inputValue(),size);
  await click('Remove');
  assert.equal(await skin.inputValue(),'#f8aa85');
  await click('Skin tone #bb794f');
  await choose([refs[0],{name:'broken.jpg',mimeType:'image/jpeg',buffer:Buffer.from('bad')}]);
  assert.equal(await buttons.count(),2);
  assert.equal(await skin.inputValue(),'#bb794f');
  assert.ok(await page.locator('#status.error').isVisible());
  await click('Use photo colors');
  assert.equal(await skin.inputValue(),'#dc956b');
  await choose([...refs,...refs,...refs]);
  assert.equal(await buttons.count(),2);
  assert.ok(await page.locator('#status.error').isVisible());
  await choose([...refs,...refs]);
  assert.equal(await buttons.count(),6);
  assert.ok(await page.locator('#choose').isHidden());
  await click('Photo 6');
  assert.equal(await page.locator('#photoTitle').textContent(),'Photo 6 of 6');
  assert.equal(await skin.inputValue(),'#dc956b');
  assert.equal(await page.locator('#stage').count(),1);
  await page.locator('#name').fill('/bad');
  await click('Export PNG');
  assert.ok(await page.locator('#status.error').isVisible());
  await page.locator('#name').fill('My cartoon');
  const [download]=await Promise.all([page.waitForEvent('download'),click('Export PNG')]);
  assert.equal(download.suggestedFilename(),'My cartoon.png');
  const png=await fs.readFile(await download.path());
  assert.equal(png.readUInt32BE(16),5120);
  assert.equal(png.readUInt32BE(20),1536);
  assert.equal(await page.evaluate(async bytes=>{
    const image=new Image();
    image.src='data:image/png;base64,'+bytes;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=320;canvas.height=256;
    const c=canvas.getContext('2d');
    const frames=new Set();
    for (let col=0;col<16;col++) {
      c.clearRect(0,0,320,256);
      c.drawImage(image,col*320,1280,320,256,0,0,320,256);
      frames.add(canvas.toDataURL());
    }
    return frames.size;
  },png.toString('base64')),16);
  assert.deepEqual(errors,[]);
  console.log('Offline JPG, six references, shared palette, face guides, controls, previews and one PNG with 16 gaze angles passed.');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {await check(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
