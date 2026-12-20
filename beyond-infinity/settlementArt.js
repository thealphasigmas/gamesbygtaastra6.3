import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One indexed material palette per rigid stage. The CPU renderer also samples
// these UVs, so trim, anodised frames and painted structure keep their colours.
const rgb=[0xdad8ce,0x696a68,0x252d33,0xc45423,0x42576a,0xb3aea2,0x122237,0xeda748,0x8effcb,0xffedc9,0xf7a85f,0xb5dcfd]
const [shell,steel,seal,oxide,glass,alloy,cell,rail,green,white,amber,blue]=rgb.map((_,i)=>i)
const V=T.Vector3,up=new V(0,1,0),Q=Math.PI/2
function palette(){
 const data=new Uint8Array(rgb.length*4)
 rgb.forEach((v,i)=>data.set([v>>16,v>>8&255,v&255,255],i*4))
 const map=new T.DataTexture(data,rgb.length,1)
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 return map
}
function signage(){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas');c.width=768;c.height=384
 const p=c.getContext('2d')
 for(const [i,name] of ['HAB    01','LAB    02','SITE   01'].entries()){
  const y=i*128
  p.fillStyle='#202830';p.fillRect(0,y,768,128)
  p.fillStyle='#dc6c2f';p.fillRect(0,y,21,128)
  p.fillStyle='#eee9dd';p.font='bold 87px monospace';p.fillText(name,50,y+93)
  p.font='bold 24px monospace';p.fillText('ARES',610,y+55)
  p.fillStyle='#eca048';p.fillText(['AIRLOCK','SCIENCE','SURVEY'][i],610,y+93)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

export function settlementArt(parent,height){
 const assembly=new T.Group(),stages=[]
 assembly.name='Ares • South Ridge habitat'
 let level=height(17,13)
 for(let x=8;x<=21;x++)for(let z=10;z<=16;z++)level=Math.max(level,height(x,z))
 assembly.position.set(17,level,13);parent.add(assembly)
 const mat=new T.MeshStandardMaterial({map:palette(),metalness:.22,roughness:.62})
 const lit=new T.MeshBasicMaterial({map:mat.map})
 const labels=new T.MeshStandardMaterial({map:signage(),roughness:.73})
 let chunks=[]
 function part(c,geo,x,y,z,angle=0){
  if(angle)geo.rotateX(angle)
  const uv=geo.attributes.uv
  if(c>=0)for(let i=0;i<uv.count;i++)uv.setXY(i,(c+.5)/rgb.length,.5)
  if(!geo.index)geo.setIndex(Array.from({length:uv.count},(_,i)=>i))
  chunks.push(geo.translate(x,y,z))
 }
 function close(step,material=mat,until=Infinity){
  const geo=mergeGeometries(chunks)
  const model=new T.Mesh(geo,material)
  model.castShadow=material===mat;model.receiveShadow=true
  model.visible=step===0
  model.name='Build phase '+step
  assembly.add(model)
  stages.push({model,step,until})
  chunks.forEach(g=>g.dispose());chunks=[]
 }
 const box=(c,x,y,z,w,h,d,angle=0,r=0)=>part(c,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,angle)
 const disk=(c,x,y,z,r,d)=>part(c,new T.CylinderGeometry(r,r,d,32),x,y,z,Q)
 function rod(c,x,y,z,X,Y,Z,r=.037){
  const dir=new V(X-x,Y-y,Z-z)
  const geo=new T.CylinderGeometry(r,r,dir.length(),8)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  part(c,geo,(x+X)/2,(y+Y)/2,(z+Z)/2)
 }
 function tag(x,y,z,w,row){
  const geo=new T.PlaneGeometry(w,w/6),uv=geo.attributes.uv
  for(let i=0;i<4;i++)uv.setY(i,(2-row+.01+.98*uv.getY(i))/3)
  part(-1,geo,x,y,z)
 }
 const ground=(x,z)=>height(17+x,13+z)-level
 function pier(x,z){
  const a=ground(x,z)
  part(steel,new T.CylinderGeometry(.166,.23,.13,8),x,a+.06,z)
  rod(alloy,x,a+.04,z,x,.36,z,.119)
  box(seal,x,.32,z,.34,.1,.34)
 }
 // Survey stakes follow the raw ground rather than floating at deck level.
 for(const x of [-3.78,3.78])for(const z of [-2.78,2.78]){
  const y=ground(x,z)
  box(rail,x,y+.44,z,.065,.95,.065)
  box(oxide,x-Math.sign(x)*.116,y+.821,z,.292,.168,.023)
  for(const h of [.29,.5,.68])box(shell,x,y+h,z,.074,.074,.074)
 }
 box(steel,-2.37,ground(-2.37,2.7)+.45,2.7,.08,.93,.08)
 close(0,mat,1)
 tag(-2.37,ground(-2.37,2.7)+.84,2.751,1.56,2);close(0,labels,1)

 for(const x of [-3.57,-1.31,1.31,3.57])for(const z of [-2.37,2.37])pier(x,z)
 box(seal,0,.398,0,7.92,.171,5.34)
 for(let i=-4;i<=4;i++)box(alloy,i*.875,.515,0,.86,.095,5.3)
 for(const z of [-2.6,2.6])for(let i=-10;i<=10;i++)box(i%2?seal:rail,i*.37,.431,z*1.03,.37,.102,.044)
 const rise=.55-ground(0,2.99)
 for(let i=0;i<4;i++)box(steel,0,.51-rise*(i+1)/5,2.68+i*.084,1.61,.083,.113)
 close(1)
 for(const x of [-3.75,-1.26,1.26,3.75]){
  for(const s of [-1,1]){
   const z=s*2.34
   box(steel,x,1.88,z,.137,2.79,.14)
   rod(alloy,x,3.2,z,x,3.82,s*1.69,.1)
   box(oxide,x,.751,z,.22,.312,.22)
  }
  box(alloy,x,3.82,0,.151,.16,3.46)
 }
 for(const z of [-2.34,2.34])box(steel,0,3.19,z,7.61,.15,.14)
 for(const z of [-1.675,0,1.675])box(steel,0,3.816,z,7.58,.121,.102)
 close(2)
 for(const x of [-3.75,3.75])for(const s of [-1,1])rod(alloy,x,.71,s*2.3,x,3.145,-s*2.3,.041)
 close(2,mat,3)
 // Insulated hull, storm shutters and inset forward airlock.
 box(shell,0,2.134,0,7.56,3.114,4.72,0,.61)
 for(const s of [-1,1]){
  box(oxide,2.47*s,1.335,2.37,2.253,.14,.08)
  box(seal,2.47*s,2.1,2.373,2.136,.995,.085,0,.04)
  for(let k=-1;k<=1;k++)box(glass,s*2.47+k*.684,2.1,2.422,.626,.836,.037)
  box(alloy,2.47*s,2.718,2.48,2.25,.084,.46,.14)
  for(const y of [.98,1.63,2.28,2.93])box(alloy,s*3.787,y,0,.093,.065,3.71)
  for(const z of [-1.63,1.63])box(steel,s*3.839,1.961,z,.114,2.11,.082)
  rod(rail,s*1.047,.65,2.742,s*1.047,2.681,2.742,.039)
  for(const y of [.69,2.65])rod(steel,s*1.047,y,2.34,s*1.047,y,2.74,.048)
 }
 for(const [i,c] of [seal,alloy,oxide,seal,shell].entries())disk(c,0,1.706,2.372+i*.108,1.145-i*.071,.14)
 disk(seal,0,1.994,2.9,.291,.081);disk(glass,0,1.994,2.954,.236,.035)
 for(let i=0;i<24;i++){
  const t=i*Math.PI/12
  box(alloy,.891*Math.cos(t),1.706+.891*Math.sin(t),2.783,.049,.049,.06)
 }
 box(seal,.015,1.323,2.903,.61,.151,.097);box(rail,.016,1.323,2.966,.404,.06,.028)
 box(seal,0,3.161,2.431,1.75,.42,.15)
 close(3);tag(0,3.17,2.519,1.628,0);close(3,labels)
 // Tilted photovoltaic blankets and enclosed power distribution.
 for(const x of [-2.95,-1.47,0,1.47,2.95]){
  for(const z of [-1.28,1.28])rod(steel,x,3.68,z,x,4.24-z*.211,z,.064)
  box(alloy,x,4.23,0,1.437,.095,3.277,.208)
  for(let i=-2;i<=2;i++)for(let j=-4;j<=4;j++){
   box(cell,x+i*.276,4.291-j*.073,j*.342,.267,.052,.335,.208)
  }
 }
 box(seal,0,3.889,-1.973,3.7,.491,.668)
 for(let i=-2;i<=2;i++)box(i===0?oxide:alloy,i*.713,3.892,-2.307,.667,.367,.058)
 close(4)
 for(const x of [-2.47,2.47])for(const i of [-1,0,1])box(white,x+i*.684,2.438,2.444,.594,.046,.016)
 box(green,.66,1.7,2.911,.08,.223,.051);close(5,lit)
 // Analysis annex and flexible pressure coupling.
 for(const x of [-9.03,-4.97])for(const z of [-2.16,2.16])pier(x,z)
 box(steel,-7,.412,0,4.73,.209,5.022)
 box(shell,-7,1.977,0,4.487,2.981,4.816,0,.51)
 for(const z of [-1.78,0,1.78])box(steel,-7,2.02,z,4.58,3.038,.132)
 for(let j=0;j<8;j++)part(j%2?alloy:seal,new T.CylinderGeometry(.987,.987,.159,16).rotateZ(Q),-4.81+j*.153,1.613,0)
 box(oxide,-7,1.353,2.413,3.746,.187,.086)
 box(seal,-7,2.046,2.411,3.672,.942,.128)
 for(let j=-2;j<=2;j++)box(glass,-7+j*.701,2.041,2.501,.635,.769,.046)
 for(const x of [-8.7,-5.3])rod(steel,x,3.3,1,x,4.86,1,.037)
 for(let i=0;i<6;i++)rod(alloy,-8.988,4.81-i*.127,1,-8.412,4.81-i*.127,1,.021)
 box(seal,-6.75,3.609,-.24,1.902,.309,2.742)
 for(let j=0;j<11;j++)box(alloy,-6.75,3.809,-1.4+j*.23,1.859,.185,.072)
 close(6);tag(-7,2.856,2.424,1.86,1);close(6,labels)
 for(const x of [-8.7,-5.3])box(amber,x,4.91,1,.14,.142,.14)
 for(let j=-2;j<=2;j++)box(blue,-7+j*.701,2.345,2.531,.57,.081,.025)
 for(const x of [-3.75,-1.26,1.26,3.75])box(white,x,3.205,2.438,.125,.127,.047)
 for(const x of [-3.57,-1.31,1.31,3.57,-9.03,-4.97])box(amber,x,.367,x<-4?2.526:2.695,.167,.059,.059)
 close(10,lit)
 let last=-1
 return g=>{
  const step=g.colony?.step??0
  if(step===last)return
  last=step
  for(const entry of stages)entry.model.visible=entry.step<=step&&step<entry.until
 }
}
