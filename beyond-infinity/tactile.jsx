import React,{useLayoutEffect,useRef} from 'react'
import {createSpring,soft} from './motionCore.js'
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function frames(preset,make){
 const s=createSpring(0,preset);s.setTarget(1)
 return Array.from({length:41},(_,i)=>make(i===40?1:i?s.step(1/60):0,soft(i/40)))
}
const enter=frames('soft',(p,a)=>({opacity:a,translate:'0 '+(12*(1-p))+'px',scale:String(.982+.018*p)}))
const click=frames('settle',p=>({scale:String(.956+.044*p)}))
export function useTactile(id){
 const root=useRef(null)
 useLayoutEffect(()=>{
  const el=root.current
  if(!el||reduced())return
  const items=el.querySelectorAll('[data-arrive]')
  const anim=[...items].map((node,i)=>node.animate(enter,{duration:550,delay:Math.min(180,32*i),fill:'backwards'}))
  const press=e=>{const b=e.target.closest('button');if(b&&!b.disabled&&!reduced())b.animate(click,{duration:480})}
  el.addEventListener('pointerdown',press)
  return ()=>{anim.forEach(a=>a.cancel());el.removeEventListener('pointerdown',press)}
 },[id])
 return root
}
export function Switch({on,change}){
 const pin=useRef(null),old=useRef(on)
 useLayoutEffect(()=>{
  if(on!==old.current&&!reduced())pin.current.animate(frames('settle',p=>({transform:'translateX('+(on?p:1-p)*19+'px)'})),{duration:540})
  old.current=on
 },[on])
 return <button className="rtPilot" aria-pressed={on} onClick={change}><span>Flight assist</span><span>{on?'On':'Off'}</span><i><em ref={pin}/></i></button>
}
export function useGlider(active){
 const nav=useRef(null)
 useLayoutEffect(()=>{
  const bar=nav.current
  if(!bar)return
  const pill=bar.firstElementChild
  const update=animate=>{
   const b=bar.querySelector('button.active')
   if(!b)return
   const x=b.offsetLeft,w=b.offsetWidth,l=pill.offsetLeft,r=l+pill.offsetWidth
   pill.style.left=x+'px';pill.style.width=w+'px'
   if(!animate||!r||reduced())return
   const a=createSpring(l,x>l?'trail':'lead'),z=createSpring(r,x>l?'lead':'trail')
   a.setTarget(x);z.setTarget(x+w)
   pill.animate(Array.from({length:45},()=>{let left=a.step(),right=z.step();return {transform:'translateX('+(left-x)+'px) scaleX('+Math.max(.15,(right-left)/w)+')'}}),{duration:720})
  }
  update(true)
  const obs=new ResizeObserver(()=>update(false));obs.observe(bar)
  return ()=>obs.disconnect()
 },[active])
 return nav
}
