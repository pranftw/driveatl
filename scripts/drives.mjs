// Simulate a driver at 100 Hz and save the sequence of inputs. The browser
// receives only the keys and timing, never a car position or a grading flag.
import {start,press,tick,routeById} from '../src/engine.js'
import {mph} from '../src/lessons.js'
import {heading} from '../src/midtown.js'

function makeDriver(m,assist,opts){
  let stage=0,prior=-Infinity,deadline=0
  const until=(s,condition,wait=.23)=>{
    if(!condition)return false
    deadline ||= s.time+(assist?(opts.delay??wait):0)
    if(s.time<deadline)return false
    deadline=0
    stage++
    return true
  }
  function yard(s,k){
    const {car:c}=s
    if(!s.time&&m.id!=='back'&&!opts.noSignal) k[m.id==='turnabout'?'signalL':'signalR']=true
    if(m.id==='turnabout'){
      if(stage===0)until(s,c.h< -1.31)
      if(stage===1)until(s,c.speed===0)
      if(stage===2)until(s,c.h< -1.74)
      if(stage===3)until(s,c.speed===0)
      if(stage===4)until(s,c.h< -3.12)
      k.left=stage===0||stage===4
      k.forward=k.left||stage===5
      k.backward=k.right=stage===2
      k.brake=stage===1||stage===3
    }else if(m.id==='parallel'){
      if(stage===0)until(s,c.h< (assist?-1.023:-.99))
      if(stage===1)until(s,c.h>-.024)
      if(stage===2)until(s,c.speed===0)
      if(stage===3)until(s,c.z<.4)
      k.right=stage===0
      k.left=stage===1
      k.backward=stage<=1
      k.brake=stage===2||stage===4
      k.forward=stage===3
    }else if(m.id==='reverse'){
      if(stage===0)until(s,c.h< (assist?-1.545:-1.535))
      if(stage===1)until(s,c.x>6.7)
      k.right=stage===0
      k.backward=stage<2
      k.brake=stage===2
    }else{
      if(stage===0)until(s,c.z>14.8)
      k.backward=stage===0
      k.brake=stage===1
    }
    k.rear=!opts.noLook&&(k.backward||c.speed<0)
  }
  function freeway(s,k){
    const d=-s.car.z,v=s.car.speed*mph
    // The left exit begins with cruise already set. A tap on the
    // accelerator starts this drive without switching cruise off.
    if(m.leftExit)k.forward=!s.time
    else k.cruise=!s.time
    const shifts=m.leftExit?[[300,'L'],[962,'L']]:m.move?[[480,'L']]:m.solo?[[500,'R'],[962,'R']]:
      m.hov?[[240,'L'],[700,'R']]:[[140,'L'],[962,'R']]
    for(const [at,dir] of opts.shifts||shifts){
      const reaches=point=>prior<point&&d>=point
      if(reaches(at-55)&&!opts.noSignal)k['signal'+dir]=true
      if(reaches(at-40)&&!opts.noLook)k.rear=true
      if(reaches(at-24)&&!opts.noLook)k['look'+dir]=true
      if(reaches(at)||!assist&&d>=at&&d<at+28.5)k[dir==='L'?'left':'right']=true
    }
    if(!m.move&&d>=1008&&(!m.leftExit||s.road.exited)){
      k.brake=v>30.1
      if(!s.cruise&&v<30)k.cruise=true
      if(!assist&&d>=1118){
        const bend=.075*Math.max(0,d-1120)
        if(m.leftExit)k.left=s.car.x> -1.54-bend
        else k.right=s.car.x<14.54+bend
      }
    }
    prior=d
  }
  function roundabout(s,k){
    const {circle:r,car:c}=s
    k.forward=c.speed*mph<12
    if(r.phase==='approach'){
      if(s.busy&&s.distance<4.5)k.brake=true
      if(assist?!r.entry&&s.distance<11:c.z<=23.55)k.right=true
    }
    if(r.phase==='orbit'&&r.next===2){
      if(!c.signal)k.signalR=true
      if(assist&&s.signalAge>.6&&!r.selected)k.right=true
    }
    if(!assist){
      // Same entry and exit geometry as the manual roundabout tests.
      if(r.phase==='entry')k.right=c.h<1.072
      if(r.phase==='orbit'&&r.theta<Math.PI-Math.asin(10.75/25.5)-.024){
        k.left=c.h>Math.PI/2-r.theta-.09*(Math.hypot(c.x,c.z)-17)-.044
      }else if(r.phase==='orbit'||r.phase==='exit')k.right=c.h<-.06
      else if(r.phase==='straight'){
        const error=c.h-Math.atan2(2.25-c.x,6)
        k.left=error>.025
        k.right=error<-.025
      }
    }
  }
  function city(s,k){
    const {car:c,time}=s
    if(!time){
      if(m.turn&&!opts.noSignal)k[m.turn>0?'signalR':'signalL']=true
      if(m.weather&&!opts.noLights)k.lights=true
    }
    if(opts.roll){
      k.forward=c.speed*mph<(opts.speed||19)
      return
    }
    if(m.queue&&s.busy&&s.ahead<(opts.early?22:11)){
      k.brake=true
      return
    }
    if(m.id==='four'&&s.stopped&&!s.busy&&!s.crossed&&!opts.noLook&&s.scans!==3){
      k.brake=true
      k[s.scans===0?'lookL':'lookR']=true
      return
    }
    if(m.id==='gaps'&&!s.busy&&!s.stopped){
      k.forward=c.speed*mph<(opts.speed||10)
      return
    }
    if(!s.crossed&&s.distance<4&&(!s.stopped||s.busy&&!opts.cutsIn)){
      k.brake=true
      return
    }
    k.forward=c.speed*mph<(opts.speed||12)
    if(m.turn){
      const steer=assist?c.z-m.z<15&&!s.turned&&!s.turnPath:
        c.z-m.z<(m.turn>0?9.8:5.3)&&Math.abs(c.h)<1.51
      if(steer)k[m.turn>0?'right':'left']=true
    }
  }
  // Follow the bend using ordinary short steering pulses. Look 6 m
  // down the street and account for the wheel springing back to center.
  let pedals={},nextAction=0
  function peachtree(s,k){
    if(s.time>=nextAction){
      nextAction=s.time+.1
      const {route,car:c}=s
      const brake=!opts.roll&&s.light!==2&&s.distance<c.speed*c.speed/12+2.6
      const forward=!brake&&c.speed<(pedals.forward?9.4:7.8)
      const target=heading(route.d+6)+Math.atan((2.25-route.offset)/10)
      const steer=assist?0:target-c.h-c.steer*c.speed/30
      pedals={forward,brake,right:steer>.068,left:steer<-.068}
    }
    Object.assign(k,pedals)
  }
  const drive=m.midtown?peachtree:m.lot?yard:m.highway?freeway:m.circle?roundabout:city
  return s=>{
    const keys={}
    drive(s,keys)
    return Object.keys(keys).filter(key=>keys[key])
  }
}

export function replay(id,assist=true,opts={}){
  const m=routeById(id),s=start(m,opts.variant)
  const driver=makeDriver(m,assist,opts)
  const actions=[]
  let previous=[]
  const maxTicks=m.midtown?36000:10000
  for(let i=0;i<maxTicks&&!s.done&&!s.impact;i++){
    const keys=driver(s)
    const down=keys.filter(key=>!previous.includes(key))
    const up=previous.filter(key=>!keys.includes(key))
    if(!i||down.length||up.length)actions.push({down,up,ms:0})
    actions.at(-1).ms+=10
    for(const key of down)press(s,key)
    tick(s,Object.fromEntries(keys.map(k=>[k,true])),.01,assist)
    previous=keys
    if(opts.stopOn&&s.errors.some(e=>e.id===opts.stopOn))break
    if(m.free&&s.freeCrossings===1)break
  }
  return {id,assist,actions,s}
}
