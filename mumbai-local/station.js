// Platform, concourse and street entrances. Coordinates in metres.
function makeStation(name,devanagari,color){
  const T=THREE,g=new T.Group, blocks=g.userData.blocks=[], cube=new T.BoxGeometry, plane=new T.PlaneGeometry, mats={};
  let seed=17;
  for(const ch of name) seed=(seed*31+ch.charCodeAt())>>>0;
  const id=seed,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Harbour Line materials, truss profile, platform length under cover and exit destination.
  // The local waypoint is wayfinding context, not a claim of a precise street map.
  const harbour={
    Panvel:[0x446377,0x31668a,60,'SUBURBAN BOOKING OFFICE'],
    Khandeshwar:[0x424953,0x2f4f6a,54,'NEW PANVEL'],
    Mansarovar:[0x314e6e,0x3a85a5,36,'KAMOTHE'],
    Kharghar:[0x8b3533,0xa53f36,60,'SECTOR 4'],
    'CBD Belapur':[0x344452,0x33718c,60,'CBD • BUS STAND'],
    'Seawoods Darave':[0x514743,0x995a30,60,'GRAND CENTRAL'],
    Nerul:[0x197464,0xac4436,54,'URAN LINE'],
    Juinagar:[0x53647f,0x2965a3,30,'JUINAGAR EAST'],
    Sanpada:[0x345a78,0x1a6692,54,'SANPADA EAST'],
    Vashi:[0x34404a,0x496077,60,'BUS DEPOT'],
    Mankhurd:[0x73695a,0xc67836,30,'STATION ROAD'],
    Govandi:[0x344c55,0x217078,24,'DEONAR'],
    Chembur:[0x335264,0x2a6198,42,'MONORAIL'],
    'Tilak Nagar':[0x4a6058,0x4b8675,30,'SANTACRUZ LINK ROAD'],
    Kurla:[0x3d4657,0x214e80,60,'CENTRAL LINE'],
    Chunabhatti:[0x405e54,0x33746d,30,'CHUNABHATTI EAST'],
    'GTB Nagar':[0x3e555c,0x706452,36,'SION KOLIWADA'],
    'Wadala Road':[0x354f64,0x226199,54,'BANDRA • GOREGAON'],
    Sewri:[0x495d53,0x518477,42,'SEWRI EAST'],
    'Cotton Green':[0x266588,0x2393bf,36,'KALACHOWKI'],
    'Reay Road':[0x593c3a,0x8c3730,30,'DARUKHANA'],
    'Dockyard Road':[0x3d6970,0x37769d,36,'MAZGAON'],
    'Sandhurst Road':[0x485665,0x3c6c96,42,'MAIN LINE'],
    Masjid:[0x56463e,0x9a6945,48,'MASJID BUNDER'],
    CSMT:[0x503b37,0x8c4437,60,'FORT  •  D.N. ROAD']
  }[name];
  const isVashi=name==='Vashi',mall=name==='Seawoods Darave',red=name==='Kharghar',cbd=name==='CBD Belapur';
  const cs=name==='CSMT',terminus=cs||name==='Churchgate',bandra=name==='Bandra',kh=name==='Khandeshwar',panvel=name==='Panvel',dadar=name==='Dadar',
    underground=/^(Vashi|Seawoods Darave|Kharghar|CBD Belapur|Sanpada|Ghansoli)$/.test(name),
    airy=/^(Bamandongri|Kharkopar|Dronagiri|Nhava Sheva|Shematikhar|Turbhe|Kopar Khairane|Rabale|Nerul)$/.test(name),
    hall=terminus||panvel||underground||airy,
    compact=/^(Mankhurd|Govandi|Chembur|Naigaon|Titwala|Atgaon|Juinagar|Nilaje|Juchandra|Kaman Road|Kalamboli|Khardi|Kelve Road|Umroli|Saphale|Palasdhari|Lowjee|Vangaon|Dolavli|Kelavli|Ambernath|Kopar|Bhiwandi Road|Navade Road|Taloja Panchanand|Vasind|Khadavli|Vangani|Shelu|Shahad|Ambivli|Gavhan|Vaitarna|Umbermali|Thansit)$/.test(name),
    shadeColor=/^(Thane|Mulund|Nerul|Vikhroli|Bhandup|Kharkopar)$/.test(name)?0x237d70:/^(Marine Lines|Mumbai Central|Masjid|Sion|Currey Road|Byculla)$/.test(name)?0x914332:/^(Dadar|Cotton Green|Vile Parle|Palghar|Khopoli|Virar|Ghatkopar|Kalyan|Vasai Road)$/.test(name)?0x276693:0,
    
    junction=/Dadar|Kalyan|Thane|Kurla|Andheri|Borivali|Vasai Road|Virar|Diva|Ghatkopar/.test(name),
    rural=/Vaitarna|Vangaon|Umroli|Kelve|Thansit|Khardi|Umbermali|Palasdhari|Lowjee|Khadavli|Vasind|Juchandra|Kaman Road|Kharbav|Gavhan|Taloja|Kalamboli|Khopoli|Neral|Shelu|Asangaon|Atgaon|Kasara|Bhivpuri|Navade|Kelavli|Dolavli/.test(name),
    butterfly=!bandra&&!kh&&(id%3===1||dadar),
    historic=/CSTM|CSMT|Chhatrapati|Churchgate|Bandra|Byculla|Charni|Grant Road|Marine Lines|Reay Road|Masjid|Sandhurst|Cotton Green|Dadar|Parel/.test(name),
    modern=/Panvel|Vashi|Nerul|Belapur|Seawoods|Kharghar|Mansarovar|Khandeshwar|Airoli|Ghansoli|Sanpada|Juinagar|Kopar Khairane|Turbhe|Uran|Digha|Baman|Kharkopar/.test(name),
    large=/CSMT|Churchgate|Chhatrapati|Dadar|Thane|Kalyan|Borivali|Andheri|Kurla|Ghatkopar|Panvel|Virar|Bandra/.test(name),
    reach=harbour?harbour[2]:underground?60:compact?24+id%4*6:large?60:modern?48:rural?18+(id%3)*6:36+(id%4)*6,
    steel=harbour?harbour[0]:shadeColor|| (underground?0x595f62:compact?0x6c6256:cs?0x684839:bandra?0x2b463d:dadar?0x154f8e:panvel?0x476e8c:kh?0x575e65:historic?0x30585b:modern?0x14668e:[0x466a82,0x435868,0x545a6a,0x596451][id%4]),
    fascia=harbour?harbour[1]:historic?0xae4936:modern?0x268eb3:[0x2677a8,0x287483,0xad6538,0x437397][id%4],
    pale=0xe7e3cf, ink=0x202931, gold=0xffbd25, stone=0xb5afa5;
  function mesh(geo,mat,x,y,z,w,h,d,a=0,r=0){
    if(typeof mat!='object') mat=mats[mat]||(mats[mat]=new T.MeshLambertMaterial({color:mat}));
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,a,r);g.add(o);return o
  }
  function box(x,y,z,w,h,d,m,a,r){return mesh(cube,m,x,y,z,w,h,d,a,r)}
  function block(x,z,w,d){blocks.push([x-w/2,x+w/2,z-d/2,z+d/2])}
  function tex(w,h,bg,paint,lit=true){
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const line=(s,y,sz,col='#fff',x=w/2,max=w*.935)=>{ctx.fillStyle=col;ctx.font='bold '+sz+'px Arial, "Noto Sans Devanagari", sans-serif';ctx.textAlign='center';ctx.fillText(s,x,y,max)};
    paint(ctx,line);let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return lit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map})
  }
  function board(x,y,z,w,h,m,a=0,two=true){
    const s=Math.sin(a),c=Math.cos(a);
    if(m===round){
      const sign=mesh(plane,m,x+.27*Math.sin(a),y,z+.27*Math.cos(a),w,h,1,a);sign.rotation.z=Math.PI/4;return
    }
    box(x,y,z,w+.065,h+.065,.075,ink,a);
    for(let i of two?[1,-1]:[1])mesh(plane,m,x+i*s*.041,y,z+i*c*.041,w,h,1,a+(i<0?Math.PI:0))
  }
  const dev=devanagari||'मुंबई',en=name.toUpperCase();
  const yellow=tex(1024,256,name==='Byculla'||name==='Kasara'?'#ead9a3':compact?'#e7ac36':name==='Charni Road'||name==='Khar Road'?'#16487c':'#ffbf25',(c,l)=>{
    c.strokeStyle='#392a1a';c.lineWidth=6;c.strokeRect(8,8,1008,240);l(dev,117,102,name==='Charni Road'||name==='Khar Road'?'#ffffff':'#242536');
    if(panvel||kh||compact||junction||historic){l(dev,219,80,name==='Charni Road'||name==='Khar Road'?'#ffffff':'#232436',260,410);l(en,219,84,name==='Charni Road'||name==='Khar Road'?'#ffffff':'#232436',725,510)}
    else l(en,219,99,'#191b1c')
  });
  const round=tex(512,512,'#f6f4e9',(c,l)=>{
    c.translate(256,256);c.rotate(Math.PI/4);c.scale(.91,.91);c.translate(-256,-256);
    c.strokeStyle='#ca282c';c.lineWidth=56;c.beginPath();c.arc(256,256,201,0,Math.PI*2);c.stroke();
    c.fillStyle='#142e78';c.fillRect(4,195,504,122);
    l(dev,13,53,'#171719',256,182);l(dev,289,77,'#ffffff',256,465);l(en,533,51,'#171719',256,219)
  });
  const exit=tex(768,160,'#073d70',(c,l)=>{l('बाहेर  EXIT   →',119,100)});
  const pf=tex(256,256,'#093273',(c,l)=>{l('1',216,230)});
  const dial=tex(256,256,'#f6f2e8',(c,l)=>{
    c.translate(128,128);c.strokeStyle='#14202b';c.lineWidth=9;c.beginPath();c.arc(0,0,122,0,Math.PI*2);c.stroke();
    for(let i=0;i<60;i++){c.rotate(Math.PI/30);c.fillStyle='#1a293a';c.fillRect(-2.5,105,5,i%5?6:14)}
    for(let i=1;i<=12;i++)l(i,10-83*Math.cos(i*Math.PI/6),28,'#172634',83*Math.sin(i*Math.PI/6));
  });
  const clock=tex(256,256,'#f6f2e8',(c)=>c.drawImage(dial.map.image,0,0));
  function hands(seconds){
    const c=clock.map.image.getContext('2d');
    c.drawImage(dial.map.image,0,0);c.save();c.translate(128,128);c.strokeStyle='#19232b';
    for(const [period,length,thick] of [[43200,58,11],[3600,88,6]]) {
      c.save();c.rotate(seconds*Math.PI*2/period);c.lineWidth=thick;
      c.beginPath();c.moveTo(0,8);c.lineTo(0,-length);c.stroke();c.restore()
    }
    c.fillStyle='#cc3228';c.beginPath();c.arc(0,0,6,0,Math.PI*2);c.fill();
    c.restore();clock.map.needsUpdate=true
  }
  hands(31500);
  // Repeated terrazzo tiles with aggregate, skirting, tactile guide and edge stripes
  const floor=tex(1024,512,'#8b8882',(c)=>{
    for(let i=0;i<22;i++)for(let j=0;j<11;j++){
      let b=(modern?169:historic?146:rural?134:151)+rand()*19;c.fillStyle='rgb('+b+','+(b-2)+','+(b-6)+')';
      c.fillRect(i*1024/22,j*512/11,45.5,45.5)
    }
    for(let i=0;i<(rural?55:24);i++){
      const x=rand()*1024,y=rand()*512,r=rand()*65+6;
      let dirt=c.createRadialGradient(x,y,0,x,y,r);dirt.addColorStop(0,'#52362130');dirt.addColorStop(1,'#482c2100');
      c.fillStyle=dirt;c.fillRect(x-r,y-r,2*r,2*r)
    }
    if(bandra||panvel||id%5===0){
      c.fillStyle=bandra?'#9a553e':panvel?'#5b797e':'#b28b72';
      for(let i=3;i<22;i++)for(let j=0;j<11;j++)if(i===4||i===15||((i===5||i===14)&&j%2===1))c.fillRect(i*1024/22,j*512/11,45.5,45.5)
    }
    c.fillStyle='#e1dbca';c.fillRect(0,0,29,512);
    c.fillStyle='#a85539';c.fillRect(29,0,38,512);c.fillRect(885,0,14,512);
    c.fillStyle='#efb532';c.fillRect(68,0,36,512);c.fillRect(130,0,8,512);
    for(let y=0;y<512;y+=8)for(let x=74;x<104;x+=8){c.fillStyle='#ac7129';c.fillRect(x,y,5,5);c.fillStyle='#ffcf59';c.fillRect(x,y,4,4)}
    for(let n=0;n<12500;n++){c.fillStyle=rand()<.5?'#19191918':'#ffffff24';c.fillRect(rand()*1024,rand()*512,rand()*4,rand()*2)}
    if(harbour){
      // Bake a soft strip of light between successive roof trusses.
      c.fillStyle=isVashi?'#08142669':mall?'#37180444':cbd?'#12313a42':historic?'#311d1330':'#25334021';
      c.fillRect(0,0,1024,512);
      for(const x of [246,743]){
        let lightpool=c.createRadialGradient(x,248,14,x,248,302);
        lightpool.addColorStop(0,isVashi?'#d7efff44':'#fff6d041');lightpool.addColorStop(1,'#fff1cc00');
        c.fillStyle=lightpool;c.fillRect(x-305,0,610,512)
      }
      if(!underground){
        c.fillStyle='#ffedb838';c.beginPath();c.moveTo(0,51);c.lineTo(1024,286);c.lineTo(1024,393);c.lineTo(0,158);c.fill()
      }
      c.fillStyle='#fff6d9';c.font='bold 18px Arial';c.textAlign='center';c.fillText('STAND BEHIND THE YELLOW LINE',285,468,264)
    }
    let gr=c.createLinearGradient(0,0,1024,0);
    ['#ffd89820','#49393235','#2a222124','#47403240','#ffeed619'].forEach((v,i)=>gr.addColorStop(i/4,v));
    c.fillStyle=gr;c.fillRect(0,0,1024,512)
  },false);
  floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.y=24;
  box(7.5,-.605,0,11,1.2,130,0x746d64);
  mesh(plane,floor,7.5,0,0,11,130,1).rotation.x=-Math.PI/2;
  for(let z=-64.5;z<65;z++)box(1.99,-.12,z,.05,.23,1,Math.abs(z)%2>1?0xdfdfd9:0x982d21);
  const shade=tex(128,128,'#fff',(c)=>{
    let a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#444');a.addColorStop(.65,'#888');a.addColorStop(1,'#fff');c.fillStyle=a;c.fillRect(0,0,128,128)
  });
  shade.blending=T.MultiplyBlending;shade.transparent=true;shade.depthWrite=false;
  function ao(x,z,w,d){mesh(plane,shade,x,.009,z,w,d,1).rotation.x=-Math.PI/2}
  const light=0xfff8df;
  // Different roof bays for large terminal train sheds, island platforms and branch halts.
  function beam(x1,y1,x2,y2,z,width,m,depth=width){
    box((x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),width,depth,m,0,Math.atan2(y2-y1,x2-x1))
  }
  const rad=Math.PI/2;
  if(underground){
    // Concrete station decks, service beams and strip lighting in the embedded Navi Mumbai stations.
    const v=isVashi,cap=v?0x4d5051:mall?0x725e51:red?0xddd8c8:cbd?0x808689:0x939084;
    box(.5,7.07,0,25,.74,126,cap);
    for(let z=-60;z<=60;z+=6){
      box(.5,6.49,z,25,.67,.64,cap);
      for(let x of [-10.5,7.45,12.47]){
        if(x===12.47&&z%24===0)continue;
        box(x,3.05,z,.79,6.1,.78,v?0x716e64:mall?0xbca387:red?0xe7dfcc:0xbab9ab);
        box(x,5.94,z,1.85,.66,1.48,cap);
        if(x>0)block(x,z,.8,.82)
      }
      for(let x of [-3,4.5,9.92])box(x,6.06,z+2.7,.19,.08,3.9,light)
    }
    for(let z=-60;z<=60;z+=6){
      let x=7.45;
      box(x,.69,z,.86,1.37,.86,red?0xa7362a:v?0x292e31:mall?0x664329:steel);
      box(x,1.42,z,.868,.12,.868,red?pale:mall?0xc79460:stone);
      if(v||mall)for(let h of [3.35,3.49,3.63])box(x,h,z,.83,.065,.83,mall?0xc69865:0xb3b3ac);
      if(red){for(let side of [-1,1])beam(x,4.14,x+side*2.4,6.06,z,.29,0xe6dfc9,.55)}
      if(cbd||name==='Sanpada')box(x,4.72,z,1.45,.15,1.4,fascia)
    }
    for(let x of [-8,-1,2,6,8,12])box(x,6.19,0,.11,.16,124,steel);
    box(-12,3,0,.43,7,124,cap);
    for(let z=-60;z<60;z+=6)box(-11.72,2.12,z,.24,2.5,4.7,0x313c41)
  }else if(hall){
    // Single roof covering the track bed. Vertical tie rods keep sight lines open.
    const eaves=airy?6.42:terminus?8.3:panvel?7.4:7.65, rise=cs?5.2:panvel?2.7:3.5;
    const profile=t=>eaves+rise*(name==="Nerul"?1-Math.abs(t):panvel?1-Math.abs(t):cs?1-Math.pow(Math.abs(t),1.28):Math.sqrt(1-t*t));
    const bays=cs?10:panvel?8:12;
    for(let i=0;i<bays;i++){
      const a=i*2/bays-1,b=(i+1)*2/bays-1,xa=.5+a*12.6,xb=.5+b*12.6,ya=profile(a),yb=profile(b);
      const glazed=panvel?(i===2||i===5):(i===bays/2||i===bays/2-1);
      beam(xa,ya,xb,yb,0,.13,glazed?0xdcedf4:cs?0xa59985:0xcdd4d6,reach*2);
      if(glazed)for(let s of [-1,1])box((xa+xb)*.5+s*.34,(ya+yb)*.5-.14,0,.049,.07,reach*2,steel);
      box(xa,ya-.12,0,.145,.21,reach*2,steel);
      for(let z=-reach;z<=reach;z+=12){
        beam(xa,ya-.24,xb,yb-.24,z,.18,steel);
        beam(xa,ya-1,xb,yb-1,z,.12,steel);
        beam(xa,ya-(i%2?.24:1),xb,yb-(i%2?1:.24),z,.102,steel);
        if(!(i%2))box(xa,(ya+eaves)/2-.56,z,.063,ya-eaves+.5,.063,steel)
      }
    }
    for(let z=-reach;z<=reach;z+=12){
      box(.5,eaves-.56,z,24.9,.17,.17,steel);
      for(let side of [-1,1]){
        let x=.5+side*12.24;
        if(side<0||z%24!==0)box(x,eaves/2,z,.48,eaves,.52,panvel?0xb0a59b:steel);
        beam(x,eaves-3.2,x-side*2.48,eaves-.57,z,.25,steel);
        if(side>0&&z%24!==0)block(x,z,.49,.53)
      }
      for(let x of [3.2,5.8,7.45,11.6])box(x,(eaves+3.88)/2,z,.05,eaves-4.86,.05,steel)
    }
    for(let x of [3.2,5.8,11.6])box(x,4.46,0,.14,.13,2*reach,steel);
    if(cs){
      // Tall end gable with a glazed rose window and prominent clock.
      for(let s of [-1,1]){
        let z=s*reach;
        box(.5,8.46,z,20.6,1.44,.23,0x85593e);
        box(.5,9.92,z,13.2,1.54,.23,0x9a7050);
        for(let x=-8;x<=9;x++)box(x,8.47,z-s*.135,.72,1.2,.09,0x486773);
        const hoop=new T.TorusGeometry(1,.077,6,28);
        mesh(hoop,0xe6c69a,.5,9.55,z-s*.31,2.12,2.12,1);
        for(let i=0;i<10;i++)box(.5,9.55,z-s*.32,4.14,.068,.074,pale,0,i*Math.PI/10);
        board(.5,9.55,z-s*.46,2.23,2.23,clock,s===1?Math.PI:0,false)
      }
    }
  } else {
    const rise=bandra?2.4:kh?.56:modern?1.56:.56+id%5*.19;
    const roof=t=>4.82+rise*(bandra?Math.sqrt(Math.max(0,1-t*t)):butterfly?t:1-t);
    let bays=bandra?7:3;
    for(let side of [-1,1]){
      for(let i=0;i<bays;i++){
        let a=i/bays,b=(i+1)/bays,xa=7.45+side*a*5.62,xb=7.45+side*b*5.62;
        const end=side>0?-Math.min(reach,42):-reach,zc=(reach+end)*.5;
        beam(xa,roof(a),xb,roof(b),zc,.132,bandra?0x9a6044:modern?0xa3b6c7:0xafaca0,reach-end);
        box(xb,roof(b)-.101,zc,.08,.11,reach-end,steel);
        for(let z=end;z<=reach;z+=6){
          beam(xa,roof(a)-.16,xb,roof(b)-.16,z,.13,steel);
          if(bandra){
            beam(xa,roof(a)-.55,xb,roof(b)-.55,z,.075,steel);
            beam(xa,roof(a)-(i%2?.55:.16),xb,roof(b)-(i%2?.16:.55),z,.069,steel)
          }else{
            beam(xa,roof(a)-.16,(xa+xb)/2,4.41,z,.089,steel);
            beam((xa+xb)/2,4.41,xb,roof(b)-.16,z,.089,steel)
          }
        }
      }
      box(7.45+side*5.62,roof(1)-.12,side>0?(reach-Math.min(42,reach))/2:0,.14,.35,side>0?reach+Math.min(42,reach):reach*2,fascia)
    }
  }
  const digital=tex(512,132,'#111718',(c,l)=>{
    l('08:29:00',108,116,'#ff6037');
    c.fillStyle='#181a1a90';for(let i=0;i<132;i+=5)c.fillRect(0,i,512,1)
  });
  // One texture drives every copy of the indicator. Only refresh when the service changes.
  const display=harbour&&tex(640,122,'#101514',()=>{});
  let lastTime=-1,lastService='';
  if(display){
    for(const z of [-18,18]){
      for(const x of [3.44,5.9])box(x,4,z,.036,1.08,.036,ink);
      board(4.67,3.12,z,3.79,.72,display)
    }
  }
  g.userData.tick=t=>{
    let whole=Math.floor(typeof window.railTime==='function'?window.railTime():t+31500);
    if(display&&typeof destination==='function'){
      const dest=destination().toUpperCase(),cars=train.userData.cars?.length||5,mode=train===acTrain?'AC':'SLOW';
      const service=dest+cars+mode;
      if(lastService!==service){
        let ctx=display.map.image.getContext('2d');
        ctx.fillStyle='#0c1213';ctx.fillRect(0,0,640,122);
        ctx.textAlign='center';ctx.font='bold 20px Arial';ctx.fillStyle='#d4d8d9';
        ctx.fillText('CARS',57,25);ctx.fillText('DESTINATION',306,25);ctx.fillText('TYPE',558,25);
        ctx.fillStyle='#fba340';ctx.font='bold 67px monospace';
        ctx.fillText(cars,57,99);ctx.fillText(dest,306,99,354);ctx.fillText(mode,558,99,131);
        ctx.fillStyle='#0b0f1490';for(let y=34;y<118;y+=5)ctx.fillRect(0,y,640,1);
        lastService=service;display.map.needsUpdate=true
      }
    }
    if(whole===lastTime)return;
    if(Math.floor(whole/60)!==Math.floor(lastTime/60))hands(whole);
    lastTime=whole;
    let now=new Date(1000*whole),ctx=digital.map.image.getContext('2d');
    ctx.fillStyle='#111718';ctx.fillRect(0,0,512,132);
    ctx.fillStyle='#ff6037';ctx.font='bold 104px monospace';ctx.textAlign='center';
    ctx.fillText(now.toISOString().slice(11,19),256,103,488);digital.map.needsUpdate=true
  };
  for(let z=-reach+3;z<reach;z+=6){
    for(let side of [-1,1]){
      if(side>0&&z< -42)continue;
      if(bandra){
        const lx=7.45+side*2.74;
        box(lx,5.06,z,.052,3.05,.052,ink);
        mesh(new T.ConeGeometry(.42,.29,10),steel,lx,3.68,z,1,1,1);
        mesh(new T.IcosahedronGeometry(.19,1),light,lx,3.52,z,1,1,1)
      }else{
        box(7.45+side*2.72,4.21,z,.24,.13,2.25,ink);
        box(7.45+side*2.72,4.135,z,.19,.045,2.15,light)
      }
    }
  }
  for(let z=-reach;z<=reach;z+=6){
    if(!hall||z%12===0)box(z< -42?4.69:7.45,4.41,z,z< -42?5.63:11.1,.18,.16,steel);
    if(z%12!==0&&Math.abs(z)!==reach)continue;
    let x=7.45;
    if(!underground&&(panvel||dadar||bandra||modern)){
      box(x,2.24,z,.39,4.4,.38,panvel?0xbeb3a9:dadar?0x194579:steel);
      box(x,3.9,z,.69,.67,.59,panvel?stone:fascia)
    }
    if(kh||bandra||junction||modern)if(z===0||z===24||z===-24){
      box(8.85,3.97,z,.032,.85,.032,steel);board(8.85,3.32,z+.11,1.66,.42,digital);
    }
    block(x,z,.5,.5);ao(x,z,3.6,2.5);
    box(x,.39,z,.51,.78,.51,0x595956);box(x,2.54,z,.23,3.64,.21,steel);
    for(let s of [-1,1]){
      box(x+s*.13,2.54,z,.046,3.64,.31,steel);
      box(x+s*.92,3.76,z,2.17,.15,.18,steel,0,s*.62);
      if(historic)for(let i=0;i<5;i++)box(x+s*(.32+i*.29),3.71+i*.097,z,.05,1.18-i*.2,.05,steel)
    }
    box(x,1.17,z,.34,.75,.34,pale);box(x,.875,z,.35,.13,.35,fascia);
    if(!underground&&!airy){
      for(let side of [-1,1]){
        const sign=z%24===0,sz=sign?1.17:.7;
        board(x,sign?2.17:2.4,z+side*(sign?.21:.43),sz,sz,sign?round:clock,side===1?0:Math.PI,false)
      }
    }
    for(let s of [-1,1]) box(x+s*.56,4.26,z,.59,.096,.24,ink);
    if(!(z%24)){
      for(let s of [-1,1])box(4.62+s*1.37,3.99,z,.035,.72,.035,ink);
      if(!compact||z!==0)board(4.62,3.32,z,3.73,.93,yellow);
      else board(4.62,3.35,z,1.12,.8,pf);
      if(z!==-48)board(10.55,3.56,z,2.86,.59,exit)
    } else {
      box(4.63,4,z,.045,.83,.045,ink);board(4.63,3.32,z,.76,.76,pf)
    }
  }
  if(compact||rural||name==='Mankhurd'){
    for(let z of [-33, -5, 31]){
      const x=7.28;
      board(x,2.03,z,3.86,1.34,yellow);
      for(let k of [-1,1]){box(x+k*1.86,1.33,z,.112,2.68,.12,0x615343);block(x+k*1.86,z,.16,.18)}
      block(x,z,3.81,.14)
    }
  }
  if(underground||airy){
    for(let z=-48;z<=48;z+=12){
      board(7.45,2.24,z+.52,1.39,1.39,round,0,false);
      board(7.45,2.24,z-.52,1.39,1.39,round,Math.PI,false);
      if(name==='Nerul'||name==='Kharkopar'||name==='Bamandongri'){
        for(let k of [-1,1])beam(7.45,3.12,7.45+k*2.81,5.64,z,.27,steel);
        box(7.45,1,z,.62,2,.62,0xb3aa94)
      }
    }
  }
  const shopNames=['गरम चहा  •  CHAI','वडा पाव  •  VADA PAV','पुस्तके  •  BOOK STALL','तिकीट  •  TICKETS'];
  function stall(z,k){
    const trim=[0xe56129,0xbb2e25,0x286da1,0x183478][k];
    const sign=tex(768,128,'#'+trim.toString(16),(c,l)=>l(shopNames[k],93,79));
    block(11.46,z,2.34,4.1);ao(10.9,z,4,7);
    box(12.56,1.34,z,.12,2.68,3.95,0x383231);
    box(11.45,.51,z,2.2,1,4,trim);box(11.45,1.03,z,2.45,.08,4.06,stone);
    box(11.35,2.8,z,2.66,.13,4.2,trim);
    board(10.03,2.62,z,4,.59,sign,-Math.PI/2,false);
    for(let s of [-1,1]){
      box(11.46,1.68,z+s*1.96,2.2,1.24,.12,pale);
      box(10.36,1.84,z+s*1.96,.11,1.68,.13,steel)
    }
    for(let j=0;j<3;j++){
      box(12.27,1.12+j*.39,z,.55,.04,3.9,pale);
      for(let i=-8;i<=8;i++){
        let h=.2+rand()*.13;
        box(12.22,1.14+j*.39+h/2,z+i*.213,.22,h,.166,[gold,0xfef5d6,0xd0432e,0x3d953e,0x1b9ed8][Math.floor(rand()*5)])
      }
    }
    if(k===3){
      box(10.64,1.7,z,.1,1.3,3.9,0x35555e);
      for(let j=-1;j<=1;j++){box(10.55,1.42,z+j*1.15,.08,.64,.85,ink);for(let i=-3;i<=3;i++)box(10.48,1.52,z+j*1.15+i*.1,.024,.51,.024,stone)}
    } else {
      for(let i=0;i<8;i++){
        let a=z-1.66+i*.155;
        box(10.58,1.23,a,.12,.32,.12,0x54bbe1);box(10.58,1.42,a,.075,.078,.074,0x154079);
        box(10.58,1.23,a,.124,.097,.124,pale)
      }
      for(let i=0;i<7;i++)box(10.49,1.11+i*.048,z+1,.43,.046,.62,i%2?pale:0xbd7768);
      box(10.62,1.25,z,.32,.38,.3,0x949fa4);box(10.62,1.45,z,.34,.04,.34,ink)
    }
    box(10.25,2.32,z,.06,.04,3.82,light)
  }
  stall(-6,0);stall(9,1);stall(-29,3);stall(33,2);
  for(let z of (rural?[-18,5,16]:panvel||terminus?[-39,-34,-19,-13,-10,5,14,18,28,39,43,53]:[-39,-34,-18,-12,5,16,28,42,53])){
    const x=9.4;
    block(x,z,.75,2.85);ao(x,z,2.9,4.4);
    for(let s of [-1,1]){
      box(x,.23,z+s*1.12,.48,.43,.14,steel);
      box(x+.31,.67,z+s*1.12,.055,.84,.08,steel)
    }
    for(let i=0;i<4;i++){
      box(x-.27+i*.15,.475,z,.138,.079,2.8,historic?0x9b5937:stone);
      box(x+.27,.68+i*.116,z,.06,.1,2.8,historic?0xa15b31:steel)
    }
    for(let i=-1;i<=1;i++)box(x,.65,z+i*1.23,.51,.054,.049,ink)
  }
  for(let z of [-60,60]){
    board(9.5,2.2,z,4.56,1.14,yellow,Math.PI/2);
    for(let s of [-1,1]){box(9.5,1.34,z+s*2.22,.12,2.68,.12,ink);box(9.5,.24,z+s*2.22,.3,.48,.31,stone)}
    block(9.5,z,.32,4.8)
  }
  // Street side with three breaks for exits.
  for(let [a,b] of [[-65,-27],[-21,-3],[3,21],[27,65]]){
    block(12.9,(a+b)/2,.16,b-a);
    box(12.9,.24,(a+b)/2,.18,.48,b-a,stone);
    box(12.9,1.15,(a+b)/2,.12,.08,b-a,steel);
    for(let i=a;i<=b;i+=.5)box(12.9,.81,i,.055,.72,.05,steel)
  }
  // Elevated covered overpass and exposed staircase
  if(!hall){
  let bz=-44;
  box(-1.8,6.37,bz,28.6,.51,3.56,steel);
  box(-1.8,9.18,bz,28.8,.14,4.17,fascia);
  for(let s of [-1,1]){
    box(s<0?-3.45:-1.8,7.13,bz+s*1.7,s<0?25.3:28.6,1.03,.09,pale);
    for(let i=0;i<14;i++){
      box(11.92-i*2,7.78,bz+s*1.7,.12,2.73,.12,steel);
      if(!(s<0&&i<2))box(10.92-i*2,7.78,bz+s*1.7,3.18,.1,.08,steel,0,(i%2?1:-1)*.91)
    }
    box(11+s*1.36,3.1,bz,.44,6.2,.44,stone)
  }
  block(11,-49.25,3.38,13);
  for(let i=0;i<37;i++)box(11,6.51-i*.178,bz-1.77-i*.264,2.93,.19,.27,stone);
  for(let s of [-1,1]){
    let x=11+s*1.42;
    for(let i=0;i<37;i+=3)box(x,6.87-i*.178,bz-1.77-i*.264,.05,1,.06,steel);
    for(let y of [3.17,4.21])box(x,y,bz-6.53,.09,y<4?.32:.084,11.75,steel).rotation.x=-.593
  }
  }
  // A parallel local line or opposing island, seen through the carriage windows.
  if(!rural&&(junction||panvel||/^(Wadala Road|Masjid|Juinagar|Sanpada|Sewri|Nerul)$/.test(name)||(!hall&&id%3===1&&!kh&&!harbour))){
    const x=-10.3;
    box(x,-1.26,0,3.8,.21,179,0x716558);
    for(let side of [-1,1]){
      box(x+side*.84,-1.075,0,.092,.15,179,0xa8acaa);
      box(x,4.98+side*.32,0,.027,.023,179,ink)
    }
    for(let z=-89;z<90;z+=.95)box(x,-1.157,z,2.54,.11,.24,0x574c45)
  }else{
    box(-9.82,-.59,0,5.64,1.18,128,stone);
    box(-7.57,.01,0,.23,.021,128,gold);
    box(-7.1,.01,0,.18,.02,128,pale);
    if(!hall){
      box(-9.95,4.87,0,5.85,.17,reach*2,fascia,0,bandra?.19:-.08);
      for(let z=-reach;z<=reach;z+=12){
        box(-10.44,2.44,z,.28,4.9,.25,steel);
        box(-9.85,4.19,z,5.64,.16,.19,steel);
        beam(-10.44,3,-8.28,4.15,z,.11,steel);
        if(z%24===0)board(-10.26,2.04,z,1.26,1.26,round,rad,false)
      }
    }else for(let z=-48;z<=48;z+=24){
      for(let s of [-1,1])box(-9.4,1.3,z+2*s,.11,2.65,.11,steel);
      board(-9.4,2.3,z,4.16,1.04,yellow,rad,false)
    }
  }
  // Parallel station buildings use a different rhythm of entry arches and overhangs.
  if(!rural){
    const wall=bandra?0xac5537:cs?0x945a40:kh?0xb5bab4:name==='Reay Road'?0xa05452:name==='Cotton Green'?0xa8cce1:isVashi?0x494a49:mall?0x806451:red?0xf4ecdb:panvel?0xe6d4b6:dadar?0x2f69a4:historic?0xb48561:modern?0xe4e7dc:0xbaaf94;
    for(let z of [-35,-12,12,35]){
      const len=Math.abs(z)>20?15.8:17.8;
      const top=bandra?5.38:cs?7.5:kh?3.1:hall?6.8:modern?4.4:3.6;
      box(12.84,top*.5,z,.29,top,len,wall);
      block(12.84,z,.32,len);
      box(12.66,.56,z,.11,1.1,len,steel);
      box(12.56,top-.1,z,.92,.22,len+.17,pale);
      for(let i=-2;i<=2;i++){
        let p=z+i*len*.19;
        box(12.65,1.92,p,.15,1.5,1.88,0x314754);
        box(12.56,1.14,p,.21,.12,2.1,pale);
        box(12.55,1.9,p,.08,1.47,.08,stone);
        if(top>4.1){
          box(12.64,top-1.07,p,.12,1.12,2,0x315367);
          box(12.55,top-1.13,p,.08,.09,2,pale)
        }
        if(cs||bandra||historic){
          for(let side of [-1,1]){
            box(12.44,1.41,p+side,.28,2.82,.15,pale);
            box(12.44,2.94,p+side*.52,.25,.14,1.16,pale).rotation.x=side*.48
          }
        }
      }
      if(bandra){
        for(let side of [-1,1])box(12.82+side*.97,6.07,z,2.49,.19,len+.37,0x8a3724,0,-side*.63);
        for(let i=0;i<22;i++)box(11.04,5.35,z-len/2+i*len/22,.1,.29,.44,pale)
      }
    }
    const entry=tex(1024,166,kh?'#094689':cs?'#653b25':dadar?'#194681':'#21425c',(c,l)=>{
      l(dev+'    •    '+en,116,91,'#fff4d0')
    });
    for(let z of [-24,0,24]){
      for(let s of [-1,1])box(12.73,1.78,z+s*2.96,.46,3.56,.42,steel);
      box(12.87,3.84,z,2.88,.14,6.7,fascia);
      board(12.74,3.24,z,5.7,.91,entry,rad)
    }
  }
  if(panvel){
    for(let z=-48;z<=48;z+=12){
      mesh(new T.CylinderGeometry(.38,.34,12),0xe2dacc,7.45,2.97,z,1,5.94,1);
      mesh(new T.CylinderGeometry(1.4,.38,12),0xd2cdc4,7.45,6.35,z,1,.97,1);
      box(7.45,6.91,z,2.94,.22,2.94,steel);
      block(7.45,z,.74,.74);
      box(13.84,9.82,z,8,.23,12,0xe4e0d6);
      for(let k=0;k<4;k++){
        box(15.21,9.14,z+k*3-4.5,5.46,.12,.12,pale,0,.21);
        box(15.21,9.74,z+k*3-4.5,5.46,.13,.13,steel)
      }
      if(z%24!==0){mesh(new T.CylinderGeometry(.33,.29,10),pale,16.95,4.8,z,1,9.6,1);block(16.95,z,.7,.7)}
    }
  }
  if(bandra){
    // Red tiled roof lantern and stone entrance arches above the station road.
    box(12,6.56,0,4.5,1.37,12.8,0xb4865f);
    for(let s of [-1,1]){
      box(12+s*1.45,7.71,0,3.55,.22,13.1,0x883827,0,-s*.52);
      for(let j=-5;j<=5;j++)box(14.3,6.56,j,.11,1,.6,0x382e29);
      for(let j of [-2.6,0,2.6])box(14.3,2.3,j,.55,4.6,.48,0xa28162);
      for(let k=0;k<9;k++){
        let a=(k+.5)*Math.PI/9;
        box(14.3,4.32+1.28*Math.sin(a),s*1.3+1.28*Math.cos(a),.55,.34,.48,0xebcf92).rotation.x=-a
      }
    }
    for(let z of [-2.6,0,2.6])block(14.3,z,.55,.48);
    for(let x of [10.8,13.2])for(let z of [-1.2,1.2])box(x,9.07,z,.22,2.3,.22,0x623621);
    mesh(new T.CylinderGeometry(.45,2.55,4),0x8c3f29,12,10.71,0,1,1.47,1).rotation.y=.785;
    box(12,11.89,0,.084,1.6,.084,steel)
  }
  if(/^(Palghar|Dahanu Road|Badlapur|Karjat|Vasai Road|Uran|Virar|Nalasopara|Dombivli|Kalyan)$/.test(name)){
    const hue=name==='Palghar'?0x2f6982:0xae4337;
    box(13.3,5.16,0,1.76,2.02,23,0xe9d9b9);
    box(14.21,4.48,0,.28,.39,24,hue);
    board(14.26,5.48,0,7.7,1.23,yellow,rad,false);
    box(13.19,7.18,0,.87,2.16,2.24,pale);board(13.77,7.2,0,1.93,1.93,clock,rad,false)
  }
  if(/^(Andheri|Dahisar|Ghatkopar|Bhayandar|Mira Road|Digha Gaon|Seawoods Darave|Vashi|CBD Belapur|Ghansoli|Rabale|Sanpada|Kharghar|Jogeshwari)$/.test(name)){
   for(let z=-36;z<38;z+=4){
    box(12.4,9.5,z,2.1,9.1,4.05,0xdedbcf);
    for(let y of [6.57,9.68,12.55])box(13.48,y,z,.12,1.94,3.84,0x344e5c)
   }
   for(let z of [-14,14])box(13.39,8.96,z,1.22,11.68,4.3,pale)
  }
  if(junction){
    // Extra inter-line concourse at crowded transfer stations
    for(let z of (dadar?[-15,19]:[11+id%7])){
      let tint=dadar?0x196bb0:steel;
      box(-.72,7,z,31,.62,dadar?7.8:4.9,stone);
      box(-.72,10.11,z,31,.28,dadar?8.2:5.3,tint);
      for(let s of [-1,1]){
        box(-.72,7.78,z+s*(dadar?3.82:2.39),31,1,.12,pale);
        for(let i=-7;i<=7;i++){
          box(i*2-.7,8.6,z+s*(dadar?3.82:2.39),.13,2.96,.13,tint);
          box(i*2-.7,8.62,z+s*(dadar?3.82:2.39),3.14,.12,.11,tint,0,i%2?.92:-.92)
        }
        box(12.5,3.55,z+s*1.7,.48,7,.55,stone);
        block(12.5,z+s*1.7,.48,.55)
      }
    }
  }
  if(harbour) {
    // Main exits keep the same clear width on foot and get local walking directions.
    const way=tex(640,88,mall?'#603e2a':'#123866',(c,l)=>l(harbour[3]+'   →',62,46,'#fff7cf'));
    for(const z of [-24,0,24]){
      board(12.3,2.52,z,4.31,.56,way,-rad,false);
      box(12.34,2.98,z,.05,.4,.08,steel)
    }
    const paleGlass=0x85a6ac, glass=0x2a4655;
    if(kh||name==='Mansarovar'||name==='Juinagar'){
      // Separated side platforms with broad sheet eaves and simple blue steelwork.
      for(let z=-36;z<=36;z+=12){
        const x=kh?-9.46:name==='Mansarovar'?-10.86:-12.61;
        if(name==='Juinagar'){
          box(x,-.49,z,1.76,1.04,12.1,stone);
          box(x,2.45,z,.25,4.94,.28,steel)
        }
        for(const side of [-1,1])
          beam(x,3.41,x+1.44*side,4.71,z,.17,steel)
      }
      if(name==='Juinagar')box(-12.62,4.9,0,4.17,.22,84,0x3574a7,0,-.15);
      if(kh){
        box(7.45,5.66,-22,11.29,.17,2.95,0xb9c3c8);
        box(7.45,5.66,22,11.29,.17,2.95,0xb9c3c8)
      }
    }
    if(/^(Sewri|Mankhurd|Chunabhatti|Govandi|GTB Nagar|Tilak Nagar|Masjid)$/.test(name)){
      // Trackside structures, with the shape of each roofline visible from the cab.
      if(name==='Sewri'||name==='Masjid'){
        const cargo=[0x863f2f,0x384f64,0x967043,0x51746d];
        for(let i=-4;i<=4;i++){
          const x=-13.61,z=i*10;
          if(name==='Sewri'){
            box(x,.21,z,2.4,2.55,9.59,cargo[(i+4)%4]);
            for(let j=-4;j<=4;j++)box(-12.37,.2,z+j,.09,2.52,.12,cargo[(i+4)%4]);
            if(i%2)box(x,2.81,z,2.4,2.55,9.59,cargo[(i+6)%4])
          }else{
            box(x,2.06,z,2.42,6.45,9.96,0xbcab91);
            box(-12.24,3.48,z,.57,1.89,8.11,0x554e4a);
            box(-11.68,4.81,z,1.8,.15,9.73,0x5a656a,0,-.23);
            for(let j=-3;j<=3;j+=2)box(-11.94,3.48,z+j,.07,1.94,.13,stone)
          }
        }
      }else if(name==='GTB Nagar'||name==='Govandi'){
        box(12.67,6.26,0,2.26,4.95,19,name==='Govandi'?0xe6cfaf:0xc4b89f);
        box(13.92,6.76,0,.42,2.36,16,glass);
        for(let j=-7;j<=7;j+=2)box(14.27,6.73,j,.42,3.16,.36,pale);
        box(12.85,8.82,0,3.92,.16,21,steel);
        board(14.9,5.56,0,7.86,1.94,yellow,rad,false)
      }else{
        const cover=name==='Chunabhatti'?0x8f4238:name==='Mankhurd'?0x696659:0x527f70;
        for(let z of [-24,24]){
          for(let side of [-1,1])box(13.52,4.81,z+side*2,4.93,.17,4.38,cover).rotation.x=side*.38;
          for(let j=-3;j<=3;j++)box(15.84,4.66,z+j,.09,1.53-.34*Math.abs(j),.09,pale);
          box(13.56,4.04,z,4.83,.24,8.27,pale)
        }
      }
    }
    // Between roof and platform, closely spaced service runs catch the skylight.
    if(hall) {
      for(const x of [3.08,6.12,10.51]) {
        box(x,4.53,0,.12,.06,2*reach,0x64696b);
        box(x+.15,4.57,0,.043,.055,2*reach,0x322c29)
      }
      for(let z=-reach+3;z<reach;z+=6) {
        for(const x of [4.73,10.17]){
          box(x,4.48,z,.053,.52,.053,steel);
          box(x,4.69,z,2.57,.04,.06,steel)
        }
      }
    }
    if(panvel){
      // Splayed columns, fins and deep-set slot windows of the station-road elevation.
      box(13.85,7.45,0,2.68,4.46,67,0xd8c8a9);
      for(let i=-16;i<=16;i++){
        box(15.24,7.42,i*2,.2,3.91,1.32,i%4?glass:0x758690);
        box(15.49,7.38,i*2+.8,.88,4.68,.23,pale)
      }
      for(const h of [5.19,9.67])box(15.25,h,0,2.39,.32,68,0xdad3bd);
      const sign=tex(768,132,'#d7cab3',(c,l)=>l('पनवेल    PANVEL    पनवेल',98,80,'#263644'));
      board(16.54,7.56,0,13,2.24,sign,rad,false);
      for(const z of [-36,-12,12,36]){
        box(13.42,1.6,z,.9,3.2,7.7,0xc5bca5);
        for(const j of [-2.44,0,2.44]){
          box(13.89,1.71,z+j,.13,1.52,2.1,glass);
          box(14.04,1.01,z+j,.45,.09,2.14,pale);
          for(let k=-4;k<=4;k++)box(13.99,1.92,z+j+k*.21,.036,1.07,.029,0x9ca4a1)
        }
        block(13.44,z,1,7.7)
      }
      // Second open island shed across the siding.
      box(-13.6,-.58,0,2.49,1.19,124,stone);
      box(-12.7,.03,0,.17,.04,124,gold);
      box(-13.46,5.84,0,4.33,.16,114,pale,0,-.12);
      for(let z=-54;z<56;z+=12){
        box(-13.12,2.87,z,.28,5.74,.28,steel);
        beam(-13.12,4,-11.57,5.54,z,.14,steel)
      }
    } else if(cs){
      // Brown stone train shed arcade. The dome and spires are visible from the street.
      const basalt=0x634539,trim=0xd5b181,roof=0x485e5e;
      box(13.12,9.95,0,3.1,7.28,67,basalt);
      for(let z=-30;z<=30;z+=3){
        box(14.71,9.65,z,.14,5.61,1.99,0x22333b);
        for(let side of [-1,1]){
          box(14.82,11.77,z+side*.53,.14,2.24,.17,trim).rotation.x=-side*.49;
          box(14.82,8.87,z+side*1.05,.14,4.05,.19,trim)
        }
        box(14.85,9.56,z,.16,5.14,.11,trim);
        box(14.89,13.67,z,.26,.5,1.64,trim)
      }
      for(let h of [6.4,7.12,13.12])box(14.89,h,0,.48,.24,67,trim);
      for(let z of [-24,-9,9,24]){
        mesh(new T.CylinderGeometry(1.63,1.75,8),basalt,14.3,13.8,z,1,6.1,1);
        mesh(new T.CylinderGeometry(.07,1.92,8),roof,14.3,19.65,z,1,5.9,1);
        for(let h of [14.4,16.6])mesh(new T.CylinderGeometry(1.79,1.79,8),trim,14.3,h,z,1,.24,1);
        box(14.3,22.56,z,.16,1.77,.16,trim)
      }
      mesh(new T.CylinderGeometry(4.6,4.9,12),basalt,12,16,0,1,7.6,1);
      for(const y of [15,19.66])mesh(new T.CylinderGeometry(5,5,12),trim,12,y,0,1,.28,1);
      board(16.92,17.41,0,3.42,3.42,clock,rad,false);
      mesh(new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),roof,12,19.79,0,4.69,6.44,4.69);
      mesh(new T.CylinderGeometry(.18,.92,8),trim,12,27,0,1,2.33,1);
      // Cast railings and gilded pillars below the high arches.
      for(let z=-48;z<=48;z+=12){
        for(let h of [.74,3.16,4.26])box(7.45,h,z,.47,.17,.44,trim);
        for(let x of [-9.2,7.45])for(let side of [-1,1])
          beam(x,4.85,x+side*2.27,7.49,z,.17,basalt)
      }
    } else if(mall||cbd||red||isVashi||name==='Sanpada'){
      // District-facing upper storeys and portals.
      if(mall){
        for(let i=-12;i<=12;i++){
          let x=15.8-.003*i*i;
          box(x,10.31,i*1.94,.4,10.79,1.95,i%4?glass:paleGlass);
          box(x+.4,10.35,i*1.94,.5,10.94,.22,0xb88b5b)
        }
        for(const y of [5.19,10.49,15.87])box(15.86,y,0,2.9,.22,50,0xddbb87);
        // Retail arcades face inward onto a walkable pedestrian concourse.
        for(const z of [-12,12]){
          box(14,2.3,z,2,4.6,15,glass);
          for(let j=-3;j<=3;j++){
            box(15.11,2,z+j*2,.12,3.93,1.79,j%2?0x91734c:0x4f5b57);
            box(15.26,2,z+j*2+1,.14,4,.084,pale)
          }
          block(14,z,2.3,15)
        }
        board(16.69,7.66,0,15,2.06,tex(768,106,'#35251c',(c,l)=>l('S E A W O O D S   •   GRAND CENTRAL',72,43,'#ffedca')),rad,false);
        box(15,4.85,0,5.7,.16,45,0xe3c297)
      }else{
        for(const side of [-1,1]){
          const z=side*(isVashi?22:18),h=cbd?23:isVashi?18:13;
          box(11.1,13+h/2,z,7,h,15,cbd?0xe6e0d1:isVashi?0x9fadaf:0xafa48d);
          for(let y=15;y<13+h;y+=3.2){
            box(14.65,y,z,.18,2,14.92,cbd?glass:0x47606c);
            box(14.93,y-1.02,z,.59,.21,15.46,pale)
          }
          for(let j=-6;j<=6;j+=cbd?3:6)box(14.91,13+h/2,z+j,.68,h,.47,cbd?pale:stone)
        }
        if(isVashi){
          for(let x of [-8.6,3.34,9.2])for(let z=-54;z<=54;z+=12){
            box(x,5.95,z,.18,.24,10.25,0x262c35);
            box(x,5.87,z,.02,.041,10.18,0xc88654)
          }
        }
        if(red){
          for(let z=-42;z<=42;z+=12)box(12.56,3.05,z,.13,.46,9.85,0xaa3731)
        }
      }
    } else if(name==='Nerul'){
      for(let z=-48;z<=48;z+=12){
        for(let side of [-1,1]){
          beam(7.45,4.3,7.45+side*4,6.3,z,.17,0x2a7461);
          beam(7.45+side*2.6,6.2,7.45+side*1.63,7.2,z,.23,0x28705f)
        }
        box(7.45,1.23,z,.69,.17,.69,0xae4e39)
      }
    }else if(name==='Wadala Road'||name==='Kurla'||name==='Sandhurst Road'||name==='Chembur'){
      const z=name==='Kurla'?45:name==='Wadala Road'?23:33;
      box(-.5,6.96,z,32,.51,4.5,stone);
      box(-.5,10.2,z,32,.2,5.2,fascia);
      for(let side of [-1,1]){
        box(-.5,7.75,z+side*2,32,1.22,.09,steel);
        for(let x=-15;x<15;x+=3){
          box(x,8.53,z+side*2,.13,3.1,.13,steel);
          box(x+1.49,8.53,z+side*2,4.27,.1,.09,steel,0,(x%2?1:-1)*.77)
        }
      }
      for(let x of [-13.17,12.47])box(x,3.44,z,.47,6.82,.53,stone);
      block(12.47,z,.55,.55);
      board(-1,8.39,z+2.16,7.4,1.05,way,0,false)
    } else if(name==='Cotton Green'||name==='Reay Road'||name==='Dockyard Road'){
      for(let i=-12;i<=12;i++){
        box(-12.95,5,i*4,.84,11,4,name==='Cotton Green'?(i%2?0x3d9fca:pale):name==='Reay Road'?0x99443e:0x9b8a79);
        box(-12.45,6.7,i*4,.12,2,2.98,glass);
        box(-12.37,7.89,i*4,.48,.2,3.42,pale)
      }
    }
  }
  // Merge repeated textured planes separately while preserving UVs for active displays.
  const repeats=new Map();
  for(let o of g.children)if(o.geometry===plane){
    if(!repeats.has(o.material))repeats.set(o.material,[]);
    repeats.get(o.material).push(o)
  }
  for(const [mat,planes] of repeats){
    if(planes.length<2)continue;
    const geom=new T.BufferGeometry(),verts=[],uv=[],norm=[],idx=[],v=new T.Vector3;
    for(let o of planes){
      const offset=verts.length/3;
      o.updateMatrix();
      for(let i=0;i<4;i++){
        v.fromBufferAttribute(plane.attributes.position,i).applyMatrix4(o.matrix).toArray(verts,verts.length);
        v.set(0,0,1).applyQuaternion(o.quaternion).toArray(norm,norm.length);
        uv.push(plane.attributes.uv.getX(i),plane.attributes.uv.getY(i))
      }
      for(let j of plane.index.array)idx.push(offset+j);
      g.remove(o)
    }
    geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geom.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.setIndex(idx);g.add(new T.Mesh(geom,mat))
  }
  batch(g);return g
}
