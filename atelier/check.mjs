import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {products} from './data.js'
import {readFileSync} from 'node:fs'
import {loadImage} from '@napi-rs/canvas'
import {Box3} from 'three'
globalThis.self=globalThis
globalThis.createImageBitmap=async b=>loadImage(Buffer.from(await b.arrayBuffer()))
for(const p of products){
 const data=readFileSync('public/models/'+p.id+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const box=new Box3().setFromObject(scene,true)
 if(box.isEmpty()||!Number.isFinite(box.max.length()))throw Error(p.id)
 let textures=new Set()
 scene.traverse(o=>{if(o.material?.map)textures.add(o.material.map)})
 console.log(p.id, textures.size)
}
