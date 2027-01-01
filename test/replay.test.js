import test from 'node:test'
import assert from 'node:assert/strict'
import {press,tick,start,routeById,restore} from '../src/engine.js'
import {cones,yard,layout} from '../src/lot.js'
import {advanced,lessons} from '../src/lessons.js'
import {replay} from '../scripts/drives.mjs'

function passed(s){
  assert.deepEqual(s.errors,[])
  assert.equal(s.done,true)
  assert.equal(s.passed,true)
  assert.deepEqual(s.checks,[true,true,true])
}
function fault(s,id){
  assert.ok(s.errors.some(e=>e.id===id),'Expected '+id+' but got '+s.errors.map(e=>e.id))
  assert.equal(s.passed,false)
}
function run(s,keys,seconds){
  for(const key of keys)press(s,key)
  const inputs=Object.fromEntries(keys.map(k=>[k,true]))
  for(let i=0;i<100*seconds;i++)tick(s,inputs,.01,true)
}

for(const m of advanced){
  test('Advanced drive, safe route, '+m.id,()=>passed(replay(m.id).s))
}
for(const m of [...lessons,...advanced]){
  test('City drive without steering assistance, '+m.id,()=>{
    const {s}=replay(m.id,false)
    passed(s)
    if(m.turn){
      assert.ok(Math.abs(s.car.h-m.turn*Math.PI/2)<.02)
      assert.ok(Math.abs(s.car.z-m.z-2.25*m.turn)<.2)
    }
  })
}
for(const [id,error] of Object.entries({
  flashred:'stop',flashyellow:'caution',blackout:'stop',pedgreen:'yield',
  night:'beams',fog:'beams',brakes:'collision'
})){
  test('Advanced drive, missed '+error+' on '+id,()=>{
    const s=replay(id,true,{roll:!['night','fog'].includes(id),noLights:true}).s
    fault(s,error)
    if(id==='brakes')fault(s,'tail')
  })
}
test('Flashing yellow allows a cautious crossing without stopping',()=>{
  const s=replay('flashyellow',true,{roll:true,speed:11}).s
  passed(s)
  assert.equal(s.stopped,false)
})
test('An early stop does not leave the lead car parked forever',()=>{
  const s=replay('brakes',true,{early:true}).s
  passed(s)
  assert.ok(s.time<32)
})
test('Cycling high beams in fog is distinct from using low beams',()=>{
  const s=start(routeById('fog'))
  run(s,['lights'],.1)
  assert.equal(s.lamps,'low')
  run(s,['lights','forward'],1)
  assert.equal(s.lamps,'high')
  fault(s,'beams')
  assert.match(s.errors[0].title,/low beams/)
})
test('Green turn stays blocked until the pedestrian clears the whole right half',()=>{
  const s=start(routeById('pedgreen'))
  run(s,['signalR','forward'],3.8)
  run(s,['brake'],2)
  assert.equal(s.light,2)
  assert.ok(s.person>0)
  assert.equal(s.busy,true)
  run(s,['brake'],3)
  assert.ok(s.person<0)
  assert.equal(s.busy,false)
})
test('The parallel bay measures 22 × 10 feet and all cones clear the curb',()=>{
  const {box:[,,width,length]}=layout('parallel')
  assert.equal(length,22*.3048)
  assert.equal(width,10*.3048)
  for(const m of yard){
    for(const [x] of cones(m.id))assert.ok(x+.2<layout(m.id).curb)
  }
})
for(const m of yard){
  test('Lot drill with direct steering, '+m.id,()=>passed(replay(m.id,false).s))
  test('Lot drill with different reaction times, '+m.id,()=>{
    for(const delay of [0,.22,.5,.6,.8,1]){
      const s=replay(m.id,true,{delay}).s
      passed(s)
      if(m.id==='back')assert.ok(s.lot.feet>=49&&s.lot.feet<=53)
      if(m.id==='parallel')assert.ok(s.lot.gap<18&&Math.abs(s.car.z)<.6)
    }
  })
  test('Missing a rear check gives a result instead of stranding the learner, '+m.id,()=>{
    const s=replay(m.id,true,{noLook:true}).s
    fault(s,'look')
    assert.equal(s.done,true)
  })
  if(m.id!=='back')test('Missing a signal is graded on '+m.id,()=>{
    const s=replay(m.id,true,{noSignal:true}).s
    fault(s,'signal')
    assert.equal(s.done,true)
  })
}
test('Shifting while rolling is caught even when a tick happens to cross zero',()=>{
  const s=start(routeById('back'))
  run(s,['rear','backward'],2)
  run(s,['rear','forward'],1)
  fault(s,'shift')
})
test('A parked car must be less than 18 inches from the curb at both ends',()=>{
  const s=start(routeById('parallel'))
  s.lot.reversed=true
  s.lot.looked=true
  s.car.z=0
  s.car.x=layout('parallel').curb-1-18*.0254
  run(s,['signalR'],.01)
  assert.equal(s.done,false)
  s.car.x+=.02
  s.car.h=.055
  run(s,[],.01)
  assert.equal(s.done,false)
  s.car.h=0
  run(s,[],.01)
  passed(s)
})
test('Restore replaces outdated instructions and ignores a finished or broken drive',()=>{
  const s=start(routeById('back'))
  run(s,['rear','backward'],2)
  const snapshot=JSON.parse(JSON.stringify(s))
  snapshot.m.title='Old title'
  assert.deepEqual(restore(snapshot),s)
  assert.equal(restore({...snapshot,done:true}),undefined)
  assert.equal(restore({...snapshot,impact:true}),undefined)
  assert.equal(restore({...snapshot,traffic:[] ,checks:null}),undefined)
  assert.equal(restore({...snapshot,car:{x:0,z:0}}),undefined)
})

test('A single steering tap works at the back of the valid stop window',()=>{
  const s=start(routeById('right'))
  s.car.z=11.41+4.5
  run(s,['signalR','brake'],1)
  assert.ok(s.stopped)
  run(s,['right'],.01)
  assert.ok(s.beginTurn)
  for(let i=0;i<1200&&!s.done;i++)run(s,s.car.speed<5?['forward']:[],.01)
  passed(s)
})
test('Backing away from the stop bar requires a new stop',()=>{
  const s=start(routeById('intro'))
  s.car.z=s.m.z+13
  run(s,['forward','brake'],1)
  assert.ok(s.stopped)
  run(s,['backward'],2)
  assert.equal(s.stopped,false)
  run(s,['forward'],4)
  fault(s,'stop')
})
test('A snapshot with no lot state or invalid mock stage cannot be resumed',()=>{
  const s=start(routeById('back'))
  assert.equal(restore({...s,lot:null}),undefined)
  assert.equal(restore({...s,run:{ids:['back'],index:2}}),undefined)
})

for(const [variant,arrival] of ['tie from the right','earlier driver on the left','later driver on the right'].entries()){
  test('All-way stop, '+arrival,()=>{
    const s=start(routeById('tie'),variant)
    assert.equal(s.variant,variant)
    assert.equal(Math.sign(s.traffic[0].x-s.m.x),variant===1?-1:1)
    run(s,['forward'],3.45)
    run(s,[],.88)
    run(s,['brake'],2)
    assert.equal(s.stopped,true)
    assert.equal(s.busy,variant!==2)
    assert.match(s.status,[/Tie/,/Blue stopped first/,/You stopped first/][variant])
    assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s)
    run(s,['brake'],6)
    assert.equal(s.busy,false)
    assert.equal(s.traffic[0].brake,variant===2)
    passed(replay('tie',false,{variant}).s)
    fault(replay('tie',true,{variant,roll:true}).s,'stop')
    const immediate=replay('tie',true,{variant,cutsIn:true}).s
    if(variant===2)passed(immediate)
    else {
      fault(immediate,'yield')
      assert.match(immediate.errors[0].reason,variant===1?/left/:/right/)
    }
  })
}

test('Looking back in the lot gives the next cue before moving',()=>{
  const s=start(routeById('back'))
  run(s,['rear'],.25)
  assert.match(s.status,/B +Back straight/)
  assert.equal(s.car.z,0)
})
for(const assist of [true,false]){
  test('Connector carpool uses two openings, assist '+assist,()=>{
    const s=replay('hov',assist).s
    passed(s)
    assert.equal(s.road.lane,1)
    assert.ok(s.road.safe>4)
  })
  test('Solo driver reaches Spring Street without entering HOV, assist '+assist,()=>{
    const s=replay('solo',assist).s
    passed(s)
    assert.ok(s.road.exited)
  })
  test('A dashed opening does not admit a solo driver, assist '+assist,()=>{
    const s=replay('solo',assist,{shifts:[[210,'L'],[325,'R'],[500,'R'],[962,'R']]}).s
    fault(s,'hov-solo')
    assert.deepEqual(s.errors.map(e=>e.id),['hov-solo'])
  })
  test('HOV mistakes are graded separately, assist '+assist,()=>{
    fault(replay('hov',assist,{shifts:[[100,'L'],[700,'R']]}).s,'hov-line')
    fault(replay('hov',assist,{shifts:[[240,'L'],[520,'R']]}).s,'hov-line')
    fault(replay('hov',assist,{shifts:[]}).s,'hov-missed')
    fault(replay('hov',assist,{shifts:[[240,'L']]}).s,'hov-exit')
    fault(replay('hov',assist,{noLook:true}).s,'scan-0')
    fault(replay('hov',assist,{noSignal:true}).s,'signal-0')
  })
}
test('An assisted crossing must finish before the dashed line ends',()=>{
  const s=replay('hov',true,{shifts:[[357,'L'],[700,'R']]}).s
  fault(s,'hov-line')
  assert.ok(s.done)
})
