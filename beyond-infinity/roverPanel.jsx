import React,{useState} from 'react'
import {BatteryCharging,ChevronDown,ChevronUp,Navigation2,Radio,Check,FlaskConical} from 'lucide-react'
import {guidance,operate,stops} from './roverScience'
import './rover.css'
export function Survey({d}){
 const [open,setOpen]=useState(true)
 const {target,range,aligned,delta}=guidance(d)
 const {mode,site,battery,timer}=d
 const driving=mode==='nav',sending=mode==='send',drilling=mode==='drill',sample=mode==='sample'
 const working=drilling||sending,ready=aligned&&Math.abs(d.speed)<.001
 const eta=Math.max(0,Math.ceil((d.packets[d.delivered]-d.clock)/d.rate))
 const completed=site===stops.length
 const title=completed?'Survey complete':sample||sending?'Sample analysis':target.name
 const action=d.charging?'Charging…':sending?'Transmitting…':sample?'Relay to Earth':drilling?'Drilling…':driving?'Stop AutoNav':ready?battery<8?'Charging…':'Drill sample':'AutoNav to site'
 const Icon=sample||sending?Radio:drilling||ready?FlaskConical:Navigation2
 return <>
 {open&&d.marker&&target&&<div className="surveyMarker" style={{left:d.marker[0]+'%',top:d.marker[1]+'%'}}>{range.toFixed(1)} m<ChevronDown/></div>}
 <div className={'survey'+(open?' expanded':'')}>
 <button className="surveyFold" aria-expanded={open} onClick={()=>setOpen(!open)}><span>Field science · {site}/{stops.length}</span>{open?<ChevronUp/>:<ChevronDown/>}</button>
 {open&&<>
 <div className="surveyTitle">{title}</div>
 {completed?<p>All four rock analyses transmitted.</p>:sample||sending?<p>{target.result}</p>:<>
 <div className="surveyLine"><Navigation2 style={{transform:'rotate('+(-delta)+'rad)'}}/>{range.toFixed(1)} m <span>{aligned?'Within reach':range<=1.84?'Reverse':Math.abs(delta)<.07?'Straight ahead':(delta>0?'Left ':'Right ')+Math.round(Math.abs(delta)*180/Math.PI)+'°'}</span></div>
 <p>{drilling?'Arm deployed · collecting powder':ready?'Drill aligned with outcrop':driving?'Steer or brake to take control':'Face the rock and stop 1.9–2.8 m away.'}</p>
 </>}
 {working&&<progress value={timer} max={drilling?5:2.5}/>}
 {!completed&&<button className="surveyAction" disabled={working||d.charging||ready&&battery<8&&!sample} onClick={()=>operate(d)}><Icon/>{action}</button>}
 {site>0&&<div className="surveyRadio">{eta>0?<><Radio/>Signal in flight · {eta}s at {d.rate}×</>:<><Check/>Earth received · {d.delivered}/{stops.length}</>}</div>}
 {site>0&&<details><summary>Science log · {site}</summary>{stops.slice(0,site).map(item=><p key={item.name}><strong>{item.name}</strong><br/>{item.result}</p>)}</details>}
 <details><summary>Vehicle health</summary>
 <p>Motor temperature · {Math.round(d.temp??-24)} °C<br/>Wheel wear · {((d.wear||0)*100).toFixed(1)}%<br/>Dust cover · {Math.round((d.dust||0)*100)}%</p>
 <p>Simulated estimates. Soft sand increases wheel wear.</p></details>
 <div className="surveyStatus"><BatteryCharging/>{Math.floor(battery)}% <span>{d.slip>.09?'Soft sand':'Firm soil'} · {Math.round(100*d.slip)}% slip</span></div>
 </>}
 </div></>
}
