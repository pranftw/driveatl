import {startLesson,free,course,updateCity,signalCar} from './lessons.js'
import {initFree} from './freeDrive.js'
import {initHighway,updateHighway} from './highway.js'
import {initMove,updateMove} from './moveOver.js'
import {initCircle,updateCircle} from './roundabout.js'
export const routeById=id=>[...course,free].find(m=>m.id===id)
export function start(m){
  const s=startLesson(m)
  if(m.free)initFree(s)
  if(m.move)initMove(s)
  else if(m.highway)initHighway(s)
  if(m.circle)initCircle(s)
  return s
}
export function press(s,name){
  if(name==='signalL'||name==='signalR')signalCar(s,name==='signalL'?-1:1)
  if(name==='lights')s.lamps=s.lamps==='low'?'high':s.lamps==='high'?'off':'low'
  if(['forward','backward','cruise','signalL','signalR'].includes(name))s.moving=true
}
export function tick(s,keys,dt,assist){
  if(!s.moving||s.done||s.impact)return
  const next=s.m.circle?updateCircle:s.m.move?updateMove:s.m.highway?updateHighway:updateCity
  next(s,keys,dt,assist)
}
export function restore(snapshot){
  const m=routeById(snapshot?.m?.id)
  if(!m||snapshot.done||snapshot.impact||!snapshot.car||!Array.isArray(snapshot.traffic))return
  const s=start(m)
  if(snapshot.traffic.length!==s.traffic.length)return
  // Only live state comes from storage. Load instructions from the current build.
  return Object.assign(s,snapshot,{m})
}
