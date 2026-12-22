// The display has its own low-resolution pixel grid. Widen the sky for
// landscape and add headroom for portrait instead of stretching the sprites.
const drawPowerScreen=(()=>{
  const ink='#100e26',snow='#fff9dc',gold='#ffdc4b',ice='#7df9ef',rose='#ff708d';
  const letters={
    B:'111110/110011/110011/111110/110011/110011/111110',
    E:'111111/110000/110000/111110/110000/110000/111111',
    A:'011110/110011/110011/111111/110011/110011/110011',
    T:'111111/001100/001100/001100/001100/001100/001100',
    S:'011111/110000/110000/011110/000011/000011/111110',
    P:'111110/110011/110011/111110/110000/110000/110000',
    R:'111110/110011/110011/111110/111100/110110/110011',
    I:'1111/0110/0110/0110/0110/0110/1111',
    N:'110011/111011/111011/111111/110111/110111/110011',
    Y:'110011/110011/110011/011110/001100/001100/001100',
    '!':'11/11/11/11/11/00/11',
  };
  const note='0001100/0001110/0001111/0001101/0001100/0111100/1111100/0111000';
  const star='00100/00100/11111/00100/00100';
  const glyphs=new Map();
  function bitmap(key){
    if(!glyphs.has(key))glyphs.set(key,(letters[key]||key).split('/'));
    return glyphs.get(key);
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let c,lastPhase,lastFrame,canvas;
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function sprite(key,x,y,color){
    bitmap(key).forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='1')rect(x+i,y+j,1,1,color);
    });
  }
  function word(text,x,y,face,edge){
    for(const ch of text){
      sprite(ch,x,y+2,ink);
      sprite(ch,x,y+1,edge);
      sprite(ch,x,y,face);
      x+=bitmap(ch)[0].length+1;
    }
  }
  function box(x,y,w,h,color){
    rect(x+1,y,w-2,h,color);
    rect(x,y+1,w,h-2,color);
  }
  function skyline(w,h,frame,awake){
    const left=-Math.ceil(w/2),top=-Math.ceil(h/2),ground=Math.floor(h/2)-4;
    const palette=awake?['#191638','#2b2358','#423082','#8152ac','#fa817f']:
                        ['#111329','#191c3b','#252757','#403d76','#7163a4'];
    rect(left,top,w,h,palette[0]);
    for(const [i,y] of [-12,0,ground-11,ground-6].entries())rect(left,y,w,h,palette[i+1]);
    let seed=19;
    const next=()=>{seed=(seed*16807)%2147483647;return seed};
    for(let i=0;i<w;i++){
      const x=next()%w+left,y=next()%(ground-8-top)+top;
      if(Math.abs(x)<34&&y>=-19)continue;
      const lit=(i+Math.floor(frame/8))%9===0;
      rect(x,y,1,1,lit?snow:'#6666a3');
    }
    for(let x=left-4;x<w/2;x+=5){
      const inFront=!awake&&x<14&&x+4>-14;
      const y=Math.max(ground-4-next()%7,inFront?23:0);
      if(y>=ground)continue;
      rect(x,y,4,12,'#262245');
      if(!inFront&&x%3===0)rect(x+2,y-2,1,3,'#262245');
      rect(x+1,y+1,1,1,x%2?gold:'#7c80cb');
      rect(x+2,y+3,1,1,'#7677b4');
    }
    rect(left,ground,w,4,ink);
    rect(left,ground+1,w,1,awake?'#eb7196':'#403b72');
  }
  function title(ms){
    // Land each part on the four notes in beat-audio.js.
    const slide=at=>Math.max(0,4-Math.floor((ms-at)/23));
    word('BEAT',-18,-13+slide(0),snow,'#8d87fc');
    if(ms>=135){
      word('SPRINT',-19-slide(135),-2,gold,'#e15237');
      rect(-28,0,7,1,rose);rect(-32,2,10,1,gold);rect(-26,4,5,1,rose);
    }
    if(ms>=245){
      const y=-14+slide(245);
      rect(12,y,1,10,'#b3b4f6');
      for(let j=0;j<3;j++)for(let i=0;i<5;i++)
        rect(13+i*2,y+2*j+(i>1?1:0),2,2,(i+j)%2?ink:snow);
    }
    if(ms>=415){
      sprite(star,30-slide(415),-15,snow);
      sprite(star,-26,-18,gold);
      for(let x=-16;x<16;x+=2)for(let i=0;i<2;i++)
        rect(x,9+2*i,2,2,(x/2+i)%2?'#afadff':ink);
    }
  }
  function goodbye(frame){
    const wave=frame%8<4;
    // Boots, mitts and wrist all overlap the outline of the shell.
    box(-11,6,8,4,ink);box(3,6,8,4,ink);
    rect(-10,7,6,2,'#665196');rect(4,7,6,2,'#665196');
    box(-16,0,6,6,ink);box(-15,1,4,4,snow);
    const hand=wave?-9:-6;
    rect(11,hand+3,5,1-hand,ink);rect(12,hand+3,3,-hand,'#7666cd');
    box(11,hand,6,6,ink);box(12,hand+1,4,4,snow);
    rect(12,hand-1,1,3,snow);rect(14,hand-1,1,3,snow);
    rect(17,hand-3,1,2,gold);rect(19,hand-1,2,1,gold);
    box(-12,-14,24,22,ink);box(-11,-13,22,20,'#51409b');
    box(-11,-13,22,18,'#9184ef');rect(-10,-13,20,1,'#dcd2ff');
    box(-10,-12,20,11,ink);box(-9,-11,18,9,'#1d2745');
    for(const x of [-7,3]){
      sprite('0110/1111/1001',x,-9,ice);rect(x,-5,3,1,rose);
    }
    sprite('10001/01110',-2,-6,snow);
    rect(-9,1,5,1,ink);rect(-7,-1,1,5,ink);
    box(4,1,3,3,'#ce344f');rect(5,1,1,1,'#ffa896');
    box(7,-1,3,3,'#4acef9');rect(8,-1,1,1,snow);
    rect(-2,3,4,1,'#443485');
    word('BYE!',-12,12,snow,'#6143b5');
  }
  return (phase,t)=>{
    if(phase!=='boot'&&phase!=='shutdown')return;
    const still=motion.matches;
    const frame=still?0:Math.floor(t/50);
    canvas??=document.getElementById('powerArt');
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const pixel=Math.min(w/82,h/52);
    const width=Math.round(w/pixel),height=Math.round(h/pixel);
    if(lastPhase===phase&&lastFrame===frame&&canvas.width===width&&canvas.height===height)return;
    lastPhase=phase;lastFrame=frame;
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    c=canvas.getContext('2d');
    c.setTransform(1,0,0,1,Math.ceil(width/2),Math.ceil(height/2));
    const boot=phase==='boot',ms=still?700:t;
    skyline(width,height,frame,boot);
    if(boot)title(ms);else goodbye(frame);
    const rise=Math.min(7,Math.floor(ms/85))*(boot?-1:1);
    sprite(note,-35,(boot?-8:-15)+rise,ice);
    sprite(note,27,(boot?3:-13)+rise,rose);
  };
})();
