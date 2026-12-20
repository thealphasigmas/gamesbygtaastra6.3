import React,{useLayoutEffect,useState} from 'react'
import {useTactile} from './tactile.jsx'
import {Rocket,RadioTower,Orbit,Microscope,Mountain,Tractor,ArrowUpRight,ArrowLeft,Satellite,Pickaxe,Navigation,Landmark} from 'lucide-react'
import './missionGallery.css'

const missions=[
 ['activities','Mars activities','Escape Olympus, run cargo or race a drone through the basin.','Surface',Mountain,'#ffb185'],
 ['pilot','Landing School','Practice a soft touchdown with assisted controls and rewind.','Flight',Navigation,'#a1ceff'],
 ['cave','Cave Rescue','Descend a lava tube, recover the crew and build an outpost.','Surface',Pickaxe,'#c2aaff'],
 ['percy','Perseverance','Drive across Jezero, abrade rock and seal four cores.','Science',Tractor,'#7ae4cf'],
 ['duo','Follow My Lights','Create a two-player rescue room and guide a friend through a dust storm.','Co-op',RadioTower,'#93dcff'],
 ['assembly','Vehicle assembly','Pilot a heavy rocket from Mars to Earth or fly a short test hop.','Flight',Rocket,'#afaaff'],
 ['depth','Hollow Mountain & Europa','Lower a probe into Olympus Mons or dive beneath Europa’s ice.','Science',Microscope,'#80dffe'],
 ['orbit','Gravity Returns & The Last Transmission','Restart a rotating station or recover a signal near a black hole.','Flight',Orbit,'#c7a2ff'],
 ['roam','Ares operations','Use the cabin laptop to manage your colony and order cargo.','Surface',Landmark,'#f9bb91'],
 ['command','Mars Commander','Choose a flight stage or fly from Earth to Jezero Crater.','Flight',Satellite,'#8dbdff']
]
const filters=['All','Surface','Flight','Science','Co-op']
export function NewMissions({launch,change}){
 const [filter,setFilter]=useState('All')
 const ui=useTactile('missions-'+filter)
 useLayoutEffect(()=>{
  const dialog=ui.current
  dialog.showModal()
  return ()=>dialog.close()
 },[ui])
 const back=()=>change({newList:false})
 return <dialog className="biGallery" aria-labelledby="biGalleryTitle" ref={ui} onCancel={back}>
  <div className="biGalleryTop">
   <div><small>Beyond Infinity　 /　 Expeditions</small><h2 id="biGalleryTitle">New missions</h2></div>
   <button type="button" onClick={back}><ArrowLeft size={16}/> Back</button>
  </div>
  <div className="biGalleryTabs" role="group" aria-label="Filter missions">
   {filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}{f==='All'&&<span>{missions.length}</span>}</button>)}
  </div>
  <div className="biGalleryGrid" key={filter}>
   {missions.map(([id,title,info,tag,Icon,color],i)=>filter!=='All'&&filter!==tag?null:
    <button type="button" data-arrive key={id} data-mission={id} style={{'--patch':color}} onClick={()=>{back();launch(id)}}>
     <span className="biGalleryBadge" aria-hidden="true"><Icon size={25}/></span>
     <span className="biGalleryText"><small>{String(i+1).padStart(2,'0')}　/　{id==='assembly'?'Mars → Earth':tag}</small>
     <b>{title}</b><span>{info}</span></span>
     <ArrowUpRight size={17} aria-hidden="true"/>
    </button>)}
  </div>
 </dialog>
}
