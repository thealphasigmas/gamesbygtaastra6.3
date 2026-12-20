import test from 'node:test'
import assert from 'node:assert/strict'
import {createMode} from './cosmos.js'
test('Observatory projection, pause and camera controls operate without a GPU',()=>{
 const events={},scene={},canvas={clientWidth:180,clientHeight:110,setPointerCapture(){},addEventListener(name,handler,{signal}){events[name]=handler;signal.addEventListener('abort',()=>delete events[name])}}
 let count=0
 const noop=()=>{},grad={addColorStop:noop}
 const context={createRadialGradient:()=>grad,save:noop,restore:noop,stroke:noop,beginPath:noop,fill:noop,arc:noop,translate:noop,rotate:noop,lineTo:noop,scale:noop,fillRect:noop,
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 putImageData(img){assert.ok(img.data.some(n=>n>0));count++},
 drawImage(img,...p){assert.ok(p.every(Number.isFinite))}}
 const prev=globalThis.document
 try{
 globalThis.document={createElement:()=>({getContext(){return {...context,canvas:this}}})}
 const game=createMode(),frame=()=>game.update(.1,null,scene,null,null,canvas)
 for(let id=0;id<5;id++){
 game.select(id);frame()
 assert.equal(scene.background.image.width,225)
 game.paused=true
 const t=game.time
 events.pointerdown({clientX:10,clientY:12})
 events.pointermove({clientX:50,clientY:18})
 events.lostpointercapture()
 events.wheel({preventDefault:noop,deltaY:-400})
 game.effect=false;frame()
 assert.equal(game.time,t);assert.ok(game.zoom>1)
 game.reset();assert.equal(game.zoom,1)
 }
 assert.equal(count,4)
 game.dispose();assert.deepEqual(events,{})
 }finally{if(prev)globalThis.document=prev;else delete globalThis.document}
})
