// Compressed training scenarios. Motion is measured relative to the landing frame.
export const lessons=[
 ['Crater landing','Moon','Bring Vikram down inside the lit circle.',1.62],
 ['Dust crossing','Mars','Watch the drift as the wind pushes you east.',3.71],
 ['Pacific splashdown','Earth','Steer the recovery capsule under its canopy. Flare before the water.',9.81],
 ['Moving platform','Moon','Match the speed of the travelling deck.',1.62],
 ['Last light','Moon','Use the pad lights to navigate in shadow.',1.62],
 ['Thrust loss','Moon','One engine loses power at 18 m. Stabilise after the jolt.',1.62],
 ['Ashfall','Mars','Hold against hot gusts and land between the vents.',3.71],
 ['Asteroid hop','Asteroid','Fine thrusters counter drift in very weak gravity.',.09],
 ['Station capture','Orbit','Approach the docking ring using translation jets.',0],
 ['Booster recovery','Earth','Control a reusable rocket above a coastal launch pad.',9.81]
]
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const rewindSeconds=[10,5,0]
export function schoolFlight(lesson=0,level=0){
 const gravity=lessons[lesson][3],scale=level===0?1:level===1?.87:.63
 const fuel=(lesson===5?56:gravity>6?195:gravity>2?136:90)*scale
 return {lesson,level,gravity,initialFuel:fuel,fuel,challenge:lesson===5,mode:'ready',time:0,keys:{},past:[],sample:0,
 x:lesson===0?4:-9,z:lesson===0?7:11,y:lesson===8?24:lesson===7?40:100,
 vx:0,vy:0,vz:0,power:0,throttle:.5,fault:false,auto:false,score:0,reason:'',radius:level===0?4:level===1?2.5:1.75,
 vertical:level===0?2.2:level===1?1.5:1,side:level===0?1.3:level===1?.8:.55}
}
const engine=g=>Math.max(4.6,g.gravity*1.8+1.25)*(g.fault?.72:1)*((840+g.initialFuel)/(840+g.fuel))
const down=g=>g.gravity+(g.gravity<1?1.9:0)
export const hover=g=>down(g)/engine(g)
export const padX=g=>g.lesson===3?4.2*Math.sin(.43*g.time):0
const fields=['x','y','z','vx','vy','vz','time','fuel','fault','throttle','power','auto']
export function rewind(g){
 if(!g.past.length||!rewindSeconds[g.level])return
 const prev=g.past[0]
 Object.assign(g,prev,{keys:{},mode:'paused',past:[],sample:0,score:0,reason:''})
}
export function marker(g){
 const horizon=Math.min(4,g.y/Math.max(.1,-g.vy))
 const x=g.x+g.vx*horizon,z=g.z+g.vz*horizon
 const danger=Math.abs(g.vy)>g.vertical||Math.hypot(g.vx,g.vz)>g.side
 return {x,z,color:danger&&g.y<7?0xff5542:danger||Math.hypot(x,z)>g.radius?0xffbf50:0x65ffd9}
}
export function stepSchool(g,dt){
 if(g.mode!=='flying')return
 const count=Math.ceil(dt*60)
 for(let n=0;n<count&&g.mode==='flying';n++){
  const h=dt/count,k=g.keys,axis=(a,b)=>Number(!!k[a])-Number(!!k[b])
  if(rewindSeconds[g.level]&&g.time>=g.sample){
   const frame={}
   for(const key of fields)frame[key]=g[key]
   g.past.push(frame);g.sample+=.1
   if(g.past.length>10*rewindSeconds[g.level])g.past.shift()
  }
  g.time+=h
  if(g.challenge&&!g.fault&&g.y<18){g.fault=true;g.vx-=1.5;g.vz+=.78}
  const a=engine(g),weight=down(g),easy=g.level===0
  let x=axis('d','a'),z=axis('s','w')
  const dist=Math.hypot(g.x,g.z)
  const wind=g.lesson===1?.45+.24*Math.sin(g.time):g.lesson===6?.88*Math.sin(g.time*1.7)+.3:g.lesson===3?padX(g)*.43**2:0
  const descent=Math.min(g.lesson===8?2.6:6.6,.32*g.y+.37,Math.sqrt(.18+Math.max(0,g.y)*(a-weight)*1.1))
  const brake=()=>{x=-g.vx*2;z=-g.vz*2}
  const thrust=target=>clamp((weight+(target-g.vy)*2.1)/a,0,1)
  if(g.auto||easy){
   const steer=g.auto||!(x||z)&&dist<16
   if(steer){
    x=-g.x*.75-g.vx*1.55-wind*.9
    z=-g.z*.75-g.vz*1.55
   }else{x=x*4-g.vx*1.9;z=z*4-g.vz*1.9}
   const descend=g.auto||k[' ']
   const unsafe=dist>g.radius*.8&&g.y<6
   const target=!g.auto&&k.shift?2:descend&&!unsafe?-descent:0
   g.throttle=thrust(target)
  }else{
   g.throttle=clamp(g.throttle+h*.48*axis('r','f'),0,1)
   if(g.level===1&&!x&&!z){x=-g.vx*.92;z=-g.vz*.92}
   if(k[' ']){brake();g.throttle=thrust(0)}
  }
  const scale=Math.min(1,2.45/Math.max(.01,Math.hypot(x,z)))
  x*=scale;z*=scale
  const use=(Math.abs(g.throttle*a-(weight-g.gravity))+Math.hypot(x,z))*(840+g.fuel)*h/2900
  const flow=g.fuel>0?Math.min(1,g.fuel/Math.max(.00000001,use)):0
  g.fuel=Math.max(0,g.fuel-use)
  g.power=g.throttle*flow
  g.vy+=h*((g.throttle*a-weight+g.gravity)*flow-g.gravity)
  g.vx+=h*(x*flow+wind);g.vz+=h*z*flow
  g.x+=h*g.vx;g.z+=h*g.vz;g.y+=h*g.vy
  const range=Math.hypot(g.x,g.z),drift=Math.hypot(g.vx,g.vz)
  if(range>33||g.y>122||g.time>210||(!g.fuel&&g.lesson===8)){
   g.mode='failed';g.reason=g.time>210?'Simulation time expired':!g.fuel?'Fuel depleted':'Outside training area'
  }else if(g.y<=0){
   g.y=0
   const fail=Math.abs(g.vy)>g.vertical?'Too fast vertically':drift>g.side?'Too much lateral drift':range>g.radius?'Outside the target circle':''
   g.reason=fail||(g.lesson===8?'Docking confirmed':g.lesson===2?'Capsule recovered':'Touchdown confirmed')
   g.mode=fail?'failed':'landed'
   g.score=fail?0:Math.round(45*(1-range/g.radius)+35*(1-(drift/g.side+Math.abs(g.vy)/g.vertical)*.5)+20*g.fuel/g.initialFuel)
  }
  if(g.mode!=='flying'){g.keys={};g.power=0}
 }
}
