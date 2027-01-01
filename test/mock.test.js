import test from 'node:test'
import assert from 'node:assert/strict'
import {mockIds,mockObjective} from '../src/mock.js'
import {restore,routeById,scoredRoutes,start} from '../src/engine.js'
import {replay} from '../scripts/drives.mjs'

// Exercise the full Cartesian product of choices, including changes of order.
function combinations(mode,lengths,prefix=[]){
  const runs=[]
  const walk=values=>{
    if(values.length<lengths.length){
      const n=lengths[values.length]
      for(let i=0;i<n;i++)walk([...values,(i+.5)/n])
      return
    }
    const inputs=[...prefix,...values]
    runs.push(mockIds(mode,()=>inputs.shift()))
  }
  walk([])
  assert.equal(new Set(runs.map(ids=>ids.join(','))).size,runs.length)
  for(const ids of runs){
    assert.equal(ids.length,8)
    assert.equal(new Set(ids).size,ids.length)
  }
  return runs
}

test('Each road test covers the lot, a stop, both turns, a crosswalk and following',()=>{
  for(const ids of combinations('road',[2,2,2])){
    assert.deepEqual(ids.slice(0,3),['back','parallel','turnabout'])
    assert.ok(['tie','order'].includes(ids[3]))
    assert.ok([ids[4],ids[6]].includes('left'))
    assert.ok([ids[4],ids[6]].some(id=>['right','posted'].includes(id)))
    assert.equal(ids[5],'walk')
    assert.equal(ids[7],'brakes')
  }
})

const visibility=['fog','night','nightwalk','fogqueue']
const challenges=visibility.flatMap((weather,i)=>{
  const choices=[3,3,weather==='nightwalk'?2:3]
  if(weather!=='fogqueue')choices.push(2)
  return combinations('challenge',[...choices,3],[(i+.5)/visibility.length])
})
test('The challenge varies hazards without repeating a queue or pedestrian crossing',()=>{
  assert.equal(new Set(challenges.map(ids=>ids.join(','))).size,513)
  for(const ids of challenges){
    assert.equal(ids[0],'reverse')
    assert.ok(visibility.includes(ids[1]))
    assert.ok(['blackout','flashred','flashyellow'].includes(ids[2]))
    assert.ok(['school','bus','work'].includes(ids[3]))
    assert.ok(['red','posted','pedgreen'].includes(ids[4]))
    assert.ok(['rail','brakes'].includes(ids[5]))
    if(ids[1]==='nightwalk')assert.notEqual(ids[4],'pedgreen')
    if(ids[1]==='fogqueue')assert.equal(ids[5],'rail')
    assert.equal(ids[6],'circle')
    assert.ok(['move','highway','leftExit'].includes(ids[7]))
  }
})

test('Every selectable stage can be completed with or without steering help',()=>{
  const stages=new Set([...challenges,...combinations('road',[2,2,2])].flat())
  for(const id of stages){
    const route=scoredRoutes.find(m=>m.id===id)
    assert.ok(route,id)
    const direction=mockObjective(id)
    if(route.turn)assert.equal(direction,route.turn<0?'Turn left':'Turn right')
    if(!route.turn&&!route.lot&&!route.circle&&!route.highway)assert.equal(direction,'Continue straight')
    if(route.lot||route.circle||route.highway)assert.notEqual(direction,'Continue straight')
    for(const assist of [true,false])assert.ok(replay(id,assist).s.passed,id+' with assist '+assist)
  }
  assert.throws(()=>mockIds('unknown'),RangeError)
})

test('Reopening a late stage preserves the chosen route and the list of missed skills',()=>{
  for(const mode of ['road','challenge']){
    const ids=mockIds(mode,()=>0)
    const s=start(routeById(ids[7]))
    s.run={mode,ids,index:7,hits:5,missed:[ids[0],ids[6]]}
    const snapshot=JSON.parse(JSON.stringify(s))
    assert.deepEqual(restore(snapshot),s)
    snapshot.run.missed[1]=ids[7]
    assert.equal(restore(snapshot),undefined)
  }
})
