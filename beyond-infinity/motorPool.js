import {blocked,stop,note} from './roamLogic.js'
export const vehicles=[
 ['rover','Rover','Science'],['buggy','Buggy','Electric'],['truck','Truck','Pressurised'],
 ['rally','Rally','4×4 sport'],['rescue','Rescue','6×6 utility'],['hopper','Hopper','1-seat heli'],
 ['excavator','Excavator','Drill'],['lab','Mobile lab','Analyse']
]
export function board(g,id){
 if(g.inside||g.altitude||g.exhausted||g.preflight||!vehicles.some(v=>v[0]===id))return false
 const v=g.truck
 let spot
 if(g.driving||Math.hypot(g.x-v.x,g.z-v.z)<4.4)spot=[v.x,v.z]
 for(let r=0;r<=18&&!spot;r+=3)for(let i=0;i<12;i++){
 const x=g.x+r*Math.sin(g.yaw+i*Math.PI/6),z=g.z-r*Math.cos(g.yaw+i*Math.PI/6)
 if(Math.hypot(x,z)>330||blocked(g,x,z,true)||g.peer&&Math.hypot(g.peer.x-x,g.peer.z-z)<4)continue
 spot=[x,z];break
 }
 if(!spot){g.poolError='Move to open ground and try again.';return false}
 stop(g)
 const [x,z]=spot
 const heading=g.duo&&g.way?Math.atan2(g.way[0]-x,z-g.way[1]):g.yaw
 Object.assign(v,{x,z,heading,steer:0,suspension:undefined})
 Object.assign(g,{x,z,vehicle:id,driving:true,suitAction:"board",view:false,pitch:.24,yaw:heading,menu:'',poolError:'',route:null,viewLock:0,vertical:0})
 note(g,id==='excavator'?'Stop · Q to drill · Move 8 m for a new core':id==='lab'?'Stop · Q to analyse a drilled core':id==='hopper'?'Climb with R · Descend with F':'WASD to drive · Space to brake · E to exit')
 return true
}
