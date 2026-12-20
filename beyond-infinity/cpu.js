import {raster} from './raster.js'
import * as T from 'three'
// Software projection for browsers with GPU acceleration disabled.
export function software(){
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),V=T.Vector3,cache=new Map()
let w,h,camera,focal,last=-1,skyLayer=document.createElement('canvas'),skyKey=''
function pixels(t){
 if(cache.has(t))return cache.get(t)
 if(!t?.image?.width)return null
 let c=document.createElement('canvas');c.width=2048;c.height=1024
 let g=c.getContext('2d',{willReadFrequently:true});g.drawImage(t.image,0,0,c.width,c.height)
 let a=g.getImageData(0,0,c.width,c.height).data;cache.set(t,a);return a
}
const proj=v=>{v.project(camera);v.x=(v.x+1)*w*.5;v.y=(1-v.y)*h*.5;return v}
function globe(o){
 let center=o.getWorldPosition(new V()),d=center.distanceTo(camera.position),scale=o.getWorldScale(new V()).x
 if(d<=scale)return
 let p=proj(center.clone()),r=focal*scale/Math.sqrt(d*d-scale*scale)
 if(p.z>1||r<.5)return
 let u=o.material.uniforms,day=pixels(u.day.value),earth=u.earth.value,sun=u.sun.value,night=earth&&pixels(u.night.value),cloud=earth&&pixels(u.cloud.value)
 if(!day)return
 let dir=camera.position.clone().sub(center).normalize(),right=new V(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right)
 let mat=new T.Matrix4().makeBasis(right,up,dir),m=new T.Matrix4().makeRotationFromQuaternion(o.getWorldQuaternion(new T.Quaternion()).invert()).multiply(mat).elements
 let light=new V(-.88,.49,.26).normalize().applyMatrix4(mat.invert())
 let left=Math.max(0,Math.floor(p.x-r-1)),top=Math.max(0,Math.floor(p.y-r-1)),W=Math.min(w-left,Math.ceil(r*2+3)),H=Math.min(h-top,Math.ceil(r*2+3))
 if(W<1||H<1||p.x+r<0||p.y+r<0)return
 if(earth||sun){
 let radius=sun?1.55:1.14,g=ctx.createRadialGradient(p.x,p.y,r*.99,p.x,p.y,r*radius)
 g.addColorStop(0,sun?'#ff9d33bb':'#4fafffcc');g.addColorStop(.32,sun?'#ff883142':'#177be933');g.addColorStop(1,'#1867ac00');ctx.fillStyle=g;ctx.fillRect(p.x-r*radius,p.y-r*radius,2*r*radius,2*r*radius)
 }
 let im=ctx.getImageData(left,top,W,H),data=im.data
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let x=(i+left-p.x)/r,y=(p.y-j-top)/r,z=1-x*x-y*y
 if(z<0)continue
 z=Math.sqrt(z)
 let a=m[0]*x+m[4]*y+m[8]*z,b=m[1]*x+m[5]*y+m[9]*z,c=m[2]*x+m[6]*y+m[10]*z
 let U=1024+Math.atan2(c,a)*325.94932,VV=Math.min(1023,Math.floor(512-Math.asin(Math.min(1,Math.max(-1,b)))*325.94932)),idx=(VV*2048+(U&2047))*4
 // Three.js equirectangular longitude increases towards local -Z.
 idx=(VV*2048+((2048-U)&2047))*4
 let dot=x*light.x+y*light.y+z*light.z,k=Math.min(1,Math.max(0,(dot+.14)/.42));k=k*k*(3-2*k)
 let brightness=sun?1.18:.06+k*(.33+.85*Math.sqrt(Math.max(0,dot))),ed=1-z,haze=(ed**3*.75+ed**12*.79)*(.18+.82*Math.max(0,Math.min(1,(dot+.45)*1.2)))*u.haze.value
 let clouds=cloud?cloud[(VV*2048+((2048-U+2048*u.t.value)&2047))*4]/255:0
 let off=(j*W+i)*4
 for(let channel=0;channel<3;channel++){
 let base=day[idx+channel]*(1-clouds)+255*clouds,lights=night?night[idx+channel]*(1-k)*[1.12,.74,.47][channel]:0
 data[off+channel]=brightness*(base+(earth?[3,17,38][channel]*ed:0))+lights+haze*[57,153,255][channel]
 }
 data[off+3]=255
 }
 ctx.putImageData(im,left,top)
}
function path(ps){ctx.beginPath();ctx.moveTo(ps[0].x,ps[0].y);for(let i=1;i<ps.length;i++)ctx.lineTo(ps[i].x,ps[i].y);ctx.closePath()}
function dots(o,isSky){
 let ps=o.geometry.attributes.position.array,cs=o.geometry.attributes.color.array,mat=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld).elements
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<ps.length;i+=3){let x=ps[i],y=ps[i+1],z=ps[i+2],q=mat[3]*x+mat[7]*y+mat[11]*z+mat[15];if(q<.01)continue
 let X=(1+(mat[0]*x+mat[4]*y+mat[8]*z+mat[12])/q)*w*.5,Y=(1-(mat[1]*x+mat[5]*y+mat[9]*z+mat[13])/q)*h*.5;if(X<0||X>w||Y<0||Y>h)continue
 ctx.fillStyle=isSky?'#c7deff':cs[i]>cs[i+2]?'#ffd1a1':'#8caeff';ctx.globalAlpha=Math.min(1,cs[i+1]*(isSky?1.3:.64));let sz=isSky?.65+cs[i]*1.15:Math.min(4,.007*focal/q);ctx.fillRect(X,Y,sz,sz)}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}
function render(scene,cam){
 let now=performance.now();if(now-last<27)return;last=now
 camera=cam;scene.updateMatrixWorld();cam.updateMatrixWorld();focal=h*cam.projectionMatrix.elements[5]/2
 let meshes=[],globes=[],L=new V(-.7,.65,.45).normalize()
 ctx.fillStyle="#000";ctx.fillRect(0,0,w,h);if(scene.background?.image)ctx.drawImage(scene.background.image,0,0,w,h);scene.traverseVisible(o=>{
 if(o.isPoints){dots(o,o.parent===scene);return}
 if(!o.geometry)return
 let g=o.geometry
 if(g.type==='SphereGeometry'&&o.material.isShaderMaterial){
 if(g.parameters.radius===600){
 let img=o.material.uniforms.day.value.image
 let key=[w,h,cam.quaternion.toArray().map(n=>n.toFixed(3)),img?.width].join()
 if(skyKey!==key){skyLayer.width=w;skyLayer.height=h;let bg=skyLayer.getContext('2d');bg.fillStyle='#030812';bg.fillRect(0,0,w,h)
 if(img?.width){bg.translate(w*.5,h*.5);bg.rotate(-.41+cam.rotation.z);bg.globalCompositeOperation='lighter';bg.globalAlpha=.69;let W=Math.max(w,h)*2.5;bg.drawImage(img,-W*.5+cam.rotation.y*w*.18,-W*.25+cam.rotation.x*h*.18,W,W*.5)}
 skyKey=key}
 ctx.drawImage(skyLayer,0,0)
 }else if(o.material.uniforms.day)globes.push(o)
 return
 }
 if(o.userData.planetRing){globes.push(o);return}
 if(o.userData.rotorBlur)return
 if(o.isLineLoop){let p=g.attributes.position;path(Array.from({length:p.count},(_,i)=>proj(new V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))));ctx.strokeStyle='#759dc452';ctx.stroke();return}
 if(o.isMesh)meshes.push(o)
 })
 function rings(o,near){
 let middle=o.getWorldPosition(new V()).distanceTo(cam.position)
 for(let j=0;j<47;j++){
 let rad=1.15+j*.024;ctx.strokeStyle=j===29||j===30?'#181b2660':'rgba(215,195,161,'+(.48+.25*Math.cos(j*8))+')';ctx.lineWidth=Math.max(.6,.025*o.getWorldScale(new V()).x*focal/middle);ctx.beginPath();let open=false
 for(let i=0;i<=160;i++){let a=i*Math.PI/80,p=new V(Math.cos(a)*rad,Math.sin(a)*rad,0).applyMatrix4(o.matrixWorld);if((p.distanceTo(cam.position)<middle+.46/middle)!==near){open=false;continue}proj(p);if(!open)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);open=true}ctx.stroke()}
 }
 let ring=globes.find(o=>o.userData.planetRing);if(ring)rings(ring,false)
 globes.filter(o=>o!==ring).sort((a,b)=>b.getWorldPosition(new V()).distanceTo(cam.position)-a.getWorldPosition(new V()).distanceTo(cam.position)).forEach(globe)
 if(ring)rings(ring,true)
 raster(ctx,cam,meshes,scene.fog)
}
let quality=1;return {domElement:canvas,render,setPixelRatio(n){quality=n},setSize(W,H){let factor=Math.min(quality,(quality<.6?560:quality<1?800:quality>1.6?1536:1152)/W,(quality<.6?390:quality<1?550:quality>1.6?980:800)/H);w=canvas.width=W*factor;h=canvas.height=H*factor;canvas.style.width=W+'px';canvas.style.height=H+'px'}}
}
