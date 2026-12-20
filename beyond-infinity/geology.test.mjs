import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {rubble,scree} from './terrain.js'

test('all nine geological variants have stable UVs and finite normal, tint and shape data',()=>{
 const samples=rubble(155),replay=rubble(155)
 assert.equal(samples.length,9)
 samples.forEach((g,j)=>{
  const {position,normal,color,uv}=g.attributes
  for(const attribute of [normal,color,uv]){
   assert.equal(attribute.count,position.count)
   assert.ok(attribute.array.every(Number.isFinite))
  }
  assert.deepEqual(position.array,replay[j].attributes.position.array)
 })
})

test('batching rocks preserves positions and the landing pad exclusion zone',()=>{
 const root=new Group(),bank=scree(root,true)
 root.rotation.x=-Math.PI/2;root.position.y=-.45
 const shape=rubble(2)[0],material=new MeshStandardMaterial({vertexColors:true})
 const wanted=[]
 for(const x of [-4.2,-4.1,-3.9,1,3.9,4.2,5]){
  const o=new Mesh(shape,material)
  o.position.x=x
  bank.place(o)
  wanted.push(new Vector3().fromBufferAttribute(shape.attributes.position,0).add(new Vector3(x,0,0)))
 }
 bank.bake()
 root.updateMatrixWorld(true)
 let visible=0
 const actual=[]
 for(const patch of root.children){
  for(const rock of patch.children){
   const points=rock.geometry.attributes.position
   for(let i=0;i<points.count;i+=shape.attributes.position.count){
    const v=new Vector3().fromBufferAttribute(points,i).applyMatrix4(rock.matrixWorld)
    actual.push(root.worldToLocal(v))
    if(patch.position.length()>4)visible++
   }
  }
 }
 assert.equal(visible,4)
 assert.equal(actual.length,wanted.length)
 for(const v of wanted)assert.ok(actual.some(p=>p.distanceTo(v)<.00001))
})
