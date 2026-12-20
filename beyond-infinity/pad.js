import * as T from 'three'
import {rod} from './assets.js'
export const codeTime=q=>(q-.33)*15
export function pad(){
 const root=new T.Group(),cache=new Map()
 function beam(x,y,z,w,h,d,c=0x687380){
 if(!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c}))
 let mesh=new T.Mesh(new T.BoxGeometry(w,h,d),cache.get(c))
 mesh.position.set(x,y,z);root.add(mesh);return mesh
 }
 for(let j=0;j<2;j++){
 let x=j?-1.36:1.54,z=j?-1.5:-.94
 for(let a of [-1,1])for(let b of [-1,1])beam(x+a*.115,2.13,z+b*.115,.023,4.78,.023)
 for(let i=0;i<13;i++){
 let y=i*.35
 beam(x,y,z,.28,.028,.28,i%3?0x738294:0xa45642)
 for(let a of [-1,1])root.add(rod(new T.Vector3(x+.11*a,y,z+.117),new T.Vector3(x-.11*a,y+.35,z+.117),.009,0x758190))
 }
 beam(x,4.88,z,.022,.75,.022)
 }
 beam(0,-.15,0,2.4,.30,1.76,0x434548)
 beam(0,-.83,-4,25,.66,16,0x76787a)
 for(let a of [-1,1]){
 beam(a*1.52,-.28,-1.3,1.15,.48,1.24,0x4d525b)
 beam(a*2.36,-.487,-1,.055,.02,9,0xe2b55c)
 for(let i=0;i<14;i++)beam(a*2.93,-.48,3.5-i*.61,.066,.02,.28,0xccccbd)
 for(let i=0;i<6;i++)beam(a*(2.4+i*.81),-.12,-5,.66,.75,.9,0xb8b9bd)
 }
 for(let i=-4;i<=4;i++){
 beam(i*.27,-.35,.82,.083,.48,.086)
 beam(i*.27,-.02,.89,.038,.035,.025,0xffb349)
 }
 const canv=document.createElement('canvas');canv.width=8;canv.height=384
 let c=canv.getContext('2d'),tex=new T.CanvasTexture(canv);tex.colorSpace=T.SRGBColorSpace
 let previous=-1
 return {root,update(q,scene,earth){
 let rise=Math.max(0,(q-.33)/.67)
 root.visible=rise<.49
 root.position.set(0,-1.70-54*rise*rise,0)
 earth.visible=rise>.54
 let bin=Math.floor(Math.max(0,1-rise*1.68)*36)
 if(bin!==previous){
 const grad=c.createLinearGradient(0,0,0,384)
 for(const [p,col] of [[0,0x124276],[.54,0x68a7d0],[1,0xdfe9e9]]){
 grad.addColorStop(p,new T.Color(col).multiplyScalar((bin/36)**2).getStyle())
 }
 c.fillStyle=grad;c.fillRect(0,0,8,384);tex.needsUpdate=true;previous=bin
 }
 scene.background=tex
 }}
}
