import {VehicleIcon} from './gameUI.jsx'
import React from 'react'
import {atBase} from './field.js'
import {vehicles,board} from './motorPool.js'
import {Drill,Microscope} from 'lucide-react'
import {fit,kits} from './tuning.js'
export {vehicles}
export function Garage({g,back}){
 return <>
 <div className="fieldHead"><small>MARS　 /　 MOTOR POOL</small><button onClick={back}>Back</button></div>
 <h2>Vehicles</h2>
 <p>Choose a vehicle to board it here. Your current battery carries over. {Math.round(g.charge)}% charged.</p>
 <div className="garageGrid">{vehicles.map(([id,title,role])=><button key={id} onClick={()=>board(g,id)}>{id==='lab'?<Microscope className="motorIcon"/>:id==='excavator'?<Drill className="motorIcon"/>:<VehicleIcon id={id}/>}<b>{id==='hopper'?'Fly':'Drive'} {title}</b><small>{role}</small></button>)}</div>
 <h3>Ground upgrades　 /　 {g.ore||0} cores · {g.analysed||0} analysed</h3>
 <div className="tankOptions" style={{flexWrap:'wrap'}}>{kits.map(([id,title,effect,cost])=>{
 const locked=cost>(g.analysed||0)
 return <button key={id} style={{flex:'1 0 110px'}} aria-pressed={!!g[id]} disabled={locked} onClick={()=>fit(g,id)}>{title}<small>{locked?'Analyse '+cost+' to unlock':g[id]?'Fitted · '+effect:effect}</small></button>
 })}</div>
 <p>Stop to drill with the Excavator, then board the Mobile lab to analyse. Use Q or the tool button. Each action uses 3% charge.</p>
 <p>{g.poolError||'Use WASD or the joystick. Hold R to climb in Hopper and F to descend. Stop or land before exiting.'}</p>
 </>
}
export function Fleet({g}){
 const parked=Math.hypot(g.truck.x-3,g.truck.z)<14
 const ready=parked&&!g.driving&&(g.preflight||atBase(g)||Math.hypot(g.x-g.truck.x,g.z-g.truck.z)<5)
 return <>
 <h3>Motor pool　 /　 {Math.round(g.charge)}% charge</h3>
 <div className="tankOptions" style={{flexWrap:"wrap"}}>{vehicles.map(([id,title,role])=><button key={id} style={{flex:"1 0 29%",minWidth:84}} disabled={!ready} aria-pressed={g.vehicle===id} onClick={()=>{if(ready)g.vehicle=id}}>{title}<small>{role}</small></button>)}</div>
 <p>{!ready?'Park near the habitat and step out to change vehicles.':g.vehicle==='hopper'?'Experimental solo helicopter. Board at the pad. Hold R to climb or F to descend. Steer with WASD, brake with Space and land before exiting.':g.preflight?'Board beside the habitat using the on-screen button or E.':'Switch vehicles here. All vehicles share the same battery pack.'}</p>
 </>
}
