import * as T from 'three'
import {consolidate} from './evaBatch.js'
const V=T.Vector3
export function percy(parent){
 const root=new T.Group(),rig=new T.Group();parent.add(root);root.add(rig)
 const ivory=0xe0dccc,steel=0x888988,black=0x2a2826,gold=0xba8037,dark=0x141d22
 function part(p,geo,color,x,y,z){
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:color===gold?.35:.58,metalness:color===ivory?.14:.48}))
 o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);p.add(o);return o
 }
 const box=(p,col,x,y,z,a,b,c)=>part(p,new T.BoxGeometry(a,b,c),col,x,y,z)
 const cyl=(p,col,x,y,z,r,l)=>part(p,new T.CylinderGeometry(r,r,l,28),col,x,y,z)
 function rod(p,col,a,b,r){
 const u=new V(...a),v=new V(...b),c=u.clone().lerp(v,.5)
 const o=cyl(p,col,c.x,c.y,c.z,r,u.distanceTo(v))
 o.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize())
 }
 box(rig,ivory,0,.86,0,1.42,.53,1.98)
 box(rig,steel,0,1.14,0,1.57,.055,2.05)
 box(rig,black,0,.59,.13,1.23,.05,1.51)
 for(let i=0;i<10;i++)box(rig,ivory,0,1.18,i*.195-.9,1.41,.028,.179)
 for(let s of [-1,1]){
 for(let j=0;j<6;j++){
 box(rig,j===3?gold:ivory,.73*s,.884,j*.318-.81,.07,.403,.296)
 for(let h of [.72,1.04])box(rig,black,.773*s,h,j*.318-.81,.018,.024,.03)
 }
 for(let h of [.69,1.05])rod(rig,steel,[s*.78,h,-.98],[s*.78,h,.98],.02)
 rod(rig,black,[s*.8,1,-.94],[s*.8,1,.91],.017)
 for(let x of [.31,.63]){
 box(rig,ivory,x*s,1.14,1.03,.174,.14,.15)
 cyl(rig,black,x*s,1.14,1.12,.055,.08).rotation.x=Math.PI/2
 }
 }
 // Rear radioisotope power unit with radial radiator fins.
 const power=new T.Group();rig.add(power);power.position.set(0,1,-1.29);power.rotation.x=-1.22
 cyl(power,steel,0,0,0,.196,.67)
 for(let j=0;j<8;j++)box(power,steel,0,0,0,.64,.61,.015).rotation.y=j*Math.PI/8
 for(const y of [-.32,.32])cyl(power,gold,0,y,0,.209,.039)
 for(let x of [-.38,.38])rod(rig,ivory,[x,.79,-1],[x,1.17,-1.55],.04)
 // Remote sensing mast, zoom cameras and SuperCam aperture.
 cyl(rig,ivory,.42,1.57,.6,.086,.84)
 for(let i=0;i<6;i++)cyl(rig,i%2?steel:black,.42,1.27+i*.127,.6,.099,.028)
 rod(rig,black,[.31,1.18,.6],[.31,2.03,.6],.022)
 box(rig,ivory,.42,2.02,.64,.64,.205,.23)
 box(rig,ivory,.42,2.226,.62,.35,.24,.32)
 for(let [x,y,r] of [[.21,2.02,.067],[.63,2.02,.067],[.42,2.226,.098],[.39,2.02,.032],[.49,2.02,.032]]){
 for(let [z,col,scale] of [[.79,black,1],[.837,steel,.86],[.848,dark,.76]])cyl(rig,col,x,y,z,r*scale,.045).rotation.x=Math.PI/2
 }
 cyl(rig,ivory,-.47,1.35,-.41,.055,.34)
 cyl(rig,gold,-.47,1.53,-.41,.217,.069).rotation.z=.27
 cyl(rig,ivory,-.42,1.435,.3,.039,.54)
 cyl(rig,black,-.42,1.72,.3,.081,.11)
 for(let i=0;i<3;i++)box(rig,gold,-.42,1.67+i*.032,.3,.18,.015,.18)
 const wheels=[]
 for(let s of [-1,1]){
 const base=[.78*s,.82,.1],pivot=[.995*s,.61,-.51]
 for(let [a,b] of [[base,pivot],[base,[s,.73,.95]],[[s,.73,.95],[s,.267,1.11]],[pivot,[s,.26,-1.09]],[pivot,[s,.26,-.04]]]){
 rod(rig,steel,a,b,.063);rod(rig,black,[a[0],a[1]+.065,a[2]],[b[0],b[1]+.065,b[2]],.018)
 }
 for(let z of [-1.09,-.04,1.11]){
 const wheel=new T.Group();root.add(wheel);wheel.position.set(1.19*s,.264,z)
 cyl(wheel,black,0,0,0,.248,.31).rotation.z=Math.PI/2
 for(let j=0;j<48;j++){
 const a=j*Math.PI/24
 box(wheel,0x534c44,0,.253*Math.cos(a),.253*Math.sin(a),.32,.015,.012).rotation.x=a
 }
 for(let [r,col] of [[.234,steel],[.211,black],[.084,steel],[.046,gold]])cyl(wheel,col,(.212-r*.2)*s,0,0,r,.029).rotation.z=Math.PI/2
 for(let j=0;j<6;j++)box(wheel,steel,s*.19,0,0,.024,.395,.016).rotation.x=j*Math.PI/6
 consolidate(wheel);wheels.push(wheel)
 }
 }
 consolidate(rig)
 if(typeof document!=='undefined'){
 const c=document.createElement('canvas');c.width=512;c.height=88;const ctx=c.getContext('2d')
 ctx.fillStyle='#191e21';ctx.fillRect(0,0,512,88);ctx.fillStyle='#eee8d8';ctx.font='bold 54px monospace';ctx.fillText('PERSEVERANCE',32,64,446)
 const label=new T.CanvasTexture(c);label.colorSpace=T.SRGBColorSpace
 for(const s of [-1,1]){
 const plate=new T.Mesh(new T.PlaneGeometry(.98,.159),new T.MeshBasicMaterial({map:label}))
 plate.position.set(.792*s,.917,0);plate.rotation.y=s*Math.PI/2;rig.add(plate)
 }
 }
 return (d,floor)=>{
 root.visible=!!d.percy
 if(!d.percy)return
 root.updateMatrixWorld(true)
 for(const wheel of wheels){
 wheel.position.y=.264
 const w=wheel.getWorldPosition(new V())
 wheel.position.y+=T.MathUtils.clamp(floor(w.x,w.z)+.263-w.y,-.12,.12)
 wheel.rotation.x=d.roll
 }
 }
}
