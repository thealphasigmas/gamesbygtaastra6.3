import * as T from 'three'
import {consolidate} from './evaBatch.js'
const loader=new T.TextureLoader()
export function soil(name,n){
 function map(suffix){
 const t=loader.load('./maps/'+name+suffix+'.jpg')
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(n,n);t.anisotropy=8
 return t
 }
 const albedo=map('');albedo.colorSpace=T.SRGBColorSpace
 const material=new T.MeshStandardMaterial({map:albedo,bumpMap:map('-height'),bumpScale:.19,roughness:.97})
 material.customProgramCacheKey=()=>name==='aeolis'?'windward-v2':'lunar-v1'
 // A second, oblique sample breaks up the mirror repeats on long sightlines.
 // Keep the original UV space intact for wheel tracks and contact shadows.
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 st=vMapUv;
   vec2 detail=mat2(3.4,1.85,-1.85,3.4)*st;
   vec3 sand=texture2D(map,st).rgb;
   vec3 grit=texture2D(map,detail).rgb;
   float closeRange=1.-smoothstep(3.,17.,length(vViewPosition));
   float seam=abs(cos(11.*st.x+sin(12.*st.y)))*.09;
   vec3 local=texture2D(map,st*.193+vec2(.33,.37)).rgb;
   vec3 surface=mix(mix(sand,grit,.16+.15*closeRange+seam),local,.16);
   ${name==='aeolis'?`
    // At ground level, resolve wind sorting and asymmetric ripple crests.
    // fwidth removes the ripple normal contribution before temporal aliasing.
    float swath=sin(st.x*1.42+st.y*.83+local.r*1.24);
    float ripple=dot(st,vec2(102.0,182.0))+3.8*sin(7.91*st.x+2.23*st.y)+1.2*sin(12.78*st.y-2.76*st.x);
    float resolve=1.0-smoothstep(.45,2.7,fwidth(ripple));
    float gritMask=smoothstep(.02,.43,sand.r)*smoothstep(-.15,.79,swath);
    float wash=gritMask*resolve*(.067*sin(ripple)+.027*sin(2.0*ripple+.7));
    vec3 fines=texture2D(map,detail*3.9+vec2(.32,.77)).rgb;
    surface*=1.0+wash+.081*swath;
    surface+=.23*closeRange*(fines-0.5*(local+grit));
    surface=max(surface,vec3(.009));
   `:''}
   diffuseColor.rgb*=surface;
  `)
 }
 return material
}

let bedding
// Thin eroded laminae with local fractures and lighter inclusions.
export function stone(color){
 if(!bedding){
  const tile=document.createElement('canvas');tile.width=tile.height=384
  const ctx=tile.getContext('2d'),im=ctx.createImageData(384,384)
  let s=35971
  const rand=()=>((s=s*16807%2147483647)/2147483647)
  const grid=Float32Array.from({length:65536},rand)
  function noise(x,y){
   const u=Math.floor(x),v=Math.floor(y)
   const a=x-u,b=y-v
   const n=(i,j)=>grid[(i&255)+256*(j&255)]
   return (n(u,v)*(1-a)+n(u+1,v)*a)*(1-b)+(n(u,v+1)*(1-a)+n(u+1,v+1)*a)*b
  }
  for(let y=0;y<384;y++)for(let x=0;x<384;x++){
   const j=(x+384*y)*4
   const w=y+7*noise(x*.014,y*.02)+1.5*noise(x*.076,y*.11)
   const layers=noise(x*.006,w*.097)
   const micro=noise(x*.28,w*.39)
   const vein=Math.max(0,1-210*Math.abs(noise(x*.021,w*.013)-.4))
   const l=143+47*layers+39*micro+31*noise(x*.032,w*.19)+32*(rand()-.5)+79*vein
   im.data[j]=l;im.data[j+1]=l;im.data[j+2]=l;im.data[j+3]=255
  }
  ctx.putImageData(im,0,0)
  bedding=new T.CanvasTexture(tile);bedding.wrapS=bedding.wrapT=T.MirroredRepeatWrapping
  bedding.colorSpace=T.SRGBColorSpace;bedding.anisotropy=4
 }
 return new T.MeshStandardMaterial({map:bedding,color,vertexColors:true,roughness:.92,bumpMap:bedding,bumpScale:.39})
}
export function rubble(seed){
 const shapes=[]
 for(let i=0;i<9;i++){
 const g=new T.DodecahedronGeometry(1,i%3===0?1:0),a=g.attributes.position,uv=g.attributes.uv
 const c=new T.BufferAttribute(new Float32Array(a.count*3),3)
 for(let j=0;j<a.count;j++){
 const x=a.getX(j),y=a.getY(j),z=a.getZ(j)
 const r=.94+.16*Math.sin(x*9+i+y*13+3*z+seed)+.078*Math.cos(x*4-y*11+6*z)
 const h=Math.min(y*r,.51+.21*Math.sin(i*5+seed)+x*.18-z*.097)
 a.setXYZ(j,x*r+y*.27,h,z*r)
 uv.setXY(j,.47*x+.27*z+.11*i,.39*h+.08*z+.27*i)
 const k=.83+.21*h+.14*Math.sin(x*17+y*26+z*3)
 c.setXYZ(j,k,k,k)
 }
 g.setAttribute('color',c);g.computeVertexNormals();shapes.push(g)
 }
 return shapes
}
// Rigid spatial batches keep the number of draw calls bounded. Keep local
// origins close to each group for shadow projection and horizon culling.
export function scree(parent,lunar=false){
 const patches=new Map()
 const width=lunar?9:23
 return {
  place(rock){
   const {x,y,z}=rock.position
   const pad=lunar&&rock.position.length()<=4
   const center=t=>lunar?(pad?0:width*(Math.floor(t/width)+.5)):width*Math.round(t/width)
   const u=center(x),v=center(lunar?y:z)
   const key=[u,v,pad].join()
   if(!patches.has(key)){
    const patch=new T.Group()
    if(lunar){
     // The piloted lunar landing hides only the rocks within the pad.
     patch.position.set(u,v,0)
    }else patch.position.set(u,0,v)
    parent.add(patch);patches.set(key,patch)
   }
   const patch=patches.get(key)
   rock.position.sub(patch.position);patch.add(rock)
  },
  bake(){for(const patch of patches.values())consolidate(patch)}
 }
}
export function makeMoon(){
 let seed=3124
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const impacts=[]
 for(let i=0;i<66;i++){
 let a=rand()*6.28,r=.3+rand()**2*4.6,d=3+r+rand()*32
 impacts.push([Math.sin(a)*d,Math.cos(a)*d,r])
 }
 impacts.push([-3.9,1.3,1.18],[3.6,-2,1.46],[-1,-8,3.5])
 function level(x,z){
 let d=Math.hypot(x,z),f=Math.min(1,Math.max(0,(d-2.65)*.69))
 let h=.033*Math.sin(4*x-z)*Math.sin(3*z+x*1.6)+.14*Math.sin(x*.77)*Math.cos(z*.46)+.055*Math.sin(z*3.1-x)*Math.cos(2*x)+.023*Math.sin(9*x+z)*Math.cos(z*6)
 for(let [u,v,r] of impacts){
 if(Math.abs(x-u)>1.7*r||Math.abs(z-v)>1.7*r)continue
 const az=Math.atan2(x-u,z-v)
 const q=Math.hypot(x-u,z-v)/r*(1+.064*Math.sin(5*az+r)+.025*Math.sin(13*az-u))
 h+=r*(.077*Math.exp(-22*(q-1)**2)-.18*Math.max(0,1-q*q))
 }
 return .63*f*h+.4*Math.max(0,d-14)*(.056+.033*Math.sin(x*.34+z*.41)+.017*Math.sin(z*.72-x*.6)+.009*Math.cos(x*2+z*1.87))
 }
 const geo=new T.PlaneGeometry(90,90,204,204),p=geo.attributes.position,uv=geo.attributes.uv
 const warp=t=>t*(.186+.814*(t/45)**2)
 for(let j=0;j<p.count;j++){
 let x=warp(p.getX(j)),z=-warp(p.getY(j))
 p.setXYZ(j,x,-z,level(x,z));uv.setXY(j,.5+x/90,.5-z/90)
 }
 geo.computeVertexNormals()
 const ground=new T.Mesh(geo,soil('regolith',9));ground.rotation.x=-Math.PI/2;ground.position.y=-.45;ground.receiveShadow=true;ground.userData.lunar=true
 const bank=scree(ground,true)
 const rock=rubble(2),mats=[0x989696,0xaaa8a6,0x787677,0xc1bfbb].map(stone)
 for(let j=0;j<880;j++){
 let d=1.65+rand()**1.65*28,a=rand()*6.28,x=Math.cos(a)*d,z=Math.sin(a)*d,r=.006+rand()**5*Math.min(.58,.014*d**1.32)
 let o=new T.Mesh(rock[j%9],mats[j%4]);o.position.set(x,-z,level(x,z));o.rotation.set(rand()*.5,rand()*.23,a)
 o.scale.set(r*1.54,r,r*(.38+rand()*.64));o.castShadow=o.receiveShadow=true
 bank.place(o)
 }
 bank.bake()
 // Close the distant horizon with broken caldera walls behind the playable patch.
 const ring=new T.PlaneGeometry(1,1,192,8),ra=ring.attributes.position,ru=ring.attributes.uv
 for(let j=0;j<ra.count;j++){
 const q=ru.getY(j),a=ru.getX(j)*Math.PI*2
 const r=39+48*q
 const crest=3+2.3*Math.sin(a*3)+1.42*Math.sin(11*a)+.84*Math.sin(23*a)+.41*Math.sin(71*a)
 const h=-1+q*(3+crest)+.28*Math.sin(a*42+q*11)
 ra.setXYZ(j,r*Math.sin(a),r*Math.cos(a),h)
 ru.setXY(j,a*.5,q*.27)
 }
 ring.computeVertexNormals()
 const rim=new T.Mesh(ring,ground.material.clone())
 rim.material.onBeforeCompile=ground.material.onBeforeCompile
 // Keep the rim outside the artificial landing pad's exclusion volume.
 rim.position.y=39;ring.translate(0,-39,0)
 rim.material.color.setHex(0xadaaa9);rim.material.side=T.DoubleSide;ground.add(rim)
 return ground
}
