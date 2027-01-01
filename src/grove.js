import * as T from 'three'

// Each species has four different branching patterns. Leaves are painted at
// startup into one mipmapped atlas, shared across all routes.
const kinds=['oak','dogwood','poplar','pine']
const greens=[
  ['#223e32','#416742','#67904f','#a1b960'],
  ['#354d33','#627c43','#95ac5b','#c3cb7c'],
  ['#2b4035','#476846','#759652','#abc373'],
  ['#203b35','#355743','#537b55','#89a36e']
]
function dice(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
}
export function species(seed){
  const n=(Math.imul(seed,2654435761)>>>0)%100
  return n<42?'oak':n<64?'dogwood':n<82?'poplar':'pine'
}
function canvas(size){
  const c=document.createElement('canvas')
  c.width=c.height=size
  return c.getContext('2d')
}
function sprays(id,random){
  const colors=greens[id]
  const sprigs=[]
  for(let v=0;v<8;v++){
    const c=canvas(80)
    const pine=id===3
    for(let i=0;i<31;i++){
      const angle=random()*6.28,radius=Math.sqrt(random())*26
      const x=40+radius*Math.cos(angle),y=40+radius*Math.sin(angle)
      for(let leaf=0;leaf<10;leaf++){
        const depth=Math.floor(random()*1.59+.84+v%2*.62-(y-40)/19)
        c.fillStyle=colors[Math.min(3,Math.max(0,depth))]
        c.beginPath()
        const a=angle+random()*1.13
        const width=1.55+random()*4.1
        c.ellipse(x+Math.cos(leaf*2.4)*7,y+Math.sin(leaf*2.4)*7,
          pine?6:width,pine?1.2:width*.65,a,0,6.284)
        c.fill()
      }
    }
    sprigs.push(c.canvas)
  }
  return sprigs
}

function paintTree(c,id,column,brush){
  const random=dice(82544+id*397+column*302)
  const pine=id===3,oak=id===0,dogwood=id===1
  const root=128,lean=(random()-.5)*18
  const lumps=[]
  function twig(x,y,endX,endY,width){
    const dx=endX-x,dy=endY-y
    c.lineWidth=width
    c.strokeStyle=width>3?'#594532':'#3b3928'
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(x+dx*(.2+random()*.5),y+dy*(.46+random()*.25),endX,endY)
    c.stroke()
  }
  c.lineCap='round'
  let x=root
  for(let i=0;i<13;i++){
    const y=251-i*17
    const nx=root+lean*i/13+(random()-.5)*(pine?1.5:4)
    twig(x,y,nx,y-17,(pine?5.4:7)*(1-i/14))
    x=nx
  }
  if(pine){
    for(let i=0;i<19;i++){
      const h=i/19,y=176-h*145
      const center=root+lean*(1-y/256)
      for(const s of [-1,1]){
        const reach=12+(1-h)*(.43+random()*.75)*48
        const tip=y+(random()-.65)*18
        twig(center,y+12,center+s*reach,tip,1.15)
        const n=3+Math.floor(random()*4)
        for(let j=0;j<n;j++){
          const t=j/n
          lumps.push([center+s*reach*t,tip-6+random()*12,12+random()*15,9+random()*8])
        }
      }
    }
    lumps.push([root+lean,23,12,15])
  }else{
    const spread=oak?92:dogwood?98:44
    const fringe=oak?125:dogwood?103:150
    for(let i=0;i<17;i++){
      const s=i%2?1:-1
      const t=i/17
      const y=fringe+25-t*fringe
      const baseY=Math.min(201,y+32+random()*37)
      const baseX=root+lean*(1-baseY/256)
      const reach=spread*(.5+random()*.53)*(1-t**3*.83)
      const tipX=baseX+reach*s
      const midX=baseX+reach*s*(.34+random()*.18)
      const midY=y+(baseY-y)*.42
      twig(baseX,baseY,midX,midY,2.6+random()*1.9)
      twig(midX,midY,tipX,y,1.6)
      for(let j=0;j<6;j++){
        const offset=random(),tx=midX+(tipX-midX)*offset
        const ty=midY+(y-midY)*offset-12-random()*23
        twig(midX,midY,tx,ty,.94)
        const r=13+random()*16
        lumps.push([tx,ty,r,dogwood?r*.64:r])
      }
      lumps.push([baseX+(random()-.5)*38,y,21,23])
    }
  }
  lumps.sort((a,b)=>b[1]-a[1])
  for(const [x,y,w,h] of lumps){
    const count=pine?4:7
    for(let i=0;i<count;i++){
      const px=x+(random()-.5)*w*1.16,py=y+(random()-.5)*h
      const size=.61+random()*.94
      const index=Math.floor(random()*4)*2+(i>count*.55?1:0)
      const rx=w*size,ry=h*size
      c.drawImage(brush[index],px-rx/2,py-ry/2,rx,ry)
    }
  }
}

let atlas
function material(){
  if(atlas)return atlas
  const c=canvas(1024)
  for(let id=0;id<4;id++){
    const brush=sprays(id,dice(40673+id))
    for(let j=0;j<4;j++){
      c.save()
      c.translate(128+256*j,id*256+249)
      c.scale(.952,[.836,.87,.834,.987][id])
      c.translate(-128,-251)
      paintTree(c,id,j,brush)
      c.restore()
    }
  }
  const map=new T.CanvasTexture(c.canvas)
  map.colorSpace=T.SRGBColorSpace
  atlas=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.24})
  atlas.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 canopy; uniform float fogFar;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 center=(modelMatrix*vec4(position,1.)).xyz;
      vec3 right=vec3(viewMatrix[0].x,0.,viewMatrix[2].x);
      float distanceToTree=distance(cameraPosition.xz,center.xz);
      float amount=smoothstep(canopy.y,canopy.y+7.,distanceToTree);
      #if defined(USE_FOG) && !defined(FOG_EXP2)
        float beyond=smoothstep(fogFar*.83,fogFar,distanceToTree);
        transformed.y-=beyond*canopy.z;
        amount*=1.-beyond;
      #endif
      transformed+=canopy.x*amount*(normalize(right)*mat3(modelMatrix));
    `)
  }
  return atlas
}

// Ground positions in parent coordinates. Keep the vertical axis fixed and
// turn only about the trunk, so depth stays correct against signals and walls.
export function distantTrees(points){
  const positions=[],uv=[],normals=[],colors=[],indices=[],canopy=[]
  for(const {x,y=0,z,h,seed=0,kind=species(seed),near=-8,flowering=false,lift=0} of points){
    const id=Math.max(0,kinds.indexOf(kind))
    const col=(Math.imul(seed,1597334677)>>>12)&3
    const random=dice(seed^282283)
    const w=h*(.86+.235*random()),mirror=random()>.5
    const tint=.685+.31*random()
    const k=positions.length/3
    // An extra row along the trunk lifts low branches by the curb without
    // scaling the crown or pulling the roots out of the ground.
    const rows=lift?[0,.197,1]:[0,1]
    for(const v of rows)for(const u of [0,1]){
      const rise=h*(v*1.04-.035)+(v?lift:0)
      positions.push(x,y+rise,z)
      canopy.push((u-.5)*w,near,rise)
      normals.push(-.12,.73,.67)
      const luminosity=tint*(.82+v*.27)
      if(flowering)colors.push(luminosity*(1+v*1.93),luminosity,luminosity*(1+v*3.66))
      else colors.push(luminosity,luminosity,luminosity)
      uv.push((col+(mirror?1-u:u))*.25,(3-id+v)*.25)
    }
    for(let j=1;j<rows.length;j++){
      const i=k+2*(j-1)
      indices.push(i,i+1,i+3,i,i+3,i+2)
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',positions,3],['normal',normals,3],['uv',uv,2],['color',colors,3],['canopy',canopy,3]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(indices)
  g.computeBoundingSphere()
  let maxHeight=0
  for(const {h} of points)maxHeight=Math.max(maxHeight,h)
  g.boundingSphere.radius+=maxHeight*.56
  const trees=new T.Mesh(g,material())
  trees.name='Street trees'
  trees.receiveShadow=true
  return trees
}
