import * as THREE from 'three'
import { automobile, batch, box, group, label, mesh, paintText } from './models.js'
import { gapInLane, initHighway, shiftTip, stepFreeway } from './highway.js'
import { mph, praise, warn } from './lessons.js'

const patrolDistance = 620, start = 280, finish = 850

export function initMove(s) {
  initHighway(s)
  Object.assign(s.car, { x: 10.5, z: -start, speed: 50 / mph })
  Object.assign(s.road, { lane: 2, merged: true })
  s.cruise = 50
  s.police = { x: 13.32, z: -patrolDistance, h: 0 }
  s.move = { clearTime: 0, hadGap: false, fallback: false }
  s.distance = patrolDistance - start
  s.status = 'W · Approach the flashing lights'
  // Keep the lane beside the incident clear ahead. The driver approaching in
  // the middle lane can catch up if the learner slows before moving over.
  for (const car of s.traffic) car.z -= start
  const positions = [
    [2.5, 455, 24.3], [10.5, 94, 20], [10.5, -55, 20],
    [6.5, 367, 23.5], [6.5, 196, 24.45], [6.5, 39, 23.9],
    [2.5, 301, 24.5], [2.5, 140, 24.5]
  ]
  positions.forEach(([x, d, v], i) => Object.assign(s.traffic[i], { x, z: -d, v, target: v }))
  return s
}

function coach(s, ahead, open, assist) {
  const {car: c, road: r} = s
  if (ahead < -14) {
    if (s.gap !== null && s.gap < 3) return 'Ease off · Restore a 3 s gap'
    return 'Continue in your lane'
  }
  if (r.shift) return 'Leave a lane clear for responders'
  if (c.x <= 7.65) return 'Keep the right lane clear'
  if (ahead > 230) return 'Patrol car ahead · Check traffic'
  if (!open) return 'Gap blocked · Slow below 55 mph'
  if (ahead < 42) return 'Slow now · Be ready to stop'
  if (!s.checks[1] && c.signal !== -1) return 'Stopped police · Q to signal left'
  return shiftTip(s, -1, assist, true)
}

export function updateMove(s, keys, dt, assist = true) {
  if (s.time === 0 && keys.cruise) s.road.heldCruise = true
  if (!stepFreeway(s, keys, dt, assist)) return
  const {car: c, move, road: r} = s
  const ahead = c.z - s.police.z
  s.distance = Math.max(0, ahead)
  const clear = c.x <= 7.65
  const open = gapInLane(s, 1).open
  if (ahead <= 230 || clear) {
    if (!s.checks[0] && !clear) praise(s, 'Flashing lights ahead', 'Check for traffic to your left. Leave one clear lane beside the stopped patrol car when safe.')
    s.checks[0] = true
  }
  // Grade the opening on approach, not a last-second gap alongside the scene.
  // A complete assisted shift takes 36 m and the lane must stay clear to pass.
  if (ahead <= 200 && ahead >= 48 && r.lane === 2) {
    move.clearTime = open ? move.clearTime + dt : 0
    if (move.clearTime > 2.5) move.hadGap = true
  }
  if (clear && !s.checks[1]) {
    s.checks[1] = true
    praise(s, 'Buffer lane created', 'Stay in this lane until you have passed the stopped vehicle.')
  }
  if (ahead <= 9 && ahead >= -14 && !clear) {
    if (move.hadGap || s.checks[1] && !move.fallback) {
      warn(s, 'move-over', 'Move over when safe', 'A lane change was available. Signal, check the mirror and left blind spot, then leave one lane clear beside the patrol car.')
    } else if (c.speed * mph >= s.limit) {
      warn(s, 'slow-down', 'Slow below the limit', 'When moving over is unsafe, slow below the speed limit to a safe speed and prepare to stop.')
    } else {
      move.fallback = true
      s.checks[1] = true
    }
  }
  if (ahead < -14 && !s.checks[2]) {
    s.checks[2] = true
    if (!s.errors.length) {
      if (move.fallback) praise(s, 'Slowed with no safe gap', 'If a lane change is unsafe, pass cautiously below the limit and be ready to stop.')
      else praise(s, 'Safely past the patrol car', 'The same rule applies to stopped utility and sanitation vehicles with warning lights.')
    }
  }
  s.status = coach(s, ahead, open, assist)
  if (-c.z >= finish) {
    s.done = true
    s.passed = !s.errors.length && s.checks.every(Boolean)
    s.cruise = 0
  }
}

function decal() {
  return paintText((ctx, w, h) => {
    ctx.fillStyle = '#faf8ee'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#c99838'
    ctx.fillRect(0, h - 19, w, 12)
    ctx.fillRect(0, 7, w, 12)
    ctx.textAlign = 'center'
    ctx.font = 'italic 900 98px Arial, sans-serif'
    ctx.fillStyle = '#192843'
    ctx.fillText('POLICE', w / 2, h - 27, w - 20)
  })
}

function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d')
  const blur = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  blur.addColorStop(0, '#fff')
  blur.addColorStop(.24, 'rgba(255,255,255,.78)')
  blur.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = blur
  ctx.fillRect(0, 0, 96, 96)
  return new THREE.CanvasTexture(canvas)
}

export function policeCar(scene) {
  const root = group(scene)
  const {root: sedan} = automobile(root, 0x142944)
  // Fit between the edge stripe and guardrail. The blue body and gold stripe
  // distinguish the parked car from moving traffic even between light pulses.
  sedan.scale.x = .79
  const trim = group(sedan)
  const paint = decal()
  label(trim, paint, 0, .55, 2.232, 1.28, .248)
  for (const side of [-1, 1]) {
    label(trim, paint, side * .999, .643, -.022, 1.72, .445).rotation.y = side * Math.PI / 2
    box(trim, 0xd19c38, side * .986, .808, .065, .042, .072, 3.52)
    box(trim, 0x252e3b, side * .492, 1.53, -.012, .09, .16, .19)
    box(trim, 0x262c32, side * .475, .52, -2.33, .072, .82, .115)
  }
  box(trim, 0x172333, 0, 1.59, -.012, 1.59, .086, .294, .025)
  box(trim, 0x151a29, .66, 1.39, 1.885, .029, .84, .028).rotation.x = .12
  box(trim, 0xf3a91d, 0, .39, 2.23, 1.74, .065, .023)
  box(trim, 0x29323c, 0, .55, -2.36, .92, .071, .069)
  batch(trim)
  const cones = group(root)
  for (const z of [4.5, 8, 11.5]) {
    const x = -.11 - z * .033
    box(cones, 0x37363b, x, .077, z, .5, .105, .51, .025)
    mesh(cones, new THREE.CylinderGeometry(.046, .198, .645, 12), 0xff6118, x, .445, z)
    mesh(cones, new THREE.CylinderGeometry(.089, .118, .114, 12), 0xfffbea, x, .605, z)
  }
  batch(cones)
  const glow = glowTexture()
  const lights = [-1, 1].map(side => {
    const color = side < 0 ? 0x1472ff : 0xfa1d27
    const led = new THREE.MeshBasicMaterial({color})
    for (const x of [.11, .29, .47, .65]) box(trim, led, side * x, 1.693, -.012, .167, .15, .29, .022)
    box(trim, led, side * .516, .81, 2.24, .55, .111, .036)
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: glow, color, transparent: true, depthWrite: false, fog: false}))
    sprite.position.set(side * .45, 1.71, .16)
    sprite.scale.set(2.8, 1.85, 1)
    // Keep the signal visible from the point where a driver can plan a lane change.
    sprite.onBeforeRender = (_renderer, _scene, camera) => {
      const scale = 1 + Math.min(2.3, Math.max(0, camera.position.distanceTo(root.position) - 40) / 75)
      sprite.scale.set(2.8 * scale, 1.85 * scale, 1)
    }
    trim.add(sprite)
    return {sprite, led, color}
  })
  root.userData.update = t => {
    // Soft alternating pulses without a rapid full-screen strobe.
    for (const [i, lamp] of lights.entries()) {
      const intensity = (.5 + .5 * Math.cos(t * 9.5 + i * Math.PI)) ** 1.8
      lamp.sprite.material.opacity = .14 + .85 * intensity
      lamp.led.color.setHex(lamp.color).multiplyScalar(.24 + 2.1 * intensity)
    }
  }
  root.userData.update(0)
  return root
}
