export const regions=[
 ['Olympus Mons',106,-211,206,.60,.48],
 ['Lava tube',51,-150,32,.26,.02],
 ['Valles Marineris',-172,-48,92,.84,1.52],
 ['Polar ice',70,208,78,.54,.72]
]
export function survey(g,i){
 const [label,x,z,r,tilt,a]=regions[i]
 Object.assign(g,{survey:true,scanIndex:i,scanLabel:label,scanX:x,scanZ:z,scanRange:r,scanTilt:tilt,scanAngle:a,menu:'',keys:{},hidden:false,speed:0,vx:0,vz:0})
 g.truck.drive=0
}
const camp=['Habitat',3,0],ice=['Polar ice',70,208],canyon=['Valles Marineris',-172,-48],tube=['Tube entrance',51,-142],core=['Lava tube core',51,-163],lander=['Lander',-48,64],relay=['Relay',-38,-52]
export const stories=[
 {name:'Into the Abyss',time:320,brief:'A seismometer went silent beneath Olympus Mons. Find the south portal, then walk north with your lamp on.',steps:[[tube,'Mark entrance'],[core,'Read seismometer'],[camp,'Upload seismic data']],choices:[['Recover memory','The aftershock record revealed a second chamber.'],['Restart sensor','The live seismic feed is back online.']]},
 {name:'The Lost Crew',time:300,brief:'Mira missed a check-in in the canyon. Reach her on foot and lead the recovery back to Ares.',steps:[[canyon,'Stabilise Mira'],[camp,'Confirm evacuation']],choices:[['Send medical team','Mira reached the infirmary by rover.'],['Escort to shelter','Your crew is safe in the airlock.']]},
 {name:'The Last Signal',time:230,brief:'An abandoned field station is transmitting in bursts. Triangulate its signal and retrieve the log.',steps:[[relay,'Lock signal'],[['Station 06',-120,87],'Extract station log'],[camp,'Decode signal']],choices:[['Decode telemetry','The last packet mapped a buried ice deposit.'],['Play crew log','A recorded farewell closes the missing crew file.']]},
 {name:'First Contact',time:400,brief:'An unusual spectrum in the ice warrants a sterile sample. Drill a core and bring it back for analysis.',steps:[[ice,'Drill ice core'],[camp,'Seal sample']],choices:[['Quarantine','The sample stays sealed for independent analysis.'],['Analyse minerals','Mineral fluorescence explains the strange spectrum.']]},
 {name:'Sol 119',time:460,brief:'Your departure window has closed. Salvage power cells, obtain ice and bring the habitat back online.',steps:[[lander,'Salvage cells'],[ice,'Extract water'],[camp,'Restore power']],choices:[['Power the beacon','A supply flight confirmed your coordinates.'],['Power life support','The habitat will hold until the next window.']]},
 {name:'Rim Survey',time:440,brief:'Map a fresh fracture on Olympus Mons. Take Hopper or a ground vehicle to the southern rim, step out to survey both sites, then return to Ares.',steps:[[['South rim',106,-196],'Deploy tilt meter'],[['East flank',144,-209],'Measure lava flow'],[camp,'Transmit survey']],choices:[['Release map','The traverse is now in the geological archive.'],['Monitor movement','Ares is tracking the fracture for further changes.']]}
]
export function current(g){return stories[g.story]?.steps[g.stage]}
export function route(g){
 const [place]=current(g)
 g.way=[place[1],place[2],place[0]];g.menu='';g.keys={};g.survey=false;g.hidden=false
}
function notify(g,msg,clip){g.note=msg;g.until=g.time+4;g.call=clip}
export function begin(g,i){
 if(g.quest||current(g)||g.preflight||g.exhausted||!stories[i])return
 g.story=i;g.stage=0;g.storyEnd=g.time+stories[i].time
 if(i===1)g.strandBuddy?.(-172,-48)
 route(g);notify(g,stories[i].name+' · '+current(g)[1],i===5?'nextsite':'brief'+i)
}
export function cancel(g){
 if(g.story===1&&g.stage===0)g.rescueBuddy?.()
 g.story=null;g.stage=0;g.way=null;g.keys={}
}
export function task(g){
 const row=current(g)
 if(!row||g.driving||g.survey)return ''
 const [[name,x,z],act]=row
 if(g.inside)return name==='Habitat'?act:''
 return Math.hypot(x-g.x,z-g.z)<(name==='Habitat'?5:6)?act:''
}
export function advance(g){
 if(!task(g))return false
 if(g.story===0&&g.stage===1&&!g.torch){notify(g,'Switch on the headlamp · L','');return true}
 if(g.story===1&&g.stage===0)g.rescueBuddy?.()
 if(g.stage===stories[g.story].steps.length-1){g.menu='choice';g.keys={};return true}
 g.stage++;route(g)
 const msg=g.story===0&&g.stage===1?'Head north into the tube · L for lamp':current(g)[1]
 notify(g,msg,g.stage===stories[g.story].steps.length-1?'backbase':'nextsite')
 return true
}
export function finish(g,n){
 if(!current(g)||g.menu!=='choice'||g.stage!==stories[g.story].steps.length-1||!task(g))return
 const result=stories[g.story].choices[n][1]
 g.log={...g.log,[g.story]:result}
 try{localStorage.setItem('ares-stories',JSON.stringify(g.log))}catch{g.unsaved=true}
 cancel(g);g.menu='';notify(g,result,'success')
}
export function tickStory(g){
 if(current(g)&&g.time>=g.storyEnd){cancel(g);notify(g,'Window closed · Retry from the journal','lost')}
}
