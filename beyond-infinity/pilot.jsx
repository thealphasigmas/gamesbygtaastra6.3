import React from 'react'
import {Camera,Power,Play,Pause,RotateCcw,ArrowLeft,ArrowRight,ArrowUp,ArrowDown,Minus,Plus,LocateFixed} from 'lucide-react'
import {hoverSetting} from './pilot.js'
import {lessons,rewindSeconds,marker} from './landingSchool.js'
import './pilot.css'
import './school26.css'

// The touchdown check in stepSchool compares speed magnitude with the lesson limit.
// Keep the limit at the centre of the scale even when changing difficulty.
function VerticalRate({vy,limit,low}){
 const ratio=Math.abs(vy)/limit,over=ratio>1
 const state=over?(low?'brake':'fast'):'safe'
 return <div className={'lsVertical '+state}>
  <small>Vertical</small>{vy.toFixed(2)}<em>m/s</em>
  <div className="lsTrack" role="img" aria-label={`Vertical speed ${Math.abs(vy).toFixed(2)} metres per second, ${over?'above':'within'} touchdown limit of ${limit}`}>
   <i style={{left:Math.min(100,ratio*50)+'%'}}/>
  </div>
  <span>{over&&low&&vy<0?'Brake':'Limit'} {limit} m/s</span>
 </div>
}
export function Panel({game:g,exit}){
 const {mode,view,y,x,z,vx,vy,vz,fuel,power,fault,challenge,throttle,auto}=g
 const live=mode==='flying',ready=mode==='ready',done=['failed','landed'].includes(mode)
 const [name,world,guide]=lessons[g.lesson],easy=g.level===0
 const undo=rewindSeconds[g.level]>0&&g.past.length>0&&<button onClick={()=>g.rewind()} title="Rewind · Backspace"><RotateCcw/> {Math.min(Math.ceil(g.time),rewindSeconds[g.level])}s</button>
 const controls=easy?'Hold Space or Descend to land. Release to hover. Shift to rise.':'R / F adjust power. Hold Space to brake and hover.'
 const drift=Math.hypot(vx,vz),dist=Math.hypot(x,z)
 const key=(name,symbol,desc)=><button disabled={done} className={g.keys[name]?'pressed':''} title={desc} aria-label={desc} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.press(name,true)}} onLostPointerCapture={()=>g.press(name,false)} onPointerCancel={()=>g.press(name,false)} onPointerUp={()=>g.press(name,false)}>{symbol}</button>
 const dial=(name,value,units,warn)=><div className={warn?'warn':''}><small>{name}</small>{value}<em>{units}</em></div>
 const coord=v=>Math.max(-41,Math.min(41,v*4))+'%'
 return <div className="p5 school26">
 <div className="p5top">
 <div><small>LANDING SCHOOL　 /　{world}</small><strong>{name}</strong></div>
 <div className="p5switch">
 <button onClick={()=>g.view=(view+1)%3} title="Camera · C"><Camera/>{['Chase','Cockpit','Overhead'][view]}</button>
 <button onClick={()=>g.reset()} title="Reset landing" aria-label="Reset landing"><RotateCcw/></button>
 <button onClick={exit}><Power/>Exit</button>
 </div></div>
 {ready?<section className="schoolCard">
 <small>Training flight　{String(g.lesson+1).padStart(2,'0')} / 10</small>
 <select aria-label="Training flight" value={g.lesson} onChange={e=>{g.reset(Number(e.target.value));e.target.blur()}}>
 {lessons.map(([title,place],i)=><option key={title} value={i}>{String(i+1).padStart(2,'0')}　{place} · {title}</option>)}
 </select>
 <p>{guide}</p>
 <div className="lsLimits" aria-label="Touchdown limits">
  <span>Vertical<b>≤ {g.vertical} m/s</b></span>
  <span>Drift<b>≤ {g.side} m/s</b></span>
  <span>Radius<b>{g.radius} m</b></span>
 </div>
 <div className="p5pick">{['Easy','Normal','Expert'].map((n,i)=><button key={n} aria-pressed={g.level===i} className={g.level===i?'chosen':''} onClick={()=>g.reset(g.lesson,i)}>{n}</button>)}</div>
 <p>{easy?'Auto-centre and soft braking. ':g.level===1?'Drift damping. ':'No assists or rewind. '}{controls} Steer with WASD or the stick.</p>
 <div className="p5line"><button className="p5go" onClick={()=>g.pause()}><Play/>Start flight</button>
 {g.level!==2&&<button onClick={()=>g.assist()}><LocateFixed/>Watch demo</button>}</div>
 </section>:<>
 <div className="p5read">
 {dial('Altitude',y.toFixed(1),'m')}
 <VerticalRate vy={vy} limit={g.vertical} low={y<8&&!done}/>
 {dial('Drift',drift.toFixed(2),'m/s',drift>g.side&&y<8)}
 {dial('Offset',dist.toFixed(1),'m',dist>g.radius&&y<8)}
 {dial('Fuel',fuel.toFixed(1),'kg',fuel<6)}
 </div>
 <div className="p5nav">
 <small>Pad relative</small>
 <div className="p5radar"><span style={{left:'calc(50% + '+coord(-x)+')',top:'calc(50% + '+coord(-z)+')'}}/></div>
 <b>{Math.abs(x).toFixed(1)} {x>0?'W':'E'} · {Math.abs(z).toFixed(1)} {z>0?'N':'S'}</b>
 </div>
 {live&&<div className={'p5alert '+(fault||!fuel||y<8&&vy<-g.vertical?'warn':'')}>{!fuel?'Fuel depleted':y<8&&vy<-g.vertical?auto?'Auto braking':easy?'Release to hover':'Hold Space to brake':fault?'Thrust limited to 72%':auto?'Autopilot':easy?g.keys[' ']?'Descending':'Hold Space / Descend':Math.round(g.throttle*100)+'% thrust'}　·　T+{g.time.toFixed(1)} s</div>}
 {view===1&&<div className="p5sight">＋</div>}
 {done&&<div className="p5result"><small>{mode==='landed'?'TOUCHDOWN  /  '+g.score+' POINTS':'ATTEMPT ENDED'}</small>
 <strong>{g.reason}</strong><div>{g.time.toFixed(1)} s flight　·　{dist.toFixed(2)} m from centre</div>
 <div className="p5line">{undo}<button onClick={()=>g.reset()}>Retry</button><button className="p5go" onClick={()=>g.reset((g.lesson+1)%lessons.length)}>Next flight</button></div></div>}
 {!done&&<div className="p5foot">
 {easy?<div className="p5thrust"><small>Altitude control</small><div>{key(' ','Descend','Descend · Space')}{key('shift','Rise','Rise · Shift')}</div></div>:<div className="p5thrust">
 <small>Throttle　{Math.round((done?power:throttle)*100)}%</small>
 <div className="p5bar"><span style={{width:(done?power:throttle)*100+'%'}}/><i style={{left:hoverSetting(g)*100+'%'}}/></div>
 <div>{key('f',<Minus/>,'Decrease thrust · F')}{key('r',<Plus/>,'Increase thrust · R')}</div>
 <small>F / R　·　{Math.round(hoverSetting(g)*100)}% hover</small>
 </div>}
 <div className="p5center">
 <div className="p5line">
 {undo}
 {g.level!==2&&<button className={auto?'chosen':''} title="Toggle guidance · G" onClick={()=>g.assist()}><LocateFixed/>{auto?'Take control':'Auto'}</button>}
 <button disabled={done} className="p5go" onClick={()=>g.pause()}>{live?<Pause/>:<Play/>}{live?'Pause':ready?'Begin descent':'Resume'}</button>
 </div>
 <div className="p5help"><span style={{color:'#'+marker(g).color.toString(16)}}>◎ Projected path</span>　·　Target {g.radius} m　·　Vertical ≤ {g.vertical} m/s　·　Drift ≤ {g.side} m/s</div>
 <div className="p5keys">WASD steer　·　{controls}</div>
 </div>
 <div className="p5pad">
 {key('w',<ArrowUp/>,'Forward · W')}{key('a',<ArrowLeft/>,'Left · A')}{easy?<span/>:key(' ','Hold','Stabilize · Space')}{key('d',<ArrowRight/>,'Right · D')}{key('s',<ArrowDown/>,'Back · S')}
 </div>
 </div>}</>}</div>
}
