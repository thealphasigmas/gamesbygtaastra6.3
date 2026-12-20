import {test} from 'node:test'
import assert from 'node:assert/strict'
import {enterDesk,transmit,receive,launchSample,completeReturn} from './earthLink.js'
import {credits,restore} from './field.js'
import {expedition,fill} from './roamLogic.js'
import {olympus} from './olympus.js'
test('cabin terminal reports, releases aid, and credits a sample once across saves',()=>{
 const memory=new Map()
 globalThis.localStorage={setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)}
 try{
 const g=expedition();fill(g,2);enterDesk(g);assert.ok(g.inside)
 g.charge=10;g.oxygen=20;transmit(g,'Aid','aid',100);receive(g,101);assert.equal(g.charge,10)
 receive(g,3000);assert.equal(g.charge,100);assert.equal(g.oxygen,g.capacity)
 transmit(g,'Olympus Mons','message',4000);receive(g,8000);assert.match(g.mail.at(-1)[1],/breccia/)
 launchSample(g,1);assert.ok(!g.package)
 g.cargo=[6];launchSample(g,6);assert.equal(g.menu,'returnFlight')
 completeReturn(g);assert.equal(credits(g),2)
 const fresh=expedition();restore(fresh);assert.equal(credits(fresh),2)
 fresh.inside=true;launchSample(fresh,6);assert.ok(!fresh.package)
 }finally{delete globalThis.localStorage}
})
test('Olympus rim rises over 55 game metres while Ares remains flat',()=>{
 assert.ok(olympus(106,-197)>55)
 assert.equal(olympus(3,0),0)
})
