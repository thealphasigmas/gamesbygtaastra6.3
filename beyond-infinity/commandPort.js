import * as T from 'three'
import {pad} from './pad'
function paint(size,draw){
 const cv=document.createElement('canvas')
 cv.width=cv.height=size
 draw(cv.getContext('2d'))
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
export function port(){
 const root=pad().root
 let seed=4819
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const hardstand=paint(1024,c=>{
 c.fillStyle='#6d7371';c.fillRect(0,0,1024,1024)
 for(let x=0;x<1024;x+=64)for(let y=0;y<1024;y+=64){
 c.fillStyle='rgba(25,24,20,'+(random()*.21)+')';c.fillRect(x,y,63,63)
 c.fillStyle='#313434';c.fillRect(x,y,1,64);c.fillRect(x,y,64,1)
 }
 for(let i=0;i<86000;i++){c.fillStyle=random()<.5?'#13141728':'#ffffff1b';c.fillRect(random()*1024,random()*1024,1+random()*3,1+random()*2)}
 for(const a of [58,958]){c.fillStyle='#e3b978';c.fillRect(a,0,4,1024)}
 for(let j=0;j<32;j++){c.fillStyle='#b8b6ad';c.fillRect(512,j*32,3,16)}
 })
 hardstand.repeat.set(3,2)
 const facade=paint(512,c=>{
 c.fillStyle='#b3babd';c.fillRect(0,0,512,512)
 for(let k=0;k<512;k+=8){c.fillStyle='#49535c65';c.fillRect(k,0,2,512)}
 c.fillStyle='#364452';c.fillRect(0,365,512,147)
 for(let j=0;j<9;j++){c.fillStyle='#233444';c.fillRect(12+j*58,95,45,100);c.fillStyle=j%3?'#7294a0':'#e9c78d';c.fillRect(13+j*58,99,43,42)}
 c.fillStyle='#933e24';c.fillRect(0,16,512,28)
 })
 const metal=new T.MeshStandardMaterial({map:facade}),concrete=new T.MeshStandardMaterial({map:hardstand})
 for(const b of root.children){
 if(b.geometry?.parameters?.width===.66)b.material=metal
 if(b.geometry?.parameters?.width===25)b.material=concrete
 }
 const add=(geo,mat,x,y,z)=>{
 const b=new T.Mesh(geo,mat.isMaterial?mat:new T.MeshStandardMaterial({color:mat}))
 b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;root.add(b);return b
 }
 const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),c,x,y,z)
 const apron=add(new T.PlaneGeometry(68,68,24,24),concrete,0,-.52,0)
 apron.rotation.x=-Math.PI/2;apron.userData={contact:.2,span:68}
 const land=paint(512,c=>{
 c.fillStyle='#596445';c.fillRect(0,0,512,512)
 for(let j=0;j<12000;j++){c.fillStyle=random()<.6?'#35351b35':'#797a512e';c.fillRect(random()*512,random()*512,random()*29,random()*9)}
 c.fillStyle='#5b7580';c.fillRect(0,0,512,144)
 for(let x=0;x<512;x+=2)c.fillRect(x,130,2,25+13*Math.sin(x/39)+4*random())
 c.strokeStyle='#606460';c.lineWidth=5;c.strokeRect(164,170,180,180);c.fillRect(0,350,512,3)
 })
 const field=add(new T.PlaneGeometry(370,370,60,60),new T.MeshStandardMaterial({map:land}),0,-.61,0)
 field.rotation.x=-Math.PI/2
 for(const sign of [-1,1]){
 for(let j=0;j<5;j++){
 const x=sign*(4.1+j*.87)
 box(x,.184,-5,.54,.033,.68,0x454752)
 box(x,-.2,-4.63,.38,.47,.05,0x475363)
 box(x,.045,-4.6,.32,.024,.06,0xffbd4c)
 }
 for(let j=0;j<5;j++){
 const x=sign*(11+j*1.8)
 add(new T.CylinderGeometry(.68,.68,1.9,18),0xa2acb0,x,.42,-14)
 add(new T.SphereGeometry(.68,16,10),0xe2dfd4,x,1.35,-14).scale.y=.4
 for(let k=0;k<3;k++)add(new T.CylinderGeometry(.7,.7,.064,18),k===2?0xb53d24:0x53636c,x,-.32+k*.7,-14)
 }
 for(let j=0;j<4;j++){
 const x=sign*(2.22+j*.085)
 const pipe=add(new T.CylinderGeometry(.031,.031,7,10),j===1?0xb95032:0xaaaeb3,x,-.18,-3.8)
 pipe.rotation.x=Math.PI/2
 }
 for(let j=0;j<30;j++){
 const x=sign*(random()*43+1),z=-19-random()*27,h=random()*1.05+.4
 box(x,h*.5-.55,z,random()*3+.8,h,1+random()*1.4,metal)
 }
 }
 for(let i=0;i<24;i++){
 const x=-1.2+i*.104
 box(x,-.16,.89,.013,.28,.015,0xe8b547)
 }
 box(0,-.025,.89,2.4,.013,.018,0xffba4d)
 root.scale.setScalar(4.4)
 return root
}
export function earthSky(c,fade){
 const grad=c.createLinearGradient(0,0,0,768)
 for(const [v,col] of [[0,'#123556'],[.34,'#5284a8'],[.48,'#e7c69f'],[.51,'#d9b593'],[.58,'#839292'],[1,'#535955']])grad.addColorStop(v,col)
 c.fillStyle=grad;c.fillRect(0,0,1024,768)
 let seed=8103
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<46;i++){
 const x=random()*1200-100,y=random()*346,w=45+random()*130
 for(let j=0;j<20;j++){
 c.fillStyle='rgba(255,235,217,'+(.006+random()*.025)+')';c.beginPath()
 c.ellipse(x+random()*w,y+random()*17,w*random(),3+random()*9,-.06,0,Math.PI*2);c.fill()
 }
 }
 const sun=c.createRadialGradient(716,319,2,716,319,277)
 sun.addColorStop(0,'#fffddd');sun.addColorStop(.024,'#fff4cc');sun.addColorStop(.08,'#ffdfad80');sun.addColorStop(1,'#ffcb9a00')
 c.fillStyle=sun;c.fillRect(0,0,1024,768)
 c.fillStyle='rgba(0,3,12,'+fade**1.45+')';c.fillRect(0,0,1024,768)
}
