// Fictional outcrops and demonstration chemistry for the Gale expedition.
export const stops=[
 {name:'Lakebed slab',x:0,z:6,color:0x957566,result:'Fine mudstone · Possible ancient lakebed'},
 {name:'White vein',x:-7,z:14,color:0xc9ae93,result:'Calcium sulfate · Water once filled this fracture'},
 {name:'Iron ledge',x:8,z:21,color:0x884030,result:'Hematite · Oxidized iron in the rock'},
 {name:'North ridge',x:17,z:54,color:0x735348,result:'Clay minerals · Evidence of alteration by water'}
]
export const freshSurvey=()=>({site:0,mode:'idle',timer:0,battery:100,slip:0,optics:1,delivered:0,clock:0,packets:[]})
const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v))
export function guidance(d){
 const target=stops[d.site]
 if(!target)return {}
 const x=target.x-d.x,z=target.z-d.z,range=Math.hypot(x,z),delta=wrap(Math.atan2(x,z)-d.heading)
 return {target,range,delta,aligned:range>1.84&&range<2.86&&Math.abs(delta)<.47}
}
export function operate(d){
 if(d.mode==='nav'){d.mode='idle';d.speed=0;return}
 if(d.percy&&d.mode==='check'){d.mode='sample';return}
 if(d.mode==='sample'){d.mode='send';d.timer=0;return}
 if(d.mode!=='idle'||!stops[d.site])return
 if(guidance(d).aligned&&Math.abs(d.speed)<.001){
  if(d.battery<8)return
  d.mode='drill';d.timer=0;d.battery-=7
 }else d.mode='nav'
}
export function command(d,dt,thrust,turn){
 d.clock+=dt*d.rate
 d.delivered=d.packets.filter(t=>t<=d.clock).length
 if(d.percy&&['check','sample'].includes(d.mode))return [0,0]
 if(d.mode==='drill'||d.mode==='send'){
  d.timer+=dt
  if(d.mode==='drill'&&d.timer>=5){if(d.percy&&!d.abraded){d.abraded=true;d.mode='idle'}
  else d.mode=d.percy?'check':'sample'
  d.timer=0}
  if(d.mode==='send'&&d.timer>=2.5){
   d.abraded=false;d.site++;d.mode='idle';d.timer=0;d.packets.push(d.clock+12*60)
  }
  return [0,0]
 }
 if(thrust||turn)d.mode=d.mode==='nav'?'idle':d.mode
 if(d.battery<.1)d.charging=true
 if(d.charging&&d.battery>=20)d.charging=false
 if(d.charging){d.battery+=dt*4;return [0,0]}
 if(d.mode==='nav'){
  const {range,delta}=guidance(d)
  if(Math.abs(delta)>.035){
   turn=Math.sign(delta)*Math.min(1,Math.abs(delta)/(Math.max(.001,dt)*(d.rate===1?.03:.76)))
  }else if(Math.abs(range-2.35)>.11){
   thrust=Math.sign(range-2.35)*Math.min(1,Math.abs(range-2.35)*1.9)
  }else{d.mode='idle';d.speed=0}
 }
 d.battery=Math.min(100,Math.max(0,d.battery+dt*d.rate*(thrust||turn?-.009:.027)))
 return [thrust,turn]
}
export function drift(x,z){
 const r=Math.hypot(x,z)
 if(r<5)return 0
 return Math.min(1,(r-5)*.3)*Math.max(0,Math.sin(x*.24+z*.29+1)*Math.cos(z*.19-x*.04))**2
}
