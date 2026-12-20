import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export function build(T,id,c){
  const root=new T.Group(), tau=2*Math.PI, {sin,cos}=Math
  const material=(color,metalness=.76,roughness=.23,props={})=>new T.MeshStandardMaterial({color,metalness,roughness,...props})
  function mesh(geom,mat,x=0,y=0,z=0,parent=root){
    const obj=new T.Mesh(geom,mat)
    obj.position.set(x,y,z); parent.add(obj); return obj
  }
  const ball=(r,m,...p)=>mesh(new T.SphereGeometry(r,r<.04?10:20,r<.04?7:14),m,...p)
  const torus=(r,d,m,...p)=>mesh(new T.TorusGeometry(r,d,10,r<.3?48:96),m,...p)
  const box=(a,b,d,m,...p)=>mesh(new T.BoxGeometry(a,b,d),m,...p)
  function disk(r,h,m,...p){
    const o=mesh(new T.CylinderGeometry(r,r,h,96),m,...p)
    o.rotation.x=Math.PI/2; return o
  }
  function turn(profile,m,...p){
    return mesh(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),112),m,...p)
  }
  const metal=material(c.trim,.93,.18), shade=material('#18191b',.3), snow=material('#f6f1de',.25)
  const mount=material(c.body,.88,.16)
  if(id==='ring'){
    // Domed comfort-fit shank
    turn([[.875,-.076],[.89,-.103],[.919,-.114],[.967,-.109],[1,-.076],[1.019,0],[1,.076],[.967,.109],[.919,.114],[.89,.103],[.875,.076],[.875,-.076]],mount).rotation.x=Math.PI/2
    for(const s of [-1,1]){
      torus(.972,.015,metal,0,0,s*.103)
      const rail=new T.CatmullRomCurve3([[.86,.35],[.67,.64],[.43,.82],[.25,.965],[.15,1.115]].map(([x,y])=>new T.Vector3(s*x,y,0)))
      mesh(new T.TubeGeometry(rail,36,.076,14),mount)
    }
    // Round brilliant: polished table, eight stars, split girdle and pavilion.
    // Vertex tint suggests internal reflections without mobile ray tracing.
    const diamond=material('#f1f8ff',.39,.058,{flatShading:true,vertexColors:true,side:T.DoubleSide})
    const cut=new T.BufferGeometry(),vertices=[],colors=[]
    const V=(a,h,w)=>[w*cos(a),h,w*sin(a)]
    function tri(a,b,d,shine,phase){
      const spectrum=.071*Math.sin(phase*5.44)
      vertices.push(...a,...b,...d)
      for(let j=0;j<3;j++) colors.push(Math.max(.02,shine+spectrum),shine,Math.max(.02,shine-spectrum))
    }
    for(let i=0;i<8;i++){
      const a=tau*i/8,b=a+tau/8,h=(a+b)/2
      const t=V(a,.335,.53),u=V(b,.335,.53),star=V(h,.242,.752),tip=[0,-.83,0]
      const l=V(a,.017,1),mid=V(h,.017,1),r=V(b,.017,1)
      const x=V(a,-.017,1),y=V(h,-.017,1),z=V(b,-.017,1),lower=V(h,-.64,.211)
      const shine=.58+.41*cos(2*a+.3)
      tri(t,u,star,shine,i);tri(t,star,l,1.15-shine,i+1);tri(u,r,star,.85*shine,i+3)
      tri(l,star,mid,.17+.78*shine,i);tri(mid,star,r,1.12-shine,i+2)
      tri(l,mid,x,.84,i);tri(x,mid,y,.84,i);tri(mid,r,z,.84,i);tri(z,y,mid,.84,i)
      tri(x,lower,tip,.44,i);tri(lower,z,tip,.37,i+1)
      tri(x,y,lower,shine,i);tri(y,z,lower,1.18-shine,i+1)
      const center=[0,.335,0],k=V(h,.335,.315),j=V(a,.335,.145),n=V(b,.335,.145)
      tri(center,n,k,1.09-shine,i);tri(center,k,j,.055+.77*shine,i+3)
      tri(j,k,t,.88,i);tri(t,k,u,1.03-.83*shine,i+7);tri(k,n,u,.09+.34*shine,i)
    }
    cut.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    cut.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    cut.computeVertexNormals()
    function stone(x,y,z,r,m){mesh(cut,m,x,y,z).scale.setScalar(r)}
    for(let i=-12;i<=12;i++){
      const t=i*.115
      if(Math.abs(i)<(c.style===2?7:4))continue
      stone(1.031*sin(t),1.031*cos(t),0,.056,diamond)
      root.children.at(-1).rotation.z=-t
      for(const s of [-1,1])ball(.018,metal,1.021*sin(t+.057),1.021*cos(t+.057),s*.052)
    }
    const r=c.style===1?.348:.425
    torus(r*.916,.021,metal,0,1.245,0).rotation.x=Math.PI/2
    torus(r*.456,.022,mount,0,1.041,0).rotation.x=Math.PI/2
    stone(0,1.3,0,r,material(c.accent,.35,.047,{flatShading:true,vertexColors:true,side:T.DoubleSide}))
    for(let i=0;i<6;i++){
      const a=tau*i/6,x=r*cos(a),z=r*sin(a)
      const claw=new T.CatmullRomCurve3([[.24,.967],[.62,1.094],[.96,1.222],[1,1.318],[.926,1.354]].map(([f,y])=>new T.Vector3(x*f,y,z*f)))
      mesh(new T.TubeGeometry(claw,16,.021,10),metal)
      ball(.026,metal,.926*x,1.354,.926*z)
      const basket=new T.CatmullRomCurve3(Array.from({length:13},(_,j)=>{
        const b=a+tau*j/72,radius=r*(.878-.27*sin(j*tau/24))
        return new T.Vector3(radius*cos(b),1.202-.114*sin(j*tau/24),radius*sin(b))
      }))
      mesh(new T.TubeGeometry(basket,16,.013,8),mount)
    }
    if(c.style===1){
      torus(.439,.054,mount,0,1.235,0).rotation.x=Math.PI/2
      for(let i=0;i<20;i++)stone(.439*cos(tau*i/20),1.296,.439*sin(tau*i/20),.064,diamond)
    }
    if(c.style===2)for(const s of [-1,1]){
      ball(.194,mount,s*.514,.949,0)
      stone(s*.54,1.087,0,.204,diamond)
      root.children.at(-1).rotation.z=-s*.4
    }
    root.rotation.set(.73,-.22,-.23)
    return root
  }
  const texture=(w,h,draw)=>{
    const cv=document.createElement('canvas')
    cv.width=w;cv.height=h
    draw(cv.getContext('2d'))
    const map=new T.CanvasTexture(cv)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return map
  }
  const finish=c.style2||0
  const strap=material(c.body,finish===2?.78:.03,finish===2?.29:.59)
  const lining=material(finish===0?'#986b46':c.body,.04,.74)
  const outer=strap.clone()
  if(finish!==2){
    // Leather grain uses a jittered Voronoi distance field. The same height
    // field drives albedo and the tangent-space normals in the GLB.
    const w=256,h=1024,field=new Float32Array(w*h)
    let seed=71
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    const cells=Array.from({length:42*165},()=>[rand(),rand()])
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/7.3+2+.34*sin(y*.084),v=y/6.5+2+.28*sin(x*.072)
      let nearest=3,next=3
      for(let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++){
        for(let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++){
          const [a,b]=cells[j*42+i],dist=(u-i-a)**2+(v-j-b)**2
          if(dist<nearest){next=nearest;nearest=dist}
          else if(dist<next)next=dist
        }
      }
      const border=Math.min(x,w-1-x)
      field[y*w+x]=finish?(border>23?.44+.4*cos(y*.57):.68):
        .25+.53*Math.min(1,4*(Math.sqrt(next)-Math.sqrt(nearest)))+.22*rand()
    }
    outer.map=texture(w,h,ctx=>{
      const pixels=ctx.createImageData(w,h),px=pixels.data
      for(let i=0;i<field.length;i++){
        const b=Math.min(i%w,w-1-i%w)
        const value=192+60*field[i]-Math.max(0,10-b)*5
        px[i*4]=px[i*4+1]=px[i*4+2]=value
        px[i*4+3]=255
      }
      ctx.putImageData(pixels,0,0)
      if(!finish){
        ctx.lineCap='round';ctx.setLineDash([12,8])
        for(const x of [16,240]){
          ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h)
          ctx.lineWidth=7;ctx.strokeStyle='#343434';ctx.stroke()
          ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke()
        }
      }
    })
    outer.normalMap=texture(w,h,ctx=>{
      const pixels=ctx.createImageData(w,h),px=pixels.data
      for(let i=0;i<field.length;i++){
        const x=((field[i-1]??0)-(field[i+1]??0))*.44
        const y=((field[i+w]??0)-(field[i-w]??0))*.44
        const amp=127/Math.sqrt(1+x*x+y*y)
        px[4*i]=128+x*amp;px[4*i+1]=128+y*amp;px[4*i+2]=128+amp;px[4*i+3]=255
      }
      ctx.putImageData(pixels,0,0)
    })
    outer.normalMap.colorSpace=T.NoColorSpace
  }
  const sideLink=new RoundedBoxGeometry(.24,.24,.087,1,.017)
  const centerLink=new RoundedBoxGeometry(.325,.23,.087,1,.017)
  const bend=a=>[1.72*sin(a),1.49*cos(a)-1.37]
  for(const sign of [-1,1]){
    const geometry=new T.BoxGeometry(.925,1,.139,24,104,1)
    const pos=geometry.attributes.position
    for(let i=0;i<pos.count;i++){
      const f=pos.getY(i)+.5, a=.599+f*(Math.PI-.599),u=pos.getX(i),v=pos.getZ(i)
      const [y,z]=bend(a), d=v+(v>0?.041:0)*(1-(u/.463)**4)
      pos.setXYZ(i,u*(1-.138*Math.min(1,3*f)),sign*(y+d*sin(a)),z+d*cos(a))
    }
    if(sign<0){const ix=geometry.index.array;for(let j=0;j<ix.length;j+=3){const temp=ix[j];ix[j]=ix[j+1];ix[j+1]=temp}}
    geometry.computeVertexNormals()
    mesh(geometry,[strap,strap,strap,strap,outer,lining])
    if(finish===2)for(let i=0;i<16;i++){
      const a=.677+i*.159,[y,z]=bend(a)
      for(const k of [-1,0,1]){
        const obj=mesh(k?sideLink:centerLink,k?strap:metal,k*.288,sign*(y+.101*sin(a)),z+.101*cos(a))
        obj.rotation.x=-sign*a
      }
    }
    if(!finish)for(const k of [-1,1]){
      const path=Array.from({length:22},(_,i)=>{
        const f=i/21,a=.603+2.528*f,[y,z]=bend(a)
        return new T.Vector3(k*.403*(1-.138*Math.min(1,3*f)),sign*(y+.09*sin(a)),z+.09*cos(a))
      })
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),80,.004,6),material('#dec298',.07,.67))
    }
    for(const sx of [-1,1]){
      const lug=new T.CatmullRomCurve3([[.557,.667,.012],[.536,.857,-.034],[.52,1.048,-.177]].map(([x,y,z])=>new T.Vector3(x*sx,sign*y,z)))
      mesh(new T.TubeGeometry(lug,20,.107,16),metal).scale.x=.99
      ball(.107,metal,sx*.515,1.048*sign,-.177)
      disk(.052,.024,shade,sx*.615,1.048*sign,-.177).rotation.set(0,0,Math.PI/2)
    }
  }
  mesh(new RoundedBoxGeometry(.866,.315,.19,2,.045),metal,0,0,-2.86)
  mesh(new RoundedBoxGeometry(.654,.23,.026,1,.012),strap,0,0,-2.967)
  for(const s of [-1,1])box(.033,.22,.015,metal,s*.053,0,-2.987).rotation.z=s*.44
  turn([[0,-.159],[.82,-.159],[.868,-.151],[.887,-.108],[.97,-.082],[.996,-.048],[1,.082],[.99,.128],[.956,.149],[.96,.177],[.92,.216],[.873,.22],[.855,.201],[.846,.146],[0,.146]],metal).rotation.x=Math.PI/2
  torus(.963,.009,shade,0,0,.15)
  torus(.862,.01,metal,0,0,.203)
  torus(.734,.026,metal,0,0,-.157)
  disk(.705,.018,shade,0,0,-.163)
  const steel=material('#b7bcc1',.93,.34)
  const jewel=material('#871937',.41,.12)
  // Engine-turned exhibition back, bridge, open ratchet and blue screws.
  for(const [x,y,r,count] of [[.26,.16,.242,38],[-.115,.293,.134,22],[-.338,.028,.183,28],[.081,-.252,.155,26]]){
    disk(r,.014,metal,x,y,-.179)
    disk(r*.848,.01,shade,x,y,-.191)
    for(let i=0;i<6;i++){
      const a=tau*i/6
      box(.023,r*.9,.014,metal,x+.43*r*sin(a),y+.43*r*cos(a),-.195).rotation.z=-a
    }
    for(let i=0;i<count;i++){
      const a=tau*i/count
      box(.015,.024,.012,metal,x+r*sin(a),y+r*cos(a),-.179).rotation.z=-a
    }
    disk(.044,.018,steel,x,y,-.202)
    disk(.026,.009,jewel,x,y,-.215)
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8+.22,x=.628*sin(a),y=.628*cos(a)
    disk(.038,.008,steel,x,y,-.185)
    box(.057,.008,.007,shade,x,y,-.19).rotation.z=a
  }
  torus(.577,.014,metal,0,0,-.181)
  const rotor=new T.Shape()
  rotor.absarc(0,0,.56,Math.PI,2*Math.PI,false)
  rotor.lineTo(.445,0);rotor.absarc(0,0,.445,0,-Math.PI,true);rotor.closePath()
  mesh(new T.ExtrudeGeometry(rotor,{depth:.012,bevelSize:.005,bevelThickness:.005,bevelSegments:2}),steel,0,0,-.249)
  for(const s of [-1,1])box(.057,.536,.024,steel,s*.16,-.192,-.24).rotation.z=s*.698
  disk(.081,.023,metal,0,0,-.246)
  disk(.042,.01,shade,0,0,-.261)
  disk(.135,.154,metal,1.053,0,.01).rotation.set(0,0,Math.PI/2)
  for(let i=0;i<32;i++)box(.129,.014,.017,metal,1.059,.135*sin(tau*i/32),.01+.135*cos(tau*i/32)).rotation.x=-tau*i/32
  ball(.09,metal,1.117,0,.01).scale.x=.35
  // Alternate guilloché treatments are neutral textures, so dial finishes
  // remain editable in the GLB, independently of the typography decal.
  const brushed=texture(1024,1024,g=>{
    g.translate(512,512)
    const sweep=g.createConicGradient(0,0,0)
    for(let i=0;i<=8;i++)sweep.addColorStop(i/8,i%2?'#fafafa':'#b8b8b8')
    g.fillStyle=sweep;g.fillRect(-512,-512,1024,1024)
    if(c.style===0){
      for(let i=0;i<1900;i++){
        g.rotate(tau/1900);g.fillStyle=i%3?'#00000014':'#ffffff47';g.fillRect(0,0,.84,512)
      }
    }else if(c.style===1){
      for(let y=-512;y<512;y+=27)for(let x=-512;x<512;x+=27){
        g.fillStyle='#00000034';g.fillRect(x,y,25,25)
        g.fillStyle='#ffffff4a';g.fillRect(x+1,y+1,23,23)
        g.fillStyle='#0000001b';g.fillRect(x+2,y+2,21,21)
      }
    }else{
      for(let i=0;i<132;i++){
        g.rotate(tau/132)
        g.strokeStyle=i%2?'#0000004f':'#ffffff65';g.lineWidth=1.45
        g.beginPath();g.ellipse(161,0,190,114,0,0,tau);g.stroke()
      }
      for(const r of [352,359,367]){
        g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
      }
    }
    g.translate(0,284)
    g.fillStyle='#00000032';g.beginPath();g.arc(0,0,124,0,tau);g.fill()
    for(let r=3;r<122;r+=3){
      g.strokeStyle='#00000042';g.lineWidth=.9;g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
    }
  })
  const ink='#fff8ec'
  const face=texture(1280,1280,g=>{
    g.translate(640,640);g.scale(640,640)
    g.fillStyle=ink;g.strokeStyle=ink;g.textAlign='center';g.textBaseline='middle'
    function label(t,y,size,font='Georgia'){g.font=(size*1000)+'px '+font;g.save();g.scale(.001,.001);g.strokeStyle='#191718';g.lineWidth=3.2;g.strokeText(t,0,y*1000);g.fillText(t,0,y*1000);g.restore()}
    function circle(r){g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
    g.lineWidth=.002;circle(.965)
    for(let i=0;i<60;i++){
      g.fillRect(-.004,-.964,.008,i%5?.035:.063);g.rotate(tau/60)
    }
    if(c.style)for(let i=1;i<=12;i++){
      if(i===6||i===3)continue
      const a=tau*i/12
      g.save();g.translate(.796*sin(a),-.796*cos(a))
      if(c.style===2)g.rotate(a)
      label(c.style===2?'I II III IV V VI VII VIII IX X XI XII'.split(' ')[i-1]:i,0,c.style===2?.109:.138);g.restore()
    }
    label('A T E L I E R',-.425,.082);label('A U T O M A T I C',-.319,.034,'Arial')
    g.save();g.translate(0,.554);circle(.25)
    g.fillStyle=ink;circle(.235)
    for(let i=0;i<60;i++){g.fillRect(-.003,-.233,.006,i%5?.026:.051);g.rotate(tau/60)}
    label('60',-.136,.058);label('30',.136,.058);g.restore()
    g.fillStyle=ink;g.fillRect(.604,-.073,.188,.146)
    g.fillStyle='#17191d';g.fillRect(.612,-.065,.172,.13)
    
  })
  disk(.851,.01,material(c.accent,.51,.32,{map:brushed}),0,0,.151).rotateY(Math.PI/2)
  mesh(new T.CircleGeometry(.851,112),material('#ffffff',.11,.32,{map:face,alphaTest:.37}),0,0,.157)
  torus(.212,.0064,metal,0,-.471,.161)
  mesh(new T.PlaneGeometry(.149,.109),new T.MeshBasicMaterial({color:0xffffff}),.594,0,.164).name='Calendar'
  // Raised date frame and double-track chapter ring.
  for(const s of [-1,1]){
    box(.169,.008,.009,metal,.594,.065*s,.162)
    box(.008,.137,.009,metal,.594+.081*s,0,.162)
  }
  torus(.828,.0045,metal,0,0,.162)
  torus(.888,.0038,shade,0,0,.22)
  torus(.90,.004,metal,0,0,.222)
  const contrast=snow
  if(!c.style)for(let i=0;i<12;i++){
    if(i===3)continue
    const a=tau*i/12
    for(const x of i?[0]:[-.026,.026]){
      box(.038,i===6?.084:.13,.023,metal,x+.70*sin(a),(i===6?.723:.70)*cos(a),.17).rotation.z=-a
      box(.017,i===6?.058:.095,.005,contrast,x+.70*sin(a),(i===6?.723:.70)*cos(a),.184).rotation.z=-a
    }
  }
  for(const [a,l,w,z] of [[-.98,.498,.044,.193],[1.036,.692,.031,.213]]){
    const pivot=new T.Group();root.add(pivot);pivot.name=a<0?'HourHand':'MinuteHand';pivot.rotation.z=-a
    const shape=new T.Shape()
    shape.moveTo(-w*.46,-.109);shape.lineTo(-w,.198);shape.lineTo(0,l);shape.lineTo(w,.198);shape.lineTo(w*.46,-.109);shape.closePath()
    mesh(new T.ExtrudeGeometry(shape,{depth:.009,bevelSize:.004,bevelThickness:.003,bevelSegments:2}),metal,0,0,z,pivot)
    box(w*.52,l*.47,.003,contrast,0,l*.441,z+.014,pivot)
  }
  disk(.052,.035,metal,0,0,.218);disk(.026,.01,shade,0,0,.237)
  const sub=new T.Group();sub.name='SubSeconds';sub.position.y=-.471;root.add(sub)
  box(.011,.228,.01,contrast,0,.064,.18,sub)
  const sweep=new T.Group();sweep.name='SecondHand';root.add(sweep)
  const red=material('#ec552d',.25,.3)
  box(.009,.94,.004,red,0,.298,.234,sweep)
  box(.028,.106,.004,red,0,-.12,.234,sweep)
  disk(.022,.02,metal,0,-.471,.188)
  root.rotation.set(-.2,.16,.22)
  return root
}
