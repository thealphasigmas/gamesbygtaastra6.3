import {forecast} from './climate'
import React from 'react'
import {MapPin,Video,Layers,Activity,ArrowDownToLine,Gauge,Thermometer,Wind} from 'lucide-react'
import {chapters,profile} from './flight'
const num=(x,n=0)=>x.toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n})
export function Flight({s,show,change}){
 const {height,speed,elapsed,pressure,temp,index}=profile(s.step+s.progress)
 let time=t=>String(Math.floor(t)).padStart(2,'0')
 return <div className="flight">
 <div className="siteName"><MapPin size={18}/> Mars　/　Gale Crater <span>Bradbury Landing　·　4.6° S　137.4° E</span></div>
 <section className="chapter"><div className="kicker">Curiosity　/　{time(index+1)} of 10</div>
 <h1>{chapters[index][0]}</h1><p>{chapters[index][4]}</p>
 <div className="chapterActions"><button onClick={()=>show('Timeline')}><Layers/>Stages</button><button onClick={()=>change({cinema:!s.cinema})} className={s.cinema?'active':''}><Video/>{s.cinema?'Cinematic':'Free orbit'}</button></div></section>
 <button className="data" onClick={()=>show('Flight data')} title="How these readings are calculated">
 <div className="dataTitle"><Activity size={16}/> Estimated flight data</div>
 <div className="readings">{[[ArrowDownToLine,'Altitude',height>=1000?num(height/1000,2):num(height,1),height>=1000?'km':'m'],[Gauge,'Speed',num(speed,speed<10?2:0),'m/s'],[Thermometer,'Air temp.',num(index>=8?forecast(s.weather).air:temp),'°C'],[Wind,'Pressure',index>=8?num(forecast(s.weather).pressure):pressure<.1?num(pressure,3):num(pressure,1),'Pa']].map(([Icon,label,val,u])=><div key={label}><span><Icon/>{label}</span><b>{val} <em>{u}</em></b></div>)}</div>
 <div className="stamp">Entry + {time(elapsed/60)}:{time(elapsed%60)}　·　6 Aug 2012</div></button>
 </div>
}
export function Sources(){return <><p>Curiosity landed at Bradbury Landing in Gale Crater on 6 August 2012 UTC. The coordinates identify its destination throughout this replay.</p><p>The reference clock starts at atmospheric entry. Altitude above the landing site and total speed follow NASA’s nominal profile with interpolated values between milestones. Each chapter lasts seven seconds at 1×.</p><p>Air temperature and pressure follow illustrative altitude curves, anchored at −27 °C and 740 Pa. They are not measured weather or spacecraft telemetry. After touchdown, the weather controls use a simulated equinox day with illustrative temperature, sunlight and pressure cycles. Heat-shield temperature is separate.</p><p>Terrain and atmospheric effects are reconstructed. Suspension, mast deployment and vehicle spacing are simplified.</p><a href="https://science.nasa.gov/wp-content/uploads/2024/03/44747_MSL-Landing.pdf#page=29" target="_blank">NASA / JPL landing guide</a></>}
export function DescentChart({p}){
 const now=profile(p)
 return <div className="stripChart"><small>ENTRY + {Math.floor(now.elapsed)} s　 /　 NOMINAL PROFILE</small>
 {['height','speed'].map((key,j)=>{
 const max=profile(0)[key],color=j?'#8ee4ff':'#ffc18b'
 const points=Array.from({length:181},(_,i)=>[2*i,75-70*profile(i/20)[key]/max])
 return <div key={key}><span>{j?'Speed':'Altitude'} <b style={{color}}>{Math.round(now[key]).toLocaleString()} {j?'m/s':'m'}</b></span>
 <svg viewBox="0 0 360 80" role="img" aria-label={(j?'Speed':'Altitude')+' by replay stage'}>
 {[0,1,2,3,4,5,6,7,8,9].map(v=><path key={v} d={'M'+v*40+' 0v75'} stroke="#fff2"/>)}
 <polyline fill="none" stroke={color} strokeWidth="2" points={points.join(' ')}/>
 <path d={'M'+Math.min(p,9)*40+' 0v75'} stroke="#fff" strokeDasharray="3 3"/>
 <circle cx={Math.min(p,9)*40} cy={75-70*now[key]/max} r="4" fill="white"/></svg></div>})}</div>
}
