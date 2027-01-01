import {warn} from './lessons.js'

const gears=new Set(['P','R','N','D'])
const selected=s=>gears.has(s.gear)?s.gear:'D'
const noBacking=['No reversing on freeways','If you miss an exit, continue to the next legal exit.']
const stopFirst=['Stop before changing direction','Release the accelerator, brake to a full stop and check your surroundings.']

function notice(s,title,reason){
  if(s.message?.title!==title||s.message.until<=s.time)
    s.message={kind:'bad',transmission:true,title,reason,until:(s.time??0)+3}
  return false
}

export function setGear(s,gear,braking=false){
  if(s.m?.tour)return notice(s,'Finish the walkthrough first','Use the highlighted driving controls for this turn.')
  if(!gears.has(gear))return notice(s,'Choose a gear','Select Park, Reverse, Neutral or Drive.')
  if(gear==='R'&&s.m?.highway)return notice(s,...noBacking)
  if(gear!==selected(s)){
    if(s.car.speed!==0)return notice(s,'Stop before shifting','Brake to a complete stop before selecting another gear.')
    if(gear!=='P'&&!braking)return notice(s,'Hold the brake to shift','Keep the brake pedal down while you select a gear.')
    s.car.engine=0
    if(s.cruise)s.cruise=0
    delete s.blockedPedal
  }
  s.gear=gear
  if(s.message?.transmission)s.message=null
  return true
}

// The accelerator is the same physical control in Drive and Reverse.
// Keep the short backing control for existing routines and older saves.
export function gearControls(s,keys){
  const gear=selected(s),car=s.car
  if(s.m?.tour||gear==='D'&&!s.blockedPedal&&!keys.backward&&!(keys.forward&&car.speed<0))return keys
  const k={...keys}
  if(s.blockedPedal&&!keys[s.blockedPedal])delete s.blockedPedal
  if(gear!=='D'||k.backward){
    k.cruise=false
    if(s.cruise)s.cruise=0
  }
  if(gear==='P'||gear==='N'){
    car.engine=0
    if(k.forward||k.backward||keys.cruise)
      notice(s,gear==='P'?'In Park':'In Neutral','Hold the brake at a full stop, then select Drive or Reverse.')
    k.forward=k.backward=false
    if(gear==='P')k.brake=true
    return k
  }
  if(gear==='R'){
    k.backward=!!(k.forward||k.backward)
    k.forward=false
  }
  if(k.backward&&s.m?.highway){
    // Preserve the existing freeway exercise's feedback for the B shortcut.
    if(s.notices)warn(s,'reverse',...noBacking)
    else notice(s,...noBacking)
    k.backward=k.forward=false
    return k
  }
  if(k.backward&&s.circle&&(s.crossed||s.circle.phase!=='approach')){
    // The roundabout exercise handles this attempted maneuver as a hard stop.
    return k
  }
  if(!s.blockedPedal&&((car.speed>0&&k.backward)||(car.speed<0&&k.forward))){
    // A held shortcut must not start the opposite motion as speed reaches zero.
    s.blockedPedal=keys.backward?'backward':'forward'
    if(s.m?.lot&&s.notices)warn(s,'shift',...stopFirst)
    else notice(s,...stopFirst)
  }
  if(s.blockedPedal){
    k.forward=k.backward=false
    car.engine=0
  }
  return k
}
