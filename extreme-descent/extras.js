import * as T from 'three'
export function barrier(layer,w,s,kind){
 const width=kind==='Wall'?w.width:kind==='Pillar'?1.1:w.width*.4,x=w.center(s),y=w.height(s),z=-s
 const hit={x,y:y-.55,z,w:width,h:3.55,d:1.6,kind:'concrete'}
 w.obstacles.push(hit)
 for(let j=Math.floor((s-10)/10);j<=Math.floor((s+10)/10);j++)(w.obstacleBins[j]??=[]).push(hit)
 const wall=new T.Mesh(new T.BoxGeometry(width,hit.h,hit.d),new T.MeshStandardMaterial({color:0x6f7475}))
 wall.castShadow=wall.receiveShadow=true;wall.position.set(x,hit.y+hit.h/2,z);layer.add(wall)
 const c=document.createElement('canvas');c.width=1024;c.height=256
 const a=c.getContext('2d');a.fillStyle='#181b20';a.fillRect(0,0,1024,256);a.fillStyle='#ffab15'
 for(let i=-150;i<1150;i+=82){a.beginPath();a.moveTo(i,0);a.lineTo(i+42,0);a.lineTo(i-76,256);a.lineTo(i-118,256);a.fill()}
 a.fillStyle='#181b20';a.fillRect(0,68,1024,120);a.fillStyle='#fff';a.font='bold 80px sans-serif';a.textAlign='center';a.fillText('IMPACT',512,155)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(width/6)),1)
 const sign=new T.Mesh(new T.PlaneGeometry(width,1.95),new T.MeshBasicMaterial({map:t}));sign.position.set(x,y+1.59,z+.805);layer.add(sign)
}
