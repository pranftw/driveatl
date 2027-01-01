import {newCar,drive} from './vehicle.js'
import {freeDrive} from "./freeDrive.js"
import {yieldLine} from './roads.js'
const lane=2.25,bumper=2.21,stopWindow=4.6,stopBar=9.2
export const mph=2.236936292
const stops='Stop before the white line'
const through='Drive straight through when clear'
const signal='Signal right before the turn'
const right='Turn into the right lane'
const vehicles=[0x2a72b4,0xde4136,0xe6e9ea,0x337867,0x654e9f,0x304052,0xd9642f,0xb6bac1]
function lesson(id,title,control,steps,note,x,z,extra={}){
  return {id,title,control,steps,note,x,z,start:50,turn:0,...extra}
}
export const lessons=[
  lesson('intro','Right-side driving','stop',['Stay right of the yellow lines',stops,through],
    'In Georgia, keep the yellow centerline on your left. Stop with your front bumper behind the bar, check both sides and yield before crossing.',0,100,{start:42,sign:'stop'}),
  lesson('order','Four-way stops','stop',[stops,'Yield to the car on your right',through],
    'At an all-way stop, the first to arrive normally proceeds first. For a tie, yield to the driver on your right. Pedestrians come first.',100,0,{sign:'allWay'}),
  lesson('right','Right turns','stop',[signal,stops,right],
    'This is the short turn in the US. Stay close to the right curb. Check for people walking and bikes continuing straight before you turn.',0,0,{turn:1,sign:'stop'}),
  lesson('green','Traffic signals','light',['Approach the red light',stops,'Check for traffic on green'],
    'A green light allows you to proceed when the way is clear. Yield to anyone still in the intersection. Yellow warns that red is next. Stop if you can do so safely.',100,100,{sign:'signalAhead'}),
  lesson('left','Left turns','light',['Signal left early','Yield to oncoming traffic','Turn left into the nearest lane'],
    'Left is the long turn across oncoming traffic. On a circular green, yield first, keep your wheels straight while waiting and enter the lane nearest the centerline.',100,0,{turn:-1,sign:'signalAhead'}),
  lesson('walk','Pedestrian crossing','walk',['Slow for the crosswalk','Stop for the pedestrian','Proceed when the crossing clears'],
    'Stop and stay stopped for a person in the crosswalk on your half of the road or approaching within one lane of it. Check for more pedestrians before proceeding.',0,100,{sign:'pedestrian'}),
  lesson('red','Right on red','light',[signal,'Stop and yield to cross traffic',right],
    'Unless a sign prohibits it, a right on a steady circular red is optional after a full stop. Yield to all traffic and pedestrians. You can wait for green.',0,0,{turn:1,sign:'redLight'}),
  lesson('posted','No turn on red','light',[signal,'Stop and wait for green',right],
    'A NO TURN ON RED sign removes the usual option. A full stop and a gap in traffic are still insufficient. Wait for green, then check the crosswalk.',-100,100,{turn:1,noRed:true,sign:'noTurnRed'}),
  lesson('yield','Yield to traffic','yield',['Slow at the yield sign','Let cross traffic pass',through],
    'At a yield sign, slow to a safe speed. Stop if necessary to allow traffic through. A stop is optional when the path is completely clear.',100,-100,{sign:'yield'}),
  lesson('school','School zone','stop',['Slow to 15 mph by the sign',stops,through],
    'Read the posted limit and any hours or flashing beacons. There is no single 15 mph limit for every school. This street has a posted 15 mph limit.',0,0,{start:76,sign:'school'}),
  lesson('bus','School bus stop','bus',['Slow for the school bus','Stop before the extended arm','Pass only after the bus resumes'],
    'Both directions stop for a loading school bus on an undivided road. Paint and a center turn lane do not create a median. Opposite traffic across a physical median is exempt.',100,100,{start:77,sign:'school'}),
  lesson('rail','Railroad crossing','rail',['Slow at the warning sign','Stop 15–50 ft from the rail','Wait for gate up and lights off'],
    'When required to stop, leave 15 to 50 feet to the nearest rail. Never bypass a gate. Watch for a second train and make sure you can clear all tracks.',0,100,{start:64,sign:'railroad'}),
  lesson('work','Work zone','stop',['Obey the posted 15 mph limit','Stay clear of cones and stop',through],
    'Orange warns of work ahead. Expect lane shifts, obey flaggers, and observe posted limits even when workers are out of view.',100,0,{start:76,sign:'roadWork'})
]
export const free=lesson('free','City drive','stop',[],'Explore the street grid. Obey signs, use your signals and stop at red lights. The map marks the limits of this practice district.',0,100,{free:true,start:42})
export const highway=lesson('highway','Freeway driving','freeway',['Match speed and merge left','Keep a safe following gap','Keep right for Exit 249D'],
  'Use the entrance lane to match traffic. Yield, signal, check mirrors and your blind spot, then merge into a safe gap. Leave at least three seconds in this exercise. Prepare in the rightmost through lane before Exit 249D opens. Signal and check again, move into the deceleration lane and slow before the bend. A signed left exit needs the left lane.',0,0,{start:0,highway:true,sign:'merge'})
export const leftExit=lesson('leftExit','A signed left exit','freeway',['Keep a three-second gap','Move left for Exit 12','Slow in the exit lane'],
  'Follow the LEFT sign for Piedmont Ave. Signal and check your mirrors and left blind spot before each move. Get into the leftmost through lane before the exit lane opens, then cross the dashes when clear. Slow in the exit lane before the curve. If you miss the opening, take the next exit. This interchange is fictional.',0,0,{start:0,highway:true,leftExit:true,sign:'exitLeft'})
export const hov=lesson('hov','HOV with a passenger','freeway',['Enter over the first dashed line','Keep a three-second gap','Leave at the next opening'],
  'You and one passenger meet the posted HOV 2+ requirement. The diamond marks the reserved lane. Signal, check your mirrors and blind spot, then yield before moving. Enter and leave only through the dashed openings. Never cross the double solid white lines.',0,0,{start:0,highway:true,hov:true,sign:'hovEntry'})
export const solo=lesson('solo','Solo on the Connector','freeway',['Stay out of the HOV lane','Get into the right lane early','Take Exit 249D for Spring St'],
  'You are alone in an ordinary gasoline car. A dashed opening lets eligible vehicles cross, but HOV 2+ still requires at least two people in this car. Stay in the general lanes. Get into the rightmost through lane before the exit lane opens. Signal and check for a gap before each lane change. Slow in the exit lane.',0,0,{start:0,highway:true,hov:true,solo:true,sign:'hovAtlanta'})

export function startLesson(m,variant=0){
  const car=newCar(m.x+(m.highway?14.5:lane),m.z+(m.start??0))
  const s={car,m,time:0,moving:false,paused:false,done:false,passed:false,limit:m.highway?55:25,checks:[false,false,false],scans:0,
    light:m.id==='left'?2:0,crossLight:m.id==='left'?0:2,traffic:[],errors:[],notices:{},status:'',message:null,
    stopped:false,trigger:null,busy:false,freeCrossings:0,signalAge:0}
  if(!m.free&&!m.highway){
    const spawn=(x,z,h,v,i=0)=>s.traffic.push({x:x+m.x,z:z+m.z,h,v,color:vehicles[i],spin:0})
    if(['intro','right','school','posted','work'].includes(m.id))spawn(-lane,17,Math.PI,6.2,0)
    if(m.id==='intro')spawn(-lane,-43,Math.PI,4,1)
    if(m.id==='order')spawn(24,-lane,-Math.PI/2,0,1)
    if(['tie','four','gaps'].includes(m.id))s.variant=variant===1||variant===2?variant:0
    if(m.id==='tie'){
      // Right at the same time, left first, or right after you.
      const side=s.variant===1?-1:1
      spawn(side*[m.start,stopBar+bumper+18,m.start+10][s.variant],-side*lane,-side*Math.PI/2,0)
      s.status='Watch the blue car'
    }
    if(m.id==='four'){
      spawn(m.start,-lane,-Math.PI/2,0,0)
      spawn(-m.start,lane,Math.PI/2,0,1)
      spawn(-lane,-m.start,Math.PI,0,2)
      s.status='Watch all three approaches'
    }
    if(m.id==='gaps'){
      if(s.variant===0)spawn(82,-lane,-Math.PI/2,9.3,0)
      if(s.variant===2){
        spawn(-74,lane,Math.PI/2,10.1,0)
        spawn(94,-lane,-Math.PI/2,8.4,1)
      }
      s.status='Slow for the yield sign'
    }
    if(m.id==='green'||m.id==='red'||m.id==='yield')spawn(-40,lane,Math.PI/2,0,0)
    if(m.id==='left')spawn(-lane,-39,Math.PI,0,1)
    if(m.control==='walk'||m.id==='pedgreen')s.person=5.09
    if(m.id==='pedgreen'){s.light=2;s.crossLight=0}
    if(m.flash!==undefined){s.light=m.flash;s.crossLight=m.flash===-1?-1:1-m.flash}
    if(m.weather){
      s.lamps='off'
      if(!m.queue&&m.control!=='walk')spawn(-lane,15,Math.PI,6.4)
    }
    if(m.queue)spawn(lane,54,0,5.9,1)
    if(m.id==='rail')s.train=-59
    if(m.id==='bus')s.bus=29
  }
  return s
}
export function warn(s,id,title,reason,hard=false){
  if(s.done||s.impact||s.notices[id]>s.time)return
  const err={id,title,reason,at:s.time}
  s.notices[id]=s.time+(s.m.free?8:1e5)
  s.errors.push(err)
  s.message={...err,kind:'bad',until:s.time+4.8}
  if(hard){s.impact=true;s.car.speed=0;s.car.engine=0}
}
export function praise(s,title,reason=''){
  if(s.message?.kind!=='bad'||s.message.until<s.time)
    s.message={title,reason,kind:'good',until:s.time+2.5}
}
export function signalCar(s,dir){
  s.car.signal=dir===s.car.signal?0:dir
  s.signalAge=0
}
function nearLine(s,d){
  const {m,car}=s
  // A learner sitting bumper-to-bumper behind the stopped lead car has
  // not yet reached their own stopping position at the line.
  const threshold=m.id==='rail'?6:m.queue?4:stopWindow
  if(d>threshold&&car.speed<0)s.stopped=false
  if(fullStop(car,d,threshold)&&(m.id!=='four'||car.speed===0)){
    if(!s.stopped)praise(s,'Full stop',s.busy?'Keep waiting for a safe opening.':'Look left, right and left again.')
    s.stopped=true
  }
}
const fullStop=(car,d,threshold=stopWindow)=>d>=-.035&&d<=threshold&&Math.abs(car.speed)<.035
// Pull away at 3 m/s², then cruise at 9 m/s (20 mph).
const distanceFromStop=t=>t<3?1.5*Math.max(0,t)**2:13.5+9*(t-3)
function stopCue(d,car,initial){
  const braking=Math.max(3.6,car.speed*car.speed/13.4+car.speed*.34+1.8)
  return d<=braking?'↓  Brake now':d<8?'Ease up to the line':d<24?'Stop line in '+Math.round(d/.3048)+' ft':initial
}
function stopOrder(s,dt,d){
  const {car,variant,time:t,m}=s,a=s.traffic[0]
  const side=variant===1?-1:1,bar=stopBar+bumper
  const previous=(a.x-m.x)*side
  // Coordinate the approach with the learner. Once both vehicles are
  // near the bar the other driver makes an independent stop and departs.
  if(!s.arrival&&fullStop(car,d))s.arrival={at:t,gap:Math.max(0,d)}
  const arrival=s.arrival
  const elapsed=t-(arrival?.at??t)
  let distance
  if(!arrival){
    distance=variant===1?bar+18*Math.max(0,1-t/3.5)**2:
      Math.min(previous,bar+Math.max(0,d)+(variant===2?10:0))
  }else if(variant===2){
    distance=bar+(arrival.gap+10)*Math.max(0,1-elapsed/2.8)**2
    if(car.z<m.z-6&&elapsed>3.7)arrival.leave??=t
    if(arrival.leave)distance-=distanceFromStop(t-arrival.leave)
  }else{
    const from=bar+(variant===0?arrival.gap:0)
    distance=from-distanceFromStop(elapsed-1.1)
  }
  a.x=m.x+side*distance
  a.v=(previous-distance)/dt
  a.spin-=(previous-distance)/.34
  a.brake=distance>=bar&&a.v<.1
  s.busy=variant!==2&&distance>-6
  if(s.crossed)s.status='Continue straight'
  else if(!arrival||d>stopWindow)s.status=stopCue(d,car,'Watch the blue car')
  else if(s.busy)s.status=variant===1?'Wait. Blue stopped first.':'Tie. Yield to the right.'
  else s.status=variant===2?'You stopped first. Check both ways.':'Check both ways, then go'
}

// DDS §5 gives the two-driver tie rule and says to let others proceed
// if they take your turn. These sequences model observed courtesy, not a
// prescribed winner when everyone has a vehicle to their right.
const departures=[[0],[1,2,0],[2,0]]
const approaches=[[1,0],[-1,0],[0,-1]]
function simultaneousStop(s,dt,d,keys){
  const {m,car,time}=s
  if(!s.arrival&&car.speed===0&&fullStop(car,d))s.arrival={at:time,gap:Math.max(0,d)}
  const order=departures[s.variant]
  const elapsed=time-(s.arrival?.at??time)-1.65
  const from=stopBar+bumper+(s.arrival?.gap??Math.max(0,d))
  // Start the next car only once the previous one is beyond the crosswalk.
  const clearTime=(3+(from+10-13.5)/9)/.8
  const interval=clearTime+.65
  const active=order.find((_,slot)=>elapsed<slot*interval+clearTime)
  for(const [i,other] of s.traffic.entries()){
    const [x,z]=approaches[i]
    const prev=(other.x-m.x)*x+(other.z-m.z)*z
    const slot=order.indexOf(i)
    const age=elapsed-slot*interval
    const distance=!s.arrival?Math.min(prev,from):slot<0?from:from-distanceFromStop(age*.8)
    const change=prev-distance
    other.x-=x*change
    other.z-=z*change
    other.brake=change/dt<.1||change/dt<other.v-.5*dt
    other.v=change/dt
    other.spin-=change/.34
  }
  s.busy=active!==undefined
  if(s.crossed)s.status='Continue straight'
  else if(!s.arrival||d>stopWindow)s.status=stopCue(d,car,'Watch all three approaches')
  else if(elapsed<0)s.status='All four stopped. Wait.'
  else if(s.busy)s.status=['Wait for the car on the right','Wait for the car on the left','Wait for the oncoming car'][active]
  else{
    if(car.speed===0&&!!keys.lookL!==!!keys.lookR)s.scans|=keys.lookL?1:2
    s.status=!(s.scans&1)?'Look left again':!(s.scans&2)?'Look right again':'Go straight when clear'
  }
}

function yieldGap(s,dt,d){
  let conflict
  for(const other of s.traffic){
    const side=other.h<0?1:-1
    other.x-=side*other.v*dt
    other.spin-=other.v*dt/.34
    const distance=side*(other.x-s.m.x)
    // Account for the time needed to cross both lanes at the practice
    // speed. A second car can be close before the first has cleared.
    if(distance>-8&&distance<other.v*4.5+2)conflict??=other
  }
  s.busy=!!conflict
  if(s.crossed)s.status='Continue straight'
  else if(d>18)s.status='Slow for the yield sign'
  else if(conflict)s.status=conflict===s.traffic[1]?'Wait for the second car':
    conflict.h<0?'Yield to traffic from the right':'Yield to traffic from the left'
  else s.status=s.car.speed*mph>12?'Slow to 12 mph or less':'Check both ways, then go'
}
function moveTraffic(s,dt,d,keys){
  const {m,time:t}=s, id=m.id
  const a=s.traffic[0]
  if(s.trigger===null&&d<=(id==='bus'?18:id==='rail'?26:m.control==='walk'?14:17))s.trigger=t
  const elapsed=s.trigger===null?0:t-s.trigger
  if(id==='tie')return stopOrder(s,dt,d)
  if(id==='four')return simultaneousStop(s,dt,d,keys)
  if(id==='gaps')return yieldGap(s,dt,d)
  if(m.queue){
    const gap=a.z-m.z-11.5
    if(gap<=.02&&s.queueTimer===undefined)s.queueTimer=t
    const waiting=t-(s.queueTimer??t)
    const go=waiting>=(m.weather==='fog'?4:2.2)
    a.brake=!go&&gap<4
    a.v=go?Math.min(8,a.v+dt*3):Math.min(5.9,Math.sqrt(2*5.2*Math.max(gap,0)))
    a.z-=a.v*dt
    a.spin-=a.v*dt/.34
    const room=s.car.z-a.z-4.45
    if(!go&&room<2.4&&room>0&&s.car.speed>1.4)
      warn(s,'tail','Too close to stop','Brake sooner. Watch the lead vehicle and leave room for it to stop suddenly.')
    s.busy=!go||a.z>m.z+3
    s.ahead=room
    return
  }else if(m.control==='walk'||id==='pedgreen'){
    // People move from the near curb to the opposite side. Wait for the
    // trailing edge of their body to clear the center of the road.
    const pace=m.weather==='night'||id==='pedgreen'?1.32:1.67
    s.person=5.09-elapsed*pace
    s.busy=s.person>-.45
  }else if(id==='order'){
    a.x=m.x+Math.max(11.3,24-t*5.4)-Math.max(0,elapsed-1.7)**2*1.35
    a.brake=elapsed<1.7&&a.x<=m.x+11.4
    s.busy=a.x>m.x-4
  } else if(id==='bus'){
    s.bus=29+Math.max(0,elapsed-7)*4
    s.busy=elapsed<7
  } else if(id==='rail'){
    s.train=-59+elapsed*11
    s.busy=elapsed<8.6
  } else if(['red','green','yield','left','posted'].includes(id)){
    if(a && id!=='posted'){
      if(id==='left')a.z=m.z-39+elapsed*9.3
      else a.x=m.x-40+elapsed*10.1
    }
    if(id==='left'||id==='yield')s.busy=elapsed<4.92
    else{
      const change=id==='red'?11:6.4
      s.crossLight=elapsed<change-3.4?2:elapsed<change-1.1?1:0
      s.light=elapsed<change?0:2
      s.busy=(id==='red'?elapsed<4.95:s.light===0)
    }
  }else for(const obj of s.traffic){
    if(obj.z<m.z&&obj.z>m.z-13)obj.v=0
    obj.z+=obj.v*dt
  }
  for(const obj of s.traffic)obj.spin-=dt*16
}
function coachTurn(s,keys,dt,guided){
  const {m,car:c}=s, dx=c.x-m.x,dz=c.z-m.z
  const dir=m.turn
  const tap=dir>0?keys.right:keys.left
  // Accept the steering tap anywhere that the coach can award a full stop.
  const ready=dir&&guided&&dz<=stopBar+bumper+stopWindow&&dz>2&&Math.abs(dx-lane)<1.64
  if(!tap)s.turnLatch=false
  if(ready&&tap&&!s.turned)s.beginTurn=true
  const steerHelp=ready&&tap||s.turnPath||s.beginTurn||s.turnLatch
  const previous={x:c.x,z:c.z}
  drive(c,steerHelp?{...keys,left:false,right:false}:keys,dt,guided)
  if(!s.turnPath&&s.beginTurn&&c.z-m.z<=7.5){
    const start=Math.max(3,c.z-m.z)
    const r=Math.max(2.9,start-dir*lane)
    s.turnPath={r,angle:0,x:c.x+dir*r,z:m.z+dir*lane}
  }
  const p=s.turnPath
  if(p){
    p.angle=Math.max(0,p.angle+Math.sign(c.speed)*Math.hypot(c.x-previous.x,c.z-previous.z)/p.r)
    if(p.angle>=Math.PI/2){
      c.h=dir*Math.PI/2;c.steer=0
      c.x=p.x;c.z=p.z
      c.signal=0;s.turnPath=null;s.beginTurn=false;s.turnLatch=true;s.turned=true
      return
    }
    c.h=dir*p.angle
    c.x=p.x-dir*p.r*Math.cos(p.angle)
    c.z=p.z+p.r*(1-Math.sin(p.angle))
    c.steer=dir*.34
  }
}
export function checkSpeed(s,dt){
  const speed=Math.abs(s.car.speed)*mph
  s.above=speed>s.limit+.45?(s.above||0)+dt:0
  if(s.above>.18)warn(s,'speed'+s.limit,'Over the speed limit',`You reached ${Math.round(speed)} mph in a ${s.limit} mph zone. Ease off early and brake before a lower limit begins.`)
}
export function collide(s){
  const {car:c}=s
  for(const t of s.traffic){
    const along=(t.x-c.x)*Math.sin(c.h)-(t.z-c.z)*Math.cos(c.h)
    const side=Math.abs((t.x-c.x)*Math.cos(c.h)+(t.z-c.z)*Math.sin(c.h))
    const crossing=Math.abs(Math.sin(t.h-c.h))>.65
    if(Math.abs(along)<(crossing?3:4.26)&&side<(crossing?3:1.94)){
      warn(s,'collision','Collision with traffic','Leave space, yield to traffic already using the road and check both ways before entering.',true)
    }
  }
}
export function updateCity(s,keys,dt,guided=true){
  const {m,car:c}=s
  if(s.done||s.impact)return
  s.time+=dt
  s.signalAge=c.signal?s.signalAge+dt:0
  if(m.free)return freeDrive(s,keys,dt,guided)
  const line=m.id==='bus'?34:m.control==='yield'?yieldLine:stopBar
  const before=c.z-m.z-bumper-line
  coachTurn(s,keys,dt,guided)
  const dx=c.x-m.x,dz=c.z-m.z
  const d=dz-bumper-line
  s.distance=d
  moveTraffic(s,dt,d,keys)
  if(m.weather){
    s.checks[0]=s.lamps==='low'
    if(s.lamps!=='low'&&Math.abs(c.speed)>.65)
      warn(s,'beams',s.lamps==='off'?'Turn on headlights':'Switch to low beams',m.note)
  }
  if(m.id==='flashyellow'&&d<=6&&d>=0&&c.speed*mph<=15)s.slowed=true
  if(m.id==='school'||m.id==='work')s.limit=dz<=36.2?15:25
  checkSpeed(s,dt)
  collide(s)
  if(s.impact)return
  if(dz>5.2||(!m.turn&&dz< -5.2)){
    if(dx<.99)warn(s,'wrong','Keep right','Your car crossed the yellow centerline. In the US, keep opposing traffic on your left.')
    if(dx>4.02||dx< -4.02)warn(s,'curb','Off the roadway','Keep your wheels on the pavement and clear of the curb.',true)
  }
  if(m.id==='work'&&dx>3.1&&dz<31&&dz>0)warn(s,'cone','You hit a traffic cone','Give the work area more space and stay inside your lane.',true)
  if(dz>m.start+10||Math.abs(dx)>28||dz< -28||Math.abs(dx)>5.36&&Math.abs(dz)>4.16)
    warn(s,'route','Outside the lesson route','Follow the route arrows and stay in your lane. Turn only inside the intersection.',true)
  if(!s.crossed){
    nearLine(s,d)
    if(m.turn&&c.signal===m.turn&&s.signalAge>=.35)s.checks[0]=true
    if(!m.weather&&!m.turn&&(d<=15||s.stopped))s.checks[0]=true
    const crossing=m.control==='walk'
    if(crossing&&s.busy){
      if(c.speed*mph>17&&d<=9)warn(s,'approach','Too fast for this crossing','Ease off and prepare to stop when someone is entering the crosswalk.')
      if(s.stopped&&c.speed>.15){
        warn(s,'yield','Wait for the pedestrian','Stay stopped until the pedestrian has cleared your half of the road.',true)
        return
      }
    }
    if(m.control==='yield'&&d<6&&d>=0&&c.speed*mph<=12)s.slowed=true
    // An uncontrolled crosswalk can clear before a slow driver arrives.
    // A stop sign still requires the driver's own full stop after a queue.
    if(crossing||m.id==='left'||m.id==='pedgreen')s.checks[1]=!s.busy
    else if(m.id==='yield'||m.id==='flashyellow')s.checks[1]=!!s.slowed
    else if(m.id==='gaps'){
      s.checks[0]=!!s.slowed
      s.checks[1]=s.checks[0]&&!s.busy
    }
    else s.checks[1]=s.stopped&&!s.busy
    if(m.id==='order'||m.id==='tie'||m.id==='four')s.checks[0]=s.stopped
    if(m.id==='four')s.checks[1]&&=s.scans===3
    if(d<-.036&&before>=-.05){
      s.crossed=true
      if(!s.busy&&m.control!=='stop'&&m.control!=='yield'&&(m.control!=='light'||s.light===2||s.light===1))s.checks[1]=true
      if(m.id==='flashyellow'&&!s.slowed)warn(s,'caution','Approach with caution','A flashing yellow requires caution. This exercise asks you to slow to 15 mph or less before entering.')
      if(m.turn&&(c.signal!==m.turn||s.signalAge<.35))warn(s,'signal','Missing or late turn signal',`Signal ${m.turn===1?'right with E':'left with Q'} before you turn and keep it on while approaching.`)
      if((m.control==='stop'||m.control==='light'&&(s.light===0||s.light===-1))&&!s.stopped)
        warn(s,'stop','You rolled past the line','Come to a complete stop before the white line, even on an empty road. Watch your front bumper.')
      if(m.control==='yield'&&!s.slowed)warn(s,'yield-speed','Slow down at YIELD','Reduce to a safe speed and prepare to stop. This exercise targets 12 mph or slower.')
      if(m.id==='four'&&!s.busy&&s.scans!==3)warn(s,'scan','Check both sides again','While stopped, use both look controls after moving traffic has cleared.')
      if(s.busy){
        const [title,reason]={
          pedgreen:['Yield even on green','Stop and stay stopped for anyone on your half of the new road or approaching within one lane of it.'],
          brakes:['Yield to the car ahead','Stop behind the car. After the car moves, make your own stop at the line.'],
          bus:['School bus violation','Stop in both directions on this undivided street. Wait for the red lights to turn off, the arm to fold in and children to clear.'],
          rail:['Gate is down','Stay 15–50 ft from the closest rail until signals stop flashing, the barrier is fully raised and all tracks are clear.'],
          walk:['Pedestrian in the crosswalk','Stop and remain stopped for the pedestrian. Watch for someone entering from either side.'],
          posted:['No turn on red','The sign here prohibits a right on red. Wait for a green light and check for pedestrians.'],
          green:['Red light','Stop at the line and wait until the light is green and the intersection is clear.'],
          order:['Wait your turn','The car on the right stopped first or tied with you. Let that vehicle go first.'],
          four:['Let moving traffic clear','All four arrived together. Let the other drivers finish crossing and check both ways again.'],
          gaps:['Wait for a safe gap',s.variant===2?'Look past the first car. A second vehicle is approaching from the right.':'Check both ways and yield to closely approaching traffic from the right.'],
          tie:['Wait your turn',s.variant===1?'The blue car stopped first, even though it came from the left. Wait for it to clear.':'You stopped together. Yield to the driver on your right and wait for the intersection to clear.'],
          left:['Oncoming traffic has priority','A circular green is not a protected left arrow. Yield before turning across approaching traffic.'],
          red:['Yield before turning','A red light requires a full stop. A right turn is optional, and only after yielding to everyone already moving through.'],
          yield:['You failed to yield','Even without a STOP sign, you must let closely approaching traffic go first.']
        }[crossing?'walk':m.queue?'brakes':m.id]||['Wait until clear',m.note]
        if(!['tie','four'].includes(m.id)||s.stopped)warn(s,'yield',title,reason,crossing||['bus','rail','pedgreen'].includes(m.id))
      }
      if(!s.errors.length)praise(s,'Clear to proceed',m.turn?'Follow the arrows through the turn.':'Continue straight in your lane.')
    }
  }
  if(m.turn&&Math.abs(dx)>7){
    if(dx*m.turn<0||dz*m.turn<.88||Math.abs(dz)>4.07)
      warn(s,'lane','Check your destination lane',m.note,true)
    if(Math.abs(dx)>9)c.signal=0
  }
  if(m.turn&&dz< -6.5||!m.turn&&Math.abs(dx)>5.45||m.turn&&dx*m.turn< -5.4)warn(s,'direction','Missed the route',m.turn?'Signal, slow and steer in the direction of the route arrow.':'Continue straight through the intersection.',true)
  if(!s.impact&&(m.turn?dx*m.turn>17:dz<(m.id==='bus'?13:-13))){
    s.checks[2]=true;s.done=true;s.passed=!s.errors.length&&s.checks.every(Boolean)
  }
}
export const move=lesson('move','Move Over','freeway',['Spot the stopped patrol car','Move left when safe','Pass with a clear buffer'], 'For a stopped emergency vehicle with flashing lights, move one lane away if safe. If a lane change is unsafe or impossible, slow below the speed limit and be ready to stop.',0,-280,{start:0,highway:true,move:true,sign:'slower'})
export const circle=lesson('circle','Roundabouts','circle',['Yield to traffic from the left','Pass the first exit','Signal right and take exit 2'],
  'Yield before entering. Go right into the circle and travel counterclockwise, keeping the island on your left. After the first exit, signal right for Peachtree St and steer right to leave.',0,0,{start:76,circle:true,sign:'roundabout'})
export const advanced=[
  lesson('pedgreen','Turning on green','light',[signal,'Yield to the person crossing',right],
    'A circular green does not give you priority over a pedestrian in your path. Stop and stay stopped for anyone on your half of the roadway you’re entering, or approaching within one lane of that half. Check for others before moving.',100,100,{turn:1,sign:'walkSignal'}),
  lesson('flashred','Flashing red','light',['Identify a flashing red',stops,through],
    'A flashing red is a stop signal. Stop completely, yield to cross traffic and proceed when safe. Drivers facing flashing yellow may continue cautiously.',0,0,{sign:'redFlash',flash:0}),
  lesson('flashyellow','Flashing yellow','light',['Identify a flashing yellow','Slow and check for conflicts',through],
    'A flashing yellow means proceed with caution. Slow down and check both ways. You do not have to stop if it is safe to proceed.',100,0,{sign:'yellowFlash',flash:1}),
  lesson('blackout','Signal outage','light',['Identify the dark signal',stops,through],
    'With the signals out in all directions, treat the junction as a four-way stop unless an officer directs you otherwise. Yield to pedestrians and wait your turn.',0,100,{sign:'darkSignal',flash:-1}),
  lesson('night','Night driving','stop',['Turn on low beams',stops,through],
    'Use headlights from half an hour after sunset until half an hour before sunrise, in rain and when visibility is limited. Dim high beams within 500 ft of approaching traffic or 200 ft behind another vehicle.',100,0,{start:61,weather:'night',sign:'stopAhead'}),
  lesson('fog','Driving in fog','stop',['Turn on low beams','Slow down and stop at the line',through],
    'High beams reflect off fog and make it harder to see. Use low beams and reduce speed until you can stop within the distance you can see. Leave extra space.',0,100,{start:64,weather:'fog',sign:'stop'}),
  lesson('brakes','Sudden braking','stop',['Leave a safe following gap','Stop behind the car, then at the line',through],
    'Watch the vehicle ahead and what is happening beyond it. Leave room to stop if it brakes suddenly. Practice leaving a three-second cushion before braking. Each driver must stop separately at the line.',0,0,{start:78,queue:true,sign:'stopAhead'}),
  lesson('nightwalk','Night crossing','walk',['Turn on low beams','Stop for the pedestrian','Go when your side is clear'],
    'At night, slow down so you can stop within the area your low beams light. Stop and stay stopped while the pedestrian is on your half of the road. Check both sides before moving.',0,100,{start:61,weather:'night',sign:'pedestrian'}),
  lesson('fogqueue','Brake lights in fog','stop',['Turn on low beams','Leave room and stop at the line',through],
    'Use low beams in fog. Slow down when tail lights appear and allow extra space. After the car ahead pulls away, make your own full stop before the white line.',0,0,{start:78,weather:'fog',queue:true,sign:'stopAhead'}),
  lesson('tie','Who goes first?','stop',[stops,'Check who stopped first',through],
    'The other car’s arrival changes each time. Whoever stops first generally goes first. If you stop together, yield to the driver on your right. Check for pedestrians and wait for moving traffic to clear.',0,0,{sign:'allWay'}),
  lesson('four','Four cars at once','stop',[stops,'Wait, then look left and right',through],
    'All four cars stop together. Each driver has someone on the right. Watch who moves, let them clear and check for pedestrians. Use both look controls again while stopped. Proceed cautiously once the others are waiting.',0,0,{sign:'allWay'}),
  lesson('gaps','Finding a safe gap','yield',['Slow down at YIELD','Check for a second vehicle',through],
    'Traffic changes each drive. Slow down, check both ways and stop if needed. Another car may approach from the opposite side. If the road is clear, continue at a safe speed. This exercise targets 12 mph or less on approach.',100,100,{sign:'yield'})
]
export const course=[...lessons,highway,hov,solo,move,leftExit,circle,...advanced]
