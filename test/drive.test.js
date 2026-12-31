import test from 'node:test'
import assert from 'node:assert/strict'
import { free, highway, lessons, move, mph, signalCar, startLesson, updateCity } from '../src/lessons.js'
import { initFree } from '../src/freeDrive.js'
import { freeLight, grid } from '../src/roads.js'
import { initHighway, updateHighway } from '../src/highway.js'
import { initMove, updateMove } from '../src/moveOver.js'

// Exercise the simulation through driver inputs, without requestAnimationFrame or WebGL.
const dt = 1 / 60
const ids = s => s.errors.map(e => e.id)
const throttle = (s, limit = 13) => ({ forward: s.car.speed * mph < limit })
const finished = s => s.done || s.impact

function city(id) {
  const lesson = lessons.find(l => l.id === id)
  assert.ok(lesson, 'Missing lesson ' + id)
  return startLesson(lesson)
}

function until(s, condition, controls, seconds = 20) {
  for (let i = 0; i < seconds / dt && !condition(s) && !finished(s); i++) {
    updateCity(s, controls(s), dt, true)
  }
  assert.ok(condition(s), JSON.stringify({
    lesson: s.m.id, time: s.time, x: s.car.x, z: s.car.z, status: s.status, errors: ids(s)
  }))
}

function passed(s) {
  assert.deepEqual(ids(s), [])
  assert.equal(s.done, true)
  assert.equal(s.passed, true)
  assert.ok(s.checks.every(Boolean), 'Unfinished objectives: ' + s.checks)
}

function fault(s, id) {
  assert.ok(ids(s).includes(id), 'Expected ' + id + ', got ' + ids(s))
  assert.equal(s.passed, false)
}

function stopAtLine(s) {
  until(s, v => v.stopped, v => v.distance < 4 ? { brake: true } : throttle(v))
  assert.ok(s.distance >= 0 && s.distance < 4)
  assert.ok(s.car.speed < .035)
}

function depart(s, turn = s.m.turn) {
  // One steering tap starts the assisted turn. Continue at low speed through it.
  updateCity(s, { forward: true, right: turn === 1, left: turn === -1 }, dt, true)
}

const routes = ['intro', 'order', 'right', 'green', 'left', 'walk', 'red',
  'posted', 'yield', 'school', 'bus', 'rail', 'work']
for (const id of routes) {
  test('Guided drive completes safely — ' + id, () => {
    const s = city(id)
    if (s.m.turn) signalCar(s, s.m.turn)
    stopAtLine(s)
    if (id === 'school' || id === 'work') assert.equal(s.limit, 15)
    if (['walk', 'rail', 'bus', 'order', 'green', 'posted', 'left', 'yield', 'red'].includes(id)) {
      assert.ok(s.busy, 'Expected a reason to wait at the line')
    }
    until(s, v => !v.busy, () => ({ brake: true }))
    depart(s)
    until(s, v => v.crossed, v => throttle(v))
    if (id === 'red') assert.equal(s.light, 0, 'Right on red should be available after yielding')
    if (id === 'posted' || id === 'green') assert.equal(s.light, 2)
    until(s, finished, v => throttle(v))
    passed(s)
    if (s.m.turn) {
      assert.equal(s.car.signal, 0)
      assert.ok(Math.abs(s.car.h - s.m.turn * Math.PI / 2) < .01)
      assert.ok(Math.abs(s.car.z - s.m.z - 2.25 * s.m.turn) < .2, 'Wrong destination lane')
    }
  })
}

test('Right on red is optional — waiting for green also passes', () => {
  const s = city('red')
  signalCar(s, 1)
  stopAtLine(s)
  until(s, v => v.light === 2, () => ({ brake: true }))
  depart(s)
  until(s, finished, v => throttle(v))
  passed(s)
})

test('A clear yield can be crossed at reduced speed without stopping', () => {
  const s = city('yield')
  until(s, v => v.trigger !== null, v => throttle(v, 6))
  until(s, finished, v => throttle(v, 6))
  assert.equal(s.stopped, false)
  passed(s)
})

for (const [id, error] of [
  ['intro', 'stop'], ['order', 'yield'], ['green', 'yield'], ['left', 'yield'],
  ['walk', 'yield'], ['red', 'stop'], ['posted', 'yield'], ['yield', 'yield-speed'],
  ['school', 'speed15'], ['bus', 'yield'], ['rail', 'yield'], ['work', 'speed15']
]) {
  test('Driving through without slowing is flagged — ' + id, () => {
    const s = city(id)
    if (s.m.turn) signalCar(s, s.m.turn)
    until(s, v => ids(v).includes(error), v => throttle(v, 20))
    fault(s, error)
    if (['walk', 'bus', 'rail'].includes(id)) assert.equal(s.impact, true)
  })
}

test('An otherwise correct right turn without a signal fails', () => {
  const s = city('right')
  stopAtLine(s)
  depart(s)
  until(s, finished, v => throttle(v))
  assert.deepEqual(ids(s), ['signal'])
  assert.equal(s.passed, false)
})

test('A full stop does not override NO TURN ON RED', () => {
  const s = city('posted')
  signalCar(s, 1)
  stopAtLine(s)
  assert.equal(s.light, 0)
  depart(s)
  until(s, v => v.crossed, v => throttle(v))
  assert.equal(s.light, 0)
  fault(s, 'yield')
  assert.ok(!ids(s).includes('stop'))
})

test('Driving into the opposing lane is detected before leaving the road', () => {
  const s = city('intro')
  until(s, v => ids(v).includes('wrong'), () => ({ forward: true, left: true }))
  fault(s, 'wrong')
  assert.ok(!s.impact)
})

test('Steering into a work zone cone halts the attempt', () => {
  const s = city('work')
  until(s, finished, v => ({ ...throttle(v), right: v.distance < 17 }))
  fault(s, 'cone')
  assert.equal(s.car.speed, 0)
})

// Use the live district traffic at spawn. For individual lamp phases and
// boundary checks use empty roads so a cross-vehicle cannot obscure the reason.
function openRoad({ x = 2.25, z = 32, h = 0, time = 0 } = {}) {
  const s = startLesson(free)
  Object.assign(s.car, { x, z, h })
  s.time = time
  initFree(s)
  s.traffic = []
  return s
}

for (const dir of [-1, 0, 1]) {
  test('Free drive yields to real traffic and clears an all-way stop — ' + dir, () => {
    const s = initFree(startLesson(free))
    const start = s.traffic[0].z
    if (dir) signalCar(s, dir)
    stopAtLine(s)
    assert.notEqual(s.traffic[0].z, start)
    until(s, v => !v.busy, () => ({ brake: true }))
    depart(s, dir)
    until(s, v => v.freeCrossings === 1, v => throttle(v))
    assert.deepEqual(ids(s), [])
    assert.equal(s.car.signal, 0)
    assert.ok(Math.abs(s.car.h - dir * Math.PI / 2) < .01)
    assert.ok(s.approach.light, 'Next intersection should be signalized')
  })
}

test('Free drive alternates signals without conflicting greens', () => {
  for (let t = 0; t < 26; t += .125) {
    const vertical = freeLight(t, true)
    const horizontal = freeLight(t, false)
    assert.ok(vertical === 0 || horizontal === 0)
    assert.equal(vertical, freeLight(t + 13, false))
    assert.equal(vertical, freeLight(t + 26, true))
  }
  const s = openRoad({ time: 13 })
  assert.equal(s.light, 0)
  stopAtLine(s)
  until(s, v => v.light === 2, () => ({ brake: true }))
  until(s, v => v.freeCrossings === 1, v => throttle(v))
  assert.deepEqual(ids(s), [])
})

for (const dir of [-1, 0, 1]) {
  test('Only a right turn can proceed after this two-way red-light stop — ' + dir, () => {
    const s = openRoad({ time: 13 })
    if (dir) signalCar(s, dir)
    stopAtLine(s)
    assert.equal(s.light, 0)
    depart(s, dir)
    until(s, v => v.freeCrossings === 1, v => throttle(v))
    if (dir === 1) assert.deepEqual(ids(s), [])
    else fault(s, 'red')
  })
}

test('Free drive flags a missed stop and a missing indicator', () => {
  const s = openRoad({ z: 121 })
  until(s, v => v.distance < 1, v => throttle(v))
  depart(s, 1)
  until(s, v => v.freeCrossings === 1, v => throttle(v))
  fault(s, 'stop')
  fault(s, 'signal')
})

const low = grid[0], high = grid.at(-1)
for (const [name, x, z, h, axis, next] of [
  ['north', 2.25, low - 25, 0, 'z', high],
  ['south', -2.25, high + 25, Math.PI, 'z', low],
  ['east', high + 25, 2.25, Math.PI / 2, 'x', low],
  ['west', low - 25, -2.25, -Math.PI / 2, 'x', high]
]) {
  test('District loop preserves lane and heading — ' + name, () => {
    const s = openRoad({ x, z, h })
    until(s, v => v.wrapped, v => throttle(v))
    assert.equal(s.approach[axis], next)
    assert.equal(s.car.h, h)
    const other = axis === 'x' ? 'z' : 'x'
    assert.ok(Math.abs(s.car[other] - (other === 'x' ? x : z)) < .01)
    assert.ok(s.distance > 0)
    assert.deepEqual(ids(s), [])
  })
}

// Input schedules use distances along the modeled road, in meters. The driver
// still has to reach those points using engine, steering and brake controls.
const entrance = { at: 140, dir: -1 }
const exit = { at: 962, dir: 1 }
const buffer = { at: 480, dir: -1 }

function interstate({
  lesson = highway, changes = [entrance, exit], assist = true,
  step = dt, speed = 50, slowOnExit = true
} = {}) {
  const patrol = lesson === move
  const s = (patrol ? initMove : initHighway)(startLesson(lesson))
  const update = patrol ? updateMove : updateHighway
  const history = { following: false, limits: new Set() }
  let prev = -Infinity
  for (let tick = 0; tick < 100 / step && !finished(s); tick++) {
    const d = -s.car.z
    const v = s.car.speed * mph
    const keys = { cruise: tick === 0 && speed === 50, forward: speed > 55 }
    const reaches = x => prev < x && d >= x
    for (const { at, dir, signal = true, scan = true, hold = 0 } of changes) {
      if (signal && reaches(at - 55)) signalCar(s, dir)
      if (scan && reaches(at - 40)) keys.rear = true
      if (scan && reaches(at - 24)) keys[dir < 0 ? 'lookL' : 'lookR'] = true
      if (reaches(at) || d >= at && d < at + (assist ? hold : 28.5)) {
        keys[dir < 0 ? 'left' : 'right'] = true
      }
    }
    if (patrol && speed < 50 && d > 320) {
      keys.brake = v > speed
      keys.forward = v < speed - .5
    }
    if (!patrol && slowOnExit && d >= 1008) {
      keys.brake = v > 30.1
      if (!s.cruise && v < 30) keys.cruise = true
      // Without assistance the driver must follow the ramp as it bends right.
      if (!assist && d >= 1118) keys.right = s.car.x < 14.54 + .075 * Math.max(0, d - 1120)
    }
    update(s, keys, step, assist)
    if (s.gap !== null && s.gap >= 3) history.following = true
    history.limits.add(s.limit)
    prev = d
  }
  assert.ok(finished(s), 'Freeway route timed out at ' + s.car.z)
  return { s, history }
}

for (const assist of [true, false]) {
  for (const hz of [30, 120]) {
    const mode = (assist ? 'guided' : 'manual') + ' at ' + hz + ' Hz'
    test('Enter, follow traffic, take the ramp and slow down — ' + mode, () => {
      const {s, history} = interstate({ assist, step: 1 / hz })
      passed(s)
      assert.ok(history.following)
      assert.deepEqual([...history.limits], [55, 30])
      assert.ok(s.car.x > 30 && -s.car.z >= 1350)
      assert.ok(s.car.speed * mph <= 30.1)
    })
    test('Leave a clear lane beside the patrol car — ' + mode, () => {
      const {s} = interstate({ lesson: move, changes: [buffer], assist, step: 1 / hz })
      passed(s)
      assert.ok(s.car.z < s.police.z && s.car.x < 8.5)
    })
  }
}

test('Holding an assisted steering key changes only one lane', () => {
  const {s} = interstate({ changes: [{...entrance, hold: 180}, exit] })
  passed(s)
})

for (const [name, changes, error] of [
  ['skipping the signal', [{...entrance, signal: false}, exit], 'signal-2'],
  ['skipping checks at the exit', [entrance, {...exit, scan: false}], 'scan-3'],
  ['merging across solid paint', [{...entrance, at: 70}, exit], 'early'],
  ['driving to the end of the acceleration lane', [], 'taper'],
  ['missing the exit', [entrance], 'miss'],
  ['changing into an occupied lane', [entrance, { at: 290, dir: -1 }], 'collision'],
  ['cutting into a short gap', [entrance, { at: 450, dir: -1 }], 'gap-1']
]) {
  test('Freeway flags ' + name, () => fault(interstate({ changes }).s, error))
}

test('Full throttle closes the following gap, then causes a collision', () => {
  const {s} = interstate({ speed: 65 })
  for (const id of ['speed55', 'following', 'collision']) fault(s, id)
  assert.ok(ids(s).indexOf('following') < ids(s).indexOf('collision'))
  assert.equal(s.impact, true)
})

test('Failing to decelerate triggers a curve warning before the posted limit', () => {
  const {s} = interstate({ slowOnExit: false })
  fault(s, 'curve')
  fault(s, 'speed30')
  assert.ok(ids(s).indexOf('curve') < ids(s).indexOf('speed30'))
})

test('Move Over requires using an available gap even below the limit', () => {
  const {s} = interstate({ lesson: move, changes: [] })
  fault(s, 'move-over')
})

test('Move Over allows a slowdown when adjacent traffic blocks the change', () => {
  const {s} = interstate({ lesson: move, speed: 40, changes: [] })
  passed(s)
  assert.ok(s.move.fallback)
  assert.ok(s.car.x > 8.5)
})
