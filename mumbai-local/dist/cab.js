let driving=false,ac=true,doors=1,closing=false,rate=1,throttle=0,braking=false,brakeAssist=true,arrivalTimer=0,queued=false;
const fmtDistance=d=>d>=1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m';
const fleetTypes=['AC','Siemens','Medha','Bombardier','Classic'];
window.rakeStyle=window.rakeStyle||'Siemens';
let spareRake=null;
function selectFleet(type){
 if(aboard||ride||walkMetres||!fleetTypes.includes(type))return false;
 ac=type==='AC';
 train.removeFromParent();
 if(!ac)window.rakeStyle=type;
 if(!ac&&regularTrain.userData.model!==type&&spareRake?.userData.model!==type){
  const old=spareRake;spareRake=makeTrain(destination());articulate(spareRake);shadows(spareRake);
  if(old){for(let o of crowd.slice(32))old.remove(o);dispose(old)}
 }
 train=ac?acTrain:regularTrain.userData.model===type?regularTrain:spareRake;
 vehicle.add(train);
 for(let o of crowd.slice(32))train.add(o);
 train.userData.setDest(destination());train.userData.doors(1);lastHUD='';updateHUD();
 return true
}
window.selectFleet=selectFleet;
function swapTrain(){
 const type=fleetTypes[(fleetTypes.indexOf(ac?'AC':window.rakeStyle)+1)%fleetTypes.length];
 if(selectFleet(type))notice(ac?'AC local  •  Automatic doors':type+' local  •  Open doors')
}
// Gameplay limits on the city section are conservative estimates. The suburban
// Tilak Nagar–Panvel ceiling uses the published 2024 speed increase.
function sectionCap(index){
 const seq=line().stops,i=seq.indexOf('Tilak Nagar');
 if(i<0)return ac?108:100;
 const n=Math.min(index,index+dir);
 return n>=i?95:n<3?55:n<8?70:80
}
window.limitKmh=()=>sectionCap(stationIndex());
window.wiperAngle=()=>.095+(window.wipers?1.24*(.5-.5*Math.cos(clock*4.1)):0);
function enterCab(){
 if(walkMetres)return;
 if(window.sitting)sitDown();if(platformAway())return; if(driving){if(ride||closing)return;
 if(ac&&doors<1){if(doorPhase==='closing'){notice('Wait for the doors to close');return}leaving=true;if(doorPhase!=='opening')doorControl();return}
 resetService();train.userData.setDest(destination());driving=false;aboard=false;p.set(4.35,0,4.45);yaw=0;pitch=.16;mode=0;wait=0;doors=1;train.userData.doors(1);notice('Back on the platform')}
 else if(!ride&&!closing){soundReady();driving=aboard=true;requestedExit=false;doorPhase='ready';flowTime=0;mode=4;yaw=0;pitch=.135;p.set(0,0,-46);wait=0;throttle=0;if(ac){notice('Passengers aboard  •  Close the doors');speak('close')}else notice('W to pull away  •  S to brake')}
 updateHUD()
}
function cycleRate(){rate=rate===1?2:rate===2?4:rate===4?8:1;updateHUD()}
function depart(){
 if(ride||closing)return;
 if(driving&&ac&&doorPhase!=='sealed'){throttle=0;return}
 if(!driving&&ac)speak('closing');
 closing=true;wait=0;arrivalTimer=ac&&!driving?2.38:.45;tone(740,.32);tone(740,.32,.4);lastHUD=''
}
function journey(dt){
 if(!aboard)return;
 if(closing){
 arrivalTimer-=dt;doors=ac&&driving?0:clamp(arrivalTimer/.95,0,1);train.userData.doors(doors);
 if(arrivalTimer<=0){closing=false;ride=.001;loaded=false;honk();if(!mode&&!driving&&!window.sitting){mode=2;yaw=0;pitch=.08}}
 return
 }
 if(!ride){
 platformTick(dt);if(!aboard)return;
 if(driving){if(keys.KeyW||keys.ArrowUp){throttle=1;depart()}}
 else if((wait-=dt)<=0)depart();
 return
 }
 let time=dt*rate;
 if(driving){
 if(keys.KeyW||keys.ArrowUp)throttle=1;
 if(keys.KeyS||keys.ArrowDown||keys.Space)throttle=0;
 if(keys.KeyX)throttle=0;
 braking=!!(keys.KeyS||keys.ArrowDown||keys.Space)
 }
 while(time>0){
 const t=Math.min(time,.06);time-=t;ride+=t;
 let remain=span-travel,limit=Math.sqrt(Math.max(0,1.48*distanceLeft()));
 const topSpeed=window.limitKmh()/3.6;
 if(bypass()){
  const following=sectionCap(stationIndex()+dir)/3.6;
  if(following<topSpeed)limit=Math.min(limit,Math.sqrt(following*following+Math.max(0,1.48*remain)))
 }
 if(ride>1.4&&!called)announce();
 let power=(ac?.96:window.rakeStyle==='Classic'?.74:window.rakeStyle==='Medha'?.92:.84)*(1-.35*velocity/topSpeed);
 let acc=driving?(braking?(keys.Space?-1.7:-1.05):throttle?power:-.043):power;
 let v=clamp(velocity+t*acc,0,topSpeed);
 brakeAssist=v>limit-.025;
 if(brakeAssist)v=Math.min(v,limit);
 travel+=.5*(v+velocity)*t;velocity=v;
 if(bypass()&&travel>=span){
 const excess=travel-span;stop=next();travel=excess;loaded=false;makePath();
 if(world.userData.station!==stop)environment(stop);else trackPose(world,0);
 notice('Passed '+stop+'  •  Next stop '+targetStop);lastHUD='';continue
 }
 if(!bypass()&&(span-travel<.12||(driving&&braking&&velocity===0&&remain<5))){arrive();return}
 }
 streamRail();
 if(!loaded&&span-travel<315){environment(next(),span);loaded=true}
 if(driving&&brakeAssist&&!bypass())throttle=0;
 if(!bypass()&&distanceLeft()<Math.min(570,span*.39)&&called!==''&&called!=='arrived'&&ride>12){
   announceApproach()
 }
}
function announceApproach(){
 const i=stationOrder.indexOf(next());called='arrived';tone(660,.45);speak(i,360);notice('Approaching  •  '+next())
}
function arrive(){
 targetStop=called='';flowTime=0;doors=ac?0:1;
 doorPhase=ac?(driving?'closed':'opening'):'exchange';train.userData.doors(doors);
 if(driving&&ac)speak('open',410);
 
 stop=next();if(!next())dir=-dir;
 train.userData.setDest(destination());passing.userData.setDest(line().stops.at(dir>0?0:-1));
 ride=travel=velocity=throttle=0;wait=driving?0:15;loaded=braking=false;makePath();
 if(world.userData.station!==stop)environment(stop);else trackPose(world,0);
 if(window.sitting){mode=1}else if(mode>=2&&!driving){mode=0;yaw=0;pitch=.08}
 if(driving){mode=4;pitch=.135;yaw=0}
 if(window.railTrip?.[0]?.to===stop){window.railTrip.shift();wait=driving?0:40}
 notice(stop+'  •  '+marathi[stop]);tone(880);tone(660,.4,.2)
}
function updateHUD(){
 const remaining=span-travel-walkMetres,kph=Math.round(velocity*3.6),trip=window.railTrip?.[0],citySide=p.x>14;
 let key=[targetStop,doorPhase,requestedExit,onCreek(travel),trip?.to,citySide,!!walkMetres,ri,dir,stop,aboard,Math.ceil(wait),Math.round(remaining),kph,window.rakeStyle,!!ride,nearby(),stall()?.[1],mode,ac,driving,closing,rate,throttle,braking,brakeAssist,doors===1].join();
 if(key===lastHUD)return;lastHUD=key;
 let l=line(),tag=$('tag');tag.style.color=l.color;tag.textContent='●  '+l.name.split(' •')[0]+'   /   '+(driving?'Motorman':ride?'On board':aboard?'Stopped':citySide?'Explore':'Platform 1');
 $('place').textContent=ride?next():stop;
 $('next').textContent=closing?'Preparing to leave…':ride?fmtDistance(remaining)+' left  ·  '+kph+' km/h':citySide?world.userData.city.userData.landmark:(!driving&&aboard?'Departs in '+Math.ceil(wait)+'s   ·   ':'Next  →  ')+next()+'  ·  '+fmtDistance(span);
 if(walkMetres){$('place').textContent=next();$('next').textContent='On foot  ·  '+fmtDistance(remaining)+' left'}
 $('trip').textContent=citySide&&!walkMetres?'Station Road  ↑  Walk to '+next():trip?(trip.from===stop&&ri!==trip.line?'Change to '+routes[trip.line].name:'Get off at '+trip.to):'';
 $('type').hidden=aboard||!!walkMetres;$('type').innerHTML='<span style="color:'+(ac?'#75d5ff':'#ff8dba')+'">●</span> '+(ac?'AC local':window.rakeStyle)+' ⇄';
 $('drive').hidden=!!walkMetres||aboard&&!driving||!!ride||closing;$('drive').innerHTML=driving?'Exit cab':'Drive train';
 $('rate').hidden=!aboard;$('rate').textContent=rate+'×';
 $('motion').hidden=driving;$('radar').hidden=driving;$('stick').hidden=driving;
 $('cabControls').hidden=!driving;
 $('traction').textContent=closing?'Departing':!ride?'Ready':braking?'Braking':brakeAssist?'Auto brake':throttle?'Power':'Coasting';
 $('speed').textContent=kph;$('progress').style.width=(travel/span*100)+'%';
 change.hidden=!!walkMetres||!!ride||driving||closing;change.innerHTML=aboard?'<kbd>R</kbd> &nbsp; Depart now':'<kbd>R</kbd> &nbsp; Change train';
 action.hidden=driving||closing;
 action.innerHTML='<kbd>'+(ride?'C':'E')+'</kbd> '+(ride?['First person','Window view','Chase camera','Coach view'][mode]:aboard?'Get off at '+stop:nearby()?'Board for '+destination():stall()?stall()[1]:'Return to train');
 serviceHud();
}
function setupCab(){
 bindService();
 $('drive').onclick=enterCab;$('type').onclick=swapTrain;$('rate').onclick=cycleRate;
 $('horn').onclick=honk;
 for(let [id,key] of [['power','KeyW'],['brake','KeyS']]){
 const el=$(id);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[key]=true;if(id==='power'){if(!ride&&ac&&doorPhase!=='sealed')return;throttle=1;if(!ride)depart()}};
 el.onlostpointercapture=()=>{keys[key]=false};
 }
 $('coast').onclick=()=>{throttle=0}
}
