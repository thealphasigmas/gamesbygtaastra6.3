import {interior} from './room.js'
import {guides} from './dimensions.js'
import {bindClock} from './clock.js'
import {finish} from './finish.js'
import {software} from './software'
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {build as w} from './watch'
import {build as t} from './tech'
import {build as h} from './home'
import {build as f} from './wear'
import {products,colors} from './data'
import {build as tower} from './pc'
import {build as luxe} from './luxe'
const rigs={
 pc:[[3.25,1.7,6],.86,0xd5efff,0xc79bff,.25],
 shades:[[1.6,1.5,6],.99,0xffe7c4,0xddecff,1.6],
 scent:[[1,.75,6],1.03,0xffe2bf,0xffedd7,.75],
 watch:[[-1,1,6],.92,0xffedce,0xd6e7ff,.65],
 ring:[[1,1.2,6],1.12,0xffdee3,0xecf6ff,-.45],
 desk:[[2.5,2.2,6],.63,0xa9baff,0xd386ff,.8],
 keyboard:[[1.6,5,4],.92,0xe6eaff,0xffd8b7,-1],
 kitchen:[[3,2.3,6],1,0xfff0df,0xb9d4ff,-.85],
 sofa:[[2.4,1.9,6],.95,0xffe8c8,0xfff5ee,.15],
 case:[[2,1,6],1,0xffeaff,0x9bc8ff,.4],
 shoe:[[1,1.5,6],1,0xffebd8,0xfcf5ef,1.25]
}
export function release(obj){
 const items=new Set()
 obj?.traverse(o=>{if(o.isInstancedMesh)o.dispose()
 if(o.geometry)items.add(o.geometry)
 for(const m of [o.material].flat())if(m){items.add(m);for(const v of Object.values(m))if(v?.isTexture)items.add(v)}})
 items.forEach(x=>{if(x.isTexture)x.image?.close?.();x.dispose()})
}
export function viewer(el,id,tryOn=false){
 const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
 const renderer=context?new T.WebGLRenderer({canvas,context,antialias:true,alpha:true,preserveDrawingBuffer:true}):software()
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 el.appendChild(renderer.domElement);const guide=guides(el,T,id)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.01,100),ctrl=new OrbitControls(camera,renderer.domElement)
 const [defaultAngle,intensity,warm,cool,rotation]=rigs[id]
 const angle=tryOn&&id!=='sofa'?[0,0,6]:defaultAngle
 let fans=[],tick,prevTick=-Infinity,paused=false
 let obj,frame,dirty=true,box,dead=false,envMap,base,usingBase=false,latest
 const defaults=products.find(p=>p.id===id).defaults.map(k=>'#'+colors[k])
 const isDefault=c=>id==="watch"?c.style===2&&c.style2===2&&c.body==="#a9adb1"&&c.accent==="#123e35"&&c.trim==="#d8af6c":!c.text&&!c.style&&!c.style2&&[c.body,c.accent,c.trim].every((x,i)=>x===defaults[i])
 if(context){
 const room=new RoomEnvironment(), pm=new T.PMREMGenerator(renderer)
 envMap=pm.fromScene(room,.035);scene.environment=envMap.texture;room.dispose();pm.dispose()
 scene.environmentRotation.y=rotation;scene.environmentIntensity=intensity
 new HDRLoader().load('./studio.hdr',tex=>{
 if(dead){tex.dispose();return}
 tex.mapping=T.EquirectangularReflectionMapping;envMap.dispose();envMap=tex;scene.environment=tex;dirty=true
 },undefined,()=>{})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 if(!tryOn)new GLTFLoader().load('./models/'+id+'.glb?v=tex2',g=>{
 if(dead){release(g.scene);return}
 base=g.scene
 if(latest&&isDefault(latest))show(base)
 },undefined,()=>{})
 }
 const key=new T.DirectionalLight(warm,1.65*intensity),rim=new T.DirectionalLight(cool,2.15*intensity)
 key.position.set(-4,6,4);rim.position.set(3,3,-4)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-2.8,right:2.8,bottom:-2.8,top:2.8,near:.1,far:14})
 key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.004;key.shadow.bias=-.00018;key.shadow.radius=3
 scene.add(key,rim,new T.HemisphereLight(0xfffbef,0xb59b87,.45*intensity))
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
 ctrl.enablePan=false;ctrl.dampingFactor=.22;ctrl.enableDamping=true;ctrl.autoRotateSpeed=3
 camera.position.set(...angle).setLength(6);ctrl.update();ctrl.saveState()
 ctrl.minDistance=2;ctrl.maxDistance=14
 const room=id==='kitchen'?interior(()=>dirty=true):null
 let mode=room?'Room':'Kitchen only'
 if(room)scene.add(room)
 const eye=new T.Vector3()
 function view(value){
 mode=value;ctrl.autoRotate=false;ctrl.reset()
 if(mode==='Room')camera.position.set(1.85,1.12,8.7).setLength(4.15)
 if(mode==='Top view')camera.position.set(0,4.5,.001)
 ctrl.minDistance=mode==='Kitchen only'?2:3.3
 ctrl.maxPolarAngle=mode==='Kitchen only'?Math.PI:Math.PI*.55
 ctrl.enableRotate=mode!=='Top view'
 camera.fov=mode==='Kitchen only'?30:45
 ctrl.update();fit()
 }
 function fit(){
 const a=el.clientWidth,b=el.clientHeight;if(!a||!b)return
 renderer.setSize(a,b);camera.aspect=a/b;camera.updateProjectionMatrix()
 if(obj){const k=({pc:.88,shades:.76,desk:.82,kitchen:.83,sofa:.9,keyboard:.9}[id]||1)*Math.min((id==='watch'?2.27:2.44)/box.y,2.48*camera.aspect/box.x,3.2/box.z)
 if(room)room.visible=mode!=='Kitchen only'
 if(room?.visible){
 const plan=mode==='Top view',s=plan?Math.min(.365,.36*camera.aspect):Math.min(.49,.431*camera.aspect)
 room.scale.setScalar(s);room.position.set(0,-1.48*s,-(plan?2.45:1.3)*s)
 obj.scale.setScalar(s);obj.position.set(0,box.y/2,box.z/2-.491).sub(box.center).multiplyScalar(s).add(room.position)
 }else{obj.scale.setScalar(k);obj.position.copy(box.center).multiplyScalar(-k)}}
 if(context)renderer.shadowMap.needsUpdate=true
 dirty=true}
 const ob=new ResizeObserver(fit);ob.observe(el)
 function clear(){if(!obj)return;scene.remove(obj);if(!usingBase)release(obj)}
 function show(model){
 clear();usingBase=model===base;obj=new T.Group();obj.add(model)
 fans=[];if(id==='pc')model.traverse(o=>{if(o.name?.startsWith('Fan'))fans.push(o)})
 if(id==='watch'){tick=bindClock(model,T);tick(Date.now())}
 if(tryOn&&id==='watch')model.rotation.set(0,0,0)
 if(tryOn&&id==='ring')model.rotation.set(Math.PI/2,0,0)
 obj.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true
 for(let m of [o.material].flat())if(m?.map)m.map.anisotropy=4})
 const bounds=new T.Box3().setFromObject(obj,true)
 box=bounds.getSize(new T.Vector3());box.center=bounds.getCenter(new T.Vector3());scene.add(obj);fit()
 }
 let last=performance.now()
 function loop(now){frame=requestAnimationFrame(loop);const dt=Math.min(.12,(now-last)/1000);last=now
 if(paused||document.hidden)return
 if(fans.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&now-prevTick>(context?33:145)){fans.forEach(o=>o.rotation.z=now*.0017);prevTick=now;dirty=true}
 if(tick&&now-prevTick>=(context?80:490)){tick(Date.now());prevTick=now;dirty=true}
 if(ctrl.update(dt)||dirty){if(room?.visible)room.userData.cut(eye.copy(camera.position).sub(room.position).divideScalar(room.scale.x),latest?.style,mode==='Top view')
 renderer.render(scene,camera);guide.draw(obj,camera,box);dirty=false}}
 ctrl.addEventListener('change',()=>dirty=true);view(mode);frame=requestAnimationFrame(loop)
 return {view,measure(state){guide.set(state);dirty=true},update(c){guide.config(c);latest=c;show(base&&isDefault(c)?base:finish(({pc:tower,shades:luxe,scent:luxe,watch:w,ring:w,keyboard:t,desk:t,kitchen:h,sofa:h,case:f,shoe:f})[id](T,id,c),id))},
 pause(v){paused=v;dirty=true},spin(v){ctrl.autoRotate=v},zoom(d){camera.position.setLength(T.MathUtils.clamp(camera.position.length()*d,2,14));dirty=true},
 reset(){view(mode)},dispose(){dead=true;guide.remove();cancelAnimationFrame(frame);clear();release(room);release(base);ob.disconnect();ctrl.dispose();envMap?.dispose();key.shadow.dispose();renderer.dispose();renderer.forceContextLoss?.();renderer.domElement.remove()}}
}
