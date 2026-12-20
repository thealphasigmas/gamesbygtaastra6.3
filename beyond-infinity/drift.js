import {Vector3 as V,Quaternion,Euler} from 'three'
export const tasks=[
 ['Free drift','Explore the station at your own pace. Tap a thruster, then coast.'],
 ['Power crossfeed','Reconnect both power feeds and return to the hatch.'],
 ['Lost telemetry','Match the drifting recorder’s speed and bring it home.']
]
export function suit(){
 return {p:new V(-1.3,.7,5),v:new V(),q:new Quaternion(),keys:{},clock:0,time:0,roll:0,pitch:-.06,yaw:0,first:false,menu:true,mode:0,step:0,assist:false,air:360,prop:100,range:3.4,hidden:false,result:'',help:false,notice:'',until:0,burn:0}
}
export function begin(g,n){
 Object.assign(g,suit(),{mode:n,menu:false,started:true})
 if(!n)g.v.set(.1,.015,-.07)
}
export const anchor=new V(0,0,-2.8)
export function recorder(t){
 return new V(4.4+.11*t,3.2+.042*t,1.55+.024*t)
}
export function objective(g){
 if(!g.mode)return
 const recover=g.mode===2&&g.step===0
 const home=g.step===(g.mode===1?2:1)
 const target=recover?recorder(g.time):new V(home?0:g.step?-7:7,0,-1.62)
 const velocity=recover?new V(.11,.042,.024):new V()
 return {target,velocity,home,label:home?'Enter airlock':recover?'Catch recorder':g.step?'Connect port feed':'Connect starboard feed',distance:g.p.distanceTo(target),relative:g.v.distanceTo(velocity)}
}
export function grab(g){
 const obj=objective(g)
 if(g.menu||g.result||!obj)return
 if(obj.distance>1.35||obj.relative>.46){
 g.notice=obj.distance>1.35?'Move within 1.35 m':'Match speed below 0.46 m/s';g.until=g.time+2;return
 }
 if(obj.home){g.result=g.mode===1?'Power restored':'Telemetry recovered';g.hidden=false;g.v.setScalar(0);return}
 g.step++;g.assist=false;g.v.setScalar(0);g.notice=g.mode===2?'Recorder secured':g.step===1?'Starboard online':'Both feeds online';g.until=g.time+3
}
export function tick(g,dt){
 if(g.menu||g.result)return
 g.time+=dt
 const k=g.keys,axis=(a,b)=>Number(!!k[a])-Number(!!k[b])
 g.roll+=axis('z','x')*dt*.97
 g.q.setFromEuler(new Euler(g.pitch,g.yaw,g.roll,'YXZ'))
 const impulse=new V(axis('d','a'),axis('e','q'),axis('s','w')).applyQuaternion(g.q)
 if(impulse.lengthSq()||k[' '])g.assist=false
 if(k[' '])impulse.copy(g.v).multiplyScalar(-1/dt)
 const obj=objective(g)
 if(g.assist&&obj){
 const desired=obj.target.clone().sub(g.p).multiplyScalar(.85).clampLength(0,1.85).add(obj.velocity)
 impulse.copy(desired).sub(g.v).multiplyScalar(2.4)
 }
 impulse.clampLength(0,k[' ']?2.4:1.24)
 if(g.mode){
 g.air=Math.max(0,g.air-dt)
 impulse.clampLength(0,g.prop/(2.1*dt))
 g.prop=Math.max(0,g.prop-impulse.length()*2.1*dt)
 if(g.air<=0||g.prop<.00001||g.mode===2&&!g.step&&recorder(g.time).distanceTo(anchor)>18){
 g.result=g.air<=0?'Oxygen depleted':g.prop<.00001?'Thrusters depleted':'Recorder out of reach';g.hidden=false;return
 }
 }
 g.burn=impulse.length()
 g.v.addScaledVector(impulse,dt).clampLength(0,3.8)
 g.p.addScaledVector(g.v,dt)
 // A low-restitution contact against the protective clearance plane.
 if(g.p.z< -1.9){g.p.z=-1.9;g.v.z=Math.abs(g.v.z)*.12}
 const normal=g.p.clone().sub(anchor)
 if(normal.length()>18){
 normal.normalize();g.p.copy(anchor).addScaledVector(normal,18)
 g.v.addScaledVector(normal,-Math.max(0,g.v.dot(normal)))
 }
}
