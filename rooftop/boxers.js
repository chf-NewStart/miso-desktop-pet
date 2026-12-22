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
// Sampled from our Kling jab / cross. Normalize around contact, cutting
// the baked-in freeze (the match owns hitstop). Fill the two-frame jump
// approaching contact so the glove travels through the intervening space.
const tracks={
 jab:{at:5/16, cuff:[0,.01,.027,.06,.101,.52,1], chest:[0,.045,.11,.15,.2,.6,1],
      pull:[1,.667,.229,.056,0], unwind:[1,.86,.465,.093,0], dip:[0,9,1,-1,0]},
 cross:{at:7/21, cuff:[0,0,0,.01,.018,.45,1], chest:[0,0,0,.09,.3,.65,1],
        pull:[1,.887,.366,.099,0], unwind:[1,.936,.731,.231,0], dip:[0,2,14,6,0]}
}
function sample(points,u){
 const frame=clamp(u)*(points.length-1), i=min(points.length-2,Math.floor(frame))
 return mix(points[i],points[i+1],frame-i)
}
function joint(x,y,u,v,a,b){
 const dx=u-x,dy=v-y,d=max(.01,hypot(dx,dy))
 const w=(a*a-b*b+d*d)/(2*d),h=sqrt(max(0,a*a-w*w))
 return [x+(dx*w-dy*h)/d,y+(dy*w+dx*h)/d]
}
export function drawBoxer(c,f,side,t,heads,gap=170){
 const [base,dark,edge,skin,tan]=kits[f.id], [red,ruby,hot,wine]=gloves[side]
 const build=[1,.94,1.08,1.03][f.id]
 const light=['#ffe1a8','#ffe1ac','#ffc388','#ecaa75'][f.id]
 const deep=['#843d37','#883c33','#75362b','#592934'][f.id]
 const p=f.pose,phase=f.phase||0, move=p==='walk', hit=p==='hit', ko=p==='ko', win=p==='win'
 const upper=p==='uppercut', hook=p==='hook', heavy=p==='heavy', jab=p==='jab'
 const striking=jab||p==='cross'||heavy||hook||upper
 const track=tracks[p]
 const impact=track?.at??(heavy?9/36:upper?9/26:10/28)
 const retract=striking?clamp((phase-impact)/(1-impact)):0
 const start=clamp(phase/impact)
 const e=track?(retract?sample(track.pull,retract):sample(track.cuff,start)):striking?clamp(f.extend||0):0
 const load=track?sin(PI*start)*(.12+.18*Number(!jab)):0
 const wind=p==='charge'?.42+.58*(f.charge||0):track?load:striking?(1-e)*max(0,1-3*phase)*(heavy?.95:.4):0
 // The hips start the turn. On the return the chest trails the fist.
 const after=sin(PI*retract)*(1-retract)
 const roll=track?(retract?sample(track.unwind,retract):sample(track.chest,start)):clamp(e+.48*after)
 const drive=track?clamp(roll+.15*sin(PI*start)-.1*after):clamp(e+.26*sin(PI*e)*(retract?-.15:1)+.24*after)
 const drop=ko?clamp(phase*1.85):0
 const fall=drop*drop*(3-2*drop)
 // Contact comes before recoil. A full snap during hitstop makes the
 // punch look like it fell short, especially under the chin.
 const shock=hit?sample([.18,.91,1,.81,.53,.22,0],phase):ko?(1-fall)*.78:0
 const fold=f.reaction==='body'?shock:0
 const pop=f.reaction==='uppercut'?shock:0
 const snap=f.reaction==='hook'?shock:0
 const duck=p==='duck'?1:f.low?.7:0
 const guard=p==='block'?1:0
 const cycle=t*.137+side*1.1+f.id*.9
 const breath=sin(cycle), rock=sin(cycle*.5), stride=((f.stride||0)%36+36)%36
 const walking=clamp(f.walkWeight??Number(move)), spread=min(stride,36-stride)*walking
 // Each boxer settles on a slightly different beat. Keep the heels,
 // pelvis, guard and rib cage on the same weight shift.
 const idle=p==='idle'?1-walking:0
 const rhythm=t*(.162+f.id*.005)+side*2.3+f.id*1.6
 const idleBeat=idle*sin(rhythm)
 const sway=idle*sin(rhythm*.5+.4)
 const beat=win?sin(t*.21):breath*(1-.65*idle)
 const scoop=upper?sin(PI*start):0
 const coil=hook?sin(PI*start):0
 const bend=duck*29+guard*4+wind*7+65*fall+18*scoop+5*coil+10*fold-4*pop
 const reach=upper||hook?0:min(12,max(-24,gap-(heavy?178:170)))
 const lean=((jab?11:heavy?17:13)+reach*.55)*drive
 const hx=lean+rock*2-8*wind-9*shock-20*fall+spread*.1+3.7*sway-7*coil-5*scoop+3*drive*Number(upper)
 const hy=-94+beat*1.9+bend+spread*.16+drive*(upper?-6:-1)+4.7*idleBeat
 // The same spine rotates the chest and anchors both shoulder sockets.
 const dx=3+roll*((jab?12:heavy?17:15)+reach*.45)-15*shock-9*wind+duck*5-13*fall-6*Number(win)+idleBeat*1.5+sway+24*fold-8*pop-6*snap-6*coil
 const spine=60-5*duck-3*wind-5*fall
 const dy=sqrt(spine*spine-dx*dx)
 const sx=hx+dx, sy=hy-dy
 const chinX=sx+4+roll*3-8*shock-7*fall+rock*1.3+2*after+8*fold-5*snap
 const chinY=sy-5+breath*.7-6*shock+5*fall-3*roll+12*fold-7*pop
 const twist=roll*(jab?-.18:1)-.38*coil
 const chest=mix(21,-17,twist)*build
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
 function boot(x,y,r,far,kx,ky){
   const leather=far?'#212031':'#32324e'
   // The collar and laces follow the shin. Only the foot pivots about the toe.
   const shin=atan2(kx-x,y-ky)
   at(x,y,shin)
   c.scale(1,min(1,hypot(kx-x,ky-y)/33))
   art('M-10 -23L10 -23 10 -5Q9 4 0 5Q-10 5 -10 -5Z',leather,2.3)
   art('M-9 -20L-5 -20 -5 -2 -9 0Z',far?ruby:red)
   art('M4 -21L9 -21 9 -2 5 -2Z',far?ruby:red)
   art('M-10 -23L10 -23 10 -19 -10 -19Z',white,1.5)
   art('M1 -16L9 -16M1 -12L9 -12M1 -8L9 -8M2 -4L9 -4',null,1.5,white)
   c.restore()
   at(x,y,r)
   art('M-9 -4Q-14 0 -11 10L26 10Q29 5 22 2L15 0Q10 -2 8 -5',leather,2.3)
   art('M-8 -5L7 -5 11 -1 0 3 -9 0Z',leather)
   art('M-10 -1L-7 -4 -5 3 -10 6Z',far?ruby:red)
   art('M-6 -3L1 1 15 0 9 3 -2 6 -7 2Z',far?shade:white)
   art('M6 -3L11 -5M10 -1L14 -3',null,1.5,white)
   art('M-12 6Q8 9 26 6L26 10Q25 12 17 12L-10 12Q-13 12 -12 6Z',far?shade:white,1.8)
   art('M-7 9L1 9M16 9H23',null,1.3,ink)
   c.restore()
 }
 function leg(far){
   const sideSign=far?1:-1
   // A stopped step retains its last footprint. Weight only eases the lift.
   const step=min(stride,36-stride)
   const lift=max(0,sideSign*sin(stride*PI/18))*walking
   const heel=track?(retract?sample([1,.99,.82,.43,0],retract):
     sample(jab?[0,.38,.7,.88,1]:[0,.02,.24,.7,1],start)):drive
   const pivot=far?-.065*lift:.095-.075*idleBeat+(track?(jab?.36:.53):.34)*heel+.06*lift
   // Counter the fighter's lunge at the rear toe. Bring that foot through on recovery.
   // Keep the lunge distances aligned with the move table in logic.js.
   const stepIn=jab?5:heavy?18:hook?12:upper?8:9
   const through=clamp((retract-.17)/.69)
   const catchUp=through*through*(3-2*through)
   const plant=striking&&!far?stepIn*(start-catchUp):0
   const slide=striking?(far?sin(PI*start):sin(PI*through)):0
   const toeX=sideSign*(30+step)+fall*(far?27:31)+25-plant
   const toeY=-(far?4:0)-3*lift-2.2*slide
   const ax=toeX-25*cos(pivot)+12*sin(pivot)
   const ay=toeY-25*sin(pivot)-12*cos(pivot)
   const x=hx+(13-3*max(0,twist))*sideSign, y=hy+1+sideSign*2*drive
   const span=max(.1,hypot(ax-x,ay-y))
   const flex=min(far?24:16,sqrt(max(30,(far?44:42)**2-span*span*.25)))
   const ky=mix((y+ay)*.5-(far?flex*(ax-x)/span:1.5),far?-45:-26,fall)
   const kx=mix(min((x+ax)*.5+flex*(ay-y)/span,ax+(ay-ky)*.90),far?23:-3,fall)
   line(x,y,kx,ky,26,ink);line(kx,ky,ax,ay,20,ink)
   line(x,y,kx,ky,21,far?tan:skin);line(kx,ky,ax,ay,15,far?tan:skin)
   segment(kx,ky,ax,ay,42,()=>{
     art('M-5 -8L4 -9Q13 -12 23 -8L34 -7 35 7 27 7Q8 13 -6 7Z',far?tan:skin,1.8)
     art('M-4 4L2 6 6 2 21 4 28 1 30 6Q16 10 0 8Z',far?deep:tan)
     art('M1 -7L10 -8 19 -7 11 -5 4 -5Z',light)
   })
   // Knit the knee into the calf without an outline cutting through the joint.
   dot(kx,ky-2,9.2,8,far?tan:skin)
   at(kx,ky)
   art('M-8 -4Q-6 4 3 6L-4 6 -8 2Z',far?deep:tan)
   art('M4 -5L8 -2 6 3 5 0Z',far?skin:light)
   c.restore()
   boot(ax,ay,pivot,far,kx,ky)
   // Satin legs rotate independently beneath the gathered waistband.
   segment(x,y,kx,ky,42,()=>{
     const trunks='M-8 -14Q10 -18 29 -20L32 -4 33 15Q13 21 -7 15Z'
     art(trunks,far?dark:base,2.5)
     art('M-6 7L9 3 16 6 12 1 27 7 31 13Q8 18 -4 14Z',dark)
     art('M-3 -11Q9 -10 23 -15L14 -10 24 -9 8 -6Z',edge)
     art('M0 -13Q14 -15 29 -18L30 -13Q11 -10 1 -10Z',far?shade:white)
     art('M27 -19L30 -19 33 14 30 15Z',gold,1)
     art('M13 3L25 5 16 0 24 1',null,1.2,dark)
   })
 }
 function torso(){
   at(hx,hy,atan2(dx,dy))
   c.scale(build,spine/60)
   // Clavicle, pectorals and obliques turn as one with the shoulder girdle.
   const outline='M-20 -1Q-18 -14 -25 -29Q-32 -41 -29 -53Q-26 -64 -13 -63L-9 -68 11 -68 15 -63Q30 -62 30 -48Q32 -42 26 -32Q21 -21 20 -3Z'
   const turn=max(0,twist)
   art(outline,skin,3)
   c.save();c.clip(path(outline))
   art('M-26 -55Q-21 -38 -12 -36L-8 -33 -16 -32 -8 -25 -12 -23 -4 -13 -4 -4 -20 -4Q-18 -19 -25 -32Q-30 -44 -26 -55Z',tan)
   // On a rear-hand punch the visible flank widens and the sternum turns away.
   c.save()
   c.globalAlpha*=turn
   art('M-28 -59Q-12 -54 8 -47L16 -39Q2 -35 -5 -26L-2 -19 -12 -7 -25 -11Z',tan)
   art('M-25 -56Q-8 -58 7 -46L-6 -45 -16 -33 -20 -35Z',skin)
   art('M-21 -52Q-11 -54 -4 -49L-14 -48Z',light)
   art('M-14 -24Q-9 -31 4 -34',null,1.45,deep)
   c.restore()
   c.save()
   c.translate(21*turn+9*min(0,twist),-2*turn)
   c.scale(1-.38*turn,1)
   art('M-16 -56Q-5 -55 4 -51L18 -56 15 -63 -13 -62Z',tan)
   art('M-19 -39Q-6 -34 6 -38Q16 -35 27 -41L24 -35 9 -32 5 -34 -7 -31 -16 -34Z',tan)
   art('M-12 -35Q0 -32 6 -36M9 -35Q18 -32 25 -38M6 -38L6 -44',null,1.4,deep)
   art('M-12 -54L1 -50M9 -50L18 -54M-12 -29L-5 -24M20 -28L17 -21',null,1.4,tan)
   c.restore()
   art('M25 -55Q31 -49 27 -41L24 -44 20 -51 16 -51Z',light)
   art('M21 -30L17 -20 18 -14 16 -9 19 -7 20 -22 24 -32Z',light)
   c.translate(13*turn,0)
   art('M-9 -31L1 -28 6 -30 4 -26 -3 -26Z',light)
   c.restore()
   art(outline,null,2.5)
   c.restore()
   at(hx,hy,drive*.055-.06*shock)
   art('M-24 -10L22 -11 27 9 12 17 2 14 -20 18 -28 10Z',base)
   art('M-23 -2L-10 13 -7 6 3 15 11 8 22 2 7 5 -8 -6Z',dark)
   art('M-24 -17Q1 -14 24 -17L24 -4Q1 0 -24 -4Z',white,2.5)
   art('M-23 -13Q1 -10 24 -13M-22 -8Q0 -5 23 -8',null,1.3,shade)
   art('M-22 -16L-12 -15 -12 -4 -22 -5Z',shade)
   at(7+9*twist,-10)
   art('M-8 -6H8V6H-8Z',ink,1)
   art('M-4 -3H5L2 0H-1L-3 4H-5Z',gold)
   c.restore();c.restore()
 }
 function glove(x,y,a,far,active){
   // The hook travels toward the viewer before cutting across. The
   // uppercut drives vertically. Show the trailing edge of each arc.
   if(active&&(upper||hook)&&e>.25&&retract<.23){
     at(x,y)
     c.globalAlpha*=.92*clamp((e-.25)*2.5)*clamp(1-retract/.23)
     if(upper){
       art('M7 -4Q23 52 -40 89Q2 54 -8 0Z',red)
       art('M10 4Q20 43 -16 68Q11 33 3 3Z',white)
       art('M19 11Q24 40 1 57Q20 35 19 11',gold)
     }else{
       art('M12 1Q-6 42 -118 21Q-34 25 -10 -8Z',red)
       art('M7 1Q-11 35 -95 23Q-27 26 -1 -6Z',white)
       art('M2 19Q-23 42 -88 31Q-20 36 2 19',gold)
     }
     c.restore()
   }
   at(x,y,a)
   const size=.92+(active&&hook?.26*sin(PI*e*.72):active&&heavy?.09*e:0)
   c.scale(size,size)
   if(active&&e>.38&&!hook&&!upper){
     c.save();c.globalAlpha*=clamp((e-.38)*2)*.8
     c.scale(e*.68,.58)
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
   const straight=active&&!hook&&!upper
   // At short range the shoulder turns less toward the opponent. Keep
   // the glove on the target and the shoulder inside the ribcage.
   const near=clamp((165-gap)/40)
   const socket=(far?chest:-chest)*(straight?1-.38*near*roll:1)
   const x=sx+(socket*dy-4*dx)/spine
   const raise=straight?(f.low?1:jab?12:14):upper?3:11
   const y=sy+5+socket*dx/spine*.5-(active?roll*raise:0)
   let u=chinX+(far?41:1)+sin(cycle+.3)*2, v=chinY+(far?-7:-4)+beat*1.7
   if(idle){
     u+=idle*(far?3.4:-2.1)*cos(rhythm*.5)
     v+=idle*(far?2.8:-2.3)*sin(rhythm-.5)
   }
   if(!far&&(p==='idle'||move)){u-=3;v+=4}
   if(guard){u=chinX+(far?37:16);v=chinY+(far?-15:-12)}
   if(wind){u-=wind*(far?2:3);v+=wind*(far?-5:4)}
   if(far&&!jab&&striking){u-=20*e;v-=5*e}
   if(win){u=x+(far?39:-40);v=y-52+9*(far?beat:-beat)}
   if(hit||ko){
      // Keep the rear knuckles near the cheek. The lead hand folds toward
      // the sternum a fraction later, then recovers inside the guard.
      const recoil=hit?clamp(shock+.35*sin(PI*phase)):shock
      u+=far?-5*recoil:5*shock
      v+=far?24*recoil:4*shock
   }
   if(ko){u=mix(u,x+25,fall);v=mix(v,y+44,fall)}
   if(active){
      const arc=sin(e*PI)
      const target=min(gap-(upper?35:hook?32:27),upper?121:hook?131:152)
      if(upper){
         // Bring the fist down beside the ribs before driving it up
         // under the chin. The return takes a shorter route to guard.
         u=mix(u,target,e)+(retract?4:22)*arc
         v=mix(v,-198,e)+38*scoop+9*arc
      }else if(hook){
         u=mix(u,target,e)-21*coil+5*arc
         v=mix(v,-176,e)+12*coil-16*arc
      }else{
         u=mix(u,target,e)+(track?(jab?0:-19*load):after*5)
         v=mix(v,f.low?-126:-171,e)+(heavy?arc*8:0)+(track?sample(track.dip,retract):after*7)
      }
   }
   const a=39,b=54
   const distance=hypot(u-x,v-y), length=max(b-a+2,min(a+b-.48,distance))
   const angle=atan2(v-y,u-x)
   u=x+cos(angle)*length; v=y+sin(angle)*length
   let [ex,ey]=joint(x,y,u,v,a,b)
   if(straight){
      // Project an extended arm into the side view. At contact, shoulder,
      // elbow and glove must be collinear even at minimum fighting distance.
      const z=clamp((e-.48)/.52), align=z*z*(3-2*z)
      ex=mix(ex,x+(u-x)*a/(a+b),align)
      ey=mix(ey,y+(v-y)*a/(a+b),align)
   }
   if(hook&&active){
      // The elbow sweeps out of the screen plane at shoulder height.
      const sweep=clamp(e*1.22+.74*coil)
      ex=mix(ex,u-46-4*coil,sweep)
      ey=mix(ey,v-6+9*coil,sweep)
   }
   if(win&&!far){ex=2*(x+cos(angle)*((a*a-b*b+length*length)/(2*length)))-ex; ey=2*(y+sin(angle)*((a*a-b*b+length*length)/(2*length)))-ey}
   line(x,y,ex,ey,26,ink)
   line(ex,ey,u,v,21,ink)
   line(x,y,ex,ey,21,skin)
   line(ex,ey,u,v,16,skin)
   segment(x,y,ex,ey,a,()=>{
      art('M-10 -7Q-2 -17 12 -11Q26 -14 33 -10L42 -9 46 -3 43 6Q33 12 21 11Q12 10 9 12Q-6 16 -11 5Z',skin)
      art('M-11 2Q-4 10 9 6L5 3Q19 8 29 5L34 2 43 4 41 8Q29 12 18 10Q-10 15 -11 2Z',tan)
      art('M-9 -6Q-4 -14 10 -10L4 -8 9 -7 -2 -7Z',light)
      art('M12 -7Q19 -11 28 -9L21 -7Z',light)
      art('M-6 9Q0 13 10 10M10 -7L14 -4',null,1.4,deep)
   })
   segment(ex,ey,u,v,b,()=>{
      art('M-7 -6Q0 -13 14 -10L30 -7 30 7 9 10Q-5 13 -9 4Z',skin)
      art('M-6 0Q0 6 16 4L26 2 26 7 7 10Q-6 11 -6 0Z',tan)
      art('M-4 -8Q7 -11 25 -7M-4 8Q2 11 13 9L27 7',null,1.5,ink)
      art('M-2 -6L9 -8 20 -6 10 -5 6 -3Z',light)
      art('M20 -9L29 -9 29 9 19 9Z',white,1.7)
      art('M23 -8L23 8',null,1.4,shade)
   })
   glove(u,v,atan2(v-ey,u-ex),far,active)
 }
 dot(0,-1,68+lean*.42,10,'rgba(17,9,39,.39)')
 dot(0,-1,52,6,'rgba(20,6,31,.33)')
 leg(true);leg(false)
 line(hx-12,hy,hx+13,hy,22,base)
 arm(true)
 torso()
 // Taper the neck into the clavicle, with the upper end hidden by the jaw.
 const neckX=sx-dx*.12
 at(neckX,sy+6,atan2(chinX-neckX,sy+16-chinY))
 art('M-13 -4L-10 -24 9 -24 13 -5Q3 8 -13 -4Z',tan,2.6)
 art('M-11 -3Q1 3 12 -6L9 0 2 3Z',skin)
 c.restore()
 const mood=win?3:hit||ko?2:striking||guard||wind||duck?1:0
 const img=heads?.[f.id]?.[mood]||heads?.[f.id]?.[0]
 at(chinX,chinY,.04*rock+.1*e+.14*duck-.36*shock-.38*fall-.1*Number(win)+.63*fold-.15*pop-.23*snap)
 if(img?.width){
   const ratio=img.width/img.height*(f.id===0?1.08:1)
   const height=min(86,97/ratio),width=height*ratio
   c.drawImage(img,-width*.56,-height,width,height)
 }else{
   dot(-6,-43,43,45,skin,3)
   dot(6,-43,3,6,ink);dot(25,-43,3,6,ink)
 }
 c.restore()
 arm(false)
 c.restore()
}
