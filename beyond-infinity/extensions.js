import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {PI,sin,cos}=Math, V=T.Vector3, up=new V(0,1,0)
const ivory=0xe3dace, aluminium=0x9a9892, iron=0x434146, black=0x232127, ochre=0xda6222
function cells(){
 if(typeof document==='undefined')return null
 const tile=document.createElement('canvas')
 tile.width=512;tile.height=1024
 const c=tile.getContext('2d')
 c.fillStyle='#6e88a5';c.fillRect(0,0,512,1024)
 for(let j=0;j<16;j++)for(let i=0;i<8;i++){
  c.fillStyle=['#172c4d','#1d3555','#182f54','#1a2e49'][(j*13+i*i+j*i)%4]
  c.fillRect(i*64+1,j*64+1,62,62)
 }
 c.fillStyle='#8199b185'
 for(let i=16;i<512;i+=32)c.fillRect(i,0,1,1024)
 const map=new T.CanvasTexture(tile)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
export function extensions(parent,height){
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.32})
 const lit=new T.MeshBasicMaterial({vertexColors:true})
 const pane=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.28,metalness:.12,roughness:.17,depthWrite:false,side:T.DoubleSide})
 const pv=new T.MeshStandardMaterial({vertexColors:true,map:cells(),metalness:.45,roughness:.27})
 const lamp=new T.MeshBasicMaterial({vertexColors:true})
 const modules=[]
 let batch
 function start(id,x,z,w,d){
  const group=new T.Group()
  group.name=id
  let h=height(x,z)
  for(const i of [-1,0,1])for(const k of [-1,0,1])h=Math.max(h,height(x+w*i,z+d*k))
  group.position.set(x,h,z);parent.add(group)
  group.visible=id==='relay'
  batch=new Map()
  modules.push({id,group,batch})
  for(const i of [-w,w])for(const k of [-d,d]){
   const y=height(x+i,z+k)-h
   cyl(i,y+.035,k,.21,.09,iron)
   cyl(i,y*.5+.16,k,.072,.36-y,aluminium)
   cyl(i,.24,k,.112,.08,black)
  }
 }
 function part(geo,x,y,z,tint,rot,mat=metal){
  const c=new T.Color(tint),a=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)c.toArray(a,i)
  geo.setAttribute('color',new T.BufferAttribute(a,3))
  if(rot)geo.applyQuaternion(rot)
  geo.translate(x,y,z)
  if(!batch.has(mat))batch.set(mat,[])
  batch.get(mat).push(geo)
 }
 const turn=(x,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
 const box=(x,y,z,w,h,d,color,q,mat)=>part(new T.BoxGeometry(w,h,d),x,y,z,color,q,mat)
 const cyl=(x,y,z,r,h,color,q,mat,n=16)=>part(new T.CylinderGeometry(r,r,h,n),x,y,z,color,q,mat)
 const rod=(a,b,r,color,mat)=>{
  const u=new V(...a),v=new V(...b),mid=u.clone().lerp(v,.5)
  cyl(mid.x,mid.y,mid.z,r,u.distanceTo(v),color,new T.Quaternion().setFromUnitVectors(up,v.sub(u).normalize()),mat,8)
 }
 start('solar',-11,9,2.53,.95)
 for(const x of [-2.53,2.53]){
  box(x,.36,0,.2,.13,2.1,iron)
  for(const z of [-.95,.95])rod([x,.35,z],[x,1.29,0],.066,aluminium)
  cyl(x,1.27,0,.204,.31,ochre,turn(0,0,PI/2))
 }
 cyl(0,1.27,0,.095,5.8,iron,turn(0,0,PI/2))
 const tilt=.48
 for(let i=0;i<5;i++){
  const x=(i-2)*1.2
  box(x,1.48,0,1.185,.088,2.86,ivory,turn(tilt))
  // The cell plane is horizontal in local panel coordinates.
  part(new T.PlaneGeometry(1.124,2.79),x,1.48+.046*cos(tilt),.046*sin(tilt),pv.map?0xffffff:0x1e3152,turn(tilt-PI/2),pv)
  for(const z of [-.96,.96])box(x,1.37-z*sin(tilt),z*cos(tilt)-.056,.1,.12,.73,iron,turn(tilt))
 }
 start('farm',-12,16,3.65,1.54)
 box(0,.42,0,7.86,.24,3.76,iron)
 box(0,.86,0,7.82,.76,3.72,ivory)
 for(const s of [-1,1]){
  box(0,.77,1.87*s,7.8,.086,.03,ochre)
  box(0,1.22,1.87*s,7.84,.085,.08,iron)
  box(0,1.45,s*1.15,7.6,.23,.88,black)
  box(0,2.51,s*1.02,7.66,.052,.065,0xffdc9c,null,lit)
  for(let i=0;i<34;i++){
   const x=(i-16.5)*.217
   for(let j=0;j<3;j++)part(new T.SphereGeometry(1,6,4).scale(.112,.2+.1*sin(i*3+j),.065),x,1.72,s*(1.11+.19*cos(i+j*2)),[0x83974b,0x5a722b,0x7c9234][j],turn(j-1,0,sin(i+j)))
  }
  const x=s*3.87
  part(new T.CylinderGeometry(1.85,1.85,.092,36,1,false,0,PI),x,1.24,0,ivory,turn(0,0,PI/2))
  box(x,.865,0,.092,.75,3.7,ivory)
  box(x+s*.09,1.51,0,.13,2.11,1.25,iron)
  box(x+s*.16,1.52,0,.04,1.95,1.12,aluminium)
  cyl(x+s*.2,1.84,0,.37,.1,black,turn(0,0,PI/2))
  cyl(x+s*.255,1.84,0,.29,.016,0x35505e,turn(0,0,PI/2))
 }
 for(let i=-4;i<=4;i++){
  const x=i*.96
  part(new T.TorusGeometry(1.855,.046,6,24,PI),x,1.24,0,ivory,turn(0,PI/2))
  for(const s of [-1,1])box(x,.87,s*1.88,.085,.78,.08,aluminium)
 }
 for(let j=0;j<16;j++){
  const a=(j+.5)*PI/16
  box(0,1.24+1.84*sin(a),1.84*cos(a),7.74,.366,.024,0x90bcb5,turn(-a),pane)
 }
 box(0,3.095,0,7.92,.1,.4,ivory)
 start('plant',-5,7,1.27,.77)
 box(0,.4,0,2.94,.17,1.94,iron)
 for(let i=-1;i<=1;i++){
  const x=i*.61-.41
  cyl(x,1.41,-.32,.286,1.47,ivory)
  for(const y of [.675,2.145])part(new T.SphereGeometry(.286,16,8),x,y,-.32,ivory)
  for(const y of [.85,1.1,1.89,2.12])cyl(x,y,-.32,.296,.072,y===1.1?0x397f9b:iron)
  cyl(x,2.5,-.32,.058,.22,aluminium)
  cyl(x,2.48,-.32,.114,.048,ochre)
 }
 rod([-1.04,2.61,-.32],[1.06,2.61,-.32],.045,aluminium)
 cyl(1.03,2.41,-.32,.044,.45,aluminium)
 box(1,1.39,0,.82,1.83,1.64,ivory)
 box(1,1.51,.842,.68,1.06,.06,black)
 for(let j=0;j<12;j++)box(1,1.04+j*.061,.891,.62,.029,.066,aluminium,turn(.4))
 box(1,1.91,.88,.47,.08,.018,0x61ffde,null,lit)
 for(const y of [.67,.92])rod([-1.23,y,.48],[.66,y,.48],.075,aluminium)
 for(const x of [-1.22,.39])rod([x,.5,.48],[x,.99,.48],.098,iron)
 start('relay',-38,-52,.7,.7)
 box(0,.39,0,1.63,.14,1.63,iron)
 box(0,.87,0,1.22,.84,1.13,ivory)
 box(0,.91,.57,1.07,.52,.06,iron)
 for(let i=0;i<6;i++)box(-.2,.76+i*.061,.61,.53,.028,.06,aluminium)
 box(.34,.94,.609,.14,.084,.03,0xffad43,null,lamp)
 const corner=(i,y)=>[.31*cos(i*2*PI/3),y,.31*sin(i*2*PI/3)]
 for(let i=0;i<3;i++){
  rod(corner(i,1.23),corner(i,5.78),.043,ivory)
  for(let j=0;j<8;j++){
   const y=1.28+j*.56
   rod(corner(i,y),corner(i+1,y+.56),.021,j%2?aluminium:ochre)
   rod(corner(i,y),corner(i+1,y),.022,iron)
  }
 }
 cyl(0,5.8,0,.36,.17,black)
 cyl(0,6.25,0,.068,.89,aluminium)
 cyl(0,6.85,0,.14,.33,0xff3815,null,lamp)
 const profile=Array.from({length:13},(_,i)=>new T.Vector2(.004+i*.067,i*i*.0022))
 part(new T.LatheGeometry(profile,32),0,4.62,.36,ivory,turn(1.07))
 part(new T.LatheGeometry(profile.reverse(),32),0,4.61,.34,aluminium,turn(1.07))
 for(const s of [-1,1])rod([s*.69,4.76,.6],[0,5.13,1.29],.02,iron)
 cyl(0,5.13,1.29,.115,.25,ochre,turn(1.07))
 for(const {group,batch} of modules){
  for(const [material,parts] of batch){
   const mesh=new T.Mesh(mergeGeometries(parts),material)
   mesh.receiveShadow=mesh.castShadow=material===metal
   group.add(mesh)
   for(const geo of parts)geo.dispose()
  }
  batch.clear()
 }
 return g=>{
  for(const {id,group} of modules)group.visible=id==='relay'||g.built.includes(id)
  lamp.color.setScalar(g.time%1.5<.26?2.6:.15)
 }
}
