import test from 'node:test'
import assert from 'node:assert/strict'
import {routes,start,action,tick,ready} from './frontierLogic.js'
routes.forEach(([name],id)=>test('Guided flight · '+name,()=>{
 const g=start(id)
 action(g,'g')
 for(let i=0;i<4;i++){
 assert.equal(g.step,i)
 action(g,'e')
 assert.equal(g.step,i)
 for(let j=0;j<500&&!ready(g);j++)tick(g,.04)
 assert.ok(ready(g));action(g,'e')
 if(i===2){
 assert.equal(g.diagnostic,true)
 const t=g.t;tick(g,.2);assert.equal(g.t,t)
 action(g,String(2-g.order))
 assert.equal(g.wrong,true)
 action(g,String(1+g.order))
 assert.equal(g.diagnostic,false)
 }
 }
 assert.equal(g.ended,'complete')
}))
test('Hold, override, pause and depletion',()=>{
 const g=start(0)
 action(g,'g');action(g,'d');tick(g,.04)
 assert.equal(g.guided,false);assert.ok(g.x>0)
 action(g,'p');tick(g,.04);assert.equal(g.t,.04)
 action(g,'p');g.charge=.001;tick(g,.04);assert.equal(g.ended,'depleted')
})
