import React from 'react'
import {Eclipse,Orbit,CloudSun,Star,Globe2,Play,Pause,RotateCcw,Minus,Plus,ArrowLeft,Eye,EyeOff,Scan} from 'lucide-react'
import './cosmos.css'
const views=[
 [Eclipse,'Black hole','Light bending','Tilt the disk edge-on. Gravity bends the light from the far side into arcs around the shadow.'],
 [Orbit,'Pulsar','Magnetic field','Follow the two rotating beams. A distant observer sees a pulse when a beam sweeps across their line of sight.'],
 [CloudSun,'Stellar nursery','Dust and gas','Orbit the cloud as it contracts. Dense pockets of gas gather around the bright young stars.'],
 [Star,'Supernova','Outer ejecta','Replay the explosion and follow the shell of stellar debris as it expands around the remnant.'],
 [Globe2,'Ocean world','Moon orbit','Rotate this imagined exoplanet to follow the moon across its shifting cloud cover.']
]
export function Panel({game:g,exit}){
 const [,title,feature,story]=views[g.id]
 const action=(I,name,fn)=><button title={name} aria-label={name} onClick={fn}><I size={17}/></button>
 return <div className="observatory">
 <div className="obs-head"><button onClick={exit}><ArrowLeft size={16}/> Exit</button><span>Deep space &nbsp; / &nbsp; Simulation</span></div>
 <div className="obs-copy"><h2>{title}</h2><p>{story}</p></div>
 <div className="obs-camera">{action(Plus,'Zoom in',()=>g.zoom=Math.min(2.8,g.zoom*1.18))}{action(Scan,'Reset view',()=>g.reset())}{action(Minus,'Zoom out',()=>g.zoom=Math.max(.56,g.zoom/1.18))}</div>
 <div className="obs-bottom">
 <div className="obs-toolbar">
 <button onClick={()=>g.effect=!g.effect} aria-pressed={g.effect}>{g.effect?<Eye size={16}/>:<EyeOff size={16}/>}{feature}</button>
 <div>{action(RotateCcw,'Replay',()=>{g.time=0;g.paused=false})}{action(g.paused?Play:Pause,g.paused?'Play':'Pause',()=>g.paused=!g.paused)}<button title="Animation speed" onClick={()=>g.rate=g.rate===1?2:g.rate===2?.25:1}>{g.rate}×</button></div>
 <span>Drag to orbit · Scroll to zoom</span></div>
 <div className="obs-selector">{views.map(([I,label],i)=><button key={label} aria-pressed={g.id===i} onClick={()=>g.select(i)}><I size={18}/>{label}</button>)}</div>
 </div></div>
}
