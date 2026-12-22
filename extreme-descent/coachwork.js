import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,abs,exp,PI,max,min}=Math
const smooth=T.MathUtils.smoothstep, mix=T.MathUtils.lerp
const v=(...p)=>new T.Vector3(...p)

// Added trim is batched in body coordinates, so it can follow the same
// deformation and hinge transforms as the original clipped panels.
function tools(target){
 const byMaterial=new Map()
 function add(mat,g){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  if(mat.vertexColors)g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3))
  if(!byMaterial.has(mat))byMaterial.set(mat,[])
  byMaterial.get(mat).push(g)
 }
 function patch(m,nu,nv,sample){
  const g=new T.BufferGeometry(),p=[],tri=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   p.push(...sample(i/nu,j/nv))
   const k=j*(nu+1)+i
   if(i&&j)tri.push(k-nu-2,k-nu-1,k,k,k-1,k-nu-2)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(tri);g.computeVertexNormals()
  add(m,g)
 }
 function bead(m,r,points){
  add(m,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),max(8,points.length),r,5))
 }
 function finish(){
  for(const [mat,parts] of byMaterial){
   const mesh=new T.Mesh(mergeGeometries(parts),mat)
   if(target.name==='hood'||target.name==='boot'||/^[fr][lr]$/.test(target.name)){
    mesh.position.copy(target.position).negate()
    mesh.userData.shell=true
   }
   mesh.castShadow=!mat.transparent;mesh.receiveShadow=true;target.add(mesh)
  }
 }
 return {patch,bead,add,finish}
}
const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
export function coachwork(car,c,index){
 const {root,model:m,hinges}=car
 const {a,b,d,sport,truck,hatch,open,arch,step,flank,shoulder,crown,width,belt,trim,paint,gap,dark,alloy}=m
 const R=c.radius,H=c.height
 const body=tools(root)
 const optic=new T.MeshPhysicalMaterial({name:'Optical cover',color:0x91b6cb,roughness:.065,metalness:.22,clearcoat:1,transparent:true,opacity:.29,envMapIntensity:1.55,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 const fx=width(-d)
 // The original bumper bends rearward around each corner. Sweep matching
 // trim along exactly that section rather than floating in front of it.
 const fascia=([x,y,z])=>{
  const t=smooth(-z,d-.509,d-.036),q=Math.min(1.1,abs(x)/fx)**2
  const h=(y-step)/(belt(-d)-step)-.647
  const setback=.177*(.29*q+.71*q*q)+.049*(1-smooth(y,step,step+.23))+.131*h*h
  return [x,y+.044*q*t,z+t*setback]
 }
 for(const side of [-1,1]){
  // Arch lips have a rolled outer edge and a recessed rubber liner.
  for(const axle of [-b,b]){
   const edge=(t,lift,push)=>{
    const angle=PI*(.018+.964*t),r=arch+lift
    const p=flank(side,axle-r*cos(angle),R+r*sin(angle))
    p[0]+=side*push;return p
   }
   body.patch(truck?trim:paint,36,4,(t,u)=>edge(t,mix(-.006,.038,u),.005+.014*sin(PI*u)))
   body.patch(gap,36,1,(t,u)=>edge(t,-.007-u*.005,.004-u*.032))
  }
  // Continuous sill blade with an undercut return to the floor.
  const sill=(u,t)=>{
   const z=(b-arch-.032)*(u*2-1),y=step+.012+.063*t+.025*u**5
   const p=flank(side,z,y)
   p[0]+=side*(.006+.038*sin(PI*t)+.014*u);return p
  }
  body.patch(sport?trim:dark,20,4,sill)
  body.bead(sport?paint:alloy,.004,series(17,t=>sill(t,.66)))
  if(sport){
   // Sweep the optic up the fender, clear of the hinged centre of the bonnet.
   const head=(u,t,lift=0)=>{
    const z=-d+.036+u*.42+.046*t
    const f=.548+.208*u+.057*u*u+t*(.354-.239*u)
    const q=fascia([side*width(z)*f,crown(f,z),z]);q[1]+=lift+.009+.009*sin(PI*t);return q
   }
   body.patch(gap,16,7,head)
   body.patch(optic,16,6,(u,t)=>head(u,t,.021+.014*sin(PI*t)))
   for(const t of [.06,.94])body.bead(dark,.009,series(18,u=>head(u,t,.009)))
   body.bead(car.lights,.009,series(15,u=>head(.03+.85*u,.14,.019)))
   body.bead(car.lights,.008,series(10,t=>head(.045,.14+.71*t,.019)))
   for(const u of [.22,.49,.71]){
    const [x,y,z]=head(u,.59,.012),r=.039-.013*u
    for(const [mat,rr,w] of [[alloy,r,.009],[trim,r*.82,.013],[optic,r*.72,.019]]){
     body.add(mat,new T.SphereGeometry(1,12,7).scale(rr,w,rr).translate(x,y,z))
    }
   }
   // Recessed cooling louvres and sculpted splitter.
   const lip=(u,t)=>fascia([side*fx*u*(1.016+.02*sin(t*PI)),step-.002+t*.028+.012*u**4,-d-.126+.043*u**3+.017*t])
   body.patch(trim,18,4,lip)
   body.bead(dark,.004,series(20,u=>lip(u,.42)))
   const fin=(u,t,inset=0)=>fascia([side*fx*(.51+.4*u+.052*t-.041*t*u),step+.062+t*(.117+.051*u)+.017*u,-d-.068+.038*u*u+.013*t+inset])
   body.patch(gap,14,4,fin)
   for(const t of [.24,.5,.76])body.bead(dark,.007,series(10,u=>fin(u,t,-.003)))
   for(const t of [0,1])body.patch(paint,14,4,(u,v)=>{const p=fin(u,t,v*.084);p[1]+=(t?1:-1)*.038*v;return p})
   for(const u of [0,1])body.patch(paint,8,4,(t,v)=>{const p=fin(u,t,v*.102);p[0]+=(u?1:-1)*side*.041*v;return p})
   body.bead(trim,.009,series(10,u=>fin(u,1)))
   // Inset aero vanes travel with the existing bonnet.
   if(hinges.hood){
    const vent=tools(hinges.hood.pivot)
    const gill=(u,t)=>{
      const z=-d*(.796-u*.175),f=.14+.079*u+.216*t
      return fascia([side*f*width(z),crown(f,z)+.014,z])
    }
    vent.patch(gap,14,5,gill)
    for(let j=1;j<=4;j++){
     vent.patch(dark,8,2,(u,t)=>{const p=gill(j*.19+u*.085,t);p[1]+=.003+u*.011;return p})
    }
    for(const t of [0,1])vent.bead(paint,.007,series(14,u=>gill(u,t)))
    vent.finish()
   }
  }
  if(!sport&&!truck&&!open){
   const z=-d+.065
   body.bead(trim,.006,series(13,t=>{
    const f=.56+.24*t,Z=z+.48*t
    return [side*f*width(Z),crown(f,Z)+.004,Z]
   }))
  }
 }
 // Add a narrow recessed edge and highlight around each door skin.
 for(const panel of car.sidePanels){
  const {id,front,rear,bottom}=panel,S=id[1]==='l'?-1:1
  const shell=tools(hinges[id].pivot)
  const edge=(z,y,push)=>{const p=flank(S,z,y);p[0]+=push*S;return p}
  for(const z of [front,rear]){
   const path=(t,off)=>{const y=mix(bottom+.031,shoulder(z)-.033,t)
    const Z=z===rear&&id[0]==='r'?min(z,b-arch-.056+.48*(y-R)):z
    return edge(Z+off,y,.005)}
   if(id[0]==='r')shell.bead(gap,.0026,series(16,t=>path(t,0)))
   shell.bead(paint,.002,series(16,t=>path(t,z===front?.008:-.008)))
  }
  const end=id[0]==='r'?min(rear,b-arch-.056+.48*(bottom-R)):rear
  shell.bead(gap,.004,series(26,u=>edge(mix(front,end,u),bottom+.008,.005)))
  shell.finish()
 }
 body.finish()
 // Continuous deformation field for all surfaces sharing an edge. Geometry is
 // edited only after the simulation has captured its original contact probes.
 const blunt=[18,33,34,35,37,40,43,47].includes(index)
 const nose=sport?.135:blunt?.018:hatch?.057:.046
 const span=sport?.099:blunt?.014:.042
 function shape(x,y,z,p){
  const X=abs(x)/a,Z=abs(z),q=Z/d,front=z<0
  const end=smooth(q,.739,1.005)
  const h=smooth(y,step,H*.72)
  const side=smooth(X,.55,.938)
  const beltline=smooth(y,step,H*.69)
  const shoulder=exp(-(((y-H*.59)/(.11*H))**2))
  const waist=exp(-((z/(.63*b))**2))
  const t=exp(-(((Z-b)/(.43*b))**2))
  const flare=side*((sport?.033:.015)*t*shoulder-(sport?.037:.014)*waist*exp(-(((y/H-.377)/.123)**2)))
  const camber=span*end*X**3
  const roll=front?nose*end*(.14+.86*h):end*(blunt?.012:.041)*h
  p.set(x+Math.sign(x)*flare,y-camber*.48+(sport?.036:.014)*t*side*beltline*(1-smooth(y,H*.71,H*.87)),z-Math.sign(z)*(camber+roll))
 }
 const p=new T.Vector3(),dx=p.clone(),dy=p.clone(),dz=p.clone(),n=p.clone(),matrix=new T.Matrix3()
 root.updateMatrixWorld(true)
 root.traverse(obj=>{
  if(!obj.isMesh||!(obj.parent===root||obj.userData.shell||car.parts.includes(obj.parent)||obj.parent.name==='Vehicle compartments'||obj.parent===hinges.hood?.pivot||obj.parent===hinges.boot?.pivot))return
  const {position:pos,normal}=obj.geometry.attributes,o=obj.matrixWorld.elements
  const ox=o[12],oy=o[13],oz=o[14]
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)+ox,y=pos.getY(i)+oy,z=pos.getZ(i)+oz
   if(abs(x)<.55*a&&abs(z)<.73*d)continue
   shape(x,y,z,p)
   shape(x+.0005,y,z,dx);shape(x,y+.0005,z,dy);shape(x,y,z+.0005,dz)
   dx.sub(p);dy.sub(p);dz.sub(p)
   matrix.set(dx.x,dy.x,dz.x,dx.y,dy.y,dz.y,dx.z,dy.z,dz.z).invert().transpose()
   n.fromBufferAttribute(normal,i).applyMatrix3(matrix).normalize()
   normal.setXYZ(i,n.x,n.y,n.z);pos.setXYZ(i,p.x-ox,p.y-oy,p.z-oz)
  }
  obj.geometry.boundingSphere=null;obj.geometry.boundingBox=null
 })
}
