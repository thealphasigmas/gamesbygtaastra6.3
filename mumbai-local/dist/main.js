'use strict';
const T=THREE,$=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function batch(group){
 group.updateWorldMatrix(true,true);
 let inv=group.matrixWorld.clone().invert(),all=[],nv=0,ni=0;
 group.traverse(o=>{
 if(!o.isMesh||o.material.map||o.material.transparent||o.material.isMeshBasicMaterial||Array.isArray(o.material))return;
 all.push(o);nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?.count||o.geometry.attributes.position.count
 });
 if(!nv)return;
 let positions=new Float32Array(nv*3),normals=new Float32Array(nv*3),colors=new Float32Array(nv*3),idx=new Uint32Array(ni),mat=new T.Matrix4,nm=new T.Matrix3,v=new T.Vector3,i=0,k=0;
 for(const o of all){
 let geo=o.geometry,a=geo.attributes,n=a.position.count;
 mat.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mat);
 for(let j=0;j<(geo.index?.count||n);j++)idx[k++]=i+(geo.index?geo.index.array[j]:j);
 for(let j=0;j<n;j++,i++){
 v.fromBufferAttribute(a.position,j).applyMatrix4(mat).toArray(positions,3*i);
 v.fromBufferAttribute(a.normal,j).applyNormalMatrix(nm).toArray(normals,3*i);
 o.material.color.toArray(colors,3*i)}
 o.removeFromParent()
 }
 let geo=new T.BufferGeometry;
 for(const [name,data] of Object.entries({position:positions,normal:normals,color:colors}))geo.setAttribute(name,new T.BufferAttribute(data,3));
 geo.setIndex(new T.BufferAttribute(idx,1));group.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true})))
}
const view=$('view'),scene=new T.Scene,camera=new T.PerspectiveCamera(63,1,.035,440);
let renderer,eco=false;
renderer=(view.getContext("webgl2",{antialias:true})||view.getContext("webgl",{antialias:true}))?new T.WebGLRenderer({canvas:view,antialias:true}):software(view);
eco=!renderer.isWebGLRenderer;
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt((eco?940000:2100000)/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)}
onresize=resize;resize();
scene.background=new T.Color(0xffedcd);scene.fog=new T.FogExp2(0xf9ebda,.0095);
const sky=new T.Mesh(new T.SphereGeometry(364,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 dir;void main(){vec3 d=normalize(dir);float u=pow(max(d.y,0.),.58);vec3 col=mix(vec3(1.,.91,.79),vec3(.18,.59,.94),smoothstep(0.,.73,u));float s=max(dot(d,normalize(vec3(-.8,.44,-.56))),0.);gl_FragColor=vec4(col+vec3(1.,.82,.46)*(.55*pow(s,28.)+pow(s,1400.)),1.);}' }));
scene.add(sky,new T.HemisphereLight(0xfff9ef,0xd0d5e5,1.84));
const sun=new T.DirectionalLight(0xffe2bc,2.05);scene.add(sun,sun.target);
renderer.shadowMap.enabled=!eco;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:2,far:120});sun.shadow.normalBias=.025;sun.shadow.bias=-.00024;
function shadows(g,cast=true){g.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial){o.castShadow=cast;o.receiveShadow=true}})}
const land=new T.Group,unit=new T.BoxGeometry,paints={};
function box(g,x,y,z,w,h,d,c){let m=new T.Mesh(unit,paints[c]??=new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
function dispose(g){g.removeFromParent();let seen=new Set;g.traverse(o=>{if(o.isMesh)for(let v of [o.geometry,o.material,o.material.map])if(v&&!seen.has(v)){seen.add(v);v.dispose()}})}
let player=makePerson(12,true),p=player.position;const acTrain=makeTrain('CSMT',4.65,true),regularTrain=makeTrain('CSMT'),crowd=[],vehicle=new T.Group();
let train=acTrain;
scene.add(vehicle);vehicle.add(player,train);shadows(train);shadows(regularTrain);shadows(player);
for(let i=0;i<40;i++){
 let o=makePerson(i+1);shadows(o);(i>=32?train:scene).add(o);crowd.push(o);
 if(i>=32){o.position.set(i%2?.35:-.35,0,[-23,-15,-9,-4,4,9,16,23][i-32]);o.rotation.y=i%2?1.6:-1.6}
}
const passing=makeTrain('Panvel');[acTrain,regularTrain,passing].forEach(articulate);scene.add(passing);passing.rotation.y=Math.PI;passing.position.x=-5;
let world,blocks=[],ri=3,dir=-1,stop='Panvel',aboard=false,ride=0,wait=0,mode=0,yaw=0,pitch=.165,dist=4.4,clock=0,travel=0,velocity=0,loaded=false;
const line=()=>routes[ri],stationIndex=()=>line().stops.indexOf(stop),next=()=>line().stops[stationIndex()+dir],destination=()=>line().stops.at(dir>0?-1:0);
let warming4;
function buildCity4(name){return makeCity(name,Array.from(name).reduce((a,b)=>(a*31+b.charCodeAt(0))>>>0,31))}
function warm4(){
 if(!ride||loaded||travel<280||span-travel<320||!window.requestIdleCallback||warming4)return;
 const plan=warming4={name:next(),line:ri};
 window.requestIdleCallback(()=>{
 if(warming4!==plan)return;
 plan.platform=makeStation(plan.name,marathi[plan.name],routes[plan.line].color);
 window.requestIdleCallback(()=>{if(warming4===plan)plan.city=buildCity4(plan.name)},{timeout:1800})
 },{timeout:1100})
}
function environment(name,z=0){
 if(world){for(const o of crowd.slice(0,32))o.removeFromParent();dispose(world)}
 world=new T.Group;trackPose(world,z);world.userData.station=name;scene.add(world);
 const cached=warming4?.name===name&&warming4.line===ri?warming4:null;
 if(!cached&&warming4){if(warming4.platform)dispose(warming4.platform);if(warming4.city)dispose(warming4.city)}
 warming4=null;
 let platform=cached?.platform||makeStation(name,marathi[name],line().color),city=cached?.city||buildCity4(name);
 world.userData.platform=platform;world.userData.city=city;world.add(platform,city);for(const o of crowd.slice(0,32))world.add(o);shadows(platform);shadows(city,false);blocks=platform.userData.blocks.concat(city.userData.blocks);
}
function reset(name,index,direction=1){
 resetDuty();
 resetService();
 walkMetres=walkX=walkZ=0;driving=closing=braking=false;throttle=0;doors=1;train.userData.doors(1);
 ri=index;stop=name;dir=direction;if(!next())dir=-dir;
 aboard=loaded=false;ride=wait=travel=velocity=0;
 p.set(4.35,0,4.45);player.rotation.y=0;yaw=0;pitch=.165;mode=0;train.position.z=0;
 const h=Math.floor(stationGeo[stop][0]*9117+stationGeo[stop][1]*313);
 if(stop==='Panvel'){yaw=.19;pitch=.048;p.x=4.97}
 else if(stop==='CSMT'||stop==='Churchgate'){p.z=42.4;yaw=.3;pitch=.012}
 else if(stop==='Bandra'){p.z=6.4;p.x=3.63;yaw=-.26;pitch=.02}
 else if(stop==='Khandeshwar'){p.z=-19.2;yaw=-.2;pitch=.10;p.x=3.08}
 else {p.z=[-43.3,-19.6,4.8,28.6,42.9][h%5];p.x=3.12+h%13*.158;yaw=(h%16-7)*.048;pitch=.05+h%6*.022}
 
 train.userData.setDest(destination());passing.userData.setDest(line().stops.at(dir>0?0:-1));makePath();environment(stop);updateHUD()
}
const keys={},panel=$('panel'),stick=$('stick'),action=$('action'),change=$('change'),radar=$('radar').getContext('2d');
let look=null,joy=null,jx=0,jy=0,toastTimer,audio,gain,engine,hiss,lastBeat=0,lastHUD='',speed=0;
function notice(s){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=s;toastTimer=setTimeout(()=>$('toast').hidden=true,2700)}
function sound(){
 if(!audio){
 audio=new AudioContext();gain=audio.createGain();gain.connect(audio.destination);gain.gain.value=0;
 let buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),b=buffer.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()-.5;
 let noise=audio.createBufferSource();noise.buffer=buffer;noise.loop=true;hiss=audio.createBiquadFilter();hiss.frequency.value=440;noise.connect(hiss).connect(gain);noise.start();
 engine=audio.createOscillator();engine.frequency.value=55;let eg=audio.createGain();eg.gain.value=.16;engine.connect(eg).connect(gain);engine.start()}
 audio.resume();if(gain.gain.value){window.speechSynthesis?.cancel();hornClip?.pause();paClip?.pause();clearTimeout(paTimer)}gain.gain.value=gain.gain.value?0:.16;$('wave').setAttribute('d',gain.gain.value?'M16 8q4 4 0 8m3-11q7 7 0 14':'M17 10l5 5m0-5-5 5')
}
function tone(f,d=.25,delay=0,vol=.7){
 if(!audio||!gain.gain.value)return;
 let o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime+delay;o.type='triangle';o.frequency.value=f;a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(vol,t+.016);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(gain);o.start(t);o.stop(t+d)
}
$('audioBtn').onclick=sound;
function door(){let z=p.z,m=clamp(Math.round(z/20)*20,-40,40);return m+(Math.abs(z-m)<3?0:Math.sign(z-m)*6)}
function nearby(){return p.x<5.6&&Math.abs(p.z-door())<3.5}
function stall(){return [[-6,'Chai'],[9,'Vada pav'],[-29,'Ticket counter'],[33,'Bookstall']].find(([z])=>p.x>8&&p.x<10.6&&Math.abs(p.z-z)<2.3)}
function interact(){
 if(window.sitting)sitDown();if(!aboard&&nearby()&&platformAway()){notice("Next local arriving shortly");return}
 if(walkMetres){reset(stop,ri,dir);return}
 if(!aboard&&p.x>22&&p.x<29&&Math.abs(p.z-12)<6){road4();return}
 if(driving){if(!ride)enterCab();return}
 if(closing)return;if(aboard&&!ride&&doors<1){notice('Doors opening');return}
 if(ride){$('exitNext').click();return}
 if(aboard){requestedExit=false;doorPhase='ready';p.set(3.47,0,door());aboard=false;mode=0;yaw=0;pitch=.16;wait=0;scheduleAway();notice('Welcome to '+stop)}
 else if(nearby()){soundReady();requestedExit=false;doorPhase="exchange";flowTime=0;p.set(0,0,door());aboard=true;wait=7;yaw=0;pitch=.08;mode=0;player.rotation.y=0;tone(660);tone(880,.4,.15);notice('On board  •  '+destination()+' local')}
 else if(stall()){
 let s=stall()[1];if(s==='Ticket counter'){ticketShop();return}
 if(s==='Bookstall'){help();return}
 if(!spend(s==='Chai'?10:20))return;notice(s==='Chai'?'Cutting chai  •  गरम चहा':'Fresh vada pav  •  वडा पाव');tone(570)
 }else{p.set(4.35,0,4.45);yaw=0;pitch=.16;mode=0}
 updateHUD()
}
function selectTrain(){
 if(walkMetres)return;
 if(ride||closing||driving)return;if(aboard){depart();return}
 panel.innerHTML='<button id="depart4">Upcoming departures &nbsp; ↗</button><div class="small">Local departures</div><h2>'+stop+'</h2>';
 $('depart4').onclick=()=>{panel.close();departure4()};routes.forEach((r,i)=>{
 let ix=r.stops.indexOf(stop);if(ix<0)return;
 for(let d of [-1,1])if(r.stops[ix+d]){
 let btn=document.createElement('button');btn.innerHTML='<b style="color:'+r.color+'">'+r.name.split(' •')[0]+'</b> &nbsp; → &nbsp; '+r.stops.at(d>0?-1:0)+'<br><small>Next stop · '+r.stops[ix+d]+'</small>';btn.onclick=()=>{panel.close();reset(stop,i,d);notice('Train ready  •  '+destination())};panel.append(btn)
 }
 });showPanel()
}
function showPanel(){
 clearKeys();let b=document.createElement('button');b.className='gold';b.textContent='Back to game';b.onclick=()=>panel.close();panel.append(b);panel.showModal()
}
function help(){
 panel.innerHTML='<div class="small">Mumbai Local  /  Free roam</div><h2>Ride the city · V4</h2><p><kbd>T</kbd> cycles AC, Siemens, Medha, Bombardier and Classic liveries. <kbd>F</kbd> enters or leaves the cab at a stop. Use <kbd>W</kbd> for power, <kbd>X</kbd> to coast, <kbd>S</kbd> to brake and <kbd>H</kbd> for the horn. Use <kbd>O</kbd> for AC doors. Open at arrival, wait for passengers, then close before applying power. <kbd>G</kbd> selects a stop ahead. <kbd>K</kbd> skips one stop. Automatic braking helps at scheduled stops. Use E to leave at a platform or request the next stop as a passenger. Press <kbd>Q</kbd> for 1× to 8× simulation speed.</p><p>Walk with <kbd>WASD</kbd> or the touch stick. Hold <kbd>Shift</kbd> to run. Drag to look, scroll to zoom and press <kbd>C</kbd> for a different view.</p><p>Near the train, press <kbd>E</kbd> to board. The train leaves automatically. Press <kbd>E</kbd> again when stopped to get off. Use <kbd>R</kbd> to depart early or change trains on the platform.</p><p><kbd>M</kbd> opens the map. Search any station to start there. Explore through the platform exits. Follow the pavement beside the station toward the next stop to walk between districts. Use R to choose a direction before leaving.</p><p>Press J for journeys, P to sit or stand, B for wipers, L for photo mode, and V for weather. Shift times are simulated. Layouts are stylized. Harbour track data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, ODbL via <a href="https://jincy-p-janardhanan.github.io/railways/">Jincy P. Janardhanan</a>. Distances and curves are estimated using station data from DataMeet, public station coordinates and railway route maps. Train options are available across all lines for free play.</p><p>Horn audio from <a href="https://commons.wikimedia.org/wiki/File:Mumbai_Local_Train.webm" target="_blank">Mumbai Local Train</a> by Anita Paliwal (Me Mumbaikar), <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank">CC BY 3.0</a>. Two excerpts trimmed, filtered and faded. Hindi announcements generated with the <a href="https://huggingface.co/rhasspy/piper-voices/tree/main/hi/hi_IN/priyamvada/medium" target="_blank">Priyamvada voice</a> by PravalX, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank">CC BY-NC-SA 4.0</a>.</p>';showPanel()
}
function showMap(){clearKeys();if(window.mapVisible)closeMap();else openMap(stop,ri,(name,i,d)=>{reset(name,i,d);notice(name+'  •  '+destination()+' local')})}
function cameraMode(){if(window.sitting){mode=mode===0?1:0;yaw=0;pitch=.08;return}if(driving){mode=mode===4?3:mode===3?5:4;yaw=0;pitch=mode===4?.174:.12;notice(mode===4?'Cab view':mode===5?'Wide view • Drag to orbit':'Chase camera');return}mode=(mode+1)%(aboard?4:2);yaw=0;pitch=mode===0?.14:.06;notice(['Third person','First person','Window view','Chase camera'][mode]);updateHUD()}
$('mapBtn').onclick=showMap;$('cam').onclick=cameraMode;$('help').onclick=help;action.onclick=()=>ride?cameraMode():interact();change.onclick=selectTrain;
function clearKeys(){for(let k in keys)keys[k]=false;look=joy=null;jx=jy=0;stick.firstChild.style.transform=''}
onblur=clearKeys;
onkeydown=e=>{
 if(panel.open)return;
 if(window.mapVisible){if(e.key==='Escape'||(e.code==='KeyM'&&e.target.tagName!=='INPUT'))closeMap();return}
 if(e.repeat)return;
 keys[e.code]=true;
 if(driving){
 if(e.code==='KeyW'||e.code==='ArrowUp'){throttle=1;if(!ride&&!closing)depart()}
 if(e.code==='KeyS'||e.code==='KeyX'||e.code==='ArrowDown'||e.code==='Space')throttle=0;
 if(e.code==='Space')e.preventDefault()
 }
 let fn={KeyJ:journeys,KeyP:sitDown,KeyV:cycleSky,KeyB:wipe,KeyL:photoView,KeyO:doorControl,KeyK:skip,KeyG:chooseRun,KeyM:showMap,KeyC:cameraMode,KeyE:interact,KeyR:selectTrain,KeyH:driving?honk:help,KeyF:enterCab,KeyT:swapTrain,KeyQ:cycleRate}[e.code];if(fn){e.preventDefault();fn()}
};
onkeyup=e=>keys[e.code]=false;
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);look=e};
view.onpointermove=e=>{if(look?.pointerId===e.pointerId){yaw-=(e.clientX-look.clientX)*.005;pitch=clamp(pitch+(e.clientY-look.clientY)*.004,-.6,.8);look=e}};
view.onlostpointercapture=()=>look=null;
view.onwheel=e=>dist=clamp(dist+e.deltaY*.004,2,7);
stick.onpointerdown=e=>{joy=e.pointerId;stick.setPointerCapture(joy);stick.onpointermove(e)};
stick.onpointermove=e=>{if(e.pointerId===joy){let r=stick.getBoundingClientRect(),x=e.clientX-r.x-56,y=e.clientY-r.y-56,v=Math.max(38,Math.hypot(x,y));jx=x/v;jy=y/v;stick.firstChild.style.transform='translate('+jx*38+'px,'+jy*38+'px)'}};
stick.onlostpointercapture=()=>{jx=jy=0;joy=null;stick.firstChild.style.transform=''};
function allowed(x,z,pad=.28){return !blocks.some(b=>x>b[0]-pad&&x<b[1]+pad&&z>b[2]-pad&&z<b[3]+pad)}
let walkX=0,walkZ=0;
function move(dt){
 if(window.sitting){player.userData.pose(clock,0);return}
 if(driving){walkX=walkZ=0;speed=0;return}

 let x=+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)+jx,z=+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp)+jy;
 let len=Math.hypot(x,z),a=yaw+(mode===2?1.15:0),v=aboard?2.05:(keys.ShiftLeft||keys.ShiftRight||Math.hypot(jx,jy)>.87?6:2.65);
 let dx=(x*Math.cos(a)+z*Math.sin(a))/Math.max(1,len),dz=(z*Math.cos(a)-x*Math.sin(a))/Math.max(1,len);
 let ease=1-Math.exp(-dt*(len?10:16)),turn=0;
 walkX+=(dx*v-walkX)*ease;walkZ+=(dz*v-walkZ)*ease;
 speed=Math.hypot(walkX,walkZ);let ox=p.x,oz=p.z;
 if(speed>.04){
 let px=p.x+walkX*dt,pz=p.z+walkZ*dt;
 if(aboard){
 p.z=clamp(pz,-46,46);
 p.x=clamp(px,-.35,.35)
 }else{
 if(!promenade(walkX,walkZ,dt)){
 if(allowed(px,p.z))p.x=clamp(px,2.35,111);
 if(allowed(p.x,pz))p.z=clamp(pz,-63,63)}
 }
 let r=Math.atan2(-walkX,-walkZ)-player.rotation.y;turn=clamp(Math.atan2(Math.sin(r),Math.cos(r))*11,-9,9);player.rotation.y+=turn*dt;
 if(!walkMetres)speed=Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,.001);
 }
 player.userData.pose(clock,speed,turn)
}
function pedestrians(){
 trackPose(vehicle,travel||walkMetres);
 if(walkMetres){
   train.position.z=walkMetres-(loaded?span:0);train.visible=Math.abs(train.position.z)<145
 }else{train.position.z=0;train.visible=true}
 if(ride){
 const offset=mode===4?40:mode===2?0:-clamp(Math.round(p.z/20)*20,-40,40);
 const front=atTrack(travel+offset);
 vehicle.rotation.y=front.r;
 vehicle.position.set(front.x+offset*Math.sin(front.r),0,front.z+offset*Math.cos(front.r))
 }
 if(!walkMetres)train.userData.bend(travel,vehicle);
 if(mode===4&&driving){for(let car of train.userData.cars)car.visible=car===train.userData.cars[0]}else for(let car of train.userData.cars)car.visible=true;
 world.visible=Math.abs((loaded?span:0)-travel-walkMetres)<330;
 
 train.userData.speed(velocity*3.6);
 if(world.visible){world.userData.city.userData.tick(clock);world.userData.platform.userData.tick(clock)}
 let pass=opposingPosition();
 passing.visible=Math.abs(pass-travel-walkMetres)<156;
 if(passing.visible){trackPose(passing,pass,-5,true);passing.userData.bend(pass,passing,true)}
 if(ride&&Math.abs(pass-travel)<66&&passing.userData.horn!==stop){if(gain?.gain.value&&(!hornClip||hornClip.paused))honk(true);passing.userData.horn=stop}
 updateCommuters();traffic4();
}
const aim=new T.Vector3;
function follow(){
 player.visible=mode!==1&&mode!==2;
 camera.rotation.order='YXZ';
 if(mode===4){
 camera.position.set(0,1.56,-48.21);camera.rotation.set(-clamp(pitch,-.55,.62),clamp(yaw,-1.32,1.32),0);player.visible=false
 }else if(mode===1||mode===2){
 camera.position.set(mode===2?-1.44:p.x,(window.sitting?1.12:1.59)+.024*Math.sin(clock*12)*Math.min(speed,1),mode===2?0:p.z);
 camera.rotation.set(-pitch,yaw+(mode===2?1.15:0),0)
 }else if(mode===5&&trackEnvironment()!=="tunnel"){
 const openWater=ride&&vashiLeg()?clamp((1180-Math.abs(travel-creekStart()-936.25))/210,0,1):0;
 const clearance=ride?clamp((Math.min(travel,span-travel)-145)/90,0,1):0;
 camera.position.set(-(4+5*clearance+39*openWater)*Math.cos(yaw+.55),3.4+clearance*(Math.max(12,16+pitch*20)-3.4),19+clearance*(48*Math.sin(yaw+.55)-19));camera.lookAt(0,1.4-1.4*clearance,-8)
 }else if(mode===3||mode===5){
 camera.position.set((trackEnvironment()==="tunnel"?-3.4:-6.8)*Math.cos(yaw),4.6+pitch*4,19+10*Math.sin(yaw));camera.lookAt(0,1.4,1)
 }else{
 let d=aboard?2.6:dist,dx=Math.sin(yaw)*Math.cos(pitch),dz=Math.cos(yaw)*Math.cos(pitch);
 if(aboard)d=Math.min(d,1.22/(Math.abs(dx)+.001),(49-Math.sign(dz)*(p.z))/(Math.abs(dz)+.001));
 else for(let l=.35;l<d;l+=.16){let x=p.x+l*dx,z=p.z+l*dz;if(x<2.04||x>111.8||(!walkMetres&&!allowed(x,z,.11))){d=Math.max(.42,l-.18);break}}
 aim.set(p.x,aboard?1.31:1.22,p.z);
 camera.position.set(p.x+d*dx,clamp(aim.y+Math.sin(pitch)*d+.48,.38,aboard?2.13:2.79),p.z+d*dz);camera.lookAt(aim);player.visible=d>.73
 }
 if(driving)player.visible=false;
 vehicle.updateMatrix();camera.position.applyMatrix4(vehicle.matrix);camera.quaternion.premultiply(vehicle.quaternion);
 sky.position.copy(camera.position);sun.target.position.copy(p).applyMatrix4(vehicle.matrix);sun.position.copy(sun.target.position).add(new T.Vector3(-38,39,-24))
}
function mini(){
 let c=radar;c.save();c.fillStyle='#172f40';c.fillRect(0,0,320,320);c.translate(160,160);c.scale(5.4,5.4);c.translate(-p.x,-p.z);
 c.fillStyle='#3d5564';c.fillRect(-8,-800,10,1500);
 for(let x of [-5,0]){c.fillStyle='#97a9aa';c.fillRect(x-1,-800,.15,1400);c.fillRect(x+1,-800,.15,1400)}
 if(!walkMetres){c.fillStyle=line().color;c.fillRect(-1.55,-50,3.1,100)}else{c.fillStyle='#c2ac8a';c.fillRect(13,-40,5,80);c.fillStyle='#526776';c.fillRect(18,-40,11,80)}
 c.save();c.translate(0,walkMetres+(loaded?travel-span:travel));c.fillStyle='#b9b399';c.fillRect(2,-65,11,130);c.fillStyle='#60767b';c.fillRect(13,-66,98,132);c.fillStyle='#344b58';for(let x of [18,52,98])c.fillRect(x,-66,11,132);for(let z of [-32,0,32])c.fillRect(18,z-4,92,8);
 c.fillStyle='#ebe1be';for(let z=-65;z<66;z+=5)c.fillRect(23.4,z,.18,2);
 c.fillStyle='#243b47';for(let b of blocks)c.fillRect(b[0],b[2],Math.max(.4,b[1]-b[0]),b[3]-b[2]);c.restore();
 c.fillStyle='#fff';for(let o of crowd.slice(0,32))if(o.visible){c.beginPath();c.arc(o.position.x,o.position.z+travel+walkMetres-(loaded?span:0),.36,0,7);c.fill()}
 c.translate(p.x,p.z);c.rotate(-yaw-(mode===2?1.15:0));c.fillStyle='#ffcf50';c.strokeStyle='#142334';c.lineWidth=.54;c.beginPath();c.moveTo(0,-3.6);c.lineTo(2.5,2.6);c.lineTo(0,1.5);c.lineTo(-2.5,2.6);c.closePath();c.fill();c.stroke();c.restore()
}
$('quality').onclick=()=>{
 qualityManual=true;eco=!eco;renderer.shadowMap.enabled=!eco;resize();$('quality').textContent=eco?'Eco':'High';notice(eco?'Performance mode':'High detail')
};
setupCab();$('quality').textContent=eco?'Eco':'High';reset('Panvel',3,-1);
let prev=performance.now(),lastMini=0;
function frame(now){
 const begin4=performance.now();let dt=Math.min(.12,(now-prev)/1000);prev=now;
 if(!window.mapVisible&&!panel.open&&!document.hidden){
 count4(now);clock+=dt;window.coopTick?.(dt);if(!window.coopGuest)journey(Math.min(.5,(now-frame.last)/1000)||dt);dutyFrame(Math.min(.5,(now-frame.last)/1000)||dt);move(dt);pedestrians();platformFrame();follow();updateHUD();weatherFrame(dt);
 if(!driving&&now-lastMini>65){mini();lastMini=now}
 if(audio){engine.frequency.value=55+velocity*3;hiss.frequency.value=380+velocity*41;
 if(clock-lastBeat>(velocity?9/velocity:1.1/(speed+.001))){lastBeat=clock;tone(104,.09,0,.35);if(velocity)tone(95,.09,.092,.28)}}
 renderer.render(scene,camera);warm4();renderMs4+=(performance.now()-begin4-renderMs4)*.18
 }
 else{perfStart4=perfCount4=0}frame.last=now;requestAnimationFrame(frame)
}
