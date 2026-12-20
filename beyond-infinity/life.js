// All values are game resources, tuned to the compressed duration of a field trip.
const clamp = n => Math.max(0,Math.min(100,n))
const modes = {assisted:0,standard:1,expedition:1.55}

export function initLife(g){
 g.life={mode:g.life?.mode||'standard',integrity:100,water:100,energy:100,cold:0,dose:0,patches:2,drinks:2,lastHit:-Infinity}
 g.cause=''
 return g
}

export function serviceLife(g){
 initLife(g)
 return g.life
}

export function useSupply(g,action){
 const l=g.life
 if(!l||g.exhausted||g.preflight||l.mode==='assisted')return
 if(action==='patch'&&l.patches&&l.integrity<100){
  l.patches--
  l.integrity=clamp(l.integrity+40)
 }
 if(action==='drink'&&l.drinks&&l.water<100){
  l.drinks--
  l.water=clamp(l.water+42)
 }
}

export function sunEvent(g){
 // Deterministic on the same simulated clock as the weather. Both stop in menus.
 const phase=g.time%420
 const sheltered=g.inside||g.inCave||Math.hypot(g.x+48,g.z-60)<5
 return {sheltered,active:phase>=240&&phase<310,seconds:Math.ceil(phase>=310?660-phase:phase>=240?310-phase:240-phase)}
}

function rescue(g,cause){
 g.cause=cause
 g.exhausted=true
 g.survey=false
 g.hidden=false
 g.menu='rescue'
 g.keys={}
 g.vx=g.vz=g.speed=0
 if(g.truck)g.truck.drive=0
}

export function collisionLife(g,speed){
 if(g.inside||g.exhausted||g.menu||g.preflight||g.paused)return
 const l=g.life||serviceLife(g)
 const impact=Math.abs(speed)-(g.driving?5:3.8)
 if(impact<=0||g.time-l.lastHit<2||!modes[l.mode])return
 l.lastHit=g.time
 l.integrity=clamp(l.integrity-Math.ceil(Math.min(42,impact*3.1+3)*modes[l.mode]))
 if(l.integrity<=0)rescue(g,'Suit breach')
}

export function tickLife(g,dt){
 if(g.paused||g.menu||g.preflight||g.exhausted||dt<=0)return
 const l=g.life||serviceLife(g),factor=modes[l.mode]
 if(!factor)return
 const event=sunEvent(g)
 if(g.inside){
  l.cold=clamp(l.cold-dt*4)
  l.energy=clamp(l.energy+dt*1.6)
  return
 }
 const effort=g.driving?.18:Math.min(1,(g.speed||0)/5)
 const coldLoad=clamp(-(g.weather?.air??-40))/100
 const leakage=(100-l.integrity)/100
 l.water=clamp(l.water-dt*factor*(.105+.104*effort))
 l.energy=clamp(l.energy-dt*factor*(.054+.109*coldLoad+(g.torch?.045:0)+.11*leakage))
 l.cold=clamp(l.cold+dt*(l.energy>0?-2:factor*(.48+1.12*coldLoad)))
 if(event.active&&!event.sheltered)l.dose=clamp(l.dose+dt*factor*(g.driving?.62:1.04))
 if(event.active&&!event.sheltered||l.cold>0||l.water<15)g.bpm=Math.min(196,(g.bpm||70)+15)
 if(!l.water)rescue(g,'Dehydration')
 else if(l.dose>=100)rescue(g,'Radiation limit reached')
 else if(l.cold>=100)rescue(g,'Suit heating failure')
}

export function warning(g){
 const l=g.life
 if(!l||!modes[l.mode]||g.exhausted||g.inside)return ''
 const e=sunEvent(g)
 if(l.cold>0)return 'Heat offline · Return to base'
 if(l.water<23)return l.drinks?'Drink water · J':'Water low · Refill at H or L'
 if(l.integrity<42||g.time-l.lastHit<6)return l.patches?'Suit damage · Patch in J':'Suit damage · Refill at H or L'
 if(e.active)return e.sheltered?'Sheltered · '+e.seconds+' s':'Solar storm · '+e.seconds+' s · Seek shelter'
 if(e.seconds<=60&&!e.sheltered)return 'Solar storm in '+e.seconds+' s · Find cover'
 if(l.energy<22)return 'Heater battery low · Refill at H or L'
 return ''
}
