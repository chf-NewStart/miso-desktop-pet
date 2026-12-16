(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const bridge = window.webkit?.messageHandlers?.miso;
  const character = window.MisoCharacter;
  const model = {...character.initial};
  const stage = $('stage');
  const ctx = stage.getContext('2d');
  const bed = new Image();
  bed.onload = () => paint();
  bed.src = bridge ? 'bed.png' : '../bed.png';
  const saveLabel = bridge ? 'Add to Miso' : 'Export PNG';
  $('save').textContent = saveLabel;
  if (bridge) $('guide').textContent = 'Pick up colors from a JPG, PNG or HEIC.';

  function message(text, error = false) {
    $('status').textContent = text;
    $('status').hidden = !text;
    $('status').classList.toggle('error', error);
  }
  function button(label, parent, action) {
    const el = document.createElement('button');
    el.textContent = label;
    el.addEventListener('click', action);
    parent.appendChild(el);
    return el;
  }
  function select(parent, current) {
    for (const item of parent.querySelectorAll('button')) {
      item.setAttribute('aria-pressed', String(item === current));
    }
  }

  // The desktop and the editor use the same sixteen frames per movement.
  let row = 0, col = 0, aiming = false, timer;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint() {
    ctx.setTransform(6,0,0,6,0,0);
    ctx.clearRect(0,0,160,128);
    if (row === 4 && bed.naturalWidth) {
      ctx.drawImage(bed,0,0,160,128);
      ctx.translate(0,-9);
    }
    character.frame(ctx,model,row,col);
  }
  function animate() {
    clearTimeout(timer);
    paint();
    if (paused || document.hidden || aiming) return;
    timer = setTimeout(() => {
      col = (col + 1) % 16;
      animate();
    }, [160,68,43,100,175,145][row]);
  }
  function playState() {
    $('playSymbol').setAttribute('d',paused?'M5 3L16 10 5 17Z':'M5 4h3.5v12H5zm6.5 0H15v12h-3.5z');
    $('play').title = paused ? 'Play preview' : 'Pause preview';
    $('play').setAttribute('aria-label',$('play').title);
    animate();
  }
  $('play').onclick = () => {paused = !paused;playState();};
  document.addEventListener('visibilitychange', animate);
  $('moves').style.setProperty('--count', 6);
  ['Idle','Crawl','Run','Greet','Sleep','Look'].forEach((label,i) => {
    const el = button(label, $('moves'), () => {
      select($('moves'),el);
      row = i;
      col = row === 3 ? 6 : 0;
      aiming = false;
      animate();
    });
    el.setAttribute('aria-pressed',String(row===i));
  });
  stage.onpointermove = e => {
    if (row !== 5 || paused) return;
    const rect = stage.getBoundingClientRect();
    const scale = Math.min(rect.width/160,rect.height/128);
    const x = e.clientX - rect.left - rect.width/2 - 4*scale;
    const y = e.clientY - rect.bottom + 88*scale;
    aiming = true;
    col = (Math.round(Math.atan2(y,x)*8/Math.PI)+16)%16;
    animate();
  };
  stage.onpointerleave = () => {if(aiming){aiming=false;animate();}};

  const palettes = {
    skin: ['#ffdfbd','#efbe91','#db9e70','#bb794f','#975735','#75402f','#4a2a26'],
    hair: ['#25222c','#442d29','#86523b','#b56135','#edc276','#b6b1a7','#956697'],
    top: ['#437c72','#275678','#8d7eac','#d07070','#f2b33e','#eee3ce','#383940'],
    pants: ['#334766','#768899','#9bb8ca','#9e866f','#d2c6b6','#e3dfd8','#35343d']
  };
  let refreshers = [];
  function refresh() {
    for (const update of refreshers) update();
    paint();
  }
  function field(title) {
    const group = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = title;
    group.appendChild(legend);
    $('editor').appendChild(group);
    return group;
  }
  function colors(key,title) {
    const palette = document.createElement('div');
    palette.className = 'palette';
    field(title).appendChild(palette);
    const swatches = palettes[key].map(color => {
      const el = button('',palette,()=>{model[key]=color;refresh();});
      el.setAttribute('aria-label',title+' '+color);
      el.style.backgroundColor = color;
      return el;
    });
    const picker = document.createElement('label');
    picker.className = 'picker';
    const input = document.createElement('input');
    input.type = 'color';
    input.setAttribute('aria-label','Custom '+title.toLowerCase());
    input.oninput = () => {model[key]=input.value;refresh();};
    picker.appendChild(input);
    palette.appendChild(picker);
    refreshers.push(()=>{
      const current = palettes[key].indexOf(model[key]);
      select(palette,swatches[current]);
      picker.classList.toggle('selected',current<0);
      picker.style.background = current<0 ? model[key] : '';
      input.value = model[key];
    });
  }
  function choices(key,title,items,illustrated=false) {
    const list = document.createElement('div');
    list.className = 'choices';
    const count = Object.keys(items).length;
    list.style.setProperty('--count',Math.min(count,4));
    if (count>4) list.classList.add('dense');
    field(title).appendChild(list);
    for (const [value,label] of Object.entries(items)) {
      const el = button(label,list,()=>{model[key]=value;refresh();});
      refreshers.push(()=>el.setAttribute('aria-pressed',String(model[key]===value)));
      if (!illustrated) continue;
      const face = document.createElement('canvas');
      face.width=180;
      face.height=152;
      el.prepend(face);
      const pen=face.getContext('2d');
      refreshers.push(()=>{
        pen.setTransform(1,0,0,1,0,0);
        pen.clearRect(0,0,180,152);
        pen.setTransform(2.15,0,0,2.15,90-84*2.15,76-38*2.15);
        character.frame(pen,{...model,idle:'relax',[key]:value},0,0);
      });
    }
  }
  function showPanel(tab) {
    $('editor').replaceChildren();
    refreshers = [];
    if (tab==='Face') {
      choices('shape','Face shape',{soft:'Soft',long:'Oval',square:'Square'},true);
      colors('skin','Skin tone');
      choices('eyes','Eyes',{bright:'Bright',normal:'Classic',relaxed:'Relaxed'});
      choices('glasses','Glasses',{none:'None',round:'Round',square:'Square',tinted:'Tinted'});
      const width = document.createElement('input');
      Object.assign(width,{type:'range',min:'86',max:'108',value:model.width});
      width.setAttribute('aria-label','Face width');
      width.oninput = () => {model.width=Number(width.value);refresh();};
      field('Face width').appendChild(width);
    } else if (tab==='Hair') {
      choices('style','Hairstyle',{swept:'Swept',crop:'Crop',short:'Short',curls:'Curls',bob:'Bob',long:'Long',bald:'Bald'},true);
      colors('hair','Hair color');
      choices('beard','Facial hair',{none:'None',trim:'Stubble',mustache:'Mustache',full:'Beard'});
    } else if (tab==='Outfit') {
      choices('outfit','Top',{hoodie:'Hoodie',tee:'T-shirt',plaid:'Plaid'});
      colors('top','Top color');
      colors('pants','Pants color');
      const watch = document.createElement('input');
      Object.assign(watch,{type:'checkbox',checked:model.watch});
      watch.onchange = ()=>{model.watch=watch.checked;paint();};
      const label = document.createElement('label');
      label.append(watch, 'Wristwatch');
      field('Accessories').appendChild(label);
    } else {
      choices('idle','At rest',{phone:'Use phone',clasp:'Clasp hands',relax:'Relax'});
      choices('greeting','When I catch the pointer',{wave:'Wave',bow:'Bow'});
      const hint=document.createElement('p');
      hint.textContent='Choose Idle or Greet to preview these poses. Choose Look and move your pointer over the preview to try eye tracking.';
      $('editor').appendChild(hint);
    }
    refresh();
  }
  ['Face','Hair','Outfit','Poses'].forEach(tab=>{
    const el=button(tab,$('tabs'),()=>{select($('tabs'),el);showPanel(tab);});
  });
  $('tabs').firstChild.click();
  playState();

  // Reference pixels are used only in this guide and the color sampler.
  // Save takes an independent drawing of the model, without the reference.
  const photo=$('photo'), pen=photo.getContext('2d');
  const originalGuide=$('guide').textContent;
  let source, box, imageRect, maxWidth;
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  function sampleAt(cx,cy,width) {
    const w=clamp(width,.01,maxWidth), h=w*source.width*1.25/source.height;
    box={w,h,x:clamp(cx-w/2,0,1-w),y:clamp(cy-h/2,0,1-h)};
    const {x,y,sw,sh}=imageRect;
    pen.clearRect(0,0,photo.width,photo.height);
    pen.drawImage(source,x,y,sw,sh);
    const guide = new Path2D();
    guide.ellipse(x+(box.x+w/2)*sw,y+(box.y+h/2)*sh,w*sw/2,h*sh/2,0,0,2*Math.PI);
    const shade = new Path2D(guide);
    shade.rect(x,y,sw,sh);
    pen.fillStyle='#081e2166';pen.fill(shade,'evenodd');
    pen.strokeStyle='white';pen.lineWidth=4;pen.stroke(guide);
    const suggestions = MisoSample.colors(source,box);
    Object.assign(model,suggestions);
    $('guide').textContent=Object.keys(suggestions).length ? 'Drag the oval to sample colors.' : 'Center the oval on a face or set colors by hand.';
    refresh();
  }
  function photoMode(loaded) {
    photo.hidden=$('resize').hidden=$('clear').hidden=!loaded;
    $('photoIcon').hidden=loaded;
    $('photoTitle').textContent=loaded?'Match the face':'Start from a photo';
    $('choose').textContent=loaded?'Change photo':'Choose photo';
    if(!loaded) $('guide').textContent=originalGuide;
  }
  function busy(flag) {
    $('save').disabled=$('choose').disabled=flag;
  }
  window.misoError = text => {
    busy(false);
    $('save').textContent=saveLabel;
    message(text,true);
  };
  window.misoPhoto = async (uri,face) => {
    try {
      const image=new Image();
      image.src=uri;
      await image.decode();
      const scale=Math.min(photo.width/image.width,photo.height/image.height);
      const sw=image.width*scale,sh=image.height*scale;
      imageRect={x:(photo.width-sw)/2,y:(photo.height-sh)/2,sw,sh};
      source=image;
      const f=face || MisoSample.locate(image);
      maxWidth=Math.min(1,.8*image.height/image.width);
      const w=Math.min(maxWidth,(f.w+.8*f.h*image.height/image.width)/2);
      $('size').value=Math.round(w*100/maxWidth);
      photoMode(true);
      sampleAt(f.x+f.w/2,f.y+f.h/2,w);
      message('');
    } catch {
      window.misoError('Couldn’t read the photo. Choose another JPG or PNG.');
    } finally {busy(false);}
  };
  $('choose').onclick=()=>{
    if (bridge) {busy(true);bridge.postMessage({action:'photo'});}
    else $('file').click();
  };
  $('file').onchange=async()=>{
    const file=$('file').files[0];
    if(!file) return;
    $('file').value='';
    if (!/^(image\/(jpeg|png))$/.test(file.type)) {
      window.misoError('Choose a JPEG or PNG photo.');
      return;
    }
    busy(true);
    const url=URL.createObjectURL(file);
    try {await window.misoPhoto(url,null);} finally {URL.revokeObjectURL(url);}
  };
  $('clear').onclick=()=>{
    source=box=imageRect=null;
    pen.clearRect(0,0,photo.width,photo.height);
    photoMode(false);
    $('choose').focus();
  };
  function moveBox(event) {
    const r=photo.getBoundingClientRect();
    sampleAt(((event.clientX-r.left)*photo.width/r.width-imageRect.x)/imageRect.sw,
             ((event.clientY-r.top)*photo.height/r.height-imageRect.y)/imageRect.sh,box.w);
  }
  photo.onpointerdown=e=>{photo.setPointerCapture(e.pointerId);moveBox(e);};
  photo.onpointermove=e=>{if(photo.hasPointerCapture(e.pointerId)) moveBox(e);};
  photo.onkeydown=e=>{
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if(!direction) return;
    e.preventDefault();
    sampleAt(box.x+box.w/2+direction[0]*.02,box.y+box.h/2+direction[1]*.02,box.w);
  };
  $('size').oninput=()=>sampleAt(box.x+box.w/2,box.y+box.h/2,maxWidth*Number($('size').value)/100);

  $('save').onclick=()=>{
    const name=$('name').value.trim().replace(/\.png$/i,'').trim();
    if (!name || name.startsWith('.') || /[\x00-\x1f/:\\]/.test(name) ||
        /^(Miso the Cat|Maple the Bear)$/i.test(name)) {
      window.misoError('Choose a new name without slashes, colons or a leading dot.');
      $('name').focus();
      return;
    }
    busy(true);
    $('save').textContent='Drawing…';
    message('');
    setTimeout(()=>{
      try {
        const png=character.sheet(model).toDataURL('image/png');
        if(!png.startsWith('data:image/png;base64,')) throw new Error('PNG export failed');
        if (bridge) {bridge.postMessage({action:'save',name,png});return;}
        const link=document.createElement('a');
        link.download=name+'.png';link.href=png;
        document.body.appendChild(link);
        link.click();
        link.remove();
        busy(false);
        $('save').textContent=saveLabel;
        message('Right-click your pet → Import Cartoon… → choose '+name+'.png from your downloads.');
      } catch {window.misoError('Couldn’t save this cartoon. Please try again.');}
    },35);
  };
})();
