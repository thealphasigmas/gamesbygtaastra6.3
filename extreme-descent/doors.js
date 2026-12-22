import {coachwork} from './coachwork.js'
import * as T from 'three'
import {initHinges,swingHinge} from './hinges.js'
import {sides} from './sides.js'
import {lids} from './lids.js'
export const order=['fl','fr','rl','rr','boot','hood']
export const names=['Front left','Front right','Rear left','Rear right','Boot','Bonnet']
const dist=(v,p)=>v[0]*p[0]+v[1]*p[1]+v[2]*p[2]+p[3]
// Split the outside from a convex aperture without dropping triangles crossing
// the panel seams. Interpolate the original shading at each new edge.
function slice(poly,planes,out){
 for(const p of planes){
  let inside=[],outside=[],a=poly.at(-1),da=dist(a,p)
  for(const b of poly){
   const db=dist(b,p)
   if((da>=0)!==(db>=0)){
    const f=da/(da-db),v=a.map((x,j)=>x+(b[j]-x)*f)
    outside.push(v);inside.push(v)
   }
   ;(db>=0?inside:outside).push(b)
   a=b;da=db
  }
  if(outside.length>=3)out.push(outside)
  if(inside.length<3)return null
  poly=inside
 }
 return poly
}
function emit(dst,poly){
 for(let j=1;j<poly.length-1;j++)dst.push(poly[0],poly[j],poly[j+1])
}
function rebuild(mesh,panels){
 const {position:p,normal:n,color:c}=mesh.geometry.attributes
 const keep=[],groups=panels.map(()=>[])
 const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),c?.getX(i)??1,c?.getY(i)??1,c?.getZ(i)??1]
 for(let i=0;i<p.count;i+=3){
  const tri=[vertex(i),vertex(i+1),vertex(i+2)]
  let polys=[tri]
  for(let j=0;j<panels.length&&polys.length;j++){
   const {planes}=panels[j]
   let reject=false
   for(const f of planes)if(dist(tri[0],f)<0&&dist(tri[1],f)<0&&dist(tri[2],f)<0){reject=true;break}
   if(reject)continue
   const rest=[]
   for(const poly of polys){
    const part=slice(poly,planes,rest)
    if(part)emit(groups[j],part)
   }
   polys=rest
  }
  for(const poly of polys)emit(keep,poly)
 }
 if(!groups.some(g=>g.length))return
 function geo(list){
  const geom=new T.BufferGeometry()
  for(const [key,offset] of [['position',0],['normal',3],['color',6]]){
   const values=new Float32Array(list.length*3)
   for(let i=0;i<list.length;i++)for(let k=0;k<3;k++)values[i*3+k]=list[i][offset+k]
   geom.setAttribute(key,new T.BufferAttribute(values,3))
  }
  return geom
 }
 mesh.geometry.dispose();mesh.geometry=geo(keep)
 for(let i=0;i<groups.length;i++){
  if(!groups[i].length)continue
  const {pivot}=panels[i],part=new T.Mesh(geo(groups[i]),mesh.material)
  part.name=mesh.name;part.userData.shell=true;part.castShadow=mesh.castShadow
  part.position.copy(pivot.position).negate()
  pivot.add(part)
 }
}
export function equip(car,spec,index){
 const body=car.root.children.filter(m=>m.isMesh)
 car.hinges={};car.open={};car.targets={}
 function cut({id,axis,origin,angle,planes}){
  const pivot=new T.Group()
  pivot.name=id;pivot.position.fromArray(origin);car.root.add(pivot)
  car.hinges[id]={pivot,axis,angle,planes};car.open[id]=car.targets[id]=0
  return pivot
 }
 sides(car,spec,index,cut)
 lids(car,spec,index,cut)
 const list=Object.values(car.hinges)
 for(const mesh of body)rebuild(mesh,list)
 initHinges(car)
 coachwork(car,spec,index)
 car.root.updateMatrixWorld(true)
 return car
}
export function movePanels(car,dt,frame){
 for(const id in car.hinges){
  const h=car.hinges[id],v=car.open[id],step=dt/(id==='boot'||id==='hood'?.68:.48)
  car.open[id]=frame?frame[id]:v+T.MathUtils.clamp(car.targets[id]-v,-step,step)
  if(!frame&&h.rate&&!h.broken){
   // Integrate hinge angular speed, then invert the normal eased motor curve
   // so existing door samples also capture the free swing in replay.
   const u=T.MathUtils.clamp(v*v*(3-2*v)+dt*h.rate/h.angle,0,1)
   car.open[id]=.5-Math.sin(Math.asin(1-2*u)/3)
   h.rate*=Math.exp(-dt*4.6)
   if(u<=0||u>=1||Math.abs(h.rate)<.54)h.rate=0
  }
  if(!h.broken)swingHinge(h,car.open[id])
 }
}
