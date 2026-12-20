import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,PlaneGeometry,MeshStandardMaterial} from 'three'
import {badlands,duneHeight,vistas,shadeGround} from './badlands.js'

test('free-roam vistas and camp remain clear of all mesa footprints',()=>{
 const root=new Group(),blocked=badlands(root,duneHeight)
 for(const [,x,z] of [...vistas,['Lander',-48,60],['Airlock',3,-.5]]){
  assert.equal(blocked(x,z,3.5),false)
  assert.ok(Number.isFinite(duneHeight(x,z)))
 }
 for(let x=-18;x<=18;x+=3)for(let z=-18;z<=18;z+=3)assert.ok(!blocked(x,z))
 assert.ok(blocked(-49,-65))
 assert.equal(duneHeight(0,12),0)
 let triangles=0
 for(const {geometry} of root.children){
  assert.ok(geometry.boundingSphere.radius>0)
  const {position,normal,uv,color}=geometry.attributes
  for(const a of [position,normal,uv,color]){
   assert.equal(a.count,position.count)
   assert.ok(a.array.every(Number.isFinite))
  }
  assert.ok(geometry.index.array.every(i=>i<position.count))
  triangles+=geometry.index.count/3
 }
 assert.ok(triangles>1000&&triangles<70000)
})

test('contact occlusion darkens the shelf without changing ground elevation',()=>{
 const g=new PlaneGeometry(200,200,100,100)
 const surface=new Mesh(g,new MeshStandardMaterial())
 const heights=g.attributes.position.array.slice()
 shadeGround(surface)
 const shade=g.attributes.color
 assert.equal(shade.count,g.attributes.position.count)
 assert.ok(shade.array.every(v=>Number.isFinite(v)&&v>.2&&v<1.3))
 assert.ok(shade.getX(18*101+25)<shade.getX(50*101+50))
 assert.deepEqual(g.attributes.position.array,heights)
})
