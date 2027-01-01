// Rear-axle bicycle model. Distances are in metres, heading zero faces north.
// Only the parallel bay (22 by 10 feet) uses the dimensions in DDS manual §3.
import {warn} from './lessons.js'
import {angleDiff} from './vehicle.js'
const ft=.3048, halfLength=2.21, halfWidth=1, axle=1.3
const {sin,cos,abs,PI}=Math
const backing='Hold V or tap the rear-view control to look back. At a full stop, select R and press the accelerator to reverse. Brake to a stop before selecting D.'
const drills=[
  ['back','Straight backing',0,0,['Look behind while reversing','Back straight about 50 ft','Brake in the marked zone'],
    'Check around the car first. Turn your head and look directly behind throughout straight backing. A backup camera alone can miss a child. '+backing],
  ['parallel','Parallel parking',-.35,-4.68,['Signal right and look back','Reverse into the marked bay','Center the car under 18 in from curb'],
    'Signal right and check all around. Back right to bring the rear in. Then back left to bring the nose in. Stop, straighten and pull forward to center the car. '+backing],
  ['reverse','Reverse parking',0,-2.8,['Signal right and look back','Back right between the cones','Straighten and stop inside the bay'],
    'Some Georgia drivers report a reverse bay park. Check all around, including the front swing. Back toward the space, then straighten as you line up with the stripes. '+backing],
  ['turnabout','Three-point turn',2.3,3,['Signal left and turn across','Stop, look back and reverse right','Drive left, then south into the lane'],
    'Only turn around where legal, visible and clear in both directions. Steer left and stop short of the far curb. Check behind, back right, stop and recheck before driving forward. '+backing]
]
export const yard=drills.map(([id,title,x,z,steps,note])=>({id,title,lot:true,x,z,steps,note}))
export function layout(id){
  if(id==='parallel')return {curb:1.16+10*ft,box:[1.16,-11*ft,10*ft,22*ft],goal:[2.91,0,0]}
  if(id==='reverse')return {curb:10.25,box:[4.45,1,5.8,3.2],goal:[7.35,2.6,-PI/2]}
  if(id==='turnabout')return {curb:5.6,box:[-4.6,5,4.2,6.5],goal:[-2.5,8.25,-PI],left:-5.6}
  return {curb:5,box:[-1.8,12.1,3.6,6.28],goal:[0,50*ft,0]}
}
export function cones(id){
  if(id==='turnabout')return []
  const {box:[x,z,w,d],curb}=layout(id)
  // The inside edge of each cone base marks the end of the space.
  return [x,Math.min(x+w,curb-.21)].flatMap(a=>[z-.2,z+d+.2].map(b=>[a,b]))
}
export function initLot(s){
  Object.assign(s.car,{x:s.m.x,z:s.m.z})
  s.limit=4
  s.lot={reversed:false,angle:0,unchecked:0}
  s.status=s.m.id==='turnabout'?'Q  Signal left':s.m.id==='back'?'V  Look back':'E  Signal right'
}
export function roll(c,d){
  const yaw=d*Math.tan(c.steer)/2.65
  const mid=c.h+yaw/2
  c.x+=d*sin(mid)+axle*(sin(c.h+yaw)-sin(c.h))
  c.z+=-d*cos(mid)-axle*(cos(c.h+yaw)-cos(c.h))
  c.h+=yaw
  c.spin-=d/.342
}
const chase=(v,target,by)=>v+Math.max(-by,Math.min(by,target-v))
export function updateLot(s,k,dt,assist){
  const {car:c,m:{id},lot:l,checks}=s
  const {curb,box:[x,z,w,d],goal:[,gz,gh],left=-6}=layout(id)
  const back=id==='back',turn=id==='turnabout',parallel=id==='parallel'
  s.time+=dt
  const dir=k.brake?0:k.backward?-1:k.forward?1:0
  const steer=Number(!!k.right)-Number(!!k.left)
  // Gear selection requires a deliberate stop. Passing through zero between
  // frames while the opposite pedal is down does not count as a stop.
  if(dir*c.speed<-.05)warn(s,'shift','Stop before changing direction','Brake to a full stop before shifting. Check your surroundings again.')
  c.brake=!!k.brake
  c.steer=chase(c.steer,steer*(parallel?.68:.58),dt*3.4)
  // In guided practice, creep when nearing a steering change. The driver
  // still steers, brakes and selects the direction for each part of the turn.
  const careful=parallel?(c.h<-.92&&!l.otherLock||l.otherLock&&c.h>-.106&&dir<0):
    turn?(!l.reversed&&c.h<-1.1||l.reversed&&!l.finalTurn&&c.h<-1.57||c.h<-2.94&&steer!==0):
    !back&&c.h<-1.29&&c.h>-1.59&&!l.straight
  const nearEnd=back?c.z>14.54:id==='reverse'&&l.straight&&c.x>5.94
  let pace=parallel?.9:turn?1.2:1.53
  if(assist&&nearEnd)pace=.68
  else if(assist&&careful)pace=parallel?(c.h<-1.023?.08:.13):.22
  c.speed=chase(c.speed,dir*pace,dt*(k.brake?5:dir?1.65:2.6))
  if(c.speed>0&&l.reversed)l.finalTurn=true
  if(parallel&&c.h<-.6&&steer<0)l.otherLock=true
  if(id==='reverse'&&c.h<-1.45&&!steer)l.straight=true
  roll(c,c.speed*dt)
  const reversing=c.speed<-.02
  if(!back&&c.signal===(turn?-1:1))l.signal=true
  if(!back&&((turn&&c.speed>.1)||(!turn&&reversing))&&!l.started){
    l.started=true
    if(c.signal!==(turn?-1:1))warn(s,'signal','Signal before moving',turn?'Signal left before crossing the road.':'Signal toward the space before you start backing.')
  }
  if(reversing){
    if(!l.reversed&&turn&&c.h>-.6)warn(s,'sequence','Make the first turn','Drive across to the left before reversing right.')
    l.reversed=true
    if(k.rear){l.looked=true;l.unchecked=0}
    else l.unchecked+=dt
    if(l.unchecked>(back?.24:1.1))warn(s,'look','Check behind you',back?'Turn your head and look behind throughout straight backing. Keep V active until stopped.':'Check behind while backing. Use V and scan around you before moving again.')
  }
  const a=cos(c.h),b=sin(c.h)
  const side=halfLength*abs(b)+halfWidth*abs(a),end=halfLength*abs(a)+halfWidth*abs(b)
  if(c.x+side>curb||c.x-side<left||abs(c.z)>23)
    return warn(s,'edge','Outside the practice area','Watch the front swing as well as the rear wheels. Stop short of the curb and adjust in small steps.',true)
  for(const [cx,cz] of cones(id)){
    const dx=cx-c.x,dz=cz-c.z
    const sx=Math.max(0,abs(dx*a+dz*b)-halfWidth),sz=Math.max(0,abs(dx*b-dz*a)-halfLength)
    if(Math.hypot(sx,sz)<.14)return warn(s,'cone','Clipped a cone','Slow down and check both corners as you steer. Leave room for the front to swing out.',true)
  }
  if(back&&abs(c.x)>.64)warn(s,'line','Drifted off line','Use small steering corrections. The guide stripes mark this exercise’s straight corridor.')
  const diff=abs(angleDiff(c.h-gh))
  const inside=c.x-side>=x&&c.x+side<=x+w&&c.z-end>=z&&c.z+end<=z+d
  // Round away floating-point noise before the strict 18-inch comparison.
  const farGap=Math.round((curb-c.x-halfWidth*abs(a)+halfLength*abs(b))/ft*12e6)/1e6
  l.angle=Math.round(diff*180/PI)
  l.gap=Math.floor(farGap*10)/10
  l.feet=Math.round(c.z/ft)
  const parked=inside&&diff<.09&&(!parallel||farGap<18&&abs(c.z-gz)<.6)
  checks[0]=turn?!!l.signal&&c.h<-.65:!!l.looked&&(back||!!l.signal)
  checks[1]=turn?l.reversed&&!!l.looked&&c.h<-1.7:back?c.z>=49*ft:l.reversed&&inside
  checks[2]=turn?parked&&c.speed>0:parked&&c.speed===0
  if(checks[2]&&l.reversed&&(!back||checks[1])){
    s.done=true
    s.passed=!s.errors.length&&checks.every(Boolean)
  }
  if(!assist){s.status='';return}
  if(!back&&!l.started&&!l.signal)s.status=turn?'Q  Signal left':'E  Signal right'
  else if(!k.rear&&(reversing||!l.reversed&&!turn))s.status='V  Look back'
  else if(back){
    if(c.z>z+d-halfLength)s.status='Stop  Pull forward to the box'
    else if(c.speed===0&&c.z<49*ft)s.status=k.rear?'B  Back straight':'V  Look back'
    else s.status=l.feet>=49?'↓  Stop in the box':l.feet+' / 50 ft  Back straight'
  }
  else if(turn){
    if(!l.reversed&&c.h> -1.31)s.status='↑ + ←  Steer left'
    else if(!l.reversed&&c.speed>0)s.status='↓  Stop before reversing'
    else if(!l.finalTurn&&c.h> -1.74)s.status=k.rear?'B + →  Back right':'V  Look back'
    else if(c.speed<0)s.status='↓  Stop before driving forward'
    else s.status=diff>.023?'↑ + ←  Finish the turn':'↑  Drive into the box'
  }else if(parked)s.status='↓  Brake and hold'
  else if(parallel){
    if(!l.otherLock&&c.h> -1.023)s.status='B + →  Back right'
    else if(c.h<-.024)s.status='B + ←  Back left'
    else if(c.speed<0)s.status='↓  Stop and straighten'
    else if(diff>.09||farGap>=18)s.status='Adjust  '+Math.ceil(farGap)+' in from curb'
    else s.status=c.z>0?'↑  Pull forward to center':'V + B  Center the car'
  }else s.status=diff>.026?'B + →  Back right':'B  Straighten into the bay'
}
