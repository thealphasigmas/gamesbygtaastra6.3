import {Console} from './BaseConsole.jsx'
import React,{useState} from 'react'
import {transmit,launchSample,completeReturn} from './earthLink.js'
import {samples} from './field.js'
export function Uplink({g}){
 const [tab,select]=useState('Link')
 const [text,set]=useState('')
 const items=[...new Set([...g.archived,...g.cargo])]
 if(g.package){
 const seconds=(Date.now()-g.package.start)/1000
 return <div className="wild"><div className="peakInfo"><b>{samples[g.package.id]}</b><small>{seconds<3?'Mars ascent':seconds<6?'Stage separation':seconds<9?'Transfer burn':'Earth approach'} · Time compressed</small><button onClick={()=>completeReturn(g)}>Skip flight</button></div></div>
 }
 return <div className="wild"><div className="fieldShade"><section className="fieldPane earthDesk">
 <div className="fieldHead"><small>ARES　 /　 LAPTOP 08</small><button onClick={()=>g.panel('uplink')}>Close</button></div>
 <div className="opsTabs">{['Link','Haven','Cargo','Weather','Mail'].map(name=><button key={name} aria-pressed={tab===name} onClick={()=>select(name)}>{name}</button>)}</div>
 {tab!=='Link'?<Console g={g} tab={tab}/>:<>
 <h2>Earth link</h2><p>Simulated NASA Mission Control · Compressed signal delay. Messages stay on this device.</p>
 <div className="traffic" role="log">{g.signal&&<small>Signal in transit…</small>}{(g.mail||[]).slice(-6).reverse().map(([name,message],i)=><div key={i}><small>{name}</small><div>{message}</div></div>)}
 {!g.mail?.length&&<div>Channel open. Ask about weather, aid, Olympus Mons or returning samples.</div>}</div>
 <form onSubmit={e=>{e.preventDefault();if(text.trim()&&!g.signal){transmit(g,text);set('')}}}><input aria-label="Message Mission Control" placeholder="Message Mission Control" maxLength={220} value={text} onChange={e=>set(e.target.value)}/><button disabled={!!g.signal||!text.trim()}>Send</button></form>
 <div className="fieldActions"><button disabled={!!g.signal} onClick={()=>transmit(g,'Request emergency supplies at Ares.','aid')}>Request aid</button>
 <button disabled={!!g.signal} onClick={()=>transmit(g,'Ares report · '+Math.round(g.wind)+' m/s wind · '+Math.round(g.charge)+'% charge · '+(items.map(i=>samples[i]).join(', ')||'No samples yet'),'data')}>Send field report</button></div>
 <h3>Sample return</h3>
 {items.map(i=><button className="geoRow" key={i} disabled={g.returns?.includes(i)} onClick={()=>launchSample(g,i)}>{samples[i]}<small>{g.returns?.includes(i)?'Delivered ✓':'Launch to Earth ↗'}</small></button>)}
 <p>Collect rocks on foot at map sites 1–5. Return here to launch a capsule for one extra research point per sample.</p>
 <button onClick={()=>{g.way=[-38,-52,'Twin Spires'];g.menu='';g.z=5.75;g.yaw=Math.PI;g.pitch=.1}}>Mark Twin Spires &amp; go to airlock</button>
 </>}
 </section></div></div>
}
