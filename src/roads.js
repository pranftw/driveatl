import * as T from 'three'
import {box, mesh, batch, label, group, paintText} from './models.js'
import {signSVG} from './signs.js'
export const grid=[-100,0,100,200]
export const avenues=['Spring St NW','Peachtree St NE','Piedmont Ave NE','Juniper St NE']
export const streets=['14th St NE','10th St NE','5th St NE','North Ave NE']
const white=0xfffcf0,iron=0x596573,yellow=0xffc329, lineY=.013
const textures={}
export function signMaterial(id,back=false){
  const key=id+(back?'Back':'')
  if(textures[key])return textures[key]
  const img=new Image(), map=new T.Texture(img)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  img.onload=()=>{map.needsUpdate=true}
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(signSVG(id))
  const mat=new T.MeshBasicMaterial({map,alphaTest:.45,color:back?0x8794a3:0xffffff})
  if(back)mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','diffuseColor.a *= texture2D(map,vMapUv).a;')
  }
  return textures[key]=mat
}
export function sign(parent,id,x,z,y=2.38,size=1.48,pole=true){
  if(pole)box(parent,iron,x,y*.5,z,.082,y,.082)
  label(parent,signMaterial(id),x,y,z+.05,size,size)
  label(parent,signMaterial(id,true),x,y,z-.05,size,size).rotation.y=Math.PI
}
function streetName(parent,name,x,z){
  const key='st-'+name
  const face=textures[key]??=paintText((ctx,w,h)=>{
    ctx.fillStyle='#146747';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#f5fff9';ctx.lineWidth=4;ctx.strokeRect(4,4,w-8,h-8)
    ctx.fillStyle='#fff';ctx.font='bold 60px Arial';ctx.textAlign='center';ctx.fillText(name,w/2,h*.73,w-42)
  },512,103)
  box(parent,iron,x,1.51,z,.082,3.02,.082)
  box(parent,0x135840,x,2.87,z,2.68,.55,.075)
  label(parent,face,x,2.87,z+.05,2.68,.55)
}
export function asphalt(){
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const ctx=tile.getContext('2d'),data=ctx.createImageData(256,256)
  let seed=482
  for(let i=0;i<data.data.length;i+=4){
    seed=seed*16807%2147483647
    const v=88+Math.round(seed/2147483647*14)
    data.data.set([v-2,v+1,v+9,255],i)
  }
  ctx.putImageData(data,0,0)
  const map=new T.CanvasTexture(tile)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(80,80)
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshLambertMaterial({map})
}
function signal(parent,x,z){
  const base=group(parent,x,5.45,z)
  box(base,0xe8a223,0,0,0,.59,1.64,.36)
  box(base,0x202b37,0,0,.173,.532,1.574,.18)
  const lamps=[0xff2516,0xffb907,0x18fc93].map((c,i)=>{
    const y=.495-i*.495
    box(base,0x212b33,0,y+.204,.343,.442,.057,.32)
    const lamp=new T.MeshBasicMaterial({color:c})
    mesh(base,new T.CircleGeometry(.191,16),lamp,0,y,.27)
    return [lamp,c]
  })
  batch(base)
  return index=>lamps.forEach(([m,c],i)=>m.color.setHex(i===index?c:0x3f4144))
}

export function roads(scene){
  const ground=group(scene)
  const tarmac=mesh(ground,new T.PlaneGeometry(660,660,22,22),asphalt(),50,0,50)
  tarmac.rotation.x=-Math.PI/2;tarmac.receiveShadow=true
  const surfaces=group(ground)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const x=i*100+50,z=j*100+50
    box(surfaces,0x8db751,x,.026,z,90,.15,90)
    for(const side of [-1,1]){
      box(surfaces,0xc6bcad,x+side*44.87,.048,z,.26,.158,90)
      box(surfaces,0xc6bcad,x,.048,z+side*44.87,90,.158,.26)
      const off=42.3*side
      box(surfaces,0xd2c7b9,x+off,.112,z,2.2,.019,90)
      box(surfaces,0xd2c7b9,x,.11,z+off,90,.019,2.2)
      if(i===-2||i===2||j===-2||j===2)continue
      for(let m=-39;m<=39;m+=3){
        box(surfaces,0xb0aa9d,x+off,.122,z+m,2.2,.003,.022)
        box(surfaces,0xb0aa9d,x+m,.121,z+off,.022,.003,2.2)
      }
    }
  }
  for(const x of grid)for(let i=-2;i<=2;i++){
    const z=100*i+50
    for(let s of [-1,1]){
      for(let [offset,color,width,len] of [[.139,yellow,.119,81.5],[4.46,white,.126,81.5]]){
        box(surfaces,color,x+s*offset,.006,z,width,.01,len)
        box(surfaces,color,z,.006,x+s*offset,len,.01,width)
      }
    }
  }
  batch(surfaces,false,true)
  const junctions=[]
  for(const x of grid)for(const z of grid){
    const base=group(ground,x,0,z)
    const entries=[]
    for(let side=0;side<4;side++){
      const approach=group(base)
      approach.rotation.y=side*Math.PI/2
      const marks=group(approach)
      const stop=group(approach),lights=group(approach)
      sign(stop,'stop',5.69,9.1,2.57,1.7)
      sign(stop,'allWay',5.69,9.1,1.53,1.25,false)
      for(let i=0;i<10;i++)box(marks,white,i-4.5,lineY,6.88,.538,.012,2.12)
      const bar=box(approach,white,2.31,lineY,9,4.39,.012,.401)
      streetName(marks,side%2?avenues[grid.indexOf(x)]:streets[grid.indexOf(z)],-5.85,5.78)
      box(lights,iron,-5.62,3.23,-5.84,.207,6.46,.207)
      box(lights,iron,-.79,6.28,-5.84,9.75,.172,.165)
      const a=signal(lights,2.27,-5.84), b=signal(lights,-1.76,-5.84)
      batch(lights);batch(stop);batch(marks,false)
      entries.push({bar,stop,lights,marks,a,b})
    }
    junctions.push({x,z,base,entries})
  }
  let extras=group(ground)
  function setup(m){
    for(const j of junctions){
      const selected=j.x===m.x&&j.z===m.z
      j.type=selected?m.control:m.free?freeControl(j.x,j.z):'stop'
      j.selected=selected
      j.entries.forEach((side,i)=>{
        side.stop.visible=j.type==='stop'
        side.lights.visible=j.type==='light'
        side.bar.visible=side.lights.visible||side.stop.visible||((j.type==='yield'||j.type==='walk')&&i%2===0)
        side.marks.visible=j.type!=='rail'
      })
    }
    ground.remove(extras)
    extras.traverse(child=>{if(child.geometry?.userData.singleUse)child.geometry.dispose()})
    extras=group(ground,m.x,0,m.z)
    const st=m.start||42
    sign(extras,'speed25',5.78,st-8,2.22,1.6)
    if(m.noRed)sign(extras,'noTurnRed',5.7,10.2,2.46,1.56)
    if(m.control==='walk')sign(extras,'pedestrian',5.69,9,2.5,1.68)
    if(m.control==='yield'){
      sign(extras,'yield',5.69,9,2.5,1.72)
      const other=group(extras);other.rotation.y=Math.PI
      sign(other,'yield',5.69,9,2.5,1.72)
    }
    if(m.id==='school'||m.id==='work'){
      sign(extras,m.id==='school'?'school':'roadWork',5.68,54,2.65,1.73)
      sign(extras,'speed15',5.7,34,2.32,1.6)
      if(m.id==='work')for(let z=29;z>=2;z-=3){
        box(extras,0x323943,4.33,.065,z,.56,.12,.56)
        mesh(extras,new T.ConeGeometry(.248,.88,10),0xff6713,4.33,.51,z)
        mesh(extras,new T.CylinderGeometry(.092,.13,.134,10),0xffffff,4.33,.557,z)
      }
    }
    if(m.control==='rail'){
      sign(extras,'railroad',5.7,38,2.4,1.56)
      sign(extras,'crossbuck',5.7,3.75,3.5,2.01)
      for(let z of [-.72,.72])box(extras,0x434350,0,.017,z,140,.031,.14)
      for(let i=-62;i<=62;i++)if(Math.abs(i)>5)box(extras,0x69594b,i,.038,0,.3,.066,2.3)
      box(extras,white,2.31,lineY,9,4.39,.012,.401)
    }
    const merged=batch(extras)
    if(merged)merged.geometry.userData.singleUse=true
  }
  function update(s){
    for(const j of junctions){
      j.base.visible=Math.hypot(s.car.x-j.x,s.car.z-j.z)<105
      if(!j.base.visible||j.type!=='light')continue
      j.entries.forEach(({a,b},i)=>{
        const light=s.m.free ? freeLight(s.time,i%2===0) : i%2===0?s.light:s.crossLight
        const display=j.selected&&s.m.flash!==undefined&&s.time%.96>.54?-1:light
        a(display);b(display)
      })
    }
  }
  return {setup,update}
}
export function freeControl(x,z){return ((x+z)/100)%2===0?'light':'stop'}
export function freeLight(time,ns){
  const t=(time+(ns?0:13))%26
  return t<9?2:t<12?1:0
}
