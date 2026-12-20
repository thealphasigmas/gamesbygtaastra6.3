// The high bit distinguishes rescue rooms. Lower bits record the two confirmations.
// Keeping this flag in the existing ready mask preserves already-open rooms.
export const LIGHTS=4
export const route=[
 [110,-145,'South shelf'],[106,-91,'Basalt pass'],[82,-38,'Valley mouth'],
 [59,-17,'Emergency landing'],[59,-17,'Crew transfer'],[9,13,'Ares Base']
]
export function inZone(stage,x,z){
 const point=route[stage]
 return !!point&&Math.hypot(x-point[0],z-point[1])<(stage===4?6:10)
}
export function validAction(stage,role,x,z,vehicle,altitude){
 if(!Number.isInteger(stage)||stage<0||stage>=route.length)return false
 if(stage===5&&role===1)return vehicle==='rescue'
 if(!inZone(stage,x,z))return false
 if(role===0)return vehicle==='rescue'
 if(stage<3)return vehicle==='hopper'&&altitude>=3
 return vehicle==='hopper'&&altitude===0
}
