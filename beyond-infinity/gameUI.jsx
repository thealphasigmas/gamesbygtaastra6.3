import React,{useEffect} from 'react'
import {createSpring,soft} from './motionCore.js'
import {Car,Truck,Bus,Orbit,Ambulance,PlaneTakeoff} from 'lucide-react'
import './gameUI.css'

const panels='.fieldPane,.cmdDialog,.cmdCard,.rsCurtain>div,.evaBrief,.evaEnd,.flyMenu,.frModal>div,.pairCard,.cxModal>div,.survey,.forecast,.dockEnd,.p5result,.rtFinish,.depthPanel,.cxSelection,.trialDock,.obs-copy'
const controls='.wild,.cmd,.survive,.evaScreen,.evaHUD,.p5,.pilot,.flyHUD,.fr,.rotorHud,.flightTrial,.cosmicLab,.depthLab,.dockHud,.observatory,.wx,.flight,.tcRig,.asLab,.pairMask'
function keys(preset,make){
 const s=createSpring(0,preset);s.setTarget(1)
 return Array.from({length:40},(_,i)=>make(i===39?1:i?s.step():0,soft(i/39)))
}
const show=keys('soft',(x,a)=>({opacity:a,translate:'0 '+(1-x)*10+'px',scale:String(.986+x*.014)}))
const pop=keys('settle',x=>({scale:String(.94+.06*x)}))
const rise=keys('fade',(x,a)=>({opacity:a,translate:'0 '+(1-x)*6+'px'}))
// React owns layout. Only newly mounted panels and pressed controls receive motion.
// Tabular readouts update frequently, so skip text and SVG mutations.
export function useGameMotion(){
 useEffect(()=>{
  const root=document.getElementById('root'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function animate(el){
   el.animate(show,{duration:470})
   const items=el.querySelectorAll('.garageGrid button,.tankOptions button,.fieldTabs button,.frChoices button,.evaSelect button')
   items.forEach((button,i)=>button.animate(rise,{duration:340,delay:Math.min(160,28*i),fill:'backwards'}))
  }
  const observer=new MutationObserver(list=>{
   if(reduced.matches)return
   for(const change of list)for(const el of change.addedNodes){
    if(!(el instanceof HTMLElement)||el.tagName==='CANVAS')continue
    if(el.matches(panels))animate(el)
    else if(el.childElementCount)el.querySelectorAll(panels).forEach(animate)
   }
  })
  const press=e=>{
   if(reduced.matches)return
   const button=e.target.closest('button')
   if(button&&!button.disabled&&button.closest(controls))button.animate(pop,{duration:380})
  }
  observer.observe(root,{subtree:true,childList:true})
  root.addEventListener('pointerdown',press)
  return ()=>{observer.disconnect();root.removeEventListener('pointerdown',press)}
 },[])
}
export function VehicleIcon({id}){
 const Icon=({buggy:Car,truck:Truck,hopper:PlaneTakeoff,rescue:Ambulance,rally:Bus,rover:Orbit})[id]||Car
 return <Icon aria-hidden="true" className="motorIcon"/>
}
export function TankChoice({amount,set,g}){
 const mins=g.built.includes('plant')?7.5:6
 return <div className="tankOptions loadOxygen" aria-label="Oxygen supply">{[1,2,3].map(n=><button key={n} aria-pressed={n===amount} onClick={()=>set(n)}>
 <span className="cylinders" aria-hidden="true">{Array.from({length:n},(_,i)=><i key={i}/>)}</span>
 <b>{n} {n===1?'tank':'tanks'}</b><small>{n*mins} min</small></button>)}</div>
}
