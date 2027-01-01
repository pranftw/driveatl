import {course,signalCar,updateCity} from './lessons.js'

// Use the same stop line, braking model, camera and turn path as the lessons.
// The practice street is empty and time waits for the learner between actions.
export const tour={
  ...course.find(m=>m.id==='right'),id:'tour',tour:true,z:100,start:42,
  title:'Your first turn',
  note:'Follow the highlighted controls to make a right turn. We’ll pause at each step so you can take your time.'
}
export const steps=[
  ['signalR','Signal right','Let others know you’re turning.'],
  ['forward','Hold to accelerate','Approach the white stop line.'],
  ['brake','Hold the brake','Stop before the white line.'],
  ['lookL','Look left','Check for approaching traffic.'],
  ['lookR','Look right','Watch for people walking or biking.'],
  ['lookL','Look left again','Check for traffic again.'],
  ['right','Steer right','Stay close to the curb.'],
  ['forward','Make the turn','Hold to accelerate.']
]
export function cue(s){return steps[s.stage][0]}
export function tryControl(s,name){
  if(s.done||s.impact||name!==cue(s))return
  s.moving=true
  if(name==='signalR'){
    signalCar(s,1)
    s.stage++
  }
}
export function tourTick(s,keys,dt){
  const key=cue(s)
  if(key==='lookL'||key==='lookR'){
    if(!s.glance&&!keys[key])return
    s.glance=key
    s.elapsed+=dt
    s.time+=dt
    if(s.elapsed>=.72){
      s.elapsed=0
      s.glance=null
      s.stage++
    }
    return
  }
  // A speed cap keeps the first approach inside the braking distance for
  // this stop window. Releasing a pedal freezes the exercise until resumed.
  if(!keys[key])return
  updateCity(s,{[key]:true},dt,true)
  s.car.speed=Math.min(6.15,s.car.speed)
  if((s.stage===1&&s.distance<=4.25)||(key==='brake'&&s.stopped&&s.car.speed===0)||(key==='right'&&s.beginTurn))s.stage++
}
