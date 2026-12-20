// An idealised wind-carved field. All heights and collision radii are metres.
// Separate deterministic geology from the weather / changing sun direction.
import * as T from 'three'
const {sin,cos,PI,hypot,abs,max,min,floor,pow}=Math
const tau=PI*2
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const randgen=seed=>()=>((seed=seed*16807%2147483647)/2147483647)
export const vistas=[
 ['Twin Spires',-38,-52],
 ['Copper Steps',79,-98],
 ['Needle Gate',141,60],
 ['Crater Shelf',-148,117]
]

// Windward slip faces are long. Each crest drops sharply on the lee side.
// The same function samples the ground mesh, walk controller and scree.
export function duneHeight(x,z){
 const mask=smooth(23,77,hypot(x,z))
 if(!mask)return 0
 const u=x*.89+z*.456,v=z*.89-x*.456
 const crest=u*.233+.82*sin(v*.073+sin(u*.027))+.39*cos(.105*v+.048*u)
 const lobe=.56+.25*sin(.031*u-.054*v)+.19*sin(.014*v+.039*u)
 return mask*(lobe*(1.38*sin(crest)-.37*sin(2*crest)-.09*sin(3*crest))+
  .51*sin(x*.067+z*.071)+.61*cos(z*.084-.028*x)+.11*sin(.48*v+.18*u))
}

// Baked weathering combines warped sediment beds, cross-cut faults,
// crumbled pockets and a bright mineral vein. Physical relief comes from
// the changing outline of each 3D stratum, even on the software backend.
let strata
function outcropMaterial(){
 if(typeof document==='undefined')return new T.MeshStandardMaterial({color:0xb5846c,vertexColors:true})
 if(!strata){
  const w=512,tile=document.createElement('canvas')
  tile.width=tile.height=w
  const ctx=tile.getContext('2d'),img=ctx.createImageData(w,w),p=img.data
  const rand=randgen(880413),hash=Float32Array.from({length:65536},rand)
  function n(x,y){
   const i=floor(x),j=floor(y),r=x-i,t=y-j,b=(j&255)*256,c=((j+1)&255)*256
   const a=i&255,d=(i+1)&255
   return (hash[b+a]*(1-r)+hash[b+d]*r)*(1-t)+(hash[c+a]*(1-r)+hash[c+d]*r)*t
  }
  for(let y=0,j=0;y<w;y++)for(let x=0;x<w;x++,j+=4){
   const e=n(.022*x,.021*y)
   const v=y+15*n(.005*x,.014*y)+3*e+1.5*n(.058*x,.103*y)
   const u=x+8*n(.019*x,.032*y)+2*n(.092*x,.094*y)
   const band=n(u*.005,v*.035),chips=n(.079*u,.18*v)
   const detail=n(.15*x,.55*v)
   const crack=abs(n(u*.018,.006*v)-.44)
   const seam=abs(n(u*.0021,v*.057)-.47)
   const vein=abs(n(u*.004,.011*v)-.49)
   const shade=.85+e*.29+.54*(band-.5)+.33*(chips-.5)+.2*(detail-.5)+.24*(rand()-.5)
    -.41*(1-smooth(.001,.031,crack))*(1.2-chips)
    -.32*(1-smooth(.005,.052,seam))+.38*(1-smooth(.001,.012,vein))*detail
   p[j]=175*shade+band*14;p[j+1]=114*shade+band*19;p[j+2]=83*shade+e*13+band*16;p[j+3]=255
  }
  ctx.putImageData(img,0,0)
  strata=new T.CanvasTexture(tile);strata.colorSpace=T.SRGBColorSpace
  strata.wrapS=strata.wrapT=T.MirroredRepeatWrapping;strata.anisotropy=8
 }
 return new T.MeshStandardMaterial({map:strata,vertexColors:true,bumpMap:strata,bumpScale:.12,roughness:.98})
}

// World-space batches with local origins allow frustum culling outside the
// camera cone. Each outcrop uses a continuous ring mesh, including its roof.
function section(parent,mat,x,z){
 const P=[],UV=[],C=[],I=[]
 return {
  point(a,b,c,u,v,k){
   P.push(a-x,b,c-z);UV.push(u,v);C.push(k,k*.994,k*.973)
   return P.length/3-1
  },
  faces(j,n){I.push(j,j+1,j+n,j+1,j+n+1,j+n)},
  cap(a,b,c){I.push(a,b,c)},
  finish(){
   if(!P.length)return
   const geom=new T.BufferGeometry()
   for(const [key,values,stride] of [['position',P,3],['uv',UV,2],['color',C,3]])
    geom.setAttribute(key,new T.Float32BufferAttribute(values,stride))
   geom.setIndex(I);geom.computeVertexNormals();geom.computeBoundingSphere()
   const mesh=new T.Mesh(geom,mat)
   mesh.position.set(x,0,z);mesh.castShadow=mesh.receiveShadow=true
   parent.add(mesh);return mesh
  }
 }
}

// A local talus slope grades into vertical mudstone and undercut ledges.
// Variations in erosion are correlated from layer to layer so that the
// entire face reads as a continuous structure fractured by vertical joints.
function butte(batch,rand,height,x,z,rx,rz,h,n,layers){
 const y=height(x,z),seed=rand()*tau,tilt=.04*(rand()-.5),taper=.4+rand()*.31
 const tex=1/max(2,min(7,.9*h)),perimeter=PI*(rx+rz)*tex
 const rim=[],profile=[[-.35,1.02,.53],[.022,1,.73],[.18,.83,.82]]
 const grain=.8+.22*rand()
 for(let i=0;i<layers;i++){
  const q=.23+.68*(i+rand()*.52)/layers
  const edge=.82+(taper-.82)*q-.11*rand()
  profile.push([q,edge-.048,.54+rand()*.13],[q+.026,edge+.038,1.02],[q+.074,edge,.89+rand()*.23])
 }
 profile.push([.97,taper+.045,1.02],[1,taper,.99],[1.006,taper*.79,1.14])
 for(let j=0;j<n;j++){
  const a=(j+.34*(rand()-.5))/n*tau
  const r=.92+.088*sin(3*a+seed)+.052*sin(7*a-seed)+.09*(rand()-.5)
  rim.push([sin(a)*r*rx,cos(a)*r*rz,rand()*.06-.03,.022*sin(a*4+seed),.8+rand()*.26])
 }
 rim.push(rim[0])
 let previous
 for(const [f,scale,value] of profile){
  let start
  for(let j=0;j<=n;j++){
   const [a,b,gap,wave,shading]=rim[j]
   const d=scale+gap+.035*sin(f*11+seed+tau*j/n*3)
   const X=a*d+rx*f*.075*cos(seed),Z=b*d+rz*f*.06*sin(seed)
   const Y=y+h*(f+wave*(.26+.74*f))+tilt*X+.036*Z
   const edgeY=height(x+X,z+Z)
   const Y1=f<0?min(edgeY-.75,Y):Y+(edgeY-y)*max(0,1-f*2)
   const at=batch.point(x+X,Y1,z+Z,j/n*perimeter+seed,Y1*tex+.09*X,grain*value*shading)
   if(j===0)start=at
   if(previous!==undefined&&j<n)batch.faces(previous+j,n+1)
  }
  previous=start
 }
 const top=batch.point(x+rx*.075*cos(seed),y+h*1.012,z+rz*.06*sin(seed),perimeter*.5+seed,(y+h)*tex+.5,grain*1.09)
 for(let j=0;j<n;j++)batch.cap(previous+j,previous+j+1,top)
}

const landmarks=[
 // center x, z, horizontal radii, height, contour samples, ledges
 [-49,-65,10,9,22,22,7],[-32,-72,7,8,18,21,6],[-44,-82,21,8,9,21,4],
 [-63,-70,12,7,6,18,3],[-25,-66,4,4,4.9,15,2],
 [84,-122,35,16,15,32,6],[101,-110,17,10,9,25,4],
 [80,-110,12,5,4,19,3],[55,-106,9,7,6,17,3],
 [117,-135,18,19,31,23,7],[136,-130,11,15,16,20,4],
 [152,52,8,6,26,19,7],[154,72,9,8,18,21,5],
 [167,41,19,13,12,20,5],[173,88,22,16,24,22,5],
 [-155,146,35,16,13,28,5],[-181,135,17,10,22,21,6],
 [-127,136,13,9,7,18,4],[-115,148,19,12,11,20,4],
 [36,-54,14,7,5,18,3],[52,-62,14,10,9,18,3],
 [83,31,14,20,7,18,3],[-87,17,18,11,11,21,4],
 [-90,32,15,8,6,16,3],[17,83,18,11,6,23,3],
 [-22,96,28,13,10,19,4],[-51,94,16,13,16,18,4]
]
export function badlands(parent,height){
 const mat=outcropMaterial(),rand=randgen(8371),walls=[]
 const buffers=new Map()
 const patch=(x,z)=>{
  const a=Math.round(x/38)*38,b=Math.round(z/38)*38,id=a+','+b
  if(!buffers.has(id))buffers.set(id,section(parent,mat,a,b))
  return buffers.get(id)
 }
 function add(x,z,rx,rz,h,n,layers){
  if((abs(x-51)<rx+19 && abs(z+163)<rz+26)||(abs(x+172)<rx+62&&abs(z+48)<rz+36)||hypot(x-70,z-208)<max(rx,rz)+50||hypot(x+120,z-86)<max(rx,rz)+10)return
  if((hypot(x-106,z+211)-max(rx,rz)<87&&hypot(x-106,z+211)<110)||hypot(x,z)-max(rx,rz)<22||vistas.some(([,a,b])=>hypot((x-a)/(rx+3.5),(z-b)/(rz+3.5))<1))return
  butte(patch(x,z),rand,height,x,z,rx,rz,h,n,layers)
  if(h>.45)walls.push([x,z,rx,rz])
 }
 for(const f of landmarks)add(...f)
 for(let j=0;j<25;j++){
  const angle=j*tau/25,r=215+rand()*84
  const x=sin(angle)*r,z=cos(angle)*r
  const rx=11+rand()*20,rz=9+rand()*15,h=5+rand()*34
  add(x,z,rx,rz,h,17,3)
  if(j%2)add(x+rx*.93,z+rz*.47,rx*.71,rz*.6,h*.76,12,2)
 }
 const formations=walls.slice()
 for(const [x,z,rx,rz] of formations){
  const count=hypot(x,z)<180?4:2
  for(let k=0;k<count;k++){
   const a=rand()*tau,r=1+rand()*.65,size=.56+rand()**2*min(6,rx*.53)
   add(x+rx*r*sin(a),z+rz*r*cos(a),size,size*(.46+rand()*.61),size*(.18+rand()*.47),9,1)
  }
 }
 const rocks=Array.from(buffers.values(),p=>p.finish()).filter(Boolean)
 let lastX=Infinity,lastZ=Infinity,lastRange
 function updateShadows(x,z,range){
  if(lastRange===range&&hypot(x-lastX,z-lastZ)<8)return
  lastX=x;lastZ=z;lastRange=range
  for(const mesh of rocks){
   const {center,radius}=mesh.geometry.boundingSphere
   mesh.castShadow=hypot(mesh.position.x+center.x-x,mesh.position.z+center.z-z)<range+radius
  }
 }
 const test=(x,z,padding=.7)=>walls.some(([a,b,w,d])=>((x-a)/(w+padding))**2+((z-b)/(d+padding))**2<1)
 test.updateShadows=updateShadows
 return test
}

// Approximate ambient occlusion around the large cliff bases, plus dark
// wind-sorted sand pockets along the lower lee slopes. Local +Y is north.
export function shadeGround(mesh){
 const geo=mesh.geometry,pos=geo.attributes.position
 const prior=geo.attributes.color
 const rgb=new T.Float32BufferAttribute(new Float32Array(3*pos.count),3)
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j)+mesh.position.x,z=-pos.getY(j)+mesh.position.z
  let shadow=0
  for(let k=0;k<landmarks.length;k++){
   const L=landmarks[k],a=L[0],b=L[1],w=L[2],d=L[3],h=L[4]
   if(abs(x-a)>w+10||abs(z-b)>d+10)continue
   const r=max(0,hypot((x-a)/w,(z-b)/d)-.78)
   shadow=max(shadow,min(.54,h*.07)*Math.exp(-r*min(w,d)*.51))
  }
  const erosion=sin(x*.11+sin(z*.23))*cos(z*.048)+.32*sin(x*.42+z*.32)
  const l=1-.118*erosion-shadow
  rgb.setXYZ(j,l*(prior?.getX(j)??1),l*(prior?.getY(j)??1),l*(prior?.getZ(j)??1))
 }
 geo.setAttribute('color',rgb);mesh.material.vertexColors=true
 return mesh
}
