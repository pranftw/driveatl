import {cardinal, angleDiff, drive} from './vehicle.js'
import {freeControl, freeLight, grid} from './roads.js'
import {checkSpeed, collide, praise, warn} from './lessons.js'

const lane=2.25, noseAtBar=11.41, quarter=Math.PI/2
const low=grid[0], high=grid[grid.length-1]
const colors=[0x2a72b4,0xde4136,0xe6e9ea,0x337867,0x654e9f,0x304052,0xd9642f,0xb6bac1,0x5c92b9,0x84313f,0x936642,0x294876]
const center=v=>Math.round(v/100)*100
const forward=(a,b,j)=>(b.x-a.x)*j.fx+(b.z-a.z)*j.fz
const lateral=(a,b,j)=>(b.z-a.z)*j.fx-(b.x-a.x)*j.fz
const same=(a,b)=>a&&b&&a.x===b.x&&a.z===b.z
const direction=d=>d>0?'right':'left'

function junction(car) {
  const h=cardinal(car.h),fx=Math.round(Math.sin(h)),fz=-Math.round(Math.cos(h))
  const x=fx?Math.ceil(car.x*fx/100)*100*fx:center(car.x)
  const z=fz?Math.ceil(car.z*fz/100)*100*fz:center(car.z)
  if(x<low||x>high||z<low||z>high)return null
  return {x,z,h,fx,fz,light:freeControl(x,z)==='light',stopAt:null,turn:0}
}
function phase(j,time){
  return j?.light?freeLight(time,j.fx===0):null
}

export function initFree(s) {
  // One car per lane. Distinct offsets keep the first intersection active
  // without placing a vehicle in the player's immediate stopping path.
  s.traffic=[
    [0,119,2,7.2],[50,100,-1,8.4],[-82,100,1,8.1],[0,-54,0,8.9],
    [100,157,0,9.4],[100,34,2,8.7],[149,0,-1,9.3],[-51,0,1,7.8],
    [-100,55,0,8.8],[200,-60,2,8.1],[54,-100,1,9.9],[182,200,-1,8.6]
  ].map(([x,z,dir,v],i)=>{
    const h=dir*quarter,fx=Math.round(Math.sin(h)),fz=-Math.round(Math.cos(h))
    const t={x:x-fz*lane,z:z+fx*lane,h,fx,fz,v,cruise:v,spin:0,brake:false,color:colors[i]}
    t.target=junction(t)
    return t
  })
  s.freeCrossings=0
  s.turnPath=null
  s.freeLatch=0
  nextJunction(s)
  return s
}
function nextJunction(s){
  s.approach=junction(s.car)
  s.crossed=s.stopped=s.busy=false
  s.light=phase(s.approach,s.time)
  if(s.approach){
    s.approach.errors=s.errors.length
    s.distance=forward(s.car,s.approach,s.approach)-noseAtBar
    s.status=s.approach.light?'Traffic signal ahead':'All-way stop ahead'
  }else{
    s.distance=null
    s.status='District edge · road loops'
  }
}

// Stop order is based on actual stops at the line, including the player's.
// For a near tie, a driver approaching from the right goes first.
function before(a,b,now=0) {
  if(a.stopAt===null)return false
  if(b.stopAt===null)return true
  // Four simultaneous arrivals can form a cycle of cars yielding to the
  // right. After an extended standstill, break that tie by arrival time.
  if(Math.abs(a.stopAt-b.stopAt)<.3&&now-Math.max(a.stopAt,b.stopAt)<5){
    const onRight=a.fx*b.fz-a.fz*b.fx
    if(onRight!==0)return onRight>0
  }
  return a.stopAt<b.stopAt
}
function blocked(s,t,j) {
  const p=s.approach,c=s.car
  const side=Math.abs(lateral(t,c,t))
  if(Math.abs(forward(c,j,j))<11.25&&side<7.7){
    const parallel=Math.abs(Math.cos(c.h-t.h))>.86
    if(!parallel||side<3.1||s.turnPath)return true
  }
  if(!j.light&&same(p,j)){
    // A learner may stay parked at the line. After both drivers have been
    // stationary for several seconds, cross traffic can cautiously proceed.
    const waiting=s.stopped&&c.speed===0&&j.stopAt!==null&&s.time-Math.max(p.stopAt,j.stopAt)>=5
    if(s.crossed||before(p,j)&&!waiting)return true
  }
  for(const other of s.traffic){
    if(t===other)continue
    const k=other.target
    if(Math.abs(j.x-other.x)<9.6&&Math.abs(j.z-other.z)<9.6&&j.fx!==other.fx&&j.fz!==other.fz)return true
    if(!j.light&&same(k,j)&&(k.entered||before(k,j,s.time)))return true
  }
  return false
}

function updateTraffic(s,dt) {
  for(const t of s.traffic){
    let maxDistance=Infinity,desired=t.cruise
    const j=t.target
    if(j&&!j.entered){
      const gap=forward(t,j,j)-12.04
      const light=phase(j,s.time)
      if(!j.light&&gap<=.035&&t.v<.1&&j.stopAt===null)j.stopAt=s.time
      if(light===1&&!j.yellowSeen){
        j.yellowSeen=true
        j.clearYellow=t.v>1.2&&gap<t.v*t.v/7&&phase(j,s.time+(gap+.8)/t.v)!==0
      }
      const hold=j.light?light===0||light===1&&!j.clearYellow:j.stopAt===null||s.time-j.stopAt<.95
      if(hold||gap<16&&blocked(s,t,j))maxDistance=Math.max(0,gap)
      else if(gap<=.05)j.entered=true
    }
    // A following driver responds to the nearest vehicle before the line
    // and keeps a physical standstill gap even when the player brakes hard.
    const c=s.car
    const ahead=forward(t,c,t)
    if(ahead>0&&ahead<48&&Math.abs(lateral(t,c,t))<2.53){
      const room=Math.max(0,ahead-5.95)
      const leader=Math.max(0,c.speed*Math.cos(t.h-c.h))
      desired=Math.min(desired,Math.max(0,room/1.75+.22*leader))
      maxDistance=Math.min(maxDistance,room)
    }
    desired=Math.min(desired,Math.sqrt(6.9*maxDistance))
    const v=Math.max(0,t.v+Math.max(-dt*5.8,Math.min(dt*2.62,desired-t.v)))
    const step=Math.min(v*dt,maxDistance)
    // Derive lamp state from actual deceleration in m/s² at every refresh rate.
    const speed=dt?step/dt:v
    t.brake=t.v-speed>.45*dt||speed<.12
    t.v=speed
    t.x+=step*t.fx;t.z+=step*t.fz
    t.spin-=step/.342
    if(j&&forward(t,j,j)<-.2)t.target=junction(t)
    if(!t.target){
      const axis=t.fx?'x':'z',dir=t.fx||t.fz
      if((t[axis]-(dir>0?high:low))*dir>61){
        const destination=(dir>0?low:high)-61*dir
        if(Math.abs(c[axis]-destination)>24||Math.abs(lateral(t,c,t))>4){
          t[axis]=destination
          t.target=junction(t)
        }
      }
    }
  }
}

// Cubic arcs start on the incoming heading and finish tangent to the
// destination lane. The table turns distance travelled into curve progress.
function turnPath(c,j) {
  const dir=j.turn, h=j.h+dir*quarter
  const reach=dir>0?7.25:8.3
  const x=j.x-dir*(j.fz*reach+j.fx*lane)
  const z=j.z+dir*(j.fx*reach-j.fz*lane)
  const incoming=Math.max(1.55,(forward(c,j,j)-dir*lane)*.555)
  const outgoing=Math.max(1.85,(reach-dir*lateral(j,c,j))*.555)
  const ax=c.x+Math.sin(c.h)*incoming,az=c.z-Math.cos(c.h)*incoming
  const bx=x+j.fz*dir*outgoing,bz=z-j.fx*dir*outgoing
  const points=[{x:c.x,z:c.z,h:c.h,d:0}]
  for(let i=1;i<=32;i++){
    const u=i/32,v=1-u,prev=points[i-1]
    const px=v**3*c.x+3*v*v*u*ax+3*v*u*u*bx+u**3*x
    const pz=v**3*c.z+3*v*v*u*az+3*v*u*u*bz+u**3*z
    const dx=v*v*(ax-c.x)+2*u*v*(bx-ax)+u*u*(x-bx)
    const dz=v*v*(az-c.z)+2*u*v*(bz-az)+u*u*(z-bz)
    points.push({x:px,z:pz,h:i===32?h:Math.atan2(dx,-dz),d:prev.d+Math.hypot(px-prev.x,pz-prev.z)})
  }
  return {points,dir,d:0}
}
function steer(s,keys,dt,assist) {
  const c=s.car,j=s.approach
  const dir=(keys.right?1:0)-(keys.left?1:0)
  if(!dir||s.freeLatch!==dir)s.freeLatch=0
  const dist=j?forward(c,j,j):Infinity
  if(j&&!j.finished&&!s.turnPath){
    if(!assist||dist>33||c.speed<-.1)j.turn=0
    if(assist&&dir&&!s.freeLatch&&dist<=32&&dist>(dir>0?1.65:-1.3)
      &&Math.abs(lateral(j,c,j)-lane)<1.83&&Math.abs(angleDiff(c.h-j.h))<.53&&c.speed>=0)j.turn=dir
    if(j.turn&&dist<=6.85){
      s.turnPath=turnPath(c,j)
      s.freeLatch=j.turn
    }
  }
  const path=s.turnPath
  const lock=path||j?.turn||s.freeLatch
  drive(c,lock?{...keys,left:false,right:false}:keys,dt,assist)
  if(!path)return
  path.d+=c.speed*dt
  const {points}=path, end=points[32]
  if(path.d>=end.d||path.d<0){
    const p=path.d<0?points[0]:end
    const extra=path.d<0?path.d:path.d-end.d
    c.h=p.h;c.steer=0
    c.x=p.x+Math.sin(c.h)*extra;c.z=p.z-Math.cos(c.h)*extra
    s.turnPath=null
    if(path.d<0)j.turn=0
    else j.finished=true
    return
  }
  let i=1
  while(i<32&&points[i].d<path.d)i++
  const a=points[i-1],b=points[i],k=(path.d-a.d)/(b.d-a.d)
  c.x=a.x+(b.x-a.x)*k;c.z=a.z+(b.z-a.z)*k
  c.h=a.h+angleDiff(b.h-a.h)*k
  c.steer=path.dir*.32
}

function trafficRisk(s,j,turn){
  for(const t of s.traffic){
    const gap=forward(t,j,t)
    if(gap< -7||gap>40||Math.abs(lateral(j,t,t))>4)continue
    const facing=t.fx*j.fx+t.fz*j.fz
    if(facing===1||facing===-1&&turn!==-1)continue
    if(!j.light&&same(t.target,j)&&before(t.target,j))return true
    if(gap<11.4||t.target?.entered&&same(t.target,j))return true
    if(j.light&&phase(t.target,s.time)!==2&&!t.target?.clearYellow)continue
    const seconds=facing===-1?(s.crossed?2.1:4.35):3.25
    if(j.light&&gap<t.v*seconds+5)return true
  }
  return false
}

function monitor(s,j) {
  const c=s.car,dist=forward(c,j,j),side=lateral(j,c,j)
  s.distance=dist-noseAtBar
  s.light=phase(j,s.time)
  const intended=j.turn||c.signal
  if(!s.crossed){
    if(s.distance>=-.04&&s.distance<4.6&&c.speed===0&&!s.stopped){
      s.stopped=true;j.stopAt=s.time
      if(!j.light||s.light===0)praise(s,'Full stop','Check both ways before entering.')
    }
    if(s.distance>5){s.stopped=false;j.stopAt=null}
    s.busy=trafficRisk(s,j,intended)
    const action=j.turn?' · '+direction(j.turn):''
    if(s.light===0)s.status=s.stopped?(intended===1?'Red · yield before right':'Red · wait for green'):'Red · stop'+action
    else if(s.light===1)s.status='Yellow · prepare to stop'
    else if(!j.light&&!s.stopped)s.status='All-way stop'+action
    else if(s.busy)s.status='Yield to traffic'
    else if(j.turn)s.status='Turn '+direction(j.turn)+' when clear'
    else s.status=j.light?'Green · check traffic':'Proceed when clear'
    if(s.distance>=-.04)return
    s.crossed=true
    j.signal=c.signal
    j.signalAge=s.signalAge
    j.onRed=s.light===0
    if(!j.light&&!s.stopped)warn(s,'stop','Rolling stop','Bring the car to a full stop behind the white bar at every STOP sign.')
    else if(j.onRed&&!s.stopped)warn(s,'red','Red light','Stop at the line. A right on red requires a full stop and a clear path.')
    else if(s.busy&&(!j.light||intended!==-1)){
      // At an all-way stop a left-turning learner must also yield before
      // entering, even if cross traffic will be clear by the actual turn.
      j.yieldViolation=true
      warn(s,'yield','Yield to traffic','Let vehicles with priority clear the intersection before proceeding.')
    }
  }
  if(dist>noseAtBar+.2&&c.speed<0){
    j.stopAt=null
    s.stopped=s.crossed=false
    return
  }
  const delta=angleDiff(c.h-j.h)
  if(!j.checked&&Math.abs(delta)>.22){
    j.checked=true
    if(delta<0&&!j.yieldViolation&&trafficRisk(s,j,-1))warn(s,'left','Yield before turning left','Wait for approaching traffic to clear before crossing the opposite lane.')
    if(j.signal!==Math.sign(delta)||j.signalAge<.3)warn(s,'signal','Signal before turning','Signal left with Q or right with E before reaching the intersection.')
  }
  if(j.onRed&&dist<2&&!s.turnPath&&delta<.26){
    warn(s,'red','You entered on red','Wait for green to go straight or left at this two-way street.')
    j.onRed=false
  }
  s.status=j.turn?'Finish the '+direction(j.turn)+' turn':'Clear the intersection'
  if((dist< -9||Math.abs(side)>9)&&!s.turnPath){
    const turn=Math.round(delta/quarter)
    if(j.onRed&&turn!==1)warn(s,'red','You entered on red','A full stop does not authorize going straight or left on red here.')
    if(turn&&j.signal!==Math.sign(turn))warn(s,'signal','Signal before turning','Signal left with Q or right with E before reaching the intersection.')
    if(turn&&dist*turn<.98)warn(s,'lane','Check your destination lane','Finish your turn to the right of the yellow centerline.')
    if(!turn&&j.signal)warn(s,'mislead','Cancel the signal','A turn signal can make others think you will leave your lane.')
    s.freeCrossings++
    if(j.errors===s.errors.length)praise(s,turn?'Good '+direction(turn)+' turn':'Intersection cleared',turn?'You finished in the right lane.':'Keep scanning for changing signs and signals.')
    c.signal=0;s.signalAge=0
    nextJunction(s)
  }
}

function wrap(s) {
  const c=s.car
  for(const axis of ['x','z']){
    const edge=c[axis]>high+38?1:c[axis]<low-38?-1:0
    if(!edge)continue
    const target=edge===1?low-38:high+38
    const other=axis==='x'?'z':'x'
    if(s.traffic.some(t=>Math.abs(t[axis]-target)<14&&Math.abs(t[other]-c[other])<3.4)){
      c[axis]-=edge*.4;c.speed=0;c.engine=0
      s.status='Wait for a safe opening'
      return
    }
    c[axis]=target
    s.wrapped=true
    nextJunction(s)
    praise(s,'Practice district loop','You are back on the opposite side of the grid.')
    return
  }
}

export function freeDrive(s,keys,dt,assist=true) {
  const c=s.car
  steer(s,keys,dt,assist)
  updateTraffic(s,dt)
  checkSpeed(s,dt)
  collide(s)
  if(s.impact)return
  const ox=c.x-center(c.x),oz=c.z-center(c.z)
  if(Math.min(Math.abs(ox),Math.abs(oz))>4.26)
    return warn(s,'curb','Off the street','Slow down before the turn and stay clear of the curb.',true)
  if(Math.max(Math.abs(ox),Math.abs(oz))>8.5){
    const h=cardinal(c.h)
    if(ox*Math.cos(h)+oz*Math.sin(h)<.95)
      warn(s,'wrong','Keep right','Drive to the right of the yellow lines. Oncoming traffic belongs on your left.')
  }
  if(Math.max(c.x,c.z)>high+38||Math.min(c.x,c.z)<low-38)return wrap(s)
  if(!s.approach&&junction(c))nextJunction(s)
  if(s.approach)monitor(s,s.approach)
}
