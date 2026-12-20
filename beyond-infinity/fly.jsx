import React,{useState} from 'react'
import {ArrowDown,ArrowUp,ChevronLeft,ChevronRight,ChevronsUp,ChevronsDown,Check,ChevronDown,Pause,Play,RotateCcw,X,Navigation} from 'lucide-react'
import {destinations} from './fly.js'
import './fly.css'
export function Panel({game:g,exit}){
 const [menu,setMenu]=useState(false),loc=destinations[g.i]
 const action=(k,label,I)=><button aria-label={label} title={label} className={g.keys[k]?'lit':''} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.key(k,true)}} onPointerUp={()=>g.key(k,false)} onLostPointerCapture={()=>g.key(k,false)}><I/><span>{k.toUpperCase()}</span></button>
 return <div className="flyHUD">
 <div className="flyHead">
 <div><small>PLANETARY SURVEY · {g.completed.length} / {destinations.length}</small>
 <button className="flyDestination" onClick={()=>{if(!menu)g.paused=true;else g.paused=false;setMenu(!menu)}} aria-expanded={menu}>{loc.name}<ChevronDown/></button>
 <div className="flySub">{loc.title} · Simulated scale</div></div>
 <div className="flyBtns">
 <button title="Restart flight" onClick={()=>{g.select(g.i);setMenu(false)}}><RotateCcw/></button>
 <button title={g.paused?'Resume flight':'Pause flight'} onClick={()=>{g.paused=!g.paused;setMenu(false)}}>{g.paused?<Play/>:<Pause/>}</button>
 <button onClick={exit}><X/>Exit</button>
 </div></div>
 {menu&&<div className="flyMenu">{destinations.map((v,i)=><button key={v.name} className={i===g.i?'lit':''} onClick={()=>{g.select(i);setMenu(false)}}><div>{v.name}<span>{v.title}</span></div>{g.completed.includes(i)&&<Check/>}</button>)}</div>}
 <div className="flySight"><i/></div>
 <div className="flyMission">
 {g.step===3?<><strong>Survey complete</strong><button onClick={()=>g.select((g.i+1)%destinations.length)}>Fly to {destinations[(g.i+1)%destinations.length].name} <ChevronRight/></button></>:<>
 <small>{g.edge?'BOUNDARY · TURN INWARD':g.paused?'FLIGHT PAUSED':'SCAN '+(g.step+1)+' / 3'}</small>
 <strong>{loc.targets[g.step]} <span>{Math.round(g.dist)} m</span></strong>
 <div><Navigation size={15} style={{transform:'rotate('+(g.bearing-.785)+'rad)'}}/> {Math.abs(g.bearing)<.09?'Straight ahead':Math.round(Math.abs(g.bearing)*180/Math.PI)+'° '+(g.bearing>0?'right':'left')} · Auto-scan within 26 m</div></>}
 </div>
 <div className="flyLower">
 <div className="flyKeys">{action('a','Turn left',ChevronLeft)}{action('d','Turn right',ChevronRight)}{action('q','Descend',ChevronsDown)}{action('e','Climb',ChevronsUp)}</div>
 <div className="flyCore">
 <div className="flyStats"><span>Speed<b>{g.speed.toFixed(1)} m/s</b></span><span>Clearance<b>{Math.round(g.alt)} m</b></span><span>Heading<b>{Math.round((360+g.heading*180/Math.PI)%360)}°</b></span></div>
 <button className={g.auto?'lit':''} onClick={()=>{if(g.step===3){g.select(g.i);return}g.auto=!g.auto;g.paused=false;if(g.auto){g.speed=19;g.pitch=g.i===0?.038:-.24}}}><Navigation/>{g.step===3?'Replay':g.auto?'Autopilot on':'Autopilot off'}</button>
 <div className="flyHelp">W/S speed · A/D steer · Q/E altitude · Drag to look</div>
 </div>
 <div className="flyKeys">{action('w','Accelerate',ArrowUp)}{action('s','Decelerate',ArrowDown)}</div>
 </div>
 </div>
}
