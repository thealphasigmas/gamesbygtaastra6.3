import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Flatten rigid sections separately. Moving joints, removable equipment and
// active indicators keep independent transforms or stay outside the batch.
export function consolidate(root,retain=[]){
 const map=new Map()
 const add=o=>{
 if(retain.includes(o))return
 if(o.isMesh){
 const m=o.material
 const id=[m.map?.uuid,m.color.getHex(),m.type,m.side,m.roughness,m.metalness,m.vertexColors,o.castShadow,o.receiveShadow].join('/')
 if(!map.has(id))map.set(id,[])
 map.get(id).push(o)
 }
 o.children.forEach(add)
 }
 root.updateWorldMatrix(true,true)
 const local=root.matrixWorld.clone().invert()
 add(root)
 for(const list of map.values()){
 if(list.length<2)continue
 const geometries=list.map(o=>{
 const g=o.geometry.clone()
 if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()])
 return g.applyMatrix4(new T.Matrix4().multiplyMatrices(local,o.matrixWorld))
 })
 const geom=mergeGeometries(geometries)
 if(!geom)continue
 const first=list[0],combined=new T.Mesh(geom,first.material)
 combined.castShadow=first.castShadow;combined.receiveShadow=first.receiveShadow
 list.forEach(o=>o.removeFromParent())
 root.add(combined)
 }
}
