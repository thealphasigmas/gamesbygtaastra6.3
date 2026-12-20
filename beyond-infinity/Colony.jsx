import React from 'react'
import {plan,track,destination,work,colonyPrompt} from './settlement.js'
export function Colony({g,overview=false}){
 const c=g.colony,s=c.step,[title,brief,action]=plan[s],here=colonyPrompt(g)===action&&!overview
 const choose=(text,key)=><button className="geoRow" onClick={()=>work(g,key)}>{text} →</button>
 return <div className="journal">
 <h3>Haven　 /　 Sol {c.sol}　 /　 {Math.min(12,s+1)} of 12</h3>
 <h2>{title}</h2>
 <div className="bioStrip"><span>Power <b>{s>=4?c.power+'%':'Offline'}</b></span><span>Rations <b>{c.food}</b></span><span>Settlers <b>{c.crew} / {c.ops?.berths||2}</b></span></div>
 <p>{brief}</p>
 {overview||!here?<>{s<12&&<button className="fieldPrimary" onClick={()=>track(g)}>Track · {destination(g)[2]}</button>}
 {s===12&&g.homeRoom&&g.z< -1.5&&!overview&&choose('Start another crop','replant')}
 {c.active&&overview&&<button className="geoRow" onClick={()=>{c.active=false;g.way=null}}>Stop tracking</button>}</>:<>
 {s===4&&!c.seal?<>{choose('Run seal check','check')}{choose('Reseat hatch gasket','seal')}</>:s===6?<><p>Sample A　 /　 Raw meltwater • 870 ppm<br/>Sample B　 /　 Filtered • 35 ppm</p>{choose('Use sample A','raw')}{choose('Use sample B','clean')}</>:<>
 {(s===8||s===9)&&<><p>Simulated targets　 /　 Moisture {s===8?'60–70':'40–50'}%　 Light {s===8?'45–55':'70–80'}%</p>
 {['moisture','light'].map(k=><label className="fieldSlider" key={k}>{k}<input type="range" min="0" max="100" step="5" value={c[k]} onChange={e=>c[k]=Number(e.target.value)}/>{c[k]}%</label>)}</>}
 <button className="fieldPrimary" onClick={()=>work(g)}>{s===8?'Advance 24 sols':s===9?'Advance 48 sols':action}</button></>}
 {g.labMessage&&<p role="status">{g.labMessage}</p>}</>}
 <p>{g.unsaved?'Local saving unavailable.':'Construction and crop stages save on this device.'}</p></div>
}
