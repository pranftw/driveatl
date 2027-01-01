import test from 'node:test'
import assert from 'node:assert/strict'
import {chooseDestination, destinations, validateNavigation} from '../src/directions.js'
import {free, mph} from '../src/lessons.js'
import {start, press, tick, restore} from '../src/engine.js'
import {freeControl, grid} from '../src/roads.js'

const dt=1/60
const copy=s=>JSON.parse(JSON.stringify(s))
function trip(id){
  const s=start(free)
  assert.equal(chooseDestination(s,id),true)
  return s
}

// Drive using only the directions, signals, traffic and pedals. Keep all
// twelve cars moving around the learner throughout each complete trip.
function drive(s,until=v=>v.done,mode='normal'){
  if(!s.moving)press(s,'forward')
  for(let i=0;i<180/dt&&!until(s)&&!s.impact&&!s.done;i++){
    const {nav,car,approach:j,distance}=s
    const keys={forward:car.speed*mph<13}
    const turn=mode==='straight'?0:nav.turn
    if(j&&!s.crossed&&turn&&car.signal!==turn&&mode!=='no signal')press(s,turn===1?'signalR':'signalL')
    if(j&&!s.crossed&&distance<4&&!(mode==='roll'&&nav.path.length===1)){
      if(s.busy||(j.light?s.light!==2:!s.stopped)){
        keys.brake=true
        keys.forward=false
      }else if(turn)keys[turn===1?'right':'left']=true
    }
    tick(s,keys,dt,true)
  }
  assert.ok(until(s),JSON.stringify({time:s.time,status:s.status,nav:s.nav,errors:s.errors}))
}

test('The district offers every stop sign except the spawn junction',()=>{
  const stops=grid.flatMap(x=>grid.filter(z=>freeControl(x,z)==='stop'&&(x!==0||z!==100)).map(z=>[x,z]))
  assert.equal(destinations.length,7)
  assert.deepEqual(destinations.map(({x,z})=>[x,z]),stops)
  assert.equal(new Set(destinations.map(d=>d.id)).size,7)
  assert.equal(destinations.find(d=>d.x===100&&d.z===0).name,'Piedmont Ave & 10th St')
})

for(const d of destinations){
  test('Navigate in live traffic and stop at '+d.name,()=>{
    const s=trip(d.id),firstPath=s.nav.path
    const distance=s.nav.distance
    drive(s,v=>v.time>1)
    assert.equal(s.nav.path,firstPath,'Do not recompute between junctions')
    assert.ok(s.nav.distance<distance)
    drive(s)
    assert.ok(s.nav.arrived&&s.passed&&s.stopped&&!s.crossed)
    assert.deepEqual(s.errors,[])
    assert.equal(s.car.speed,0)
    assert.deepEqual(s.nav.path,[[d.x,d.z]])
    assert.equal(s.nav.reroutes,0)
    assert.equal(s.nav.remaining,0)
    assert.equal(s.nav.distance,0)
    assert.equal(s.nav.turn,0)
  })
}

test('Prefer fewer turns among shortest routes and refresh at each block',()=>{
  const s=trip('200,-100')
  assert.deepEqual(s.nav.path,[[0,100],[0,0],[0,-100],[100,-100],[200,-100]])
  assert.equal(s.nav.turn,0)
  assert.equal(s.nav.street,'Peachtree St')
  assert.equal(s.nav.remaining,s.distance+400)
  drive(s,v=>v.freeCrossings===2)
  assert.equal(s.nav.turn,1)
  assert.equal(s.nav.street,'14th St')
  assert.deepEqual(s.nav.path,[[0,-100],[100,-100],[200,-100]])
})

test('No U-turns or edge shortcuts from any grid heading, including a destination behind',()=>{
  for(const x of grid)for(const z of grid)for(const [fx,fz] of [[1,0],[-1,0],[0,-1],[0,1]]){
    const s=start(free)
    Object.assign(s.approach,{x,z,fx,fz})
    for(const goal of destinations){
      assert.ok(chooseDestination(s,goal.id))
      const {path}=s.nav
      assert.deepEqual(path[0],[x,z])
      assert.deepEqual(path.at(-1),[goal.x,goal.z])
      let dx=fx,dz=fz
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i]
        assert.ok(grid.includes(a)&&grid.includes(b))
        const nx=(a-path[i-1][0])/100,nz=(b-path[i-1][1])/100
        assert.equal(Math.abs(nx)+Math.abs(nz),1)
        assert.ok(dx*nx+dz*nz>=0)
        dx=nx;dz=nz
      }
    }
  }
})

test('A missed turn prompts a legal reroute without a driving penalty',()=>{
  const s=trip('200,100')
  assert.equal(s.nav.turn,1)
  drive(s,v=>v.freeCrossings===1,'straight')
  assert.equal(s.nav.reroutes,1)
  assert.deepEqual(s.nav.path,[[0,0],[100,0],[200,0],[200,100]])
  drive(s)
  assert.ok(s.nav.arrived&&s.passed)
})

test('Going through the final stop requires driving back and keeps the violation',()=>{
  const s=trip('100,0')
  drive(s,v=>v.nav.missed,'roll')
  assert.ok(s.crossed&&!s.done)
  assert.match(s.message.title,/missed your stop/i)
  assert.ok(s.errors.some(e=>e.id==='stop'))
  drive(s,v=>v.nav.reroutes===1)
  assert.ok(s.nav.path.length>1)
  drive(s)
  assert.ok(s.stopped&&s.nav.arrived&&!s.passed)
})

test('Running off the district edge recalculates once on the far side',()=>{
  const s=trip('0,-100')
  drive(s,v=>!v.approach,'roll')
  assert.deepEqual(s.nav.path,[])
  assert.ok(validateNavigation(copy(s)))
  drive(s,v=>v.wrapped)
  assert.equal(s.nav.reroutes,1)
  assert.deepEqual(s.nav.path[0],[0,200])
  drive(s)
  assert.equal(s.nav.reroutes,1)
  assert.ok(s.nav.arrived&&!s.passed)
})

test('Only errors since selection count. An unsignaled turn fails that trip.',()=>{
  const s=trip('100,200')
  drive(s,v=>v.done,'no signal')
  assert.ok(s.errors.some(e=>e.id==='signal'))
  assert.ok(s.nav.arrived&&!s.passed)
  assert.ok(!chooseDestination(s,'100,200'))
  assert.ok(chooseDestination(s,'200,100'))
  assert.equal(s.nav.errors,s.errors.length)
  drive(s)
  assert.ok(s.passed)
  assert.ok(chooseDestination(s,null))
  assert.equal(s.nav,null)
  assert.ok(!s.done)
})

test('Decline selection too near or past a stop and preserve a valid active trip',()=>{
  const s=trip('100,0'),original=s.nav
  assert.ok(!chooseDestination(s,'0,0'))
  drive(s,v=>v.nav.path.length===1&&v.distance<4)
  assert.ok(!chooseDestination(s,'100,0'))
  drive(s,v=>v.crossed,'roll')
  assert.ok(!chooseDestination(s,'100,0'))
  assert.equal(s.nav,original)
  assert.ok(chooseDestination(s,null))
  assert.equal(s.nav,null)
})

test('Resume a saved trip and reject stale or malformed paths, scores and prompts',()=>{
  assert.ok(validateNavigation(start(free)))
  const s=trip('-100,0')
  drive(s,v=>v.freeCrossings===1)
  const saved=copy(s)
  assert.ok(validateNavigation(saved))
  for(const patch of [{id:'0,0'},{arrived:true},{errors:1},{errors:-1},{crossings:0},{reroutes:-1},
    {path:[]},{path:[null,null]},{path:[[0,0],[100,0]]},{turn:1},{street:'Spring St'},
    {distance:-1},{remaining:'here'},{missed:true}]){
    const invalid={...saved,nav:{...saved.nav,...patch}}
    assert.equal(validateNavigation(invalid),false,JSON.stringify(patch))
    assert.equal(restore(invalid),undefined)
  }
  assert.ok(!validateNavigation({...saved,approach:{...saved.approach,fx:1,fz:1}}))
  const resumed=restore(saved)
  drive(resumed)
  assert.ok(resumed.passed)
})
