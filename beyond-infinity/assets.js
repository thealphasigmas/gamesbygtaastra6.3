import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader.js'
const loader=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('./draco/'))
const files={}
export function nasa(parent,name,size,y=0,rotate=0,ready){
 const holder=new T.Group();parent.add(holder)
 files[name]??=loader.loadAsync('./models/'+name+'.glb')
 files[name].then(({scene})=>{
 let obj=scene.clone(true)
 obj.traverse(n=>{if(n.isMesh){n.material=n.material.clone();n.material.metalness=Math.min(.38,n.material.metalness);n.material.roughness=Math.max(.3,n.material.roughness);n.castShadow=true;n.receiveShadow=true}})
 const bb=new T.Box3().setFromObject(obj),c=bb.getCenter(new T.Vector3()),d=bb.getSize(new T.Vector3())
 let scale=size/(name==='curiosity'?d.x:name==='saturn'?d.y:Math.max(d.x,d.y,d.z))
 obj.position.sub(new T.Vector3(c.x,bb.min.y,c.z))
 holder.add(obj);holder.position.y=y;holder.scale.setScalar(scale);holder.rotation.y=rotate;ready?.(holder)
 }).catch(e=>console.error('Model unavailable',name,e))
 return holder
}
export function canopy(radius,height,lines=32){
 let root=new T.Group(),a=new T.Vector3(),b=new T.Vector3()
 for(let i=0;i<lines;i++){
 let cloth=new T.SphereGeometry(radius,5,14,Math.PI*2*i/lines,Math.PI*2/lines,.09,1.32),p=cloth.attributes.position
 for(let j=0;j<p.count;j++){let f=.978+.022*Math.sin(j%6*Math.PI/5);p.setXYZ(j,p.getX(j)*f,p.getY(j)*.67*f,p.getZ(j)*f)}
 cloth.computeVertexNormals()
 let panel=new T.Mesh(cloth,new T.MeshStandardMaterial({color:i%4<2?0xc52e13:0xfff5df,side:T.DoubleSide,roughness:.85}))
 panel.position.y=height;root.add(panel)
 a.set(0,0,0);b.fromBufferAttribute(p,p.count-1).add(panel.position)
 root.add(rod(a,b,.004*radius,0x46342b))
 }
 return root
}
export function rod(a,b,r,c){
 let v=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),6),new T.MeshStandardMaterial({color:c}))
 o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
