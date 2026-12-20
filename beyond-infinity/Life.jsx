import React from 'react'
import {initLife,sunEvent,useSupply,warning} from './life.js'

const pct=n=>Math.ceil(n)+'%'
export function Life({g}){
 const l=g.life||initLife(g).life, event=sunEvent(g)
 const active=l.mode!=='assisted'
 return <div style={{marginTop:16,borderTop:'1px solid #ffffff24',paddingTop:12}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
   <h3 style={{margin:0}}>Suit systems</h3>
   <select aria-label="Survival difficulty" style={{pointerEvents:'auto',border:'1px solid #fff3',borderRadius:6,color:'#fff',background:'#17222b',padding:'6px 9px'}} value={l.mode} onChange={e=>{l.mode=e.target.value}}>
    <option value="assisted">Oxygen only</option>
    <option value="standard">Standard</option>
    <option value="expedition">Expedition</option>
   </select>
  </div>
  {active?<><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px 16px',margin:'14px 0'}}>
   {[[ 'Integrity',l.integrity],['Hydration',l.water],[l.energy?'Heater cell':'Heat reserve',l.energy||100-l.cold],['Radiation',l.dose]].map(([label,n])=>{
    const bad=label==='Radiation'?n>70:n<28
    return <div key={label} style={{fontSize:12,color:'#cad4de'}}>
     <span style={{float:'right'}}>{pct(n)}</span>{label}
     <div style={{marginTop:5,height:4,background:'#fff2',borderRadius:3}}>
      <div style={{height:4,width:n+'%',borderRadius:3,background:bad?'#ff9363':label==='Radiation'?'#ffcb92':'#85dfd1'}}/>
     </div>
    </div>
   })}
  </div>
  <div className="fieldActions">
   <button disabled={!l.patches||l.integrity>=100} style={{opacity:!l.patches||l.integrity>=100?.55:1}} onClick={()=>useSupply(g,'patch')}>Patch suit · {l.patches}</button>
   <button disabled={!l.drinks||l.water>=100} style={{opacity:!l.drinks||l.water>=100?.55:1}} onClick={()=>useSupply(g,'drink')}>Drink water · {l.drinks}</button>
  </div>
  <p style={{marginBottom:0}}>{event.active?(event.sheltered?'Sheltered':'Solar storm')+' · '+event.seconds+' s left.':'Solar storm in '+event.seconds+' s.'} Take cover inside the habitat, in a lava tube or beside the lander. Refill at H or L for full service.{l.mode==='expedition'?' Expedition increases damage and resource use by 55%.':''}</p></>:<p>Suit hazards paused. Oxygen and stamina still apply.</p>}
 </div>
}

export function AlertLife({g}){
 const text=warning(g)
 if(!text||g.menu||g.hidden||g.survey)return null
 return <div style={{position:'absolute',top:'32%',left:'3%',padding:'9px 11px',background:'#130e09db',color:'#ffd5ad',borderLeft:'2px solid #ff9d63',font:'12px/1.4 monospace',borderRadius:4,maxWidth:'min(240px,55vw)',pointerEvents:'none'}}>{text}</div>
}
