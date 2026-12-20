import {useDisplay} from './display'
import React from 'react'
import {ArrowUp,ArrowLeft,ArrowRight,ArrowDown,Navigation,LocateFixed,Pause,Play,RefreshCcw,X,Volume2,VolumeX,Focus,Flashlight,Check} from 'lucide-react'
import './rescue.css'
export function Panel({game:g,exit}){
 const [d,options]=useDisplay('rescue')
 const {space,inside,returning,steps,i,keys,here,ready,tuning,work,won,outcome,paused}=g
 if(g.noHUD&&!paused&&!outcome&&!tuning)return <button className="restoreRescue" onClick={()=>g.press("h")}>Show HUD · H</button>
 const step=steps[i]||steps.at(-1)
 const hold=(v,icon,label)=><button aria-label={label} className={keys[v]?'lit':''} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.press(v)}} onLostPointerCapture={()=>keys[v]=false} onPointerUp={()=>keys[v]=false}>{icon}</button>
 const bar=(name,value)=><div className={value<26?'danger':''}><span>{name}</span><b>{Math.ceil(value)}%</b><em><i style={{width:value+'%'}}/></em></div>
 const assist=()=>g.press('g')
 return <div className={'survive '+(space?'night':inside?'cabin':'day')+(g.view?' visor':'')}>
 {!space&&!inside&&<div className="squall" style={{opacity:g.front*.65}}/>}
 {g.time-g.lastHit<.45&&<div className="hit"/>}
 <div className="rsTitle"><small>{returning?'PACIFIC   /   RETURN':space?'LOW EARTH ORBIT':inside?'ARES BASE   /   HABITAT':'MARS   /   ARES BASE'}</small><strong>{space?'Nightfall':'Sol 47'}</strong></div>
 <div className="rsTools">
 <button title="Suit audio" onClick={g.toggleSound}>{g.muted?<VolumeX/>:<Volume2/>}</button>
 {!returning&&<button title="Helmet lamp · L" className={g.torch?'lit':''} aria-pressed={g.torch} onClick={()=>g.press('l')}><Flashlight/></button>}
 {!inside&&!returning&&<button title="Camera · C" onClick={()=>g.press('c')}><Focus/>{g.view?'Helmet':'Chase'}</button>}
 <button title="Pause · P" onClick={()=>g.press('p')}>{paused?<Play/>:<Pause/>}</button>
 <button onClick={exit}><X/>Exit</button>
 </div>
 <div style={{display:d.stats?undefined:"none"}} className="rsStats">{returning?<><div>Altitude <b>{g.altitude>=10000?(g.altitude/1000).toFixed(1)+' km':Math.round(g.altitude)+' m'}</b></div><div>Speed <b>{Math.round(g.entrySpeed)} m/s</b></div><div>Shield <b>{g.heat} °C</b></div></>:inside?<>{bar('Air reserve',g.reserve)}<div>Pressure <b>{g.pressure.toFixed(1)} kPa</b></div><div>Water <b>{g.water.toFixed(1)} L</b></div></>:<>{bar('Oxygen',g.o2)}{bar(space?'Propellant':'Suit power',g.fuel)}{space?bar('Hull seal',g.integrity):bar('Storm margin',100*(1-g.front))}</>}</div>
 <div style={{display:d.mission?undefined:"none"}} className="rsTask">
 <small>{g.hard?'HARD':'SURVIVAL'}　 /　 {Math.min(i+1,steps.length)} OF {steps.length}</small>
 <div className="rsSteps">{steps.map((s,n)=><i key={s[0]} className={n<=i?'active':''}/>)}</div>
 <h2>{step[0]}</h2><p>{step[1]}</p>
 {returning?<><progress className="rsFlight" value={g.fraction} max="1"/><p>{g.hard&&ready&&!work&&[7,8].includes(i)?'Deploy within '+Math.max(0,Math.ceil((i===7?22:15)-g.stageTime))+' s':work?'Command executing':ready?'Command enabled':'Flight in progress'}</p></>:<button className="rsBearing" onClick={()=>g.press('f')}><Navigation style={{transform:'rotate('+(g.direction-.785)+'rad)'}}/>{here?.dist.toFixed(1)} m　·　Face target</button>}
 {here&&space&&!returning&&<p>Relative speed　{here.relative.toFixed(2)} m/s</p>}
 </div>
 {d.markers&&g.marker&&!outcome&&!tuning&&<button className="rsMarker" onClick={()=>ready?g.press('e'):assist()} style={{left:g.marker[0]+'%',top:g.marker[1]+'%'}}><span>{ready?'E':here.dist.toFixed(1)+' m'}</span><i/></button>}
 {g.until>g.time&&g.message&&<div className="rsNotice">{g.message}</div>}
 {!returning&&<><div style={{display:d.pad?undefined:"none"}} className="rsPad">{hold('w',<ArrowUp/>,'Forward')}{hold('a',<ArrowLeft/>,'Left')}{hold('s',<ArrowDown/>,'Reverse')}{hold('d',<ArrowRight/>,'Right')}</div>
 <div style={{display:d.pad?undefined:"none"}} className="rsRight">{space?<>{hold('r','R ↑','Ascend')}{hold('fdown','Q ↓','Descend')}</>:hold('shift','Run','Run')}{hold(' ','Brake','Brake')}</div></>}
 <div className="rsActions">
 <span>{returning?'Compressed time':g.speed.toFixed(1)+' m/s'}　·　{Math.floor(g.time/60)}:{String(Math.floor(g.time%60)).padStart(2,'0')}</span>
 {work>0?<progress max="1.6" value={1.6-work}/>:ready?<button onClick={()=>g.press('e')}><Check/>{step[2]} · E</button>:returning?<button disabled>Wait for clearance</button>:<button onClick={assist}><LocateFixed/>{g.auto?'Stop guidance':'Guide me'} · G</button>}
 {!d.tips?null:returning?<aside>Drag for camera　·　E to confirm</aside>:<aside>WASD move　·　Drag to look　·　{space?'R / Q vertical　·　Space brake':'Shift run'}　·　F face target</aside>}
 </div>
 {tuning&&<div className="rsTune">
 <small>{step[7]?step[7].toUpperCase():space?'SIGNAL LOCK':'MECHANICAL ALIGNMENT'}</small><h2>{Math.round(g.dial)} {step[8]?step[8]:space?'MHz':'°'}</h2>
 <p>Move the dial into the green band using A / D or drag.</p>
 <div className="rsDial"><i style={{left:step[6]-4+'%'}}/><input aria-label="Alignment" type="range" min="0" max="100" value={g.dial} onChange={e=>g.dial=+e.target.value}/></div>
 <button onClick={()=>g.press('e')}>Lock setting · E</button></div>}
 {(paused||outcome)&&<div className="rsCurtain"><div><small>{paused?'PAUSED':won?'MISSION COMPLETE':'MISSION FAILED'}</small>
 <h2>{outcome||(space?'Nightfall':'Sol 47')}</h2>
 <p>{won?(space?'Pacific splashdown confirmed. The recovery vessel has your signal and the flight log is safe.':'The crew has oxygen, water and a working uplink.'):paused&&returning?'Wait for each command to light up. In hard mode, both parachute windows last eight seconds.':paused?'Use guidance to approach each objective. Interact when you are close and moving slowly.':returning?'Release the chutes as soon as the command lights up.':inside?'Prioritise the filter. Use guidance to reach each console.':'Restart and try guidance for a controlled approach.'}</p>
 <p>{Math.floor(g.time)} s elapsed　·　{g.travel.toFixed(0)} m traveled</p>
 {paused&&options(['stats','tips','pad','mission','markers'])}
 {paused&&<p>H toggles instruments{!returning?'　·　L toggles the lamp':''}</p>}
 {paused&&<button onClick={()=>g.press('p')}><Play/>Resume</button>}
 {space&&<button onClick={g.returnDrill}>{returning?'Restart return':'Practice re-entry'}</button>}
 {!space&&<button onClick={g.cabinDrill}>{inside?'Restart habitat':'Practice habitat repairs'}</button>}
 <button onClick={()=>g.reset()}><RefreshCcw/>Restart</button>
 <button onClick={()=>g.reset(!g.hard)}>Restart on {g.hard?'standard':'hard'}</button>
 <button onClick={exit}>Exit mission</button></div></div>}
 </div>
}
