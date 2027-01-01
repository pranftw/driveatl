import {createMidtown} from './midtownView.js'
import {createYard} from './yardView.js'
import * as T from 'three'
import {createCity} from './city.js'
import {policeCar} from './moveOver.js'
import {createWeather} from './weather.js'
import {createRoundabout} from './roundabout.js'
import {roads} from './roads.js'
import {automobile,group} from './models.js'
import {followCamera} from './vehicle.js'
import {schoolBus,crossingGate,commuterTrain,pedestrian} from './actors.js'

const sunPos=new T.Vector3(-52,37,34)
const compact=!!globalThis.matchMedia?.('(pointer: coarse)').matches
function makeScene(highway){
  const scene=new T.Scene()
  scene.background=new T.Color(0x96d3fd)
  const hemi=new T.HemisphereLight(0xd6e7fa,0xc3c4cc,1.62)
  const sun=new T.DirectionalLight(0xffedcf,3.12)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-37,right:37,top:37,bottom:-37,near:5,far:164})
  sun.shadow.mapSize.setScalar(1536)
  sun.shadow.bias=-.00025
  sun.shadow.normalBias=.026
  scene.add(hemi,sun,sun.target)
  const world=highway?highway(scene):createCity(scene)
  const street=highway?null:roads(scene)
  const weather=highway?null:createWeather(scene,sun,hemi)
  // On a phone, directional shadows capture the static neighborhood. Vehicles
  // have their own contact patches, so the map can be reused as they move.
  function vehicle(color,isPlayer=false){
    const obj=automobile(scene,color,isPlayer)
    if(compact)obj.root.traverse(o=>{o.castShadow=false})
    return obj
  }
  const player=vehicle(0xb5c3ca,true)
  const crowd=[]
  const guide=group(scene)
  const arrow=new T.Shape()
  arrow.moveTo(-.75,.09)
  for(const [x,y] of [[0,-.57],[.75,.09],[.75,.52],[0,-.125],[-.75,.52]])arrow.lineTo(x,y)
  const g=new T.ShapeGeometry(arrow)
  for(let i=0;i<3;i++){
    const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.99-i*.225,side:T.DoubleSide}))
    m.rotation.x=Math.PI/2
    m.position.z=i*1.14
    guide.add(m)
  }
  // Construct actors only when their lesson is first selected.
  const actors={}
  function setup(s){
    if(s.police)actors.patrol??=policeCar(scene)
    if(s.bus!==undefined)actors.bus??=schoolBus(scene)
    if(s.person!==undefined)actors.person??=pedestrian(scene)
    if(s.train!==undefined){
      actors.train??=commuterTrain(scene)
      actors.gate??=crossingGate(scene)
    }
    if(compact)for(const obj of Object.values(actors))obj.traverse(o=>{o.castShadow=false})
    street?.setup(s.m)
    for(const obj of Object.values(actors))obj.visible=false
    for(const [i,t] of s.traffic.entries()){
      if(!crowd[i]||crowd[i].color!==t.color){
        if(crowd[i]){
          scene.remove(crowd[i].root)
          crowd[i].root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
        }
        crowd[i]={...vehicle(t.color),color:t.color}
      }
    }
    crowd.forEach((t,i)=>t.root.visible=i<s.traffic.length)
  }
  function update(s,view,k,assist){
    const {m,car:c,time:t}=s
    world(c.x,c.z,s,assist)
    street?.update(s)
    if(s.police){
      actors.patrol.visible=true
      actors.patrol.position.set(s.police.x,0,s.police.z)
      actors.patrol.userData.update(t)
    }
    if(s.bus!==undefined){
      actors.bus.visible=s.bus<89
      actors.bus.position.set(m.x-2.25,0,m.z+s.bus)
      actors.bus.userData.update(t,s.busy||s.trigger===null)
    }
    if(s.person!==undefined){
      actors.person.visible=s.person>-6.3
      actors.person.rotation.y=m.id==='pedgreen'?-Math.PI/2:0
      if(m.id==='pedgreen')actors.person.position.set(m.x+6.92,0,m.z+s.person)
      else actors.person.position.set(m.x+s.person,0,m.z+6.92)
      actors.person.userData.update(t,s.trigger!==null)
    }
    if(s.train!==undefined){
      actors.train.visible=Math.abs(s.train)<72
      actors.gate.visible=true
      actors.train.position.set(m.x+s.train,0,m.z)
      actors.gate.position.set(m.x+5.17,0,m.z+4.3)
      actors.gate.userData.update(t,s.busy||s.trigger===null)
    }
    const lightX=Math.round(c.x/6)*6, lightZ=Math.round(c.z/6)*6
    const shadowMoved=sun.target.position.x!==lightX||sun.target.position.z!==lightZ
    sun.target.position.set(lightX,0,lightZ)
    sun.position.copy(sun.target.position).add(sunPos)
    weather?.(s)
    player.update(c,t)
    player.root.visible=view!==1
    const {x,z}=c
    guide.visible=assist&&s.moving&&!m.lot&&!m.midtown&&!m.circle&&!m.free&&!m.highway&&!s.done&&!k.rear&&!k.lookL&&!k.lookR
    if(guide.visible){
      const limit=m.id==='bus'?35:10
      if(!s.crossed&&z<m.z+limit+11)guide.visible=false
      guide.rotation.y=0
      if(m.turn&&z<=m.z+11.7){
        guide.rotation.y=-Math.PI/2*m.turn
        guide.position.set(m.x+m.turn*Math.max(8,Math.abs(x-m.x)+9),.066,m.z+m.turn*2.25)
      }else guide.position.set(m.x+2.25,.065,z-12)
    }
    s.traffic.forEach((car,i)=>{
      const model=crowd[i]
      if(!model)return
      model.root.visible=car.visible!==false&&Math.hypot(c.x-car.x,c.z-car.z)<170
      if(model.root.visible)model.update(car,t)
    })
    return shadowMoved
  }
  return {scene,update,setup}
}
export function createView(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.autoUpdate=!compact
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const camera=new T.PerspectiveCamera(56,1,.085,1200)
  let city,interstate,round,yard,mid,active
  let snap=true,priorView,scale=1
  let lastW,lastH,lastRatio
  const resize=()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const ratio=Math.min(2,devicePixelRatio,Math.sqrt(3200000/(w*h)))*scale
    if(w===lastW&&h===lastH&&lastRatio===ratio)return
    if(ratio!==lastRatio)renderer.setPixelRatio(ratio)
    lastW=w;lastH=h;lastRatio=ratio
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.fov=camera.aspect<.95?68:56
    camera.updateProjectionMatrix()
    snap=true
  }
  window.addEventListener('resize',resize)
  resize()
  return {
    setup(s,freewayFactory){
      active=s.m.midtown?(mid??=makeScene(createMidtown)):s.m.lot?(yard??=makeScene(createYard)):s.m.circle?(round??=makeScene(createRoundabout)):s.m.highway?(interstate??=makeScene(freewayFactory)):(city??=makeScene())
      active.setup(s)
      snap=true
    },
    quality(small){scale=small?.67:1;renderer.shadowMap.enabled=!small;resize();snap=true},
    draw(s,view,keys,dt,assist){
      followCamera(camera,s.car,view,keys,dt,snap||!!s.wrapped||view!==priorView)
      if(s.m.lot&&view===2){
        const {x,z,h}=s.car
        const depth=(keys.rear?2.3:0)+(compact&&camera.aspect<.94?1.6:0)
        camera.position.set(x-Math.sin(h)*depth,Math.max(15,11/camera.aspect),z+Math.cos(h)*depth+.55)
        camera.rotation.set(-Math.PI/2+.033,0,0,'YXZ')
      }
      const shadowMoved=active.update(s,view,keys,assist)
      renderer.shadowMap.needsUpdate=snap||shadowMoved
      renderer.render(active.scene,camera)
      snap=false;priorView=view;s.wrapped=false
    }
  }
}
