import {roadside} from './planting.js'
import {lawn} from './terrain.js'
import * as T from 'three'
import {group, mesh, box, batch, label, paintText} from './models.js'
import {asphalt, sign} from './roads.js'
import {guide} from './guideBoards.js'
import {makePalette,createHorizon} from './city.js'
import {hovOpenings} from './highway.js'

// Northbound distances increase in the -Z direction. The ramp, taper, and gore
// follow the same measurements used to grade the merge and exit maneuvers.
const white=0xedece4, yellow=0xe7b342, concrete=0xbfb7a8, steel=0x818f99
const rampEdge=d=>16.5+Math.max(d-1120,0)*.075
const outer=d=>d<=350||d>=920?rampEdge(d):d<410?16.5-(d-350)/15:12.5+Math.max(0,d-870)*.08
const {PI, sin, cos}=Math

// The through carriageway spans x=.5 to 12.5. Reflect only the civil works
// across its center (6.5), never the words on the signs or the moving cars.
const leftEdge=d=>d<870?12.5:outer(d)
function civil(parent,left){
  const g=group(parent)
  if(left){g.position.x=13;g.scale.x=-1}
  return g
}

function strip(p,c,d0,d1,l0,l1,r0,r1,h0=.01,h1=h0) {
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([
    l0,h0,-d0, r0,h1,-d0, r1,h1,-d1,
    l0,h0,-d0, r1,h1,-d1, l1,h0,-d1
  ],3))
  geo.computeVertexNormals()
  mesh(p,geo,c)
}

function roadbed(scene,left) {
  const ground=civil(scene,left)
  const edge=left?leftEdge:outer
  const paving=asphalt()
  paving.map.repeat.set(12.5,212.5)
  const road=mesh(ground,new T.PlaneGeometry(100,1700,5,85),paving,18,0,-700)
  road.rotation.x=-PI/2
  road.receiveShadow=true
  const paint=group(ground)
  function line(d0,d1,x0,x1=x0,width=.16,c=white,layer=paint) {
    const w=width/2
    // Keep projected triangles short so the near clip plane does not cause
    // long, nearly coplanar lane lines to disappear on mobile GPUs.
    const slope=(x1-x0)/(d1-d0)
    for(let d=d0;d<d1;d+=20){
      const end=Math.min(d1,d+20), x=x0+(d-d0)*slope, xx=x0+(end-d0)*slope
      strip(layer,c,d,end,x-w,xx-w,x+w,xx+w,.018)
    }
  }
  function dashes(start,end,x,len,period,width,layer=paint) {
    for(let d=start;d<end;d+=period)line(d,Math.min(d+len,end),x,x,width,white,layer)
  }
  const normal=group(ground)
  dashes(-150,1550,4.5,3.05,12.2,.152,normal)
  batch(normal,false)
  dashes(-150,1550,8.5,3.05,12.2,.152)
  if(left){
    // No entrance ramp and no opposing carriageway in this variant. Leave
    // the left shoulder solid until the deceleration lane is full width.
    line(-150,1550,.5,.5,.17)
    line(-150,920,12.5,12.5,.17,yellow)
  }else{
    for(const side of [-1,1])line(-150,1550,side*.5,side*.5,.17,yellow)
    dashes(-150,1550,-8.5,3.05,12.2,.152)
    dashes(-150,1550,-4.5,3.05,12.2,.152)
    line(-150,1550,-12.5)
    line(-150,110,12.5,12.5,.215)
    dashes(110,350,12.5,1.02,3.66,.233)
    line(-150,350,16.5)
    line(350,410,16.5,12.5)
    line(410,920,12.5)
  }
  const shoulder=left?yellow:white
  dashes(920,1120,12.5,1.02,3.66,.233)
  line(870,920,12.5,16.5,.16,shoulder)
  line(920,1120,16.5,16.5,.16,shoulder)
  line(1120,1550,16.5,rampEdge(1550),.16,shoulder)
  line(1120,1550,12.5,12.5,.25,shoulder)
  line(1120,1180,12.5,rampEdge(1180)-4,.25)
  line(1180,1550,rampEdge(1180)-4,rampEdge(1550)-4,.17,left?white:yellow)
  for(let d=1132;d<1180;d+=4){
    const width=(d-1120)*.075
    line(d,d+width*.52,12.5+width*.5,12.594,.268)
    line(d,d+width*.52,12.5+width*.5,12.406+width,.268)
  }
  batch(paint,false)
  const terrain=group(ground)
  const bank=group(ground)
  const outside=left?-.16:-14.8
  strip(bank,0x879a70,-150,1550,-370,-370,outside,outside,3,.055)
  strip(bank,0x8b9d6a,1180,1550,14.28,14.28,rampEdge(1180)-5.45,rampEdge(1550)-5.45,.035)
  for(const [a,b] of [[-150,350],[350,410],[410,870],[870,920],[920,1120],[1120,1550]]){
    const l=edge(a)+2.12,r=edge(b)+2.12
    strip(bank,0x8b9d6b,a,b,l,r,l+10,r+10,.052,2.42)
    strip(bank,0x839865,a,b,l+10,r+10,360,360,2.42,2.42)
  }
  const verge=batch(bank,false)
  const {position}=verge.geometry.attributes
  const uv=new Float32Array(position.count*2)
  for(let i=0;i<position.count;i++){
    uv[2*i]=position.getX(i)/90
    uv[2*i+1]=position.getZ(i)/90
  }
  verge.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  verge.material=lawn()
  // Concrete median with flared foot and occasional reflectors.
  box(terrain,concrete,0,.456,-700,.31,.932,1700)
  box(terrain,0xa69f97,0,.171,-700,.643,.362,1700)
  box(terrain,0xdad3c5,0,.948,-700,.335,.079,1700)
  for(let d=-80;d<=1540;d+=16)box(terrain,yellow,.177,.81,-d,.042,.094,.48)
  batch(terrain,false)
  if(left)return

  // Only the Connector lessons reserve the median lane. Keep its pavement
  // and signs together so switching lessons cannot leave stale HOV markings.
  let reserved
  return active=>{
    normal.visible=!active
    if(active&&!reserved){
      reserved=group(ground)
      const stripes=group(reserved)
      let from=-150
      for(const [start,end] of [...hovOpenings,[1550,1550]]){
        for(const x of [4.34,4.66])line(from,start,x,x,.16,white,stripes)
        dashes(start,end,4.5,2.2,6.4,.25,stripes)
        from=end
      }
      for(let d=-67;d<1550;d+=79){
        for(const x of [1.58,3.42]){
          line(d-3.8,d,2.5,x,.19,white,stripes)
          line(d,d+3.8,x,2.5,.19,white,stripes)
        }
      }
      batch(stripes,false)
      hovBoard(reserved,36,true)
      for(const [start] of hovOpenings)hovBoard(reserved,start+24,false)
    }
    if(reserved)reserved.visible=active
  }
}

function guideBoard(p,x,y,d,w,h,key){
  box(p,steel,x,y,-d,w,h,.09)
  guide(p,key,x,y,.068-d,w,h)
}
function hovBoard(parent,d,advance){
  const p=group(parent),span=advance?14:5
  box(p,steel,0,4.48,-d,.27,8.96,.27)
  for(const y of [6.55,8.69])box(p,steel,span/2,y,-d,span,.21,.23)
  for(let j=0;j<span;j+=2)box(p,steel,j+1,7.62,-d,.12,2.94,.12).rotation.z=j%4?.75:-.75
  if(advance){
    box(p,steel,20.4,4.48,-d,.31,8.96,.31)
    for(const y of [6.55,8.69])box(p,steel,17.2,y,-d,6.4,.21,.23)
    guideBoard(p,9.63,7.67,d-.27,8.94,3.96,'midtown')
  }
  guideBoard(p,2.5,7.67,d-.27,4.86,3.96,advance?'hovOnly':'hovDashes')
  batch(p)
}
function overhead(parent,d,exit,left=false){
  const p=group(parent)
  const start=left?-7.4:0,span=20.4
  for(const x of [start,start+span]){
    for(const offset of [-.5,.5])box(p,steel,x,4.48,offset-d,.285,8.96,.28)
    for(let j=0;j<6;j++)box(p,steel,x,j*1.24+1, -d,.092,1.61,.11).rotation.x=j%2?.674:-.674
    if(x)box(p,concrete,x,.77,-d,.86,1.57,1.62)
  }
  for(const offset of [-.5,.5]){
    for(const y of [6.52,8.69])box(p,steel,start+span/2,y,offset-d,span,.242,.23)
    for(let j=0;j<12;j++)box(p,steel,start+(j+.5)*span/12,7.61,offset-d,.12,2.75,.117).rotation.z=j%2?.67:-.67
  }
  guideBoard(p,6.5,8.02,d-.73,11.8,4.32,'north')
  guideBoard(p,left?-3.17:16.17,8.02,d-.73,7.03,4.32,exit)
  if(left)guideBoard(p,-4.3,11.3,d-.73,4.76,2.25,'leftNumber')
  else guideBoard(p,17.32,10.73,d-.73,4.76,1.17,'exitNumber')
  batch(p)
}
function guideSigns(parent,d,left){
  const p=group(parent)
  if(d===0)sign(p,'speed55',left?14.76:18.63,left?-26:-18,2.53,2.31)
  if(d===100&&!left)sign(p,'laneEnds',18.67,-198,2.589,2.28)
  if(d===400)sign(p,'speed55',14.76,-469,2.589,2.31)
  if(d===500)sign(p,'slower',14.76,-543,2.589,2.45)
  if(left&&d===0)overhead(parent,44,'leftAdvance',true)
  if(left&&d===300)overhead(parent,315,'leftHalf',true)
  if(d===700)overhead(parent,718,left?'leftQuarter':'upcoming',left)
  if(d===1000)overhead(parent,1020,left?'leftTurn':'turnoff',left)
  if(d===1100){
    const x=left?-5.75:18.75,split=left?-2.1:15.1
    const warning=left?1052:1110
    const curve=sign(p,'curveRight',x,-warning,3.514,2.35)
    if(left)curve.scale.x*=-1
    guideBoard(p,x,1.696,warning-.07,1.66,1.35,'advisory')
    box(p,steel,split,1.52,-1186,.11,3.04,.11)
    guideBoard(p,split,2.55,1186,3.43,2.36,left?'leftGore':'gore')
  }
  if(d===1200){
    const x=rampEdge(1250)+2.34
    sign(p,'speed30',left?13-x:x,-1250,2.452,2.19)
  }
  batch(p)
}

function overpass(p,d,arched,boundary){
  const edge=boundary(d)+6
  const center=(edge-18)/2
  const rail=arched?0x526f79:0xb6bec4
  const base=arched?0xc68a69:concrete
  box(p,concrete,center,7.162,-d,172,1.076,13.6)
  for(const offset of [-5,0,5]){
    box(p,rail,center,6.626,-d+offset,172,.89,.49)
    box(p,0x475566,center,6.243,-d+offset,172,.12,.84)
  }
  for(const s of [-1,1]){
    const x= s===1 ? edge:-18
    box(p,base,x,3.016,-d,1.914,6.032,13.456)
    box(p,concrete,x,5.872,-d,3.988,.751,13.478)
    box(p,concrete,x,1.063,-d,3.027,2.126,13.478)
    box(p,base,center,7.513,-d+s*6.577,173,1.331,.581)
    box(p,0xdcd9c7,center,8.221,-d+s*6.577,173,.26,.726)
    box(p,rail,center,9.135,-d+s*6.577,173,.118,.142)
    for(let n=-20;n<=20;n++)box(p,rail,center+2.125*n,8.77,-d+s*6.577,.127,.73,.127)
  }
  if(!arched)return
  // Open steel ribbons above a neighborhood overpass.
  for(const side of [-1,1]){
    const span=(edge+18)/2
    const lastT=12
    for(let i=-lastT;i<lastT;i++){
      const a=i/lastT,b=(i+1)/lastT
      const y1=8.26+5*(1-a*a), y2=8.26+5*(1-b*b)
      const y=(y1+y2)/2, length=span/lastT
      const z=-d+side*6.6, x=center+span*(a+b)/2
      box(p,rail,x,y,z,Math.hypot(length,y2-y1)+.036,.37,.29).rotation.z=Math.atan2(y2-y1,length)
      if(i%2===0 && y>9.2)box(p,rail,x,4.557+y/2,z,.152,y-9.092,.136)
    }
  }
}

function guard(p,d0,d1,x0,x1=x0){
  const len=Math.hypot(d1-d0,x1-x0)
  const x=(x0+x1)*.5,z=-(d0+d1)*.5
  const angle=-Math.atan2(x1-x0,d1-d0)
  box(p,steel,x,.717,z,.151,.341,len).rotation.y=angle
  box(p,0xc8d0cc,x,.828,z,.212,.079,len).rotation.y=angle
  for(let d=d0;d<d1;d+=4){
    const px=x0+(x1-x0)*(d-d0)/(d1-d0)
    box(p,0x78818b,px,.41,-d,.123,.818,.155)
  }
}
function mast(p,x,d,direction){
  box(p,steel,x,5.5,-d,.176,11,.176)
  box(p,concrete,x,.45,-d,.47,.92,.47)
  const arms=direction?[direction]:[-1,1]
  for(const s of arms){
    box(p,steel,x+s*1.71,11,-d,3.49,.131,.137).rotation.z=s*.12
    box(p,steel,x+s*1.359,10.498,-d,2.95,.096,.11).rotation.z=s*.435
    box(p,0x586873,x+s*3.635,11.212,-d,1.259,.169,.494)
    box(p,0xfdfad8,x+s*3.692,11.098,-d,1.012,.086,.409)
  }
}

function office(p,x,d,random){
  const h=16+random()*42, w=13+random()*14, depth=17+random()*16
  const color=[0xc88b64,0xd4b691,0xbab5a8,0x9baeb6][Math.floor(random()*4)]
  const glass=[0x568096,0x527184,0x486576,0x53758a][Math.floor(random()*4)]
  box(p,color,x,h/2,-d,w,h+2,depth)
  box(p,concrete,x,h+1.246,-d,w+.684,.655,depth+.953)
  box(p,steel,x,h+2.453,-d,w*.487,2.387,depth*.524)
  for(let y=5;y<h-1;y+=3.685)box(p,glass,x,y,-d,w+.082,2.314,depth+.082)
  if(random()<.6)for(let i=0;i<6;i++){
    box(p,color,x+w*(i/5-.5),h/2+1,-d,.626,h,depth+.393)
    box(p,color,x,h/2+1,-d+depth*(i/5-.5),w+.339,h,.636)
  }
}

// A hand-painted, postcard-style peach mural on the retaining wall.
function mural(p,left){
  const face=paintText((c,w,h)=>{
    c.fillStyle='#215057'
    c.fillRect(0,0,w,h)
    for(const [i,color] of ['#e35b32','#f4a43b','#fbce75'].entries()){
      const y=46+i*34
      c.beginPath();c.moveTo(0,y+3)
      c.bezierCurveTo(350,y+75,690,y-68,w,y+2)
      c.lineWidth=32;c.strokeStyle=color;c.stroke()
    }
    c.beginPath()
    c.moveTo(151,62);c.bezierCurveTo(50,33,44,152,141,198)
    c.bezierCurveTo(229,187,265,38,151,62)
    c.fillStyle='#f28843';c.fill()
    c.lineWidth=9;c.strokeStyle='#973e2c';c.stroke()
    c.beginPath();c.moveTo(154,63);c.quadraticCurveTo(188,109,145,187)
    c.quadraticCurveTo(232,145,210,84);c.quadraticCurveTo(191,51,154,63)
    c.fillStyle='#df5e35';c.fill()
    c.beginPath();c.moveTo(150,63);c.quadraticCurveTo(141,12,58,20);c.quadraticCurveTo(89,73,150,63)
    c.fillStyle='#7fb76c';c.fill()
    c.font='900 190px Geist';c.textAlign='center'
    c.lineWidth=16;c.lineJoin='round';c.strokeStyle='#15444a'
    c.strokeText('Atlanta',610,186,688)
    c.fillStyle='#fff1c6';c.fillText('Atlanta',610,184,688)
    c.fillStyle='rgba(41,29,25,.19)'
    for(let i=4;i<h;i+=22)c.fillRect(0,i,w,1)
  },1024,224)
  face.transparent=false
  label(p,face,left?-4.202:21.202,2.37,left?-15:-10,14.15,3.09).rotation.y=left?PI/2:-PI/2
}
function scenery(parent,d,random,geometry,left){
  const p=civil(parent,left),edge=left?leftEdge:outer
  const trees=[]
  function tree(x,y,place,h){
    const near=Math.abs(x)<23&&y<.7
    // Offset buried roots at the rising edge of the cut. Keep the road and
    // signs clear even at the narrower openings by the exit.
    trees.push({x:left?13-x:x,y,z:-place,h,near,seed:Math.round(place*71+x*11)})
  }
  if(!d)mural(parent,left)
  if(d===200||d===600||d===800||d===1300){
    overpass(p,d===200?262:d+41,d===800||d===200,edge)
  }
  for(let i=0;i<2;i++){
    const place=d+28+50*i
    mast(p,0,place,left?1:0)
    if(place>1180)mast(p,rampEdge(place)+2.596,place,-1)
  }
  if(!left)guard(p,d,d+100,-14.274)
  if(d!==900&&d!==1100) {
    const mid=d===800?870:d===400?410:d+50
    guard(p,d,mid,edge(d)+1.833,edge(mid)+1.833)
    const end=edge(d+100)
    guard(p,mid,d+100,edge(mid)+1.833,end+1.833)
  } else {
    guard(p,d,d+20,edge(d)+1.833,edge(d+20)+1.833)
    guard(p,d+20,d+100,edge(d+20)+1.833,edge(d+100)+1.833)
  }
  if(d>=1100){
    const start=Math.max(1180,d)
    guard(p,start,d+100,14.16)
    guard(p,start,d+100,rampEdge(start)-5.34,rampEdge(d+100)-5.34)
    if(start===1180){
      box(p,yellow,14.8,.497,-1180.646,1.19,.952,2.47)
      for(const s of [-1,1])box(p,0x272924,14.8+s*.288,.541,-1179.39,.237,.831,.039).rotation.z=s*.53
    }
    for(let i=0; i<8; i++){
      const place=d+6+i*12
      if(place>1250)tree(14+(rampEdge(place)-19)*.5,0,place,4.617+random()*3)
    }
  }
  for(const side of [-1,1]){
    const wall=side===-1 ? d>=400&&d<800 : d>=0&&d<200
    if(wall){
      const x=side===1?edge(d)+5.1:-17.3
      box(p,0xb5aa97,x,2,-d-50,.51,4,100)
      box(p,0xd6c9b6,x,4.023,-d-50,.735,.2,100)
      for(let i=0;i<20;i++)box(p,0xa2927d,x,2,-d-2-i*5,.757,4.04,.41)
      for(let i=0;i<4;i++)box(p,0xb19f85,x,.734+i*.845,-d-50,.54,.04,100)
    }
    for(let j=0;j<21;j++){
      const place=d+random()*100
      const sightLine=place>605&&place<725||place>914&&place<1025||left&&place>210&&place<318
      const x=side===1?Math.max(edge(place)+5,sightLine?26:0)+random()*14:-16-random()*16
      if(wall&&Math.abs(x)<22.621)continue
      tree(x,side===1?Math.min(2.33,(x-edge(place)-2)*.237):0,place,5+random()*9)
    }
    for(let i=0;i<3;i++){
      const distance=d+17+i*34
      const x=side*(side===1?edge(distance)+36:47)
      if(random()<.78 || (d>=500&&d<=1000))office(p,x+side*random()*26,distance,random)
    }
  }
  batch(p)
  return roadside(parent,geometry,trees,576+d)
}

// Build only the selected carriageway. Reuse the sky, palette and shared
// sign meshes, and keep inactive routes out of the render traversal.
function carriageway(scene,geometry,left){
  const root=group(scene)
  const setHov=roadbed(root,left)
  let seed=416
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const zones=[]
  for(let d=-100;d<1550;d+=100){
    const zone=group(root)
    guideSigns(zone,d,left)
    const canopy=scenery(zone,d,random,geometry,left)
    zones.push({zone,canopy,mid:d+50})
  }
  return {root,update(z,hov){
    setHov?.(hov)
    for(const {zone,canopy,mid} of zones){
      const distance=Math.abs(-z-mid)
      zone.visible=distance<383
      canopy.visible=distance<155
    }
  }}
}

export function createFreeway(scene) {
  const geometry=makePalette(true)
  const sky=createHorizon(scene,geometry)
  scene.fog=new T.Fog(0xe1e2df,118,329)
  let standard,piedmont
  return function update(x,z,s){
    const left=!!s?.m.leftExit
    if(left)piedmont??=carriageway(scene,geometry,true)
    else standard??=carriageway(scene,geometry,false)
    if(standard)standard.root.visible=!left
    if(piedmont)piedmont.root.visible=left
    sky.position.set(x,0,z)
    const active=left?piedmont:standard
    active.update(z,!!s?.m.hov)
  }
}
