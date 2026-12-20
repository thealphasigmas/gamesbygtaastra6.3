import React,{useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {software} from './cpu.js'
import './assembly.css'

const gravity=3.71
function fresh(){
 return {name:'Aruna',paint:0,crew:false,legs:true,boost:true,engine:true,fuel:180,h:0,v:0,max:0,t:0,mode:'build',burn:0,stageAt:null,throttle:0,auto:true}
}
const thrust=g=>g.engine?34000:26500
const mass=g=>3380+Number(g.crew)*670+Number(g.legs)*185+Number(g.engine)*180+g.fuel+(g.boost?420+g.burn:0)
const colors=[0xd65b29,0x287f96,0xe4b43b]
function tick(g,dt){
 if(g.mode!=='flight')return
 g.t+=dt
 if(g.stageAt===null&&!g.boost)g.stageAt=0
 const load=mass(g)
 let force=0
 if(g.burn>0){
  force=48000
  g.burn=Math.max(0,g.burn-90*dt)
 }else if(!g.boost&&g.fuel>0){
  if(g.auto){
   // A soft flare at low altitude with room to arrest a late descent.
   const speed=-Math.min(21,Math.sqrt(1.5+Math.max(0,g.h)*Math.max(.5,thrust(g)/load-gravity)*1.15))
   g.throttle=g.stageAt===0&&g.max<65?1:T.MathUtils.clamp((gravity+3.6*(speed-g.v))*load/thrust(g),0,1)
  }
  force=thrust(g)*Math.min(g.throttle,g.fuel*2900/(thrust(g)*dt))
  g.fuel=Math.max(0,g.fuel-force*dt/2900)
 }else g.throttle=0
 g.v+=(force/load-gravity)*dt
 g.h+=g.v*dt;g.max=Math.max(g.h,g.max)
 if(g.h<=0&&g.t>.25){
  g.h=0;g.mode='result'
  g.outcome=!g.legs?'Landing gear missing':g.boost?'Boosters still attached':g.v< -3?'Hard landing':g.max<75?'Safe landing · Below target':'Flight certified'
 }
}
function model(host,g){
 const canvas=document.createElement('canvas')
 const renderer=canvas.getContext('webgl2',{antialias:true})?new T.WebGLRenderer({canvas,antialias:true}):software()
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.35))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,800)
 host.append(renderer.domElement)
 const sky=document.createElement('canvas');sky.height=512;sky.width=64
 const ctx=sky.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,512)
 grad.addColorStop(0,'#27384b');grad.addColorStop(.53,'#cb9876');grad.addColorStop(1,'#e2ac88')
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,512)
 scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace
 scene.fog=new T.FogExp2(0xd79973,.006)
 const sun=new T.DirectionalLight(0xffe2c0,3.65)
 sun.position.set(8,11,5)
 scene.add(sun,new T.HemisphereLight(0xcdeaff,0xcd805b,1.75))
 const group=p=>{const v=new T.Group();p.add(v);return v}
 const rocket=group(scene),legs=group(rocket),windows=group(rocket),boosters=[]
 const metal=(color,metalness=.25)=>new T.MeshStandardMaterial({color,metalness,roughness:.5})
 const white=metal(0xdcdad0),silver=metal(0x949798,.65),dark=metal(0x222c34),glass=metal(0x112539),paint=metal(colors[0])
 const hot=new T.MeshBasicMaterial({color:0xffc777})
 function part(p,m,geo,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
 const tube=(p,m,y,t,b,h)=>part(p,m,new T.CylinderGeometry(t,b,h,36),0,y,0)
 const box=(p,m,x,y,z,a,b,c)=>part(p,m,new T.BoxGeometry(a,b,c),x,y,z)
 tube(rocket,white,3.78,1.21,1.21,4.9)
 tube(rocket,white,6.86,.72,1.21,1.26)
 tube(rocket,paint,7.57,.6,.72,.16)
 tube(rocket,dark,7.7,.53,.6,.12)
 tube(rocket,silver,7.84,.21,.53,.18)
 tube(rocket,dark,1.24,1.19,.91,.38)
 tube(rocket,paint,2.04,1.225,1.225,.54)
 tube(rocket,dark,5.12,1.23,1.23,.28)
 for(const y of [1.37,1.51,2.45,4.55,4.66,5.42,6.15,6.23])tube(rocket,silver,y,1.23,1.23,.04)
 const nozzle=tube(rocket,dark,.69,.36,.71,.85)
 const plume=tube(rocket,hot,-.82,.57,.035,2.2)
 for(let i=0;i<8;i++){
  const b=group(rocket);b.rotation.y=i*Math.PI/4
  box(b,silver,0,3.11,1.216,.06,3.1,.065)
  box(b,dark,0,4.55,1.234,.16,.21,.065)
  if(i%2===0){
   const c=group(windows);c.rotation.y=b.rotation.y
   box(c,dark,0,5.8,1.2,.63,.49,.09);box(c,glass,0,5.8,1.25,.51,.38,.065)
   const a=group(legs);a.rotation.y=b.rotation.y+Math.PI/4
   box(a,silver,0,1.33,1.72,.14,2.72,.15).rotation.x=-.42
   box(a,dark,0,.8,1.65,.09,1.89,.105).rotation.x=-.83
   box(a,dark,0,.11,2.29,.72,.17,.56)
  }
 }
 for(const sign of [-1,1]){
  const b=group(scene)
  tube(b,white,3.03,.42,.42,4.5)
  tube(b,paint,5.68,.09,.42,.8)
  tube(b,dark,.6,.24,.42,.44)
  for(const y of [1.1,1.25,4.68,5.1])tube(b,paint,y,.431,.431,.104)
  const jet=tube(b,hot,-.83,.31,.02,2.4)
  boosters.push({b,sign,jet})
 }
 const pad=tube(scene,dark,-.27,7,7,.54)
 for(let i=0;i<30;i++){
  const a=i*Math.PI/15
  box(pad,i%2?white:paint,6*Math.sin(a),.28,6*Math.cos(a),.87,.035,.18).rotation.y=a
 }
 const soil=new T.TextureLoader().load('./maps/aeolis.jpg')
 soil.colorSpace=T.SRGBColorSpace;soil.wrapS=soil.wrapT=T.RepeatWrapping;soil.repeat.set(21,21)
 part(scene,new T.MeshStandardMaterial({map:soil}),new T.PlaneGeometry(680,680),0,-.52,0).rotation.x=-Math.PI/2
 const rock=metal(0x85503b)
 for(let i=0;i<75;i++){
  const a=i*2.39,r=86+37*Math.sin(i*4)
  const m=part(scene,rock,new T.IcosahedronGeometry(1,0),r*Math.sin(a),0,r*Math.cos(a))
  m.scale.set(28,8+6*Math.sin(i*29),17)
 }
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  if(!(w*h))return
  cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h)
 }
 const observer=new ResizeObserver(resize);observer.observe(host);resize()
 let yaw=.55,tilt=.18,drag
 renderer.domElement.onpointerdown=e=>{drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)}
 renderer.domElement.onlostpointercapture=()=>drag=null
 renderer.domElement.onpointermove=e=>{
  if(!drag)return
  yaw-=(e.clientX-drag[0])*.008;tilt=T.MathUtils.clamp(tilt+(e.clientY-drag[1])*.004,.015,.92);drag=[e.clientX,e.clientY]
 }
 function draw(dt){
  if(!drag&&g.mode==='build')yaw+=dt*.1
  paint.color.setHex(colors[g.paint])
  rocket.position.y=g.h;legs.visible=g.legs;windows.visible=g.crew
  nozzle.scale.x=nozzle.scale.z=g.engine?1:.76
  plume.visible=g.mode==='flight'&&g.throttle>.01
  plume.scale.y=g.throttle*(1+.13*Math.sin(g.t*39));plume.position.y=.24-1.1*plume.scale.y
  for(const {b,sign,jet} of boosters){
   const t=g.stageAt===null?0:g.t-g.stageAt
   b.visible=g.boost||g.stageAt>0&&t<3
   b.position.set(sign*(1.67+t*3),g.h-t*t*2,0);b.rotation.z=-sign*t*.45;jet.visible=g.burn>0
  }
  const d=Math.max(17,11/cam.aspect)+Math.min(10,g.h/8)
  const el=tilt+Math.min(.37,g.h*.007),y=g.h+3.94
  cam.position.set(d*Math.sin(yaw)*Math.cos(el),y+d*Math.sin(el),d*Math.cos(yaw)*Math.cos(el))
  cam.lookAt(0,y,0);renderer.render(scene,cam)
 }
 return {draw,cleanup(){
  observer.disconnect()
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  soil.dispose();scene.background.dispose();renderer.dispose?.();renderer.domElement.remove()
 }}
}
function Hop({exit}){
 const host=useRef(null),ref=useRef(null),[,refresh]=useState(0)
 if(!ref.current){
  let config={}
  try{config=JSON.parse(localStorage.getItem('ares-stack-v1'))||{}}catch{}
  ref.current={...fresh(),...config}
 }
 const g=ref.current,redraw=()=>refresh(x=>x+1)
 const build=g.mode==='build',flying=g.mode==='flight'
 function launch(){
  const {name,paint,crew,legs,boost,engine,fuel}=g
  g.config={name,paint,crew,legs,boost,engine,fuel}
  try{localStorage.setItem('ares-stack-v1',JSON.stringify(g.config))}catch{}
  g.burn=g.boost?450:0;g.mode='flight';g.auto=true;g.throttle=g.boost?0:1;redraw()
 }
 function reset(){
  Object.assign(g,fresh(),g.config);redraw()
 }
 useEffect(()=>{
  const rig=model(host.current,g)
  let frame,last=performance.now(),hud=0
  const loop=now=>{
   const dt=Math.min(.25,(now-last)/1000);last=now
   for(let t=dt;t>0;t-=.01)tick(g,Math.min(.01,t))
   rig.draw(dt)
   if(now-hud>80){redraw();hud=now}
   frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop)
  return ()=>{cancelAnimationFrame(frame);rig.cleanup()}
 },[])
 const choice=(field,label,a,b)=><div className="asChoice"><span>{label}</span>{[a,b].map((title,i)=><button key={title} aria-pressed={g[field]===!!i} onClick={()=>{g[field]=!!i;redraw()}}>{title}</button>)}</div>
 const loaded=mass(g)+(build&&g.boost?450:0)
 const stat=(label,value)=><div><small>{label}</small><b>{value}</b></div>
 return <div className="asLab">
 <div className="asView" ref={host}/>
 <div className="asTop"><div><small>ARES　 /　 FLIGHT LAB</small><h2>{build?'Vehicle assembly':g.name||'Prototype'}</h2></div><button onClick={exit}>Exit</button></div>
 <div className="asConsole">
 {build?<><label>Call sign <input type="text" maxLength={18} value={g.name} onChange={e=>{g.name=e.target.value;redraw()}}/></label>
 {choice('engine','Engine','26.5 kN','34 kN')}
 {choice('boost','Boosters','None','Twin')}
 {choice('crew','Capsule','Cargo','Crew test')}
 {choice('legs','Landing gear','None','Four legs')}
 <div className="asChoice"><span>Paint</span>{colors.map((color,i)=><button key={color} aria-label={['Copper','Teal','Amber'][i]} aria-pressed={g.paint===i} onClick={()=>{g.paint=i;redraw()}}><i style={{background:'#'+color.toString(16)}}/></button>)}</div>
 <label>Core fuel <input aria-label="Core fuel" type="range" min="40" max="400" step="10" value={g.fuel} onChange={e=>{g.fuel=+e.target.value;redraw()}}/> {g.fuel} kg</label>
 <div className="asStats">{stat('Mass',loaded+' kg')}{stat('Thrust / weight',((g.boost?48000:thrust(g))/(gravity*loaded)).toFixed(2))}</div>
 <p>Drag to inspect. Reach 75 m over Mars, then land below 3 m/s. This is an uncrewed vertical test, even with the crew module.</p>
 <button className="asGo" onClick={launch}>Launch test flight ↗</button></>:<>
 <small>{flying?g.burn>0?'BOOST PHASE':g.boost?'RELEASE BOOSTERS':g.v>0?'ASCENT':'DESCENT':'TEST REPORT'}</small>
 <h3>{flying?g.h.toFixed(1)+' m':g.outcome}</h3>
 <div className="asStats">{stat('Vertical speed',g.v.toFixed(1)+' m/s')}{stat('Peak',g.max.toFixed(1)+' m')}{stat('Core fuel',Math.ceil(g.fuel)+' kg')}</div>
 {flying&&g.boost?<><p>Release the empty boosters after burnout to enable the landing engine.</p><button disabled={g.burn>0} className="asGo" onClick={()=>{g.boost=false;g.stageAt=g.t;redraw()}}>{g.burn>0?'Burnout in '+(g.burn/90).toFixed(1)+' s':'Separate boosters'}</button></>:flying?<><p>{!g.fuel?'Fuel depleted':g.auto?'Flight computer is managing thrust. Move the slider to take over.':'Manual control. Increase thrust to slow your descent.'}</p>
 <label>Throttle <input type="range" aria-label="Throttle" value={Math.round(g.throttle*100)} onChange={e=>{g.auto=false;g.throttle=+e.target.value/100;redraw()}}/> {Math.round(g.throttle*100)}%</label>
 <button className="asGo" onClick={()=>{g.auto=true;redraw()}} disabled={g.auto}>Resume assist</button></>:<p>{g.outcome==='Flight certified'?'Both altitude and landing checks passed.':g.outcome==='Hard landing'?'Use more fuel or separate earlier.':'Change your configuration and try again.'}</p>}
 <button className="asReset" onClick={reset}>{flying?'Abort test':'Return to assembly'}</button></>}
 </div></div>
}

import {ReturnDeck} from './ReturnDeck.jsx'
export function Assembly({exit}){
 const [hop,change]=useState(false)
 return hop?<Hop exit={()=>change(false)}/>:<ReturnDeck exit={exit} hop={()=>change(true)}/>
}
