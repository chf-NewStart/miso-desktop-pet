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
  if (bridge) $('guide').textContent = 'Choose up to 6 JPG, PNG or HEIC photos of the same person for one cartoon.';
  const manualColors = new Set();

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
  function setColor(key,value) {
    manualColors.add(key);
    model[key]=value;
    showColorReset();
    refresh();
  }
  function colors(key,title) {
    const palette = document.createElement('div');
    palette.className = 'palette';
    field(title).appendChild(palette);
    const swatches = palettes[key].map(color => {
      const el = button('',palette,()=>setColor(key,color));
      el.setAttribute('aria-label',title+' '+color);
      el.style.backgroundColor = color;
      return el;
    });
    const picker = document.createElement('label');
    picker.className = 'picker';
    const input = document.createElement('input');
    input.type = 'color';
    input.setAttribute('aria-label','Custom '+title.toLowerCase());
    input.oninput = () => setColor(key,input.value);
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
  const limit = 6;
  const photos = [];
  let active = null;
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  function setBox(ref,cx,cy,width) {
    const w=clamp(width,.01,ref.maxWidth), h=w*ref.source.width*1.25/ref.source.height;
    ref.box={w,h,x:clamp(cx-w/2,0,1-w),y:clamp(cy-h/2,0,1-h)};
    ref.samples=MisoSample.colors(ref.source,ref.box);
    if (ref.thumb) drawThumb(ref);
  }
  function showColorReset() {
    $('resample').hidden=!manualColors.size;
    $('references').hidden=!photos.length || (photos.length===1 && !manualColors.size);
    $('photos').hidden=photos.length<2;
  }
  function applyPhotos() {
    const sampled=MisoSample.combine(photos.map(ref=>ref.samples));
    for (const key of Object.keys(palettes)) {
      if (!manualColors.has(key)) model[key]=sampled[key] || character.initial[key];
    }
    showColorReset();
    refresh();
  }
  $('resample').onclick=()=>{
    manualColors.clear();
    applyPhotos();
  };
  function drawThumb({source,box,thumb}) {
    const size=Math.min(source.width,source.height,box.h*source.height*1.65);
    const x=clamp((box.x+box.w/2)*source.width-size/2,0,source.width-size);
    const y=clamp((box.y+box.h/2)*source.height-size/2,0,source.height-size);
    const c=thumb.getContext('2d');
    c.clearRect(0,0,thumb.width,thumb.height);
    c.drawImage(source,x,y,size,size,0,0,thumb.width,thumb.height);
  }
  function drawGuide() {
    const {source,box,rect:{x,y,sw,sh}}=active;
    pen.clearRect(0,0,photo.width,photo.height);
    pen.drawImage(source,x,y,sw,sh);
    const guide=new Path2D();
    guide.ellipse(x+(box.x+box.w/2)*sw,y+(box.y+box.h/2)*sh,box.w*sw/2,box.h*sh/2,0,0,2*Math.PI);
    const shade=new Path2D(guide);
    shade.rect(x,y,sw,sh);
    pen.fillStyle='#081e2166';pen.fill(shade,'evenodd');
    pen.strokeStyle='white';pen.lineWidth=4;pen.stroke(guide);
    $('size').value=Math.round(box.w*100/active.maxWidth);
    $('guide').textContent=!Object.keys(active.samples).length ?
      'No colors found here. Adjust the oval or choose colors by hand.' :
      photos.length>1 ? 'Center each oval on the face. All photos contribute to one palette.' :
      'Drag the oval onto the face to sample colors.';
  }
  function selectPhoto(ref) {
    active=ref;
    select($('photos'),ref.button);
    $('photoTitle').textContent='Photo '+(photos.indexOf(ref)+1)+' of '+photos.length;
    drawGuide();
  }
  function renderPhotos(index) {
    $('photos').replaceChildren();
    $('photo').hidden=$('resize').hidden=$('clear').hidden=!photos.length;
    $('photoIcon').hidden=!!photos.length;
    $('choose').textContent=photos.length?'Add photos':'Choose photos';
    $('choose').hidden=photos.length===limit;
    showColorReset();
    if (!photos.length) {
      active=null;
      pen.clearRect(0,0,photo.width,photo.height);
      $('photoTitle').textContent='Reference photos';
      $('guide').textContent=originalGuide;
      return;
    }
    photos.forEach((ref,i)=>{
      ref.button=button('', $('photos'), ()=>selectPhoto(ref));
      ref.button.setAttribute('aria-label','Photo '+(i+1));
      ref.thumb=document.createElement('canvas');
      ref.thumb.width=ref.thumb.height=92;
      ref.button.appendChild(ref.thumb);
      drawThumb(ref);
    });
    selectPhoto(photos[index]);
    applyPhotos();
  }
  function busy(flag) {
    $('save').disabled=$('choose').disabled=$('clear').disabled=$('resample').disabled=$('size').disabled=flag;
    for (const child of $('photos').children) child.disabled=flag;
  }
  window.misoError = text => {
    busy(false);
    $('save').textContent=saveLabel;
    message(text,true);
  };
  // Decode sequentially and keep just bounded canvases, so full-resolution
  // originals and their object URLs can be released after each import.
  window.misoPhoto=async (uri,face)=>{
    if (photos.length>=limit) return false;
    try {
      const image=new Image();
      image.src=uri;
      await image.decode();
      const source=document.createElement('canvas');
      const ratio=Math.min(1,960/Math.max(image.naturalWidth,image.naturalHeight));
      source.width=Math.max(1,Math.round(image.naturalWidth*ratio));
      source.height=Math.max(1,Math.round(image.naturalHeight*ratio));
      source.getContext('2d').drawImage(image,0,0,source.width,source.height);
      const scale=Math.min(photo.width/source.width,photo.height/source.height);
      const sw=source.width*scale,sh=source.height*scale;
      const ref={source,maxWidth:Math.min(1,.8*source.height/source.width),
        rect:{x:(photo.width-sw)/2,y:(photo.height-sh)/2,sw,sh}};
      const f=face || MisoSample.locate(source);
      setBox(ref,f.x+f.w/2,f.y+f.h/2,(f.w+.8*f.h*source.height/source.width)/2);
      photos.push(ref);
      return true;
    } catch {
      return false;
    }
  };
  window.misoPhotosDone=skipped=>{
    const firstNew=$('photos').children.length;
    if(photos.length>firstNew) renderPhotos(firstNew);
    busy(false);
    message(skipped ? 'Couldn’t read '+skipped+(skipped===1?' photo.':' photos.')+' Please check the file format.' : '',!!skipped);
  };
  $('choose').onclick=()=>{
    if (bridge) {
      busy(true);
      bridge.postMessage({action:'photo',remaining:limit-photos.length});
    } else $('file').click();
  };
  $('file').onchange=async()=>{
    const files=Array.from($('file').files);
    $('file').value='';
    if(!files.length) return;
    if(files.length>limit-photos.length) {
      window.misoError('Choose up to 6 photos in total. You can add '+(limit-photos.length)+' more.');
      return;
    }
    busy(true);
    let skipped=0;
    for (const file of files) {
      if (!/^image\/(jpeg|png)$/.test(file.type)) {skipped++;continue;}
      const url=URL.createObjectURL(file);
      try {if(!await window.misoPhoto(url,null)) skipped++;}
      finally {URL.revokeObjectURL(url);}
    }
    window.misoPhotosDone(skipped);
  };
  $('clear').onclick=()=>{
    const index=photos.indexOf(active);
    if(index<0) return;
    photos.splice(index,1);
    renderPhotos(Math.min(index,photos.length-1));
    message('');
    if(active) photo.focus();
    else $('choose').focus();
  };
  function sampleAt(cx,cy,width) {
    setBox(active,cx,cy,width);
    drawGuide();
    applyPhotos();
  }
  function moveBox(event) {
    const r=photo.getBoundingClientRect(), {rect,box}=active;
    sampleAt(((event.clientX-r.left)*photo.width/r.width-rect.x)/rect.sw,
             ((event.clientY-r.top)*photo.height/r.height-rect.y)/rect.sh,box.w);
  }
  photo.onpointerdown=e=>{photo.setPointerCapture(e.pointerId);moveBox(e);};
  photo.onpointermove=e=>{if(photo.hasPointerCapture(e.pointerId)) moveBox(e);};
  photo.onkeydown=e=>{
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if(!direction) return;
    e.preventDefault();
    const {box}=active;
    sampleAt(box.x+box.w/2+direction[0]*.02,box.y+box.h/2+direction[1]*.02,box.w);
  };
  $('size').oninput=()=>{
    const {box,maxWidth}=active;
    sampleAt(box.x+box.w/2,box.y+box.h/2,maxWidth*Number($('size').value)/100);
  };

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
