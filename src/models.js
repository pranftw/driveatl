import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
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
// Bake directly into indexed position/normal/color buffers. A scene contains
// thousands of small pieces, so avoid cloning and expanding each one first.
function combine(parent,parts,mat){
  if(!parts.length)return
  let vertices=0,indices=0
  for(const {geometry:g} of parts){
    vertices+=g.attributes.position.count
    indices+=g.index?.count??g.attributes.position.count
  }
  const v=new T.Vector3(), transform=new T.Matrix3()
  const positions=new Float32Array(vertices*3), normals=new Float32Array(vertices*3)
  const colors=mat.vertexColors?new Float32Array(vertices*3):null
  const index=vertices<=65535?new Uint16Array(indices):new Uint32Array(indices)
  let start=0, offset=0
  for(const m of parts){
    m.updateMatrix()
    transform.getNormalMatrix(m.matrix)
    const {position,normal}=m.geometry.attributes, source=m.geometry.index?.array
    for(let i=0;i<position.count;i++){
      const at=(start+i)*3
      v.fromBufferAttribute(position,i).applyMatrix4(m.matrix).toArray(positions,at)
      v.fromBufferAttribute(normal,i).applyNormalMatrix(transform).toArray(normals,at)
      if(colors)m.material.color.toArray(colors,at)
    }
    if(source)for(const ix of source)index[offset++]=start+ix
    else for(let i=0;i<position.count;i++)index[offset++]=start+i
    start+=position.count
    parent.remove(m)
  }
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(index,1))
  g.setAttribute('position',new T.BufferAttribute(positions,3))
  g.setAttribute('normal',new T.BufferAttribute(normals,3))
  if(colors)g.setAttribute('color',new T.BufferAttribute(colors,3))
  return mesh(parent,g,mat)
}
const batchMat=new T.MeshLambertMaterial({vertexColors:true})
export function batch(parent,cast=true,receive=true){
  const parts=parent.children.filter(m=>m.isMesh&&!m.material.map&&!m.material.transparent&&!m.material.isMeshBasicMaterial&&!m.userData.dynamic)
  const merged=combine(parent,parts,batchMat)
  if(merged){
    merged.castShadow=cast
    merged.receiveShadow=receive
  }
  return merged
}
let plate,shadow
// A feathered contact patch anchors the wheels even with sun shadows off.
function contactPatch(parent){
  if(!shadow){
    shadow=paintText((ctx,w,h)=>{
      ctx.fillStyle='#100d1c'
      for(let i=0;i<35;i++){
        const s=i/35
        ctx.globalAlpha=.088*(1-s*.9)
        ctx.beginPath()
        const x=w*(.216-.195*s),y=h*(.146-.14*s),r=11+27*s
        ctx.moveTo(x+r,y)
        for(const [ex,ey,fx,fy] of [[w-x,y,w-x,h-y],[w-x,h-y,x,h-y],[x,h-y,x,y],[x,y,w-x,y]])
          ctx.arcTo(ex,ey,fx,fy,r)
        ctx.closePath()
        ctx.fill()
      }
    },192,352)
    shadow.depthWrite=false
  }
  const m=label(parent,shadow,0,.035,0,3.12,5.75)
  m.rotation.x=-Math.PI/2
}

// Shared reflection probe for the paint and the panoramic glass. A cylindrical
// panorama costs one texture lookup, including on devices without floating-point
// render targets. The reflected sky turns with the car and fades with daylight.
let probe
function reflectionMap(){
  if(probe)return probe
  const canvas=document.createElement('canvas'),w=1024,h=384
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  const sky=c.createLinearGradient(0,0,0,h)
  for(const [y,col] of [[0,'#7499bf'],[.29,'#b3d4ed'],[.423,'#fffeef'],[.48,'#edf3fc'],[.51,'#859295'],[.58,'#29343b'],[.72,'#798087'],[1,'#282d35']])
    sky.addColorStop(y,col)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<42;i++){
    const x=i*25,y=108+58*Math.sin(i*37.1)
    c.fillStyle=i%2?'#485867':'#7e8b93'
    if(i%5<2){
      c.fillRect(x,y,26,203-y)
      c.fillStyle='#a8b7c4'
      c.fillRect(x,y,4,201-y)
      for(let j=y+6;j<191;j+=10)c.fillRect(x,j,25,2.3)
    }
    if(i%4!==1){
      for(let j=0;j<24;j++){
        c.fillStyle=j>12?'#22333d':'#455556'
        c.beginPath()
        c.arc(x+Math.cos(j*4)*16,167+Math.sin(i*18)*21+Math.sin(j*9)*20,9+5*Math.cos(j*17),0,Math.PI*2)
        c.fill()
      }
    }
  }
  c.fillStyle='#1d2936';c.fillRect(0,194,1024,12)
  for(const x of [102,360,694,934]){
    c.fillStyle='#dae6f1';c.fillRect(x,76,3,115)
    c.fillStyle='#f7f3ed';c.fillRect(x,208,64,3)
  }
  probe=new T.CanvasTexture(canvas)
  probe.wrapS=T.RepeatWrapping
  probe.colorSpace=T.SRGBColorSpace
  return probe
}
function enamel(color,kind){
  const mat=new T.MeshPhongMaterial({color,shininess:116,specular:0x7e868b})
  mat.customProgramCacheKey=()=>kind
  mat.onBeforeCompile=shader=>{
    shader.uniforms.reflections={value:reflectionMap()}
    if(kind==='glass'){
      shader.vertexShader='varying vec3 pane;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npane=position;')
      shader.fragmentShader='varying vec3 pane;\n'+shader.fragmentShader
    }
    shader.fragmentShader='uniform sampler2D reflections;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      vec2 uv=vec2(atan(ray.z,ray.x)*.159155+.5,ray.y*.5+.5);
      ${kind==='glass'?'uv.y=.48+.266*ray.y;':''}
      float daylight=clamp(irradiance.b*.34,.012,1.);
      float grazing=pow(1.-clamp(dot(normal,eye),0.,1.),4.);
      vec3 env=texture2D(reflections,uv,${kind==='glass'?'1.2':'3.25'}).rgb*daylight;
      float glint=exp(-abs(ray.y-.16)*14.)+.24*exp(-abs(ray.y+.26)*23.);
      ${kind==='glass'?`
        outgoingLight=.09*outgoingLight+(.019+env*(.109+.165*grazing))*vec3(.47,.73,.97)*daylight;
        outgoingLight+=.032*daylight*smoothstep(.54,.81,ray.y)*vec3(.54,.72,.92);
        float projected=pane.z+.58*pane.x+.125*ray.x;
        float band=smoothstep(1.03,1.12,projected)-smoothstep(1.13,1.58,projected);
        outgoingLight+=band*daylight*vec3(.011,.017,.023);
        if (pane.z>.91 && abs(pane.x)<.71) {
          float trace=abs(fract((pane.z+.065*pane.x*pane.x)*12.)-.5);
          outgoingLight*=1.-.125*(1.-smoothstep(.005,.12,trace));
        }
      `:kind==='metal'?`
        outgoingLight=.68*outgoingLight+env*(.39+.28*grazing)+glint*.157*daylight;
      `:`
        outgoingLight=.65*outgoingLight+env*.115+glint*.061*daylight;
      `}
      #include <opaque_fragment>`)
  }
  return mat
}

// Smooth quad patches model the sheet metal. Curves shared by the lamp lenses,
// bezel and body panels keep all the seams flush, even at the corners.
function panel(parent,mat,rows,reverse=false){
  const positions=[],indices=[],n=rows[0].length
  for(const [i,row] of rows.entries()){
    for(const [j,point] of row.entries()){
      positions.push(...point)
      if(!i||!j)continue
      const v=n*i+j,a=v-n-1
      if(reverse)indices.push(a,v-n,v,a,v,v-1)
      else indices.push(a,v,v-n,a,v-1,v)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const m=mesh(parent,g,mat)
  m.userData.dynamic=true
  return m
}
function georgiaPlate(){
  plate??=paintText((c,w,h)=>{
    const white=c.createLinearGradient(0,0,0,h)
    white.addColorStop(0,'#dde2e3');white.addColorStop(.45,'#fffff8');white.addColorStop(1,'#e3e2d8')
    c.fillStyle=white;c.fillRect(0,0,w,h)
    c.lineWidth=4;c.strokeStyle='#a4a5a6';c.strokeRect(6,6,w-12,h-12)
    c.fillStyle='#ffb67e'
    c.beginPath();c.moveTo(259,78);c.bezierCurveTo(171,39,122,173,247,213)
    c.bezierCurveTo(354,192,374,50,259,78);c.fill()
    c.fillStyle='#588552';c.beginPath();c.ellipse(236,65,31,10,.47,0,Math.PI*2);c.fill()
    c.fillStyle='#173f35';c.textAlign='center';c.font='bold 46px Georgia, serif';c.fillText('GEORGIA',256,51)
    c.font='bold 142px Arial, sans-serif';c.fillStyle='#15213a';c.fillText('ATL  101',256,188,451)
    c.font='bold 33px Arial, sans-serif';c.fillText('F U L T O N',256,236)
    for(const x of [89,423])for(const y of [23,234]){
      c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill()
    }
    c.fillStyle='#f1bb35';c.fillRect(435,16,60,30)
    c.font='bold 24px Arial';c.fillStyle='#183448';c.fillText('27',465,40)
  },512,256)
  plate.transparent=false
  return plate
}

function sedan(body,color,lights,center,blink){
  const paint=enamel(color,'metal'),glass=enamel(0x121825,'glass'),black=enamel(0x11151b,'trim')
  const silver=material(0xcdd5d8),ink=0x121822
  const range=(n=32,a=-1,b=1)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
  const span=range(48)
  const smooth=T.MathUtils.smoothstep
  // Full-width curved transom, with a recessed number-plate mount and raised
  // shoulders. A side station is [height, center Z, half width, corner lift].
  function rear(t,[y,z,w,lift=0],dz=0){
    const a=Math.abs(t)
    const bow=.062*a*a+.202*a**7
    return [w*t,y+lift*(1.4*a*a-.4*a**10)-.032*a**14,z-bow+dz]
  }
  const tail=(mat,rows,section=span,dz=0)=>panel(body,mat,rows.map(row=>section.map(t=>rear(t,row,dz))),true)
  const deck=[
    [.31,2.119,.907,.053],[.37,2.191,.944,.046],[.408,2.209,.961,.036],
    [.425,2.232,.965,.028],[.46,2.25,.972,.027],[.495,2.252,.976,.019],
    [.552,2.232,.98,.008],[.583,2.213,.981,0],[.69,2.181,.978,-.012],
    [.721,2.183,.979,-.01],[.757,2.207,.982,-.012],[.805,2.212,.985,-.022],
    [.856,2.207,.986,-.005],[.919,2.21,.987,.015],[.955,2.214,.987,.021],
    [.979,2.214,.983,.024],[.992,2.202,.974,.027],[.999,2.166,.967,.028],
    [1.001,2.126,.965,.029],[.999,2.073,.973,.033],[.996,1.945,.99,.042],
    [1.008,1.812,1.002,.044],[1.02,1.648,1.003,.046]]
  panel(body,paint,deck.map(row=>span.map(t=>{
    const p=rear(t,row)
    p[2]-=.065*(1-smooth(Math.abs(t),.269,.47))*smooth(row[0],.352,.458)*(1-smooth(row[0],.62,.719))
    return p
  })),true)
  // The lower diffuser turns into two upward-swept corner vents.
  const diffuser=[[.15,2.095,.726,.148],[.194,2.153,.83,.153],[.24,2.2,.902,.11],
    [.29,2.213,.929,.1],[.358,2.227,.954,.065],[.37,2.229,.955,.062],[.38,2.224,.954,.061]]
  tail(black,diffuser)
  tail(silver,[[.353,2.228,.948,.063],[.365,2.231,.95,.063]],range(30,-.839,.839))
  for(let i=-3;i<=3;i++)box(body,ink,i*.151,.253+i*i*.005,2.16,.019,.12,.12,.008).rotation.x=.216
  // Narrow smoked bezel and twin light guides molded into the outer lens.
  tail(black,[[.769,2.215,.981,-.032],[.809,2.221,.986,-.019],[.849,2.23,.986,-.014],[.902,2.228,.986,.008],[.917,2.216,.983,.013]])
  tail(lights,[[.865,2.236,.984,-.001],[.89,2.236,.984,.004]])
  tail(material(0xffb29a),[[.879,2.237,.976,.002],[.885,2.237,.976,.003]])
  for(const [i,s] of [-1,1].entries()){
    const band=(a,b)=>s<0?range(18,-b,-a):range(18,a,b)
    const guide=band(.46,.984)
    panel(body,lights,[0,1].map(edge=>guide.map(t=>{
      const flare=smooth(Math.abs(t),.46,.79)
      const tip=smooth(Math.abs(t),.903,.983)
      return rear(t,[.831-.025*flare+.064*tip+edge*(.003+.022*flare),2.235,.985,.008])
    })),true)
    tail(blink[i],[[.769,2.231,.983,-.014],[.792,2.232,.983,-.006]],band(.49,.935))
    tail(black,[[.343,2.235,.956,.056],[.424,2.255,.967,.045],[.471,2.259,.971,.043],[.509,2.258,.973,.042]],band(.699,.949))
    tail(material(0xb10d18),[[.464,2.265,.974,.035],[.486,2.265,.974,.036]],band(.727,.925))
    box(body,blink[i],s*.694,.603,-2.228,.196,.028,.032)
  }
  box(body,ink,0,.545,2.177,.49,.232,.052,.012)
  label(body,georgiaPlate(),0,.545,2.205,.457,.212)
  // Small machined emblem, with two halves angled inwards.
  for(const s of [-1,1]){
    box(body,0x23313c,s*.024,.732,2.202,.082,.032,.019,.008).rotation.z=s*.37
    box(body,0xdde1e1,s*.024,.738,2.214,.078,.017,.014,.004).rotation.z=s*.37
  }

  // Continuous dark glasshouse and bright rails. Increasing Z goes from the
  // bonnet toward the trunk. Each section wraps into the rising belt line.
  const greenhouse=[
    [-1.32,.849,.828,.915],[-1.21,.911,.809,.91],[-.69,1.254,.708,.889],
    [-.52,1.34,.681,.889],[-.39,1.389,.657,.891],[-.23,1.415,.648,.895],
    [.014,1.432,.641,.894],[.267,1.431,.641,.898],[.44,1.42,.641,.9],
    [.61,1.392,.646,.9],[.798,1.345,.656,.901],[1.02,1.272,.676,.906],
    [1.32,1.149,.705,.922],[1.55,1.058,.731,.943],[1.681,1.018,.759,.958],
    [1.76,.996,.771,.971]]
  const across=range(30)
  const glassPoint=([z,y,w],u)=>[u*w,y-.048*u*u-.019*u**8,z-.068*u*u]
  panel(body,glass,greenhouse.map(row=>across.map(t=>glassPoint(row,t))))
  panel(body,black,[[.791,1.348,.658],[.845,1.331,.662]].map(row=>range(14,-.4,.4).map(t=>glassPoint(row,t))))
  panel(body,center,[[.795,1.35,.658],[.836,1.338,.662]].map(row=>range(14,-.366,.366).map(t=>glassPoint(row,t))))
  for(const s of [-1,1]){
    const rail=[],windows=[]
    for(const row of greenhouse){
      const [z,h,w,b]=row
      const a=smooth(z,.56,1.47)
      const top=h-.067,bottom=.825+.124*smooth(z,-1,1.6)
      const c=w+.056+.125*a
      const angle=Math.max(bottom-.022,top-.058-.161*a)
      rail.push([[w*s,top,z-.068],[(w+.019)*s,top-.006,z-.068],[(w+.046)*s,top-.024,z-.064],
        [c*s,angle,z-.052],[(b+.023)*s,Math.min(angle,bottom-.023),z-.018]])
      windows.push([[(w+.028)*s,top-.029,z-.073],[(c+.009)*s,angle,z-.062],
        [(b+.039)*s,bottom+.018,z-.025],[(b+.038)*s,bottom-.013,z-.023]])
    }
    panel(body,paint,rail,s<0)
    panel(body,glass,windows.slice(1,13),s<0)
    panel(body,paint,greenhouse.slice(9,15).map(([z,h,w,b])=>{
      const outer=b+.017
      const ramp=smooth(z,.61,1.681)
      const inner=w+.03
      const shelf=.975+.067*ramp
      return [[s*inner,h-.08,z-.059],[s*(inner+.047+.056*ramp),h-.123,z-.067],
        [s*(outer-.011),shelf,z-.44*(1-ramp)-.026]]
    }),s<0)
    panel(body,black,[.028,.112].map(z=>[[.713*s,1.321,z],[.753*s,1.289,z],[.943*s,.894,z]]),s<0)
    box(body,ink,.95*s,.982,-.676,.24,.036,.097,.013)
    box(body,ink,1.066*s,1.025,-.681,.247,.125,.209,.051)
    box(body,color,1.066*s,1.055,-.686,.246,.085,.207,.042)
    box(body,0x8a9ca8,1.067*s,1.024,-.573,.19,.067,.016,.008)
  }
  // The body widens over the arches. Cut each wheel opening into its flank.
  const stations=[
    [-2.217,.65,.816],[-2.208,.68,.872],[-2.071,.741,.936],[-1.914,.802,.966],
    [-1.72,.874,.981],[-1.51,.91,.991],[-1.31,.93,.997],[-1.12,.932,.989],[-.95,.925,.973],
    [-.6,.928,.96],[.25,.93,.963],[.8,.962,.989],[1.18,.99,1.01],
    [1.32,1.013,1.012],[1.56,1.037,1.009],[1.75,1.023,.996],[1.895,1.002,.985],[1.95,.968,.976]]
  const rows=[]
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i],n=Math.ceil((b[0]-a[0])/.065)
    for(let j=0;j<n;j++)rows.push(a.map((v,k)=>T.MathUtils.lerp(v,b[k],j/n)))
  }
  rows.push(stations.at(-1))
  for(const s of [-1,1]){
    const flank=[],lip=[]
    for(const [z,y,w] of rows){
      const axis=z<0?-1.35:1.3,r=Math.abs(z-axis)
      const base=r<.389?.35+Math.sqrt(.389*.389-r*r):.175+.192*smooth(z,1.54,1.95)
      const mid=(base+y)*.5
      const p=[[w-.085,base],[w-.019,base],[w-.011,base+.021],[w-.023,mid],[w-.014,.64*y+.36*base],
        [w,.789*y+.211*base],[w,y-.071],[w-.014,y-.035],[w-.039,y-.011],[w-.082,y],[w-.146,y-.017],[w-.303,y-.063],[0,y-.083]]
      flank.push(p.map(([x,h])=>[s*x,h,z]))
      lip.push([[s*(w-.023),base+.004,z],[s*(w-.061),base-.028,z]])
    }
    panel(body,paint,flank,s>0)
    panel(body,black,lip,s>0)
    box(body,ink,.952*s,.195,-.022,.041,.064,1.81,.017)
    for(const z of [-.091,.753])box(body,ink,.963*s,.802,z,.032,.024,.173,.009)
    box(body,ink,.623*s,.578,-2.21,.461,.094,.063,.027).rotation.z=s*.107
    box(body,0xfcffff,.623*s,.588,-2.245,.437,.029,.021,.009).rotation.z=s*.107
    box(body,ink,.704*s,.342,-2.191,.232,.183,.082,.04)
  }
  box(body,color,0,.411,-2.182,1.69,.462,.099,.041)
  box(body,ink,0,.338,-2.227,1.041,.176,.051,.027)
  for(let i=0;i<3;i++)box(body,0x425059,0,.294+i*.041,-2.257,.978,.011,.015)
  for(const z of [-1.35,1.3]){
    mesh(body,new T.CylinderGeometry(.374,.374,1.67,28),ink,0,.35,z).rotation.z=Math.PI/2
  }
  for(const m of [paint,black,glass,silver,center,material(0xb10d18),material(0xffb29a)]){
    const parts=body.children.filter(o=>o.material===m&&o.userData.dynamic)
    const merged=combine(body,parts,m)
    if(!merged)continue
    merged.userData.dynamic=true
    merged.castShadow=merged.receiveShadow=true
  }
}
function tire(p,x,y,z){
  const g=group(p,x,y,z),s=Math.sign(x)
  for(const [r,d,c] of [[.345,.242,0x11151a],[.273,.25,0xc2cacf],[.258,.254,0x20262b],[.201,.257,0x5c666d],[.072,.291,0x1d262e]]){
    mesh(g,new T.CylinderGeometry(r,r,d,28),c).rotation.z=Math.PI/2
  }
  for(let i=0;i<10;i++){
    const a=i*.628319
    for(const off of [-.12,.12]){
      const b=a+off
      box(g,off<0?0x919ba3:0xcbd4d8,.137*s,.157*Math.cos(b),.157*Math.sin(b),.02,.209,.025).rotation.x=b+off
    }
    if(i%2===0)mesh(g,new T.CylinderGeometry(.009,.009,.023,7),0xbac7d1,.151*s,.044*Math.cos(a),.044*Math.sin(a)).rotation.z=Math.PI/2
  }
  batch(g)
  return g
}
// Traffic uses the same curved surfaces with fewer stations. Merge the fixed
// pieces (including wheel faces) into a single draw per vehicle.
let trafficPaint
function trafficCar(body,color,lights,centerLamp,blink){
  const patrol=color===0x142944,crossover=!patrol&&color%3===0
  const glass=0x1e3446,ink=0x101b25,chrome=0xb6c8d2
  const paint=patrol?color:new T.Color(color).lerp(new T.Color(0x626a71),.22).multiplyScalar(.83).getHex()
  function skin(c,rows,flip=false){
    panel(body,c,rows,flip).userData.dynamic=false
  }
  const lift=crossover?.083:0
  const sections=[
    [-2.207,.257,.624,.729],[-2.18,.218,.679,.833],[-2.103,.203,.742,.92],
    [-1.87,.19,.805,.964],[-1.47,.178,.884,.987],[-1.2,.174,.925,.986],
    [-.903,.177,.927,.967],[.37,.172,.938,.965],[1.225,.187,.974,.994],
    [1.65,.197,.988,.996],[1.959,.249,.981,.968],[2.136,.282,.957,.92],[2.192,.302,.918,.844]]
  function mirror(points,z){
    return [...points.slice(1).reverse().map(([x,y])=>[-x,y,z]),...points.map(([x,y])=>[x,y,z])]
  }
  skin(paint,sections.map(([z,b,h,w])=>mirror([
    [0,h+lift],[w*.58,h+lift-.018],[w*.767,h+lift-.006],[w*.938,h+lift-.061],
    [w*.993,h+lift-.14],[w,h+lift-.294],[w*.983,b+.089],[w*.931,b],[w*.82,b-.015]],z)))
  const roof=[
    [-1.329,.875,.932,.816],[-1.219,.883,.972,.802],[-.558,.902,1.353,.685],
    [-.376,.907,1.419,.654],[-.081,.9,1.458,.666],[.409,.92,1.456,.657],
    [.753,.928,1.413,.67],[1.02,.937,1.319,.704],[1.585,.945,1.038,.814],[1.75,.957,.982,.843]]
  if(crossover){
    roof[7]=[1.279,.941,1.406,.688]
    roof[8]=[1.766,.95,1.182,.757]
    roof[9]=[1.919,.957,.986,.838]
  }
  skin(glass,roof.map(([z,b,h,w])=>mirror([
    [0,h+lift],[w*.61,h+lift-.014],[w,h+lift-.051],[w+.058,h+lift-.121],[.908,b+lift+.057],[.924,b+lift-.066]],z)))
  skin(paint,roof.slice(2,7).map(([z,,h,w])=>mirror([
    [0,h+lift+.011],[w*.72,h+lift-.004],[w+.021,h+lift-.043],[w+.027,h+lift-.066]],z)))
  // The grille and light bars follow the curvature of the nose and tail.
  const us=[-1,-.89,-.69,-.39,0,.39,.69,.89,1]
  const point=(u,y,width,z)=>[u*width,y-.049*u**4,z+(z<0?1:-1)*u**6*.055]
  function band(c,rows,reverse=false){
    skin(c,rows.map(([h,w,z])=>us.map(u=>point(u,h,w,z))),reverse)
  }
  band(paint,[[.199,.796,-2.17],[.245,.858,-2.203],[.43,.859,-2.217],
    [.554+lift,.865,-2.218],[.626+lift,.845,-2.208],[.688+lift,.825,-2.185]])
  band(ink,[[.223,.758,-2.22],[.252,.719,-2.236],[.401,.557,-2.24],[.427,.527,-2.236]])
  band(ink,[[.521+lift,.363,-2.232],[.619+lift,.498,-2.234]])
  band(chrome,[[.604+lift,.464,-2.241],[.622+lift,.495,-2.242]])
  band(paint,[[.225,.791,2.149],[.31,.933,2.185],[.51,.928,2.199],[.762+lift,.922,2.199],
    [.899+lift,.91,2.181],[.965+lift,.887,2.127]],true)
  band(ink,[[.188,.785,2.164],[.31,.925,2.201],[.366,.91,2.209]],true)
  band(ink,[[.718+lift,.916,2.216],[.864+lift,.916,2.22]],true)
  band(lights,[[.803+lift,.911,2.229],[.838+lift,.911,2.229]],true)
  for(const [i,s] of [-1,1].entries()){
    for(const [a,b] of [[0,4],[5,10]])skin(paint,roof.slice(a,b).map(([z,,h,w],j)=>{
      const edge=j*(a?.045:.002)
      return [[s*(w-.024),h+lift-.027,z],[s*(w+.041),h+lift-.051,z],[s*(w+.077+edge*.38),h+lift-.127-edge,z]]
    }),s<0)
    skin(ink,[.018,.116].map(z=>[[s*.711,1.368+lift,z],[s*.75,1.325+lift,z],[s*.934,.937+lift,z]]),s<0)
    const face=(c,low,high,dz)=>{
      skin(c,[low,high].map(row=>row.map(([x,y,z])=>[s*x,y+lift,z+dz])),s<0)
    }
    face(ink,[[.335,.519,-2.236],[.673,.539,-2.242],[.89,.593,-2.162]],
      [[.335,.617,-2.236],[.673,.649,-2.242],[.89,.68,-2.162]],0)
    face(0xecfcff,[[.345,.58,-2.235],[.659,.594,-2.243],[.881,.643,-2.165]],
      [[.345,.615,-2.235],[.659,.644,-2.243],[.881,.675,-2.165]],-.011)
    face(0xa0c1cd,[[.584,.542,-2.229],[.718,.556,-2.205]],[[.584,.565,-2.229],[.718,.576,-2.205]],-.011)
    face(ink,[[.658,.224,-2.219],[.775,.255,-2.221]],[[.794,.427,-2.202],[.825,.445,-2.199]],-.009)
    box(body,chrome,s*.732,.251+lift,-2.228,.126,.016,.018).rotation.z=s*.221
    box(body,ink,s*.983,1.015+lift,-.705,.18,.05,.103)
    box(body,paint,s*1.057,1.057+lift,-.715,.219,.114,.171,.043)
    box(body,ink,s*.958,.211,-.01,.072,.082,2.16)
    box(body,chrome,s*.963,.793+lift,.517,.039,.023,.18)
    skin(lights,[[[s*.417,.744+lift,2.221],[s*.829,.763+lift,2.201],[s*.896,.794+lift,2.178]],
      [[s*.417,.755+lift,2.221],[s*.829,.8+lift,2.201],[s*.896,.813+lift,2.178]]],s>0)
    box(body,blink[i],s*.646,.717+lift,2.216,.353,.031,.018)
    box(body,blink[i],s*.746,.56+lift,-2.199,.145,.033,.074)
    box(body,0x880f21,s*.74,.412,2.195,.198,.026,.044)
  }
  for(let i=0;i<3;i++)box(body,0x314053,0,.282+i*.049,-2.244,1.242-i*.075,.011,.01)
  box(body,chrome,0,.569+lift,-2.249,.086,.062,.018)
  box(body,0xdde0e1,0,.538,2.206,.404,.17,.016)
  box(body,centerLamp,0,1.365+lift,crossover?1.342:.903,.437,.031,.055)
  for(const {chassisConnectionPointLocal:[x,,z]} of wheels){
    for(const [r,d,c] of [[.347,.245,0x121923],[.234,.256,0xa2adb5],[.196,.261,0x25303b]])
      mesh(body,new T.CylinderGeometry(r,r,d,14),c,x*1.068,.35,z).rotation.z=Math.PI/2
    for(let i=0;i<5;i++)box(body,0x9babb4,x*1.224,.35,z,.013,.42,.026).rotation.x=i*Math.PI/5
  }
}
export function automobile(parent,color=0xffb007,player=false){
  const root=group(parent), body=group(root)
  contactPatch(root)
  const lights=new T.MeshBasicMaterial({color:0xe72925})
  const blink=[0,1].map(()=>new T.MeshBasicMaterial({color:0x701920}))
  const centerLamp=new T.MeshBasicMaterial({color:0x5d0d13})
  if(player)sedan(body,color,lights,centerLamp,blink)
  else trafficCar(body,color,lights,centerLamp,blink)
  const shell=batch(body)
  if(!player){
    trafficPaint??=enamel(0xffffff,'trim')
    trafficPaint.vertexColors=true
    shell.material=trafficPaint
  }
  combine(body,body.children.filter(m=>m.material===lights),lights)
  const indicators=blink.map(mat=>combine(body,body.children.filter(m=>m.material===mat),mat))
  const tires=player?wheels.map(w=>tire(root,w.chassisConnectionPointLocal[0]*1.071,.35,w.chassisConnectionPointLocal[2])):[]
  if(player){
    // Slightly wider contact faces for the rear tires.
    for(const wheel of tires.slice(2))wheel.scale.x=1.14
  }
  function update({x,z,h,brake,roll=0,steer=0,signal=0,spin=0},time){
    root.position.set(x,.015,z)
    root.rotation.y=-h
    body.rotation.z=roll
    lights.color.setHex(brake?0xff7159:0xe11a1c)
    centerLamp.color.setHex(brake?0xff3529:0x5d0d13)
    for(let i=0;i<2;i++){
      const lit=signal===i*2-1 && time%.8<.44
      indicators[i].visible=player||lit
      blink[i].color.setHex(lit?0xffb000:0x50151e)
    }
    tires.forEach((g,i)=>{g.rotation.order='YXZ';g.rotation.y=i<2?-steer:0;g.rotation.x=spin})
  }
  return {root,update}
}
