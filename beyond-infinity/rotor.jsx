import React from 'react'
import {ArrowUp,ArrowDown,ArrowLeft,ArrowRight,RotateCcw,RotateCw,Camera,Navigation2,Scan,RefreshCw,X} from 'lucide-react'
import {route} from './rotor.js'
import './rotor.css'
export function Panel({game:g,exit}){
 const target=route[g.stage],speed=Math.hypot(g.vx,g.vz)
 const hint=g.finished?'':g.landed?'Hold R to rise or engage guidance':g.limit?'Boundary reached · steer back':g.stage===3?(g.dist<2?'Brake and hold F to land':'Return to the landing zone'):g.scan?'Mapping terrain…':g.dist>=2?'Follow the arrow to the blue circle':g.alt<1.5?'Climb above 1.5 m':g.alt>7?'Descend below 7 m':'Hold steady for 1.25 s'
 const pad=(key,label,Icon)=><button aria-label={label} className={g.keys[key]?'on':''} title={label+' · '+key.toUpperCase()} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.keys[key]=true}} onLostPointerCapture={()=>g.keys[key]=false} onPointerUp={()=>g.keys[key]=false} onPointerCancel={()=>g.keys[key]=false} onContextMenu={e=>e.preventDefault()}><Icon size={17}/><em>{key.toUpperCase()}</em></button>
 return <div className="rotorHud">
 <div className="rtMission"><div>JEZERO · MARS</div><strong>Ingenuity</strong><small>Flight simulation</small></div>
 <div className="rtTools">
 <button title="Restart flight" aria-label="Restart flight" onClick={g.reset}><RefreshCw size={16}/></button>
 <button title="Camera · C" onClick={g.camera}><Camera size={17}/>{['Chase','Nose','Overhead'][g.view]}</button>
 <button onClick={exit}><X size={16}/>Exit</button></div>
 {!g.finished&&<div className="rtGoal">
 <div><Navigation2 size={19} style={{transform:'rotate('+g.bearing+'rad)'}}/>{target.name} <b>{g.dist.toFixed(1)} m</b></div>
 <div className="rtSteps">{route.map((p,i)=><span key={p.name} style={{background:i<g.stage?'#9cebf4':i===g.stage?'linear-gradient(90deg,#9cebf4 '+(g.scan*80)+'%,#ffca8a 0)':'#ffffff3a'}}/>)}</div>
 <small>{hint}</small></div>}
 {g.screen&&!g.finished&&<div className="rtAim" style={g.screen}><Scan size={26}/></div>}
 {g.finished&&<div className="rtFinish"><span>FLIGHT LOG · {Math.floor(g.time)} s</span><strong>{g.finished}</strong><div>{g.stage} of 3 survey sites mapped</div><button onClick={g.reset}>Fly again</button></div>}
 <div className="rtBottom">
 <div className="rtPad">{pad('q','Yaw left',RotateCcw)}{pad('w','Forward',ArrowUp)}{pad('e','Yaw right',RotateCw)}{pad('a','Left',ArrowLeft)}{pad('s','Reverse',ArrowDown)}{pad('d','Right',ArrowRight)}</div>
 <div className="rtFlight">
 <div className="rtMeters">{[['Altitude',g.alt.toFixed(1)+' m'],['Speed',speed.toFixed(1)+' m/s'],['Climb',g.vy.toFixed(1)+' m/s'],['Battery',Math.ceil(g.energy)+'%']].map(([k,v])=><div key={k}>{k}<b>{v}</b></div>)}</div>
 <button className={g.auto?'on':''} onClick={g.toggle} disabled={!!g.finished}><Navigation2 size={15}/>{g.auto?'Take control':'Engage guidance'} <em>G</em></button>
 <small>WASD fly · Q/E turn · R/F altitude · Release to hover</small>
 </div>
 <div className="rtLift">{pad('r','Climb',ArrowUp)}{pad('f','Descend',ArrowDown)}</div>
 </div>
 </div>
}
