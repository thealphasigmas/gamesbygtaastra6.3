import {solve} from './orbit.js'
// Ideal coplanar circular departure and arrival orbits. The transfer ellipse
// uses its own eccentric anomaly, not linear interpolation between planets.
const {PI,sqrt,cos,sin,hypot,abs,min,max}=Math
export const clamp=(v,a,b)=>min(b,max(a,v))
const a=(1+1.524)/2,e=1-1/a
export const days=365.25*a**1.5/2
export function plot(f){
 const E=solve(f*PI,e),theta=PI+(f-1)*days*2*PI/687,earth=f*days*2*PI/365.25
 const x=a*(cos(E)-e),z=a*sqrt(1-e*e)*sin(E),mx=1.524*cos(theta),mz=1.524*sin(theta)
 return {x,z,mx,mz,ex:cos(earth),ez:sin(earth),range:hypot(x-mx,z-mz)*149597870.7,velocity:29.785*sqrt(2/hypot(x,z)-1/a),delay:hypot(x-cos(earth),z-sin(earth))*499}
}
// Phase, title, order, guidance, display duration, altitude, speed,
// nominal throttle %, pitch, composite reserve cost, elapsed simulation seconds.
export const plan=[
 ['pad','Launch complex','Start countdown','Check the pad and cabin. Space confirms orders. Keep flight assist on for your first trip.',0,0,0,0,90,0,0],
 ['launch','Powered ascent','Ignition','Hold vertical, then pitch east. Throttle back through peak air pressure to protect the vehicle.',13,68,2.1,100,36,29,126],
 ['stage','Stage separation','Separate stages','Release the spent boosters. Let the core fall clear before the upper engine fires.',10,220,7.78,90,0,19,536],
 ['orbit','Parking orbit','Coast one orbit','Engines off. Wait one revolution for the departure point. An early burn misses the transfer window.',13,220,7.78,0,0,0,5860],
 ['escape','Earth departure','Burn prograde','Accelerate along the orbit until escape injection is complete. Avoid wasting fuel past cutoff.',9,500,11.36,96,0,18,6240],
 ['cruise','Solar transfer','Begin time warp','Coast around the Sun. Watch the flight path converge with Mars. No continuous thrust is needed.',16,0,0,0,0,0,days*.49*86400],
 ['correct','Course correction','Trim trajectory','Make a short correction, then coast. Keep the capsule aligned for the approach to Mars.',15,0,0,18,-3,1,days*86400-170000],
 ['approach','Mars approach','Release service module','Turn the heat shield into the flow. Aim for a shallow entry to avoid skipping or overheating.',10,125,5.65,0,-13,0,days*86400],
 ['entry','Atmospheric entry','Enter atmosphere','Hold the shield forward. Let drag slow the capsule. Keep the parachute packed above 450 m/s.',13,11,.42,0,-15,0,days*86400+246],
 ['chute','Supersonic chute','Deploy parachute','Wait for canopy inflation. Release the shield and let the chute slow you before engine handoff.',9,.24,.052,0,-80,0,days*86400+325],
 ['descent','Terminal descent','Cut chute & ignite','Brake to below 3 m/s. Keep lateral speed below 2 m/s within 12 m of the beacon. Hover takes 37% thrust.',0,0,0,85,-90,0,days*86400+355],
 ['landed','Jezero Crater','Surface operations','Landing confirmed. Depressurise the airlock before stepping outside.',0,0,0,0,0,0,0]
]
export function init(){return {training:false,checkpoint:null,i:0,phase:'pad',p:1,t:0,elapsed:0,met:0,fuel:100,alt:0,speed:0,pitch:90,throttle:0,assist:true,course:0,offset:0,trim:0,warp:1,paused:false,fail:'',count:0,view:0,yaw:0,tilt:0,zoom:1,track:0,x:0,vx:0,vy:0,warning:'',hidden:false,keys:{},hold:false}}
export function order(g){
 if(g.paused||g.fail||g.i>=11||g.count)return
 if(g.p<1){g.warning='Hold until the current manoeuvre is complete.';return}
 if(!g.i){g.count=5;return}
 begin(g,g.i+1)
}
export function begin(g,i){
 Object.assign(g,{phase:plan[i][0],i,p:0,elapsed:0,count:0,course:0,trim:0,offset:0,warning:'',warp:1,keys:{},yaw:0,tilt:0,zoom:1})
 g.checkpoint={i,fuel:g.fuel,alt:g.alt,speed:g.speed,met:g.met,track:g.track,pitch:g.pitch}
 if(i===10)Object.assign(g,{vy:-52,x:9,vx:-1.2})
}
export function retry(g){
 const cp=g.checkpoint
 if(!cp)return
 Object.assign(g,cp,{fail:'',assist:true,paused:false,hidden:false})
 begin(g,cp.i)
}
export function requirements(g){
 const {i,p}=g
 let thrust=plan[i][7]
 if(i===1&&p>.28&&p<.57)thrust=72
 if((i===2&&p<.48)||(i===6&&p>.09))thrust=0
 const pitch=i===10?-90:plan[max(0,i-1)][8]*(1-p)+plan[i][8]*p
 return {thrust,pitch}
}
function abort(g,s){g.fail=s;g.hidden=false;g.throttle=0}
export function tick(g,dt){
 if(g.paused||g.fail)return
 g.t+=dt
 if(g.count){g.count=max(0,g.count-dt);if(!g.count)begin(g,1);return}
 const {i,keys:k}=g
 if(!i||i>10||g.p>=1)return
 const step=plan[i],cp=g.checkpoint,nom=requirements(g)
 g.elapsed+=dt
 if(!g.assist){
 g.trim=clamp(g.trim+dt*32*(+!!k.w-!!k.s),-100,100)
 g.offset=clamp(g.offset+dt*12*(+!!k.d-!!k.a),-30,30)
 }else g.offset=g.trim=0
 g.throttle=clamp((nom.thrust+g.trim)/100,0,1)
 g.pitch=nom.pitch+g.offset
 if(i===10){
 const h=g.alt*1000
 if(g.assist){
 const target=-min(52,sqrt(1+7.45*h))
 g.throttle=clamp((3.71+(target-g.vy)*2.4+(h>2?3.62:1))/10,0,1)
 g.offset=clamp((-g.x*.28-g.vx*1.15)*6,-17,17)
 }else g.throttle=clamp((85+g.trim)/100,0,1)
 g.pitch=-90+g.offset
 const r=g.offset*PI/180
 g.vy+=(g.throttle*10*cos(r)-3.71)*dt;g.vx+=g.throttle*10*sin(r)*dt
 g.x+=g.vx*dt;g.alt=max(0,(h+g.vy*dt)/1000);g.speed=hypot(g.vy,g.vx)/1000
 g.p=clamp(1-g.alt/.24,0,1);g.met+=dt;g.fuel-=g.throttle*dt*1.25
 if(g.fuel<=0)return abort(g,'Landing tanks empty. Start braking later and avoid hovering.')
 if(!g.alt){
 if(abs(g.vy)>3||abs(g.vx)>2||abs(g.x)>12)return abort(g,'Unsafe touchdown. Slow below 3 m/s and steer toward the beacon.')
 g.touch=abs(g.vy);g.vx=g.vy=0;g.phase='landed';g.i=11;g.speed=g.throttle=0;g.hidden=false
 }
 return
 }
 const error=abs(g.offset)+abs(g.throttle*100-nom.thrust)*.32
 g.course=clamp(g.course+(error-4)*dt*1.75,0,100)
 if(g.course>=100)return abort(g,'Outside the flight corridor. Match the target pitch and thrust or use assist.')
 const rate=nom.thrust?clamp(g.throttle*100/nom.thrust,.01,1.22):1
 g.p=min(1,g.p+dt*rate/step[4])
 const p=g.p
 g.fuel-=dt*(step[9]*rate+abs(g.trim)*.08)/step[4]
 if(g.fuel<0)return abort(g,'Propellant exhausted. Cut thrust during coast.')
 g.met=cp.met+(step[10]-cp.met)*p
 g.alt=cp.alt+(step[5]-cp.alt)*(i===1?p*p:i===8||i===9?1-(1-p)**2:p)
 g.speed=cp.speed+(step[6]-cp.speed)*(i===8?1-(1-p)**2:p)
 if(i===5||i===6){
 g.track=i===5?p*.49:.49+p*.5
 const q=plot(g.track)
 g.alt=q.range;g.speed=q.velocity;g.delay=q.delay
 }
 if(i===7){g.alt=125+(cp.alt-125)*(1-p)**2;g.speed=2.7+2.95*p**8}
 if(g.p===1){g.throttle=0;g.warning='';g.warp=1;g.hidden=false}
}

// Rebuild the nominal starting state for an independent rehearsal.
export function rehearse(g,i){
 if(i<1||i>10||!Number.isInteger(i))return
 const step=plan[i-1]
 const track=i===6?.49:i>=7?.99:0
 const coasting=i===6||i===7
 Object.assign(g,init(),{training:true,track,met:step[10],alt:coasting?plot(track).range:step[5],
  speed:coasting?plot(track).velocity:step[6],pitch:step[8],fuel:100-plan.slice(0,i).reduce((v,row)=>v+row[9],0)})
 begin(g,i)
}
export function saveStage(g,storage,key){
 if(!g.i||g.i>=11||g.training||g.saved===g.checkpoint||!g.checkpoint)return
 storage.setItem(key,JSON.stringify(g.checkpoint))
 g.saved=g.checkpoint
}
