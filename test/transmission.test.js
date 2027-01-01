import test from 'node:test'
import assert from 'node:assert/strict'
import {start,routeById,restore,press,tick} from '../src/engine.js'
import {drive} from '../src/vehicle.js'
import {gearControls,setGear} from '../src/transmission.js'

const car=(id='intro')=>start(routeById(id))
function run(s,keys,steps=100){
  for(let i=0;i<steps;i++)drive(s.car,gearControls(s,keys),.01,false)
}

test('All gear changes require a complete stop and all but Park require the brake',()=>{
  for(const from of 'PRND')for(const to of 'PRND'){
    if(from===to)continue
    const s=car()
    s.gear=from
    for(const speed of [-3,-.001,.001,6]){
      s.car.speed=speed
      assert.equal(setGear(s,to,true),false)
      assert.equal(s.gear,from)
      assert.equal(s.car.speed,speed)
      assert.match(s.message.title,/Stop/)
    }
    s.car.speed=0
    s.car.brake=true // Park's automatic hold is not a foot on the pedal.
    assert.equal(setGear(s,to,false),to==='P')
    if(to!=='P'){
      assert.equal(s.gear,from)
      assert.match(s.message.title,/brake/i)
      assert.equal(setGear(s,to,true),true)
    }
    assert.equal(s.gear,to)
    assert.equal(s.message,null)
  }
})

test('Park holds the car and Neutral coasts with no residual engine or cruise',()=>{
  for(const gear of ['P','N']){
    const s=car()
    assert.ok(setGear(s,gear,true))
    const keys=Object.freeze({forward:true,backward:true,cruise:true,rear:true,left:true})
    s.car.engine=1700
    s.cruise=50
    const out=gearControls(s,keys)
    assert.notEqual(out,keys)
    assert.ok(!out.forward&&!out.backward&&!out.cruise)
    assert.ok(out.rear&&out.left)
    assert.equal(s.cruise,0)
    assert.equal(s.car.engine,0)
    assert.equal(!!out.brake,gear==='P')
    run(s,keys)
    assert.equal(s.car.speed,0)
    if(gear==='N'){
      s.car.speed=3
      run(s,{forward:true})
      assert.ok(s.car.speed>0&&s.car.speed<3)
      run(s,{brake:true})
      assert.equal(s.car.speed,0)
    }
  }
})

test('Reverse maps the accelerator to backing and keeps braking, steering and rear checks',()=>{
  const s=car()
  assert.ok(setGear(s,'R',true))
  const k=gearControls(s,{forward:true,right:true,rear:true,cruise:true})
  assert.ok(k.backward&&!k.forward&&!k.cruise&&k.right&&k.rear)
  run(s,{forward:true})
  assert.ok(s.car.speed<0)
  assert.equal(setGear(s,'D',true),false)
  run(s,{brake:true})
  assert.equal(s.car.speed,0)
  assert.ok(setGear(s,'D',true))
  run(s,{forward:true})
  assert.ok(s.car.speed>0)
})

test('A held opposite pedal cannot drive through zero in either direction',()=>{
  for(const [startKey,opposite,sign] of [['forward','backward',1],['backward','forward',-1]]){
    const s=car()
    run(s,{[startKey]:true})
    assert.ok(sign*s.car.speed>0)
    run(s,{[opposite]:true,brake:true})
    assert.equal(s.car.speed,0)
    run(s,{[opposite]:true})
    assert.equal(s.car.speed,0)
    run(s,{},1)
    run(s,{[opposite]:true})
    assert.ok(sign*s.car.speed<0)
  }
})

test('Reverse is locked out on freeways and gear changes are locked out during the tour',()=>{
  const s=car('highway')
  assert.equal(setGear(s,'R',true),false)
  assert.match(s.message.title,/freeway/)
  run(s,{backward:true,cruise:true})
  assert.equal(s.car.speed,0)
  assert.equal(s.cruise,0)
  assert.deepEqual(s.errors.map(e=>e.id),['reverse'])
  const tour=car('tour')
  for(const gear of 'PRND')assert.equal(setGear(tour,gear,true),false)
  assert.match(tour.message.title,/walkthrough/)
})

test('Older saves default to Drive, retain the backing shortcut and reject unknown gears',()=>{
  const snapshot=JSON.parse(JSON.stringify(car()))
  delete snapshot.gear
  const s=restore(snapshot)
  assert.ok(s)
  const keys=Object.freeze({forward:true,left:true,cruise:true})
  assert.deepEqual(gearControls(s,keys),keys)
  assert.equal(setGear(s,'X',true),false)
  assert.equal(s.gear??'D','D')
  run(s,{backward:true})
  assert.ok(s.car.speed<0)
})

test('A saved Reverse selection survives a reload and keeps the accelerator mapped',()=>{
  const s=car()
  setGear(s,'R',true)
  const resumed=restore(JSON.parse(JSON.stringify(s)))
  assert.equal(resumed.gear,'R')
  run(resumed,{forward:true})
  assert.ok(resumed.car.speed<0)
})

test('The straight backing exercise can be completed with Reverse and the regular accelerator',()=>{
  const s=car('back')
  assert.ok(setGear(s,'R',true))
  press(s,'rear')
  press(s,'forward')
  for(let i=0;i<1500&&!s.done&&!s.impact;i++){
    const brake=s.lot.feet>=50
    tick(s,{forward:!brake,rear:true,brake},.01,true)
  }
  assert.ok(s.done&&s.passed&&s.lot.looked)
  assert.equal(s.car.speed,0)
  assert.deepEqual(s.errors,[])
})
