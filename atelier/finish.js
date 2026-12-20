import * as T from 'three'
// Microscopic tooling marks modulate specular reflections on machined parts.
export function finish(model,id){
 if(!['ring','desk','keyboard','watch'].includes(id))return model
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d'),buf=ctx.createImageData(256,256)
 let seed=1526,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let y=0;y<256;y++){
 const band=rand()*20
 for(let x=0;x<256;x++){
 let i=(y*256+x)*4;buf.data.fill(Math.round(196+band+rand()*39),i,i+3);buf.data[i+3]=255
 }}
 ctx.putImageData(buf,0,0)
 const grain=new T.CanvasTexture(canvas);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,3)
 model.traverse(o=>{
 if(!o.geometry?.attributes.uv)return
 for(let m of [o.material].flat())if(m?.isMeshStandardMaterial&&!m.roughnessMap&&!m.vertexColors&&m.metalness>.11)m.roughnessMap=grain
 })
 return model
}
