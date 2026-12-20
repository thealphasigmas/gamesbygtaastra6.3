// A service can call at every station, or pass stations up to the selected stop.
let targetStop='',doorPhase='ready',flowTime=0,requestedExit=false,leaving=false,called='',paTimer,paClip,hornClip;
const stationOrder=Object.keys(marathi);
function soundReady(){
 if(!audio&&typeof AudioContext!=='undefined')sound();
 if(audio?.state==='suspended')audio.resume();
 return !!gain?.gain.value
}
function playClip(file,vol,old){
 if(!gain?.gain.value||typeof Audio==='undefined')return;
 old?.pause();let a=new Audio(file);a.volume=vol;a.play().catch(()=>{});return a
}
function honk(short=false){
 if(!soundReady())return;
 hornClip=playClip(short===true?'short.mp3':'horn.mp3',.87,hornClip)
}
function speak(key,delay=0){
 clearTimeout(paTimer);paClip?.pause();
 if(!gain?.gain.value)return;
 const file='pa/'+key+'.mp3';
 if(delay)paTimer=setTimeout(()=>{paClip=playClip(file,.9,paClip)},delay);
 else paClip=playClip(file,.9,paClip)
}
function announce(){
 let station=targetStop||next();if(!station||called===station)return;called=station;
 tone(587,.46);tone(784,.48,.19);tone(988,.52,.39);
 if(trilingual4(station))return;
 speak(stationOrder.indexOf(station),740);
 notice('अगला स्टेशन  •  '+marathi[station]+'  /  '+station)
}
function density(s){
 if(/^(Dadar|Thane|Kurla|Andheri|Kalyan|Borivali|Virar|Ghatkopar|CSMT|Churchgate|Panvel|Vashi|Bandra|Dombivli|Malad|Nerul|Wadala Road|Vasai Road)$/.test(s))return 1;
 if(/Vaitarna|Palasdhari|Vangaon|Kharbav|Umroli|Thansit|Khardi|Umbermali|Gavhan|Kaman Road|Shematikhar|Dolavli|Lowjee|Navade|Kelavli|Atgaon|Juchandra|Shelu|Vasind/.test(s))return .29;
 return .48+((stationOrder.indexOf(s)*13)%34)*.01
}
function platformFlow(s){return Math.ceil(density(s)*7)}
function resetService(){
 targetStop=called='';doorPhase='ready';flowTime=0;requestedExit=leaving=false;
 clearTimeout(paTimer);paClip?.pause()
}
function upcoming(){
 let list=[],km=0,prev=stop;
 for(let i=stationIndex()+dir;line().stops[i];i+=dir){
  const name=line().stops[i];km+=segmentKm(prev,name);
  list.push({name,km});prev=name
 }
 return list
}
function bypass(){return !!targetStop&&targetStop!==next()}
function distanceLeft(){
 let m=span-travel;
 if(bypass()){
  const seq=line().stops;
  for(let i=stationIndex()+dir;seq[i]&&seq[i]!==targetStop&&seq[i+dir];i+=dir)m+=segmentKm(seq[i],seq[i+dir])*1000
 }
 return Math.max(0,m)
}
function chooseStop(name){
 if(!driving)return;if(shiftMode){notice("Timetable duty • All stops required");return}
 if(name&&name!==next()&&!upcoming().some(s=>s.name===name))return;
 targetStop=name===next()?'':name;called='';brakeAssist=false;
 train.userData.setDest(targetStop||destination());
 lastHUD='';updateHUD();if(ride)announce();else notice('Next stop  •  '+(targetStop||next()))
}
function chooseRun(){
 if(!driving)return;if(shiftMode){notice("Timetable duty • All stops required");return}
 panel.innerHTML='<div class="small">Drive toward '+destination()+'</div><h2>Choose your next stop</h2><p>Pass all stations before the one you select. Local service resumes after that stop.</p>';
 upcoming().forEach(({name,km},i)=>{
 let b=document.createElement('button');b.className='stopChoice';
 b.innerHTML='<span><b>'+name+'</b><small>'+(i?'Pass '+i+' station'+(i===1?'':'s'):'Stop at the next platform')+'</small></span><span>'+fmtDistance(Math.max(0,km*1000-travel))+'</span>';
 if((targetStop||next())===name)b.classList.add('selected');
 b.onclick=()=>{panel.close();chooseStop(name)};panel.append(b)
 });
 showPanel();panel.scrollTop=0
}
function skip(){
 if(!driving)return;if(shiftMode){notice("Timetable duty • All stops required");return}
 const a=upcoming(),i=a.findIndex(s=>s.name===(targetStop||next()));
 if(!a[i+1]){notice('Last stop on this service');return}
 chooseStop(a[i+1].name)
}
function doorControl(){
 if(!driving||ride||!ac||closing)return;
 if(doorPhase==='closed'||doorPhase==='sealed'){
  doorPhase='opening';flowTime=0;tone(784);tone(988,.28,.16);
  notice('Opening doors  •  '+stop)
 }else if(doorPhase==='ready'){
  doorPhase='closing';flowTime=0;speak('closing');tone(740,.25);tone(740,.25,.37);tone(740,.25,.74)
 }else if(doorPhase==='exchange')notice('Passengers are boarding')
}
function platformTick(dt){
 flowTime+=dt;
 if(doorPhase==='opening'){
  doors=Math.min(1,flowTime/1.13);train.userData.doors(doors);
  if(doors===1){doorPhase='exchange';flowTime=0}
 }else if(doorPhase==='exchange'&&flowTime>=2.6+2*density(stop)){
  doorPhase='ready';flowTime=0;
  if(driving&&ac){speak('close');notice('Boarding complete  •  Close doors')}
 }else if(doorPhase==='closing'){
  doors=clamp(1-(flowTime-1.3)/1.12,0,1);train.userData.doors(doors);
  if(!doors){doorPhase='sealed';flowTime=0;tone(440);notice('Doors closed  •  W to depart')}
 }
 if(leaving&&doors===1){leaving=false;enterCab();return}
 if(requestedExit&&!driving&&doors===1&&wait>7){requestedExit=false;interact()}
}
function serviceHud(){
 $("game").classList?.toggle?.("aboard4",aboard&&!driving);
 $('bridgeTrip').hidden=aboard||!!walkMetres;
 const visible=driving&&ac&&!ride&&!closing;
 $('service').hidden=!driving;
 $('door').hidden=!visible;
 $('door').disabled=!['closed','sealed','ready'].includes(doorPhase);
 $('door').textContent=({ready:'Close doors',closed:'Open doors',opening:'Opening…',exchange:'Boarding…',closing:'Closing…',sealed:'Reopen doors'})[doorPhase];
 $('stopPick').textContent='Stop at '+(targetStop||next())+' ▾';
 $('stopPick').disabled=!!shiftMode;$('skip').hidden=!!shiftMode||(targetStop||next())===destination();
 $('exitNext').hidden=driving||!ride;
 $('exitNext').textContent=requestedExit?'✓ Exit at '+next()+' · Cancel':'Exit at '+next();
 $('drive').textContent=driving?'Exit train':'Drive train';
 if(visible){
  $('traction').textContent=({ready:'Close doors',closed:'Open doors',opening:'Opening',exchange:'Boarding',closing:'Closing',sealed:'Ready'})[doorPhase];
  $('power').disabled=doorPhase!=='sealed';
  $('duty').textContent=({ready:'Passengers aboard · Please close doors',closed:'Passengers waiting · Please open doors',opening:'Doors opening',exchange:'Passengers getting off and boarding',closing:'Stand clear of closing doors',sealed:'Doors locked · W to depart'})[doorPhase]
 }else{$('power').disabled=false;$('duty').textContent=ride&&bypass()?'Passing '+next()+'  ·  '+fmtDistance(span-travel):''}
 if(ride&&bypass()){
  $('place').textContent=targetStop;
  $('next').textContent=fmtDistance(distanceLeft())+' left  ·  '+Math.round(velocity*3.6)+' km/h'
 }
 if(!aboard&&p.x>22&&p.x<29&&Math.abs(p.z-12)<6)action.textContent="E · Bus and auto";
 if(ride&&onCreek(travel))$('trip').textContent='Thane Creek  •  Vashi rail bridge'
}
function bindService(){
 $('skip').onclick=skip;$('stopPick').onclick=chooseRun;$('door').onclick=doorControl;
 $('exitNext').onclick=()=>{requestedExit=!requestedExit;lastHUD='';updateHUD()};
 $('bridgeTrip').onclick=()=>{
  window.railTrip=[];reset('Vashi',3,-1);enterCab()
 }
}
