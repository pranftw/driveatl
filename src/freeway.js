import * as T from 'three'
import {group, mesh, box, batch, label, paintText} from './models.js'
import {asphalt, sign} from './roads.js'
import {createHorizon} from './city.js'

// Northbound distances increase in the -Z direction. The ramp, taper, and gore
// follow the same measurements used to grade the merge and exit maneuvers.
const white=0xfffcee, yellow=0xffc02c, concrete=0xbfb7a8, steel=0x818f99, green='#007254'
const rampEdge=d=>16.5+Math.max(d-1120,0)*.075
const outer=d=>d<=350||d>=920?rampEdge(d):d<410?16.5-(d-350)/15:12.5+Math.max(0,d-870)*.08
const {PI, sin, cos}=Math

function strip(p,c,d0,d1,l0,l1,r0,r1,h0=.01,h1=h0) {
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([
    l0,h0,-d0, r0,h1,-d0, r1,h1,-d1,
    l0,h0,-d0, r1,h1,-d1, l1,h0,-d1
  ],3))
  geo.computeVertexNormals()
  mesh(p,geo,c)
}

function roadbed(scene) {
  const ground=group(scene)
  const paving=asphalt()
  paving.map.repeat.set(12.5,212.5)
  const road=mesh(ground,new T.PlaneGeometry(100,1700,5,85),paving,18,0,-700)
  road.rotation.x=-PI/2
  road.receiveShadow=true
  const paint=group(ground)
  function line(d0,d1,x0,x1=x0,width=.16,c=white) {
    const w=width/2
    // Keep projected triangles short so the near clip plane does not cause
    // long, nearly coplanar lane lines to disappear on mobile GPUs.
    const slope=(x1-x0)/(d1-d0)
    for(let d=d0;d<d1;d+=20){
      const end=Math.min(d1,d+20), x=x0+(d-d0)*slope, xx=x0+(end-d0)*slope
      strip(paint,c,d,end,x-w,xx-w,x+w,xx+w,.018)
    }
  }
  function dashes(start,end,x,len,period,width) {
    for(let d=start;d<end;d+=period)line(d,Math.min(d+len,end),x,x,width)
  }
  for(const side of [-1,1]){
    line(-150,1550,side*.5,side*.5,.17,yellow)
    for(const x of [4.5,8.5])dashes(-150,1550,side*x,3.05,12.2,.152)
  }
  line(-150,1550,-12.5)
  line(-150,110,12.5,12.5,.215)
  dashes(110,350,12.5,1.02,3.66,.233)
  line(-150,350,16.5)
  line(350,410,16.5,12.5)
  line(410,920,12.5)
  dashes(920,1120,12.5,1.02,3.66,.233)
  line(870,920,12.5,16.5)
  line(920,1120,16.5)
  line(1120,1550,16.5,rampEdge(1550))
  line(1120,1550,12.5,12.5,.25)
  line(1120,1180,12.5,rampEdge(1180)-4,.25)
  line(1180,1550,rampEdge(1180)-4,rampEdge(1550)-4,.17,yellow)
  for(let d=1132;d<1180;d+=4){
    const width=(d-1120)*.075
    line(d,d+width*.52,12.5+width*.5,12.594,.268)
    line(d,d+width*.52,12.5+width*.5,12.406+width,.268)
  }
  batch(paint,false)
  const terrain=group(ground)
  strip(terrain,0x719744,-150,1550,-370,-370,-14.8,-14.8,3,.055)
  strip(terrain,0x86ae43,1180,1550,14.28,14.28,rampEdge(1180)-5.45,rampEdge(1550)-5.45,.035)
  for(const [a,b] of [[-150,350],[350,410],[410,870],[870,920],[920,1120],[1120,1550]]){
    const l=outer(a)+2.12,r=outer(b)+2.12
    strip(terrain,0x8ab14a,a,b,l,r,l+10,r+10,.052,2.42)
    strip(terrain,0x78a246,a,b,l+10,r+10,360,360,2.42,2.42)
  }
  // Concrete median with flared foot and occasional reflectors.
  box(terrain,concrete,0,.456,-700,.31,.932,1700)
  box(terrain,0xa69f97,0,.171,-700,.643,.362,1700)
  box(terrain,0xdad3c5,0,.948,-700,.335,.079,1700)
  for(let d=-80;d<=1540;d+=16)box(terrain,yellow,.177,.81,-d,.042,.094,.48)
  batch(terrain,false)
}

// Artwork is painted directly into textures to keep all lettering sharp and
// embeddable in a standalone Safari build.
function text(ctx,str,x,y,size,width,color='#fff'){
  ctx.textAlign='center'
  ctx.fillStyle=color
  ctx.font='bold '+size+'px Arial, sans-serif'
  ctx.fillText(str,x,y,width)
}
function panel(ctx,x,y,w,h,color=green,border='#fff'){
  ctx.fillStyle=color
  ctx.fillRect(x,y,w,h)
  ctx.lineWidth=5
  ctx.strokeStyle=border
  ctx.strokeRect(x+7,y+7,w-14,h-14)
}
function arrow(ctx,x,y,angle,scale=1){
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  ctx.scale(scale,scale)
  ctx.fillStyle='#fff'
  ctx.beginPath()
  ctx.moveTo(-12,-45);ctx.lineTo(12,-45);ctx.lineTo(12,10);ctx.lineTo(48,-8)
  ctx.lineTo(48,11);ctx.lineTo(0,46);ctx.lineTo(-48,11);ctx.lineTo(-48,-8);ctx.lineTo(-12,10)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}
function shield(ctx,x,num){
  ctx.save()
  ctx.translate(x,91)
  ctx.beginPath()
  ctx.moveTo(0,-64);ctx.quadraticCurveTo(-27,-54,-53,-67)
  ctx.bezierCurveTo(-82,-12,-61,54,0,71)
  ctx.bezierCurveTo(61,54,82,-12,53,-67)
  ctx.quadraticCurveTo(27,-54,0,-64)
  ctx.closePath()
  ctx.fillStyle='#104490';ctx.fill()
  ctx.clip()
  ctx.fillStyle='#ce282a';ctx.fillRect(-70,-70,140,51)
  ctx.beginPath()
  ctx.moveTo(0,-64);ctx.quadraticCurveTo(-27,-54,-53,-67)
  ctx.bezierCurveTo(-82,-12,-61,54,0,71)
  ctx.bezierCurveTo(61,54,82,-12,53,-67)
  ctx.quadraticCurveTo(27,-54,0,-64)
  ctx.closePath()
  ctx.moveTo(-72,-19);ctx.lineTo(72,-19)
  ctx.strokeStyle='white';ctx.lineWidth=5;ctx.stroke()
  text(ctx,'INTERSTATE',0,-28,18,106)
  text(ctx,num,0,36,65,110)
  ctx.restore()
}
function guideBoard(p,x,y,d,w,h,draw,px=768,py=384){
  const face=paintText(draw,px,py)
  face.transparent=false
  box(p,steel,x,y,-d,w,h,.09)
  label(p,face,x,y,.052-d,w,h)
}
function overhead(parent,d,advance){
  const p=group(parent)
  const right=20.4
  for(const x of [0,right]){
    for(const offset of [-.5,.5])box(p,steel,x,4.48,offset-d,.285,8.96,.28)
    for(let j=0;j<6;j++)box(p,steel,x,j*1.24+1, -d,.092,1.61,.11).rotation.x=j%2?.674:-.674
    if(x)box(p,concrete,x,.77,-d,.86,1.57,1.62)
  }
  for(const offset of [-.5,.5]){
    for(const y of [6.52,8.69])box(p,steel,right/2,y,offset-d,right,.242,.23)
    for(let j=0;j<12;j++)box(p,steel,(j+.5)*right/12,7.61,offset-d,.12,2.75,.117).rotation.z=j%2?.67:-.67
  }
  guideBoard(p,6.48,8.02,d-.73,11.8,4.32,(ctx,w,h)=>{
    panel(ctx,0,0,w,h)
    shield(ctx,197,'75');shield(ctx,347,'85')
    text(ctx,'NORTH',621,129,91,344)
    text(ctx,'Chattanooga     Greenville',512,246,81,946)
    for(const x of [165,512,859])arrow(ctx,x,313,0,.91)
  },1024,384)
  guideBoard(p,16.17,8.02,d-.73,7.03,4.32,(ctx,w,h)=>{
    panel(ctx,0,0,w,h)
    text(ctx,'Spring St',w/2,179,132,687)
    if(advance)text(ctx,'1/4 MILE',w/2,373,98,600)
    else arrow(ctx,w/2,315,-3*PI/4,1.96)
  },768,480)
  guideBoard(p,17.32,10.73,d-.73,4.76,1.17,(ctx,w,h)=>{
    panel(ctx,0,0,w,h)
    text(ctx,'EXIT 249D',w/2,126,113,588)
  },640,160)
  batch(p)
}
function guideSigns(parent,d){
  const p=group(parent)
  if(d===0)sign(p,'speed55',18.63, -18,2.53,2.31)
  if(d===100)sign(p,'laneEnds',18.67,-198,2.589,2.28)
  if(d===400)sign(p,'speed55',14.76,-469,2.589,2.31)
  if(d===500)sign(p,'slower',14.76,-543,2.589,2.45)
  if(d===700)overhead(parent,718,true)
  if(d===1000)overhead(parent,1020,false)
  if(d===1100){
    sign(p,'curveRight',18.75,-1110,3.514,2.35)
    guideBoard(p,18.75,1.696,1109.93,1.66,1.35,(ctx,w,h)=>{
      panel(ctx,0,0,w,h,'#ffca09','#14130d')
      text(ctx,'30',w/2,174,198,279,'#14130d')
      text(ctx,'MPH',w/2,262,88,230,'#14130d')
    },384,307)
    box(p,steel,15.1,1.52,-1186,.11,3.04,.11)
    guideBoard(p,15.1,2.55,1186,3.43,2.36,(ctx,w,h)=>{
      panel(ctx,0,0,w,h)
      text(ctx,'EXIT',w/2,99,96,329)
      text(ctx,'249D',w/2,218,126,401)
      arrow(ctx,w/2,284,-3*PI/4,.85)
    },512,349)
  }
  if(d===1200)sign(p,'speed30',rampEdge(1250)+2.34,-1250,2.452,2.19)
  batch(p)
}

function overpass(p,d,arched){
  const edge=outer(d)+6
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

const crown=new T.IcosahedronGeometry(1,0)
const trunk=new T.CylinderGeometry(.14,.231,1,6)
const colors=[0x80b243,0x6ba845,0x609448,0x9dbd46,0x6ab357,0x4a934e]
function tree(p,x,y,d,h,random){
  mesh(p,trunk,0x6c4832,x,y+h*.253,-d).scale.y=h*.516
  for(let i=0;i<4;i++){
    const a=i*PI*2/3, radius=i?h*.204:0, r=h*(i?.237:.31)
    const c=colors[Math.floor(random()*colors.length)]
    const clump=mesh(p,crown,c,x+sin(a)*radius,y+h*(i?.562:.77),-d+cos(a)*radius)
    clump.scale.set(r,1.116*r,r)
    clump.rotation.y=random()*PI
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

function scenery(parent,d,random){
  const p=group(parent)
  if(d===200||d===600||d===800||d===1300){
    overpass(p,d===200?262:d+41,d===800||d===200)
  }
  for(let i=0;i<2;i++){
    const place=d+28+50*i
    mast(p,0,place,0)
    if(place>1180)mast(p,rampEdge(place)+2.596,place,-1)
  }
  guard(p,d,d+100,-14.274)
  if(d!==900&&d!==1100) {
    const mid=d===800?870:d===400?410:d+50
    guard(p,d,mid,outer(d)+1.833,outer(mid)+1.833)
    const end=outer(d+100)
    guard(p,mid,d+100,outer(mid)+1.833,end+1.833)
  } else {
    guard(p,d,d+20,outer(d)+1.833,outer(d+20)+1.833)
    guard(p,d+20,d+100,outer(d+20)+1.833,outer(d+100)+1.833)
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
      if(place>1250)tree(p,14+(rampEdge(place)-19)*.5,0,place,4.617+random()*3,random)
    }
  }
  for(const side of [-1,1]){
    const wall=side===-1 ? d>=400&&d<800 : d>=0&&d<200
    if(wall){
      const x=side===1?21.6:-17.3
      box(p,0xc5b39c,x,2,-d-50,.51,4,100)
      box(p,0xe3d6bb,x,4.023,-d-50,.735,.2,100)
      for(let i=0;i<20;i++)box(p,0xa2927d,x,2,-d-2-i*5,.757,4.04,.41)
      for(let i=0;i<4;i++)box(p,0xb19f85,x,.734+i*.845,-d-50,.54,.04,100)
    }
    for(let j=0;j<21;j++){
      const place=d+random()*100
      const sightLine=place>605&&place<725||place>914&&place<1025
      const x=side===1?Math.max(outer(place)+5,sightLine?26:0)+random()*14:-16-random()*16
      if(wall&&Math.abs(x)<22.621)continue
      tree(p,x,side===1?Math.min(2.33,(x-outer(place)-2)*.237):0,place,4+random()*10,random)
    }
    for(let i=0;i<3;i++){
      const distance=d+17+i*34
      const x=side*(side===1?outer(distance)+36:47)
      if(random()<.78 || (d>=500&&d<=1000))office(p,x+side*random()*26,distance,random)
    }
  }
  batch(p)
}

export function createFreeway(scene) {
  const sky=createHorizon(scene)
  scene.fog=new T.Fog(0xc3e0ec,126,329)
  roadbed(scene)
  let seed=416
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const zones=[]
  for(let d=-100;d<1550;d+=100){
    const zone=group(scene)
    guideSigns(zone,d)
    scenery(zone,d,random)
    zones.push({zone,mid:d+50})
  }
  return function update(x,z){
    sky.position.set(x,0,z)
    for(const {zone,mid} of zones)zone.visible=Math.abs(-z-mid)<383
  }
}
