// Four suspension probes on a six-degree rigid body. SI throughout. Forces and
// inertia are divided by chassis mass, so forces below have units of m/s².
import {Vector3 as V, Quaternion, MathUtils} from 'three'
const {abs,min,max,sign,sqrt,atan} = Math, clamp=MathUtils.clamp
const X=new V(1,0,0), Y=new V(0,1,0), Z=new V(0,0,-1)
const a=new V(), b=new V(), n=new V(), r=new V(), pv=new V(), point=new V()
const lateral=new V(), longitudinal=new V(), acceleration=new V(), torque=new V()
const fw=new V(),up=new V(),right=new V(), prevV=new V(), dq=new Quaternion(), inverse=new Quaternion()
const tangentDir=new V(), impactLocal=new V(), impactDelta=new V()
const lerp=(x,y,k)=>x+(y-x)*k
const align=(x,y,amount)=>x+clamp(y-x,-amount,amount)
// Tuning assumptions, not measured spring curves or safety data. Order:
// sprung ride Hz, bump/rebound damping ratios, usable bump stroke in mm,
// peak dry friction, rack gain, brake gain, roll-bar coupling, CG / height,
// front static fraction, rear spring multiplier, landing energy tolerance.
// Long-travel trucks trade body control for stroke. Touring saloons use
// compliant springs with controlled rebound. Short track cars stop sooner
// on tarmac and bottom earlier. Price itself is not a physical parameter.
const calibrations={
 'Rolls-Royce Cullinan': [1.37,.55,.86,161,1.035,.955,1.06,.316,.388,.524,1.06,1.13],
 'Toyota Fortuner':        [1.56,.51,.74,157,.945,.96,.94,.220,.403,.535,1.07,1.10],
 'Rolls-Royce Phantom VIII':[1.39,.55,.84,119,1.09,.91,1.04,.256,.373,.518,1.05,1.02],
 'Mercedes-AMG G 63':      [1.78,.62,.80,146,1.03,.97,1.09,.284,.400,.532,1.10,1.06],
 'Mahindra Thar Roxx':     [1.45,.51,.69,177,.904,.93,.89,.195,.418,.532,1.09,1.17],
 'Maruti Suzuki Swift':    [1.81,.52,.70,100,.986,1.08,.97,.218,.367,.604,1.11,.92],
 'Mahindra Scorpio-N':     [1.59,.54,.73,153,.963,.98,.96,.228,.408,.547,1.10,1.07],
 // Rear-engine city car, front-drive hatches and heavy utility vehicles
 // use different axle load distributions, rack curves and roll control.
 'Tata Nano':                 [1.67,.48,.64, 86,.873,.94,.86,.157,.366,.428,1.12,.87],
 'Maruti Suzuki Alto K10':    [1.84,.50,.68, 93,.929,1.06,.93,.194,.365,.606,1.09,.89],
 'Maruti Suzuki WagonR':      [1.65,.49,.69,108,.925,.99,.93,.201,.388,.593,1.10,.94],
 'Hyundai Creta':             [1.72,.55,.76,128,1.03,1.01,1,.239,.383,.586,1.08,1.01],
 'Toyota Innova Crysta':      [1.52,.50,.72,144,.94,.953,.946,.21,.402,.536,1.12,1.05],
 'Range Rover Autobiography': [1.46,.58,.85,164,1.06,.968,1.07,.351,.383,.522,1.08,1.12],
 'Stretch Limousine':         [1.40,.56,.84,112,1.00,.945,.92,.299,.375,.483,1.09,.94],
 'Open Dune Buggy':           [1.61,.52,.79,204,.97,1.12,.97,.165,.331,.419,1.09,1.31],
 '4×4 Desert Buggy':          [1.53,.58,.83,244,.988,1.04,.99,.172,.342,.477,1.08,1.43],
 track:    [2.54,.67,.87, 74,1.285,1.05,1.22,.307,.359,.446,1.03,.82],
 gt:       [2.08,.60,.79, 98,1.16,1.04,1.10,.260,.376,.528,1.06,.94],
 muscle:   [1.81,.57,.71,108,1.05,1.02,1.01,.230,.394,.545,1.05,.95],
 rally:    [1.89,.57,.81,141,1.12,1.05,1.08,.239,.391,.548,1.05,1.15],
 economy:  [1.72,.49,.67,107,.936,1.04,.94,.204,.386,.601,1.08,.91],
 sedan:    [1.64,.53,.77,118,1.02,.97,1.02,.229,.375,.532,1.09,1.00],
 crossover:[1.71,.56,.72,133,.997,1.00,1.02,.236,.391,.555,1.08,1.02],
 utility:  [1.55,.54,.72,165,.941,.95,.93,.219,.406,.533,1.11,1.11],
 commercial:[1.60,.56,.69,141,.92,.90,.91,.194,.423,.528,1.17,1.01],
 raid:     [1.47,.58,.78,229,.953,.92,.97,.193,.427,.540,1.07,1.32],
}
export function setup(spec){
 const type=spec.type||''
 const group=/supercar|hypercar|V12|Mid-engine|Endurance/i.test(type)?'track':
  /rally|gravel|hot hatch/i.test(type)?'rally':
  /muscle|pony|classic/i.test(type)?'muscle':
  /desert|trophy|lifted/i.test(type)?'raid':
  /van|MPV/i.test(type)?'commercial':
  /SUV|4×4|pickup/i.test(type)?'utility':/crossover/i.test(type)?'crossover':
  /urban|city|compact/i.test(type)?'economy':
  /GT|coupe|sport|touring|roadster/i.test(type)?'gt':'sedan'
 const personal=calibrations[spec.name]
 const [hz,compression,rebound,mm,grip,steer,braking,bar,cg,front,axle,landing]=personal||calibrations[group]
 // Within a class, the longer wheelbase gets a gentler primary ride,
 // while a larger tyre gives a little extra stroke and landing clearance.
 const lengthFactor=personal?1:clamp(Math.sqrt(2.72/spec.wheelbase),.92,1.09)
 const wheelFactor=personal?1:clamp(Math.sqrt(spec.radius/.35),.88,1.16)
 const springHz=hz*lengthFactor,travel=mm*.001*wheelFactor
 const frontLoad=!personal&&spec.drive==='FWD'?.60:front
 const wheelRate=spec.mass*.5*(2*Math.PI*springHz)**2
 const loose=travel>.195?1:travel>.15?.55:travel>.12?.28:0
 // A soft off-road casing builds lateral force more slowly on hard surfaces.
 // The long saloon needs additional low-speed rack angle for tight corners.
 const casing=clamp(1+.22*(grip-1)-.115*loose,.84,1.09)
 const lowRack=spec.name==="Tata Nano"?.16:clamp((spec.wheelbase-3.25)*.095,0,.19)
 return {springHz,compression,rebound,travel,grip,steer,braking,bar,cg,front:frontLoad,axle,landing,
   frontRate:wheelRate*frontLoad,rearRate:wheelRate*(1-frontLoad)*axle,loose,casing,lowRack}
}
export class Physics {
 constructor(world,spec,onHit=()=>{}){
   this.world=world; this.spec=spec; this.onHit=onHit
   this.position=new V(); this.velocity=new V(); this.omega=new V(); this.quaternion=new Quaternion()
   const {height:h,width:w,length:l,drag,hp,gears}=spec
   this.setup=setup(spec)
   this.cg=h*this.setup.cg
   this.invI=new V(11/(l*l+h*h),10/(l*l+w*w),9/(w*w+h*h))
   this.travel=this.setup.travel
   this.mu=this.setup.grip
   // Rearward static balance on mid-engined cars, forward on front-drive.
   this.balance=this.setup.front
   this.cz=(.5-this.balance)*spec.wheelbase
   const vmax=Math.cbrt(hp*745.7*.84/(.6125*drag))
   // Gear speed at redline in m/s, including final drive. Power and drag
   // determine the nominal top gear. A grade can carry the car beyond it.
   this.redlines=spec.gearKmh?.map(kmh=>kmh/3.6)??Array.from({length:gears},(_,i)=>vmax*1.05*Math.pow(4.55,i/(gears-1)-1))
   this.suspension=[0,0,0,0]; this.wheelSpins=[0,0,0,0]
   this.wheelSpeed=[0,0,0,0]
   this.contacts=Array.from({length:8},()=>({offset:new V(),normal:new V(),depth:0}))
   this.reset()
 }
 reset(s=5){
   const w=this.world
   // Recover before the launch lip if a reset would straddle a cliff.
   if(abs(w.height(s-3)-w.height(s+3))>12)s-=8
   this.position.set(w.center(s),w.height(s)+.013,-s)
   const dx=(w.center(s+1)-w.center(s-1))*.5
   const h=w.smoothHeight || w.height
   const slope=(h(s+1)-h(s-1))*.5
   this.quaternion.setFromAxisAngle(Y,-atan(dx)).multiply(dq.setFromAxisAngle(X,atan(slope/sqrt(1+dx*dx))))
   this.velocity.set(0,0,0); this.omega.set(0,0,0)
   this.command=this.spin=this.steer=this.slip=this.gForce=this.distance=this.lock=this.reverseTime=this.delay=0
   this.gear=1; this.rpm=850; this.grounded=true;this.throttle=0;this.stopping=false
   this.suspension.fill(0); this.wheelSpins.fill(0);this.wheelSpeed.fill(0)
   this.temperature=88;this.lastShock=0;this.rotor=24;this.pressure=0;this.fade=0;this.tyreWear=0;this.fuel=1;this.clutchHeat=0
   this.loop=null;this.lastContact=null;this.turnTime=0;this.turnSign=0
   this.roadGrip=1;this.lateralG=0;this.longitudinalG=0
   this.loads=[0,0,0,0]
 }
 // Ground tangent at each wheel. Filter the stair profile only for normal
 // estimation. Contact height always uses the actual surface.
 normal(x,s){
   const w=this.world
   if(w.pass||w.roam||w.branchAt?.(x,s)){
     // A free-roam vehicle can approach a berm or ramp in any direction.
     // Use the same 2-D surface as the skid marks, scenery and reset code.
     const dx=(w.ground(x-.13,s)-w.ground(x+.13,s))/.26
     // The lane's transition still contains partial treads at each edge.
     // Sample across one tread length there to avoid a vertical normal.
     const span=w.stairs?.9:.13
     const dz=(w.ground(x,s+span)-w.ground(x,s-span))/(2*span)
     return n.set(clamp(dx,-3,3),1,clamp(dz,-3,3)).normalize()
   }
   const onRoad=abs(x-w.center(s))<w.width*.5-.01
   const f=w.smoothHeight||w.height
   let dz=onRoad?(f(s+.15)-f(s-.15))/.3 : (w.ground(x,s+.15)-w.ground(x,s-.15))/.3
   // Resolve part of the tread profile beneath the tyre on discrete steps.
   // A finite contact length softens the discontinuity across a tread edge.
   if(onRoad&&abs(f(s)-w.height(s))>.0001){
     const span=this.spec.radius*3
     const treadSlope=(w.height(s+span*.5)-w.height(s-span*.5))/span
     dz=lerp(dz,treadSlope,.34)
   }
   const r=w.rampAt?.(x,s)
   if(r){const u=s-r.s+r.len,q=x-r.x;dz+= (r.rise(u+.1,q)-r.rise(u-.1,q))*5;return n.set((r.rise(u,q-.1)-r.rise(u,q+.1))*5,1,dz).normalize()}
   const dx=onRoad?0:(w.ground(x-.15,s)-w.ground(x+.15,s))/.3
   return n.set(abs(dx)>4?0:dx,1,abs(dz)>4?0:dz).normalize()
 }
 hit(speed,x,y,z,kind="ground",velocity=this.velocity){
   if(this.hitSpeed>0&&abs(speed-this.hitSpeed)<.15&&abs(z-this.hitZ)<.02&&x*this.hitX<0){
     this.hitX=0
     return
   }
   if(speed>this.hitSpeed){this.hitSpeed=speed; this.hitX=x; this.hitY=y; this.hitZ=z; this.hitKind=kind; this.hitMotion=velocity.clone()}
 }
 // Solve the point impulse using the directional effective mass. Angular
 // impulses are applied in principal axes, then transformed back into world.
 impulse(axis,delta,maxImpulse=Infinity){
   impactLocal.crossVectors(r,axis).applyQuaternion(inverse)
   impactDelta.copy(impactLocal).multiply(this.invI)
   const impulse=min(maxImpulse,delta/(1+impactLocal.dot(impactDelta)))
   this.velocity.addScaledVector(axis,impulse)
   this.omega.addScaledVector(impactDelta.applyQuaternion(this.quaternion),impulse)
   return impulse
 }
 impact(depth,friction,restitution,kind="ground",motion=null){
   const v=this.velocity, o=this.omega
   pv.crossVectors(o,r).add(v)
   if(motion)pv.sub(motion)
   const speed=-pv.dot(n)
   // Separate overlapping geometry without adding kinetic energy.
   this.com.addScaledVector(n,min(depth,.65)*.77)
   if(speed<=0)return
   if(speed>3){
     a.copy(r).applyQuaternion(inverse)
     this.hit(speed,a.x,a.y+this.cg,a.z+this.cz,kind,v)
   }
   // Crush absorbs a larger fraction of the energy at high approach speeds.
   // Disable restitution for tiny contacts so a roof can settle on the ground.
   const bounce=restitution*min(1,max(0,speed-.7))/(1+speed*.022)
   const normalImpulse=this.impulse(n,speed*(1+bounce))
   // Friction acts on slip AFTER the normal impulse. The cap prevents
   // glancing impacts from removing all of the velocity along the barrier.
   pv.crossVectors(o,r).add(v)
   if(motion)pv.sub(motion)
   tangentDir.copy(n).multiplyScalar(pv.dot(n)).sub(pv)
   const slip=tangentDir.length()
   if(slip>1e-6)this.impulse(tangentDir.divideScalar(slip),slip,friction*normalImpulse)

 }
 // Oriented body vs static barriers. At driving speeds a fixed step travels
 // substantially less than half a chassis length. Axes include the two
 // horizontal body axes to avoid snagging against barrier segment seams.
 barriers(dt){
   const w=this.world,c=this.com
   const list=w.obstacleBins?w.obstacleBins[Math.floor(-c.z/10)]:w.obstacles
   if(!list)return
   const {length:l,width:ww,height:h}=this.spec
   const t=ww*.484, k=l*.493, hw=h*.34
   point.copy(c).addScaledVector(fw,this.cz).addScaledVector(up,h*.46-this.cg)
   if(w.pass){
     const track=w.locate(point.x,point.z),side=sign(track.q)
     const edge=side<0?w.width*.5:track.edge
     n.set(-side*track.cs,0,-side*track.sn).normalize()
     const rr=n.dot(right),rf=n.dot(fw)
     const depth=abs(track.q)+t*abs(rr)+k*abs(rf)+hw*abs(n.dot(up))-edge+.23
     if(depth>0){
       r.copy(point).sub(c).addScaledVector(fw,-k*clamp(rf*12,-1,1)).addScaledVector(right,-t*clamp(rr*12,-1,1))
       r.y=clamp(r.y-.12*h,-.25*h,.22*h)
       this.impact(depth,.13,.14,'guardrail')
     }
   }
   const rx=t*abs(right.x)+k*abs(fw.x)+hw*abs(up.x)
   const rz=t*abs(right.z)+k*abs(fw.z)+hw*abs(up.z)
   const ry=t*abs(right.y)+k*abs(fw.y)+hw*abs(up.y)
   let rail=false
   const vxStep=this.velocity.x*dt, vzStep=this.velocity.z*dt
   for(const ob of list){
     if(ob.broken)continue
     const x=point.x-ob.x,z=point.z-ob.z
     let px=rx+ob.w*.5-abs(x),pz=rz+ob.d*.5-abs(z)
     if(px<=0||pz<=0||point.y-ry>ob.y+ob.h||point.y+ry<ob.y)continue
     if(ob.kind==='guardrail'){
       // Use the continuous local road tangent rather than the tiny flat
       // end-caps where neighbouring steel rail segments meet.
       if(rail)continue
       const s=-point.z
       const offset=point.x-w.center(s),side=sign(offset)
       const slope=(w.center(s+1)-w.center(s-1))*.5
       n.set(-side,0,-side*slope).normalize()
       const rf=n.dot(fw), rr=n.dot(right)
       const overlap=t*abs(rr)+k*abs(rf)+hw*abs(n.dot(up))+(abs(offset)-w.width*.5+.27)*abs(n.x)
       if(overlap<=0)continue
       r.copy(point).sub(c).addScaledVector(fw,-k*clamp(rf*13,-1,1)).addScaledVector(right,-t*clamp(rr*13,-1,1))
       r.y=clamp(r.y-.12*h,-.25*h,.22*h)
       this.impact(overlap,.12,.18,"guardrail")
       rail=true
       continue
     }
     // Pick the last separating axis crossed during this tick. Selecting
     // only the smallest final overlap incorrectly turns high-speed offset
     // head-on collisions into shallow side grazes.
     let penetration=min(px,pz), entry=Infinity
     n.set(px<pz?sign(x):0,0,px<pz?0:sign(z))
     const dx=-vxStep*sign(x), dz=-vzStep*sign(z)
     if(dx>0&&dx>=px){entry=px/dx;penetration=px;n.set(sign(x),0,0)}
     if(dz>0&&dz>=pz&&pz/dz<entry){entry=pz/dz;penetration=pz;n.set(0,0,sign(z))}
     if(up.y>.64){
       const R=Math.hypot(right.x,right.z)||1
       const u=right.x/R,v=right.z/R
       const vx=x*u+z*v, vz=z*u-x*v
       const tx=t+(abs(u)*ob.w+abs(v)*ob.d)*.5-abs(vx)
       const tz=k+(abs(v)*ob.w+abs(u)*ob.d)*.5-abs(vz)
       if(tx<=0||tz<=0)continue
       const dtx=-sign(vx)*(vxStep*u+vzStep*v),dtz=-sign(vz)*(vzStep*u-vxStep*v)
       if(dtx>=tx&&tx/dtx<entry){entry=tx/dtx;penetration=tx;n.set(sign(vx)*u,0,sign(vx)*v)}
       if(dtz>=tz&&tz/dtz<entry){entry=tz/dtz;penetration=tz;n.set(-sign(vz)*v,0,sign(vz)*u)}
       if(entry===Infinity){
         if(tx<penetration){penetration=tx;n.set(sign(vx)*u,0,sign(vx)*v)}
         if(tz<penetration){penetration=tz;n.set(-sign(vz)*v,0,sign(vz)*u)}
       }
     }
     if(ob.kind==='breakable'){
       // A light prop inherits momentum once. Never treat it as a concrete
       // barrier, including while the car is still passing through its bounds.
       const speed=this.velocity.length()
       if(speed<.1)continue
       ob.broken=true
       ob.break?.(speed,this.velocity.clone())
       const mass=clamp(ob.mass??17,2,65)
       this.velocity.multiplyScalar(1-min(.032,mass/(this.spec.mass+mass)))
       continue
     }
     // The overlap of face projections locates the contact patch for a
     // partial frontal hit. At oblique angles move toward the leading corner.
     const sideX=n.z, sideZ=-n.x
     const tangentRadius=t*abs(sideX*right.x+sideZ*right.z)+k*abs(sideX*fw.x+sideZ*fw.z)
     const obRadius=.5*(abs(sideX)*ob.w+abs(sideZ)*ob.d)
     const mid=-x*sideX-z*sideZ
     const lo=max(-tangentRadius,mid-obRadius),hi=min(tangentRadius,mid+obRadius)
     const projectedR=right.dot(n),projectedF=fw.dot(n)
     const support=-k*clamp(projectedF*6,-1,1)*(fw.x*sideX+fw.z*sideZ)
                     -t*clamp(projectedR*6,-1,1)*(right.x*sideX+right.z*sideZ)
     const skew=clamp(min(abs(projectedR),abs(projectedF))*4.5,0,1)
     const lateralOffset=lerp((lo+hi)*.5,clamp(support,lo,hi),skew)
     const normalOffset=penetration*.5-k*abs(projectedF)-t*abs(projectedR)
     r.copy(point).sub(c).addScaledVector(n,normalOffset)
     r.x+=sideX*lateralOffset;r.z+=sideZ*lateralOffset
     r.y=clamp(c.y-h*.077*up.y,ob.y,ob.y+ob.h)-c.y
     this.impact(penetration,.32,.16,ob.kind||"barrier",ob.motion)
   }
 }
 step(dt,i,d){
   // Bound translation at exceptional sandbox velocities. Recheck the full
   // body after each subdivision so narrow barriers cannot be skipped.
   if(dt*this.velocity.length()>this.spec.width*.7&&dt>1/1920){
     this.step(dt*.5,i,d)
     this.step(dt*.5,i.shift?{...i,shift:0}:i,d)
     return
   }
   const w=this.world,p=this.position,v=this.velocity,q=this.quaternion,o=this.omega,c=this.spec
   const {height:h,mass:m,radius:rad,wheelbase:wb}=c
   const s=-p.z, cg=this.cg
   this.lock-=dt; this.delay-=dt; this.hitSpeed=0
   prevV.copy(v)
   right.copy(X).applyQuaternion(q); up.copy(Y).applyQuaternion(q); fw.copy(Z).applyQuaternion(q)
   inverse.copy(q).invert()
   this.com??=new V()
   this.com.copy(p).addScaledVector(up,cg).addScaledVector(fw,-this.cz)
   const speed=v.dot(fw), lat=v.dot(right), ab=abs(speed)
   const sim=i.assist==='Simulation', easy=i.assist==='Beginner'
   const gravity=i.gravity??9.81
   const performance=this.setup.grip>1.1
   const heavy=m>1900
   const fadeStart=performance?510:heavy?370:345
   this.fade=.52*clamp((this.rotor-fadeStart)/330,0,1)
   let gas=+i.throttle||0, brake=+i.brake||0
   if(i.manual){
     if(i.shift)this.gear=clamp(this.gear+i.shift,-1,c.gears)
   } else {
     this.reverseTime=brake>.2&&!gas&&speed<.45?this.reverseTime+dt:0
     if(this.reverseTime>.32)this.gear=-1
     if(this.gear===-1&&gas&&speed>-.65)this.gear=1
     if(this.gear===0)this.gear=1
     if(this.gear===-1){const tmp=gas;gas=brake;brake=tmp}
     else if(this.lock<=0){
       if(ab>this.redlines[this.gear-1]*.963&&this.gear<c.gears){this.gear++;this.lock=.15}
       else if(this.gear>1&&ab<this.redlines[this.gear-2]*.78){this.gear--;this.lock=.12}
     }
   }
   // Brake override prevents fighting pedals during a quick W/S change.
   // Release torque immediately on lift. Ease digital throttle engagement.
   if(brake>.08)gas=0
   this.command=min(gas,this.command+dt*(c.gearKmh?7:clamp(4.7+c.hp/m*6,4.8,8.5)))
   if(i.coast||this.fuel<=0)this.command=0
   this.pressure=align(this.pressure,brake,dt*(brake<this.pressure?24:(performance?16:heavy?8.4:10.8)*(1-this.fade)))
   brake=this.pressure
   gas=this.command
   this.stopping=!!(brake||i.handbrake);this.throttle=gas
   const vmax=this.gear===-1?min(13.6,.86*this.redlines[0]):this.redlines[max(0,this.gear-1)]
   const clutch=!!(i.clutch||!this.gear)
   const ratio=clutch ? gas : max(ab/vmax,gas*.32)
   this.rpm=lerp(this.rpm,clamp(c.rpm*ratio,840,c.rpm*1.03),.18)
   const torqueFactor=.76+.32*Math.sin(Math.PI*(clamp(ratio,0,1)-.18))
   let engineForce=c.hp*745.7*(i.power??1)*.89*torqueFactor/(m*vmax)
   if(c.limit)engineForce*=clamp((c.limit-ab*3.6)/3,0,1)
   if(c.gearKmh){
     // Reference powertrains: the gear's rollout fixes the wheel force at a
     // given crank torque. Bound it by available power at the current RPM.
     // Throttle tapers near maximum road speed, leaving downhill momentum,
     // gravity, slip and braking fully under the chassis solver's control.
     const omegaMax=c.rpm*Math.PI/30
     const lowEnd=c.rpm>6000&&c.hp<120?.70:.84
     const torqueCurve=lerp(lowEnd,1,clamp((ratio-.25)/.28,0,1))
     const crankTorque=min(c.torque*torqueCurve,c.hp*745.7/(omegaMax*max(ratio,.08)))
     const governor=clamp((c.maxKmh-ab*3.6)/.78,0,1)
     // Effective low-gear torque delivery includes transient clutch and
     // converter losses. In taller gears the driveline approaches lock-up.
     const lockUp=clamp((this.gear-3)/2,0,1)
     const delivery=lerp(c.launchEff,c.eff,lockUp)
     engineForce=crankTorque*omegaMax*delivery*(i.power??1)*governor/(m*vmax)
   }
   // Simplified coolant heat balance. A damaged radiator loses cooling
   // effectiveness, with airflow beneficial only while it is still intact.
   const radiator=clamp(d.radiator||0,0,1), gearbox=clamp(d.gearbox||0,0,1)
   if(!radiator&&this.temperature>98)this.temperature=92
   const heat=1.05+gas*2.9+min(1,ratio)*1.2
   const cooling=(1-.95*radiator)*(.38+min(ab,70)*.002)*max(0,this.temperature-84)
   this.temperature=clamp(this.temperature+(heat-cooling)*dt,84,150)
   const powerFactor=(1-.92*gearbox)*(1-.68*clamp((this.temperature-110)/34,0,1))
   const drive=clutch||ratio>1||d.engine>.96 ? 0: sign(this.gear)*(this.gear<0?min(4.75,engineForce):engineForce)*gas*powerFactor*(1-d.engine)* (this.lock>.08?.16:1)
   // Closed-throttle compression falls as the automatic shifts up and
   // disengages at walking pace, while rolling resistance still slows the car.
   const engineBrake=clutch||i.coast?0:(1-gas)*min(ab*.52,(.26+min(1.12,ratio)*1.12)*(.58+.42*this.redlines[0]/vmax))
   // High speed steering is deliberately progressive on digital input.
   const cfg=this.setup
   const high=clamp((ab-8)/24,0,1)
   const patchGrip=w.surface?min(i.grip??1,this.roadGrip):i.grip??1
   const steerGrip=lerp(1,sqrt(clamp(patchGrip,.25,1)),high)
   const maxSteer=sim?.605/(1+.0039*ab*ab)+.019:(.56/(1+.005*ab*ab)+.015)*steerGrip
   this.turnTime=i.steer&&this.turnSign===sign(i.steer)?this.turnTime+dt:0
   this.turnSign=sign(i.steer||0)
   let target=-(i.steer||0)*maxSteer*cfg.steer*(1+cfg.lowRack*clamp(1-ab/13,0,1))
   // Only Beginner may follow a road. Assisted applies yaw damping below
   // but has no target heading or lane correction.
   if(!w.roam&&!w.pass&&easy&&!w.branchAt?.(p.x,s)&&ab>3&&speed>0&&up.y>.4&&!i.handbrake){
     const offset=p.x-w.center(s), horizon=clamp(ab*.80,6,85)
     const tangent=(w.center(s+horizon)-w.center(s))/horizon
     const desired=atan(tangent-clamp(offset*.029,-.22,.22))
     const error=clamp(Math.atan2(fw.x,-fw.z)-desired,-.55,.55)
     target+=clamp((error*(1.95*wb/horizon+.37)+o.dot(up)*.004),-maxSteer,maxSteer)*(i.steer?.17:1)
   }
   // An offset hit bends the rack toward the struck wheel. A symmetric
   // head-on impact can reduce steering lock without inducing a pull.
   const pull=(d.wheels[0]-d.wheels[1])*.026+(d.rackBias||0)*.013
   target=target*(1-.57*d.steering)+pull
   // Taps make small course corrections. Release or opposite lock returns
   // faster than winding on steering. Gamepads retain proportional input.
   const centering=!i.steer||this.steer*target<0
   const windOn=lerp(3.65,2.05,high)+1.65*clamp((this.turnTime-.12)/.26,0,1)
   const rateLimit=maxSteer*(centering?lerp(8,13,high):sim?4.3:easy?windOn*1.16:windOn)
   this.steer=align(this.steer,target,dt*rateLimit)
   const drag=.6125*c.drag*v.length()/m
   acceleration.copy(v).multiplyScalar(-drag); acceleration.y-=gravity
   if(this.grounded&&up.y>.3)acceleration.addScaledVector(up,-speed*speed*(h<1.35?.00074:.00013))
   torque.set(0,0,0)
   let discWork=0,grounded=0,slip=0,holdingGrip=0,gripSum=0
   // Per-wheel spring rate divided by the sprung mass of that corner.
   // Angular frequency squared is k/m. Critical damping per kg is 2√(k/m).
   const stiffness=(i.stiffness??1)*(Math.PI*2*cfg.springHz)**2
   // Use the last solved suspension travel on both sides of each axle.
   // The anti-roll bar shifts load across the axle without adding lift.
   const barF=(this.suspension[0]-this.suspension[1])*stiffness*cfg.bar
   const barR=(this.suspension[2]-this.suspension[3])*stiffness*cfg.bar*.71
   const baseGrip=i.grip??1
   const weather=w.sector?baseGrip/(w.sector(s).grip||1):baseGrip
   for(let j=0;j<4;j++){
     const front=j<2, x=(j%2-.5)*c.track, z=front?-wb/2:wb/2
     const damage=d.wheels[j],bare=damage>=.97, lost=rad*(bare?.7:damage*.19)
     const driven=c.drive==='AWD' || (front?c.drive==='FWD':c.drive==='RWD')
     r.set(x,-cg+lost,z-this.cz).applyQuaternion(q)
     point.copy(this.com).add(r)
     let floor=this.loop?-Infinity:w.ground(point.x,-point.z)
     if(!this.loop&&w.stairs&&-point.z>=131.8&&-point.z<1462+rad&&abs(point.x-w.center(-point.z))<w.width*.5){
       // A finite-radius tyre remains supported by the upper stair corner
       // after its centre passes the edge. Circle/edge tangency, in metres.
       const edge=(-point.z-130)%1.8
       if(edge<rad){
         const ledge=w.ground(point.x,-point.z+edge-.001)
         const below=w.ground(point.x,-point.z+edge+.001)
         if(ledge-below>.012)floor=max(floor,ledge+sqrt(rad*rad-edge*edge)-rad)
       }
     }
     this.normal(point.x,-point.z)
     const vertical=up.dot(n)
     const depth=(floor-point.y)*n.y/max(.33,vertical)
     const travel=this.travel*(front?1:1.08)*(1-.38*damage)
     const droop=travel*1.08
     // A wheel loses contact immediately on takeoff but extends over time.
     const wheelTarget=vertical>.25?clamp(depth,-droop,travel):-droop
     this.suspension[j]=max(wheelTarget,this.suspension[j]-dt*(3.5-cfg.rebound))
     let rotation=speed
     this.loads[j]=0
     if(vertical>.25&&depth>=-droop){
       r.addScaledVector(up,this.suspension[j])
       pv.crossVectors(o,r).add(v)
       const down=-pv.dot(n), weight=(front?this.balance:1-this.balance)*.5
       // Progressive bump stops take over near full compression. Stronger
       // rebound damping reduces secondary bounces after a heavy landing.
       const stop=max(0,depth-travel*.73)
       const spring=stiffness*(front?1:cfg.axle)*(1-damage*.21)
       // A digressive compression valve softens sharp hits. The last part
       // of the stroke still sits on a progressive, independent bump stop.
       const fastCompression=clamp((down-.75)/3.75,0,1)
       const compression=cfg.compression*(1-fastCompression*(.09+.14*cfg.loose))
       const damper=2*sqrt(spring)*(down>0?compression:cfg.rebound)*(1-damage*.37)
       const bar=(front?barF:barR)*(j%2?-1:1)
       const load=weight*clamp(9.81+depth*spring+down*damper+stop*(490+3100*stop)/cfg.landing+bar,0,125)
       this.loads[j]=load/9.81
       if(load>0)grounded++
       // A high landing speed and little remaining stroke transmit more
       // load to the hub. Never treat long-travel compression as side impact.
       if(down>6&&depth>.015)this.hit(down*(1.16+.11*clamp(stop/travel,0,1))/cfg.landing,x,rad,z)
       // Ackermann geometry gives the inside tyre a tighter steering angle.
       const angle=front?atan(wb/(wb/Math.tan(this.steer)+x)):0
       longitudinal.copy(fw).applyAxisAngle(up,angle+damage*.046*sign(x))
       lateral.crossVectors(longitudinal,n).normalize()
       longitudinal.crossVectors(n,lateral)
       const long=pv.dot(longitudinal), side=pv.dot(lateral)
       const patch=w.surface?.(point.x,-point.z)
       const road=patch?.road??(abs(point.x-w.center(-point.z))<w.width*.5)
       // Surface grip is the absolute base coefficient per contact patch.
       // Long-travel, all-terrain setups hold a little more on loose ground.
       const surface=weather*(patch?.grip??(w.sector?.(-point.z)?.grip??1)*(road?1:.57))*(road?1:1+cfg.loose*.16)
       if(load>0)gripSum+=surface
       // Load sensitivity matters in corners. The outside tyre gains less
       // than the unloading inside tyre loses, particularly on loose ground.
       const sensitivity=clamp((load/(9.81*weight)-1)*.105,-.07,.19)
       const brakeGrip=1+brake*((c.brakePackage??1)-1)
       const limit=load*this.mu*brakeGrip*surface*(1-this.tyreWear*.25)*(i.tyrePressure?1-.24*abs(1-i.tyrePressure):1)*(1-sensitivity)*(bare?.16:1-damage*.5)
       const hand=i.handbrake&&!front
       // Front bias increases with forward load transfer. ABS preserves lateral grip.
       const bias=clamp(cfg.front+.11+.35*cg/wb+.16*(this.loads[0]+this.loads[1]-cfg.front),.56,.78)
       const brakeForce=brake*brakeGrip*(i.braking??1)*cfg.braking*(1-d.brakes*.82)*(1-this.fade)*6.14*(front?bias:1-bias)
       discWork+=min(brakeForce,limit)*abs(long)
       if(hand||brakeForce)holdingGrip+=min(limit,hand?7:brakeForce)
       // Split available axle torque equally while allowing the outside
       // wheel to cover more ground. Damaged tyres retain only rim grip.
       const demand=driven?(drive-sign(long)*engineBrake)/(c.drive==='AWD'?4:2):0
       const rolling=load*((patch?.resistance??(road?.014:.075))*(road?1:1-.18*cfg.loose)+damage*.12)
       const resistance=min(abs(long)*14,brakeForce+rolling+(hand?7:0))
       const slipAngle=atan(side/max(abs(long),3.25))
       let fy=clamp(-load*cfg.casing*(front?13.15:15.2)*slipAngle,-abs(side)*13,abs(side)*13)
       let fx=demand-sign(long)*resistance
       if(hand)fy*=.11
       if((i.abs===false||sim&&i.abs!==true)&&brakeForce>limit)fy*=.32
       if(!sim&&!hand&&(gas>0&&driven||brake>.01)){
         const available=sqrt(max((brake>.01?.25:.02)*limit*limit,limit*limit-fy*fy))
         fx=clamp(fx,-available,available)
       }
       const traction=sqrt(fx*fx+fy*fy)
       const fraction=limit/max(.001,traction)
       if(fraction<1){fx*=fraction;fy*=fraction}
       const spinning=max(0,abs(demand)-limit)*sign(demand)
       rotation=hand||(i.abs===false||sim&&i.abs!==true)&&brakeForce>limit?0:long+(sim?3:.6)*spinning
       if(load>0)slip=max(slip,abs(slipAngle)*min(1,abs(side)) * 2.4, hand?ab*.07:0, abs(rotation-long)*.113)
       a.copy(n).multiplyScalar(load).addScaledVector(longitudinal,fx).addScaledVector(lateral,fy)
       acceleration.add(a)
       torque.add(b.crossVectors(r,a))
     } else {
       // Free wheels conserve spin through a jump regardless of chassis pitch.
       const old=this.wheelSpeed[j]
       const slowing=brake||(!front&&i.handbrake)
       rotation=slowing?align(old,0,dt*84):driven&&gas&&!clutch?
         align(old,sign(this.gear)*vmax,dt*gas*14):old*Math.exp(-.05*dt)
     }
     this.wheelSpeed[j]=rotation
     this.wheelSpins[j]-=rotation*dt/rad
   }
   // Kinetic work divided by effective thermal capacity of the four discs.
   const capacity=(performance?24500:heavy?25800:15300)*Math.pow(m/(heavy?2250:1350),.42)
   this.rotor=clamp(this.rotor+dt*(discWork*m*.9/capacity-(this.rotor-24)*(.005+ab*(performance?.00055:.00036))),24,980)
   if(i.endurance){
    this.tyreWear=min(1,this.tyreWear+dt*ab*(.000009+.000075*min(2,slip)))
    this.fuel=max(0,this.fuel-dt*(.00008+.00084*gas*c.hp/330))
   }
   this.clutchHeat=clamp(this.clutchHeat+dt*((clutch&&gas>.3?.18:0)-.045),0,1)
   this.spin-=speed*dt/rad
   this.grounded=grounded>0
   if(grounded)this.roadGrip=gripSum/grounded
   this.lateralG=lerp(this.lateralG,acceleration.dot(right)/9.81,.1)
   this.longitudinalG=lerp(this.longitudinalG,acceleration.dot(fw)/9.81,.1)
   this.slip=lerp(this.slip,min(1,slip),.1)
   v.addScaledVector(acceleration,dt)
   // At walking pace, transition from sliding to static tyre friction.
   // On a steep or icy surface the available brake grip may be insufficient.
   if(holdingGrip>0&&grounded>=3&&!gas&&v.lengthSq()<.0256){
     this.normal(p.x,s)
     const downhill=gravity*sqrt(max(0,1-n.y*n.y))
     if(holdingGrip>=downhill)v.copy(n).multiplyScalar(n.dot(prevV)+n.dot(acceleration)*dt)
   }
   o.addScaledVector(torque.applyQuaternion(inverse).multiply(this.invI).applyQuaternion(q),dt)
   if(grounded>=2&&!sim&&!i.handbrake){
     // Approximate electronic stability control with a bounded yaw moment.
     const yaw=o.dot(up)
     const yawDamping=i.steer?.58:lerp(2.8,5.6,high)
     const stabilizer=lerp(5.8,12.5,high)
     const moment=clamp(this.roadGrip,.15,1)*grounded*.68*(1-d.brakes*.73)
     o.addScaledVector(up,dt*clamp(-yaw*yawDamping-clamp(lat/max(4,ab),-.4,.4)*sign(speed)*stabilizer,-moment,moment))
   }
   o.multiplyScalar(1-.15*dt)
   this.com.addScaledVector(v,dt)
   // Resolve the deepest support patch as a unit. A level four-corner
   // landing should produce neither artificial roll nor a front-first kick.
   let count=0,deepest=0
   for(let j=0;j<8&&!this.loop;j++){
     const roof=j>3
     if(roof&&up.y>.61)break
     r.set((j&1?1:-1)*c.width*(roof?.34:.45),(roof?h:h*.091)-cg,(j&2?1:-1)*c.length*(roof?.24:.454)-this.cz).applyQuaternion(q)
     point.copy(this.com).add(r)
     const depth=w.ground(point.x,-point.z)-point.y
     if(depth<=0)continue
     this.normal(point.x,-point.z)
     const contact=this.contacts[count++]
     contact.offset.copy(r);contact.normal.copy(n);contact.depth=depth*n.y
     deepest=max(deepest,contact.depth)
   }
   if(count){
     this.grounded=true
     r.set(0,0,0);n.set(0,0,0)
     let total=0
     for(let j=0;j<count;j++){
       const contact=this.contacts[j]
       const weight=max(0,1-(deepest-contact.depth)/.029)
       r.addScaledVector(contact.offset,weight)
       n.addScaledVector(contact.normal,weight)
       total+=weight
     }
     r.divideScalar(total)
     n.normalize()
     this.impact(deepest,.39,.13)
   }
   if(!this.loop)this.barriers(dt)
   o.clampLength(0,16)
   const rate=o.length()
   if(rate>1e-6)q.premultiply(dq.setFromAxisAngle(a.copy(o).divideScalar(rate),rate*dt)).normalize()
   p.set(0,-cg,-this.cz).applyQuaternion(q).add(this.com)
   this.distance+=v.length()*dt
   this.gForce=lerp(this.gForce,prevV.sub(v).length()/(9.81*dt),.097)
   // A hard second impact must survive the light-scrape sound debounce.
   if(this.hitSpeed>3&&(this.delay<=0||this.hitSpeed>this.lastShock*1.65)){
     this.delay=.18;this.lastShock=this.hitSpeed
     this.lastContact={speed:this.hitMotion.length(),normalSpeed:this.hitSpeed,x:this.hitX,y:this.hitY,z:this.hitZ,kind:this.hitKind,velocity:this.hitMotion}
     this.onHit(this.hitSpeed,this.hitX,this.hitY,this.hitZ,this.lastContact)
   }
 }
}
