import {cabinSound} from './seatAudio.js'
import {SeatConsole,Overhead} from './SeatConsole.jsx'
import {useTactile,Switch} from './tactile.jsx'
import {Camera,ArrowRight,Rocket,Volume2,VolumeX} from 'lucide-react'
import React,{useRef,useEffect,useState} from 'react'
import {vehicle,legs,aim,band,seatCommand,approach,fly,retry} from './heavyFlight.js'
import {returnScene} from './returnScene.js'
import './return.css'
const keymap={w:'gas',s:'brake',a:'left',d:'right',arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down'}
const fmt=v=>Math.round(v).toLocaleString('en-US')
const abs=v=>Math.abs(v).toFixed(1)
function Route({index}){
 const list=useRef(null)
 const focus=()=>{const el=list.current,step=el?.children[index];if(step)el.scrollTop=step.offsetTop-el.offsetTop-46}
 useEffect(()=>{if(list.current?.parentElement.open)focus()},[index])
 return <details className="route26" onToggle={e=>{if(e.currentTarget.open)focus()}}>
 <summary>Flight sequence <strong>{String(index+1).padStart(2,'0')} / {legs.length}</strong></summary>
 <div className="leg26" aria-hidden="true">{legs.map(([title],n)=><i key={title} className={n===index?'now':n<index?'past':''}/>)}</div>
 <ol ref={list}>{legs.map(([title],n)=><li key={title} aria-current={n===index?'step':undefined}><span>{String(n+1).padStart(2,'0')}</span>{title}</li>)}</ol>
 </details>
}
export function ReturnDeck({exit,hop}){
 const fx=useRef(),[g]=useState(vehicle),host=useRef(null),[keys]=useState({}),[,draw]=useState(0)
 const refresh=()=>draw(n=>n+1)
 const set=(key,value)=>{g[key]=value;refresh()}
 const clear=()=>Object.keys(keys).forEach(k=>keys[k]=false)
 const activate=()=>{
  if(!g.audio)return
  try{fx.current??=cabinSound();fx.current?.tap()}catch{g.audio=false}
 }
 const switchSeat=()=>{if(!g.seated)activate();clear();g.armed=false;set('seated',!g.seated)}
 const press=()=>{clear();seatCommand(g);refresh()}
 const recover=()=>{const {seated,audio,dim}=g;clear();retry(g);Object.assign(g,{seated,audio,dim});refresh()}
 const hold=(k,v)=>{keys[k]=v;if(v)g.assist=false;refresh()}
 useEffect(()=>{
  const rig=returnScene(host.current,g)
  let last=performance.now(),frame,update=0
  function loop(now){
   const dt=Math.max(0,Math.min(.24,(now-last)/1000));last=now
   if(!g.paused||g.seated!==g.drawSeat||g.cam!==g.drawCam){
    g.drawSeat=g.seated;g.drawCam=g.cam
    for(let t=dt;t>0;t-=.016)fly(g,Math.min(t,.016),keys)
    rig.draw(dt)
    if(now-update>70){refresh();update=now}
   }
   fx.current?.update(g)
   frame=requestAnimationFrame(loop)
  }
  const down=e=>{
   if(e.target.type==='text'||e.target.tagName==='BUTTON'&&e.code==='Space'&&e.target.matches(':focus-visible'))return
   if(e.code==="KeyC"&&!e.repeat){switchSeat();return}
   const k=keymap[e.key.toLowerCase()]
   if(k&&!g.ready&&!g.count&&!g.paused){e.preventDefault();hold(k,true)}
   if(e.code==='Space'&&!e.repeat){e.preventDefault();press()}
   if(e.code==='KeyP'&&!e.repeat)set('paused',!g.paused)
  }
  const up=e=>{keys[keymap[e.key.toLowerCase()]]=false}
  const blur=()=>{clear();if(g.i>0&&g.i<16||g.count)set('paused',true)}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur)
  frame=requestAnimationFrame(loop)
  return ()=>{cancelAnimationFrame(frame);rig.dispose();fx.current?.close();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur)}
 },[])
 const {i}=g,[title,dur,,,power,,action,guide]=legs[i],{pitch,yaw,f}=aim(g),{low,high}=band(g)
 const start=i===0&&!g.count,done=i===16,coast=i===8,steer=[1,3,5,6,8,9,13].includes(i)
 const canFly=!g.ready&&!g.bad&&!g.paused&&!g.count
 const err=pitch-g.pitch,turn=yaw-g.yaw
 const trim=power&&(g.speed<low||g.speed>high)?((g.speed<low)!==(i===9)?'Increase':'Reduce')+' throttle':Math.abs(err)>3?(err>0?'Pitch up':'Pitch down')+' '+abs(err)+'°':Math.abs(turn)>3?(turn>0?'Steer right':'Steer left')+' '+abs(turn)+'°':'On course'
 const panel=(s,v)=><div><small>{s}</small><strong>{v}</strong></div>
 const key=(k,s,label)=><button aria-label={label} disabled={!canFly||!steer} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);hold(k,true)}} onLostPointerCapture={()=>hold(k,false)} onPointerUp={()=>hold(k,false)} onPointerCancel={()=>hold(k,false)}>{s}</button>
 const reset=()=>{clear();g.dim=false;Object.assign(g,vehicle(),{name:g.name,paint:g.paint,reserve:g.reserve,save:null});refresh()}
 const throttle=<label className="rtLever">Throttle <input aria-label="Throttle" type="range" min="0" max="100" value={Math.round(g.power)} disabled={!start&&(!canFly||!power)} onChange={e=>{if(!start)g.assist=false;set('power',+e.target.value)}}/><b>{Math.round(g.power)}%</b></label>
 const assist=<Switch on={g.assist} change={()=>{clear();set('assist',!g.assist)}}/>
 const ui=useTactile(i+'-'+g.ready+'-'+g.paused)
 const [voice,sound]=useState(false)
 const call=g.count?String(Math.ceil(g.count)):g.bad|| (g.ready&&!start&&!done?action:done?'Splashdown confirmed. Welcome home.':title+'. '+guide)
 useEffect(()=>{
  if(!voice||!window.speechSynthesis||g.paused)return
  const line=new SpeechSynthesisUtterance(call)
  line.lang='en-US';line.rate=1.08
  window.speechSynthesis.speak(line)
  return ()=>window.speechSynthesis.cancel()
 },[voice,call,g.paused])
 return <div className={'rtLab'+(g.seated?' seated':'')+(g.dim?' dimCab':'')} ref={ui} onClickCapture={e=>{if(g.seated&&e.target.closest("button"))activate()}}>
 <div className="rtView" ref={host}>
 {g.seated&&<Overhead g={g} press={press}/>}
 {g.seated&&<div className={'seatWindow'+(i===13&&f>.07&&f<.91?' hotGlass':'')}/>}
 <div className="rtHead"><div><small>ARES　/　RETURN FLIGHT</small><h2>Mars → Earth</h2></div><div>
 {g.seated&&<button aria-label="Cabin sound" aria-pressed={g.audio} onClick={()=>{set('audio',!g.audio);if(g.audio)activate()}}>{g.audio?<Volume2 size={16}/>:<VolumeX size={16}/>}</button>}
 <button className="seatEnter" aria-pressed={g.seated} title="Toggle cockpit (C)" onClick={switchSeat}>{g.seated?'Exterior':'Cockpit'}</button>
 {!g.seated&&<>{'speechSynthesis' in window&&<button aria-label="Mission voice" aria-pressed={voice} onClick={()=>sound(!voice)}>{voice?<Volume2 size={16}/>:<VolumeX size={16}/>}</button>}<button aria-label={'Camera '+(g.cam+1)} onClick={()=>set('cam',(g.cam+1)%4)}><Camera size={16}/>{g.cam+1}</button>
 {!start&&!done&&<button onClick={()=>set('paused',!g.paused)}>{g.paused?'Resume':'Pause'}</button>}
 </>}
 <button onClick={exit}>Exit</button></div></div>
 {g.count>0&&<div className="rtCount">T − {Math.ceil(g.count)}</div>}
 {g.seated?<div className="seatTip">{g.paused?<button onClick={reset}>Restart mission</button>:start?'Drag to look around · Double-click to centre':g.practice?'EARTH APPROACH  /  PRACTICE':''}</div>:<div className="rtFoot"><span>{start?'Drag to orbit  ·  Scroll to zoom':g.count?'LAUNCH SEQUENCE':done?'PACIFIC OCEAN':coast?'TRANSFER DAY '+fmt(g.day)+' / 259':i===5?'MARS ORBIT　'+fmt(f*360)+'°':i>=13?'EARTH　/　DESCENT':'MISSION　'+String(i).padStart(2,'0')+' / 15'}</span>
 <span>{i>=14?'Chutes deployed':i>=13?'Shield forward':i>=11?'Capsule free':i>=8?'Service module':i>=5?'Upper stage':i>=3?'Core stage':'Twin boosters'}</span></div>}
 </div>
 {g.seated?<SeatConsole {...{g,voice,sound,set,clear,press,reset,recover,steer,controls:key,throttle,trim}}/>:<div className="rtConsole">
 <Route index={i}/>
 {start?<><small>VEHICLE ASSEMBLY　/　01</small><h1 data-arrive>Heavy lift</h1>
 <p>Fly a crew capsule home from Mars. This fictional heavy launcher uses liquid boosters, an orbital stage and a shielded capsule.</p>
 <label>Call sign<input type="text" maxLength="14" value={g.name} onChange={e=>set('name',e.target.value)}/></label>
 <div className="rtRow"><span>Livery</span>{['Copper','Teal','Gold'].map((n,j)=><button key={n} aria-pressed={g.paint===j} onClick={()=>set('paint',j)}>{n}</button>)}</div>
 <div className="rtRow"><span>Fuel load</span>{[false,true].map(v=><button key={String(v)} aria-pressed={g.reserve===v} onClick={()=>set('reserve',v)}>{v?'Full · 100%':'Light · 92%'}</button>)}</div>
 {assist}{throttle}
 <p>{guide} Assist handles steering and power. You operate every stage.</p>
 <button data-arrive className="rtGo" disabled={g.power<90} onClick={press}>{g.power<90?'Increase throttle to 90%':action}{g.power>=90&&<Rocket size={17}/>}</button>
 <div className="seatShortcuts"><button onClick={switchSeat}>Enter cockpit</button><button onClick={()=>{approach(g);activate();refresh()}}>Practice Earth approach</button></div>
 <button className="rtAlt" onClick={hop}>Open original 75 m test workshop</button>
 <small>SIMULATED FLIGHT · COMPRESSED TIME</small></>:<>
 <div className="rtRow"><small>{done?'RECOVERY':g.paused?'PAUSED':g.bad?'CHECKPOINT':g.ready?'GUIDED HOLD':g.count?'IGNITION SEQUENCE':'FLIGHT DIRECTOR'}</small>
 {!done&&<button disabled={!!g.count} onClick={()=>set('rate',g.rate===1?2:g.rate===2?4:1)}>{g.rate}× time</button>}</div>
 <h1 data-arrive aria-live="polite">{title}</h1>
 <div className="rtLine"><i style={{transform:'scaleX('+(done?1:i===0?0:(Math.max(0,i-1)+f)/15)+')'}}/></div>
 <div data-arrive className="rtGrid">
 {panel(coast?'Sun-relative':i<8?'Mars-relative':'Earth-relative',g.speed.toFixed(g.speed<10?1:0)+' m/s')}
 {panel(coast?'Earth range':'Altitude',g.h<1?fmt(g.h*1000)+' m':(coast&&g.h>1000000?(g.h/1e6).toFixed(1)+'M':fmt(g.h))+' km')}
 {panel(i>=11?'Heat shield':'Fuel left',i>=11?i===11?'Exposed':i===12&&!g.ready?'Turning':i>=14?'Spent':'Forward':g.fuel.toFixed(1)+'%')}
 </div>
 {done?<><p>Welcome home, Commander {g.name}. Your crew splashed down at 7.2 m/s {g.practice?'in approach practice.':'after the 259-day crossing.'}</p>
 <div data-arrive className="rtGrid">{panel('In corridor',fmt(100*g.score/Math.max(.01,g.total))+'%')}{panel('Drift',abs(g.drift)+' km')}{panel('Fuel at release',g.fuel.toFixed(1)+'%')}</div>
 <button data-arrive className="rtGo" onClick={reset}>Return to assembly</button></>:g.paused?<><p>Flight held. Resume here or return to the launch complex.</p><button data-arrive className="rtGo" onClick={()=>set('paused',false)}>Resume flight</button><button onClick={reset}>Restart mission</button></>:g.bad?<><p>{g.bad}</p><button data-arrive className="rtGo" onClick={()=>{clear();retry(g);refresh()}}>Retry this phase with assist</button></>:<>
 <p>{g.count?'Engines armed. Watch the speed corridor after liftoff.':g.ready?'Ready for '+action.toLowerCase()+'.':guide}</p>
 {g.ready?<><small>MISSION CLOCK HELD　/　SPACE TO ACT</small>
 <button data-arrive className="rtGo" onClick={press}>{action} <ArrowRight size={17}/></button>
 <p>{i===11?'The heat shield is passive. Rotate the capsule so the shield faces the airflow.':i===9?'Correction complete. Switch off the service engine.':i===1?'Shut down the side engines before releasing them.':i===13?'Entry speed is safe for the drogue parachutes.':i===14?'Deploy all three main parachutes for ocean landing.':'Flight resumes when the next manoeuvre begins.'}</p></>:!g.count?<><div data-arrive className="rtCue">
 <b>{steer?trim:i===12?'Shield turning':i>=14?'Canopies stable':'Holding attitude'}</b>
 <span>{power?'Speed '+fmt(low)+'–'+fmt(high)+' m/s  ·  Aim '+power+'% thrust':i===13?'Deploy below 160 m/s':i===14?'Mains below 60 m/s':i===15?'Splashdown at 7.2 m/s':'Engines off · conserve fuel'}</span></div>
 {!!power&&high>low&&<div className="speed26" role="img" aria-label={g.speed<low?'Below target speed':g.speed>high?'Above target speed':'Within target speed'}><i style={{left:Math.min(100,Math.max(0,(1+(g.speed-low)/(high-low))*100/3))+'%'}}/></div>}
 {steer&&<><div className="rtRow"><span>Pitch {Math.round(g.pitch)}° → {Math.round(pitch)}°</span><span>Yaw {Math.round(g.yaw)}° → {Math.round(yaw)}°</span></div>
 {!!power&&throttle}
 <div className="rtKeys">{key('left','←','Steer left')}{key('up','↑','Pitch up')}{key('down','↓','Pitch down')}{key('right','→','Steer right')}{!!power&&<>{key('brake','−','Less throttle')}{key('gas','+','More throttle')}</>}</div>
 {assist}<small>ARROWS　STEER　 {power?'W / S　POWER　':''}P　PAUSE</small></>}
 <div className="rtRow"><span>Next · {action}</span><span>{Math.ceil((dur-g.t)/g.rate)} s</span></div></>:null}
 </>}
 </>}
 </div>}</div>
}
