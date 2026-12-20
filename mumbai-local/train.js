// Compressed five-car suburban rake. Units in metres, coach centre on Z.
function makeTrain(dest, wireHeight=4.65, ac=false){
  const T=THREE, group=new T.Group(), mesh=new T.MeshPhongMaterial({vertexColors:true,specular:0x42474c,shininess:39});
  const model=group.userData.model=ac?'AC':window.rakeStyle||'Siemens';
  const [cream,stripe,accent,base,nose,number]=({
   AC:[0xe9f3f8,0x116eb4,0x66daed,0x0a4075,0x146db7,'7021'],
   Siemens:[0xfffbf2,0xb02a73,0xef91bb,0x6c214e,0xffbf1c,'5293'],
   Medha:[0xe7ebf4,0x7646ac,0xb993da,0x392862,0xffc628,'6104'],
   Bombardier:[0xfff9ee,0xbd185a,0xffab54,0x801132,0xffaa0f,'5518'],
   Classic:[0xf2d7ae,0x8e3024,0xe4a958,0x511f21,0xf7aa16,'4032']
  })[model];
  const hex=c=>'#'+c.toString(16).padStart(6,'0');
  const dark=0x222937, steel=0xb0bec2, charcoal=0x414753, shade=0x67717a;
  const cube=new T.BoxGeometry(1,1,1), rod=new T.CylinderGeometry(1,1,1,6), wheel=new T.CylinderGeometry(1,1,1,16);
  const M=new T.Matrix4(), Q=new T.Quaternion(), P=new T.Vector3(), S=new T.Vector3(), E=new T.Euler(), N=new T.Matrix3(), C=new T.Color(), V=new T.Vector3(), Y=new T.Vector3(0,1,0);
  let pos=[],norm=[],rgb=[],idx=[];
  function add(geo,c){
    M.compose(P,Q,S);N.getNormalMatrix(M);C.set(c);
    let a=geo.attributes,base=pos.length/3;
    for(let i=0;i<a.position.count;i++){
      V.fromBufferAttribute(a.position,i).applyMatrix4(M);pos.push(V.x,V.y,V.z);
      V.fromBufferAttribute(a.normal,i).applyNormalMatrix(N);norm.push(V.x,V.y,V.z);
      const y=pos[pos.length-2],x=Math.abs(pos[pos.length-3]);
      const ao=y<-.27?.66:y<.14?.81:y>2.36&&y<2.625?.74:x<1.65&&y<1?.85:1;
      rgb.push(C.r*ao,C.g*ao,C.b*ao);
    }
    for(const i of geo.index.array)idx.push(base+i)
  }
  function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    P.set(x,y,z);S.set(w,h,d);Q.setFromEuler(E.set(rx,ry,rz));add(cube,c)
  }
  function bar(x,y,z,X,H,Z,r,c,geo=rod){
    P.set((x+X)*.5,(y+H)*.5,(z+Z)*.5);V.set(X-x,H-y,Z-z);
    S.set(r,V.length(),r);Q.setFromUnitVectors(Y,V.normalize());add(geo,c)
  }
  function finish(){
    let g=new T.BufferGeometry();
    for(let [key,arr] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(arr,3));
    g.setIndex(idx);pos=[];norm=[];rgb=[];idx=[];
    return g;
  }
  function insert(geo,z,dir=1){
    let m=new T.Mesh(geo,mesh);m.position.z=z;if(dir<0)m.rotation.y=Math.PI;
    m.receiveShadow=true;group.add(m);return m
  }
  function surface(w,h,draw){
    let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    let ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    let mat=new T.MeshBasicMaterial({map});
    mat.write=(name)=>{ctx.textAlign='center';ctx.textBaseline='middle';draw(ctx,w,h,name);map.needsUpdate=true};
    mat.write(dest);return mat;
  }
  function plaque(mat,x,y,z,w,h,ry){
    let m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;group.add(m);
  }
  let led=surface(768,128,(ctx,w,h,name)=>{
    ctx.fillStyle='#141a21';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ffae2b';ctx.shadowBlur=9;ctx.shadowColor='#ff6d00';ctx.font='bold 91px monospace';
    ctx.fillText(String(name).toUpperCase(),w/2,h*.55,w-38);ctx.shadowBlur=0;
    ctx.fillStyle='#14141470';for(let y=0;y<h;y+=5)ctx.fillRect(0,y,w,1);
  });
  group.userData.setDest=name=>{dest=name;led.write(name)};
  let code=surface(256,96,(ctx,w,h)=>{
    ctx.fillStyle='#f7f4e9';ctx.fillRect(0,0,w,h);ctx.fillStyle='#26242d';ctx.font='bold 71px monospace';ctx.fillText(number+(ac?' A':' B'),128,52,230)
  });
  let sign=surface(384,128,(ctx,w,h)=>{
    ctx.fillStyle='#183756';ctx.fillRect(0,0,w,h);ctx.fillStyle='white';ctx.font='bold 75px Arial';ctx.fillText(ac?'AC    ❄':'II   SECOND',192,70,350);
  });
  const special=surface(384,128,(ctx,w,h)=>{
    ctx.fillStyle='#84232f';ctx.fillRect(0,0,w,h);ctx.fillStyle='white';ctx.font='bold 64px Arial';ctx.fillText(ac?'महिला   LADIES':'I    FIRST',192,70,359)
  });
  // One texture atlas per livery. Alternating enamel panels and weathering
  // are baked once and the same buffer is used on both sides of each car.
  const enamel=surface(1536,256,(ctx,w,h)=>{
    const grad=ctx.createLinearGradient(0,0,0,h);
    [[0,accent],[.055,stripe],[.41,stripe],[.86,base],[1,base]].forEach(([k,c])=>grad.addColorStop(k,hex(c)));
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    for(let i=0;i<6;i++){
      ctx.fillStyle='#ffffff0c';ctx.fillRect(i*256,0,1,h);
      ctx.fillStyle='#19161b25';ctx.fillRect(i*256+1,0,3,h)
    }
    ctx.fillStyle=hex(accent);
    if(model==='Medha'||ac){
      ctx.beginPath();ctx.moveTo(0,234);ctx.bezierCurveTo(520,218,1030,222,w,98);
      ctx.lineTo(w,134);ctx.bezierCurveTo(900,257,395,244,0,245);ctx.fill()
    }else{
      ctx.fillRect(0,216,w,8);ctx.fillRect(0,238,w,3);
      if(model==='Bombardier')for(let k=0;k<6;k++){ctx.fillStyle='#eeeeeb20';ctx.fillRect(k*256+22,25,216,5)}
    }
    let seed=372;
    const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<2500;i++){ctx.fillStyle=i%2?'#00000016':'#ffffff13';ctx.fillRect(rng()*w,h*(1-rng()**3),1+rng()*4,rng()*7)}
    ctx.fillStyle='#fff9e7';ctx.font='bold 63px Arial';ctx.fillText('मध्य रेल     CENTRAL RAILWAY',w/2,90,1110);
    ctx.font='bold 34px monospace';ctx.fillText(ac?'वातानुकूलित   •   AIR CONDITIONED':model.toUpperCase()+'   /   MUMBAI SUBURBAN',w/2,157,1024);
    for(let x of [83,w-83]){
      ctx.beginPath();ctx.arc(x,116,51,0,2*Math.PI);ctx.lineWidth=6;ctx.strokeStyle='#fff4d9';ctx.stroke();
      ctx.fillStyle=hex(base);ctx.fillRect(x-61,92,122,46);ctx.fillStyle='#fff4d9';ctx.font='bold 38px Arial';ctx.fillText('C R',x,118)
    }
  });
  const plates=new T.BufferGeometry(),verts=[],uv=[],indices=[];
  for(let side of [-1,1])for(let [z,w] of [[-8.36,2.93],[-3,4.16],[3,4.16],[8.36,2.93]]){
    const start=verts.length/3;
    for(let y of [.192,.812])for(let d of [-1,1])verts.push(1.807*side,y,z-side*d*w*.5);
    uv.push(0,0,1,0,0,1,1,1);indices.push(start,start+1,start+2,start+2,start+1,start+3)
  }
  plates.setAttribute('position',new T.Float32BufferAttribute(verts,3));plates.setAttribute('uv',new T.Float32BufferAttribute(uv,2));plates.setIndex(indices);
  const light=new T.MeshBasicMaterial({color:0xfff7d7});
  const pipe=new T.TorusGeometry(.085,.013,4,8);
  const glass=new T.MeshPhongMaterial({color:0x275a71,specular:0x7b9aa2,shininess:45,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide});
  function addGlass(z,dir=1){
    const windowMesh=new T.Mesh(finish(),glass);windowMesh.position.z=z;group.add(windowMesh);return windowMesh
  }
  // Both sliding leaves share a motion transform across the entire rake.
  const leaves=[];
  if(ac){
    for(const d of [-1,1]){
      for(let car=-2;car<=2;car++)for(let entry of [-6,0,6])for(let side of [-1,1]){
        const x=1.74*side,z=car*20+entry+d*.444;
        box(x,.442,z,.076,.89,.89,0x277ec0);
        box(x,2.13,z,.076,.32,.89,0x277ec0);
        for(let s of [-1,1]){
          box(x,1.427,z+s*.395,.076,1.09,.10,0x277ec0);
          box(x,1.427,z+s*.332,.086,1.09,.045,dark);
          box(x,1.427+s*.525,z,.086,.045,.67,dark);
        }
        box(x,1.125,z-d*.434,.093,2.25,.029,dark);
        box(x,1.33,z,.035,.036,.644,0xe5e9cb);
        box(x,.33,z,.079,.047,.84,0xdedddb);
        box(x,.25,z,.079,.047,.84,0xdedddb);
      }
      const m=new T.Mesh(finish(),mesh);group.add(m);
      for(let car=-2;car<=2;car++)for(let entry of [-6,0,6])for(let side of [-1,1]){
        box(side*1.74,1.425,car*20+entry+d*.444,.005,1.04,.64,dark)
      }
      const pane=addGlass(0);leaves.push({m,pane,d})
    }
  }
  group.userData.doors=f=>{
    f=Math.max(0,Math.min(f,1));
    for(let {m,pane,d} of leaves){
      m.position.z=pane.position.z=d*f*.93;
      m.visible=pane.visible=f<.994;
    }
  };
  group.userData.doors(1);
  // Chassis, cabling boxes, two loaded bogies
  box(0,-.14,0,3.56,.25,19.68,charcoal);box(0,-.028,0,3.58,.056,19.7,0x687579);
  box(0,-.36,0,2.6,.32,19.5,dark);
  for(let i=-2;i<=2;i++){
    box(0,-.58,i*2.13,2.8,.6,1.92,i%2?charcoal:shade);
    for(let s of [-1,1])for(let j=-2;j<=2;j++)box(s*1.411,-.58+.075*j,i*2.13,.03,.035,1.6,dark)
  }
  for(let z of [-7.1,7.1]){
    box(0,-.57,z,2.44,.42,3.75,dark);
    for(let s of [-1,1]){
      box(s*1.284,-.495,z,.146,.199,3.13,charcoal);
      box(s*1.31,-.567,z,.155,.058,3.06,0x716e63);
      for(let d of [-1,1]){
        box(s*1.32,-.441,z+.46*d,.155,.45,.21,0x242932);
        for(let j=0;j<4;j++)box(s*1.32,-.318-j*.071,z+.46*d,.179,.03,.258,0x8a7f6a);
        bar(s*1.39,-.606,z+d*.725,s*1.39,-.313,z+d*1.16,.038,0x95744d)
      }
    }
    for(let d of [-1,1]){
      let zz=z+d*1.12;
      for(let s of [-1,1]){
        bar(s*.75,-.69,zz,s*1.04,-.69,zz,.41,0x171e22,wheel);
        box(s*1.29,-.64,zz,.15,.33,.46,shade);
        bar(s*1.32,-.64,zz,s*1.46,-.64,zz,.112,steel);
      }
    }
  }
  // Roof shoulders and gutters
  box(0,2.73,0,3.1,.23,19.72,0xced5d4);
  box(0,2.85,0,2.46,.14,19.7,steel);
  for(let s of [-1,1])for(let k=0;k<3;k++)box(s*(.81+.148*k),2.928,0,.044,.039,19.53,0x8c999e);
  for(let z of [-7,-3,3,7]){
    if(ac){
      box(0,3.031,z,1.78,.23,2.62,0x72818b);box(0,3.158,z,1.839,.043,2.69,0xd8dad4);
      for(let d of [-1,1]){
        bar(0,3.178,z+d*.629,0,3.202,z+d*.629,.529,0x425465,wheel);
        for(let i=0;i<5;i++)box(0,3.204,z+d*.629,.992,.017,.047,0x9ba8ae,0,i*.628)
        bar(0,3.208,z+d*.629,0,3.22,z+d*.629,.14,0xbec9cd)
      }
      continue
    }
    box(0,2.98,z,1.15,.18,1.3,shade);box(0,3.08,z,1.21,.06,1.4,steel);
    for(let j=-3;j<=3;j++)box(0,3.12,z+.145*j,1,.034,.064,shade);
  }
  for(let s of [-1,1]){
    box(1.586*s,2.665,0,.46,.16,19.7,0xdce2de,0,0,-s*.46);
    box(1.779*s,2.535,0,.078,.063,19.74,shade);
    box(1.708*s,2.405,0,.163,.234,19.7,cream);
    box(1.793*s,2.48,0,.018,.048,19.69,stripe);
    box(1.745*s,-.146,0,.096,.18,19.71,stripe);
    box(1.744*s,-.068,0,.112,.028,19.71,cream);
    // Interior fluorescent strips and ceiling handrail
    box(.68*s,2.59,0,.215,.07,19.48,shade);
    bar(.55*s,2.245,-9.68,.55*s,2.245,9.68,.024,steel);
    for(let z=-7.5;z<=7.5;z+=1.5){
      bar(.55*s,2.245,z,.55*s,2.62,z,.021,steel);
      for(let dz of [-.41,.27]){
        box(.55*s,2.147,z+dz,.028,.19,.044,0x736d59);
        P.set(.55*s,1.99,z+dz);Q.setFromEuler(E.set(0,1.57,0));S.setScalar(1);add(pipe,ac?0x2187dc:0xc2c7bb);
      }
    }
    for(let z of [-6,0,6]){
      box(s*1.714,-.22,z,.2,.07,1.91,steel);
      box(s*1.69,.003,z,.2,.012,1.8,0xebad39);
      box(s*1.603,.006,z,.028,.011,1.81,0x42362e);
      box(s*1.634,2.213,z,.042,.142,1.76,ac?0x0064a3:0x614b46);
      box(s*1.774,2.368,z,.061,.055,.77,0xf5c08c);
      for(let j of [-1,1])box(s*1.49,.007,z+.925*j,.603,.012,.028,0xeabd51);
      for(let d of [-1,1]){
        box(s*1.71,1.147,z+d*.9,.16,2.3,.065,shade);
        if(ac)continue;
        bar(s*1.749,.34,z+d*.803,s*1.749,2.14,z+d*.803,.027,steel);
        for(let y of [.34,2.14])bar(s*1.749,y,z+d*.803,s*1.749,y,z+d*.93,.027,steel)
      }
    }
    for(let [z,w,count] of [[-8.36,2.98,2],[-3,4.23,3],[3,4.23,3],[8.36,2.98,2]]){
      let x=s*1.716;
      box(x,.49,z,.146,.98,w,cream);
      box(s*1.79,.434,z,.018,.754,w,stripe);
      box(s*1.791,.867,z,.02,.038,w,stripe);
      box(s*1.796,.134,z,.016,.106,w,base);
      box(s*1.792,.825,z,.018,.018,w,accent);
      if(ac)box(s*1.792,2.057,z,.019,.058,w,0x1b4d75);
      box(x,2.175,z,.146,.257,w,cream);
      const step=w/count;
      for(let j=0;j<count;j++){
        let zz=z+(j-(count-1)/2)*step,ww=step-.26;
        for(let d of [-1,1]){
          box(x,1.51,zz+d*(step-.135)/2,.146,1.1,.135,cream);
          box(x,1.51,zz+d*(ww-.045)/2,.158,1.08,.063,charcoal);
          box(x,1.51+d*.508,zz,.157,.073,ww,charcoal)
        }
        if(ac){
          box(x,1.96,zz,.075,.084,ww,0x253949);
          continue;
        }
        box(x,1.526,zz,.055,.968,.035,shade);
        for(let k=0;k<4;k++)box(x,1.141+.133*k,zz,.047,.021,ww,steel);
        box(x,1.921,zz,.136,.143,ww,shade);
        for(let k=0;k<3;k++)box(x,1.881+k*.044,zz,.153,.021,ww,steel)
      }
      for(let k=0;k<4;k++)box(s*(1.211+k*.13),2.027,z,.03,.03,w-.26,steel)
    }
  }
  // Ribbed floor and narrow access hatches
  for(let z=-9;z<=9;z+=3){
    box(0,.001,z,3.38,.002,.017,0x4a585d);
    box(0,.002,z,.69,.002,.63,0x79888b);
    for(let i=-3;i<=3;i++)box(i*.081,.004,z,.013,.002,.5,shade)
  }
  for(let z of [-6,0,6]){
    if(!ac){
      bar(0,2.48,z,0,2.6,z,.11,shade);
      bar(0,2.44,z,0,2.5,z,.32,0x48525c,wheel);
      for(let i=0;i<6;i++)box(0,2.43,z,.615,.02,.014,steel,0,i*Math.PI/6)
    }else{
      box(0,2.58,z,.63,.068,2.25,shade);
      for(let i=-3;i<=3;i++)box(i*.084,2.532,z,.029,.028,2.25,steel)
    }
  }
  const coach=finish(),shells=[];
  // Simplified shell retains window divisions, destination displays, doors,
  // enamel, pantographs and articulation. Interior trim is drawn at close range.
  box(0,-.146,0,3.56,.27,19.68,shade);box(0,-.503,0,2.82,.69,18.53,dark);
  box(0,2.699,0,3.29,.35,19.69,0xd3d9d6);
  for(let z of [-7,-3,3,7])box(0,3.01,z,ac?1.79:1.2,.262,ac?2.6:1.38,steel);
  for(let s of [-1,1]){
    box(s*1.709,2.48,0,.18,.22,19.7,cream);
    box(s*1.714,2.18,0,.146,.27,19.7,cream);
    box(s*1.793,2.473,0,.018,.048,19.69,stripe);
    box(s*1.745,-.146,0,.096,.18,19.71,stripe);
    for(let [z,w,count] of [[-8.36,2.98,2],[-3,4.23,3],[3,4.23,3],[8.36,2.98,2]]){
      const step=w/count;
      box(s*1.716,.51,z,.146,1.02,w,cream);
      box(s*1.79,.434,z,.018,.754,w,stripe);
      box(s*1.792,.875,z,.02,.052,w,accent);
      box(s*1.713,1.51,z,.069,1.08,w-.083,ac?0x304d60:0x485661);
      for(let j=0;j<=count;j++)box(s*1.705,1.51,z+(j-count/2)*step,.157,1.1,j===0||j===count?.12:.214,cream);
      if(!ac)for(let y of [1.197,1.42,1.858])box(s*1.763,y,z,.019,.036,w,steel)
    }
  }
  const shell=finish(),eye=new T.Vector3();
  group.userData.lod=(camera,threshold)=>{
    eye.copy(camera.position).applyMatrix4(M.copy(group.matrixWorld).invert());
    for(const m of shells){
      const d=eye.z-m.position.z,far=eye.x*eye.x+d*d>threshold*threshold;
      m.geometry=far?shell:coach
    }
  };
  if(ac){
    for(let car=-2;car<=2;car++)for(let s of [-1,1])for(let [z,w] of [[-8.36,2.98],[-3,4.23],[3,4.23],[8.36,2.98]]){
      box(s*1.714,1.51,20*car+z,.003,1,w-.2,shade);
    }
    addGlass(0)
  }
  // Seating is omitted from the two driving compartments
  for(let car=-2;car<=2;car++)for(let s of [-1,1]){
    for(let [centre,w] of [[-8.36,2.98],[-3,4.23],[3,4.23],[8.36,2.98]]){
      let z=centre+20*car;
      if(Math.abs(z)>47)continue;
      // Blue vinyl transverse benches facing each other
      for(let d of [-1,1]){
        let zz=z+d*(w/2-.485);
        box(s*1.127,.235,zz,.81,.44,.398,shade);
        const upholstery=ac?0x2c79a1:car===1?0x993b38:0xb4b9ba;
        box(s*1.12,.45,zz,1.043,.133,.52,upholstery);
        box(s*1.12,.389,zz-d*.227,1.03,.044,.062,0x284251);
        box(s*1.12,.764,zz+d*.246,1.04,.61,.098,ac?0x498bad:car===1?0xa24f47:0x9eaeaf,-d*.075);
        box(s*1.12,1.076,zz+d*.27,1.045,.058,.109,steel);
        bar(s*.612,.035,zz+d*.294,s*.612,2.615,zz+d*.294,.026,steel);
        box(s*.629,.714,zz,.042,.048,.48,steel);
        for(let t of [.95,1.295])box(s*t,.799,zz+d*.19,.012,.482,.017,ac?0x245073:shade,-d*.075)
      }
      for(let d of [-1,1]){
        box(s*1.126,.522,z+d*(w/2-.49),.021,.013,.46,0x203d58);
        box(s*1.126,.78,z+d*(w/2-.30),.019,.51,.022,0x294057,-d*.075);
      }
    }
  }
  insert(finish(),0);
  for(let i=-2;i<=2;i++){
    let z=i*20;shells.push(insert(coach,z));const panels=new T.Mesh(plates,enamel);panels.position.z=z;group.add(panels);
    for(let s of [-1,1]){
      let ry=s*Math.PI*.5;
      plaque(led,s*1.795,2.25,z+3,1.95,.309,ry);

      plaque(code,s*1.795,2.25,z-8.3,.87,.282,ry);
      plaque(i===1?special:sign,s*1.796,2.23,z+.001,.82,.23,ry);
      let strip=new T.Mesh(new T.PlaneGeometry(.16,19.25),light);strip.rotation.x=Math.PI/2;strip.position.set(s*.68,2.552,z);group.add(strip)
    }
  }
  for(let z of [-30,-10,10,30]){
    box(0,-.08,z,2.91,.14,.4,shade);
    for(let s of [-1,1]){
      box(s*1.142,1.275,z,1.07,2.55,.32,shade);
      box(s*.628,1.15,z,.055,2.3,.353,dark);
    }
    box(0,2.46,z,3.24,.33,.347,charcoal)
  }
  // Articulated current collectors on the two motor cars
  for(let z of [-20,20]){
    const high=wireHeight-.05, elbow=(high+3.18)*.5;
    box(0,3.11,z,1.2,.12,1.96,charcoal);
    for(let side of [-1,1]){
      for(let end of [-1,1])bar(side*.5,2.89,z+end*.77,side*.5,3.1,z+end*.77,.065,0x92503d);
      bar(side*.35,3.18,z+.76,side*.35,elbow,z-1.22,.047,charcoal);
      bar(side*.35,elbow,z-1.22,side*.35,high,z+.5,.032,dark);
      bar(side*.75,high,z+.5,side*1.03,high-.22,z+.5,.023,charcoal);
    }
    box(0,high,z+.5,1.53,.083,.17,dark);
    bar(-.35,elbow,z-1.22,.35,elbow,z-1.22,.059,shade);
  }
  insert(finish(),0);
  // Cab shell with a broad open aperture and low parked wipers
  const yellow=nose;
  box(0,.42,9.856,3.39,1.032,.146,yellow);
  box(0,1.012,9.878,3.32,.17,.136,dark);
  box(0,2.288,9.861,3.4,.416,.15,dark);
  box(0,2.51,9.835,3.4,.095,.145,cream);
  box(0,.037,9.933,3.42,.229,.105,base);
  box(0,-.542,9.79,2.74,.781,.2,dark);
  box(0,-.424,9.91,.58,.53,.18,shade);
  for(let j=-8;j<=8;j++)box(.16*j,-.59,9.923,.04,.691,.032,steel);
  box(0,-.34,10.06,.357,.298,.31,charcoal);
  box(0,-.34,10.234,.224,.16,.07,dark);
  for(let s of [-1,1]){
    box(s*1.679,1.213,9.838,.183,2.573,.163,yellow,0,s*.24);
    box(s*1.562,1.59,9.881,.132,1.18,.153,dark);
    box(s*1.516,2.106,9.883,.3,.16,.15,dark,0,0,-s*.76);
    bar(s*1.175,1.08,9.917,s*1.175,1.08,9.991,.048,0x101419);
    box(s*1.235,.58,9.951,.618,.316,.067,dark);
    bar(s*1.385,.58,9.953,s*1.385,.58,10,.068,0xef3440);
    bar(s*.75,-.311,9.937,s*.75,-.311,10.02,.195,charcoal);
    bar(s*.75,-.311,10.02,s*.75,-.311,10.057,.16,shade);
    for(let end of [-1,1]){
      let lamp=new T.Mesh(new T.CircleGeometry(.11,16),light);lamp.position.set(s*1.112,.58,end*49.992);if(end<0)lamp.rotation.y=Math.PI;group.add(lamp)
    }
    box(s*1.419,2.293,9.941,.198,.193,.064,0x263848);
    bar(s*1.419,2.293,9.978,s*1.419,2.293,10,.068,0xfff1ce);
    box(s*1.174,.562,9.961,.601,.319,.06,0x1c2d36);
    box(s*1.17,.318,9.953,.595,.038,.047,steel);
    box(s*1.442,.58,9.989,.025,.209,.023,steel);
    box(s*1.649,1.683,9.981,.055,.709,.05,steel);
    bar(s*1.66,2.21,9.53,s*1.93,2.08,9.52,.025,dark);
    box(s*1.925,1.912,9.52,.176,.355,.052,0x1a2327,0,-s*.38);
    box(s*1.916,1.912,9.485,.14,.325,.022,0x7293a2,0,-s*.38);
    box(s*1.238,1.28,7.046,.845,2.56,.084,0x637887);
    box(s*.814,1.18,7.048,.055,2.36,.126,steel);
    box(s*.449,.657,8.061,.069,.743,.129,shade);
  }
  box(0,2.373,7.046,1.76,.424,.084,0x637887);
  box(0,.643,8.061,1.003,.197,.56,0x263840);
  box(0,.987,7.822,1,.593,.125,0x263840);
  // Sloped instrument binnacle and control desk
  box(0,.393,9.529,3.173,.802,.48,0x52616c);
  box(0,.762,9.349,3.19,.126,.833,0x2a3740);
  box(0,.923,9.579,2.07,.348,.178,0x172028,.29);
  box(0,1.104,9.633,2.109,.018,.095,dark);
  for(let s of [-1,1]){
    box(s*.753,.834,9.164,.49,.026,.367,0x435967);
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      let x=s*(.566+j*.087),z=9.054+.096*k;
      bar(x,.846,z,x,.872,z,.032,0x151e22);
      bar(x,.87,z,x,.889,z,.021,[0x54dbbc,0xe35835,0xeab535,0xe6eee1,0x20292c][(j+k)%5]);
    }
    box(s*.385,.838,9.208,.16,.043,.338,shade);
    box(s*.385,.863,9.208,.045,.013,.286,dark);
    bar(s*.385,.868,9.21,s*.385,.969,9.105,.019,steel);
    bar(s*.321,.969,9.105,s*.462,.969,9.105,.035,0x191f23);
  }
  for(let k=0;k<4;k++)box(0,.188+.043*k,9.941,1.63,.018,.019,0x162536);
  for(let s of [-1,1])for(let k=0;k<2;k++){
    box(s*1.366,-.027+k*.085,9.989,.482,.032,.009,0xfadcad)
  }
  let cab=finish();insert(cab,40);insert(cab,-40,-1);
  // A lightly tinted outer windshield only, so the forward view remains clear.
  const wind=new T.MeshPhongMaterial({color:0x45728c,transparent:true,opacity:.46,depthWrite:false});
  let title=surface(768,128,(ctx,w,h)=>{
    ctx.fillStyle=hex(nose);ctx.fillRect(0,0,w,h);ctx.fillStyle=ac?'white':'#282d36';ctx.font='bold 61px Arial';ctx.fillText(ac?'वातानुकूलित   7021   AIR CONDITIONED':'मध्य रेल     '+number+'     CR',384,68,730);
  });
  for(let end of [-1,1]){
    const r=end>0?0:Math.PI;
    plaque(led,0,2.282,end*49.947,2.03,.297,r);
    plaque(title,0,.617,end*49.944,1.784,.315,r);
    plaque(wind,0,1.587,end*49.951,3.04,1.036,r)
  }
  const blades=[];
  for(let s of [-1,1]){
    box(-s*.421,0,0,.823,.036,.026,0x12191e);
    box(-s*.64,.024,.001,.772,.022,.031,0x263137);
    box(-s*.65,.044,.001,.767,.011,.025,0x080e11);
    box(-s*.325,.022,.002,.12,.05,.028,0x282c2e);
    const blade=new T.Mesh(finish(),mesh);blade.position.set(s*1.175,1.08,-49.998);
    blade.rotation.z=-s*.095;blades.push([s,blade]);group.add(blade)
  }
  let brakeLoad=0,driveLoad=0,cap=95,status='STANDBY',to=dest;
  const dashboard=surface(1536,192,(ctx,w,h,value)=>{
    const v=Number(value)||0;
    ctx.fillStyle='#202d32';ctx.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      const x=[125,385,1151,1411][i],y=96;
      ctx.fillStyle='#729197';ctx.beginPath();ctx.arc(x,y,92,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#071214';ctx.beginPath();ctx.arc(x,y,89,0,Math.PI*2);ctx.fill();
      for(let j=0;j<=24;j++){
        const a=2.35+j*.19635;
        ctx.strokeStyle=j>20?'#e86349':'#e7f1ec';ctx.lineWidth=j%4?2:4;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*77,y+Math.sin(a)*77);ctx.lineTo(x+Math.cos(a)*(j%4?71:65),y+Math.sin(a)*(j%4?71:65));ctx.stroke();
        if(j%4===0){ctx.font='bold 16px Arial';ctx.fillStyle='white';ctx.fillText(Math.round(j/24*[6,120,100,10][i]),x+Math.cos(a)*49,y+Math.sin(a)*49)}
      }
      const a=2.35+Math.min(120,[brakeLoad*96,v,driveLoad*120,101-brakeLoad*9][i])*.03927;
      ctx.fillStyle='#beece9';ctx.font='bold 16px Arial';ctx.fillText(['BC bar','km/h','PWR %','MR bar'][i],x,149);
      ctx.lineWidth=5;ctx.strokeStyle='#ffa236';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*67,y+Math.sin(a)*67);ctx.stroke();
      ctx.fillStyle='#879391';ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#57686d';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle='#031b24';ctx.fillRect(550,7,436,178);
    ctx.fillStyle='#63f7b7';ctx.font='bold 88px monospace';ctx.fillText(String(v).padStart(3,'0'),725,86);
    ctx.font='bold 32px monospace';ctx.fillText('km/h',889,103);
    ctx.fillStyle='#9cdaff';ctx.font='bold 29px monospace';ctx.fillText(String(to).toUpperCase(),768,153,399);
    ctx.fillStyle='#ffbd4a';ctx.font='bold 25px monospace';ctx.fillText('MAX '+cap,890,55);
    ctx.fillStyle=brakeLoad?'#fd744a':'#84f5b3';ctx.fillText(status,766,24,260);
    ctx.fillStyle='#141b1e';ctx.fillRect(495,15,32,162);ctx.fillRect(1009,15,32,162);
    for(let i=0;i<10;i++){
      ctx.fillStyle=i<driveLoad*10?'#77fcb6':'#233937';ctx.fillRect(499,162-16*i,24,10);
      ctx.fillStyle=i<brakeLoad*10?'#ff8a49':'#423537';ctx.fillRect(1013,162-16*i,24,10)
    }
  });
  const display=new T.Mesh(new T.PlaneGeometry(2.04,.256),dashboard);
  display.position.set(0,.967,-49.43);display.rotation.x=-.29;group.add(display);
  let last=-1;
  group.userData.speed=v=>{
    const radius=eco?(renderer.isWebGLRenderer?26:14):renderer.isWebGLRenderer?52:32;
    group.userData.lod(camera,radius);
    if(passing.visible)passing.userData.lod?.(camera,radius*.84);
    const angle=window.wiperAngle?.()||.095;
    for(let [s,blade] of blades)blade.rotation.z=-s*angle;
    if(!driving||mode!==4)return;
    const n=Math.round(Math.abs(v));
    cap=window.limitKmh();to=ride?(targetStop||next()):stop;
    brakeLoad=!ride?.5:braking?(keys.Space?1:.82):brakeAssist?.58:0;
    driveLoad=!brakeLoad&&throttle?Math.max(.05,1-.93*n/cap):0;
    status=ride?(brakeLoad?'BRAKE':throttle?'TRACTION':'COAST'):(ac&&doors>0?'DOORS':'READY');
    const key=n+' '+to+' '+status+' '+cap+' '+brakeLoad;
    if(key!==last){last=key;dashboard.write(n)}
  };
  return group;
}
