export const missions=[
 [
 ['Recover the battery','Take the spare power cell from the stranded crawler.','Take cell',-4,0,3],
 ['Restore the array','Rotate the solar wings into alignment.','Connect cell',-12,0,-6,66],
 ['Extract buried ice','Power the bore to fill the water tank.','Run drill',-5,0,-15],
 ['Restart the greenhouse','Use the meltwater to prime the oxygen garden.','Prime pump',9,0,-11],
 ['Reach the relay','Point the dish at the polar orbiter.','Tune relay',14,0,1,31],
 ['Shelter in the airlock','The reserve tank is filling. Get inside before the front arrives.','Cycle lock',3,0,-1],
 ['Restart air filtration','Dust blocked the return vent. Swap the scrubber cartridge before the cabin reserve runs out.','Swap filter',-2.35,0,4.5],
 ['Flush the recycler','The water loop is airlocked. Set the pump duty to 54% to purge the trapped gas.','Set pump',2.35,0,1.5,54,'Pump duty','%'],
 ['Water the seedlings','Route reclaimed water to the nursery. The plants provide food for the next shift.','Irrigate',-2.35,0,1.5],
 ['Balance the cabin','Power the oxygen generator. Set the cabin pressure target to 82 kPa.','Set pressure',-2.35,0,-1.5,82,'Cabin target','kPa'],
 ['Send a status report','Transmit the life support checks to Earth via the polar orbiter.','Transmit',2.35,0,-4.5]
 ],
 [
 ['Recover the recorder','A solar wing has fractured. Retrieve the orange flight recorder.','Recover log',-3,1,1],
 ['Wake the relay','Power up the backup transmitter and tune its carrier.','Set frequency',-10,5,-10,72],
 ['Transfer propellant','Refill your maneuvering pack at the reserve pod.','Refill pack',6,-2,-15],
 ['Free the lifeboat','Close the release circuit on the docking spar.','Bridge circuit',14,4,-22,39],
 ['Catch the capsule','Match the drifting capsule. Keep relative speed under 0.6 m/s.','Board capsule',1,1,-32],
 ['Leave orbit','Set the retro burn timer to 68 s. Fire over the Pacific approach corridor.','Arm retro burn',0,0,0,68,'Burn time','s'],
 ['Turn shield first','Wait for engine cutoff. Trim the capsule to 19° before the atmosphere thickens.','Trim capsule',0,0,0,19,'Entry trim','°'],
 ['Deploy the drogue','Wait until speed drops below 155 m/s. The pilot chute steadies the capsule.','Release drogue',0,0,0],
 ['Open the mains','At 2.4 km, switch from the drogue to the three main parachutes.','Deploy mains',0,0,0],
 ['Await splashdown','After water contact, transmit your coordinates to the recovery vessel.','Send beacon',0,0,0]
 ]
]
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function fresh(space=false,hard=false){
 return {space,hard,returning:false,inside:false,noHUD:false,torch:false,reserve:100,pressure:64,water:0,steps:missions[+space],i:0,time:0,x:0,y:0,z:12,vx:0,vy:0,vz:0,yaw:0,pitch:.135,heading:0,range:5.6,view:0,keys:{},o2:100,fuel:100,integrity:100,auto:false,paused:false,tuning:false,dial:10,work:0,outcome:'',message:'',until:0,lastHit:-10,travel:0,ready:false,started:false,speed:0,front:0}
}
// The lock cycles to a local cabin coordinate frame. G and E keep the same
// meaning on both sides, with a shorter stopping distance at a console.
export function enterHabitat(g){
 if(g.space)return
 Object.assign(g,{i:6,inside:true,x:0,y:0,z:5.9,heading:0,yaw:0,pitch:.12,view:1,
   vx:0,vy:0,vz:0,speed:0,ready:false,work:0,tuning:false,keys:{},auto:false,front:0,
   o2:100,fuel:100,reserve:100,pressure:64,water:0,started:true})
 alertCrew(g,'Airlock sealed · Cabin on reserve')
}
export function boardCapsule(g){
 if(!g.space)return
 Object.assign(g,{i:5,returning:true,torch:false,range:5.6,stageTime:0,altitude:408000,entrySpeed:7670,
   x:0,y:0,z:0,view:0,yaw:0,pitch:0,vx:0,vy:0,vz:0,speed:0,ready:true,
   work:0,tuning:false,keys:{},auto:false,started:true,heat:25,fraction:1})
 alertCrew(g,'Cabin sealed · Flight log secured')
}
// Compressed mission profile. Standard mode holds each deployment gate.
// Hard mode gives the pilot a short window to act at both parachute events.
function descent(g,dt){
 const leg=Math.min(4,g.i-5),span=[0,7,14,7,12][leg]
 g.stageTime+=dt
 const k=span?clamp(g.stageTime/span,0,1):1
 const mix=points=>points[leg]+(points[leg+1]-points[leg])*k
 g.fraction=k
 g.altitude=mix([408000,408000,120000,8700,2400,0])
 g.entrySpeed=mix([7670,7670,7780,150,61,7])
 if(leg===2){
 g.entrySpeed=150+7630*(1-k*k)**3
 g.altitude=8700+111300*(1-k)**2
 }
 if(leg===4){
 g.entrySpeed=7+54*(1-k)**8
 g.altitude=2400*(1-k)*(.5+.5*(1-k)**8)
 if(k===1)g.entrySpeed=0
 }
 g.heat=Math.round(leg===2?180+1380*Math.sin(Math.PI*k)**2:mix([25,25,180,180,78,42]))
 g.ready=k===1
 if(g.hard&&(leg===2||leg===3)&&g.stageTime>span+8&&!g.work)g.outcome='Missed parachute window'
}
export function target(g,index=g.i){
 const step=g.steps[index]||g.steps.at(-1)
 let [, , ,x,y,z]=step,vx=0
 if(g.space&&index===4){x+=3*Math.sin(g.time*.16);vx=.48*Math.cos(g.time*.16)}
 const dx=x-g.x,dy=y-g.y,dz=z-g.z
 return {x,y,z,vx,dx,dy,dz,dist:Math.hypot(dx,dy,dz),relative:Math.hypot(vx-g.vx,g.vy,g.vz)}
}
export function debris(g,j){
 const r=((g.time*(1.4+j%3*.45)+j*7.234)%44)-22
 return [r,Math.sin(j*93)*4+Math.sin(g.time*.7+j),6-j*2.5]
}
export function alertCrew(g,text){g.message=text;g.until=g.time+3.2}
export function control(g,key){
 if(g.outcome)return
 if(key==='p'){g.paused=!g.paused;g.keys={};return}
 if(g.paused)return
 if(key==='h'){g.noHUD=!g.noHUD;return}
 if(g.returning&&key!=='e')return
 if(key==='l'){g.torch=!g.torch;return}
 if(key==='c'&&!g.inside){g.view=1-g.view;return}
 if(key==='f'||key==='g'){
 const t=target(g)
 if(key==='g'&&!g.work&&!g.tuning)g.auto=!g.auto
 g.yaw=Math.atan2(t.dx,-t.dz);g.pitch=g.space?clamp(-Math.atan2(t.dy,Math.hypot(t.dx,t.dz))+.1,-1,1):.17
 }
 if(key==='e'&&!g.work){
 if(!g.ready){alertCrew(g,g.returning?'Wait for the flight computer':'Move closer and slow down');return}
 const goal=g.steps[g.i][6]
 if(goal&&!g.tuning){g.vx=target(g).vx;g.vy=g.vz=0;g.auto=false;g.tuning=true;g.keys={};return}
 if(goal&&Math.abs(g.dial-goal)>4){alertCrew(g,'Align the dial with the green band');return}
 g.tuning=false;g.auto=false;g.work=1.6
 }
}
export function tick(g,dt){
 if(g.paused||g.outcome)return
 const k=g.keys,axis=(a,b)=>+!!k[a]-+!!k[b]
 let f=axis('w','s'),r=axis('d','a'),up=g.space?axis('r','fdown'):0
 if(g.tuning){g.dial=clamp(g.dial+dt*35*r,0,100);r=f=up=0}
 if(f||r||up||k[' '])g.auto=false
 if(f||r||up||g.auto)g.started=true
 if(!g.started)return
 g.time+=dt
 const space=g.space
 if(g.returning)descent(g,dt)
 else{
 const t=target(g),locked=g.work>0||g.tuning
 let x=r*Math.cos(g.yaw)+f*Math.sin(g.yaw),z=r*Math.sin(g.yaw)-f*Math.cos(g.yaw),y=up
 if(locked){x=z=y=0}
 const max=space?3.6:g.inside?(k.shift?2.4:1.65):k.shift?4.7:2.8
 if(g.auto||locked){
 const factor=locked?0:Math.min(max/t.dist,Math.max(0,(t.dist-(g.inside?.9:1.28))*1.15)/Math.max(.001,t.dist))
 x=t.dx*factor+t.vx;y=t.dy*factor;z=t.dz*factor
 if(g.auto&&t.dist>1.8){
 const angle=Math.atan2(t.dx,-t.dz)-g.yaw
 g.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*4)
 }
 }else{
 const m=max/Math.max(1,Math.hypot(x,y,z));x*=m;y*=m;z*=m
 }
 let burn=0
 for(const [v,w] of [['vx',x],['vy',y],['vz',z]]){
 let diff=(k[' ']?0:w)-g[v]
 if(space&&!locked&&!g.auto&&!k[' ']&&!w)diff=0
 const a=space?clamp(diff*2.6,k[' ']?-5:-2.6,k[' ']?5:2.6):diff*8
 const dv=a*dt
 g[v]+=dv;burn+=Math.abs(dv)
 }
 g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt
 if(g.inside){
 for(const [axis,bound] of [['x',1.42],['z',5.91]]){
 if(Math.abs(g[axis])>bound){g[axis]=clamp(g[axis],-bound,bound);g['v'+axis]=0}
 }
 }
 g.speed=Math.hypot(g.vx,g.vy,g.vz);g.travel+=dt*g.speed
 if(g.speed>.1)g.heading=Math.atan2(g.vx,-g.vz)
 if(space){
 g.fuel=Math.max(0,g.fuel-burn*(g.hard?2:1.08))
 if(g.time-g.lastHit>3)for(let j=0;j<16;j++){
 const [a,b,c]=debris(g,j)
 if(Math.hypot(g.x-a,g.y-b,g.z-c)<1.05){
 g.integrity=Math.max(0,g.integrity-(g.hard?36:18));g.lastHit=g.time;alertCrew(g,'Impact · Suit seal damaged');break
 }
 }
 }else if(g.inside){
 if(g.i<10)g.reserve=Math.max(0,g.reserve-dt*(g.hard?1.5:.7)*(g.i===6?1.55:1))
 if(g.i>=8&&g.i<9)g.water=Math.min(24,g.water+dt*8)
 if(g.i>=10){
 g.pressure=Math.min(82,g.pressure+dt*4)
 g.reserve=Math.min(100,g.reserve+dt*7)
 }
 }else{
 g.fuel=Math.max(0,g.fuel-dt*(g.i>=2?.14:.4))
 g.front=clamp(g.time/(g.hard?115:220),0,1)
 }
 if(g.torch&&!g.inside&&!space)g.fuel=Math.max(0,g.fuel-dt*.05)
 if(!g.inside)g.o2=Math.max(0,g.o2-dt*(g.hard?.77:.41)*(1+(100-g.integrity)/110+(k.shift?.52:0)))
 const now=target(g)
 g.ready=now.dist<(g.inside?1.63:2.28)&&now.relative<(space&&g.i===4?.6:1)
 if(g.ready&&g.auto){g.auto=false;g.vx=now.vx;g.vy=g.vz=0}
 if(!g.reserve){g.outcome='Cabin reserve depleted';return}
 if(!g.o2||!g.fuel||!g.integrity||g.front>=1||Math.hypot(g.x,g.y,g.z)>70){
 g.outcome=!g.o2?'Oxygen depleted':!g.fuel?'Power depleted':!g.integrity?'Suit breached':g.front>=1?'Storm overtook the base':'Lost contact';return
 }
 }
 if(g.work>0){
 g.work=Math.max(0,g.work-dt)
 if(!g.work){
 const notes=space?['Log secured','Carrier locked','Pack replenished','Capsule released','Hatch sealed','Burn initiated','Entry attitude set','Drogue deployed','Main chutes deployed','Beacon received']:['Cell recovered','Power online','Water collected','Oxygen replenished','Orbiter responding','Airlock sealed','Filter online','Water loop primed','Nursery watered','Generator online','Status transmitted']
 if(space&&g.i===2||!space&&g.i===1)g.fuel=100
 if(!space&&g.i===3)g.o2=100
 if(g.inside&&g.i===8)g.water=Math.max(0,g.water-4)
 alertCrew(g,notes[g.i]);g.dial=10;g.i++;g.ready=false
 if(!space&&g.i===6)enterHabitat(g)
 if(space&&g.i===5)boardCapsule(g)
 if(g.returning&&g.i<g.steps.length){g.stageTime=0;descent(g,0)}
 if(g.i===g.steps.length){g.outcome=space?'Rescue confirmed':'Outpost secure';g.won=true}
 }
 }
}
