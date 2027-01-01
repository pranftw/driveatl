import { drive } from './vehicle.js'
import { checkSpeed, collide, mph, praise, warn } from './lessons.js'

// Match the lane paint and signs in freeway.js. Distances are meters north of spawn.
const join = 110, taper = 350, end = 410, exit = 920, fork = 1120, posted30 = 1250, finish = 1350
// The same access zones drive pavement paint, coaching and crossing checks.
export const hovOpenings = [[190, 380], [650, 860]]
const hovFinish = 950
const rampX = d => 14.5 + .075 * Math.max(0, d - fork)
// Lanes 0–2 run straight. The left ramp (-1) and right ramp (3) diverge
// symmetrically about the center lane, while steering stays in world space.
const laneX = (lane, d) => 2.5 + lane * 4 + (lane < 0 ? -1 : lane > 2 ? 1 : 0) * (rampX(d) - 14.5)
const exitLane = s => s.m.leftExit ? -1 : 3
const setupLane = s => s.m.leftExit ? 0 : 2
const inLane = (car, lane) => {
  const halfWidth = Math.abs(Math.cos(car.h)) + 2.21 * Math.abs(Math.sin(car.h))
  return Math.abs(car.x - laneX(lane, -car.z)) + halfWidth <= 2
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const toFeet = meters => Math.max(0, Math.round(meters * .328084) * 10) + ' ft'

// Reproducible starting positions let a learner retry the same traffic situation.
// The right-lane pair leaves a three-second opening for a merge at 50 mph.
export function initHighway(s) {
  const npc = (x, d, v, color) => ({
    x, z: -d, h: x < 0 ? Math.PI : 0, v, target: v, color, spin: 0, brake: false
  })
  s.traffic = [
    npc(10.5, 127, 23.4, 0xd95236), npc(10.5, -9, 22.85, 0x247abd), npc(10.5, -185, 23.5, 0xadafbc),
    npc(6.5, 22, 23.5, 0x8ba9b3), npc(6.5, -118, 24.45, 0xc63a37), npc(6.5, -251, 23.9, 0x3d8c78),
    npc(2.5, -39, 24.5, 0xf8f3e6), npc(2.5, -147, 24.5, 0x425568),
    npc(-2.5, 87, 24.5, 0xf7ecdf), npc(-6.5, 30, 23, 0x42a294), npc(-10.5, 153, 22, 0x254c8b),
    npc(-2.5, 279, 24, 0xa13038), npc(-6.5, 222, 23, 0xb6bac1)
  ]
  s.road = {
    lane: 3, merged: false, exited: false, dir: 0, shift: null, pending: null,
    rear: -100, left: -100, right: -100, heldCruise: false, safe: 0, close: 0
  }
  s.gap = null
  s.cruise = 0
  s.distance = join
  s.status = 'Accelerate with W or cruise at 50 with F'
  if (s.m.hov || s.m.leftExit) {
    // These lessons start in through traffic. The left exit has its own
    // carriageway, separated from the opposing lanes by a wide median.
    if (s.m.leftExit) s.traffic = s.traffic.filter(t => t.x > 0)
    Object.assign(s.car, {x: 6.5, z: 0, speed: 50 / mph})
    Object.assign(s.road, {lane: 1, merged: true})
    s.cruise = 50
    const flow = [[121,23.1],[-84,22.9],[-240,23.3],[107,22.1],[-90,22.6],[-242,23.8],[76,23.9],[-109,23.6]]
    flow.forEach(([d,v],i)=>Object.assign(s.traffic[i],{z:-d,v,target:v}))
    s.distance = s.m.leftExit ? exit : hovOpenings[0][0]
    s.status = ''
  }
  return s
}

function moveTraffic(s, dt) {
  const c = s.car
  for (const car of s.traffic) {
    if (car.x < 0) {
      car.z += car.v * dt
      // Recycle opposing traffic outside the camera's 170 m draw radius.
      if (car.z - c.z > 180) car.z -= 404
    } else {
      let target = car.target
      // Leave room ahead and brake for a slower vehicle, including the learner.
      for (const other of s.traffic) {
        if (other.x !== car.x || other.z >= car.z) continue
        target = Math.min(target, other.v + (car.z - other.z - 8 - 2.4 * car.v) * .55)
      }
      if (Math.abs(c.x - car.x) < 2.4 && c.z < car.z) {
        target = Math.min(target, c.speed + (car.z - c.z - 8 - 2.4 * car.v) * .55)
      }
      const accel = clamp((target - car.v) * 2.3, -8, 1.8)
      car.brake = accel < -.45
      car.v = Math.max(0, car.v + accel * dt)
      car.z -= car.v * dt
      // Re-enter behind the player only when the lane is clear at the spawn point.
      if (c.z - car.z > 220) {
        const z = c.z + 211
        if (s.traffic.every(other => other.x !== car.x || Math.abs(other.z - z) > 85)) car.z = z
      }
    }
    car.spin -= car.v * dt / .342
  }
}

export function gapInLane(s, lane) {
  const c = s.car
  let ahead = Infinity, behind = Infinity, closing = 0
  for (const t of s.traffic) {
    if (t.x !== laneX(lane, -c.z)) continue
    const delta = c.z - t.z
    if (delta > 0) ahead = Math.min(ahead, delta - 4.4)
    else if (-delta - 4.4 < behind) {
      behind = -delta - 4.4
      closing = t.v - c.speed
    }
  }
  // Exercise thresholds. Account for traffic closing from behind during a shift.
  const open = ahead >= Math.max(8, 2 * c.speed) && behind >= Math.max(9, c.speed + 3 * closing)
  return { ahead, behind, open }
}

const recent = (s, field) => s.time - s.road[field] < 7
const side = dir => dir < 0 ? 'left' : 'right'
function startShift(s, dir) {
  const {road: r, car: c} = s
  r.pending = {
    dir, signal: c.signal === dir && s.signalAge >= .35,
    rear: recent(s, 'rear'), shoulder: recent(s, side(dir)),
    open: gapInLane(s, r.lane + dir).open
  }
}

function crossLine(s, lane) {
  const {road: r, car: c} = s
  const d = -c.z
  const dir = Math.sign(lane - r.lane)
  if (!r.pending || r.pending.dir !== dir) startShift(s, dir)
  const {signal, rear, shoulder, open} = r.pending
  if (s.m.hov && lane === 0 && s.m.solo) {
    warn(s, 'hov-solo', 'HOV 2+ requires a passenger', 'You are driving alone in an ordinary car. A dashed line marks an access point for eligible vehicles only.')
  }
  if (s.m.hov && lane === 0) r.safe = 0
  const entry = !r.merged && r.lane === 3 && lane === 2
  if (entry && d < join) {
    warn(s, 'early', 'Solid entrance line', 'Stay in the acceleration lane until the solid white line ends. Merge over the dashes.')
  }
  if (lane === 3 && d < taper) {
    warn(s, 'back-ramp', 'Stay on the main road', 'The acceleration lane ends ahead. Do not use it to pass on the right.')
  }
  if (!signal) warn(s, 'signal-' + lane, 'Signal before moving', 'Use ' + (dir < 0 ? 'Q for left' : 'E for right') + ' early enough for other drivers to react. Keep it on as you start moving over.')
  if (!rear || !shoulder) warn(s, 'scan-' + lane, 'Check before moving', 'Check the mirror with V and your ' + side(dir) + ' blind spot with ' + (dir < 0 ? 'Z' : 'X') + ' just before you steer.')
  if (!open || !gapInLane(s, lane).open) {
    warn(s, 'gap-' + lane, 'Unsafe lane change', 'Leave room ahead and behind. Yield to through traffic and let a faster car pass before moving over.')
  }
  if (entry) {
    r.merged = true
    if (c.speed * mph < 40) warn(s, 'match', 'Too slow for this gap', 'The traffic here is flowing near 50 mph. Use the acceleration lane to approach its speed before merging.')
    s.checks[0] = true
    praise(s, 'Merged into traffic', 'Keep at least three seconds behind the car ahead.')
  }
  r.exited = lane === exitLane(s) && d >= exit
  if (r.exited && !r.exitReady) {
    warn(s, 'exit-position', 'Set up for the exit earlier',
      'For this drill, get fully into the ' + (s.m.leftExit ? 'leftmost' : 'rightmost') + ' through lane before the exit lane opens. Move one lane at a time when safe. If you cannot get over safely, continue to the next exit.')
  } else if (r.exited) praise(s, s.m.leftExit ? 'Exit 12 · Piedmont Ave' : 'Exit 249D', 'Ease off once fully in the exit lane. Aim for 30 mph before the bend.')
  r.lane = lane
  r.pending = null
  if (!r.shift) c.signal = 0
  r.left = r.right = r.rear = -100
}

function advance(s, keys, dt, assist) {
  const {car: c, road: r} = s
  const dir = Number(!!keys.right) - Number(!!keys.left)
  // The existing set speed persists at the exit. The driver must deliberately
  // slow down and can then select the ramp preset to maintain 30 mph.
  if (keys.cruise && !r.heldCruise) s.cruise = s.cruise ? 0 : r.exited ? 30 : 50
  r.heldCruise = !!keys.cruise
  if (keys.brake || keys.backward) s.cruise = 0
  if (keys.backward) warn(s, 'reverse', 'No backing up', 'Never reverse on an expressway. If you miss an exit, continue to the next legal exit.')
  if (keys.rear) r.rear = s.time
  if (keys.lookL) r.left = s.time
  if (keys.lookR) r.right = s.time

  const x = c.x, z = c.z, h = c.h
  const speed = c.speed
  const setpoint = s.cruise / mph
  // Reuse engine, braking and wheel motion. Map steering separately for a
  // stable, keyboard-sized lane change at freeway speed.
  c.steer = 0
  c.h = 0
  drive(c, {forward: s.cruise ? speed < setpoint : keys.forward, brake: keys.brake}, dt, false)
  if (s.cruise && (speed - setpoint) * (c.speed - setpoint) <= 0) c.speed = setpoint
  const dist = c.speed * dt
  const d = -z
  if (assist && !r.shift && dir && r.dir !== dir && c.speed > .5) {
    startShift(s, dir)
    r.shift = {x, lane: r.lane + dir, p: 0}
  }
  r.dir = dir
  if (r.shift) {
    const p = r.shift.p = Math.min(1, r.shift.p + dist / 36)
    const target = laneX(r.shift.lane, d)
    c.x = r.shift.x + (target - r.shift.x) * p * p * (3 - 2 * p)
    c.h = Math.asin(clamp((c.x - x) / (dist || 1), -.25, .25))
    if (p === 1) {
      r.shift = null
      c.signal = 0
    }
  } else if (assist) {
    // Track the ramp after the split. Ease back to center if assist was enabled mid-lane.
    const center = laneX(r.lane, d)
    const delta = laneX(r.lane, d + dist) - center
    c.x = x + delta + clamp(center - x, -.4, .4) * Math.min(1, dist * .22)
    c.h = Math.atan2(c.x - x, dist || 1)
  } else {
    // Manual: hold to steer and release to straighten. No lane snapping.
    c.h = h + (dir * .14 - h) * (1 - Math.exp(-dt * 6))
    c.x = x + dist * Math.sin(c.h)
    const offset = c.x - laneX(r.lane, d)
    if (Math.abs(offset) < .25) r.pending = null
    else if (!r.pending && (c.x - x) * offset > 0) startShift(s, Math.sign(offset))
  }
  c.z = z - dist * Math.cos(c.h)
  c.steer = clamp((c.h - h) * 2.65 / (dist || 1), -.18, .18)
  c.roll += (-c.steer * c.speed / 50 - c.roll) * Math.min(1, dt * 5)
}

function checkRoad(s) {
  const {car: c, road: r} = s
  const d = -c.z
  // Check the full crossing. The rear wheels must clear the paint before
  // the access zone ends, even when the center crossed during the opening.
  if (s.m.hov && Math.abs(c.x - 4.5) < 1.04 &&
      !hovOpenings.some(([start,end])=>d >= start + 1.3 && d <= end - 1.3)) {
    warn(s, 'hov-line', 'Double solid white lines', 'Stay in your lane until the dashed opening. If you miss it, keep going and use the next opening.')
  }
  const left = s.m.leftExit
  if (left && c.x > 11.75) return warn(s, 'shoulder', 'Off the roadway', 'Keep the white edge line on your right. Use the shoulder only for an emergency.', true)
  if (!left && c.x < 1.22) return warn(s, 'median', 'Median barrier', 'Keep the solid yellow line on your left and all wheels in your lane.', true)
  // DDS §8 says to prepare on the side of the signed exit. The start of
  // the dashed deceleration lane is this exercise's checkpoint, not a
  // statutory distance. Do not penalize waiting for a safe gap. Assess
  // the approach only if the learner actually attempts to take this exit.
  if (d >= exit && !s.m.move && (!s.m.hov || s.m.solo)) {
    if (r.exitReady === undefined) {
      r.exitReady = r.exited || (r.lane === setupLane(s) && inLane(c, setupLane(s)))
    }
    if (left ? c.x > 4.5 : c.x < 8.5) r.exitReady = false
  }
  if (d >= fork && !r.exited) return warn(s, 'miss', 'Exit missed', 'Continue to the next exit in real traffic. Never reverse or cut across the striped triangle.', true)
  // Measure toward the exit side. Only the right-hand layout has an on-ramp.
  const outward = left ? 13 - c.x : c.x
  const edge = d >= exit ? rampX(d) + 2 : left || d >= end ? 12.5 : d < taper ? 16.5 : 16.5 - (d - taper) / 15
  if (outward > edge - .75) {
    if (left && d < exit) return warn(s, 'median', 'Stay right of the yellow line', 'The left shoulder is not an exit lane. Wait for the dashed white line before moving left.', true)
    if (!left && d >= taper && d < end) return warn(s, 'taper', 'Acceleration lane ended', 'Find a gap and merge left while the line is dashed. Yield to vehicles on the main road.', true)
    return warn(s, 'shoulder', 'Off the roadway', 'Stay inside the ' + (left ? 'yellow' : 'white') + ' edge line. Use the shoulder only for an emergency.', true)
  }
  if (d >= fork && outward < rampX(d) - 1.25) return warn(s, 'gore', 'Stay on the ramp', 'Follow the ramp to the ' + (left ? 'left' : 'right') + '. Keep clear of the striped area between roadways.', true)
  const lane = d >= fork ? exitLane(s) : Math.round((c.x - 2.5) / 4)
  if (lane !== r.lane) crossLine(s, lane)
  if (d >= fork && c.speed * mph > 34) warn(s, 'curve', 'Slow before the bend', 'The yellow 30 mph plaque advises a safe curve speed. This exercise asks you to reach it before the bend.')
}

function checkFollowing(s, dt) {
  const {road: r, car: c} = s
  const seconds = gapInLane(s, r.lane).ahead / Math.max(.1, c.speed)
  s.gap = seconds < 8 ? Math.max(0, seconds) : null
  if (!r.merged || r.exited) return
  r.close = seconds < 2.95 ? r.close + dt : 0
  if (r.close > (seconds < 1.6 ? .35 : 2.4)) {
    warn(s, 'following', 'Too close', 'Ease off or brake gently to restore a three-second gap for this exercise. In bad weather leave even more time.')
  }
  r.safe = c.speed * mph >= 40 && seconds >= 3 ? r.safe + dt : 0
}

export function shiftTip(s, dir, assist, ready) {
  const left = dir < 0
  if (s.car.signal !== dir) return left ? 'Q · Signal left' : 'E · Signal right'
  if (!recent(s, 'rear')) return 'V · Check your mirror'
  if (!recent(s, side(dir))) return left ? 'Z · Check left blind spot' : 'X · Check right blind spot'
  if (!ready) return 'Wait for the dashed line'
  if (!gapInLane(s, s.road.lane + dir).open) return 'Yield · Wait for a safe gap'
  if (s.signalAge < .35) return 'Give traffic time to react'
  return (assist ? 'Tap ' : 'Steer ') + (left ? s.m.leftExit ? '← to move left' : '← to merge' : '→ to move right')
}

function guidance(s, assist) {
  const {road: r, car: c} = s
  const d = -c.z, speed = c.speed * mph
  const dir = s.m.leftExit ? -1 : 1
  s.distance = !r.merged ? (d < join ? join : taper) - d : r.exited ? finish - d : Math.max(0, exit - d)
  if (r.shift) return 'Stay alert as you move over'
  if (!r.exited && (r.exitReady === false || d > fork - 32 && dir * (c.x - 6.5) <= 5))
    return 'Stay on the freeway · Take the next exit'
  if (!r.merged) {
    if (speed < 35) return s.cruise ? 'Matching traffic · 50 mph' : 'W · Accelerate or F · Cruise at 50'
    return shiftTip(s, -1, assist, d >= join)
  }
  if (r.exited) {
    if (speed > 30.1 || s.cruise > 30) return 'Brake to 30 mph · ↓ or Space'
    if (!s.cruise && speed < 30) return 'F · Hold 30 mph on the ramp'
    if (!assist && d > fork - 30) return 'Follow the ramp ' + side(dir) + ' · 30 mph'
    return d < posted30 ? '30 mph advisory · Curve ahead' : '30 mph limit · Stay in lane'
  }
  if (s.gap !== null && s.gap < 3) return 'Ease off · ' + s.gap.toFixed(1) + ' s gap'
  if (d >= 510 && r.lane !== setupLane(s)) {
    if (exit - d < 36 * Math.abs(setupLane(s) - r.lane)) return 'Stay on the freeway · Take the next exit'
    if (c.signal !== dir) return s.m.leftExit ? 'Exit 12 · Move left when safe' : 'Exit 249D · Get right when safe'
    return shiftTip(s, dir, assist, true)
  }
  if (d >= 819) return shiftTip(s, dir, assist, d >= exit)
  if (d >= 510) return 'Stay in the ' + side(dir) + ' lane · Exit in ' + toFeet(exit - d)
  if (speed < 40) return 'Match traffic · F for 50 mph'
  return s.gap === null ? 'Road clear · Keep a 3 s gap' : 'Gap ' + s.gap.toFixed(1) + ' s · Keep 3 s or more'
}

// Shared movement and road checks for the through trip and Move Over drill.
export function stepFreeway(s, keys, dt, assist = true) {
  if (s.done || s.impact) return
  s.time += dt
  s.signalAge = s.car.signal ? s.signalAge + dt : 0
  advance(s, keys, dt, assist)
  moveTraffic(s, dt)
  collide(s)
  if (s.impact) return
  checkRoad(s)
  if (s.impact) return
  s.limit = -s.car.z >= posted30 ? 30 : 55
  checkSpeed(s, dt)
  checkFollowing(s, dt)
  return true
}

function hovPractice(s, assist) {
  const {road:r, car:c, m} = s
  const [[enter,close],[leave,last]] = hovOpenings
  const d = -c.z
  if (m.solo) {
    if (d >= close && !s.errors.some(e=>e.id === 'hov-solo')) s.checks[0] = true
    if (d >= close) s.checks[1] = r.exitReady ?? (r.lane === 2)
    s.checks[2] = r.exited
    s.distance = Math.max(0, exit - d)
    if (r.lane === 1 && !r.shift && d < close) s.status = 'Solo driver. Stay out of HOV.'
    else if (r.lane < 2 && !r.shift && d < 510) s.status = shiftTip(s, 1, assist, true)
    else s.status = guidance(s, assist)
    if (d < finish) return
  } else {
    if (d <= close && r.lane === 0) s.checks[0] = true
    if (d > close && !s.checks[0])
      return warn(s, 'hov-missed', 'Missed the HOV opening', 'Stay in the general lanes. Never cut across the double lines to catch a missed opening.', true)
    if (d > close && d < leave && r.lane !== 0)
      return warn(s, 'hov-short', 'Left the HOV lane early', 'This route practices two separate openings. Leave at the second one after maintaining a safe following distance.', true)
    if (r.lane === 0 && d > close && r.safe >= 4) s.checks[1] = true
    if (s.checks[1] && r.lane === 1 && d >= leave && d <= last) s.checks[2] = true
    if (d > last && r.lane === 0)
      return warn(s, 'hov-exit', 'Missed the HOV exit', 'Continue in the HOV lane until the next dashed opening. Never reverse or cross the double lines.', true)
    const entering = !s.checks[0]
    const target = entering ? enter : leave
    s.distance = Math.max(0, (s.checks[2] ? hovFinish : target) - d)
    if (r.shift) s.status = 'Check the lane as you move'
    else if (s.gap !== null && s.gap < 3) s.status = 'Ease off · Restore a 3 s gap'
    else if (s.checks[2]) s.status = 'Stay in this lane'
    else if (!entering && d < close) s.status = 'Keep a 3 s gap'
    else if (d > (entering ? close : last) - 32) s.status = 'Too late. Stay in your lane.'
    else if (d >= target - 85) s.status = shiftTip(s, entering ? -1 : 1, assist, d >= target)
    else s.status = (entering ? 'HOV 2+ opens in ' : 'Leave HOV in ') + toFeet(target - d)
    if (d < hovFinish) return
  }
  s.done = true
  s.passed = !s.errors.length && s.checks.every(Boolean)
  s.cruise = 0
}

export function updateHighway(s, keys, dt, assist = true) {
  if ((s.m.hov || s.m.leftExit) && s.time === 0 && keys.cruise) s.road.heldCruise = true
  if (!stepFreeway(s, keys, dt, assist)) return
  if (s.m.hov) return hovPractice(s, assist)
  if (s.m.leftExit) s.checks[1] = s.road.exitReady ?? inLane(s.car, 0)
  const following = s.m.leftExit ? 0 : 1
  if (s.road.safe >= 4 && !s.checks[following]) {
    s.checks[following] = true
    praise(s, 'Safe following distance', 'Keep checking the gap. Count from when the car ahead passes a roadside marker.')
  }
  s.status = guidance(s, assist)
  if (-s.car.z >= finish) {
    s.checks[2] = !!s.road.exitReady && s.road.exited && !s.errors.some(e => e.id === 'curve' || e.id === 'speed30')
    if (!s.checks[following]) warn(s, 'pace', 'Practice a steady gap', 'Stay near traffic speed, at least 40 mph here, with a three-second gap for four seconds.')
    s.done = true
    s.passed = !s.errors.length && s.checks.every(Boolean)
    s.cruise = 0
  }
}
