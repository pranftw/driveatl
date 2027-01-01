import test from 'node:test'
import assert from 'node:assert/strict'
import {start,press,tick,routeById,restore} from '../src/engine.js'
import {mph} from '../src/lessons.js'
import {yieldLine} from '../src/roads.js'
import {replay} from '../scripts/drives.mjs'

const dt=.01
const throttle=s=>({forward:s.car.speed*mph<12})
function atLine(id,variant){
  const s=start(routeById(id),variant)
  press(s,'forward')
  for(let i=0;i<20/dt&&!s.stopped;i++)tick(s,s.distance<4?{brake:true}:throttle(s),dt,true)
  assert.ok(s.stopped&&!s.crossed&&!s.errors.length)
  return s
}
function finish(s){
  for(let i=0;i<15/dt&&!s.done&&!s.impact;i++)tick(s,throttle(s),dt,true)
  assert.ok(s.done&&s.passed)
  assert.deepEqual(s.errors,[])
}

for(const [variant,expected] of [[0,[0]],[1,[1,2,0]],[2,[2,0]]]){
  test('Four cars stop together, wait and take turns, variant '+variant,()=>{
    let s=atLine('four',variant)
    const {x,z}=s.m
    const gap=t=>Math.max(Math.abs(t.x-x),Math.abs(t.z-z))
    assert.equal(s.car.speed,0)
    assert.ok(s.busy)
    assert.equal(s.traffic.length,3)
    for(const t of s.traffic)assert.ok(Math.abs(gap(t)-gap(s.car))<.01)
    for(let i=0;i<1.5/dt;i++){
      tick(s,{brake:true,lookL:i<75,lookR:i>=75},dt,true)
      assert.ok(s.traffic.every(t=>t.brake&&t.v===0))
    }
    assert.equal(s.scans,0,'A glance before crossing traffic clears is too early')
    s=restore(JSON.parse(JSON.stringify(s)))
    assert.equal(s.variant,variant)
    const moved=[]
    for(let i=0;i<25/dt&&s.busy;i++){
      tick(s,{brake:true},dt,true)
      const inside=s.traffic.map((t,n)=>gap(t)<9?n:-1).filter(n=>n!==-1)
      assert.ok(inside.length<=1,'Only one car should pass through at a time')
      if(inside.length&&!moved.includes(inside[0]))moved.push(inside[0])
    }
    assert.deepEqual(moved,expected)
    assert.ok(!s.busy)
    assert.ok(s.traffic.every(t=>gap(t)>=9))
    tick(s,{brake:true,lookL:true,lookR:true},dt,true)
    assert.equal(s.scans,0)
    tick(s,{brake:true,lookL:true},dt,true)
    assert.equal(s.scans,1)
    tick(s,{brake:true,lookR:true},dt,true)
    assert.equal(s.scans,3)
    assert.deepEqual(s.checks,[true,true,false])
    finish(s)
  })

  for(const assist of [true,false]){
    test('Safe and unsafe decisions at four simultaneous stops, variant '+variant+', assist '+assist,()=>{
      const play=opts=>replay('four',assist,{variant,...opts}).s
      assert.ok(play().passed)
      for(const [key,fault] of [['roll','stop'],['cutsIn','yield'],['noLook','scan']]){
        const s=play({[key]:true})
        assert.ok(!s.passed)
        assert.deepEqual(s.errors.map(e=>e.id),[fault])
      }
    })
    test('Slow, stop if needed and recheck the gap, variant '+variant+', assist '+assist,()=>{
      const play=opts=>replay('gaps',assist,{variant,...opts}).s
      const normal=play()
      assert.ok(normal.passed)
      assert.equal(normal.stopped,variant!==1)
      const slow=play({roll:true,speed:6})
      assert.ok(slow.passed&&!slow.stopped,'No stop required after traffic clears')
      const fast=play({roll:true})
      assert.ok(!fast.passed&&fast.errors.some(e=>e.id==='yield-speed'))
      if(variant!==1){
        const early=play({cutsIn:true})
        assert.ok(!early.passed&&early.errors.some(e=>e.id==='yield'))
      }
    })
  }
}

test('A cautious stop behind the yield triangles also passes on a clear road',()=>{
  const s=atLine('gaps',1)
  assert.equal(s.traffic.length,0)
  assert.ok(s.car.z-s.m.z-2.21>=yieldLine)
  finish(s)
})

test('The second vehicle arrives from the opposite side and closes the apparent gap',()=>{
  const s=atLine('gaps',2)
  while(s.time<9&&!s.impact)tick(s,{brake:true},dt,true)
  const [first,second]=s.traffic
  assert.ok(first.x>s.m.x+8&&first.h>0)
  assert.ok(second.x>s.m.x&&second.h<0)
  assert.match(s.status,/second car/)
  assert.ok(s.busy)
  const resumed=restore(JSON.parse(JSON.stringify(s)))
  while(resumed.busy&&resumed.time<16&&!resumed.impact)tick(resumed,{brake:true},dt,true)
  assert.ok(resumed.traffic[1].x<resumed.m.x-8)
  finish(resumed)
})

test('Resume only known arrival patterns and valid rechecks',()=>{
  for(const id of ['tie','four','gaps']){
    const s=start(routeById(id))
    assert.equal(restore({...s,variant:9}),undefined)
    if(id==='four')assert.equal(restore({...s,scans:-1}),undefined)
  }
})
