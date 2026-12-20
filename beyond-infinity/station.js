import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function station06(parent,height){
 const hub=new T.Group(),parts=[]
 hub.position.set(-120,height(-120,84)+.15,84)
 hub.rotation.z=-.07;parent.add(hub)
 function part(x,y,z,w,h,d,color,shape=new T.BoxGeometry()){
 const geo=shape.scale(w,h,d).translate(x,y,z)
 const c=new T.Color(color),rgb=[]
 for(let i=0;i<geo.attributes.position.count;i++)rgb.push(c.r,c.g,c.b)
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));parts.push(geo)
 }
 const shell=0xb0a393,dark=0x292628,red=0xb94e25
 part(0,1.42,0,5.8,2.44,3,shell)
 for(let i=-2;i<=2;i++){
 part(i,1.5,0,.078,2.55,3.08,dark)
 part(i+.48,1.7,1.55,.76,.62,.08,dark)
 part(i+.48,1.73,1.6,.66,.47,.02,0x32434b)
 part(i,1.07,1.56,.95,.14,.05,red)
 }
 for(const x of [-2.87,2.87]){
 part(x,1.38,0,.18,2.78,3.2,dark)
 part(x,.28,0,.34,1.6,2.9,dark)
 }
 part(-1.5,1.12,1.62,1.18,2.34,.26,dark);part(-1.5,1.12,1.78,1,2.17,.08,red)
 part(-1.5,1.7,1.84,.76,.38,.05,dark)
 part(2,4.2,0,.09,3.2,.09,dark)
 for(let i=0;i<5;i++)part(2,5.6-i*.25,0,.84+i*.14,.04,.06,shell)
 for(let i=0;i<9;i++)part(-.9,2.93,i*.27-1.1,3,.09,.25,0x223441)
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.79}))
 mesh.castShadow=true;hub.add(mesh)
 const lamp=new T.Mesh(new T.SphereGeometry(.12,8,6),new T.MeshBasicMaterial({color:0xff6524}))
 lamp.position.set(2,5.9,0);hub.add(lamp)
 return t=>lamp.visible=t%1.8<.55
}
