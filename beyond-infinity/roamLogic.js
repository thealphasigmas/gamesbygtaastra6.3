import {tunedDrive} from './tuning.js'
import {dropPack,findPack} from './lostPack.js'
import {initialColony,colonyPrompt,visit} from './settlement.js'
import {task,advance,tickStory,cancel} from './fieldStories.js'
import {initLife,tickLife,serviceLife,collisionLife} from './life.js'
import {modules,fieldPrompt,fieldAction,tickField,end} from './field.js'
const {sin,cos,hypot,abs,atan2,min,max}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
export const sites=[
 ['Ares Base',0,12],['Twin Spires',-38,-52],['Copper Steps',79,-98],['Needle Gate',141,60],['Crater Shelf',-148,117],['Landing site',-48,66],['Olympus Mons',106,-196],['Lava tube',51,-142],['Valles Marineris',-172,-48],['Polar ice',70,208],['Station 06',-120,87]
]
export function expedition(){
 const g={altitude:0,vertical:0,colony:initialColony(),dynamic:true,stormStart:0,quest:"",deadline:0,charge:100,built:[],cargo:[],archived:[],stamina:100,bpm:66,capacity:720,preflight:true,tanks:2,oxygen:0,rate:1,reserve:40,free:true,i:11,time:0,travel:0,started:true,inside:false,x:0,z:12,yaw:0,pitch:.115,heading:0,range:4.65,keys:{},speed:0,vx:0,vz:0,truck:{x:3.5,z:10,heading:.84,drive:0,travel:0,steer:0},driving:false,view:false,paused:false,menu:'supply',hidden:false,front:.05,hour:16.4,wind:7,cycle:false,torch:false,way:null,visited:[0],note:'',until:0,viewLock:0}
 initLife(g);return g
}
export function distance(g,x,z){return hypot(g.x-x,g.z-z)}
export function note(g,msg){g.note=msg;g.until=g.time+3}
export function blocked(g,x,z,vehicle=false){
 const b=vehicle?1.66:.31
 const rect=(u,v,w,h)=>abs(x-u)<w+b&&abs(z-v)<h+b
 if(g.colony.step>0&&rect(17,13,4,3)||g.colony.step>=6&&rect(10,13,2.7,3))return true
 if(g.biomeTest?.(x,z,b)||rect(-120,84,3.2,1.8)||rect(-38,-52,.42,.42)||modules.some(([id,,,,u,v,w,h])=>g.built.includes(id)&&rect(u,v,w,h)))return true
 if(rect(3,-5.7,5.4,1.45)||rect(3,-5.2,1.95,3)||rect(-4,1.7,1.5,1)||rect(-12,-7.3,4.4,.9)||rect(-5,-16.3,.85,.85)||rect(9,-12.3,2,1)||rect(14,-.3,1,1)||rect(-48,60,2,2))return true
 if(!vehicle){
 const {x:u,z:v,heading:a}=g.truck
 if(abs((x-u)*cos(a)+(z-v)*sin(a))<1.76&&abs((z-v)*cos(a)-(x-u)*sin(a))<2.8)return true
 }
 return !!g.rockTest?.(x,z,b)
}
export function prompt(g){
 if(g.duo)return g.driving&&!g.altitude?(g.vehicle==='hopper'?'Exit helicopter':'Exit rover'):''
 if(g.lostPack&&!g.driving&&!g.inside&&distance(g,g.lostPack.x,g.lostPack.z)<=4)return 'Recover field pack'
 const action=task(g)||colonyPrompt(g)||fieldPrompt(g,sites);if(action)return action
 if(g.inside)return g.z>4?'Leave habitat':'Refill oxygen'
 if(g.vehicle==='hopper'){
 if(g.driving)return !g.altitude&&abs(g.truck.drive)<.4?'Exit helicopter':''
 if(distance(g,g.truck.x,g.truck.z)<4.35)return 'Pilot helicopter'
 }
 if(g.driving)return abs(g.truck.drive)<1?'Exit rover':''
 if(distance(g,g.truck.x,g.truck.z)<4.35)return 'Drive rover'
 if(distance(g,3,-.5)<3)return 'Enter habitat'
 if(station(g))return 'Refill oxygen'
 return ''
}
export function stop(g){g.cruise=0;g.keys={};g.speed=g.vx=g.vz=g.truck.drive=0}
export function go(g,index){
 const [,x,z]=sites[index];stop(g)
 if(g.altitude)Object.assign(g.truck,{x:3.5,z:10})
 Object.assign(g,{altitude:0,vertical:0,inside:false,homeRoom:false,view:false,driving:false,x,z,pitch:[.12,-.24,-.1,-.22,-.06,0,.3][index]??0,yaw:[0,-.05,.05,1.55,-2.92,0,0][index]??0,heading:[0,-.05,.05,1.55,-2.92,0,0][index]??0,menu:'',way:null})
 if(distance(g,g.truck.x,g.truck.z)<4)g.truck.x=x+5
 note(g,sites[index][0])
}
export function interact(g){
 if(findPack(g))return
 const a=prompt(g),v=g.truck
 if(g.driving&&g.vehicle==='hopper'&&!a){note(g,'Brake and land on clear ground to exit');return}
 if(!a||(!g.duo&&(advance(g)||visit(g)||fieldAction(g,sites))))return
 if(a==='Refill oxygen'){g.menu='supply';g.keys={};return}
 stop(g)
 if(a==='Enter habitat')Object.assign(g,{inside:true,x:0,z:5.75,yaw:0,pitch:.08,view:true})
 if(a==='Leave habitat')Object.assign(g,{inside:false,x:3,z:1,yaw:Math.PI,pitch:.14,view:false})
 if(a==='Pilot helicopter')note(g,'Hold R to climb · F to descend · Release to hover')
 if(a==='Drive rover'||a==='Pilot helicopter')Object.assign(g,{suitAction:'board',driving:true,view:false,x:v.x,z:v.z,yaw:v.heading,pitch:.24,viewLock:0})
 if(a==='Exit rover'||a==='Exit helicopter'){
 for(let i=0;i<24;i++){
 const a=v.heading+(i%2?1:-1)*Math.floor(i/2)*Math.PI/12
 const x=v.x-3.45*cos(a),z=v.z-3.45*sin(a)
 if(hypot(x,z)<334.9&&!blocked(g,x,z)){Object.assign(g,{x,z,suitAction:'board',driving:false,view:false,yaw:v.heading,pitch:.14});return}
 }
 note(g,'Move to open ground to exit')
 }
}
const performanceByVehicle={rover:[4.9,19,1],truck:[3.1,13,.85],buggy:[7,25,1.18],rally:[8.4,29,1.14],rescue:[4.2,16,.91]}
export function cruise(g){
 if(!g.driving||g.menu||g.charge<5)return
 g.cruise=g.cruise?0:max(4,g.truck.drive)
 note(g,g.cruise?'Cruise · '+Math.round(g.cruise*3.6)+' km/h':'Cruise off')
}
// Conservative terrain-following clearance. The collision maps store footprints,
// so reserve the tallest feature in each class and keep rotors out of the tube.
function clearance(g,x,z){
 if(abs(x-51)<15&&abs(z+163)<21||g.rockTest?.(x,z,3.6)||g.biomeTest?.(x,z,3.6))return 48
 return blocked(g,x,z,true)?16:0
}
function flight(g,dt,f,r){
 const {truck:v,keys:k}=g
 const brake=k[' '],reserve=g.charge<5
 const floor=clearance(g,g.x,g.z)
 if(g.landing&&floor)note(g,'Obstacle below · Move to open ground')
 if(k.r||k.f||!g.altitude||floor)g.landing=false
 const lift=reserve||g.landing?-1:+!!k.r-!!k.f
 const descending=lift<0,autoBrake=descending&&!floor&&g.altitude<3
 if(brake||f||reserve||autoBrake)g.cruise=0
 const target=g.run?.id==='air'&&!reserve&&!lift?clamp((10-g.altitude)*2,-4,5):lift*(descending?min(5,1.1+max(0,g.altitude-floor)*.85):7)
 g.vertical+=clamp(target-g.vertical,-10*dt,10*dt)
 g.altitude=clamp(g.altitude+g.vertical*dt,floor,80)
 if(g.altitude===80||g.altitude===floor){
 g.vertical=0
 if(descending&&floor)note(g,'Obstacle below · Move to open ground')
 else if(reserve&&k.r)note(g,'Battery depleted · Recharge at base')
 }
 if(!g.altitude){
 if(f&&!reserve)note(g,'Hold R for takeoff')
 v.drive=v.steer=g.cruise=0
 return
 }
 g.charge=max(0,g.charge-dt*(.23+max(0,g.vertical)*.11))
 if(reserve&&!floor)note(g,'Low battery · Emergency descent')
 const speedLimit=min(reserve?5:k.shift?24:16,g.altitude*4)
 const speed=brake||autoBrake?0:clamp(g.cruise||f*speedLimit,-8,speedLimit)
 const acceleration=dt*(brake||autoBrake?13:6)
 v.drive+=clamp(speed-v.drive,-acceleration,acceleration)
 v.steer+=(r-v.steer)*(1-Math.exp(-dt*5))
 const turn=v.steer*(g.steering??1)*dt*1.14
 v.heading+=turn;g.yaw+=turn
 if(g.time>g.viewLock&&abs(v.drive)>.25)g.yaw+=atan2(sin(v.heading-g.yaw),cos(v.heading-g.yaw))*(1-Math.exp(-dt*2))
}
export function drive(g,dt){
 if(g.paused||g.menu||g.preflight||g.exhausted)return
 const k=g.keys,f=+!!k.w-!!k.s,r=+!!k.d-!!k.a,v=g.truck
 g.time+=dt;tickField(g,dt);tickStory(g);tickLife(g,dt);if(g.exhausted){stop(g);g.hidden=false;g.survey=false;return}
 if(g.cycle)g.hour=(g.hour+dt*.046)%24
 let dx=0,dz=0
 if(g.survey){consume(g,dt);return}
 const helicopter=g.driving&&g.vehicle==='hopper'
 if(helicopter){
 flight(g,dt,f,r)
 dx=sin(v.heading)*v.drive*dt;dz=-cos(v.heading)*v.drive*dt
 }else if(g.route&&!g.driving){
 const point=g.route[0]
 if(!point||!g.way||hypot(g.way[0]-g.x,g.way[1]-g.z)<3.3){
 g.route=null;stop(g)
 }else{
 const u=point[0]-g.x,vz=point[1]-g.z,d=hypot(u,vz)
 const ratio=min(1,dt*4.7/max(.001,d))
 dx=u*ratio;dz=vz*ratio
 g.heading=atan2(u,-vz)
 const delta=g.heading-g.yaw
 g.yaw+=atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*6))
 if(d<dt*4.7+.001)g.route.shift()
 }
 }else if(g.driving){
 const [accel,top,agility]=tunedDrive(g,performanceByVehicle)
 const speed=abs(v.drive),brake=k[' '],reversing=f*v.drive<0
 if(brake||f||g.charge<5)g.cruise=0
 const limit=g.charge<5?2.5:top*(k.shift||g.cruise?1:.68)
 if(brake)v.drive=Math.sign(v.drive)*max(0,speed-dt*14)
 else if(g.cruise)v.drive+=clamp(g.cruise-v.drive,-9*dt,accel*dt)
 else if(f)v.drive+=f*(reversing?10:accel)*dt
 else v.drive=Math.sign(v.drive)*max(0,speed-dt*(.48+.23*speed))
 if(!brake&&v.drive>limit)v.drive=max(limit,v.drive-dt*8)
 v.drive=clamp(v.drive,-min(5,limit),max(limit,speed))
 const response=g.steering??1
 const target=r*response/(1+.0048*speed*speed)
 v.steer+=(target-v.steer)*(1-Math.exp(-dt*(r?5.5:9)))
 const turn=v.steer*clamp(v.drive*.23,-1.15,1.15)*dt*agility
 v.heading+=turn
 g.yaw+=turn
 if(g.time>g.viewLock&&abs(v.drive)>.25)g.yaw+=atan2(sin(v.heading-g.yaw),cos(v.heading-g.yaw))*(1-Math.exp(-dt*2))
 dx=sin(v.heading)*v.drive*dt;dz=-cos(v.heading)*v.drive*dt
 }else{
 const m=(g.inside?1.85:k.shift&&!g.tired?5.5-g.tanks*.28-g.cargo.length*.18:2.55)/max(1,hypot(f,r)),a=1-Math.exp(-dt*9)
 g.vx+=((f*sin(g.yaw)+r*cos(g.yaw))*m-g.vx)*a
 g.vz+=((-f*cos(g.yaw)+r*sin(g.yaw))*m-g.vz)*a
 dx=g.vx*dt;dz=g.vz*dt
 if(hypot(dx,dz)>.0004){let delta=atan2(dx,-dz)-g.heading;g.heading+=atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*14))}
 }
 const ox=g.x,oz=g.z
 if(g.inside){
 g.x=clamp(g.x+dx,-1.17,1.17);g.z=clamp(g.z+dz,-5.88,5.88)
 }else if(hypot(g.x+dx,g.z+dz)>335){
 note(g,'Survey boundary · Turn back');v.drive=0;g.cruise=0
 }else if(helicopter){
 if(g.altitude>=clearance(g,g.x+dx,g.z+dz)){g.x+=dx;g.z+=dz}
 else{note(g,'Obstacle ahead · Climb to clear');v.drive=g.cruise=0}
 }else{
 if(!blocked(g,g.x+dx,g.z,g.driving))g.x+=dx
 if(!blocked(g,g.x,g.z+dz,g.driving))g.z+=dz
 }
 const moved=hypot(g.x-ox,g.z-oz)
 if(g.route&&moved<1e-6&&hypot(dx,dz)>.0001){g.route=null;note(g,'Path blocked · Move to open ground')}
 g.speed=moved/dt
 consume(g,dt)
 if(g.driving){
 v.x=g.x;v.z=g.z;v.travel+=moved*Math.sign(v.drive)
 if(moved<abs(v.drive)*dt*.5){g.cruise=0;collisionLife(g,abs(v.drive));v.drive*=.62}
 }else g.travel+=moved
 if(!g.inside){
 sites.forEach(([name,x,z],i)=>{if(distance(g,x,z)<8&&!g.visited.includes(i)){g.visited.push(i);note(g,name+' discovered')}})
 if(!g.duo&&g.way&&distance(g,...g.way)<4.6)g.way=null
 }
}

export const depots=[['Habitat',3,0],['Lander',-48,60]]
export function nearest(g){
 if(g.inside)return {name:'Habitat',x:3,z:0,d:0}
 return depots.map(([name,x,z])=>({name,x,z,d:distance(g,x,z)})).sort((a,b)=>a.d-b.d)[0]
}
export function station(g){
 if(g.driving)return false
 return g.inside||nearest(g).d<=5
}
export function fill(g,n){
 if(!(g.preflight||station(g))||g.exhausted||!Number.isInteger(n)||n<1||n>3)return
 serviceLife(g);g.cause="";g.tanks=n;g.oxygen=g.capacity=n*(g.built.includes("plant")?450:360);g.preflight=false;g.menu='';g.warned=false
 note(g,n+' full '+(n===1?'tank':'tanks')+' connected')
}
export function recover(g){
 if(!g.exhausted)return
 if(g.run)Object.assign(g,g.run.restore)
 g.run=null;dropPack(g);cancel(g);g.cause="";end(g);g.cargo=[];g.stamina=100;g.tired=false;g.stormStart=0;g.charge=100;g.call=""
 go(g,0)
 if(g.lostPack)g.way=[g.lostPack.x,g.lostPack.z,"Lost field pack"]
 Object.assign(g,{preflight:true,exhausted:false,oxygen:0,travel:0,menu:'supply',time:0,until:0,hidden:false,truck:expedition().truck})
}
function consume(g,dt){
 if(g.duo)return
 const rate=g.inside?0:g.driving?((g.vehicle==='truck'||g.vehicle==='lab')&&g.charge>5?0:.78):1+g.speed*.18
 g.rate=rate
 g.oxygen=Math.max(0,g.oxygen-dt*rate)
 const home=nearest(g)
 // A walking reserve with extra time to skirt obstacles and cycle the lock.
 g.reserve=home.d/2.55*1.46*1.35+32
 if(!g.inside&&g.oxygen<g.reserve&&!g.warned){
 g.warned=true;g.hidden=false;g.survey=false;g.way=[home.x,home.z,home.name];note(g,'Low oxygen · Return to '+home.name)
 }
 if(!g.oxygen){stop(g);g.exhausted=true;g.survey=false;g.menu='rescue';g.hidden=false}
}
