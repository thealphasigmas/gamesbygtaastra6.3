import * as T from 'three'
import {consolidate} from './evaBatch.js'
const {PI,sin,cos}=Math
const dark=0x0c1118,iron=0x27303c,satin=0x53606b,brass=0xb38048,amber=0xffbc66,copper=0xcf6628,ice=0xc9eeff,tape=0xa9bfc6

// Rigid geometry in pilot coordinates. Each deck has local +Z pointing
// towards the pilot so its equipment can share the same labels and fasteners.
export function crewCabin(frame,{art,label,cap,metal,part,box}){
 const shell=new T.Group()
 frame.add(shell)
 function at(parent,x,y,z,ry=0,rx=0){
  const p=new T.Group();p.position.set(x,y,z);p.rotation.set(rx,ry,0,'YXZ');parent.add(p);return p
 }
 const quad=new T.PlaneGeometry(1,1,7,6)
 function face(p,m,x,y,z,w,h){return part(p,quad,m,x,y,z,w,h)}
 function wire(p,c,r,...coords){
  const path=new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(...v)))
  return part(p,new T.TubeGeometry(path,coords.length*3,r,6),c,0,0,0)
 }
 const cylinders=new T.CylinderGeometry(.5,.5,1,20)
 function pin(p,c,x,y,z,w,d){
  const body=part(p,cylinders,c,x,y,z,w,d,w);body.rotation.x=PI/2
  return body
 }
 function ring(p,m,x,y,z,r,thick){return part(p,new T.TorusGeometry(r,thick,7,56),m,x,y,z)}
 function pill(c,x,y,w,h,r,color){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function gradient(c,x,y,w,h,palette,horizontal){
  const g=c.createLinearGradient(x,y,horizontal?x+w:x,horizontal?y:y+h)
  palette.forEach((v,j)=>g.addColorStop(j/(palette.length-1),v));c.fillStyle=g;c.fillRect(x,y,w,h)
 }
 function glow(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#78cfec00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function noise(c,w,h,strength=.22){
  let seed=1911;c.globalAlpha=strength
  for(let i=0;i<w*h/32;i++){
   seed=(seed*16807)%2147483647
   c.fillStyle=seed%2?'#ffffff':'#000';c.fillRect(seed%w,Math.floor(seed/w)%h,1+seed%3,1)
  }
  c.globalAlpha=1
 }
 const panel=art(512,512,(c,w,h)=>{
  metal(c,w,h)
  gradient(c,0,0,w,h,['#121722','#637782','#455460','#303c4c','#131a23'])
  glow(c,w/2,28,269,'#b3e3f954')
  c.strokeStyle='#0000006b';c.lineWidth=6;c.strokeRect(4,4,504,504)
  c.strokeStyle='#c1ced060';c.lineWidth=2;c.strokeRect(9,9,494,494)
  for(const x of [23,489])for(const y of [23,489])cap(c,x,y,10)
  for(let i=0;i<14;i++){
   c.fillStyle='#0c121a';c.fillRect(57+i*8,446,4,31)
  }
  noise(c,w,h,.1)
 })
 const vent=art(512,96,(c,w,h)=>{
  metal(c,w,h)
  for(let x=23;x<493;x+=13){
   c.fillStyle='#0b0f16';c.fillRect(x,14,8,68);c.fillStyle='#61717d';c.fillRect(x,14,1,68)
  }
  cap(c,10,48,7);cap(c,502,48,7)
 })
 const blanket=art(512,512,(c,w,h)=>{
  c.fillStyle='#273339';c.fillRect(0,0,w,h)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*128,y=j*128
   gradient(c,x,y,127,127,['#343c41','#646867','#5a6264','#485155','#252d32'])
   gradient(c,x,y,127,127,['#141b21a8','#0c151617','#c5c7b41c','#0000001a','#0000009f'],true)
   for(let k=0;k<4;k++){
    c.beginPath();c.moveTo(x+63,y+63);c.lineTo(x+127*(k%2),y+(k<2?0:127));c.strokeStyle='#222b3140';c.lineWidth=2;c.stroke()
   }
   c.strokeStyle='#c5cfcb80';c.lineWidth=1;c.strokeRect(x+3,y+3,120,120)
  }
  noise(c,w,h,.15)
 })
 const signs=new Map()
 function sign(p,text,x,y,z,w,h,warning=false){
  if(!signs.has(text))signs.set(text,art(512,76,c=>{
   c.fillStyle=warning?'#c0762f':'#101921';c.fillRect(0,0,512,76)
   label(c,256,39,text,Math.min(43,743/text.length),warning?'#15171c':'#d0d8d8','center')
   for(const x of [13,499])cap(c,x,39,7)
  }))
  face(p,signs.get(text),x,y,z,w,h)
 }
 const silver=art(64,512,(c,w,h)=>{
  gradient(c,0,0,w,h,['#172228','#889ca5','#bac5bf','#475461','#242d34','#15191c'],true)
  noise(c,w,h,.18)
 })
 const keyPanel=art(768,512,(c,w,h)=>{
  metal(c,w,h)
  for(const x of [22,w-22])for(const y of [22,h-22])cap(c,x,y,11)
  for(let j=0;j<3;j++){
   c.fillStyle='#8d9ca466';c.fillRect(38,149+165*j,692,2)
   for(let i=0;i<6;i++){
    const x=90+i*118,y=36+j*165
    label(c,x,y,['AUX','VLV','DC','SENS','BUS','RLY'][i]+' '+(j+1),19,'#b4c0c1','center')
    pill(c,x-43,y+19,86,77,6,'#0e1217');pill(c,x-40,y+22,80,68,4,'#313c46')
    c.fillStyle='#0d1119';c.fillRect(x-25,y+29,50,13);c.fillStyle=(i+j)%4?'#78ccbd':'#ffb657';c.fillRect(x-21,y+32,42,6)
    glow(c,x,y+36,35,'#7df8e539')
    pill(c,x-27,y+50,54,31,4,'#0b1016')
    gradient(c,x-24,y+51,48,25,['#889698','#424f57','#21272d'])
   }
  }
 })
 const monitor=art(650,410,(c,w,h)=>{
  metal(c,w,h)
  pill(c,17,17,616,376,18,'#050a0f')
  gradient(c,28,29,w-56,h-58,['#112132','#090e16'])
  label(c,53,61,'CABIN  /  ENVIRONMENT',22,'#daf6fe')
  label(c,592,61,'AUTO',22,'#70ccb2','right')
  for(let i=0;i<3;i++){
   const y=118+i*92
   c.fillStyle='#2f4453';c.fillRect(50,y-30,540,2)
   label(c,50,y,['OXYGEN','CO₂ FILTER','THERMAL'][i],20)
   label(c,50,y+38,['STABLE','ACTIVE','NOMINAL'][i],23,'#73e8c8')
   c.strokeStyle='#243744';c.lineWidth=1
   for(let j=0;j<12;j++)c.strokeRect(262+j*27,y-20,27,70)
   c.beginPath()
   for(let j=0;j<320;j++)c.lineTo(264+j,y+15+sin(j*.06+i)*6+sin(j*.02+i)*12+sin(j*.4)*1)
   c.lineWidth=2;c.strokeStyle=['#a5dfff','#71e0b9','#fec46e'][i];c.stroke()
  }
  glow(c,143,34,224,'#b6e1ff21')
 })
 const tube=art(512,56,(c,w,h)=>gradient(c,0,0,w,h,['#15212f','#446373','#cbf1ff','#f6ffff','#7aa9be','#162633']))
 const orange=art(512,56,(c,w,h)=>gradient(c,0,0,w,h,['#100f11','#90562d','#ffce87','#ffecd2','#b76523','#3b2117']))
 const mat=art(320,384,(c,w,h)=>{
  gradient(c,0,0,w,h,['#20282e','#757d7c','#515a5d','#303b45','#18232b'],true)
  for(let y=26;y<h;y+=48){
   gradient(c,0,y,w,44,['#43506100','#151d2566','#0f1a2466','#adc9e217'])
  }
  noise(c,w,h,.15)
 })
 function rail(p,x,y,z,h){
  box(p,dark,x,y,z,.058,h,.07)
  face(p,silver,x,y,z+.036,.052,h)
  for(let k=0;k<6;k++)pin(p,iron,x,y+(k/5-.5)*(h-.06),z+.037,.017,.008)
 }
 function handle(p,x,y,z,s=.26){
  wire(p,iron,.031,[x,y-s,z],[x,y-s+.04,z+.08],[x,y+s-.04,z+.08],[x,y+s,z])
  wire(p,copper,.025,[x,y-s,z+.01],[x,y-s+.04,z+.10],[x,y+s-.04,z+.10],[x,y+s,z+.01])
  for(const sign of [-1,1])pin(p,satin,x,y+s*sign,z,.083,.033)
 }
 function bay(p,x,y,z,w,h,m){
  box(p,dark,x,y,z-.023,w+.012,h+.012,.045)
  face(p,m,x,y,z,w,h)
 }
 function switchboard(p,x,y,z,w,h){
  bay(p,x,y,z,w,h,keyPanel)
  for(let j=0;j<3;j++)for(let i=0;i<6;i+=2){
   const X=x+(-.38+i*.154)*w,Y=y+(.282-j*.322)*h
   box(p,iron,X,Y,z+.018,.06*w,.032*h,.038)
   box(p,tape,X,Y+.011,z+.036,.049*w,.009,.014)
  }
 }
 function pouch(p,x,y,z,w,h,code){
  box(p,iron,x,y,z-.069,w,h,.13)
  face(p,mat,x,y,z,w,h)
  for(const side of [-1,1]){
   const X=x+side*.31*w
   box(p,dark,X,y,z+.011,w*.083,h,.02)
   box(p,satin,X,y+.04,z+.022,w*.115,.067,.022)
   box(p,iron,X,y+.04,z+.031,w*.07,.031,.014)
  }
  sign(p,code,x,y+.11*h,z+.006,w*.47,h*.076)
 }
 for(const side of [-1,1]){
  const s=at(shell,side*1.04,0,0,-side*PI/2)
  // Left and right optical ports. The opening has no opaque background.
  const x=-.18*side
  bay(s,x,.806,0,1.78,.52,panel)
  bay(s,x,-.96,0,1.78,1.42,blanket)
  for(const k of [-1,1]){
   bay(s,x+k*.703,.15,.005,.375,.805,panel)
   rail(s,x+k*.545,.15,.049,.93)
   handle(s,x+k*.69,.13,.035)
   box(s,dark,x,.15+.415*k,.05,1.14,.074,.115)
   box(s,satin,x,.15+.396*k,.101,1.04,.014,.012)
   const rim=box(s,iron,x+k*.477,.47,.065,.194,.08,.07)
   rim.rotation.z=-k*PI/4
  }
  face(s,tube,x,.758,.05,1.06,.055)
  sign(s,side<0?'PORT   /   P–01':'STBD   /   S–01',x,.613,.111,.41,.055)
  switchboard(s,x,-.59,.133,1,.585)
  face(s,vent,x,-1,.055,1,.115)
  // Cable bundles run the length of each sill with insulated clamps.
  for(let i=0;i<4;i++)wire(s,[iron,brass,dark,satin][i],.017,[-1*side,-.42-i*.036,.18],[-.65*side,-.83-i*.04,.18],[.41*side,-.87-i*.04,.162],[.75*side,-.45,.154+i*.031],[.88*side,.9,.13+i*.044])
  for(let j=0;j<3;j++)box(s,iron,(j*.37-.53)*side,-.91,.185,.041,.205,.062)
  for(let j=0;j<2;j++){
   const bx=side*(1.132+j*.86)
   bay(s,bx,-.31,0,.86,2.76,panel)
   rail(s,bx-.416*side,-.31,.04,2.69)
   face(s,vent,bx,.775,.022,.734,.12)
   if(!j){
    bay(s,bx,.35,.052,.712,.458,monitor)
    switchboard(s,bx,-.187,.07,.713,.478)
    sign(s,side<0?'AIR   /   LEFT':'WATER   /   RIGHT',bx,.642,.04,.58,.069)
   }else{
    pouch(s,bx,.185,.16,.644,.88,side<0?'EVA 02':'MED 01')
    sign(s,'SECURE FOR FLIGHT',bx,.659,.06,.603,.071,true)
   }
   pouch(s,bx,-.926,.166,.732,.849,side<0?'CARGO 1'+j:'STOW 0'+j)
  }
 }
 const aft=at(shell,0,0,2.414,PI)
 bay(aft,0,-.31,0,2.11,2.76,blanket)
 const rear=at(aft,0,0,0)
 pin(rear,dark,0,-.14,.049,1.55,.09)
 pin(rear,satin,0,-.14,.104,1.431,.076)
 pin(rear,iron,0,-.14,.151,1.279,.077)
 ring(rear,tape,0,-.14,.139,.694,.013)
 ring(rear,dark,0,-.14,.179,.604,.032)
 const hatch=art(768,768,(c,w,h)=>{
  const g=c.createRadialGradient(270,188,34,384,384,400)
  g.addColorStop(0,'#b3c3c9');g.addColorStop(.7,'#73828b');g.addColorStop(.93,'#37434b');g.addColorStop(1,'#111922')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<16;i++){
   const a=i*PI/8
   cap(c,384+319*sin(a),384+319*cos(a),13)
  }
  c.fillStyle='#3b4750';c.fillRect(97,379,574,9)
  noise(c,w,h,.13)
 })
 part(rear,new T.CircleGeometry(.572,64),hatch,0,-.14,.195)
 sign(aft,'M–01   /   AIRLOCK',0,.757,.078,.806,.12)
 face(aft,orange,0,.929,.085,1.024,.053)
 sign(rear,'LATCHED',0,.272,.204,.285,.056,true)
 pin(rear,dark,0,-.14,.236,.226,.089)
 pin(rear,satin,0,-.14,.289,.139,.053)
 ring(rear,copper,0,-.14,.303,.254,.026)
 for(let i=0;i<12;i++){
  const a=i*PI/6,b=at(rear,0,-.14,0);b.rotation.z=a
  pin(b,dark,0,.66,.17,.072,.039);pin(b,tape,0,.66,.199,.048,.022)
  if(i%3===0)box(b,copper,0,.153,.303,.034,.216,.034)
 }
 for(const s of [-1,1]){
  handle(aft,s*.841,-.12,.12,.36)
  rail(aft,s*.966,-.31,.07,2.58)
  face(aft,tube,s*.844,.544,.063,.164,.035)
  face(aft,vent,s*.41,-1.06,.017,.73,.165)
 }
 const roof=at(shell,0,1.046,0,0,PI/2),floor=at(shell,0,-1.667,0,0,-PI/2)
 for(let j=0;j<4;j++){
  const z=-.635+j*.872
  bay(roof,0,z,0,2.12,.878,blanket)
  bay(floor,0,-z,0,2.12,.878,panel)
  for(const side of [-1,1]){
   const x=side*.749
   bay(roof,x,z,.05,.177,.705,panel)
   face(roof,tube,x,z,.056,.61,.068).rotation.z=PI/2
   face(roof,vent,x-side*.19,z,.043,.713,.127).rotation.z=PI/2
   box(floor,iron,side*.678,-z,.029,.111,.88,.042)
   box(floor,satin,side*.678,-z,.053,.028,.88,.008)
   box(floor,amber,side*.678,-z,.061,.028,.078,.021)
  }
  if(j===0||j===2)switchboard(roof,0,z,.064,.838,.557)
  else bay(roof,0,z,.051,.804,.69,mat)
 }
 const nose=at(shell,0,0,-1.048)
 bay(nose,0,-1.312,.014,2.095,.716,panel)
 for(const s of [-1,1]){
  const x=s*.614
  switchboard(nose,x,-1.276,.091,.707,.378)
  face(nose,vent,x,-1.533,.046,.688,.078)
  face(nose,tube,x,-1.049,.091,.685,.023)
  rail(nose,s*.992,-1.305,.061,.66)
  // Articulated hand controllers below the instrument coaming.
  const stick=at(shell,.634*s,-1.22,-.533)
  box(stick,iron,0,-.186,0,.292,.445,.487)
  face(stick,mat,0,-.18,.247,.281,.427)
  for(let n=0;n<6;n++)part(stick,cylinders,n%2?iron:dark,0,.04+n*.023,0,.211-n*.016,.024,.211-n*.016)
  wire(stick,iron,.054,[0,.139,0],[-s*.047,.247,0],[-s*.047,.416,-.04])
  const grip=at(stick,-s*.047,.411,-.03,0,-.28)
  box(grip,dark,0,0,0,.139,.123,.114)
  pin(grip,copper,-s*.028,.023,.067,.042,.021);pin(grip,satin,s*.027,.023,.067,.04,.017)
  sign(grip,s<0?'THR':'ATT',0,-.026,.059,.109,.033)
 }
 sign(nose,'ARES  /  M–01',0,-1.111,.051,.429,.063)
 bay(nose,0,-1.359,.081,.389,.311,monitor)
 // Front pillars catch reflected blue light from the side ports.
 for(const side of [-1,1]){
  box(shell,iron,.975*side,0,-.981,.09,1.907,.079)
  face(shell,silver,.964*side,0,-.936,.024,1.664)
  const x=.867*side
  face(shell,tube,x,.494,-.943,.367,.009).rotation.z=PI/2
  const a=at(shell,.92*side,0,-.974)
  for(let i=0;i<12;i++)pin(a,i%3?satin:tape,0,(i-5.5)*.119,.024,.015,.006)
  for(let j=0;j<3;j++){
   const x=(.766+j*.058)*side
   box(shell,dark,x,-.551,-.935,.047,.058,.016)
   box(shell,j===0?amber:ice,x,-.543,-.926,.029,.007,.006)
  }
 }
 // Service conduits and cargo lash points above the aft pressure door.
 for(let j=0;j<3;j++){
  const y=.75+j*.071
  wire(aft,[iron,brass,satin][j],.023,[-1.01,y,.143],[-.59,y,.155],[-.49,.982,.198],[.48,.982,.198],[.59,y,.155],[1.01,y,.143])
 }
 // Batch only rigid meshes. Moving instrument elements are kept by the pilot station.
 consolidate(rear)
 consolidate(shell,[rear])
 return aspect=>{
  // Preserve the pressure hatch's circular outline on a widescreen monitor.
  const k=Math.max(.54,Math.min(1.14,aspect))
  rear.scale.set(k/Math.max(.74,aspect),k,1)
  rear.position.y=-.092
 }
}
