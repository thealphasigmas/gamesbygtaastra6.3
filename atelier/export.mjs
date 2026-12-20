import {finish} from './finish.js'
import * as T from 'three'
import {createCanvas,ImageData} from '@napi-rs/canvas'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {products,colors} from './data.js'
import {writeFileSync} from 'node:fs'
// Hide the native canvas data() method so GLTFExporter draws the canvas instead of reading it as raw RGBA bytes.
globalThis.document={createElement:()=>Object.defineProperty(createCanvas(1,1),'data',{value:undefined})}
globalThis.HTMLCanvasElement=createCanvas(1,1).constructor
globalThis.ImageData=ImageData
globalThis.FileReader=class {async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const normals=new Map()
function normal(t,strength){
 if(normals.has(t))return normals.get(t)
 const x=t.image;if(!x.getContext)return null
 const w=x.width,h=x.height,src=x.getContext('2d').getImageData(0,0,w,h).data
 const canvas=Object.defineProperty(createCanvas(w,h),'data',{value:undefined}),ctx=canvas.getContext('2d'),buf=ctx.createImageData(w,h)
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){
 let k=(y*w+i)*4,dx=(src[k]-src[4*(y*w+(i+1)%w)])*.005,dy=(src[k]-src[4*(((y+1)%h)*w+i)])*.005,s=127/Math.hypot(dx,dy,1)
 buf.data[k]=128+dx*s;buf.data[k+1]=128-dy*s;buf.data[k+2]=128+s;buf.data[k+3]=255}
 ctx.putImageData(buf,0,0)
 const n=new T.CanvasTexture(canvas);n.repeat.copy(t.repeat);n.wrapS=t.wrapS;n.wrapT=t.wrapT;normals.set(t,n);return n
}
for(let p of products){
 let id=p.id;if(process.argv[2]&&!process.argv.slice(2).includes(id))continue
 const {build}=await import('./'+({pc:'pc',shades:'luxe',scent:'luxe',watch:'watch',ring:'watch',desk:'tech',keyboard:'tech',sofa:'home',kitchen:'home',case:'wear',shoe:'wear'})[id]+'.js')
 const [body,accent,trim]=p.defaults.map(x=>'#'+colors[x]);const c={body,accent,trim,style:0,style2:0}
 if(id==='watch')Object.assign(c,{body:'#'+colors.Steel,style:2,style2:2})
 const obj=finish(build(T,id,c),id);obj.name=p.name
 obj.traverse(o=>{const col=o.geometry?.attributes.color;if(col)col.array.forEach((x,i)=>col.array[i]=Math.min(1,Math.max(0,x)));for(let m of [o.material].flat())if(m){
 for(let key of ['body','accent','trim'])for(let field of ['color','emissive'])if(m[field]?.getHexString()===c[key].slice(1))m.userData[field+'Slot']=key
 if(m.bumpMap&&!m.normalMap)m.normalMap=normal(m.bumpMap,m.bumpScale)
 if(m.normalMap&&o.geometry?.attributes.uv&&!o.geometry.attributes.tangent){const g=o.geometry;if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));g.computeTangents();const t=g.attributes.tangent,a=new T.Vector3(),b=new T.Vector3();for(let i=0;i<t.count;i++){a.fromBufferAttribute(t,i);if(a.lengthSq()<1e-7){b.fromBufferAttribute(g.attributes.normal,i);a.set(Math.abs(b.x)<.8?1:0,Math.abs(b.x)<.8?0:1,0).cross(b);if(!a.lengthSq())a.set(1,0,0)}a.normalize();t.setXYZ(i,a.x,a.y,a.z)}}
 }})
 let binary=await new GLTFExporter().parseAsync(obj,{binary:true,maxTextureSize:1536,trs:true})
 writeFileSync('public/models/'+id+'.glb',new Uint8Array(binary));console.log(id,binary.byteLength)
}
