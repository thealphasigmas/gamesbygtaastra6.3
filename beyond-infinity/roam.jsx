import {ActivityBoard,Guide,Vent} from './ActivityBoard.jsx'
import {VehicleIcon,TankChoice} from './gameUI.jsx'
import {Uplink} from './Uplink.jsx'
import {enterDesk} from './earthLink.js'
import {vehicles,Garage} from './Fleet.jsx'
import {board} from './motorPool.js'
import {Colony} from './Colony.jsx'
import {plan,destination} from './settlement.js'
import {AlertLife} from './Life.jsx'
import {Flights} from './Flights.jsx'
import {current,finish,stories,survey,regions} from './fieldStories.js'
import {Journal} from './Journal'
import {BookOpen,Compass,Laptop,CarFront,Sun,Thermometer,Wind,Gauge,Eye} from 'lucide-react'
import React,{useEffect,useRef,useState} from 'react'
const Cave=React.lazy(()=>import('./CaveLab.jsx').then(m=>({default:m.CaveLab})))
import {Menu,Focus,Camera,Map as MapIcon,Volume2,VolumeX,X,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Flashlight,EyeOff} from 'lucide-react'
import {sites,station,fill,recover,distance,nearest} from './roamLogic'
import {useDisplay} from './display'
import './roam.css'
import './eva26.css'
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
function chart(g){
 if(g.tile)return g.tile
 const c=document.createElement('canvas');c.width=c.height=720
 const ctx=c.getContext('2d'),im=ctx.createImageData(720,720)
 for(let v=0;v<720;v+=2)for(let u=0;u<720;u+=2){
 const x=u-360,z=v-360,h=g.terrain(x,z),rock=g.rockTest(x,z,0)
 const l=(rock?66:42)+Math.min(112,h*6)+(g.terrain(x+1,z+1)-h)*30+(Math.abs(h*2-Math.round(h*2))<.075?8:0)
 for(const j of [0,1,720,721])im.data.set([l*.88,l,l*1.06,255],4*(v*720+u+j))
 }
 ctx.putImageData(im,0,0)
 ctx.translate(360,360);ctx.lineWidth=.7;ctx.strokeStyle='#fff1'
 for(let i=-350;i<=350;i+=50){ctx.beginPath();ctx.moveTo(i,-360);ctx.lineTo(i,360);ctx.moveTo(-360,i);ctx.lineTo(360,i);ctx.stroke()}
 ctx.beginPath();ctx.arc(0,0,335,0,7);ctx.strokeStyle='#fb9c6b';ctx.stroke()
 ctx.fillStyle='#c5cbc255'
 for(const r of [[-2,-7,10,3],[-16,-8,8,2],[-6,1,4,2],[7,-13,4,2]])ctx.fillRect(...r)
 return g.tile=c
}
export function MapView({g,big=false}){
 const ref=useRef(null)
 useEffect(()=>{
 const cv=ref.current,c=cv.getContext('2d'),s=cv.width/2,k=big?s/350:s/(g.driving?82:34)
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#10181b';c.fillRect(0,0,s*2,s*2)
 c.translate(s,s);c.save()
 if(!big){c.rotate(-g.yaw);c.translate(-g.x*k,-g.z*k)}
 c.drawImage(chart(g),-360*k,-360*k,720*k,720*k)
 if(g.way){
 c.beginPath();c.moveTo(g.x*k,g.z*k);c.lineTo(g.way[0]*k,g.way[1]*k);c.strokeStyle='#ffbe78';c.lineWidth=4;c.setLineDash([7,5]);c.stroke()
 }
 c.restore()
 const dot=(u,v,color,symbol='',radius=13,edge=false)=>{
 let x=u*k,z=v*k
 if(!big){
 const a=x-g.x*k,b=z-g.z*k
 x=a*Math.cos(g.yaw)+b*Math.sin(g.yaw);z=-a*Math.sin(g.yaw)+b*Math.cos(g.yaw)
 const r=Math.max(Math.abs(x),Math.abs(z)*1.45)
 if(r>s-14){if(!edge)return;z*=(s-14)/r;x*=(s-14)/r}
 }
 c.beginPath();c.arc(x,z,radius,0,7);c.fillStyle=color;c.fill();c.lineWidth=2;c.strokeStyle='#151f26';c.stroke()
 c.fillStyle='#111820';c.font='bold 18px Arial';c.textAlign='center';c.fillText(symbol,x,z+6)
 }
 sites.slice(1,5).forEach(([,x,z],i)=>dot(x,z,g.visited.includes(i+1)?'#a5efcd':'#d2d8dd',String(i+1),big?14:12))
 sites.slice(7).forEach(([,x,z],i)=>dot(x,z,'#b7d9ff',String(i+6),14))
 if(g.buddy&&distance(g,g.buddy.x,g.buddy.z)>(big?16:3))dot(g.buddy.x,g.buddy.z,'#8dcdff','M',12)
 if(g.lostPack)dot(g.lostPack.x,g.lostPack.z,"#ffac42","!",13,true)
 if(g.peer)dot(g.peer.x,g.peer.z,'#95e9f4',g.role?'1':'2',12,true)
 dot(17,18,'#f2b7ff','C',13)
 dot(106,-196,'#ffd6a3','5',15);dot(3,0,'#87f4d8','H',14);dot(-48,60,'#87f4d8','L',14)
 if(!g.driving&&distance(g,g.truck.x,g.truck.z)>(big?20:5.5))dot(g.truck.x,g.truck.z,'#fbcc8b','R',13)
 if(g.way)dot(g.way[0],g.way[1],'#ff893b','',8,true)
 c.save()
 if(big){c.translate(g.x*k,g.z*k);c.rotate(g.yaw)}
 c.fillStyle='white';c.strokeStyle='#131d29';c.lineWidth=3;c.beginPath();c.moveTo(0,-16);c.lineTo(12,13);c.lineTo(0,8);c.lineTo(-12,13);c.closePath();c.fill();c.stroke();c.restore()
 c.fillStyle='white';c.font='bold 18px Arial';c.textAlign='center';c.fillText('N',big?0:-(s-19)*Math.sin(g.yaw),big?22-s:6-(s*.72-16)*Math.cos(g.yaw))
 })
 return <canvas ref={ref} aria-label="Mars terrain map" width={big?720:320} height={big?720:320} onClick={e=>{
 if(!big)return
 const rect=e.currentTarget.getBoundingClientRect()
 const x=((e.clientX-rect.left)/rect.width-.5)*700,z=((e.clientY-rect.top)/rect.height-.5)*700
 if(Math.hypot(x,z)<334){g.way=[x,z,'Waypoint'];g.menu=''}
 }}/>
}
export function Panel({game:g,exit,photo,graphics}){
 const [d,options]=useDisplay('roam'),[amount,set]=useState(2)
 g.capture=photo;g.padEnabled=d.pad
 const {inside,driving,menu,weather:w,way,hidden}=g,action=g.inside&&!g.homeRoom&&g.z< -2.5?'Open laptop':g.prompt()
 const button=(name,fn,icon)=><button title={name} aria-label={name} onClick={fn}>{icon}</button>
 const k=v=>()=>g.press(v),low=g.oxygen<g.reserve
 const mark=(label,x,z)=>{g.way=[x,z,label];g.menu=''}
 const hold=(v,icon,label)=><button title={label} aria-label={label} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.press(v)}} onLostPointerCapture={()=>g.keys[v]=false}>{icon}</button>
 const close=()=>g.panel(menu)
 const sealed=inside||driving&&['lab','truck'].includes(g.vehicle)&&g.charge>5
 const at=nearest(g),flying=g.vehicle==='hopper'&&driving
 if(g.package||menu==='uplink')return <Uplink g={g}/>
 if(menu==='activities')return <ActivityBoard g={g} exit={exit}/>
 if(menu==='flight'&&g.caveLab)return <React.Suspense fallback={<div className="activity21">Entering lava tube…</div>}><Cave exit={()=>{g.caveLab=false;g.menu='activities';g.keys={}}}/></React.Suspense>
 if(menu==='garage')return <div className="wild"><div className="fieldShade"><div className="fieldPane"><Garage g={g} back={g.quickStart&&g.time===0?exit:close}/></div></div></div>
 if(menu==='flight')return <Flights initial={g.flight} exit={()=>{g.menu='journal';g.keys={}}}/>
 if(menu==='choice')return <div className="wild"><div className="fieldShade"><div className="fieldPane"><h3>Command decision</h3><h2>{stories[g.story].name}</h2><p>Choose how to close this expedition.</p>{stories[g.story].choices.map(([name],n)=><button className="geoRow" key={name} onClick={()=>finish(g,n)}>{name} →</button>)}</div></div></div>
 if(g.survey&&!menu)return <div className="wild"><div className="peakInfo"><b>{g.scanLabel}</b>{g.scanIndex===0&&<small>Shield volcano · ≈600 km across · ≈25 km base to summit</small>}{g.scanIndex===0&&<Vent g={g}/>}<small>Compressed terrain · Drag to orbit</small>{g.scanIndex===0&&<button style={{marginTop:10}} onClick={()=>g.steepSurvey=!g.steepSurvey}>Relief · {g.steepSurvey?'7.86× gameplay':'Proportional'}</button>}<small>O₂　{Math.ceil(100*g.oxygen/g.capacity)}%　 •　 Suit remains active</small></div><div className="wildBar"><button aria-label="Zoom in" onClick={()=>g.scanRange=Math.max(g.scanIndex===2?76:20,g.scanRange*.8)}>＋</button><button aria-label="Zoom out" onClick={()=>g.scanRange=Math.min(224,g.scanRange*1.25)}>−</button><button onClick={()=>survey(g,(g.scanIndex+1)%regions.length)}>Next region →</button><button onClick={k('b')}>Return · B</button></div></div>
 if(hidden&&!menu)return <div className="wild surface26"><button className="returnHud" aria-label="Show HUD · H" title="Show HUD · H" onClick={k('h')}><Eye/><span>Show HUD</span></button></div>
 return <div className={'wild surface26'+(g.view?' visorMode':'')+(low?' urgent':'')}>
 {!menu&&<>
 <Guide g={g}/>
 <div className="wildBar" role="group" aria-label="Surface controls">
  {g.program==='roam'&&!inside&&button('Activities',()=>g.panel('activities'),<><Compass/><span>Activities</span></>)}
  {!driving&&(inside||Math.hypot(g.x-3,g.z)<=15)&&button(inside?'Laptop':'Cabin laptop',()=>enterDesk(g),<><Laptop/><span>Laptop</span></>)}
  {!inside&&!g.altitude&&button('Vehicles',()=>g.panel('garage'),<><CarFront/><span>Vehicles</span></>)}
  {button('Field journal · J',k('j'),<><BookOpen/><span>Journal</span></>)}
  {button('Take photo',photo,<Camera/>)}{!inside&&button('Switch camera · C',k('c'),<Focus/>)}
  {button('Hide HUD · H',k('h'),<EyeOff/>)}
  {button('Display and controls · P',k('p'),<Menu/>)}
 </div>
 {d.stats&&(inside||w)&&<div className="readouts">{inside?<span><Gauge/>Habitat · 82 kPa</span>:<>
 <span title="Air temperature"><Thermometer/>{Math.round(w.air)} °C</span>
 <span title="Surface pressure"><Gauge/>{Math.round(w.pressure)} Pa</span>
 <span title="Wind speed"><Wind/>{w.wind} m/s</span>
 <span title="Solar flux"><Sun/>{Math.round(w.flux)} W/m²</span>
 </>}</div>}
 <AlertLife g={g}/>
 {!g.run&&g.colony.active&&!current(g)&&!g.quest&&<div className="questStrip">Haven　·　{plan[g.colony.step][0]}　/　{destination(g)[2]}</div>}
 {current(g)&&<div className="questStrip">{current(g)[1]}　{clock(Math.ceil(g.storyEnd-g.time))}</div>}
 {g.quest&&<div className="questStrip">{g.quest==='seek'?'Recover recorder':'Transmit at habitat'}　{clock(Math.ceil(g.deadline-g.time))}</div>}
 {g.caption&&<div className="fieldCaption">{g.caption[0]}　{g.caption[1]}</div>}
 <div className="wildLeft">
 {way&&!inside&&<div className="wildRoute">{way[2]}　{Math.round(distance(g,...way))} m</div>}
 {d.map&&!inside&&<button aria-label="Open map" onClick={k('m')} className="miniMap"><MapView g={g}/></button>}
 <div className="oxy"><span>{sealed?'Cabin air':'O₂ '+Math.ceil(100*g.oxygen/g.capacity)+'%'}</span><b>{sealed?'Sealed':'≈ '+clock(g.oxygen/(g.rate||1))}</b></div>
 <div className="airBar" title="Suit oxygen reserve"><i style={{transform:"scaleX("+Math.min(1,Math.max(0,g.oxygen/g.capacity))+")"}}/></div>
 {!driving&&g.stamina<95&&<div className="oxy"><span>{g.bpm} bpm</span><b>{g.tired?'Rest':Math.ceil(g.stamina)+'% stamina'}</b></div>}
 {driving&&<div className="wildSpeed">{Math.round(g.speed*3.6)} km/h　{Math.floor(g.charge)}% ⚡{flying?<div className="flightHeight">{(g.agl||0).toFixed(1)} m AGL · {(g.vertical||0).toFixed(1)} m/s</div>:<button className="cruiseControl"  onClick={k("v")} aria-pressed={!!g.cruise}>{g.cruise?"Cruise on":"Cruise"} · V</button>}</div>}
 </div>
 {g.time<g.until?<div className="toastField">{g.note}</div>:low&&!inside?<div className="toastField">Return for oxygen · {at.name} {Math.ceil(at.d)} m</div>:null}
 <div className="interact">
 {driving&&['excavator','lab'].includes(g.vehicle)&&<button onClick={k('q')}>Q · {g.vehicle==='lab'?'Analyse':'Drill'}</button>}
 {action&&<button onClick={k('e')}><kbd>E</kbd>{action.replace('rover',g.vehicle||'rover')}</button>}
 {station(g)&&action!=='Refill oxygen'&&<button onClick={()=>g.panel('supply')}>Refill oxygen</button>}
 {d.tips&&<small>WASD move　 Shift sprint　 Drag to look　 M map　 P menu</small>}
 </div>
 {d.pad&&<div className="touchDrive">{hold('w',<ArrowUp/>,'Forward')}{hold('a',<ArrowLeft/>,'Left')}{hold('s',<ArrowDown/>,'Back')}{hold('d',<ArrowRight/>,'Right')}{hold(driving?' ':'shift',driving?'Stop':'Run',driving?'Brake':'Run')}</div>}
 </>}
 {menu&&<div className={'fieldShade '+(menu==='supply'?'supplyShade':'')}>
 <div className={'fieldPane '+(menu==='map'?'fieldAtlas':'')}>
 <div className="fieldHead"><small>{menu==='settlement'?'HAVEN　 /　 OPERATIONS':menu==='map'?'NAVIGATION　 /　 '+g.visited.length+' OF '+sites.length:menu==='supply'?'ARES BASE　 /　 LIFE SUPPORT':menu==='rescue'?'RESCUE TEAM':'FREE ROAM　 /　 PAUSED'}</small>
 {button(g.preflight||g.exhausted?'Exit':'Close',g.preflight||g.exhausted?exit:close,<X/>)}</div>
 {menu==='settlement'?<Colony g={g}/>:menu==='journal'?<Journal g={g} mark={mark}/>:menu==='supply'?<>
 <h2>{g.preflight?g.program==='haven'?'Settle Mars':'Pack oxygen':'Refill oxygen'}</h2>
 <p>{g.program==='haven'&&g.preflight?'Build a home, equip the lab and raise your first potato crop. Press E at the marked pad. Bring extra tanks for the polar ice run.':'Choose a supply for your trip. Extra weight slows your sprint. Running drains oxygen faster.'}</p>
 <TankChoice amount={amount} set={set} g={g}/>
 <p>Time assumes rest. Refill at the habitat (H) or lander (L) before you run out.</p>
 {g.preflight&&g.program==='roam'&&<><button className="fieldPrimary" onClick={()=>g.menu='activities'}>Mars activities · V21 <ArrowRight/></button><h3>Or leave in a vehicle</h3><div className="garageGrid">{vehicles.map(([id,title])=><button key={id} onClick={()=>{fill(g,amount);g.voice();board(g,id)}}><VehicleIcon id={id}/>{id==='hopper'?'Fly':'Drive'} {title}</button>)}</div></>}
 <button className="fieldPrimary" onClick={()=>{fill(g,amount);g.voice()}}>{g.preflight?'Explore on foot':'Connect tanks'} <ArrowRight/></button>
 {g.preflight&&<div className="fieldHelp">J missions, crew & vehicles　 E interact　 M map</div>}
 </>:menu==='rescue'?<>
 <h2>{g.cause||'Oxygen depleted'}</h2><p>Your excursion ended after {clock(g.time)}. Return to base and follow the orange ! marker to retrieve your field pack.</p>
 <button className="fieldPrimary" onClick={()=>recover(g)}>Return to base</button>
 </>:menu==='map'?<>
 <div className="atlasGrid"><MapView g={g} big/><div>
 <h2>Ares Basin</h2><p>Select a destination or click the map to place a bearing marker. Steer around cliffs.</p>
 {[[ 'H  ·  Habitat',3,0],['C  ·  Haven',17,18],['L  ·  Lander',-48,60],['R  ·  '+(g.vehicle==='hopper'?'Hopper':'Vehicle'),g.truck.x,g.truck.z], ...[...sites.slice(1,5),...sites.slice(6)].map(([n,x,z],i)=>[(i+1)+'  ·  '+n,x,z])].map(([n,x,z])=><button key={n} onClick={()=>mark(n,x,z)}>{n}<small>{Math.ceil(distance(g,x,z))} m</small></button>)}
 {g.lostPack&&<button onClick={()=>mark('Lost field pack',g.lostPack.x,g.lostPack.z)}>Lost field pack</button>}
 <button className='peakCam' onClick={k('b')}>Orbit Olympus Mons <small>3D view</small></button>
 {way&&<button onClick={()=>{g.way=null;close()}}>Clear waypoint</button>}
 </div></div>
 </>:<>
 <h2>{inside?'Habitat':driving?vehicles.find(v=>v[0]===g.vehicle)?.[1]:'Mars Free Roam'}</h2>
 <div className="fieldActions">
 {!inside&&<button onClick={k('m')}><MapIcon/>Map</button>}
 <button onClick={k('j')}><BookOpen/>Journal</button>
 <button onClick={g.sound}>{g.muted?<VolumeX/>:<Volume2/>}Audio {g.muted?'off':'on'}</button>
 <button onClick={()=>g.torch=!g.torch}><Flashlight/>Lamp {g.torch?'on':'off'}</button>
 <button onClick={()=>{close();g.hidden=true}}><EyeOff/>Hide HUD</button>
 </div>
 <label className="fieldSlider">Steering<input type="range" min=".55" max="1.25" step=".05" value={g.steering??1} onChange={e=>g.steering=+e.target.value}/>{Math.round((g.steering??1)*100)}%</label>
 <h3>Display</h3>{graphics}
 {options(['map','stats','tips','pad'])}
 {!inside&&<><h3>Environment</h3>
 {[[ 'Local time','hour',6,18.6,.1,clock(Math.round(g.hour*60))],['Wind','wind',0,35,1,g.wind+' m/s'],['Dust','front',0,1,.01,Math.round(g.front*100)+'%']].map(([n,key,min,max,step,v])=><label className="fieldSlider" key={n}>{n}<input aria-label={n} type="range" disabled={!!g.quest&&key!=="hour"} min={min} max={max} step={step} value={g[key]} onChange={e=>{g[key]=+e.target.value;if(key==='hour')g.cycle=false;else g.dynamic=false}}/>{v}</label>)}
 <label className="solarCycle"><input type="checkbox" checked={g.dynamic||!!g.quest} disabled={!!g.quest} onChange={()=>{g.dynamic=!g.dynamic;g.stormStart=g.time}}/>Dynamic dust storms</label>
 <label className="solarCycle"><input type="checkbox" checked={g.cycle} onChange={()=>g.cycle=!g.cycle}/>Day and night cycle</label></>}
 <p>WASD move · Shift sprint or boost · V cruise · Space brake · Drag to look · Scroll to zoom · E interact · C camera · H HUD · L lamp · B Olympus view · R reset view</p>
 <div className="fieldActions"><button className="fieldPrimary" onClick={close}>Resume</button><button onClick={exit}>Exit free roam</button></div>
 </>}
 </div></div>}
 </div>
}
