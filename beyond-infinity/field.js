const clamp=(x,top=100)=>Math.max(0,Math.min(top,x))
const saveKey='ares-field-v1'
export const modules=[
 ['solar','Solar array',1,'Recharges the rover in sunlight, even away from base.',-11,9,3,1.5],
 ['plant','Oxygen plant',2,'Adds 25% to every new tank fill.',-5,7,1.5,1],
 ['farm','Greenhouse',2,'Food supplies double stamina recovery.',-12,16,4,2]
]
export const samples={1:'Volcanic ash',2:'Copper oxides',3:'Basalt',4:'Layered sediment',6:'Caldera breccia'}
export function restore(g){
 try{
 const s=JSON.parse(localStorage.getItem(saveKey))
 if(!s)return
 g.built=modules.map(m=>m[0]).filter(k=>s.built.includes(k))
 g.archived=Object.keys(samples).map(Number).filter(i=>s.archived.includes(i))
 g.returns=g.archived.filter(id=>s.returns?.includes(id))
 for(const id of ['ore','analysed'])g[id]=Number.isSafeInteger(s[id])&&s[id]>0?s[id]:0
 for(const id of ['servo','economy','torque'])g[id]=s[id]===true
 g.mail=Array.isArray(s.mail)?s.mail.slice(-16):[]
 g.visited=[0,...g.archived];g.win=s.win===true
 }catch{}
}
export function save(g){
 const {built,archived,win,returns,mail,ore,analysed,servo,economy,torque}=g
 try{localStorage.setItem(saveKey,JSON.stringify({built,archived,win,returns,mail,ore,analysed,servo,economy,torque}))}catch{g.unsaved=true}
}
export function credits(g){
 return (g.returns?.length||0)+g.archived.length+Object.keys(g.log||{}).length+(g.win?2:0)-modules.reduce((n,[key,,price])=>n+(g.built.includes(key)?price:0),0)
}
export function atBase(g){return g.inside||Math.hypot(g.x-3,g.z)<5}
export function build(g,key){
 const m=modules.find(v=>v[0]===key)
 if(!m||!atBase(g)||g.driving||g.built.includes(key)||credits(g)<m[2])return
 if(Math.abs(g.truck.x-m[4])<m[6]+3&&Math.abs(g.truck.z-m[5])<m[7]+3){g.advice='Move the rover clear of the build site.';return}
 g.built.push(key);g.advice=m[1]+' online';save(g)
}
export function archive(g){
 if(!atBase(g)||g.driving||!g.cargo.length)return
 g.archived.push(...g.cargo);g.cargo=[];g.advice='Samples logged · Research available';save(g)
}
export function location(g,sites){
 return sites.findIndex(([,x,z],i)=>samples[i]&&Math.hypot(g.x-x,g.z-z)<7)
}
export function fieldPrompt(g,sites){
 if(g.driving)return ''
 if(atBase(g)&&g.quest==='return')return 'Transmit recorder'
 if(g.inside)return ''
 const i=location(g,sites)
 if(i===1&&g.quest==='seek')return 'Recover recorder'
 if(i>0&&!g.cargo.includes(i)&&!g.archived.includes(i))return 'Collect '+samples[i].toLowerCase()
 return ''
}
function message(g,text,id){
 g.note=text;g.until=g.time+4.5;g.call=id
}
export function start(g){
 if(g.quest||g.preflight||g.exhausted)return
 g.quest='seek';g.deadline=g.time+150;g.way=[-38,-52,'Twin Spires'];g.menu='';g.survey=false;g.hidden=false;g.keys={}
 message(g,'Recover the recorder at Twin Spires · Approach on foot','dispatch')
}
export function end(g){
 g.quest='';g.way=null;g.front=.05;g.wind=7;g.stormStart=g.time
}
export function fieldAction(g,sites){
 const a=fieldPrompt(g,sites)
 if(!a)return false
 if(a==='Transmit recorder'){
 end(g);g.result=g.win?'Signal restored':'Signal restored · +2 research'
 g.win=true;save(g);message(g,g.result,'success')
 }else if(a==='Recover recorder'){
 g.quest='return';g.way=[3,0,'Habitat'];message(g,'Recorder secured · Transmit at the habitat','returning')
 }else{
 const i=location(g,sites);g.cargo.push(i);message(g,samples[i]+' · Return to the cabin laptop','sample')
 }
 return true
}
export function tickField(g,dt){
 const left=g.deadline-g.time
 if(g.quest&&left<=0){
 end(g);g.result='Signal lost · Retry in the journal';message(g,g.result,'lost')
 }
 if(g.quest||g.dynamic){
 const phase=(g.time-g.stormStart)%260
 const dust=g.quest?clamp((150-left)/80,1):clamp(Math.min((phase-95)/55,(235-phase)/55),1)
 g.front=.05+.91*dust;g.wind=Math.round(7+27*dust)
 if(g.quest&&left<=55&&left+dt>55||!g.quest&&phase>=80&&phase-dt<80)message(g,'Dust warning · Reduced visibility ahead','storm')
 }
 const run=!g.inside&&!g.driving&&g.speed>3
 g.stamina=clamp(g.stamina+dt*(run?-4.2:(g.built.includes('farm')?11:5.5)))
 if(g.stamina<1)g.tired=true
 if(g.stamina>28)g.tired=false
 g.bpm=Math.round(66+(100-g.stamina)*.66+(run?29:!g.driving&&g.speed>.3?16:0))
 const v=g.truck
 const power=g.built.includes('solar')?clamp(Math.cos((g.hour-12)*Math.PI/12),1)*(1-g.front)*.6:0
 const docked=Math.hypot(v.x-3,v.z)<12||Math.hypot(v.x+48,v.z-60)<9
 g.charge=clamp(g.charge+dt*((docked?6:power)-(g.driving?(g.vehicle==='truck'||g.vehicle==='lab'?.104:g.vehicle==='excavator'?.13:g.vehicle==='buggy'?.049:.067)*Math.abs(v.drive)*(g.economy&&g.vehicle!=='hopper'?.75:1)+.04:0)))
}
