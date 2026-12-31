import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {wheels} from './vehicle.js'

const cube=new T.BoxGeometry(), surface=new Map()
export function material(color) {
  if(typeof color==='object')return color
  if(!surface.has(color))surface.set(color,new T.MeshLambertMaterial({color}))
  return surface.get(color)
}
export function mesh(parent,g,c,x=0,y=0,z=0){
  const m=new T.Mesh(g,material(c))
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
export function box(p,c,x,y,z,w,h,d,r=0){
  const m=mesh(p,r ? new RoundedBoxGeometry(w,h,d,1,r) : cube,c,x,y,z)
  if(!r)m.scale.set(w,h,d)
  return m
}
export function group(p,x=0,y=0,z=0){
  const obj=new T.Group()
  obj.position.set(x,y,z)
  p.add(obj)
  return obj
}
export function paintText(draw,w=512,h=128){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent:true})
}
export function label(p,c,x,y,z,w,h){
  return mesh(p,new T.PlaneGeometry(w,h),c,x,y,z)
}
// Consolidate static, solid-colored components with vertex colors.
const batchMat=new T.MeshLambertMaterial({vertexColors:true})
export function batch(parent,cast=true,receive=true){
  const geoms=[]
  for(const m of [...parent.children]){
    if(!m.isMesh||m.material.map||m.material.transparent||m.material.isMeshBasicMaterial||m.userData.dynamic)continue
    let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
    g.deleteAttribute('uv')
    m.updateMatrix()
    g.applyMatrix4(m.matrix)
    const col=m.material.color, count=g.attributes.position.count, colors=new Float32Array(count*3)
    for(let i=0;i<count;i++)col.toArray(colors,i*3)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    geoms.push(g)
    parent.remove(m)
  }
  if(!geoms.length)return
  const merged=mesh(parent,mergeGeometries(geoms),batchMat)
  merged.castShadow=cast; merged.receiveShadow=receive
  return merged
}
function hull(p,c,rows){
  // Cross sections [longitudinal, bottom height, top height, lower width, upper width]
  const vertices=[],indices=[]
  rows.forEach(([z,base,top,wb,wt],i)=>{
    const r=Math.min(.07,(top-base)*.21), k=i*8
    for(const [x,y] of [[-wb+.09,base],[wb-.09,base],[wb,base+r],[wt,top-r],[wt-.09,top],[-wt+.09,top],[-wt,top-r],[-wb,base+r]])vertices.push(x,y,z)
    if(i)for(let j=0;j<8;j++){
      const a=k+j,b=k+(j+1)%8
      indices.push(a-8,b-8,a,b-8,b,a)
    }
  })
  const n=vertices.length/3-8
  for(let i=1;i<7;i++)indices.push(0,i+1,i,n,n+i,n+i+1)
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices)
  geo=geo.toNonIndexed()
  geo.computeVertexNormals()
  return mesh(p,geo,c)
}
let plate
const under = new T.MeshBasicMaterial({color:0x1b1523,transparent:true,opacity:.34,depthWrite:false})
function tire(p,x,y,z,player){
  const g=group(p,x,y,z)
  for(const [r,d,c] of [[.343,.242,0x151b23],[.246,.25,0x697381],[.214,.255,0x192633],[.076,.28,0xc5c7ca]]){
    mesh(g,new T.CylinderGeometry(r,r,d,player?24:12),c).rotation.z=Math.PI/2
  }
  if(player)for(let i=0;i<5;i++)box(g,0x94a5ac,0,0,0,.265,.042,.42).rotation.x=i*Math.PI/5
  batch(g)
  return g
}
export function automobile(parent,color=0xffb007,player=false){
  const root=group(parent), body=group(root), ink=0x14202e, glass=0x23384d
  box(root,under,0,.04,0,2.04,.01,4.2,.004)
  hull(body,color,[[-2.23,.22,.69,.86,.85],[-2,.20,.8,.99,.94],[-1.42,.2,.89,1,.96],[-.96,.21,.91,.98,.94],[.45,.21,.93,.97,.95],[1.45,.22,1,1,.976],[2,.22,1.01,1,.97],[2.19,.27,.97,.91,.908]])
  hull(body,glass,[[-1.28,.86,.9,.9,.87],[-.43,.9,1.44,.915,.752],[-.19,.9,1.485,.92,.745],[.68,.92,1.46,.92,.73],[1.03,.94,1.34,.91,.774],[1.81,.97,1.01,.91,.844]])
  hull(body,color,[[-.49,1.39,1.443,.766,.748],[-.26,1.43,1.513,.759,.73],[.65,1.417,1.495,.769,.744],[.86,1.39,1.447,.771,.757]])
  for(const s of [-1,1]){
    box(body,color,.82*s,1.17,1.24,.114,.1,1.17,.036).rotation.x=.423
    box(body,ink,.85*s,1.15,.165,.095,.565,.115,.02).rotation.z=s*.265
    box(body,color,.83*s,1.16,-.844,.087,.083,1.114,.025).rotation.x=-.61
    box(body,ink,1.005*s,1.01,-.685,.222,.065,.108,.025)
    box(body,color,1.088*s,1.053,-.689,.244,.12,.156,.041)
    box(body,ink,.985*s,.265,0,.043,.145,2.23)
    box(body,0xe9faff,.615*s,.63,-2.222,.462,.116,.071,.03)
    box(body,0x810e17,.947*s,.77,1.97,.065,.146,.38,.015)
    if(player){
      box(body,ink,.965*s,.81,.24,.029,.035,.21,.01)
      box(body,ink,.956*s,.83,1.016,.029,.035,.19,.01)
      box(body,0x28354b,.938*s,.371,2.02,.064,.114,.15,.021)
    }
  }
  box(body,ink,0,.405,-2.224,1.24,.263,.06,.03)
  box(body,ink,0,.762,2.185,1.808,.188,.065,.031)
  box(body,0x222934,0,.286,2.153,1.78,.2,.147,.044)
  box(body,0x101820,0,.198,2.137,1.68,.094,.136,.025)
  box(body,ink,0,1.003,2.115,1.812,.068,.149,.03)
  box(body,0xabb8ba,0,.753,2.226,.137,.054,.014,.007)
  if(player){
    box(body,0x37536a,0,1.358,.997,1.26,.008,.108).rotation.x=.365
    for(let i=0;i<7;i++)box(body,0x435266,0,1.305-i*.038,1.124+i*.091,1.42+i*.011,.008,.01)
    for(const s of [-1,1]){
      for(const [c,r,d] of [[0xa7b1b7,.081,.099],[0x10141a,.059,.106]])
        mesh(body,new T.CylinderGeometry(r,r,d,14),c,s*.647,.267,2.207).rotation.x=Math.PI/2
      box(body,0xb31c18,.764*s,.407,2.194,.21,.042,.02)
    }
    box(body,ink,0,.518,2.195,.562,.267,.018,.009)
    plate??=paintText((ctx,w,h)=>{
      ctx.fillStyle='#fcfcf3';ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#ffbe69';ctx.beginPath();ctx.arc(125,72,51,0,Math.PI*2);ctx.fill()
      ctx.fillStyle='#164533';ctx.textAlign='center';ctx.font='bold 22px Georgia';ctx.fillText('GEORGIA',128,25)
      ctx.font='bold 67px Arial';ctx.fillStyle='#182341';ctx.fillText('ATL 101',128,97,238)
      ctx.font='bold 14px Arial';ctx.fillText('F U L T O N',128,119)
    },256,128)
    label(body,plate,0,.519,2.208,.515,.242)
  } else box(body,0xf4eddd,0,.52,2.2,.48,.2,.015)
  const lights=new T.MeshBasicMaterial({color:0xe72925})
  const blink=[]
  for(const s of [-1,1]){
    box(body,lights,.555*s,.78,2.225,.604,.072,.024,.01)
    const amber=new T.MeshBasicMaterial({color:0x701920});blink.push(amber)
    box(body,amber,.586*s,.711,2.223,.519,.031,.015)
    box(body,amber,.792*s,.52,-2.226,.112,.05,.054)
  }
  box(body,lights,0,1.039,1.769,.473,.031,.032)
  batch(body)
  const tires=wheels.map(w=>tire(root,w.chassisConnectionPointLocal[0]*1.061,.35,w.chassisConnectionPointLocal[2],player))
  function update({x,z,h,brake,roll=0,steer=0,signal=0,spin=0},time){
    root.position.set(x,.015,z)
    root.rotation.y=-h
    body.rotation.z=roll
    lights.color.setHex(brake?0xff5041:0xc62129)
    for(let i=0;i<2;i++)blink[i].color.setHex(signal===i*2-1 && time%.8<.44?0xffb000:0x701920)
    tires.forEach((g,i)=>{g.rotation.order='YXZ';g.rotation.y=i<2?-steer:0;g.rotation.x=spin})
  }
  return {root,update}
}
