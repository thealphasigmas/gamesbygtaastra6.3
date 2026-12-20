import * as T from 'three'
import {clamp} from './heavyFlight.js'
import {createSpring,soft} from './motionCore.js'

// The forward pressure window and its two side lights sit at different depths.
// Build in screen-relative coordinates at the nominal eye point. Moving the
// eye produces parallax between the outer shell, inner seals and grab rails.
export function seatView(scene,cam,worlds,land,ocean){
 const cab=new T.Group();scene.add(cab);cab.visible=false
 const panel=new T.Group();cab.add(panel)
 const steel=new T.MeshStandardMaterial({color:0x68717c,metalness:.32,roughness:.59})
 const rubber=new T.MeshStandardMaterial({color:0x111419,roughness:.92})
 const trim=new T.MeshStandardMaterial({color:0x303741,roughness:.65})
 const edge=new T.MeshStandardMaterial({color:0xbec2c4,metalness:.42,roughness:.46})
 const grip=new T.MeshStandardMaterial({color:0xaf652c,metalness:.22})
 const screw=new T.CylinderGeometry(1,1,1,10)
 const shape=new T.BoxGeometry(1,1,1)
 function part(geo,material,x,y,z,w,h,d,rot=0){
  const o=new T.Mesh(geo,material);panel.add(o)
  o.position.set(x*z,y*z,-z);o.scale.set(w*z,h*z,d*z);o.rotation.z=rot
  return o
 }
 const bar=(...args)=>part(shape,...args)
 function bolt(x,y,z){
  const b=part(screw,edge,x,y,z,.012,.012,.012)
  b.rotation.x=Math.PI/2
  bar(rubber,x,y,z-.007,.016,.003,.002,Math.sin(x*42+y*21))
 }
 for(const s of [-1,1]){
  // Structural pillars, pressure gaskets and outer window lips.
  for(const [depth,width,m] of [[1.32,.21,trim],[1.23,.179,edge],[1.17,.164,rubber],[1.10,.138,steel],[1.04,.106,trim],[.97,.066,rubber]]){
   bar(m,s*.72,0,depth,width,2.28,.046,s*.125)
  }
  for(let n=0;n<8;n++){
   const y=-.73+n*.21
   bolt(s*(.72-.125*y),y,.926)
  }
  for(let n=0;n<3;n++)bar(n===1?edge:rubber,s*(.75+.007*n),0,.966,.006,1.85,.012,s*.125)
  for(const y of [-.55,.21])bar(steel,s*.886,y,.91,.19,.087,.19)
  bar(grip,s*.897,-.17,.79,.041,.79,.043)
  for(const y of [-.53,.19])bar(rubber,s*.897,y,.76,.053,.065,.05)
  for(let j=0;j<15;j++)bar(trim,s*.896,-.41+j*.034,.752,.041,.011,.006)
  for(const y of [-1,1]){
   bar(rubber,s*.64,y*.81,1.16,.52,.19,.08,s*y*.74)
   bar(steel,s*.657,y*.86,1.07,.52,.18,.078,s*y*.74)
  }
  bar(trim,s*.988,0,.94,.045,2.6,.16)
 }
 for(const s of [-1,1]){
  const y=s*.887
  bar(rubber,0,y,1.3,2.45,.21,.08)
  bar(edge,0,y,1.2,2.45,.18,.06)
  bar(trim,0,y,1.13,2.45,.157,.04)
  bar(steel,0,y,1.06,2.45,.116,.03)
  bar(rubber,0,s*.99,.89,2.6,.235,.1)
  for(let j=-9;j<=9;j++)bolt(j*.097,s*.815,.815)
 }
 bar(trim,0,-.937,.69,2.72,.21,.13)
 bar(steel,0,-.846,.64,2.72,.027,.02)
 for(let n=0;n<32;n++)bar(rubber,(n-15.5)*.04,-.93,.59,.023,.098,.04,-.1)
 const lookX=createSpring(0,'follow'),lookY=createSpring(0,'follow')
 let tx=0,ty=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function drag(dx,dy){
  tx=clamp(tx-dx*.002,-.33,.33);ty=clamp(ty-dy*.002,-.18,.18)
 }
 function home(){tx=ty=0}
 function draw(g,f,dt){
  cab.visible=!!g.seated
  if(!cab.visible)return
  lookX.setTarget(tx);lookY.setTarget(ty)
  const x=lookX.step(dt),y=lookY.step(dt),i=g.i,t=g.clock
  const tremor=reduce.matches||g.ready||g.paused?0:i===13?.0024:g.power*.000018
  const eye=x*.08+Math.sin(t*72)*tremor,ey=y*.07+Math.sin(t*49)*tremor
  const s=Math.tan(cam.fov*Math.PI/360)
  panel.scale.set(s*cam.aspect,s,1)
  cam.position.set(eye,ey,0)
  cam.rotation.order='YXZ'
  cam.rotation.set(y+(i===0?-.10:i===1?-.10*(1-f):i>=14?-.06:0),x-g.yaw*.004,i===13?g.yaw*.009:i>=14?.025*Math.sin(t*1.4):g.yaw*.002)
  const target=i===1?90-16*f:i===3?74*(1-f):i===6?5*f:i===9?-6*f:i===13?-6-6*f:g.pitch
  cam.rotation.x+=clamp(g.pitch-target,-20,20)*.006
  cab.position.set(eye*.65,ey*.65,0)
  cab.quaternion.copy(cam.quaternion)
  panel.position.x=x*s*.09;panel.position.y=y*s*.13
  const [mars,earth]=worlds
  if(land.visible)land.position.y=-7.3-g.h*7
  if(i>=1&&i<=8){
   mars.visible=g.h>=8&&i!==8
   const u=i===7?1:i===6?f:0
   mars.scale.setScalar(91-u*58)
   mars.position.set(-8,-87+u*63,-97)
   mars.rotation.x=-.67
  }
  if(i>=8&&i<=13){
   const u=i===8?0:i===9?soft(f):1
   const size=i===8?1.1+16.9*f**2.8:18+58*u
   earth.scale.setScalar(size)
   earth.position.set(0,-size*u*.83-(i===13?15*f:0),-100)
   earth.rotation.y=-.35+(i===8?f*.78:.78)+t*.002
   earth.rotation.z=.27
  }
  if(i>=14){
   ocean.visible=true
   ocean.position.y=-(i===14?14-9*f:i===15?5-4.88*f:.12)+.013*Math.sin(3*t)
  }
 }
 return {draw,drag,home}
}
