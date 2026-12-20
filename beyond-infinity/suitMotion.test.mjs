import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { explorer } from './pressureSuit.js'

// Real meshes and transforms, without a GPU or 2D drawing backend.
function rig(space=false) {
 const drawing=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},
  {get:(obj,key)=>obj[key]??(()=>{})})
 globalThis.document={createElement:()=>({getContext:()=>drawing})}
 try {return explorer(new Group(),space)}
 finally {delete globalThis.document}
}

test('boots reach terrain, cadence lengthens with speed, and pause holds pose',()=>{
 const {p,animate}=rig()
 let meshes=0
 p.traverse(o=>{if(o.isMesh)meshes++})
 assert.ok(meshes<=60)
 const [body,right,left]=p.children
 const foot=right.children.find(o=>o.isGroup).children.find(o=>o.isGroup)
 const v=new Vector3()
 let t=0,d=0
 for(const speed of [2.55,5.2]){
  let transitions=0,previous
  for(let i=0;i<300;i++){
   t+=1/60;d+=speed/60
   animate(t,speed,d,{},()=>0)
   foot.getWorldPosition(v)
   assert.ok(v.y>.145&&v.y<.5)
   if(i>60&&previous>0&&right.rotation.x<=0)transitions++
   previous=right.rotation.x
  }
  assert.ok(transitions>=5&&transitions<=8)
 }
 for(let i=0;i<120;i++)animate(t+=1/60,0,d,{},x=>x*.25)
 assert.ok(right.children.find(o=>o.isGroup).children.find(o=>o.isGroup).getWorldPosition(v).y<.16)
 assert.ok(left.children.find(o=>o.isGroup).children.find(o=>o.isGroup).getWorldPosition(v).y>.19)
 const before=body.position.clone()
 animate(t,0,d,{},x=>x*.25)
 assert.ok(before.equals(body.position))
})

test('collecting cargo kneels then recovers and zero-g suit still floats',()=>{
 const {p,animate}=rig()
 const body=p.children[0],g={cargo:[]}
 animate(0,0,0,g)
 g.cargo.push(1)
 for(let i=1;i<=60;i++)animate(i/60,0,0,g)
 assert.ok(body.position.y<.6)
 for(let i=61;i<=150;i++)animate(i/60,0,0,g)
 assert.ok(body.position.y>.97)
 g.suitAction='board'
 for(let i=151;i<=178;i++)animate(i/60,0,0,g)
 assert.equal(g.suitAction,'')
 assert.ok(body.children.filter(o=>o.isGroup).some(o=>o.rotation.x>1.1))
 const eva=rig(true)
 eva.animate(0,0,0)
 const angle=eva.p.children[1].rotation.x
 eva.animate(1,0,0)
 assert.notEqual(eva.p.children[1].rotation.x,angle)
})
