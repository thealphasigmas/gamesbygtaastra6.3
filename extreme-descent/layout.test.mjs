import {makeWorld} from './world.js'
import {hazards} from './hazards.js'
import * as T from 'three'
import assert from 'node:assert/strict'
const c=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>c)})
globalThis.document={createElement:()=>({getContext:()=>c})}
for(let map=0;map<8;map++){
 const layer=new T.Group(),w=makeWorld(layer,map)
 const patterns=new Set()
 for(let n=0;n<9;n++){
  const scene=new T.Group(),test={...w,events:[...w.events],obstacles:[],obstacleBins:[]}
  const props=hazards(scene,test,()=>0,()=>{},map,1400+n,['Light','Normal','Dense'][n%3])
  assert(test.gates.length>=2)
  for(const gate of test.gates){
   assert(gate.radius>=3.25)
   for(const o of gate.objects){
    const offset=o.x-test.center(-o.z)
    assert(Math.abs(offset-gate.gap)-o.w/2>=gate.radius-.02)
    assert(Math.abs(offset)+o.w/2<=test.width*.5)
    assert(test.obstacleBins[Math.floor(-o.z/10)].includes(o))
    assert(Number.isFinite(o.y))
    if(map===2)assert(-o.z<470||-o.z>1580)
   }
  }
  patterns.add(JSON.stringify(test.gates.map(e=>[e.s,e.gap])))
  props.update(.2,50)
  props.reset()
  if(n===1)console.log('Map',map,'width',w.width.toFixed(2),'m, sample layout',test.gates.length,'gates,',test.props.length,'props')
 }
 assert.equal(patterns.size,9)
}
