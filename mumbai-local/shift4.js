// The harbour shift is a game timetable, with published endpoints and interpolated intermediate targets.
const harbour4=routes[3].stops.slice().reverse(),mins4=[0,4,7,11,14,17,20,24,27,31,40,43,46,49,52,55,58,62,65,68,71,73,75,78,81];
let time4=31500,shiftMode='',previous4='',moved4=false,late4=0,served4=0,harsh4=0,away4=-1,last4=-1,qualityManual=false,slow4=0,frames4=0,wall4=0,empty4={},stats4={cash:150,points:0,ticket:'',visited:[],best:0},language4='Hindi',seatReturn4;
try{Object.assign(stats4,JSON.parse(localStorage.getItem('local4'))||{})}catch{}
function save4(){try{localStorage.setItem('local4',JSON.stringify(stats4))}catch{}}
window.weatherMode='Clear';window.wipers=false;window.sitting=false;window.rushFactor=1.28;window.occupancy=.34;
window.railTime=()=>Math.floor(time4)%86400;
function tm4(t,sec=false){return new Date(Math.floor(t)*1000).toISOString().slice(11,sec?19:16)}
function resetDuty(){
 shiftMode='';previous4='';moved4=false;served4=late4=harsh4=0;away4=-1;window.sitting=false;window.occupancy=.32;empty4={};last4=-1
}
function sitDown(){
 if(!aboard||driving){notice('Board a local to find a seat');return}
 window.sitting=!window.sitting;
 if(window.sitting){seatReturn4=p.clone();p.set(1.08,0,4.52);mode=1;pitch=.02;yaw=0;player.rotation.y=0;notice('Window seat   •   P to stand')}
 else{p.copy(seatReturn4);mode=0;pitch=.1;yaw=0;notice('Standing')}
}
function wipe(){window.wipers=!window.wipers;notice('Wipers '+(window.wipers?'on':'off'))}
function setSky(s){window.weatherMode=s;window.wipers=s==='Monsoon';last4=-1}
function cycleSky(){let a=['Clear','Monsoon','Mist','Sunset','Night','Auto'];setSky(a[(a.indexOf(window.weatherMode)+1)%a.length]);notice(window.weatherMode+'  •  V to change')}
function photoView(){$('restore4').hidden=!$('restore4').hidden;$('game').classList.toggle('photo4',!$('restore4').hidden)}
function spend(n){if(stats4.cash<n){notice('Earn more by completing a run');return false}stats4.cash-=n;save4();return true}
function ticketShop(){
 panel.innerHTML='<div class="small">Booking office • ₹'+stats4.cash+'</div><h2>'+stop+'</h2><p>Optional game fares • '+(stats4.ticket||'No active ticket')+'</p>';
 for(let [label,cost] of [['Single to '+destination(),15],['AC single to '+destination(),40],['Network pass',100]]){
 let b=document.createElement('button');b.textContent=label+'   ₹'+cost;b.onclick=()=>{panel.close();if(spend(cost)){stats4.ticket=label;save4();notice('Ticket issued • '+label)}};panel.append(b)
 }showPanel()
}
function scheduleAway(){away4=clock+6}
function platformAway(){return away4>=0&&clock>=away4-1&&!aboard&&!walkMetres}
function platformFrame(){
 if(away4<0){if(!aboard&&!walkMetres&&!shiftMode)away4=clock+72;return}
 if(aboard||walkMetres){away4=-1;train.userData.doors(doors);return}
 const t=clock-away4;
 if(t< -1){if(nearby()&&t>-15)action.textContent='Board '+destination()+' • '+Math.ceil(-t)+'s';return;}
 train.userData.doors(ac?clamp(t<1?-t:t-24,0,1):1);
 const d=t<12?Math.max(0,t)**2*1.15:-(Math.max(0,24-t)**2)*1.15;
 train.position.z=-d;train.visible=Math.abs(d)<142;
 if(t>=25){away4=-1;lastHUD='';notice('Local ready • '+destination());return}
 if(nearby())action.textContent=t<10?'Local departing':'Arrives in '+Math.ceil(25-t)+'s';
 $('drive').hidden=$('type').hidden=true
}
function opposingPosition(){
 const d=travel+walkMetres;
 if(!ride)return d+320-(time4*13)%640;
 const phase=(ride*16.2+travel+span*.29)%2250;
 return d+Math.min(span*.6,900)-phase
}
function exchange4(){
 let terminal=stationIndex()===0||stationIndex()===line().stops.length-1;
 if(terminal)empty4={};else delete empty4[stop];
 const available=upcoming();
 if(!available.length)return;
 const total=Object.values(empty4).reduce((a,b)=>a+b,0);
 let amount=Math.min(1-total,(terminal?.29:.14)*density(stop)*window.rushFactor);
 const weight=available.reduce((a,b)=>a+density(b.name)**2,0);
 for(let {name} of available)empty4[name]=(empty4[name]||0)+amount*density(name)**2/weight;
 window.occupancy=clamp(total+amount,.08,1)
}
function dutyFrame(dt){
 const delta=dt*((ride||shiftMode==="Duty")?rate:1);time4+=delta;window.skyHour=time4/3600%24;
 const rush=window.skyHour>=7&&window.skyHour<10?dir<0:window.skyHour>=17&&window.skyHour<20?dir>0:false;
 window.rushFactor=rush?1.4:window.skyHour>=22||window.skyHour<6?.6:.93;
 if(!previous4){previous4=stop;exchange4()}
 if(ride){moved4=true;if(driving&&braking&&velocity>3)harsh4+=delta*(keys.Space?4:.22)}
 if(previous4!==stop){
 previous4=stop;
 if(!ride&&moved4&&!window.coopGuest){
 moved4=false;served4++;exchange4();
 let goal=31500+60*mins4[harbour4.indexOf(stop)];
 late4=shiftMode==='Duty'?Math.round(time4-goal):0;
 let earned=Math.max(5,100-Math.floor(harsh4)-Math.floor(Math.abs(late4)/6));harsh4=0;
 stats4.points+=earned;stats4.cash+=driving?15:4;
 if(!stats4.visited.includes(stop))stats4.visited.push(stop);save4();
 if(shiftMode==='Commute'&&stop==='Vashi')requestedExit=true;const finish=(shiftMode==='Duty'&&stop==='CSMT')||(shiftMode==='Bridge'&&stop==='Mankhurd')||(shiftMode==='Tunnel'&&stop==='Seawoods Darave')||(shiftMode==='Commute'&&stop==='Vashi');
 notice(stop+'  •  +'+earned+' XP'+(late4?'  •  '+Math.abs(late4)+'s '+(late4>0?'late':'early'):''));
 if(finish){
 let title=shiftMode;shiftMode='';stats4.best=Math.max(stats4.best,served4);save4();
 panel.innerHTML='<div class="small">Service complete  /  '+title+'</div><h2>'+stop+'</h2><p>'+served4+' stops served  ·  '+tm4(time4,true)+' arrival</p><p>Last stop +'+earned+' XP  ·  Total '+stats4.points+' XP  ·  ₹'+stats4.cash+'</p>';showPanel()
 }
 }
 }
 if(!qualityManual&&!eco&&clock>3){wall4+=dt;frames4++;if(wall4>4){slow4=frames4/wall4<24?slow4+1:0;wall4=frames4=0;if(slow4>=2){eco=true;renderer.shadowMap.enabled=false;resize();$('quality').textContent='Eco';notice('Eco enabled • Select High to override')}}}
 if(clock-last4<.23)return;last4=clock;
 const idx=harbour4.indexOf(stop),goal=31500+60*mins4[Math.min(24,idx+1)];
 const env=trackEnvironment();
 $('data4').textContent=tm4(time4,true)+'   ·   '+window.weatherMode+'   ·   '+(aboard?Math.round(window.occupancy*100)+'% full':stats4.points+' XP')+(perfMode4?'   ·   '+perfValue4:'');
 const rail=$('rail4');rail.hidden=!aboard;
 if(aboard)rail.textContent=[driving?(window.limitKmh?.()||95)+' km/h limit':window.sitting?'P · Stand':'P · Sit',shiftMode==='Duty'?(ride?'Due '+tm4(goal):'Aim to leave '+tm4(Math.max(31500,goal-span/(window.limitKmh()/3.6)-34),true)):shiftMode||'Free ride',env==='tunnel'?'Belapur tunnel':env==='bridge'?(featureAt(travel)==='high'?'Elevated section':'Creek crossing'):driving&&ride?'Brake in '+fmtDistance(Math.max(0,distanceLeft()-velocity*velocity/1.48)):null].filter(Boolean).join('   ·   ')
}
const tasks4=[
 ['Duty','Morning duty','Panvel → CSMT','08:45','AC','Clear','Panvel',4],
 ['Bridge','Cross Thane Creek','Vashi → Mankhurd','18:12','Medha','Sunset','Vashi',2],
 ['Tunnel','Through the hill','CBD Belapur → Seawoods','11:10','AC','Monsoon','CBD Belapur',2],
 ['Commute','Passenger run','Panvel → Vashi','08:10','Siemens','Mist','Panvel',4],
 ['Free','Last local','Panvel → CSMT','23:15','Classic','Night','Panvel',4],
 ['Free','Monsoon drive','Mansarovar → CSMT','15:40','Bombardier','Monsoon','Mansarovar',2]
];
function launch4(i){
 const [kind,name,route,start,type,sky,startAt,mult]=tasks4[i];
 window.speechSynthesis?.cancel();window.railTrip=[];time4=+start.slice(0,2)*3600+(+start.slice(3))*60;
 setSky(sky);reset(startAt,3,-1);selectFleet(type);rate=mult;shiftMode=kind==='Free'?'':kind;
 if(kind==='Commute'){p.set(3.5,0,6);interact();notice('Ride to Vashi • P for a seat')}
 else enterCab();
 lastHUD='';updateHUD()
}
function journeys(){
 if(window.coopGuest)return window.coopPanel();
 panel.classList.add('journey4');
 panel.innerHTML='<div class="small">Mumbai Local &nbsp; / &nbsp; Harbour &nbsp; 04</div><h2>Choose a journey</h2><p class="sub4">New journeys restart your run. Your XP and wallet stay saved.</p><div class="list4">'+tasks4.map(([k,name,route,time,type,sky,startAt,m],i)=>'<button data-trip="'+i+'"><span>'+time+' &nbsp; / &nbsp; '+type+' &nbsp; · &nbsp; '+m+'×</span><b>'+name+'</b>'+route+'</button>').join('')+'</div><div class="row4"><button id="sky4">Weather · '+window.weatherMode+'</button><button id="lang4">PA · '+language4+'</button><button id="wiper4">Wipers · '+(window.wipers?'On':'Off')+'</button></div><div class="row4"><button id="ride4">Two players</button><button id="seat4">'+(aboard&&!driving?window.sitting?'Stand':'Take a seat':'Tickets')+'</button><button id="photo4">Photo mode</button></div><div class="row4"><button id="outfit4">Shirt · '+outfits4[stats4.shirt||0][0]+'</button><button id="street4">Station road</button><button id="times4">Departures</button></div><p class="sub4">'+stats4.visited.length+' stations visited &nbsp; / &nbsp; '+stats4.points+' XP &nbsp; / &nbsp; ₹'+stats4.cash+' &nbsp; / &nbsp; '+(stats4.ticket||'Free roam')+'</p><button id="perf4">'+(perfMode4?"Hide":"Show")+' frame rate &nbsp; · &nbsp; '+perfValue4+' &nbsp; / &nbsp; '+(renderer.isWebGLRenderer?"WebGL":"Software graphics")+'</button>';
 panel.querySelectorAll('[data-trip]').forEach(b=>b.onclick=()=>{panel.close();launch4(+b.dataset.trip)});
 $('perf4').onclick=()=>{perfMode4=!perfMode4;panel.close()};$('outfit4').onclick=outfit4;
 $('street4').onclick=()=>{panel.close();road4()};
 $('times4').onclick=()=>{panel.close();departure4()};
 $('times4').disabled=$('street4').disabled=aboard||!!walkMetres;
 $('ride4').onclick=()=>{panel.close();window.coopPanel()};
 $('sky4').onclick=()=>{cycleSky();$('sky4').textContent='Weather · '+window.weatherMode};
 $('wiper4').onclick=()=>{wipe();$('wiper4').textContent='Wipers · '+(window.wipers?'On':'Off')};
 $('lang4').onclick=()=>{language4=language4==='Hindi'?'Trilingual':'Hindi';$('lang4').textContent='PA · '+language4};
 $('seat4').onclick=()=>{panel.close();if(aboard&&!driving)sitDown();else ticketShop()};
 $('photo4').onclick=()=>{panel.close();photoView()};showPanel()
}
function bind4(){
 $('journeys').onclick=journeys;$('restore4').onclick=photoView;
 panel.addEventListener('close',()=>panel.classList.remove('journey4'));
 $('data4').textContent='08:45   ·   Clear   ·   Free roam';
 $('rail4').hidden=true;
}
function trilingual4(station){
 if(language4!=='Trilingual'||!gain?.gain.value)return false;
 notice('पुढील स्थानक '+marathi[station]+'  ·  अगला स्टेशन '+marathi[station]+'  ·  Next station '+station);
 const tts=window.speechSynthesis;
 if(!tts)return false;
 tts.cancel();const voices=tts.getVoices();
 const say=(text,lang)=>{const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.voice=voices.find(v=>v.lang.startsWith(lang.slice(0,2)))||null;u.volume=.88;tts.speak(u)};
 const mr=voices.some(v=>v.lang.startsWith('mr'));
 if(mr)say('पुढील स्थानक '+marathi[station],'mr-IN');
 if(voices.some(v=>v.lang.startsWith('hi'))){say('अगला स्टेशन '+marathi[station],'hi-IN');say('Next station '+station,'en-IN');return true}
 if(voices.length)setTimeout(()=>{if(gain?.gain.value&&called===station)say('Next station '+station,'en-IN')},4400);
 return false
}
const outfits4=[['Saffron',0xf7a820],['Ocean',0x209cce],['Ivory',0xf1eada],['Cherry',0xaa2e38]];
function outfit4(){
 stats4.shirt=((stats4.shirt||0)+1)%outfits4.length;
 const old=player;player=makePerson(12,true);player.position.copy(old.position);player.rotation.copy(old.rotation);p=player.position;vehicle.remove(old);vehicle.add(player);shadows(player);save4();
 $('outfit4').textContent='Shirt · '+outfits4[stats4.shirt][0]
}
function road4(){
 if(aboard||walkMetres){notice('Get off at a station first');return}
 panel.innerHTML='<div class="small">Station road  •  ₹'+stats4.cash+'</div><h2>Explore '+stop+'</h2><p>Walk around this district or take a shortcut to a nearby station. Fares use game currency.</p>';
 const walk=document.createElement('button');walk.textContent='Walk to the bus stop';walk.onclick=()=>{panel.close();p.set(24.9,0,12);yaw=-1.57;pitch=.07};panel.append(walk);
 for(let [label,price,steps] of [['Auto',20,1],['Bus',10,2]])for(let way of [1,-1]){
 const name=line().stops[stationIndex()+way*steps];if(!name)continue;
 let b=document.createElement('button');b.textContent=label+' → '+name+'   •   ₹'+price;
 b.onclick=()=>{panel.close();if(!spend(price))return;time4+=steps*360;window.railTrip=[];reset(name,ri,way);p.set(24.9,0,12);yaw=-1.57;notice(name+'  •  Station road')};panel.append(b)
 }showPanel()
}
function departure4(){
 panel.innerHTML='<div class="small">Simulated departures  •  '+tm4(time4)+'</div><h2>'+stop+'</h2><p>Choose a service to advance the clock and meet it on the platform.</p>';
 let runs=[];
 routes.forEach((r,i)=>{
 const ix=r.stops.indexOf(stop);if(ix<0)return;
 for(let d of [-1,1])if(r.stops[ix+d]){
 const terminal=r.stops.at(d>0?-1:0),interval=i===3?360:600,offset=(ix*157+103*i+(d>0?53:0))%interval;
 for(let j=0;j<3;j++){
 let t=Math.ceil((time4-offset)/interval)*interval+offset+j*interval,serial=Math.floor(t/interval);
 runs.push({t,i,d,terminal,code:(i+1)+'-'+String(serial).padStart(3,'0'),type:serial%7===0?'AC':fleetTypes[1+serial%4],via:r.stops[ix+d]})
 }
 }
 });
 for(let a of runs.sort((x,y)=>x.t-y.t).slice(0,12)){
 const b=document.createElement('button');b.className='stopChoice';
 b.innerHTML='<span><b>'+tm4(a.t)+' &nbsp; '+a.terminal+'</b><small>'+a.type+' • via '+a.via+'</small></span><span>'+a.code+'</span>';
 b.onclick=()=>{panel.close();time4=a.t;window.railTrip=[];reset(stop,a.i,a.d);selectFleet(a.type);away4=clock+35;notice('Board for '+a.terminal+' • E')};panel.append(b)
 }showPanel()
}
let renderMs4=0,perfCount4=0,perfStart4=0,perfValue4='',perfMode4=false;
function count4(now){
 if(!perfStart4)perfStart4=now;
 perfCount4++;if(now-perfStart4>=1200){
  perfValue4=Math.round(perfCount4*1000/(now-perfStart4))+' FPS · '+Math.round(renderMs4)+' ms CPU';
  perfStart4=now;perfCount4=0
 }
}
