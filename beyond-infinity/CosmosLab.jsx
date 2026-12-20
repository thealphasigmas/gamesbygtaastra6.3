import React,{useEffect,useState,useRef} from 'react'
import * as T from 'three'
import {software} from './cpu.js'
import {consolidate} from './evaBatch.js'
import './cosmic.css'
const {sin,cos,PI,hypot,min,max,exp}=Math,clamp=T.MathUtils.clamp,V=T.Vector3
const tau=2*PI
function rng(seed=3917){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function part(parent,m,geo,x,y,z){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o
}
const box=(p,m,x,y,z,w,h,d)=>part(p,m,new T.BoxGeometry(w,h,d),x,y,z)
const alloy=(color,roughness=.54)=>new T.MeshStandardMaterial({color,metalness:.31,roughness})
const lit=color=>new T.MeshBasicMaterial({color})
function stars(sc){
 const random=rng(),p=[],c=[]
 for(let i=0;i<3400;i++){
 const v=random()*tau,u=2*random()-1,f=Math.sqrt(1-u*u),b=.28+.72*random()
 p.push(660*f*cos(v),660*u,660*f*sin(v));c.push(b,b,b)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 sc.add(new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:1.15,sizeAttenuation:false})))
}
const stops=[
 [11,3,-2,'Secure freight','First crate latched. The second is floating above the rails.'],
 [28,6,2,'Latch coolant','Both lines secured. Spin control is clear.'],
 [44,2,0,'Start rotation','Drive engaged. Watch the loose tools settle as the rim accelerates.'],
 [73,1.75,-2,'Power the district','The habitat is turning. The streets above your head have power again.']
]
const R=52
function point(s,h,l){return new V((R-h)*sin(s/R),-(R-h)*cos(s/R),l)}
function buildRing(sc,g){
 stars(sc)
 const steel=alloy(0x728091),dark=alloy(0x252f3d),hull=alloy(0xc5c5bc),solar=alloy(0x253d5d),stripe=alloy(0xe08a31)
 const blue=lit(0xa2ebff),glow=lit(0x2f3031),amber=lit(0xffae57),rand=rng()
 const city=group(sc)
 for(let i=0;i<80;i++){
 const a=i*tau/80,p=group(city,R*sin(a),-R*cos(a))
 p.rotation.z=a
 box(p,dark,0,-.63,0,4.15,1.1,40)
 box(p,steel,0,-.14,0,4.13,.21,10)
 box(p,dark,0,-.02,0,4.10,.04,2)
 box(p,blue,0,.01,0,1.3,.016,.08)
 for(const side of [-1,1]){
 box(p,solar,0,.01,side*6.8,4.11,.12,2.5)
 box(p,amber,0,.044,side*4.1,3.86,.07,.065)
 box(p,steel,0,.47,side*4.8,.07,.94,.065)
 box(p,hull,0,.92,side*4.8,4.1,.065,.065)
 box(p,dark,0,.1,side*18.6,4.1,2,2)
 if(i%5===0){
 box(p,hull,0,4.5,side*19,.56,10,.53)
 box(p,blue,0,9.54,side*19,.44,.22,.55)
 }
 for(const z of [10,15]){
 const h=1.8+rand()*(z===10?3.4:8.8)
 box(p,rand()<.6?hull:steel,0,h/2,side*z,3.25,h,4)
 box(p,dark,0,h+.16,side*z,2,.32,2.8)
 for(let j=1;j<h;j+=1.55){
 box(p,glow,0,j,side*(z-2.03),2.37,.3,.044)
 box(p,glow,-1.64,j,side*z,.041,.28,2.88)
 }
 }
 }
 }
 for(let i=0;i<8;i++){
 const spoke=group(city);spoke.rotation.z=i*PI/4
 for(const s of [-1,1])box(spoke,steel,0,-25,s*19,.58,48,.64)
 }
 part(city,steel,new T.CylinderGeometry(2,2,52,32),0,0,0).rotation.x=PI/2
 for(let j=-24;j<=24;j+=6)part(city,blue,new T.TorusGeometry(2,.11,5,36),0,0,j)
 consolidate(city)
 const planet=group(sc,188,31,-169);planet.rotation.z=.36;planet.rotation.x=.47
 const sat=alloy(0xfce4bf)
 part(planet,sat,new T.SphereGeometry(75,56,32),0,0,0)
 for(const [inR,outR,col] of [[89,105,0x66574d],[106,129,0xceba94],[131,135,0xf9dfb7],[138,147,0x9a8e79]]){
 const mat=alloy(col);mat.side=T.DoubleSide
 part(planet,mat,new T.RingGeometry(inR,outR,120),0,0,0).rotation.x=PI/2
 }
 new T.TextureLoader().load('./maps/saturn.jpg',t=>{
 if(g.off){t.dispose();return}
 t.colorSpace=T.SRGBColorSpace;sat.map=t;sat.needsUpdate=true
 })
 const items=stops.map(([s,h,l],n)=>{
 const p=group(sc);p.rotation.z=s/R
 const crate=n<2
 box(p,crate?stripe:steel,0,0,0,crate?1.15:.44,1.24,1.29)
 box(p,dark,crate?-.59:-.23,.02,0,.04,.84,.88)
 for(const z of [-.47,.47])box(p,hull,0,0,z,crate?1.25:.54,1.31,.056)
 box(p,blue,crate?-.62:-.27,.1,0,.04,.07,.5)
 if(!crate)box(p,dark,0,-1,0,.25,1.75,.57)
 return p
 })
 const loose=Array.from({length:11},(_,i)=>{
 const o=group(sc)
 box(o,hull,0,0,0,.55,.22,.36);box(o,stripe,0,0,0,.18,.24,.38)
 return o
 })
 g.s=0;g.h=3;g.l=0;g.v=0;g.fall=0;g.spin=0;g.phase=0;g.look=0;g.pitch=.14
 function update(dt,x,y,z){
 const target=stops[g.step]
 g.spin=T.MathUtils.damp(g.spin,g.step>=3?1:0,.33,dt)
 g.phase+=dt*g.spin*.303
 planet.position.set(188*cos(g.phase)-31*sin(g.phase),188*sin(g.phase)+31*cos(g.phase),-169)
 const gravity=4.76*g.spin*g.spin*(1-g.h/R)
 g.g=gravity/9.81
 if(g.guide&&target){
 const [s,h,l]=target
 y=clamp((s-g.s-2.35)*.5,-1,1)
 x=clamp((l-g.l)*.85,-1,1)
 z=clamp((h-g.h)*.65,-1,1)
 g.look=T.MathUtils.damp(g.look,0,4,dt);g.pitch=T.MathUtils.damp(g.pitch,.1,4,dt)
 }
 g.v=T.MathUtils.damp(g.v,y*(g.spin>.45?4.4:6.4),4.8,dt)
 g.s+=g.v*dt;g.l=clamp(g.l+x*dt*3.8,-3.65,3.65)
 if(g.step<4)g.s=clamp(g.s,-8,target[0]+1.8)
 if(g.step<3)g.fall=T.MathUtils.damp(g.fall,z*3.6,5,dt)
 else g.fall=clamp(g.fall+dt*(z*8.3-gravity-g.fall*.79),-5,5)
 g.h=clamp(g.h+g.fall*dt,1.67,R-4)
 if(g.h===1.67&&g.fall<0||g.h===R-4&&g.fall>0)g.fall=0
 items.forEach((p,i)=>{
 const [s,h,l]=stops[i]
 const free=i<2&&i>=g.step
 p.position.copy(point(s,i<2&&!free?.69:h+(free?.33*sin(g.t+i):0),free?l:i<2?Math.sign(l)*3.71:l))
 p.rotation.y=free?.23*sin(g.t*.57+i):0
 p.rotation.x=free?.15*cos(g.t):0
 })
 loose.forEach((o,i)=>{
 const h=.31+(3+i%4+.33*sin(g.t+i))*(1-g.spin)**2
 o.position.copy(point(46+i*2.4,h,3.3*cos(i*1.4)))
 o.rotation.z=(46+i*2.4)/R+sin(g.t+i)*(1-g.spin)
 })
 glow.color.setHex(g.step===4?0xffcf87:0x2f3031)
 const a=g.s/R
 g.cam.position.copy(point(g.s,g.h,g.l))
 g.cam.up.set(-sin(a),cos(a),0)
 const forward=new V(cos(a+g.pitch)*cos(g.look),sin(a+g.pitch)*cos(g.look),sin(g.look))
 g.cam.lookAt(g.cam.position.clone().add(forward))
 g.cam.updateMatrixWorld()
 if(target){
 const p=items[g.step].position.clone()
 g.distance=p.distanceTo(g.cam.position)
 g.ready=g.distance<3.75
 const mark=p.project(g.cam)
 g.mark=mark.z<1&&mark.z>0?[clamp(mark.x,-.88,.88),clamp(mark.y,-.52,.56)]:null
 }else g.mark=null
 }
 return update
}
// Paint the distant accretion glow once. The foreground probe and collecting
// antenna use world coordinates, with camera perspective as range changes.
function anomaly(sc,g){
 const c=document.createElement('canvas');c.width=1800;c.height=1100
 const ctx=c.getContext('2d'),r=rng()
 ctx.fillStyle='#030509';ctx.fillRect(0,0,c.width,c.height)
 ctx.translate(900,550);ctx.rotate(-.17)
 for(let i=0;i<6600;i++){
 ctx.fillStyle='rgba(200,220,255,'+r()*.83+')'
 ctx.fillRect((r()-.5)*2100,(r()-.5)*1500,r()*1.9,r()*1.9)
 }
 const fog=ctx.createRadialGradient(0,0,155,0,0,630)
 fog.addColorStop(0,'#ef8c4e99');fog.addColorStop(.55,'#ab452520');fog.addColorStop(1,'#1a172500')
 ctx.fillStyle=fog;ctx.fillRect(-930,-790,1860,1580)
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<600;i++){
 const w=192+560*r()**2,alpha=(.015+r()*.14)*Math.pow(190/w,1.6)
 ctx.strokeStyle='rgba(255,'+(105+Math.floor(123*r()))+',91,'+alpha+')'
 ctx.lineWidth=.4+3*r()
 ctx.beginPath();ctx.ellipse(0,0,w,w*.142,0,PI,tau);ctx.stroke()
 ctx.beginPath();ctx.ellipse(0,0,w*.97,186+(w-192)*.26,0,PI,tau);ctx.stroke()
 ctx.beginPath();ctx.ellipse(0,0,w*.82,176+(w-192)*.08,0,0,PI);ctx.stroke()
 }
 ctx.globalCompositeOperation='source-over';ctx.fillStyle='#010105'
 ctx.shadowBlur=25;ctx.shadowColor='#ffc085';ctx.strokeStyle='#ffdeaa';ctx.lineWidth=3
 ctx.beginPath();ctx.arc(0,0,172,0,tau);ctx.fill();ctx.stroke();ctx.shadowBlur=0
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<450;i++){
 const w=264+680*r()**1.8
 ctx.lineWidth=1+r()*2;ctx.strokeStyle='rgba(248,141,73,'+(.07*r()*300/w)+')'
 ctx.beginPath();ctx.ellipse(0,0,w,w*.148,0,0,PI);ctx.stroke()
 }
 const bg=new T.CanvasTexture(c);bg.colorSpace=T.SRGBColorSpace;sc.background=bg
 const probe=group(sc),gold=alloy(0xd8a15a),metal=alloy(0xb5bfca),dark=alloy(0x20365e),lamp=lit(0xffdc90)
 box(probe,gold,0,0,0,1.2,1.22,1.46)
 const dish=part(probe,metal,new T.CylinderGeometry(1.16,.26,.5,32,1,true),0,0,1)
 metal.side=T.DoubleSide;dish.rotation.x=PI/2
 box(probe,lamp,0,0,1.1,.12,.12,1.4)
 for(const d of [-1,1]){
 box(probe,metal,d*2,0,0,4,.085,.09)
 for(let j=0;j<6;j++){
 box(probe,dark,d*(1.18+j*.46),0,0,.43,1.43,.055)
 box(probe,metal,d*(1.18+j*.46),0,.04,.038, .42,.018,.02)
 }
 box(probe,lamp,d*3.87,0,0,.08,.11,.12)
 }
 for(let i=0;i<85;i++){
 const x=(r()-.5)*85,y=(r()-.5)*50
 if(hypot(x,y)>12)part(sc,metal,new T.DodecahedronGeometry(.02+r()*.21),x,y,-14-r()*44)
 }
 g.aim=[0,0];g.band=0;g.depth=0;g.years=0;g.lock=0
 g.cam.position.set(0,0,0)
 return (dt,x,y)=>{
 g.depth=T.MathUtils.damp(g.depth,g.band,1.75,dt)
 const d=36-7*g.depth
 g.cam.position.z=d-36
 g.cam.updateMatrixWorld()
 bg.repeat.set(min(1,g.cam.aspect*1100/1800)*(1-g.depth*.115),min(1,1800/(1100*g.cam.aspect))*(1-g.depth*.115))
 bg.offset.set((1-bg.repeat.x)/2,(1-bg.repeat.y)/2)
 const span=Math.tan(g.cam.fov*PI/360)*22
 probe.position.set(span*min(1.4,g.cam.aspect)*.58*cos(g.t*.21+.7),span*.31*sin(g.t*.39),-36)
 probe.scale.setScalar(min(1,g.cam.aspect))
 probe.rotation.set(.31*sin(g.t*.5),.55*cos(g.t*.35),.08*g.t)
 const p=probe.position.clone().project(g.cam)
 if(g.guide){
 g.aim[0]=T.MathUtils.damp(g.aim[0],p.x,4,dt)
 g.aim[1]=T.MathUtils.damp(g.aim[1],p.y,4,dt)
 }else{
 g.aim[0]=clamp(g.aim[0]+x*dt*.96,-1,1);g.aim[1]=clamp(g.aim[1]+y*dt*.96,-1,1)
 }
 g.mark=g.aim
 g.ready=hypot(g.aim[0]-p.x,g.aim[1]-p.y)<.155
 if(g.step<3){
 g.years+=dt*[.028,.61,2.65][g.band]
 if(g.ready&&g.band>=g.step&&Math.abs(g.band-g.depth)<.18)g.lock+=dt
 if(g.lock>=3.4){
 g.message=fragments[g.step];g.step++;g.lock=0
 }
 }
 }
}
const fragments=['“Tell Earth we found a carrier signal.”','“It repeats every 41 seconds. The pattern is familiar.”','“It’s our first transmission, looping back around the dark.”']
const title=['Gravity Returns','The Last Transmission']
function run(el,g,refresh,back){
 const scene=new T.Scene(),cam=g.cam=new T.PerspectiveCamera(69,1,.03,1000)
 const canvas=document.createElement('canvas')
 const gpu=canvas.getContext('webgl2',{antialias:true})
 const renderer=gpu?new T.WebGLRenderer({canvas,antialias:true}):software()
 el.append(renderer.domElement)
 const sun=new T.DirectionalLight(0xffebd4,2.85);sun.position.set(-1,2,3)
 scene.add(sun,new T.HemisphereLight(0xe0eaff,0x7a829d,1.34))
 const tick=g.mode?anomaly(scene,g):buildRing(scene,g)
 const resize=()=>{
 const w=max(1,el.clientWidth),h=max(1,el.clientHeight)
 cam.aspect=w/h;cam.updateProjectionMatrix()
 renderer.setPixelRatio(gpu?min(devicePixelRatio,1.35):.69)
 renderer.setSize(w,h)
 }
 resize()
 const watch=new ResizeObserver(resize);watch.observe(el)
 const abort=new AbortController(),on=(o,k,f)=>o.addEventListener(k,f,{signal:abort.signal,capture:true})
 let drag=null,frame,last=performance.now(),hud=0
 const key=e=>{
 const k=e.key.toLowerCase()
 if(e.metaKey||e.altKey||e.ctrlKey||k==='tab')return
 e.stopImmediatePropagation()
 if(k==='enter')return
 e.preventDefault()
 const down=e.type==='keydown'
 if(down&&!e.repeat){
 if(k==='escape'){back();return}
 if(k==='g')g.guide=!g.guide
 if(k==='f'||k===' ')g.act()
 if(k==='p')g.pause=!g.pause
 if(g.mode&&['1','2','3'].includes(k))g.band=Number(k)-1
 if(['w','s','a','d','q','e','arrowup','arrowdown','arrowright','arrowleft'].includes(k))g.guide=false
 }
 g.keys[k]=down
 }
 on(window,'keydown',key);on(window,'keyup',key)
 on(window,'blur',()=>{g.keys={};drag=null;g.pause=true})
 function aim(e){
 if(!g.mode)return
 const b=el.getBoundingClientRect()
 g.aim=[2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height]
 g.guide=false
 }
 on(renderer.domElement,'pointerdown',e=>{renderer.domElement.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];aim(e)})
 on(renderer.domElement,'pointermove',e=>{
 if(!drag)return
 if(g.mode)aim(e)
 else{g.look=clamp(g.look+(e.clientX-drag[0])*.006,-1.5,1.5);g.pitch=clamp(g.pitch-(e.clientY-drag[1])*.006,-1.22,1.38)}
 drag=[e.clientX,e.clientY]
 })
 on(renderer.domElement,'lostpointercapture',()=>drag=null)
 function draw(now){
 const dt=g.pause||g.end?0:clamp((now-last)/1000,0,.18);last=now
 g.t+=dt
 const k=g.keys
 tick(dt,+!!(k.d||k.arrowright)-!!(k.a||k.arrowleft),+!!(k.w||k.arrowup)-!!(k.s||k.arrowdown),+!!k.e-!!k.q)
 renderer.render(scene,cam)
 if(now-hud>65){refresh();hud=now}
 if(!g.off)frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
 return ()=>{
 g.off=true;abort.abort();watch.disconnect();cancelAnimationFrame(frame)
 const resources=new Set([scene.background])
 scene.traverse(o=>{resources.add(o.geometry);resources.add(o.material);resources.add(o.material?.map)})
 resources.forEach(r=>r?.dispose?.());renderer.dispose?.();renderer.forceContextLoss?.();renderer.domElement.remove()
 }
}
function Mission({mode,back}){
 const el=useRef(null),[,draw]=useState(0)
 const [g]=useState(()=>({mode,t:0,keys:{},step:0,lock:0,years:0,band:0,g:0,spin:0,h:3}))
 const refresh=()=>draw(i=>i+1)
 useEffect(()=>{g.off=false;return run(el.current,g,refresh,back)},[g])
 const target=stops[g.step]
 g.act=()=>{
 if(g.pause||g.end)return
 if(mode){
 if(g.step)g.end=true
 else g.guide=!g.guide
 }else if(!target)back()
 else if(!g.ready)g.guide=!g.guide
 else{
 g.message=target[4];g.step++;g.guide=false;g.v=0;g.ready=false
 }
 refresh()
 }
 const hold=(key,s)=><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.keys[key]=true;g.guide=false}} onLostPointerCapture={()=>g.keys[key]=false}>{s}</button>
 return <div className="cxMission">
 <div ref={el} className="cxScene"/>
 <div className="cxBar"><div><small>{mode?'ORBITAL RELAY  /  FICTIONAL TIME SCALE':'SATURN  /  RING 07'}</small><b>{title[mode]}</b></div>
 <button onClick={()=>{g.pause=!g.pause;refresh()}}>{g.pause?'Resume':'Pause'}</button><button onClick={back}>Exit</button></div>
 <div className="cxRead">{mode?<><b>Earth +{g.years.toFixed(1)} years</b>Ship {Math.floor(g.t)} s　·　{g.step}/3 fragments</>:<><b>{g.g.toFixed(2)} g　·　{(g.spin*2.89).toFixed(1)} RPM</b>{g.h.toFixed(1)} m above deck</>}</div>
 {g.mark&&<div className={'cxAim '+(g.ready?'cxLock':'')} style={{left:(50+50*g.mark[0])+'%',top:(50-50*g.mark[1])+'%'}}/>}
 <div className="cxDock">
 <div className="cxJob">{mode?<><strong>{g.step===3?'Recording complete':g.band<g.step?'Move to a deeper orbit':g.ready?'Receiving signal':'Aim at the probe'}</strong>
 <progress max={3.4} value={g.step===3?3.4:g.lock}/>
 <span>{g.message||'Drag the reticle to the satellite. Stay aligned for 3.4 s.'}</span>
 <div className="cxBands">{['Outer','Inner','Deep'].map((n,i)=><button key={n} aria-pressed={i===g.band} onClick={()=>g.band=i}>{n} · {i+1}</button>)}</div>
 </>:<><strong>{target?target[3]+'　·　'+(g.distance||0).toFixed(1)+' m':'District online'}</strong><span>{g.message||'Fly to the beacon. Drag to look around.'}</span>
 <small>{target?'WASD move · E/Q rise or fall · F interact':'Use E to rise toward the low-gravity hub.'}</small></>}</div>
 <div className="cxControls">
 {mode?<button onClick={()=>g.guide=!g.guide}>{g.guide?'Manual aim':'Auto aim'}</button>:<div className="cxPad">{hold('w','↑')}{hold('a','←')}{hold('s','↓')}{hold('d','→')}</div>}
 <button className="cxGo" disabled={!!(mode&&!g.step)} onClick={g.act}>{mode?'Return home':!target?'Finish':g.ready?target[3]:g.guide?'Stop guide':'Guide me'}</button>
 {!mode&&<div className="cxLift">{hold('e','Rise')}{hold('q','Fall')}</div>}
 </div>
 </div>
 {(g.pause||g.end)&&<div className="cxModal"><div>
 <small>{g.end?'RECEPTION  /  EARTH':'FLIGHT PAUSED'}</small>
 <h2>{g.end?'+'+g.years.toFixed(1)+' Earth years':title[mode]}</h2>
 {g.end&&<p>{g.years<2?'Your flight director answers. “You made it. I never left this desk.”':g.years<20?'A familiar voice answers. “They promoted me to director. I kept this channel open.”':'“I’m the director’s granddaughter. She taught me your call sign before I could read.”'}<br/>{g.step} of 3 fragments recovered.</p>}
 {!g.end&&<button onClick={()=>{g.pause=false;refresh()}}>Resume flight</button>}
 <button onClick={back}>Choose mission</button>
 </div></div>}
 </div>
}
export function CosmosLab({exit}){
 const [mode,select]=useState(null)
 return <div className="cosmicLab">
 {mode===null?<div className="cxSelection">
 <small>BEYOND INFINITY　 /　 DEEP SPACE</small><h2>Orbital stories</h2>
 <button onClick={()=>select(0)}><small>01　 /　 SATURN</small><b>Gravity Returns ↗</b>Secure drifting cargo, spin up the habitat and bring an inverted city back to life.</button>
 <button onClick={()=>select(1)}><small>02　 /　 BLACK HOLE</small><b>The Last Transmission ↗</b>Recover a lost recording. A deeper orbit costs you years back on Earth.</button>
 <button onClick={exit}>Exit to simulations</button>
 </div>:<Mission mode={mode} back={()=>select(null)}/>}
 </div>
}
