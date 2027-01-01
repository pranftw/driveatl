import * as THREE from 'three'
import {skylineMaterial} from './atmosphere.js'
import {distantTrees,species} from './grove.js'

const { PI, sin, cos } = Math
const white = 0xebe9e2
const iron = 0x364655
const pavement = 0xd4c6ad
const brick = 0xb66248

export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Flat facets with a little baked-in occlusion. This keeps a sense of volume even
// in the shade, and lets the horizon and the trees share very few draw calls.
function tint(geometry, colorAt) {
  const { position, normal } = geometry.attributes
  const colors = []
  for (let i = 0; i < position.count; i++) {
    const c = colorAt(position.getY(i), normal.getX(i), normal.getY(i), normal.getZ(i))
    colors.push(c.r, c.g, c.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

// Normalized trunk, leader and boughs. The rings share vertices to soften the
// bark across their faces and taper into each fork. Units are tree heights.
function boughs(simple=false){
  const positions=[],uv=[],colors=[],indices=[]
  // The bark coordinates lie above the unit UV square, distinct from walls.
  function limb(segments,n=5){
    if(simple)n=4
    else if(n>=5){
      // Ease the silhouette between bends in the trunk at street level.
      const points=[segments[0]]
      for(let i=1;i<segments.length-1;i++){
        for(const adjacent of [segments[i-1],segments[i+1]])
          points.push(segments[i].map((v,k)=>v*.78+adjacent[k]*.22))
      }
      points.push(segments.at(-1))
      segments=points
    }
    let length=0
    const pts=segments.map(([x,y,z])=>new THREE.Vector3(x,y,z))
    const radial=new THREE.Vector3(1,0,0)
    for(let j=0;j<pts.length;j++){
      const p=pts[j],radius=segments[j][3],base=positions.length/3
      const heading=(pts[j+1]||p).clone().sub(pts[j-1]||p).normalize()
      const binormal=heading.clone().cross(radial).normalize()
      radial.crossVectors(binormal,heading).normalize()
      if(j)length+=p.distanceTo(pts[j-1])
      for(let i=0;i<=n;i++){
        const a=i*2*PI/n
        const r=radius*(1+.075*cos(3*a+.39))
        const v=p.clone().addScaledVector(radial,r*cos(a)).addScaledVector(binormal,r*sin(a))
        positions.push(...v.toArray())
        uv.push(i/n,2+length*3.9)
        const shade=(j?.94:.7)+.09*sin(3*a)
        colors.push(shade,shade,shade)
        if(i&&j){
          const end=base+i,prev=end-n-1
          indices.push(prev-1,prev,end,prev-1,end,end-1)
        }
      }
    }
  }
  limb([[0,.006,0,.034],[0,.032,0,.021],[-.006,.15,.005,.0186],[.007,.274,.002,.016],
    [.002,.352,0,.016],[-.018,.435,.014,.013],[-.012,.521,.029,.01],
    [.013,.609,.019,.009],[.006,.735,0,.0024]],8)
  const random=seeded(5182)
  for(let i=0;i<5;i++){
    const a=i*2.4+.21
    const start=.296+i*.032
    const root=[i===0?.006:i>2?-.016:0,start,i>2?.012:0,.0125]
    const dy=.16+random()*.054
    const point=(d,h,r,turn=0)=>[d*cos(a+turn),start+h,d*sin(a+turn),r]
    const bend=point(.084,dy*.57,.008,-.046)
    const tip=point(.14,dy,.0057,.085)
    limb([root,point(.04,dy*.21,.0107,.031),bend,tip,point(.183,dy+.075,.002,.137)])
    if(simple)continue
    limb([bend,point(.126,dy*.776,.005,-.274),point(.174,dy+.066,.0015,-.465)],4)
    limb([tip,point(.165,dy+.04,.0034,.31),point(.183,dy+.103,.0014,.405)],4)
    limb([[0,.054,0,.0107],[.022*cos(a),.022,.022*sin(a),.009],
      [.049*cos(a),.009,.049*sin(a),.002]],4)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// Sparse compound leaves surround a denser interior. The same cards are used on
// touch and desktop screens. Camera motion reveals different layers of twigs.
function branchCards(n=39){
  const random=seeded(38543)
  const positions=[],uv=[],normals=[],colors=[],index=[]
  for(let i=0;i<n;i++){
    const y=1-(i+.5)*2/n,r=Math.sqrt(1-y*y),angle=i*2.39996
    const normal=new THREE.Vector3(cos(angle)*r,y,sin(angle)*r)
    const right=new THREE.Vector3(-sin(angle),0,cos(angle))
    const up=right.clone().cross(normal)
    const origin=normal.clone().multiplyScalar(.64+random()*.256)
    const radius=(n<20?.48:.31)+random()*.366
    const start=positions.length/3
    const spread=.85+random()*.47,tilt=random()-.5
    const value=.78+random()*.62
    const twist=.221*sin(i*73.1)
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const p=origin.clone().addScaledVector(right,(a+b*tilt)*radius*spread).addScaledVector(up,b*radius)
      p.addScaledVector(normal,a*tilt*.44+b*twist)
      positions.push(...p.toArray())
      normals.push(...p.clone().normalize().toArray())
      uv.push((a+1)*.5,(b+1)*.5)
      const light=value+.53*p.y+.08*b
      colors.push(light,light,light*.88)
    }
    index.push(start,start+2,start+1,start,start+3,start+2)
  }
  const geo=new THREE.BufferGeometry()
  for(const [key,values,count] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
    geo.setAttribute(key,new THREE.Float32BufferAttribute(values,count))
  geo.setIndex(index)
  return geo
}
function branchMaterial(){
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const ctx=tile.getContext('2d'),random=seeded(78232)
  function leaf(x,y,a,r,tone){
    const dx=r*cos(a),dy=r*sin(a)
    ctx.fillStyle='rgb('+tone+','+tone+','+Math.round(tone*.94)+')'
    ctx.beginPath()
    ctx.moveTo(x-dx,y-dy)
    ctx.quadraticCurveTo(x-dy,y+dx,x+dx,y+dy)
    ctx.quadraticCurveTo(x+dy,y-dx,x-dx,y-dy)
    ctx.fill()
  }
  // Clumps of leaflets, with fine twigs extending beyond the denser center.
  for(let i=0;i<31;i++){
    const a=i*2.397+random()*.63,length=41+random()*73
    const cx=128+cos(a)*length,cy=128+sin(a)*length
    ctx.strokeStyle='#49543f'
    ctx.lineWidth=.95
    ctx.beginPath()
    ctx.moveTo(128,128)
    ctx.quadraticCurveTo(128+cos(a-.36)*.58*length,128+sin(a-.36)*.58*length,cx,cy)
    ctx.stroke()
    const light=random()*76
    for(let j=0;j<7;j++){
      const t=.44+random()*.63
      const da=a+(j%2?.71:-.71),r=15*random()
      const x=128+(cx-128)*t+cos(da)*r,y=128+(cy-128)*t+sin(da)*r
      const tone=80+light+t*27+random()*45
      for(let k=0;k<9;k++){
        const theta=da+2.397*k+random()*.55,reach=16*random()
        const px=x+cos(theta)*reach,py=y+sin(theta)*reach
        const radius=2.35+random()*5.16
        if(Math.hypot(px-128,py-128)<119)leaf(px,py,theta,radius,Math.round(tone+random()*86-21))
      }
    }
  }
  const map=new THREE.CanvasTexture(tile)
  map.colorSpace=THREE.SRGBColorSpace
  return canopyMaterial({map,alphaTest:.297})
}

// Let the far tree fill in behind the crown before easing the leaf clusters
// and their shadowed cores away. Keep ground-level shrubs on their own LOD.
function canopyMaterial(options={}){
  const material=new THREE.MeshLambertMaterial({vertexColors:true,...options})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 heart;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 center=(modelMatrix*instanceMatrix*vec4(heart,1.)).xyz;
      float d=distance(cameraPosition.xz,center.xz);
      float fadeAt=instanceMatrix[3].y>2.?17.:36.;
      transformed=mix(transformed,heart,smoothstep(fadeAt,fadeAt+7.,d));
    `)
  }
  return material
}

// Pack shingles, siding, brick and bark into one tileable texture. The surface
// type is selected per instance, so the windows and brickwork can still share
// a draw call. Mipmaps remove fine parallel lines as the player moves away.
function streetMaterial(){
  const material=new THREE.MeshLambertMaterial({vertexColors:true})
  const noise=seeded(12277),pixels=new Uint8Array(256*256*4)
  const tone=()=>noise()*2-1
  const grains=Array.from({length:256},tone)
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const i=(y*256+x)*4,course=y>>4,stagger=x+(course%2)*16
    const dust=tone()*7
    const seam=y%16<1||stagger%32<1
    const brickTone=grains[course*8+((stagger>>5)%8)]
    pixels[i]=184+dust+grains[(y>>5)*16+((x>>4)%16)]*14-(seam?48:0)
    pixels[i+1]=193+dust-(y%16<2?58:(y%16)*.98)+grains[course]*7
    pixels[i+2]=seam?225:173+brickTone*34+dust
    const stripe=(x+Math.round(1.66*sin(y*.049)+sin(y*.098+sin(x*.11))))&255
    pixels[i+3]=178+grains[stripe]*33+grains[(stripe>>2)+36]*28+dust*1.6
  }
  const map=new THREE.DataTexture(pixels,256,256)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.needsUpdate=true
  material.onBeforeCompile=shader=>{
    shader.uniforms.surfaces={value:map}
    const vars='varying vec2 atlasUV; varying vec4 atlasLayer; varying vec3 shade;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec3 local=position*size;
      float horiz=abs(normal.x)>.5?local.z:local.x;
      atlasUV=vec2(horiz,local.y);
      atlasLayer=vec4(0.);
      shade=vec3(1.);
      if (uv.y>1.5) {
        float d=distance(cameraPosition.xz,(modelMatrix*instanceMatrix[3]).xz);
        transformed.xz*=1.-smoothstep(16.,22.,d);
        atlasUV=uv;
        atlasLayer=vec4(0.,0.,0.,1.);
        shade.x=1.14-.37*position.y;
      } else if (size.x>4. && size.z>4. && size.y>2.8) {
        atlasLayer=instanceColor.r>instanceColor.g*2. ? vec4(0.,0.,1.,0.) : vec4(0.,1.,0.,0.);
        atlasUV*=.386;
        shade.y=.33;
        shade.z=local.y+size.y*.5;
      } else if (size.x>2. && size.z>3. && size.y<.31 && abs(normal.y)>.4) {
        atlasUV=local.xz*.353;
        atlasLayer=vec4(1.,0.,0.,0.);
      } else if (size.x<.6 && size.z<.6 && size.y>1.1 && instanceColor.r>instanceColor.g*1.15 && instanceColor.g>.04) {
        atlasUV=vec2(uv.x,local.y*.32);
        atlasLayer=vec4(0.,0.,0.,1.);
        shade.x=.96+.15*position.y;
      } else if (size.y>1.25 && size.y<3.5 && max(size.x,size.z)>1. && min(size.x,size.z)<.29 && instanceColor.b>instanceColor.r*1.38) {
        shade.x=.91+.53*position.y+.11*(position.z-position.x);
        shade.y=.51;
        shade.z=local.y+size.y*.5;
      }
    `)
    shader.fragmentShader='uniform sampler2D surfaces;\n'+vars+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float textureTone=1.+dot(texture2D(surfaces,atlasUV)*1.42-1.,atlasLayer);
      float light=shade.x*mix(shade.y,1.,smoothstep(-.22,.91,shade.z));
      diffuseColor.rgb*=textureTone*light;
    `)
  }
  return material
}

export function makePalette(withLeaves=false) {
  const canopy = y => new THREE.Color(0x9bb4ae).lerp(new THREE.Color(0xffffe5), (y + 1) / 2)
  const tower = (y, x, ny, z) => new THREE.Color(0xc2d1e5)
    .lerp(new THREE.Color(0xffffff), 0.45 - 0.45*x + 0.1*ny)
    .lerp(new THREE.Color(0xc3def9), 0.4*(0.5-y))
  // A gable end, with its roof planes added separately.
  const triangle = new THREE.BufferGeometry()
  triangle.setAttribute('position', new THREE.Float32BufferAttribute([
    -.5,0,-.5, 0,1,-.5, .5,0,-.5, -.5,0,.5, .5,0,.5, 0,1,.5
  ], 3))
  triangle.computeVertexNormals()
  return {
    streets:withLeaves&&streetMaterial(),leaves:withLeaves&&branchCards(),leafMaterial:withLeaves&&branchMaterial(),
    bark:withLeaves&&boughs(),canopyMaterial:withLeaves&&canopyMaterial(),
    barkSimple:withLeaves&&boughs(true),leavesSimple:withLeaves&&branchCards(15),
    cube: tint(new THREE.BoxGeometry(), () => new THREE.Color(0xffffff)),
    post: tint(new THREE.CylinderGeometry(.44,.50,1,8), () => new THREE.Color(0xffffff)),
    ball: tint(new THREE.IcosahedronGeometry(1,0), canopy),
    crown: tint(new THREE.IcosahedronGeometry(1,0), canopy),
    gable: tint(triangle, () => new THREE.Color(0xffffff)),
    cloud: tint(new THREE.DodecahedronGeometry(1), (y,x,ny) => new THREE.Color(0xcfe5f8)
      .lerp(new THREE.Color(0xfffff6), THREE.MathUtils.clamp(.56 + .4*ny + .45*y, 0, 1))),
    tower: tint(new THREE.BoxGeometry(), tower),
    round: tint(new THREE.CylinderGeometry(.5,.5,1,14), tower),
    spire: tint(new THREE.CylinderGeometry(.08,.68,1,4,1,false,PI/4), tower)
  }
}

// All dimensions in meters. Instance batches are divided by neighborhood and
// visibility distance, so distant houses never pay to draw the window trim.
export function batch(geometries, material) {
  const parts = new Map()
  const frame = new THREE.Matrix4()
  const part = new THREE.Object3D()
  const palette = new Map()
  const points=[]
  const canopyCenters=new WeakMap(),inverse=new THREE.Matrix4()
  function plant(x,z,h,seed,{kind,near,flowering=false,lift=0}={}){
    const point=new THREE.Vector3(x,0,z).applyMatrix4(frame)
    points.push({x:point.x,y:point.y,z:point.z,h,seed,kind,near,flowering,lift})
    point.y+=.68*h+lift
    return point
  }
  function origin(x, z, yaw, y=0) {
    frame.makeRotationY(yaw)
    frame.setPosition(x, y, z)
  }
  function put(type, color, x, y, z, w, h, d, rz=0, ry=0, rx=0, center) {
    if (!palette.has(color)) palette.set(color, new THREE.Color(color))
    if (!parts.has(type)) parts.set(type, [])
    const items = parts.get(type)
    part.position.set(x,y,z)
    part.scale.set(w,h,d)
    part.rotation.set(rx,ry,rz,'YXZ')
    part.updateMatrix()
    const matrix=part.matrix.clone().premultiply(frame)
    if(center)canopyCenters.set(matrix,center.clone().applyMatrix4(inverse.copy(matrix).invert()))
    items.push(matrix,palette.get(color))
  }
  function finish(parent, shadows=false, distant=false) {
    const group = new THREE.Group()
    const foliage=[]
    for (const [type, all] of parts) {
      let data=all
      if (distant) {
        // At range, bark and crowns share a single cutout batch across blocks.
        if (type==='ball'||type==='bark'||type==='crown') continue
        data=[]
        const scale=new THREE.Vector3()
        for (let i=0;i<all.length;i+=2) {
          const m=all[i]
          scale.setFromMatrixScale(m)
          if(type==='post' && scale.y<2.7) continue
          if(type==='cube' && Math.max(scale.x,scale.y,scale.z)<2.1) continue
          data.push(m, all[i+1])
        }
        if(!data.length)continue
      }
      const nearSurface=!distant&&geometries.streets&&(type==='cube'||type==='post'||type==='bark')
      const surface=type==='leaves'?geometries.leafMaterial:
        type==='crown'?geometries.canopyMaterial:nearSurface?geometries.streets:material
      // Collapse the whole crown towards one point, keeping its outer
      // branches together during the transition. Reuse the vertex buffers.
      const centers=type==='crown'||type==='leaves'
        ?new THREE.InstancedBufferAttribute(new Float32Array(data.length/2*3),3):null
      function withCenters(original){
        if(!centers)return original
        const g=new THREE.BufferGeometry()
        g.index=original.index
        g.attributes={...original.attributes,heart:centers}
        return g
      }
      const mesh=new THREE.InstancedMesh(withCenters(geometries[type]),surface,data.length/2)
      if(type==='leaves')mesh.userData.levels=[mesh.geometry,withCenters(geometries.leavesSimple)]
      mesh.name = type
      mesh.castShadow = shadows
      mesh.receiveShadow = !material.isMeshBasicMaterial
      function copy(index,i){
        mesh.setMatrixAt(index,data[i])
        mesh.setColorAt(index,data[i+1])
        if(centers){
          const anchor=canopyCenters.get(data[i])
          if(anchor)centers.setXYZ(index,anchor.x,anchor.y,anchor.z)
          else centers.setXYZ(index,0,0,0)
        }
      }
      for (let i=0; i<data.length; i+=2)copy(i/2,i)
      mesh.computeBoundingSphere()
      if(centers||type==='bark')foliage.push({mesh,data,copy,centers})
      group.add(mesh)
    }
    // Long blocks span several times the visible distance of a twig. Compact
    // the active prefix of each batch only when entering a new 5 m cell.
    if(foliage.length){
      let lastX,lastZ
      group.userData.prune=(x,z)=>{
        const px=Math.round(x/5)*5,pz=Math.round(z/5)*5
        if(px===lastX&&pz===lastZ)return
        lastX=px;lastZ=pz
        for(const {mesh,data,copy,centers} of foliage){
          let count=0
          for(let i=0;i<data.length;i+=2){
            const m=data[i].elements
            if((m[12]-px)**2+(m[14]-pz)**2>48*48)continue
            copy(count++,i)
          }
          mesh.visible=!!count
          mesh.count=count
          if(centers)centers.needsUpdate=true
          mesh.instanceMatrix.needsUpdate=true
          mesh.instanceColor.needsUpdate=true
        }
      }
    }
    parent.add(group)
    if (!distant) parts.clear()
    return group
  }
  return { put, origin, finish, points, plant, box: put.bind(null,'cube'), post: put.bind(null,'post') }
}

export function createHorizon(scene, geometries=makePalette()) {
  const random = seeded(3946)
  const sky = new THREE.Group()
  sky.name = 'Atlanta skyline'
  scene.add(sky)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(660,32,20), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      haze: {value: new THREE.Color(0xf8e3cd)},
      low: {value: new THREE.Color(0xd6e0e1)},
      high: {value: new THREE.Color(0x7499b7)}
    },
    vertexShader: `varying vec3 dir;
      void main(){
        dir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader: `varying vec3 dir;
      float hash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*.11437);
        a+=dot(a,a.yzx+18.94);
        return fract((a.x+a.y)*a.z);
      }
      float noise(vec2 p){
        vec2 f=fract(p), i=floor(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
          mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      uniform vec3 haze, low, high;
      void main(){
        vec3 v = normalize(dir);
        vec3 color = mix(haze, low, smoothstep(.00,.17,v.y));
        color = mix(color, high, smoothstep(.06,.51,v.y));
        color += vec3(.292,.18,.092) * pow(max(dot(v,normalize(vec3(-.69,.54,.49))),0.),4.);
        vec2 p=vec2(v.x*2.6,v.z*3.5)/max(.012,v.y+.03)+8.3;
        float mist=.53*noise(p)+.26*noise(p*2.08)+.14*noise(p*4.24)+.07*noise(p*8.5);
        float cloud=smoothstep(.41,.85,mist)*smoothstep(.04,.24,v.y);
        color=mix(color,vec3(.96,.93,.88),cloud*.66);
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }))
  dome.frustumCulled = false
  dome.renderOrder = 10
  sky.add(dome)
  const b = batch(geometries,skylineMaterial())
  // Preserve the skyline seed independently of the sky material.
  for(let i=0;i<425;i++)random()

  // A compressed view of downtown, including a copper-colored stepped tower
  // and lattice crown, the round Peachtree Plaza, and a white pyramidal roof.
  const glass = [0x85afc8,0x8ebcd3,0x7e9ab5,0x799fbc,0x85a8c6]
  const tower = b.put.bind(null, 'tower')
  for(let bearing=0; bearing<4; bearing++) {
    b.origin(0,0,bearing*PI/2)
    for(let i=-11; i<=11; i++){
      const h = 14 + random()*35
      const c = glass[Math.floor(random()*glass.length)]
      const w = 11+random()*12, x = i*18+random()*7
      const z = -425 - random()*45
      tower(c,x,h/2-5,z,w,h,15)
      if (i%2) tower(0x95b6c8,x,h-3,z,w*.58,7,12)
      for(let y=h-6; y>5; y-=5) tower(0xabc9d4,x,y,z+7.6,w,.85,1)
    }
  }
  b.origin(0,0,0)
  const copper = 0xc59c80
  const copperRim = 0xf1c29a
  const main = -16
  for(let i=0; i<4; i++){
    const w=20.5-i*2.9, h=[73,8,6,5][i], y=[0,73,81,87][i]
    tower(copper,main,y+h/2,-360,w,h,w)
    tower(copperRim,main,y+h-.6,-360,w,1.2,w)
    for(let j=1; j<w/2; j+=2){
      for(const s of [-1,1]) tower(0x766776,main+s*j,y+(h-1.5)/2,-360+w/2,.9,h-1.5,.5)
    }
  }
  // Bank of America Plaza’s open steel pyramid and gold finial. The skyline
  // is always centered on the eye, so two planes of trusses suffice.
  for(const z of [-363,-356]){
    for(const s of [-1,1]){
      tower(0xeab46f,main+s*3.19,99.35,z,1.16,16.84,1,s*.368)
      for(let i=0;i<3;i++){
        const span=5.24-1.75*i
        tower(0xdf9d5a,main+s*span/2,94+4.2*i,z,.67,Math.hypot(span,4.2),1,s*(i%2?-1:1)*Math.atan2(span,4.2))
      }
    }
    for(let i=0;i<4;i++)tower(0xefbd87,main,92.05+i*4.2,z,12.6-3.34*i,.65,1)
  }
  tower(0xf7b950,main,105,-360,1.39,19,1.39)
  tower(0xffdf9a,main,114,-360,.87,5.1,.87)
  // Peachtree Plaza’s cylindrical curtain wall, roof restaurant and elevator.
  b.put('round',0x457a99,8,36,-396,18,72,18)
  for(let y=10;y<=70;y+=3)b.put('round',0x9ec0d7,8,y,-396,18.55,.84,18.55)
  b.put('round',0x729ab7,1.15,36,-390,3.58,72,3.58)
  tower(0xbad8e5,1.15,36,-388.15,1.53,72,.61)
  for(const [y,r,h,c] of [[72,19,1.47,0xbad3e1],[74,18.51,2.66,0x567e9b],[75.87,19.3,1.18,0xc5dae9],[77.23,13,1.88,0x83abc3]])
    b.put('round',c,8,y,-396,r,h,r)
  tower(0x7095b3,34,38,-378,19,76,17)
  for(const s of [-1,1]) tower(0xafcad9,34+s*9.5,39,-378,2,78,18)
  for(let y=20;y<=76;y+=5) tower(0xabc4d8,34,y,-369,19,.65,.5)
  b.put('spire',0xe2ecf1,34,84,-378,20,16,20)
  tower(0xbad1e9,34,95,-378,.7,9,1)
  for(const x of [-90,-61,-44,62,105]){
    const h = 43 + 22*random(), z = -394+random()*15
    tower(0x799bb3,x,h/2,z,20,h,17)
    tower(0xbdc1c3,x,h+1,z,14,3,14)
    for(let y=15;y<h;y+=4) tower(0x99bbd1,x,y,z+8.6,20,1,.5)
  }
  // Tall crown at the eastern edge of the avenue.
  tower(0x587997,21,43,-383,13,86,14)
  tower(0x8cafcc,21,87,-383,10,6,12)
  for(let n=0;n<5;n++)tower(0xa9c5dd,15.3+n*2.82,44,-375.7,.59,82,1)
  for(let y=6;y<86;y+=6)tower(0x86a8c8,21,y,-375.8,13,1.05,.52)
  // Stepped skyline behind the cylindrical Peachtree Plaza.
  for(const [x,h,z] of [[-35,68,-408],[23,54,-405],[-2,48,-414]]){
    tower(0x83afcc,x,h/2,z,13,h,13)
    for(let y=8;y<h;y+=4)tower(0x9ac4d8,x,y,z+6.7,13.2,.95,.55)
    for(const side of [-1,1])tower(0xbacdde,x+side*6.5,h/2,z,1.3,h+1,13.7)
  }
  const distant=b.finish(sky)
  distant.scale.y=.825
  return sky
}

const homes = [0xf5e1b8,0x9cbdc1,0xcf8766,0xd49b54,0xe9bd8f,0x809bab,0xd8ceac,0xb5be98]
const roofs = [0x455469,0x4b5e63,0x695858,0x485665,0x725b4c]
const foliage = [0x658060,0x697e4c,0x456f52,0x92a457,0x68835a,0x6a8044,0x829354,0x3c634e]

export function streetKit(base, detail, random) {
  const B=base.box, D=detail.box, pick=list=>list[Math.floor(random()*list.length)]
  const either = () => random()<.5 ? -1 : 1
  function cluster(center,tone,x,y,z,w,h,d,roll,yaw){
    base.put('crown',tone,x,y,z,w*.63,h*.63,d*.63,roll,yaw,0,center)
    detail.put('leaves',tone,x,y,z,w*1.24,h*1.17,d*1.23,roll,yaw,0,center)
  }
  function tree(x,z,height,tone=pick(foliage),variety,curb=false){
    const spread=.213+random()*.072
    const wood=pick([0x685344,0x5d5446,0x695547])
    const rot=random()*PI
    const seed=Math.floor(rot*10000031)
    const kind=variety||(tone===0xd5ada6?'dogwood':species(seed))
    const pine=kind==='pine',poplar=kind==='poplar',dogwood=kind==='dogwood'
    const h=height*(pine?1.18:poplar?1.09:dogwood?.87:1)
    const radius=h*spread*(pine?.65:poplar?.56:dogwood?1.11:1)
    if(pine)tone=new THREE.Color(tone).lerp(new THREE.Color(0x345d4c),.79).getHex()
    if(dogwood&&tone!==0xd5ada6)tone=new THREE.Color(tone).lerp(new THREE.Color(0x9faa58),.62).getHex()
    // Trim the undersides of street trees above the sight lines to posted
    // regulations. Trees in gardens keep their natural, lower branching.
    const fringe=pine?.249:poplar?.167:dogwood?.353:.285
    const lift=curb?Math.max(0,4.23-h*fringe):0
    const center=base.plant(x,z,h,seed,{kind,near:14,flowering:tone===0xd5ada6,lift})
    const trunk=h*(pine?.55:poplar?.57:dogwood?1.06:1)
    base.put('bark',wood,x,0,z,trunk,h*(pine?1.1:poplar?.81:1)+1.68*lift,trunk,0,rot)
    const irregular=seeded(Math.floor(rot*7799))
    const lean=irregular()-.5
    const centerX=x+lean*radius*.68
    const stretch=.857+irregular()*.48
    const top=pine?.859:dogwood?.806:.765
    const width=pine?.53:stretch
    cluster(center,tone,centerX,h*top+lift,z,radius*width,h*(pine?.145:dogwood?.17:.219),radius*(pine?.53:.87),lean*.41,rot)
    for(let i=0;i<5;i++){
      const a=i*2.4+.21-rot
      const size = (.431+random()*.31)*radius
      const step=pine?.45+i*.079:poplar?.38+i*.087:dogwood?.586+i*.018:.573+i*.029
      const y=h*(step+random()*.081)+lift
      const shade=i%3?tone:new THREE.Color(tone).lerp(new THREE.Color(pick(foliage)),pine?.15:.32).getHex()
      const dist=(.55+irregular()*.239)*radius*(pine?1-i*.125:1)
      const cx=x+dist*cos(a),cz=z+dist*sin(a)
      const height=size*(.52+.65*irregular())*(poplar?1.55:dogwood?.7:pine?.96:1)
      const width=size*(.86+.63*irregular())
      cluster(center,shade,cx,y,cz,width,height,size,.67*(irregular()-.5),rot+i*.4)
      if(pine){
        const reach=radius*(.47-.046*i)
        cluster(center,shade,x,y,z,radius*(.79-.05*i),h*.088,radius*.64,.31*lean,rot+i)
        cluster(center,shade,x-reach*cos(a),y-.025*h,z-reach*sin(a),radius*.65,h*.072,radius*.56,-.35,rot-i)
      }
      else if(i%2===0){
        const offset=size*(.39+irregular()*.39)
        cluster(center,shade,cx+offset*cos(a),y+.5*height,cz+offset*sin(a),.71*width,.6*height,.67*size,-lean,rot+i)
      }
    }
    base.post(0x655541,x,.111,z,h*.079,.023,h*.079)
  }

  function shrub(x,z,s,tone=pick(foliage),soil=.1){
    const tilt=random()*6
    base.put('crown',tone,x,soil+s*.38,z,s*.67,s*.53,s*.57,0,tilt)
    detail.put('leaves',tone,x,soil+s*.46,z,s*.99,s*(.66+tilt*.04),s*.91,.13*sin(tilt),tilt)
  }

  function lamp(x,z){
    base.post(iron,x,3.35,z,.155,6.6,.155)
    base.post(iron,x,.61,z,.27,1.1,.27)
    base.post(iron,x,.23,z,.38,.31,.38)
    base.post(iron,x,6.67,z-.55,.11,1.28,.11,0,0,-1.21)
    base.post(iron,x,6.85,z-1.45,.12,.96,.12,0,0,-1.58)
    B(iron,x,6.81,z-2,.47,.16,.94)
    B(0xfff9d6,x,6.72,z-2.06,.4,.09,.74)
    D(0xaab7b2,x,1.14,z,.17,.065,.17)
  }

  function hydrant(x,z){
    const red=0xe84423
    base.post(red,x,.5,z,.31,.8,.31)
    base.post(red,x,.86,z,.44,.078,.44)
    base.post(red,x,.19,z,.43,.14,.43)
    detail.put('ball',red,x,.9,z,.18,.15,.18)
    detail.post(red,x,.6,z,.14,.55,.14,PI/2)
    detail.post(iron,x,.6,z,.17,.41,.17,0,0,PI/2)
    for(const s of [-1,1]) D(iron,x+s*.27,.6,z,.12,.17,.17)
  }

  function mailbox(x,z){
    const paint=pick([iron,0x396185,0x5a6169,white,0x945e47])
    D(0xb48554,x,.6,z,.136,1.03,.136)
    D(0xb48554,x,1.01,z-.09,.125,.1,.66)
    D(paint,x,1.21,z-.11,.32,.31,.62)
    D(0xe35037,x-.19,1.39,z-.1,.045,.35,.03)
    D(0xe35037,x-.19,1.54,z-.03,.055,.1,.15)
  }

  function fence(x,w,z,c=white){
    D(c,x,.4,z,w,.11,.08)
    D(c,x,.84,z,w,.11,.08)
    const n = Math.round(w/.32)
    for(let i=0;i<=n;i++){
      const post=i%6===0 || i===n
      D(c,x-w/2+w*i/n,post ? .64 : .571,z-.06,post ? .15 : .114,post?1.12:.92,.09)
    }
  }

  function pitched(x,y,z,w,d,h,color,roof){
    base.put('gable',color,x,y,z,w,h,d)
    const theta=Math.atan(2*h/w)
    const slope=(w*.5+.48)/cos(theta)
    for(const s of [-1,1]){
      const cx=x+s*(w*.25+.19)
      const cy=y+h*.5-.21*Math.tan(theta)
      B(roof,cx,cy,z,slope+.1,.23,d+.88,-s*theta)
      D(white,cx,cy-.1,z-d/2-.45,slope+.05,.18,.07,-s*theta)
    }
  }

  function home(x, plot, color=pick(homes), floors=random()<.68?2:1){
    const w=plot*(.66+random()*.15), d=9+random()*2, h=3*floors
    const z=14.2+random()*1.5, roof=pick(roofs), door=pick([0x963628,0x33495e,0x3f706f,0x744b31])
    const foundation=pick([brick,0x977f72,0xad8067])
    const glass=pick([0x436476,0x4d6872,0x385a70])
    B(foundation,x,.39,z+d/2,w,.58,d)
    B(color,x,h*.5+.68,z+d/2,w,h,d)
    B(white,x,h+.63,z+d/2,w+.12,.23,d+.28)
    pitched(x,h+.75,z+d/2,w,d,w*.263,color,roof)
    if(random()<.64){
      const sx=x+either()*w*.32
      B(foundation,sx,h+1.75,z+d*.67,.92,3.02,.85)
      D(pavement,sx,h+3.3,z+d*.67,1.08,.17,1.03)
    }
    // Porch, walkway, stairs, and a second small front gable.
    B(pavement,x,.11,(8.78+z)/2,1.57,.022,z-8.78)
    B(foundation,x,.35,z-1,w*.88,.52,2.4)
    B(white,x,.619,z-1,w*.89,.137,2.43)
    for(let i=0; i<3; i++) B(pavement,x,.17+i*.084,z-3+i*.34,2,.166+i*.17,.36)
    B(roof,x,3.58,z-1,w*.94,.176,2.92,0,0,-.196)
    B(white,x,3.18,z-2.4,w*.95,.21,.18)
    if(w>9 && random()<.72) pitched(x,3.29,z-1,3.9,2.7,1.1,white,roof)
    D(white,x,1.77,z-.065,1.32,2.33,.17)
    D(door,x,1.76,z-.16,1.12,2.18,.04)
    D(glass,x,2.2,z-.19,.68,.64,.035)
    D(0xecc36a,x+.42,1.59,z-.21,.09,.09,.07)
    D(glass,x,h+1.46,z-.04,.72,.65,.08)
    D(white,x,h+1.08,z-.09,.89,.125,.11)
    for (const s of [-1,1]) {
      const end=x+s*w*.5
      D(white,end, h/2+.67,z-.02,.18,h,.12)
      // Window trim along the side walls keeps houses readable on approach.
      for(let f=0;f<floors;f++){
        for(let i=0;i<3;i++){
          const wz=z+d*(.182+i*.297)
          D(white,end,2.25+f*3,wz,.12,1.66,1.4)
          D(glass,end+s*.08,2.25+f*3,wz,.06,1.5,1.18)
          D(white,end+s*.13,2.28+f*3,wz,.06,.087,1.21)
        }
      }
      const rail=(w*.408-1.34), mid=x+s*(1.34+rail/2)
      for(const dx of [1.34,w*.408]){
        B(white,x+s*dx,1.92,z-2.04,.21,2.62,.21)
        D(foundation,x+s*dx,1.05,z-2.04,.4,.86,.4)
        D(white,x+s*dx,1.48,z-2.04,.49,.11,.49)
      }
      D(white,mid,1.52,z-2.04,rail,.11,.12)
      for(let i=1;i<rail/.38;i++) D(white,x+s*(1.34+.38*i),1.06,z-2.04,.072,.82,.072)
      shrub(mid,z-2.79,.8)
      shrub(mid+s*.86,z-2.78,.57)
    }
    const shutters = random()<.66
    for(let f=0;f<floors;f++){
      for(const col of [-1,0,1]){
        if(!col&&!f)continue
        const wx=x+col*w*.3, wy=2.17+3*f
        B(glass,wx,wy,z-.056,1.64,1.58,.12)
        for(const s of [-1,1]){
          D(white,wx+s*.87,wy,z-.11,.118,1.67,.13)
          D(white,wx,wy+s*.83,z-.14,1.97,.137,.195)
          if(shutters)D(door,wx+s*1.126,wy,z-.06,.387,1.61,.085)
        }
        D(white,wx,wy,z-.15,.088,1.58,.093)
        D(white,wx,wy,z-.15,1.64,.07,.093)
      }
    }
    const garden=random()
    if(garden<.36) {
      for(const sign of [-1,1]) fence(x+sign*(plot*.25+.6),plot/2-1.38,9.48)
    }else if(garden<.72){
      const hedge=pick([0x677f36,0x557b40,0x698634])
      for(const sign of [-1,1]){
        const wx=x+sign*(plot*.25+.67)
        B(0x31432b,wx,.384,9.97,plot/2-1.95,.56,.69)
        for(let i=0;i<6;i++)
          detail.put('leaves',hedge,wx+(i-2.5)*(plot/2-1.55)/6,.553,9.97,.763,.646,.706,.1,i*.3)
      }
    }
    if(random()<.7)mailbox(x-1.23,9.03)
    if(random()<.68)tree(x+plot*.474,11+random()*3,5.5+random()*3)
  }

  function townhouse(x,w,floors,color=brick) {
    const h=floors*3.3+.4, d=10.9, z=11.9
    const glass=pick([0x32536b,0x38596a,0x3a5866]), trim=pick([0xf6dcb9,0xe6d7c3,0xefcc9b])
    const accent=pick([0xd85742,0x1d777c,0x366692,0xc68a3f])
    B(pavement,x,.11,10.37,w,.03,3.16)
    B(color,x,h*.5,z+d/2,w,h,d)
    B(trim,x,.33,z+d/2,w+.18,.54,d+.13)
    B(trim,x,h-.17,z+d/2,w+.42,.32,d+.59)
    B(iron,x,h+.057,z+d/2,w+.56,.125,d+.68)
    B(trim,x,3.63,z+d/2,w+.27,.24,d+.28)
    B(iron,x-w*.19,h+.6,z+6,3,1.1,2)
    const count=Math.round(w/3)
    for(let i=0;i<count;i++){
      const wx=x+(i+.5)*w/count-w/2
      const ww=w/count
      B(glass,wx,1.76,z-.086,ww-.45,2.62,.19)
      D(trim,wx,1.76,z-.183,.081,2.63,.14)
      D(trim,wx,2.63,z-.183,ww-.45,.072,.14)
      B(accent,wx,3.21,z-.64,ww-.18,.117,1.57,0,0,-.357)
      D(accent,wx,2.9,z-1.36,ww-.18,.245,.143)
      for(let j=-1;j<=1;j++){
        D(white,wx+j*ww/4,3.292,z-.65,ww/9,.065,1.56,0,0,-.357)
        D(white,wx+j*ww/4,2.9,z-1.44,ww/9,.244,.043)
      }
      for(let f=1;f<floors;f++){
        const y=2.05+3.3*f
        B(glass,wx,y,z-.05,1.55,2.1,.129)
        D(trim,wx,y+.99,z-.128,1.98,.217,.17)
        D(trim,wx,y-.99,z-.128,1.83,.157,.19)
        D(iron,wx,y+.17,z-.128,1.55,.11,.11)
        D(iron,wx,y,z-.128,.087,1.9,.11)
      }
    }
    for(const s of [-1,1]){
      const end=x+s*w/2
      B(trim,end,h/2,z,.24,h,.3)
      for(let i=0;i<3;i++){
        for(let f=0;f<floors;f++){
          B(glass,end,2+f*3.3,z+2+i*3,.19,2,1.75)
          D(trim,end,1+f*3.3,z+2+i*3,.32,.17,1.92)
        }
      }
      B(0x985743,x+s*w*.41,.37,z-1.82,.85,.55,.85)
      D(0xcc8855,x+s*w*.41,.654,z-1.82,.94,.12,.94)
      shrub(x+s*w*.41,z-1.82,.77,pick(foliage),.695)
    }
  }

  const curbTree=(x,z,h)=>tree(x,z,h,undefined,undefined,true)
  return {tree, curbTree, lamp, hydrant, home, shrub, townhouse}
}

export function createCity(scene) {
  const geometries=makePalette(true)
  const material=new THREE.MeshLambertMaterial({vertexColors:true})
  const sky=createHorizon(scene, geometries)
  scene.fog=new THREE.Fog(0xe4e1d8,35,195)
  const city=new THREE.Group()
  city.name='Neighborhoods'
  scene.add(city)
  const compact=globalThis.matchMedia?.('(pointer: coarse)').matches
  const zones=[],trees=[]
  const random=seeded(425672)
  const grid=[-100,0,100,200]
  function block(x,z){
    const base=batch(geometries,material), detail=batch(geometries,material)
    const {tree, lamp, hydrant, home, shrub, townhouse}=streetKit(base,detail,random)
    const urban = (x===-100||x===0) && z===0
    const center=x+50, mid=z+50
    function buildZone(x,z,w,d) {
      trees.push(...base.points)
      base.points.length=0
      const distant=base.finish(city,false,true)
      const buildings=base.finish(city,true)
      const trim=detail.finish(city)
      const leaves=trim.getObjectByName('leaves')
      if(leaves)buildings.add(leaves)
      const bark=buildings.getObjectByName('bark')
      zones.push({x,z,w,d,buildings,trim,distant,leaves,bark})
    }
    function side(ox,oz,rot,main,hero=false){
      base.origin(ox,oz,rot)
      detail.origin(ox,oz,rot)
      const long = main
      const length=long?78:50
      const plots=long?5:3
      const pitch=length/plots
      const shops = urban || (!hero && random()<.16)
      for(let i=0;i<plots;i++){
        const px=50+(i-(plots-1)/2)*pitch
        if(shops) {
          townhouse(px,pitch-.55,2+Math.floor(random()*3),
            [brick,0xcd986e,0xa7523c,0xdcad82,0xb96c50][i])
        } else if(hero){
          const homesHere=rot>0 ? [0x9cabae,0xbba08e,0x995e4e,0xddd6c9,0xa1aba5]
            :[0xceb69a,0x7e918b,0xd6cdb9,0x9a6754,0xc1afa2]
          home(px,pitch,homesHere[i],i===3?1:2)
        } else home(px,pitch)
        tree(px,26+6*random(),9+random()*6)
      }

      for (let i=0;i<4;i++){
        // The speed, school and rail signs occupy the northbound verge.
        // Keep trunks, low branches and lights outside their sight lines.
        const northbound = rot===PI/2
        const px=hero ? (northbound?[18,39,56.5,78.5]:[19.3,37,61,82])[i]
          : (northbound?[16,35,50,79]:[16,35,57,79])[i]+random()*3
        const height=hero ? [9,10,9.8,10][i] : (northbound?9:7)+random()*3
        const kind=hero?(northbound?['oak','poplar','oak','dogwood']:['pine','oak','dogwood','oak'])[i]:undefined
        const tone=hero?foliage[(i+(northbound?2:0))%foliage.length]:undefined
        const bySign=northbound||!hero||i!==1
        tree(px,northbound?6.34:5.85,height,tone,kind,bySign)
      }
      // Pavement joints and slotted grates along the curb. They share the
      // existing near-field batch, so there is no draw-call cost at distance.
      for(let pos=13;pos<=87;pos+=4)detail.box(0x938b82,pos,.129,5.13,.018,.004,.255)
      for(const pos of [13,46,87]){
        detail.box(0x343736,pos,.014,4.806,.887,.018,.335)
        for(let i=0;i<9;i++)detail.box(0x777775,pos+.099*(i-4),.026,4.806,.047,.012,.339)
      }
      lamp(hero?26:24+random()*4,5.67)
      lamp(hero?72:71+random()*4,5.67)
      hydrant(hero?(rot>0?76:29):rot===PI/2?69+random():47+random()*2,5.72)
      for(const px of [10,90]){
        shrub(px,10,1.04)
        shrub(px+1.1,10,.71)
      }
      if(!long){
        // Trees at the sides of the corner houses.
        for(const px of [15,84]){
          tree(px,11.1,7+random()*2)
          shrub(px+2,10.3,.84)
        }
      }
      const alongZ=Math.abs(sin(rot))>.5
      buildZone(ox+cos(rot)*50+sin(rot)*14,oz-sin(rot)*50+cos(rot)*14,
        alongZ?10:43,alongZ?43:10)
    }
    if(grid.includes(z) && z<200){
      if(grid.includes(x))side(x,z+100,PI/2,true,x===0&&z===100)
      if(grid.includes(x+100))side(x+100,z,-PI/2,true,x===-100&&z===100)
    }
    if(grid.includes(x) && x<200){
      if(grid.includes(z))side(x,z,0,false)
      if(grid.includes(z+100))side(x+100,z+100,PI,false)
    }
    if(x< -100 || x>100 || z< -100 || z>100){
      // Extend the tree line along the continuation of the street network.
      base.origin(center,mid,0)
      for(let i=0;i<27;i++){
        const dx=(random()-.5)*74,dz=(random()-.5)*74
        if((grid.includes(x)||grid.includes(x+100))&&grid.includes(z)&&z<200&&Math.abs(dx)>19)continue
        if((grid.includes(z)||grid.includes(z+100))&&grid.includes(x)&&x<200&&Math.abs(dz)>19)continue
        tree(dx,dz,8+random()*9)
      }
      buildZone(center,mid,37,37)
    }
  }
  for(let x=-200; x<=200; x+=100)for(let z=-200;z<=200;z+=100)block(x,z)
  city.add(distantTrees(trees))

  return function update(x,z){
    sky.position.set(x,0,z)
    for (const zone of zones){
      const dx = Math.max(0,Math.abs(x-zone.x)-zone.w)
      const dz = Math.max(0,Math.abs(z-zone.z)-zone.d)
      const dist = dx*dx+dz*dz
      zone.buildings.visible = dist<58*58
      // Mid-distance branches keep the same shape with fewer leaf layers.
      if(zone.leaves)zone.leaves.geometry=zone.leaves.userData.levels[dist<28*28?0:1]
      if(zone.bark)zone.bark.geometry=dist<28*28?geometries.bark:geometries.barkSimple
      if(zone.buildings.visible){
        zone.buildings.userData.prune?.(x,z)
        zone.trim.userData.prune?.(x,z)
      }
      zone.trim.visible = dist<(compact?30*30:40*40)
      zone.distant.visible = !zone.buildings.visible && dist<195*195
    }
  }
}
