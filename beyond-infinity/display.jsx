import React,{useState} from 'react'
const names={map:'Map',stats:'Instruments',tips:'Control hints',pad:'Touch controls',task:'Flight director',mission:'Objective panel',markers:'Target marker'}
export function useDisplay(mode){
 const id='beyond.display.'+mode
 const [d,set]=useState(()=>{
 let save={}
 try{save=JSON.parse(localStorage.getItem(id))||{}}catch{}
 return {map:true,tips:mode!=='roam',stats:mode!=='roam',pad:navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches,task:true,mission:true,markers:true,...save}
 })
 function options(keys){
 return <div className="toggles">{keys.map(k=><label key={k}><input type="checkbox" checked={d[k]} onChange={()=>{let next={...d,[k]:!d[k]};set(next);try{localStorage.setItem(id,JSON.stringify(next))}catch{}}}/>{names[k]}</label>)}</div>
 }
 return [d,options]
}
