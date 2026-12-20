// Run with node physics.test.mjs. These deterministic fixtures exercise the SI
// rigid body and contact model without a browser or a renderer.
import { strict as assert } from 'node:assert'
import { Physics } from './physics.js'
import { cars } from './cars.js'

const dt = 1/120
const pristine = {steering:0, engine:0, brakes:0, wheels:[0,0,0,0]}
const drive = {throttle:1, steer:0, brake:0, assist:'Assisted'}
const stop = {...drive, throttle:0, brake:1}
const coast = {...drive, throttle:0, clutch:true}
const ramp = (height=()=>0,obstacles=[])=>({
  width:40, length:3000, height, center:()=>0, ground:(x,s)=>height(s),obstacles
})
function simulate(p, input, until, maxSteps=1800){
  let k=0
  while(k<maxSteps && !until(p)){
    p.step(dt,input,pristine)
    assert(Number.isFinite(p.position.lengthSq()))
    assert(Math.abs(p.quaternion.length()-1)<1e-6)
    k++
  }
  return k*dt
}
const flat = ramp()
const results=[]
for(const spec of cars){
  const p=new Physics(flat,spec)
  const budget=Math.max(15,1.15*(spec.target100||0))
  const time=simulate(p,drive,p=>p.velocity.length()>=100/3.6,Math.ceil(120*budget))
  assert(time>1.8&&time<budget&&p.velocity.length()>=100/3.6, spec.name+' acceleration')
  const start=p.position.z
  simulate(p,stop,p=>p.velocity.length()<.2)
  const metres=start-p.position.z
  assert(metres>23&&metres<60, spec.name+' braking')
  results.push({car:spec.name,'0–100 km/h (s)':time.toFixed(2),'100–0 km/h (m)':metres.toFixed(1)})
  simulate(p,stop,p=>p.gear===-1&&p.velocity.z>1,300)
  assert(p.velocity.z>1, spec.name+' reverse')
  p.reset()
  assert(p.velocity.length()===0&&p.distance===0)
  simulate(p,coast,()=>false,240)
  assert(p.velocity.length()<.02,'No phantom acceleration on level road')
  // A bent centreline must never pull an unsteered car in normal driving.
  const bend={...flat,width:500,center:s=>Math.max(0,s-12)*.15}
  for(const assist of ['Assisted','Simulation','Beginner']){
    const lane=new Physics(bend,spec)
    lane.velocity.z=-20
    simulate(lane,{...coast,assist},()=>false,240)
    if(assist==='Beginner')assert(lane.position.x>.1,'Beginner route aid')
    else assert(Math.abs(lane.position.x)<1e-5 && lane.steer===0,assist+' does not steer itself')
  }
  const tap=new Physics(flat,spec)
  tap.velocity.z=-30
  simulate(tap,{...coast,steer:1},()=>false,12)
  simulate(tap,coast,()=>false,228)
  assert(tap.position.x>.04&&tap.position.x<2,'A steering tap is a fine correction')
  assert(tap.steer===0&&Math.abs(tap.omega.y)<.03,'Released steering settles without unwanted rotation')
  const connected=new Physics(flat,spec),disconnected=new Physics(flat,spec)
  connected.velocity.z=disconnected.velocity.z=-24
  simulate(connected,{...coast,clutch:false},()=>false,240)
  simulate(disconnected,coast,()=>false,240)
  assert(connected.velocity.length()<disconnected.velocity.length()-.45,'Lift-off engine braking')
  assert(disconnected.velocity.length()<24,'Rolling resistance and drag')
  for(const steer of [-1,1]){
    p.reset()
    simulate(p,{...drive,steer},()=>false,120)
    assert(p.position.x*steer>0,'Steering sign')
  }
  p.reset()
  const manual={...drive,manual:true,shift:1}
  p.step(dt,manual,pristine)
  assert.equal(p.gear,2)
  p.step(dt,{...manual,shift:-1},pristine)
  assert.equal(p.gear,1)
  const onIce=new Physics(flat,spec)
  onIce.velocity.z=-100/3.6
  simulate(onIce,{...stop,grip:.45},p=>p.velocity.length()<.2)
  assert(-onIce.position.z-5>metres*1.5,'Stopping distance increases on ice')
  const broken=new Physics(flat,spec)
  for(let k=0;k<240;k++)broken.step(dt,drive,{...pristine,engine:1})
  assert(broken.velocity.length()<.05,'Destroyed engine provides no torque')
  let hit=0
  const barrier={x:0,z:-45,w:18,d:.1,y:0,h:3}
  const crash=new Physics(ramp(undefined,[barrier]),spec,v=>{hit=Math.max(hit,v)})
  crash.velocity.z=-110 // 396 km/h into a 10 cm concrete barrier
  simulate(crash,coast,()=>hit>0,80)
  assert(hit>100&&crash.position.z>-45&&crash.velocity.z>0,'No tunnelling through barrier')
  // Compare translational and rotational kinetic energy per unit mass.
  // Rotation must mirror with the contact side, including glancing pillar
  // strikes where the overlap along the lateral axis is only a few cm.
  const retained=(state,speed)=>{
    const omega=state.omega.clone().applyQuaternion(state.quaternion.clone().invert())
    return (state.velocity.lengthSq()+omega.dot(omega.clone().divide(state.invI)))/(speed*speed)
  }
  assert(retained(crash,110)<.05,'Head-on crash must absorb most kinetic energy')
  let left
  for(const side of [-1,1]){
    const pillar={...barrier,x:side*spec.width*.46,w:.26}
    let point
    const clip=new Physics(ramp(undefined,[pillar]),spec,(speed,x)=>{point=x})
    clip.velocity.z=-110
    simulate(clip,coast,()=>point!==undefined,80)
    assert(point*side>0, spec.name+' correct contact side')
    assert(clip.omega.y*side<-.5, spec.name+' off-centre collision must rotate the chassis')
    assert(retained(clip,110)<.7,'No excess energy after glancing impact')
    if(side<0)left=clip.omega.y
    else assert(Math.abs(left+clip.omega.y)<.01,'Symmetric left and right yaw')
  }
  let breaks=0,incident=0,solidHit=false
  const cone={...barrier,z:-13,w:.3,h:.65,mass:8,kind:'breakable',
    break(speed,v){
      assert.equal(this.broken,true)
      assert(Math.abs(speed-v.length())<1e-6)
      incident=speed;breaks++
      v.set(0,0,0) // event data must be independent of the live chassis
    }}
  const props=new Physics(ramp(undefined,[cone]),spec,()=>{solidHit=true})
  props.velocity.z=-30
  simulate(props,coast,p=>p.position.z<-24,110)
  assert.equal(breaks,1)
  assert(!solidHit&&props.position.z<-24&&props.velocity.length()>incident*.95,'Breakable prop should transfer little momentum')
  const damaged=new Physics(flat,spec)
  for(let k=0;k<120;k++)damaged.step(dt,drive,{...pristine,gearbox:1})
  assert(damaged.velocity.length()<3,'Failed transmission reduces wheel torque')
  const heated=new Physics(flat,spec)
  for(let k=0;k<1200;k++)heated.step(dt,drive,{...pristine,radiator:1})
  assert(heated.temperature>110&&heated.temperature<=150,'Broken radiator raises coolant temperature')
  heated.step(dt,drive,pristine)
  assert(heated.temperature<100,'Repair restores normal cooling')
  const parked=new Physics(ramp(s=>-.33*s),spec)
  simulate(parked,{...coast,handbrake:true},()=>false,360)
  assert(Math.abs(parked.position.z+5)<.03,spec.name+' handbrake on 33% dry grade')
  simulate(parked,stop,()=>false,360)
  assert(parked.position.z>-4.95&&parked.velocity.z>.1,spec.name+' reversing uphill')
  const downhill=new Physics(ramp(s=>-.25*s),spec)
  simulate(downhill,coast,()=>false,120)
  const expected=9.81*.25/Math.sqrt(1+.25**2)
  assert(Math.abs(downhill.velocity.length()-expected)<.3,'Gravity on 25% grade with rolling and aerodynamic drag')
  let landing
  const jumper=new Physics(ramp(s=>s<35?0:-9),spec,(v,x)=>{landing={v,x}})
  jumper.velocity.z=-35
  simulate(jumper,coast,p=>!p.grounded)
  assert(!jumper.grounded,'Lost contact over edge')
  simulate(jumper,coast,()=>Boolean(landing))
  assert(landing.v>8&&Math.abs(landing.x)<.01,'Level landing distributed across both sides')
}
console.table(results)
console.log('All chassis passed acceleration, braking, reverse, reset, coasting, manual steering, steering return, Beginner assistance, lift-off, shifting, ice, engine damage, barrier, energy, rotation, breakable prop, transmission, cooling, slope and airborne checks.')
