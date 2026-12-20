import React,{useState} from 'react'
import {runs,runHint,startRun,leaveRun} from './activities.js'
import {vehicles} from './motorPool.js'
import {erupt} from './volcano.js'
import {ArrowUp,ArrowUpRight,ArrowLeft,Flame,Flag,Truck,LifeBuoy,Compass,Pickaxe,Orbit,RadioTower,Mountain,Plane,BatteryCharging,Route,Zap,Camera,Rocket,Timer} from 'lucide-react'
import './activities.css'

const groups={
 escape:['Survival',Flame],race:['Racing',Flag],cargo:['Operations',Truck],
 cave:['Rescue',LifeBuoy],rescue:['Rescue',Compass],drill:['Operations',Pickaxe],
 rocks:['Discovery',Orbit],crew:['Rescue',RadioTower],peak:['Discovery',Mountain],
 air:['Racing',Plane],power:['Survival',BatteryCharging],road:['Operations',Route],
 black:['Survival',Zap],photo:['Discovery',Camera],dig:['Discovery',Rocket]
}
const filters=['All',...new Set(Object.values(groups).map(([group])=>group))]
const routes=runs.map(([id,title,info,,vehicle,limit],index)=>{
 const [category,Icon]=groups[id]||['Discovery',Compass]
 const gear=id==='air'?'Drone':vehicles.find(([key])=>key===vehicle)?.[1]||'On foot'
 return {id,title,info,gear,limit,category,Icon,index}
})
export function ActivityBoard({g,exit}){
 const [filter,setFilter]=useState('All')
 const result=g.runResult
 function play(id){startRun(g,id);if(!g.caveLab)g.voice?.()}
 return <div className="activity21"><div className="aresPanel" role="dialog" aria-label="Mars activities">
 <div className="aresHead"><div><small><Orbit size={15}/> Ares Basin</small><h2>Mars activities</h2></div>
 <button onClick={()=>{g.runResult=null;if(g.preflight)exit();else g.menu=''}}><ArrowLeft size={15}/>{g.preflight?'Exit':g.run?'Resume':'Free roam'}</button></div>
 {g.run&&<button className="runStatus" onClick={()=>{leaveRun(g);g.menu=''}}>End {g.run.title} · Stay here</button>}
 {result&&<button className="runStatus" onClick={()=>play(result.id)}>{result.title} · {result.result} · {result.seconds.toFixed(1)} s　 ↻ Retry</button>}
 {g.quest||g.story!=null?<p>Finish or cancel your field mission in the journal first.</p>:<>
 <p>{g.run?'Choosing a new activity replaces your current run.':'Pick a route. Your equipment and oxygen will be ready at the start.'}</p>
 <div className="aresFilters" role="group" aria-label="Activity type">{filters.map(f=>
 <button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f} <span>{f==='All'?routes.length:routes.filter(r=>r.category===f).length}</span></button>)}</div>
 <div className="aresGrid" key={filter}>{routes.filter(r=>filter==='All'||r.category===filter).map(({id,title,info,gear,limit,category,Icon,index})=>
 <button key={id} className="aresRoute" data-category={category} data-route={id} onClick={()=>play(id)}>
 <small><Icon size={19}/>{String(index+1).padStart(2,'0')}　{gear}<ArrowUpRight size={17}/></small>
 <b>{title}</b><span>{info}</span>
 <em><Timer size={14}/>{limit?limit+' s':'Untimed'}{g.records?.[id]!=null&&<strong>Best · {g.records[id].toFixed(1)} s</strong>}</em>
 </button>)}</div></>}
 </div></div>
}
export function Guide({g}){
 const r=g.run,hint=r&&runHint(g),p=r?.point
 if(!r&&!g.erupting)return null
 const angle=r?Math.atan2(p[0]-g.x,g.z-p[1])-g.yaw:0
 const prompt=hint==='Approach'?p[2]==='Fly'?'Fly through ring':p[2]?'Move to '+p[2].toLowerCase():'Pass gate':hint||p?.[2]
 const canTap=r&&(hint?.startsWith('Use ')||hint==='Switch light on'||!hint&&prompt&&prompt!=='Fly')
 return <div className="guide21">
 {r&&<button onClick={()=>canTap?g.press('x'):g.panel('activities')}>
 <ArrowUp size={22} style={{transform:'rotate('+angle+'rad)'}}/><span>{r.title}　{r.i+1}/{r.list.length}　{r.limit?Math.ceil(r.start+r.limit-g.time)+' s':''}
 <b>{canTap?'X · ':''}{prompt||'Pass gate'}　{Math.round(Math.hypot(g.x-p[0],g.z-p[1]))} m</b></span></button>}
 {g.erupting&&<strong>Olympus · {g.ventWarning?'Eruption in '+g.ventWarning+' s':g.ventPhase+' · Heat '+Math.ceil(g.heat)+'%'}{g.lavaDistance<25?' · Lava '+Math.round(g.lavaDistance)+' m':''}</strong>}
 </div>
}
export function Vent({g}){
 return <button onClick={()=>erupt(g)} disabled={g.erupting}>{g.erupting?g.ventWarning?'Tremors · '+g.ventWarning+' s':g.ventPhase:'Simulate eruption'}</button>
}
