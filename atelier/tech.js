// Dimensional keycaps, machined enclosures and a modular workstation.
export function build(T,id,c){
  const scene=new T.Group(), geometry=new Map(), materials=new Map()
  const material=(color,m=.15,r=.48,glow=0)=>{
    const k=[color,m,r,glow].join('/')
    if(!materials.has(k)) materials.set(k,new T.MeshStandardMaterial({color,metalness:m,roughness:r,emissive:color,emissiveIntensity:glow}))
    return materials.get(k)
  }
  function put(g,geo,mat,x,y,z){
    const o=new T.Mesh(geo,mat)
    o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o
  }
  // Round over all edges by projecting a subdivided cube onto an inset box.
  function solid(g,mat,x,y,z,w,h,d,R=.025,taper=0){
    const k=[w,h,d,R,taper].join('|')
    if(!geometry.has(k)){
      const rad=Math.min(R,w*.49,h*.49,d*.49)
      const mesh=new T.BoxGeometry(w,h,d,rad?6:1,rad?6:1,rad?6:1)
      if(rad){
        const a=mesh.attributes.position,b=mesh.attributes.normal
        for(let i=0;i<a.count;i++){
          let v=new T.Vector3().fromBufferAttribute(a,i)
          const lim=[w,h,d].map(size=>size/2-rad)
          const outside=v.toArray().map((p,j)=>{
            const unit=p/([w,h,d][j]/2)
            return Math.sign(unit)*(Math.abs(unit)>.95?lim[j]+rad:Math.abs(unit)>.6?lim[j]+rad*.72:Math.abs(unit)>.25?lim[j]:0)
          })
          const core=outside.map((p,j)=>Math.max(-lim[j],Math.min(lim[j],p)))
          let n=new T.Vector3(...outside).sub(new T.Vector3(...core)).normalize()
          v.set(...core).addScaledVector(n,rad)
          const t=taper*(.5+v.y/h)
          a.setXYZ(i,v.x-Math.sign(v.x)*t,v.y,v.z-Math.sign(v.z)*t)
          b.setXYZ(i,n.x,n.y,n.z)
        }
      }
      geometry.set(k,mesh)
    }
    return put(g,geometry.get(k),mat,x,y,z)
  }
  const group=(parent,x=0,y=0,z=0)=>{
    const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
  }
  function canvas(w,h,paint){
    const el=document.createElement('canvas');el.width=w;el.height=h
    paint(el.getContext('2d'),w,h)
    const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    return tex
  }
  const dark=material('#11141a'), rubber=material('#08090b',0,.88), alloy=material(c.body,.58,.32)
  const frame=material(c.trim,.55,.32),led=material(c.accent,.1,.26,1.15)
  const chrome=material('#b5b9be',.88,.19),black=material('#080914',.27,.38)
  let seed=1849
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function cylinder(g,mat,x,y,z,r,h) {
    const k='disk'+r+';'+h
    if(!geometry.has(k))geometry.set(k,new T.CylinderGeometry(r,r,h,32))
    return put(g,geometry.get(k),mat,x,y,z)
  }
  function braid(g,m,p,r=.017){
    const line=new T.CatmullRomCurve3(p.map(point=>new T.Vector3(...point)))
    return put(g,new T.TubeGeometry(line,36,r,7),m,0,0,0)
  }
  function keyboard(g,layout,mini){
    const cap=mini?material('#282930'):material(c.trim,.04,.49)
    const accent=mini?led:material(c.accent,.06,.45)
    const rows=[
      'Esc 1 2 3 4 5 6 7 8 9 0 - = Back:2 Delete',
      'Tab:1.5 Q W E R T Y U I O P [ ] \\:1.5 Home',
      'Caps:1.75 A S D F G H J K L ; ’ Enter:2.25 PgUp',
      'Shift:2.25 Z X C V B N M , . / Shift:1.75 ↑ PgDn',
      'Ctrl:1.25 Alt:1.25 Cmd:1.25 _:6.25 Cmd Fn Ctrl ← ↓ →'
    ]
    if(layout)rows.unshift('Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Print Del ✦')
    if(layout)rows[1]=rows[1].replace('Esc','~')
    const num=['M1 M2 M3 M4','Num / × −','7 8 9 +','4 5 6 =','1 2 3 Ent','0:2 . Fn']
    const W=layout===2?20.35:16,D=rows.length+(layout?.28:0)
    solid(g,mini?dark:alloy,0,0,0,W+.68,.68,D+.68,.24)
    solid(g,mini?led:frame,0,-.14,0,W+.69,.045,D+.69,.02)
    solid(g,rubber,0,.34,0,W+.12,.05,D+.12)
    for(const x of [-1,1])for(const z of [-1,1])solid(g,rubber,x*(W/2-1),-.37,z*(D/2-.45),1.4,.13,.43,.06)
    if(!mini){
      // Anodized reveal line, milled backplate and recessed hex fasteners.
      solid(g,chrome,0,.13,0,W+.682,.026,D+.682,.012)
      solid(g,black,0,-.342,0,W*.48,.022,D*.49,.01)
      solid(g,accent,0,-.354,0,W*.46,.018,D*.46,.008)
      for(const s of [-1,1]){
        for(const z of [-1,1]){
          const x=s*(W/2+.145),zz=z*(D/2+.145)
          cylinder(g,black,x,.341,zz,.073,.018)
          cylinder(g,chrome,x,.353,zz,.056,.012)
          solid(g,black,x,.362,zz,.073,.01,.014,0).rotation.y=z*.72
        }
        solid(g,rubber,s*(W/2+.34),0,0,.024,.12,D*.48,0)
      }
      for(let j=0;j<3;j++)solid(g,j===0?led:dark,-W/2+.66+j*.19,.1,D/2+.345,.098,.032,.018,0)
      solid(g,black,W/2-1.6,0,D/2+.34,1.88,.33,.021,.01)
      const inscription=canvas(256,48,(ctx,w,h)=>{
        ctx.fillStyle='#11151e';ctx.fillRect(0,0,w,h);ctx.fillStyle='#dad6cb';ctx.font='bold 23px sans-serif';ctx.textAlign='center'
        ctx.fillText('A T E L I E R   /   K',w/2,32)
      })
      put(g,new T.PlaneGeometry(1.76,.29),new T.MeshStandardMaterial({map:inscription,roughness:.4,metalness:.36}),W/2-1.6,0,D/2+.355)
    }
    const labels=[]
    rows.forEach((row,i)=>{
      const z=i+.5-D/2+(layout&&i?.28:0)
      function add(line,x){
        for(const token of line.split(' ')){
          const [label,sz]=token.split(':'),width=Number(sz)||1
          const mid=x+width/2
          const special=['Esc','Enter','↑','↓','←','→','Ent'].includes(label)
          if(label==='✦'){
            cylinder(g,accent,mid,.57,z,.435,.49)
            for(let j=0;j<42;j++){
              const a=j*Math.PI/21
              solid(g,accent,mid+.43*Math.sin(a),.6,z+.43*Math.cos(a),.029,.38,.025,0).rotation.y=a
            }
            put(g,new T.CylinderGeometry(.38,.38,.02,48),alloy,mid,.82,z)
            solid(g,cap,mid,.84,z-.25,.036,.02,.18,0)
          }else{
            if(!mini){
              solid(g,black,mid,.409,z,width-.16,.128,.78,0)
              if(label==='J'||label==='F')solid(g,cap,mid,.821,z+.234,.22,.03,.038,.013)
            }
            solid(g,special?accent:cap,mid,.625,z,width-.065,.405,.93,.079,.087)
            if(label!=='_')labels.push([mid,z,label,special])
          }
          x+=width
        }
      }
      add(row,-W/2)
      if(layout===2)add(num[i],-W/2+16.35)
    })
    if(!mini){
      const tex=canvas(Math.round(W*82),Math.round(D*82),(ctx,w,h)=>{
        ctx.textAlign='center';ctx.textBaseline='middle'
        labels.forEach(([x,z,label,special])=>{
          const xx=w/2+x*w/W,yy=h/2+z*h/D
          ctx.fillStyle='#11141c';ctx.strokeStyle='#fffcf3';ctx.lineWidth=2.3;ctx.lineJoin='round'
          ctx.font='bold '+(label.length>2?13:label.length===2?16:21)+'px sans-serif'
          const second=label.length===1&&'1234567890-='.indexOf(label)>=0?'!@#$%^&*()_+'['1234567890-='.indexOf(label)]:''
          ctx.strokeText(label,xx,yy+(second?9:0));ctx.fillText(label,xx,yy+(second?9:0))
          if(second){
            ctx.font='bold 14px sans-serif';ctx.strokeText(second,xx,yy-12);ctx.fillText(second,xx,yy-12)
          }
        })
      })
      const glyphs=put(g,new T.PlaneGeometry(W,D),new T.MeshBasicMaterial({map:tex,alphaTest:.36}),0,.833,0)
      glyphs.rotation.x=-Math.PI/2;glyphs.castShadow=false
      solid(g,chrome,0,.025,-D/2-.347,.56,.22,.033,.016)
      solid(g,rubber,0,.025,-D/2-.366,.48,.16,.023,.011)
      solid(g,alloy,0,.025,-D/2-.38,.34,.036,.016,0)
    }
    // Instance repeated parts, including keycaps, to reduce draw calls.
    const chunks=new Map()
    for(const o of g.children){
      const key=o.geometry.uuid+o.material.uuid
      if(!chunks.has(key))chunks.set(key,[])
      chunks.get(key).push(o)
    }
    for(const objects of chunks.values())if(objects.length>1){
      const {geometry,material}=objects[0]
      const batch=new T.InstancedMesh(geometry,material,objects.length)
      batch.castShadow=batch.receiveShadow=true
      objects.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);g.remove(o)})
      g.add(batch)
    }
  }
  if(id==='keyboard'){
    keyboard(scene,+c.style,false);scene.rotation.x=.09
  }else{
    const top=material(c.body,.18,.47),count=+c.style+1
    solid(scene,top,0,0,0,6.4,.19,2.9,.08)
    solid(scene,frame,0,-.135,0,6.25,.095,2.75,.044)
    solid(scene,led,0,-.09,0,6.31,.035,2.82,.014)
    solid(scene,frame,0,-.32,-.68,5.55,.27,.35)
    solid(scene,dark,0,.1,-1.16,6.13,.024,.4,.01)
    solid(scene,led,0,.125,-1.32,6.02,.025,.03,.012)
    for(const x of [-2.65,2.65]){
      solid(scene,frame,x,-1.82,-.2,.34,1.32,.42,.045)
      solid(scene,frame,x,-.85,-.2,.4,1.36,.49,.045)
      solid(scene,dark,x,-1.5,-.2,.41,.075,.5)
      solid(scene,frame,x,-2.49,0,.44,.17,2.63,.075)
      solid(scene,frame,x,-.23,0,.42,.16,2.4)
      for(const z of [-1,1])solid(scene,rubber,x,-2.61,z,.29,.11,.34)
    }
    // One continuous alpine panorama, split across the display array.
    const mural=document.createElement('canvas')
    const sw=count===1?960:640,sh=sw*.5625,mw=sw*count
    mural.width=mw;mural.height=sh
    {
      const ctx=mural.getContext('2d'),w=mw,h=sh
      const grad=ctx.createLinearGradient(0,0,0,h)
      ;['#110b3c','#3448a0','#986ada','#fc8896','#ffcea5','#512671','#0e1230'].forEach((v,i)=>grad.addColorStop(i/6,v))
      ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
      for(let i=0;i<480*count;i++){
        const x=random()*w,y=random()*.43*h
        ctx.fillStyle='rgba(255,255,255,'+random()*.83+')'
        ctx.fillRect(x,y,1+random(),1)
      }
      const sun=w*.54,hy=h*.49
      const flare=ctx.createRadialGradient(sun,hy,0,sun,hy,h*.4)
      flare.addColorStop(0,'#fffdd4');flare.addColorStop(.36,'#ffc67988');flare.addColorStop(1,'#ff954500')
      ctx.fillStyle=flare;ctx.fillRect(0,0,w,h)
      ctx.beginPath();ctx.arc(sun,hy,h*.142,0,2*Math.PI);ctx.fillStyle='#fff9d4';ctx.fill()
      for(let layer=0;layer<6;layer++){
        ctx.fillStyle=['#e586a6','#b6539a','#723f98','#3b2875','#211958','#0b0a27'][layer]
        ctx.beginPath();ctx.moveTo(0,h)
        let noise=0
        for(let x=0;x<=w;x++){
          noise=.925*noise+.012*(random()-.5)
          const y=h*(.54+layer*.068+.077*Math.cos(x*.016+layer*4)+.045*Math.sin(x*.036+layer)+.018*Math.sin(x*.08+layer*5)+noise+.082*Math.cos((x-sun)/h*6))
          ctx.lineTo(x,y)
          if(layer>3&&random()<.16){
            const size=(.01+random()**3*.095)*h
            ctx.lineTo(x+size*.2,y-size);ctx.lineTo(x+size*.38,y)
          }
        }
        ctx.lineTo(w,h);ctx.fill()
      }
      ctx.strokeStyle='#361544';ctx.lineWidth=1.9
      for(let j=0;j<11;j++){
        const x=sun-h*.32+random()*h*.33,y=h*(.24+random()*.2)
        ctx.beginPath();ctx.moveTo(x-7,y-2);ctx.quadraticCurveTo(x-2,y-3,x,y+2);ctx.quadraticCurveTo(x+3,y-4,x+7,y-4);ctx.stroke()
      }
    }
    const width=[3.45,2.72,2.12][count-1],height=width*.5625
    for(let i=0;i<count;i++){
      const n=i-(count-1)/2
      const o=group(scene,n*width*(count===3?.966:1.02),0,-.83+Math.abs(n)*(count===3?.51:.28))
      o.rotation.y=-n*.46
      solid(o,frame,0,.14,-.11,1,.08,.54)
      solid(o,frame,0,.76,-.18,.15,1.22,.15)
      solid(o,dark,0,1.4,-.125,.54,.54,.17)
      solid(o,dark,0,1.4,0,width,.06+height,.122,.051)
      solid(o,led,0,1.4,-.061,width*.7,.024,.02)
      const screenTex=canvas(sw,sh,ctx=>ctx.drawImage(mural,-sw*i,0))
      const screen=new T.MeshBasicMaterial({map:screenTex,toneMapped:false})
      put(o,new T.PlaneGeometry(width-.071,height-.033),screen,0,1.412,.063)
      solid(o,led,0,1.4-height*.5-.007,.063,.147,.012,.01,0)
      solid(o,black,0,.961,-.269,.12,.729,.036,.016)
      braid(o,rubber,[[0,1.29,-.24],[.15,.83,-.34],[.1,.3,-.29],[0,.13,-.32]],.015)
      for(const side of [-1,1]){
        solid(o,led,side*width*.266,1.4,-.063,.046,.46*height,.022,.01).rotation.z=side*.63
        for(let j=0;j<12;j++)solid(o,rubber,side*(.09+j*.044),1.4+height*.35,-.063,.018,.085,.01,0)
      }
    }
    // Near-field drivers, machined surrounds and a forward-facing tweeter.
    for(const side of [-1,1]){
      const tower=group(scene,side*(count===1?2.3:2.64),.095,count===1?-.54:.49)
      tower.rotation.y=-side*.27
      solid(tower,rubber,0,.044,0,.546,.084,.52,.025)
      solid(tower,dark,0,.536,0,.58,.944,.542,.055)
      solid(tower,black,0,.536,.27,.536,.89,.012)
      for(const [y,r] of [[.366,.21],[.793,.11]]){
        cylinder(tower,chrome,0,y,.285,r,.027).rotation.x=Math.PI/2
        cylinder(tower,rubber,0,y,.305,r*.917,.022).rotation.x=Math.PI/2
        put(tower,new T.TorusGeometry(r*.77,.018,8,40),y>.6?led:dark,0,y,.323)
        const dome=put(tower,new T.SphereGeometry(r*.41,16,10),y>.6?chrome:alloy,0,y,.312)
        dome.scale.z=.55
      }
      solid(tower,led,0,.126,.28,.14,.016,.012,0)
    }
    solid(scene,led,0,.112,.74,3.56,.028,1.2)
    solid(scene,rubber,0,.12,.74,3.54,.04,1.18)
    braid(scene,rubber,[[1.14,.188,.54],[1.18,.165,.19],[.85,.163,-.03],[.58,.138,-.69],[.61,.13,-1.21]],.009)
    braid(scene,rubber,[[-.27,.196,.49],[-.39,.145,.04],[-.75,.113,-.16],[-.61,.117,-1.16]],.011)
    for(const sign of [-1,1]){
      solid(scene,black,2.65*sign,-.855,.048,.15,1.12,.015,0)
      solid(scene,led,2.65*sign,-.885,.059,.039,.91,.014,0)
    }
    const keys=group(scene,-.27,.198,.74);keys.scale.setScalar(.107);keyboard(keys,0,true)
    const mouse=put(scene,new T.SphereGeometry(1,30,18),dark,1.14,.172,.75)
    mouse.scale.set(.16,.114,.274)
    solid(scene,led,1.14,.276,.68,.025,.022,.09)
    const skirt=put(scene,new T.TorusGeometry(.154,.009,6,36),led,1.14,.178,.75)
    skirt.rotation.x=Math.PI/2;skirt.scale.y=1.737
    solid(scene,black,1.14,.284,.693,.012,.01,.13,0)
    solid(scene,dark,2.39,-.176,1.39,.81,.19,.13)
    for(let i=0;i<5;i++)solid(scene,i?frame:led,2.13+i*.137,-.17,1.457,i?.083:.115,.053,.011)
  }
  const center=new T.Box3().setFromObject(scene).getCenter(new T.Vector3())
  scene.position.sub(center)
  const root=new T.Group();root.add(scene);return root
}
