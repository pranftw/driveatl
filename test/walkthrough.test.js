import test from 'node:test'
import assert from 'node:assert/strict'
import {routeById,scoredRoutes,start,press,tick,restore} from '../src/engine.js'
import {cue} from '../src/walkthrough.js'
import {recordDrive} from '../src/storage.js'

const tour=routeById('tour')
function hold(s,key,seconds,rate=100){
  if(key)press(s,key)
  const keys=key?{[key]:true}:{}
  // The tour must guide the turn even for users who drive unassisted.
  for(let i=0;i<Math.round(rate*seconds);i++)tick(s,keys,1/rate,false)
}
function frozen(s,...keys){
  const before=structuredClone(s)
  for(const key of keys)hold(s,key,2)
  assert.deepEqual(s,before)
}
function stopped(rate=100){
  const s=start(tour)
  hold(s,'signalR',.1,rate)
  hold(s,'forward',8,rate)
  hold(s,'brake',2,rate)
  assert.equal(cue(s),'lookL')
  assert.ok(s.stopped&&s.distance>0&&s.distance<4.6)
  assert.equal(s.car.speed,0)
  return s
}

test('Wrong inputs leave the tour waiting and a second signal tap cannot cancel the first',()=>{
  const s=start(tour)
  assert.equal(cue(s),'signalR')
  assert.deepEqual(s.traffic,[])
  frozen(s,null,'forward','signalL','backward','lookL','right')
  hold(s,'signalR',.01)
  assert.equal(s.car.signal,1)
  assert.equal(cue(s),'forward')
  frozen(s,null,'signalR','signalL','brake')
})

test('Releasing either pedal pauses the approach and the brake cue blocks rolling past the line',()=>{
  const s=start(tour)
  hold(s,'signalR',.1)
  hold(s,'forward',1)
  assert.ok(s.car.speed>0)
  frozen(s,null,'left','backward')
  hold(s,'forward',8)
  assert.equal(cue(s),'brake')
  assert.ok(s.distance>0&&s.distance<=4.25&&s.car.speed>0)
  assert.deepEqual(s.checks,[true,false,false])
  frozen(s,'forward','right',null)
  hold(s,'brake',.2)
  assert.ok(s.car.speed>0)
  frozen(s,null,'forward')
  hold(s,'brake',2)
  assert.equal(s.stopped,true)
  assert.equal(s.car.speed,0)
  assert.ok(s.distance>0)
  assert.deepEqual(s.checks,[true,true,false])
  frozen(s,null,'lookR','forward','right')
})

test('A glance continues after release and survives a session restore without moving the car',()=>{
  const s=stopped()
  hold(s,'lookL',.01)
  hold(s,null,.3)
  assert.equal(s.glance,'lookL')
  const snapshot=JSON.parse(JSON.stringify(s))
  const restored=restore(snapshot)
  assert.deepEqual(restored,s)
  hold(restored,null,.5)
  assert.equal(restored.glance,null)
  assert.equal(cue(restored),'lookR')
  assert.deepEqual(restored.car,s.car)
  for(const stage of [-1,1.5,8,undefined])assert.equal(restore({...snapshot,stage}),undefined)
})

for(const rate of [60,100,120]){
  test('Left, right, left and a right turn finish in the curb lane without scoring at '+rate+' Hz',()=>{
    const s=stopped(rate)
    const car=structuredClone(s.car)
    for(const key of ['lookL','lookR','lookL']){
      assert.equal(cue(s),key)
      hold(s,key,1/rate,rate)
      assert.equal(s.glance,key)
      hold(s,null,1,rate)
      assert.equal(s.glance,null)
      assert.deepEqual(s.car,car)
    }
    assert.equal(cue(s),'right')
    frozen(s,'left','forward')
    hold(s,'right',1/rate,rate)
    assert.equal(cue(s),'forward')
    assert.equal(s.beginTurn,true)
    frozen(s,null,'right')
    hold(s,'forward',8,rate)
    assert.equal(s.done,true)
    assert.equal(s.passed,true)
    assert.deepEqual(s.checks,[true,true,true])
    assert.deepEqual(s.errors,[])
    assert.ok(Math.abs(s.car.h-Math.PI/2)<.01)
    assert.ok(Math.abs(s.car.z-tour.z-2.25)<.1)
    assert.equal(s.car.signal,0)
    assert.equal(restore(s),undefined)
    assert.ok(!scoredRoutes.includes(tour))
    const progress={wins:{},manual:{},tries:{},history:[]}
    const before=structuredClone(progress)
    recordDrive(progress,s)
    assert.deepEqual(progress,before)
  })
}

test('The first drive saves progress but protects unreadable saves and newer changes in other tabs',async t=>{
  const {loadProgress,saveProgress}=await import('../src/storage.js')
  let raw='{invalid'
  const before=globalThis.localStorage
  globalThis.localStorage={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  t.after(()=>{if(before===undefined)delete globalThis.localStorage;else globalThis.localStorage=before})
  assert.equal(saveProgress(loadProgress()),false)
  assert.equal(raw,'{invalid')
  raw=null
  const first=loadProgress(),second=loadProgress()
  first.tutorial=true
  assert.equal(saveProgress(first),true)
  assert.equal(saveProgress(second),false)
  assert.equal(loadProgress().tutorial,true)
})
