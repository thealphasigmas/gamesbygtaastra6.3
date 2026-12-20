import {go,fill,distance,note,stop} from './roamLogic.js'
import {board,vehicles} from './motorPool.js'
import {erupt} from './volcano.js'
import {useTool} from './tuning.js'
const gates=(...pts)=>pts.map(([x,z])=>[x,z,''])
const air=(...pts)=>pts.map(([x,z])=>[x,z,'Fly',10])
// Stages are [east, south, action, optional height]. The marker, navigation
// arrow and completion logic always read the same stage.
export const runs=[
 ['escape','Volcano Escape','Beat the lava down the southern flank. Stay off the glowing channels.',6,'rally',60,gates([106,-160],[98,-123],[62,-92])],
 ['race','Mars Rally','Thread six gates across the western basin. Brake before the hairpins.',0,'rally',100,gates([-30,26],[-84,44],[-130,27],[-96,-29],[-37,-23],[-19,12])],
 ['cargo','Midnight Cargo','Haul cold storage to Station 06. Hard impacts ruin the payload.',5,'truck',120,[[-75,80,'Load cargo'],[-126,94,'Unload cargo']]],
 ['cave','Cave Rescue','Winch a survivor out of a lava tube and pressurise a subterranean outpost.'],
 ['rescue','Helicopter Rescue','Land near a stranded surveyor. Deploy a rescue pod and return to Ares.',0,'hopper',150,[[-76,-35,'Rescue'],[18,30,'Land at base']]],
 ['drill','Mars Mining','Drill two cores, then switch to the mobile lab for a mineral assay.',1,'excavator',0,[[-66,-61,'Drill'],[-94,-47,'Drill'],[-105,-28,'Analyse']]],
 ['rocks','Meteorite Hunter','Search a debris trail on foot. Collect three fragments before nightfall.',5,null,160,[[-35,77,'Collect'],[-24,99,'Collect'],[-55,111,'Collect']]],
 ['crew','Lost Expedition','Read a lost beacon, reach the survivors and bring them to the base.',4,'rescue',160,[[-171,98,'Read beacon'],[-149,54,'Rescue'],[-14,21,'Drop off crew']]],
 ['peak','Olympus Summit','Ascend the shield and plant a sensor before the vent opens.',2,'buggy',120,[[94,-133,''],[105,-183,'Plant sensor']]],
 ['air','Drone Racing','Pilot a twin-rotor drone through five rings. Auto-hover holds 10 m.',0,'hopper',95,air([38,22],[88,48],[109,97],[53,86],[16,42])],
 ['power','The Last Battery','Reach the solar cache on 9% charge and return with a full battery.',10,'buggy',100,[[-57,54,'Swap battery'],[1,17,'Connect power']]],
 ['road','Build a Highway','Lay a permanent three-section road from Ares to the landing field.',0,'truck',0,[[-16,30,'Lay road'],[-32,48,'Lay road'],[-48,66,'Lay road']]],
 ['black','Blackout','Use your headlamp to reconnect the generators outside the station.',10,null,100,[[-105,78,'Reset breaker'],[-127,62,'Link solar'],[-118,92,'Restore grid']]],
 ['photo','Mars Photography','Frame two sunset views from marked overlooks. Save both pictures.',2,null,0,[[67,-89,'Photograph'],[48,-103,'Photograph']]],
 ['dig','Buried Spacecraft','Excavate a capsule at the crash site and recover its flight log.',5,'excavator',0,[[-76,51,'Dig'],[-85,48,'Recover log']]]
]
export function archive(){
 try{return JSON.parse(localStorage.getItem('ares21'))||{}}catch{return {}}
}
function save(g){
 try{localStorage.setItem('ares21',JSON.stringify({records:g.records,roads:g.roads}))}catch{}
}
export function initRuns(g){
 const {records={},roads=[]}=archive()
 Object.assign(g,{records,roads})
}
export function leaveRun(g,result){
 const r=g.run
 if(!r)return
 Object.assign(g,r.restore,{run:null,way:null,keys:{},route:null})
 if(result){
  stop(g)
  g.runResult={id:r.id,title:r.title,result,seconds:g.time-r.start}
  g.menu='activities';g.hidden=false;g.survey=false
 }
}
function point(g){
 const r=g.run,p=r.point=r.list[r.i]
 g.way=[p[0],p[1],p[2]||'Gate '+(r.i+1)]
}
export function startRun(g,id){
 if(g.exhausted||g.quest||g.story!=null)return
 const [,title,,site,vehicle,limit,list]=runs.find(a=>a[0]===id)
 if(id==='cave'){g.menu='flight';g.caveLab=true;return}
 leaveRun(g)
 Object.assign(g,{preflight:true,quickStart:false,runResult:null,route:null,hidden:false,survey:false,charge:100,cruise:0,toolStart:-10,lastBore:null})
 fill(g,2);go(g,site)
 const restore={hour:g.hour,cycle:g.cycle,torch:g.torch,dynamic:g.dynamic}
 g.run={id,title,vehicle,limit,list,i:0,start:g.time,restore,integrity:g.life.integrity}
 point(g)
 g.heading=g.yaw=Math.atan2(g.way[0]-g.x,g.z-g.way[1])
 if(vehicle&&!board(g,vehicle)){leaveRun(g,'No parking space');return}
 if(id==='power')g.charge=9
 if(id==='cargo'||id==='black'||id==='photo')Object.assign(g,{hour:id==='photo'?17.6:1,cycle:false,torch:id==='cargo'})
 if(id==='peak'||id==='escape'){g.resetVent?.();g.dynamic=false}
 if(id==='escape')erupt(g)
 if(id==='air'){g.view=false;g.altitude=10;g.pitch=.14}
 note(g,id==='air'?'WASD steer · Automatic altitude · C onboard view':vehicle==='hopper'?'R climb · F descend · WASD steer':vehicle?'WASD steer · Space brake':'WASD move · Shift sprint')
}
export function runHint(g){
 const {point:p,vehicle,id}=g.run
 const action=p[2],target=action==='Analyse'?'lab':vehicle
 if(g.inside)return 'Leave habitat'
 if(target&&(!g.driving||g.vehicle!==target))return 'Use '+vehicles.find(v=>v[0]===target)[1]
 if(!target&&g.driving)return 'Exit vehicle'
 if(id==='black'&&!g.torch)return 'Switch light on'
 if(action==='Fly'&&Math.abs(g.altitude-p[3])>4)return g.altitude<p[3]?'Climb to 10 m':'Descend to 10 m'
 if(distance(g,...p)>(!action||action==='Fly'?9:target?8:4))return 'Approach'
 if(vehicle==='hopper'&&action!=='Fly'&&g.altitude)return 'Land with F'
 if(action&&action!=='Fly'&&target&&Math.abs(g.truck.drive)>=1)return 'Brake to stop'
 return ''
}
export function stepRun(g,press=false){
 const r=g.run
 if(!r||g.menu||g.exhausted||g.survey||g.paused)return
 const {id,point:p}=r,a=p[2],duration=g.time-r.start
 if(r.limit&&duration>=r.limit)return leaveRun(g,'Time expired')
 if(id==='cargo'&&r.i&&g.life.integrity<r.integrity-8)return leaveRun(g,'Cargo damaged')
 if(id==='power'&&!r.i&&g.charge<=0)return leaveRun(g,'Battery depleted')
 if(id==='peak'&&!g.erupting&&r.i)erupt(g)
 if(!g.way||g.way[0]!==p[0]||g.way[1]!==p[1])point(g)
 const hint=runHint(g)
 if(hint){
  if(press&&hint.startsWith('Use ')&&!g.altitude)board(g,a==='Analyse'?'lab':r.vehicle)
  if(press&&hint==='Switch light on')g.torch=true
  return
 }
 if(a&&a!=='Fly'&&!press)return
 if(['Dig','Drill','Analyse'].includes(a)){
  const before=g.ore||0
  useTool(g)
  if((g.ore||0)===before)return
 }
 if(a==='Photograph')g.capture?.()
 if(a==='Swap battery')g.charge=100
 if(a==='Restore grid')g.charge=100
 if(a==='Lay road'){
  const prev=r.i?r.list[r.i-1]:[0,12]
  if(!g.roads.some(s=>s[2]===p[0]&&s[3]===p[1]))g.roads.push([prev[0],prev[1],p[0],p[1]])
  save(g)
 }
 if(!g.driving)g.suitAction='kneel'
 if(++r.i===r.list.length){
  g.records[id]=Math.min(g.records[id]??Infinity,duration)
  save(g);leaveRun(g,'Complete');return
 }
 point(g)
 note(g,'Checkpoint '+r.i+' / '+r.list.length)
}
