import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hopper} from './hopper.js'
import {software} from './cpu.js'
test('software renderer draws spinning twin rotors without treating either disc as Saturn',()=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.03,100)
 cam.position.set(2,5,9);cam.lookAt(0,2,0)
 const craft=hopper(new T.MeshBasicMaterial())
 scene.add(craft.frame)
 craft.update({time:1,driving:true,altitude:10})
 let discs=0
 scene.traverseVisible(o=>{if(o.geometry?.type==='RingGeometry')discs++})
 assert.equal(discs,2)
 let drawn=false
 globalThis.document={createElement:()=>({style:{},getContext(){return {canvas:this,fillRect(){},getImageData:()=>({data:new Uint8ClampedArray(96*96*4)}),putImageData(image){drawn=image.data.some(v=>v)}}}})}
 try{
 const r=software();r.setSize(96,96);r.render(scene,cam)
 assert.ok(drawn)
 }finally{delete globalThis.document}
})
