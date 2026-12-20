const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const ops={
 orbit:['Silent Orbit','With the main bus off, aim the solar wings at the sun. Recharge to 60%, then restart guidance.','Power restored','Orbit safe. Science instruments preserved.'],
 entry:['Seven Minutes','Guide a damaged capsule through a compressed Mars descent. Keep the shield aligned, deploy the chute and brake for touchdown.','Touchdown','The survey team has your coordinates.'],
 home:['The Long Way Home','Launch from Mars. Match the orbital ferry, then make a timed transfer burn to Earth.','Earth arrival','Transfer complete. Recovery teams have acquired your beacon.']
}
export function mission(id){
 return {id,stage:0,time:0,elapsed:0,started:false,paused:false,x:0,rate:0,target:0,charge:32,heat:0,height:125000,speed:5600,range:42,fuel:100,keys:{},won:false,result:'',hint:'',until:0,economy:false}
}
function next(g){
 g.stage++;g.elapsed=0;g.hint='';g.x=g.rate=0
}
function win(g,msg){
 g.result=msg;g.won=true
}
export function info(g){
 const i=g.stage
 if(g.id==='orbit')return ['Array trim',Math.round(g.charge)+'% battery',g.charge>=60?'Restart guidance':g.economy?'Restart guidance':'Shed science load',g.charge>=60?'Power available. Restart guidance.':'Hold the white mark inside the green band to recharge.']
 if(g.id==='entry')return [
 ['Heat shield',Math.round(g.speed)+' m/s','Open chute','Steer into the green band. Deploy below 450 m/s.'],
 ['Chute deployed',Math.round(g.height)+' m','Ignite engines','Wait until below 650 m. Ignite before 200 m.'],
 ['Descent thrust',Math.round(g.height)+' m · '+g.speed.toFixed(1)+' m/s','Brake pulse','Adjust thrust with arrows. Keep descent under 3 m/s at contact.']
 ][i]
 return [
 ['Ascent',Math.floor(g.height/1000)+' km','Cut engines','Steer into the band. Cut engines between 180 and 230 km.'],
 ['Rendezvous',g.range.toFixed(1)+' m','Capture','Align with the docking port. Capture inside 5 m.'],
 ['Departure',Math.floor(g.fuel)+'% fuel','Burn for Earth','Trim into the green band and fire the transfer engine.'],
 ['Transfer','Day '+Math.round(g.elapsed*25),'Skip coast','Outbound burn complete. Coasting toward Earth.']
 ][i]
}
function hint(g,line){g.hint=line;g.until=g.time+2}
export function act(g){
 if(g.paused||g.result)return
 if(!g.started){g.started=true;g.height=g.id==='home'?0:g.height;return}
 const i=g.stage
 if(g.id==='orbit'){
 if(g.charge>=60)win(g,g.economy?'Guidance online. Science payload shut down.':ops.orbit[3])
 else if(!g.economy)g.economy=true
 else hint(g,'Charge the battery to 60% first.')
 }else if(g.id==='entry'){
 if(!i){
 if(g.speed>450)return hint(g,'Too fast for chute deployment.')
 next(g)
 }else if(i===1){
 if(g.height>650)return hint(g,'Ignition inhibited above 650 m.')
 g.speed=43;next(g);g.x=.45
 }else if(g.fuel>=5){g.speed=Math.max(.8,g.speed-4);g.fuel-=5}
 }else{
 if(!i){
 if(g.height<180000)return hint(g,'Keep climbing to 180 km.')
 next(g)
 }else if(i===1){
 if(g.range>5)return hint(g,'Wait for the 5 m capture gate.')
 if(Math.abs(g.x-g.target)>.17)return hint(g,'Align with the port first.')
 next(g)
 }else if(i===2){
 if(Math.abs(g.x-g.target)>.17)return hint(g,'Realign before burning.')
 next(g)
 }else win(g,ops.home[3])
 }
}
export function advance(g,dt){
 if(!g.started||g.result||g.paused)return
 g.time+=dt;g.elapsed+=dt
 const t=g.elapsed,i=g.stage,axis=Number(!!g.keys.right)-Number(!!g.keys.left)
 g.rate+=(axis*.84-g.rate)*(1-Math.exp(-dt*9))
 g.x=clamp(g.x+g.rate*dt,-1,1)
 g.target=g.id==='orbit'?.63*Math.cos(t*.48):g.id==='home'?[.49*Math.sin(t*.45),.52*Math.cos(.24*t),-.41,0][i]:[.49*Math.sin(t*.56),0,clamp((g.speed-1.7-Math.min(16,Math.max(0,g.height-14)*.095))*.18-.2,-.5,.8)][i]
 const error=Math.abs(g.target-g.x)
 if(g.id==='orbit'){
 g.charge=clamp(g.charge+dt*((error<.17?10:0)-(g.economy?1.35:3.6)),0,100)
 if(!g.charge)g.result='Battery empty. The flight computer has gone offline.'
 }else if(g.id==='entry'){
 if(!i){
 g.speed=5600*Math.exp(-.21*t)
 g.height=125000-117000*(1-Math.exp(-.21*t))-t*590
 g.heat=clamp(g.heat+dt*(error>.22?13:-8),0,100)
 if(g.heat>=100)g.result='Shield overheated. Stay closer to the green band.'
 else if(g.height<800)g.result='Chute window missed. Deploy just below 450 m/s.'
 }else if(i===1){
 g.speed=43+310*Math.exp(-2*t)
 g.height-=g.speed*dt*(g.height>850?12:2)
 if(g.height<150)g.result='Too low for engine ignition.'
 }else{
 g.fuel=Math.max(0,g.fuel-dt*(1+g.x)*1.6)
 g.speed=Math.max(.8,g.speed+dt*(g.fuel?-1.35-6.75*g.x:3.71))
 g.height=Math.max(0,g.height-g.speed*dt*(g.height>55?2:1))
 if(!g.height){
 if(g.speed<=3)win(g,g.speed<1.5?'Soft landing. All instruments operational.':ops.entry[3])
 else g.result='Hard landing. Use more thrust or a brake pulse.'
 }
 }
 }else if(i===0){
 g.height=t*15300
 g.fuel-=dt*(2.8+error*3)
 if(g.height>230000)g.result='Overshot the ferry. Cut engines earlier.'
 }else if(i===1){
 g.range-=dt*(g.range>6?3.8:.84)
 if(g.range<0)g.result='Capture missed. Align earlier on approach.'
 }else if(i===2){
 g.fuel-=dt*1.5
 if(g.fuel<8)g.result='Transfer window closed. Remaining fuel reserved for orbit.'
 }else if(t>=10)win(g,ops.home[3])
}
