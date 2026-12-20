import * as T from 'three'
export function software(){
 const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d'),textures=new WeakMap()
 let w,h,depth,out
 function setSize(a,b){
 let s=Math.min(1.35,1050/Math.max(a,b));w=domElement.width=Math.round(a*s);h=domElement.height=Math.round(b*s)
 domElement.style.width=a+'px';domElement.style.height=b+'px'
 depth=new Float32Array(w*h);out=ctx.createImageData(w,h)}
 function render(scene,camera){
 if(!out)return;const pixels=out.data;pixels.fill(0);depth.fill(Infinity)
 scene.updateMatrixWorld();camera.updateMatrixWorld()
 const clip=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),m=new T.Matrix4(),n=new T.Matrix3(),v=new T.Vector3(),normal=new T.Vector3()
 function draw(o){
 if(o.isInstancedMesh){let m=new T.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);draw({isMesh:true,material:o.material,geometry:o.geometry,matrixWorld:m.premultiply(o.matrixWorld)})}return}
 if(!o.isMesh)return
 const g=o.geometry,mat=Array.isArray(o.material)?o.material[4]||o.material[0]:o.material,idx=g.index?.array,pos=g.attributes.position,uv=g.attributes.uv,nor=g.attributes.normal
 if(!pos||!mat.color)return
 m.multiplyMatrices(clip,o.matrixWorld);n.getNormalMatrix(o.matrixWorld)
 let points=new Float32Array(pos.count*4),metal=mat.metalness||0
 for(let j=0;j<pos.count;j++){
 v.fromBufferAttribute(pos,j).applyMatrix4(m)
 if(nor)normal.fromBufferAttribute(nor,j).applyNormalMatrix(n)
 let l=normal.y*.62-normal.x*.42+normal.z*.65
 let a=j*4;points[a]=(1+v.x)*w*.5;points[a+1]=(1-v.y)*h*.5;points[a+2]=v.z
 points[a+3]=.56+.5*Math.max(0,l)+.12*normal.y+metal*(.31*Math.sin(12*normal.y+4*normal.x)+.35*Math.pow(Math.abs(normal.z),10))
 }
 let col=mat.color.clone().convertLinearToSRGB(),r=col.r*255,b=col.b*255,green=col.g*255
 let img=mat.map?.image,tex
 if(uv&&img?.getContext){if(!textures.has(img))textures.set(img,img.getContext('2d').getImageData(0,0,img.width,img.height).data);tex=textures.get(img)}
 for(let j=0;j<(idx?idx.length:pos.count);j+=3){
 let a=4*(idx?idx[j]:j),d=4*(idx?idx[j+1]:j+1),e=4*(idx?idx[j+2]:j+2)
 let x=points[a],y=points[a+1],x1=points[d],y1=points[d+1],x2=points[e],y2=points[e+1]
 let dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,det=dx*ey-dy*ex
 if(Math.abs(det)<.0001||det>0&&mat.side===0)continue
 let left=Math.max(0,Math.ceil(Math.min(x,x1,x2))),right=Math.min(w-1,Math.floor(Math.max(x,x1,x2))),bottom=Math.min(h-1,Math.floor(Math.max(y,y1,y2)))
 for(let py=Math.max(0,Math.ceil(Math.min(y,y1,y2)));py<=bottom;py++)for(let px=left;px<=right;px++){
 let u=((px-x)*ey-(py-y)*ex)/det,vv=((py-y)*dx-(px-x)*dy)/det,t=1-u-vv
 if(u<0||vv<0||t<0)continue
 let k=py*w+px,z=points[a+2]*t+points[d+2]*u+points[e+2]*vv
 if(z>=depth[k]||z>1||z< -1)continue
 let previous=depth[k];depth[k]=z;k*=4
 let light=points[a+3]*t+points[d+3]*u+points[e+3]*vv
 if(mat.isMeshBasicMaterial)light=1
 if(mat.emissiveIntensity&&mat.emissive?.getHex())light+=mat.emissiveIntensity*.6
 const vc=g.attributes.color
 if(vc&&mat.vertexColors)light*=Math.sqrt((vc.getX(a/4)+vc.getY(a/4)+vc.getZ(a/4))/3)
 if(tex){
 let tx=uv.getX(a/4)*t+uv.getX(d/4)*u+uv.getX(e/4)*vv,ty=uv.getY(a/4)*t+uv.getY(d/4)*u+uv.getY(e/4)*vv
 if(mat.map.wrapS===T.RepeatWrapping)tx=(tx*mat.map.repeat.x%1+1)%1
 if(mat.map.wrapT===T.RepeatWrapping)ty=(ty*mat.map.repeat.y%1+1)%1
 let q=4*(Math.floor(Math.min(.999999,Math.max(0,tx))*img.width)+img.width*Math.floor(Math.min(.999999,Math.max(0,1-ty))*img.height))
 if(tex[q+3]<255*(mat.alphaTest||.001)){depth[k/4]=previous;continue}
 pixels[k]=tex[q]*light*r/255;pixels[k+1]=tex[q+1]*light*green/255;pixels[k+2]=tex[q+2]*light*b/255
 }else{pixels[k]=r*light;pixels[k+1]=green*light;pixels[k+2]=b*light}
 pixels[k+3]=255
 }
 }
 }
 scene.traverseVisible(draw)
 ctx.putImageData(out,0,0)}
 return {domElement,setSize,render,setPixelRatio(){},dispose(){}}
}
