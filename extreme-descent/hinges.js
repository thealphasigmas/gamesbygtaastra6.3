// Panel contacts in SI units. Panel origins and axes come from the same cuts
// that draw the door seams. Cached contact probes use the actual clipped shell,
// including irregular wheel arches, the bonnet taper and reverse hinges.
import * as T from 'three'
const {abs,min,max,sqrt,floor,sign,exp,sin}=Math
const {clamp}=T.MathUtils
const V=T.Vector3,Q=T.Quaternion, X=new V(1,0,0), Y=new V(0,1,0)
const inverse=new Q(),orient=new Q(),rot=new Q(),worldQ=new Q()
const delta=new V(),arm=new V(),normal=new V(),velocity=new V(),at=new V(),lever=new V(),axis=new V(),torque=new V(),pivot=new V(),local=new V()
const point=new V(),tmp=new V(),temp=new V()
const part=new T.Object3D()
const bins=(w,z)=>w.obstacleBins?w.obstacleBins[floor(-z/10)]:w.obstacles
const R=.051
function shape(h){
 const cells=new Map(),a=new V(),b=new V(),c=new V(),p=new V()
 const bounds=new T.Box3()
 function add(v){
  bounds.expandByPoint(v)
  const k=Math.round(v.x*6)*65536+Math.round(v.y*6)*256+Math.round(v.z*6)
  const old=cells.get(k)
  if(!old||old.lengthSq()<v.lengthSq())cells.set(k,v.clone())
 }
 for(const m of h.pivot.children){
  if(!m.userData.shell)continue
  const pos=m.geometry.attributes.position
  for(let i=0;i<pos.count;i+=3){
   a.fromBufferAttribute(pos,i).sub(h.base)
   b.fromBufferAttribute(pos,i+1).sub(h.base)
   c.fromBufferAttribute(pos,i+2).sub(h.base)
   add(a);add(b);add(c)
   const n=Math.ceil(sqrt(max(a.distanceToSquared(b),a.distanceToSquared(c),b.distanceToSquared(c)))/.20)
   for(let j=0;j<n;j++)for(let k=0;k<=n-j;k++)if(j+k>0)
    add(p.copy(a).multiplyScalar(1-(j+k)/n).addScaledVector(b,j/n).addScaledVector(c,k/n))
  }
 }
 h.probes=[...cells.values()]
 h.center=bounds.getCenter(new V())
 h.radius=max(.25,bounds.getSize(new V()).length()*.5)
 h.reach=max(.2,...h.probes.map(p=>h.axis==='x'?Math.hypot(p.y,p.z):Math.hypot(p.x,p.z)))
 h.bounds=bounds.translate(h.base)
}
export function initHinges(car){
 for(const id in car.hinges){
  const h=car.hinges[id]
  h.id=id;h.base=h.pivot.position.clone();h.events=[]
  h.lastQ=new Q();h.lastP=new V()
  shape(h)
 }
 repairHinges(car)
}
export function repairHinges(car){
 for(const id in car.hinges){
  const h=car.hinges[id]
  h.stress=h.bend=h.tilt=h.rate=0;h.broken=false;h.slide=0
  h.events.length=0;h.prev=false;h.cool=-1;h.loose=null;h.pivot.visible=true
  h.pivot.position.copy(h.base);h.pivot.quaternion.identity()
 }
 if(car.bolts)car.bolts.count=0
}
// Misalignment remains after trying to shut a bent door. Yield around the
// hinge axis follows the angular impulse. The secondary tilt is a lost mount.
export function swingHinge(h,f){
 const m=h.pivot
 m.position.copy(h.base)
 m.rotation.set(0,0,0)
 m.rotation[h.axis]=h.angle*f*f*(3-2*f)+h.bend*(.25+.75*f)
 if(!h.stress)return
 m.position.y-=.073*h.stress
 m.rotation.z=h.tilt
 if(h.axis==='y')m.rotation.x=h.slide*.19
}
// Slab sweep of a contact sample against an obstacle expanded by probe radius.
// Returns the first boundary normal. A stationary overlap has no entry speed.
function sweep(p,d,o){
 let start=-Infinity,end=1,k=0,dir=0
 for(let i=0;i<3;i++){
  const center=i===0?o.x:i===1?o.y+.5*o.h:o.z
  const extent=R+.5*(i===0?o.w:i===1?o.h:o.d)
  const a=p.getComponent(i)-center,v=d.getComponent(i)
  if(abs(v)<1e-7){if(abs(a)>extent)return false;continue}
  const t=-a/v,b=extent/abs(v)
  if(t-b>start){start=t-b;k=i;dir=v<0?1:-1}
  end=min(end,t+b)
  if(end<start||end<0||start>1)return false
 }
 if(start<-.01)return false
 normal.set(0,0,0).setComponent(k,dir)
 return true
}
// Integrate a freed panel independently with bounded angular velocity. Record
// world poses for reverse scrubbing. Keep the mesh owned by the car for disposal.
function freePanel(h,sim,time,hit,n,speed,src){
 const q=new Q().multiplyQuaternions(sim.quaternion,h.pivot.quaternion)
 const p=h.center.clone().applyQuaternion(h.pivot.quaternion).add(h.pivot.position).applyQuaternion(sim.quaternion).add(sim.position)
 const moment=new V().subVectors(hit,p).cross(n)
 const spin=moment.multiplyScalar(min(speed*.98,21)/(h.radius*h.radius)).add(sim.omega).clampLength(0,17)
 const v=src.clone().addScaledVector(n,.85*max(0,-src.dot(n))).multiplyScalar(.58)
 v.y+=min(3,speed*.15)
 v.addScaledVector(tmp.copy(h.base).setY(0).normalize().applyQuaternion(sim.quaternion),min(speed*.2,4))
 h.loose={p,q,v,spin,time,poses:[{t:time,p:p.clone(),q:q.clone()}]}
 h.broken=true
}
function tumble(h,sim,t,dt){
 const b=h.loose
 if(t-b.time>9||b.asleep)return
 const {p,q,v,spin,poses}=b,w=sim.world
 v.y-=9.81*dt;v.multiplyScalar(exp(-.23*dt))
 p.addScaledVector(v,dt)
 const omega=spin.length()
 if(omega>.0001)q.premultiply(rot.setFromAxisAngle(tmp.copy(spin).divideScalar(omega),omega*dt)).normalize()
 // Resolve lowest corner against local ground. Angular friction settles the
 // sheet on its broad face. Debris is cosmetic after breakaway.
 let deepest=0
 for(const a of h.probes){
  point.copy(a).sub(h.center).applyQuaternion(q).add(p)
  const depth=w.ground(point.x,-point.z)+.027-point.y
  if(depth>deepest){deepest=depth;arm.subVectors(point,p)}
 }
 // Rigid debris can hit the launch fixture again as its far edge rotates.
 // Project out along the entry face instead of teleporting through thin posts.
 const list=bins(w,p.z)
 if(list)for(const o of list){
  if(o.broken||o.kind==='breakable'||abs(p.z-o.z)>o.d*.5+h.radius||abs(p.x-o.x)>o.w*.5+h.radius)continue
  let depth=0
  const alongX=abs(p.x-o.x)-o.w*.5>abs(p.z-o.z)-o.d*.5
  normal.set(alongX?sign(p.x-o.x)||1:0,0,alongX?0:sign(p.z-o.z)||1)
  for(const a of h.probes){
   point.copy(a).sub(h.center).applyQuaternion(q).add(p)
   if(point.y<o.y||point.y>o.y+o.h||abs(point.x-o.x)>o.w*.5||abs(point.z-o.z)>o.d*.5)continue
   const d=alongX?o.w*.5-(point.x-o.x)*normal.x:o.d*.5-(point.z-o.z)*normal.z
   if(d>depth){depth=d;lever.subVectors(point,p)}
  }
  if(!depth)continue
  p.addScaledVector(normal,min(depth,.17))
  const ii=2.5/(h.radius*h.radius)
  const vn=velocity.crossVectors(spin,lever).add(v).dot(normal)
  const impulse=max(0,-1.15*vn/(1+ii*torque.crossVectors(lever,normal).lengthSq()))
  v.addScaledVector(normal,impulse)
  spin.addScaledVector(torque,impulse*ii)
 }
 if(deepest>0){
  p.y+=min(1,deepest)
  const vn=v.y-spin.x*arm.z+spin.z*arm.x
  const ii=2.5/(h.radius*h.radius)
  const impulse=max(0,-1.17*vn/(1+ii*(arm.x*arm.x+arm.z*arm.z)))
  v.y+=impulse
  spin.addScaledVector(torque.crossVectors(arm,Y),impulse*ii)
  const drag=max(0,1-.58*impulse/(.5+Math.hypot(v.x,v.z)))
  v.x*=drag;v.z*=drag
  spin.multiplyScalar(exp(-dt*6))
  if(t-b.time>1&&spin.lengthSq()+v.lengthSq()<.04)b.asleep=true
 }
 spin.multiplyScalar(exp(-.23*dt)).clampLength(0,19)
 if(t-poses.at(-1).t>=.024||b.asleep)poses.push({t,p:p.clone(),q:q.clone()})
}
function stress(car,h,sim,t,amount,moment,hit,n,speed,source,notify){
 if(h.broken||amount<.015)return
 h.cool=t+.18
 h.stress=min(1,h.stress+amount)
 const side=h.id.endsWith('l')?-1:h.id.endsWith('r')?1:sign(hit.x-sim.position.x)||1
 h.bend=clamp(h.bend+moment*amount*.72,-.74,.74)
 h.slide=h.stress*sign(h.center.z)
 h.tilt=-side*h.stress*.28
 if(h.stress>=1)freePanel(h,sim,t,hit,n,speed,source)
 const e={t,stress:h.stress,bend:h.bend,slide:h.slide,tilt:h.tilt,broken:h.broken,hit:hit.clone(),v:source.clone().multiplyScalar(.16)}
 h.events.push(e)
 if(h.broken){car.open[h.id]=car.targets[h.id]=0}
 else swingHinge(h,car.open[h.id])
 notify?.(h.id,speed,hit.clone(),h.broken)
}
// Closed panels share the chassis impulse. Attribute local crush using distance
// to the actual bounds of each aperture. An open lid no longer fills that gap.
export function bodyHinges(car,sim,t,speed,x,y,z,notify){
 if(speed<5)return
 if(y<=sim.spec.radius+.015&&abs(abs(z)-sim.spec.wheelbase*.5)<.03)return
 for(const id in car.hinges){
  const h=car.hinges[id]
  if(h.broken||h.cool>t||car.open[id]>.12)continue
  local.set(x,y,z)
  const distance=h.bounds.distanceToPoint(local)
  const weight=max(0,1-distance/(.69+min(.42,speed*.012)))
  if(weight<=0)continue
  const amount=((speed-4)/(id==='hood'||id==='boot'?28:35))**1.55*weight**1.75
  at.copy(local).applyQuaternion(sim.quaternion).add(sim.position)
  normal.copy(local).setY(y-sim.cg).normalize().negate().applyQuaternion(sim.quaternion)
  stress(car,h,sim,t,amount,sign(h.angle)*.67,at,normal,speed,sim.lastContact?.velocity||sim.velocity,amount>=.65?notify:undefined)
 }
}
// Swept independent contacts for exposed panels. Use point velocity, including
// vehicle rotation and hinge motion, instead of treating a scrape as frontal.
const bestN=new V(),bestHit=new V()
export function stepHinges(car,sim,t,dt,notify){
 const w=sim.world,list=bins(w,sim.position.z)
 inverse.copy(sim.quaternion).invert()
 for(const id in car.hinges){
  const h=car.hinges[id]
  if(h.broken){tumble(h,sim,t+dt,dt);continue}
  if(car.open[id]<=.001){h.prev=false;continue}
  pivot.copy(h.pivot.position).applyQuaternion(sim.quaternion).add(sim.position)
  orient.multiplyQuaternions(sim.quaternion,h.pivot.quaternion)
  axis.copy(h.axis==='x'?X:Y).applyQuaternion(sim.quaternion)
  if(!h.prev){
   h.lastP.copy(pivot).addScaledVector(sim.velocity,-dt)
   h.lastQ.copy(orient);h.prev=true
  }
  let best=0,ob=null,rate=0,moment=0
  function consider(item){
   const speed=-delta.dot(normal)/dt
   if(speed<.35)return
   lever.subVectors(point,pivot)
   const twist=torque.crossVectors(lever,normal).dot(axis)
   const scale=item?.kind==='breakable'?clamp((item.mass??16)/88,.045,.58):1
   const load=(.53+.67*min(1,abs(twist)/h.reach))*speed*scale
   if(load<=best)return
   best=load;bestN.copy(normal);bestHit.copy(point);ob=item
   rate=speed;moment=twist/h.reach
  }
  if(h.cool<=t){
   const near=[]
   if(list)for(const item of list){
    if(item.broken)continue
    const reach=h.radius*2.35+dt*sim.velocity.length()+.23
    if(abs(pivot.x-item.x)<=item.w*.5+reach&&abs(pivot.z-item.z)<=item.d*.5+reach&&pivot.y<item.y+item.h+reach&&pivot.y>item.y-reach)near.push(item)
   }
   for(const sample of h.probes){
    point.copy(sample).applyQuaternion(orient).add(pivot)
    at.copy(sample).applyQuaternion(h.lastQ).add(h.lastP)
    delta.subVectors(point,at)
    if(w.pass){
     const track=w.locate(point.x,point.z),side=sign(track.q)
     if(point.y<track.y+1&&abs(track.q)+R>(side<0?w.width*.5:track.edge)-.24){
      normal.set(-side*track.cs,0,-side*track.sn);consider({kind:'guardrail'})
     }
    }
    for(const item of near){
     if(!sweep(at,delta,item))continue
     if(item.kind==='guardrail'){
      const s=-point.z,side=sign(point.x-w.center(s))
      normal.set(-side,0,-side*(w.center(s+1)-w.center(s-1))*.5).normalize()
     }
     consider(item)
    }
    if(point.y<=w.ground(point.x,-point.z)+R){
     normal.copy(sim.normal(point.x,-point.z))
     consider(null)
    }
   }
  }
  h.lastP.copy(pivot);h.lastQ.copy(orient)
  if(!best)continue
  const soft=ob?.kind==='breakable'
  if(soft){
   ob.broken=true;ob.break?.(rate,sim.velocity.clone())
  }
  // Load through the hinge is bounded by the mass of the panel and tearing
  // fasteners. A door-only hit nudges yaw without stopping the whole chassis.
  local.set(0,sim.cg,sim.cz).applyQuaternion(sim.quaternion).add(sim.position)
  arm.subVectors(bestHit,local)
  velocity.crossVectors(sim.omega,arm).add(sim.velocity)
  const incoming=max(0,-velocity.dot(bestN))
  const impulse=min(incoming*.45,best*min(.085,67/sim.spec.mass),1.52)
  sim.velocity.addScaledVector(bestN,impulse)
  torque.crossVectors(arm,bestN).applyQuaternion(inverse).multiply(sim.invI).applyQuaternion(sim.quaternion)
  sim.omega.addScaledVector(torque,impulse).clampLength(0,16)
  if(incoming<.82&&rate>1&&!soft){
   // The opening actuator met an immovable object. Fold back to its latch.
   car.targets[id]=moment*h.angle<0?0:1;h.cool=t+.14
   continue
  }
  const ang=moment*h.reach
  h.rate=clamp(1.3*ang*min(best*1.7,rate)/(ang*ang+.12*h.radius*h.radius),-24,24)
  if(!soft&&moment*h.angle<-.16)car.targets[id]=0
  stress(car,h,sim,t,(max(0,best-.65)/12.6)**1.42,moment,bestHit,bestN,rate,sim.velocity,notify)
 }
}
const boltColors=[0xe4ecee,0x344550,0x97b2be,0x161e21]
function bolts(car){
 const bits=new T.InstancedMesh(new T.BoxGeometry(.045,.025,.079),new T.MeshStandardMaterial({metalness:.5,roughness:.36}),48)
 bits.count=0;bits.frustumCulled=false;bits.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<48;i++)bits.setColorAt(i,new T.Color(boltColors[i%4]))
 bits.name='Hinge fasteners and fragments';car.root.add(bits);car.bolts=bits
 return bits
}
export function poseHinges(car,p,t){
 inverse.copy(p.quaternion).invert()
 let count=0
 for(const id in car.hinges){
  const h=car.hinges[id]
  if(!h.events.length)continue
  let i=h.events.length-1
  while(i>=0&&h.events[i].t>t+1e-6)i--
  const e=h.events[i]
  h.stress=e?.stress||0;h.bend=e?.bend||0;h.tilt=e?.tilt||0;h.slide=e?.slide||0
  h.broken=!!e?.broken
  const m=h.pivot
  m.visible=true
  if(!h.broken)swingHinge(h,car.open[id])
  else {
   const {poses,time}=h.loose
   if(t-time>9){m.visible=false;continue}
   let j=poses.length-1
   while(j>0&&poses[j].t>t)j--
   const A=poses[j],B=poses[j+1]||A,k=clamp((t-A.t)/(B.t-A.t||1),0,1)
   worldQ.copy(A.q).slerp(B.q,k)
   m.quaternion.multiplyQuaternions(inverse,worldQ)
   m.position.copy(A.p).lerp(B.p,k).sub(p.position).applyQuaternion(inverse).sub(temp.copy(h.center).applyQuaternion(m.quaternion))
  }
  if(!e||e.stress<.12||t-e.t>.74)continue
  const bits=car.bolts||bolts(car),age=t-e.t
  for(let j=0;j<(h.broken?8:3);j++){
   const dir=j*2.4+i
   part.position.set(2.6*sin(dir),1+j*.39-4.905*age,2.8*Math.cos(dir)).add(e.v).multiplyScalar(age)
   part.position.add(e.hit).sub(p.position).applyQuaternion(inverse)
   part.rotation.set(dir+12*age,9*age-j,18*age)
   part.updateMatrix();bits.setMatrixAt(count++,part.matrix)
  }
 }
 if(car.bolts){car.bolts.count=count;if(count)car.bolts.instanceMatrix.needsUpdate=true}
}

// A recovery moves the chassis discontinuously. Discard the previous world
// probe positions so the teleport does not sweep doors through the course.
export function relocateHinges(car){
 for(const h of Object.values(car.hinges)){h.prev=false;h.rate=0}
}
