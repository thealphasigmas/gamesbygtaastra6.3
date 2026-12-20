import React,{useEffect,useRef,useState} from 'react'
import {Gamepad2,ChevronDown} from 'lucide-react'
import './touch.css'

// Pointers share the keyboard path with desktop flight systems. Release each
// direction as soon as the thumb crosses the dead zone, including diagonals.
function keyEvent(key,down){
 const code=key===' '?'Space':key==='Shift'?'ShiftLeft':'Key'+key.toUpperCase()
 document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key,code,bubbles:true,cancelable:true,shiftKey:key==='Shift'&&down}))
}
function layout(g,id){
 if(!g||g.menu||g.preflight||g.survey||g.exhausted||g.finished||g.ended||g.diagnostic||g.tuning||g.outcome||g.stopped||(!g.free&&g.result)||g.hidden||g.returning||g.fail)return
 if(g.paused&&id!=='cosmos')return
 if((id==='sol'||id==='night')&&g.noHUD)return
 if(g.driving&&g.vehicle==='hopper')return [['r','Climb'],['f','Descend'],[' ','Brake']]
 switch(id){
 case 'zero':return [['z','Roll ↶'],['x','Roll ↷'],['e','Up'],['q','Down'],[' ','Brake']]
 case 'duo':case 'haven':case 'roam':return g.driving?[['shift','Boost'],[' ','Brake'],['l','Lamp'],['r','Centre']]:[['l','Lamp'],['shift','Run']]
 case 'sol':return [['f','Face'],['shift','Run'],[' ','Brake']]
 case 'night':return [['r','Up'],['q','Down'],['f','Face'],[' ','Brake']]
 case 'pilot':return g.mode==='flying'?g.level===0?[['shift','Rise'],[' ','Descend']]:[['r','Power +'],['f','Power −'],[' ','Hold']]:null
 case 'command':return g.i!==11&&!g.assist?[['r','Centre'],['f',g.warp===1?'3×':'1×']]:null
 case 'docking':return [['q','Close'],['e','Back'],[' ','Brake']]
 case 'frontier':return [[' ','Brake']]
 case 'fly':return [['e','Climb'],['q','Dive']]
 case 'rotor':return [['q','Yaw ↶'],['e','Yaw ↷'],['r','Climb'],['f','Lower']]
 case 'lunar':return [['b',g.riding?'Exit':'Buggy'],[' ',g.riding?'Brake':'Jump'],['i','Tilt ↑'],['k','Tilt ↓']]
 case 'rover':return [[' ','Stop'],['centre','Centre']]
 case 'cosmos':return [['zoomIn','Zoom +'],['zoomOut','Zoom −'],['reset','Reset']]
 }
}
function Controls({g,id,actions}){
 const [folded,fold]=useState(false)
 const pointers=useRef(new Map()),held=useRef(new Set()),dial=useRef([0,0])
 const drive=(k,down)=>{
  if(id==='cosmos'){
   if(down){
    if(k==='reset')g.reset()
    if(k==='zoomIn')g.zoom=Math.min(2.8,g.zoom*1.18)
    if(k==='zoomOut')g.zoom=Math.max(.56,g.zoom/1.18)
   }
   return
  }
  if(k==='centre'){if(down)Object.assign(g,{yaw:0,pitch:.32,zoom:9.5,optics:1});return}
  if(id==='docking'&&down)g.auto=false
  keyEvent(k==='shift'?'Shift':k,down)
 }
 const sync=()=>{
  const next=new Set()
  for(const p of pointers.current.values())for(const k of p.keys)next.add(k)
  for(const k of held.current)if(!next.has(k))drive(k,false)
  for(const k of next)if(!held.current.has(k))drive(k,true)
  held.current=next
 }
 const release=pid=>{
  const p=pointers.current.get(pid)
  if(!p)return
  if(p.axes){
   p.target.style.removeProperty('--jx');p.target.style.removeProperty('--jy')
   if(id==='cosmos')dial.current=[0,0]
  }
  p.target.removeAttribute('data-held')
  pointers.current.delete(pid);sync()
 }
 const stop=()=>{for(const pid of [...pointers.current.keys()])release(pid)}
 useEffect(()=>{
  window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop)
  let frame
  if(id==='cosmos'){
   let last=performance.now()
   const turn=t=>{
    const dt=Math.min(.06,(t-last)/1000);last=t
    g.yaw+=dial.current[0]*dt*1.8
    g.pitch=Math.max(g.id===0?.055:-1.4,Math.min(1.45,g.pitch-dial.current[1]*dt*1.2))
    frame=requestAnimationFrame(turn)
   }
   frame=requestAnimationFrame(turn)
  }
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',stop);stop()}
 },[g,id])
 const move=e=>{
  const p=pointers.current.get(e.pointerId)
  if(!p?.axes)return
  const {left,top,width,height}=p.target.getBoundingClientRect()
  const x=2*(e.clientX-left)/width-1,y=2*(e.clientY-top)/height-1
  const m=Math.max(1,Math.hypot(x,y)),u=x/m,v=y/m
  p.target.style.setProperty('--jx',u*width*.32+'px');p.target.style.setProperty('--jy',v*height*.32+'px')
  if(id==='cosmos'){dial.current=[u,v];return}
  const [up,leftKey,down,right]=p.axes,zone=Math.max(.20,.38*Math.hypot(u,v))
  p.keys=[u>zone?right:u< -zone?leftKey:null,v>zone?down:v< -zone?up:null].filter(Boolean)
  sync()
 }
 const up=e=>release(e.pointerId)
 const bind=(key,axes)=>({
  onPointerDown:e=>{
   const target=e.currentTarget
   if(e.button!==0||target.hasAttribute('data-held'))return
   e.preventDefault();e.stopPropagation();target.setPointerCapture(e.pointerId)
   target.setAttribute('data-held','')
   pointers.current.set(e.pointerId,{target,axes,keys:key?[key]:[]})
   if(axes)move(e);else sync()
  },
  onPointerMove:axes?move:undefined,onPointerUp:up,onPointerCancel:up,onLostPointerCapture:up
 })
 const stick=(name,axes)=><div className="tcStick" role="group" aria-label={name+' joystick'} {...bind(null,axes)}>
  <i/><span>{name}</span>
 </div>
 return <div className={'tcRig tc-'+id+(folded?' tcFold':'')} onContextMenu={e=>e.preventDefault()}>
  <button className="tcSwitch" aria-label={folded?'Show touch controls':'Hide touch controls'} aria-expanded={!folded} onClick={()=>{stop();fold(!folded)}}>{folded?<Gamepad2 size={19}/>:<ChevronDown size={18}/>}</button>
  {!folded&&<>
   {stick(id==='cosmos'?'Orbit':g.driving&&g.vehicle==='hopper'?'Fly':id==='rover'||g.driving?'Drive':id==='zero'?'Thrust':'Move','wasd')}
   <div className="tcKeys">{actions.map(([key,label])=><button key={key} {...bind(key)}>{label}</button>)}</div>
   {id==='rover'&&stick('Camera','ijkl')}
  </>}
 </div>
}
export function Touch({s}){
 const [enabled,set]=useState(()=>navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches)
 useEffect(()=>{
  if(enabled)return
  const detect=e=>{if(e.pointerType==='touch')set(true)}
  window.addEventListener('pointerdown',detect,true)
  return ()=>window.removeEventListener('pointerdown',detect,true)
 },[enabled])
 if(!enabled&&!s.forcePad&&!s.game?.padEnabled&&!s.game?.duo)return null
 if(s.game?.padEnabled===false&&!s.forcePad)return null
 const g=s.game||(s.driving?s.drive:null),id=s.game?.program||'rover'
 const actions=layout(g,id)
 if(!actions)return null
 return <Controls key={id+(g.driving?'-vehicle':'')} g={g} id={id} actions={actions}/>
}
