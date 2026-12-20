import * as T from 'three'
export function buildReturn(root){
 const stage=new T.Group(),orbiter=new T.Group(),booster=new T.Group()
 root.add(stage);stage.add(orbiter,booster)
 const material=color=>new T.MeshStandardMaterial({color,metalness:.27,roughness:.5})
 const white=material(0xe2dfd1),black=material(0x242c36),gold=material(0xcc9148),red=material(0xaa4226)
 const add=(p,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
 const cylinder=(p,m,a,b,h,y)=>add(p,new T.CylinderGeometry(a,b,h,32),m,0,y,0)
 cylinder(booster,white,.54,.54,3,-1.5)
 cylinder(booster,black,.55,.55,.25,-.15)
 cylinder(booster,red,.55,.55,.12,-2.6)
 cylinder(booster,black,.22,.42,.5,-3.21)
 cylinder(orbiter,gold,.48,.54,.9,.45)
 cylinder(orbiter,white,.48,.48,.67,1.22)
 cylinder(orbiter,black,.49,.49,.1,1.53)
 cylinder(orbiter,white,.19,.48,.46,1.81)
 cylinder(orbiter,red,.18,.2,.08,2.08)
 for(let i=0;i<8;i++){
 const a=i*Math.PI/4
 add(orbiter,new T.BoxGeometry(.05,.84,.05),black,.51*Math.cos(a),.45,.51*Math.sin(a))
 add(booster,new T.BoxGeometry(.05,2.44,.05),white,.535*Math.cos(a),-1.44,.535*Math.sin(a))
 }
 const flame=new T.MeshBasicMaterial({color:0xffdc98})
 const exhaust=cylinder(booster,flame,.34,.015,3,-4.92)
 const burn=cylinder(orbiter,flame,.21,.01,1.5,-.75)
 const sky=new T.TextureLoader()
 const planet=name=>{
 const texture=sky.load('./maps/'+name+'.jpg');texture.colorSpace=T.SRGBColorSpace
 return add(stage,new T.SphereGeometry(1,72,48),new T.MeshStandardMaterial({map:texture,roughness:1}),0,0,0)
 }
 const earth=planet('earth_daymap'),mars=planet('mars')
 const stars=new Float32Array(2400)
 for(let i=0;i<stars.length;i+=3){stars[i]=Math.sin(i*39.43)*150;stars[i+1]=Math.cos(i*19.257)*100;stars[i+2]=-80-i%110}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(stars,3));stage.add(new T.Points(geo,new T.PointsMaterial({color:0xb7cce2,size:.25})))
 function frame(t,cam,scene,light,hemi){
 stage.visible=true;scene.background=new T.Color(0x010307);scene.fog=null
 cam.userData.env=null;cam.fov=45;cam.near=.03;cam.updateProjectionMatrix()
 cam.position.set(3*Math.cos(t*.23),.7,12*Math.max(1,.72/cam.aspect));cam.lookAt(0,-.6,0)
 light.position.set(5,7,8);light.target.position.set(0,0,0);light.intensity=3.4;light.color.setHex(0xfff3db);hemi.intensity=.84
 const sep=Math.max(0,t-3)
 mars.scale.setScalar(42);mars.position.set(-4,-37-t*t*1.4,-39-t*3);mars.rotation.y=.5+t*.04
 earth.position.set(4,1,-36);earth.scale.setScalar(.05+Math.pow(Math.max(0,(t-5)/7),3)*19);earth.rotation.y=.12*t
 booster.position.set(-sep*.6,-sep*sep*1.8,0);booster.rotation.z=sep*.27
 exhaust.visible=t<3;exhaust.scale.y=1+.06*Math.sin(44*t)
 orbiter.rotation.z=-1.18*T.MathUtils.smoothstep(t,3.3,7)
 orbiter.rotation.y=t*.4;burn.visible=t>4&&t<9.3
 }
 return {stage,frame}
}
