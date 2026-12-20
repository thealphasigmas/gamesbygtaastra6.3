import * as T from 'three'
import {crewCabin} from './crewCabin.js'

// Pilot station. The console lives in camera space, using window-relative x and y
// at a depth of one unit. No DOM overlays, even for the moving instrument tapes.
const phases=['pad','launch','stage','orbit','escape','cruise','correct','approach','entry','chute','descent','landed']
const names=['PRELAUNCH','ASCENT','STAGING','PARKING ORBIT','DEPARTURE','TRANSFER','CORRECTION','MARS APPROACH','ENTRY','PARACHUTE','POWERED DESCENT','TOUCHDOWN']
function art(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h
 paint(el.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(el)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return new T.MeshBasicMaterial({map:tex,fog:false,toneMapped:false})
}
function label(c,x,y,str,size=21,col='#9dbbcf',align='left'){
 c.font='600 '+size+'px monospace';c.textAlign=align;c.textBaseline='middle'
 c.fillStyle=col;c.fillText(str,x,y)
}
function metal(c,w,h){
 const g=c.createLinearGradient(0,0,w*.23,h)
 for(const [k,v] of [[0,'#55616b'],[.24,'#333c44'],[.7,'#1a1f24'],[1,'#292f36']])g.addColorStop(k,v)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 let r=13
 for(let i=0;i<w*h/9;i++){
  r=r*16807%2147483647
  c.fillStyle=r&1?'#ffffff12':'#0000001c'
  c.fillRect(r%w,Math.floor(r/w)%h,2,1)
 }
}
function cap(c,x,y,r){
 const g=c.createRadialGradient(x-r*.3,y-r*.45,0,x,y,r)
 g.addColorStop(0,'#a5b1b7');g.addColorStop(.78,'#41484e');g.addColorStop(.83,'#0a0d10');g.addColorStop(1,'#141719')
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=g;c.fill()
 c.save();c.translate(x,y);c.rotate(Math.cos(x*y));c.fillStyle='#0d1013';c.fillRect(-r*.59,-1.5,1.18*r,3);c.restore()
}
function display(left){
 return art(780,352,(c,w,h)=>{
  metal(c,w,h)
  for(const x of [18,w-18])for(const y of [18,h-18])cap(c,x,y,11)
  c.fillStyle='#080b10';c.fillRect(33,15,w-66,h-30)
  c.strokeStyle='#60707a';c.lineWidth=2;c.strokeRect(32,15,w-64,h-30)
  const g=c.createLinearGradient(0,18,200,h)
  g.addColorStop(0,'#162433');g.addColorStop(.39,'#0c1721');g.addColorStop(1,'#060c13')
  c.fillStyle=g;c.fillRect(43,26,w-86,h-52)
  c.fillStyle='#305167';c.fillRect(60,68,660,2)
  label(c,63,48,left?'01   FLIGHT DATA':'02   PROPULSION',22,'#bfdaee')
  label(c,712,48,left?'NAV':'ENG',22,'#8ce8cf','right')
  c.fillStyle='#294353';c.fillRect(457,83,2,218)
  if(left){
   label(c,595,100,'PITCH   °',23,'#9dbbcf','center')
   c.lineWidth=3;c.strokeStyle='#64859a';c.beginPath();c.arc(595,237,96,Math.PI,Math.PI*2);c.stroke()
   for(let i=0;i<=18;i++){
    c.save();c.translate(595,237);c.rotate((i-9)*Math.PI/18)
    c.fillStyle=i%3?'#7c93a7':'#ccdeea';c.fillRect(-2,-97,4,i%3?8:16);c.restore()
   }
   c.fillStyle='#b7c9d4';c.fillRect(490,236,210,2)
  }else{
   label(c,65,100,'PROPELLANT %',23)
   label(c,65,209,'THROTTLE %',23)
   for(const y of [125,232]){c.fillStyle='#213949';c.fillRect(66,y,218,37)}
   label(c,595,100,'THRUST',23,'#9dbbcf','center')
   for(let i=0;i<=10;i++){
    const y=286-i*14
    c.fillStyle='#638199';c.fillRect(515,y,18+(i%5?0:11),2);c.fillRect(649-(i%5?0:11),y,18+(i%5?0:11),2)
   }
   c.fillStyle='#173041';c.fillRect(555,147,80,140)
  }
 })
}
export function cockpit(){
 const root=new T.Group(),frame=new T.Group();root.add(frame)
 root.name='ARES flight deck'
 const black=0x070b10,iron=0x232934,edge=0x67727c,accent=0x91e4ff
 const materials=new Map(),unit=new T.BoxGeometry(),quad=new T.PlaneGeometry()
 function part(parent,geo,mat,x,y,z,w=1,h=1,d=1){
  if(!mat.isMaterial){
   if(!materials.has(mat))materials.set(mat,new T.MeshBasicMaterial({color:mat,fog:false,toneMapped:false}))
   mat=materials.get(mat)
  }
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 function box(...args){const [parent,...p]=args;return part(parent,unit,...p)}
 // A pre-rendered glyph strip keeps the software renderer's texture cache valid.
 // Values change by moving UVs, without allocating or uploading a new canvas.
 const alphabet='0123456789.-+ M'
 const digits=art(alphabet.length*56,82,(c,w,h)=>{
  c.fillStyle='#0b1721';c.fillRect(0,0,w,h)
  for(let i=0;i<alphabet.length;i++)label(c,i*56+28,43,alphabet[i],68,'#edfbff','center')
 })
 function select(mesh,x0,y0,x1,y1){
  const uv=mesh.geometry.attributes.uv
  uv.setXY(0,x0,y1);uv.setXY(1,x1,y1);uv.setXY(2,x0,y0);uv.setXY(3,x1,y0)
  uv.needsUpdate=true
 }
 function field(parent,x,y,count,width,height){
  const glyphs=Array.from({length:count},(_,i)=>part(parent,quad.clone(),digits,x+(i+.5)*width/count,y,.002,width/count,height))
  let prev
  return value=>{
   const text=String(value).padStart(count,' ').slice(-count)
   if(text===prev)return
   for(let i=0;i<count;i++){
    if(prev?.[i]===text[i])continue
    const n=alphabet.indexOf(text[i])
    select(glyphs[i],(n+.02)/alphabet.length,.03,(n+.98)/alphabet.length,.97)
   }
   prev=text
  }
 }
 const trim=art(96,768,(c,w,h)=>{
  metal(c,w,h)
  for(let i=0;i<6;i++)cap(c,48,55+i*132,10)
  c.fillStyle='#11171c';c.fillRect(8,0,7,h);c.fillRect(w-15,0,7,h)
 })
 const decks=[['COM','BUS','RCS','GNC','AUX'],['PWR','O₂','CAB','ECS','EXT']].map(labels=>art(680,110,(c,w,h)=>{
  metal(c,w,h)
  for(let x of [20,660])cap(c,x,54,12)
  for(let i=0;i<5;i++){
   let x=43+121*i
   c.fillStyle='#080b0e';c.fillRect(x,13,110,80)
   c.fillStyle='#27313b';c.fillRect(x+4,16,102,69)
   label(c,x+55,36,labels[i],23,'#c1ced3','center')
  }
 }))
 const canopy=art(540,72*phases.length,(c,w,h)=>{
  c.fillStyle='#080e14';c.fillRect(0,0,w,h)
  names.forEach((n,i)=>{
   const y=i*72+36
   label(c,28,y,String(i+1).padStart(2,'0'),31,'#e0aa68')
   label(c,301,y,n,35,'#c8e3ee','center')
  })
 })
 box(frame,black,0,.999,-1.057,2.32,.19,.079)
 box(frame,iron,0,.988,-1.013,2.14,.103,.046)
 box(frame,edge,0,.938,-1.022,2.24,.006,.008)
 box(frame,iron,0,.936,-.986,.392,.103,.04)
 box(frame,black,0,.913,-.969,.364,.087,.027)
 const readout=part(frame,quad.clone(),canopy,0,.918,-.95,.333,.068)
 box(frame,black,0,-1.056,-1.02,2.3,.277,.092)
 box(frame,iron,0,-.919,-.985,2.17,.028,.044)
 const stations=[]
 for(const side of [-1,1]){
  const s=side
  box(frame,black,.994*s,0,-1.057,.201,2.1,.075)
  box(frame,iron,.978*s,0,-1.005,.098,2.04,.063)
  part(frame,quad,trim,.955*s,0,-.975,.063,1.96)
  box(frame,edge,.915*s,0,-1.015,.007,1.95,.005)
  for(const sign of [-1,1]){
   const brace=box(frame,black,.916*s,.843*sign,-1.03,.399,.138,.092)
   brace.rotation.z=-s*sign*.83
   const rail=box(frame,iron,.897*s,.865*sign,-.995,.377,.077,.06)
   rail.rotation.z=-s*sign*.83
   const line=box(frame,edge,.876*s,.835*sign,-.975,.368,.007,.01)
   line.rotation.z=-s*sign*.83
  }
  // Inboard sunshade, static toggle bank, illuminated switch detents.
  const toggles=new T.Group();frame.add(toggles);toggles.position.set(s*.497,.936,-.982)
  box(toggles,black,0,0,0,.448,.108,.022)
  part(toggles,quad,decks[+(side>0)],0,0,.013,.428,.104)
  for(let j=0;j<5;j++){
   const x=(j-2)*.076
   box(toggles,j===4?0x9f7951:0x85d6bd,x-.014,-.011,.015,.008,.011,.002)
   box(toggles,black,x+.005,-.012,.017,.021,.022,.006)
   box(toggles,edge,x+.005,-.009,.024,.01,.019,.009).rotation.x=-.48
   box(toggles,0xd3d5cc,x+.005,-.003,.03,.011,.005,.004)
  }
  const m=new T.Group();frame.add(m);stations.push(m)
  m.position.set(s*.652,-.79,-1)
  box(m,black,0,-.055,-.04,.627,.534,.067)
  box(m,iron,0,.196,-.017,.63,.027,.04)
  box(m,edge,0,.21,-.018,.61,.005,.028)
  part(m,quad,display(s<0),0,0,0,.584,.39)
  for(const a of [-1,1]){
   box(m,black,.299*a,0,0,.015,.388,.02)
   for(let j=0;j<5;j++){
    box(m,0x48535c,.299*a,.116-j*.058,.011,.012,.034,.007)
    box(m,0xa8b5c2,.299*a,.125-j*.058,.015,.007,.003,.002)
   }
  }
 }
 const [left,right]=stations
 const legend=art(364,144,(c,w,h)=>{
  c.fillStyle='#0c1721';c.fillRect(0,0,w,h)
  ;['ALTITUDE    KM','MARS RANGE  KM','ALTITUDE     M','SPEED       KM/S','SPEED        M/S'].forEach((str,i)=>label(c,4,14+i*29,str,23))
 })
 const altLabel=part(left,quad.clone(),legend,-.109,.084,.002,.273,.033)
 const vLabel=part(left,quad.clone(),legend,-.109,-.036,.002,.273,.033)
 const altitude=field(left,-.245,.033,8,.276,.066)
 const speed=field(left,-.245,-.087,7,.237,.065)
 const pitch=field(left,.094,-.11,4,.119,.052)
 const fuel=field(right,-.065,.035,3,.099,.06)
 const throttle=field(right,-.065,-.085,3,.099,.06)
 const pointer=box(left,0xffbd72,.153,-.068,.004,.005,.087,.002)
 const tank=box(right,0x73e9ce,-.24,.036,.003,.1,.031,.001)
 const power=box(right,0x9ccdfd,-.24,-.083,.003,.1,.031,.001)
 const vertical=box(right,0xffca86,.153,-.121,.003,.049,.12,.001)
 const resizeCabin=crewCabin(frame,{art,label,cap,metal,part,box})
 let phase=-1
 function update(state){
  const aspect=state.aspect||root.parent?.aspect||1.6
  const half=Math.tan((state.fov||root.parent?.fov||60)*Math.PI/360)
  frame.scale.set(aspect*half,half,1)
  resizeCabin(aspect)
  const stationY=Math.min(1,Math.max(.63,aspect*.84))
  stations.forEach(s=>{s.scale.y=stationY;s.position.y=-.985+.195*stationY})
  const next=Math.max(0,phases.indexOf(state.phase))
  const close=next>=10
  if(phase!==next){
   const altLine=close?2:(next>=5&&next<=7?1:0),vLine=close?4:3
   select(altLabel,.01,1-(altLine+.98)/5,.99,1-(altLine+.02)/5)
   select(vLabel,.01,1-(vLine+.98)/5,.99,1-(vLine+.02)/5)
   phase=next
   select(readout,.01,1-(phase+.94)/phases.length,.99,1-(phase+.06)/phases.length)
  }
  const alt=Math.max(0,state.alt||0),angle=Math.round(state.pitch||0)
  altitude(close?(alt*1000).toFixed(1):alt>=1e8?(alt/1e6).toFixed(2)+'M':alt<100?alt.toFixed(3):Math.round(alt))
  speed((Math.abs(state.speed||0)*(close?1000:1)).toFixed(close?2:3))
  pitch((angle>0?'+':'')+angle)
  const rad=T.MathUtils.clamp(angle,-90,90)*Math.PI/180
  pointer.rotation.z=-rad
  pointer.position.x=.153+.042*Math.sin(rad)
  pointer.position.y=-.068+.042*Math.cos(rad)
  const f=T.MathUtils.clamp((state.fuel||0)/100,0,1),p=T.MathUtils.clamp(state.throttle||0,0,1)
  fuel(Math.round(100*f));throttle(Math.round(100*p))
  for(const [bar,n] of [[tank,f],[power,p]]){
   bar.scale.x=.155*n;bar.position.x=-.239+.0775*n;bar.visible=n>.001
  }
  vertical.scale.y=.145*p;vertical.position.y=-.12+.0725*p;vertical.visible=p>.001
 }
 update({})
 return {root,update}
}
