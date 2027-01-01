import test from 'node:test'
import assert from 'node:assert/strict'
import {mph} from '../src/lessons.js'
import {replay} from '../scripts/drives.mjs'

const run=(assist,shifts)=>replay('leftExit',assist,{shifts})
const faults=s=>s.errors.map(e=>e.id)
const keys=actions=>actions.flatMap(a=>a.down)

for(const assist of [true,false]){
  const mode=assist?'assisted':'manual'

  test('Exit 12, two signaled left moves, then slow and follow the ramp — '+mode,()=>{
    const {s,actions}=run(assist)
    assert.deepEqual(faults(s),[])
    assert.ok(s.done&&s.passed&&s.road.exitReady&&s.road.exited)
    assert.deepEqual(s.checks,[true,true,true])
    const move=['signalL','rear','lookL','left']
    const inputs=keys(actions).filter(k=>k!=='forward')
    assert.deepEqual(inputs.slice(0,9),[...move,...move,'brake'])
    const d=-s.car.z
    assert.ok(d>=1350&&Math.abs(s.car.x-(-1.5-.075*(d-1120)))<.45)
    assert.ok(Math.abs(s.car.speed*mph-30)<.2)
  })

  test('Exit 12, reaching the leftmost through lane too late fails the approach — '+mode,()=>{
    // In both runs the second move starts at the same dashed opening.
    // At 901 m the first move still straddles two lanes as the exit opens.
    const takeExit=at=>run(assist,[[at,'L'],[995,'L']]).s
    const ready=takeExit(864)
    assert.ok(ready.passed&&ready.road.exitReady)
    const late=takeExit(901)
    assert.ok(late.done&&late.road.exited&&!late.passed&&!late.road.exitReady)
    assert.deepEqual(faults(late),['exit-position'])
  })

  test('Exit 12, a signal and blind spot check cannot authorize crossing the left shoulder — '+mode,()=>{
    const {s,actions}=run(assist,[[300,'L'],[810,'L']])
    const move=['signalL','rear','lookL','left']
    assert.deepEqual(keys(actions),['forward',...move,...move])
    assert.ok(-s.car.z<920&&s.impact&&!s.road.exited&&!s.passed)
    assert.deepEqual(faults(s),['median'])
    assert.match(s.errors[0].reason,/left shoulder/i)
  })

  test('Exit 12, continue straight after missing the opening — '+mode,()=>{
    for(const shifts of [[],[[300,'L']]]){
      const {s,actions}=run(assist,shifts)
      assert.ok(!s.passed&&!s.road.exited)
      assert.deepEqual(faults(s),['miss'])
      assert.ok(Math.abs(s.car.x-(shifts.length?2.5:6.5))<.3)
      assert.ok(!keys(actions).some(k=>['brake','backward','right'].includes(k)))
      assert.equal(keys(actions).filter(k=>k==='left').length,shifts.length)
      assert.match(s.status,/next exit/i)
    }
  })
}
