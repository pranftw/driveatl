import * as T from 'three'
import {batch,box,mesh,group} from './models.js'
import {board} from './signGeometry.js'
import {asphalt} from './roads.js'
import {roadside} from './planting.js'
import {lawn} from './terrain.js'
import {createHorizon,makePalette,seeded} from './city.js'
import {cones,layout,roll} from './lot.js'

export function createYard(scene){
  const palette=makePalette(true)
  const sky=createHorizon(scene,palette)
  scene.fog=new T.Fog(0xb1bdbf,30,155)
  const trees=[],random=seeded(7723)
  const ground=group(scene)
  const grass=lawn()
  grass.map.repeat.set(68,68)
  const field=mesh(ground,new T.PlaneGeometry(280,280),grass,0,-.04,0)
  field.rotation.x=-Math.PI/2
  field.receiveShadow=true
  const road=asphalt()
  road.map.repeat.set(12,15)
  box(ground,road,1,-.09,0,24,.17,52).receiveShadow=true
  for(let n=-4;n<=4;n++)for(const side of [-1,1]){
    const x=side*15,z=n*6
    trees.push({x:x+side*random()*2,z:z+random(),h:6+random()*4,seed:n*193+side,near:true})
    box(ground,0xbfc4bb,side*12,1,z,.15,2,.15)
    for(let y of [.6,1.7])box(ground,0xf4eee2,side*12,y,z,.1,.15,6)
  }
  for(let i=0;i<105;i++){
    const r=36+random()*29,a=i*2.4
    trees.push({x:r*Math.sin(a),z:r*Math.cos(a),h:7+random()*10,seed:i+904})
  }
  roadside(scene,palette,trees,291)
  batch(ground)
  const track=new T.Group()
  scene.add(track)
  for(let i=0;i<24;i++)box(track,new T.MeshBasicMaterial({color:0xffdc6c}),0,.045,0,.075,.011,.18)
  const lots={}
  function build(id){
    const g=group(scene)
    const {box:[x,z,w,d],curb,left=-6}=layout(id)
    for(const edge of [curb+.16,left-.16]){
      box(g,0xc5cdcf,edge,.08,0,.32,.16,50)
      for(let n=-24;n<25;n+=2)box(g,0xffc136,edge,.165,n,.32,.01,1)
    }
    for(let n=-23;n<24;n+=3)box(g,0xffffff,id==='turnabout'?0:-3,.01,n,.1,.01,1.4)
    if(id==='back')for(const side of [-1,1])box(g,0xf5fbff,side*1.8,.012,5,.09,.01,19)
    box(g,0x347865,x+w/2,.012,z+d/2,w,.01,d)
    for(let i=0;i<=1;i++){
      box(g,0xffffff,x+w*i,.023,z+d/2,.085,.01,d)
      box(g,0xffffff,x+w/2,.023,z+i*d,w,.01,.085)
    }
    const text=id==='turnabout'?'EXIT':id==='back'?'50 FT':'PARK'
    const word=board(g,'bay-'+text,x+w/2,.033,z+d/2,2.42,.69,art=>{
      art.text(null,text,256,92,74,492,0xd7ffed)
    },512,128)
    word.rotation.x=-Math.PI/2
    for(const [a,b] of cones(id)){
      box(g,0x202833,a,.06,b,.39,.11,.39)
      mesh(g,new T.ConeGeometry(.184,.8,12),0xff5e0a,a,.47,b)
      for(let j of [0,1])mesh(g,new T.CylinderGeometry(.096-.041*j,.118-.041*j,.09,12),0xffffff,a,.393+.18*j,b)
    }
    batch(g,false)
    return g
  }
  return (cx,cz,s,assist)=>{
    sky.position.set(cx,0,cz)
    lots[s.m.id]??=build(s.m.id)
    for(const [key,obj] of Object.entries(lots))obj.visible=key===s.m.id
    track.visible=assist
    if(!assist)return
    const c={...s.car}
    for(let i=0;i<12;i++){
      roll(c,(c.speed>0?1:-1)*(i?.32:1.07))
      for(let j=0;j<2;j++){
        const u=(j-.5)*1.89
        const dash=track.children[i*2+j]
        dash.position.set(c.x+u*Math.cos(c.h)-1.3*Math.sin(c.h),.047,c.z+u*Math.sin(c.h)+1.3*Math.cos(c.h))
        dash.rotation.y=-c.h
      }
    }
  }
}
