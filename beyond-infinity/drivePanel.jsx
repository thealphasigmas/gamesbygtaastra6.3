import {CorePanel} from './CorePanel.jsx'
import {Survey} from './roverPanel'
import React from 'react'
import {ChevronLeft,ChevronRight,ChevronUp,ChevronDown,Camera,RotateCcw,Square,Volume2,VolumeX} from 'lucide-react'
import {initialDrive} from './drive'
export function DrivePanel({s,change,sound,audioToggle,exit}){
 const d=s.drive
 const key=(k,I,label)=><button title={label} aria-label={label} className={d.keys[k]?'held':''} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);d.keys[k]=true}} onLostPointerCapture={()=>d.keys[k]=false} onPointerCancel={()=>d.keys[k]=false} onPointerUp={()=>d.keys[k]=false}><I/></button>
 const pad=(keys,name,center)=><div className="pad"><small>{name}</small>{key(keys[0],ChevronUp,name+' up')}{key(keys[1],ChevronLeft,name+' left')}{center}{key(keys[2],ChevronRight,name+' right')}{key(keys[3],ChevronDown,name+' down')}</div>
 return <div className="pilot">
 <div className="driveTitle"><div className="kicker">{d.percy?'Jezero':'Gale'} Crater · Mars</div><h2>{d.percy?'Perseverance':'Curiosity'}</h2><p>{d.limit?'Survey boundary · reverse or turn':'Simulated field expedition'}</p></div>
 {d.percy?<CorePanel d={d}/>:<Survey d={d}/>}
 <div className="driveButtons"><button onClick={audioToggle} title="Rover audio">{sound?<Volume2/>:<VolumeX/>}</button><button title="Reset rover" onClick={()=>change({drive:{...initialDrive(),percy:d.percy}})}><RotateCcw/></button><button onClick={exit}>Exit drive</button></div>
 <div className="dashboard">
 {pad('wads','Drive',<button onClick={()=>{d.keys={};d.speed=0;if(d.mode==="nav")d.mode="idle"}} title="Brake"><Square/></button>)}
 <div className="instruments">
 <div className="driveStats"><div>Speed<b>{Math.abs(d.speed*100*(1-d.slip)).toFixed(1)} cm/s</b></div><div>Distance<b>{d.total.toFixed(1)} m</b></div><div>Heading<b>{((-d.heading*180/Math.PI%360+360)%360).toFixed(0)}°</b></div></div>
 <div className="switches"><button onClick={()=>{d.view=(d.view+1)%3;d.yaw=d.view?0:.59;d.pitch=d.view===1?.24:.32}}><Camera/>{['Chase','Mast','Overhead'][d.view]}</button><button onClick={()=>d.rate=d.rate===40?1:d.rate===1?10:40}>{d.rate}× time</button>{d.view===1&&<button title="Mast magnification" className="mastZoom" onClick={()=>d.optics=d.optics<2?2:d.optics<4?4:d.optics<6?6:1}>{+d.optics.toFixed(1)}× lens</button>}</div>
 <span>WASD to drive · Drag to look · Scroll to zoom · Space to brake</span></div>
 {pad('ijlk','Camera',<button title="Centre view" onClick={()=>{d.pitch=.32;d.yaw=0;d.zoom=9.5;d.optics=1}}><RotateCcw/></button>)}
 </div></div>
}
