import React,{useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {software} from './cpu.js'
import './depth.css'

const {sin,cos,PI,min,max,hypot}=Math, V=T.Vector3
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const jobs=[
 [
 [4,-9,-3,'Place the signal relay','Anchor relay','Signal acquired. Map the next opening.'],
 [-6,-25,-5,'Inspect the fault','Scan fracture','Three overlapping lava flows. A lower vault is open.'],
 [5,-47,-7,'Sample the glass seam','Collect basalt','Sealed sample on board. Winch back to the light.'],
 [0,0,0,'Return to the skylight','Recover probe','Basalt recovered. The new route is mapped.']
 ],[
 [-6,-8,-10,'Calibrate below the ice','Ping sonar','Echo detected below the thermocline.'],
 [11,-27,-17,'Follow the light pulse','Record pulse','Repeating pulse recorded. Follow the warm plume.'],
 [1,-45,-28,'Sample the thermal vent','Draw water','Mineral-rich water secured. Return to the borehole.'],
 [0,0,0,'Recover at the ice port','Dock','Water and acoustic records delivered to the surface.']
 ]
]
function makeDive(el,sea,report){
 const canvas=document.createElement('canvas')
 const renderer=canvas.getContext('webgl2',{antialias:true})?new T.WebGLRenderer({canvas,antialias:true}):software()
 renderer.setPixelRatio(renderer.isWebGLRenderer?min(devicePixelRatio,1.35):.55)
 const dom=renderer.domElement
 el.appendChild(dom)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.06,130)
 const resize=()=>{const w=max(1,el.clientWidth),h=max(1,el.clientHeight);cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h)}
 const ro=new ResizeObserver(resize);ro.observe(el);resize()
 const fog=sea?0x032739:0x1c100c
 scene.background=new T.Color(fog);scene.fog=new T.FogExp2(fog,sea?.039:.048)
 scene.add(new T.HemisphereLight(sea?0xaddfff:0xffcc98,0x38374a,1.12))
 const key=new T.DirectionalLight(sea?0x83dafa:0xffbe80,2)
 key.position.set(3,12,5);scene.add(key)
 const mesh=(parent,geo,m,x=0,y=0,z=0)=>{
 const o=new T.Mesh(geo,typeof m==='number'?new T.MeshStandardMaterial({color:m,roughness:.62,metalness:.25}):m)
 o.position.set(x,y,z);parent.add(o);return o
 }
 const lit=color=>new T.MeshBasicMaterial({color})
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
 const pipe=(p,m,x,y,z,r,h)=>mesh(p,new T.CylinderGeometry(r,r,h,20),m,x,y,z)
 const glow=lit(sea?0x55ffec:0xffb55f),white=lit(0xc2ffff),dark=0x222d35,silver=0x92a1a7
 let seed=8082
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const rock=new T.DodecahedronGeometry(1,0)
 const coat=new T.MeshStandardMaterial({color:sea?0x518790:0x68443a,roughness:.95,side:T.DoubleSide})
 const texture=new T.TextureLoader().load(sea?'./maps/regolith.jpg':'./maps/aeolis.jpg')
 texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(7,7)
 const face=new T.MeshStandardMaterial({color:sea?0xc0edff:0xd9b4a2,map:texture,roughness:.95,side:T.DoubleSide})
 const surface=(y,roof)=>{
 const geo=new T.PlaneGeometry(100,100,46,46),attr=geo.attributes.position
 for(let i=0;i<attr.count;i++){
 const x=attr.getX(i),z=attr.getY(i)
 attr.setZ(i,.75*sin(x*.42+z*.29)+.46*cos(z*.8)+rnd()*.65)
 }
 geo.computeVertexNormals()
 const base=mesh(scene,geo,face,0,y,-12);base.rotation.x=roof?PI/2:-PI/2
 }
 surface(-51,false)
 if(sea)surface(5,true)
 if(!sea){
 const shaft=new T.CylinderGeometry(1,1,63,80,91,true),v=shaft.attributes.position
 for(let i=0;i<v.count;i++){
 const x=v.getX(i),y=v.getY(i),z=v.getZ(i),a=Math.atan2(x,z)
 const r=13.5+4*T.MathUtils.smoothstep(-y,-12,2)+1.3*cos(a*5+.16*y)+.52*cos(y*5+a)+.75*sin(9*a+y*.05)+.18*sin(19*a+7*y)
 v.setXYZ(i,x*r,y,z*r)
 }
 shaft.computeVertexNormals();mesh(scene,shaft,face,0,-22,0)
 }
 for(let i=0;i<(sea?155:310);i++){
 const a=rnd()*2*PI,y=sea?(i%2?5:-51):8-rnd()*59,r=sea?rnd()*40:(y<-16?17.5:13.5)+rnd()*1.3
 const o=mesh(scene,rock,coat,cos(a)*r,y,sin(a)*r-(sea?12:0))
 o.scale.set(1+rnd()*2,sea?.5+rnd()*2:.26+rnd()*.8,1+rnd()*2)
 o.rotation.set(.14*rnd(),a,.1*rnd())
 }
 const anchor=new T.Group();scene.add(anchor)
 pipe(anchor,dark,0,2.8,0,1.6,.34)
 pipe(anchor,white,0,2.59,0,1.28,.09)
 for(const sign of [-1,1])box(anchor,silver,sign*6,3.1,0,11,.3,.35)
 const overhead=new T.PointLight(sea?0x56ebff:0xffbc75,68,25);overhead.position.y=2;scene.add(overhead)
 const rig=new T.Group();scene.add(rig)
 const paint=sea?0xe9b454:0xe2dad0
 const hull=pipe(rig,paint,0,0,0,.54,sea?1.98:1.1);if(sea)hull.rotation.x=PI/2
 const lens=mesh(rig,new T.SphereGeometry(.49,24,16),new T.MeshStandardMaterial({color:0x153341,metalness:.68,roughness:.15}),0,0,sea?1:.28)
 for(const sign of [-1,1]){
 for(const k of [-1,1]){
 pipe(rig,silver,.63*sign,0,k*.53,.035,1.31)
 box(rig,dark,0,sign*.6,.54*k,1.34,.08,.08)
 }
 box(rig,dark,.54*sign,-.66,0,.14,.13,1.68)
 pipe(rig,dark,sign*.83,0,0,.27,.63).rotation.x=PI/2
 pipe(rig,white,sign*.83,0,.329,.181,.04).rotation.x=PI/2
 for(let i=0;i<6;i++)box(rig,silver,sign*.83,0,-.33,.47,.027,.03).rotation.z=i*PI/6
 box(rig,glow,sign*.59,.49,.55,.15,.065,.09)
 }
 if(!sea)pipe(rig,dark,0,.63,0,.27,.18)
 const lamp=new T.PointLight(sea?0x9dfff9:0xffecc4,100,18);lamp.position.set(0,0,-1.5);rig.add(lamp)
 const cord=pipe(scene,silver,0,0,0,.031,1);cord.visible=!sea
 const beacon=new T.Group();scene.add(beacon)
 const ring=mesh(beacon,new T.TorusGeometry(.85,.041,8,42),glow)
 const pulse=new T.PointLight(sea?0x37fff8:0xffb65a,100,12);beacon.add(pulse)
 for(const [x,y,z] of jobs[+sea].slice(0,3)){
 if(!sea){
 const ledge=mesh(scene,rock,coat,x,y-1.7,z-5);ledge.scale.set(3.2,1.2,6.4)
 for(let i=0;i<12;i++){
 const shard=mesh(scene,new T.ConeGeometry(.17,.4+rnd(),5),i%3?0x755855:0x393b48,x+rnd()*2-1,y-.4,z-.6-rnd())
 shard.rotation.z=rnd()-.5
 }
 }else pipe(scene,glow,x,y-.9,z,.16,.4)
 }
 const life=[]
 if(sea){
 for(let i=0;i<22;i++){
 const o=mesh(scene,new T.CylinderGeometry(.23,.89,1,7),coat,1+(rnd()-.5)*8,-49,-30+(rnd()-.5)*6)
 o.scale.y=2+5*rnd()
 }
 for(let i=0;i<36;i++){
 const o=mesh(scene,new T.SphereGeometry(.22,8,6),lit(i%5?0x61e2e1:0xcac4ff))
 o.scale.set(.68,.34,1.72);life.push(o)
 }
 }
 const pos=new V(),vel=new V(),target=new V(),fwd=new V(),right=new V(),input=new V(),up=new V(0,1,0),offset=new V(),focus=new V()
 const controls={keys:{},stick:[0,0]},route=jobs[+sea]
 let index=0,guide=false,reply='',until=0,yaw=.1,angle=.4,drag,elapsed=0,last=0,raf,next=0
 const updateTarget=()=>{target.fromArray(route[index]);beacon.position.copy(target)}
 updateTarget()
 const run=action=>{
 if(index===route.length)return
 if(action==='guide'){guide=!guide;return}
 if(pos.distanceTo(target)>2){reply='Move within 2 m or tap Guide me.';until=elapsed+2;return}
 reply=route[index][5];until=elapsed+3
 guide=false;index++;vel.setScalar(0)
 if(index<route.length)updateTarget()
 }
 const frame=now=>{
 const dt=min(.135,(now-(last||now))/1000);last=now;elapsed+=dt
 const k=controls.keys,delta=(a,b)=>Number(!!k[a])-Number(!!k[b])
 const x=delta('d','a')+controls.stick[0],z=delta('w','s')-controls.stick[1],y=delta('e','q')
 fwd.set(sin(yaw),0,-cos(yaw));right.set(cos(yaw),0,sin(yaw))
 if(x||z||y)guide=false
 input.copy(right).multiplyScalar(x).addScaledVector(fwd,z).addScaledVector(up,y).clampLength(0,1).multiplyScalar(sea?5.4:4.5)
 if(guide){
 input.subVectors(target,pos).clampLength(0,4)
 if(input.length()<.5){guide=false;input.setScalar(0)}
 else input.multiplyScalar(1.55)
 }
 if(index===route.length)input.setScalar(0)
 vel.lerp(input,-Math.expm1(-dt*(guide?6:sea?3:4)))
 pos.addScaledVector(vel,dt)
 pos.y=clamp(pos.y,-48,0)
 if(!sea){
 const limit=min(9,3-pos.y*.44),r=hypot(pos.x,pos.z)
 if(r>limit){pos.x*=limit/r;pos.z*=limit/r}
 }else{pos.x=clamp(pos.x,-22,22);pos.z=clamp(pos.z,-35,7)}
 rig.position.copy(pos);rig.rotation.set(-vel.z*.025,-yaw,-vel.x*.03)
 offset.set(-sin(yaw)*cos(angle),sin(angle),cos(yaw)*cos(angle))
 const range=sea?7:min(6.2,12-hypot(pos.x,pos.z)+max(0,-pos.y-13)*.2)
 cam.position.copy(pos).addScaledVector(offset,range)
 cam.position.y=clamp(cam.position.y,-49,3.4)
 focus.copy(pos);focus.y-=.67;cam.lookAt(focus);cam.updateMatrixWorld()
 if(!sea){
 offset.copy(pos).negate();offset.y+=2.6
 cord.position.copy(pos).addScaledVector(offset,.5);cord.scale.y=offset.length();cord.quaternion.setFromUnitVectors(up,offset.normalize())
 }
 ring.quaternion.copy(cam.quaternion);ring.scale.setScalar(1+.12*sin(elapsed*4))
 life.forEach((o,i)=>{const phase=elapsed*.42+i*5.86;o.position.set(10+sin(phase)*(3+i%6),-27+cos(phase*1.4)*2+i%4,-19+cos(phase)*6);o.rotation.y=phase+PI/2})
 if(now>=next){
 next=now+85
 const screen=offset.copy(target).project(cam)
 report({index,guide,d:pos.distanceTo(target),depth:-pos.y,speed:vel.length(),note:elapsed<until||index===route.length?reply:'',px:screen.z>1?.5:clamp(.5+.5*screen.x,.07,.93),py:screen.z>1?.73:clamp(.5-.5*screen.y,.21,.77)})
 }
 renderer.render(scene,cam);raf=requestAnimationFrame(frame)
 }
 const events=new AbortController(),on=(node,type,fn)=>node.addEventListener(type,fn,{signal:events.signal})
 on(window,'keydown',e=>{
 const key=e.key.toLowerCase()
 if(!['w','a','s','d','q','e','g','f'].includes(key))return
 e.preventDefault();if(!e.repeat&&['g','f'].includes(key))run(key==='g'?'guide':'act')
 controls.keys[key]=true
 })
 on(window,'keyup',e=>controls.keys[e.key.toLowerCase()]=false)
 on(window,'blur',()=>{controls.keys={};controls.stick=[0,0];drag=null})
 on(dom,'pointerdown',e=>{drag=[e.clientX,e.clientY];dom.setPointerCapture(e.pointerId)})
 on(dom,'pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.006;angle=clamp(angle+(e.clientY-drag[1])*.005,-1.1,1.27);drag=[e.clientX,e.clientY]})
 on(dom,'lostpointercapture',()=>drag=null)
 raf=requestAnimationFrame(frame)
 return {run,controls,dispose(){
 events.abort();cancelAnimationFrame(raf);ro.disconnect()
 scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});texture.dispose()
 renderer.dispose?.();dom.remove()
 }}
}

export function DepthLab({exit}){
 const [sea,choose]=useState(false),[data,set]=useState(null),[round,restart]=useState(0)
 const mount=useRef(),live=useRef()
 useEffect(()=>{
 const run=live.current=makeDive(mount.current,sea,set)
 return ()=>{run.dispose();live.current=null}
 },[sea,round])
 const job=jobs[+sea][data?.index||0],ready=data?.d<=2
 function reset(next){set(null);choose(next);restart(n=>n+1)}
 const hold=k=>({
 onPointerDown:e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);live.current.controls.keys[k]=true},
 onLostPointerCapture:()=>{if(live.current)live.current.controls.keys[k]=false}
 })
 const stick=e=>{
 const node=e.currentTarget
 if(!node.hasPointerCapture(e.pointerId))return
 const r=node.getBoundingClientRect(),u=(e.clientX-r.left)/r.width*2-1,v=(e.clientY-r.top)/r.height*2-1
 const m=max(1,hypot(u,v))
 live.current.controls.stick=[u/m,v/m]
 node.firstChild.style.transform='translate('+u/m*32+'px,'+v/m*32+'px)'
 }
 return <div className={'depthLab'+(sea?' underIce':'')}>
 <div className="depthRender" ref={mount}/>
 <div className="depthTop"><div><small>{sea?'EUROPA　 /　 SPECULATIVE':'OLYMPUS MONS　 /　 WINCH'}</small><strong>{sea?'Under the Ice':'Hollow Mountain'}</strong></div>
 <button onClick={()=>reset(!sea)}>{sea?'Mars winch':'Europa dive'} ↗</button><button onClick={exit}>Exit</button></div>
 {data&&<>
 <div className="depthRead"><b>{data.depth.toFixed(1)} m</b> below {sea?'ice':'rim'}　·　{data.speed.toFixed(1)} m/s</div>
 {job&&<div className="depthPin" style={{left:data.px*100+'%',top:data.py*100+'%'}}>◇ {Math.ceil(data.d)} m</div>}
 <div className="depthPanel">
 <small>{job?'0'+(data.index+1)+' / 04　 ·　 '+(sea?'SUBMERSIBLE':'TETHERED PROBE'):'SURVEY COMPLETE'}</small>
 <strong>{job?job[3]:data.note}</strong>
 {job?<><span>{data.note||'WASD to move · Drag to look · Q down · E up'}</span>
 <button onClick={()=>live.current.run(ready?'act':'guide')}>{ready?job[4]+' · F':data.guide?'Stop guide · G':'Guide me · G'}</button></>:<button onClick={()=>reset(sea)}>Dive again</button>}
 </div>
 {job&&<><div className="depthStick" role="group" aria-label="Movement joystick" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);stick(e)}} onPointerMove={stick} onLostPointerCapture={e=>{if(live.current)live.current.controls.stick=[0,0];e.currentTarget.firstChild.style.transform=''}}><i/></div>
 <div className="depthRise"><button {...hold('e')}>↑ Rise</button><button {...hold('q')}>↓ Lower</button></div></>}
 </>}
 </div>
}
