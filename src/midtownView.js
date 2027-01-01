import * as T from 'three'
import {asphalt,signal,sign} from './roads.js'
import {streetBlade} from './signGeometry.js'
import {batch,createHorizon,makePalette,seeded,streetKit} from './city.js'
import {distantTrees} from './grove.js'
import {batch as bake,box,group,label,mesh,paintText} from './models.js'
import {place,junctions,lightAt} from './midtown.js'
import {foxTheatre} from './fox.js'

const {PI}=Math
const concrete=0xe0cfb5,cream=0xffedcb,iron=0x354657,white=0xfffef2,yellow=0xffc222
const ends=[-865,...junctions.map(([d])=>d),1225]

// Use the same road coordinates as the simulation for both the artwork and
// the controls. In particular, the stopping line stays square to a curved lane.
function anchor(parent,d,x,yaw=0){
  const p=place(d,x),obj=group(parent,p.x,0,p.z)
  obj.rotation.y=yaw-p.h
  return obj
}
function paving(scene){
  const road=asphalt()
  road.map.repeat.set(80,297)
  const surface=mesh(scene,new T.PlaneGeometry(640,2376,16,60),road,0,0,-165)
  surface.rotation.x=-PI/2
  surface.receiveShadow=true
  const vertices=[],colors=[]
  function strip(a,b,l,r,color,height=.019,y=height){
    const c=new T.Color(color)
    const from=place(a,l),fo=place(a,r),to=place(b,r),ti=place(b,l)
    for(const pt of [from,fo,to,from,to,ti]){
      vertices.push(pt.x,pt===fo||pt===to?y:height,pt.z)
      colors.push(c.r,c.g,c.b)
    }
  }
  for(let i=1;i<ends.length;i++){
    const a=ends[i-1]+5,b=ends[i]-5
    for(let d=a;d<b;d+=2){
      const end=Math.min(b,d+2)
      for(const side of [-1,1]){
        if(d<b-4&&end>a+4){
          strip(Math.max(a+4,d),Math.min(b-4,end),side*.16-.067,side*.16+.067,yellow)
          strip(Math.max(a+4,d),Math.min(b-4,end),side*4.53-.072,side*4.53+.072,white)
        }
        strip(d,end,side*5,side*5,0xb5a696,0,.15)
        strip(d,end,side*5,side*5.3,0xe0d9c7,.15)
        strip(d,end,side*5.3,side*14,concrete,.135)
        strip(d,end,side*14,side*96,0xb3ad9f,.132)
        if((d-a)%4===0)strip(d,d+.028,side*5.32,side*12,0xb8aa99,.142)
      }
    }
    if(i===ends.length-1)break
    const center=ends[i]
    for(const side of [-1,1]){
      const d=center+side*7
      for(let j=0;j<10;j++)strip(d-1,d+1,j-4.75,j-4.22,white)
      const line=center+side*9
      strip(line-.2,line+.2,-2.29*side-2.17,-2.29*side+2.17,white)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  mesh(scene,g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})).receiveShadow=true
}

function intersection(scene,d,name,index){
  const root=anchor(scene,d,0)
  for(const side of [-1,1]){
    for(let j=0;j<10;j++)box(root,white,side*6.91,.021,j-4.5,2,.008,.52)
    for(const dz of [-.155,.155])box(root,yellow,side*53,.012,dz,88,.019,.119)
    box(root,white,side*9,.017,-side*2.26,.38,.014,4.38)
  }
  box(root,iron,-5.91,3.32,-5.94,.23,6.64,.23)
  box(root,iron,-.9,6.45,-5.94,10.3,.18,.18)
  box(root,iron,-5.91,.48,-5.94,.55,.96,.55)
  const left=signal(root,-1.9,-5.94),right=signal(root,2.28,-5.94)
  // Atlanta-style green street blades on the overhead signal mast.
  const width=name.length>12?4.8:3.4
  box(root,iron,-4.05,6.97,-5.94,width,.79,.11)
  streetBlade(root,name,-4.05,6.97,-5.867,width,.79)
  bake(root)
  return (carD,t,phase)=>{
    root.visible=Math.abs(carD-d)<238
    if(root.visible){
      const color=lightAt(index,t,phase)
      left(color)
      right(color)
    }
  }
}

const masonry=[0xc87357,0xe2b681,0x994b38,0xd1b094,0xe6dcca]
const glass=[0x5d8496,0x6197af,0x49788f,0x7899aa]
const awnings=[0x23645f,0xc35433,0x305073,0xd59c39,0x424e56]
// A storefront podium, upper floors and recessed glass crown. Each block is
// instanced in world coordinates and keeps the fine trim in a separate group.
function facade(base,detail,width,floors,style,random){
  const B=base.box,D=detail.box
  const color=masonry[style%masonry.length],window=glass[style%4],awning=awnings[(style+2)%5]
  const glassTower=floors>5
  const h=floors*3.4+1.05
  const setback=glassTower?4.2:0
  B(color,0,2.41,10,width,4.82,20)
  for(const side of [-1,1]){
    B(0x364c5e,side*width/2,2,8.2,.16,3.46,14.35)
    for(let j=1;j<=5;j++)D(cream,side*width/2,2,2.4*j,.24,3.5,.19)
    D(iron,side*width/2,2.95,8.2,.24,.095,14.35)
  }
  B(cream,0,4.59,10,width+.34,.32,20.65)
  B(glassTower?window:color,0,(4.84+h)/2,10+setback,width,h-4.84,20)
  B(cream,0,h,10+setback,width+.32,.41,20.45)
  B(iron,0,h+.51,10+setback,width*.48,.82,7.1)
  const count=Math.round(width/3.55),pitch=width/count
  for(let n=0;n<count;n++){
    const x=(n+.5)*pitch-width*.5
    B(0x2c4351,x,1.99,-.03,pitch-.43,3.5,.22)
    D(iron,x,1.99,-.17,.104,3.44,.079)
    D(iron,x,2.92,-.17,pitch-.43,.102,.079)
    for(const side of [-1,1])D(0xb8afa3,x+.109*side,1.37,-.204,.041,.53,.051)
    B(awning,x,3.89,-.69,pitch-.26,.19,1.6,0,0,-.25)
    D(awning,x,3.59,-1.43,pitch-.25,.27,.15)
    D(cream,x,3.48,-1.504,pitch-.26,.066,.045)
    D(cream,x,3.91,-.65,pitch-.24,.104,1.61,0,0,-.25)
    if(glassTower){
      B(style%2?cream:0xadc6d2,x-pitch*.45,(h+5)*.5,setback-.11,.35,h-5,.42)
    }else{
      for(let y=6.65;y<h-1.32;y+=3.4){
        B(window,x,y,-.041,pitch*.55,2.24,.21)
        D(cream,x,y-1.13,-.18,pitch*.62,.189,.23)
        D(iron,x,y,-.17,.092,2.22,.082)
      }
    }
  }
  for(let y=5.3;y<h;y+=3.4){
    if(glassTower)B(style%3?0x94b9ce:0xe2dbc6,0,y,10+setback,width+.18,.43,20.18)
    else for(const side of [-1,1])B(window,side*width/2,y+1.31,10,.149,2.11,16.9)
  }
  if(random()<.44)B(iron,-width*.25,h+1.24,11+setback,3.81,2.16,4.31)
}

// Recessed office towers provide a second layer beyond the street wall.
function highrise(base,height,width,style){
  const B=base.box,tint=glass[style%4],frame=style%2?0xbcd3d8:0xe7decd
  B(tint,0,height/2,0,width,height,23)
  for(let y=4;y<height;y+=3.7)B(0x9fb8c1,0,y,0,width+.22,.48,23.22)
  for(const side of [-1,1]){
    B(frame,side*width*.46,height*.5,0,width*.071,height+1.23,23.67)
    B(frame,0,height*.5,side*10.83,width+.77,height+1.23,1.34)
  }
  B(frame,0,height+1.66,0,width*.68,3.33,16)
  if(style%3===0){
    B(tint,0,height+4.94,0,width*.47,4.24,12)
    B(cream,0,height+7.36,0,width*.54,.71,13)
  }
}

function bannerArt(){
  const face=paintText((c,w,h)=>{
    c.fillStyle='#a83924';c.fillRect(0,0,w,h)
    for(const [i,color] of ['#f1943f','#f6bc5c','#ffecbf'].entries()){
      c.fillStyle=color
      c.beginPath();c.arc(w*.5,w*.54,w*(.472-i*.084),0,PI*2);c.fill()
    }
    c.fillStyle='#a83924'
    for(const [x,y,b] of [[44,129,13],[59,113,19],[80,99,10],[92,82,14],[107,125,16],[126,131,16]])c.fillRect(x,y,b,111)
    c.beginPath();c.moveTo(92,83);c.lineTo(99,61);c.lineTo(106,83);c.fill()
    c.fillStyle='#fff2d7';c.textAlign='center';c.font='900 53px Geist'
    for(const [i,ch] of [...'MIDTOWN'].entries())c.fillText(ch,w/2,219+i*52)
    c.font='bold 25px Geist'
    c.fillText('ATLANTA',w/2,589)
  },184,620)
  face.transparent=false
  return face
}
function artsPlaza(root,base,detail){
  // A white curved gallery and a red steel sculpture evoke the Arts Center.
  const gallery=anchor(root,-704,-24)
  for(const [y,h,r,col] of [[1.85,3.7,9,0x3d6170],[7.56,7.71,11.44,0xfff5df],[11.58,.3,11.58,0xd5cebd]]){
    mesh(gallery,new T.CylinderGeometry(r,r,h,28),col,0,y,0)
  }
  for(let i=0;i<4;i++)mesh(gallery,new T.CylinderGeometry(11.46,11.46,.063,28),0xaaa094,0,5.17+1.61*i,0)
  box(gallery,cream,0,5.43,10.61,15.33,10.86,12.4)
  box(gallery,0x486877,0,2,10.61,15.39,3.24,12.61)
  bake(gallery)
  const sculpture=anchor(root,-710,-10.3)
  box(sculpture,0xab9d8d,0,.35,0,3.59,.7,4.71)
  for(const s of [-1,1]){
    const ring=mesh(sculpture,new T.TorusGeometry(2.3,.36,7,28),s>0?0xb72713:0xe64a21,0,3+s*.75,s*.91)
    ring.rotation.set(.21,s*.69+.65,s*.42)
    ring.scale.set(.79,1.18,1)
  }
  bake(sculpture)
  for(let i=-1;i<=1;i++){
    const p=place(-695+i*9,-10.2)
    for(const b of [base,detail])b.origin(p.x,p.z,-p.h)
    base.box(0xbcaf9e,0,.34,0,3.81,.62,7.61)
    base.box(0x65843f,0,.68,0,3.39,.11,7.18)
  }
}
// 10th Street runs west toward the Red and Gold lines at Midtown Station.
function stationSign(parent){
  const root=anchor(parent,-95,9.3)
  const face=paintText((c,w,h)=>{
    c.fillStyle='#233144';c.fillRect(0,0,w,h)
    for(const [i,color] of ['#f28528','#ffc023','#42a5da'].entries()){
      c.fillStyle=color;c.fillRect(0,27+18*i,w,18)
    }
    for(const [i,color] of ['#dc2c28','#ffba23'].entries()){
      c.fillStyle=color;c.beginPath();c.arc(62+71*i,144,29,0,2*PI);c.fill()
    }
    c.fillStyle='#fff';c.font='bold 76px Geist';c.fillText('Midtown',30,260,319)
    c.font='62px Geist';c.fillText('Station',30,333)
    c.beginPath()
    c.moveTo(220,137);c.lineTo(300,137);c.lineTo(274,111);c.lineTo(284,101)
    c.lineTo(327,144);c.lineTo(284,187);c.lineTo(274,177);c.lineTo(300,151)
    c.lineTo(220,151);c.closePath();c.fill()
  },376,408)
  face.transparent=false
  box(root,0x2a3443,0,1.83,0,1.89,3.66,.51)
  box(root,0x768184,0,.38,0,1.95,.76,.64)
  label(root,face,0,2.61,.266,1.88,2.06)
  bake(root)
}
function neighborhood(scene,index,palette,material,flag,random,trees){
  const a=ends[index]+12,b=ends[index+1]-12
  const speedSign=[0,2,5,8,11].includes(index)
  const root=group(scene),base=batch(palette,material),detail=batch(palette,material)
  const {curbTree,shrub,lamp,hydrant}=streetKit(base,detail,random)
  function align(d,x,side){
    const p=place(d,x),yaw=side*PI/2-p.h
    base.origin(p.x,p.z,yaw)
    detail.origin(p.x,p.z,yaw)
  }
  if(!index){
    artsPlaza(root,base,detail)
    align(-649,-39,-1)
    highrise(base,32,24,4)
    align(-654,41,1)
    highrise(base,30,22,1)
  }
  // Continue the street wall and tree line down the side streets.
  const p=place(a-12)
  base.origin(p.x,p.z,-p.h)
  detail.origin(p.x,p.z,-p.h)
  const avenue=streetKit(base,detail,seeded(416+index))
  for(const side of [-1,1]){
    for(const row of [-1,1]){
      base.box(concrete,side*58,.135,row*7,85,.054,4)
      base.box(0xaaa391,side*58,.12,row*5.08,85,.15,.22)
      for(let i=0;i<6;i++){
        const ox=side*(20+13*i),oz=row*6.65
        if(!i){
          avenue.tree(ox,oz,6.9)
          continue
        }
        const seed=1000*index+side*100+13*i+row*5
        base.plant(ox,oz,7.3+1.42*Math.sin(seed),seed)
      }
      for(const x of [40,72,104]){
        base.box(0xb3ad98,side*x,4,row*29,29,8,30)
        base.box(0x446775,side*x,2.42,row*29,29.11,2.87,30.2)
        base.box(0x628499,side*x,6.12,row*29,29.11,2.56,30.2)
      }
    }
  }
  for(const side of [-1,1]){
    const count=Math.ceil((b-a)/24),pitch=(b-a)/count
    for(let i=0;i<count;i++){
      const d=a+(i+.5)*pitch
      const gap=side<0&&(Math.abs(d-910)<38||Math.abs(d+704)<26)
      const style=Math.floor(random()*16)
      if(!gap){
        align(d,side*(11.78+random()*1.26),side)
        let floors=random()<.42?6+Math.floor(random()*10):2+Math.floor(random()*3)
        if(d< -460)floors=side===1&&d< -695?7:2+style%2
        facade(base,detail,pitch-.52,floors,style,random)
      }
      if(i%2===0&&!(d< -415&&d> -675)&&Math.abs(d+360)>65){
        align(d,side*(49+random()*13),side)
        highrise(base,20+random()*53,17+random()*12,style)
      }
      if(!gap&&Math.abs(d+724)>6){
        // Set the first planter back where a speed limit follows the corner.
        const setback=side===1&&speedSign&&i===0?7.28:6.33
        align(index===4&&side===1&&i===count-1?d-8:d,side*setback,side)
        curbTree(0,0,(Math.abs(d+730)<8?7.7:d< -670?5.6:6.9)+random()*3.2)
        base.box(0x8f8874,0,.19,0,5.1,.12,1.31)
        base.box(0x6d5942,0,.26,0,4.89,.03,1.13)
        for(const x of [-1.75,1.75])shrub(x,.01,.66,0x658544,.23)
      }
      if(i===0){
        align(d,side*5.83,side)
        hydrant(-side*5,0)
      }
    }
    for(let i=0;i<count;i+=2){
      let d=a+i*pitch
      if(!index&&i===6){
        if(side<0)continue
        d=-722
      }
      if(Math.abs(d-910)<43&&side<0)continue
      align(d,side*5.93,side)
      lamp(0,0)
      if(i===0||d===-722){
        base.box(iron,0,5.63,.67,.08,.08,1.5)
        base.box(iron,0,2.34,.67,.08,.08,1.5)
        const banner=anchor(root,d,side*6.68)
        label(banner,flag,0,3.99,0,1.12,3.26)
      }
    }
  }
  if(index===4)stationSign(root)
  if(a<910&&b>910)foxTheatre(anchor(root,910,-13,-PI/2))
  if(speedSign){
    const limit=anchor(root,index===0?-715:a+15,5.88)
    sign(limit,'speed25',0,0,2.43,1.75)
    bake(limit)
  }
  trees.push(...base.points)
  const block=base.finish(root,true)
  const trim=detail.finish(root)
  return (d,cx,cz)=>{
    const distance=Math.max(a-d,d-b,0)
    root.visible=distance<257
    if(root.visible)block.userData.prune?.(cx,cz)
    trim.visible=distance<59
    if(trim.visible)trim.userData.prune?.(cx,cz)
  }
}

export function createMidtown(scene){
  const palette=makePalette(true),sky=createHorizon(scene,palette)
  const material=new T.MeshLambertMaterial({vertexColors:true})
  scene.fog=new T.Fog(0xcde1ed,49,251)
  paving(scene)
  const signals=junctions.map(([d,name],i)=>intersection(scene,d,name,i))
  const random=seeded(192955),flag=bannerArt()
  const trees=[]
  const blocks=ends.slice(1).map((_,i)=>neighborhood(scene,i,palette,material,flag,random,trees))
  scene.add(distantTrees(trees))
  return (cx,cz,s)=>{
    const {d,phase}=s.route
    sky.position.set(cx,0,cz)
    sky.rotation.y=.28-.36*T.MathUtils.smoothstep(d,-552,-161)
    for(const block of blocks)block(d,cx,cz)
    for(const lights of signals)lights(d,s.time,phase)
  }
}
