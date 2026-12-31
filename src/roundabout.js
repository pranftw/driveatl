import * as T from 'three'
import {batch, box, group, label, mesh, paintText} from './models.js'
import {asphalt, sign} from './roads.js'
import {createHorizon} from './city.js'
import {angleDiff, drive} from './vehicle.js'
import {checkSpeed, collide, praise, warn} from './lessons.js'

const {PI,sin,cos,hypot,atan2}=Math
const quarter=PI/2, lane=2.25, radius=17, inside=13.75, outside=20.25
const clip=(v,min,max)=>Math.max(min,Math.min(max,v))

// The lane bends right into the roundabout, then arcs left around the island.
// Measure the ring angle from the south, increasing toward the east. The two
// circles are externally tangent at the point where the steering changes sign.
const turnRadius=8.5
const cx=lane+turnRadius, cz=Math.sqrt((radius+turnRadius)**2-cx*cx)
const join=Math.asin(cx/(radius+turnRadius)), bend=quarter-join, arc=bend*turnRadius
const nose=2.21
const boundary=n=>n*quarter-join
const exitId=n=>(n-1)%4+1
const northbound=n=>exitId(n)===2
const exitName=['','10th St','Peachtree St','Piedmont Ave','North Ave']

function enter(v,t){
  const h=Math.max(0,t/turnRadius)
  v.x=cx-turnRadius*cos(h)
  v.z=cz-turnRadius*sin(h)-Math.min(0,t)
  v.h=h
}
function circulate(v,theta){
  v.x=radius*sin(theta)
  v.z=radius*cos(theta)
  v.h=quarter-theta
}
function leave(v,n,t){
  const a=(n-2)*quarter
  const h=Math.min(0,t/turnRadius-bend)
  const x=cx-turnRadius*cos(h),z=-cz-turnRadius*sin(h)-Math.max(0,t-arc)
  v.x=x*cos(a)+z*sin(a)
  v.z=z*cos(a)-x*sin(a)
  v.h=h-a
}

export function initCircle(s){
  s.limit=15
  s.distance=s.car.z-nose-cz
  s.circle={
    phase:'approach',entry:0,theta:join,arc:0,next:1,selected:0,heldRight:false,
    approach:s.distance,blue:-26
  }
  s.traffic=[{x:0,z:0,h:quarter,v:0,spin:0,color:0x226fc0,brake:false,signal:0}]
  s.status='15 mph · Take exit 2 for Peachtree St'
  moveBlueCar(s,0)
  return s
}

// Approach from the west. Before the driver reaches the roundabout, cue the
// blue car by approach distance. From the merge onward it moves independently,
// so slowing down or waiting leaves a gap without requiring a mandatory stop.
function moveBlueCar(s,dt){
  const r=s.circle, t=s.traffic[0], before=r.blue
  if(s.trigger===null){
    const progress=clip((r.approach-s.distance)/(r.approach-17.5),0,1)
    r.blue=Math.max(r.blue,-26+progress*(arc+26))
    if(progress>=1)s.trigger=s.time
  }else r.blue+=6.25*dt
  const theta=join-quarter+(r.blue-arc)/radius
  s.busy=s.trigger!==null&&theta<join+.26
  if(r.blue<arc){
    enter(t,r.blue)
    const x=t.x
    t.x=-t.z
    t.z=x
    t.h+=quarter
  }else if(theta<boundary(1))circulate(t,theta)
  else leave(t,1,(theta-boundary(1))*radius)
  t.signal=theta>.11&&theta<boundary(1)+arc/radius?1:0
  t.v=dt?(r.blue-before)/dt:0
  t.spin-=(r.blue-before)/.342
  t.visible=t.x<178
}

function passedExit(s){
  const r=s.circle
  if(exitId(r.next)===1){
    s.checks[1]=true
    if(s.car.signal===1){
      warn(s,'early','Signal after passing the first exit',
        'Traffic waiting at 10th St could think you are leaving there. Pass that exit first, then signal right for Peachtree St.')
      s.car.signal=0
      s.signalAge=0
    }
  }else if(northbound(r.next)){
    // Circling again after a missed exit is the safe response, so no penalty.
    praise(s,'Stay in the circle','Missed Peachtree St? Continue counterclockwise for another lap. Never stop or back up for a missed exit.')
    s.car.signal=0
    s.signalAge=0
  }
  r.next++
  r.selected=0
}

function startExit(s){
  const r=s.circle, c=s.car
  if(c.signal!==1||s.signalAge<.35||(r.selected&&!r.indicated))
    warn(s,'signal','Missing or late exit signal',
      'After the preceding exit, signal right with E before you steer out of the circle. Keep the signal on until the turn is complete.')
  r.phase='exit'
  r.selected=r.next
}

function finishExit(s){
  const r=s.circle
  if(!northbound(r.selected)){
    warn(s,'wrong-exit','You took '+exitName[exitId(r.selected)],
      'The route calls for Peachtree St, the second exit. In traffic, keep going and reroute safely. Never reverse into a roundabout.',true)
    return
  }
  r.phase='straight'
  s.car.signal=0
  s.signalAge=0
}

function onRing(s,ds,tap,guided,cancel){
  const r=s.circle, c=s.car
  if(guided){
    if(cancel)r.selected=0
    if(tap&&r.theta<boundary(r.next)){
      r.selected=r.next
      r.indicated=c.signal===1
    }
    r.theta+=ds/radius
    const fromTurn=r.theta-boundary(r.next)
    if(fromTurn>=0&&r.selected){
      r.arc=fromTurn*radius
      startExit(s)
      leave(c,r.selected,r.arc)
      return
    }
    // Wait until the nose has passed the exit before giving a signal cue.
    if(fromTurn>.34)passedExit(s)
    circulate(c,r.theta)
    c.steer=-Math.atan(2.65/radius)
  }else{
    const theta=r.theta+angleDiff(atan2(c.x,c.z)-r.theta)
    if(Math.cos(c.h-(quarter-theta))<-.04){
      warn(s,'clockwise','Wrong direction in the circle',
        'Travel counterclockwise in the US. Keep the central island on the left and exit only to the right.',true)
      return
    }
    r.theta=theta
    const fromTurn=theta-boundary(r.next)
    if(fromTurn>-.08&&fromTurn<.45&&hypot(c.x,c.z)>radius+1.56){
      r.arc=clip((angleDiff(c.h+(r.next-2)*quarter)+bend)*turnRadius,0,arc)
      startExit(s)
    }else if(fromTurn>.34)passedExit(s)
  }
}

function roadCheck(s){
  const {x,z}=s.car
  const r=hypot(x,z), lateral=Math.min(Math.abs(x),Math.abs(z)), along=Math.max(Math.abs(x),Math.abs(z))
  if(r<inside+1.04){
    warn(s,'island','Keep clear of the center island',
      'Enter with a right turn. Curve left around the island and keep all four wheels on the circular roadway.',true)
    return
  }
  const fillet=lateral<cx&&along<cornerZ&&hypot(cx-lateral,cornerZ-along)>cornerRadius+.92
  if(r>outside-.94&&lateral>4.04&&!fillet){
    warn(s,'curb','Outside the lane',
      'Follow the bend between the white outer edge and the center island. Ease off the accelerator to give yourself time to steer.',true)
    return
  }
  if(along>20.5&&along<37&&lateral<1.64){
    warn(s,'splitter','Traffic island ahead',
      'Keep right of each raised divider. Drive slowly enough to stay within the correct approach or exit lane.',true)
    return
  }
  const phase=s.circle.phase
  if((phase==='approach'||phase==='straight')&&x<1){
    warn(s,'wrong','Stay to the right','The yellow lines and raised island belong on your left. Keep out of the opposing lane.')
  }
  if(z>s.m.start+9)warn(s,'back','Outside the approach','Drive forward toward the roundabout.',true)
}

function steer(s,keys,dt,assist){
  const r=s.circle, c=s.car
  const tap=keys.right&&!r.heldRight
  r.heldRight=!!keys.right
  if(keys.backward&&(s.crossed||r.phase!=='approach')){
    warn(s,'reverse','Never reverse in a roundabout',
      'If you miss the exit, continue counterclockwise until you reach it again.',true)
    return
  }
  const guided=assist&&(r.phase!=='approach'||s.distance<17.5)
  if(guided)c.steer=0
  drive(c,guided?{...keys,left:false,right:false}:keys,dt,false)
  const ds=c.speed*dt
  if(r.phase==='approach'){
    if(guided){
      if(keys.right)r.entry=1
      if(keys.left)r.entry=-1
      c.h*=Math.exp(-Math.abs(ds))
      c.x+=(lane-c.x)*Math.min(1,Math.abs(ds)*.63)
    }
    s.distance=c.z-nose-cz
    if(s.distance<=4.8&&s.distance>=0&&Math.abs(c.speed)<.035)s.stopped=true
    if(!s.crossed&&s.distance<-.025){
      s.crossed=true
      if(s.busy){
        warn(s,'yield','Yield to circulating traffic',
          'The blue car approached from your left and had priority. Wait behind the white triangles for a safe gap before entering.',true)
        return
      }
      s.checks[0]=true
    }
    if(c.z<=cz){
      if((guided&&r.entry<0)||c.h<-.24||c.x<1){
        warn(s,'clockwise','Enter to the right',
          'Georgia roundabouts run counterclockwise. Yield to traffic from the left, then turn right with the island on your left.',true)
        return
      }
      if(guided&&!r.entry){
        warn(s,'entry','You went straight at the island',
          'Tap right near the yield line to enter. A straight destination still requires a right turn into the circle.',true)
        return
      }
      r.phase='entry'
      r.arc=cz-c.z
      if(guided)enter(c,r.arc)
    }
  }else if(r.phase==='entry'){
    if(guided){
      r.arc+=ds
      if(r.arc>=arc){
        r.phase='orbit'
        r.theta=join+(r.arc-arc)/radius
        circulate(c,r.theta)
      }else{
        enter(c,r.arc)
        c.steer=Math.atan(2.65/turnRadius)
      }
    }else{
      r.arc=clip(c.h*turnRadius,0,arc)
      if(c.h<-.18||c.x<1.06){
        warn(s,'clockwise','Enter to the right','The island stays on the left. Do not turn left into oncoming traffic.',true)
      }else if(atan2(c.x,c.z)>join-.08&&hypot(c.x,c.z)<outside-.94){
        r.phase='orbit'
        r.theta=atan2(c.x,c.z)
      }
    }
  }else if(r.phase==='orbit')onRing(s,ds,tap,guided,keys.left)
  else if(r.phase==='exit'){
    if(guided){
      r.arc+=ds
      leave(c,r.selected,r.arc)
      c.steer=Math.atan(2.65/turnRadius)
      if(r.arc>=arc)finishExit(s)
    }else{
      const a=(r.selected-2)*quarter
      r.arc=clip((angleDiff(c.h+a)+bend)*turnRadius,0,arc)
      if(c.z*cos(a)+c.x*sin(a)<=-cz)finishExit(s)
    }
  }else if(guided){
    c.h=0
    c.x+=(lane-c.x)*Math.min(1,Math.abs(ds)*.63)
  }
}

function directions(s,assist){
  const r=s.circle,c=s.car
  if(r.phase==='approach'){
    if(s.distance>17.5)return '15 mph · Exit 2 for Peachtree St'
    if(s.busy)return 'Yield to the blue car on your left'
    if(r.entry===1&&assist)return 'Enter slowly when clear'
    return assist?'Tap → to enter counterclockwise':'Steer right into the circle'
  }
  if(r.phase==='entry'){
    s.distance=arc-r.arc
    if(assist)return 'Keep the island on your left'
    return s.distance>1.5?'Steer right to merge':'Curve left around the island'
  }
  if(r.phase==='orbit'){
    s.distance=Math.max(0,(boundary(r.next)-r.theta)*radius)
    if(!northbound(r.next))return r.next===1?'Curve left past exit 1 · 10th St':'Keep circling toward Peachtree St'
    if(!s.distance)return 'Missed exit · Continue around'
    if(c.signal!==1)return 'E · Signal right for exit 2'
    if(r.selected&&assist)return r.indicated?'Exit 2 selected · Check the crosswalk':'Tap → again after signaling'
    if(s.signalAge<.35)return 'Keep the right signal on'
    if(assist)return 'Tap → to take Peachtree St'
    return s.distance>3?'Stay in the circle to the next exit':'Steer right for Peachtree St'
  }
  s.distance=Math.max(0,c.z+49)
  if(r.phase==='exit'&&!assist&&r.arc<arc-1.2)return 'Steer right · Check the crosswalk'
  return r.phase==='exit'?'Check the exit crosswalk':'Continue straight on Peachtree St'
}

export function updateCircle(s,keys,dt,assist=true){
  if(s.done||s.impact)return
  s.time+=dt
  s.signalAge=s.car.signal?s.signalAge+dt:0
  moveBlueCar(s,dt)
  steer(s,keys,dt,assist)
  if(s.impact)return
  roadCheck(s)
  if(s.impact)return
  checkSpeed(s,dt)
  collide(s)
  if(s.impact)return
  s.status=directions(s,assist)
  if(s.circle.phase==='straight'&&s.car.z<=-49){
    s.checks[2]=true
    s.done=true
    s.passed=s.checks.every(Boolean)&&!s.errors.length
  }
}

// Outer curbs turn smoothly into the circular edge at the same tangent as the
// drivable path. The physical corner shape also defines the off-road test.
const cornerRadius=cx-5
const cornerZ=Math.sqrt((outside+cornerRadius)**2-cx*cx)

const white=0xfffdf1,yellow=0xffc32e,stone=0xdbcdb9,iron=0x465665
const plant=new T.IcosahedronGeometry(1), trunk=new T.CylinderGeometry(.32,.5,1,8)
function bush(p,color,x,y,z,rx,ry=rx,rz=rx){
  const obj=mesh(p,plant,color,x,y,z)
  obj.scale.set(rx,ry,rz)
  obj.rotation.y=x+z
  return obj
}
function post(p,color,x,y,z,w,h){
  const obj=mesh(p,trunk,color,x,y,z)
  obj.scale.set(w,h,w)
  return obj
}
function disk(p,color,r,y,height){
  mesh(p,new T.CylinderGeometry(r,r,height,80),color,0,y,0)
}
function flat(p,color,points,y){
  const contour=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
  const part=mesh(p,new T.ShapeGeometry(contour),color,0,y,0)
  part.rotation.x=-quarter
  return part
}
function ribbon(p,color,path,left,right,leftY,rightY=leftY){
  const positions=[]
  for(const [x,z,nx,nz] of path){
    positions.push(x+left*nx,leftY,z+left*nz,x+right*nx,rightY,z+right*nz)
  }
  const geo=new T.BufferGeometry(), indices=[]
  for(let i=0;i<path.length-1;i++){
    const a=i*2
    indices.push(a,a+1,a+2,a+1,a+3,a+2)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(p,geo,color)
}
function corner(){
  const start=[[5,235,1,0]]
  const a=Math.asin(cx/(outside+cornerRadius))
  for(let i=0;i<=16;i++){
    const h=(quarter-a)*i/16
    start.push([cx-cornerRadius*cos(h),cornerZ-cornerRadius*sin(h),cos(h),sin(h)])
  }
  const round=[]
  for(let i=1;i<20;i++){
    const t=a+(quarter-2*a)*i/20
    round.push([outside*sin(t),outside*cos(t),sin(t),cos(t)])
  }
  const end=start.slice().reverse().map(([x,z,nx,nz])=>[z,x,nz,nx])
  return [...start,...round,...end]
}
function baseRoad(p){
  const shape=corner()
  const green=shape.map(([x,z,nx,nz])=>[x+nx*3.8,z+nz*3.8])
  green.push([235,235])
  flat(p,0x87b554,green,.10)
  ribbon(p,white,shape,-.56,-.415,.018)
  ribbon(p,0xae9f90,shape,0,.023,0,.145)
  ribbon(p,stone,shape,.023,.273,.145)
  ribbon(p,0x8cba4d,shape,.273,1.78,.1)
  ribbon(p,0xd4c9b8,shape,1.78,3.89,.12)
  for(const side of [-1,1]){
    for(let z=26.5;z<130;z+=3.1)box(p,0xb9ad9b,side*7.82,.122,z,2.12,.003,.033)
    box(p,yellow,side*.15,.011,136.5,.125,.009,197)
    const edge=[[side*.18,38],[side*.767,34.5],[side*.767,22],[side*1.072,20.4]]
    flat(p,yellow,[...edge,...[...edge].reverse().map(([x,z])=>[x+side*.137,z])],.019)
    for(let i=0;i<5;i++)box(p,white,side*(1.29+i*.69),.017,32.56,.336,.009,2.23)
  }
  // Splitter island with a pedestrian refuge between the crosswalks.
  for(const [wid,len,z] of [[1.124,9.82,26.266],[1.124,2.13,34.867]]){
    box(p,stone,0,.093,z,wid,.186,len,.069)
    box(p,0xd2ad87,0,.186,z,wid-.254,.014,len-.26)
  }
  box(p,0xe6dbce,0,.02,32.51,1.12,.04,2.82)
  // White yield triangles point at the approaching driver.
  for(let i=0;i<6;i++){
    const x=1.158+i*.607
    flat(p,white,[[x-.267,cz-.312],[x+.267,cz-.312],[x,cz+.32]],.026)
  }
  const dir=PI/4
  const arrow=[[-.7,-.316],[0,-1.812],[.7,-.316],[.235,-.475],[.235,1.667],[-.235,1.667],[-.235,-.475]]
  flat(p,white,arrow.map(([x,z])=>[radius*sin(dir)+x*cos(dir)-z*sin(dir),
    radius*cos(dir)+x*sin(dir)+z*cos(dir)]),.024)
  batch(p,false)
}

function board(p,w,h,x,y,z,yaw,draw,px=640,py=256){
  const g=group(p,x,0,z)
  g.rotation.y=yaw
  const facing=paintText(draw,px,py)
  facing.transparent=false
  for(const side of w>3?[-1,1]:[0])box(g,iron,side*w*.316,y/2,0,.082,y,.083)
  box(g,0x90999e,0,y,0,w,h,.084)
  label(g,facing,0,y,.051,w,h)
  batch(g)
}
function panel(ctx,w,h,fill,border){
  ctx.fillStyle=fill
  ctx.fillRect(0,0,w,h)
  ctx.strokeStyle=border
  ctx.lineWidth=6
  ctx.strokeRect(8,8,w-16,h-16)
  ctx.fillStyle=border
  ctx.textAlign='center'
}
function green(ctx,w,h){
  panel(ctx,w,h,'#096746','#fff')
}
function destination(name){
  return (ctx,w,h)=>{
    green(ctx,w,h)
    ctx.font='bold 108px Arial'
    ctx.fillText(name,251,136,423)
    ctx.beginPath()
    ctx.moveTo(488,142);ctx.lineTo(552,78);ctx.lineTo(519,79);ctx.lineTo(545,52)
    ctx.lineTo(600,52);ctx.lineTo(600,107);ctx.lineTo(573,134);ctx.lineTo(574,102)
    ctx.lineTo(511,165);ctx.closePath()
    ctx.fill()
  }
}
function diagram(ctx,w,h){
  green(ctx,w,h)
  ctx.font='bold 56px Arial'
  ctx.fillText('Peachtree St',360,72,436)
  ctx.font='bold 43px Arial'
  ctx.fillText('Piedmont',153,214,216)
  ctx.fillText('Ave',153,266,170)
  ctx.fillText('10th St',564,233,184)
  ctx.lineWidth=15
  ctx.beginPath()
  ctx.moveTo(375,452)
  ctx.lineTo(375,394)
  ctx.arc(360,298,83,1.375,-3.86,true)
  ctx.moveTo(360,217);ctx.lineTo(360,117)
  ctx.moveTo(438,298);ctx.lineTo(637,298)
  ctx.moveTo(280,298);ctx.lineTo(83,298)
  ctx.stroke()
  for(const [x,y,a] of [[360,92,0],[670,298,quarter],[50,298,-quarter]]){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(a)
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-26,45);ctx.lineTo(26,45)
    ctx.fill()
    ctx.restore()
  }
}
function arrows(ctx,w,h){
  panel(ctx,w,h,'#fff','#16191f')
  for(let x=48;x<w-125;x+=194){
    ctx.beginPath()
    ctx.moveTo(x,31);ctx.lineTo(x+91,31);ctx.lineTo(x+187,108)
    ctx.lineTo(x+91,185);ctx.lineTo(x,185);ctx.lineTo(x+96,108)
    ctx.closePath()
    ctx.fill()
  }
}
function signage(p,id){
  sign(p,'yield',5.79,cz,2.343,1.894)
  sign(p,'keepRight',0,35.7,1.421,1.16)
  sign(p,'speed15',5.8,68,2.32,1.65)
  sign(p,'roundabout',5.82,55.37,2.55,1.78)
  if(id===0)board(p,4.42,2.95,8.23,2.748,43.92,-.125,diagram,720,480)
  board(p,3.39,1.138,1.198,1.025,12.84,0,arrows,640,216)
  board(p,3.35,1.092,21.39,2.708,7.13,-.83,destination(exitName[id+1]),640,210)
  batch(p)
}

// Original faceted peach and granite plinth form a landmark in the island.
// Keep the outer plantings low so circulating traffic remains visible.
function monument(parent){
  const p=group(parent)
  disk(p,0xbcb2a1,inside,.077,.154)
  disk(p,0xb97356,inside-.26,.165,.063)
  disk(p,stone,12.108,.198,.106)
  disk(p,0x84af43,11.853,.236,.088)
  const edge=Array.from({length:145},(_,i)=>{
    const a=PI*2*i/144
    return [inside*sin(a),inside*cos(a),sin(a),cos(a)]
  })
  ribbon(p,yellow,edge,.177,.348,.023)
  for(let i=0;i<72;i++){
    const a=PI*2*i/72
    box(p,0x9e5b45,12.82*sin(a),.196,12.82*cos(a),.043,.011,1.37).rotation.y=a
  }
  disk(p,0x59872f,7.82,.272,.102)
  disk(p,0x86796b,4.69,.41,.23)
  disk(p,stone,4.32,.625,.234)
  box(p,0x234c4b,0,1.361,0,5.83,1.344,5.83,.198)
  box(p,0xe4d8c1,0,2.058,0,6.112,.22,6.112,.074)
  disk(p,0xb3a283,2.141,2.271,.249)
  const letters=paintText((ctx,w,h)=>{
    ctx.fillStyle='#f3e3b7'
    ctx.font='bold 88px Arial'
    ctx.textAlign='center'
    ctx.fillText('A T L A N T A',w/2,92,w*.92)
  },640,128)
  for(let i=0;i<4;i++){
    const a=i*quarter
    label(p,letters,2.925*sin(a),1.364,2.925*cos(a),5.32,1.064).rotation.y=a
  }
  const geo=new T.SphereGeometry(1,26,17).toNonIndexed()
  const pos=geo.attributes.position, colors=[]
  const sun=new T.Color(0xffbd50),blush=new T.Color(0xe95027)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const pinched=Math.exp(-24*x*x)
    pos.setXYZ(i,x*(2.488+.29*y),4.475+2.237*y-.45*Math.max(0,y)*pinched,
      2.204*z*(1-.148*pinched))
    const value=blush.clone().lerp(sun,clip(.48+.31*y-.49*x-.21*pinched,0,1))
    colors.push(value.r,value.g,value.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const peach=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}))
  peach.castShadow=true
  parent.add(peach)
  const stem=post(p,0x754522,-.14,6.712,0,.272,1.45)
  stem.rotation.z=.264
  const leaf=bush(p,0x6ea431,1.21,7.022,.095,1.859,.53,.932)
  leaf.rotation.set(-.306,-.069,.358)
  const leaf2=bush(p,0x89b83f,-1.033,6.954,-.102,1.109,.38,.881)
  leaf2.rotation.set(.42,.24,-.5)
  for(let j=0;j<56;j++){
    const a=j*2*PI/56
    const r=6.19+.33*sin(a*8)
    bush(p,j%2?0x4e963e:0x6aa63c,sin(a)*r,.506,cos(a)*r,.99,.693,.99)
    for(let i=0;i<3;i++){
      const angle=a+i*.046, d=7.382+.355*cos(angle*12)
      bush(p,[0xf39637,0xf9e171,0xf05360,0xffcccf][j%4],d*sin(angle),.527,d*cos(angle),.286,.27,.28)
    }
    if(j%14>2&&j%14<12){
      bush(p,0x57953d,10.46*sin(a),.417,10.46*cos(a),.925,.543,.925)
      bush(p,j%2?0xfff1ac:0xff8261,10.585*sin(a),.729,10.585*cos(a),.356,.268,.341)
    }
  }
  batch(p)
}

function landscaping(parent,id){
  const p=group(parent)
  let seed=18269+12413*id
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const green=[0x95c54c,0x7db64c,0x74a943,0x50944c,0x80b044,0x67b75a]
  function tree(x,z,h,bloom=false){
    const hue=bloom?0xf5acca:green[Math.floor(random()*green.length)]
    const shade=bloom?0xe886b9:0x65a449
    post(p,0x715540,x,h*.274,z,h*.048,h*.548)
    for(const s of [-1,1])post(p,0x754c34,x+s*h*.074,h*.423,z,h*.025,h*.296).rotation.z=-s*.602
    const top=bush(p,hue,x,h*.742,z,h*.343,h*.324,h*.313)
    top.rotation.z=.92
    for(let j=0;j<6;j++){
      const a=j*PI/3
      const d=h*(.18+random()*.086)
      const size=h*(.141+random()*.092)
      bush(p,j%3===0?shade:hue,x+d*sin(a),h*(.503+random()*.224),z+d*cos(a),size)
    }
  }
  // Flowering dogwoods around a garden at each corner of the square.
  tree(21,22,8.7,id%2===0)
  tree(26,14,6.7,true)
  tree(14,26,7.4,id%2===1)
  for(let j=0;j<21;j++){
    const a=.313+j*.047
    const r=25.74+.237*cos(13*a)
    bush(p,j%2?0x4b933f:0x77ac48,r*cos(a),.421,r*sin(a),.961,.687,.96)
    bush(p,j%2?0xffcc3f:0xfce8ed,(r-.536)*cos(a),.787,(r-.536)*sin(a),.329)
  }
  for(const z of [30.5,39,61.6,77,91,108,126,143]){
    if(z!==39)tree(5.94,z,8.6+random()*2.15)
    tree(z,5.924,8.57+random()*3)
  }
  for(const z of [40,72,119]){
    const x=5.718
    post(p,iron,x,3.469,z,.238,6.903)
    post(p,iron,x,.566,z,.377,1.098)
    box(p,iron,x-.846,6.994,z,1.868,.173,.165).rotation.z=-.237
    box(p,iron,x-1.907,7.153,z,.891,.154,.451)
    box(p,0xfff9d6,x-1.924,7.045,z,.729,.094,.31)
  }
  for(let i=0;i<11;i++){
    tree(44+random()*33,23+random()*86,11+random()*7)
    tree(39+random()*95,61+random()*18,10+random()*6)
  }
  batch(p)

  for(const mirrored of [false,true]){
    const facades=group(parent)
    if(mirrored)facades.rotation.y=-quarter
    // In local coordinates each shop looks along negative X.
    for(let j=0;j<6;j++){
      const z=(mirrored?-1:1)*(39.5+18.624*j)
      const floors=2+Math.floor(random()*3)
      const h=1.15+floors*3.454
      const brick=[0xbb6241,0xe0b879,0xac5b49,0xf1d09f,0xbe7554][(id+j)%5]
      const awning=[0x267271,0xd34d3b,0xce9234,0x325876][(id+j)%4]
      const glass=0x34596e
      box(facades,brick,20,h/2,z,13.69,h,17.912)
      box(facades,stone,20,.35,z,13.94,.73,18.153)
      box(facades,stone,20,h-.28,z,14.46,.562,18.286)
      box(facades,iron,20,h+.08,z,14.515,.157,18.34)
      box(facades,stone,20,3.96,z,14.142,.271,18.213)
      box(facades,iron,20,h+.679,z,5.26,1.218,4.792)
      flat(facades,0xd6c5a8,[[8.85,z-8.956],[8.85,z+8.956],[14,z+8.956],[14,z-8.956]],.11)
      for(let k=-2;k<=2;k++){
        const vz=z+k*3.48
        box(facades,glass,13.116,1.724,vz,.11,2.836,2.973)
        box(facades,stone,13.029,1.723,vz,.104,2.843,.087)
        box(facades,stone,13.027,2.501,vz,.116,.103,2.973)
        box(facades,awning,12.533,3.22,vz,1.833,.162,3.32).rotation.z=.277
        box(facades,awning,11.665,2.865,vz,.137,.345,3.318)
        for(let level=1;level<floors;level++){
          const y=2.28+level*3.471
          box(facades,glass,13.115,y,vz,.119,2.207,1.893)
          box(facades,stone,13,y+1.18,vz,.319,.226,2.362)
          box(facades,stone,13,y-1.17,vz,.319,.156,2.224)
          box(facades,iron,13.016,y+.189,vz,.11,.115,1.84)
        }
      }
      if(j===0)for(let i=0;i<4;i++)for(let f=0;f<floors;f++){
        const y=f*3.454+2.24
        box(facades,glass,15.188+i*3.12,y,z,.19+1.519,2.095,18.025)
        box(facades,stone,15.188+i*3.12,y-1.044,z,2.008,.181,18.141)
      }
    }
    batch(facades)
  }
}

export function createRoundabout(scene){
  const sky=createHorizon(scene)
  scene.fog=new T.Fog(0xcce0ea,52,207)
  const road=mesh(scene,new T.PlaneGeometry(470,470,24,24),asphalt())
  road.rotation.x=-quarter
  road.receiveShadow=true
  monument(scene)
  for(let id=0;id<4;id++){
    const arm=group(scene)
    arm.rotation.y=id*quarter
    baseRoad(group(arm))
    signage(group(arm),id)
    landscaping(arm,id)
  }
  return (x,z)=>sky.position.set(x,0,z)
}
