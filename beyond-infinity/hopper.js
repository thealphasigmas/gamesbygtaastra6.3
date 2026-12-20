import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {consolidate} from './evaBatch.js'

// H-01, a speculative single-seat coaxial survey craft.
export function hopper(label){
 const frame=new T.Group(),pilot=new T.Group()
 const metal=(color,metalness=.44,roughness=.48)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const shell=metal(0xe0d9c7,.22),carbon=metal(0x242932,.34),rail=metal(0x898d8d,.72),foil=metal(0xc98b33,.62),panel=metal(0x20374e)
 const glass=new T.MeshPhysicalMaterial({color:0x6896ab,transparent:true,opacity:.37,roughness:.19,clearcoat:1,depthWrite:false})
 const lit=color=>new T.MeshBasicMaterial({color})
 const lamp=lit(0xffedca),red=lit(0xff351a),green=lit(0x6cffbe)
 function add(mat,geo,x,y,z,group=frame){
  const mesh=new T.Mesh(geo,mat)
  mesh.position.set(x,y,z);mesh.castShadow=mat!==glass;mesh.receiveShadow=true;group.add(mesh)
  return mesh
 }
 const box=(m,x,y,z,w,h,d,r=0,p)=>add(m,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),x,y,z,p)
 const cylinder=(m,y,r,h,p)=>add(m,new T.CylinderGeometry(r,r,h,20),0,y,0,p)
 function tube(m,a,b,r,p){
  const u=new T.Vector3(...a),dir=new T.Vector3(...b).sub(u),mid=u.addScaledVector(dir,.5)
  const mesh=add(m,new T.CylinderGeometry(r,r,dir.length(),10),mid.x,mid.y,mid.z,p)
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 }
 // Pressure cell, instrument tray, insulated aft equipment racks.
 box(shell,0,1.08,-.12,1.34,.61,2.48,.26)
 box(carbon,0,.77,-.12,1.02,.15,1.93,.06)
 box(foil,0,1.73,.65,1.25,1.17,.79,.14)
 box(carbon,0,1.77,1.06,1.15,1.04,.12,.05)
 for(let i=0;i<12;i++)box(rail,0,1.38+i*.068,1.13,1.02,.027,.05)
 if(label) add(label,new T.PlaneGeometry(.93,.232),0,1.05,1.14)
 box(shell,0,2.37,.22,1.36,.25,1.57,.12)
 box(glass,0,1.82,-.47,1.27,1.24,1.69,.48)
 box(carbon,0,1.39,-.92,1.08,.22,.45,.09)
 box(lamp,0,1.09,-1.367,.44,.078,.024)
 for(const s of [-1,1]){
  const x=.6*s
  tube(carbon,[x,1.2,.24],[x,2.39,.24],.052)
  tube(rail,[x,2.36,-.4],[x*.89,1.66,-1.12],.034)
  tube(rail,[x*.89,1.66,-1.12],[x*.89,1.26,-1.12],.034)
  box(foil,s*.69,1.02,.15,.17,.31,1.51,.065)
  box(s>0?green:red,s*.785,1.04,-.39,.03,.09,.18)
  for(const j of [-1,1]){
   const foot=[s*1.43,.13,j*1.29]
   tube(carbon,[x,1.18,j*.6],foot,.056)
   tube(rail,[x,.85,0],foot,.032)
   tube(foil,foot,[s*1.24,.37,j*1.13],.074)
   add(carbon,new T.CylinderGeometry(.14,.23,.1,14),foot[0],.07,foot[2])
  }
  tube(shell,[s*.23,1.84,-.29],[s*.35,1.55,-.49],.093,pilot)
  tube(shell,[s*.35,1.55,-.49],[s*.23,1.61,-.79],.081,pilot)
 }
 box(shell,0,1.64,-.28,.49,.52,.35,.14,pilot)
 box(shell,0,2.06,-.31,.42,.43,.46,.2,pilot)
 box(panel,0,2.07,-.48,.39,.27,.22,.106,pilot)
 // Coaxial transmission and photovoltaic cap.
 cylinder(carbon,2.57,.31,.21);cylinder(rail,3.14,.064,1.17)
 for(const y of [2.69,2.78,3.2,3.58])cylinder(foil,y,.12,.06)
 box(rail,0,3.71,0,1.62,.07,1.02)
 for(let i=-3;i<=3;i++)box(panel,i*.22,3.755,0,.209,.025,.94)
 consolidate(frame);consolidate(pilot);frame.add(pilot)
 const rotors=[2.94,3.4].map(y=>{
  const p=new T.Group()
  cylinder(carbon,0,.19,.144,p)
  for(const s of [-1,1]){
   box(rail,s*.32,0,0,.46,.065,.11,0,p)
   box(carbon,s*2.01,0,0,3.08,.042,.23,0,p).rotation.x=s*.12
   box(foil,s*3.42,0,0,.175,.053,.24,0,p)
  }
  consolidate(p);frame.add(p);p.position.y=y
  const disk=add(new T.MeshBasicMaterial({color:0xbebec0,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}),new T.RingGeometry(.46,3.55,80),0,y,0)
  disk.userData.rotorBlur=true;disk.rotation.x=Math.PI/2;disk.castShadow=false
  return {p,disk}
 })
 let previous=0,rpm=0
 return {frame,pilot,update(g){
  const dt=Math.max(0,Math.min(.1,g.time-previous));previous=g.time
  rpm+=((g.driving?(g.altitude?1:.48):0)-rpm)*(1-Math.exp(-dt*3))
  rotors.forEach(({p,disk},i)=>{
   p.rotation.y+=(i?1:-1)*dt*rpm*44
   disk.material.opacity=.12*rpm;disk.visible=rpm>.1
  })
 }}
}
