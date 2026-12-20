import React,{useRef,useEffect} from 'react'
import {needsArm,legs,aim,band} from './heavyFlight.js'
import {createSpring} from './motionCore.js'
import './seat.css'

function Toggle({name,on,tap,wait=false,lock=false}){
 const pin=useRef(null),prev=useRef(on)
 useEffect(()=>{
  if(prev.current!==on&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const spring=createSpring(prev.current?1:0,'settle')
   spring.setTarget(on?1:0)
   pin.current.animate(Array.from({length:32},()=>({transform:'rotateX('+(spring.step()*90-45)+'deg)'})),{duration:440})
  }
  prev.current=on
 },[on])
 return <button className={'seatFlip'+(wait?' required':'')} aria-pressed={on} disabled={lock} onClick={tap}>
  <span>{name}</span><i><em ref={pin}/></i><b>{on?'ON':'OFF'}</b>
 </button>
}
function Horizon({g}){
 const {pitch,yaw}=aim(g)
 return <svg className="seatBall" viewBox="0 0 150 108" aria-label="Attitude indicator">
 <defs><clipPath id="attitudeCircle"><circle cx="75" cy="54" r="46"/></clipPath></defs>
 <g clipPath="url(#attitudeCircle)">
 <g transform={'rotate('+(-g.yaw)+' 75 54) translate(0 '+(g.pitch-pitch)*1.5+')'}>
 <path d="M0 -40H150V54H0Z" fill="#16477c"/><path d="M0 54H150V160H0Z" fill="#68412b"/>
 <path d="M15 54H135" stroke="#fff"/>
 {[-3,-2,-1,1,2,3].map(n=><path key={n} d={'M'+(n%2?65:56)+' '+(54+n*11)+'h'+(n%2?20:38)} stroke="#c0d6ea" strokeWidth="1"/>)}
 </g></g>
 <circle cx="75" cy="54" r="46" stroke="#738295" fill="none"/>
 <path d="M22 54H60L65 59M128 54H90L85 59M70 54H80M72 10L75 16L78 10" stroke="#ffce67" fill="none" strokeWidth="3"/>
 <circle cx={75+Math.max(-40,Math.min(40,(yaw-g.yaw)*2))} cy={54+Math.max(-40,Math.min(40,(g.pitch-pitch)*1.5))} r="5" fill="none" stroke="#6ff5ed"/>
 </svg>
}
export function SeatConsole({g,voice,sound,set,clear,press,reset,recover,steer,controls,throttle,trim}){
 const i=g.i,[title,duration,,,power,,action]=legs[i],{pitch,yaw,f}=aim(g),{low,high}=band(g)
 const need=g.ready&&needsArm(i),safe=need&&!g.armed,done=i===16,live=!g.count&&!g.ready&&!g.bad&&!g.paused
 const msg=g.paused?'Flight held':g.bad?g.bad:g.count?'Ignition sequence':done?'Recovery team inbound':!i&&g.power<90?'Increase launch power to 90%':safe?'Set ARM to ON, then '+action.toLowerCase():g.ready?action:steer?trim:i===12?'Heat shield rotating':i===15?'Splashdown in progress':'Canopy stable'
 const alt=i===8&&g.h>1000000?(g.h/1e6).toFixed(1)+'M km':g.h<1?Math.round(g.h*1000)+' m':Math.round(g.h).toLocaleString('en-US')+' km'
 const actionName=g.paused?'Resume':g.bad?'Retry phase':done?'Assembly':g.count?'T − '+Math.ceil(g.count):g.ready?action:Math.ceil((duration-g.t)/g.rate)+'s · '+action
 const toggle=(key)=>()=>{clear();set(key,!g[key])}
 const activated=()=>g.paused?set('paused',false):g.bad?recover():done?reset():press()
 return <div className="seatPanel">
 <div className="seatLip"><b>ARUNA　 /　 {g.practice?'APPROACH TRAINER':'COMMAND MODULE'}</b><span>{g.name}　·　{title}</span><b>{String(i).padStart(2,'0')} / 16</b></div>
 <div className="seatScreens">
 <div className="seatGlass seatData"><small>{i===8?'TRANSIT　·　SOLAR':i<8?'FLIGHT　·　MARS':'FLIGHT　·　EARTH'}</small>
 <div><span>Speed</span><b>{g.speed.toFixed(g.speed<10?1:0)} m/s</b></div>
 <div><span>{i===8?'Range':'Altitude'}</span><b>{alt}</b></div>
 <div><span>{i>=11?'Shield':'Propellant'}</span><b>{i>=11?i===11?'EXPOSED':i===12&&!g.ready?'ALIGN':i>=14?'SPENT':'FWD':(i===0&&!g.reserve?92:g.fuel).toFixed(1)+'%'}</b></div>
 <div className="seatFuel"><i style={{transform:'scaleX('+(i>=11?0:i===0&&!g.reserve?.92:g.fuel/100)+')'}}/></div>
 </div>
 <div className="seatGlass seatAtt"><Horizon g={g}/><div><small>ATTITUDE</small>
 <span>Pitch　{Math.round(g.pitch)}° → {Math.round(pitch)}°</span><span>Yaw　{Math.round(g.yaw)}° → {Math.round(yaw)}°</span><b>{g.assist?'AUTO':'MANUAL'}</b></div></div>
 <div className="seatGlass seatPlan"><small>{g.practice?'PRACTICE · ':''}{i===8?'DAY '+Math.round(g.day)+' / 259':g.ready?'MISSION HOLD':'FLIGHT DIRECTOR'}</small>
 <strong aria-live="polite">{msg}</strong>
 <span>{done?'Pacific Ocean · '+Math.abs(g.drift).toFixed(1)+' km drift':!i?'Launch power 90–100%':live&&power?Math.round(low)+'–'+Math.round(high)+' m/s · '+power+'% thrust':g.ready?'Awaiting command':i===13?'Hold entry corridor to 150 m/s':legs[i][7]}</span>
 </div></div>
 <div className="seatBay">
 <div className="seatSwitches">
 <Toggle name="Assist" on={g.assist} tap={toggle('assist')}/>
 <Toggle name="Light" on={!g.dim} tap={toggle('dim')}/>
 {'speechSynthesis' in window&&<Toggle name="Radio" on={voice} tap={()=>sound(!voice)}/>}
 <Toggle name="Arm" on={g.armed} tap={toggle('armed')} wait={safe} lock={!need||g.paused||!!g.bad}/>
 </div>
 <div className="seatStick">{throttle}
 <div className="rtKeys">{controls('left','←','Steer left')}{controls('up','↑','Pitch up')}{controls('down','↓','Pitch down')}{controls('right','→','Steer right')}</div></div>
 <div className="seatExec"><div><button onClick={()=>set('rate',g.rate===1?2:g.rate===2?4:1)}>{g.rate}× time</button><button onClick={()=>set('paused',!g.paused)} disabled={done}>{g.paused?'Resume':'Pause'}</button></div>
 <button className="seatAction" disabled={!g.bad&&!g.paused&&!done&&(!g.ready||safe||!i&&g.power<90)} onClick={activated}>{actionName}</button></div>
 </div>
 </div>
}

export function Overhead({g,press}){
 const index=[0,1,2,1,2,0,1,2,0,1,2,3,3,4,4][g.i]
 const ready=g.ready&&!g.bad&&!g.paused&&!g.count&&(!needsArm(g.i)||g.armed)&&(g.i||g.power>=90)
 return <div className="overhead">{['Ignition','Cutoff','Separate','Entry','Chutes'].map((s,j)=>
  <button key={s} title={index===j?legs[g.i][6]:s+' locked'} disabled={!ready||index!==j} onClick={press}><i/>{s}</button>)}</div>
}
