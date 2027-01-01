// Georgia DDS, Road Skills Test Expectations and Drivers' Manual §3.
// https://dds.georgia.gov/testing-and-training/test-and-exams-information
// https://dds.georgia.gov/drivers-manual
// These are practice sequences. DDS sets the real route and grading. Clutch
// use, posture, physical head checks and overtaking are outside this simulation.
export function mockIds(mode='road',random=Math.random){
  const pick=(...ids)=>ids[Math.floor(random()*ids.length)]
  if(mode==='road'){
    // Always practice all three lot maneuvers, a controlled stop, turns in
    // both directions, yielding to people and vehicles, and following distance.
    const turns=[pick('right','posted'),'left']
    if(random()<.5)turns.reverse()
    return ['back','parallel','turnabout',pick('order','tie'),turns[0],'walk',turns[1],'brakes']
  }
  // DDS manual §§5, 7–9 cover these hazards. The reverse bay is extra
  // practice inspired by learner accounts in RESEARCH.md.
  if(mode==='challenge'){
    // Reserve the later stages for hazards the driver has not already met.
    const visibility=pick('fog','night','nightwalk','fogqueue')
    return [
      'reverse',visibility,pick('blackout','flashred','flashyellow'),
      pick('school','bus','work'),
      visibility==='nightwalk'?pick('red','posted'):pick('red','posted','pedgreen'),
      visibility==='fogqueue'?'rail':pick('brakes','rail'),
      'circle',pick('move','highway','leftExit')
    ]
  }
  throw new RangeError('Unknown mock drive '+mode)
}

// Give the destination alone so the learner decides when to stop or yield.
const destinations={
  back:'Back straight 50 ft',parallel:'Park parallel to the right curb',
  turnabout:'Make a three-point turn',reverse:'Back into the bay on the right',
  left:'Turn left',right:'Turn right',red:'Turn right',posted:'Turn right',pedgreen:'Turn right',
  circle:'Take the second exit',move:'Pass the patrol car',highway:'Take Exit 249D',leftExit:'Take Exit 12 for Piedmont Ave'
}
export function mockObjective(id){
  return destinations[id]||'Continue straight'
}
