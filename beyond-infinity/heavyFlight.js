// Compressed training profile. Velocity is local to the selected frame.
// Each hold freezes mission time so the player can work the switches.
export const legs=[
 // name, duration, final speed, altitude km, power, commanded pitch, next switch, guidance
 ['Mars launch complex',0,0,0,0,90,'Start countdown','Set launch power to 90–100%. The flight director calls each switch.'],
 ['Vertical climb',12,860,26,95,74,'Booster cutoff','Keep both side engines firing. Ease the nose down toward the pitch marker.'],
 ['Booster cutoff',0,860,26,0,74,'Release boosters','Side engines off. Release the empty pair before the gravity turn.'],
 ['Gravity turn',19,3430,220,72,0,'Core cutoff','Pitch toward the horizon. Reduce power as the vehicle gets lighter.'],
 ['Mars parking orbit',0,3430,220,0,0,'Separate core','Core engine safe. Drop the lower stage and coast around Mars.'],
 ['Orbital coast',12,3430,220,0,0,'Ignite upper stage','Coast one accelerated orbit. Align with the departure marker.'],
 ['Earth transfer burn',13,5600,315,84,5,'Upper cutoff','Accelerate along the orbit to leave Mars. Keep the heading centred.'],
 ['Escape trajectory',0,5600,315,0,5,'Release upper stage','Burn complete. Separate the spent stage to expose the service engine.'],
 ['Interplanetary coast',22,11300,65000,0,0,'Start correction','Coast with engines off. Aim at the Earth approach marker to prepare the correction.'],
 ['Approach correction',11,11100,124,18,-6,'Engine shutdown','Use a light retrograde burn. Excess thrust spends the reserve and slows you too much.'],
 ['Earth approach',0,11100,124,0,-6,'Detach service module','Engine off. Separate the service module to uncover the heat shield.'],
 ['Capsule separation',0,11100,124,0,-6,'Orient heat shield','Turn the ablative base into the airflow before entry.'],
 ['Shield alignment',4,11080,120,0,-6,'Begin re-entry','Hold the protected side forward. The shield is passive once aligned.'],
 ['Atmospheric entry',19,150,9,0,-12,'Deploy drogues','Bank gently to hold the entry corridor. Atmospheric drag slows the capsule.'],
 ['Drogue descent',9,58,3,0,-80,'Deploy main chutes','Stabilise under the small canopies. Wait for safe speed before opening the mains.'],
 ['Pacific descent',12,7.2,0,0,-90,'Flight report','Main canopies open. Drift toward the recovery zone and prepare for splashdown.'],
 ['Splashdown',0,0,0,0,0,'','Capsule afloat. Recovery team has your position.']
]
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function vehicle(){
 return {audio:true,seated:false,armed:false,practice:false,i:0,t:0,speed:0,h:0,power:95,pitch:90,yaw:0,fuel:100,ready:true,assist:true,paused:false,clock:0,count:0,paint:0,name:'Aruna',reserve:true,rate:1,cam:0,score:0,total:0,bad:'',day:0,drift:0,serial:0}
}
export const aim=g=>{
 const [_,duration,,,power,pitch]=legs[g.i],f=duration?clamp(g.t/duration,0,1):1
 const prev=legs[Math.max(0,g.i-1)]
 return {f,power,pitch:prev[5]+(pitch-prev[5])*f,yaw:([1,3,5,6,8,9,13].includes(g.i)?Math.sin(Math.PI*f)*(g.i%2?8:-7):0)}
}
export function band(g){
 const {f}=aim(g),[,dur,end]=legs[g.i],start=legs[Math.max(0,g.i-1)][2]
 const frac=g.i===13?f*f*(3-2*f):g.i>=14?1-(1-f)**3:f
 const v=dur?start+(end-start)*frac:end
 const margin=({1:70,3:155,6:135,9:43})[g.i]||Math.max(3,v*.035)
 return {v,low:Math.max(0,v-margin),high:v+margin,margin}
}
const pilot=g=>[1,3,5,6,8,9,13].includes(g.i)
export function next(g){
 if(!g.ready||g.paused||g.bad||g.count||g.i===16)return
 if(!g.i){
  if(g.power<90)return
  g.count=5;g.ready=false;g.fuel=g.reserve?100:92
  return
 }
 enter(g,g.i+1)
}
function enter(g,i){
 g.i=i;g.t=0;g.serial++;g.ready=!legs[i][1]
 g.power=legs[i][4]
 if(i===1&&!g.assist)g.power=g.launchPower||95
 if(i===8){g.speed=24000;g.h=45065000}
 if(i===9)g.speed=legs[8][2]
 if(i===16)g.speed=0
 if(!g.ready)g.save={...g,save:null}
}
export function retry(g){
 if(g.save)Object.assign(g,g.save,{serial:g.serial+1,bad:'',paused:false,assist:true,power:legs[g.i][4]})
}
export function fly(g,dt,keys={}){
 if(g.paused||g.bad)return
 g.clock+=dt
 if(g.count){
  g.launchPower=g.power;g.count=Math.max(0,g.count-dt)
  if(!g.count)enter(g,1)
  return
 }
 if(g.ready)return
 dt*=g.rate
 const [name,dur,end,alt,power]=legs[g.i],prev=legs[g.i-1]
 dt=Math.min(dt,dur-g.t)
 g.t+=dt
 const {f,pitch,yaw}=aim(g)
 const {v,margin}=band(g)
 if(pilot(g)){
  if(g.assist){
   g.pitch+=(pitch-g.pitch)*Math.min(1,dt*6)
   g.yaw+=(yaw-g.yaw)*Math.min(1,dt*5)
   if(power)g.power=clamp(power+(v-g.speed)*(g.i===9?-1:1)*.35,0,100)
  }else{
   g.pitch=clamp(g.pitch+((+!!keys.up)-(+!!keys.down))*dt*14,-90,90)
   g.yaw=clamp(g.yaw+((+!!keys.right)-(+!!keys.left))*dt*15,-45,45)
   if(power)g.power=clamp(g.power+((+!!keys.gas)-(+!!keys.brake))*dt*34,0,100)
  }
 }else {g.pitch=pitch;g.yaw=yaw}
 const error=Math.hypot(pitch-g.pitch,yaw-g.yaw)
 if(power){
  const dv=(end-prev[2])/dur
  g.speed+=dv*dt*g.power/power*Math.cos(error*Math.PI/180)
  g.fuel=Math.max(0,g.fuel-dt*g.power/power*({1:23,3:33,6:23,9:5})[g.i]/dur)
  if(!g.fuel)g.bad='Propellant depleted. Reduce power to conserve fuel.'
 }else g.speed=g.i===8?24000+7900*f:v
 if(g.i===8){g.day=259*f;g.h=65000+45000000*(1-f)}
 else g.h=prev[3]+(alt-prev[3])*(g.i===1?f*f:g.i>=13?1-(1-f)**2:f)
 if(g.i===13)g.drift+=(g.yaw-yaw)*dt*.09
 if(pilot(g)){
  g.total+=dt
  if(error<6&&(!power||Math.abs(g.speed-v)<margin))g.score+=dt
  if(error>32)g.bad='Outside the steering corridor. Follow the pitch and heading markers.'
  if(power&&Math.abs(g.speed-v)>margin*2.2)g.bad=g.speed<v?'Below target speed. Follow the recommended throttle.':'Above target speed. Follow the recommended throttle.'
 }
 if(f>=1&&!g.bad){
  if(power&&Math.abs(g.speed-v)>margin)g.bad='Missed the cutoff speed window. Trim power toward the target.'
  else if(error>10)g.bad='Alignment missed. Bring both steering errors within 10°.'
  else if(g.i===15)enter(g,16)
  else g.ready=true
 }
}

// The guarded separation bus is shared by the instrument panel and keyboard.
export const needsArm=i=>[2,4,7,10,13,14].includes(i)
export function seatCommand(g){
 if(!g.ready||g.paused||g.bad||g.count||g.i>=16)return false
 if(g.seated&&needsArm(g.i)&&!g.armed)return false
 if(!g.i&&g.power<90)return false
 g.armed=false
 next(g)
 return true
}
export function approach(g){
 const {name,paint,audio}=g
 Object.assign(g,vehicle(),{name,paint,audio,seated:true,practice:true,armed:false,pitch:5,fuel:21})
 enter(g,8)
}
