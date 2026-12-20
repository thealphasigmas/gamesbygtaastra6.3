import React from 'react'
export function Buddy({g}){
 const b=g.buddy
 if(!b)return null
 const stranded=b.mode==='stranded'
 const range=Math.round(Math.hypot(b.x-(g.inside?3:g.x),b.z-(g.inside?1:g.z)))
 return <div>
  <h3>Mira　 /　 {b.status} · {range} m</h3>
  {stranded?<p>Distress beacon active. Locate Mira and approach on foot.</p>:<>
   <div className="fieldActions">
    {Object.entries({follow:'Follow',hold:'Hold',scout:'Scout waypoint',base:'Return to base'}).map(([id,title])=>{
     const disabled=id==='scout'&&!g.way
     return <button key={id} disabled={disabled} aria-pressed={b.mode===id} style={{opacity:disabled?.45:1,color:b.mode===id?'var(--air)':undefined,borderColor:b.mode===id?'var(--air)':undefined}} onClick={()=>g.orderBuddy(id)}>{title}</button>
    })}
   </div>
   <p>Set a waypoint before scouting. Mira collects nearby samples and brings them back to you.</p>
  </>}
 </div>
}
