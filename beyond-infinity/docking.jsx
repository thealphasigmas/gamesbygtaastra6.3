import React from 'react'
export function Panel({game:d,exit}){
 const hold=(key,word)=><button onPointerDown={e=>{d.auto=false;d.keys[key]=true;e.currentTarget.setPointerCapture(e.pointerId)}} onLostPointerCapture={()=>d.keys[key]=false}>{word}</button>
 return <div className="dockHud">
 <div className="dockName">ORBITAL TRAINING <h2>Final approach</h2><span>Align within 20 cm · Contact below 0.24 m/s</span></div>
 <button className="dockExit" onClick={exit}>Exit flight</button>
 <div className="dockCross">＋</div>
 <div className="dockRead"><span>Range <b>{d.range.toFixed(2)} m</b></span><span>Closing <b>{d.speed.toFixed(2)} m/s</b></span><span>Offset <b>{Math.hypot(d.x,d.y).toFixed(2)} m</b></span><span>Fuel <b>{Math.ceil(d.fuel)}%</b></span></div>
 <div className="dockPad">{hold('a','A ←')}{hold('w','W ↑')}{hold('s','S ↓')}{hold('d','D →')}{hold('q','Q Close')}{hold('e','E Back')}{hold(' ','Space · Brake')}<button onClick={()=>d.auto=!d.auto} className={d.auto?'on':''}>{d.auto?'Auto on':'Auto dock'}</button><button onClick={d.reset}>Reset</button></div>
 {d.outcome&&<div className="dockEnd"><h2>{d.outcome}</h2><p>{d.time.toFixed(1)} s　·　{Math.ceil(d.fuel)}% fuel left</p><button onClick={d.reset}>Try again</button><button onClick={exit}>Flight deck</button></div>}
 </div>
}
