// Adapted from pmndrs/racing-game, src/controls/Keyboard.ts, src/store.ts,
// src/models/vehicle/Vehicle.tsx and Chassis.tsx. See LICENSE.pmndrs.md.
// The original input, rear drive, steering, lean and camera pipeline feeds
// a lightweight kinematic bicycle here instead of the race physics worker.
import { MathUtils, Vector3 } from 'three'
const { lerp, clamp } = MathUtils
export const actions = {
  forward: ['w','arrowup'], brake:['s','arrowdown',' '], backward:['b'],
  left:['a','arrowleft'], right:['d','arrowright'],
  signalL:['q'],signalR:['e'],reset:['r'],camera:['c'],pause:['escape','p'],
  lookL:['z'],lookR:['x'], rear:['v'], help:['?'], horn:['h'],lights:['l'],cruise:['f']
}
export function keyboard(setAction) {
  const keyMap=new Map(Object.entries(actions).flatMap(([name,keys])=>keys.map(key=>[key,name])))
  // Remember the accepted action by physical key. Focus, layout or modifiers
  // can change before release, and two keys may hold the same pedal down.
  const held=new Map()
  const physical=e=>e.code&&e.code!=='Unidentified'?e.code:e.key.toLowerCase()
  const active=name=>[...held.values()].includes(name)
  function down(e){
    const code=physical(e)
    if(held.has(code))return e.preventDefault()
    if(e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||
        e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(e.target.nodeName))return
    const button=(e.key===' '||e.key==='Enter')&&e.target.closest?.('button,a,summary,[role="button"],[role="link"]')
    const name=button?button.dataset?.key:keyMap.get(e.key.toLowerCase())
    if(!name||(!active(name)&&!setAction(name,true,false)))return
    held.set(code,name)
    e.preventDefault()
  }
  function up(e){
    const code=physical(e),name=held.get(code)
    if(!name)return
    held.delete(code)
    if(!active(name))setAction(name,false,false)
    e.preventDefault()
  }
  function release(){
    const names=new Set(held.values())
    held.clear()
    for(const name of names)setAction(name,false,false)
  }
  window.addEventListener('keydown',down)
  window.addEventListener('keyup',up)
  window.addEventListener('blur',release)
  return ()=>{
    window.removeEventListener('keydown',down)
    window.removeEventListener('keyup',up)
    window.removeEventListener('blur',release)
    release()
  }
}
export const config = {
  width:1.67, height:-.3, front:1.35, back:-1.3, steer:.53,
  force:1800, maxBrake:65, maxSpeed:32, mass:1050
}
export const wheels = Array.from({length:4},(_,index)=>({
  side:index%2?.5:-.5,
  chassisConnectionPointLocal:[config.width*(index%2?.5:-.5),-config.height,-(index<2?config.front:config.back)],
  isFrontWheel:index<2
}))
export const angleDiff = a=>Math.atan2(Math.sin(a),Math.cos(a))
export const cardinal = h=>Math.round(h/(Math.PI/2))*Math.PI/2
export function newCar(x,z){
  return {x,z,h:0,speed:0,engine:0,steer:0,roll:0,spin:0,rpm:0,signal:0,brake:false}
}
export function drive(car,controls,dt,assist){
  const {force,maxSpeed,maxBrake,steer,front,back,mass}=config
  const {forward,backward,left,right,brake}=controls
  const speed=Math.abs(car.speed)
  const engineValue=lerp(car.engine,forward||backward ? force*(forward&&!backward?1:-.72):0,dt*20)
  const steeringValue=lerp(car.steer,left||right ? steer*(left&&!right?-1:1)/(1+speed*.091):0,dt*11)
  let thrust=0,braking=0
  for(let i=2;i<4;i++){
    thrust+=((engineValue>0 && car.speed<maxSpeed)||(engineValue<0 && car.speed>-3))?engineValue:0
    braking+=brake?maxBrake:0
  }
  car.engine=brake?0:engineValue
  car.steer=steeringValue
  car.brake=!!brake
  const drag=(!forward&&!backward?.46:.025)+.004*speed*speed
  const v=car.speed+(brake?0:thrust/mass)*dt
  car.speed=Math.sign(v)*Math.max(0,Math.abs(v)-(drag+braking*.048)*dt)
  const dist=car.speed*dt
  car.spin-=dist/.342
  const yaw=dist*Math.tan(car.steer)/(front-back)
  car.h+=yaw
  // A small heading assist straightens key taps near a lane heading.
  if(assist && !left && !right && Math.abs(cardinal(car.h)-car.h)<.245)
    car.h=lerp(car.h,cardinal(car.h),Math.min(dt*6,Math.abs(dist)*1.5))
  car.x+=Math.sin(car.h)*dist
  car.z-=Math.cos(car.h)*dist
  car.roll=lerp(car.roll,-steeringValue*speed/90,dt*4)
  const gearPosition=speed/(maxSpeed/6)
  car.rpm=Math.max(((gearPosition%1)+Math.log(Math.max(.01,gearPosition)))/6,0)
}
const v=new Vector3()
export function followCamera(camera,car,view,controls,dt,snap,intersection=false){
  const speed=Math.abs(car.speed), steeringValue=car.steer
  // A shoulder check looks slightly behind the driver. A chase camera on
  // the opposite curb could put a tree or another car in the sight line.
  const shoulder=!controls.rear&&(controls.lookL||controls.lookR)
  // At a stop you need the mouth of the cross street. At freeway speed
  // you need a shoulder check behind the B-pillar.
  const scan=intersection&&shoulder
  const look=controls.rear?Math.PI:controls.lookL?(scan?-1.05:-1.96):controls.lookR?(scan?.86:1.96):0
  const h=car.h+look
  const sin=Math.sin(h),cos=Math.cos(h)
  const seated=view===1, overhead=view===2&&!scan
  // Give the instruments room on a phone. Raise the chase camera gently
  // as speed builds so the player can track the stop bar as it approaches.
  const portrait=clamp((1-camera.aspect)*2.3,0,1)
  const lift=clamp(speed*.086,0,1)
  const pull=overhead?4:seated||shoulder?0:6.65+portrait+speed/18-(car.brake?.1:0)
  const side=seated?-.39:shoulder?0:Math.sin(steeringValue)*speed/9
  v.set(car.x-sin*pull+Math.cos(car.h)*side,
    overhead?23:seated?1.42:shoulder?1.9:2.78+(car.engine/1800)*-.05+speed*.03+lift*.42,
    car.z+cos*pull+Math.sin(car.h)*side)
  if(scan){
    v.x+=Math.sin(car.h)*1.2
    v.z-=Math.cos(car.h)*1.2
  }
  const reset=snap||look!==camera.userData.look
  camera.userData.look=look
  camera.position.lerp(v, reset?1:1-Math.exp(-18*dt))
  camera.rotation.order='YXZ'
  camera.rotation.y+=angleDiff(-h-camera.rotation.y)*(reset?1:1-Math.exp(-20*dt))
  camera.rotation.x=overhead?-1.325:seated?-.065:scan?-.1:shoulder?-.173:-.133-.056*lift-.031*portrait
  camera.rotation.z=lerp(camera.rotation.z,overhead?0:-steeringValue*speed/160,1-Math.exp(-5*dt))
}
