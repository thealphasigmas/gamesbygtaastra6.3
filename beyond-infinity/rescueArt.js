import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {consolidate} from './evaBatch.js'
import {rubble,soil,stone} from './terrain.js'
import {target,debris} from './rescueLogic.js'
const white=0xeae6db,ivory=0xc6c3b9,carbon=0x21262e,metal=0x78828c,amber=0xf26724,gold=0xc59346,navy=0x182f56
const {sin,cos,PI,hypot}=Math,V=T.Vector3
function group(parent,x=0,y=0,z=0){const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
function mesh(parent,geo,c,x,y,z){
 const mat=c.isMaterial?c:new T.MeshStandardMaterial({color:c,metalness:c===metal||c===gold?.6:.14,roughness:c===metal?.29:.64})
 const o=new T.Mesh(geo,mat);parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o
}
const box=(p,c,x,y,z,w,h,d,b)=>mesh(p,b?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d),c,x,y,z)
const tube=(p,c,x,y,z,r,h,top=r,n=20)=>mesh(p,new T.CylinderGeometry(top,r,h,n),c,x,y,z)
function ball(p,c,x,y,z,a,b=a,d=a){const o=mesh(p,new T.SphereGeometry(1,22,15),c,x,y,z);o.scale.set(a,b,d);return o}
function wire(p,c,r,...points){
 let path=new T.CatmullRomCurve3(points.map(t=>new V(...t)))
 return mesh(p,new T.TubeGeometry(path,Math.max(4,points.length*3),r,6),c,0,0,0)
}
const lamp=(color=0x8cffff)=>new T.MeshBasicMaterial({color})
function paint(fn,w=512,h=256){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
}
function tag(p,x,y,z,w,name,bg='#202832',fg='#ffffff'){
 const mat=paint(c=>{c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle=fg;c.textAlign='center';c.font='bold 90px Arial';c.fillText(name,256,96,466)},512,128)
 return mesh(p,new T.PlaneGeometry(w,w*.25),mat,x,y,z)
}
export {explorer,gloves} from './pressureSuit.js'
import {finish} from './pressureSuit.js'
function panels(p,w,h){
 const width=h>w?256:512,height=h>w?1024:320,cols=h>w?8:16,rows=h>w?32:10
 const mat=paint((c,W,H)=>{
 const glass=c.createLinearGradient(0,0,W,H)
 for(const [v,color] of [[0,'#101923'],[.25,'#19365a'],[.57,'#365478'],[.73,'#223a5b'],[1,'#101c33']])glass.addColorStop(v,color)
 c.fillStyle=glass;c.fillRect(0,0,W,H)
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 const x=i*32,y=j*32
 c.fillStyle=i%4===0?'#c0a175':'#8393a4';c.fillRect(x,y,1,32)
 c.fillStyle=j%8===0?'#caba92':'#070f18';c.fillRect(x,y,32,1)
 c.fillStyle='rgba(0,5,18,'+(.135+.117*sin(i*73+j*197))+')';c.fillRect(x+1,y+1,31,31)
 c.fillStyle='#d1e4f059'
 for(let k=0;k<3;k++)c.fillRect(x+6+10*k,y,1,32)
 c.fillStyle='#f7e4c415'
 for(let k=1;k<8;k++)c.fillRect(x+1,y+k*4,30,1)
 }
 },width,height)
 box(p,metal,0,0,0,w+.09,h+.09,.088)
 for(let s of [-1,1]){
 mesh(p,new T.PlaneGeometry(w,h),mat,0,0,.05*s)
 box(p,carbon,s*(w*.5+.042),0,0,.048,h,.142)
 }
 box(p,ivory,0,0,0,.076,h,.12)
 for(let i=0;i<rows;i+=8)box(p,metal,0,h*(i/rows-.5),0,w,.067,.15)
}
function moduleBody(p,l,r,plate){
 let m=group(p);m.rotation.x=PI/2
 const mat=plate.clone()
 mat.map=plate.map.clone();mat.map.repeat.set(5,2);mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping
 mat.bumpMap=mat.map
 tube(m,mat,0,0,0,r,l,r,36)
 for(let s of [-1,1]){
 for(let i=0;i<4;i++)tube(m,[carbon,metal,0xac6236,metal][i],0,s*(l*.5-i*.14),0,r*1.02,.086,r*1.02,36)
 tube(m,plate,0,s*(l*.5+.19),0,s>0?r:r*.65,.4,s>0?r*.65:r,36)
 tube(m,carbon,0,s*(l*.5+.42),0,r*.58,.11)
 tube(m,metal,0,s*(l*.5+.49),0,r*.49,.05)
 tube(m,plate,0,s*(l*.5+.53),0,r*.457,.052)
 tube(m,carbon,0,s*(l*.5+.574),0,r*.24,.048)
 tube(m,navy,0,s*(l*.5+.606),0,r*.199,.03)
 for(let j=0;j<12;j++){
 const a=j*PI/6
 tube(m,carbon,r*.523*sin(a),s*(l*.5+.477),r*.523*cos(a),r*.022,.036,r*.022,6)
 }
 }
 for(let i=0;i<14;i++){
 let a=i*PI/7
 tube(m,i%3?ivory:metal,r*cos(a),0,r*sin(a),.026,l-.12,.026,6)
 if(i%2===0){
 const rail=group(m,r*cos(a),0,r*sin(a));rail.rotation.y=-a
 box(rail,metal,.066,0,0,.045,l*.55,.034)
 for(let j of [-1,1])box(rail,metal,.042,l*.27*j,0,.092,.05,.04)
 }
 }
}
function glazing(){
 return paint((c,w,h)=>{
 const grad=c.createLinearGradient(0,0,0,h)
 for(const [v,shade] of [[0,'#131d24'],[.41,'#3b4e56'],[.54,'#cbc093'],[.56,'#68422e'],[1,'#0d1822']])grad.addColorStop(v,shade)
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let x=0;x<w;x++){c.fillStyle='#13202b77';c.fillRect(x,72-4*sin(x*.08)-2*cos(x*.24)-8*cos(.019*x),1,62)}
 for(let x=0;x<w;x+=32){c.fillStyle='#ffffff15';c.fillRect(x,16,2,98)}
 c.strokeStyle='#101821';c.lineWidth=13;c.strokeRect(0,0,w,h)
 },512,128)
}
function roverParts(crawler,cell,plate,window){
 const wheelMat=paint((c,w,h)=>{
 c.fillStyle='#312925';c.fillRect(0,0,w,h)
 for(let i=0;i<24;i++){
 c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+10,h/2);c.lineTo(i*32,h)
 c.lineWidth=14;c.strokeStyle='#574436';c.stroke();c.lineWidth=4;c.strokeStyle='#89735e';c.stroke()
 }
 },768,128)
 const rubber=new T.MeshStandardMaterial({map:wheelMat.map,roughness:.99})
 box(crawler,carbon,0,.66,0,2.86,.24,1.66,.052)
 box(crawler,plate,0,.96,0,2.73,.66,1.55,.12)
 box(crawler,plate,-.7,1.48,0,1.24,.92,1.52,.14)
 box(crawler,carbon,-.72,1.56,0,1.28,.46,1.58,.07)
 box(crawler,metal,.655,1.21,0,1.21,.17,1.51)
 box(crawler,carbon,.655,1.31,0,.986,.05,1.34)
 for(const s of [-1,1]){
 const z=s*.813
 mesh(crawler,new T.PlaneGeometry(1.136,.386),window,-.73,1.56,z)
 box(crawler,carbon,-.835,1.56,z,.049,.432,.046)
 box(crawler,metal,-.075,1.34,s*.7,.082,.923,.144)
 box(crawler,carbon,.615,1.067,s*.782,1.19,.264,.026)
 for(let i=0;i<8;i++)box(crawler,metal,.18+i*.126,1.067,s*.8,.079,.201,.03)
 box(crawler,carbon,-1.394,.935,s*.54,.157,.244,.382)
 box(crawler,lamp(0xffdfad),-1.477,.944,s*.54,.028,.105,.242)
 wire(crawler,metal,.031,[-1.26,1.831,s*.724],[-1.125,2.037,s*.724],[-.324,2.037,s*.724],[-.194,1.826,s*.724])
 box(cell,carbon,.245*s,0,0,.067,.453,1.279)
 for(let x of [-1,0,1]){
 const axle=group(crawler,x,.428,s*.89);axle.rotation.x=s*PI/2
 tube(axle,rubber,0,0,0,.418,.343,.418,36)
 for(const [y,r,col] of [[.18,.408,carbon],[.197,.325,metal],[.212,.262,carbon],[.229,.151,plate],[.244,.083,metal]])tube(axle,col,0,y,0,r,.027,r,18)
 for(let j=0;j<7;j++){
 let a=j*PI/3.5
 tube(axle,ivory,.191*sin(a),.232,.191*cos(a),.027,.043,.027,6)
 }
 }
 }
 box(crawler,carbon,-.74,1.94,0,.363,.142,.649)
 box(crawler,metal,-.746,2.074,0,.22,.131,.343)
 ringSensor(crawler,-.75,2.08,0)
 tube(crawler,carbon,-.286,2.296,.342,.017,.796)
 tube(crawler,metal,-.286,1.959,.342,.056,.215)
 tag(crawler,-.732,1.066,.792,.781,'FIELD  03')
 tag(cell,0,0,.641,.391,'DC  28', '#14171a','#ffd49c')
}
function ringSensor(p,x,y,z){
 const g=group(p,x,y,z)
 for(let s of [-1,1]){
 tube(g,carbon,-.106,0,.097*s,.067,.109).rotation.z=PI/2
 tube(g,navy,-.166,0,.097*s,.051,.013).rotation.z=PI/2
 }
}
function dish(p){
 const g=group(p,0,2.8)
 tube(p,metal,0,1.38,0,.092,2.75)
 tube(p,carbon,0,.35,0,.68,.7,.42)
 const face=mesh(g,new T.SphereGeometry(1.6,32,12,0,2*PI,PI*.68,PI*.32),white,0,.88,0)
 face.material.side=T.DoubleSide
 for(let s of [-1,1])wire(g,metal,.028,[1.26*s,.02,0],[0,1.03,0])
 tube(g,gold,0,1,0,.124,.23)
 return g
}
export const groundHeight=(x,z)=>{let r=hypot(x,z)
 return .12*sin(x*.43)*cos(z*.33)+.036*sin(z*1.3+x*.5)+Math.max(0,r-20)*(.075+.04*sin(z*.3+x*.21)+.025*cos(z*.17-x*.15)+.009*sin(x*1.4+z))}
// Sample the actual displayed triangles. Small differences from the analytic
// elevation function otherwise put the boot tread marks inside the ground.
function bootPrints(root,g,grid){
 const count=148,segments=6
 const coords=new Float32Array(count*segments*12)
 const ids=[]
 for(let n=0;n<count*segments;n++){
 const i=n*4;ids.push(i,i+2,i+1,i,i+3,i+2)
 }
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(coords,3)
 pos.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setIndex(ids)
 const o=mesh(root,geo,new T.MeshBasicMaterial({color:0x633e2b,side:T.DoubleSide}),0,0,0)
 o.castShadow=o.receiveShadow=false;o.frustumCulled=false
 function elevation(x,z){
 const X=(x+80)*.6,Z=(z+80)*.6
 const i=Math.floor(X),j=Math.floor(Z),u=X-i,v=Z-j,k=j*97+i
 return .009+(u+v<1?grid.getZ(k)*(1-u-v)+grid.getZ(k+1)*u+grid.getZ(k+97)*v:
 grid.getZ(k+98)*(u+v-1)+grid.getZ(k+1)*(1-v)+grid.getZ(k+97)*(1-u))
 }
 let n=0,last=0
 return ()=>{
 if(g.travel<last||(!g.started&&n)){coords.fill(0);pos.needsUpdate=true;n=last=0}
 if(g.travel-last<.71)return
 last=g.travel
 const a=g.heading,c=cos(a),s=sin(a)
 let k=(n%count)*segments*4
 for(let j=0;j<segments;j++)for(let q=0;q<4;q++){
 const u=(n%2?.122:-.122)+(q===0||q===3?-.083:.083),v=j*.049-.127+(q<2?0:.028)
 const x=g.x+u*c-v*s,z=g.z+u*s+v*c
 pos.setXYZ(k++,x,elevation(x,z),z)
 }
 n++;pos.needsUpdate=true
 }
}
export function landscape(root,g){
 const geo=new T.PlaneGeometry(160,160,96,96),a=geo.attributes.position
 for(let i=0;i<a.count;i++)a.setZ(i,groundHeight(a.getX(i),-a.getY(i)))
 geo.computeVertexNormals()
 const terrain=mesh(root,geo,soil('aeolis',14),0,0,0)
 terrain.rotation.x=-PI/2;terrain.castShadow=false;terrain.userData={contact:.3,span:160}
 if(g.free){root.remove(terrain);geo.dispose();terrain.material.map.dispose();terrain.material.bumpMap?.dispose();terrain.material.dispose()}
 const step=g.free?()=>{}:bootPrints(root,g,a)
 const rocks=rubble(21),basalt=[0x975637,0xb87c59,0x764d3f].map(stone),patches=new Map()
 for(let i=0;i<(g.free?215:520);i++){
 let r=3+(g.free?16:48)*Math.abs(sin(i*17.7))**2,x=r*sin(i*8.37),z=r*cos(i*8.37),s=.025+(.18+r*.011)*sin(i*44)**8
 const sx=16*Math.round(x/16),sz=16*Math.round(z/16),id=sx+','+sz
 if(!patches.has(id))patches.set(id,group(root,sx,0,sz))
 const rock=mesh(patches.get(id),rocks[r>21&&i%3===0?(i+1)%9:i%9],basalt[i%3],x-sx,groundHeight(x,z),z-sz)
 rock.scale.set(s*1.32,s*.55,s);rock.rotation.y=i
 }
 for(const patch of patches.values())consolidate(patch)
 let [crawler,array,ice,garden,relay,hab]=g.steps.slice(0,6).map(([,,,x,,z])=>group(root,x,groundHeight(x,z),z-1.3))
 const plate=finish('alloy'),window=glazing()
 const cell=box(crawler,0xd35e19,.62,1.55,0,.84,.44,1.27,.04)
 roverParts(crawler,cell,plate,window)
 consolidate(crawler,[cell])
 const wings=group(array,0,1.95)
 for(let x of [-2.2,2.2]){tube(array,metal,x,1,0,.08,2);panels(group(wings,x),4.2,2.42)}
 for(let s of [-1,1])tube(ice,amber,s*.41,1,0,.084,2)
 const drill=group(ice,0,1.28)
 tube(drill,metal,0,0,0,.159,1.82)
 const spiral=Array.from({length:49},(_,i)=>[.18*sin(i*.67),i*.031-.8,.18*cos(i*.67)])
 wire(drill,carbon,.032,...spiral)
 consolidate(drill)
 tube(ice,carbon,0,.233,0,.732,.45);box(ice,ivory,0,2,0,1.21,.42,.54)
 const stalks=[]
 for(let i=0;i<4;i++){
 let pod=group(garden,(i-1.5)*1.12)
 tube(pod,metal,0,.61,0,.536,1.22)
 tube(pod,white,0,1.54,0,.51,.68)
 stalks.push(tube(pod,carbon,0,1.54,0,.516,.36))
 ball(pod,white,0,1.92,0,.5,.247,.5)
 }
 const antenna=dish(relay)
 for(const s of [-1,1]){
 box(ice,plate,.461*s,1.512,0,.283,.383,.591,.022)
 wire(ice,carbon,.035,[s*.413,2,.258],[s*.55,1.62,.331],[s*.6,.953,.259],[s*.318,.386,.158])
 tube(array,carbon,2.2*s,.136,0,.317,.288,.196)
 wire(array,carbon,.044,[2.2*s,1.395,.119],[2.013*s,.64,.238],[1.3*s,.298,.241],[.46*s,.316,.21])
 wire(relay,metal,.03,[s*.61,.141,0],[s*.091,1.74,0])
 }
 box(array,plate,0,.54,.29,.952,1.105,.565,.048)
 box(array,carbon,0,.661,.574,.79,.576,.038)
 tag(array,0,.834,.596,.645,'PWR  01')
 tag(ice,0,2,.28,.804,'BORE  02')
 const indicators=Array.from({length:5},(_,i)=>box(array,lamp(0xe8a45e),-.246+i*.123,.521,.599,.078,.144,.036))
 for(const pod of garden.children){
 for(const y of [.264,1.13,1.782])tube(pod,carbon,0,y,0,.547,.06)
 wire(pod,metal,.03,[-.219,1.185,.539],[-.222,.437,.641],[.243,.437,.632],[.24,1.18,.54])
 }
 box(garden,plate,0,.722,.615,1.026,.632,.161,.05)
 tag(garden,0,.733,.712,.816,'BIO  04')
 consolidate(ice,[drill]);consolidate(wings);consolidate(array,[wings,...indicators])
 consolidate(garden,stalks)

 const base=group(hab,0,2,-3.02)
 moduleBody(base,5,1.91,plate)
 tag(base,0,1.26,3.14,1.25,'ARES  47')
 for(let s of [-1,1]){
 const wing=group(base,s*3.36,-.51,-.67);wing.rotation.y=PI/2;moduleBody(wing,4,1.32,plate)
 for(let j of [-1,1])box(base,metal,s*4.4,-1.53,j*.54-.67,.25,1.25,.25)
 box(base,carbon,s*3.48,-.35,.686,2.832,.537,.093)
 mesh(base,new T.PlaneGeometry(2.76,.459),window,s*3.48,-.35,.739)
 for(let j=-1;j<2;j++)box(base,metal,s*3.48+j*.677,-.35,.75,.058,.497,.042)
 for(let j of [0,1]){
 box(base,metal,s*.715,-1.44+.731*j,4.547-j*1.34,.058,.89,.058)
 box(base,metal,s*.739,-.425+j*.446,3.022,.038,.241,.078)
 }
 wire(base,0xc08442,.032,[s*.714,-1.027,4.645],[s*.714,-.235,3.211],[s*.726,-.194,3.008])
 wire(base,metal,.046,[s*2.067,-1.798,.293],[s*2.489,-1.091,.589],[s*3.986,-1.07,.69],[s*4.775,-.926,.473])
 box(base,plate,s*2.32,.694,-.1,.615,.712,.831,.079)
 tube(base,metal,s*2.32,1.742,-.1,.044,1.512)
 box(base,metal,s*2.32,2.448,-.1,.675,.144,.237)
 box(base,lamp(0xf5c682),s*2.32,2.43,.025,.558,.097,.055)
 box(base,lamp(0xffd891),s*1.22,.04,2.72,.08,.72,.08)
 }
 for(let i=0;i<6;i++){
 box(base,metal,0,-1.91+i*.147,4.6-i*.27,1.39,.11,.29)
 box(base,0xcb9659,0,-1.865+i*.147,4.746-i*.27,1.396,.021,.043)
 }
 tag(base,0,-.649,3.081,.587,'LOCK  01')
 const lock=group(base,0,0,3.181)
 mesh(lock,new T.TorusGeometry(.321,.021,6,24),0xb35933,0,0,0)
 for(let j=0;j<3;j++)box(lock,metal,0,0,0,.637,.026,.023).rotation.z=j*PI/3
 tube(lock,ivory,0,0,0,.065,.166).rotation.x=PI/2
 const doorLamp=box(base,lamp(0xe8a45e),0,.719,3.072,.292,.04,.049)
 consolidate(lock)
 consolidate(base,[lock,doorLamp])
 for(const o of [...indicators,...stalks,doorLamp])o.material.userData.dust=true

 return ()=>{
 step()
 const progress=g.i===5&&g.work?1-g.work/1.6:0
 lock.rotation.z=-progress*PI*1.5
 doorLamp.material.color.setHex(g.i>=5?0x80ecc5:0xefaa59)
 indicators.forEach((o,i)=>o.material.color.setHex(g.i>1?0x99f2ce:g.i===1&&Math.abs(g.dial-66)<4+i*12?0x77ddac:0x926344))
 terrain.userData.cx=g.x;terrain.userData.cz=g.z
 cell.visible=g.i===0
 wings.rotation.x=-(g.i>1?66:g.i===1?g.dial:8)*.01745
 drill.position.y=g.i===2&&g.work?.96+.23*sin(g.time*10):1.28
 drill.rotation.y=g.i===2&&g.work?g.time*9:0
 stalks.forEach(o=>o.material.color.setHex(g.i>3?0x7ecf84:carbon))
 antenna.rotation.z=(g.i===4?g.dial:g.i>4?31:72)*.01745
 }
}
export function orbital(root,g){
 const plate=finish('alloy',false),spine=group(root,1,2,-22)
 moduleBody(spine,5,2,plate)
 box(spine,metal,0,0,0,43,.54,.56)
 for(let i=-21;i<21;i++){
 const b=box(spine,ivory,i,.0,.32,.086,1.36,.07);b.rotation.z=i%2?.76:-.76
 }
 for(let s of [-1,1]){
 for(let j=0;j<3;j++){
 const p=group(spine,s*(8+j*5),0,0);p.rotation.x=.25;p.rotation.y=s*.15;panels(p,4.41,17)
 }
 let node=group(spine,s*4.4,0,0);node.rotation.y=PI/2;moduleBody(node,4,1.06,plate)
 }
 for(const s of [-1,1]){
 box(spine,metal,0,.49*s,.352,42.972,.081,.092)
 box(spine,carbon,0,.31*s,.363,42.972,.044,.062)
 const radiator=group(spine,s*4.673,0,-2.775);radiator.rotation.y=s*.3
 box(radiator,plate,0,0,0,2.637,10.345,.127)
 for(let i=-4;i<=4;i++)box(radiator,metal,0,i,.092,2.681,.06,.067)
 wire(spine,gold,.056,[s*1.299,-.459,1.455],[s*2.621,-.368,1.35],[s*5.61,-.391,1.189],[s*6.266,.161,.365])
 const lampPost=group(spine,s*6.154,1.078,0)
 tube(lampPost,metal,0,.647,0,.041,2.46)
 box(lampPost,lamp(s<0?0xff633c:0xadf4ff),0,1.914,0,.132,.107,.132)
 }
 tag(spine,0,1.422,3.148,1.11,'NADIR  07')
 consolidate(spine)
 const pods=g.steps.slice(0,5).map(([,,,x,y,z],i)=>{
 const p=group(root,x,y,z-1.1)
 if(i===0){
 box(p,amber,0,0,0,1.07,.71,.6,.09)
 tag(p,0,0,.32,.82,'LOG  9')
 for(let x of [-.39,.39])box(p,carbon,x,0,0,.05,.74,.64)
 }else if(i===1){tube(p,metal,0,-1,0,.46,2);dish(p).rotation.x=.86}
 else if(i===4){
 moduleBody(p,2.8,1.66,plate)
 for(let s of [-1,1])panels(group(p,3.4*s),3.7,2.28)
 }else{moduleBody(p,1.58,.91,plate);tag(p,0,.57,1.39,1,i===2?'FUEL':'LINK')}
 consolidate(p)
 return p
 })
 const parts=Array.from({length:16},(_,i)=>{
 const o=group(root);box(o,i%3?metal:gold,0,0,0,.57,.45,.37);box(o,navy,0,0,0,1.59,.073,.64);return o
 })
 return t=>{
 pods[0].visible=g.i===0;pods[0].rotation.z=.3*sin(t)
 pods[4].position.x=target(g,4).x
 parts.forEach((o,i)=>{o.position.set(...debris(g,i));o.rotation.set(t*.4+i,t*.23,t*.17+i)})
 }
}
