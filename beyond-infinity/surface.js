import * as T from 'three'
import {nasa,rod} from './assets.js'
const white=0xe9e7df,gold=0xd59a32,metal=0x8e959d,black=0x242429,blue=0x183573,V=T.Vector3
const ease=x=>{let t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)}
function group(parent,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
function shape(parent,g,c,x,y,z){
 let o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:c===gold?.54:.17,roughness:.48,side:T.DoubleSide}));o.position.set(x,y,z);parent.add(o);o.castShadow=o.receiveShadow=true;return o
}
const box=(p,x,y,z,w,h,d,c)=>shape(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const ball=(p,x,y,z,r,c)=>shape(p,new T.SphereGeometry(r,18,12),c,x,y,z)
const cyl=(p,x,y,z,a,b,h,c)=>shape(p,new T.CylinderGeometry(a,b,h,24),c,x,y,z)
const line=(p,a,b,r,c)=>p.add(rod(new V(...a),new V(...b),r,c))
// Baked micro-facets keep the blanket legible on the software fallback too.
let foil,photovoltaic
function exterior(){
 if(foil)return
 const cv=document.createElement('canvas')
 cv.width=768;cv.height=512
 const c=cv.getContext('2d')
 let seed=7414
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 c.fillStyle='#d39c45';c.fillRect(0,0,768,512)
 for(let pass=0;pass<3;pass++){
  c.globalAlpha=[.85,.54,.36][pass]
  const s=[43,16,6][pass]
  let prev
  for(let y=-s;y<530+s;y+=s){
   const row=[]
   for(let x=-s;x<=790+s;x+=s){
    const j=row.length
    row.push([x+s*.84*rand(),y+s*.87*rand()])
    if(!prev||!j)continue
    for(let tri of [[row[j],row[j-1],prev[j-1]],[row[j],prev[j],prev[j-1]]]){
     const value=41+rand()*46
     const gradient=c.createLinearGradient(...tri[0],...tri[2])
     gradient.addColorStop(0,'hsl(37 78% '+value+'%)')
     gradient.addColorStop(1,'hsl(41 86% '+(value-22)+'%)')
     c.beginPath();c.moveTo(...tri[0]);c.lineTo(...tri[1]);c.lineTo(...tri[2])
     c.closePath();c.fillStyle=gradient;c.fill()
    }
   }
   prev=row
  }
 }
 c.globalAlpha=1
 for(let i=0;i<6;i++){
  c.fillStyle='#4c281a8a';c.fillRect(i*128,0,3,512)
  c.fillStyle='#fff4b85c';c.fillRect(i*128+4,0,5,512)
 }
 foil=new T.CanvasTexture(cv);foil.colorSpace=T.SRGBColorSpace;foil.anisotropy=4
 const cells=document.createElement('canvas')
 cells.width=768;cells.height=384
 const p=cells.getContext('2d')
 p.fillStyle='#96918a';p.fillRect(0,0,768,384)
 for(let i=0;i<24;i++)for(let j=0;j<12;j++){
  const x=i*32,y=j*32
  const tone=Math.round(190+rand()*50)
  p.fillStyle='hsl('+tone+' 42% '+(14+19*rand())+'%)'
  p.fillRect(x+1,y+1,31,31)
  p.fillStyle='#e6e9f633'
  for(let k=0;k<8;k++)p.fillRect(x+k*4,y,1,32)
  p.fillStyle='#bdb1a1';p.fillRect(x+3,y+16,26,1)
 }
 photovoltaic=new T.CanvasTexture(cells);photovoltaic.colorSpace=T.SRGBColorSpace;photovoltaic.anisotropy=8
}
function insulate(o){
 o.material.map=foil;o.material.color.setHex(0xffffff);o.material.bumpMap=foil
 o.material.bumpScale=.57;o.material.roughness=.37;o.material.metalness=.35
}
function panel(p,x,y,z,w,h){
 exterior()
 let g=group(p,x,y,z)
 const plate=box(g,0,0,0,w,h,.025,0xffffff)
 plate.material.map=photovoltaic;plate.material.roughness=.29
 for(let i=0;i<13;i++)box(g,w*(i/12-.5),0,.016,.006,h,.006,metal)
 for(let i=0;i<7;i++)box(g,0,h*(i/6-.5),.016,w,.006,.006,metal)
 return g
}
export function vikram(ramp=false){
 let root=new T.Group()
 exterior()
 insulate(box(root,0,0,0,1.33,.83,1.32,gold))
 for(let i=0;i<4;i++){
  const y=.32-i*.021
  const path=new T.CatmullRomCurve3([new V(.175,y,.711),new V(.31,y-.013,.731),new V(.48,y-.2,.717),new V(.49,-.28,.712)])
  shape(root,new T.TubeGeometry(path,11,.008,5,false),i%2?black:metal,0,0,0)
 }
 for(let j=0;j<22;j++){
 const x=(j-10.5)*.055
 box(root,x,-.225,.67,.04,.3,.018,j%2?0xb87924:0xe0ab54)
 }
 for(let s of [-1,1]){
 box(root,.56*s,.03,.69,.04,.72,.04,metal)
 for(let j=0;j<6;j++)ball(root,.56*s,j*.12-.27,.72,.018,black)
 }
 box(root,0,.44,0,1.4,.07,1.4,white)
 for(let x of [-1,1]){
 let p=panel(root,x*.748,0,0,1.24,.84);p.rotation.order='YXZ';p.rotation.y=x*Math.PI/2;p.rotation.x=-.16
 for(let z of [-1,1]){
 let f=[1.13*x,-.85,1.13*z]
 line(root,[.59*x,.28,.59*z],f,.037,metal)
 line(root,[.84*x,-.26,.84*z],f,.049,gold)
 line(root,[.6*x,-.34,.15*z],f,.021,white);line(root,[.15*x,-.34,.6*z],f,.021,white)
 cyl(root,f[0],-.875,f[2],.094,.15,.068,metal)
 cyl(root,f[0],-.909,f[2],.154,.151,.015,black)
 ball(root,f[0],-.825,f[2],.062,metal)
 const lens=cyl(root,.61*x,.16,.79*z,.042,.042,.04,black)
 lens.rotation.x=Math.PI/2
 const contact=cyl(root,.61*x,.16,.814*z,.029,.029,.009,0x325371)
 contact.rotation.x=Math.PI/2
 for(let k=0;k<3;k++){
  const t=.47+.143*k
  const collar=cyl(root,(.59+.54*t)*x,.28-1.13*t,(.59+.54*t)*z,.045,.045,.04,k===1?gold:black)
  collar.quaternion.setFromUnitVectors(new V(0,1,0),new V(-.54*x,1.13,-.54*z).normalize())
 }
 cyl(root,.48*x,-.51,.48*z,.075,.128,.19,black)
 box(root,.61*x,.16,.7*z,.16,.14,.17,metal)
 }
 }
 panel(root,0,.02,-.685,1.23,.78).rotation.y=Math.PI
 insulate(ball(root,-.14,.48,-.1,.298,0xe5b429));cyl(root,-.14,.49,-.1,.34,.34,.07,gold)
 cyl(root,.44,.72,.36,.015,.015,.52,metal);cyl(root,.44,.99,.36,.115,.084,.04,white)
 for(let i=0;i<7;i++)box(root,-.53,.505,.5-i*.15,.115,.067,.089,i%2?black:metal)
 let logo=shape(root,new T.PlaneGeometry(.35,.34),white,0,.18,.716)
 logo.material.map=new T.TextureLoader().load('./isro.svg',t=>{t.colorSpace=T.SRGBColorSpace;logo.material.needsUpdate=true})
 box(root,0,.16,.69,.42,.39,.033,white)
 for(let i=0;i<3;i++)box(root,-.42,.2-i*.047,.679,.25,.047,.025,[0xff8a28,white,0x228449][i])
 ball(root,-.42,.153,.693,.022,blue)
 if(ramp){
 let rampG=group(root,0,-.625,1.53);rampG.rotation.x=.31
 box(rampG,0,0,0,.8,.033,1.82,metal)
 for(let j=0;j<16;j++)box(rampG,0,.024,j*.111-.84,.76,.01,.025,gold)
 let rover=group(root);rover.name='rover';insulate(box(rover,0,0,0,.5,.19,.6,gold))
 panel(rover,0,.32,-.24,.5,.46).rotation.x=-.22
 for(let x of [-1,1]){
 box(rover,x*.18,.13,.27,.08,.078,.11,black)
 for(let z of [-.24,0,.24]){let wheel=cyl(rover,.31*x,-.096,z,.105,.105,.094,0x80623b);wheel.rotation.z=1.571
 cyl(rover,.362*x,-.096,z,.068,.068,.018,metal).rotation.z=1.571
 cyl(rover,.375*x,-.096,z,.028,.028,.014,black).rotation.z=1.571
 for(let k=0;k<12;k++){
 const a=k*Math.PI/6
 box(rover,.31*x,-.096+.105*Math.sin(a),z+.105*Math.cos(a),.093,.009,.012,metal).rotation.x=-a
 }
 line(rover,[.21*x,0,0],[.31*x,-.096,z],.02,metal)}
 }
 }
 return root
}
function suit(root){
 const person=group(root),torso=group(person,0,.28,0)
 ball(torso,0,.11,0,.115,white).scale.set(1,1.42,.75)
 box(torso,0,.12,-.087,.19,.233,.119,white)
 box(torso,0,.135,.085,.125,.078,.05,metal)
 ball(torso,0,.304,0,.108,white);ball(torso,0,.305,.049,.087,0x9c651c).scale.set(1,.88,.89)
 cyl(torso,0,.205,0,.099,.106,.035,metal)
 let limbs=[]
 for(let side of [-1,1]){
 let arm=group(torso,side*.109,.181),leg=group(person,side*.053,.288)
 for(let part of [leg,arm]){
 let r=part===leg?.052:.041
 for(let i=0;i<5;i++)cyl(part,0,-.03-i*.043,0,r+i*.0008,r*.97,.052,white)
 ball(part,0,-.231,0,r,part===leg?metal:white)
 }
 box(leg,0,-.257,.028,.097,.061,.155,0x797a7d)
 arm.rotation.z=side*.18;limbs.push({arm,leg,side})
 }
 return (x,y,z,angle,gait,work=0)=>{
 person.visible=y>=0;person.position.set(x,y,z);person.rotation.y=angle
 torso.rotation.x=.54*work
 for(let {arm,leg,side} of limbs){arm.rotation.x=side*.33*gait-work*1.03;leg.rotation.x=-side*.45*gait}
 }
}
export function eva(){
 let root=new T.Group(),set=group(root,0,-.445,0)
 nasa(set,'eagle',3.65,0,0)
 let a=suit(set),b=suit(set),flag=group(set,-1.76,0,1.57)
 line(flag,[0,0,0],[0,1.05,0],.012,metal)
 for(let j=0;j<13;j++)box(flag,-.31,1.04-j*.025,0,.62,.025,.009,j%2?white:0xc13033)
 box(flag,-.48,.964,.009,.28,.175,.01,0x203865)
 for(let j=0;j<24;j++)box(flag,-.59+j%6*.041,1.03-Math.floor(j/6)*.041,.018,.012,.012,.01,white)
 let cam=group(set,1.74,0,1.44);box(cam,0,.52,0,.16,.1,.21,white)
 for(let j of [-1,0,1])line(cam,[0,.49,0],[j*.13,0,j===0?.16:-.1],.009,metal)
 let foil=group(set,-2.12,0,.06);box(foil,0,.52,0,.26,.59,.012,0xcacdd5);line(foil,[.14,0,0],[.14,.84,0],.012,metal)
 let sample=group(set,.99,0,1.92);box(sample,0,.052,0,.16,.104,.13,metal)
 let exp=group(set,1.1,0,1.93);cyl(exp,0,.11,0,.112,.134,.22,white)
 panel(exp,.51,.12,0,.31,.25).rotation.x=-.92
 for(let i of [-1,1])panel(exp,.27*i,.08,0,.265,.19).rotation.x=-1.24
 const pathA=[[0,-1,1],[0,1.05,1.07],[0,0,1.69],[.85,0,1.81],[.85,0,1.81],[1.6,0,1.77],[-1.5,0,1.8],[1.14,0,2.24],[.71,0,2.02],[0,0,1.68]]
 const pathB=[[0,-1,1],[0,-1,1],[0,-1,1],[0,1.05,1.07],[0,0,1.69],[-1.87,0,.46],[-2.04,0,1.8],[.46,0,2.1],[-.66,0,1.88],[0,0,1.68]]
 function animate(p){
 let i=Math.min(8,Math.floor(p)),q=p-i
 sample.visible=p>2.65&&p<8.5;flag.visible=p>5.55;cam.visible=p>4.52;foil.visible=p>4.65&&p<7.84;exp.visible=p>6.63
 flag.scale.y=Math.max(.001,ease((p-5.55)*4))
 function move(fn,path,isB){
 let u=path[i],v=path[i+1],f=ease(q*1.52)
 if(i===8){let t=Math.min(1,Math.max(0,(q-(isB?0:.5))*2));if(t>.4){u=v;v=[0,1.05,1.07];f=ease((t-.4)/.6)}else f=ease(t/.4)
 if(t>=.98)return fn(0,-1,0,0,0)}
 if(i<(isB?3:1))return fn(0,-1,0,0,0)
 let mix=j=>u[j]+(v[j]-u[j])*f
 let walk=Math.sin(Math.PI*10*f)*Math.min(1,Math.hypot(...u.map((n,j)=>n-v[j]))*5)
 fn(mix(0),mix(1)+.023*Math.abs(walk),mix(2),(i===1||i===3&&isB||i===8?Math.PI:(isB?.68:-.72)),walk,i>1&&i!==3&&i<8?Math.sin(pi*ease((q-.51)*2.1)):0)
 }
 move(a,pathA,false);move(b,pathB,true)
 }
 return {root,animate}
}
const pi=Math.PI
