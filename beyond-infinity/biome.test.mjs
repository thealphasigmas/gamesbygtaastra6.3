import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {duneHeight} from './badlands.js'
import {olympus} from './olympus.js'
import {biomes} from './biomes.js'

test('the tube has two open ends and a continuous vault; canyon and cap admit the rover',()=>{
 const {sin,cos,max}=Math
 const height=(x,z)=>{
  const h=olympus(x,z)
  return h+duneHeight(x,z)*max(.09,1-h*.12)+.085*sin(x*.33+z*.6)+.04*sin(z*1.2-x*.84)+.34*cos(z*.1+x*.16)
 }
 const group=new Group(),g={x:51,z:-163},cam={position:new Vector3(51,14,-163)}
 const tick=biomes(group,height,g)
 tick(g,cam);assert.equal(g.inCave,true)
 const roof=group.children[0].children[0],ray=new Raycaster()
 for(let z=-188;z< -138;z+=.5){
  assert.equal(g.biomeTest(51,z,1.7),false)
  if(z<-181.9||z>-144.1)continue
  assert.ok(g.biomeTest(59,z))
  ray.set(new Vector3(51,height(51,z)+.12,z),new Vector3(0,1,0))
  const hits=ray.intersectObject(roof)
  assert.ok(hits.length>=2&&hits[0].distance>4,'vault clearance at '+z)
  assert.ok(hits.at(-1).distance-hits[0].distance>.5,'vault thickness at '+z)
 }
 g.z=-136;tick(g,cam);assert.equal(g.inCave,false)
 for(let x=-232;x<-113;x++)assert.equal(g.biomeTest(x,-48+4*sin((x+172)*.085)+1.3*sin((x+172)*.21),1.7),false)
 for(let z=150;z<=208;z++)assert.equal(g.biomeTest(70,z,1.7),false)
 let triangles=0
 group.traverse(o=>{
  if(!o.isMesh)return
  triangles+=o.geometry.index.count/3
  for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
 })
 assert.ok(triangles<26000)
})
