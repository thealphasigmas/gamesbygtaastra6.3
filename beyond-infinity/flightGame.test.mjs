import {mission,advance,act} from './flightGame.js'
import test from 'node:test'
import assert from 'node:assert/strict'
for(const id of ['orbit','entry','home']){
 test(id+' trim, phase controls and safe arrival',()=>{
 const g=mission(id);act(g)
 for(let i=0;i<7000&&!g.result;i++){
 const err=g.target-g.x-g.rate*.09
 g.keys={left:err<-.025,right:err>.025}
 advance(g,.02)
 if(id==='orbit'&&g.charge>=60||id==='entry'&&(g.stage===0&&g.speed<445||g.stage===1&&g.height<540)||id==='home'&&(g.stage===0&&g.height>185000||g.stage===1&&g.range<4||g.stage===2&&Math.abs(err)<.05))act(g)
 }
 assert.ok(g.won,g.result+' '+g.speed+' '+g.height)
 })
 test(id+' paused and missed window',()=>{
 const g=mission(id);act(g);g.paused=true;advance(g,1);assert.equal(g.time,0)
 g.paused=false
 for(let i=0;i<3000;i++)advance(g,.02)
 assert.ok(g.result&&!g.won)
 })
}
