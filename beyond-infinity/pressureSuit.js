import {surfaceMotion} from './suitMotion.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {consolidate as batch} from './evaBatch.js'
const {sin,cos,PI}=Math
const seal=0x242627, steel=0x555b5d, shell=0xb9b7ab, copper=0x956c46
// Hardware of the same finish can share one draw per moving section.
function consolidate(root,retain=[]){
 const tint=o=>{
 if(retain.includes(o))return
 const m=o.material
 if(o.isMesh&&m.isMeshStandardMaterial&&!m.map&&!m.vertexColors&&m.roughness===.68){
 const g=o.geometry,n=g.attributes.position.count
 const colors=new Uint8Array(n*3)
 const {r,g:green,b}=m.color
 colors[0]=Math.round(255*r);colors[1]=Math.round(255*green);colors[2]=Math.round(255*b)
 for(let i=3;i<colors.length;i*=2)colors.copyWithin(i,0,i)
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 m.vertexColors=true;m.color.setHex(0xffffff)
 }
 o.children.forEach(tint)
 }
 tint(root)
 batch(root,retain)
}
function group(p,x=0,y=0,z=0){
 const node=new T.Group();p.add(node);node.position.set(x,y,z);return node
}
function model(p,geometry,coat,x,y,z){
 const mat=coat.isMaterial?coat:new T.MeshStandardMaterial({color:coat,roughness:coat===steel?.34:.68,metalness:coat===steel?.6:.17})
 const o=new T.Mesh(geometry,mat)
 o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o
}
function box(p,c,x,y,z,w,h,d,r=0){
 return model(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z)
}
function ring(p,c,x,y,z,r,h,top=r,n=18){
 return model(p,new T.CylinderGeometry(top,r,h,n),c,x,y,z)
}
function sphere(p,c,x,y,z,a,b,d,n=14){
 const o=model(p,new T.SphereGeometry(1,n,Math.floor(n*.65)),c,x,y,z);o.scale.set(a,b,d);return o
}
function pipe(p,c,r,...paths){
 const line=new T.CatmullRomCurve3(paths.map(v=>new T.Vector3(...v)))
 return model(p,new T.TubeGeometry(line,paths.length*3,r,6),c,0,0,0)
}
function texture(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 let n=231
 function rnd(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 const ctx=cv.getContext('2d');draw(ctx,rnd,w,h)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
// Embossed blanket seams and worn, slightly stained orthofabric. Color and
// height share the same source so the low-end renderer retains the details.
const maps=new Map()
export function finish(type='cloth',dust=true){
 const key=type+String(dust)
 const alloy=type==='alloy',map=maps.get(key)?.clone()??texture(512,512,(c,rnd,w,h)=>{
 const a=c.createImageData(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const off=4*(j*w+i),u=i*PI/256,v=j*PI/256
 const f=sin(v*8+1.3*sin(u*3+v*2))*.6+sin(v*12+sin(u*6+v))*.3+.1*sin(v*24+u)
 const dirt=dust?Math.max(0,j/512-.45+.09*sin(u*5)+.11*sin(6*v-u*3))*73:0
 const q=(alloy?214+9*sin(u*7)+5*sin(v*8):222+15*f-42*f**8+(i%3?3:-9)+(j%3?2:-6))+(rnd()-.5)*(alloy?18:31)
 a.data[off]=q-dirt*.27;a.data[off+1]=q-3-dirt*.67;a.data[off+2]=q-10-dirt;a.data[off+3]=255
 }
 c.putImageData(a,0,0)
 for(let i=0;i<512;i+=alloy?128:256){
 c.fillStyle='#20180d66';c.fillRect(i,0,4,512);c.fillStyle='#ffffff9f';c.fillRect(i+4,0,3,512)
 for(let j=0;j<512;j+=alloy?128:10){
 if(alloy){
 c.fillStyle='#28282c99';c.fillRect(i,j,128,2)
 c.fillStyle='#22252ae0';c.fillRect(i+10,j+10,4,4);c.fillRect(i+116,j+114,4,4)
 }else{
 c.fillStyle='#62564c90';c.fillRect(i+9,j,2,6);c.fillStyle='#fff9e9';c.fillRect(i+11,j,1,6)
 }
 }
 }
 for(let j=0;j<2300;j++){
 c.fillStyle=j%2?'#73402439':'#fffaf65d';c.fillRect(rnd()*512,rnd()*512,rnd()**4*8+1,1)
 }
 })
 if(!maps.has(key))maps.set(key,map)
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:alloy?.003:.0016,metalness:alloy?.38:.02,roughness:alloy?.51:.87})
}
// A softly quilted liner. Separate micro-weave and longer bias folds keep
// seams and the stitched edges readable on both rendering backends.
function orthofabric(mars){
 const key='ortho-'+mars
 const map=maps.get(key)?.clone()??texture(512,512,(c,rnd,w,h)=>{
 const a=c.createImageData(w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=2*PI*x/w,v=2*PI*y/h,t=y/h,i=4*(x+y*w)
 const broad=sin(4*v+.7*sin(3*u+3*v)+.4*sin(5*u-4*v))
 const pleat=sin(11*v+.8*sin(2*u+7*v)+.44*sin(5*u+v))
 const crease=.46*pleat+.54*broad
 const grain=sin(2*PI*x/4)*cos(2*PI*y/6)+.17*cos(PI*(x+y)/8)
 const tone=217+19*crease-48*Math.pow((1-pleat)*.5,7)-32*Math.pow((1-broad)*.5,6)
   +grain*15+(rnd()-.5)*26-28*(.5+.5*cos(v))**8
 const tint=mars?Math.max(0,(t-.5)*73+6*pleat+9*broad+rnd()*7):0
 a.data[i]=tone-tint*.36;a.data[i+1]=tone-2-tint*.76;a.data[i+2]=tone-9-tint;a.data[i+3]=255
 }
 c.putImageData(a,0,0)
 for(let x=14;x<w;x+=128){
 c.fillStyle='#574d4040';c.fillRect(x,0,14,h)
 c.fillStyle='#faf4dc77';c.fillRect(x+2,0,9,h)
 c.fillStyle='#2f2a2490';c.fillRect(x+13,0,2,h)
 for(let y=0;y<h;y+=7){
 c.fillStyle='#28241f9e';c.fillRect(x+3,y,1.6,4);c.fillRect(x+10,y,1.6,4)
 c.fillStyle='#ffffffaa';c.fillRect(x+4,y,1,3)
 }
 }
 for(let j=0;j<2200;j++){
 c.fillStyle=j%4?'#693c1848':'#482e2066';c.fillRect(rnd()*w,h*(1-rnd()**3),rnd()*2+.5,rnd()*2)
 }
 })
 if(!maps.has(key))maps.set(key,map)
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0009,roughness:.86})
}
function lens(space){
 const key='visor-'+space
 const map=maps.get(key)?.clone()??texture(1024,640,(c,rnd,w,h)=>{
 const a=c.createImageData(w,h)
 const ridge=new Float32Array(w*4)
 for(let k=0;k<4;k++)for(let x=0;x<w;x++){
 let profile=.024
 for(let j=0;j<8;j++)profile+=(.046/1.72**j)*sin(x*.0087*1.93**j+2.91*j+k*17)
 ridge[k*w+x]=profile+.068*k
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=x*2/w-1,v=y*2/h-1,i=(x+y*w)*4
 const r2=u*u+v*v,curve=.18*u*u-.033*u,zen=v+curve,rough=rnd()-.5
 const edge=Math.max(.065,1-r2**2*.92)
 let t=Math.max(0,Math.min(1,1+zen*1.45))
 let R=12+240*t*t,G=9+167*t*t,B=11+57*t*t
 if(space){
 const lat=zen-.48*u*u
 if(lat>-.06){
 const beach=Math.exp(-Math.abs(lat+.06)*17)
 const cloud=sin(27*u+3*sin(17*lat+u*6))+sin(lat*75+sin(17*u)*2)+sin(85*u+lat*176)
 const field=Math.max(0,cloud+rough*.9)*42
 R=64+beach*219+field;G=48+beach*171+.78*field;B=32+beach*118+.46*field
 }else {R=18+10*rough;G=13+6*rough;B=11+6*rough}
 }else{
 for(let k=0;k<4;k++)if(zen>ridge[k*w+x]){
 let b=(1-k*.14)*(1-.54*zen)+.09*rough
 b+=.07*sin(41*u+zen*16+k)+.035*sin(x*.5+y*.08)
 if(k===3)b+=.25*rough-.22*(sin(x*.09+12*sin(y*.23))>.93)
 R=208*b;G=123*b;B=45*b
 }
 }
 const d=Math.hypot((u+.358)*1.38,v+.138)
 const hot=640*Math.exp(-d*118)+145*Math.exp(-d*11)+30*Math.exp(-d*3)
 const rim=75*Math.exp(-Math.abs(r2-.8)*36)
 a.data[i]=edge*R+hot+rim+rough*5
 a.data[i+1]=edge*G+hot*.89+rim*.74+rough*5
 a.data[i+2]=edge*B+hot*.68+rim*.27+rough*5
 a.data[i+3]=255
 }
 c.putImageData(a,0,0)
 // Foreshortened solar wings and their support posts reflected in the visor.
 for(let n=0;n<3;n++){
 c.save();c.translate(538+n*69,339-n*8);c.rotate(-.042-.056*n)
 c.fillStyle='#120d0a';c.fillRect(32,3,3,53)
 c.fillStyle='#6e4921';c.fillRect(0,0,67,29)
 for(let j=0;j<8;j++)for(let k=0;k<4;k++){
 c.fillStyle=space?'#192344':'#1c120c';c.fillRect(8*j+.8,k*7+.6,7.35,6)
 }
 c.restore()
 }
 for(let i=0;i<800;i++){c.fillStyle='#fffbea38';c.fillRect(100+815*rnd(),70+505*rnd(),rnd()*5,.8)}
 c.fillStyle='#fffedb94';c.fillRect(250,275,169,1);c.fillRect(328,243,1,66)
 c.fillStyle='#fffef5';c.beginPath();c.arc(329,276,5,0,PI*2);c.fill()
 })
 if(!maps.has(key))maps.set(key,map)
 return new T.MeshBasicMaterial({map})
}
function instrument(p,x,y,z,w,space,front,large=false){
 const face=texture(512,320,(c,rnd)=>{
 c.fillStyle='#252a2d';c.fillRect(0,0,512,320)
 c.fillStyle='#15191a';c.fillRect(16,16,480,282)
 c.fillStyle='#e1e3dc';c.font='bold 42px monospace'
 c.fillText(large?(space?'EVA   /   07':'ARES   /   47'):'LIFE SUPPORT',54,75)
 c.fillStyle='#374345';c.fillRect(55,95,400,2)
 for(let j=0;j<3;j++){
 c.fillStyle=['#9dd2c9','#97bace','#dbac75'][j];c.font='bold 23px monospace'
 c.fillText(['O2','H2O','PWR'][j],55,148+j*47)
 for(let i=0;i<23;i++){if(i>21-j*3)c.fillStyle='#38403c';c.fillRect(130+14*i,126+j*47,10,20)}
 }
 for(const a of [9,494])for(const b of [7,304]){c.fillStyle='#aca587';c.fillRect(a,b,7,7)}
 })
 const o=model(p,new T.PlaneGeometry(w,w*.625),new T.MeshBasicMaterial({map:face}),x,y,z)
 if(front)o.rotation.y=PI
 return o
}
function glove(p,fabric,s,accent,full){
 ring(p,seal,0,0,0,.07,.053)
 ring(p,accent,0,.009,0,.072,.014)
 box(p,fabric,0,-.075,-.008,.098,.119,.129,.036)
 box(p,steel,s*.047,-.088,-.008,.012,.048,.096,.004)
 for(let i=0;i<4;i++){
 const z=-.055+.031*i,len=[.083,.09,.086,.073][i]
 const finger=group(p,0,-.116,z);finger.rotation.z=-s*(.26+i*.065)
 ring(finger,fabric,0,-len*.37,0,.016,len*.74,.019,7)
 const tip=group(finger,0,-len*.7);tip.rotation.z=-s*.71
 ring(tip,seal,0,-.016,0,.012,.034,.016,7)
 }
 sphere(p,fabric,-s*.043,-.073,-.076,.028,.051,.027,10).rotation.z=-s*.39
 if(full){
 box(p,steel,0,.075,0,.142,.134,.14,.017)
 ring(p,fabric,0,.185,0,.082,.141,.093)
 const watch=group(p,0,.071,-.076)
 box(watch,seal,0,0,0,.118,.085,.026,.009)
 instrument(watch,0,0,-.014,.105,false,true)
 }
}
export function gloves(parent,space){
 const p=group(parent),fabric=orthofabric(!space)
 for(const s of [-1,1]){
 const arm=group(p,s*.215,-.243,-.365)
 arm.rotation.set(1.1,s*.38,s*.04,'YXZ')
 glove(arm,fabric,s,space?0x366186:0xea5818,true)
 }
 consolidate(p)
 p.traverse(o=>{o.castShadow=false})
 return p
}
function sleeve(p,mat,radius,length,flare){
 const geo=new T.CylinderGeometry(radius*.9,radius,length,20,22)
 const a=geo.attributes.position
 for(let i=0;i<a.count;i++){
 const x=a.getX(i),y=a.getY(i),z=a.getZ(i),theta=Math.atan2(x,z),u=.5-y/length
 const compression=.32+.68*cos(u*PI)**2
 const drape=sin(u*PI*11+1.05*sin(theta*2+u*7)+.51*cos(theta*3-u*8))
 const fold=.036*cos(theta*3-u*6)+compression*(.083*drape-.045*drape**4+.039*cos(u*PI*6+theta*2))
 const k=(1+fold+.078*sin(u*PI)+flare*u)
 a.setXYZ(i,x*k,y,z*k)
 }
 geo.computeVertexNormals()
 return model(p,geo,mat,0,-length*.43,0)
}
function helmet(head,plate,space,accent){
 const dark=new T.MeshStandardMaterial({color:seal,roughness:.47})
 sphere(head,plate,0,0,0,.209,.225,.225,28)
 for(let s of [-1,1]){
 // Two brow seal sweeps and spring-loaded latches
 pipe(head,dark,.011,[.201*s,-.011,-.046],[.171*s,-.113,-.092],[.086*s,-.168,-.138],[0,-.185,-.128])
 pipe(head,steel,.006,[.201*s,-.011,-.04],[.171*s,-.11,-.091],[.086*s,-.166,-.151],[0,-.184,-.14])
 pipe(head,plate,.012,[.144*s,.104,-.119],[.091*s,.191,-.067],[.077*s,.208,.031],[.071*s,.149,.159])
 box(head,steel,.141*s,-.131,-.101,.03,.018,.054).rotation.z=s*.38
 }
 sphere(head,dark,0,.002,-.064,.204,.203,.205,24)
 sphere(head,copper,0,.002,-.077,.197,.194,.203,24)
 sphere(head,dark,0,.002,-.081,.196,.192,.204,24)
 const visor=sphere(head,lens(space),0,.002,-.093,.19,.178,.208,32)
 const {position,uv}=visor.geometry.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,.5-position.getX(i)*.427,.5+position.getY(i)*.443)
 for(const s of [-1,1]){
 const ear=group(head,.197*s,.017,-.006);ear.rotation.z=-s*PI/2
 ring(ear,dark,0,0,0,.073,.043)
 ring(ear,plate,0,.024,0,.061,.018)
 ring(ear,steel,0,.035,0,.043,.007)
 ring(ear,accent,0,.04,0,.021,.008,.021,6)
 const mount=group(head,.172*s,.105,-.09);mount.rotation.y=-s*.31;mount.rotation.x=.08
 box(mount,steel,0,0,0,.067,.082,.125,.014)
 box(mount,plate,0,.009,0,.069,.074,.123,.011)
 for(const j of [-1,1]){
 ring(mount,dark,.015*j,.017,-.066,.015,.015,.015,10).rotation.x=PI/2
 ring(mount,new T.MeshBasicMaterial({color:0xffebce}),.015*j,.017,-.075,.011,.004,.011,10).rotation.x=PI/2
 }
 pipe(head,dark,.006,[.183*s,.093,-.05],[.211*s,.035,.075],[.132*s,-.061,.157],[.106*s,-.13,.167])
 }
 if(!space){
 // Rear comms module, neck protection and wraparound safety tape are
 // visible from the chase camera even with the backpack in place.
 for(const s of [-1,1]){
 pipe(head,accent,.014,[s*.184,.067,.09],[s*.137,.065,.16],[s*.091,.062,.197],[s*.052,.06,.213])
 pipe(head,steel,.004,[s*.181,.049,.097],[s*.135,.047,.17],[s*.087,.044,.204],[s*.049,.042,.219])
 }
 box(head,steel,0,.049,.213,.121,.089,.033,.012)
 box(head,plate,0,.057,.23,.11,.063,.016,.007)
 for(let i=-1;i<=1;i++)box(head,seal,0,.055+i*.013,.239,.081,.006,.005)
 }
 // Reinforced tubular brow + attached inspection camera.
 pipe(head,shell,.014,[-.176,.104,-.13],[-.104,.173,-.115],[0,.199,-.117],[.104,.173,-.115],[.176,.104,-.13])
 box(head,dark,-.069,.219,-.033,.077,.045,.088,.009)
 ring(head,steel,-.069,.219,-.08,.021,.018).rotation.x=PI/2
 ring(head,0x132339,-.069,.219,-.091,.015,.008).rotation.x=PI/2
 // Reflect the moving horizon with a texture transform. No per-frame
 // vertex uploads, even for a second explorer in multiplayer.
 const reflection=visor.material.map
 return (pitch,yaw)=>reflection.offset.set(.06*sin(yaw),.039*sin(pitch))
}
function markings(space){
 const key='label'+space
 const map=maps.get(key)?.clone()??texture(512,256,(c,rnd,w,h)=>{
 c.fillStyle='#c7c5b8';c.fillRect(0,0,w,h)
 c.fillStyle='#22282d';c.fillRect(8,11,496,235)
 c.fillStyle='#d5d3c8';c.fillRect(12,16,488,226)
 c.fillStyle='#1a2124';c.font='bold 66px monospace';c.fillText(space?'ORBIT / 07':'ARES / 47',28,88)
 c.font='bold 27px monospace';c.fillText('PLSS    OXYGEN   CAUTION',30,130)
 c.fillRect(25,143,453,3)
 for(let i=27;i<312;i+=5)c.fillRect(i,162,1+rnd()*3.3,60)
 c.fillStyle=space?'#3a505b':'#c74a16';c.fillRect(330,162,150,59)
 c.fillStyle='#f2eee8';c.font='bold 33px monospace';c.fillText(space?'EVA-03':'EVA-21',345,204)
 for(let i=0;i<3200;i++){c.fillStyle='#6741242c';c.fillRect(w*rnd(),h*rnd(),3,1)}
 })
 if(!maps.has(key))maps.set(key,map)
 return new T.MeshStandardMaterial({map,roughness:.61})
}
function backpack(body,plate,space,accent){
 const tag=markings(space)
 const fabric=orthofabric(!space)
 const white=0xd2cdbd
 // Harness, pack liner, external cooling radiator and cartridge assembly.
 box(body,seal,0,.19,.227,.39,.645,.174,.05)
 box(body,fabric,0,.205,.301,.425,.655,.19,.061)
 box(body,steel,0,.228,.37,.345,.6,.083,.032)
 box(body,plate,0,.408,.417,.348,.223,.062,.022)
 // Recessed thermal blanket, identification panel and the locking tabs
 // on the life support pack. The wearer reads gauges on the chest console.
 box(body,fabric,0,.421,.448,.314,.172,.022,.009)
 model(body,new T.PlaneGeometry(.192,.096),tag,-.026,.421,.461)
 for(const s of [-1,1]){
 box(body,steel,.151*s,.42,.458,.018,.166,.014)
 for(const y of [.369,.475]){
 box(body,seal,.151*s,y,.467,.037,.034,.01)
 box(body,shell,.151*s,y,.473,.024,.016,.005)
 }
 }
 for(let k=0;k<3;k++)box(body,k===2?accent:seal,.097,.455-k*.039,.461,.032,.026,.006)
 box(body,seal,0,.182,.407,.304,.204,.024)
 for(let j=0;j<12;j++){
 const y=.094+.016*j
 box(body,steel,0,y,.424,.29,.009,.024).rotation.x=.36
 box(body,shell,0,y+.002,.437,.289,.003,.003)
 }
 for(const x of [-.131,-.055,.055,.131])box(body,steel,x,.18,.439,.007,.205,.008)
 box(body,plate,0,.013,.41,.316,.124,.067,.018)
 for(let j=0;j<4;j++){
 const x=-.116+j*.051
 ring(body,steel,x,.013,.446,.019,.012,.019,8).rotation.x=PI/2
 ring(body,seal,x,.013,.452,.013,.008,.013,12).rotation.x=PI/2
 }
 box(body,shell,-.04,.013,.461,.192,.004,.004)
 for(let k=0;k<3;k++)box(body,k===2?accent:seal,.101,.044-k*.027,.444,.039,.018,.008)
 box(body,seal,0,-.076,.358,.31,.073,.115,.023)
 box(body,accent,0,-.076,.416,.17,.015,.01)
 for(const s of [-1,1]){
 // Independent low pressure cylinders, webbing straps, antennae and relief valves.
 const x=s*.189
 ring(body,steel,x,.539,.274,.017,.075)
 ring(body,seal,x,.643,.274,.004,s<0?.243:.154)
 ring(body,seal,x,.543,.274,.021,.018)
 const tank=group(body,s*.197,.21,.324)
 ring(tank,plate,0,0,0,.052,.391)
 for(const side of [-1,1]){
 sphere(tank,plate,0,.196*side,0,.051,.049,.051,12)
 ring(tank,seal,0,.158*side,0,.055,.041)
 ring(tank,steel,0,.158*side,0,.056,.013)
 ring(tank,copper,0,.242*side,0,.022,.026,.022,8)
 }
 ring(tank,accent,0,.094,0,.054,.071)
 if(!space){
 // A pair of stand-off rails and a pull tab on each cartridge.
 box(body,accent,s*.164,.209,.44,.018,.506,.015,.006)
 box(body,accent,s*.205,.255,.382,.065,.028,.016,.005)
 box(body,seal,s*.205,.255,.391,.044,.009,.004)
 }
 ring(tank,steel,0,.053,0,.053,.008)
 box(body,steel,s*.165,.209,.417,.013,.52,.022)
 for(const j of [0,.296,.495]){
 box(body,seal,.166*s,j,.432,.03,.036,.014)
 ring(body,shell,.166*s,j,.442,.006,.009,.006,6).rotation.x=PI/2
 }
 if(space){
 box(body,plate,s*.278,.157,.26,.11,.455,.21,.026)
 for(const y of [-.017,.31]){
 ring(body,seal,s*.278,y,.384,.043,.073,.029).rotation.x=PI/2
 ring(body,copper,s*.278,y,.421,.026,.012).rotation.x=PI/2
 }
 }
 pipe(body,steel,.012,[x,.465,.324],[x,.498,.346],[s*.121,.542,.361],[s*.108,.51,.323])
 pipe(body,seal,.017,[x,-.04,.324],[s*.17,-.132,.317],[s*.109,-.132,.38],[s*.095,-.084,.403])
 pipe(body,copper,.006,[x,-.017,.344],[s*.18,-.115,.394],[s*.141,-.111,.412],[s*.133,-.08,.402])
 pipe(body,white,.011,[s*.195,.464,.253],[s*.234,.459,.149],[s*.234,.323,.131],[s*.2,.26,.177])
 }
}
function chest(body,plate,space,accent){
 box(body,steel,0,.252,-.187,.325,.223,.106,.035)
 box(body,plate,0,.258,-.229,.303,.184,.071,.016)
 box(body,seal,0,.263,-.268,.273,.149,.018,.01)
 instrument(body,.035,.266,-.279,.182,space,true)
 for(let j=0;j<3;j++){
 ring(body,j===2?accent:steel,-.092,.222+j*.041,-.286,.016,.019,.016,8).rotation.x=PI/2
 }
 for(let s of [-1,1]){
 box(body,steel,.19*s,.34,-.16,.043,.25,.038).rotation.z=-s*.26
 box(body,accent,.183*s,.338,-.186,.049,.237,.023,.008).rotation.z=-s*.26
 box(body,steel,.175*s,.31,-.202,.061,.047,.014,.004).rotation.z=-s*.26
 box(body,shell,.175*s,.31,-.21,.041,.012,.006).rotation.z=-s*.26
 for(let j=0;j<2;j++){
 const x=s*(.061+j*.089)
 ring(body,seal,x,.067,-.181,.042,.036,.042,12).rotation.x=PI/2
 ring(body,j?steel:copper,x,.067,-.209,.033,.021,.033,8).rotation.x=PI/2
 ring(body,seal,x,.067,-.221,.022,.014).rotation.x=PI/2
 }
 pipe(body,seal,.022,[.153*s,.067,-.221],[.226*s,-.056,-.227],[.286*s,-.095,-.042],[.258*s,-.038,.199],[.181*s,.106,.264])
 pipe(body,copper,.009,[.062*s,.067,-.221],[.104*s,-.033,-.234],[.268*s,-.088,.026],[.23*s,.06,.228])
 }
}
export function explorer(parent,space){
 const p=group(parent),body=group(p,0,.94),head=group(body,0,.715),limbs=[]
 const accent=space?0x44586b:0xea5818,insignia=markings(space)
 const cloth=orthofabric(!space),plate=finish('alloy',!space)
 const rescue=cloth.clone()
 rescue.color.setHex(accent)
 const trunk=new T.CylinderGeometry(1,1,.63,24,24)
 const points=trunk.attributes.position
 for(let i=0;i<points.count;i++){
 const x=points.getX(i),y=points.getY(i),z=points.getZ(i),theta=Math.atan2(x,z)
 const waist=.036*Math.exp(-((y+.15)**2)/.008)
 const tuck=sin(y*68+.9*cos(theta*3+y*12))
 const ripple=(.011*tuck-.005*tuck**4+.005*sin(y*26+theta*4))*Math.abs(x)
 const width=.236-waist+ripple-.055*(Math.abs(y)/.315)**6
 points.setXYZ(i,Math.sign(x)*Math.abs(x)**.77*width,y,
 Math.sign(z)*Math.abs(z)**.79*(.18-waist*.27+ripple-.032*(Math.abs(y)/.315)**6))
 }
 trunk.computeVertexNormals()
 model(body,trunk,cloth,0,.167,0)
 sphere(body,cloth,0,-.088,.012,.212,.104,.162)

 sphere(body,cloth,0,.34,0,.278,.177,.181)
 const pack=group(body,0,.064,.027)
 pack.scale.set(.92,.91,.835)
 backpack(pack,plate,space,accent)
 chest(body,plate,space,accent)
 for(let j=0;j<4;j++)ring(body,[steel,seal,plate,steel][j],0,.434+j*.023,0,.204,.025,.202,28)
 ring(body,seal,0,-.047,0,.239,.084).scale.z=.78
 box(body,steel,0,-.043,-.189,.119,.066,.03)
 box(body,accent,0,-.043,-.207,.079,.026,.014)
 const reflect=helmet(head,plate,space,accent)
 // The neck ring carries the helmet. Keep the lower helmet shell inside
 // the ring through the entire head rotation range.
 body.scale.set(.875,1,.922)
 head.scale.set(.815,.776,.794)
 head.position.y=.662
 const gaiter=orthofabric(!space)
 gaiter.color.setHex(space?0xa5a6a4:0x554e46)
 gaiter.roughness=.95
 ring(body,gaiter,0,.513,0,.18,.065,.149,26)
 ring(body,seal,0,.532,0,.167,.008,.168,26)
 // Lower-back pack hinge and the waist closure overlap the leg liners.
 box(body,gaiter,0,-.089,.156,.33,.084,.051,.019)
 if(!space)cloth.userData.dust=true
 for(const s of [-1,1]){
 const arm=group(body,.292*s,.365,0),elbow=group(arm,0,-.314,0)
 const leg=group(p,.113*s,.918,0),knee=group(leg,0,-.422,0)
 leg.scale.set(.869,1,.939)
 arm.scale.set(.94,1,.93)
 // Load-bearing webbing under each sleeve, with a stepped pressure bearing.
 ring(arm,gaiter,0,-.301,0,.092,.077,.091)
 for(let k=0;k<3;k++)ring(arm,steel,0,-.278-k*.016,0,.093,.006,.093,14)
 sphere(arm,space?cloth:rescue,0,-.028,0,.116,.139,.122)
 sleeve(arm,cloth,.096,.34,-.095)
 if(!space){
 // Segmented shoulder cap and contrasting pressure seams.
 ring(arm,rescue,0,-.123,0,.107,.078,.111)
 ring(arm,seal,0,-.151,0,.108,.012)
 pipe(arm,seal,.006,[.109*s,-.123,-.025],[.104*s,.002,-.046],[.086*s,.065,-.022],[.033*s,.104,.025])
 pipe(body,accent,.021,[.151*s,.382,-.17],[.201*s,.457,-.098],[.212*s,.491,.017],[.195*s,.462,.144],[.183*s,.363,.213])
 box(leg,accent,s*.134,-.24,0,.014,.051,.177,.005)
 box(leg,seal,s*.141,-.231,0,.006,.012,.168)
 pipe(leg,seal,.006,[s*.088,-.071,.082],[s*.094,-.18,.087],[s*.081,-.291,.072],[s*.071,-.33,.076])
 ring(elbow,accent,0,-.219,0,.082,.048,.085)
 ring(elbow,seal,0,-.248,0,.081,.016)
 box(elbow,accent,.099*s,-.159,-.004,.009,.076,.063,.004)
 }
 ring(arm,accent,0,-.169,0,.104,.019)
 ring(arm,seal,0,-.191,0,.098,.011)
 box(arm,plate,.088*s,-.084,0,.038,.111,.143,.012)
 sphere(elbow,steel,0,0,0,.081,.093,.088)
 sleeve(elbow,cloth,.077,.303,-.02)
 box(elbow,plate,.072*s,-.165,-.004,.043,.154,.105,.015)
 box(elbow,seal,.094*s,-.159,-.004,.008,.096,.079)
 const hand=group(elbow,0,-.279)
 hand.scale.set(.94,.936,.94)
 hand.rotation.y=-s*.21
 glove(hand,cloth,s,accent,false)
 sleeve(leg,cloth,.117,.447,-.1)
 box(leg,cloth,s*.091,-.211,0,.089,.189,.181,.018)
 box(leg,steel,s*.13,-.194,0,.016,.044,.181)
 ring(leg,accent,0,-.335,0,.106,.022)
 sphere(knee,gaiter,0,0,0,.102,.115,.11)
 for(let j=-2;j<3;j++){
 const r=.107-.003*Math.abs(j)
 ring(knee,gaiter,0,j*.023,0,r,.015,r+.004,16)
 }
 pipe(leg,shell,.004,[s*.139,-.155,-.08],[s*.139,-.13,-.015],[s*.139,-.143,.082])
 box(knee,plate,0,-.01,-.085,.166,.167,.086,.038)
 sleeve(knee,cloth,.092,.376,-.046)
 ring(knee,seal,0,-.308,0,.101,.085)
 ring(knee,steel,0,-.275,0,.106,.025)
 const ankle=group(knee,0,-.345)
 ring(ankle,gaiter,0,0,0,.082,.105,.087)
 // Stiff pressure boot, sealed ankle bearing, toe welt and alternating treads.
 box(ankle,seal,0,-.087,-.052,.188,.157,.313,.05)
 box(ankle,gaiter,0,-.063,-.071,.187,.115,.282,.039)
 box(ankle,steel,0,-.13,-.052,.196,.043,.323,.018)
 box(ankle,seal,0,-.157,-.052,.197,.018,.329)
 box(ankle,seal,0,-.093,-.179,.186,.071,.083,.029)
 for(let j=0;j<7;j++){
 box(ankle,seal,0,-.166,-.177+.043*j,.185,.013,.02).rotation.y=(j%2?.08:-.08)
 }
 for(let j=0;j<3;j++)box(ankle,steel,0,-.016-j*.016,-.114-j*.021,.148,.014,.018).rotation.x=-.45
 for(let j=0;j<2;j++){
 box(leg,seal,s*.139,-.199+j*.051,.05,.009,.041,.022)
 box(leg,copper,s*.144,-.211+j*.051,.05,.008,.017,.026)
 }
 for(const y of [-.064,-.149]){
 ring(elbow,steel,0,y,0,.083,.013)
 }
 // Utility webbing routes high over the shoulder, clear of the moving elbow.
 pipe(body,seal,.014,[s*.127,.377,-.171],[s*.182,.475,-.082],[s*.185,.49,.073],[s*.139,.418,.19])
 box(arm,seal,s*.09,-.083,0,.045,.095,.132,.011)
 const patch=model(arm,new T.PlaneGeometry(.116,.058),insignia,s*.115,-.083,0)
 patch.rotation.y=s*PI/2
 box(arm,accent,s*.112,-.118,0,.008,.009,.119)
 for(const yy of [-.16,-.19])ring(knee,steel,0,yy,0,.098,.012)
 box(knee,plate,0,-.16,-.088,.114,.128,.033,.012)
 box(knee,steel,0,-.159,-.106,.076,.01,.004)
 consolidate(ankle);consolidate(elbow);consolidate(arm,[elbow]);consolidate(knee,[ankle]);consolidate(leg,[knee])
 limbs.push({arm,leg,knee,elbow,ankle,s})
 }
 consolidate(head);consolidate(body,[head,...limbs.map(o=>o.arm)])
 if(!space)return {p,animate:surfaceMotion(p,body,head,limbs,reflect,cloth)}
 return {p,animate(t){
 for(const {arm,leg,knee,elbow,ankle,s} of limbs){
 const float=sin(t*.58+s*1.8)
 arm.rotation.set(.22+s*.16+.091*float,s*(.64+.037*float),s*(.38+.077*cos(t*.46+s)))
 elbow.rotation.x=.924-s*.172+.093*sin(t*.51+s)
 leg.position.y=.91
 leg.rotation.set(.57+s*.176+.053*float,-s*.104,s*(.083+.026*cos(t*.49+s)))
 knee.rotation.x=-.876-.178*s-.082*sin(t*.57+s)
 ankle.rotation.x=-.12+.038*float
 }
 body.position.y=.981+.003*sin(t*1.37)
 body.rotation.set(-.071+.018*sin(.34*t),.012*sin(t*.57),.024*sin(t*.44))
 head.rotation.y=.14*sin(t*.66)-.8*body.rotation.y
 head.rotation.x=.022*cos(t*.54)-.62*body.rotation.x
 reflect(p.rotation.x+head.rotation.x*5,p.rotation.y+head.rotation.y*4)
 }}
}
