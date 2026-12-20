import {enterDesk} from './earthLink.js'
import {Colony} from './Colony.jsx'
import {Life} from './Life.jsx'
import {Buddy} from './Buddy.jsx'
import {Fleet} from './Fleet.jsx'
import {regions,survey,begin,stories,route,current,cancel} from './fieldStories.js'
import React from 'react'
import {modules,samples,build,archive,start,end,credits,atBase} from './field'
import {sites} from './roamLogic'
export function Journal({g,mark}){
 const page=g.page||'Missions',i=g.card??0,story=stories[i],active=current(g)
 const base=atBase(g)&&!g.driving
 const aim=g.quest==='return'?['Habitat',3,0]:sites[1]
 return <div className="journal">
 <h2>Field journal</h2>
 <div className="bioStrip"><span>Pulse <b>{g.bpm} bpm</b></span><span>Stamina <b>{Math.round(g.stamina)}%</b></span><span>Rover <b>{Math.floor(g.charge)}%</b></span></div>
 <div className="fieldTabs">{['Missions','Regions','Crew','Base'].map(tab=><button key={tab} aria-pressed={page===tab} onClick={()=>g.page=tab}>{tab}</button>)}</div>
 {page==='Crew'?<><Fleet g={g}/><Buddy g={g}/><Life g={g}/></>:page==='Regions'?<>
 <h3>Terrain survey</h3><p>Orbit a region in 3D or set a route on the ground. Distances and terrain are compressed.</p>
 {regions.map(([name,x,z],index)=><div className="areaCard" key={name}><button disabled={g.inside} onClick={()=>survey(g,index)}>{name}<small>3D view</small></button><button onClick={()=>mark(name,x,index===1?-142:z)}>Route</button></div>)}
 <p>Enter the canyon from the east. Approach the lava tube from the south on foot. Press L for your lamp.</p>
 </>:page==='Missions'?<>
 {!g.quest&&!active&&<div className="flightPick">{[['orbit','Silent Orbit'],['entry','Seven Minutes'],['home','The Long Way Home']].map(([id,name])=><button key={id} onClick={()=>{g.flight=id;g.menu='flight';g.keys={}}}>{name}<small>Flight ↗</small></button>)}</div>}
 {!g.quest&&<>
 {active?<div className="stormBrief"><small>ACTIVE　 /　 {Math.ceil(g.storyEnd-g.time)} s</small><h3>{stories[g.story].name}</h3><p>{active[1]} · {active[0][0]}. Approach on foot. {g.story===1&&!g.stage?'Follow the canyon from its eastern mouth.':''}</p><div className="fieldActions"><button onClick={()=>route(g)}>Resume route</button><button onClick={()=>cancel(g)}>Abandon</button></div></div>:<>
 <button className="geoRow" disabled={g.driving} onClick={()=>enterDesk(g)}>Earth link <small>{base?'Cabin laptop':'Return to base'}</small></button>
 <h3>Surface missions</h3>
 {stories.map((v,n)=><React.Fragment key={v.name}><button className="geoRow" aria-pressed={i===n} onClick={()=>g.card=n}>{v.name}<small>{g.log?.[n]?'Completed':v.time+' s'}</small></button>
 {n===i&&<div className="storyBrief"><p>{story.brief}</p>{g.log?.[i]&&<p>{g.log[i]}</p>}<button className="fieldPrimary" onClick={()=>begin(g,i)}>Start {story.name}</button></div>}</React.Fragment>)}
 </>}
 </>}
 {!active&&<div className="stormBrief">
 <small>{g.quest?'ACTIVE   /   '+Math.ceil(g.deadline-g.time)+' s':g.win?'COMPLETED   /   REPLAY':'OPTIONAL   /   02:30'}</small>
 <h3>Black Horizon</h3>
 <p>{g.quest==='return'?'Take the recorder to the habitat entrance. Transmit on foot before time runs out.':'The relay at Twin Spires went silent. Recover its recorder on foot and transmit from the habitat before the dust front cuts the link.'}</p>
 {g.quest?<div className="fieldActions"><button onClick={()=>mark(...aim)}>Route to {aim[0]}</button><button onClick={()=>end(g)}>Abandon</button></div>:<button className="fieldPrimary" onClick={()=>start(g)}>Start mission {!g.win&&' · +2 research'}</button>}
 {g.result&&!g.quest&&<p>{g.result}</p>}
 </div>}
 </>:<>
 <Colony g={g} overview/>
 <h3>Geology　 /　 {g.archived.length} of 5 logged</h3>
 <p>Select a site to navigate. Collect on foot with E. Log at the habitat for one research point per sample.</p>
 {Object.keys(samples).map(Number).map(i=><button className="geoRow" key={i} onClick={()=>mark(...sites[i])}>{sites[i][0]}<small>{g.archived.includes(i)?'Logged':g.cargo.includes(i)?'In pack':samples[i]}</small></button>)}
 {g.cargo.length>0&&base&&<button className="fieldPrimary" onClick={()=>archive(g)}>Log {g.cargo.length} samples</button>}
 {!base&&<button className="geoRow" onClick={()=>mark('Habitat',3,0)}>Route to habitat <small>Log & build</small></button>}
 <h3>Ares Base　 /　 {credits(g)} research</h3>
 {g.advice&&<p role="status">{g.advice}</p>}
 {modules.map(([key,name,cost,desc])=><button className="geoRow module" key={key} disabled={!base||g.built.includes(key)||credits(g)<cost} onClick={()=>build(g,key)}><span>{name}<small>{desc}</small></span><strong>{g.built.includes(key)?'Online':'Build · '+cost}</strong></button>)}
 <p>Build on foot at the habitat. Recharge the rover near the habitat or lander. {g.unsaved?'Local saving unavailable.':'Research and buildings save on this device.'}</p>
 </>}
 </div>
}
