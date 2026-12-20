import {stamp} from './shadow.js'
// Perspective-correct, depth-tested triangles for devices without WebGL2.
import * as T from 'three'
const maps=new WeakMap(),colors=new WeakMap()
function bitmap(map){
 if(!map?.image?.width)return
 if(map.isDataTexture)return {a:map.image.data,w:map.image.width,h:map.image.height}
 if(maps.has(map))return maps.get(map)
 const img=map.image,c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=Math.min(img.width,1024);c.height=Math.min(img.height,1024)
 g.drawImage(img,0,0,c.width,c.height)
 const out={a:g.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}
 maps.set(map,out);return out
}
let zbuf=new Float32Array(),pool=new WeakMap()
export function raster(ctx,cam,meshes,fog){
 if(!meshes.length)return
 const W=ctx.canvas.width,H=ctx.canvas.height,im=ctx.getImageData(0,0,W,H),pix=im.data
 if(zbuf.length!==W*H)zbuf=new Float32Array(W*H)
 zbuf.fill(0)
 const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),mv=new T.Matrix4(),normal=new T.Matrix3()
 const env=cam.userData.env,haze=fog?.color.clone().convertLinearToSRGB().multiplyScalar(255),shadow=env&&stamp(meshes,env.sun)
 const sun=env?.sun||new T.Vector3(-.68,.59,.42).normalize(),local=new T.Vector3()
 const frustum=new T.Frustum().setFromProjectionMatrix(vp)
 meshes.sort((a,b)=>Number(!!a.userData.plume)-Number(!!b.userData.plume))
 for(const o of meshes){
 if(o.frustumCulled&&!frustum.intersectsObject(o))continue
 let g=o.geometry,mat=o.material,pt=g.attributes.position,uv=g.attributes.uv,ns=g.attributes.normal,index=g.index?.array
 if(!mat?.color||!pt)continue
 let base=colors.get(mat)
 if(!base||mat.userData?.dust){base=mat.color.clone().convertLinearToSRGB();colors.set(mat,base)}
 const tx=bitmap(mat.map),m=mv.multiplyMatrices(vp,o.matrixWorld).elements
 const rep=mat.map?.repeat,flip=mat.map?.flipY
 let a=pool.get(g)
 if(!a||a.length<pt.count*6){a=new Float32Array(pt.count*6);pool.set(g,a)}
 local.copy(sun).applyMatrix3(normal.getNormalMatrix(o.matrixWorld).transpose()).normalize()
 for(let i=0,j=0;i<pt.count;i++,j+=6){
 const x=pt.getX(i),y=pt.getY(i),z=pt.getZ(i),q=1/(m[3]*x+m[7]*y+m[11]*z+m[15])
 a[j]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*q)*W*.5;a[j+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*q)*H*.5;a[j+2]=q
 a[j+3]=tx?uv.getX(i)*q*rep.x:0;a[j+4]=tx?(flip?1-uv.getY(i):uv.getY(i))*q*rep.y:0
 let d=ns?local.x*ns.getX(i)+local.y*ns.getY(i)+local.z*ns.getZ(i):.75
 a[j+5]=(g.attributes.color?.getX(i)??1)*(env?.power??1)*(mat.isMeshBasicMaterial?1:env?.lunar ? .19+1.67*Math.max(0,d):Math.max(.28,.49+.68*d)+.12*Math.max(0,d)**9)
 }
 const total=Math.min(g.drawRange.start+g.drawRange.count,index?.length||pt.count)
 for(let t=g.drawRange.start;t<total;t+=3){
 let i=(index?index[t]:t)*6,j=(index?index[t+1]:t+1)*6,k=(index?index[t+2]:t+2)*6
 let x=a[i],y=a[i+1],x1=a[j],y1=a[j+1],x2=a[k],y2=a[k+1],q=a[i+2],q1=a[j+2],q2=a[k+2]
 if(q<=0||q1<=0||q2<=0)continue
 let det=(y1-y2)*(x-x2)+(x2-x1)*(y-y2)
 if(Math.abs(det)<.04)continue
 let xl=Math.max(0,Math.ceil(Math.min(x,x1,x2))),xr=Math.min(W-1,Math.floor(Math.max(x,x1,x2))),yt=Math.max(0,Math.ceil(Math.min(y,y1,y2))),yb=Math.min(H-1,Math.floor(Math.max(y,y1,y2)))
 if(xl>xr||yt>yb)continue
 let dx=(y1-y2)/det,dy=(x2-x1)/det,bx=(y2-y)/det,by=(x-x2)/det
 let haz=fog?1-Math.exp(-((fog.density*3/(q+q1+q2))**2)):0
 for(let v=yt;v<=yb;v++){
 let r=dx*(xl-x2)+dy*(v-y2),s=bx*(xl-x2)+by*(v-y2),off=v*W+xl
 for(let u=xl;u<=xr;u++,r+=dx,s+=bx,off++){
 let l=1-r-s;if(r<-.00001||s<-.00001||l<-.00001)continue
 let z=r*q+s*q1+l*q2;if(z<zbuf[off])continue
 let R=255,G=255,B=255,shade=1
 if(tx){
 let U=(a[i+3]*r+a[j+3]*s+a[k+3]*l)/z,V=(a[i+4]*r+a[j+4]*s+a[k+4]*l)/z
 let uu=U-Math.floor(U),vv=V-Math.floor(V)
 if(mat.map.wrapS===T.MirroredRepeatWrapping&&(Math.floor(U)&1))uu=1-uu
 if(mat.map.wrapT===T.MirroredRepeatWrapping&&(Math.floor(V)&1))vv=1-vv
 let ii=4*(Math.min(tx.w-1,tx.w*uu|0)+tx.w*Math.min(tx.h-1,tx.h*vv|0))
 if(o.userData.plume){
 const alpha=g.attributes.color.getW(i/6)*tx.a[ii+3]/255
 if(alpha>.001){
 const luminance=Math.sqrt(g.attributes.color.getX(i/6))*alpha
 pix[off*4]+=(224*luminance-pix[off*4]*alpha)
 pix[off*4+1]+=(167*luminance-pix[off*4+1]*alpha)
 pix[off*4+2]+=(120*luminance-pix[off*4+2]*alpha)
 }
 continue
 }
 if(o.userData.contact){
 const X=(U/rep.x-.5)*(o.userData.span||140)-(o.userData.cx||0),Z=(V/rep.y-.5)*(o.userData.span||140)-(o.userData.cz||0)
 if(shadow?.(X,Z))shade*=.53
 if(Math.abs(X)<4&&Math.abs(Z)<4){
 const body=Math.exp(-.63*((X-.35)**2+(Z+.33)**2))
 const wheel=Math.exp(-15*((Math.abs(X)-1.12)**2+Math.min(Z**2,(Math.abs(Z)-1.1)**2)))
 shade*=1-o.userData.contact*Math.min(.78,.39*body+.54*wheel)
 }
 }
 R=tx.a[ii];G=tx.a[ii+1];B=tx.a[ii+2]
 if(o.userData.lunar){
 let x=(U/rep.x-.5)*90,z=(V/rep.y-.5)*90
 shade=shadow?.(x,z)?.145:1-.54*Math.exp(-.8*((x-.57)**2+(z+.4)**2))
 }
 }
 let b=shade*(a[i+5]*r+a[j+5]*s+a[k+5]*l)*(1-haz)
 pix[off*4]=R*base.r*b+haz*(haze?.r??224);pix[off*4+1]=G*base.g*b+haz*(haze?.g??166);pix[off*4+2]=B*base.b*b+haz*(haze?.b??124);pix[off*4+3]=255;zbuf[off]=z
 }
 }
 }
 }
 ctx.putImageData(im,0,0)
}
