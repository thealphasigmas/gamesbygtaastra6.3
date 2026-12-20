import React from 'react'
import {ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Navigation2,Car,Footprints,LocateFixed,X,RotateCcw,Orbit,Check,Volume2,VolumeX} from 'lucide-react'
import './lunar.css'

export function Panel({game:g,exit}){
 const t=g.target,near=Math.hypot(g.x-g.cart.x,g.z-g.cart.z)<=3.45
 const key=(k,Icon,name)=><button title={name} aria-label={name} className={g.keys[k]?'pressed':''} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);g.press(k)}} onLostPointerCapture={()=>g.keys[k]=false} onPointerUp={()=>g.keys[k]=false} onPointerCancel={()=>g.keys[k]=false}><Icon size={21}/></button>
 return <div className="evaHUD">
 <div className="evaName"><small>MOON　/　FIELD SIMULATION</small><strong>{g.riding?'Lunar buggy':'Lunar EVA'}</strong></div>
 <div className="evaExit"><button title="Suit audio" onClick={()=>g.muted=!g.muted}>{g.muted?<VolumeX/>:<Volume2/>}</button><button title="Restart traverse" onClick={()=>g.press('r')}><RotateCcw/></button><button onClick={exit}><X/> Exit</button></div>
 <div className="evaStatus"><span>O₂ <b>{Math.ceil(g.oxygen)}%</b></span><span><b>{Math.abs(g.speed).toFixed(1)}</b> m/s</span><span><b>{g.distance.toFixed(1)}</b> m</span></div>
 {t&&g.marker&&<div className="evaMark" style={{left:g.marker[0]+'%',top:g.marker[1]+'%'}}><span>{t.hint} · {t.distance.toFixed(1)} m</span><i/></div>}
 <div className="evaPad">{key('w',ArrowUp,'Forward')}{key('a',ArrowLeft,'Turn left')}{key('s',ArrowDown,'Reverse')}{key('d',ArrowRight,'Turn right')}</div>
 <div className="evaTask">
 {g.elapsed<g.limit&&<div className="evaNotice">{g.notice}</div>}
 {t?<><small>{g.navCart?'NAVIGATION':'TRAVERSE　0'+(g.step+1)+' / 03'}</small>
 <button className="evaFocus" onClick={()=>g.press('f')} title="Face waypoint"><Navigation2 style={{transform:'rotate('+g.angle+'deg)'}}/>{t.label}<b>{t.distance.toFixed(1)} m</b></button>
 <button className="evaAction" onClick={()=>g.press(t.ready?'e':'f')}>{t.ready?<Check/>:<LocateFixed/>}{t.ready?(g.riding?'Dismount first':t.label)+' · E':'Face waypoint · F'}</button></>:<div className="evaComplete"><Check/> Traverse complete</div>}
 <div className="evaHints">W/S move　 A/D turn　 Drag to look　 I/K tilt</div>
 </div>
 <div className="evaActions">
 <button onClick={()=>g.press('b')}>{g.riding?<Footprints/>:<Car/>}{g.riding?'Dismount':near?'Board buggy':g.navCart?'Track task':'Find buggy'} <kbd>B</kbd></button>
 <button onClick={()=>g.press(' ')}><Orbit/>{g.riding?'Brake':'Jump'} <kbd>Space</kbd></button>
 </div>
 {g.stopped&&<div className="evaEnd">Suit oxygen depleted<button onClick={()=>g.press('r')}>Restart traverse</button></div>}
 </div>
}
