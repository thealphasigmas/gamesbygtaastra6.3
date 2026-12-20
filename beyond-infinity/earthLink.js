import {archive,samples,save} from './field.js'
export function enterDesk(g){
 if(g.driving||g.duo||g.preflight||g.exhausted)return
 if(!g.inside&&Math.hypot(g.x-3,g.z)>15){g.way=[3,0,'Cabin laptop'];g.note='Return to Ares Base · H';g.until=g.time+4;g.menu='';return}
 if(!g.homeRoom)Object.assign(g,{inside:true,view:true,x:.69,z:-3.85,yaw:Math.PI/2,pitch:.22,heading:Math.PI/2})
 Object.assign(g,{keys:{},speed:0,vx:0,vz:0,menu:'uplink'})
}
function write(g,who,text){
 g.mail=[...(g.mail||[]),[who,text]].slice(-16)
 save(g)
}
export function transmit(g,text,kind='message',now=Date.now()){
 if(!g.inside||g.duo||g.signal||!text.trim())return
 write(g,'Commander',text.trim().slice(0,220))
 g.signal={kind,text,at:now+2800}
}
export function receive(g,now=Date.now()){
 const s=g.signal
 if(!s||now<s.at)return
 g.signal=null
 const q=s.text.toLowerCase()
 let answer
 if(s.kind==='aid'){
 g.charge=100;g.oxygen=g.capacity;g.life.energy=g.life.water=100
 answer='Emergency reserve released at your habitat. Suit oxygen, heater, water and vehicle battery are full.'
 }else if(s.kind==='data'){
 answer='Telemetry received. We have logged your field report.'+(g.cargo.length||g.archived.length?' Select an unsent sample for Earth return.':' Survey Twin Spires on foot for volcanic ash.')
 }else if(/oxygen|battery|aid|help|power|water/.test(q))answer='Use Request aid to release emergency stores at the base. Refill outside at the lander if needed.'
 else if(/olympus|volcano|caldera/.test(q))answer='Head northeast to marker 5. Land on open ground, exit the vehicle and collect caldera breccia at the southern rim.'
 else if(/sample|rock|send|return|earth/.test(q))answer='Collect a sample on foot at sites 1–5. Bring it to this terminal and select Launch to Earth.'
 else if(/storm|wind|weather/.test(q))answer='Latest surface wind is '+Math.round(g.wind)+' m/s. '+(g.front>.4?'Stay near shelter until visibility improves.':'You have a survey window. Check your oxygen before departure.')
 else if(/hello|hey|hi\b|copy/.test(q))answer='We read you, Commander. Ares telemetry is coming through. Send a field report when ready.'
 else answer='Copy, Commander. Report logged. I can help with weather, oxygen, Olympus Mons and sample return.'
 write(g,'NASA · Mission Control',answer)
}
export function launchSample(g,id,now=Date.now()){
 if(g.duo||!g.inside||g.package||!samples[id]||g.returns?.includes(id)||![...g.archived,...g.cargo].includes(id))return
 archive(g)
 g.package={id,start:now}
 g.menu='returnFlight'
}
export function completeReturn(g){
 if(!g.package)return
 const {id}=g.package
 g.package=null;g.menu='uplink'
 if(g.returns?.includes(id))return
 g.returns=[...(g.returns||[]),id]
 write(g,'NASA · Recovery',samples[id]+' received on Earth. The laboratory has credited your colony with one research point.')
}
