import {test} from 'node:test'
import assert from 'node:assert/strict'
import {motion,initialDrive} from './drive.js'
import {missions,arrival,notes} from './data.js'
test('rover moves at the selected time scale and brakes',()=>{
 let d=initialDrive();d.keys.w=true;d.rate=1
 for(let i=0;i<600;i++)motion(d,1/60)
 assert.ok(d.z>.38&&d.z<.41)
 d.keys={d:true};for(let i=0;i<150;i++)motion(d,1/60)
 assert.equal(d.speed,0);assert.ok(d.heading<0)
 d.keys={w:true};d.rate=40
 for(let i=0;i<5000;i++)motion(d,1/60)
 assert.ok(d.limit&&Math.hypot(d.x,d.z)<=84)
})
test('mission stages and replays line up',()=>{
 for(let m of missions){
 assert.equal(m.steps.length,m.codes.length)
 assert.equal(m.codes[m.orbit],'O')
 assert.equal(m.codes[m.orbit+1],'X')
 m.steps.forEach((title,i)=>{assert.ok(title);assert.equal(typeof notes(m,i,.5),'string')})
 }
 assert.equal(missions[0].steps[arrival],'Atmospheric entry')
 assert.equal(missions[1].codes.filter(c=>c==='E').length,9)
})
import * as T from 'three'
import {raster} from './raster.js'
test('software renderer draws lunar ground with a textured shadow',()=>{
 const frame={data:new Uint8ClampedArray(64*64*4)}
 const ctx={canvas:{width:64,height:64},getImageData:()=>frame,putImageData:()=>{},drawImage:()=>{}}
 globalThis.document={createElement:()=>({getContext:()=>({...ctx,getImageData:()=>({data:new Uint8ClampedArray(16).fill(200)})})})}
 const camera=new T.PerspectiveCamera(45,1,.01,20)
 camera.position.z=4;camera.updateMatrixWorld()
 const surface=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshStandardMaterial({map:new T.Texture({width:2,height:2})}))
 surface.userData.lunar=true
 raster(ctx,camera,[surface])
 assert.ok(frame.data[(32*64+32)*4]>0)
 delete globalThis.document
})
import {forecast,fair} from './climate.js'
test('solar elevation, dust attenuation and night cooling',()=>{
 const at=(hour,dust=0)=>forecast({...fair,hour,dust})
 assert.ok(at(12).elevation>85)
 assert.ok(at(12,90).flux<at(12).flux*.25)
 assert.equal(at(0).flux,0)
 assert.ok(at(0).soil<at(12).soil)
 assert.ok(at(6).sun.x<0&&at(18).sun.x>0)
})
import {sampleTerrain} from './drive.js'
test('a tire follows both triangles of a deformed soil cell',()=>{
 const geometry=new T.PlaneGeometry(2,2,1,1),field={geometry}
 geometry.attributes.position.setZ(3,-.1)
 assert.equal(sampleTerrain(field,-.6,-.6),0)
 assert.ok(Math.abs(sampleTerrain(field,.5,.5)+.05)<1e-7)
})
