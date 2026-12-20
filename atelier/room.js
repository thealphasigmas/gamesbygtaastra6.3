import * as T from 'three'

export function interior(refresh){
 const root=new T.Group(),back=new T.Group(),left=new T.Group(),right=new T.Group(),ceiling=new T.Group(),floor=new T.Group(),pendants=new T.Group()
 root.add(back,left,right,ceiling,floor,pendants)
 const finish=(color,roughness=.76,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const ivory=finish(0xfff7e6),black=finish(0x242321),brass=finish(0xb48a47,.26,.75),wood=finish(0x925a36),sage=finish(0x8c9984)
 const glow=new T.MeshBasicMaterial({color:0xffe1a2})
 function put(g,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o}
 function box(g,m,x,y,z,a,b,c){return put(g,new T.BoxGeometry(a,b,c),m,x,y,z)}
 function round(g,m,x,y,z,r,s,h){return put(g,new T.CylinderGeometry(r,s,h,32),m,x,y,z)}
 let seed=14;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const oak=canvas(1536,1280,g=>{
 g.fillStyle='#86684a';g.fillRect(0,0,1536,1280)
 for(let row=0;row<20;row++)for(let col=-1;col<4;col++){
 const x=col*475+(row%3)*155,y=row*64
 g.fillStyle=['#d7b48e','#d1aa81','#daba95','#d7b58a','#d1af8b'][Math.floor(random()*5)];g.fillRect(x,y,474,63)
 for(let k=0;k<65;k++){
 g.strokeStyle=random()<.5?'#59361716':'#fff8d820';g.lineWidth=random()*1.6
 let v=y+random()*64;g.beginPath();g.moveTo(x,v);g.bezierCurveTo(x+130,v-6,x+250,v+6,x+474,v);g.stroke()
 }}
 const shade=g.createLinearGradient(0,0,0,1280);shade.addColorStop(0,'#3018028c');shade.addColorStop(.24,'#30180216');shade.addColorStop(1,'#30180200');g.fillStyle=shade;g.fillRect(0,0,1536,1280)
 for(let j=0;j<3;j++){g.fillStyle='#fff8d337';g.beginPath();g.moveTo(0,300+j*205);g.lineTo(1120,635+j*205);g.lineTo(1120,812+j*205);g.lineTo(0,477+j*205);g.fill()}
 })
 const parquet=finish(0xffffff);parquet.map=oak
 box(floor,wood,0,-.15,2.46,7.30,.14,6.02)
 put(floor,new T.PlaneGeometry(7.3,6.02),parquet,0,-.006,2.46).rotation.x=-Math.PI/2
 const plaster=finish(0xeae3d4)
 box(back,plaster,0,1.93,-.565,7.32,3.86,.12)
 box(back,ivory,0,.086,-.49,7.2,.17,.04)
 for(const s of [-1,1]){
 const wall=s===1?right:left
 box(wall,s===1?sage:plaster,3.64*s,1.93,2.48,.12,3.86,5.98)
 box(wall,ivory,3.55*s,.083,2.48,.05,.17,5.94)
 box(wall,ivory,3.538*s,3.73,2.48,.1,.18,5.94)
 }
 box(ceiling,ivory,0,3.91,2.46,7.32,.12,6.03)
 for(const x of [-2,0,2])for(const z of [.78,4.22])round(ceiling,glow,x,3.835,z,.105,.105,.025)
 box(back,ivory,0,3.73,-.44,7.22,.18,.14)
 box(back,glow,0,3.618,-.438,7.08,.025,.09)
 // Recessed picture window with a deep sill.
 const garden=canvas(768,640,g=>{g.fillStyle='#d6e8df';g.fillRect(0,0,768,640)})
 const image=new Image()
 image.onload=()=>{garden.image=document.createElement('canvas');garden.image.width=768;garden.image.height=640;const g=garden.image.getContext('2d');g.filter='blur(3px) brightness(1.48)';g.drawImage(image,-10,-10,790,665);g.filter='none';g.fillStyle='#fffbe954';g.fillRect(0,0,768,640);garden.needsUpdate=true;refresh()}
 image.src='./garden.jpg'
 put(left,new T.PlaneGeometry(3.16,2.31),new T.MeshBasicMaterial({map:garden}),-3.556,2.07,2.15).rotation.y=Math.PI/2
 for(const z of [.57,1.62,2.68,3.73])box(left,black,-3.5,2.07,z,.086,2.39,.046)
 for(const y of [.91,2.66,3.23])box(left,black,-3.5,y,2.15,.086,.049,3.21)
 box(left,ivory,-3.43,.855,2.15,.36,.091,3.36)
 for(let j=0;j<6;j++)box(left,wood,-3.37,3.35-j*.046,2.15,.13,.027,3.34)
 // Right wall gallery and tall indoor olive tree.
 for(let n=0;n<2;n++){
 const z=1.36+n*1.36
 box(right,wood,3.52,2.22,z,.08,1.53,1.12)
 box(right,ivory,3.468,2.22,z,.032,1.45,1.04)
 const art=canvas(320,460,g=>{
 g.fillStyle=n?'#e4ceb3':'#d4d3b9';g.fillRect(0,0,320,460)
 g.fillStyle=n?'#ad5838':'#fcf1d6';g.beginPath();g.arc(n?210:110,132,71,0,7);g.fill()
 for(let j=0;j<3;j++){g.fillStyle=['#b38b65','#657664','#263f36'][j];g.beginPath();g.ellipse((n+j)%2?25:303,435+j*58,350,217,-.13,0,7);g.fill()}})
 put(right,new T.PlaneGeometry(.83,1.2),new T.MeshBasicMaterial({map:art}),3.449,2.22,z).rotation.y=-Math.PI/2
 }
 const pot=finish(0xbb7656)
 round(floor,pot,2.94,.32,4,.37,.28,.64);round(floor,black,2.94,.644,4,.335,.335,.012)
 const leaves=[0x385d37,0x657c40,0x758951,0x325541].map(x=>finish(x))
 for(let j=0;j<6;j++){
 const a=j*2.4,h=1.05+random()*.94
 const stem=round(floor,wood,2.94+.12*Math.cos(a),.62+h/2,4+.12*Math.sin(a),.012,.029,h);stem.rotation.z=-.24*Math.cos(a)/h;stem.rotation.x=.24*Math.sin(a)/h
 for(let i=0;i<21;i++){
 const q=i*2.4,t=.36+.64*i/21,r=.19*(1-t)+.08
 const l=put(floor,new T.SphereGeometry(1,8,5),leaves[i%4],2.94+.24*t*Math.cos(a)+r*Math.sin(q),.63+h*t,4+.24*t*Math.sin(a)+r*Math.cos(q));l.scale.set(.069,.175,.026);l.rotation.set(Math.cos(q),a,Math.sin(q)*1.3)
 }}
 for(const x of [-.48,1.08]){
 round(pendants,black,x,3.29,2.21,.012,.012,1.12)
 round(pendants,brass,x,2.744,2.21,.056,.056,.19)
 round(pendants,black,x,2.589,2.21,.11,.323,.24)
 round(pendants,glow,x,2.464,2.21,.315,.315,.017)
 }
 root.userData.cut=(eye,style,plan)=>{
 left.visible=eye.x>-3.53;right.visible=eye.x<3.53;back.visible=eye.z>-.5
 ceiling.visible=eye.y<3.8&&!plan;floor.visible=eye.y>0;pendants.visible=style===2&&!plan&&eye.y<5
 }
 return root
}
