import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {consolidate} from './evaBatch.js'

const {sin,cos,PI}=Math
const tau=2*PI
const up=new T.Vector3(0,1,0)
const radius=.605
const metal=(color,roughness=.55,metalness=.44,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map})
const glow=color=>new T.MeshBasicMaterial({color})
function paint(w,h,draw){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 let state=54159
 const rand=()=>((state=state*48271%2147483647)/2147483647)
 draw(c,w,h,rand)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
function surfaceMap(c,w,h,r){
 const wash=c.createLinearGradient(0,0,0,h)
 for(const [p,v] of [[0,'#c4b6a1'],[.035,'#eee9d9'],[.32,'#eae6dc'],[.76,'#cfc8b8'],[1,'#a58466']])wash.addColorStop(p,v)
 c.fillStyle=wash;c.fillRect(0,0,w,h)
 for(let i=0;i<19000;i++){
  c.fillStyle=i%2?'#52331e12':'#ffffff2f'
  c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)
 }
 for(let i=0;i<360;i++){
  c.fillStyle='#8e4f2122';c.fillRect(r()*w,h-r()**2*92,r()*2,r()*76)
 }
 for(const m of [3,13]){
  c.strokeStyle=m===3?'#564738b8':'#7170707c';c.lineWidth=m===3?4:2
  c.strokeRect(m,m,w-2*m,h-2*m)
 }
 for(const n of [25,w-25])for(let j=25;j<=h-25;j+=(h-50)/4){
  c.fillStyle='#7e7971';c.beginPath();c.arc(n,j,5,0,tau);c.fill()
  c.fillStyle='#beb7a7';c.fillRect(n-3,j-1,6,2)
  c.fillStyle='#85533912';c.fillRect(n-3,j+4,6,r()*38)
 }
 for(let j=0;j<44;j++){
  c.strokeStyle=j%2?'#ffffff6e':'#654b3044';c.lineWidth=.6+r()
  c.beginPath();c.moveTo(r()*w,r()*h);c.lineTo(r()*w,r()*h);c.stroke()
 }
}
function windowMap(c,w,h,r){
 const grad=c.createLinearGradient(0,0,w*.07,h)
 for(const [n,v] of [[0,'#111d27'],[.32,'#42545c'],[.51,'#9b8e72'],[.59,'#f8c281'],[.61,'#74503b'],[.84,'#1b2832'],[1,'#0c1921']])grad.addColorStop(n,v)
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let j=0;j<3;j++)for(let x=0;x<w;x++){
  const y=h*(.54+.064*j)+sin(x*.017+j)*13+cos(x*.064+j)*5+cos(x*.013+j)*14+3*r()
  c.fillStyle=['#604c44','#413937','#14232c'][j];c.fillRect(x,y,1,h)
 }
 for(let i=0;i<7;i++){
  c.fillStyle='#ffffff0a'
  c.beginPath();const x=112+r()*w,b=6+30*r()
  c.moveTo(x,0);c.lineTo(x+b,0);c.lineTo(x-91+b,h);c.lineTo(x-91,h);c.fill()
 }
 for(let j=0;j<2200;j++){
  c.fillStyle='#ffdbb239';c.fillRect(r()*w,h-r()**3*h,1,1.5)
 }
 c.strokeStyle='#07141a';c.lineWidth=16;c.strokeRect(0,0,w,h)
 c.strokeStyle='#c9d6db66';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24)
}
function tyreMap(c,w,h,r){
 c.fillStyle='#302b28';c.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=8){
  c.fillStyle=y%16?'#65564a':'#50443a';c.fillRect(0,y,w,4)
 }
 for(let x=-44;x<w;x+=9){
  c.strokeStyle='#bea5835c';c.beginPath();c.moveTo(x,0);c.lineTo(x+42,h);c.stroke()
  c.strokeStyle='#100f0c88';c.beginPath();c.moveTo(x+42,0);c.lineTo(x,h);c.stroke()
 }
 for(let i=0;i<21000;i++){
  c.fillStyle=i%3?'#ea904629':'#221a133e'
  c.fillRect(r()*w,r()*h,1+r()*5,r()*4)
 }
}
function label(text,two){
 return new T.MeshBasicMaterial({map:paint(512,128,(c,w,h)=>{
  c.fillStyle='#222a2d';c.fillRect(0,0,w,h)
  c.fillStyle='#d85c25';c.fillRect(0,0,9,h)
  c.fillStyle='#f5eddb';c.font='bold 73px Arial';c.fillText(text,22,78,468)
  c.fillStyle='#d5b894';c.font='bold 25px monospace';c.fillText(two,24,111,464)
 })})
}
function group(parent,x=0,y=0,z=0){
 const o=new T.Group()
 o.position.set(x,y,z);parent.add(o);return o
}
function mesh(parent,geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material)
 m.position.set(x,y,z);parent.add(m)
 m.castShadow=!material.isMeshBasicMaterial;m.receiveShadow=true
 return m
}
const box=(p,c,x,y,z,w,h,d,bevel=0)=>mesh(p,bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new T.BoxGeometry(w,h,d),c,x,y,z)
const plane=(p,c,x,y,z,w,h,angle=0)=>{const o=mesh(p,new T.PlaneGeometry(w,h),c,x,y,z);o.rotation.y=angle;return o}
const cyl=(p,c,x,y,z,r,h,n=16)=>mesh(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z)
function rod(p,c,a,b,r,n=7){
 const v=new T.Vector3(...a),delta=new T.Vector3(...b).sub(v)
 const m=cyl(p,c,...v.addScaledVector(delta,.5).toArray(),r,delta.length(),n)
 m.quaternion.setFromUnitVectors(up,delta.normalize())
 return m
}
// One rigid wheel, repeated at each steering knuckle. Its local +X face is outboard.
function wheelUnit(rim,trim,black,orange){
 const hub=new T.Group()
 const rubber=metal(0xd5bda7,.91,.07,paint(1024,128,tyreMap))
 const dust=metal(0x69513f,.98,.02)
 const radial=(c,x,r,h,N=24)=>{const o=cyl(hub,c,x,0,0,r,h,N);o.rotation.z=PI/2;return o}
 radial(rubber,0,.576,.382,36)
 radial(black,.186,.56,.027)
 radial(dust,.194,.515,.022)
 radial(black,.21,.468,.028)
 radial(rim,.221,.39,.033)
 radial(black,.246,.337,.027)
 for(let i=0;i<24;i++){
  const a=tau*i/24
  const mount=group(hub);mount.rotation.x=a
  const slat=box(mount,dust,0,.589,0,.399,.031,.036)
  slat.rotation.y=(i%2===0?1:-1)*.19
  if(i%3===0){
   box(mount,trim,.269,.242,0,.043,.2,.063).rotation.x=.22
   box(mount,black,.246,.363,0,.019,.028,.028)
  }
 }
 radial(rim,.261,.177,.108,14)
 radial(orange,.312,.135,.021,14)
 radial(black,.334,.101,.044,12)
 radial(trim,.357,.056,.01,6)
 consolidate(hub)
 return hub
}
export function fieldRover(){
 const root=new T.Group(),chassis=group(root)
 const hull=metal(0xffffff,.65,.23,paint(512,512,surfaceMap))
 if(hull.map){hull.bumpMap=hull.map;hull.bumpScale=.025}
 const black=metal(0x282929,.7,.15),rim=metal(0x76726e,.5,.49),trim=metal(0xc8bfaf,.35,.52)
 const orange=metal(0xcb5222,.6,.28),dark=metal(0x433a34,.71,.3)
 const glass=new T.MeshBasicMaterial({map:paint(768,384,windowMap),color:0xb3c6d3})
 const white=glow(0xffe2aa),red=glow(0xff481b),mint=glow(0x8af4e1)
 const title=label('ARES  07','PRESSURISED   /   EXPLORER')
 const hatch=label('AIRLOCK','KEEP  CLEAR   /   07')
 const thermal=metal(0xffffff,.7,.22,paint(256,256,(c,w,h,r)=>{
  surfaceMap(c,w,h,r)
  for(let i=0;i<15;i++){
   c.fillStyle='#282d2d';c.fillRect(23,22+14*i,210,10)
   c.fillStyle='#978d80';c.fillRect(23,24+14*i,210,2)
  }
 }))
 const solar=metal(0xffffff,.38,.33,paint(512,512,(c,w,h,r)=>{
  c.fillStyle='#9b9380';c.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=32){
   c.fillStyle=r()>.3?'#202d3c':'#2c3842';c.fillRect(x+1,y+1,31,31)
   c.fillStyle='#637589';c.fillRect(x+16,y+1,1,31)
  }
 }))
 const wheels=[],template=wheelUnit(rim,trim,black,orange)
 box(chassis,dark,0,.84,0,1.72,.56,4.15,.15)
 box(chassis,black,0,1.142,-.02,1.93,.262,4.56,.105)
 box(chassis,hull,0,1.517,0,2.06,.625,4.48,.14)
 const cabin=box(chassis,hull,0,2.15,-.025,2.034,.981,4.43,.137)
 const pts=cabin.geometry.attributes.position
 for(let i=0;i<pts.count;i++){
  if(pts.getZ(i)<-1.4)pts.setZ(i,pts.getZ(i)+.34+(pts.getY(i)-.024)*.5)
 }
 cabin.geometry.computeVertexNormals()
 // The front window slopes back to meet the raised pressure shell.
 const nose=group(chassis,0,2.174,-1.966);nose.rotation.x=.463
 box(nose,black,0,0,0,1.95,.925,.244,.116)
 box(nose,trim,0,.45,-.063,1.765,.053,.122)
 for(const s of [-1,1]){
  plane(nose,glass,s*.444,0,-.124,.827,.737,PI)
  box(nose,rim,s*.885,0,-.114,.057,.783,.066)
 }
 box(nose,trim,0,0,-.135,.04,.806,.044)
 box(chassis,black,0,1.554,-2.237,1.98,.29,.112,.043)
 box(chassis,rim,0,1.264,-2.275,2.11,.103,.09)
 for(let j=0;j<5;j++)box(chassis,rim,0,1.46+.044*j,-2.303,.83,.017,.033)
 const hatchY=1.862
 for(const [mat,z,r,d] of [[black,2.218,.758,.19],[trim,2.31,.706,.06],[orange,2.343,.638,.025],[dark,2.361,.602,.034],[hull,2.388,.549,.048]]){
  cyl(chassis,mat,0,hatchY,z,r,d,32).rotation.x=PI/2
 }
 for(let j=0;j<16;j++){
  const a=j*tau/16
  box(chassis,dark,.67*sin(a),hatchY+.67*cos(a),2.35,.034,.035,.026).rotation.z=-a
 }
 for(const [mat,z,r] of [[black,2.422,.219],[trim,2.438,.187],[glass,2.452,.155]]){
  cyl(chassis,mat,0,2.033,z,r,.02,22).rotation.x=PI/2
 }
 plane(chassis,hatch,0,1.704,2.417,.639,.16)
 for(let i=0;i<3;i++)box(chassis,rim,0,.454+i*.258,2.377,.77,.051,.217)
 box(chassis,dark,0,1.12,2.272,2.06,.13,.151)
 for(const s of [-1,1]){
  // Axle carriers and visible telescoping links between the wheels.
  for(const z of [-1.68,0,1.68]){
   const knuckle=group(root,s*1.144,radius,z)
   const tyre=template.clone()
   tyre.rotation.y=s<0?PI:0
   knuckle.add(tyre);wheels.push({knuckle,tyre,z})
   rod(chassis,black,[s*.694,.668,z],[s*1.14,radius,z],.168)
   for(const d of [-1,1]){
    rod(chassis,rim,[s*1.033,.627,z],[s*1.017,1.18,z+d*.608],.059)
    rod(chassis,orange,[s*1.019,.982,z+d*.387],[s*1.017,1.18,z+d*.608],.083)
   }
   box(chassis,black,s*1.223,1.268,z,.544,.078,1.109)
   box(chassis,rim,s*1.473,1.279,z,.031,.072,1.123)
   for(const d of [-1,1])box(chassis,rim,s*1.232,1.193,z+d*.664,.50,.052,.278).rotation.x=.62*d
  }
  for(const z of [-.84,.84]){
   box(chassis,dark,1.095*s,.858,z,.21,.516,.266)
   box(chassis,orange,1.224*s,.83,z,.082,.399,.213)
  }
  box(chassis,orange,s*1.029,1.56,.011,.045,.095,3.956)
  box(chassis,black,s*1.03,2.131,-.973,.071,.707,1.391,.034)
  plane(chassis,glass,s*1.067,2.133,-.973,1.299,.619,s*PI/2)
  box(chassis,trim,s*1.075,2.132,-.823,.033,.665,.038)
  box(chassis,dark,s*1.03,2.103,.223,.058,.769,.793)
  box(chassis,hull,s*1.063,2.103,.223,.039,.719,.736)
  box(chassis,black,s*1.102,2.081,.491,.044,.179,.047)
  plane(chassis,title,s*1.086,2.137,.173,.543,.136,s*PI/2)
  box(chassis,thermal,s*1.034,2.185,1.273,.165,.603,1.083)
  box(chassis,dark,s*1.042,1.753,1.257,.119,.193,1.159)
  for(let j=0;j<5;j++)box(chassis,j===2?mint:trim,s*1.109,1.768,.87+j*.065,.036,.075,.024)
  for(const [y,z] of [[1.072,-2.183],[1.064,2.224]]){
   box(chassis,black,s*.785,y,z,.456,.164,.165)
   box(chassis,z>0?red:white,s*.785,y,z+Math.sign(z)*.087,.329,.074,.026)
  }
  box(chassis,white,s*.731,1.562,-2.307,.355,.11,.027)
  box(chassis,black,s*.863,1.813,2.247,.243,.824,.189)
  box(chassis,red,s*.868,1.62,2.35,.133,.159,.041)
  for(let i=0;i<4;i++)box(chassis,i===0?white:orange,s*.868,1.925+i*.058,2.35,.129,.029,.042)
  rod(chassis,trim,[s*.418,.394,2.398],[s*.418,1.167,2.398],.032)
  rod(chassis,trim,[s*.80,1.286,2.415],[s*.80,2.17,2.415],.023)
  for(const y of [1.29,2.17])rod(chassis,trim,[s*.80,y,2.415],[s*.80,y,2.261],.035)
  rod(chassis,trim,[s*.943,2.702,-1.54],[s*.943,2.702,1.929],.035)
  for(const z of [-1.54,-.5,.5,1.929])rod(chassis,rim,[s*.943,2.702,z],[s*.943,2.418,z],.033)
  rod(chassis,black,[s*.917,1.228,-2.423],[s*.917,1.752,-2.423],.04)
  for(const y of [1.248,1.744])rod(chassis,rim,[s*.917,y,-2.423],[s*.917,y,-2.123],.036)
 }
 // Deck power, a stereo navigation mast and a low-profile communications array.
 box(chassis,rim,0,2.658,.736,1.703,.08,2.213)
 for(const x of [-.405,.405])for(const z of [.21,1.262])box(chassis,solar,x,2.708,z,.795,.037,1.024)
 cyl(chassis,black,-.502,2.763,-.926,.183,.323)
 cyl(chassis,trim,-.502,3.019,-.926,.061,.434)
 box(chassis,rim,-.502,3.212,-.926,.682,.187,.246,.045)
 for(const s of [-1,1]){
  const x=-.502+s*.219
  cyl(chassis,black,x,3.207,-1.067,.085,.12).rotation.x=PI/2
  cyl(chassis,glass,x,3.207,-1.134,.06,.024).rotation.x=PI/2
 }
 cyl(chassis,dark,.571,2.697,-.737,.233,.12)
 cyl(chassis,trim,.571,2.848,-.737,.07,.282)
 const dish=group(chassis,.571,2.962,-.737);dish.rotation.z=-.43
 cyl(dish,hull,0,0,0,.41,.096,28)
 cyl(dish,black,0,-.05,0,.315,.08,24)
 cyl(chassis,dark,.86,2.935,1.802,.015,.842,6)
 cyl(chassis,red,.86,3.371,1.802,.027,.068,6)
 consolidate(chassis)
 return {root,update(distance=0,steer=0){
  const yaw=Math.max(-1,Math.min(1,steer))
  for(const {knuckle,tyre,z} of wheels){
   knuckle.rotation.y=yaw*(z<0?-.43:z>0?.27:0)
   tyre.rotation.order='XYZ'
   tyre.rotation.x=-distance/radius
  }
 }}
}
