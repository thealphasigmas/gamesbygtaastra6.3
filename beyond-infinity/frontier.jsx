import React from 'react'
import {ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Focus,Pause,Play,X,Check,Navigation,Volume2,VolumeX} from 'lucide-react'
import {routes,ready,target,diagnostics} from './frontierLogic.js'
import './frontier.css'
const progress=()=>{try{return JSON.parse(localStorage.getItem('frontier-results')||'{}')||{}}catch{return {}}}
export function Panel({game:g,exit}){
 const task=diagnostics[g.id],route=routes[g.id],a=target(g),ok=ready(g),win=g.ended==='complete'
 React.useEffect(()=>{
 if(win)try{const scores=progress();scores[g.id]=Math.min(scores[g.id]||Infinity,Math.ceil(g.t));localStorage.setItem('frontier-results',JSON.stringify(scores))}catch{}
 },[win,g.id])
 const button=(v,icon,label)=><button aria-label={label} className={g.keys[v]?'down':''} onKeyDown={e=>{if(e.key==='Enter')g.press(v)}} onKeyUp={e=>{if(e.key==='Enter')g.keys[v]=false}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.press(v)}} onLostPointerCapture={()=>g.keys[v]=false} onPointerUp={()=>g.keys[v]=false}>{icon}</button>
 const action=()=>g.press('e')
 const menu=()=>{g.menu=true;g.started=false}
 const direction=[Math.abs(a.dx)>.65?(a.dx>0?'Right ':'Left ')+Math.abs(a.dx).toFixed(1)+' m':'',Math.abs(a.dy)>.65?(a.dy>0?'Up ':'Down ')+Math.abs(a.dy).toFixed(1)+' m':''].filter(Boolean).join('  ·  ')
 if(g.menu){
 const scores=progress()
 return <div className="fr frSelect"><div className="frList">
 <button className="frExit" onClick={exit}><X/>Exit</button>
 <small>FLIGHT TRAINING　 /　 08 SIMULATIONS</small>
 <h1>Frontiers</h1><p>Choose a short, fictional flight exercise. Fly manually or let guidance handle the approach.</p>
 <div className="frChoices">{routes.map(([name,region,brief,,,color],i)=><button key={name} style={{'--fr':color}} onClick={()=>g.choose(i)}>
 <small>0{i+1}　/　{region.toUpperCase()}</small>
 <b>{name} {scores[i]?<span><Check/>{scores[i]}s</span>:<ArrowRight/>}</b>
 <span>{brief}</span>
 </button>)}</div>
 </div></div>
 }
 return <div className="fr" style={{'--fr':route[5]}}>
 <div className="frName"><small>{route[1].toUpperCase()}</small><b>{route[0]}</b></div>
 <div className="frTools"><button onClick={g.audioToggle} title="Cabin audio">{g.muted?<VolumeX/>:<Volume2/>}</button><button onClick={()=>g.press('c')} title="Camera · C"><Focus/>{g.view?'Nose':'Chase'}</button><button title="Pause · P" onClick={()=>g.press('p')}>{g.paused?<Play/>:<Pause/>}</button><button onClick={menu}>Flights</button><button onClick={exit} title="Exit"><X/></button></div>
 <div className="frTask"><small>0{g.step+1}　 /　 04</small>
 <b>{route[6][g.step]}</b>
 <p>{!g.started?'Forward flight is automatic. Steer through the four rings. Slow down at each ring to confirm your task.':g.until>g.t?g.tip:ok?'Aligned. Confirm the task.':g.guided?'Guidance tracking the target.':direction|| (a.range>.03?'Aligned. Maintain position.':'Brake to stabilise.')}</p>
 </div>
 <div className="frStats"><small>POWER　{Math.ceil(g.charge)}%</small><p>{route[3]}　{(g.drift||0).toFixed(1)} m/s²<br/>Trim speed　{Math.hypot(g.vx,g.vy).toFixed(1)} m/s</p></div>
 {g.marker&&<div className="frMark" style={{left:g.marker[0]+'%',top:g.marker[1]+'%'}}><span>{ok?'READY':Math.hypot(a.miss,a.range).toFixed(1)+' m'}</span>◇</div>}
 <div className="frMove">{button('w',<ArrowUp/>,'Up')}{button('a',<ArrowLeft/>,'Left')}{button('s',<ArrowDown/>,'Down')}{button('d',<ArrowRight/>,'Right')}</div>
 <div className="frBrake">{button(' ','Brake','Brake')}</div>
 <div className="frAction">{ok?<button className="frPrimary" onClick={action}><Check/>Confirm task · E</button>:<>{!g.started&&<button onClick={action}>Manual · E</button>}<button className="frPrimary" onClick={()=>g.press('g')}><Navigation/>{g.guided?'Take control':'Guide me'} · G</button></>}
 <span>W / S vertical　 ·　 A / D lateral　 ·　 Space brake</span></div>
 {g.diagnostic&&!g.paused&&<div className="frModal"><div><small>INSTRUMENT CHECK　 /　 FLIGHT HELD</small><b>{task[0]}</b>
 <p>{task[1]}</p>
 {g.wrong&&<p style={{color:'#ffbd80'}}>Check the readings again. Power −5%.</p>}
 {[0,1].map(i=><button key={i} onClick={()=>g.press(String(i+1))}>{i+1}　{task[2+(g.order===i?0:1)]}</button>)}
 <button onClick={menu}>All flights</button></div></div>}
 {(g.ended||g.paused)&&<div className="frModal"><div><small>{g.paused?'PAUSED':win?'FLIGHT COMPLETE':'POWER DEPLETED'}</small>
 <b>{route[0]}</b><p>{Math.round(g.t)} s　 ·　 {win?4:g.step} of 4 tasks confirmed</p>
 {g.paused?<button className="frPrimary" onClick={()=>g.press('p')}>Resume</button>:win&&<button className="frPrimary" onClick={()=>g.choose((g.id+1)%routes.length)}>Next flight<ArrowRight/></button>}
 <button onClick={()=>g.choose(g.id)}>Retry</button><button onClick={menu}>All flights</button></div></div>}
 </div>
}
