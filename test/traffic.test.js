import test from 'node:test'
import assert from 'node:assert/strict'
import {start, press, tick} from '../src/engine.js'
import {free, mph} from '../src/lessons.js'
import {freeLight} from '../src/roads.js'

function drive(){
  const s=start(free)
  press(s,'forward')
  return s
}

function checkSpacing(traffic){
  for(let i=0;i<traffic.length;i++)for(let j=0;j<i;j++){
    const a=traffic[i],b=traffic[j]
    const dx=Math.abs(a.x-b.x),dz=Math.abs(a.z-b.z)
    assert.ok(dx>=3.2||dz>=3.2,'Cars '+i+' and '+j+' overlap')
  }
}

test('Cross traffic flows after a long learner pause. The driver behind waits, then follows.',()=>{
  const s=drive(),dt=1/60
  assert.equal(s.traffic.length,12)
  const stats=s.traffic.map(()=>({travel:0,wait:0,longest:0}))
  for(let frame=0;frame<120/dt;frame++){
    tick(s,s.distance<4?{brake:true}:{forward:s.car.speed*mph<13},dt,true)
    checkSpacing(s.traffic)
    for(const [i,t] of s.traffic.entries()){
      const stat=stats[i]
      stat.travel+=t.v*dt
      stat.wait=t.v<.1?stat.wait+dt:0
      stat.longest=Math.max(stat.longest,stat.wait)
    }
  }
  assert.ok(s.stopped&&!s.impact)
  const follower=s.traffic.findIndex(t=>t.x===s.car.x&&t.fz===-1)
  for(const [i,{travel,longest}] of stats.entries()){
    if(i===follower)continue
    assert.ok(travel>400&&longest<20,'Stopped traffic at vehicle '+i)
  }
  const behind=s.traffic[follower],standstill=behind.z
  assert.ok(behind.brake&&behind.v<.01)
  assert.ok(behind.z-s.car.z>=5.94)
  for(let frame=0;frame<15/dt&&!s.freeCrossings;frame++){
    tick(s,s.busy?{brake:true}:{forward:s.car.speed*mph<13},dt,true)
    assert.ok(behind.z-s.car.z>=5.94)
  }
  assert.equal(s.freeCrossings,1)
  assert.ok(behind.z<standstill)
  for(let frame=0;frame<10/dt&&behind.z>=100;frame++){
    tick(s,{forward:s.car.speed*mph<13},dt,true)
    assert.ok(behind.z-s.car.z>=5.94)
  }
  assert.ok(behind.z<100)
  assert.deepEqual(s.errors,[])
})

test('Four simultaneous stops resolve safely without a cycle of drivers yielding forever',()=>{
  const s=drive(),dt=1/60
  s.traffic=s.traffic.slice(0,4)
  for(const t of s.traffic){
    const {fx,fz}=t
    t.x=100-12.04*fx-2.25*fz
    t.z=-12.04*fz+2.25*fx
    t.v=0
    t.target={x:100,z:0,fx,fz,light:false,stopAt:0}
  }
  for(let i=0;i<25/dt;i++){
    tick(s,{brake:true},dt,true)
    checkSpacing(s.traffic)
    if(i<1/dt)assert.ok(s.traffic.every(t=>t.brake&&t.v<.1))
  }
  assert.ok(s.traffic.every(t=>t.target?.x!==100||t.target?.z!==0))
})

for(const hz of [30,60,120]){
  test('Traffic brakes visibly, stops and respects lights at '+hz+' Hz',()=>{
    const s=drive(),dt=1/hz
    let braking=0,stops=0,lights=0
    for(let i=0;i<60*hz;i++){
      const previous=s.traffic.map(t=>({speed:t.v,entered:t.target?.entered}))
      tick(s,{brake:true},dt,true)
      for(const [n,t] of s.traffic.entries()){
        const j=t.target
        if((previous[n].speed-t.v)*hz>1.2){
          braking++
          assert.ok(t.brake,'Brake lights must stay on during deceleration')
        }
        if(!j?.entered||previous[n].entered)continue
        if(j.light){
          lights++
          assert.notEqual(freeLight(s.time,j.fx===0),0)
        }else{
          stops++
          assert.ok(j.stopAt!==null&&s.time-j.stopAt>=.95)
        }
      }
    }
    assert.ok(braking>hz&&stops>=10&&lights>=10)
  })
}

test('Creeping at the stop line is not a full stop',()=>{
  const s=drive()
  s.car.z=112
  s.car.speed=.03
  tick(s,{},.01,true)
  assert.ok(s.car.speed>0&&!s.stopped)
  tick(s,{brake:true},.01,true)
  assert.ok(s.car.speed===0&&s.stopped)
})

test('Leaving a full stop into moving cross traffic fails before the collision',()=>{
  const s=drive()
  for(let i=0;i<60*15&&!s.stopped;i++)tick(s,s.distance<4?{brake:true}:{forward:s.car.speed*mph<13},1/60,true)
  assert.ok(s.stopped&&s.busy)
  for(let i=0;i<60*8&&!s.impact;i++)tick(s,{forward:s.car.speed*mph<13},1/60,true)
  assert.ok(s.impact)
  assert.deepEqual(s.errors.map(e=>e.id),['yield','collision'])
  assert.equal(s.car.speed,0)
})

test('A left signal does not grant priority at a busy all-way stop',()=>{
  const s=drive()
  press(s,'signalL')
  for(let i=0;i<60*15&&!s.stopped;i++)tick(s,s.distance<4?{brake:true}:{forward:s.car.speed*mph<13},1/60,true)
  // The approaching vehicle clears after the learner crosses the stop
  // bar but before the front wheels actually start turning.
  for(let i=0;i<144;i++)tick(s,{brake:true},1/60,true)
  assert.ok(s.stopped&&s.busy)
  for(let i=0;i<60*8&&!s.freeCrossings;i++)tick(s,{forward:s.car.speed*mph<13,left:true},1/60,true)
  assert.equal(s.freeCrossings,1)
  assert.deepEqual(s.errors.map(e=>e.id),['yield'])
})
