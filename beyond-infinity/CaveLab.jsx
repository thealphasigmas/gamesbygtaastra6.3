import React,{useEffect,useRef,useState} from 'react'
import {Flashlight,Pause,Play,X} from 'lucide-react'
import {caveArt} from './caveArt.js'
import {diver,route,gap,operate,move} from './caveRoute.js'
import './cave.css'
const key='ares.basalt.v1'
function load(){
 try{return diver(Number(localStorage.getItem(key)))}catch{return diver()}
}
export function CaveLab({exit}){
 const [g]=useState(load),view=useRef(),[,update]=useState(0)
 const refresh=()=>update(v=>v+1)
 const pause=()=>{g.paused=!g.paused;g.keys={};g.pull=false;g.stick=[0,0];refresh()}
 const reset=()=>{Object.assign(g,diver(),{lowering:false,recovered:false});refresh()}
 const act=()=>{operate(g);refresh()}
 useEffect(()=>{
  const art=caveArt(view.current,g),abort=new AbortController()
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal})
  let drag,frame,last=performance.now(),hud=0,save=-1
  const dom=view.current
  on(dom,'pointerdown',e=>{dom.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]})
  on(dom,'lostpointercapture',()=>drag=null)
  on(dom,'pointermove',e=>{
   if(!drag||g.paused)return
   g.guide=false;g.yaw+=(e.clientX-drag[0])*.0045
   g.pitch=Math.max(-1.35,Math.min(1.23,g.pitch-(e.clientY-drag[1])*.0045))
   drag=[e.clientX,e.clientY]
  })
  on(window,'keydown',e=>{
   const k=e.key.toLowerCase()
   if(e.repeat)return
   if(k==='p'){pause();return}
   if(g.paused||g.recovered)return
   if(k==='l')g.light=!g.light
   if(k==='e')act()
   g.keys[k]=true
  })
  on(window,'keyup',e=>{const k=e.key.toLowerCase();g.keys[k]=false;if(k==='e')g.pull=false})
  on(window,'blur',()=>{if(!g.paused&&!g.recovered)pause()})
  const loop=now=>{
   let dt=Math.min(.24,(now-last)*.001);last=now
   const change=save!==g.stage
   if(!g.paused&&!g.recovered||change){
    while(dt>0){move(g,Math.min(.03,dt));dt-=.03}
    art.draw()
    if(save!==g.stage){save=g.stage;try{localStorage.setItem(key,String(save))}catch{}}
    if(now-hud>80){hud=now;refresh()}
   }
   frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop)
  return ()=>{cancelAnimationFrame(frame);abort.abort();art.dispose()}
 },[])
 const stick=e=>{
  const n=e.currentTarget
  if(!n.hasPointerCapture(e.pointerId))return
  const r=n.getBoundingClientRect(),x=2*(e.clientX-r.left)/r.width-1,z=2*(e.clientY-r.top)/r.height-1,m=Math.max(1,Math.hypot(x,z))
  g.stick=[x/m,z/m];n.firstChild.style.transform='translate('+32*x/m+'px,'+32*z/m+'px)'
 }
 const [,,title,action,desc]=route[g.stage],dist=gap(g),at=dist<=2.05,rescue=g.stage===3&&at,lift=g.d<3&&g.stage>0&&(g.air<80||g.stage===9)
 return <div className={'tubeLab'+(g.light?'':' blackout')}>
 <div className="tubeScene" ref={view}/>
 <div className="tubeHead">
 <div><small>OLYMPUS MONS　/　LAVA TUBE</small><b>Mars Underground</b></div>
 <button aria-label="Headlamp" aria-pressed={g.light} onClick={()=>g.light=!g.light}><Flashlight/></button>
 <button aria-label={g.paused?'Resume':'Pause'} onClick={pause}>{g.paused?<Play/>:<Pause/>}</button>
 <button aria-label="Exit" onClick={exit}><X/></button></div>
 <div className="tubeRead">{Math.floor(g.depth)} m below rim　·　O₂ {Math.ceil(g.air)}%　·　{Math.round(g.d)} m from lift</div>
 {g.paused||g.recovered?<div className="tubePause"><div><small>EXPEDITION　/　{g.stage} OF 9</small><b>{g.recovered?'Crew recovered':'Expedition paused'}</b>
 <p>Progress saves at each objective. WASD or joystick to walk, drag to look, L for light and E to act. Hold Shift to run. Refill at the lift before your oxygen runs out.</p>
 {!g.recovered&&<button onClick={pause}>Resume</button>}<button onClick={reset}>Start over</button><button onClick={exit}>Exit</button></div></div>:<>
 {g.stage>0&&!at&&<div className="tubePin" style={{left:g.px*100+'%',top:g.py*100+'%'}}>{Math.abs(g.turn)>1?(g.turn>0?'→':'←'):'◇'} {Math.ceil(dist)} m</div>}
 <div className="tubeTask"><small>{g.stage===9?'BASE SAVED':'OBJECTIVE　'+(g.stage+1)+' / 09'}</small>
 <b>{g.lowering?'Descending…':title}</b>
 <span>{g.air<18?'Low oxygen. Turn back toward the lift.':g.t<g.until?g.hint:desc}</span>
 {rescue&&<><label>Lift <progress value={g.haul}/></label><label>Heat <progress value={g.heat}/></label></>}
 </div>
 {g.stage>0&&<div className="tubeStick" aria-label="Move" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);stick(e)}} onPointerMove={stick} onLostPointerCapture={e=>{g.stick=[0,0];e.currentTarget.firstChild.style.transform=''}}><i/></div>}
 <div className="tubeAction">
 {rescue?<button disabled={g.jam>0} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);act()}} onKeyDown={e=>{if(e.key===' ')act()}} onKeyUp={()=>g.pull=false} onLostPointerCapture={()=>g.pull=false}>{g.jam>0?'Cooling…':g.heat>.72?'Release now':'Hold winch · E'}</button>:
 <button disabled={g.lowering} onClick={act}>{g.lowering?'Lowering…':lift?g.stage===9?'Return to surface':'Refill at lift':at?action:g.guide?'Stop guide':'Guide me'}　· E</button>}
 </div>
 <div className="tubeHelp">WASD to walk　·　Drag to look　·　L headlamp</div>
 </>}
 </div>
}
