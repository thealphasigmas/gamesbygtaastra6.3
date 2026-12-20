import * as T from 'three'
import {explorer,gloves} from './pressureSuit.js'
import {orbitalLab} from './orbitalLab.js'
import {suit,begin,grab,objective,anchor,recorder,tick} from './drift.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
export function createMode(){
 const root=new T.Group(),g=suit(),pilot=new T.Group()
 const actor=explorer(pilot,true),hands=gloves(root,true)
 actor.p.position.y=-.96;root.add(pilot)
 orbitalLab(root)
 const gold=new T.MeshStandardMaterial({color:0xc7833f,metalness:.55,roughness:.45}),silver=new T.MeshStandardMaterial({color:0xc3ccd0}),black=new T.MeshStandardMaterial({color:0x192134})
 const box=new T.Group();root.add(box)
 function plate(m,x,y,z,w,h,d){
 const part=new T.Mesh(new T.BoxGeometry(w,h,d),m);part.position.set(x,y,z);box.add(part)
 }
 plate(gold,0,0,0,.48,.34,.32)
 for(const s of [-1,1]){plate(silver,s*.17,0,0,.04,.355,.34);plate(black,s*.246,0,0,.03,.31,.3)}
 plate(black,0,0,.175,.21,.17,.03)
 plate(new T.MeshBasicMaterial({color:0x8dfff9}),0,.045,.194,.15,.02,.01)
 const wire=new T.Group();root.add(wire)
 const cable=new T.CylinderGeometry(.012,.012,1,6),braid=new T.MeshStandardMaterial({color:0xbab3a1})
 for(let j=0;j<26;j++)wire.add(new T.Mesh(cable,j%6===0?gold:braid))
 const abort=new AbortController(),on=(el,k,f)=>el.addEventListener(k,f,{signal:abort.signal})
 let dom,drag,ctx,amp,earth
 function audio(){
 if(g.mute||!window.AudioContext)return
 if(!ctx){
 ctx=new AudioContext();amp=ctx.createGain();amp.gain.value=0;amp.connect(ctx.destination)
 const buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const a=buf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();src.buffer=buf;src.loop=true;filter.type='bandpass';filter.frequency.value=680;filter.Q.value=.58;src.connect(filter).connect(amp);src.start()
 }
 ctx.resume().catch(()=>{})
 }
 function press(k){
 if(k==='p'&&g.started&&!g.result){g.menu=!g.menu;g.keys={};g.hidden=false;return}
 if(g.menu||g.result)return
 if(k==='c')g.first=!g.first
 else if(k==='f')grab(g)
 else if(k==='g'&&g.mode)g.assist=!g.assist
 else if(k==='h')g.hidden=!g.hidden
 else if(k==='r'){g.roll=g.yaw=0;g.pitch=-.06}
 else g.keys[k]=true
 }
 on(window,'keydown',e=>{
 const k=e.key.toLowerCase()
 if(!'wasdeqzxcgrfph '.includes(k)||e.altKey||e.metaKey||e.ctrlKey)return
 if(g.menu&&k!=='p')return
 e.preventDefault();if(!e.repeat)press(k)
 })
 on(window,'keyup',e=>g.keys[e.key.toLowerCase()]=false)
 on(window,'blur',()=>{g.menu=true;g.keys={};g.hidden=false})
 return Object.assign(g,{root,noHUD:true,substeps:true,press,audio,
 worlds(planets,stars,parent){stars.visible=true;earth=planets[3];earth.position.set(18,-129,-138);earth.scale.setScalar(131);parent.add(earth)},
 start(n){begin(g,n);audio()},
 update(dt,cam,scene,light,hemi,canvas){
 if(!dom){
 dom=canvas
 on(dom,'pointerdown',e=>{if(!g.menu){drag=[e.clientX,e.clientY];dom.setPointerCapture(e.pointerId)}})
 on(dom,'lostpointercapture',()=>drag=null)
 on(dom,'pointermove',e=>{if(drag&&!g.menu){g.yaw-=(e.clientX-drag[0])*.005;g.pitch=clamp(g.pitch-(e.clientY-drag[1])*.005,-1.53,1.53);drag=[e.clientX,e.clientY]}})
 on(dom,'wheel',e=>{if(!g.menu)g.range=clamp(g.range+e.deltaY*.004,2.3,8)})
 }
 for(let t=0;t<Math.min(dt,.35);t+=.016)tick(g,Math.min(.016,Math.min(dt,.35)-t))
 if(amp)amp.gain.setTargetAtTime(g.menu||g.result||g.mute?0:.013+.009*Math.sin(g.time*1.42)+.046*g.burn,ctx.currentTime,.07)
 if(!g.started)g.clock+=dt
 const time=g.time+g.clock
 earth.userData.body.rotation.y=-2.1+time*.003
 pilot.position.copy(g.p);pilot.quaternion.copy(g.q)
 if(!g.started){pilot.rotation.y=2.58;pilot.position.x=g.p.x}
 pilot.rotateX(-.14-g.burn*.045);pilot.rotateZ(-.12+.04*Math.sin(time*.5))
 actor.animate(time,0,0)
 pilot.visible=!g.first;hands.visible=g.first
 box.visible=g.mode===2&&!g.step;box.position.copy(recorder(g.time));box.rotation.set(time*.17,time*.24,.2)
 const prev=anchor.clone(),end=pilot.localToWorld(new V(-.21,-.07,.14)),up=new V(0,1,0)
 wire.visible=!g.first
 wire.children.forEach((o,j)=>{
 const u=(j+1)/wire.children.length
 const pt=anchor.clone().lerp(end,u)
 pt.y-=Math.max(0,1-end.distanceTo(anchor)/18)*Math.sin(Math.PI*u)*(1.3+.09*Math.sin(time*.69))
 o.position.lerpVectors(prev,pt,.5);o.scale.y=pt.distanceTo(prev)+.002
 o.quaternion.setFromUnitVectors(up,pt.clone().sub(prev).normalize());prev.copy(pt)
 })
 cam.near=.025;cam.fov=g.first?77:54;cam.updateProjectionMatrix()
 const offset=!g.started?new V(-Math.min(.70,cam.aspect*.45),.04,2.68):g.first?new V(0,.64,-.23):new V(Math.min(.78,cam.aspect*.57),.32,g.range)
 cam.position.copy(g.p).add(offset.applyQuaternion(g.q));cam.position.z=Math.max(-2.44,cam.position.z)
 cam.quaternion.copy(g.q);cam.updateMatrixWorld()
 hands.position.copy(cam.position);hands.quaternion.copy(g.q)
 const obj=objective(g)
 if(obj){
 const point=obj.target.clone();if(!g.step&&g.mode===2)point.copy(box.position);else point.z=-3.04
 const behind=point.clone().applyMatrix4(cam.matrixWorldInverse).z>=0
 point.project(cam);g.marker={x:clamp(50+point.x*50,9,91),y:clamp(50-point.y*50,18,76),behind}
 }
 light.position.copy(g.p).add(new V(-8,11,7));light.target.position.copy(g.p)
 light.intensity=4.15;light.color.setHex(0xfff4df);hemi.intensity=1.22
 cam.userData.env={sun:new V(-.55,.68,.48).normalize(),power:1}
 },
 dispose(){abort.abort();ctx?.close();root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
 })
}
