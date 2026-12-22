import * as Ghats from './ghats.js'
import {driver} from './walk.js'
import * as Tour from './tour.js'
let expedition=null,nextTour=null,tourCar,walk=null,tripWeather,tripTime,airbagUntil=0
import * as Roam from './roam.js'
import * as Rescue from './rescue.js'
import {safePoint} from './recovery.js'
import {relocateHinges} from './hinges.js'
let draft, recoveryId=0
import {inspectCar,gauges} from './instruments.js'
import * as Lab from './lab.js'
import * as Park from './park.js'
import {Race,layout} from './race.js'
import {stepHinges,repairHinges,poseHinges,bodyHinges} from './hinges.js'
let race,lastReport='',lastResults='',labDraft,keptDoors={},lastPanelHit=-1
const special=()=>[6,7,8,10,11,12,13].includes(cfg.mode)
import {equip,movePanels,order,names} from './doors.js'
import {stunts,wildLanding} from './stunts.js'
let blink=false,oldOrbit
import {hazards} from './hazards.js'
import {views as pictures,preload} from './sprites.js'
import {compare,drawRoute} from './garage.js'
import {barrier} from './extras.js'
import {Fallback} from './fallback.js'
import * as T from 'three'
import {cars,createCar} from './cars.js'
import {makeWorld} from './world.js'
import {Physics} from './physics.js'
import {Damage} from './damage.js'
import {Atmosphere} from './sky.js'
import {AudioEngine} from './audio.js'

const $=s=>document.getElementById(s), V=T.Vector3, {clamp,lerp}=T.MathUtils, {sin,cos,round,abs,max,min}=Math
const icons={
 settings:'M3 6h4m4 0h10M3 18h10m4 0h4M3 12h12m4 0h2M7 4v4h4V6zM15 10v4h4v-4zM13 16v4h4v-4z',
 full:'M4 9V6h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 mute:'M3 9h4l5-4v14l-5-4H3zM15 9q3 3 0 6m3-9q6 6 0 12',off:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 pause:'M7 5h3v14H7zM14 5h3v14h-3z',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',cam:'M3 7h5l2-3h4l2 3h5v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',close:'M5 5l14 14M19 5 5 19'
}
const icon=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[id]+'"/></svg>'
document.querySelectorAll('.icon').forEach(el=>el.innerHTML=icon(el.dataset.go))
const tracks=['Death Descent','Infinite Stairs','Mega Ramp','Konkan Ghat','Himalayan Pass','Ember Canyon','Timber Trail','Wild Run'],modes=['Free drive','Survival','Speed run','No brakes','Long jump','Sandbox','Crash lab','Stunt park','Death Road','Normal brakes','Mountain rescue','Free roam'],views=['Chase','Sport','Distant','Cockpit','Bonnet','Bumper','Wheel','Roadside','Drone','Free','Rear','Orbit'],assists=['Beginner','Assisted','Simulation']
const storeKey='sigmas-descent-1', coarse=matchMedia('(pointer:coarse)').matches
let cfg={job8:0,passID:0,job:0,bank:500,mods:{},spawn:0,cargo:'Medicines',ghost:"On",labTest:"Frontal",labAngle:0,density:'Normal',scaling:'Auto',car:0,map:7,mode:0,colors:{},tune:{},time:'Day',weather:'Clear',quality:coarse?'Low':'High',assist:'Assisted',volume:.55,manual:'Automatic',fov:61,gravity:9.81,start:0,obstacle:'Wall',target:110,launch:160,route:'On',record:'Landscape',best:{},...read()}
Tour.migrate(cfg)
if([6,7,8,10,11,12,13].includes(cfg.mode))cfg.mode=0
if(!cfg.v2){cfg.map=7;cfg.mode=0;cfg.v2=true}
if(!Number.isInteger(cfg.car)||!cars[cfg.car])cfg.car=32
if(!cfg.v3){cfg.car=cars[read()?.car]?cfg.car:47;cfg.mode=0;cfg.v3=true}
const catalog=()=>cfg.car>=32?[...cars.slice(38),...cars.slice(32,38)]:cars.slice(0,32)
const relaxed=()=>cfg.mode===0||cfg.mode===11
const namesOfCars=()=>cars.map((c,i)=>'<option value="'+i+'" '+(draft.car===i?'selected':'')+'>'+c.name+'</option>').join('')
function freeChooser(){
 const c=cars[draft.car],selected=Roam.spawns[draft.spawn]||Roam.spawns[0]
 return '<div class="freePick"><img alt="" src="'+pictures[draft.car][2]+'"><div><small>'+c.drive+'　/　'+c.mass+' KG</small><select aria-label="Choose car" data-setting="car">'+namesOfCars()+'</select></div></div>'+
 '<p class="muted">Explore without a timer. In 3D, stop and press E to walk. Use WASD and turn with the arrows. Press E beside another car to drive it.</p>'+
 Roam.spawns.map((a,i)=>'<button data-go="spawn:'+i+'" class="spawn '+(selected===a?'selected':'')+'"><span>0'+(i+1)+'</span><div>'+a.name+'<em>'+a.hint+'</em></div></button>').join('')+
 '<button class="action" data-go="drive">Explore　→</button>'+item('Cruise a downhill track','maps','8 routes')
}
let seed=0,propLayer,cleared=0,streak=0,peakStreak=0
function shuffle(){
 if(propLayer){
  layer.remove(propLayer);dispose(propLayer)
  world.obstacles=world.obstacles.filter(o=>!o.type)
  world.obstacleBins=world.obstacleBins.map(a=>a.filter(o=>!o.type))
  world.events=world.events.filter(e=>e.kind!=='obstacle'&&!(cfg.map===2&&e.kind==='jump'))
 }
 propLayer=new T.Group();layer.add(propLayer)
 seed=cfg.mode===12?cfg.roll+cfg.leg*900+cfg.tour*12000:cfg.mode===9?layout(cfg):Math.floor(Math.random()*900000)+100000
 courseProps=hazards(propLayer,world,()=>clock,v=>audio.impact(min(7,v*.28)),cfg.map,seed,cfg.density)
}
function read(){try{return JSON.parse(localStorage.getItem(storeKey))}catch{}}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(cfg))}catch{}}
function getContext(){
 if(cfg.lite)return null
 const canvas=$('game'),gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
 const info=gl?.getExtension('WEBGL_debug_renderer_info')
 if(info&&!cfg.force3D&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))){
  const copy=canvas.cloneNode(false);canvas.replaceWith(copy)
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  cfg.lite=true;return null
 }
 return gl
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.07,14000),context=getContext(),renderer=context?new T.WebGLRenderer({canvas:$('game'),context,antialias:true}):new Fallback($('game')),sky=context?new Atmosphere(scene,renderer):{set(){},update(){},impact(){}},audio=new AudioEngine()
let brakeRun,lastStop,courseProps,runStart=5,clock=0,damageStart=0,impactAt=-99,impactForce=0,airStart=0
let dynamic=1,lowCount=0,fastCount=0,lastScale=0
function adapt(t){
 if(cfg.scaling!=='Auto'||!rate||recording||t-lastScale<3200)return
 lowCount=rate<43?lowCount+1:0
 fastCount=rate>57?fastCount+1:0
 const n=lowCount>=2?max(.65,dynamic-.12):fastCount>=8?min(1,dynamic+.06):dynamic
 if(n===dynamic)return
 dynamic=n;lastScale=t;lowCount=fastCount=0;resize()
}
let layer,world,spec,car,sim,dmg,tune,menu=true,panel='',keys={},view=0,slow=1,hud=true,tele=false,lights=false,shift=0,elapsed=0,top=0,bestJump=0,takeoff=null,finished=false,hitTimer=0,shake=0,acc=0,frames=[],rp=null,post=0,snap=true,yaw=0,pitch=0,zoom=1,drag=null,origin=new V(),heading=0,muted=false,pad={},recording=null,rate=0,toastTimer
function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,1900)}
function resize(){
 const r={Low:.68,Medium:.88,High:1.15,Ultra:1.65}[cfg.quality]
 renderer.setPixelRatio(min(r,devicePixelRatio)*dynamic)
 renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();snap=true
}
window.onresize=resize
function dispose(node){
 scene.remove(node)
 const gone=new Set()
 node.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)gone.add(o.geometry);for(const m of [o.material].flat())if(m){gone.add(m);for(const v of Object.values(m))if(v?.isTexture&&v!==scene.environment)gone.add(v)}})
 gone.forEach(x=>x.dispose())
}
function load(change=true){
 if(car){repairHinges(car);dmg.dispose();dispose(car.root)}
 if(change||special()){
  if(layer)dispose(layer)
  walk=null;expedition=null;
  tripWeather=cfg.weather;tripTime=cfg.time
  if(cfg.mode===12){
   if(cfg.weather==='Clear')tripWeather=cfg.tour===7?'Rain':cfg.tour===4?'Snow':cfg.tour===6&&cfg.leg%2?'Fog':cfg.tour===0&&cfg.leg%3===1?'Rain':'Clear'
   if(cfg.time==='Day')tripTime=['Day','Sunset','Night','Sunset'][cfg.leg%4]
  }
  if(cfg.mode===13){tripWeather=Ghats.weather(cfg);if(cfg.job8===9)tripTime='Night'}
  sky.set(tripTime,tripWeather,cfg.quality);lights=tripTime==='Night'
  nextTour=null;race=null;layer=new T.Group();scene.add(layer);propLayer=courseProps=null
  if(cfg.mode===13)world=Ghats.build(layer,cfg,!context)
  else if(cfg.mode===12){
   const c=Tour.course(cfg.tour,cfg.leg,cfg.risk7)
   world=makeWorld(layer,c.map,!context,cfg.quality,c)
   if(c.map===7)stunts(layer,world)
   shuffle();expedition=Tour.start(layer,world,cfg,toast)
  }else if(cfg.mode===6)world=Lab.world(layer,cfg,cars[cfg.car])
  else if(cfg.mode===10)world=Rescue.world(layer,cfg,!context)
  else if(cfg.mode===11)world=Roam.world(layer,cfg,!context)
  else if(special())world=Park.world(layer,cfg)
  else{world=makeWorld(layer,cfg.map,!context,cfg.quality);if(cfg.map===7)stunts(layer,world);shuffle()}
 }
 if(!context)preload(cfg.car)
 spec=cfg.mode>=12?Tour.upgrade(cars[cfg.car],cfg):cars[cfg.car];car=equip(createCar(cfg.car,cfg.colors[cfg.car]||spec.color),spec,cfg.car);scene.add(car.root)
 tune=cfg.tune[cfg.car]??={power:1,stiffness:1,braking:1}
 sim=new Physics(world,spec,impact);sim.windows=car.open;dmg=new Damage(scene,car,spec,world)
 if(expedition||world.pass)Tour.fit(car,cfg)
 if(world.roam&&context)walk=driver(layer,world,sim,car,cars,cfg.car)
 reset();selection();save()
}
function panelHit(id,v,point,broken){
 if(world.lab&&world.lab.test==='Door strike'){
  const q=point.clone().sub(sim.position).applyQuaternion(sim.quaternion.clone().invert())
  Lab.hit(sim,v,q.x,q.y,q.z)
 }
 if(clock-lastPanelHit>.22||broken){
  lastPanelHit=clock;audio.impact(v);sky.impact(point,v)
  toast(names[order.indexOf(id)]+' · '+(broken?'detached':'hinge bent'))
 }
 if(clock-impactAt>.4||v>impactForce){impactAt=clock;impactForce=v}
}
function impact(v,x,y,z,contact){
 expedition?.hit(v)
 if(v>14&&z<-.7)airbagUntil=clock+1.2
 if(v>5&&(clock-impactAt>1||v>impactForce)){impactAt=clock;impactForce=contact?.speed||v}
 pose(sim);dmg.hit(v,x,y,z,contact?.velocity||sim.velocity)
 if(world.lab)Lab.hit(sim,v,x,y,z)
 if(world.rescue)Rescue.hit(sim,v,x,y,z)
 bodyHinges(car,sim,dmg.time,v,x,y,z,panelHit)
 if(hitTimer<=0||v>16){
 audio.impact(v);sky.impact(new V(x,y,z).applyQuaternion(sim.quaternion).add(sim.position),v)
 shake=min(.25,v*.008);hitTimer=.14}
}
function repair(){sim.rotor=24;sim.fade=0;airbagUntil=0;repairHinges(car);lastPanelHit=-1;for(const k in car.targets)car.targets[k]=0;movePanels(car,0,car.targets);damageStart=clock;impactAt=-99;dmg.repair();frames=[];post=0}
function reset(s=5,restart=true){
 brakeRun=null;if(restart)lastStop=null
 walk?.leave()
 if(restart){
  if(race){layer.remove(race.group);dispose(race.group);race=null}
  if(expedition){expedition.reset();nextTour=null}
  if(expedition||!special()&&!relaxed())race=new Race(world,layer,car,cfg,s,seed)
  lastResults=lastReport=''
 }
 if(restart){world.stuntScore=world.targetsHit=0;world.hitTargets?.clear();clock=0;cleared=streak=peakStreak=0;courseProps?.reset();runStart=s;elapsed=top=bestJump=0;finished=false}
 if(restart){repair();recoveryId=0}
 else {recoveryId++;streak=0}
 const heat=sim.temperature
 if(world.pass)world.place(sim,s,restart)
 else if(world.roam)Roam.reset(sim,cfg.spawn,restart)
 else sim.reset(restart?s:safePoint(world,spec,s))
 if(!restart){
  relocateHinges(car);sim.temperature=heat
  if(world.park){world.stats.prev=-sim.position.z;world.stats.flight=world.stats.pending=null}
  if(world.lab){world.lab.released=true;finished=true}
 }
 sim.throttle=0
 if(world.rescue)Rescue.reset(sim,restart)
 if(!special()&&cfg.map===7&&restart&&s===701)sim.position.x=6.45
 if(!special()&&cfg.map===7&&restart&&(s===700||s===701))sim.velocity.set(0,0,-32).applyQuaternion(sim.quaternion)
 if(!special()&&cfg.map===7&&restart&&s===530)sim.velocity.set(0,0,-45).applyQuaternion(sim.quaternion)
 if(restart&&cfg.mode===5&&s===5)sim.velocity.set(0,0,-cfg.start/3.6).applyQuaternion(sim.quaternion)
 if(world.park&&restart)Park.reset(sim,restart)
 if(world.lab&&restart)Lab.launch(sim)
 if(restart){
  for(const k in car.targets)car.targets[k]=keptDoors[k]||0
  if(world.lab?.test==='Door strike')car.targets.fl=1
  movePanels(car,0,car.targets)
 }

 takeoff=null;snap=true;acc=shake=0;shift=0;zoom=1;pitch=yaw=0;pose(sim)
}
function pose(p){
 const root=car.root
 root.position.copy(p.position);root.quaternion.copy(p.quaternion)
 poseHinges(car,p,rp?rp.time:dmg.time)
 car.wheels.forEach((wheel,i)=>{
 wheel.position.y=spec.radius+p.suspension[i]
 wheel.rotation.set(p.wheelSpins[i],(i<2?p.steer:0)+dmg.wheels[i]*(i%2?-.18:.18),dmg.wheels[i]*.27,'YXZ')})
 if(car.steeringWheel)car.steeringWheel.rotation.z=p.steer*6
 car.setGauges?.(p.velocity.length()*3.6,p.rpm,p.gear)
 car.indicators.emissiveIntensity=(rp?p.blink:blink)&&Math.floor((rp?rp.time:performance.now()/1000)*2)%2?6:0
 car.inspect=panel==="doors";car.reporting=panel==='labResult'
 car.brakes.emissiveIntensity=p.stopping?5:.8
 if(car.reverse)car.reverse.emissiveIntensity=p.gear===-1?3:0
 car.lights.emissiveIntensity=(rp?p.lights:lights)?5:.15
 if(car.hotDisc)car.hotDisc.emissiveIntensity=clamp(((p.rotor||24)-350)/270,0,1.7)
}
function rightCar(checkpoint=false,automatic=false){
 if(cfg.mode===9&&race)race.penalty+=5
 if(world.pass&&finished)return show('finish',lastResults)
 if(world.pass&&[2,14].includes(world.job)&&!finished)return finish(false)
 const s=world.pass?(checkpoint?world.check:world.progress):checkpoint&&race?race.check:world.rescue?Rescue.safe(sim):-sim.position.z
 if(!automatic)show('')
 reset(s,false);keys={};hitTimer=.15
 if(view===9||view===7)view=0
 toast((checkpoint?'Checkpoint':'Car upright')+(cfg.mode===9||world.rescue?' · +5 s':'')+(dmg.body>.015||Object.values(car.hinges).some(h=>h.broken)?' · F to repair':''))
}
function sample(){
 const p=sim
 frames.push({rotor:p.rotor,front:world.front,lights,moving:world.actors?.filter(o=>o.dynamic).map(({x,y,z,angle})=>({x,y,z,angle})),recoveryId,loop:p.loop&&{...p.loop},open:{...car.open},blink,t:dmg.time,position:p.position.clone(),quaternion:p.quaternion.clone(),velocity:p.velocity.clone(),rpm:p.rpm,gear:p.gear,steer:p.steer,stopping:p.stopping,suspension:p.suspension.slice(),wheelSpins:p.wheelSpins.slice(),throttle:p.throttle,grounded:p.grounded,slip:p.slip})
 if(frames.length>900)frames.shift()
}
function replayFrame(){
 if(!rp)return sim
 let i=frames.findIndex(f=>f.t>=rp.time)
 if(i<=0)i=i<0?frames.length-1:1
 const a=frames[i-1],b=frames[i],u=clamp((rp.time-a.t)/(b.t-a.t||1),0,1)
 dmg.seek(rp.time)
 if(a.recoveryId!==b.recoveryId)return u<1?a:b
 return {...a,rpm:lerp(a.rpm,b.rpm,u),position:a.position.clone().lerp(b.position,u),quaternion:a.quaternion.clone().slerp(b.quaternion,u),wheelSpins:a.wheelSpins.map((x,j)=>lerp(x,b.wheelSpins[j],u))}
}
function physics(dt){
 const k=keys
 const gas=max(+(!!(k.KeyW||k.ArrowUp)),pad.gas||0),brake=cfg.mode===3?0:max(+(!!(k.KeyS||k.ArrowDown)),pad.brake||0)
 const input={...tune,throttle:gas,brake,steer:clamp(+(!!(k.KeyD||k.ArrowRight))-(!!(k.KeyA||k.ArrowLeft))+(pad.x||0),-1,1),handbrake:cfg.mode!==3&&!!(k.Space||pad.drift),assist:cfg.assist,grip:(world.sector(-sim.position.z).grip??1)*({Clear:1,Rain:.76,Fog:.94,Snow:.45})[tripWeather],gravity:cfg.mode===5?cfg.gravity:9.81,manual:cfg.manual==='Manual',shift,clutch:!!(k.ShiftLeft||k.ShiftRight)}
 if(world.pass){Tour.setup({...cfg,weather:tripWeather},input,sim);world.setup(input,sim)}
 dmg.gravity=input.gravity;sim.throttle=gas;sim.stopping=brake||input.handbrake
 acc+=min(dt,.15)*slow
 const stock={power:input.power,grip:input.grip,brake:input.brake}
 while(acc>=1/120){
 if(expedition){
  Object.assign(input,stock);Tour.setup(cfg,input,sim)
  if(expedition.step(sim,elapsed,dmg,input)){finish(false);break}
 }
 movePanels(car,1/120)
 if(world.lab&&!finished)Lab.before(sim,input)
 // Measure an uninterrupted pedal stop in the playable scene. Exclude
 // crashes, handbrake turns and launches on the lab or stunt rigs.
 if(!world.lab&&!world.park){
  if(input.brake>.1&&sim.gear>0&&sim.grounded&&!input.handbrake){
   if(!brakeRun&&sim.velocity.length()>10)brakeRun={start:sim.velocity.length()*3.6,t:clock,distance:0}
  }else brakeRun=null
 }
 sim.step(1/120,input,dmg)
 if(world.park){
  Park.step(sim,input,dmg,1/120,toast)
  if(world.gaps.length&&sim.position.y<world.height(-sim.position.z)-2){
   reset(runStart);toast('Missed the landing · try more speed');break
  }
 }
 stepHinges(car,sim,dmg.time,1/120,panelHit);shift=input.shift=0
 const v=sim.velocity.length(),s=-sim.position.z
 dmg.update(1/120,v);clock+=1/120;hitTimer-=1/120;elapsed+=1/120;acc-=1/120
 if(brakeRun){
  if(impactAt>=brakeRun.t||!sim.grounded)brakeRun=null
  else{
   brakeRun.distance+=v/120
   if(v<.2){
    lastStop=round(brakeRun.start)+' → 0 km/h · '+brakeRun.distance.toFixed(1)+' m · '+(clock-brakeRun.t).toFixed(2)+' s'
    toast(lastStop);brakeRun=null
   }
  }
 }
 top=max(top,v*3.6)
 if(courseProps&&!relaxed())for(const e of world.gates){
  if(e.done||s<e.s+4)continue
  e.done=true
  if(e.s<runStart)continue
  const inGate=g=>g&&abs(sim.position.x-world.center(s)-g.gap)<g.radius-spec.width/2+.15
  const clean=(inGate(e)||inGate(e.alt))&&!e.objects.some(o=>o.broken)&&clock-impactAt>1
  if(clean){cleared++;peakStreak=max(peakStreak,++streak);toast('Clean pass ×'+streak+'   ·   '+round(v*3.6)+' km/h')}
  else streak=0
 }
 race?.tick(sim,elapsed,toast)
 if(!world.pass&&!world.roam&&!sim.grounded&&takeoff===null){takeoff=s;airStart=clock}
 if(sim.grounded&&takeoff!==null){const bonus=wildLanding(world,sim,takeoff,s);if(bonus)toast(bonus);if(s-takeoff>max(5,bestJump)){bestJump=s-takeoff;if(!bonus&&!world.park&&!world.lab)toast('Jump  •  '+bestJump.toFixed(1)+' m')}takeoff=null}
 if(++post%4===0)sample()
 if(world.pass){
  const result=world.advance(sim,dmg,elapsed,toast,muted)
  if(result==='recover'){rightCar(false,true);break}
  if(result){finish();break}
  continue
 }
 if(world.roam){if(Roam.out(sim)){rightCar(false,true);break}continue}
 if(world.rescue&&Rescue.tick(sim,elapsed,toast)){finish();break}
 if(world.lab&&!finished&&Lab.done(sim)){
  finished=true;if(frames.at(-1)?.t!==dmg.time)sample();lastReport=Lab.result(sim,dmg,car);show('labResult');break
 }
 if(world.lab){if(s>world.length||s< -45){sim.reset(5);snap=true}continue}
 if(s>=world.length&&cfg.mode===0){reset(5,false);courseProps?.reset();world.hitTargets?.clear();toast('Back at the summit');break}
 if(s>=world.length&&!finished){if(frames.at(-1)?.t!==dmg.time)sample();finish();break}
 if(s< -35||sim.position.y< -2200||abs(sim.position.x-world.center(s))>270){rightCar(false,true);break}
 }
}
function finish(success=true){
 finished=true
 if(world.pass){
  if(!success)world.reason='Life lost'
  lastResults=world.result(cfg,sim,top);save();show('finish',lastResults);return
 }
 if(expedition){
  const out=expedition.result(success,elapsed)
  let details=''
  if(out.finished){
   details=race.finish(elapsed,cleared,peakStreak)
   cfg.bank+=out.pay
   if(cfg.job===10||cfg.leg+1<world.course.count){
    nextTour={id:cfg.job===10?(cfg.tour+1+Math.floor(cfg.roll%11))%14:cfg.tour,leg:cfg.leg+1,job:cfg.job,roll:cfg.roll,car:cfg.car}
   }else details+='<h3>Tour complete</h3>'
   cfg.resume7=nextTour;save()
  }
  lastResults=(nextTour?'<small>Next stage · choose your line</small><div class="doorGrid">'+['Safe · 175 cr','Risky · 250 cr','Extreme · 400 cr','Insane · 600 cr'].map((m,i)=>'<button data-go="difficulty:'+i+'">'+m+'</button>').join('')+'</div>':'')+out.html+details+item('Choose track','tours')
  show('finish',lastResults);return
 }
 if(world.rescue){lastResults=Rescue.result(world);show('finish',lastResults);return}
 if(world.park){lastResults=Park.result(world);show('finish',lastResults);return}
 const medals=race.finish(elapsed,cleared,peakStreak)+(world.targets?'<p>'+world.targetsHit+' landing targets · '+world.stuntScore+' pts</p>':'')
 if(cfg.mode===9){lastResults=medals+'<p>'+cleared+' clean passes · '+peakStreak+' best streak<br>Peak '+round(top)+' km/h · '+round(dmg.body*100)+'% damage</p>';show('finish',lastResults);return}
 const value=[elapsed,100*(1-dmg.body),top,elapsed,bestJump,top][cfg.mode],id=cfg.map+'-'+cfg.mode+'-'+cfg.car+'-'+runStart,prev=cfg.best[id],unit=[' s','% intact',' km/h',' s',' m',' km/h'][cfg.mode]
 cfg.best[id]=!prev?value:[0,3].includes(cfg.mode)?min(value,prev):max(value,prev);save()
 show('finish',lastResults=medals+'<h3>'+modes[cfg.mode]+' · '+tracks[cfg.map]+'</h3><p>'+value.toFixed(1)+unit+' &nbsp; / &nbsp; Best '+cfg.best[id].toFixed(1)+unit+'</p><p>Clean passes '+cleared+' · Best streak '+peakStreak+'<br>Peak speed '+round(top)+' km/h<br>Longest jump '+round(bestJump)+' m<br>Body damage '+round(dmg.body*100)+'%</p>')
}
function setCam(i){view=context?i%views.length:([0,1,2,5,8,10].find(x=>x>=i)??0);pitch=yaw=0;zoom=1;snap=true;toast(context?views[view]:'Lite • '+views[view]+'')}
const fwd=new V(),aim=new V(),pos=new V(),up=new V(0,1,0)
function cameraStep(p,dt){
 const showroom=menu||panel==='doors'||panel==='garage'||panel==='tune',P=p.position,q=p.quaternion,v=p.velocity.length(),H=spec.height,L=spec.length
 const prev=camera.fov
 fwd.set(0,0,-1).applyQuaternion(q)
 camera.up.set(0,1,0)
 if(showroom){
 const mobile=innerWidth/innerHeight<.95
 const inspect=panel==='doors',angle=inspect?yaw:(panel==='garage'?2.28:-.86)+yaw,d=(inspect?1.16:1)*L*(mobile?1.73/camera.aspect:max(1.62,3.08/camera.aspect))*zoom
 camera.fov=mobile?45:34
 camera.setViewOffset(innerWidth,innerHeight,mobile?0:-innerWidth*.16,mobile?innerHeight*(inspect?.24:-.115):inspect?0:-innerHeight*.057,innerWidth,innerHeight)
 pos.set(sin(angle)*d,H*1.34+d*(.047+pitch),cos(angle)*d).applyQuaternion(q).add(P)
 aim.copy(P);aim.y+=H*.56
 }else{
 if(camera.view)camera.clearViewOffset()
 camera.fov=cfg.fov+min(13,v*.145)
 const a=Math.atan2(-fwd.x,-fwd.z),diff=a-heading
 heading+=snap?diff:Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-6*dt))
 const angle=heading+yaw+(view===10?Math.PI:view===11?performance.now()*.00042:0)
 if(view>=3&&view<=6){
 const off=[car.eye||[-spec.width*.176,.84*H,-.025*L],[0,.71*H,-.28*L],[0,.34*H,-.52*L],[spec.width*.56,spec.radius,-spec.wheelbase*.28]][view-3]
 pos.set(...off).applyQuaternion(q).add(P);aim.set(-sin(yaw),pitch-(view===3?.165:.045),-cos(yaw)).applyQuaternion(q).add(pos)
 camera.up.applyQuaternion(q);camera.fov=view===3?clamp(cfg.fov+9,66,78):camera.fov+7
 }else if(view===7){
 if(world.pass){
  if(snap||origin.distanceTo(P)>45||origin.distanceTo(P)<10){const t=world.at(world.locate(P.x,P.z).s+24),q=world.width*.41;origin.set(t.x+q*t.cs,t.y+2,t.z+q*t.sn)}
 }else if(snap||origin.z>P.z+9){const s=-P.z+max(22,v*1.5);origin.set(world.center(s)+world.width*.5+1,world.height(s)+2,-s)}
 pos.copy(origin);aim.copy(P);aim.y+=H*.6;camera.fov=clamp(900/pos.distanceTo(P),18,62)
 }else if(view===9){
 if(snap){origin.copy(camera.position);yaw=heading;pitch=-.13}
 const d=dt*(keys.ShiftLeft?110:22)
 origin.x+=d*((keys.KeyL?1:0)-(keys.KeyJ?1:0));origin.z+=d*((keys.KeyK?1:0)-(keys.KeyI?1:0));origin.y+=d*((keys.KeyU?1:0)-(keys.KeyO?1:0))
 pos.copy(origin);aim.set(-sin(yaw),pitch,-cos(yaw)).add(pos)
 }else{
 const d=([1.45,1.09,2.17][view]??(view===8?3:1.65))*L*zoom
 const lift=view===8?22:view===1?1.5:view===2?4.4:2.55
 const slope=world.pass?0:clamp((world.height(-P.z-d)-world.height(-P.z))/d,-.32,.42)
 pos.set(sin(angle)*d,lift+pitch*d+H*.28+slope*d*cos(angle)+(world.pass?world.ground(P.x+sin(angle)*d,-P.z-cos(angle)*d)-world.ground(P.x,-P.z):0),cos(angle)*d).add(P)
 aim.copy(P);aim.y+=H*.64+d*.134
 }
 }
 if(!(view>=3&&view<=6)||showroom)pos.y=max(pos.y,world.ground(pos.x,-pos.z)+.44)
 if(shake>.001&&!showroom&&!rp){pos.y+=(Math.random()-.5)*shake;shake*=Math.exp(-8*dt)}
 if(world.lab&&!showroom)Lab.camera(world,p,view,pos,aim,camera,yaw,pitch,zoom)
 if(world.roam&&!showroom)Roam.camera(world,p,view,pos,aim)
 if(p.loop&&!showroom)Park.camera(p,pos,aim,camera,view)
 if(panel==='doors'){
  const d=pos.distanceTo(P)
  pos.set(sin(yaw)*d,H*1.25+d*(.045+pitch),cos(yaw)*d).applyQuaternion(q).add(P)
  aim.set(0,H*.54,0).applyQuaternion(q).add(P);camera.up.set(0,1,0)
  if(world.pass){
   for(let i=0;i<9;i++){
    const {q,edge}=world.locate(pos.x,pos.z)
    if(q> -world.width/2+.48&&q<edge-.48)break
    pos.lerp(aim,.12)
   }
  }
  pos.y=max(pos.y,world.ground(pos.x,-pos.z)+.55).applyQuaternion(q)
 }
 if(!showroom&&panel==='labResult'&&camera.aspect>1.1)camera.setViewOffset(innerWidth,innerHeight,-.19*innerWidth,0,innerWidth,innerHeight)
 camera.position.copy(pos);camera.lookAt(aim)
 if(prev!==camera.fov)camera.updateProjectionMatrix()
 snap=false
}
function selection(){
 $('selection').innerHTML=[[cfg.car>=32?'Featured  /  16':'Concepts  /  32',spec.name,'garage','car'],['Quick run',tracks[cfg.map],'maps','map'],['Mode',modes[cfg.mode],'modes','mode']].map(([label,value,go,id])=>'<div class="choice"><button data-go="'+go+'"><small>'+label+'</small><b>'+value+'</b></button>'+[-1,1].map(dir=>'<button aria-label="'+(dir<0?'Previous':'Next')+' '+label+'" class="cycle" data-go="'+id+':'+dir+'">'+(dir<0?'‹':'›')+'</button>').join('')+'</div>').join('')
 $('audio').innerHTML=icon(muted?'off':'mute');$('audio').title=muted?'Enable audio':'Mute'
 $('course').textContent=tracks[cfg.map]
}
function visibility(){
 $('menu').hidden=!menu||!!panel
 $('hud').hidden=menu||!!panel||!hud||!!rp
 $('touch').hidden=!coarse||menu||!!panel||!!rp
 $('panel').hidden=!panel
 $('replay').hidden=!rp||!!panel
}
const item=(title,go,sub='',sel=false)=>'<button class="item '+(sel?'chosen':'')+'" data-go="'+go+'">'+title+'<span>'+sub+' ›</span></button>'
const row=(label,key,values,value=cfg[key])=>'<label class="row">'+label+'<select data-setting="'+key+'">'+values.map(v=>'<option '+(v===value?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
const range=(label,key,lo,hi,step,value=cfg[key])=>'<label class="row">'+label+' <output>'+value+'</output><input data-setting="'+key+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+value+'"></label>'
const startBtn='<button class="action" data-go="drive">Start descent　→</button>'
let filter='All',sort='Garage',compareMode=false
function roster(){
 const filtered=catalog().map(c=>({c,i:cars.indexOf(c)})).filter(({c})=>filter==='All'||c.drive===filter)
 if(sort==='Power')filtered.sort((a,b)=>b.c.hp-a.c.hp)
 if(sort==='Weight')filtered.sort((a,b)=>a.c.mass-b.c.mass)
 if(sort==='Name')filtered.sort((a,b)=>a.c.name.localeCompare(b.c.name))
 if(compareMode)filtered.forEach(r=>r.stats=compare(r.c,cfg.tune[r.i]))
 if(compareMode)filtered.sort((a,b)=>a.stats.time-b.stats.time)
 return '<div class="filters">'+['All','RWD','AWD','FWD'].map(v=>'<button class="'+(v===filter?'picked':'')+'" data-go="filter:'+v+'">'+v+'</button>').join('')+'</div>'+
 (compareMode?'<p class="muted">Your tune · level road · 0–100 km/h and 100–0 in metres (dry / rain).</p>':row('Sort by','order',['Garage','Power','Weight','Name'],sort))+
 '<div class="roster">'+filtered.map(({c,i,stats})=>item(c.name,'pickcar:'+i,compareMode?(stats.time.toFixed(2)+' s · '+stats.stop.toFixed(1)+' / '+stats.wet.toFixed(1)+' m'):c.type,i===cfg.car)).join('')+'</div>'
}
function show(id,results=''){
 keys={};audio.horn(false);panel=id;visibility();if(!panel)return
 clearTimeout(toastTimer);$('toast').hidden=true
 const lastScroll=document.querySelector('.roster')?.scrollTop||0;let content='',title={scan:'Damage scan',passes:'Choose track',tours:'Choose track',contracts:'Activities',more:'More games',workshop:'Workshop',free:'Free drive',rescue:'Mountain rescue',lab:'Crash lab',labResult:'Impact report',park:'Stunt park',editor:'Build your own Death Road',doors:'Doors',gallery:'All vehicles',garage:'Garage',maps:'Tracks',controls:'Controls',settings:'Settings',pause:'Paused',finish:'Finish',modes:'Drive mode',tune:'Tuning'}[id]
 $('panel').dataset.screen=id
 if(id==='passes')content=Ghats.choose(draft,cars)
 if(id==='scan')content=(lastStop?'<p>Last stop　'+lastStop+'</p>':'')+Ghats.scan(dmg,sim,car)
 if(id==='tours')content='<div class="passTop"><button data-go="passes">Mountain passes</button><button class="chosen">World tours</button><button data-go="maps">Classic tracks</button></div>'+Tour.choose({...cfg,car:tourCar},cars)
 if(id==='contracts'&&tourCar==null)tourCar=cfg.car
 if(id==='contracts')content=Tour.contracts(cfg,item)
 if(id==='workshop')content=Tour.shop(cfg,spec,item)
 if(id==='more')content=item('Stunt park','park','15 courses')+item('Crash lab','lab')+item('World tours','tours','14 routes')+item('Activities','contracts','10 choices')+item('Workshop','workshop',cfg.bank+' cr')+item('Classic tracks','maps')+item('Classic modes','modes')+item('Mountain rescue','rescue')+item('Build a road','editor')+item('Doors','doors')+item('Controls','controls')
 if(id==='free')content=freeChooser()
 if(id==='rescue')content=Rescue.setup(draft,cars)
 if(id==='lab')content=Lab.setup(labDraft,cars)
 if(id==='labResult'&&!lastReport)return show('pause')
 if(id==='labResult')content=item('Damage scan','scan')+lastReport.replace('<div class="zones">','<div class="zones"><button data-go="reset">Right car</button><button data-go="fix">Repair</button>')
 if(id==='park')content=Park.setup(cfg)
 if(id==='editor')content=Park.editor(cfg)
 if(id==='doors'){
 const btn=(cmd,label,on=false)=>'<button data-go="'+cmd+'" class="'+(on?'active':'')+'">'+label+'</button>'
 content='<div class="muted">'+spec.name+'</div><div class="doorGrid">'+order.map((k,i)=>car.hinges[k]?btn('hinge:'+k,(i+1)+'　'+names[i]+(car.hinges[k].broken?' ×':car.hinges[k].stress>.04?' !':''),car.targets[k]):'').join('')+btn('hinge:all','Open all')+btn('hinge:none','Close all')+btn('hinge:blink','7　Hazards',blink)+btn('close','Done　↗')+'</div><div class="doorViews">'+(context?['Left','Rear','Right','Front']:['Left / rear','Right / front']).map((v,i)=>btn('orbit:'+i,v)).join('')+'</div>'
 }
 if(id==='pause')content=item('Resume','close','Esc')+item('Choose track','passes')+item('Damage scan','scan')+item('More games','more')+item('Recover / right car','reset','R')+item('Repair vehicle','fix','F')+(world.roam?item('Change area or car','free'):world.rescue?item('Rescue setup','rescue'):world.lab?item('Configure test','lab')+(lastReport?item('Impact report','labResult'):''):world.park?item('Stunt park','park')+item('Edit road','editor'):race?item('Last checkpoint','checkpoint','Backspace'):item('Free drive','free'))+item('Doors','doors','O')+item('Restart','retry','Ctrl R')+(special()?'':item('New descent','drive',cfg.mode===9?'Timed':'Shuffle'))+item('Instant replay','replay','F4')+item('Garage','garage','G')+item('Classic tracks','maps')+item('Drive mode','modes')+item('Settings','settings')+item('Controls','controls')+item('Main menu','home')
 if(id==='finish')content=results+item('Retry','retry','Same layout')+(special()?'':startBtn)+item('Replay','replay')+item('Main menu','home')
 if(id==='gallery')content=item(cfg.car>=32?'View 32 concepts':'View 16 featured cars','switchset')+'<div class="grid">'+catalog().map((c,i)=>'<button data-go="choose:'+cars.indexOf(c)+'" class="'+(cfg.car===cars.indexOf(c)?'chosen':'')+'"><img alt="" src="'+pictures[cars.indexOf(c)][2]+'"><b>'+c.name+'</b><span>'+c.type+' · '+c.hp+' hp · '+c.drive+'</span></button>').join('')+'</div>'
 if(id==='garage')content=item('Choose track','passes','Drive')+ '<div class="passTop"><button data-go="choose:47">Rolls-Royce Cullinan</button><button data-go="choose:33">Phantom VIII</button></div>'+item('Workshop','workshop',cfg.bank+' cr')+'<button class="all" data-go="gallery">Browse all '+catalog().length+' cars ↗</button><h3>'+spec.name+'</h3><div class="muted">'+spec.type+' · '+spec.hp+' hp · '+spec.mass+' kg · '+spec.drive+'</div>'+'<div class=muted>'+spec.gears+' gears · '+(spec.maxKmh||spec.limit)+' km/h target<br>0–100　'+compare(spec,tune).time.toFixed(2)+' s　 ·　100–0　'+compare(spec,tune).stop.toFixed(1)+' m dry / '+compare(spec,tune).wet.toFixed(1)+' m rain</div>'+(context?[spec.color,'#f3f4f6','#222428','#d51920','#4480ff','#25bf91','#f57023','#8228bc'].map(c=>'<button aria-label="Paint '+c+'" data-go="paint:'+c+'" class="swatch '+((cfg.colors[cfg.car]||spec.color)===c?'sel':'')+'" style="background:'+c+'"></button>').join(''):'')+item(cfg.car>=32?'View 32 concepts':'View 16 featured cars','switchset')+item('Tune vehicle','tune',round(spec.hp*tune.power)+' hp')+item(compareMode?'Show models':'Compare cars','compare',compareMode?'Back':'0–100 & braking')+'<div class="garageLaunch">'+startBtn+'<button data-go="free">Free drive ↗</button></div>'+roster()
 if(id==='tune')content='<h3>'+spec.name+'</h3><p class="muted">Stock suspension · '+sim.setup.springHz.toFixed(2)+' Hz · '+round(sim.travel*1000)+' mm bump travel<br>Compression '+round(sim.setup.compression*100)+'% · rebound '+round(sim.setup.rebound*100)+'% of critical damping<br>Estimated front load '+round(sim.setup.front*100)+'% · dry grip '+sim.setup.grip.toFixed(2)+'</p>'+range('Power ×','power',.65,1.5,.05,tune.power)+range('Suspension ×','stiffness',.7,1.45,.05,tune.stiffness)+range('Brakes ×','braking',.5,1.5,.05,tune.braking)+item('Restore stock','stock')+item('Back to garage','garage')+startBtn
 if(id==='maps')content=item('Long routes','tours','World tours')+'<div class="zones">'+[[0,'Free drive'],[9,'Normal brakes'],[3,'No brakes']].map(([i,label])=>'<button data-go="pickmode:'+i+'" class="'+(cfg.mode===i?'chosen':'')+'">'+label+'</button>').join('')+'</div>'+(cfg.mode===9?'<p class="muted">Timed route · fixed hazards · ghost after first finish · +5 s per recovery or repair.</p>':'')+row('Next run obstacles','density',['Light','Normal','Dense'])+item('Wild Run','pickmap:7','5 terrains • 4.80 km',cfg.map===7)+(cfg.map===7?'<div class=zones><button data-go=zone:5>Full run</button><button data-go=zone:700>Stunt ramps</button><button data-go=zone:701>Roll practice</button><button data-go=zone:530>Jump practice</button>'+[965,1925,2885,3845].map(s=>'<button data-go=zone:'+s+'>'+world.sector(s).name+'</button>').join('')+'</div>'+startBtn:'')+tracks.slice(0,7).map((v,i)=>item(v,'pickmap:'+i,['Alpine • 3.6 km','Canyon • 1.85 km','Glacier • 2.15 km','Green hills • 2.90 km','Snow • 3.20 km','Desert • 2.65 km','Dirt • 2.35 km'][i],i===cfg.map)).join('')+'<p>'+['Follow the switchbacks to the valley. Brake before the road bends.','Pick a line down the concrete steps. Watch the landing after each drop.','Stay straight over the lip. Keep the car level for the landing.','Watch the bends through the green hills. Leave extra room for braking.','Brake early and turn gently on the low-grip mountain pass.','Keep to the road through the red rock canyon.','Use gentle throttle on loose dirt. Try the rally hatch or a 4×4.','One continuous descent. Slow down before the striped speed breakers and aim straight for the jump crests.'][cfg.map]+'</p>'+row('Time','time',['Day','Sunset','Night'])+row('Weather','weather',['Clear','Rain','Fog','Snow'])+startBtn
 if(id==='modes')content=(cfg.mode===9?'<p class="muted">Beat the clock with normal brakes and a fixed layout. Recovering or repairing adds 5 s. Finish to unlock your ghost.</p>':'')+[11,10,0,9,3,6,7,8,1,2,4,5].map(i=>item(modes[i],({6:'lab',7:'park',8:'editor',10:'rescue',11:'free'})[i]||'pickmode:'+i,['Brakes on','Body integrity','Top speed','Brakes disabled','Distance','Custom','Compare tests','Challenges','Build & drive','Timed · medals','Fragile cargo','Open valley'][i],i===cfg.mode)).join('')+(cfg.mode===5?range('Gravity m/s²','gravity',1,20,.01)+range('Launch km/h','start',0,400,10):'')+row('Personal best ghost','ghost',['On','Off'])+startBtn
 if(id==='settings')content=row('Personal best ghost','ghost',['On','Off'])+row('Next run obstacles','density',['Light','Normal','Dense'])+(context||cfg.lite?item(cfg.lite?'Use 3D graphics':'Use Lite graphics','graphics','Reload game'):'')+row('Resolution','scaling',['Auto','Fixed'])+row('Quality','quality',['Low','Medium','High','Ultra'])+row('Time','time',['Day','Sunset','Night'])+row('Weather','weather',['Clear','Rain','Fog','Snow'])+row('Handling','assist',assists)+row('Gearbox','manual',['Automatic','Manual'])+range('Camera FOV','fov',45,90,1)+range('Sound','volume',0,1,.05)+row('Mini-map','route',['On','Off'])+row('Recording','record',['Landscape','Vertical'])+item('Fullscreen','full')+item('Done','close')
 if(id==='controls')content=[['Backspace','Last checkpoint'],['O / 1–4','Doors / toggle each side door'],['5 / 6 / 7','Boot / bonnet / hazards'],['WASD / arrows','Drive, brake, reverse'],['Space','Handbrake'],['C / mouse','Camera / orbit'],['Wheel','Zoom'],['R / Ctrl R','Right car / restart'],['F / H / L','Repair / horn / lights'],['N / B','Assists / slow motion'],['Q / E / Shift','Down / up / clutch'],['M','Choose track'],['E in Free Drive','Walk or enter a car (3D)'],['G / V','Garage / cars'],['P / Esc','Pause'],['T / F2','Telemetry / HUD'],['Y','Slow crash replay'],['F3 / F4','Free camera / replay'],['IJKL / U O','Move free camera / height'],['[ / ]','Replay step'],['X / Z','Photo / video toggle']].map(([k,v])=>'<div class="row"><kbd>'+k+'</kbd>'+v+'</div>').join('')+'<p>Gamepad • Left stick to steer, RT for gas, LT to brake, A for handbrake.</p>'+item('Done','close')
 $('panel').innerHTML='<div class="inner"><button class="icon" data-go="close" title="Close">'+icon('close')+'</button><small>THE SIGMAS　/　EXTREME DESCENT</small><h2>'+title+'</h2>'+content+'</div>'
 $('panel').scrollTop=0;if(id==='garage')document.querySelector('.roster').scrollTop=lastScroll
}
function exitReplay(){if(!rp)return;for(const actor of world.actors||[])if(actor.live){Object.assign(actor,actor.live);delete actor.live}movePanels(car,0,rp.open);view=rp.old;rp=null;dmg.seek(dmg.time);poseHinges(car,sim,dmg.time);snap=true;visibility()}
function action(a){
 const [id,x]=a.split(':')
 if(id==='passes'){exitReplay();draft={...cfg,car:panel==='tours'?tourCar:cfg.car};return show('passes')}
 if(id==='pass'){
  exitReplay();Object.assign(cfg,draft,{passID:+x,mode:13,map:3})
  keptDoors=menu&&spec.name===cars[cfg.car].name?{...car.targets}:{}
  menu=false;show('');view=0;slow=1;hud=true
  load(true);visibility();toast(Ghats.challenges[world.job][1]);return
 }
 if(id==='difficulty'){nextTour.risk=+x;return action('next7')}
 if(id==='contracts'&&panel!=='tours')tourCar=cfg.car
 if(id==='tours'){exitReplay();tourCar=panel==='passes'?draft.car:cfg.car;return show('tours')}
 if(id==='job'){if(expedition){menu=true;cfg.mode=0;load(true)}cfg.job=+x;save();return show('tours')}
 if(id==='buy'){Tour.buy(cfg,x,toast);save();return show('workshop')}
 if(['tour','next7','resume7'].includes(id)){
  exitReplay()
  const z=id==='tour'?{id:+x,leg:0,car:tourCar,job:cfg.job,roll:cfg.job===12?777:Math.floor(Math.random()*9000)}:id==='next7'?nextTour:cfg.resume7
  if(!z)return
  if(z.job===12)Tour.join(cfg.room7||'1000')
  Object.assign(cfg,{tour:z.id,leg:z.leg,risk7:z.risk??1,car:z.car,job:z.job,roll:z.roll,mode:12,map:Tour.tours[z.id][2],resume7:z})
  keptDoors={};menu=false;show('');view=0;slow=1;hud=true
  load(true);visibility();toast(Tour.jobs[z.job][0]+' · Stage '+(z.leg+1));return
 }
 if(id==='free'||id==='rescue'){
  draft={...cfg,mode:id==='free'?11:10,map:id==='free'?5:3}
  show(id);return
 }
 if(id==='spawn'){draft.spawn=+x;show('free');return}
 if(id==='lab'){labDraft={...cfg,mode:6};show('lab');return}
 if(id==='park'||id==='editor'){show(id);return}
 if(id==='parkcmd'){
  const sy=$('panel').scrollTop,sy2=document.querySelector('.parkList')?.scrollTop||0
  const next=Park.command(a,cfg,toast)
  if(next==='play')return action('drive')
  if(next){const same=next===panel;show(next);if(same&&!['save','reload'].includes(x)){$('panel').scrollTop=sy;if(document.querySelector('.parkList'))document.querySelector('.parkList').scrollTop=sy2}}
  return
 }
 if((id==='maps'||id==='garage')&&special()){menu=true;cfg.mode=0;keptDoors={};load(true)}
 if(id==='checkpoint'&&(race||world.pass))return rightCar(true)
 if(id==='doors'){oldOrbit=[yaw,pitch,zoom];yaw=-.94;pitch=.09;zoom=1;show(id);return}
 if(id==='orbit'){yaw=(context?[-1.57,0,1.57,Math.PI]:[-.94,2.3])[x];return}
 if(id==='hinge'){
 if(x==='blink')blink=!blink
 else {
 const all=x==='all'||x==='none'
 if(!all&&car.hinges[x]?.broken)return toast('Detached · F to repair')
 if(!all&&!car.hinges[x])return toast('No rear side doors on this model')
 const open=all?x==='all':!car.targets[x]
 for(const k in car.targets)if(!car.hinges[k].broken&&(all||k===x))car.targets[k]=+open
 if(!muted)audio.door(open)
 if(panel==='doors'&&open&&!all)yaw=({fl:-1.25,fr:1.25,rl:-1.04,rr:1.04,boot:-.44,hood:2.63})[x]
 }
 if(panel==='doors'){let y=$('panel').scrollTop;show('doors');$('panel').scrollTop=y}
 else toast(x==='blink'?'Hazards '+(blink?'on':'off'):names[order.indexOf(x)]+(car.targets[x]?' open':' closed'))
 return
 }
 if(id==='switchset'){keptDoors={};filter='All';cfg.car=cfg.car>=32?0:32;load(false);menu=true;show(panel);return}
 if(id==='choose'){filter='All';compareMode=false;panel='garage';return action('pickcar:'+x)}
 if(id==='filter'||id==='compare'){
 if(id==='filter')filter=x;else compareMode=!compareMode
 show('garage');document.querySelector('.roster').scrollTop=0;return
 }
 if(id==='retry'){exitReplay();menu=false;show('');reset(runStart);view=0;slow=1;hud=true;visibility();return}
 if(id==='drive'||id==='home'||id==='zone'){

 exitReplay()
 if((panel==='free'||panel==='rescue')&&id==='drive'){
  keptDoors=menu&&draft.car===cfg.car?{...car.targets}:{}
  Object.assign(cfg,draft);menu=false;show('');view=0;slow=1;hud=true
  load(true);visibility();return
 }
 const sameCar=panel!=='lab'||labDraft.car===cfg.car
 keptDoors=menu&&sameCar&&id!=='home'?{...car.targets}:{}
 if(panel==='lab'&&id==='drive'){Object.assign(cfg,labDraft);keptDoors={}}
 if(id==='home'&&special()||id==='zone'&&special()){cfg.mode=0;load(true)}
 else if(special())load(true)
 else if(id!=='home')shuffle()
 menu=id==='home';show('');reset(id==='zone'?+x:5);view=0;slow=1;hud=true;visibility();return
 }
 if(id==='close'){if(panel==='contracts')return show('tours');if(finished&&(expedition||world.pass)&&panel!=='finish')return show('finish',lastResults);if(panel==='doors')[yaw,pitch,zoom]=oldOrbit;if(panel==='gallery')return show('garage');if(panel==='finish')return action('home');show('');snap=true;return}
 if(id==='graphics'){cfg.lite=!cfg.lite;cfg.force3D=!cfg.lite;save();location.reload();return}
 if(id==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Fullscreen unavailable'));return}
 if(id==='mute'){muted=!muted;selection();return}
 if(id==='cam'){setCam(view+1);return}
 if(id==='reset')return rightCar()
 if(id==='fix'){if(world.pass&&finished)return show('finish',lastResults);if(world.pass){const err=world.repair(dmg);if(err)return toast(err)}if(world.lab&&!finished)return toast('Wait for the test to finish');if(cfg.mode===9)race.penalty+=5;if(world.rescue)world.rescue.penalty+=5;repair();sim.temperature=88;show('');toast('Vehicle repaired'+(cfg.mode===9||world.rescue?' · +5 s':''));return}
 if(id==='play'){if(rp.time>=frames.at(-1).t)rp.time=frames[0].t;rp.play=!rp.play;return}
 if(id==='slower'){rp.speed=([1,.5,.25,.1,.05][([1,.5,.25,.1,.05].indexOf(rp.speed)+1)%5]);document.querySelector('[data-go=slower]').textContent=rp.speed+'×';return}
 if(id==='exit'||(rp&&id==='replay')){exitReplay();if(finished)world.lab?show('labResult'):show('finish',lastResults);return}
 if(id==='crashcam'){action('replay');if(rp){rp.time=max(frames[0].t,impactAt-damageStart-1.1);rp.speed=.25;document.querySelector('[data-go=slower]').textContent='0.25×';setCam(11)}return}
 if(id==='replay'){
 if(frames.length<2){toast('Drive to record a replay');return}
 show('');rp={open:{...car.open},time:frames[0].t,play:true,speed:1,old:view};setCam(context?11:0)
 $('scrub').min=Math.ceil(100*rp.time)/100;$('scrub').max=Math.floor(100*frames.at(-1).t)/100;document.querySelector('[data-go=slower]').textContent='1×'
 if(world.lab?.contact){rp.time=max(frames[0].t,world.lab.contact.time-.74);rp.speed=.25;document.querySelector('[data-go=slower]').textContent='0.25×'}
 visibility();return
 }
 if(['car','map','mode','pickcar','pickmap','pickmode','paint','stock'].includes(id)){
 const prop=id.replace('pick',''),n={car:cars.length,map:tracks.length,mode:modes.length}[prop]
 if(id==='paint')cfg.colors[cfg.car]=x
 else if(id==='stock')cfg.tune[cfg.car]=null
 else if(id==='car')cfg.car=cars.indexOf(catalog()[(catalog().indexOf(spec)+Number(x)+catalog().length)%catalog().length]);else cfg[prop]=id.startsWith('pick')?+x:(cfg[prop]+n+Number(x))%n
 if(prop==='mode'&&special()){
 const dest=cfg.mode===11?'free':cfg.mode===10?'rescue':cfg.mode===6?'lab':cfg.mode===7?'park':'editor'
 cfg.mode=0;menu=true;load(true);return action(dest)
 }
 keptDoors={}
 if(prop==='mode'&&cfg.mode===4&&cfg.map!==7)cfg.map=2
 if(!menu)menu=true
 load(prop==='map'||prop==='mode'||!!world.lab||!!world.park);show(panel);return
 }
 show(id)
}
document.addEventListener('click',e=>{let a=e.target.closest('[data-go]');if(a){a.blur();action(a.dataset.go)}})
$('panel').oninput=e=>{
 let el=e.target,k=el.dataset.setting;if(!k)return
 if(panel==='passes'){
  draft[k]=['car','job8','tyres8','abs8'].includes(k)?+el.value:el.value
  if(k==='job8'||k==='climate8'){show('passes');if(k==='climate8')$('panel').querySelector('details').open=true}
  return
 }
 if(panel==='tours'&&k==='car'){tourCar=+el.value;return}
 if(k==='room7'){cfg.room7=el.value.replace(/[^0-9]/g,'').slice(0,6);return}
 if(k==='plate7'){cfg.plate7=el.value.toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,9);save();return}
 if(panel==='free'||panel==='rescue'){draft[k]=k==='car'||el.type==='range'?+el.value:el.value;show(panel);return}
 if(panel==='lab'){labDraft[k]=k==='car'||el.type==='range'?+el.value:el.value
 if(el.type==='range')el.previousElementSibling.textContent=el.value
 else show('lab')
 return}
 if(k==='order'){sort=el.value;show('garage');document.querySelector('.roster').scrollTop=0;return}
 if(k in tune)tune[k]=+el.value
 else cfg[k]=el.type==='range'?+el.value:el.value
 if(el.type==='range')el.previousElementSibling.textContent=el.value
 if(k==='scaling'||k==='quality'){dynamic=1;resize()}
 if(['weather','time','quality'].includes(k)){tripTime=cfg.time;tripWeather=cfg.weather;sky.set(tripTime,tripWeather,cfg.quality);lights=tripTime==='Night';resize()}
 save()
}
$('scrub').oninput=e=>{rp.play=false;rp.time=+e.target.value}
window.onkeydown=e=>{
 const k=e.code
 if(e.target.matches('input,select,textarea')&&panel&&k!=='Escape'&&k!=='Enter')return
 if(k==='KeyR'&&e.ctrlKey&&(panel==='labResult'||panel==='finish')){e.preventDefault();return action('retry')}
 if(['F1','F2','F3','F4','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyR'].includes(k))e.preventDefault()
 if(e.repeat)return
 audio.start()
 if(!rp&&(!panel||panel==='doors')&&!e.ctrlKey&&!e.altKey){
 if(k==='KeyO'&&(view!==9||panel))return action(panel?'close':'doors')
 if(/^Digit[1-7]$/.test(k))return action('hinge:'+(order[+k[5]-1]||'blink'))
 }
 if(panel==='labResult'){
 if(k==='KeyR')return rightCar()
 if(k==='KeyF'){action('fix');return}
 if(k==='F4'){action('replay');return}
 if(k==='KeyO'){action('doors');return}
 }
 if(['lab','free','rescue'].includes(panel)&&k==='Enter')return action('drive')
 if(panel){if(k==='Enter'&&['maps','garage','tune','modes'].includes(panel))return action('drive');if(k==='Escape'||k==='KeyP')action('close');return}
 if(k==='F1'&&!rp)return show('controls')
 if(k==='KeyG'||k==='KeyV'||k==='KeyM'){exitReplay();action(k==='KeyM'?'passes':'garage');return}
 if(menu&&k==='Enter')return action('tours')
 if(menu){if(['Space','KeyW','ArrowUp'].includes(k)){action('drive');keys[k]=true}return}
 if(walk&&!rp&&k==='KeyE'){
   const choice=walk.enter()
   if(typeof choice==='string')return toast(choice)
   cfg.car=choice.n;keptDoors={};load(true)
   sim.reset(choice.s);sim.position.set(choice.x,world.ground(choice.x,choice.s)+.11,-choice.s)
   relocateHinges(car);snap=true;toast(spec.name);return
 }
 if(k==='KeyC')return action('cam')
 if(k==='KeyY'&&!rp&&clock-impactAt<12)return action('crashcam')
 if(k==='F4')return action('replay')
 if(k==='KeyX')return photo()
 if(k==='KeyZ')return record()
 if(k==='F3'&&!context)return toast('Free camera requires WebGL 2');if(k==='F3')return setCam(view===9?0:9)
 keys[k]=true
 if(rp){
 if(k==='Escape')action('exit')
 if(k==='Space')action('play')
 if(k==='KeyB')action('slower')
 if(k.startsWith('Bracket')){rp.play=false;rp.time=clamp(rp.time+(k==='BracketLeft'?-1:1)/30,frames[0].t,frames.at(-1).t)}
 return}
 if(k==='Escape'||k==='KeyP')show('pause')
 if(k==='KeyR')action(e.ctrlKey?'retry':'reset')
 if(k==='Backspace'&&(race||world.pass))action('checkpoint')
 if(k==='KeyF')action('fix')
 if(k==='KeyL'&&view!==9){lights=!lights;toast(lights?'Lights on':'Lights off')}
 if(k==='KeyH')audio.horn(true)
 if(k==='KeyB'){slow=slow===1?.25:1;toast(slow+'× speed')}
 if(k==='KeyN'){cfg.assist=assists[(assists.indexOf(cfg.assist)+1)%3];save();toast(cfg.assist)}
 if(k==='KeyT')tele=!tele
 if(k==='F2'){hud=!hud;visibility()}
 if(k==='KeyE'||k==='KeyQ')shift=k==='KeyE'?1:-1
}
window.onkeyup=e=>{keys[e.code]=false;if(e.code==='KeyH')audio.horn(false)}
window.onblur=()=>{keys={};audio.horn(false);if(!menu&&!rp&&!panel)show('pause')}
window.onpointerdown=e=>{
 audio.start()
 if(e.target.dataset.key){keys[e.target.dataset.key]=true;e.target.setPointerCapture(e.pointerId)}
 else if(e.target===$('game')||(['garage','doors'].includes(panel)&&e.target===$('panel')))drag=[e.clientX,e.clientY]
}
window.onpointerup=window.onpointercancel=e=>{drag=null;if(e.target.dataset.key)keys[e.target.dataset.key]=false}
window.onpointermove=e=>{if(drag){yaw+=(drag[0]-e.clientX)*.006;pitch=clamp(pitch+(e.clientY-drag[1])*.004,-.28,1.3);drag=[e.clientX,e.clientY]}}
window.onwheel=e=>{if(!panel)zoom=clamp(zoom+e.deltaY*.001,.72,2.3)}
function download(blob,name){
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Descent-'+Date.now()+name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),6000)
}
function photo(){renderer.render(scene,camera);$('game').toBlob(b=>download(b,'.png'))}
function record(){
 if(recording){recording.rec.stop();recording=null;toast('Saving video');return}
 try{
 const out=document.createElement('canvas'),vertical=cfg.record==='Vertical'
 out.width=vertical?720:1280;out.height=vertical?1280:720
 const stream=out.captureStream(30),dest=audio.c.createMediaStreamDestination()
 audio.master.connect(dest);stream.addTrack(dest.stream.getAudioTracks()[0])
 const rec=new MediaRecorder(stream,{mimeType:'video/webm'}),chunks=[]
 rec.ondataavailable=e=>chunks.push(e.data)
 rec.onstop=()=>{download(new Blob(chunks,{type:rec.mimeType}),'.webm');stream.getTracks().forEach(t=>t.stop());audio.master.disconnect(dest)}
 recording={rec,out,ctx:out.getContext('2d')};rec.start(1000);toast('Recording • Z to save')
 }catch{recording=null;toast('Video capture unavailable')}
}
function updateHUD(){
 const v=round(sim.velocity.length()*3.6),s=-sim.position.z,pct=clamp(s/world.length*100,0,100)
 const roaming=world.roam?Roam.area(sim):null,rescue=world.rescue?Rescue.hud(world):null
 $('course').textContent=roaming?roaming.name:rescue?rescue.title:world.park?Park.hud(world):world.lab?world.lab.test+' / '+(world.lab.contact?'Impact '+round(world.lab.contact.speed):'Target '+world.lab.speed)+' km/h':cfg.map===7?'Wild Run  /  '+world.sector(s).name:tracks[cfg.map]
 if(world.stairs)$('course').textContent=world.surface?.(sim.position.x,s)?.name||tracks[cfg.map]
 const next=!world.roam&&cfg.mode!==6?world.events.find(e=>e.s>=s-2):null
 const air=takeoff!==null&&clock-airStart>.18
 $('warning').hidden=!air&&(!next||next.s-s>310)
 if(!$('warning').hidden){
 const distance=max(0,round((next?.s??0)-s))
 $('warning').textContent=air?'Airborne   '+(clock-airStart).toFixed(1)+' s  ·  '+max(0,round(s-takeoff))+' m':next.name+'  /  '+distance+' m'
 $('warning').className=air||next?.kind==="stunt"||next?.kind==="jump"?'flight':distance<100?'urgent':''
 }
 if(rescue?.warning){$('warning').hidden=false;$('warning').textContent=rescue.warning}
 const inverted=sim.quaternion.x**2+sim.quaternion.z**2>.56
 if(inverted&&!air){$('warning').hidden=false;$('warning').className='urgent';$('warning').textContent='R  /  Right car   ·   F  /  Repair'}
 $('review').hidden=clock-impactAt>=10||frames.length<2
 if(!$('review').hidden)$('review').textContent='Y   /   Replay impact  ·  '+round(impactForce*3.6)+' km/h'
 $('damage').hidden=dmg.body<.015
 if(!$('damage').hidden){
 const faults=[dmg.engine,dmg.steering,dmg.brakes,...dmg.wheels]
 for(let i=0;i<faults.length;i++)$('damage').children[i].style.fill=faults[i]>.65?'#ff3922':faults[i]>.17?'#ffa521':'#b9d5e1'
 }
 $('pct').textContent=roaming?'':world.lab?world.lab.angle+'°':round(pct)+'%'
 $('splits').textContent=roaming?roaming.surface:rescue?rescue.detail:race?'CP '+race.splits.length+'/'+race.targets.length+'   ·   '+cleared+' clean'+(world.stuntScore?'　'+world.stuntScore+' pts':'')+(race.timed?'   ·   Gold '+race.gold+' s'+(race.penalty?'   +'+race.penalty+' s':''):'')+(race.trace&&cfg.ghost==='On'?'   ·   Ghost':''):world.lab?'TEST '+(world.lab.released?'COMPLETE':'IN PROGRESS'):''
 $('bar').parentElement.hidden=!!world.roam;$('bar').style.width=pct+'%'
 gauges($('dial'),sim,spec);$('speed').textContent=v;$('gear').innerHTML='<b>'+(sim.gear===-1?'R':sim.gear||'N')+'</b>km/h'
 $('tach').style.width=min(100,100*sim.rpm/spec.rpm)+'%'
 $('clocktop').textContent=(recording?'● REC  ':'')+(slow<1?'0.25×  ':'')+(relaxed()?'Free drive':world.rescue?'Mountain rescue':modes[cfg.mode]+'  /  '+elapsed.toFixed(1)+' s')
 $('status').textContent=sim.slip>.33&&sim.grounded?'Tyre slip · ease throttle':dmg.body>.01?'Damage '+round(100*dmg.body)+'%  · F repair':cfg.assist+'  ·  '+spec.drive
 if(expedition){
  const r=world.course
  $('course').textContent=r.name+' · '+(r.leg+1)+(cfg.job===10?'':' / '+r.count)
  $('splits').textContent=expedition.info(s,elapsed)
  $('clocktop').textContent=Tour.jobs[cfg.job][0]+' · '+elapsed.toFixed(1)+' s'
 }
 if(walk){
  if(walk.active){$('course').textContent='On foot';$('splits').textContent=walk.label();$('status').textContent='WASD · Arrows turn · E enter'}
  else if(v<7)$('splits').textContent='E · Walk & change car'
 }
 $('bag7').hidden=!(view===3&&clock<airbagUntil)
 $('rain7').hidden=!(view===3&&tripWeather==='Rain')
 if(world.pass){
  const pct=clamp(100*world.progress/world.length,0,100)
  $('course').textContent=world.name+' · '+(world.length/1000)+' km'
  $('bar').style.width=pct+'%';$('pct').textContent=round(pct)+'%'
  $('splits').textContent=world.detail
  $('clocktop').textContent=(recording?'● REC  ':'')+Ghats.challenges[world.job][0]+(world.job?' · '+world.activeTime.toFixed(1)+' s':'')
  $('warning').hidden=!world.warning;$('warning').textContent=world.warning;$('warning').className=world.urgent?'urgent':''
 }
 if(sim.rotor>145||world.pass)$('status').textContent=(sim.fade>.02?'Fade '+round(100*sim.fade)+'% · ':'')+'Brakes '+round(sim.rotor)+' °C · '+(dmg.body>.01?'Damage '+round(dmg.body*100)+'%':spec.drive)
 $('route').hidden=world.job===14||world.lab||tele||cfg.route==='Off'
 if(!$('route').hidden)world.pass?Ghats.map($('route'),sim):world.roam?Roam.map($('route'),sim):drawRoute($('route'),world,sim)
 $('tele').hidden=!tele
 if(tele)$('tele').innerHTML=(courseProps?'Layout '+seed+' · Clean '+cleared+'<br>':'')+(rate?round(rate):'…')+' fps · '+round(sim.rpm)+' RPM<br>Distance '+round(sim.distance)+' m<br>Drop '+round(world.height(5)-sim.position.y)+' m<br>Grade '+round(50*(world.height(s-1)-world.height(s+1)))+'%<br>Load '+sim.gForce.toFixed(2)+' g<br>Tyre loads '+sim.loads.map(v=>round(v*100)).join(' / ')+'%<br>Suspension '+sim.suspension.map(v=>round(v*1000)).join(' / ')+' mm<br>Grip '+(sim.roadGrip||0).toFixed(2)+' · Side '+(sim.lateralG||0).toFixed(2)+' g<br>Peak '+round(top)+' km/h<br>Jump '+round(bestJump)+' m<br>Coolant '+round(sim.temperature||90)+' °C<br>Engine damage '+round(dmg.engine*100)+'%<br>Radiator '+round(dmg.radiator*100)+'% · Gearbox '+round(dmg.gearbox*100)+'%<br>Wheel damage '+dmg.wheels.map(d=>round(d*100)).join(' / ')+'%'
}
let lastHud=0,last=0,drawn=0,count=0,sum=0
function loop(t){
 const raw=(t-last)/1000||.016,dt=min(.25,raw);last=t
 const paused=menu||!!panel
 if(!paused&&raw>0){count++;sum+=raw;if(sum>=.65){rate=count/sum;sum=count=0;adapt(t)}}
 else{sum=count=0}
 if(!paused&&!rp){
 const g=navigator.getGamepads?.()?.[0]
 pad=g?{x:abs(g.axes[0])>.1?g.axes[0]:0,gas:g.buttons[7]?.value,brake:g.buttons[6]?.value,drift:g.buttons[0]?.pressed}:{}
 if(walk?.active)walk.step(dt,keys);else physics(dt)
 if(!drag&&view!==9){yaw*=Math.exp(-dt*4);pitch*=Math.exp(-dt*4)}
 }
 if(rp){
 if(rp.play){const before=rp.time;rp.time=min(frames.at(-1).t,rp.time+dt*rp.speed)
 if(world.lab?.contact&&before<world.lab.contact.time&&rp.time>=world.lab.contact.time)audio.impact(world.lab.contact.normal/3.6)
 if(rp.time===frames.at(-1).t)rp.play=false}
 $('scrub').value=rp.time;document.querySelector('[data-go=play]').textContent=rp.play?'Pause':'Play'
 }
 const p=replayFrame()
 if(rp)movePanels(car,0,p.open);else if(paused)movePanels(car,dt)
 audio.update(dt,p,spec,tripWeather,views[view],muted?0:cfg.volume,paused,rp?.speed||slow,camera,dmg)
 if(paused&&!Object.keys(car.open).some(k=>car.open[k]!==car.targets[k])&&!drag&&!snap&&t-drawn<65){requestAnimationFrame(loop);return}
 drawn=t
 pose(p);cameraStep(p,dt);if(walk?.active&&!rp&&!panel)walk.pose(camera)
 race?.draw(elapsed,!paused&&!rp,cfg.ghost==='On')
 if(rp)$('replayInfo').textContent=rp.time.toFixed(2)+' s  /  '+round(p.velocity.length()*3.6)+' km/h  /  '+views[view]
 if(world.pass&&cfg.climate8==='Dynamic'){
  const current=Ghats.weather(cfg,world.progress)
  if(current!==tripWeather){tripWeather=current;sky.set(tripTime,current,cfg.quality);toast(current+' · grip changed')}
 }
 if(expedition){
  let i=0
  if(rp&&p.moving)for(const actor of world.actors)if(actor.dynamic){
   actor.live??={x:actor.x,y:actor.y,z:actor.z,angle:actor.angle};Object.assign(actor,p.moving[i++])
  }
  expedition.draw(-p.position.z,rp?rp.time+damageStart:clock)
 }
 if(world.rescue)Rescue.draw(world,rp?rp.time+damageStart:clock)
 world.update(-p.position.z,dt,rp?rp.time+damageStart:clock,p);courseProps?.update(rp?rp.time+damageStart:clock,-p.position.z);sky.update(paused?.001:dt*(rp?.speed||slow),car,p,world,camera)
 if(!paused&&!rp&&hud&&(t-lastHud>=30||raw>.06)){updateHUD();lastHud=t}
 if(!context)renderer.state(car,p,world,expedition||world.pass?{...cfg,time:tripTime,weather:tripWeather}:cfg,spec,panel==='doors'?(sin(yaw)>0||cos(yaw)<-.8?2:1):panel==='garage'||panel==='tune'?2:menu?1:0,view,dmg,rp?rp.time+damageStart:clock,rp?rp.time:dmg.time)
 if(panel==='doors'&&context)inspectCar(scene,renderer,camera,car)
 else renderer.render(scene,camera)
 if(recording){
 const {out,ctx}=recording,c=$('game'),f=max(out.width/c.width,out.height/c.height)
 ctx.drawImage(c,(out.width-c.width*f)/2,(out.height-c.height*f)/2,c.width*f,c.height*f)
 }
 $('loading').hidden=true
 requestAnimationFrame(loop)
}
if(!context){
 document.querySelector('.eyebrow').innerHTML=cfg.lite?'<i></i>Lite mode · V8':'<i></i>Lite mode · WebGL unavailable'
}
resize();if(cfg.time!=='Day'||cfg.weather!=='Clear'||cfg.quality!=='High')sky.set(cfg.time,cfg.weather,cfg.quality)
lights=cfg.time==='Night';load();visibility();requestAnimationFrame(loop)
