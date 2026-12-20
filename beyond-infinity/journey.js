import {solve} from './orbit.js'
import * as T from 'three'
import {rod} from './assets.js'
const pi=Math.PI,V=T.Vector3
function part(root,g,color,x,y,z){
 let o=new T.Mesh(g,new T.MeshStandardMaterial({color,metalness:.27,roughness:.44,side:T.DoubleSide}));o.position.set(x,y,z);root.add(o);return o
}
const tube=(r,a,b,h,c,y,x=0,z=0)=>part(r,new T.CylinderGeometry(a,b,h,32),c,x,y,z)
const white=0xece8df,dark=0x23262b
export function launch(m){
 let root=new T.Group(),segments=[],boosters=[]
 const atlas=m.name==="Curiosity"
 let total=m.parts.length+(m.boosters?0:1),len=3.2/total
 for(let i=0;i<total;i++){
 const g=new T.Group();root.add(g);segments.push(g)
 const y=i*len-1.6,r=atlas?(i===0?.155:.194):i===total-1?.147:.185
 tube(g,r,r,len,m.boosters===4||m.boosters===5?i===0?0xad663d:white:white,y+len/2)
 for(let u of [.06,.87,.94])tube(g,r+.003,r+.003,.025,dark,y+len*u)
 for(let j=0;j<12;j++){let a=j*pi/6;let o=part(g,new T.BoxGeometry(.052,len*.24,.007),j%2?dark:0xa8a9a6,r*Math.sin(a),y+.22*len,r*Math.cos(a));o.rotation.y=a}
 tube(g,.055,.107,.16,dark,y-.07)
 }
 if(atlas){
 const fairing=new T.LatheGeometry([[.194,1.59],[.19,1.68],[.154,1.8],[.095,1.91],[.04,1.973],[0,1.986]].map(v=>new T.Vector2(...v)),48)
 part(root,fairing,white,0,0,0)
 for(let j=0;j<19;j++)tube(segments[0],.157,.157,.009,0x935b39,-1.47+j*.072)
 for(let j=0;j<4;j++){
 let a=j*pi/2
 part(segments[0],new T.BoxGeometry(.024,1.5,.024),0xb7b1a2,.155*Math.sin(a),-.8,.155*Math.cos(a))
 }
 tube(segments[1],.195,.155,.145,white,-.035)
 }else{tube(root,.035,.15,.37,white,1.78);tube(root,.009,.026,.17,white,2.05)}
 for(let i=0;i<m.boosters;i++){
 let b=new T.Group(),a=i*2*pi/m.boosters
 root.add(b);boosters.push([b,a]);let r=m.boosters===2?.117:.068
 tube(b,r,r,1.94,white,-.64);tube(b,.006,r,.34,white,.50)
 for(let y of [-1.54,-.72,.24])tube(b,r+.002,r+.002,.039,dark,y)
 tube(b,.044,r,.12,dark,-1.64)
 }
 function animate(stage,q){
 let f=stage===0?0:q*q,offset=m.boosters?1:0
 boosters.forEach(([b,a])=>{let r=(atlas?.227:.295)+1.5*f;b.visible=stage===1||stage===0;b.position.set(Math.cos(a)*r,-2*f,Math.sin(a)*r);b.rotation.z=.5*f*Math.cos(a)})
 segments.forEach((g,j)=>{let n=stage-1-offset;g.visible=j>=n;g.position.y=n===j?-2.9*f:0;g.rotation.z=n===j?f*.32:0})
 root.rotation.z=atlas&&stage===0?-.07-.32*q:-.39;root.rotation.y=.35+q*.17
 root.position.y=-.30*Math.max(0,stage-offset-1)
 }
 return {root,animate,motors:[segments[0],...boosters.map(b=>b[0])]}
}
function arc(root,fn,c,r=.009){
 let curve=new T.CatmullRomCurve3(Array.from({length:141},(_,i)=>fn(i/140)))
 let o=new T.Mesh(new T.TubeGeometry(curve,160,r,5,false),new T.MeshBasicMaterial({color:c}));root.add(o);return o
}
export function route(m,kind,planet,body){
 let root=new T.Group(),earth=planet(3),sun=planet(0),mars=planet(5)
 const solar=kind==='T',raise=m.agency.startsWith('ISRO'),ap=m.name.startsWith('Apollo')
 let path
 function orbit(r,a){return new V(r*Math.cos(a),r*Math.sin(a)*.73,r*Math.sin(a)*.68)}
 let pin=new T.Mesh(new T.SphereGeometry(.054,16,12),new T.MeshBasicMaterial({color:0xffe08e}));root.add(pin)
 if(solar){
 root.add(earth,mars,sun);earth.scale.setScalar(.105);mars.scale.setScalar(.078);sun.scale.setScalar(.32)
 for(let r of [1.46,2.23])arc(root,u=>orbit(r,u*2*pi),0x596678,.006)
 path=u=>{
 const a=(1.46+2.23)/2,e=1-1.46/a,E=solve(u*pi,e)
 const y=-a*Math.sqrt(1-e*e)*Math.sin(E)
 return new V(a*(e-Math.cos(E)),y*.73,y*.68)
 }
 }else{
 root.add(earth);earth.scale.setScalar(.67)
 const revolutions=kind==='O'?(raise?3:ap?1.5:.34):.52
 path=u=>{
 let a=2*pi*revolutions*u+pi*.26
 let r=kind==='X'?.92+u**2*1.46:.97+(raise?u*.95*(1-Math.cos(u*6*pi))*.5:0)
 return orbit(r,a)
 }
 if(kind==='O')arc(root,u=>orbit(.97,u*2*pi),0x465361,.006)
 }
 arc(root,path,0x73d8ed)
 body.scale.setScalar(.051);root.add(body)
 function animate(q){
 let p=path(q);body.position.copy(p);pin.position.copy(p);body.rotation.z=q*pi
 if(solar){let days=m.name==='Curiosity'?254:300;earth.position.copy(orbit(1.46,pi+q*2*pi*days/365));mars.position.copy(orbit(2.23,(q-1)*2*pi*days/687))}
 }
 return {root,animate,earth,mars}
}
export function cruise(){
 let root=new T.Group(),stage=new T.Group();root.add(stage)
 tube(root,.49,1,.76,white,0);tube(root,1,.29,.34,0x51433d,-.55)
 tube(stage,.99,.99,.15,0xb29053,.48);tube(stage,.96,.96,.02,0x253965,.57);tube(stage,.36,.4,.15,white,.65)
 for(let j=0;j<12;j++)stage.add(rod(new V(0,.59,0),new V(.98*Math.sin(j*pi/6),.59,.98*Math.cos(j*pi/6)),.009,white))
 function animate(q){stage.position.set(q*q*1.4,q*q*3,0);stage.rotation.z=-.4*q;root.rotation.x=.3+q*.8;root.rotation.z=-.48*q}
 return {root,animate}
}
export function lunarTransfer(planet,body,returning){
 let root=new T.Group(),earth=planet(3),moon=planet(4);root.add(earth,moon,body)
 earth.scale.setScalar(.41);moon.scale.setScalar(.135);earth.position.x=-1.73;moon.position.x=1.84
 const trajectory=new T.CubicBezierCurve3(new V(-1.73,.55,0),new V(-.42,1.55,.16),new V(1.65,1.02,.18),new V(1.84,.23,0))
 arc(root,u=>trajectory.getPoint(u),0x7dcaee)
 body.scale.setScalar(.07)
 function animate(q){body.position.copy(trajectory.getPoint(returning?1-q:q));body.rotation.z=returning?1.2:-1.2}
 return {root,animate,earth,moon}
}
