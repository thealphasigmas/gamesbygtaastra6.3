import test from 'node:test'
import assert from 'node:assert/strict'
import {init,order,tick,plot,begin,retry} from './commandLogic.js'
test('guided launch, orbit, solar transfer, landing',()=>{
 const g=init()
 for(let i=1;i<=10;i++){
 order(g)
 for(let j=0;j<2400&&(g.count||g.p<1)&&!g.fail;j++)tick(g,.02)
 assert.ok(!g.fail&&g.p>=1,JSON.stringify(g))
 }
 assert.equal(g.phase,'landed');assert.ok(g.fuel>0)
})
test('coast ellipse intercepts moving Mars',()=>{assert.ok(plot(0).range>5e7);assert.ok(plot(1).range<.01)})
test('manual drift, abort and retry',()=>{let g=init();begin(g,1);g.assist=false;g.keys.d=true;for(let j=0;j<500;j++)tick(g,.02);assert.ok(g.fail);retry(g);assert.ok(g.assist&&!g.fail&&g.fuel===100)})
import {saveStage,rehearse} from './commandLogic.js'
test('each confirmed phase saves, practice keeps the original flight intact',()=>{
 const g=init(),store={setItem(k,v){this[k]=v}}
 order(g)
 for(let i=1;i<=10;i++){
  if(i===1)for(let j=0;j<=250;j++)tick(g,.02)
  else order(g)
  saveStage(g,store,'progress')
  assert.equal(JSON.parse(store.progress).i,i)
  for(let j=0;j<2500&&g.p<1;j++)tick(g,.02)
 }
 for(let i=1;i<=10;i++){
  rehearse(g,i);saveStage(g,store,'progress')
  assert.equal(JSON.parse(store.progress).i,10)
  for(let j=0;j<2500&&g.p<1;j++)tick(g,.015)
  assert.ok(!g.fail&&g.p===1)
 }
})
test('manual landing without thrust crashes, retry restores approach',()=>{
 const g=init();rehearse(g,10);g.assist=false;g.trim=-85
 for(let i=0;i<400;i++)tick(g,.02)
 assert.ok(g.fail);retry(g);assert.ok(g.assist&&g.alt===.24&&g.vy===-52)
})
import {cue} from './flightRadio.js'
test('radio countdown is tied to flight clock, then liftoff, ascent and stage',()=>{
 const g=init();order(g)
 const log=[]
 for(let n=0;n<1000;n++){
 const id=cue(g);if(id!==log.at(-1))log.push(id);tick(g,.02)
 }
 order(g);log.push(cue(g))
 assert.deepEqual(log,['five','four','three','two','one','launch','climb','stage'])
})
