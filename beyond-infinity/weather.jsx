import React,{useState} from 'react'
import {Sun,Wind,SlidersHorizontal,X,Moon} from 'lucide-react'
import {fair,forecast} from './climate'
import './weather.css'
export function Weather({s,change}){
 const [open,toggle]=useState(false),w=s.weather,f=forecast(w),Icon=f.elevation>0?Sun:Moon
 const set=p=>change({weather:{...w,...p}})
 const time=[Math.floor(w.hour),Math.round(w.hour%1*60)].map(n=>String(n).padStart(2,'0')).join(':')
 const slider=(name,id,value,max,step=1)=><label>{name}<b>{value}</b><input aria-label={name} type="range" min="0" max={max} step={step} value={w[id]} onChange={e=>set({[id]:+e.target.value})}/></label>
 return <section className={'wx '+(s.driving?'driving':'landed')}>
 <button className="wxToggle" aria-expanded={open} onClick={()=>toggle(!open)}><Icon size={17}/> Weather <span>{Math.round(f.air)}°C</span><Wind size={15}/>{w.wind} m/s {open?<X size={16}/>:<SlidersHorizontal size={15}/>}</button>
 {open&&<div className="forecast">
 <div className="wxTag">GALE CRATER · SIMULATED</div>
 <div className="wxReadings">{[['Air',Math.round(f.air)+' °C'],['Soil',Math.round(f.soil)+' °C'],['Pressure',Math.round(f.pressure)+' Pa'],['Sun altitude',Math.round(f.elevation)+'°'],['Azimuth',Math.round(f.azimuth)+'°'],['Sunlight',f.flux+' W/m²']].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 <div className="presets">{[['Clear',fair],['Sunset',{hour:17.6,wind:3,dust:20}],['Dust storm',{hour:13,wind:26,dust:92}],['Night',{hour:23,wind:2,dust:4}]].map(([k,p])=><button key={k} onClick={()=>set(p)}>{k}</button>)}</div>
 {slider('Local solar time','hour',time,23.9,.1)}
 {slider('Wind speed','wind',w.wind+' m/s',35)}
 {slider('Wind from','bearing',w.bearing+'° '+['N','NE','E','SE','S','SW','W','NW','N'][Math.round(w.bearing/45)],360,5)}
 {slider('Airborne dust','dust',w.dust+'%',100)}
 <button aria-pressed={!!w.whirl} className="face" onClick={()=>set({whirl:!w.whirl})}>{w.whirl?'Hide dust devil':'Show dust devil'}</button>
 {s.driving&&<button className="face"  disabled={f.elevation<0} onClick={()=>{Object.assign(s.drive,{view:1,yaw:Math.atan2(f.sun.x,f.sun.z)-s.drive.heading,pitch:-Math.asin(f.sun.y)});toggle(false)}}>{f.elevation<0?'Sun below horizon':'Point mast at Sun'}</button>}
 </div>}
 </section>
}
