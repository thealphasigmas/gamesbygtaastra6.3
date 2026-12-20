const key='ares-recovery-pack'
export function loadPack(g){
 try{const p=JSON.parse(localStorage.getItem(key))
 if(p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Array.isArray(p.items))g.lostPack=p
 }catch{}
}
export function dropPack(g){
 if(g.duo||g.inside||g.lostPack)return
 g.lostPack={x:g.x,z:g.z,items:[...g.cargo],vehicle:g.driving?g.vehicle:'EVA',cause:g.cause||'Oxygen depleted'}
 try{localStorage.setItem(key,JSON.stringify(g.lostPack))}catch{}
}
export function findPack(g){
 const pack=g.lostPack
 if(!pack||g.driving||g.inside||Math.hypot(g.x-pack.x,g.z-pack.z)>4)return false
 for(const id of pack.items)if(!g.archived.includes(id)&&!g.cargo.includes(id))g.cargo.push(id)
 g.life.patches++;g.note='Field pack recovered · '+pack.vehicle+' log · '+pack.cause+' · +1 repair patch';g.until=g.time+6;g.lostPack=null
 if(g.way?.[2]==='Lost field pack')g.way=null
 try{localStorage.removeItem(key)}catch{}
 return true
}
