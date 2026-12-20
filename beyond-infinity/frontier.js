import * as T from 'three'
import {routes,start,tick,target,action} from './frontierLogic.js'
const {sin,cos,PI}=Math
const steel=0x888d99,ceramic=0xf3ebdf,carbon=0x292930,gold=0xca8b36
function part(p,geometry,c,x=0,y=0,z=0){
 const a=new T.Mesh(geometry,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.58,metalness:c===steel?.49:.14}))
 a.position.set(x,y,z);p.add(a);return a
}
function group(p,x=0,y=0,z=0){const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
const box=(p,c,x,y,z,w,h,d)=>part(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const tube=(p,c,x,y,z,r,h,b=r)=>part(p,new T.CylinderGeometry(r,b,h,28),c,x,y,z)
const glow=color=>new T.MeshBasicMaterial({color})
function skin(id){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512
 const c=cv.getContext('2d')
 c.fillStyle=id===0?'#e39023':'#d2cfc2';c.fillRect(0,0,1024,512)
 for(let i=0;i<16;i++){
 const x=i*64
 c.fillStyle=i%2?'#2a191116':'#fffefd27';c.fillRect(x,0,64,512)
 c.fillStyle='#18181455';c.fillRect(x,0,2,512)
 for(let j=0;j<20;j++){
 c.fillStyle='#33343782';c.fillRect(x+4,25*j,3,3)
 c.fillStyle='#ffffff96';c.fillRect(x+4,25*j+2,3,1)
 }
 }
 for(let i=0;i<8500;i++){
 c.fillStyle='#2e1f0d11';c.fillRect(Math.random()*1024,Math.random()*512,1.8,1.8)
 }
 c.fillStyle='#302f31';c.fillRect(0,48,1024,25)
 c.fillRect(0,105,1024,6);c.fillRect(0,307,1024,5)
 for(let i=0;i<8;i++){
 c.fillStyle='#1e2127';c.fillRect(12+i*128,157,93,31)
 c.fillStyle='#fff';c.font='bold 17px monospace'
 c.fillText(id===7?'INDIA':'AUX  0'+(id+1),21+i*128,179)
 if(id===7)['#fc8832','#fff','#2e8f56'].forEach((v,j)=>{c.fillStyle=v;c.fillRect(12+i*128,201+j*21,93,21)})
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.MeshStandardMaterial({map:tex,roughness:.57,bumpMap:tex,bumpScale:.007})
}
function vehicle(p,id){
 const a=group(p),india=id===7,air=id===3||id===1
 const width=india?.75:.52
 a.userData.rotors=[]
 if(!air&&id!==0){
 const jet=part(a,new T.ConeGeometry(.17,.81,16),glow(0x97dffd),0,0,1.48)
 jet.rotation.x=PI/2
 a.userData.jet=jet
 }
 tube(a,skin(id),0,0,0,india?.34:width,1.6,width).rotation.x=-PI/2
 for(let i=0;i<5;i++)tube(a,[steel,carbon,steel,gold,carbon][i],0,0,.59+i*.065,width+.02,.065).rotation.x=PI/2
 tube(a,steel,0,0,.95,.22,.22,.32).rotation.x=PI/2
 tube(a,carbon,0,0,1.065,.2,.02).rotation.x=PI/2
 for(let i=0;i<12;i++){
 const b=group(a);b.rotation.z=PI*i/6
 box(b,i%3?steel:gold,0,width,.48,.05,.055,.3)
 box(b,carbon,0,width*.87,.91,.034,.04,.08)
 box(b,steel,0,width*.78,.915,.057,.083,.023)
 if(!(i%2)){
 tube(b,steel,0,width*.66,.919,.054,.085).rotation.x=PI/2
 tube(b,carbon,0,width*.66,.968,.043,.02).rotation.x=PI/2
 }
 }
 for(const s of [-1,1]){
 box(a,steel,s*.83,0,-.22,.87,.09,.12)
 box(a,carbon,s*.73,.1,-.28,.38,.19,.33)
 box(a,glow(s<0?0xff5522:0x65ffe7),s*.85,.16,-.09,.09,.08,.06)
 if(air||id===0||india){
 tube(a,carbon,s,0,-.47,.15,.45)
 if(id===1||id===0){
 const hub=group(a,s,id?.27:0,-.47)
 if(id===0)hub.rotation.x=PI/2
 const rotor=group(hub)
 for(let i=0;i<3;i++)box(rotor,steel,0,0,0,id?1.12:.6,.026,.053).rotation.y=i*PI/3
 a.userData.rotors.push(rotor)
 }
 if(id===1){
 box(a,carbon,s*.39,-.58,0,.058,.43,.07)
 box(a,steel,s*.39,-.76,0,.07,.062,1.1)
 }
 }else{
 box(a,steel,s*1.46,0,-.2,1.23,.042,1.32)
 for(let j=0;j<5;j++)for(let k=0;k<4;k++)box(a,(j+k)%2?0x142957:0x1e3871,s*(.98+.24*j),.033,k*.322-.68,.23,.033,.3)
 }
 }
 if(id===3){
 part(a,new T.SphereGeometry(1,24,14),0xdbc3a1,0,1.28,0).scale.set(1.1,.79,1.77)
 for(let s of [-1,1])box(a,carbon,s*.42,.62,0,.03,1,.03)
 }
 a.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 return a
}
function backdrop(id){
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=900
 const c=canvas.getContext('2d')
 const colors=({0:['#55bec5','#125474','#041425'],1:['#692e15','#db9141','#fce9a3'],3:['#964a2b','#ffce7e','#feefbd']})[id]
 let grad=c.createLinearGradient(0,0,0,900)
 ;(colors||['#01040a','#070b12','#000']).forEach((v,i)=>grad.addColorStop(i/2,v))
 c.fillStyle=grad;c.fillRect(0,0,1536,900)
 if(!colors)for(let i=0;i<2100;i++){
 c.fillStyle='rgba(206,226,255,'+(.15+.75*Math.random())+')';const w=.4+1.44*Math.random()**8;c.fillRect(Math.random()*1536,Math.random()*900,w,w)
 }
 else{
 const l=c.createRadialGradient(1030,281,2,1030,281,369)
 l.addColorStop(0,id?'#fff9ddee':'#a5fbff8a');l.addColorStop(.1,'#fffdeb35');l.addColorStop(1,'#ffffff00')
 c.fillStyle=l;c.fillRect(0,0,1536,900)
 for(let i=0;i<1900;i++){
 c.fillStyle='rgba(255,242,203,.019)';c.beginPath()
 c.ellipse(Math.random()*1536,Math.random()*900,Math.random()*145,Math.random()*9,-.08,0,PI*2);c.fill()
 }
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex
}
function build(root,id){
 const ship=vehicle(root,id),gate=group(root),c=glow(routes[id][5])
 const bg=backdrop(id)
 const map=name=>{const m=new T.TextureLoader().load('./maps/'+name+'.jpg');m.colorSpace=T.SRGBColorSpace;return m}
 for(let i=0;i<4;i++)part(gate,new T.TorusGeometry(1.22,.032,5,19,1.13),c).rotation.z=i*PI/2+.21
 const station=group(gate,0,0,-2.45)
 if(id===0||id===3){
 tube(station,gold,0,0,0,.24,1.02);tube(station,carbon,0,.3,0,.26,.22);tube(station,c,0,.6,0,.065,.39)
 }else if(id===2||id===5){
 box(station,gold,0,0,0,.76,.76,.76)
 for(let s of [-1,1])box(station,0x36559d,s,0,0,1.15,.67,.04)
 tube(station,ceramic,0,.58,0,.46,.27,.08).rotation.x=.68
 }
 if([2,4,5,7].includes(id)){
 const planet=group(root,id===5?52:-56,id===7?-107:39,-238)
 const r=id===7?117:id===4?48:25
 const body=part(planet,new T.SphereGeometry(r,68,40),new T.MeshStandardMaterial({map:map(id===4?'saturn':id===5?'neptune':'earth_daymap')}))
 body.rotation.y=.76
 if(id===4){
 planet.rotation.z=-.35
 for(let j=0;j<24;j++)part(planet,new T.TorusGeometry(r*1.2+j*1.9,j===12?.18:1,5,100),[0x756858,0xb6a181,0xdcd1bb][j%3]).rotation.x=1.32
 }
 }
 if(id===6){
 const disk=group(root,34,19,-209);disk.rotation.z=.25
 part(disk,new T.SphereGeometry(32,64,32),glow(0))
 for(let j=0;j<22;j++){
 const light=glow(new T.Color().setHSL(.018+j*.005,.91,.26+j*.025))
 part(disk,new T.TorusGeometry(103-j*3.13,1.9,5,96),light).rotation.x=1.425
 part(disk,new T.TorusGeometry(42-j*.46,.25,4,92),light)
 }
 }
 if([0,1,2,3].includes(id)){
 const material=new T.MeshStandardMaterial({map:map(id===3?'venus_atmosphere':id===2?'regolith':'aeolis'),color:[0x98ecff,0xdaab61,0xd8d8d8,0xffdeb6][id]})
 material.map.wrapS=material.map.wrapT=T.RepeatWrapping;material.map.repeat.set(6,6)
 const floor=part(root,new T.PlaneGeometry(174,195,55,60),material,0,id===3?-12:-6,-70)
 floor.receiveShadow=true;floor.rotation.x=-PI/2
 const a=floor.geometry.attributes.position
 for(let i=0;i<a.count;i++){
 const x=a.getX(i),y=a.getY(i)
 a.setZ(i,Math.max(0,Math.abs(x)-10)*(.19+.13*sin(y*.13+x*.08)+Math.random()*.12)+Math.random()*.25)
 }
 floor.geometry.computeVertexNormals()
 if(id===0){const ceiling=floor.clone();ceiling.position.y=9;ceiling.rotation.x=PI/2;root.add(ceiling)}
 if(id===1){
 box(root,steel,2,-4.55,-72,4,.12,4);tube(root,carbon,2,-5.2,-72,.6,1.6)
 for(let x of [0,4])for(let z of [-70,-74]){
 tube(root,carbon,x,-4.34,z,.041,.4)
 tube(root,glow(0xffc400),x,-4.1,z,.055,.1)
 }
 part(root,new T.TorusGeometry(1.5,.037,6,48),ceramic,2,-4.475,-72).rotation.x=PI/2
 const lake=part(root,new T.CircleGeometry(1,100),new T.MeshStandardMaterial({color:0x4f402d,roughness:.12}),-5,-5.73,-86)
 lake.rotation.x=-PI/2;lake.scale.set(15,42,1)
 }
 if(id===2){
 for(let i=0;i<22;i++){
 const crater=part(root,new T.TorusGeometry(1,.18,8,40),0x96938d,12*sin(i*1.611),-5.85,-i*4)
 crater.rotation.x=-PI/2;crater.scale.set(1.9+sin(i),1.9+sin(i),.63)
 }
 }
 }
 if(id===0){
 const motes=glow(0x88c1ca)
 for(let i=0;i<170;i++){
 const mote=part(root,new T.IcosahedronGeometry(.018),motes,Math.random()*30-15,Math.random()*13-6,Math.random()*-85)
 mote.scale.y=1.5
 }
 }
 if(id===3)for(let i=0;i<54;i++){
 const cloud=part(root,new T.SphereGeometry(1,11,8),0xffe9ad,Math.random()*94-47,-11+Math.random()*4,-Math.random()*132)
 cloud.scale.set(8+Math.random()*16,2+Math.random()*3,8+Math.random()*9)
 }
 if(id<5&&id!==3)for(let i=0;i<200;i++){
 const x=(i%2?1:-1)*(9.9+Math.random()*28),z=12-145*Math.random()
 const y=id===4?sin(i)*3:id===0?7:-6
 const rock=part(root,new T.DodecahedronGeometry(1,0),[0x86cedf,0x98602d,0x6f7279,0xffe8b8,0xb4b4b9][id],x,y,z)
 rock.rotation.y=i;rock.scale.setScalar(.17+Math.random()**3*2.2);rock.scale.y*=id===4?.68:1.7
 }
 const fog=id===0||id===1||id===3?new T.FogExp2([0x236376,0xecaa58,0,0xffdb9b][id],.024):null
 return {bg,ship,gate,fog}
}
function dispose(root,scene){
 scene?.bg.dispose()
 const resources=new Set()
 root.traverse(o=>{if(o.isMesh)for(const item of [o.geometry,o.material,o.material.map])if(item)resources.add(item)})
 resources.forEach(r=>r.dispose());root.clear()
}
export function createMode(){
 const root=new T.Group(),g=start(0)
 let art=build(root,0),audio,bus,fan,pan,wasReady=false
 function monitor(){
 if(!audio||g.muted||g.menu||g.paused||g.ended||!g.started||g.diagnostic)return false
 return true
 }
 function tone(hz,offset=0){
 if(!audio||g.muted)return
 const at=audio.currentTime+offset,osc=audio.createOscillator(),vol=audio.createGain()
 osc.frequency.value=hz;osc.connect(vol);vol.connect(audio.destination)
 vol.gain.setValueAtTime(.0001,at);vol.gain.exponentialRampToValueAtTime(.047,at+.016);vol.gain.exponentialRampToValueAtTime(.0001,at+.22)
 osc.start(at);osc.stop(at+.24)
 }
 function audioToggle(){
 if(!window.AudioContext)return
 if(!audio){
 audio=new AudioContext()
 bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination)
 fan=audio.createOscillator();fan.type='sine';fan.frequency.value=82;fan.connect(bus);fan.start()
 pan=audio.createStereoPanner?.()
 if(pan){bus.disconnect();bus.connect(pan);pan.connect(audio.destination)}
 }
 audio.resume();g.muted=!g.muted
 tone(555)
 }
 const press=s=>{
 const n=g.step
 action(g,s)
 if(n!==g.step||g.ended==='complete'){tone(720);tone(990,.12)}
 else if(s==='g'||s==='c'||s==='e')tone(480)
 }
 function choose(id){
 if(g.id!==id){dispose(root,art);art=build(root,id)}
 Object.assign(g,start(id),{menu:false})
 }
 const abort=new AbortController()
 const key=e=>{
 const s=e.key.toLowerCase()
 if(g.menu||!['1','2','w','s','a','d','g','c','p','e',' '].includes(s))return
 e.preventDefault()
 if(e.type==='keyup')g.keys[s]=false
 else if(!e.repeat)press(s)
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,key,{signal:abort.signal})
 window.addEventListener('blur',()=>{g.keys={};if(g.started&&!g.ended)g.paused=true},{signal:abort.signal})
 return Object.assign(g,{root,menu:true,choose,substeps:true,
 press,muted:true,audioToggle,
 update(dt,cam,scene,light,hemi){
 if(!g.menu)for(let i=0;i<dt;i+=.02)tick(g,Math.min(.02,dt-i))
 const a=target(g)
 if(audio){
 const k=Math.hypot(g.vx,g.vy)
 bus.gain.setTargetAtTime(monitor()?.025+.009*k:0,audio.currentTime,.06)
 fan.frequency.setTargetAtTime((g.id===1?104:g.id===0?54:71)+k*7,audio.currentTime,.04)
 pan?.pan.setTargetAtTime(Math.max(-1,Math.min(1,g.vx*.24)),audio.currentTime,.09)
 if(monitor()&&a.range<.03&&a.miss<1.16&&k<.88&&!wasReady)tone(860)
 wasReady=a.range<.03
 }
 scene.background=art.bg;scene.fog=art.fog
 art.ship.position.set(g.x,g.y,g.z)
 art.ship.rotation.set(-.086*g.vy,0,-.13*g.vx)
 art.ship.visible=!g.view
 const {jet,rotors}=art.ship.userData
 for(const prop of rotors)prop.rotation.y=g.t*22
 if(jet){
 jet.visible=g.started&&a.range>1&&!g.ended
 jet.scale.y=.8+.2*sin(g.t*53);jet.position.z=1.065+.405*jet.scale.y
 }
 art.gate.position.set(a.x,a.y,a.z-1.25)
 art.gate.rotation.z=g.t*.13
 if(art.gate.children[4])art.gate.children[4].rotation.z=-g.t*.13
 light.position.set(g.x-9,g.y+8,g.z+5);light.target.position.copy(art.ship.position)
 hemi.intensity=1.32;light.intensity=3.55
 const narrow=cam.aspect<1
 const fov=narrow?63:49
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 const behind=narrow?16:9
 cam.position.set(g.x,g.y+(g.view?0:2.4),g.z+(g.view?0:behind))
 cam.lookAt(g.x,g.y+(g.view?0:1.38),g.z-7)
 cam.updateMatrixWorld()
 const point=art.gate.position.clone().project(cam)
 g.marker=[Math.max(7,Math.min(93,50+point.x*50)),Math.max(22,Math.min(75,50-point.y*50))]
 },
 dispose(){abort.abort();audio?.close();dispose(root,art)}
 })
}
