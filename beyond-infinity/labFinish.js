import * as T from 'three'

// Standardised hardware in metre-sized rack bays. Bake local occlusion and
// bounced light into panels so that the unaccelerated path sees the same detail.
export function labFinish(){
 let seed=1954
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function plate(w,h,draw,lit=true){
  const a=document.createElement('canvas');a.width=w;a.height=h
  const c=a.getContext('2d')
  const rect=(color,...r)=>{c.fillStyle=color;c.fillRect(...r)}
  const line=(color,x,y,X,Y,t=1)=>{c.strokeStyle=color;c.lineWidth=t;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
  const fade=(x,y,X,Y,...cols)=>{
   const m=c.createLinearGradient(x,y,X,Y)
   cols.forEach((color,j)=>m.addColorStop(j/(cols.length-1),color));return m
  }
  const disc=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function screw(x,y){
   disc(x,y+1,5,'#f9fdffa1');disc(x,y,4.8,'#16212a');disc(x,y-.2,3.4,'#748088')
   const t=rand()*3
   line('#212a31',x-2.4*Math.cos(t),y-2.4*Math.sin(t),x+2.4*Math.cos(t),y+2.4*Math.sin(t),1.4)
  }
  function scuff(count){
   for(let i=0;i<count;i++){
    const x=rand()*w,y=rand()*h
    line(i%2?'#ffffff0e':'#1208001a',x,y,x+rand()**6*19,y+rand()*4,rand()*1.3+.3)
   }
  }
  draw({c,w,h,rect,line,disc,screw,fade,scuff})
  const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,metalness:.22,roughness:.62,bumpMap:map,bumpScale:.003})
 }
 function panel(kind){
  return plate(512,512,({c,rect,screw,fade,scuff,line})=>{
   const deck=kind==='deck',edge=kind==='edge',lid=kind==='lid',white=kind==='enamel'
   const palette=deck?['#3b4349','#69757d','#6d777e','#616e78','#333e46']:
    edge?['#242a2e','#4b5459','#353d45','#1c242b']:
    lid?['#242e39','#656f75','#939e9f','#5d6a73','#333f47']:
    white?['#79858b','#d8d9d3','#f1ede5','#afb5b6','#87939a']:['#27303a','#616d78','#44505c','#222c36']
   rect('#10171c',0,0,512,512)
   rect(fade(0,0,0,512,...palette),2,2,508,507)
   rect(fade(0,0,512,0,'#050b1278','#00000000','#00000000','#050b1278'),2,2,508,507)
   for(const n of [8,27]){
    c.strokeStyle='#121d25a6';c.lineWidth=2;c.strokeRect(n,n,512-n*2,512-n*2)
    c.strokeStyle='#ffffff44';c.strokeRect(n+1,n+2,512-n*2,512-n*2)
   }
   if(deck||edge){
    for(let i=47;i<=468;i+=13)
    for(let j=52;j<=459;j+=24){
     const x=j+13*(i%2)
     line('#ffffff22',x,i,x+9,i+5,3);line('#16252963',x,i-1.5,x+9,i+3.5,3)
    }
    rect('#1f272e',219,28,74,21);rect('#67737a',227,40,58,6)
    rect('#1f272e',219,463,74,21);rect('#67737a',227,466,58,6)
   }else if(lid){
    for(const x of [51,402]){
     rect('#29343e',x-4,46,68,421)
     for(let y=55;y<459;y+=10){
      rect('#131b22',x,y,60,6);rect('#627079',x,y+7,60,2)
     }
    }
    rect('#39454a',190,222,132,68);rect('#7a8889',197,229,118,54)
    for(let y=237;y<277;y+=7)rect('#364149',206,y,100,4)
   }else{
    rect('#2e3640',350,384,104,63)
    rect('#f0cd8f',357,394,12,42)
    for(let y=396;y<=437;y+=8)rect('#b3bcc1',379,y,rand()*27+34,3)
   }
   for(const x of [18,494])for(const y of [18,256,494])screw(x,y)
   scuff(deck?8600:2500)
  },kind!=='enamel')
 }
 const deck=panel('deck'),edge=panel('edge'),lid=panel('lid'),enamel=panel('enamel'),slate=panel('slate')
 const liner=plate(256,512,({rect,fade,line,scuff})=>{
  rect(fade(0,0,0,512,'#10171e','#47545b','#212934','#0a1018'),0,0,256,512)
  for(let i=-512;i<768;i+=32){
   line('#d7d3cd29',i+1,0,i+513,512,2);line('#07121b55',i,0,i+512,512,2)
   line('#b3bcc321',i-1,0,i-513,512,2);line('#08121b66',i,0,i-512,512,2)
  }
  scuff(1800)
 })
 const steel=plate(256,256,({rect,fade,scuff})=>{
  rect(fade(0,0,256,0,'#37404a','#9fa6a9','#d2d6d3','#7a8388','#49525b','#7d898f','#a7afb2','#38414b'),0,0,256,256)
  rect(fade(0,0,0,256,'#050c1468','#ffffff00','#050c144f'),0,0,256,256);scuff(1300)
 },false)
 function plaque(title,screen=false){
  return plate(512,screen?256:64,({c,rect,fade,screw,line,disc})=>{
   rect(fade(0,0,0,256,'#152834','#071622','#0a1721'),0,0,512,256)
   c.font='bold 33px monospace';c.fillStyle='#ebefed'
   if(!screen){
    c.fillText(title,24,43,448)
    rect('#f99648',0,0,8,64);screw(494,14);screw(494,50)
    return
   }
   rect('#194353',4,4,504,52);c.fillStyle='#d6f5f9';c.fillText(title,17,40,411)
   for(let i=0;i<4;i++)rect('#a0eace',444+12*i,36-i*6,6,8+i*6)
   const ecg=title.includes('ECG'),radio=title.includes('RELAY')||title==='TX'
   const f=title.charCodeAt(0),mint='#77e7cc'
   for(let j=0;j<9;j++)rect('#173341',16,76+16*j,316,1)
   for(let j=0;j<21;j++)rect('#173341',16+16*j,76,1,128)
   c.strokeStyle=mint;c.lineWidth=3;c.beginPath()
   for(let i=0;i<316;i++){
    let p=i%75
    const wave=ecg?19*Math.exp(-((p-13)**2)/11)-57*Math.exp(-((p-18)**2)/6)+10*Math.sin(p*.17):radio?Math.sin(i*.88)*Math.exp(-((i-145)**2)/1460)*48+7*rand():22*Math.sin(i*.04+f)+13*Math.cos(i*.09)+rand()*4
    c.lineTo(16+i,137+wave)
   }
   c.stroke()
   c.font='bold 26px monospace';c.fillStyle='#8ac0d1';c.fillText(ecg?'LEAD':radio?'BAND':'LOOP',362,106)
   c.font='bold 47px monospace';c.fillStyle='#d8eeff';c.fillText(ecg?'II':radio?'UHF':({FILTER:'01',PUMP:'02',WATER:'03',GAS:'04'})[title]||'A',360,164)
   for(let j=0;j<5;j++)rect(j%3?'#395460':'#83ceb6',362+j*25,183,21,4)
   line('#2c434b',14,212,492,212,2);disc(24,235,6,mint)
   c.font='17px monospace';c.fillStyle='#8ea9bb';c.fillText('ARES  /  SYSTEM MONITOR',42,241)
  })
 }
 const dial=plate(256,256,({c,disc,line})=>{
  disc(128,128,128,'#152129');disc(128,128,121,'#acbbbc');disc(128,128,113,'#dde0d5')
  for(let j=0;j<=40;j++){
   const a=2.2+j*.125,x=Math.cos(a),y=Math.sin(a),k=j%5?95:83
   line(j>33?'#b74735':'#1d2126',128+106*x,128+106*y,128+k*x,128+k*y,j%5?2:4)
  }
  c.fillStyle='#212b33';c.font='bold 23px monospace';c.fillText('kPa',108,181)
  line('#b04b2d',128,128,174,61,6);disc(128,128,11,'#373738')
 })
 return {deck,edge,lid,enamel,slate,liner,steel,plaque,dial}
}
