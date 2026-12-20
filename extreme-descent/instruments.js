import * as T from 'three'
// Use the car's own frame to inspect it even on a bank or against a wall.
const stage=new T.Group(),backdrop=new T.Color(0x273445)
stage.add(new T.HemisphereLight(0xfff6eb,0xbbccdf,1.36))
const key=new T.DirectionalLight(0xf1faff,2.25)
key.position.set(-4,5,2);stage.add(key,key.target)
const floor=new T.Mesh(new T.CircleGeometry(65,64),new T.MeshStandardMaterial({color:0x273340,roughness:.64}))
floor.rotation.x=-Math.PI/2;stage.add(floor);floor.position.y=-.085
for(const radius of [3.8,4,7,10,13,16,19]){
 const ring=new T.Mesh(new T.RingGeometry(radius,radius+.014,128),new T.MeshBasicMaterial({color:radius===4?0xff6d25:0x536675}))
 ring.rotation.x=-Math.PI/2;ring.position.y=-.081;stage.add(ring)
}
for(let i=0;i<10;i++){
 const shadow=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0x02050b,opacity:.13,transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.05+i*.055,2.25+i*.09,1);shadow.position.y=-.078+i*.0004;stage.add(shadow)
}
export function inspectCar(scene,renderer,camera,car){
 const active=scene.children.filter(o=>o.visible&&o!==car.root)
 const bg=scene.background,fog=scene.fog
 for(const o of active)o.visible=false
 stage.position.copy(car.root.position);stage.quaternion.copy(car.root.quaternion)
 scene.add(stage);scene.background=backdrop;scene.fog=new T.FogExp2(backdrop,.043)
 try{renderer.render(scene,camera)}finally{
  scene.remove(stage);scene.fog=fog;scene.background=bg
  for(const o of active)o.visible=true
 }
}
export function gauges(canvas,p,spec){
 const c=canvas.getContext('2d'),max=Math.ceil(spec.rpm/1000),red=spec.rpm/1000
 const a=v=>Math.PI*(.82+1.36*v/max)
 c.clearRect(0,0,480,360);c.save();c.translate(240,213)
 const grad=c.createRadialGradient(0,0,60,0,0,218)
 grad.addColorStop(0,'#06111df0');grad.addColorStop(.78,'#111c2bf0');grad.addColorStop(1,'#0c172000')
 c.fillStyle=grad;c.fillRect(-230,-220,460,385)
 function arc(r,lo,hi,w,col){
  c.beginPath();c.arc(0,0,r,a(lo),a(hi));c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 arc(185,0,max,10,'#617589');arc(185,red*.88,max,11,'#ed4a24')
 const rpm=Math.min(p.rpm/1000,max)
 arc(185,0,rpm,10,rpm>red*.87?'#ff8033':'#69e3ea')
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#eaf5ff'
 for(let i=0;i<=max*5;i++){
  c.save();c.rotate(a(i/5))
  c.fillRect(172,-1,i%5===0?16:7,3)
  if(i%5===0){c.translate(154,0);c.rotate(-a(i/5));c.font='bold 21px Arial';c.fillText(i/5,0,0)}
  c.restore()
 }
 c.save();c.rotate(a(rpm));c.fillStyle='#ff7939';c.beginPath();c.moveTo(122,0);c.lineTo(194,-7);c.lineTo(194,7);c.fill();c.restore()
 c.font='24px Text';c.fillStyle='#cbdfec';c.fillText(Math.round(p.rpm)+' RPM',0,-96)
 c.restore()
}
