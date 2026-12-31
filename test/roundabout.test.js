import test from 'node:test'
import assert from 'node:assert/strict'
import { circle, mph, signalCar, startLesson } from '../src/lessons.js'
import { initCircle, updateCircle } from '../src/roundabout.js'
import { angleDiff } from '../src/vehicle.js'

// Exercise actual driver inputs. No teleporting the car or editing lesson flags.
const ids = s => s.errors.map(e => e.id)

function run({ hz=60, manual=false, speed=12, wait=true, enter='right',
  exit=2, indicate=true, reverse=false, early=false }={}) {
  const s = initCircle(startLesson(circle))
  let leftOfEntry = false
  for (let i=0; i<80*hz && !s.done && !s.impact; i++) {
    const c = s.car, r = s.circle
    const k = { forward:c.speed*mph < speed }
    if (r.phase === 'approach') {
      if (s.busy && s.distance < 16 && s.traffic[0].x < 0) leftOfEntry = true
      if (s.busy && wait && s.distance < 4.5) k.brake = true
      if (enter && (manual ? c.z <= 23.55 : s.distance < 11 && !r.entry)) k[enter] = true
    }
    if (r.phase === 'orbit') {
      assert.ok(leftOfEntry, 'Blue car must have approached from the left')
      if (reverse) k.backward = true
      if (indicate && !c.signal && (r.next === exit || early && r.next === 1)) signalCar(s,1)
      if (!manual && r.next === exit && !r.selected && (!indicate || s.signalAge > .6)) k.right = true
    }
    if (manual) {
      // Hold right to merge, pulse left to follow the curve, then steer right again.
      const turn = exit*Math.PI/2 - Math.asin(10.75/25.5)
      if (enter === 'right' && r.phase === 'entry' && c.h < 1.072) k.right = true
      if (r.phase === 'orbit' && r.theta < turn-.024) {
        const radial = Math.hypot(c.x,c.z)-17
        k.left = c.h > Math.PI/2-r.theta-.09*radial-.044
      } else if (r.phase === 'orbit' || r.phase === 'exit') {
        k.right = angleDiff(c.h) < -.06
      } else if (r.phase === 'straight') {
        const error = angleDiff(c.h - Math.atan2(2.25-c.x,6))
        k.left = error > .025
        k.right = error < -.025
      }
    }
    updateCircle(s,k,1/hz,!manual)
  }
  return s
}

function success(s) {
  assert.deepEqual(ids(s), [])
  assert.equal(s.done,true)
  assert.equal(s.passed,true)
  assert.ok(s.checks.every(Boolean))
  assert.ok(Math.abs(s.car.x-2.25)<.45 && s.car.z<=-49)
  assert.equal(s.car.signal,0)
}

for (const manual of [false,true]) {
  test('Roundabout — yield, travel counterclockwise, then take exit two ' +
    (manual ? 'with direct steering' : 'with assist'), () => {
    for (const hz of [30,60,120]) {
      const s = run({manual,hz})
      success(s)
      assert.ok(s.stopped)
    }
  })
}

test('Roundabout — slow to yield in a gap without a mandatory stop', () => {
  const s = run({speed:6,wait:false})
  success(s)
  assert.equal(s.stopped,false)
})

test('Roundabout — drive another lap after missing exit two', () => {
  for (const manual of [false,true]) {
    const s = run({exit:6,manual})
    success(s)
    assert.ok(s.circle.theta > 2*Math.PI)
  }
})

for (const [error,options] of [
  ['yield',{wait:false}],
  ['entry',{enter:null}],
  ['clockwise',{enter:'left'}],
  ['island',{enter:null,manual:true}],
  ['reverse',{reverse:true}],
  ['wrong-exit',{exit:1}],
  ['early',{early:true}],
  ['signal',{indicate:false}],
  ['speed15',{speed:21}]
]) {
  test('Roundabout feedback — '+error, () => {
    const s = run(options)
    assert.ok(ids(s).includes(error),'Expected '+error+', got '+ids(s))
    assert.ok(s.done || s.impact)
    assert.equal(s.passed,false)
  })
}
