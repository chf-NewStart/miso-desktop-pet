// Pocket Punch · ring sprites. All geometry is in the facing-right fighter's frame.
const ink='#160f25', gold='#ffda74', white='#fff6d9', shade='#9ca4c0'
const kits=[
 ['#982441','#591d3a','#dc4353','#ffbd7c','#b75e49'],
 ['#21866f','#103949','#68c893','#ffbd7c','#ab5346'],
 ['#be5130','#692434','#fc9450','#e99a64','#934338'],
 ['#098596','#0f405e','#42d4be','#c3764c','#733931']
]
const gloves=[
 ['#ed293c','#8d1532','#ff6e57','#490f2d'],
 ['#2575f8','#233995','#6bdcff','#1c2053']
]
const paths=new Map()
const path=d=>{if(paths.size>1200) paths.clear(); if(!paths.has(d))paths.set(d,new Path2D(d)); return paths.get(d)}
const {min,max,hypot,sin,cos,atan2,PI,sqrt}=Math
const clamp=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
function joint(x,y,u,v,a,b){
 const dx=u-x,dy=v-y,d=max(.01,hypot(dx,dy))
 const w=(a*a-b*b+d*d)/(2*d),h=sqrt(max(0,a*a-w*w))
 return [x+(dx*w-dy*h)/d,y+(dy*w+dx*h)/d]
}
export function drawBoxer(c,f,side,t,heads,gap=170){
 const [base,dark,edge,skin,tan]=kits[f.id], [red,ruby,hot,wine]=gloves[side]
 const p=f.pose,phase=f.phase||0, move=p==='walk', hit=p==='hit', ko=p==='ko', win=p==='win'
 const upper=p==='uppercut', hook=p==='hook', heavy=p==='heavy', jab=p==='jab'
 const striking=jab||p==='cross'||heavy||hook||upper, tee=f.id===3
 const e=striking?clamp(f.extend||0):0
 const wind=p==='charge'?.42+.58*(f.charge||0):striking?(1-e)*max(0,1-3*phase)*(heavy?.95:.4):0
 // The hips initiate the turn. Shoulder and cuff finish their return later.
 const impact=heavy?.25:jab?.3125:upper?.346:hook?.357:.333
 const retract=striking?clamp((phase-impact)/(1-impact)):0
 const after=sin(PI*retract)*(1-retract)
 const drive=clamp(e+.26*sin(PI*e)*(retract?-.15:1)+.24*after)
 const roll=clamp(e+.48*after)
 const drop=ko?clamp(phase*1.85):0
 const fall=drop*drop*(3-2*drop)
 const shock=(hit||ko)?(ko?1-fall:1-phase*phase)*(.78+.22*sin((ko?drop:phase)*PI*2)):0
 const duck=p==='duck'?1:f.low?.7:0
 const guard=p==='block'?1:0
 const cycle=t*.137+side*1.1+f.id*.9
 const breath=sin(cycle), rock=sin(cycle*.5), step=move?sin(t*.31):0
 const beat=win?sin(t*.21):breath
 const bend=duck*24+guard*6+wind*10+42*fall
 const reach=upper||hook?0:min(12,max(-24,gap-(heavy?171:163)))
 const lean=((jab?13:heavy?21:16)+reach*.55)*drive
 const hx=lean+rock*2-8*wind-9*shock-20*fall+step*4
 const hy=-70+beat*2.5+bend+Math.abs(step)*3+drive*(upper?-5:-1)
 // The same spine rotates the jacket and anchors both shoulder sockets.
 const dx=6+roll*((jab?12:heavy?17:15)+reach*.45)-15*shock-9*wind+duck*5-13*fall-6*Number(win)
 const spine=54-5*duck-3*wind-5*fall
 const dy=sqrt(spine*spine-dx*dx)
 const sx=hx+dx, sy=hy-dy
 const chinX=sx+4+roll*3-8*shock-7*fall+rock*1.3+2*after
 const chinY=sy+3+breath-6*shock+5*fall-3*roll
 const twist=roll*(jab?-.18:1)
 const chest=mix(18,-14,twist)
 c.save()
 c.translate(f.x,386)
 c.scale(side?-1:1,1)
 c.lineCap='round';c.lineJoin='round'
 function art(d,color,width=0,outline=ink){
   const a=path(d)
   if(color){c.fillStyle=color;c.fill(a)}
   if(width){c.strokeStyle=outline;c.lineWidth=width;c.stroke(a)}
 }
 function dot(x,y,a,b,col,w=0,angle=0){
   c.beginPath();c.ellipse(x,y,a,b,angle,0,2*PI);c.fillStyle=col;c.fill()
   if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
 }
 function line(x,y,u,v,width,color){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function at(x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
 function segment(x,y,u,v,len,fn){
   at(x,y,atan2(v-y,u-x))
   c.scale(hypot(u-x,v-y)/len,1)
   fn();c.restore()
 }
 function check(d){
   if(f.id!==1)return
   c.save();c.clip(path(d))
   for(let a=-56;a<56;a+=13){
      line(-44,a,46,a+6,4,'#0d283c99')
      line(a,-40,a-4,40,4,'#081c2c88')
      line(a+4,-40,a,40,.9,'#a4ea9377')
      line(-44,a+4,46,a+10,.9,'#fffcb74d')
   }
   c.restore()
 }
 // Rubber soles, two-tone leather uppers, ankle tape and laces.
 function shoe(x,y,r,far){
   at(x,y,r)
   art('M-11 -13L7 -12 9 -3Q15 0 21 1Q29 2 28 10Q28 14 17 14L-10 14Q-15 14 -14 7Z',far?shade:white,2.5)
   art('M-12 -8L6 -9 16 1 7 5 -13 6Z',far?ruby:red,1.6)
   art('M-12 -5L-3 3 12 -1 9 2 -4 6 -13 1Z',white)
   art('M-14 6Q6 10 28 7L28 10Q28 14 17 14H-11Q-14 14 -14 10Z',far?'#727798':white,1.8)
   art('M-11 10H-6M-2 11H9M8 -6L2 -4M12 -3L6 -1',null,1.7,ink)
   art('M-12 -13L8 -14 9 -8 -12 -7Z',white,1.9)
   art('M-10 -10H5',null,1.5,red)
   c.restore()
 }
 function leg(far){
   const s=far?1:-1, lift=max(0,-s*step)
   // The ball of the back foot stays planted while the heel turns.
   const pivot=far?-.11*lift:(jab?.19:.39)*drive+.19*lift
   const ax=s*(33+step*9)+fall*(far?19:34)+(far?drive*5:24*(1-cos(pivot))+14*sin(pivot))
   const ay=-14-(far?4:0)-lift*10-(far?0:24*sin(pivot)+14*(cos(pivot)-1))
   const x=hx+(13-4*max(0,twist))*s, y=hy+4+s*2*drive
   const span=max(.1,hypot(x-ax,y-ay))
   const bendRadius=far?32:30
   const knee=min(far?21:15,sqrt(max(0,bendRadius*bendRadius-span*span*.25)))
   const kx=mix((x+ax)*.5+knee*(ay-y)/span,far?24:-2,fall)
   const ky=mix((y+ay)*.5-(far?knee*(ax-x)/span:2),far?-43:-24,fall)
   const navy=far?'#23203a':'#373452', blue=far?'#414465':'#62658e'
   line(x,y,kx,ky,33,ink);line(kx,ky,ax,ay,26,ink)
   line(x,y,kx,ky,27,navy);line(kx,ky,ax,ay,21,navy)
   segment(kx,ky,ax,ay,30,()=>{
     art('M-5 -12L9 -13 15 -10 23 -11 26 -9 31 -9 31 9 21 9 11 12 -1 11Z',navy,1.8)
     art('M-6 6L10 -5 8 1 16 -3 11 5 26 8 10 10 1 10Z','#17162e')
     art('M2 -10L9 -11 18 -7 14 -6 26 -6 26 -3 12 -3Z',blue)
     art('M2 -11L10 -11 19 -9 27 -9',null,1.8,far?edge:gold)
   })
   segment(x,y,kx,ky,32,()=>{
     art('M-3 -13Q13 -17 33 -14Q44 -9 45 -2L41 7 26 12 10 14 -4 12Z',navy)
     art('M2 11L13 2 12 8 24 3 19 8 35 9 24 13 5 14Z','#16152b')
     art('M2 -13Q16 -16 34 -13L40 -8 28 -10 23 -8 10 -8Z',blue)
     art('M-2 -8Q15 -11 32 -9L39 -6',null,3,far?dark:base)
     art('M-2 -10Q17 -13 32 -11',null,1.5,far?edge:gold)
     art('M24 -4L34 -7 28 -1 40 -3 28 3 32 -2Z',ink)
   })
   shoe(ax,ay,pivot,far)
 }
 function torso(){
   at(hx,hy,atan2(sx-hx,hy-sy))
   c.scale(1,hypot(sx-hx,sy-hy)/52)
   art('M-24 -8Q1 -1 24 -9L24 5Q7 13 -24 7Z',dark,2.7)
   const jacket='M-26 -2L-29 -8 -26 -15Q-33 -41 -25 -53L-16 -59L16 -60Q31 -56 30 -34L27 -19 30 -11 28 -4Q12 6 -26 -2Z'
   art(jacket,base,3.1);check(jacket)
   art('M-26 -51Q-17 -37 -1 -30L-10 -29 6 -18 -4 -20Q5 -9 20 -10L15 -6 27 -7Q5 4 -25 -3L-28 -9 -24 -13Z',dark)
   art('M24 -49Q31 -36 25 -20L28 -12 24 -9 20 -13Q25 -25 18 -34Z',edge)
   art('M26 -39Q30 -31 26 -19L28 -15',null,1.7,gold)
   art('M-23 -7Q0 -2 20 -6M-20 -12L-5 -9M16 -15L24 -18',null,1.5,ink)
   const zip=9-19*twist
   if(tee){
     art('M-13 -55Q-2 -33 15 -51L13 -60Z',dark,2)
     art('M6 -30L13 -31 6 -23 10 -23 -1 -14 2 -21 -3 -21Z',gold,1.25)
   }else{
     line(zip,-47,zip+2,0,3.5,ink);line(zip+.5,-42,zip+2,-4,1,shade)
     line(zip-14,-20,zip-19,-12,3,ink)
     if(f.id===2){
       art('M-22 -59L0 -43 19 -58 22 -52 2 -32 -20 -42Z',dark,2.4)
       art('M-23 -58L-13 -42 -2 -45 -8 -36 2 -33 0 -42Z',edge)
       dot(zip-4,-23,2,2,gold,1)
     }else{
       const hood='M-28 -41Q-42 -60 -29 -70L18 -65 24 -54Q19 -43 6 -40L-11 -36Z'
       art(hood,base,2.7);check(hood)
       art('M-34 -59Q-30 -45 -18 -43L-24 -41 -8 -37 8 -41Q-17 -49 -15 -59Z',dark)
       art('M-34 -57Q-31 -47 -22 -45',null,2,edge)
       for(const s of [-1,1]){
         let a=zip+s*6,b=a+s*2-6*e+8*after+3*shock+beat
         dot(a,-43,2.4,2.4,ink)
         line(a,-42,b,-25+3*s,3,ink);line(a,-42,b,-25+3*s,1.7,white)
         dot(b,-24+3*s,1.5,2,gold,.9)
       }
     }
   }
   c.restore()
 }
 function glove(x,y,a,far,active){
   at(x,y,a)
   if(active&&e>.38){
     c.save();c.globalAlpha*=clamp((e-.38)*2)*.8
     c.scale(e,1)
     art('M-4 -18Q-38 -19 -85 -9L-26 -11 -52 -5 -2 -3Z',red)
     art('M-9 -17L-53 -14 -20 -14 -73 -7 -14 -11Z',white)
     art('M-9 14L-69 19 -14 6Z',hot)
     art('M-6 15L-43 18 -12 11Z',gold)
     c.restore()
   }
   art('M-17 -15Q-7 -24 11 -18Q24 -14 21 6Q19 19 8 19L-11 17Q-21 15 -21 5Z',red,2.9)
   art('M-19 -9Q-9 -13 -9 -5Q-8 8 3 8Q15 11 20 0Q19 18 8 18L-12 16 -20 11Z',ruby)
   art('M-12 -14Q1 -23 13 -15Q20 -10 18 -1L13 -7 9 -6Q0 -15 -12 -14Z',hot)
   art('M-5 -16Q3 -19 11 -14L5 -14 7 -11Z',white)
   art('M16 -12Q21 -6 19 2',null,1.7,gold)
   art('M-16 0Q-13 -6 -4 -3Q8 0 8 7Q7 12 2 12L-11 11 -19 7Z',ruby,1.8)
   art('M-14 0Q-10 -5 1 1L5 5Q-4 1 -13 4Z',red)
   art('M-29 -13L-16 -15Q-11 -3 -15 14L-29 13Q-34 0 -29 -13Z',ruby,2.3)
   art('M-26 -13L-18 -14Q-14 0 -18 13L-26 13Q-30 3 -26 -13Z',white,1.3)
   art('M-27 5L-17 5 -18 12 -25 12Z',shade)
   art('M-25 -6L-19 -7 -19 0 -23 2 -25 0Z',wine)
   art('M-23 -5L-20 -5 -23 -1Z',gold)
   if(far){dot(-21,0,1,1,white)}
   c.restore()
 }
 function arm(far){
   const active=striking&&far===jab
   const socket=(far?chest:-chest)
   const x=sx+(socket*dy-4*dx)/spine
   const y=sy+7+socket*dx/spine*.5-(active?roll*13:0)
   let u=chinX+(far?44:1)+sin(cycle+.3)*2, v=chinY+(far?-9:-3)+beat*1.7
   if(!far&&(p==='idle'||move)){u-=2;v+=8}
   if(guard){u=chinX+(far?37:16);v=chinY+(far?-15:-12)}
   if(wind){u-=wind*(far?2:3);v+=wind*(far?-5:4)}
   if(far&&!jab&&striking){u-=20*e;v-=5*e}
   if(win){u=x+(far?39:-40);v=y-52+9*(far?beat:-beat)}
   if(hit||ko){u+=shock*(far?-4:5);v+=shock*(far?15:4)}
   if(ko){u=mix(u,x+25,fall);v=mix(v,y+44,fall)}
   if(active){
      const arc=sin(e*PI)
      const target=min(max(92,gap-(upper?44:29)),151)
      u=mix(u,target,e)+after*5
      v=mix(v,f.low?-93:upper?-155:hook?-140:-131,e)+arc*(upper?28:hook?-16:heavy?8:0)+after*7
   }
   const a=34,b=50
   const distance=hypot(u-x,v-y), length=max(b-a+2,min(a+b-.48,distance))
   const angle=atan2(v-y,u-x)
   u=x+cos(angle)*length; v=y+sin(angle)*length
   let [ex,ey]=joint(x,y,u,v,a,b)
   if(win&&!far){ex=2*(x+cos(angle)*((a*a-b*b+length*length)/(2*length)))-ex; ey=2*(y+sin(angle)*((a*a-b*b+length*length)/(2*length)))-ey}
   line(x,y,ex,ey,29,ink)
   line(ex,ey,u,v,23,ink)
   line(ex,ey,u,v,18,skin)
   segment(ex,ey,u,v,b,()=>{
     art('M-7 -6L6 -3 15 -7 29 -6 29 7 1 9 -8 6Z',tan)
     art('M-2 -8L11 -8 20 -6 10 -6 7 -3Z','#ffe0a3')
     art('M13 -10L22 -11 23 10 13 10Z',white,1.8)
     art('M16 -9L17 9',null,1.5,shade)
   })
   segment(x,y,ex,ey,a,()=>{
     if(tee){
       art('M11 -12L32 -11Q46 -10 44 1Q41 13 29 12L15 11Z',skin)
       art('M18 0L21 6 32 8 41 5Q37 15 23 11L16 10Z',tan)
       art('M18 -9L32 -9 26 -6Z','#ffdd98')
       c.scale(.58,1)
     }
     const sleeve='M-9 -10Q-1 -16 12 -14L22 -13 31 -15 40 -10Q47 -4 43 6L38 12 23 14 15 13Q-4 17 -11 8Q-17 1 -9 -10Z'
     art(sleeve,base,2.5);check(sleeve)
     art('M-11 2Q-1 9 12 6L9 2 24 7 19 2 31 6 39 -1 37 8 42 5 37 11 24 13 16 12Q-8 16 -11 2Z',dark)
     art('M-11 -5Q-4 -15 10 -13L17 -10 9 -10 14 -7 1 -9Z',edge)
     art('M-10 -6Q-5 -12 2 -12',null,1.7,gold)
     art('M14 9L27 7 24 10 34 6M22 -12L29 -9',null,1.5,ink)
     if(tee)art('M33 -14L31 12 39 10 41 -9Z',dark,2)
   })
   glove(u,v,atan2(v-ey,u-ex),far,active)
 }
 dot(0,-1,68+lean*.42,10,'rgba(17,9,39,.39)')
 dot(0,-1,52,6,'rgba(20,6,31,.33)')
 leg(true);leg(false)
 line(hx-12,hy,hx+13,hy,22,'#212037')
 arm(true)
 torso()
 // Taper the neck inside the collar, with the upper end hidden by the jaw.
 const neckX=sx-dx*.12
 at(neckX,sy+6,atan2(chinX-neckX,sy+16-chinY))
 art('M-13 -4L-10 -24 9 -24 13 -5Q3 8 -13 -4Z',tan,2.6)
 art('M-12 -4Q1 3 12 -6L10 -1Q1 8 -12 -1Z',dark,1.6)
 c.restore()
 const mood=win?3:hit||ko?2:striking||guard||wind||duck?1:0
 const img=heads?.[f.id]?.[mood]||heads?.[f.id]?.[0]
 at(chinX,chinY,.04*rock+.1*e+.14*duck-.36*shock-.38*fall-.1*Number(win))
 if(img?.width){
   const ratio=img.width/img.height*(f.id===0?1.08:1)
   const height=min(94,105/ratio),width=height*ratio
   c.drawImage(img,-width*.56,-height,width,height)
 }else{
   dot(-6,-43,43,45,skin,3)
   dot(6,-43,3,6,ink);dot(25,-43,3,6,ink)
 }
 c.restore()
 arm(false)
 c.restore()
}

