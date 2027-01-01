import {gearControls} from './transmission.js'
import {updateDirections,validateNavigation} from './directions.js'
import {tour,tryControl,tourTick,steps} from './walkthrough.js'
import {midtown,initMidtown,updateMidtown} from './midtown.js'
import {yard,initLot,updateLot} from './lot.js'
import {startLesson,free,course,updateCity,signalCar} from './lessons.js'
import {initFree} from './freeDrive.js'
import {initHighway,updateHighway} from './highway.js'
import {initMove,updateMove} from './moveOver.js'
import {initCircle,updateCircle} from './roundabout.js'
export const routes=[...course,...yard]
export const scoredRoutes=[...routes,midtown]
export const routeById=id=>[...scoredRoutes,free,tour].find(m=>m.id===id)
export function start(m,variant=0){
  const s=startLesson(m,variant)
  if(m.tour)Object.assign(s,{stage:0,elapsed:0,glance:null})
  if(m.lot)initLot(s)
  if(m.midtown)initMidtown(s,variant)
  if(m.free)initFree(s)
  if(m.move)initMove(s)
  else if(m.highway)initHighway(s)
  if(m.circle)initCircle(s)
  return s
}
export function press(s,name){
  if(s.m.tour)return tryControl(s,name)
  if(name==='signalL'||name==='signalR')signalCar(s,name==='signalL'?-1:1)
  if(name==='lights')s.lamps=s.lamps==='low'?'high':s.lamps==='high'?'off':'low'
  if(['forward','backward','cruise','signalL','signalR'].includes(name)||(s.m.lot&&name==='rear'))s.moving=true
}
export function tick(s,keys,dt,assist){
  if(!s.moving||s.done||s.impact)return
  if(s.m.tour)return tourTick(s,keys,dt)
  const next=s.m.midtown?updateMidtown:s.m.lot?updateLot:s.m.circle?updateCircle:s.m.move?updateMove:s.m.highway?updateHighway:updateCity
  next(s,gearControls(s,keys),dt,assist)
  if(s.nav)updateDirections(s)
}
export function restore(snapshot){
  const m=routeById(snapshot?.m?.id)
  if(!m||snapshot.done||snapshot.impact||!snapshot.car||!Array.isArray(snapshot.traffic))return
  if(snapshot.gear!=null&&!['P','R','N','D'].includes(snapshot.gear))return
  if(m.tour&&(!Number.isInteger(snapshot.stage)||!steps[snapshot.stage]))return
  const s=start(m,snapshot.variant)
  if(['tie','four','gaps'].includes(m.id)&&snapshot.variant!==s.variant)return
  if(m.id==='four'&&(!Number.isInteger(snapshot.scans)||snapshot.scans<0||snapshot.scans>3))return
  const validCar=c=>c&&['x','z','h','spin'].every(k=>Number.isFinite(c[k]))
  const run=snapshot.run
  if(run&&(!Array.isArray(run.ids)||![5,8].includes(run.ids.length)||!Number.isInteger(run.index)||
      run.ids[run.index]!==m.id||!run.ids.every(id=>routes.includes(routeById(id)))||!Number.isInteger(run.hits)||
      run.hits<0||run.hits>run.index||
      (run.missed!=null&&(!Array.isArray(run.missed)||run.missed.length!==run.index-run.hits||
       !run.missed.every(id=>run.ids.slice(0,run.index).includes(id))))))return
  if(snapshot.traffic.length!==s.traffic.length||!snapshot.traffic.every(validCar)||
     !Array.isArray(snapshot.errors)||!validCar(snapshot.car)||
     !Array.isArray(snapshot.checks)||snapshot.checks.length!==3||!Number.isFinite(snapshot.time)||
     ['speed','engine','steer','roll','signal','rpm'].some(k=>!Number.isFinite(snapshot.car[k]))||
     ['route','lot','circle','road','move','notices'].some(k=>s[k]&&(!snapshot[k]||typeof snapshot[k]!=='object'))||
     Object.keys(s).some(k=>s[k]!=null&&snapshot[k]===undefined))return
  // Only live state comes from storage. Load instructions from the current build.
  Object.assign(s,snapshot,{m})
  if(validateNavigation(s))return s
}
