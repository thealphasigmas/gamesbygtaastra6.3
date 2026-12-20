import {save} from './field.js'
export const kits=[
 ['servo','Steering assist','Tighter slow turns',0],
 ['economy','Power recovery','−25% drive drain',1],
 ['torque','Motor upgrade','+20% acceleration',2]
]
const industrial={excavator:[2.4,9,.95],lab:[2.9,12,.82]}
export function fit(g,id){
 const kit=kits.find(row=>row[0]===id)
 if(!kit||kit[3]>(g.analysed||0))return
 g[id]=!g[id]
 if(!g.duo)save(g)
}
export function tunedDrive(g,profiles){
 const base=industrial[g.vehicle]||profiles[g.vehicle]||profiles.rover
 if(!g.servo&&!g.torque)return base
 const speed=Math.abs(g.truck.drive)
 const out=g.tuned??=[]
 out[0]=base[0]*(g.torque?1.2:1)
 out[1]=base[1]
 out[2]=base[2]*(g.servo?1.32-.45*Math.min(1,speed/15):1)
 return out
}
export function useTool(g){
 const dig=g.vehicle==='excavator'
 if(!g.driving||(!dig&&g.vehicle!=='lab'))return false
 function message(msg){g.note=msg;g.until=g.time+3;return true}
 if(Math.abs(g.truck.drive)>=1)return message('Brake to a stop before using equipment')
 if(g.time>=g.toolStart&&g.time-g.toolStart<2.5)return true
 if(g.charge<3)return message('Tool needs 3% charge · Return to base')
 if(!dig&&!g.ore)return message('No cores · Use the Excavator to drill first')
 if(dig){
 if(g.lastBore&&Math.hypot(g.x-g.lastBore[0],g.z-g.lastBore[1])<8)return message('Move 8 m from the previous borehole')
 g.lastBore=[g.x,g.z]
 g.ore=(g.ore||0)+1
 message('Core recovered · '+g.ore+' stored · Analyse in Mobile lab')
 }else{
 g.ore--;g.analysed=(g.analysed||0)+1
 const kit=kits.find(row=>row[3]===g.analysed)
 message(kit?kit[1]+' unlocked · Fit in Vehicles':'Core analysed · '+g.analysed+' reports')
 }
 g.charge-=3;g.toolStart=g.time;g.toolId=g.vehicle
 if(!g.duo)save(g)
 return true
}
