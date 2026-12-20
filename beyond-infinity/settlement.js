const key='ares-homestead-1'
export const plan=[
 ['Anchor the foundation','Deploy the landing kit on the marked construction pad. Level the supports before adding load.','Set anchors'],
 ['Raise the frame','Assemble the load-bearing ribs and secure their joints to the foundation.','Lock frame'],
 ['Close the pressure shell','Attach the insulated hull and fit the external airlock.','Seal hull'],
 ['Bring power online','Deploy roof panels and route power to the storage battery.','Connect power'],
 ['Commission the airlock','Check the seals before allowing anyone inside.','Pressure test'],
 ['Install the laboratory','Enter your new home and walk to the lab bench. Connect the laboratory annex.','Install lab'],
 ['Test the water supply','Collect a polar ice core on foot and bring it to the lab.','Analyse ice'],
 ['Start a potato crop','Move to the growing beds. Plant the seed potatoes in the sealed trays.','Plant potatoes'],
 ['Manage irrigation','Check the crop console. Set moisture and light levels before advancing the growing cycle.','Tend seedlings'],
 ['Manage flowering','The crop is developing. Adjust the moisture and light settings for the next cycle.','Tend crop'],
 ['First harvest','The beds are ready. Store potatoes for the arriving crew.','Harvest crop'],
 ['Open the settlement','Return to the lab bench. Reserve enough food for the first two settlers.','Admit crew'],
 ['Colony online','Two settlers have moved in. Grow another crop or visit the lab to manage supplies.','Colony report']
]
export function initialColony(){
 return {step:0,active:false,ice:false,seal:false,power:100,food:0,crew:0,sol:1,moisture:50,light:50,harvests:0}
}
export function restoreColony(g){
 try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data&&Number.isInteger(data.step)&&plan[data.step])Object.assign(g.colony,data,{active:false})
 }catch{}
}
function save(g){
 try{localStorage.setItem(key,JSON.stringify(g.colony))}catch{g.unsaved=true}
}
export function destination(g){
 const c=g.colony,s=c.step
 if(s<5)return [17,18,'Construction pad']
 if(s===6&&!c.ice)return [70,208,'Polar ice']
 if(!g.homeRoom)return [17,18,'Colony airlock']
 return s>=7&&s<=10?[0,-3,'Potato beds']:[0,1,'Lab bench']
}
export function track(g){
 g.colony.active=true;g.menu='';g.keys={};g.survey=false;g.hidden=false
 g.way=g.homeRoom?null:destination(g)
}
export function colonyPrompt(g){
 const c=g.colony,s=c.step
 if(g.driving||g.survey)return ''
 if(g.homeRoom){
 if(g.z>4)return 'Leave colony'
 if(Math.abs(g.z-1)<1.8)return s===5||s===11||s===6&&c.ice?plan[s][2]:'Lab console'
 if(g.z< -1.5)return s>=7&&s<=10?plan[s][2]:'Crop console'
 return ''
 }
 if(g.inside)return ''
 if(Math.hypot(g.x-17,g.z-18)<4)return s>=5?'Enter colony':plan[s][2]
 if(c.active&&s===6&&!c.ice&&Math.hypot(g.x-70,g.z-208)<7)return 'Collect ice core'
 return ''
}
function report(g,msg){
 g.note=msg;g.until=g.time+4;g.keys={};g.menu=''
}
export function visit(g){
 const action=colonyPrompt(g)
 if(!action)return false
 g.keys={};g.speed=g.vx=g.vz=0
 if(action==='Enter colony'){
 Object.assign(g,{inside:true,homeRoom:true,x:0,z:5.75,yaw:0,pitch:.08,view:true})
 if(g.colony.active)report(g,destination(g)[2]==='Polar ice'?'Exit and collect polar ice':'Walk forward · '+destination(g)[2])
 }else if(action==='Leave colony'){
 Object.assign(g,{inside:false,homeRoom:false,x:17,z:18,yaw:Math.PI,pitch:.13,view:false})
 if(g.colony.active)track(g)
 }else if(action==='Collect ice core'){
 g.colony.ice=true;save(g);track(g);report(g,'Ice stored · Return to your laboratory')
 }else{
 g.labMessage='';g.menu='settlement'
 }
 return true
}
export function work(g,option=''){
 const c=g.colony,s=c.step
 if(g.menu!=='settlement'||!colonyPrompt(g))return
 const warn=t=>g.labMessage=t
 if(option==='replant'&&s===12&&g.homeRoom&&g.z< -1.5){
 c.step=7;c.power=100;c.active=true;save(g);report(g,'New crop cycle · Plant potatoes');return
 }
 if(colonyPrompt(g)!==plan[s][2]||s>=12)return
 if(s===0&&Math.abs(g.truck.x-14)<9&&Math.abs(g.truck.z-13)<5.7)return warn('Move your vehicle off the construction pad.')
 if(s===4&&!c.seal){
 if(option==='seal'){c.seal=true;save(g);return warn('Pressure holding · 82 kPa. Airlock cleared.')}
 return warn('Leak detected at the outer hatch. Reseat the gasket.')
 }
 if(s===6){
 if(!c.ice)return
 if(option!=='clean')return warn('Mineral content too high. Select the filtered water sample.')
 c.ice=false
 }
 if(s===8||s===9){
 const m=s===8?65:45,l=s===8?50:75
 if(Math.abs(c.moisture-m)>5||Math.abs(c.light-l)>5)return warn('Check the target bands. Crop cycle paused.')
 c.sol+=s===8?24:48;c.power-=s===8?24:36
 }
 if(s===10){c.food+=36;c.harvests++}
 if(s===11){c.crew=Math.max(2,c.crew);c.food-=12}
 c.step++;save(g)
 if(c.step<12)track(g)
 else{c.active=false;g.way=null}
 report(g,['','Pad anchored','Frame locked','Hull sealed','Power online','Airlock ready · Enter your home','Lab online · Collect ice at the polar field','Filtered water ready · Walk to the beds','Potatoes planted · Check irrigation','Sol '+c.sol+' · Leaves emerging','Sol '+c.sol+' · Ready to harvest','36 rations stored · Return to the lab','Colony online · Two settlers housed'][c.step])
}
