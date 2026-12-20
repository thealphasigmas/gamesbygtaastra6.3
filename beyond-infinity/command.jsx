import {useDisplay} from './display'
import React from 'react'
import {Rocket,Layers,Navigation,Compass,Route,Crosshair,Shield,Wind,ArrowDownToLine,Focus,Pause,Play,Volume2,VolumeX,X,ArrowRight,EyeOff,Radio,Check,RotateCcw,Orbit} from 'lucide-react'
import {plan,plot,requirements} from './commandLogic'
import './command.css'
import './cmd26.css'
const stageIcons=[Rocket,Layers,Orbit,Navigation,Route,Compass,Crosshair,Shield,Wind,ArrowDownToLine]
function TransferLine({stage}){
 const here=Math.min(stage,11)
 return <div className="cmdPath" aria-hidden="true"><i/><svg viewBox="0 0 550 36" preserveAspectRatio="none">
 <defs><linearGradient id="cmdSpectrum"><stop stopColor="#88eaff"/><stop offset=".55" stopColor="#b1a4ff"/><stop offset="1" stopColor="#ffab80"/></linearGradient></defs>
 <path fill="none" stroke="url(#cmdSpectrum)" d="M0 27Q275 -15 550 27" />
 {Array.from({length:12},(_,j)=>{const f=j/11;return <circle key={j} cx={550*f} cy={27-84*f*(1-f)} r={j===here?4:2.5} fill={j<=here?'#cdfaff':'#141938'} stroke={j===here?'white':'#aca9ec'}/>})}
 </svg><i/></div>
}
const pad=n=>String(Math.floor(n)).padStart(2,'0')
const time=n=>(n>=86400?Math.floor(n/86400)+'d ':'')+[n/3600%24,n/60%60,n%60].map(pad).join(':')
const range=n=>n>=1000000?(n/1e6).toFixed(2)+'M':Math.round(n).toLocaleString('en-US')
function MapPlot({g}){
 const near=g.i<5,a=near?g.i===3?g.p*2*Math.PI:0:0,v=plot(g.track)
 return <div className="cmdMap">
 <svg viewBox="-94 -67 188 134" aria-label={near?'Earth parking orbit':'Earth and Mars transfer'}>
 {near?<><circle r="33" fill="#345873"/><ellipse rx="76" ry="45" stroke="#8cbbd4" fill="none"/><circle cx={76*Math.cos(a)} cy={45*Math.sin(a)} r="4" fill="white"/><text y="3" textAnchor="middle">Earth</text></>:<>
 <circle r="6" fill="#ffd28c"/><circle r="39" fill="none" stroke="#566072"/><circle r="59.4" fill="none" stroke="#566072"/>
 <path d="M39 0A49.2 48.15 0 0 0 -59.4 0" fill="none" stroke="#ffd591" strokeDasharray="3 2"/>
 <circle cx={v.mx*39} cy={-v.mz*39} r="4" fill="#ff965e"/><circle cx={v.ex*39} cy={-v.ez*39} r="4" fill="#77c8ff"/>
 <circle cx={v.x*39} cy={-v.z*39} r="2.8" fill="#fff"/>
 </>}
 </svg><small>{near?'PARKING ORBIT  /  220 KM':'EARTH ↔ SHIP  /  '+(v.delay/60).toFixed(1)+' MIN'}</small>
 </div>
}
export function Panel({game:g,exit,launch}){
 const [d,options]=useDisplay('command')
 const {i,p,view,count,assist,paused,fail}=g
 const landed=i===11,ready=p>=1&&!count&&!landed,cur=plan[i],next=plan[i+1],target=requirements(g),transfer=i>=5&&i<=7,final=i>=10
 const act=k=>()=>g.act(k)
 const btn=(key,txt,ic)=><button key={key} onClick={act(key)} aria-label={txt} title={txt+' · '+key.toUpperCase()}>{ic}</button>
 const field=(label,val,unit)=><div><small>{label}</small><b>{val} <em>{unit}</em></b>{unit==='%'&&<div className="cmdMeter" aria-hidden="true" data-low={label==='Reserve'&&val<15}><i style={{transform:'scaleX('+Math.min(1,Math.max(0,val/100))+')'}}/></div>}</div>
 const message=landed?"Surface contact confirmed. Select Sol 47 to start a separate survival mission.":g.course>24?'Deviation rising. Press G to stabilise or match the target settings.':i===10&&g.vy<-3&&g.alt<.012?'Brake now. Press G to engage landing assist.':g.warning||(!i?'Space confirms orders. Press C for the cockpit. Drag to look around or press R to face forward.':ready?next[3]:cur[3])
 const slider=(label,k,lo,hi,num)=> <label>{label}<input type="range" aria-label={label} min={lo} max={hi} value={num} onChange={e=>{g[k]=+e.target.value-(k==='trim'?target.thrust:0)}}/><span>{Math.round(num)}{k==='trim'?'%':'°'}</span></label>
 if(g.menu==='stages')return <div className="cmd cmdPlan"><section role="dialog" aria-label="Mars Commander flight plan">
 <div className="planHead"><div><small>MARS COMMANDER　 /　 EARTH TO MARS</small><h2>Flight plan</h2></div>
 <button onClick={g.closeStages}>{i||count?'Back to flight':'View pad'}</button><button onClick={exit}>Exit</button></div>
 <TransferLine stage={i}/><div className="planStart"><button onClick={()=>g.selectStage(0)}><Rocket/>01　Launch complex · Start full mission</button>
 {g.saved&&<button onClick={g.resume}>Resume {pad(g.saved.i+1)} · {plan[g.saved.i][1]}</button>}</div>
 <p>Practice any stage without changing your save. Press Space or tap the next order when ready.</p>
 <div className="stageList">{plan.slice(1,-1).map(([id,title,order],n)=><button key={id} aria-current={i===n+1?'step':undefined} onClick={()=>g.selectStage(n+1)}>
 <small>{pad(n+2)}</small><i aria-hidden="true">{React.createElement(stageIcons[n])}</i><span><b>{title}</b><em>{order}</em></span><ArrowRight/></button>)}</div>
 <p>Destination　 /　 Jezero Crater, Mars</p>
 </section></div>
 if(g.hidden&&!fail&&!paused)return <div className="cmd"><button className="cmdReturn" onClick={act('h')}>Show instruments · H</button></div>
 return <div className={'cmd '+(view===1?'cmdCab ':'')+(!assist?'cmdHand':'')}>
 <div className="cmdTop"><div><small>{g.training?'PRACTICE':'M–01'}　/　MARS COMMANDER</small><strong>{count?'T − '+pad(Math.ceil(count)):i?'T + '+time(g.met):'Preflight'}</strong></div>
 <div className="cmdTools"><button onClick={g.showStages}>Stages</button>{btn('m',g.muted?'Enable audio':'Mute audio',g.muted?<VolumeX/>:<Volume2/>)}
 {btn('h','Hide instruments',<EyeOff/>)}{btn('c','Switch camera',<><Focus/><span>{['Chase','Cockpit','Wide'][view]}</span></>)}
 {btn('p',paused?'Resume':'Pause',paused?<Play/>:<Pause/>)}<button aria-label="Exit" onClick={exit}><X/></button></div>
 </div>
 {g.caption&&d.tips&&!paused&&!fail&&<div className="radioCall"><b>{g.caption[0]}</b>{g.caption[1]}</div>}
 <div hidden={!d.task} key={cur[0]} className="cmdCard">
 <small><Radio/> FLIGHT DIRECTOR　/　{pad(Math.min(11,i+1))} OF 11</small>
 <div className="cmdTicks">{plan.slice(0,11).map((s,n)=><div key={n}><i style={{width:(n<i?100:n===i?p*100:0)+'%'}}/></div>)}</div>
 <h2>{count?'Countdown':cur[1]}</h2>
 <p className={g.course>24||g.warning?'cmdWarn':''}>{message}</p>
 {ready&&i>0&&<small className="cmdDone"><Check/> Manoeuvre complete</small>}
 {g.saved&&!i&&!count&&<button className="cmdSaved" onClick={g.resume}><RotateCcw/>Resume {plan[g.saved.i][1].toLowerCase()}</button>}
 </div>
 <div style={{display:d.stats?undefined:"none"}} className="cmdStats">
 {field(transfer?'Mars range':'Altitude',final?Math.round(g.alt*1000):range(g.alt),final?'m':'km')}
 {field(transfer&&i<7?'Solar speed':final?'Vertical speed':'Speed',final?(landed?0:g.vy).toFixed(1):g.speed.toFixed(2),final?'m/s':'km/s')}
 {field('Reserve',Math.max(0,Math.round(g.fuel)),'%')}
 {final?field('Target offset',g.x.toFixed(1),'m'):field('Pitch',Math.round(g.pitch),'°')}
 {field('Thrust',Math.round(g.throttle*100),'%')}
 {final&&field('Drift',g.vx.toFixed(1),'m/s')}
 </div>
 {d.map&&i>=3&&i<=6&&<MapPlot g={g}/>}
 {count>0&&<div className="cmdCount">{Math.ceil(count)}</div>}
 {!landed&&<div className="cmdOrders">
 {!assist&&<div className="cmdTrim"><small>{i===10?'W / S THRUST　 A / D STEER':'TARGET　'+target.thrust+'%　 /　'+Math.round(target.pitch)+'°'}</small>
 {slider('Thrust','trim',0,100,Math.min(100,Math.max(0,target.thrust+g.trim)))}{slider('Steer','offset',-30,30,g.offset)}
 </div>}
 <div className="cmdActions">
 <button onClick={act('g')} className={assist?'guided':''} title="Toggle flight assist · G"><Orbit/>{assist?'Assist on':'Manual'}</button>
 {ready?<button data-order="" className="cmdPrimary" onClick={act(' ')}>{i?next[2]:cur[2]}<ArrowRight/></button>:count?<button className="cmdPrimary" onClick={()=>g.count=0}>Hold launch</button>:<button onClick={act('f')} className="cmdBurn"><i style={{width:100*p+'%'}}/>{Math.floor(100*p)}%　 ·　{g.warp}× speed</button>}
 </div>
 <div style={{display:d.tips?undefined:"none"}} className="cmdHint">{assist?'Space confirm　 G manual':'W / S thrust　 A / D steer　 G assist'}　 C camera　 P pause</div>
 </div>}
 {(fail||paused||landed)&&<div className={landed&&!paused?"cmdDialog onMars":"cmdDialog"}><small>{fail?'FLIGHT SAFETY':paused?'MISSION HOLD':'JEZERO CRATER　 /　 MARS'}</small>
 <h2>{fail?'Flight aborted':paused?'Flight paused':'Touchdown'}</h2>
 <p>{fail|| (paused?'Space confirms the next order. Drag to look around and scroll to zoom. In manual mode use W / S to change thrust and A / D to steer relative to the planned flight. G restores guidance.':'Landed at '+g.touch?.toFixed(2)+' m/s after '+Math.floor(g.met/86400)+' days. '+Math.round(g.fuel)+'% reserve remaining.')}</p>
 {paused&&<p>Fictional crewed mission with compressed time, a planned ascent and simplified flight physics. Regular flights save at each stage. Practice keeps your last flight intact.</p>}
 {paused&&options(['stats','tips','task','map'])}
 {paused&&<label className="cmdPractice">Practice a stage<select aria-label="Practice a stage" value="" onChange={e=>g.practice(+e.target.value)}><option value="" disabled>Choose stage…</option>{plan.slice(1,-1).map((s,i)=><option key={s[0]} value={i+1}>{s[1]}</option>)}</select></label>}
 <div><button onClick={g.showStages}>Stages</button>{fail?<button className="cmdPrimary" onClick={g.retry}>Retry stage</button>:paused?<button className="cmdPrimary" onClick={act('p')}>Continue</button>:<button className="cmdPrimary" onClick={()=>launch('sol')}>Play Sol 47</button>}
 {landed&&<button onClick={()=>launch('roam')}>Free roam</button>}<button onClick={g.restart}>Restart flight</button><button onClick={exit}>Exit</button></div></div>}
 </div>
}
