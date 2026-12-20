import {flightResolution,renderPolicy,renderRatio} from './flightMotion.js'
import {ship as expeditionShip} from './commandShip.js'
import {explorer} from './rescueArt.js'
import {capture} from './capture'
import {position,marsRange} from './orbit.js'
import {pad} from './pad.js'
import {makeMoon} from './terrain'
import {forecast} from './climate'
import {arrival} from './data.js'
import {input} from './drive.js'
import {eva,vikram} from './surface.js'
import {launch,route,cruise,lunarTransfer} from './journey.js'
import {frameView} from './framing.js'
import {frameSeconds} from './flight.js'
import {buildMars} from './mars.js'
import {effects} from './effects.js'
import {software} from './cpu.js'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {maps,bodies,missions,galaxies} from './data.js'
import {vehicle} from './models.js'
const tau=Math.PI*2
const vert=`varying vec2 uv0;varying vec3 n,v;void main(){uv0=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);v=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`
const frag=`varying vec2 uv0;varying vec3 n,v;uniform sampler2D day,night,cloud;uniform float earth,sun,haze,t;uniform vec3 tint;
void main(){
vec3 N=normalize(n),V=normalize(v),L=normalize(vec3(-.88,.49,.26));
float d=dot(N,L), edge=1.-max(0.,dot(N,V)),light=smoothstep(-.14,.28,d);
vec3 c=texture2D(day,uv0).rgb;
if(sun>.5){gl_FragColor=vec4(c*vec3(1.25,1.02,.79),1.);return;}
if(earth>.5){
float clouds=texture2D(cloud,uv0+vec2(t,0.)).r;
float ocean=smoothstep(.015,.16,c.b-c.r);
c=mix(c*vec3(.92,1.,1.16),vec3(1.),clouds*.96);
c+=vec3(.48,.6,.75)*pow(max(dot(reflect(-L,N),V),0.),28.)*ocean*(1.-clouds);
c+=vec3(.02,.085,.18)*pow(edge,.65);
}
vec3 rgb=c*(.055+light*(.33+.84*pow(max(d,0.),.57)));
if(earth>.5){vec3 city=texture2D(night,uv0).rgb;rgb+=pow(city,vec3(1.32))*vec3(1.6,1.15,.76)*(1.-light);}
rgb+=tint*haze*(pow(edge,3.)*.69+pow(edge,12.)*.73)*(.13+.87*smoothstep(-.45,.42,d));
gl_FragColor=vec4(rgb,1.);}`
export function start(el,state,update,onError){
const canvas=document.createElement('canvas'),renderer=!state.safe&&canvas.getContext('webgl2',{antialias:true})?new T.WebGLRenderer({canvas,antialias:true,alpha:false}):software(),scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.01,2000)
el.append(renderer.domElement);renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
const control=new OrbitControls(cam,renderer.domElement);control.enableDamping=true;control.enablePan=false;control.minDistance=1.11;control.maxDistance=32
const tex={},loader=new T.TextureLoader()
function map(key){if(!tex[key]){let t=loader.load('./maps/'+key+(key==='saturn_ring_alpha'?'.png':'.jpg'));t.wrapS=T.RepeatWrapping;t.anisotropy=4;tex[key]=t}return tex[key]}
const sky=new T.Mesh(new T.SphereGeometry(600,64,36),new T.ShaderMaterial({side:T.BackSide,uniforms:{day:{value:null}},vertexShader:vert,fragmentShader:`varying vec2 uv0;uniform sampler2D day;void main(){vec3 c=texture2D(day,uv0).rgb;gl_FragColor=vec4(vec3(.006,.012,.027)+c*vec3(1.25,1.55,2.25),1.);}`}))
sky.rotation.set(.06,1.48,-.42);scene.add(sky)
function points(pos,col,size){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));return new T.Points(g,new T.PointsMaterial({size,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))}
let pos=[],col=[]
for(let i=0;i<19000;i++){let v=new T.Vector3().randomDirection().multiplyScalar(125+Math.random()*260),b=.17+Math.random()**4*.83;pos.push(...v.toArray());col.push(b*.85,b*.94,b)}
const stars=points(pos,col,.29);scene.add(stars)
const sphere=new T.SphereGeometry(1,144,96)
function planet(i){
 let root=new T.Group(),color=new T.Color(i===3?0x77caff:i===5?0xffaa75:i===0?0xff881e:0xe6e1db),h=i===3?1:i===4||i===1?.07:.35
 let obj=new T.Mesh(sphere,new T.ShaderMaterial({uniforms:{earth:{value:+(i===3)},sun:{value:+(i===0)},haze:{value:h},t:{value:0},tint:{value:color},day:{value:map(maps[i])},night:{value:map('earth_nightmap')},cloud:{value:map('earth_clouds')}},vertexShader:vert,fragmentShader:frag}))
 root.add(obj);root.userData.body=obj;obj.rotation.y=i===3?-2.42:-1.2
 if(i===7){
 let ring=new T.RingGeometry(1.14,2.32,256),p=ring.attributes.position
 for(let j=0;j<p.count;j++)ring.attributes.uv.setXY(j,(Math.hypot(p.getX(j),p.getY(j))-1.14)/1.18,.5)
 let r=new T.Mesh(ring,new T.MeshBasicMaterial({map:map('saturn_ring_alpha'),transparent:true,side:T.DoubleSide,color:0x9f927a}));r.userData.planetRing=true;r.rotation.x=1.27;root.add(r);root.rotation.z=.35}
 if(i===3||i===0||i===5||i===9){
 let glow=new T.Mesh(sphere,new T.ShaderMaterial({vertexShader:vert,uniforms:{tint:{value:color},sun:{value:+(i===0)}},fragmentShader:`varying vec3 n,v;uniform vec3 tint;uniform float sun;void main(){vec3 N=normalize(n);float a=abs(dot(N,normalize(v)));float b=sun>.5?1.:.09+.91*smoothstep(-.5,.38,dot(N,vec3(-.87,.49,.26)));gl_FragColor=vec4(tint,b*.68*pow(min(1.,a/(sun>.5?.745:.397)),sun>.5?9.:8.));}`,side:T.BackSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));glow.scale.setScalar(i===0?1.5:1.09);root.add(glow)}
 return root
}
const planets=bodies.map((b,i)=>planet(i)),moon=planet(4),group=new T.Group()
const hemi=new T.HemisphereLight(0xe8f4ff,0x727383,1.7);scene.add(group,hemi);let light=new T.DirectionalLight(0xfff7e8,3.5);light.position.set(-4,5,3);scene.add(light)
function galaxy(i){
 let p=[],c=[],rand=()=>Math.random()-.5
 for(let j=0;j<75000;j++){let r=Math.random()**1.4*1.6,a=j%galaxies[i][2]*tau/galaxies[i][2]+r*(i===1?2:4)+rand()*(.55+.34/(r+.025))+(Math.random()<.32?rand()*6.28:0),z=Math.pow(Math.random(),3)*rand()*(.1+.42*Math.exp(-r*5));p.push(r*Math.sin(a),z,r*Math.cos(a));let b=.15+Math.random()**3*.8;c.push(b*(1.15-.48*r),b*.87,b*(.53+.72*r))}
 let g=points(p,c,.008);g.rotation.x=[.66,.31,1.1,.78][i];g.rotation.z=.25;return g
}
const gal=galaxies.map((_,i)=>galaxy(i)),orbits=new T.Group(),tracks=[],craft={},ground=makeMoon()
let sea=new T.Mesh(new T.PlaneGeometry(16,16),new T.MeshStandardMaterial({color:0x095380}));sea.rotation.x=-Math.PI/2;sea.position.y=-.54
bodies.forEach((b,i)=>{if(i===4||!i)return;let radius=.54+i*.36,pts=Array.from({length:240},(_,j)=>new T.Vector3(Math.cos(j*tau/240)*radius,0,Math.sin(j*tau/240)*radius));orbits.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x6485a1,transparent:true,opacity:.45})));tracks.push([i,radius])})
const auTracks=new T.Group()
 for(const [i] of tracks){
 const pts=Array.from({length:200},(_,k)=>new T.Vector3(...position(i,0,k*tau/200)))
 auTracks.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x506681,transparent:true,opacity:.52})))
 }
let w,h,small,prev='',last=null,clock=0,home=4,labels=[],cursor=new T.Vector2(),ray=new T.Raycaster(),click
function resize(){w=Math.max(1,el.clientWidth);h=Math.max(1,el.clientHeight);small=w<740;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();prev=''}
new ResizeObserver(resize).observe(el);resize()
function reset(){cam.position.set(0,0,home);if(state.mode==='System')cam.position.set(0,home*.79,home*.61);control.target.set(0,0,0);control.update()}
function tag(o,i){let b=document.createElement('button');b.className='tag';b.textContent=bodies[i][0];b.onclick=()=>update({mode:'Explore',id:i});el.append(b);labels.push([o,b])}
let special,driveScene,moonwalk,ship,k,from,to,mars,landing=false,fx=effects(el,cam),activeFx
const snapshot=capture(state,el,renderer.domElement)
state.backend=renderer.isWebGLRenderer?'WebGL 2':'Compatibility'
input(state,renderer.domElement)
control.addEventListener('start',()=>{if(landing)update({cinema:false})})

const figures=[];let previewShip
let mounted,spin=0,platform,previousQuality
function setup(){
 cam.zoom=1;cam.fov=38;cam.near=.01;cam.far=2000;cam.up.set(0,1,0);cam.clearViewOffset();cam.updateProjectionMatrix()
 light.position.set(-4,5,3);hemi.color.setHex(0xe8f4ff);hemi.groundColor.setHex(0x727383)
 const fxCanvas=el.querySelector('canvas.fx');if(fxCanvas)fxCanvas.style.visibility=state.game||state.mode==='Play'?'hidden':'visible'

 let {mode,id,mi,step,gi}=state
 landing=mode==='Missions'&&mi===0&&step>=arrival
 driveScene=landing&&state.driving
 control.enabled=!driveScene;control.maxPolarAngle=Math.PI
 hemi.intensity=1.7;light.intensity=3.5;light.color.setHex(0xfff7e8);cam.userData.env=null
 k='';special=null;moonwalk=false
 if(landing&&step>=arrival+6){control.maxPolarAngle=1.53}

 stars.visible=sky.visible=false;scene.background=null;scene.fog=null;activeFx=null
 light.target.position.set(0,0,0);if(renderer.shadowMap){renderer.shadowMap.enabled=landing||mode==="Missions";light.castShadow=renderer.shadowMap.enabled;light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.00045;light.shadow.normalBias=.014;light.position.set(-8,12,7);light.shadow.camera.left=-8;light.shadow.camera.right=8;light.shadow.camera.top=8;light.shadow.camera.bottom=-8;light.shadow.camera.updateProjectionMatrix();scene.add(light.target)}
 group.clear();labels.forEach(([,b])=>b.remove());labels=[];ship=null
 for(let o of [...planets,moon,...gal]){if(planets.includes(o))o.rotation.z=o===planets[7]?.35:0;o.visible=true;o.scale.setScalar(1);o.position.set(0,0,0)}
 if(state.game){
 control.enabled=false;group.add(state.game.root);scene.add(light.target)
 if(renderer.shadowMap){renderer.shadowMap.enabled=true;light.castShadow=true}
 if(state.game.worlds){state.game.worlds(planets,stars,group)}
 if(state.game.planet===3){stars.visible=true;let earth=planets[3];earth.position.set(-30,-90,-108);earth.scale.setScalar(89);if(state.game.space){earth.position.set(-48,-124,-135);earth.scale.setScalar(133)};group.add(earth)}
 return
 }
 if(mode==='Play'){
 stars.visible=true;control.enabled=false
 const globe=planets[state.focus]
 group.add(globe)
 if(state.slot===1){
 previewShip??=expeditionShip()
 group.add(previewShip.root)
 light.position.set(-4,7,4);hemi.intensity=1.23
 }else if(state.slot<=3){
 const preview=figures[state.slot===2?0:state.slot]??=explorer(new T.Group(),state.slot===3)
 group.add(preview.p);light.position.set(-3,6,4);hemi.intensity=1.18
 }
 const ratio=small?Math.min(.63,.49*w/h):Math.min(.745,.54*w/h)
 let z=Math.sqrt(1+(1/Math.tan(19*Math.PI/180)/ratio)**2)
 cam.position.set(0,0,z*(state.focus===7?1.36:1));cam.lookAt(0,0,0)
 cam.setViewOffset(w,h,-w*(small?.17:.195),h*(small?.17:.048),w,h)
 return
 }
 let dx=small?0:-.105,dy=small?.12:.035
 home=Math.sqrt(1+(1/Math.tan(19*Math.PI/180)/Math.min(.655,(small?.83:.49)*w/h))**2)
 if(landing){
 mars??=buildMars();group.add(mars.root);scene.background=mars.skyTex;home=14
 frameView(cam,w,h)
 control.maxDistance=step>=arrival+6?24:125;control.minDistance=step>=arrival+7?4:2
 return
 }
 if(mode==='Explore'){
 group.add(planets[id]);if(id===7)home*=1.66
 if(id===3){moon.position.set(small?.94:1.55,small?1.02:.67,-.79);moon.scale.setScalar(.138);group.add(moon);tag(moon,4)}
 }else if(mode==='System'){
 dx=0;dy=.035;home=(state.scaleAU?(state.scaleAU===1?6.8:158):14.2)*Math.max(1,h/w);group.add(state.scaleAU?auTracks:orbits);for(let i of [0,...tracks.map(x=>x[0])]){let o=planets[i];group.add(o);o.scale.setScalar([.36,.055,.084,.09,0,.07,.202,.15,.12,.11,.047][i]);if(state.scaleAU)o.scale.setScalar((state.scaleAU===1?.021:.38)*(i===0?1.6:i>5?1:.63));tag(o,i)}
 }else if(mode==='Galaxies'){home=Math.max(5.5,(small?11:8)*h/w);group.add(gal[gi])}
 else{
 let m=missions[mi],code=m.codes[step];k=code[0];from=+code[1];to=code[2]===undefined?from:+code[2]
 if(k==='R'||k==='L'||k==='B'||k==='E'||k==='O'||k==='X'||k==='T'||k==='U'){
 let cacheKey=mi+k
 special=craft[cacheKey]??=(k==='L'||k==='R'?lunarTransfer(planet,vehicle(m.name.startsWith('Apollo')?'c':'i',m),k==='R'):k==='B'?launch(m):k==='E'?eva():k==='U'?cruise():route(m,k,planet,mi===0?cruise().root:vehicle(m.name.startsWith('Apollo')?'c':m.name.includes('Voyager')?'d':'i',m)))
 group.add(special.root)
 if(k==='E'){group.add(ground);moonwalk=true}
 if(k==='B'){if(mi===0&&step===0){platform??=pad();group.add(platform.root)}group.add(planets[3]);planets[3].position.set(0,-11,-5);planets[3].scale.setScalar(8)}
 if(k==='U'){group.add(planets[5]);planets[5].position.set(-3,-1,-5);planets[5].scale.setScalar(3.6)}
 if(k==='L'||k==='R'){tag(special.earth,3);tag(special.moon,4)}
 if(k==='O'||k==='T'||k==='X'){
 tag(special.earth,3);if(k==='T')tag(special.mars,5)
 }
 home=(k==='U'?6:k==='B'?(mi===0?10.7:8):k==='E'?10.6:9.4)*Math.max(1,(small?.99:1.24)*h/w)
 cam.setViewOffset(w,h,small?0:-w*.114,h*(small?.13:.045),w,h)
 control.maxDistance=home*3;control.minDistance=moonwalk?3:1.7;reset()
 if(moonwalk){control.maxPolarAngle=1.53;control.maxDistance=16;control.target.set(0,.23,1);cam.position.set(.1,1.72,home);control.update()}
 return
 }

 home=Math.max(4,(small?5.4:4.5)*h/w);dx=small?0:-.12;dy=small?.07:.065
 ship=craft[mi+k]??=(mi===2&&'lsv'.includes(k)?vikram(k==='v'):vehicle(k,m));group.add(ship);ship.scale.setScalar(k==='d'?.4:k==='r'?.36:k==='w'?.32:.49)
 if('sva'.includes(k)){group.add(ground);cam.position.y=1}
 else if(k==='w')group.add(sea)
 else {group.add(planets[from]);if(to!==from)group.add(planets[to])}
 }
 cam.setViewOffset(w,h,w*dx,h*dy,w,h);control.maxDistance=home*4;control.minDistance=mode==='Explore'?1.06:.32;reset()
 if(ship&&'sva'.includes(k)){control.maxPolarAngle=1.52;control.minDistance=1.8;control.maxDistance=9;cam.position.set(1.1,1.15,home*(k==="v"?1.42:1.12));control.update()}
}
state.rewind=()=>{clock=0};state.reset=()=>landing?update({cinema:true}):reset();state.zoom=f=>{if(landing)update({cinema:false});cam.position.sub(control.target).multiplyScalar(f).add(control.target);control.update()}
renderer.domElement.onpointerdown=e=>click=[e.clientX,e.clientY]
renderer.domElement.onpointerup=e=>{if(!click||Math.hypot(e.clientX-click[0],e.clientY-click[1])>6)return;cursor.set(e.clientX/w*2-1,1-e.clientY/h*2);ray.setFromCamera(cursor,cam);let hit=ray.intersectObjects(labels.map(([o])=>o.userData.body))[0];if(hit)labels.find(([o])=>o===hit.object.parent)?.[1].click()}
let stopped=false
function stop(e){
 if(stopped)return
 stopped=true
 control.dispose()
 onError(e)
}
canvas.addEventListener('webglcontextlost',()=>stop(new Error('Graphics context lost')))
function frame(now){
 if(stopped)return
 try{renderFrame(now)}catch(e){stop(e)}
}
let pausedUntil=0,lastMenu=null
let baseRatio=1,appliedRatio=1,governor,shadowTime=0
function tuneFlight(s,dt,now){
 const g=s.game
 const active=g?g.free?!g.package:['fly','rotor','command','frontier','pilot'].includes(g.program):s.mode==='Missions'&&s.play&&!s.driving
 const policy=renderPolicy(s.quality,s.graphicsMode)
 if(g?.free)g.detailRange=policy.range
 let target=baseRatio
 if(active&&policy.floor<1){
 governor??=flightResolution()
 const factor=governor(g?.paused||g?.menu?0:Math.min(dt,.25))
 target=renderRatio(baseRatio,policy,factor)
 }else governor=null
 if(appliedRatio!==target){
 appliedRatio=target;renderer.setPixelRatio(target)
 if(!renderer.isWebGLRenderer)renderer.setSize(w,h)
 }
 if(renderer.shadowMap){
 renderer.shadowMap.autoUpdate=!active
 if(active&&(now-shadowTime>=policy.shadowMs||dt===0)){renderer.shadowMap.needsUpdate=true;shadowTime=now}
 }
}
function renderFrame(now){
 if(state.Lab||state.newList||state.game?.caveLab||state.game?.menu==='activities'){last=now;requestAnimationFrame(frame);return}
 let dt=frameSeconds(now,last);last=now
 let s=state,code=missions[s.mi].codes[s.step],key=[s.mode,s.id,s.gi,s.mi,code==='E'?'E':s.step,s.driving].join()
 if(mounted!==s.game){mounted?.dispose?.();mounted=s.game;governor=null;shadowTime=-Infinity;prev=''}
 const quality=s.quality||'High'
 key+=','+s.slot+','+quality+','+s.scaleAU
 if(key!==prev){
 if(quality!==previousQuality){
 previousQuality=quality
 renderer.setPixelRatio(appliedRatio=baseRatio=Math.min(quality==='Cinematic'?Math.max(1.5,devicePixelRatio):devicePixelRatio,({Low:.68,Medium:1,High:1.5,Ultra:2.25,Cinematic:2.75})[quality]))
 renderer.setSize(w,h)
 }
 setup();prev=key
 }
 tuneFlight(s,dt,now)
 if(s.game){
 // Preserve keyboard and pointer latency when rendering paused scenes on the CPU.
 const still=(!renderer.isWebGLRenderer||["activities","flight","supply"].includes(s.game.menu))&&s.game.free&&!s.game.package&&s.game.menu
 if(still&&lastMenu===still&&now<pausedUntil){requestAnimationFrame(frame);return}
 lastMenu=still;pausedUntil=now+950
 s.game.update(s.game.substeps?dt:Math.min(dt,.12),cam,scene,light,hemi,renderer.domElement)
 renderer.render(scene,cam);snapshot();requestAnimationFrame(frame);return
 }
 if(s.mode==='Play'){
 spin+=dt*.028;let globe=planets[s.focus]
 globe.userData.body.rotation.y=spin+(s.focus===3?-2.42:-1.38)+s.slot*.74
 globe.rotation.z=s.focus===7?.35:-.16
 stars.rotation.z=spin*.025
 if(s.slot===1){
 const r=previewShip.root
 previewShip.update({phase:'cruise',p:1,t:spin*36,throttle:0})
 r.scale.setScalar(small?Math.min(.072,.095*w/h):Math.min(.114,.078*w/h))
 r.position.set(small?-.04:-.03,small?.055:.03,cam.position.z-1.52)
 r.rotation.set(.54+.08*Math.sin(spin*9),-.21+.17*Math.sin(spin*5),.55,'ZXY')
 }else if(s.slot<=3){
 const model=figures[s.slot===2?0:s.slot],z=cam.position.z-1.43
 const scale=small?Math.min(.32,w/h*.62):s.slot===0?.512:.47
 model.p.position.set(small?-.01:-.04,-scale*1.27+Math.sin(spin*24)*.012,z)
 model.p.rotation.set(-.05,Math.PI-.54+.12*Math.sin(spin*13),s.slot===3?-.37:.045,'YXZ')
 model.p.scale.setScalar(scale)
 model.animate(spin*38,0,0)
 }
 renderer.render(scene,cam);snapshot();requestAnimationFrame(frame);return
 }
 if(s.play){clock+=dt*s.speed/240;s.time+=dt*s.speed/240
 if(ship||landing||special){s.progress+=dt*s.speed/(landing?7:8);if(s.progress>=1){if(s.step+1<missions[s.mi].steps.length){update({step:s.step+1,progress:0});requestAnimationFrame(frame);return}else update({play:false,progress:1})}}}
 for(let [i,o] of planets.entries()){let mesh=o.userData.body;mesh.rotation.y=(i===3?-2.42:-1.2)+clock*tau/bodies[i][4];mesh.material.uniforms.t.value=clock*.025}
 if(s.mode==='System'){s.marsRange=marsRange(s.time)}
 if(s.mode==='System')for(let [i,r] of tracks){
 if(s.scaleAU){planets[i].position.set(...position(i,s.time));continue}
 let a=i*2.36+clock*tau/[1,88,225,365,27,687,4333,10759,30687,60190,90560][i];planets[i].position.set(Math.cos(a)*r,0,Math.sin(a)*r)}
 if(s.mode==='Galaxies')gal[s.gi].rotation.y=clock*2
 if(special){
 const m=missions[s.mi],q=s.progress
 if(k==="B"){special.animate(s.step,q);if(s.mi===0&&s.step===0){planets[3].position.set(0,-35-7*q,-13);planets[3].scale.setScalar(34);platform.update(q,scene,planets[3]);const flight=Math.max(0,(q-.33)/.67);special.root.rotation.z=-.39*(flight**2);special.root.rotation.y=.35+.17*flight;special.root.position.y=.24*flight}}
 else if(k==='E')special.animate(s.step-m.codes.indexOf('E')+q)
 else special.animate(q)
 }
 if(ship){
 let q=s.progress,p=planets[from],d=planets[to]
 ship.position.set(0,0,0);ship.rotation.y='svla'.includes(k)?-.18:q*.8-.37
 if(k==='r'){ship.position.y=q*.34-.17;p.scale.setScalar(5);p.position.set(0,-5.34-q*1.35,-2)}
 else if('sva'.includes(k)){ship.position.y=k==='a'?q*1.4:0;if(k==='v'){
 let r=ship.getObjectByName('rover');if(s.mi===2){let f=Math.min(1,q*1.6);r.position.set(0,-.21-.49*f,.87+q*2.5);r.rotation.x=f<1?.31:0}else r.position.set(.8+q*1.6,-.72,1.38)
 }}
 else if(k==='w'){ship.position.y=(1-Math.min(1,q*1.2))*.89-.53;ship.children.slice(3).forEach(o=>o.scale.setScalar(.07+.93*Math.min(1,q*6)))}
 else if(k==='l'){p.scale.setScalar(5);p.position.set(0,-6.36+q*.84,-.42);ship.position.y=.46-q*.5}
 else if(k==='p'){p.scale.setScalar(4);p.position.set(0,-5.4+q,-2);ship.rotation.z=-.65}
 else if(to!==from){p.position.set(-1.4-q*10,0,-2-13*q);d.position.set(1.4+(1-q)*10,0,-2-13*(1-q));p.visible=q<.48;d.visible=q>.52}
 else {p.position.set(-1.4+q*.75,-.32,-2.7);p.scale.setScalar(k==='d'&&from===0?.055:2.05);ship.position.x=(k==='d'?.14:.28)+.21*Math.sin(q*Math.PI);ship.position.y=.3*Math.cos(q*Math.PI)}
 }
 if(driveScene){
 s.drive.ambient=forecast(s.weather).air;s.drive.airborne=s.weather.dust/100;s.drive.wind=s.weather.wind
 mars.run(s.drive,dt,cam,small)
 scene.fog??=new T.FogExp2(0xdba379,.016)
 light.target.position.set(s.drive.x,0,s.drive.z);light.position.set(s.drive.x-8,12,s.drive.z+7)
 }else if(landing){
 let p=s.step-arrival+s.progress
 activeFx=mars.pose(p,cam,control,small,s.cinema)
 light.target.position.set(0,activeFx.rover.position.y,0);light.position.set(-8,12+activeFx.rover.position.y,7);if(p>=6.85)scene.fog=new T.FogExp2(0xe0a67c,.022)
 else scene.fog=null
 }
 if(!driveScene&&(!landing||!s.cinema))control.update()
 if(landing&&!driveScene&&s.step>=arrival+6&&activeFx.ground.visible){
 cam.position.y=Math.max(cam.position.y,activeFx.ground.position.y+1.15)
 cam.lookAt(control.target)
 }
 if(moonwalk||ship&&'sva'.includes(k)){cam.position.y=Math.max(cam.position.y,.15);cam.lookAt(control.target)}
 const phase=s.step-arrival+s.progress
 if(landing&&(driveScene||phase>=6.85)){
 const climate=forecast(s.weather),{sun,daylight:d,opacity:o}=climate
 mars.environment(cam,climate,driveScene?10:phase)
 cam.userData.env={sun,power:.16+d*(.84-.36*o)}
 light.position.copy(light.target.position).addScaledVector(sun,18)
 light.intensity=4.1*d*(1-o*.92)*T.MathUtils.smoothstep(sun.y,-.02,.28)
 hemi.intensity=.105+d*(1.16+.49*o)
 light.color.setHex(sun.y<.22?0xffbb89:0xfff3dc)
 scene.fog.color.setHex(0x171825).lerp(new T.Color(0xffd3aa).lerp(new T.Color(0xb86f47),o),d)
 scene.fog.density=.014+.122*o**2+.00032*climate.wind
 }else if(moonwalk||ship&&'sva'.includes(k)){
 hemi.intensity=.23;light.intensity=5.5;light.position.set(-13,5,4)
 cam.userData.env={sun:light.position.clone().normalize(),lunar:true,power:1}
 }
 sky.position.copy(cam.position);renderer.render(scene,cam)
 fx(s.step+s.progress-(landing?arrival:0),activeFx,ship,k,dt,s,k==="B"&&s.mi===0&&s.step===0&&s.progress>.307?special.motors:null)
 snapshot()
 for(let [o,b] of labels){let v=o.position.clone().project(cam);b.style.display=s.labels&&v.z<1&&v.z>0&&Math.abs(v.x)<.93&&Math.abs(v.y)<.84&&!(s.mode==='System'&&s.scaleAU===2&&[1,2,3,5].includes(planets.indexOf(o)))?'block':'none';b.style.left=(v.x+1)*w/2+'px';b.style.top=(1-v.y)*h/2+Math.min(44,14+o.scale.x*h/cam.position.distanceTo(o.position)*1.45)+'px'}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}
