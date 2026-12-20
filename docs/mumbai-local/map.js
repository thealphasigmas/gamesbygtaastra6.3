window.railTrip=[]
// Dijkstra over station/service pairs. A transfer adds the cost of eight km.
window.planLocalTrip=(origin,destination,preferred=-1)=>{
 if(origin===destination)return []
 const queue=[],cost=new Map(),dist=(a,b)=>typeof segmentKm==='function'?segmentKm(a,b):1
 function push(name,line,score,path){
 const key=name+'|'+line
 if(cost.has(key)&&cost.get(key)<=score)return
 cost.set(key,score);queue.push({name,line,score,path})
 }
 push(origin,-1,0,[])
 while(queue.length){
 queue.sort((a,b)=>b.score-a.score)
 const {name,line,score,path}=queue.pop()
 if(name===destination)return path
 if(score>cost.get(name+'|'+line))continue
 routes.forEach((r,i)=>{
 const n=r.stops.indexOf(name)
 if(n<0)return
 for(const dir of [-1,1]){
 const to=r.stops[n+dir];if(!to)continue
 const km=dist(name,to)
 const same=i===line,prev=path.at(-1)
 const leg={from:same?prev.from:name,to,line:i,dir,stops:1+(same?prev.stops:0),km:km+(same?prev.km:0)}
 const transfer=same?0:line<0?(preferred===i?0:.001):8
 push(to,i,score+km+transfer,[...(same?path.slice(0,-1):path),leg])
 }
 })
 }
 return []
}

window.mapVisible=false;
(function(){
let root
window.closeMap=()=>{root?.remove();root=null;window.mapVisible=false}
window.openMap=(here,rid,go)=>{
 closeMap(); window.mapVisible=true
 const names=[...new Set(routes.flatMap(r=>r.stops))], p={}
 const run=(r,start,n,x,y,dx,dy,side=1,angle=0)=>{routes[r].stops.slice(start,start+n).forEach((s,i)=>p[s]=[x+i*dx,y+i*dy,side,angle])}
 run(0,0,40,190,1400,0,-36,-1)
 run(1,0,6,430,1400,0,-41,-1)
 run(1,6,1,315,1154,0,0,-1)
 run(1,8,1,315,1074,0,0,-1)
 run(1,9,10,430,1020,0,-39,-1)
 run(1,19,7,480,618,50,-33,1,0)
 run(1,26,15,780,382,0,-32)
 run(2,26,7,885,420,88,0,1,-47)
 run(2,33,7,1460,478,0,50)
 run(3,3,5,660,1280,0,-39)
 run(3,8,2,660,1065,0,-42)
 run(4,8,1,510,1040,0,0,1,22)
 run(3,11,6,580,942,86,0,-1,-47)
 run(3,17,3,1070,1000,0,47,-1)
 run(3,20,5,1155,1134,86,0,1,-50)
 run(5,1,6,1010,691,0,40,-1)
 run(7,2,10,1070,1164,0,36,-1)
 if(routes[9]){
 run(9,1,4,286,464,96,0,1,-52)
 run(9,7,5,758,590,123,0,1,-51)
 }
 for(const s of ["Tilak Nagar","Chembur","Govandi","Mankhurd","Vashi","Sanpada"]) p[s].splice(2,2,1,-50)
 for(const s of ["Matunga","Parel","Digha Gaon"])p[s][2]=1
 p["Chunabhatti"][2]=-1;p["Chunabhatti"][1]=1031;p["King's Circle"]=[482,1050,1,20];p.Diva[2]=-1;p["Khandeshwar"].splice(2,2,-1,-50)
 p.Turbhe[2]=1;p.Vashi[2]=-1;p.Sanpada[2]=-1;p.Chunabhatti[2]=1;p.Chunabhatti[1]=1022
 let selected=here,line=rid,dir=1,zoom=1,x=0,y=0
 const lines=s=>routes.map((r,i)=>r.stops.includes(s)?i:-1).filter(i=>i>=0)
 const col=s=>[...new Set(lines(s).map(i=>routes[i].color))]
 const legend=[...new Map(routes.map(r=>[r.color,r.name.split(' •')[0]]))]
 root=document.createElement('div');root.id='railmap';document.body.append(root)
 root.innerHTML=`<style>
 #railmap{position:fixed;inset:0;z-index:99999;color:#fff6e1;font:15px Arial,sans-serif;background:#101e2b;display:grid;grid-template:64px 1fr/312px 1fr;pointer-events:auto;text-align:left;letter-spacing:normal;user-select:none;overflow:hidden}
 #railmap *{box-sizing:border-box}
 #railmap header{grid-column:1/-1;background:#0d1823;border-bottom:1px solid #34424c;display:flex;gap:16px;align-items:center;padding:0 20px}
 #railmap strong{font-size:20px;letter-spacing:-.6px}
 #railmap button,#railmap input{appearance:none;position:static;background:#243644;color:inherit;cursor:pointer;font:inherit;padding:11px 14px;border:0;border-radius:8px;box-shadow:none;text-transform:none;letter-spacing:normal}
 #railmap button:hover{background:#395367}
 #railmap aside{position:relative;padding:19px;background:#122332;overflow:auto}
 #railmap input{width:100%;cursor:text;outline-color:#f3ba4a}
 #railmap small{font: bold 11px Arial;color:#a2b9c8;letter-spacing:1.4px;display:block;margin:23px 0 9px}
 #railmap .opts button,#railmap .res button{display:block;margin:5px 0;width:100%;text-align:left;font-size:14px}
 #railmap .res{position:absolute;top:62px;left:17px;right:17px;max-height:70%;overflow:auto;background:#112332;z-index:3}
 #railmap b{font-weight:bold}
 #railmap .view{position:relative;overflow:hidden;background:radial-gradient(#304250 .9px,transparent 1px) 0 0/23px 23px;touch-action:none;cursor:grab;min-height:0}
 #railmap svg{display:block;width:100%;height:100%;position:absolute;inset:0}
 #railmap .ops{position:absolute;bottom:18px;right:18px;display:flex;gap:5px}
 #railmap .key{display:flex;flex-wrap:wrap;gap:8px 17px;font-size:12px;color:#cedde6}
 #railmap i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px}
 #railmap [data-id]{cursor:pointer}
 #railmap [data-id]:hover text{fill:#ffbc45}
 #railmap .gold{background:#ffbe4c;color:#101a26;font-weight:bold;width:100%;margin-top:13px}
 #railmap .gold:hover{background:#ffdb8a}
 #railmap .switch{position:absolute;top:12px;left:12px;display:flex;gap:3px;padding:3px;border-radius:10px;background:#0d1823}
 #railmap .switch button{padding:8px 12px;font-size:13px;background:transparent;color:#abc1ce}
 #railmap .switch .on{background:#344f62;color:#fff6e1}
 #railmap .rmtrip{border-radius:12px;background:#0b1b28;margin-top:12px;padding:13px;font-size:13px;line-height:1.4}
 #railmap .rmtrip button{width:100%;margin-top:8px;padding:8px 5px}
 #railmap #rmstart{background:#ffbe4c;color:#101a26;font-weight:bold}
 #railmap #rmstart:hover{background:#ffdb8a}
 @media(max-width:780px),(max-height:480px){
 #railmap{grid-template:46px 1fr/223px 1fr;font-size:13px}
 #railmap .key{display:none}
 #railmap aside{padding:10px}
 #railmap small{margin:12px 0 6px}
 #railmap button{padding:8px}
 #railmap strong{font-size:17px}
 #railmap .res{top:48px;left:10px;right:10px}
 }
 @media(max-width:560px) and (orientation:portrait){
 #railmap{grid-template:45px 1fr 42%/1fr}
 #railmap aside{grid-row:3}
 }
 </style>
 <header><strong>Mumbai Local</strong><div class="key">${legend.map(([c,l])=>`<span><i style="background:${c}"></i>${l}</span>`).join('')}</div><button style="margin-left:auto" id="rmclose">Close &nbsp; ×</button></header>
 <aside><input placeholder="Search ${names.length} stations" aria-label="Find station" autocomplete="off"><div class="res"></div><div class="info"></div></aside>
 <div class="view"><svg xmlns="http://www.w3.org/2000/svg"></svg><div id="rmnorth" hidden style="position:absolute;right:18px;top:14px;color:#c9e1eb;font-size:12px;background:#112536da;padding:6px 8px;text-align:right;border-radius:5px;pointer-events:none"></div><div class="switch"><button class="on" id="rmschematic">Diagram</button><button id="rmgeo">Geographic</button></div><div class="ops"><button id="rmhome">◎ Here</button><button id="rmfit">Fit</button><button id="rmout">−</button><button id="rmin">+</button></div></div>`
 const q=s=>root.querySelector(s),svg=q('svg'),view=q('.view'),input=q('input'),res=q('.res')
 const project=([lat,lon])=>[(lon-72.8)*2100,(20.1-lat)*2220]
 const geo=typeof stationGeo==='undefined'||!names.every(s=>stationGeo[s])?null:Object.fromEntries(names.map(s=>[s,project(stationGeo[s])]))
 const point=s=>geographic?geo[s]:p[s]
 let geographic=false,trip=[],highlight=new Set()
 const key=(s,t)=>[s,t].sort().join('|')
 const edges=new Map()
 routes.forEach(r=>r.stops.slice(1).forEach((s,j)=>{
 const k=key(r.stops[j],s)
 if(!edges.has(k))edges.set(k,new Set())
 edges.get(k).add(r.color)
 }))
 function paint(){
 const north=q('#rmnorth')
 north.hidden=!geographic
 if(geographic){
 const px=zoom*20
 const step=[.5,1,2,5,10,20,50,100].find(k=>k*px>=45)||100
 north.innerHTML='↑ N &nbsp; '+step+' km<div style="margin:4px 0 0 auto;width:'+step*px+'px;border:1px solid #aec6d6;border-top:0;height:4px"></div>'
 }
 let html=''
 const scale=geographic?Math.min(1.55,.85/zoom):1
 edges.forEach((cs,k)=>{
 const [A,B]=k.split('|')
 const [a,b]=point(A),[c,d]=point(B),angle=Math.atan2(d-b,c-a)
 const path=geographic&&typeof viaGeo==='function'?(viaGeo(A,B)||[]).map(project):[]
 const active=highlight.has(k)
 ;[...cs].forEach((color,i)=>{
 const off=(i-(cs.size-1)/2)*(geographic?5*scale:8),u=off*Math.sin(angle),v=-off*Math.cos(angle)
 const points=[[a,b],...path,[c,d]].map(([px,py])=>(px+u)+','+(py+v)).join(' ')
 html+='<polyline points="'+points+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="'+color+'" stroke-width="'+((geographic?4:6)*scale)+'" opacity="'+(active||!trip.length?1:.38)+'"/>'
 })
 if(active)html+='<polyline points="'+[[a,b],...path,[c,d]].map(pair=>pair.join(',')).join(' ')+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="white" stroke-width="'+(2.5*scale)+'" stroke-dasharray="'+(5*scale)+' '+(7*scale)+'"/>'
 })
 const boxes=[],nodes=[],labels=[]
 const stations=names.map((s,i)=>{
 const [a,b]=point(s),major=col(s).length>1||routes.some(r=>r.stops[0]===s||r.stops.at(-1)===s),hot=s===selected
 const transfer=trip.some(l=>l.to===s)
 const rank=hot?5:s===here?4:transfer?3:major?2:1
 return {s,i,a,b,major,hot,rank}
 }).sort((a,b)=>b.rank-a.rank)
 for(const {s,i,a,b,major,hot,rank} of stations){
 const transform='translate('+a+' '+b+') scale('+scale+')'
 const attr=' transform="'+transform+'" data-id="'+i+'"'
 const size=geographic?(major?6:4):(major?9:5)
 nodes.unshift(`<g${attr}><title>${s}</title><circle r="${geographic?8:15}" fill="transparent"/>${rank>=3?`<circle r="${geographic?10:14}" fill="#0d1c2b" stroke="${hot?'#ffbe4c':'white'}" stroke-width="3"/>`:''}<circle r="${size}" fill="${hot?'#ffbe4c':major?'white':'#112536'}" stroke="${major?'#0c1b2a':'white'}" stroke-width="2"/></g>`)
 let [,,h,t]=p[s]
 if(geographic){
 t=0
 const w=scale*(s.length*9.3+5)
 const fits=side=>{
 const x0=side>0?a+scale*13:a-scale*13-w,x1=x0+w,y0=b-scale*12,y1=b+scale*12
 if(boxes.some(([l,r,top,bot])=>l<x1&&r>x0&&top<y1&&bot>y0))return false
 if(stations.some(o=>o.a>x0-4*scale&&o.a<x1+4*scale&&o.b>y0&&o.b<y1))return false
 boxes.push([x0,x1,y0,y1]);return true
 }
 if(!fits(h)){h=-h;if(!fits(h)&&rank<4)continue}
 }
 labels.unshift(`<g${attr}><text transform="rotate(${t})" x="${h*(geographic?13:17)}" y="6" text-anchor="${h===1?'start':'end'}" font-family="Arial,sans-serif" font-size="17" font-weight="${rank>1?700:400}" paint-order="stroke" stroke="#101e2b" stroke-width="5" fill="${hot?'#ffbe4c':'#f1f4ef'}">${s}</text></g>`)
 }
 svg.innerHTML=html+nodes.join('')+labels.join('')
 }
 function fit(list){
 const pts=list.map(point),xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1])
 x=(Math.max(...xs)+Math.min(...xs))/2;y=(Math.max(...ys)+Math.min(...ys))/2
 zoom=Math.max(.05,Math.min(1.8,(view.clientWidth-76)/(Math.max(...xs)-Math.min(...xs)+200),(view.clientHeight-100)/(Math.max(...ys)-Math.min(...ys)+120)))
 camera();paint()
 }
 const journeyStops=()=>[...new Set([...highlight].flatMap(k=>k.split('|')))]
 function routeInfo(){
 trip=planLocalTrip(here,selected,rid)
 highlight.clear()
 if(!trip.length)return '<div style="color:#b6ccdb;margin-top:10px;font-size:13px;line-height:1.45">Search or tap another station to plan a trip from '+here+'.</div>'
 const km=trip.reduce((n,l)=>n+l.km,0),stops=trip.reduce((n,l)=>n+l.stops,0)
 return `<section class="rmtrip"><b>From ${here}</b><div style="margin-top:5px;color:#ffca70">≈ ${km.toFixed(1)} km · ${stops} stop${stops===1?'':'s'} · ${trip.length===1?'Direct':(trip.length-1)+' transfer'+(trip.length===2?'':'s')}</div>
 ${trip.map(l=>{
 const r=routes[l.line],start=r.stops.indexOf(l.from)
 for(let j=0;j<l.stops;j++)highlight.add(key(r.stops[start+j*l.dir],r.stops[start+(j+1)*l.dir]))
 return `<div style="border-left:3px solid ${r.color};padding-left:9px;margin-top:10px"><b>${l.from} → ${l.to}</b><br><span style="color:#b6ccdb">${r.name.split(' •')[0]} towards ${l.dir===1?r.stops.at(-1):r.stops[0]}</span></div>`
 }).join('')}
 <button id="rmstart">Start at ${here} →</button>
 <button id="rmtripfit">Show route</button></section>`
 }

 const camera=()=>svg.setAttribute('viewBox', [x-view.clientWidth/zoom/2,y-view.clientHeight/zoom/2,view.clientWidth/zoom,view.clientHeight/zoom].join(' '))
 const focus=()=>{[x,y]=point(selected);zoom=Math.max(zoom,.84);camera();if(geographic)paint()}
 function render(){
 const r=routes[line],idx=r.stops.indexOf(selected)
 if(idx===0)dir=1
 if(idx===r.stops.length-1)dir=-1
 const opts=lines(selected)
 q('.info').innerHTML=`<small>${selected===here?'CURRENT STATION':'SELECTED STATION'}</small><strong>${selected}</strong>
 <div style="margin-top:6px;color:#b0c7d5">${typeof marathi==='undefined'?'':marathi[selected]||''}</div>
 ${routeInfo()}
 <small>${selected===here?'SERVICE':'FAST TRAVEL TO '+selected.toUpperCase()}</small><div class="opts">${opts.map(i=>`<button data-line="${i}" style="${i===line?'box-shadow:inset 0 0 0 1.5px '+routes[i].color:''}"><i style="background:${routes[i].color}"></i>${routes[i].name}</button>`).join('')}</div>
 <small>TRAVEL TOWARDS</small><div class="opts">${[1,-1].filter(d=>r.stops[idx+d]).map(d=>`<button data-dir="${d}" style="${d===dir?'box-shadow:inset 0 0 0 1.5px #ffbe4c':''}">${d===dir?'●':'○'} &nbsp;${r.stops[d===1?r.stops.length-1:0]}</button>`).join('')}</div>
 <button class="gold">Go to platform &nbsp; →</button><div style="font-size:13px;line-height:1.6;color:#afc4d3;margin-top:10px">Next stop · ${r.stops[idx+dir]}<br>Drag to pan, scroll to zoom.</div>`
 if(trip.length){
 q('#rmstart').onclick=()=>{window.railTrip=trip;closeMap();go(here,trip[0].line,trip[0].dir)}
 q('#rmtripfit').onclick=()=>fit(journeyStops())
 }
 q('.gold').onclick=()=>{window.railTrip=[];closeMap();go(selected,line,dir)}
 root.querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>{line=+b.dataset.line;render()})
 root.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{dir=+b.dataset.dir;render()})
 paint()
 }
 function choose(s,center=true){selected=s;if(!lines(s).includes(line))line=lines(s)[0];input.value='';res.innerHTML='';input.blur();render();if(center)focus();q('aside').scrollTop=0}
 function search(){
 const str=input.value.toLowerCase().trim()
 res.scrollTop=0;const matches=names.filter(s=>s.toLowerCase().includes(str)||typeof marathi!=='undefined'&&marathi[s]?.includes(str)).sort()
 res.innerHTML=matches.map(s=>`<button>${s}</button>`).join('')||'No stations found'
 ;[...res.children].forEach((b,i)=>b.onclick=()=>choose(matches[i]))
 }
 input.oninput=input.onfocus=search
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();res.firstElementChild?.click()}}
 root.addEventListener('pointerdown',e=>{if(e.target!==input&&!res.contains(e.target)){res.innerHTML='';input.blur()}})
 q('#rmclose').onclick=closeMap
 q('#rmhome').onclick=()=>{line=rid;choose(here)}
 q('#rmfit').onclick=()=>fit(names)
 const mode=flag=>{
 if(flag===geographic)return
 geographic=flag
 q('#rmschematic').classList.toggle('on',!flag)
 q('#rmgeo').classList.toggle('on',flag)
 if(trip.length)fit(journeyStops())
 else {zoom=1;focus();paint()}
 }
 q('#rmgeo').disabled=!geo
 q('#rmgeo').onclick=()=>mode(true)
 q('#rmschematic').onclick=()=>mode(false)
 const adjust=(f,u=0,v=0)=>{let z=Math.max(.05,Math.min(5,zoom*f));x+=u*(1/zoom-1/z);y+=v*(1/zoom-1/z);zoom=z;camera();if(geographic)paint()}
 q('#rmin').onclick=()=>adjust(1.35)
 q('#rmout').onclick=()=>adjust(1/1.35)
 svg.onwheel=e=>{e.preventDefault();const b=svg.getBoundingClientRect();adjust(Math.exp(-e.deltaY*.0015),e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)}
 let drag
 svg.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y,e.target.closest('[data-id]')];svg.setPointerCapture(e.pointerId)}
 svg.onpointermove=e=>{if(!drag)return;x=drag[2]+(drag[0]-e.clientX)/zoom;y=drag[3]+(drag[1]-e.clientY)/zoom;camera()}
 svg.onpointerup=e=>{if(drag?.[4]&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6)choose(names[drag[4].dataset.id],false);drag=null}
 svg.onpointercancel=()=>drag=null
 render();focus()
 const obs=new ResizeObserver(()=>{if(view.isConnected)camera();else obs.disconnect()});obs.observe(view)
}
})();
