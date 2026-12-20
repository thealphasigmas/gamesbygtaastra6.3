import React from 'react'
import {tasks,objective,anchor} from './drift.js'
import './zero.css'
export function Panel({game:g,exit,photo}){
 const obj=objective(g),m=g.marker
 const hold=(key,label)=><button aria-label={label} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.press(key)}} onLostPointerCapture={()=>g.keys[key]=false}>{label}</button>
 const btn=(k,name)=><button onClick={()=>g.press(k)}>{name}</button>
 const ready=obj&&obj.distance<=1.35&&obj.relative<=.46
 if(g.menu||g.result)return <div className="evaScreen brief"><div className="evaBrief">
 <small>LOW EARTH ORBIT　 /　 EVA 07</small>
 <h1>{g.result||'Zero G'}</h1>
 <p>{g.result?'Flight time '+Math.floor(g.time)+' s　 /　 Thruster reserve '+Math.round(g.prop)+'%':'Move in any direction. Your momentum carries you until you brake or reach the 18 m tether limit.'}</p>
 {g.started&&!g.result&&<button className="evaMain" onClick={()=>g.press('p')}>Resume spacewalk</button>}
 {tasks.map(([name,desc],i)=><button className="evaSelect" key={i} onClick={()=>g.start(i)}><b>{name}　↗</b><span>{desc}</span></button>)}
 <p>WASD thrust　 E up　 Q down　 Space brake<br/>Drag to look　 Z / X roll　 R level　 C visor</p>
 <button onClick={exit}>Exit to simulations</button></div></div>
 return <div className={'evaScreen '+(g.first?'visor':'')}>
 {g.hidden?<div className="evaNav">{btn('h','Show HUD')}</div>:<>
 <div className="evaNav">{btn('c',g.first?'Chase · C':'Visor · C')}{btn('r','Level · R')}{btn('h','Hide · H')}{btn('p','Pause · P')}</div>
 <div className="evaTitle"><small>{g.mode?'EVA　 /　 '+(g.step+1)+' OF '+(g.mode===1?3:2):'EVA　 /　 TRAINING'}</small><strong>{tasks[g.mode][0]}</strong></div>
 {obj&&m&&!m.behind&&<div className="evaMark" style={{left:m.x+'%',top:m.y+'%'}}>◇</div>}
 <div className="evaRead"><b>{g.v.length().toFixed(2)} m/s</b><br/>Tether　{g.p.distanceTo(anchor).toFixed(1)} / 18 m<br/>{g.mode?<span>O₂ {Math.ceil(g.air)} s　Gas {Math.ceil(g.prop)}%</span>:'Unlimited supply'}</div>
 <div className="evaTask">
 {g.time<g.until?<p>{g.notice}</p>:obj?<p>{obj.label}　{obj.distance.toFixed(1)} m　·　{obj.relative.toFixed(2)} m/s relative</p>:<p>Drag to look　 Z / X roll　 Space brake　 P controls</p>}
 {obj&&<>{btn('g',g.assist?'Disengage · G':'Guide me · G')}<button className={ready?'evaMain':''} onClick={()=>g.press('f')}>{obj.label} · F</button></>}
 </div>
 <div className="evaPad">{hold('q','Q ↓')}{hold('w','W')}{hold('e','E ↑')}{hold('a','A')}{hold('s','S')}{hold('d','D')}{hold(' ','Brake')}</div>
 </>}
 </div>
}
