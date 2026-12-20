import * as T from 'three'
const {sin,cos,max,min,floor,hypot}=Math
const fract=n=>n-floor(n)
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
const lerp=T.MathUtils.lerp

// Feathered dust with turbulent edges. The three scales share one alpha map.
function plumeMap(rand){
 const n=96,pixels=new Uint8Array(n*n*4)
 const grid=Float32Array.from({length:64*64},rand)
 const cell=(x,y)=>grid[(x&63)+64*(y&63)]
 function noise(x,y){
  const i=floor(x),j=floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j)
  return lerp(lerp(cell(i,j),cell(i+1,j),u),lerp(cell(i,j+1),cell(i+1,j+1),u),v)
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n
  const cloud=noise(5*u,5*v)*.52+noise(14*u,14*v)*.32+noise(39*u,39*v)*.16
  const radius=2*hypot(u-.5,v-.5)
  const density=(1-smooth(.01,1,radius))*(.22+1.48*cloud*cloud)
  pixels.set([255,255,255,255*min(1,density)],4*(x+y*n))
 }
 const map=new T.DataTexture(pixels,n,n)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

// One dynamic billboard batch for the entire weather layer, including gusts.
export function stormFX(parent,height){
 let seed=73171
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const column=116,haze=62,count=column+haze+204
 const phases=Float32Array.from({length:count*4},rand)
 const geo=new T.BufferGeometry(),indices=[],uv=[]
 const pos=new T.BufferAttribute(new Float32Array(count*12),3).setUsage(T.DynamicDrawUsage)
 const shade=new T.BufferAttribute(new Float32Array(count*16),4).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<count*4;i+=4){
  indices.push(i,i+1,i+2,i,i+2,i+3)
  uv.push(0,0,1,0,1,1,0,1)
 }
 geo.setIndex(indices)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('position',pos)
 geo.setAttribute('color',shade)
 const mat=new T.MeshBasicMaterial({map:plumeMap(rand),transparent:true,vertexColors:true,depthWrite:false})
 const dust=new T.Mesh(geo,mat)
 dust.frustumCulled=false
 dust.userData.plume=true
 dust.name='Aeolian dust'
 parent.add(dust)
 const right=new T.Vector3(),up=new T.Vector3()
 let last=0,advection=0
 return (g,cam)=>{
  const t=g.time,storm=smooth(.12,.94,g.front),day=g.weather?.daylight??1
  const wind=max(0,g.wind)
  advection+=max(0,t-last)*(.8+wind*.52)
  last=t
  dust.visible=!g.survey
  if(!dust.visible)return
  right.set(1,0,0).applyQuaternion(cam.quaternion)
  up.set(0,1,0).applyQuaternion(cam.quaternion)
  const eye=cam.position
  let used=0
  function puff(x,y,z,w,h,angle,alpha,light){
   if(alpha<.001)return
   const c=cos(angle),s=sin(angle)
   const l=light*(.044+.956*day)
   for(let j=0;j<4;j++){
    const dx=(j===0||j===3?-w:w),dy=j<2?-h:h
    const a=c*dx-s*dy,b=s*dx+c*dy
    pos.setXYZ(used,x+a*right.x+b*up.x,y+a*right.y+b*up.y,z+a*right.z+b*up.z)
    shade.setXYZW(used++,l,.54*l,.285*l,alpha)
   }
  }
  // The core wanders independently of the camera. Dust lifts in narrow
  // rotating sheets and disperses downwind as the column loses coherence.
  const x=-2+15*sin(.061*t-1.2),z=-38+4.4*sin(.107*t)
  const air=smooth(0,4,wind)*(1-storm)*(.68+.32*cos(.11*t))
  if(air>.01&&hypot(eye.x-x,eye.z-z)<158){
   const ground=height(x,z),rise=17+4*sin(t*.19)
   for(let i=0;i<column;i++){
    const j=i*4,a=phases[j],b=phases[j+1],c=phases[j+2],d=phases[j+3]
    const u=fract(a+t*(.092+.042*c)),v=u*u
    const skirt=i<24
    const angle=b*6.283+t*1.54-u*5
    const r=skirt?u*4:(.33+v*1.65+.74*u)*(.45+.64*c)
    const px=x+r*cos(angle)+(skirt?0:v*4+u*sin(.81*t-6*u))
    const py=ground+(skirt?.14+u*.38:v*rise)
    const pz=z+r*sin(angle)+v*.84*cos(.73*t-3*u)
    const size=(skirt?1.6:1.25+u*2.95)*(.55+.65*d)
    const opacity=air*smooth(0,.1,u)*(1-smooth(.58,1,u))*smooth(1,6,hypot(px-eye.x,py-eye.y,pz-eye.z))
    puff(px,py,pz,size,size*(skirt?.43:1.12),skirt?.07:angle*.43,.155*opacity,.45+.32*cos(angle)+.19*u)
   }
  }
  // Wrap particles in world coordinates. A soft spherical fade hides seams
  // while driving, and keeps streaks from crossing the lens at point blank.
  if(storm>.005){
   const bearing=Math.atan2(up.x+.36*up.z,right.x+.36*right.z)
   const wrap=(offset,width)=>(fract(offset/width+.5)-.5)*width
   for(let i=column;i<count;i++){
    const j=i*4,a=phases[j],b=phases[j+1],c=phases[j+2],d=phases[j+3]
    const cloud=i<column+haze,span=cloud?28:17
    const run=advection*(.63+.42*d)
    const dx=wrap(a*span+run-eye.x,span),dz=wrap(b*span+.36*run-eye.z,span)
    const dy=wrap(c*span+.35*sin(t*1.9+13*b)-eye.y,span)
    const range=hypot(dx,dy,dz)
    const fade=smooth(.85,cloud?4:1.75,range)*(1-smooth(.33,.5,range/span))
    if(fade<=0)continue
    const w=cloud?2.5+d*2:.035+.0025*wind
    puff(eye.x+dx,eye.y+dy,eye.z+dz,w,cloud?w*.42:.009,bearing+.14*(a-.5),fade*storm*(cloud?.084:.54),.43+.52*c)
   }
  }
  geo.setDrawRange(0,used*1.5)
  pos.needsUpdate=shade.needsUpdate=true
 }
}
