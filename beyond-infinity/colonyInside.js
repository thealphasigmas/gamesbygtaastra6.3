import * as T from 'three'
import {labFinish} from './labFinish.js'
import {consolidate} from './evaBatch.js'
const {sin,cos,PI}=Math

// A sealed observation window. The far wall is recessed behind pressure glass.
function outlook(){
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const a=c.getContext('2d'),sky=a.createLinearGradient(0,0,0,270)
 sky.addColorStop(0,'#925540');sky.addColorStop(.9,'#efb481');sky.addColorStop(1,'#ffdeb1')
 a.fillStyle=sky;a.fillRect(0,0,1024,512)
 let r=3391
 const rand=()=>((r=r*16807%2147483647)/2147483647)
 for(let i=0;i<6;i++){
  a.fillStyle=['#dba57d','#ca8968','#b16b48','#9c5935','#b5704a','#934829'][i]
  a.beginPath();a.moveTo(0,512)
  for(let j=0;j<=1024;j+=2){
   const x=j*.013+i*7
   a.lineTo(j,221+i*40+(42*sin(x)+18*cos(x*3)+10*sin(11*x)+6*rand())*(1-.123*i))
  }
  a.lineTo(1024,512);a.fill()
 }
 for(let i=0;i<9400;i++){
  const d=rand(),x=rand()*1024,y=308+203*d
  a.fillStyle=i%2?'#ffd3a333':'#230e0a43'
  a.fillRect(x,y,1+rand()**8*15*d,1+d)
 }
 const tint=a.createRadialGradient(512,260,145,512,260,522)
 tint.addColorStop(0,'#35232800');tint.addColorStop(1,'#17161baf')
 a.fillStyle=tint;a.fillRect(0,0,1024,512)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}

export function colonyInside(parent){
 const {deck,edge,lid,enamel,slate,liner,steel,plaque,dial}=labFinish()
 const hull=new T.Group();parent.add(hull)
 const graphite=0x202a31,foam=0x455869,rust=0xc26f34,brass=0xb69362
 const light=x=>new T.MeshBasicMaterial({color:x})
 const white=light(0xffeedc),mint=light(0x77eac1),pink=light(0xffbfce),red=light(0xff8740)
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,12),mats=new Map()
 function add(p,geo,m,x,y,z){
  if(!m.isMaterial&&!mats.has(m))mats.set(m,new T.MeshStandardMaterial({color:m,roughness:.69}))
  const o=new T.Mesh(geo,m.isMaterial?m:mats.get(m));o.position.set(x,y,z);p.add(o);return o
 }
 function box(p,m,x,y,z,w,h,d){
  const o=add(p,cube,m,x,y,z);o.scale.set(w,h,d);return o
 }
 function rod(p,m,x,y,z,r,h){
  const o=add(p,cyl,m,x,y,z);o.scale.set(r,h,r);return o
 }
 function face(p,m,x,y,z,w,h){
  return add(p,new T.PlaneGeometry(w,h),m,x,y,z)
 }
 function group(p,x,y,z,yaw=0){
  const o=new T.Group();p.add(o);o.position.set(x,y,z);o.rotation.y=yaw;return o
 }
 function lamp(x,y,z,c,power){
  const o=new T.PointLight(c,power,5,1.6);hull.add(o);o.position.set(x,y,z);return o
 }
 lamp(0,2.68,3.4,0xffeee1,4.6)
 lamp(0,2.68,-3.4,0xc8e6ff,3.9)
 const growLamp=lamp(-1.55,1.9,-3,0xffa3a5,1.2)
 // Independent deck sections, diagonal roof shoulders and tie-down tracks.
 for(let i=-7;i<7;i++){
  const z=i+.5
  for(let j=-2;j<=2;j++){
   box(hull,Math.abs(j)===2?edge:deck,j,-.054,z,.999,.106,1)
   if(Math.abs(j)<=1)box(hull,lid,j,3.06,z,.996,.112,1)
  }
  for(const sign of [-1,1]){
   box(hull,slate,sign*2.44,1.18,z,.16,2.48,1)
   box(hull,enamel,sign*1.92,2.675,z,1.17,.12,.998).rotation.z=-sign*.663
   box(hull,graphite,sign*.72,2.962,z,.18,.096,.996)
   box(hull,white,sign*.72,2.91,z,.092,.013,.956)
   box(hull,steel,sign*1.16,.002,z,.07,.007,1)
   box(hull,rust,sign*1.22,.003,z,.023,.008,.78)
   for(const k of [0,1])rod(hull,k?rust:graphite,sign*(1.2+.16*k),2.88,z,.064,1).rotation.x=PI/2
   if(i%2===0){
    box(hull,steel,sign*1.92,2.591,i,1.22,.13,.106).rotation.z=-sign*.663
    box(hull,graphite,sign*2.246,1.187,i,.208,2.38,.142)
    box(hull,steel,sign*1.28,2.79,i,.38,.038,.095)
   }
  }
 }
 for(let i=-2;i<=2;i++)for(const z of [-6.93,6.93])box(hull,slate,i,1.55,z,1,3.2,.12)
 box(hull,graphite,0,1.57,-6.78,3,1.75,.19)
 face(hull,outlook(),0,1.57,-6.67,2.73,1.49)
 for(let i=-3;i<=3;i++)box(hull,steel,.45*i,1.57,-6.62,.043,1.57,.064)
 for(const h of [.827,2.31])box(hull,enamel,0,h,-6.61,2.87,.094,.095)
 box(hull,liner,0,.4,-6.49,3.21,.8,.64)
 box(hull,steel,0,.795,-6.42,3.32,.079,.815)
 face(hull,plaque('ARES    /    OBSERVATION'),0,2.62,-6.834,1.58,.18)
 const hatch=group(hull,0,0,6.85,PI)
 box(hatch,graphite,0,1.22,0,1.82,2.47,.19)
 for(const sign of [-1,1]){
  box(hatch,enamel,sign*.39,1.2,.132,.76,2.3,.082)
  box(hatch,rust,sign*.58,1.2,.18,.051,2.24,.04)
  rod(hatch,steel,sign*.13,1.05,.248,.036,.54)
  for(const h of [.83,1.27])box(hatch,graphite,sign*.13,h,.221,.113,.06,.102)
  box(hatch,mint,sign*.86,1.78,.118,.027,.66,.03)
 }
 face(hatch,plaque('AIRLOCK    /    SURFACE'),0,2.636,.09,1.86,.207)
 const ice=group(hull,-2.05,.94,1),science=group(hull,-2.3,0,1,PI/2)
 const bed=group(hull,-1.908,.873,-3),plants=group(hull,-1.908,.89,-3),crop=group(hull,-1.908,.89,-3)
 const growStrip=group(hull,-1.908,2.139,-3)
 const monitor=group(hull,-1.934,1.733,1,PI/2)
 const bays=['EQUIPMENT','GEOLOGY','HYDROPONICS','STOWAGE','GALLEY','REST']
 for(let i=0;i<6;i++){
  const side=i<3?-1:1,z=[4,1,-3][i%3]
  const p=group(hull,2.29*side,0,z,-side*PI/2),width=i%3?3.47:1.76
  const top=i===5?.47:.874
  box(p,liner,0,top*.5,.34,width,top,.73)
  box(p,steel,0,top,.39,width+.022,.055,.824)
  for(let j=0;j<4;j++){
   const X=width*(j-1.5)/4
   box(p,enamel,X,top*.47,.716,width/4-.035,top*.79,.055)
   box(p,graphite,X,top*.66,.754,.205,.036,.026)
  }
  box(p,slate,0,2.31,.227,width,.247,.55)
  face(p,plaque(bays[i]),0,2.314,.51,1.25,.16)
  box(p,white,0,2.168,.265,width-.19,.021,.035)
  for(let s of [-1,1]){
   box(p,graphite,s*(width/2-.048),1.56,.376,.084,1.37,.768)
   rod(p,brass,s*(width/2-.048),1.51,.789,.029,1.053)
  }
  if(i===0||i===3){
   for(let k=0;k<3;k++){
    box(p,steel,0,.94+k*.397,.333,1.49,.05,.634)
    for(let a=-1;a<=1;a++){
     box(p,k%2?foam:enamel,a*.473,1.147+k*.397,.333,.45,.326,.501)
     box(p,graphite,a*.473,1.16+k*.397,.602,.126,.054,.045)
    }
   }
  }
  if(i===4){
   box(p,graphite,-.91,1.29,.33,1.03,.76,.58)
   box(p,enamel,-.91,1.3,.642,.94,.67,.068)
   box(p,graphite,-1,1.32,.685,.641,.432,.024)
   for(let j=0;j<4;j++)box(p,j===0?mint:steel,-.562,1.5-j*.129,.687,.1,.06,.021)
   box(p,steel,.808,.909,.408,.92,.034,.496)
   box(p,graphite,.808,.929,.408,.824,.023,.393)
   rod(p,steel,.807,1.171,.112,.028,.525)
   rod(p,steel,.807,1.422,.236,.026,.29).rotation.x=PI/2
   rod(p,steel,.807,1.382,.383,.026,.111)
   for(let j=0;j<5;j++){
    rod(p,j%2?brass:steel,-.71+j*.23,1.844,.218,.1,.237)
    rod(p,graphite,-.71+j*.23,1.973,.218,.103,.029)
   }
   box(p,enamel,0,1.704,.223,2.78,.062,.42)
  }
  if(i===5){
   for(const h of [.516,1.369]){
    box(p,graphite,0,h,.403,3.15,.09,.81)
    box(p,enamel,0,h+.1,.403,3.04,.147,.783)
    add(p,new T.SphereGeometry(1,12,8),liner,-1.184,h+.205,.402).scale.set(.307,.11,.347)
    box(p,foam,.35,h+.223,.406,2,.12,.766)
    for(let n=0;n<7;n++)box(p,slate,-.521+n*.29,h+.29,.409,.035,.016,.757)
    box(p,white,-1.432,h+.445,.34,.031,.19,.096)
   }
  }
 }
 // Cold sample rack and microscope.
 box(monitor,graphite,0,0,0,1.08,.58,.12)
 face(monitor,plaque('ICE CORE',true),0,0,.062,1,.5)
 for(let i=0;i<9;i++){
  const z=-1.24+i*.11
  rod(ice,0x92c0c7,.087,.12,z,.041,.29)
  rod(ice,brass,.087,.267,z,.043,.035)
 }
 box(science,foam,.936,.936,.328,1.074,.084,.47)
 box(science,steel,-.921,1.012,.47,.51,.217,.48)
 box(science,enamel,-.932,1.32,.244,.136,.61,.131)
 box(science,enamel,-.932,1.59,.376,.24,.154,.408)
 rod(science,graphite,-.932,1.45,.54,.077,.243)
 face(science,dial,1.18,1.593,.17,.315,.315)
 for(let i=0;i<7;i++)box(science,i===5?mint:steel,(i-3)*.123,1.332,.338,.077,.053,.039)
 for(const s of [-1,1]){
  box(bed,graphite,s*.338,.086,0,.038,.172,3.04)
  box(growStrip,pink,s*.188,0,0,.11,.02,2.87)
 }
 box(bed,0x51372a,0,.075,0,.664,.157,3)
 const leaf=new T.SphereGeometry(1,7,4)
 for(let i=0;i<16;i++){
  const x=(i%2-.5)*.27,z=(Math.floor(i/2)-3.5)*.363
  rod(plants,0x507341,x,.32,z,.012,.39)
  for(let j=0;j<8;j++){
   const a=j*2.41+i
   const o=add(plants,leaf,[0x416a30,0x78a943,0x5d8737][j%3],x+.105*cos(a),.277+.036*j,z+.105*sin(a))
   o.scale.set(.155,.021,.067);o.rotation.set(.26,-a,.36,'YXZ')
  }
  const tuber=add(crop,leaf,i%2?0xaf7c46:0xc39b63,x,.188,z)
  tuber.scale.set(.082,.053,.065);tuber.rotation.y=i*.73
 }
 for(const p of [hull,ice,bed,plants,crop,growStrip,monitor,science]){
  consolidate(p,p===hull?[ice,bed,plants,crop,growStrip,monitor,science]:[])
 }
 return function update(g){
  const step=g.colony?.step??5
  monitor.visible=science.visible=step>=6
  ice.visible=step>=7
  bed.visible=step>=8
  growStrip.visible=step>=8&&step<=10
  growLamp.intensity=growStrip.visible?1.7:0
  plants.visible=growStrip.visible
  plants.scale.y=step===8?.44:step===9?.72:1
  plants.position.y=.89+.14*(1-plants.scale.y)
  crop.visible=step===10
 }
}
