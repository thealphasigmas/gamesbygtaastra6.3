import {save} from './field.js'
export const personnel=['Mira','Ishan','Noor','Alejandra','Theo','Sana','Jun','Ada']
export const payloads=[
 ['Food crate','18 rations for Haven'],
 ['EVA pack','3 patches, 3 drinks and a tank refill'],
 ['Power cells','Full rover and habitat charge']
]
export const pad=[-43,64,'Supply drop']
export function persist(g){
 try{localStorage.setItem('ares-homestead-1',JSON.stringify(g.colony))}catch{g.unsaved=true}
}
export function operations(g){
 const c=g.colony
 c.ops??={roles:[],share:60,berths:2,shift:0,supply:null}
 while(c.ops.roles.length<c.crew)c.ops.roles.push(c.ops.roles.length%2?'Grid':'Crops')
 return c.ops
}
export function envelope(g,who,text){
 g.mail=[...(g.mail||[]),[who,text]].slice(-16)
 save(g)
}
export function planShift(g){
 const c=g.colony,o=operations(g),count=id=>o.roles.filter(role=>role===id).length
 const solar=Math.max(0,1-g.front)
 const harvest=Math.floor((count('Crops')*3+1)*o.share/60)
 const grid=Math.round(12*solar)+count('Grid')*8-3-c.crew-Math.round(o.share/5)
 return {harvest,grid,net:harvest-c.crew,charge:Math.round((100-o.share)*.42)}
}
export function shift(g){
 const c=g.colony,o=operations(g),p=planShift(g)
 if(!c.crew||c.food+p.net<0||c.power+p.grid<0)return
 c.sol++;o.shift++
 c.power=Math.min(100,c.power+p.grid)
 c.food+=p.net
 g.charge=Math.min(100,g.charge+p.charge)
 o.status='Sol '+c.sol+' · Harvested '+p.harvest+' rations. Crew consumed '+c.crew+'.'
 if(o.shift===1||o.shift%4===0)envelope(g,'Haven · '+personnel[o.shift%c.crew],o.status+(c.power<20?' We need another grid technician.':c.food<10?' Request food from cargo.':' Stores look good for the next shift.'))
 persist(g)
}
export function expand(g){
 const c=g.colony,o=operations(g)
 if(!c.crew||o.berths>=personnel.length||c.power<20)return
 c.power-=20;o.berths+=2;o.status='Two extra berths pressurised.'
 persist(g)
}
export function admit(g){
 const c=g.colony,o=operations(g)
 if(!c.crew||c.crew>=o.berths||c.food<8)return
 const name=personnel[c.crew++]
 c.food-=8;operations(g)
 o.status=name+' joined the crew.'
 envelope(g,'Shuttle · '+name,'I have moved into berth '+c.crew+'. Assign my shift on the Haven tab.')
 persist(g)
}
export function order(g,id){
 const o=operations(g)
 if(!g.inside||o.supply||!payloads[id])return
 o.supply={id,eta:32}
 envelope(g,'Orbital depot',payloads[id][0]+' dispatched to the Lander. Approach the capsule on foot to unload it.')
 persist(g)
}
export function collect(g){
 const o=operations(g),s=o.supply
 if(!s||s.eta>0||g.inside||g.driving||Math.hypot(g.x-pad[0],g.z-pad[1])>3.5)return
 if(s.id===0)g.colony.food+=18
 if(s.id===1){g.life.patches+=3;g.life.drinks+=3;g.oxygen=g.capacity}
 if(s.id===2){g.colony.power=100;g.charge=100}
 g.note=payloads[s.id][0]+' unloaded · '+payloads[s.id][1]
 g.until=g.time+5
 envelope(g,'Cargo manifest',g.note)
 o.supply=null
 if(g.way?.[2]===pad[2])g.way=null
 persist(g)
}
