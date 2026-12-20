import validator from 'gltf-validator'
import {products} from './data.js'
import {readFileSync} from 'node:fs'
for(let {id} of products){
 const buf=readFileSync('public/models/'+id+'.glb')
 let {issues,info}=await validator.validateBytes(buf,{maxIssues:5000})
 console.log(id,buf.length,info.totalTriangleCount,issues.numErrors,issues.numWarnings,[...new Set(issues.messages.filter(x=>x.severity<2).map(x=>x.code))])
}
// Validate embedded images in addition to the glTF schema.
const {loadImage,createCanvas}=await import('@napi-rs/canvas')
for (const {id} of products){
 const bytes=readFileSync('public/models/'+id+'.glb'),n=bytes.readUInt32LE(12)
 const doc=JSON.parse(bytes.toString('utf8',20,20+n))
 for(const image of doc.images||[]){
 const view=doc.bufferViews[image.bufferView],start=28+n+(view.byteOffset||0)
 const decoded=await loadImage(bytes.subarray(start,start+view.byteLength))
 const ctx=createCanvas(64,64).getContext('2d')
 ctx.drawImage(decoded,0,0,64,64)
 if(!ctx.getImageData(0,0,64,64).data.some((x,i)=>i%4===3&&x>0))throw Error(id+' empty texture')
 }
}
