import {radio} from './flightRadio.js'
import * as T from 'three'
import {init,tick,order,retry,plan,clamp,saveStage,rehearse} from './commandLogic'
import {ship} from './commandShip'
import {cockpit} from './commandCockpit'
import {port,earthSky} from './commandPort'
import {soil,rubble,stone} from './terrain'
import {skyPaint,forecast,ridgeAvailable} from './climate'
const {sin,cos,PI,min,max}=Math,V=T.Vector3
const memory='ares-commander-v1'
function read(){try{let v=JSON.parse(localStorage.getItem(memory));if(v?.i>=1&&v.i<=10&&Number.isFinite(v.met))return v}catch{}}
function surface(){
 const group=new T.Group(),geo=new T.PlaneGeometry(340,340,80,80),pos=geo.attributes.position
 function height(x,z){return min(1,max(0,(Math.hypot(x,z)-13)/70))*(sin(x*.18+z*.27)+2*cos(z*.16)+1.8*sin(.07*x+.12*z))}
 for(let i=0;i<pos.count;i++)pos.setZ(i,height(pos.getX(i),-pos.getY(i)))
 geo.computeVertexNormals()
 const ground=new T.Mesh(geo,soil('aeolis',21))
 ground.rotation.x=-PI/2;ground.receiveShadow=true;ground.userData={span:340,contact:.35};group.add(ground)
 const rocks=rubble(155),mats=[0xad7557,0x855743].map(c=>stone(c))
 for(let j=0;j<240;j++){
 const r=7+85*sin(j+.3)**2,x=r*cos(j*123),z=r*sin(j*123)
 const o=new T.Mesh(rocks[j%9],mats[j%2])
 o.scale.setScalar(.09+.025*r*cos(j*33)**4);o.position.set(x,height(x,z),z);o.castShadow=true;group.add(o)
 }
 for(let j=0;j<8;j++){
 const pole=new T.Mesh(new T.CylinderGeometry(.04,.08,1.45,8),new T.MeshStandardMaterial({color:0x323136}))
 pole.position.set(6*cos(j*PI/4),.72,6*sin(j*PI/4))
 const lamp=new T.Mesh(new T.SphereGeometry(.115,8,6),new T.MeshBasicMaterial({color:0x91ffff}));lamp.position.y=.74;pole.add(lamp);group.add(pole)
 }
 return group
}
function synth(){
 const ac=new AudioContext(),src=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 const data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 src.buffer=buf;src.loop=true
 const filter=ac.createBiquadFilter(),gain=ac.createGain()
 gain.gain.value=0;filter.frequency.value=150;src.connect(filter).connect(gain).connect(ac.destination);src.start()
 return {update(g){
 const level=g.paused||g.muted||g.fail?0:.024+g.throttle*.32+(g.i===8?.32*sin(g.p*PI):0)
 gain.gain.setTargetAtTime(level,ac.currentTime,.08)
 filter.frequency.setTargetAtTime(g.i===8?540:85+g.throttle*142,ac.currentTime,.06)
 },close:()=>ac.close()}
}
export function createMode(){
 const root=new T.Group(),g=init(),craft=ship(),bridge=cockpit(),platform=port(),ground=surface()
 const sky=document.createElement('canvas');sky.width=1024;sky.height=768
 const ctx=sky.getContext('2d'),tex=new T.CanvasTexture(sky)
 tex.colorSpace=T.SRGBColorSpace
 let earth,mars,stars,drag,bound=false,last='',audio
 const abort=new AbortController(),listen=(obj,name,fn)=>obj.addEventListener(name,fn,{signal:abort.signal})
 root.add(craft.root,bridge.root,platform,ground)
 const vapour=new T.Group();root.add(vapour)
 for(let j=0;j<42;j++){
 const m=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xd2c9b8,transparent:true,opacity:.18,depthWrite:false}));vapour.add(m)
 }
 const comm=radio(g)
 function unlock(){if(!g.muted){comm.prime();if(!audio&&window.AudioContext)audio=synth()}}
 const actions={
 ' ':()=>{unlock();order(g);comm.update()},p:()=>{g.paused=!g.paused;g.keys={};g.hidden=false},
 r:()=>{g.yaw=g.tilt=0;g.zoom=1},
 c:()=>{g.view=(g.view+1)%3;g.yaw=g.tilt=0;g.zoom=1},
 g:()=>{g.assist=!g.assist;g.trim=g.offset=0},
 h:()=>g.hidden=!g.hidden,
 m:()=>{g.muted=!g.muted;unlock();comm.update()},
 f:()=>{g.warp=g.warp===1?3:1}
 }
 listen(window,'keydown',ev=>{
 const k=ev.key.toLowerCase()
 if(g.menu==='stages')return
 if(!(k in actions)&&!['w','a','s','d'].includes(k))return
 if(k===' '&&(g.paused||g.fail||g.i===11))return
 ev.preventDefault()
 if(!ev.repeat&&actions[k])actions[k]()
 if(!g.paused)g.keys[k]=true
 })
 listen(window,'keyup',ev=>{g.keys[ev.key.toLowerCase()]=false})
 listen(window,'blur',()=>{if(g.i||g.count)g.paused=true;g.keys={};g.hidden=false})
 return Object.assign(g,{root,substeps:true,muted:false,saved:read(),menu:'stages',paused:true,
 showStages(){g.backPaused=g.paused;g.paused=true;g.menu='stages';g.keys={}},
 closeStages(){g.paused=!!g.backPaused;g.menu='';g.backPaused=false},
 selectStage(i){g.closeStages();if(i===0)g.restart();else g.practice(i)},
 worlds(planets,points,group){earth=planets[3];mars=planets[5];stars=points;group.add(earth,mars)},
 practice:i=>{unlock();rehearse(g,i)},act:k=>actions[k]?.(),retry:()=>retry(g),restart:()=>Object.assign(g,init(),{saved:read()}),
 resume(){unlock();g.closeStages();Object.assign(g,init());g.checkpoint=g.saved;retry(g)},
 update(dt,cam,scene,light,hemi,canvas){
 if(!bound){
 bound=true
 listen(canvas,'pointerdown',ev=>{drag=[ev.clientX,ev.clientY];canvas.setPointerCapture(ev.pointerId)})
 listen(canvas,'pointermove',ev=>{
 if(!drag)return
 g.yaw-=(ev.clientX-drag[0])*.006;g.tilt=clamp(g.tilt+(ev.clientY-drag[1])*.004,g.view===1?-1.4:-.7,g.view===1?1.4:1.15);drag=[ev.clientX,ev.clientY]
 })
 listen(canvas,'lostpointercapture',()=>drag=null)
 listen(canvas,'wheel',ev=>g.zoom=clamp(g.zoom+ev.deltaY*.0008,.55,2.2))
 }
 comm.update()
 const delta=dt*(g.count?1:g.warp)
 for(let j=0;j<delta;j+=.015)tick(g,min(.015,delta-j))
 try{saveStage(g,localStorage,memory)}catch{}
 audio?.update(g);comm.update()
 const {i,p,t,view}=g,inside=view===1,wide=view===2
 const h=[-8,-8,-8+5*p,-3,-3,-1.3,-1.3,-.4,0,5,0,0][i]
 const distance=[45,48,54-19*p,18,22,20,19,16-7*p,9,25,14-5*p,9][i]
 const z=distance*g.zoom*(wide?1.7:1)*max(1,.83/cam.aspect)
 const pitch=i<3?(.06+g.tilt):i>=9?max(-.09,.19+g.tilt):g.tilt+.17
 const az=g.yaw+(i<3?.39:i>=9?.61:-.48+.21*sin(t*.12))+(wide?-.98:0)
 const y=i>=10?max(-1.68,pitch*z):i<=1?max(-20,pitch*z+h):pitch*z+h
 cam.near=.03;cam.fov=inside?60:45;cam.updateProjectionMatrix()
 if(!inside){cam.position.set(z*sin(az),y,z*cos(az));cam.lookAt(0,h,0)}
 else{
 cam.position.set(0,0,0)
 bridge.root.rotation.set(i>=9?-.73:i===1?.32:0,0,0)
 cam.quaternion.copy(bridge.root.quaternion)
 cam.rotateY(g.yaw);cam.rotateX(-g.tilt)
 }
 if(!g.paused&&g.throttle>.4)cam.position.y+=.006*g.throttle*sin(35*t)
 cam.updateMatrixWorld()
 bridge.root.visible=inside
 if(inside){
 bridge.root.position.copy(cam.position);
 g.aspect=cam.aspect;g.fov=cam.fov;bridge.update(g)
 }
 craft.root.visible=!inside
 const angle=i===1?p**2*.72:i===2?.72+p*.73:i===3||i===4?1.45:i===5||i===6?.88:i===7?.88*(1-p):i===8?-.21*sin(PI*p):0
 craft.root.rotation.set(0,i===5||i===6?.22*cos(t*.1):0,-angle+g.offset*PI/180,'ZXY')
 craft.update(g)
 platform.visible=i===0||(i===1&&p<.48)
 const padY=-21-(i===1?p*p*1120:0)
 platform.position.y=padY
 ground.visible=i>=10||i===9&&p>.75
 ground.position.set(-g.x,-2-max(0,g.alt*250),0)
 ground.children[0].userData.cx=g.x
 vapour.visible=(i===1&&p<.21)||(i===10&&g.alt<.035)
 if(vapour.visible)for(const [j,v] of vapour.children.entries()){
 const q=(t*.58+j*.127)%1,r=1+q*(i===1?13:8)
 v.position.set(r*cos(j*17),i===1?padY+q*4:ground.position.y+.3+q*.39,r*sin(j*17))
 v.scale.setScalar(.18+q*(i===1?3.7:.69));v.scale.y*=i===1?.7:.48
 v.material.color.setHex(i===1?0xdad5cd:0xcf966d);v.material.opacity=.32*(1-q)
 }
 light.position.set(-12,10,6);light.target.position.set(0,0,0);hemi.intensity=i<2?1.47:.94
 light.intensity=i>=9?3.9:4.6;light.color.setHex(i>=9?0xffd1a0:0xfff6e4)
 stars.visible=i>=2&&i<8
 earth.visible=i>=2&&i<=5
 mars.visible=i>=5&&i<=8
 if(earth.visible){
 const r=i===2?147:i===3?130:i===4?130-107*p:23*(1-p)**8+.04
 earth.position.set(i===3?sin(p*PI*2)*32:-35,i===2?-158+48*p:i===5?-8:-98+52*(i===4?p:0),-152)
 earth.scale.setScalar(r)
 earth.userData.body.rotation.y=-2.3+(i===3?p*PI*2:i===2?p*.28:0)
 }
 if(mars.visible){
 mars.position.set(27,i<7?10:i===7?10-70*p:-115,-156)
 mars.scale.setScalar(i<7?.55+3*g.track**10:i===7?4+117*p**3:121+30*p)
 mars.userData.body.rotation.y=-1.39+t*.025
 }
 scene.background=null;scene.fog=null;cam.userData.env=null
 if(i<2||i>=9){
 const skyKey=[ridgeAvailable(),i,Math.round((i===1?p:0)*36),...cam.quaternion.toArray().map(v=>v.toFixed(2)),cam.aspect].join(',')
 if(skyKey!==last){
 if(i>=9)skyPaint(ctx,cam,forecast({hour:16,wind:6,bearing:250,dust:23}))
 else{
 earthSky(ctx,i===1?p:0)
 }
 tex.needsUpdate=true;last=skyKey
 }
 scene.background=tex
 if(i<2){scene.fog=new T.FogExp2(0xd8bb9d,.0029);cam.userData.env={sun:light.position.clone().normalize(),power:1}}
 if(i>=9){
 scene.fog=new T.FogExp2(0xcb9670,.013)
 cam.userData.env={sun:light.position.clone().normalize(),power:1.07}
 }
 }
 },
 dispose(){abort.abort();comm.dispose();audio?.close();tex.dispose()
 const set=new Set()
 root.traverse(o=>{if(o.isMesh)for(const r of [o.geometry,o.material,o.material.map,o.material.bumpMap])if(r)set.add(r)})
 set.forEach(r=>r.dispose())
 }
 })
}
