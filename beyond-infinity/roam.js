import {loadPack} from './lostPack.js'
import {volcano} from './volcano.js'
import {livingMars} from './livingMars.js'
import {useTool} from './tuning.js'
import {fieldCourse} from './course.js'
import {stepRun,initRuns} from './activities.js'
import {supplyDrop} from './supplyDrop.js'
import {buildReturn} from './returnFlight.js'
import {receive,completeReturn,enterDesk} from './earthLink.js'
import {follow,course,rideHeight} from './flightMotion.js'
import {act} from './pairGuide.js'
import {partner} from './pairClient.js'
import {settlementArt} from './settlementArt.js'
import {colonyInside} from './colonyInside.js'
import {restoreColony,destination} from './settlement.js'
import {survey} from './fieldStories.js'
import {biomes} from './biomes.js'
import {station06} from './station.js'
import {buddy} from './buddy.js'
import {moons,quakes} from './moons.js'
import {fleet} from './fleet.js'
import {restore} from './field'
import {stormFX} from './stormFX'
import {extensions} from './extensions'
import {olympus,tintShield} from './olympus'
import {radio} from './flightRadio.js'
import * as T from 'three'
import {cruise,expedition,interact,drive,go,stop,note,prompt,blocked} from './roamLogic'
import {badlands,duneHeight} from './badlands'
import {landscape,groundHeight,explorer,gloves} from './rescueArt'
import {soil,rubble,stone,scree} from './terrain'
import {missions} from './rescueLogic'
import {makeHabitat} from './habitat'
import {suitAudio} from './habitatAudio'
import {fieldRover} from './fieldRover'
import {forecast,skyPaint,ridgeAvailable} from './climate'
import {ship} from './commandShip'
const {sin,cos,hypot,min,max,abs,PI,round}=Math,V=T.Vector3,clamp=T.MathUtils.clamp
// All mesh and foot-contact samples are immutable integer terrain heights.
const cells=new Float32Array(1536*1536).fill(NaN)
function terrain(x,z){
 if(!Number.isInteger(x)||!Number.isInteger(z)||abs(x)>=768||abs(z)>=768)return sampleTerrain(x,z)
 const i=(z+768)*1536+x+768
 if(Number.isNaN(cells[i]))cells[i]=sampleTerrain(x,z)
 return cells[i]
}
function sampleTerrain(x,z){
 const r=hypot(x,z),m=clamp((r-18)/10,0,1)
 const volcano=olympus(x,z)
 return volcano+(1-m)*groundHeight(x,z)+duneHeight(x,z)*max(.09,1-volcano*.12)+m*(.085*sin(x*.33+z*.6)+.04*sin(z*1.2-x*.84)+.34*cos(z*.1+x*.16))
}
function height(x,z){
 const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b
 const h=terrain(a+1,b),k=terrain(a,b+1)
 return u+v<=1?(1-u-v)*terrain(a,b)+h*u+k*v:(u+v-1)*terrain(a+1,b+1)+h*(1-v)+k*(1-u)
}
function ground(parent,g){
 // Snap the detailed grid to world metres so tracks and foot plants stay aligned.
 const side=[]
 for(let i=1;i<=16;i++)side.push(i)
 for(let i=18;i<=64;i+=2)side.push(i)
 for(let i=68;i<=148;i+=4)side.push(i)
 for(let i=156;i<=380;i+=8)side.push(i)
 const axis=[...side.slice().reverse().map(n=>-n),0,...side],n=axis.length
 const geo=new T.PlaneGeometry(1,1,n-1,n-1),{position,uv}=geo.attributes
 const plane=new T.Mesh(geo,soil('aeolis',80))
 const ash=new T.BufferAttribute(new Float32Array(position.count*3),3)
 geo.setAttribute('color',ash);plane.material.vertexColors=true
 plane.rotation.x=-PI/2;plane.receiveShadow=true;plane.frustumCulled=false
 plane.userData={contact:.45,span:1024};parent.add(plane)
 let lastX,lastZ
 const rocks=rubble(404),patch=scree(parent),coats=[0x8d5b47,0xb68262,0x684337].map(c=>stone(c))
 let seed=92
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<1400;i++){
 const r=19+rand()**1.8*311,a=rand()*6.283,x=sin(a)*r,z=cos(a)*r
 const rock=new T.Mesh(rocks[i%9],coats[i%3])
 const s=.04+rand()**4*.56
 rock.scale.set(s,s*.61,s*.84);rock.rotation.y=a
 rock.position.set(x,height(x,z)-s*.1,z);rock.castShadow=true;patch.place(rock)
 }
 patch.bake()
 return ()=>{
 const x=g.survey?g.scanX:8*round(g.x/8),z=g.survey?g.scanZ:8*round(g.z/8)
 Object.assign(plane.userData,{cx:g.x,cz:g.z,base:height(g.x,g.z)})
 if(x===lastX&&z===lastZ)return
 lastX=x;lastZ=z
 for(let j=0,i=0;j<n;j++)for(let k=0;k<n;k++,i++){
 const u=x+axis[k],v=z+axis[j]
 position.setXYZ(i,u,-v,terrain(u,v));uv.setXY(i,.5+u/1024,.5-v/1024)
 tintShield(ash,i,u,v)
 }
 ash.needsUpdate=position.needsUpdate=uv.needsUpdate=true;geo.computeVertexNormals()
 }
}
function marks(root,g){
 const geo=new T.BufferGeometry(),count=1000,coords=new T.BufferAttribute(new Float32Array(count*12),3)
 geo.setAttribute('position',coords);const index=[]
 for(let i=0;i<count;i++){const k=i*4;index.push(k,k+2,k+1,k,k+3,k+2)}
 geo.setIndex(index)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x71422c,transparent:true,opacity:.65,depthWrite:false}))
 mesh.frustumCulled=false;root.add(mesh)
 let cursor=0,left=-1,last=0,driving=false,px=0,pz=0
 function line(x,z,a,width,len){
 const c=cos(a),s=sin(a),base=4*(cursor++%count)
 for(let n=0;n<4;n++){
 const u=(n===0||n===3?-1:1)*width,v=n<2?-len:len
 const X=x+u*c-v*s,Z=z+u*s+v*c
 coords.setXYZ(base+n,X,height(X,Z)+.016,Z)
 }
 coords.needsUpdate=true
 }
 return ()=>{
 const run=g.driving,v=g.truck
 if(driving!==run){last=g.travel;px=g.x;pz=g.z;driving=run}
 if(run&&g.vehicle==='hopper')return
 if(run){
 const dist=hypot(g.x-px,g.z-pz)
 if(dist<.24)return
 const n=min(24,Math.ceil(dist/.28))
 for(let j=1;j<=n;j++)for(const side of [-1,1]){
 const x=px+(g.x-px)*j/n,z=pz+(g.z-pz)*j/n
 line(x+1.2*side*cos(v.heading),z+1.2*side*sin(v.heading),v.heading,.21,.10)
 }
 px=g.x;pz=g.z
 }else if(g.travel-last>.69){
 last=g.travel;left*=-1
 for(let j=-2;j<=2;j++)line(g.x+.125*left*cos(g.heading)-j*.055*sin(g.heading),g.z+.125*left*sin(g.heading)+j*.055*cos(g.heading),g.heading,.085,.019)
 }
 }
}
export function createMode(haven=false){
 const root=new T.Group(),outside=new T.Group(),g=Object.assign(expedition(),{steps:missions[0],root,substeps:true,muted:false})
 root.add(outside)
 const duo=haven==='duo';if(!duo){initRuns(g);restore(g);restoreColony(g);loadPack(g)}
 const updateSupply=duo?()=>{}:supplyDrop(outside,height,g)
 const home=new T.Group(),original=new T.Group(),land=settlementArt(outside,height)
 root.add(home,original)
 let interior,returnView
 if(haven&&!duo){g.x=17;g.z=20;g.colony.active=g.colony.step<12;g.way=destination(g)}

 try{g.log=JSON.parse(localStorage.getItem("ares-stories"))||{}}catch{g.log={}}
 const comm=radio(g)
 const base=landscape(outside,g),walk=explorer(outside,false),car=fieldRover(),floor=ground(outside,g),tracks=marks(outside,g)
 const pack=new T.Group();outside.add(pack)
 for(const [w,h,c,y] of [[.58,.43,0x9b502d,.23],[.62,.083,0xf1dfbb,.46],[.021,.85,0x434345,.89],[.091,.09,0xffb234,1.34]]){
 const part=new T.Mesh(new T.BoxGeometry(w,h,w*.68),new T.MeshStandardMaterial({color:c,emissive:y>1?0xff8800:0}))
 part.position.y=y;pack.add(part)
 }
 const dust=stormFX(outside,height),colony=extensions(outside,height)
 g.rockTest=badlands(outside,height)
 const updateVolcano=duo?()=>{}:volcano(outside,height,g)
 const updateCourse=duo?()=>{}:fieldCourse(outside,height,g,walk.p)
 let updateLiving
 const zones=biomes(outside,height,g),shake=quakes(outside,height),crew=duo?partner(outside,height,g):buddy(outside,height,g),garage=fleet(car,g),station=station06(outside,height)
 const lander=ship();lander.update({phase:'landed',p:1,t:0,throttle:0});lander.root.position.set(-48,height(-48,60)+2,60)
 outside.add(car.root,lander.root)
 const sky=document.createElement('canvas');sky.width=1024;sky.height=768
 const ctx=sky.getContext('2d'),tex=new T.CanvasTexture(sky);tex.colorSpace=T.SRGBColorSpace
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 let flightYaw,baseY,flightFov,skyTime=-1
 const lamp=new T.SpotLight(0xffefd8,92,36,.61,.52,1.4)
 root.add(lamp,lamp.target)
 let abort=new AbortController(),oldKey='',cabin,hands,canvas,drag,audio,mix,motor,amp
 const on=(el,key,fn)=>el.addEventListener(key,fn,{signal:abort.signal})
 function bind(dom){
 canvas=dom
 on(dom,'pointerdown',e=>{drag=[e.clientX,e.clientY];dom.setPointerCapture(e.pointerId)})
 on(dom,'lostpointercapture',()=>drag=null)
 on(dom,'pointermove',e=>{
 if(!drag||g.menu)return
 if(g.survey){g.scanAngle-=(e.clientX-drag[0])*.006;g.scanTilt=clamp(g.scanTilt+(e.clientY-drag[1])*.004,g.scanIndex===2?.81:.12,1.48);drag=[e.clientX,e.clientY];return}
 g.yaw-=(e.clientX-drag[0])*.005
 g.pitch=clamp(g.pitch-(e.clientY-drag[1])*.004,-1.12,1.31)
 g.viewLock=g.time+2.4;drag=[e.clientX,e.clientY]
 })
 on(dom,'wheel',e=>{if(g.survey){g.scanRange=clamp(g.scanRange+e.deltaY*.09,g.scanIndex===2?76:20,224);return}if(!g.menu)g.range=clamp(g.range+e.deltaY*.004,2.6,9)})
 }
 const aliases={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
 on(window,'keydown',e=>{
 if(g.menu==='uplink'||g.menu==='returnFlight'||g.menu==='lobby'||g.menu==='flight'||g.menu==='choice')return
 if(e.target.tagName==='INPUT'&&e.key.startsWith('Arrow'))return
 let k=e.key.toLowerCase();k=aliases[k]||k
 if(!['q','x','v','j','b','w','a','s','d','shift',' ','h','p','m','c','l','e','r','f'].includes(k))return
 e.preventDefault();if(!e.repeat)g.press(k)
 })
 on(window,'keyup',e=>{const k=e.key.toLowerCase();g.keys[aliases[k]||k]=false})
 on(window,'blur',()=>{g.keys={};if(!g.menu&&!g.duo)g.menu='settings'})
 return Object.assign(g,{
 terrain,prompt:()=>prompt(g),
 panel(k){if(g.package){completeReturn(g);return}if(g.preflight||g.exhausted)return;g.menu=g.menu===k?'':k;g.keys={};g.hidden=false},
 press(k){
 if(g.menu==='activities'||g.preflight||g.exhausted||g.menu==='flight'||g.menu==='choice')return
 if(g.duo){
 if(k==='e'&&!g.menu){act(g);return}
 if(['w','a','s','d',' '].includes(k))g.route=null
 if(k==='j'&&!g.altitude){g.panel('garage');return}
 if(['j','b','m','h','v'].includes(k))return
 }
 if(k==='e'&&!g.menu&&g.inside&&!g.homeRoom&&g.z< -2.5){enterDesk(g);return}
 if(k==='b'&&!g.inside){if(g.survey){g.survey=false;g.menu=''}else survey(g,0);return}
 if(k==='j'){g.advice='';g.panel('journal');return}
 if(k==='p'){g.panel('settings');return}
 if(k==='m'&&!g.inside){g.panel('map');return}
 if(g.menu||g.survey)return
 if(k==='q'&&g.run&&['Drill','Dig','Analyse'].includes(g.run.point[2])){stepRun(g,true);return}
 if(k==='q'&&g.driving&&useTool(g))return
 if(k==='x'&&g.run){stepRun(g,true);return}
 if(k==='v')cruise(g)
 else if(k==='h')g.hidden=!g.hidden
 else if(k==='l')g.torch=!g.torch
 else if(k==='e')interact(g)
 else if(k==='r'&&g.driving&&g.vehicle==='hopper')g.keys.r=true
 else if(k==='r'){g.pitch=g.driving?.25:.12;g.yaw=g.driving?g.truck.heading:g.heading;g.range=4.65}
 else if(k==='c'&&!g.inside){g.view=!g.view;g.pitch=.1;if(g.driving)g.yaw=g.truck.heading}
 else g.keys[k]=true
 },
 voice(){if(!g.muted){if(!audio){g.muted=true;g.sound()}comm.prime();comm.say("refill")}},
 sound(){
 if(!audio&&window.AudioContext){
 audio=new AudioContext();mix=suitAudio(audio)
 amp=audio.createGain();amp.gain.value=0;motor=audio.createOscillator();motor.type='triangle';motor.connect(amp).connect(audio.destination);motor.start()
 }
 audio?.resume();g.muted=!g.muted
 },
 update(dt,cam,scene,light,hemi,dom){
 if(!canvas)bind(dom)
 if(g.signal)receive(g)
 if(g.package){
 const t=(Date.now()-g.package.start)/1000
 if(t>=12)completeReturn(g)
 else{
 returnView??=buildReturn(root)
 outside.visible=home.visible=original.visible=lamp.visible=false
 if(hands)hands.visible=false
 returnView.frame(t,cam,scene,light,hemi)
 return
 }
 }
 if(returnView)returnView.stage.visible=false
 for(let i=0;i<dt;i+=.02)drive(g,min(.02,dt-i))
 stepRun(g)
 pack.visible=!!g.lostPack
 if(pack.visible){const {x,z}=g.lostPack;pack.position.set(x,height(x,z),z)}
 updateSupply()
 if(g.menu==='flight')return
 const {x,z,pitch,inside,driving,truck:v,time}=g
 const flying=driving&&g.vehicle==='hopper'
 if(!flying){flightYaw=baseY=flightFov=undefined}
 const yaw=flying&&!g.view?(flightYaw=course(flightYaw??g.yaw,g.yaw,12,dt)):g.yaw
 if(g.view)flightYaw=g.yaw
 const view=g.view||(!inside&&!g.survey&&g.inCave)
 crew(g,dt);garage(g,dt,height);station(time)
 comm.update()
 if(g.call&&!g.menu){if(!g.warned)comm.say(g.call);g.call=""}
 if(mix){
 mix({...g,speed:driving?0:g.speed,paused:!!g.menu})
 amp.gain.setTargetAtTime(!g.muted&&driving&&!g.menu ? .025+g.speed*.003:0,audio.currentTime,.12)
 motor.frequency.setTargetAtTime(g.vehicle==='hopper'?56+g.speed*.9+g.vertical*2+3*sin(time*18):(g.vehicle==='truck'?32:g.vehicle==='buggy'?88:g.vehicle==='rally'?112:g.vehicle==='rescue'?42:54)+12*g.speed,audio.currentTime,.05)
 }
 outside.visible=!inside
 land(g)
 home.visible=!!(inside&&g.homeRoom);original.visible=inside&&!g.homeRoom
 if(home.visible){interior??=colonyInside(home);interior(g)}
 if(original.visible){cabin??=makeHabitat(original,g);cabin()}

 const targetFov=view?74:cam.aspect<.92?65:driving?53+Math.min(g.speed*.26,7):46
 const fov=flying?(flightFov=follow(flightFov??targetFov,targetFov,5,dt)):Math.round(targetFov)
 if(cam.fov!==fov){cam.near=.025;cam.fov=fov;cam.updateProjectionMatrix()}
 const forward=new V(sin(yaw)*cos(pitch),-sin(pitch),-cos(yaw)*cos(pitch)),right=new V(cos(yaw),0,sin(yaw))
 const surface=inside?0:height(x,z)
 if(flying)baseY=rideHeight(baseY,surface,g.altitude,dt)
 const y=flying?baseY+g.altitude:surface
 g.agl=flying?y-surface:0
 const eye=new V(x,y+(driving?(g.vehicle==='rally'?1.53:2.15):view?1.69:1.29),z)
 if(!inside){
 g.rockTest.updateShadows(x,z,g.detailRange??190)
 floor();base();tracks()
 walk.p.visible=!view&&!driving
 walk.p.position.set(x,y,z);walk.p.rotation.y=-g.heading
 if(walk.p.visible)walk.animate(time,g.speed,g.travel,g,height)
 const s=sin(v.heading),c=cos(v.heading),sample=(dx,dz)=>height(v.x+c*dx-s*dz,v.z+s*dx+c*dz)
 const front=sample(0,-1.7),back=sample(0,1.7),mid=sample(0,0)
 const damp=1-Math.exp(-dt*12),level=(front+back+2*mid)/4+.035
 const tilt=Math.atan2(front-back,3.4),bank=Math.atan2(sample(1.2,0)-sample(-1.2,0),2.4)
 if(!driving||v.suspension===undefined){v.suspension=level;v.tilt=tilt;v.bank=bank}
 v.suspension=clamp(v.suspension+(level-v.suspension)*damp,level-.07,level+.07)
 v.tilt+=(tilt-v.tilt)*damp
 v.bank+=(bank+v.steer*.006*Math.abs(v.drive)-v.bank)*damp
 car.root.position.set(v.x,v.suspension,v.z)
 car.root.rotation.set(v.tilt,-v.heading,v.bank,'YXZ')
 if(flying){
 const blend=min(1,g.altitude/1.6)
 car.root.position.y=v.suspension+(baseY+.055-v.suspension)*blend+g.altitude
 car.root.rotation.set(v.tilt*(1-blend)-v.drive*.006*blend,-v.heading,v.bank*(1-blend)-v.steer*.14*blend,'YXZ')
 }
 car.update(v.travel,v.steer)
 car.root.visible=!(driving&&view)
 }
 if(view){
 if(driving)eye.addScaledVector(new V(sin(v.heading),0,-cos(v.heading)),flying?.31:2.46)
 else eye.y+=.018*min(g.speed,2)*sin(g.travel*6.1)
 cam.position.copy(eye);cam.lookAt(eye.clone().add(forward))
 }else{
 const q=g.range*(flying?(g.run?.id==='air'?1.1:2.6):driving?2.05:1)*max(1,.87/cam.aspect)
 const shift=driving?0:min(1.4,q*.31,cam.aspect*1.12)
 const aim=eye.clone().addScaledVector(right,shift*.49)
 cam.position.copy(eye).addScaledVector(forward,-q).addScaledVector(right,shift)
 cam.position.y=max(cam.position.y,height(cam.position.x,cam.position.z)+.5)
 for(let j=1;j<=14;j++){
 const u=j/14,cx=x+(cam.position.x-x)*u,cz=z+(cam.position.z-z)*u
 cam.position.y=max(cam.position.y,eye.y+(height(cx,cz)+.34-eye.y)/u)
 if(blocked(g,cx,cz,false)&&!driving){cam.position.lerpVectors(eye,cam.position,max(.14,(j-1)/14));break}
 }
 cam.lookAt(aim)
 if(cam.position.distanceTo(eye)<1.05)walk.p.visible=false
 }
 const reliefScale=g.survey&&g.scanIndex===0&&!g.steepSurvey?8/(26.2*2.4):1
 outside.scale.y=reliefScale
 if(g.survey){
 const r=g.scanRange,az=g.scanAngle,el=g.scanTilt
 const sy=height(g.scanX,g.scanZ)*reliefScale+(g.scanX===106?1:3)
 cam.position.set(g.scanX+r*sin(az)*cos(el),sy+r*sin(el),g.scanZ+r*cos(az)*cos(el))
 cam.position.y=max(cam.position.y,height(cam.position.x,cam.position.z)*reliefScale+2)
 cam.lookAt(g.scanX,sy,g.scanZ)
 }
 zones(g,cam)
 if(!inside)shake(g,cam)
 updateVolcano(dt,cam)
 cam.updateMatrixWorld()
 if(view&&!driving&&!hands)hands=gloves(root,false)
 if(hands){
 hands.visible=view&&!driving&&!g.survey;hands.position.copy(cam.position);hands.quaternion.copy(cam.quaternion)
 hands.scale.x=min(1,cam.aspect/1.45)
 hands.translateY(.007*sin(time*1.8)+.008*min(g.speed,1)*sin(g.travel*5))
 }
 lamp.visible=g.torch
 lamp.position.copy(eye).addScaledVector(forward,.32);lamp.target.position.copy(eye).addScaledVector(forward,9)
 light.target.position.set(x,y,z)
 if(inside){
 scene.fog=null;scene.background=null;cam.userData.env=null
 light.position.set(x-1,4,z+1);light.color.setHex(0xe3f7ff);light.intensity=1.85;hemi.intensity=1.9
 return
 }
 const f=g.weather=forecast({hour:g.hour,wind:g.wind,bearing:250,dust:12+g.front*76})
 dust(g,cam);colony(g)
 if(!duo){updateLiving??=livingMars(outside,height,g,cam);updateLiving(dt)}
 updateCourse()
 const key=[...cam.quaternion.toArray().map(v=>v.toFixed(3)),f.opacity,round(g.hour*24),round(time*4),cam.aspect,round(cam.fov*4),ridgeAvailable()].join(',')
 if(key!==oldKey&&(!flying||time<skyTime||time-skyTime>=1/30||g.survey)){skyTime=time;skyPaint(ctx,cam,f);moons(ctx,cam,f,g);tex.needsUpdate=true;oldKey=key}
 scene.background=tex
 scene.fog??=new T.FogExp2(0xd19670)
 scene.fog.color.setHex(0x241818).lerp(new T.Color(0xe2a87b),f.daylight)
 scene.fog.density=(g.survey?.0024:.00395)+.059*g.front*g.front
 light.position.copy(light.target.position).addScaledVector(f.sun,24)
 light.color.setHex(0xffbc88).lerp(new T.Color(0xffe6c7),max(0,f.sun.y))
 light.intensity=(4.3-2.75*g.front)*f.daylight;hemi.intensity=.22+1.12*f.daylight
 if(g.inCave){light.intensity=.04;hemi.intensity=.11}
 cam.userData.env={sun:g.torch?forward.clone().negate():f.sun,power:g.torch?1.17:g.inCave?.095:.17+.95*f.daylight-.12*g.front}
 },
 dispose(){
 g.leaveRoom?.();abort.abort();comm.dispose();audio?.close();tex.dispose()
 const items=new Set()
 root.traverse(o=>{if(o.isMesh||o.isPoints||o.isSprite)for(const obj of [o.geometry,o.material,o.material.map,o.material.bumpMap])if(obj)items.add(obj)})
 for(const o of items)o.dispose()
 }
 })
}
