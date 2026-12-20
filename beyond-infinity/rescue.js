import * as T from 'three'
import {fresh,tick,target,control,enterHabitat,boardCapsule} from './rescueLogic.js'
import {explorer,orbital,landscape,groundHeight} from './rescueArt.js'
import {makeReturn} from './habitatReturn.js'
import {makeHabitat} from './habitat.js'
import {gloves} from './pressureSuit.js'
import {suitAudio} from './habitatAudio.js'
import {skyPaint,forecast} from './climate.js'
const {cos,sin,PI}=Math
export function createMode(space){
 const root=new T.Group(),g=fresh(space),outside=new T.Group()
 root.add(outside)
 const avatar=explorer(root,space),animate=space?orbital(outside,g):landscape(outside,g)
 let cabin,hands,mix,landing
 const torch=new T.SpotLight(0xe7f7ff,25,18,.5,.65,1.55)
 root.add(torch,torch.target);torch.visible=false
 const sky=document.createElement('canvas');sky.width=1024;sky.height=768
 const context=sky.getContext('2d'),tex=new T.CanvasTexture(sky);tex.colorSpace=T.SRGBColorSpace
 const abort=new AbortController(),listen=(o,n,fn)=>o.addEventListener(n,fn,{signal:abort.signal})
 let bound=false,drag,t=0,previous='',audio
 function sound(freq=580){
 if(!audio||g.muted)return
 const tone=audio.createOscillator(),gain=audio.createGain()
 tone.frequency.value=freq;tone.connect(gain).connect(audio.destination)
 gain.gain.setValueAtTime(.05,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.3)
 tone.start();tone.stop(audio.currentTime+.32)
 }
 function bind(canvas){
 listen(canvas,'pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)})
 listen(canvas,'lostpointercapture',()=>drag=null)
 listen(canvas,'pointermove',e=>{
 if(!drag||g.paused)return
 g.yaw-=(e.clientX-drag[0])*.006
 g.pitch=T.MathUtils.clamp(g.pitch-(e.clientY-drag[1])*.004,-1.22,1.29)
 drag=[e.clientX,e.clientY]
 })
 listen(canvas,'wheel',e=>{g.range=T.MathUtils.clamp(g.range+e.deltaY*.006,3.4,9)})
 }
 const aliases={arrowup:'w',arrowleft:'a',arrowdown:'s',arrowright:'d',q:'fdown'}
 const key=e=>{
 const code=e.key.toLowerCase(),v=aliases[code]||code
 if(!['w','a','s','d','g','e','r','f','fdown','c','p','l','h','shift',' '].includes(v))return
 e.preventDefault()
 if(e.type==='keyup'){g.keys[v]=false;return}
 if(!e.repeat)g.press(v)
 }
 listen(window,'keydown',key);listen(window,'keyup',key);listen(window,'blur',()=>{g.keys={};if(g.started&&!g.outcome)g.paused=true})
 return Object.assign(g,{root,substeps:true,planet:space?3:null,muted:true,
 reset(hard=g.hard){Object.assign(g,fresh(space,hard),{won:false})},
 returnDrill(){g.reset();boardCapsule(g)},
 cabinDrill(){g.reset();enterHabitat(g);g.started=false},
 toggleSound(){if(!audio&&window.AudioContext){audio=new AudioContext();mix=suitAudio(audio)}audio?.resume();g.muted=!g.muted;sound()},
 press(v){
 if(['p','c','g','e','f','l','h'].includes(v)){control(g,v);sound(v==='e'?620:430)}
 else if(!g.paused)g.keys[v]=true
 },
 update(dt,cam,scene,light,hemi,canvas){
 if(!bound){bind(canvas);bound=true}
 const fov=g.returning&&cam.aspect<.8?74:g.view?72:cam.aspect<.8?61:49
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 const stage=g.i
 if(!g.paused&&!g.outcome)t+=dt
 for(let i=0;i<dt;i+=.02)tick(g,Math.min(.02,dt-i))
 if(stage!==g.i){sound(910);if(!g.outcome)control(g,'f')}
 torch.visible=!!g.torch&&!g.returning
 outside.visible=!g.inside&&!g.returning
 if(g.inside&&!cabin)cabin=makeHabitat(root,g)
 cabin?.()
 mix?.(g)
 if(g.returning&&!landing)landing=makeReturn(root,g)
 landing?.(cam,light,hemi)
 if(g.returning){
 if(hands)hands.visible=false
 avatar.p.visible=false;g.marker=null;cam.userData.env=null
 return
 }
 const floor=g.inside?0:space?g.y-.94:groundHeight(g.x,g.z)
 avatar.p.visible=!g.view
 avatar.p.position.set(g.x,floor+(space?.04*sin(t):0),g.z)
 avatar.p.rotation.set(space?-.43:0,-(g.speed>.14?g.heading:g.yaw),space?.09*sin(t*.7):0,'YXZ')
 avatar.animate(t,g.speed,g.travel)
 const forward=new T.Vector3(sin(g.yaw)*cos(g.pitch),-sin(g.pitch),-cos(g.yaw)*cos(g.pitch))
 const eye=new T.Vector3(g.x,floor+(g.view?1.66:1.22),g.z)
 if(torch.visible){
 torch.position.set(g.x,floor+1.78,g.z).addScaledVector(forward,.25)
 torch.target.position.copy(torch.position).addScaledVector(forward,5)
 }
 if(g.view){
 cam.position.copy(eye);cam.lookAt(eye.clone().add(forward))
 }else{
 const q=g.range*(cam.aspect<.8?1.35:1)
 const right=new T.Vector3(cos(g.yaw),0,sin(g.yaw))
 const shoulder=Math.min(1.45,q*.26,cam.aspect*1.2)
 cam.position.copy(eye).addScaledVector(forward,-q).addScaledVector(right,shoulder)
 if(!space)cam.position.y=Math.max(cam.position.y,groundHeight(cam.position.x,cam.position.z)+.62)
 cam.lookAt(eye.addScaledVector(right,shoulder*.53))
 }
 cam.updateMatrixWorld()
 if(g.view&&!hands)hands=gloves(root,space)
 if(hands){
 hands.visible=!!g.view
 hands.position.copy(cam.position);hands.quaternion.copy(cam.quaternion)
 hands.scale.x=Math.min(1,cam.aspect/1.45)
 const lift=g.work?Math.sin(g.work*Math.PI/1.6):g.tuning?.6:0
 hands.translateY(.085*lift+.005*sin(t*1.8)+.007*Math.min(1,g.speed)*sin(g.travel*5))
 hands.translateZ(-.045*lift)
 }
 if(g.inside){
 scene.background=null;scene.fog=null;cam.userData.env=null
 light.color.setHex(0xe8f9ff);light.intensity=1.75;hemi.intensity=2
 light.target.position.set(g.x,0,g.z);light.position.set(g.x-1,4,g.z+1)
 }else if(space){
 hemi.intensity=.92;light.color.setHex(0xfff7e8);light.intensity=4.1;light.position.set(g.x-11,g.y+8,g.z+6)
 light.target.position.set(g.x,g.y,g.z)
 }else{
 const f=forecast({hour:16.35,wind:18,bearing:270,dust:16+80*g.front})
 f.sun.set(.44,.27,-.85).normalize()
 const skyKey=[...cam.quaternion.toArray().map(n=>n.toFixed(3)),cam.aspect,Math.floor(g.front*80)].join(',')
 if(previous!==skyKey){skyPaint(context,cam,f);tex.needsUpdate=true;previous=skyKey}
 scene.background=tex
 scene.fog??=new T.FogExp2(0xe2a172)
 scene.fog.density=.015+.085*g.front**2
 light.color.setHex(0xffd2a5);light.intensity=5.3-3*g.front;hemi.intensity=1.55
 light.target.position.set(g.x,0,g.z);light.position.copy(light.target.position).addScaledVector(f.sun,20)
 cam.userData.env={sun:f.sun,power:1.12-.23*g.front}
 }
 if(torch.visible){
 // The compatibility renderer has one directional fill light.
 cam.userData.env={sun:forward.clone().negate(),power:1.45}
 }
 if(!g.inside)animate(t)
 const dest=target(g)
 const point=new T.Vector3(dest.x,dest.y+(g.inside?1.57:space?.8:2.12+groundHeight(dest.x,dest.z)),dest.z).project(cam)
 g.here=dest;g.marker=point.z>0&&point.z<1&&Math.abs(point.x)<.94&&Math.abs(point.y)<.82?[(point.x+1)*50,(1-point.y)*50]:null
 g.direction=Math.atan2(dest.dx,-dest.dz)-g.yaw
 },
 dispose(){
 abort.abort();audio?.close();tex.dispose()
 const resources=new Set()
 root.traverse(o=>{if(o.isMesh)for(const item of [o.geometry,o.material,o.material.map,o.material.bumpMap])if(item)resources.add(item)})
 resources.forEach(r=>r.dispose())
 }
 })
}
