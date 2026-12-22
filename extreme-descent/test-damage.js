// Node regression test for shell, wheel and replay state. Run via node test-damage.js.
import {cars,createCar} from './cars.js';
import {equip} from './doors.js';
import {Damage} from './damage.js';
import * as T from 'three';
import assert from 'node:assert/strict';

for (const [i,spec] of cars.entries()) {
  const scene=new T.Scene(), car=equip(createCar(i),spec,i);
  scene.add(car.root);
  const d=new Damage(scene,car,spec,{ground:()=>0});
  const paint=car.root.children.find(o=>o.isMesh&&o.material.name==='Paint').geometry.attributes.position;
  const original=paint.array.slice();
  if(i===33||i===47)assert(d.panels.some(p=>p.hinge==='hood'&&p.name==='Alloy')); // contrasting Rolls-Royce bonnets
  else assert(d.coated.some(o=>o.parent.name==='hood'));
  assert(d.coated.some(o=>o.parent.name==='fl'));
  for(const o of d.coated)assert(o.geometry.attributes.intact);
  d.update(.1,0);
  const v=new T.Vector3(0,0,-26);
  d.hit(2,0,.4,-spec.length*.45,v);
  assert.equal(d.body,0);
  d.hit(32,-spec.track*.46,spec.radius,-spec.wheelbase*.53,v);
  assert(d.wheels[0]>d.wheels[1]&&d.zones.left>d.zones.right&&d.rackBias>0);
  d.hit(32,0,spec.height*.61,-spec.length*.41,v);
  assert(d.zones.front>d.zones.rear&&d.zones.glass>0);
  const crushedZones={...d.zones};
  assert(d.body>0&&d.wheels[0]>.97&&d.crack.visible);
  assert(!car.wheels[0].visible);
  assert(paint.array.every(Number.isFinite));
  assert.notDeepEqual(paint.array,original);
  const crushed=paint.array.slice();
  for(let j=0;j<300;j++)d.update(1/120,10);
  assert.equal(d.shards.count,0);
  d.seek(0);
  assert.deepEqual(paint.array,original);
  assert(!d.crack.visible&&car.wheels[0].visible);
  assert.equal(d.rackBias,0);
  assert(Object.values(d.zones).every(x=>x===0));
  d.seek(.4);
  assert.deepEqual(d.zones,crushedZones);
  assert.deepEqual(paint.array,crushed);
  assert(!car.wheels[0].visible);
  d.seek(d.time);
  d.repair();
  assert.deepEqual(paint.array,original);
  assert(car.wheels.every(w=>w.visible));
  assert.equal(d.rackBias,0);
  assert(Object.values(d.zones).every(x=>x===0));
  d.hit(10,spec.width*.45,.48*spec.height,0,v);
  const light=d.zones.right;
  assert(light>d.zones.front&&light>d.zones.left);
  d.repair();
  d.hit(25,spec.width*.45,.48*spec.height,0,v);
  assert(d.zones.right>light&&d.zones.left===0);
  // A direct impact on an engine end should damage the drivetrain more than
  // the same impact at the opposite end. Exercise both front and rear layouts.
  if(i>=38){
    d.repair();
    d.hit(20,0,spec.height*.38,-spec.length*.47,v);
    const frontEngineDamage=d.engine;
    d.repair();
    d.hit(20,0,spec.height*.38,spec.length*.47,v);
    const rearEngineDamage=d.engine;
    assert([38,45,46].includes(i)?rearEngineDamage>frontEngineDamage:frontEngineDamage>rearEngineDamage);
    d.repair();
  }
  d.repair();
  for(const o of d.coated)assert.deepEqual(o.geometry.attributes.position.array,o.geometry.attributes.intact.array);
  d.dispose();
  for(const o of d.coated)assert(!o.geometry.attributes.intact);
  assert.equal(scene.children.length,1);
  console.log('Passed',spec.name);
}
