import React from 'react'
import {operations,planShift,personnel,pad,persist,shift,admit,expand,payloads,order} from './baseOps.js'
import {sunEvent} from './life.js'
import './baseConsole.css'
const signed=n=>n>=0?'+'+n:n
export function Console({g,tab}){
 const c=g.colony,o=operations(g),p=planShift(g),d=o.supply
 const route=()=>{g.way=pad;g.menu='';g.z=5.72;g.yaw=Math.PI;g.pitch=.12}
 if(tab==='Cargo')return <>
 <h2>Orbital depot</h2>
 {d?<><div className="opsSlate">
 <small>{d.eta>13?'DEORBIT':d.eta>0?'FINAL APPROACH':'LANDED'}</small>
 <h3>{payloads[d.id][0]} · {Math.ceil(d.eta)} s</h3>
 <progress value={32-d.eta} max="32"/>
 <p>Approach the pod on foot within 3.5 m to collect. The clock runs during gameplay.</p>
 <button onClick={route}>Mark pod &amp; go to airlock</button></div>
 </>:<><p>One supply pod at a time. Drops arrive beside the lander 32 game seconds after dispatch.</p>
 {payloads.map(([title,desc],i)=><button className="opsOrder" key={title} onClick={()=>order(g,i)}><b>Order {title} ↗</b><small>{desc}</small></button>)}</>}
 <p>Haven · {c.food} rations　 {c.power}% power</p>
 <p>Take the rover southwest to L. The capsule has an orange parachute and a flashing beacon.</p></>
 if(tab==='Weather'){
 const sun=sunEvent(g)
 const dust=t=>{
 const phase=(g.time-g.stormStart+t)%260
 const x=g.quest?Math.min(1,Math.max(0,(150-g.deadline+g.time+t)/80)):Math.min(1,Math.max(0,Math.min((phase-95)/55,(235-phase)/55)))
 return g.dynamic||g.quest?Math.round(7+27*x):Math.round(g.wind)
 }
 return <><h2>Surface conditions</h2>
 <div className="opsStats"><span>Wind<b>{Math.round(g.wind)} m/s</b></span><span>Pressure<b>{Math.round(g.weather?.pressure??0)} Pa</b></span><span>Dust<b>{Math.round(g.front*100)}%</b></span></div>
 <h3>Wind outlook · game seconds</h3>
 {[0,30,60,90,120].map(t=><div className="opsWind" key={t}><span>{t?'+'+t+'s':'Now'}</span><progress value={dust(t)} max="34"/><span>{dust(t)} m/s</span></div>)}
 <p>{dust(0)>21?'Wait out the storm in the habitat.':dust(30)>21?'Dust rising. Stay near shelter.':'Good visibility for a short EVA.'}</p>
 <h3>Radiation alert</h3>
 <p>{sun.active?'Solar storm in progress. Wait '+sun.seconds+' s before leaving.':'Next solar event in '+sun.seconds+' s.'} Forecast pauses while this console is open.</p></>
 }
 if(tab==='Mail')return <><h2>Message archive</h2>{!(g.mail||[]).length&&<p>Your first message will appear here. Send a field report to Mission Control or order cargo.</p>}
 {(g.mail||[]).slice().reverse().map(([sender,message],i)=><div className="opsSlate" key={i}><small>{sender}</small><div>{message}</div></div>)}</>
 return <>
 <h2>Haven · Sol {c.sol}</h2>
 <div className="opsStats"><span>Crew<b>{c.crew} / {o.berths}</b></span><span>Power<b>{c.power}%</b></span><span>Rations<b>{c.food}</b></span></div>
 {!c.crew?<><p>Finish Haven’s first potato harvest and admit two settlers to open the shift roster. You can stock food and power cells through Cargo now.</p><button onClick={()=>{g.page='Base';g.menu='journal'}}>Open field journal</button></>:<>
 <h3>Next shift · one sol</h3>
 <div className="opsRoster">{o.roles.map((role,i)=><button key={i} aria-label={personnel[i]+' · '+role+' · change job'} onClick={()=>{o.roles[i]=role==='Grid'?'Crops':'Grid';persist(g)}}><span>{personnel[i]}</span><small>{role} ⇄</small></button>)}</div>
 <p>Tap a name to change jobs. Grid technicians generate power. Growers produce rations.</p>
 <label className="opsAllocation">Grow lights {o.share}%　 Motor pool {100-o.share}%
 <input type="range" min="10" max="90" step="10" value={o.share} onChange={e=>{o.share=Number(e.target.value);persist(g)}}/></label>
 <p>Balance per shift · {signed(p.net)} rations　 {signed(p.grid)}% grid　 +{p.charge}% vehicle</p>
 {c.food+p.net<0||c.power+p.grid<0?<p>Insufficient stores. Change jobs, adjust lighting or request cargo.</p>:<button className="fieldPrimary" onClick={()=>shift(g)}>Run shift →</button>}
 {o.status&&<p role="status">{o.status}</p>}
 {o.berths<personnel.length&&<button className="opsOrder" disabled={c.power<20} onClick={()=>expand(g)}>Open two berths · 20% power</button>}
 {o.berths>c.crew&&<button className="opsOrder" disabled={c.food<8} onClick={()=>admit(g)}>Admit {personnel[c.crew]} · 8 rations</button>}
 <p>Maximum 8 residents. Shifts only advance the colony ledger. Your EVA timer remains paused.</p>
 </>}
 </>
}
