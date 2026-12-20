import React,{useState} from 'react'
import {guidance,operate,stops} from './roverScience.js'
export function CorePanel({d}){
 const [open,toggle]=useState(true)
 const {range,delta,aligned,target}=guidance(d),ready=aligned&&Math.abs(d.speed)<.001
 const active=['drill','send'].includes(d.mode)
 const label=d.mode==='nav'?'Stop AutoNav':d.mode==='send'?'Caching…':d.mode==='sample'?'Seal & cache tube':d.mode==='check'?'Confirm core':d.mode==='drill'?(d.abraded?'Extracting core…':'Abrading…'):!ready?'AutoNav to rock':d.abraded?'Drill rock core':'Abrade surface'
 const hint=d.mode==='check'?'CacheCam • Check the core inside the tube.':d.mode==='sample'?target.result:d.mode==='send'?'Sealing titanium tube and placing it on the ground.':d.mode==='drill'?'Arm deployed · Wheels locked':d.mode==='nav'?'Automatic approach. Brake to cancel.':ready?(d.abraded?'Clean patch exposed. Core beside it.':'Parked in reach. Clean the outer rock first.'):'Drive to the marker or tap AutoNav.'
 return <>
 {d.marker&&<div className="surveyMarker" style={{left:d.marker[0]+'%',top:d.marker[1]+'%'}}>◇ {range.toFixed(1)} m</div>}
 <div className={'survey '+(open?'expanded':'')}><button className="surveyFold" onClick={()=>toggle(!open)}>Core cache · {d.site}/4　{open?'−':'+'}</button>
 {open&&<><div className="surveyTitle">{target?.name||'Depot complete'}</div>
 {target?<><div className="surveyLine">TUBE 0{d.site+1}　{range.toFixed(1)} m　{Math.abs(delta)<.08?'Ahead':delta>0?'Left':'Right'}</div>
 <p>{hint}</p>{active&&<progress max={d.mode==='send'?2.5:5} value={d.timer}/>}
 <button className="surveyAction" disabled={active||d.charging} onClick={()=>operate(d)}>{label}</button></>:<p>Four sealed tubes on Mars. Your science report is on its way to Earth.</p>}
 <div className="surveyStatus">Power {Math.floor(d.battery)}% <span>{Math.round((d.temp||0))} °C</span></div>
 <details><summary>Sample log & coordinates</summary>{stops.slice(0,d.site).map((p,i)=><p key={i}>0{i+1} · {p.name} · {p.x} / {p.z} m<br/>{p.result}</p>)}<p>Illustrative Jezero sites, compressed operations. Only data is transmitted.</p></details></>}
 </div></>
}
