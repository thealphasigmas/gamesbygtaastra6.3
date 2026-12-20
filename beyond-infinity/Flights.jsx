import React,{useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {soil} from './terrain'
import {software} from './cpu'
import {ship} from './commandShip'
import {createMode as station} from './docking.js'
import {ops,mission,info,act,advance} from './flightGame'
import './flights.css'

function mount(host,g,refresh){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.1,600)
 const canvas=document.createElement('canvas')
 let renderer
 try{if(canvas.getContext('webgl2',{antialias:true}))renderer=new T.WebGLRenderer({canvas,antialias:true})}catch{}
 renderer??=software()
 host.append(renderer.domElement)
 renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio))
 function resize(){
 const w=host.clientWidth||1,h=host.clientHeight||1
 renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(host);resize()
 const craft=ship(),vehicle=craft.root,port=g.id==='home'?station():null
 if(port)scene.add(port.root)
 const sun=new T.DirectionalLight(0xfff6dd,3.4)
 sun.position.set(-6,5,4)
 scene.add(vehicle,sun,new T.HemisphereLight(0xd3e4ff,0x9e6342,1.15))
 const loader=new T.TextureLoader()
 function texture(name){const m=loader.load('./maps/'+name+'.jpg');m.colorSpace=T.SRGBColorSpace;return m}
 const mars=texture('mars'),earth=texture('earth_daymap')
 const globe=new T.Mesh(new T.SphereGeometry(48,96,60),new T.MeshStandardMaterial({map:mars}))
 scene.add(globe)
 const plain=new T.PlaneGeometry(420,420,80,80),v=plain.attributes.position
 for(let j=0;j<v.count;j++){
 const x=v.getX(j),z=v.getY(j)
 v.setZ(j,Math.min(1,Math.max(0,(Math.hypot(x,z)-9)/50))*(Math.sin(x*.21+z*.13)*1.8+Math.cos(z*.11-x*.06)*3+Math.sin(x*.05)*5))
 }
 plain.computeVertexNormals()
 const ground=new T.Mesh(plain,soil('aeolis',30))
 ground.rotation.x=-Math.PI/2
 scene.add(ground)
 const sky=document.createElement('canvas');sky.width=2;sky.height=256
 const context=sky.getContext('2d'),wash=context.createLinearGradient(0,0,0,256)
 wash.addColorStop(0,'#573529');wash.addColorStop(.52,'#ffcca0');wash.addColorStop(1,'#9d6b52')
 context.fillStyle=wash;context.fillRect(0,0,2,256)
 const haze=new T.CanvasTexture(sky);haze.colorSpace=T.SRGBColorSpace
 const air=new T.FogExp2(0xedba93,.011)

 const stars=new T.BufferGeometry(),pos=[],col=[]
 for(let i=0;i<4100;i++){
 const r=.22+Math.random()**3*.75
 pos.push(380*Math.sin(i*2.91),290*Math.cos(i*.41),-350)
 col.push(r*.9,r,r)
 }
 stars.setAttribute('position',new T.Float32BufferAttribute(pos,3));stars.setAttribute('color',new T.Float32BufferAttribute(col,3))
 const skyStars=new T.Points(stars,new T.PointsMaterial({vertexColors:true,size:.64}))
 scene.add(skyStars)
 function paint(){
 const i=g.stage,t=g.elapsed,entry=g.id==='entry',home=g.id==='home',approach=home&&i===1,coast=home&&i===3,ascent=home&&!i
 const phase=entry?(g.won?'landed':['entry','chute','descent'][i]):ascent?(g.started?'descent':'landed'):approach?'approach':coast?'correct':'cruise'
 craft.update({phase,t,p:approach?1:ascent?.8:entry?Math.min(1,t/[15,2,2][i]):1,throttle:ascent?1:coast&&t<2?1:entry&&i===2?(g.x+1)/2:0})
 const wing=phase==='cruise'||phase==='correct'
 vehicle.rotation.set(approach?-Math.PI/2:coast?-.65:-.1,.39+Math.sin(g.time*.14)*.34,(entry&&i===2?0:-.56*g.x)+(coast?-.84:0))
 vehicle.position.set(approach?(g.x-g.target)*3:0,entry&&i===1?-3:wing?1.7:0,0)
 if(port){port.root.visible=approach;port.root.position.set(0,0,-Math.max(g.range,0)-2)}
 const landing=entry&&i>0||ascent&&t<2
 ground.visible=landing
 ground.position.y=-2.05-(ascent?t*t*20:g.height*.1)
 if(landing){vehicle.rotation.x=0;if(ascent)vehicle.rotation.z=0}
 scene.fog=landing?air:null;scene.background=landing?haze:null
 globe.visible=skyStars.visible=!landing
 globe.material.map=coast&&t>3?earth:mars
 globe.position.set(coast?24:31,coast?-5:entry?-26:ascent?-31-t:-21,coast?t<3?-69-t*70:-215+20*(t-3):entry?-58:-69)
 globe.rotation.set(.14,g.time*.024-1.12,.27)
 const d=(wing?21:entry&&i===1?21:approach?13:10)*Math.max(1,1.3/cam.aspect)
 cam.position.set(approach?3:0,approach?2:1.3,d)
 cam.lookAt(0,-1,0)
 renderer.render(scene,cam)
 }
 let prev=performance.now(),frame
 function loop(now){
 const dt=Math.min(.25,(now-prev)/1000);prev=now
 if(!g.paused&&!g.result){for(let t=0;t<dt;t+=.02)advance(g,Math.min(.02,dt-t));paint()}
 refresh();frame=requestAnimationFrame(loop)
 }
 function key(e){
 const k=e.key.toLowerCase()
 if(!['arrowleft','arrowright','a','d',' ','p'].includes(k)){if(['b','j','m','h','e','r','l','c','w','s'].includes(k))e.stopImmediatePropagation();return}
 e.preventDefault();e.stopImmediatePropagation()
 if(e.type==='keydown'&&!e.repeat){if(k===' ')act(g);if(k==='p')g.paused=!g.paused}
 if(k==='a'||k==='arrowleft')g.keys.left=e.type==='keydown'
 if(k==='d'||k==='arrowright')g.keys.right=e.type==='keydown'
 }
 const pause=()=>{g.paused=true;g.keys={}}
 window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);window.addEventListener('blur',pause)
 frame=requestAnimationFrame(loop)
 return ()=>{
 cancelAnimationFrame(frame);observer.disconnect()
 window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);window.removeEventListener('blur',pause)
 port?.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 haze.dispose();ground.material.bumpMap?.dispose();mars.dispose();earth.dispose();renderer.dispose?.();renderer.domElement.remove()
 }
}
export function Flights({exit,initial}){
 const host=useRef(),ref=useRef(mission(initial)),g=ref.current
 const [,draw]=useState(0)
 useEffect(()=>mount(host.current,g,()=>draw(n=>n+1)),[g])
 const [title,description,success]=ops[initial], [label,val,action,help]=info(g)
 const trim=(dir,label)=><button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.keys[dir]=true}} onLostPointerCapture={()=>g.keys[dir]=false}>{label}</button>
 const brake=initial==='entry'&&g.stage===2
 return <div className="flightTrial">
 <div ref={host} className="trialScene"/>
 <div className="trialBar"><div><small>ARES　/　FLIGHT SIMULATION</small><h2>{title}</h2></div><div>
 {g.started&&!g.result&&<button onClick={()=>g.paused=!g.paused}>{g.paused?'Resume':'Pause'}</button>}
 <button onClick={exit}>Exit flight</button></div></div>
 <div className="trialDock">
 {g.result?<><h3>{g.won?success:'Simulation ended'}</h3><p>{g.result}</p><button onClick={()=>Object.assign(g,mission(initial))}>Fly again</button> <button onClick={exit}>Return to journal</button></>:g.paused?<button onClick={()=>g.paused=false}>Resume</button>:!g.started?<><p>{description}</p><small>A / D　 STEER　　 SPACE　 CONFIRM</small><button className="trialGold" onClick={()=>act(g)}>Begin flight</button></>:<>
 <div className="trialStats"><strong>{label}</strong><span>{val}</span></div>
 <p>{g.until>g.time?g.hint:help}</p>
 {!(initial==='entry'&&g.stage===1||initial==='home'&&g.stage===3)&&<div className="trialRail"><i style={{left:50+g.target*50+'%'}}/><b style={{left:50+g.x*50+'%'}}/></div>}
 <div className="trialInput">{trim('left',brake?'−':'◀ A')}<button className="trialGold" onClick={()=>act(g)}>{action}</button>{trim('right',brake?'+':'D ▶')}</div>
 <small>{initial==='entry'&&!g.stage?'HEAT LOAD　'+Math.round(g.heat)+'%':brake?'FUEL　'+Math.round(g.fuel)+'%  ·  A / D THRUST':'A / D　 STEER　　 SPACE　 CONFIRM'}</small>
 </>}
 </div></div>
}
