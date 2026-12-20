function makeCity(name,seed){
 const T=THREE, city=new T.Group(),blocks=city.userData.blocks=[];
 let g=new T.Group();city.add(g);
 let state=(seed|0)^114596;
 function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 const pick=a=>a[Math.floor(rand()*a.length)],pi=Math.PI;
 const old=/CSMT|Churchgate|Marine Lines|Byculla|Masjid|Sandhurst|Charni|Grant Road|Mumbai Central|Dockyard|Cotton Green/.test(name),
 hill=/Panvel|Khandeshwar|Kharghar|Belapur|Taloja|Kalamboli|Uran|Karjat|Khopoli|Badlapur|Kasara|Asangaon|Ambernath|Neral|Titwala|Vangani|Vasind|Matheran|Palasdhari|Shelu|Bhivpuri|Shahad|Bhiwandi|Dahanu|Palghar|Saphale|Vaitarna|Boisar|Kelva|Umroli|Atgaon|Khardi|Thansit|Diva|Kaman|Apta|Juchandra/i.test(name),
 newtown=/Bandra|Andheri|Lower Parel|Mahal|Dadar|Goregaon|Malad|Bori|Kandiv|Vashi|Sanpada|Thane|Ghatkopar|Powai|Juinagar|Seawoods|Airoli|Nerul|Parel/.test(name);
 const boxG=new T.BoxGeometry(),cylG=new T.CylinderGeometry(1,1,1,10),coneG=new T.ConeGeometry(1,1,10),ballG=new T.IcosahedronGeometry(1,0),mats={};
 function put(geo,c,x,y,z,w,h,d,rz=0,rx=0,ry=0){
 const m=new T.Mesh(geo,mats[c]??=new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);g.add(m);return m
 }
 const b=(...a)=>put(boxG,...a),cyl=(...a)=>put(cylG,...a),ball=(...a)=>put(ballG,...a),cone=(...a)=>put(coneG,...a);
 function panel(x,y,z,w,h,texture,side=-1){
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:texture}));
 m.position.set(x,y,z);m.rotation.y=side*pi/2;city.add(m);return m
 }
 function paint(w,h,draw){let can=document.createElement('canvas');can.width=w;can.height=h;draw(can.getContext('2d'));let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
 const ink=0x202837,chrome=0xb3bbb9,ochre=0xffad18,red=0xd7392d,glass=0x264057,white=0xf2eee2;
 const walls=['#e9d4b1','#dfd7c5','#b1c9c2','#b4c4d4','#dcc2ae','#efe1c6','#d7bc97','#c8bba7'];
 const brands=['VADA PAV','MEDICAL +','BOOK DEPOT','UDUPI CAFÉ','FRESH JUICE','MOBILE POINT','BAKERY','CHAI HOUSE','GENERAL STORES','FLOWER MART','SWEETS','NEWSPAPERS','FRUIT CORNER','IRANI CAFÉ'];
 const colors=['#007970','#dc4e30','#145580','#a93143','#207984','#e98b20'];
 const front=paint(1024,1024,ctx=>{
 for(let i=0;i<12;i++){
 ctx.save();ctx.translate(i%3*340,Math.floor(i/3)*256);
 ctx.fillStyle='#505566';ctx.fillRect(0,0,340,256);
 ctx.fillStyle='#182631';ctx.fillRect(10,40,320,212);
 ctx.fillStyle='#f8cf87';ctx.fillRect(16,65,306,5);
 for(let j=0;j<5;j++){
 for(let k=0;k<29;k++){ctx.fillStyle=pick(['#c14f33','#dfac52','#a39f7e','#6d9988','#e4d5a0','#774f46']);ctx.fillRect(20+k*10,83+j*25,8,7+rand()*10)}
 ctx.fillStyle='#87624b';ctx.fillRect(15,100+j*25,310,6)}
 ctx.fillStyle='#171f24';ctx.fillRect(120,80,60,170);
 ctx.fillStyle='#583d35';ctx.fillRect(18,193,101,58);ctx.fillRect(181,193,141,58);
 ctx.fillStyle='#9f8268';ctx.fillRect(16,192,106,5);ctx.fillRect(180,192,146,5);
 ctx.restore()
 }
 });
 const facades=Array.from({length:5},(_,i)=>paint(512,512,ctx=>{
 const heritage=i===4;
 for(let j=0;j<4;j++){
 ctx.fillStyle=heritage?'#98684e':walls[i];ctx.fillRect(0,j*128,512,128);
 ctx.fillStyle='#0002';ctx.fillRect(0,j*128,512,12);
 for(let k=0;k<4;k++){
 let x=k*128,y=j*128;
 ctx.fillStyle=heritage?'#f5dcac':'#ffffff80';ctx.fillRect(x+18,y+27,92,80);
 ctx.fillStyle=pick(['#364958','#566673','#28394b','#38495c','#697279','#afb4a9']);ctx.fillRect(x+22,y+31,84,72);
 if(heritage){ctx.fillStyle='#f5dcac';ctx.beginPath();ctx.arc(x+64,y+51,46,pi,pi*2);ctx.fill();ctx.fillStyle='#263541';ctx.beginPath();ctx.arc(x+64,y+51,40,pi,2*pi);ctx.fill();ctx.fillRect(x+24,y+51,80,49)}
 ctx.fillStyle='#ffffff77';ctx.fillRect(x+62,y+31,4,72);ctx.fillRect(x+22,y+47,84,3);
 ctx.fillStyle='#0003';ctx.fillRect(x+18,y+107,95,7);
 if(!heritage&&rand()<.45){ctx.fillStyle='#c3c2b5';ctx.fillRect(x+78,y+82,43,28);ctx.fillStyle='#535d61';ctx.beginPath();ctx.arc(x+104,y+96,11,0,pi*2);ctx.fill()}
 }
 }
 }));
 function facade(x,z,w,h,y,side,style){
 let tex=facades[style].clone();tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(Math.max(.5,Math.round(w/6)/2),Math.max(.25,Math.round(h/3)/4));tex.needsUpdate=true;
 panel(x,y+h/2,z,w,h,tex,side)
 }
 // Roads and pavement
 b(0x52555a,24,-.15,0,23,.24,304);
 for(let [x,w] of [[15.5,5],[32.5,7]]){
 b(0xb5ab9e,x,-.12,0,w,.23,302);
 for(let i=-65;i<=65;i+=2)if(x<19||Math.abs(i-Math.round(i/32)*32)>4.3)b(0x9d9387,x,-.003,i,w,.005,.025);
 }
 for(let z=-99;z<100;z+=5)b(white,23.5,-.024,z,.13,.017,2.35);
 for(let x of [17.9,29.1]){
 b(white,x+(x<20?.38:-.38),-.021,0,.1,.016,240);
 for(let z=-70;z<=70;z+=1.5)if(x<19||Math.abs(z-Math.round(z/32)*32)>4.3)b(Math.round((z+70)/1.5)%2?ink:ochre,x,0,z,.2,.14,1.5)
 }
 for(let z of [-32,-24,0,24,32])for(let x=18.5;x<29;x+=1)b(0xe5e2d1,x,-.008,z,.48,.011,3.8);
 b(0x738060,-41,-1.5,0,60,.45,330);
 b(0x827968,68,-.75,0,68,1,330);
 // Landmark skyline
 for(let side of [-1,1]){
 for(let i=-6;i<=6;i++){
 let x=side*(side===1?113+rand()*10:14+rand()*12),z=i*18,w=13+rand()*5,h=hill?5+rand()*12:13+rand()*(newtown?62:35);
 b(pick(walls),x+side*6,h/2-1,z,12,h+2,w);
 facade(x-side*.025,z,w,h,0,-side,old&&rand()<.6?4:i+6&3);
 b(0xc8b69d,x+side*6,h,z,12.6,.6,w+.7);
 b(0xa3a5a0,x+side*6,h+1,z,5,2,6);
 cyl(ink,x+side*6,h+2.7,z,1.35,1.6,1.35);
 if(!hill){let H=h+rand()*28;b(pick(walls),x+side*31,H/2-1,z-7,16,H,13);
 for(let y=5;y<H;y+=4)b(0x8395a2,x+side*31,y,z-7,16.2,1.6,13.1)}
 }
 if(hill)for(let j=-5;j<=5;j++){let h=24+rand()*41;ball(pick([0x627f67,0x788b65,0x657e72]),side*182,h*.05-8,j*32,49,h,50)}
 }
 // Arcades
 let offset=Math.floor(rand()*brands.length);
 for(let i=-9;i<=9;i++){
 if(i%4===1)continue;
 let z=i*8,h=old?15:hill?3.8+Math.floor(rand()*3)*3:7+Math.floor(rand()*5)*3;
 let tone=pick(colors),brand=brands[(i+14+offset)%14];
 blocks.push([34.92,47,z-4,z+4]);
 b(old?0xaa7951:pick(walls),41,h/2,z,12,h,7.95);
 b(0x837261,34.3,.012,z,1.6,.018,7.97);
 if(h>4)facade(34.985,z,7.97,h-3.8,3.8,-1,old?4:Math.floor(rand()*4));
 let tex=front.clone();tex.offset.set(((i+9)%3)*340/1024,Math.floor((i+9)%12/3)*.25);tex.repeat.set(340/1024,.25);tex.needsUpdate=true;
 panel(34.97,1.5,z,7.95,3,tex);
 b(tone,34.8,3.37,z,.5,.99,7.9);
 panel(34.525,3.37,z,7.84,.95,paint(512,64,ctx=>{
 ctx.fillStyle=tone;ctx.fillRect(0,0,512,64);ctx.fillStyle='#fffceb';ctx.textAlign='center';ctx.font='bold 44px Arial';ctx.fillText(brand,256,49,480)
 }));
 b(tone,34.01,2.76,z,2,.1,7.8,.17);
 for(let j=-3.5;j<3.9;j+=.8)b(white,34.01,2.82,z+j,2,.03,.34,.17);
 b(white,34.8,3.95,z,.75,.18,8);
 b(0x544039,34.38,.62,z+1.9,1,1.25,3.2);
 b(0xd1a471,34.38,1.26,z+1.9,1.1,.09,3.3);
 for(let k=0;k<7;k++)ball(pick([ochre,0x789345,red,0xcca67b]),34.22,1.42,z+.6+k*.43,.25,.22,.28);
 blocks.push([33.68,35.2,z+.18,z+3.65]);
 if(old){
 b(0xefc890,34.72,h/2,z-3.85,.52,h+1,.45);
 cone(0x5b676e,40,h+2,z,5.55,4,5.55);
 if(i%4===1){cyl(0xb98057,35,h-1,z,1.6,7,1.6);cone(0x384850,35,h+5,z,2,5,2);cyl(ochre,35,h+7.5,z,.07,2,.07)}
 }
 }
 // Roadside palms and lamps
 function tree(x,z,y){
 let H=5+rand()*5;
 cyl(0x79604c,x,y+H/2,z,.15,H,.15,.085);
 for(let j=0;j<10;j++){
 let a=j*2.4,r=1.22+rand()*.45,s=rand()-.52;
 let leaf=ball(pick([0x426332,0x708536,0x536c39,0x325e42]),x-H*.042+r*Math.cos(a),y+H+s,z+r*Math.sin(a),r+.55,.24,.54);
 leaf.rotation.order='YXZ';leaf.rotation.y=-a;leaf.rotation.z=s;
 }
 }
 for(let i=-4;i<=4;i++){
 let z=i*16+5;
 tree(17,z,0);tree(-13,z,-1);
 b(0x7a6250,17,.23,z,1.16,.46,1.16);b(0x473f34,17,.48,z,1,.05,1);
 blocks.push([16.42,17.58,z-.58,z+.58]);
 cyl(ink,29.6,3.25,z,.082,6.5,.082);b(ink,28.65,6.49,z,2,.09,.1);b(0xffedbb,27.8,6.43,z,.95,.15,.38);
 blocks.push([29.5,29.7,z-.1,z+.1]);
 }
 function shadow(x,z,w,d){b(0x343437,x,-.012,z,w,.01,d)}
 function wheels(x,z,w,r){
 for(let s of [-1,1]){cyl(0x151825,x+s*w,r-.03,z,r,.21,r,pi/2);cyl(chrome,x+s*(w+.03),r-.03,z,r*.53,.225,r*.53,pi/2)}
 }
 function auto(x,z,taxi){
 const d=taxi?4:2.7;
 blocks.push([x-.87,x+.87,z-d/2,z+d/2]);shadow(x,z,1.75,d);if(x===0)g.children[g.children.length-1].position.y=.003;
 b(ink,x,.59,z,1.55,.64,d);
 wheels(x,z+d*.34,.74,.31);
 if(taxi)wheels(x,z-d*.34,.74,.31);else cyl(0x101317,x,.28,z-1.28,.28,.19,.28,pi/2);
 let k=taxi?.35:0;
 b(glass,x,1.16,z+k,1.46,.6,2.26);
 b(ochre,x,1.51,z+k,1.59,.15,2.34);
 b(ochre,x,.93,z+k,1.58,.12,2.4);
 for(let a of [-1,1]){
 for(let j of [-1,0,1])b(ink,x+a*.74,1.18,z+k+j*1.1,.065,.58,.08);
 b(white,x+a*.53,.65,z-d*.5,.28,.18,.08);
 b(red,x+a*.57,.6,z+d*.5,.22,.16,.08);
 b(ink,x+a*.92,1.13,z+k-.94,.24,.12,.14)
 }
 b(ochre,x,.5,z+d*.5,.52,.14,.055);
 b(chrome,x,.37,z-d*.5,1.45,.07,.09)
 }
 for(let z of [-55,-48,-42,-33,-16,-11,-6,6,11,17,31,37,51])auto(19.45,z,old||rand()<.27);
 let x=27,z=12;
 blocks.push([25.68,28.32,6.8,17.2]);shadow(x,z,2.7,10.5);
 b(red,x,1.75,z,2.55,2.68,10.4);b(white,x,3.14,z,2.59,.15,10.47);
 wheels(x,z+3.3,1.22,.52);wheels(x,z-3.25,1.22,.52);
 b(0xf9c64d,x,1.45,z,2.57,.14,10.45);
 for(let i=0;i<8;i++){
 b(glass,x,2.24,z-4.5+i*1.28,2.58,1.15,1.13);b(chrome,x,2.36,z-4.5+i*1.28,2.59,.04,1.13)}
 b(glass,x,2.18,z+5.21,2.34,1.27,.04);b(ink,x,2.92,z+5.24,2.3,.29,.06);
 for(let a of [-1,1])b(white,x+a*.93,.86,z+5.21,.36,.24,.07);
 b(ink,x,.49,z+5.24,2.52,.21,.09);
 let board=panel(x,2.92,z+5.28,2.22,.28,paint(512,64,ctx=>{
 ctx.fillStyle='#191b1e';ctx.fillRect(0,0,512,64);ctx.textAlign='center';ctx.fillStyle='#ffc843';ctx.font='bold 53px monospace';ctx.fillText('A-'+(108+Math.floor(rand()*700))+'  '+name.toUpperCase(),256,52,500);
 }));board.rotation.y=0;
 panel(x-1.29,1.04,z,3.9,.54,paint(512,64,ctx=>{ctx.fillStyle='#d7392d';ctx.fillRect(0,0,512,64);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 56px Arial';ctx.fillText('B • E • S • T',256,52)}));
 batch(g);g=new T.Group();city.add(g);
 // East district. The public square is a local vignette, not a georeferenced replica.
 const road=0x545861, tile=0xc4b5a2, grass=0x849f50;
 const block=(x,z,w,d)=>blocks.push([x-w/2,x+w/2,z-d/2,z+d/2]);
 function solid(c,x,h,z,w,d){b(c,x,h/2,z,w,h,d);block(x,z,w,d)}
 function label(x,y,z,w,h,msg,bg='#104942',fg='#fff7df',side=-1){
 return panel(x,y,z,w,h,paint(512,96,c=>{
 c.fillStyle=bg;c.fillRect(0,0,512,96);c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(6,6,500,84);c.fillStyle=fg;c.textAlign='center';c.font='bold 54px Arial';c.fillText(msg,256,67,480)
 }),side)
 }
 function streetTrees(x,z){
 cyl(0x886e53,x,.2,z,1.02,.4,1.02);cyl(0x574436,x,2.6,z,.23,5.2,.23);block(x,z,1.8,1.8);
 for(let i=0;i<6;i++)ball(pick([0x3c6138,0x558043,0x68884c]),x+Math.sin(i*2.4)*1.55,4+rand()*2.4,z+Math.cos(i*2.4)*1.7,2,1.85,2.2)
 }
 b(tile,81,-.12,0,91,.217,300);
 for(let x of [57,103]){
 b(road,x,-.025,0,8,.04,235);
 for(let z=-92;z<=92;z+=4)if(Math.abs(z-Math.round(z/32)*32)>4)b(white,x,.001,z,.12,.008,1.85);
 for(let side of [-1,1])for(let j=-6;j<=6;j++){
 let z=j*10+6;
 if(Math.abs(z-Math.round(z/32)*32)>5){
 b(0x8e8473,x+4.16*side,.045,z,.35,.1,5);
 if((j+side)%3===0)streetTrees(x+side*5.5,z)
 }
 }
 }
 for(let z of [-32,0,32]){
 b(road,45,-.012,z,32,.022,7.9);
 if(z!==0)b(road,82,-.011,z,42,.025,7.9);
 for(let x=32;x<=(z===0?51:98);x+=4)if(Math.abs(x-57)>5)b(white,x,.01,z,2,.008,.14);
 for(let x of (z?[50,64,96]:[50]))for(let k=-3;k<=3;k++)b(white,x,.012,z+k,2.5,.008,.48)
 }
 function southFace(x,z,w,h,side,style){
 let tex=facades[style].clone();tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(w/12,h/12);tex.needsUpdate=true;
 panel(x,h/2,z,w,h,tex,0).rotation.y=side===1?0:pi
 }
 for(let i of [-1,1])for(let j of [0,1]){
 const z=i*(16+j*32);
 facade(47.025,z,24,hill?3.8:7,0,1,old?4:2);
 for(let s of [-1,1])southFace(41,z+s*12.03,12,hill?3.8:7,s,old?4:3);
 }
 // District blocks with stepped residential balconies, tanks and shade canopies
 for(let s of [-1,1])for(let j of [0,1]){
 const x=72+j*16,z=s*49,h=old?14:hill?8+3*j:14+Math.floor(rand()*10)*3;
 let tone=pick(walls),style=old?4:Math.floor(rand()*4);
 solid(tone,x,h,z,14,20);
 southFace(x,z-s*10.04,14,h,-s,style);
 for(let k of [-1,1])facade(x+k*7.03,z,20,h,0,k,style);
 for(let y=3;y<h;y+=3){
 b(tone,x,y,z-s*10.37,14,.18,1.38);
 b(0x455560,x,y+.44,z-s*11,14,.81,.08);
 }
 b(white,x,h,z,14.7,.44,20.75);
 cyl(ink,x,h+1.28,z,2,2.45,2);
 label(x,2.25,z-s*10.14,11,1.2,pick(['BANK OF INDIA','CITY DENTAL','MUMBAI FITNESS','SUPER MARKET','FAMILY CLINIC','COFFEE HOUSE']),pick(colors),'#fff',0).rotation.y=s>0?pi:0;
 }
 for(let x of [68,93])for(let z of [-24,-15,15,24])streetTrees(x,z);
 for(let x of [67,94])for(let z of [-19,19,-9,9]){
 block(x,z,.95,3);
 b(0x684433,x,.48,z,.8,.16,3);b(0x684433,x+(x<80?-.35:.35),.86,z,.12,.62,3);
 for(let j of [-1,1])b(ink,x,.2,z+j,.55,.47,.12)
 }
 function tower(x,z,y,r){
 cyl(0xab7556,x,y*.5,z,r,y,r);
 for(let yy of [1,y*.58,y-.5,y])cyl(0xe3bd80,x,yy,z,r*1.13,.35,r*1.13);
 cone(0x424d50,x,y+r*1.5,z,r*1.26,r*3,r*1.26);
 cyl(ochre,x,y+3*r,z,.1,2,.1);
 for(let j=0;j<8;j++){let a=j*pi/4;b(0x392f34,x+r*.97*Math.cos(a),y-2.6,z+r*.97*Math.sin(a),.12,2.8,r*.38,0,0,-a)}
 }
 function clock(x,y,z){
 const m=new T.Mesh(new T.CircleGeometry(1.63,40),new T.MeshLambertMaterial({map:paint(256,256,c=>{
 c.fillStyle='#fdf1ce';c.fillRect(0,0,256,256);c.translate(128,128);c.strokeStyle='#583931';c.lineWidth=10;c.beginPath();c.arc(0,0,123,0,pi*2);c.stroke();
 c.fillStyle='#392f31';for(let i=0;i<12;i++){c.fillRect(-4,-114,8,20);c.rotate(pi/6)}
 c.beginPath();c.moveTo(-44,38);c.lineTo(0,0);c.lineTo(70,-50);c.stroke()
 })}));m.rotation.y=-pi/2;m.position.set(x,y,z);city.add(m)
 }
 const lake=/Panvel|Khandeshwar|Thane|Vashi|Nerul|Seawoods|Belapur|Sanpada|Mankhurd|Sagar|Vaitarna|Airoli|Digha|Uran|Reay Road/.test(name),flowers=/Dadar|Matunga|Parel|Mahalaxmi|Kurla|Mulund|Bhayandar|Kalyan|Borivali|Virar/.test(name);
 let title;
 if(old){
 title=name==='CSMT'?'VICTORIAN GOTHIC COURT':'HERITAGE SQUARE';
 solid(0xaa7352,81,13,0,15,40);facade(73.46,0,40,12,0,-1,4);
 for(let j of [-1,1]){
 southFace(81,j*20.04,15,12,j,4);tower(74,j*19,17,2);tower(74,6*j,18,1.5);block(74,j*19,4,4);block(74,j*6,3,3);
 }
 for(let y of [4,8,12.5])b(0xf2d39c,73,y,0,1,.38,39);
 for(let j=-6;j<=6;j++)b(0xe7bf8b,72.99,6,j*3,.45,12,.35);
 solid(0xb17d5c,73,17,0,6,9);
 facade(69.98,0,8,12,0,-1,4);clock(69.89,14.5,0);
 if(name==='CSMT'){
 cyl(0xcb9e73,77,17,0,5.6,6,5.6);cyl(0xf9d493,77,20,0,6,.6,6);
 put(new T.SphereGeometry(5.65,12,8),0x404e54,77,20,0,1,1.24,1);
 for(let j=0;j<12;j++){let a=j*pi/6;cyl(0xe1be91,77+5.56*Math.cos(a),17.5,5.56*Math.sin(a),.27,5,.27)}
 cyl(ochre,77,27.65,0,.26,2,.26);ball(ochre,77,28.7,0,.41,.4,.41)
 }else tower(75,0,17,4);
 }else if(lake){
 title=name==='Panvel'?'BALLALESHWAR LAKE':name==='Khandeshwar'?'KHANDESHWAR LAKE':name==='Thane'?'MASUNDA LAKE':'CREEK GARDEN';
 solid(0x489eaa,82,.095,0,19,42);
 for(let j of [-1,1]){
 solid(0x84766b,82,.35,j*21,20,1);
 solid(0x84766b,82+j*9.5,.35,0,1,42);
 for(let k=-2;k<=2;k++){tree(82+j*10.4,k*9,0);block(82+j*10.4,k*9,.45,.45)}
 }
 for(let j=0;j<75;j++)b(pick([0x80c4c1,0x5baeb8,0x408f9c]),74+rand()*16,.105,rand()*40-20,.12,.01,rand()*2.7+.3);
 if(name==='Khandeshwar'||name==='Panvel'){
 let x=83,z=name==='Khandeshwar'?0:11;
 b(0xe6c694,x,.45,z,7,.91,7);
 for(let i of [-1,1])for(let j of [-1,1])cyl(0xe69c52,x+2.4*i,2.8,z+2.4*j,.39,4,.39);
 b(0xe07a43,x,4.7,z,7,.55,7);
 cone(0xf1bd65,x,7.7,z,3.35,6,3.35);ball(ochre,x,10.65,z,.55,.55,.55);
 cyl(ink,x,11.6,z,.06,2,.06);b(0xf96b1a,x,12,z+.66,.06,.72,1.32)
 }
 }else if(flowers){
 title=name==='Dadar'?'DADAR FLOWER MARKET':'MUNICIPAL MARKET';
 for(let z of [-20,-12,-4,4,12,20])for(let x of [75,86]){
 const shade=pick(colors);
 solid(0x82583e,x,1,z,4.5,3);
 for(let i of [-1,1])cyl(chrome,x,1.95,z+i*1.25,.07,2.1,.07);
 cone(shade,x,3.55,z,3.8,1.35,3.8);
 for(let j=0;j<12;j++)ball(pick([0xf89c1c,0xffca32,0xf85873,0xffe7c8,0xaf3659]),x-1.64+j%4*1.1,1.15,z-1+Math.floor(j/4),.58,.45,.51);
 }
 }else{
 title=hill?'HILL GARDEN':newtown?'CITY PLAZA':'STATION PARK';
 for(let j of [-1,1]){b(grass,81,.013,j*16,19,.04,15);
 for(let i=0;i<3;i++)streetTrees(74+i*6,j*(12+rand()*9))}
 solid(0x70645a,81,.5,0,11,11);
 cyl(0x62a9bd,81,.6,0,5,.21,5);
 cyl(0xb4a186,81,1.65,0,.52,2.1,.52);cyl(0xb4a186,81,2.69,0,2.15,.26,2.15);
 for(let i=0;i<10;i++)cyl(0x98dadd,81+1.84*Math.cos(i*pi/5),1.76,1.84*Math.sin(i*pi/5),.09,2.19,.09);
 if(newtown)for(let i of [-1,1]){let z=i*20;solid(0x496c82,87,35,z,10,10);
 for(let j=1;j<35;j+=2)b(chrome,87,j,z,10.25,.18,10.25)}
 }
 // Returning to the station from the square
 for(let j of [-24,0,24]){
 for(let k of [-1,1])solid(old?0xa56f50:0x345162,13.23,3.9,j+3.01*k,.34,.36);
 b(0x345162,13.26,3.57,j,.48,1.23,6.38);
 b(old?0x7d3425:0x245377,13.77,4.22,j,1.9,.13,6.85);
 label(13.52,3.57,j,6.32,1.12,name.toUpperCase()+'   •   ENTRY','#073d70','#fff7df',1);
 label(13,3.57,j,6.32,1.12,j===0?title:'STATION ROAD','#16514a');
 }
 for(let j of [-37,-15,13,36]){
 const shade=pick(colors);
 solid(0xb8703e,13.87,.97,j,1.32,3);b(0xdeb786,13.87,1,j,1.52,.13,3.25);
 cyl(ink,13.56,1.79,j,.045,1.57,.045);
 cone(shade,13.73,2.78,j,1.82,.73,1.82);
 for(let i=0;i<14;i++)ball(pick([0xe4941a,0xf4ba2f,0x93ac44,0xe95948]),13.75+i%2*.41,1.11,j-1.2+Math.floor(i/2)*.39,.23,.23,.21);
 }
 city.userData.landmark=title;
 label(64,3.86,0,10,1.45,title);
 label(64.1,3.86,0,10,1.45,'←   '+name.toUpperCase()+'  STATION','#204867','#ffffff',1);
 for(let j of [-1,1]){cyl(ink,64,2.3,j*4.8,.11,4.6,.11);block(64,j*4.8,.28,.28)}
 for(let z of [-32,32]){
 cyl(ink,49,1.85,z+4.7,.08,3.7,.08);block(49,z+4.7,.2,.2);
 label(49,3.19,z+4.57,4.2,.85,'STATION ROAD','#235784','#ffffff',0).rotation.y=pi
 }
 batch(g);
 // Animated kaali-peeli cabs and auto rickshaws
 const traffic=[];
 for(let i=0;i<8;i++){
 g=new T.Group();city.add(g);g.userData.mobile=true;auto(0,0,old||i%3!==0);let rect=blocks.pop();batch(g);
 let direction=i%2?1:-1;
 g.rotation.y=i%2?pi:0;
 g.position.x=(i<4?57:103)+direction*1.87;
 traffic.push([g,direction,rect,rand()*15+i*48]);blocks.push(rect)
 }
 city.userData.tick=t=>{
 for(const [m,d,r,phase]of traffic){
 let z=m.position.z=d*((phase+t*9)%192-96),x=m.position.x;
 let l=(r[3]-r[2])/2;r[0]=x-.87;r[1]=x+.87;r[2]=z-l;r[3]=z+l
 }
 };
 city.userData.tick(0);
 return city
}
