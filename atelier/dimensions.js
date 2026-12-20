export function dimensions(id,c){
 const i=c.style||0
 return {pc:[27,49,46,'cm'],shades:[144,51,145,'mm'],scent:[78,120,48,'mm'],watch:[40,72,12,'mm','Case Ø · Strap span · Thickness'],ring:[20,24,6,'mm','Outer width · Height · Setting depth'],desk:[160,124,80,'cm','Desk width · Overall height · Depth'],keyboard:[[31,33,44][i],4,[11,14,14][i],'cm'],sofa:[[164,236,308][i],86,92,'cm'],kitchen:[340,225,[62,210,260][i],'cm'],case:[76,153,13,'mm'],shoe:[29,[11,14,17][i],10,'cm']}[id]
}
export function guides(el,T,id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.classList.add('measures');svg.setAttribute('aria-hidden','true');el.appendChild(svg)
 let active=false,c
 return {set(v){active=v;svg.style.display=v?'block':'none'},config(value){c=value},remove(){svg.remove()},draw(obj,camera,box){
 if(!active||!obj||!c)return
 const W=el.clientWidth,H=el.clientHeight,D=dimensions(id,c),p=box.clone().multiplyScalar(.5*obj.scale.x)
 const watch=id==='watch'?obj.getObjectByName('HourHand')?.parent:null
 const project=(x,y,z)=>{let v=(watch?watch.localToWorld(new T.Vector3(x,y,z)):new T.Vector3(x*p.x,y*p.y,z*p.z).add(obj.position).addScaledVector(box.center,obj.scale.x)).project(camera);return [(1+v.x)*W/2,(1-v.y)*H/2]}
 let lines='',used=[]
 for(let [i,a,b] of [[0,[-1,-1,1],[1,-1,1]],[1,[-1,-1,1],[-1,1,1]],[2,[1,-1,1],[1,-1,-1]]]){
 if(watch){
 const pair=[[[-1,1.11,.24],[1,1.11,.24]],[[-1.22,-1.72,-.72],[-1.22,1.72,-.72]],[[1.22,-.25,.24],[1.22,-.25,-.36]]][i];a=pair[0];b=pair[1]
 }
 let [x,y]=project(...a),[u,v]=project(...b),len=Math.hypot(u-x,v-y)
 if(len<17)continue
 let nx=5*(y-v)/len,ny=5*(u-x)/len
 let cx=Math.min(W-43,Math.max(43,(x+u)/2)),cy=Math.min(H-68,Math.max(68,(y+v)/2))
 if(used.some(([a,b])=>Math.abs(cx-a)<80&&Math.abs(cy-b)<25))cy-=27
 used.push([cx,cy])
 const path='M'+x+' '+y+'L'+u+' '+v+'M'+(x-nx)+' '+(y-ny)+'l'+2*nx+' '+2*ny+'M'+(u-nx)+' '+(v-ny)+'l'+2*nx+' '+2*ny
 lines+='<path d="'+path+'" stroke="#fff" stroke-width="3" fill="none"/><path d="'+path+'" stroke="#182422" fill="none"/><g transform="translate('+cx+' '+cy+')"><rect x="-39" y="-12" width="78" height="24" rx="5" fill="#152320"/><text y="4" text-anchor="middle" fill="white" font-size="12">'+(id==='watch'&&i===0?'Ø ':'')+D[i]+' '+D[3]+'</text></g>'
 }
 svg.innerHTML=lines
 }}
}
