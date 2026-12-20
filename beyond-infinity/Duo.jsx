import {instruction} from './lightsGame.js'
import {Garage,vehicles} from './Fleet.jsx'
import React,{useState} from 'react'
import {MapView} from './roam.jsx'
import {stages} from './pairSteps.js'
import './duo.css'
export function Panel({game:g,exit}){
 const [code,set]=useState(''),[copy,msg]=useState('Copy')
 const lobby=g.menu==='lobby',stage=stages[g.stage],mine=stage[2+g.role],done=!!(g.ready&(1<<g.role))
 const d=mine?Math.hypot(g.x-mine[1],g.z-mine[2]):0
 const share=async()=>{try{await navigator.clipboard.writeText(g.room);msg('Copied')}catch{msg('Select code')}setTimeout(()=>msg('Copy'),2200)}
 if(g.menu==='garage')return <div className="wild"><div className="fieldShade"><div className="fieldPane"><Garage g={g} back={()=>g.panel('garage')}/></div></div></div>
 if(g.menu)return <div className="pairMask"><section className="pairCard">
 <small>MARS　 /　 TWO-PLAYER CO-OP</small><h1>{lobby?'Play together':g.lights?'Follow My Lights':'Twin Outpost'}</h1>
 {lobby?<>
 {g.previous&&<button disabled={g.busy} onClick={()=>g.connect('resume')}>Resume room {g.previous.code}</button>}
 <h3>Follow My Lights</h3>
 <p>Drive the Rescue 6×6 down Olympus Mons. Your partner pilots Hopper and marks a path through the storm.</p>
 <button className="rescueStart" disabled={g.busy} onClick={()=>g.connect('create',undefined,'lights')}>Create rescue room</button>
 <h3>Twin Outpost</h3><p>Build a home and laboratory together.</p>
 <button disabled={g.busy} onClick={()=>g.connect('create')}>Create room</button>
 <form onSubmit={e=>{e.preventDefault();g.connect('join',code)}}>
 <input aria-label="Room code" placeholder="Room code" autoComplete="off" value={code} maxLength={8} onChange={e=>set(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,''))}/>
 <button disabled={g.busy||code.length!==8}>Join room</button></form>
 <p role="status">{g.problem||(g.busy?'Connecting…':'Rooms last up to two hours. Keep the host game open. Solo saves stay separate.')}</p></>:<>
 <p>Room {g.room} · Your partner can keep playing.</p>
 {g.lights?<p>Use the stick or WASD to steer. Hold R to climb and F to descend in Hopper. Tap Guide me for automatic steering. Tap the highlighted action or press E to confirm at each checkpoint.</p>:<p>Follow the orange marker with the stick or WASD. Drag the view to turn. Tap Guide me to walk there. Tap the task or press E on foot within 4 metres. Vehicles are available to both players.</p>}
 <button onClick={()=>g.panel(g.menu)}>Resume</button></>}
 <button onClick={exit}>{lobby?'Back':g.role?'Leave room':'Close room'}</button></section></div>
 if(g.lights){
 const s=g.stage,r=g.role,pilot=r&&s<5,done=s===6
 const guide=s<3?(pilot?'Fly above 3 m and drop a beacon':'Drive to the beacon and check in'):s===3?(pilot?'Low battery · Land and signal':'Secure the landing zone'):s===4?(r?'Board the rescue truck':'Stop and open the door'):s===5?(r?'Switch on the relay from the truck':'Drive your partner home'):'Rescue complete'
 const tip=done?'Both crew members are safe':g.ready&(1<<r)?'Waiting for your partner':g.assistLeg?'Guidance active · Steer to cancel':pilot?'R climb · F descend · WASD steer':r?'The driver controls the truck':'WASD steer · Space brake'
 const distance=g.way?Math.ceil(Math.hypot(g.way[0]-g.x,g.way[1]-g.z)):0
 return <div className="wild pairHUD">
 <div className="pairInfo"><small>{r?(pilot?'HOPPER':'CO-PILOT'):'RESCUE 6×6'}　 /　{done?'COMPLETE':(s+1)+' OF 6'}</small>
 <strong>{guide}</strong>
 {g.way&&<span>{g.way[2]} · {distance} m</span>}
 <span>{g.problem||(!g.peer?'Share the room code to play together':(g.ready&(1<<(1-r)))?'Partner ready':'Partner connected')}</span></div>
 <div className="pairCode"><b>{g.room}</b><button onClick={share}>{copy}</button><button onClick={()=>g.panel('settings')}>Menu</button></div>
 <div className="pairTools">{!done&&!(r&&s===5)&&<button onClick={g.resetLeg}>Reset leg</button>}<button onClick={()=>g.press('c')}>Camera</button></div>
 <div className="wildLeft"><div className="pairSpeed">{Math.round(g.speed*3.6)} km/h · {Math.round(g.charge)}%{pilot&&<div>{Math.round(g.altitude)} m AGL</div>}</div><div className="miniMap"><MapView g={g}/></div></div>
 <div className="pairDock"><small>{g.problem||tip}</small>
 <button disabled={g.pending>=0||(!done&&!!(g.ready&(1<<r)))} onClick={done?exit:()=>g.press('e')}>{instruction(g)}</button></div>
 </div>
 }
 const vehicle=vehicles.find(v=>v[0]===g.vehicle)?.[1]
 const help=g.time<g.until?g.note:g.driving?(g.vehicle==='hopper'?'R climb · F descend · Space brake':'WASD drive · Space brake'):g.route?'Walking to task · Steer to cancel':done?'Explore while your partner finishes':'WASD or joystick · Drag to look'
 const task=g.pending>=0?'Sending…':g.driving?(g.altitude?(g.landing?'Cancel landing':'Land · E'):'Exit '+vehicle+' · E'):!mine?'Mission complete · Exit':done?'Vehicles · Explore':g.route?'Stop guide · '+Math.ceil(d)+' m':d>=4?'Guide me · '+Math.ceil(d)+' m':mine[0]+' · E'
 return <div className="wild pairHUD">
 <div className="pairInfo"><small>{g.role?'02　SYSTEMS':'01　CONSTRUCTION'}　 /　{g.stage===6?'COMPLETE':(g.stage+1)+' OF 6'}</small>
 <strong>{mine?(done?'✓ ':'')+mine[0]:stage[1]}</strong>
 {mine&&!done&&<span>{stage[1]} · {Math.ceil(d)} m</span>}
 <span>{g.problem||(!g.peer?'Share the room code to continue together':!mine?'Haven is online':(g.ready&(1<<(1-g.role)))?'Partner ready':'Partner · '+stage[3-g.role][0]+(g.peer.vehicle?' ('+g.peer.vehicle+')':''))}</span></div>
 <div className="pairCode"><b>{g.room}</b><button onClick={share}>{copy}</button><button onClick={()=>g.panel('settings')}>Menu</button></div>
 <div className="pairTools">{!g.altitude&&<button onClick={()=>g.panel('garage')}>Vehicles</button>}<button onClick={()=>g.press('c')}>Camera</button></div>
 <div className="wildLeft">{g.driving&&<div className="pairSpeed">{Math.round(g.speed*3.6)} km/h · {Math.round(g.charge)}%{g.vehicle==='hopper'&&<div>{Math.round(g.agl??g.altitude)} m AGL</div>}</div>}<div className="miniMap"><MapView g={g}/></div></div>
 <div className="pairDock"><small>{g.problem||help}</small>
 <button disabled={g.pending>=0} onClick={!mine&&!g.driving?exit:()=>g.press('e')}>{task}</button></div>
 </div>
}
