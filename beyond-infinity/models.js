import {nasa,canopy} from './assets.js'
import * as T from 'three'
export function vehicle(k,m){
 const root=new T.Group(), white=0xecf0f5,black=0x232633,gold=0xf5a233,silver=0xb7c6d0
 function put(g,c,x,y,z){let o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:c===gold?.68:.32,roughness:.4,side:T.DoubleSide}));o.position.set(x,y,z);root.add(o);return o}
 const cyl=(a,b,h,y,c,x=0,z=0)=>put(new T.CylinderGeometry(a,b,h,40),c,x,y,z)
 const box=(w,h,d,x,y,z,c)=>put(new T.BoxGeometry(w,h,d),c,x,y,z)
 function strut(a,b,r=.014,c=silver){let A=new T.Vector3(...a),B=new T.Vector3(...b),o=cyl(r,r,A.distanceTo(B),0,c);o.position.lerpVectors(A,B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())}
 function panel(x,y){box(1.45,.72,.045,x,y,0,0x172f79);for(let i=-5;i<=5;i++)box(.009,.72,.06,x+i*.14,y,0,silver);for(let i=-3;i<=3;i++)box(1.45,.008,.06,x,y+i*.115,0,silver)}
 if(k==='r'){
 cyl(.24,.24,2.55,0,white);cyl(.015,.24,.64,1.595,white);cyl(.02,.02,.4,2,black)
 for(let y of [-1.18,-.32,.66,1.22])cyl(.244,.244,.09,y,black)
 for(let i=0;i<8;i++){let a=i*Math.PI/4;box(.1,.36,.012,.24*Math.sin(a),-.95,.24*Math.cos(a),black).rotation.y=a}
 for(let x of [-.34,.34])if(!m.name.startsWith('Apollo')){cyl(.118,.118,1.7,-.46,white,x);cyl(0,.118,.32,.55,white,x);cyl(.12,.12,.14,-.4,gold,x)}
 for(let x of [-.14,0,.14]){cyl(.06,.105,.21,-1.36,black,x);let jet=cyl(.105,0,1.1,-2,0xffb64b,x);jet.material.emissive.setHex(0xff7412)}
 }else if(k==='d'){
 cyl(.62,.65,.32,0,gold);cyl(.4,.43,.12,.21,black)
 let dish=put(new T.LatheGeometry(Array.from({length:31},(_,i)=>new T.Vector2(i/23,i*i*.00048)),64),white,0,.29,0)
 for(let i=0;i<3;i++){let a=i*2.094;strut([.94*Math.sin(a),.52,.94*Math.cos(a)],[0,1.26,0])}
 cyl(.09,.14,.2,1.27,silver);strut([0,0,0],[3,-.3,0],.045);strut([0,0,0],[-2.3,-.3,0],.04);for(let i=0;i<12;i++)box(.07,.33,.33,-1.25-i*.09,-.22,0,black)
 for(let i=0;i<9;i++){strut([i*.3,0,0],[i*.3+.15,-.27,0]);strut([i*.3+.15,-.27,0],[i*.3+.3,0,0])}
 box(.48,.36,.32,2.84,-.25,0,silver);strut([0,-.1,0],[2,-2,0]);strut([0,-.1,0],[-2,-2,0]);root.rotation.x=.84
 }else if(k==='i'){
 box(1,1,.86,0,0,0,gold);cyl(.23,.38,.37,-.67,black);for(let x of [-1,1]){panel(x*1.36,0);strut([0,0,0],[x,0,0],.048)}cyl(.52,.07,.32,.71,white);strut([0,.74,0],[0,1.1,0])
 }else if('lsva'.includes(k)){
 if(k!=='a'){cyl(.65,.78,.69,0,gold);box(1.16,.65,1.14,0,0,0,gold);cyl(.18,.32,.31,-.49,black)
 for(let x of [-1,1])for(let z of [-1,1]){let f=[x*1.03,-.86,z*.91];strut([x*.46,.25,z*.46],f,.042);strut([x*.54,-.28,0],f,.024,gold);cyl(.12,.18,.055,-.9,gold,f[0],f[2])}}
 if(m.agency.startsWith('NASA')){box(.92,.74,.9,0,.7,0,silver);cyl(.44,.58,.4,1,white);for(let x of [-.24,.24])box(.27,.25,.04,x,.84,.46,black)}
 else {box(.94,.53,.95,0,.49,0,black);box(.84,.42,.02,0,.5,.49,0x204579)}
 strut([.28,.54,0],[.28,1.52,0]);cyl(.26,.05,.14,1.44,white,.28)
 if(k!=='a'){
 for(let j=0;j<8;j++){
  let angle=j*Math.PI/4
  box(.035,.65,.045,.756*Math.sin(angle),-.024,.756*Math.cos(angle),silver).rotation.y=angle
 }
 for(let x of [-.13,.13])strut([x,.65,.58],[x,-.78,.94],.022)
 for(let j=0;j<9;j++)box(.28,.016,.035,0,.55-j*.15,.61+j*.038,silver)
}
if(k==='s'&&m.name==='Apollo 11'){
 const x=1.74
 function round(r,y,z,c){return put(new T.SphereGeometry(r,22,16),c,x,y,z)}
 round(.147,.145,.24,white);round(.122,.145,.301,0xbb7020)
 box(.31,.405,.245,x,-.196,.24,white);box(.33,.37,.145,x,-.18,.063,silver)
 box(.19,.135,.05,x,-.125,.374,0x8c989e)
 for(let sign of [-1,1]){
 let dx=x+.093*sign
 cyl(.079,.085,.375,-.59,white,dx,.24);box(.155,.112,.23,dx,-.819,.264,white)
 strut([x+sign*.135,-.055,.24],[x+sign*.258,-.317,.34],.073,white)
 strut([x+sign*.258,-.317,.34],[x+sign*.215,-.421,.46],.065,white)
 }
 strut([-1.88,-.9,.2],[-1.88,.8,.2])
 for(let j=0;j<13;j++)box(.74,.032,.017,-1.51,.765-j*.032,.2,j%2?white:0xce253d)
 box(.31,.224,.02,-1.725,.669,.213,0x183476)
 for(let j=0;j<20;j++)box(.016,.016,.01,-1.84+(j%5)*.055,.748-Math.floor(j/5)*.05,.228,white)
}
if(k==='v'){let rover=new T.Group();root.add(rover);let parts=[box(.48,.18,.33,0,0,0,gold),box(.54,.03,.4,0,.14,0,0x233481)];for(let x of [-.2,0,.2])for(let z of [-.2,.2]){let w=cyl(.09,.09,.07,-.09,black,x,z);w.rotation.x=1.57;parts.push(w)}rover.add(...parts);rover.name='rover'}
 }else{
 cyl(.09,.68,.94,.52,white);cyl(.69,.7,.11,.015,black);box(.2,.16,.08,0,.53,.39,black)
 if(k==='c'){cyl(.69,.69,1.38,-.72,silver);for(let i=0;i<16;i++){let a=i*.3927;box(.032,1.2,.03,.69*Math.sin(a),-.7,.69*Math.cos(a),white)}cyl(.26,.5,.57,-1.69,black);cyl(.3,.03,.2,1.12,white)}
 if(k==='w')for(let x of [-1.4,0,1.4]){put(new T.SphereGeometry(.81,24,12,0,6.29,0,1.57),0xf04e23,x,2.65,0);for(let d of [-.8,.8])strut([0,.9,0],[x+d,2.65,0])}
 }
 let asset=m.name.startsWith('Apollo')&&k==='r'?'saturn':m.name==='Apollo 11'&&'sl'.includes(k)?'eagle':k==='d'?'voyager':m.name==='Juno'&&k==='i'?'juno':null
 if(asset){
 let old=root.children.slice();old.forEach(o=>o.visible=false);let start=old.findIndex(o=>o.position.x===1.74)
 if(asset==='voyager')root.rotation.x=.2
 nasa(root,asset,asset==='eagle'?2.94:asset==='saturn'?3.6:asset==='voyager'?5.1:4.2,asset==='saturn'?-1.34:asset==='eagle'?-.91:asset==='juno'?-.45:-1.1,asset==='voyager'?1.23:.38,()=>{
 old.forEach((o,j)=>{if(asset==='eagle'&&start>=0&&j>=start)return;root.remove(o)})
 })
 }
 if(k==='w'){
 root.children.slice(3).forEach(o=>root.remove(o))
 for(let x of [-1,0,1]){let chute=canopy(.85,2.8,20);chute.position.y=.77;chute.rotation.z=x*.59;root.add(chute)}
 }
 return root
}
