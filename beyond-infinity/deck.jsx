import {useTactile} from './tactile.jsx'
import React from 'react'
import {Map as CompassMap,Rocket,Telescope,ArrowUpRight,ArrowRight,ArrowLeft,Play,RotateCcw,Orbit,Globe2,Radio,Plane,Footprints,Target,Scan,Sunset,Satellite} from 'lucide-react'
import './deck.css'
import {Aurora} from './Aurora'
import './spectra.css'
const scenes=['#ff9566','#85baff','#ffc26c','#998dff','#73ddff','#84ead3','#c699ff','#ff9677','#cbd8ef','#a8cafd','#ffb169','#8db5ff','#edc89c','#ba92ff']
const art=['mars','Orbit','PolarField','ZeroG','Orbit','mars','neptune','mars','moon','moon','mars','ZeroG','saturn','neptune']
export const programs=[
 ['roam','Mars Free Roam','ARES BASE  /  OPEN WORLD','Explore lava tubes, cross the polar ice and lead a rescue in Valles Marineris.','Explore Mars',5,CompassMap],
 ['command','Mars Commander','ARES M–01   /   Crewed flight','Take command from Earth to Jezero Crater. Launch, leave orbit and land on Mars with step-by-step flight guidance.','Take command',5,Rocket],
 ['sol','Sol 47','Mars   /   Survival mission','A dust front is closing in. Find a battery, grow your oxygen supply and get the outpost back online.','Start mission',5,Sunset],
 ['night','Nightfall','Earth orbit   /   Rescue mission','A shattered array has cut the station off. Recover the flight log, restore the relay and catch the lifeboat.','Start rescue',3,Satellite],
 ['zero','Zero G','Earth orbit  /  Spacewalk','Float along a research station, restore power or intercept a drifting recorder above Earth.','Start spacewalk',3,Orbit],
 ['haven','Haven','Mars  /  Settlement','Build a pressurised home, open a laboratory and harvest your first potato crop to support a new crew.','Build colony',5,Globe2],
 ['frontier','Frontiers','Flight school   /   08 challenges','From the ice of Europa to the clouds of Venus. Master a different flight challenge at each destination.','Choose flight',6,Telescope],
 ['percy','Perseverance','Jezero Crater  /  Sample return','Drive to four outcrops. Abrade the surface, drill a core, inspect the tube and cache it for recovery.','Drive Perseverance',5,Globe2],
 ['lunar','Moonwalk','Lunar surface','Step outside the lander, cross the regolith in a buggy and deploy a scientific experiment.','Start EVA',4,Footprints],
 ['pilot','Landing School','Moon & Mars','Steer with WASD. Hold Space to descend and release to hover in assisted mode. Practice the last metres and rewind mistakes.','Enter cockpit',4,Target],
 ['rotor','Ingenuity','Jezero Crater','Pilot a Mars helicopter through survey waypoints and return to the landing zone.','Take flight',5,Plane],
 ['docking','Orbital docking','Earth orbit','Manage closing speed and lateral drift to connect two spacecraft in orbit.','Start approach',3,Scan],
 ['fly','Planetary flight','Solar system','Weave through the rings of Saturn and explore the skies and surfaces of distant worlds.','Launch survey',7,Orbit],
 ['cosmos','Deep space','Observatory','Explore a black hole, a pulsar and the life cycle of stars through interactive 3D scenes.','Open observatory',8,Radio]
]
export function Deck({s,change,launch,select,resume}){
 let [key,title,location,desc,action]=programs[s.slot]
 const shift=by=>change({slot:(s.slot+by+programs.length)%programs.length})
 const ui=useTactile(key)
 React.useLayoutEffect(()=>{
  const chosen=ui.current.querySelector('.deckGrid [aria-pressed=true]')
  if(chosen)chosen.scrollIntoView({block:'nearest',inline:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 },[key])
 return <div ref={ui} className={"deck spectra "+(s.slot===0?"openWorld":s.slot===1?"commandDeck":s.slot===2?"embers":s.slot===3?"ice":"")}>
 <Aurora/>
 <div key={key} data-arrive className="deckCopy">
 <div className="deckOver"><i/>{location}</div>
 <h1>{key==='roam'?<>Mars <br/><span>Free Roam</span></>:title}</h1><p>{desc}</p>
 <div className="deckGo"><button onClick={()=>launch(key)}>{action}<ArrowUpRight size={19}/></button>
 {(key==='roam'||key==='haven')&&<button onClick={()=>launch('duo')}>Play together <ArrowRight size={15}/></button>}
 {key==='roam'&&<button onClick={()=>launch('garage')}>Vehicles <ArrowRight size={15}/></button>}
 <button className="newButton" onClick={()=>change({newList:true})}>New missions <ArrowUpRight size={15}/></button>
 {s.slot>1&&s.slot<=3&&<button onClick={()=>change({slot:5-s.slot})}>{s.slot===3?'Sol 47':'Nightfall'} <ArrowRight size={15}/></button>}
 {key==='percy'&&<button onClick={()=>launch('rover')}>Drive Curiosity</button>}
 {key==='percy'&&<button onClick={()=>select('Missions',0)}><Play size={14}/>Curiosity launch</button>}
 {key==='lunar'&&<button onClick={()=>select('Missions',1)}><Play size={14}/>Apollo 11</button>}
 </div>
 <div className="checkpoints">{[s.roverSave,s.saved].map((v,i)=>v&&<button key={i} className="resumeRun" onClick={()=>resume(v)}><RotateCcw size={14}/>Resume {v.driving?'rover':v.title}</button>)}</div>
 </div>
 <div className="deckRail"><div className="deckBar"><button className="v21Link" onClick={()=>launch('activities')}>Mars activities</button><button className="v21Link school21" onClick={()=>launch('pilot')}>Landing School</button><button className="heavyLink" onClick={()=>launch("assembly")}><Rocket size={14}/>Mars → Earth</button><small>{String(s.slot+1).padStart(2,'0')}　/　{programs.length}</small><button aria-label="Previous simulation" onClick={()=>shift(-1)}><ArrowLeft size={17}/></button><button aria-label="Next simulation" onClick={()=>shift(1)}><ArrowRight size={17}/></button></div>
 <div className="deckGrid" onWheel={e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))e.currentTarget.scrollLeft+=e.deltaY}}>{programs.map(([k,n,l,desc,act,id,I],i)=><button key={k} style={{'--tint':scenes[i]}} onClick={()=>s.slot===i?launch(k):change({slot:i})} aria-pressed={s.slot===i}><img aria-hidden="true" alt="" loading="lazy" src={'/'+(art[i][0]===art[i][0].toUpperCase()?'fieldviews':'maps')+'/'+art[i]+'.jpg'} style={{objectPosition:(i*29%90)+'% 45%'}}/><I size={19}/><span>{n}</span></button>)}</div></div>
 </div>
}
