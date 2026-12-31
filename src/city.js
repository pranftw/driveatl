import * as THREE from 'three'

const { PI, sin, cos } = Math
const white = 0xfff6dc
const iron = 0x364655
const pavement = 0xd4c6ad
const brick = 0xb66248

function seeded(seed) {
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

function makePalette() {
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
    cube: tint(new THREE.BoxGeometry(), () => new THREE.Color(0xffffff)),
    post: tint(new THREE.CylinderGeometry(.44,.50,1,8), () => new THREE.Color(0xffffff)),
    ball: tint(new THREE.IcosahedronGeometry(1,0), canopy),
    crown: tint(new THREE.IcosahedronGeometry(1,1), canopy),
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
function batch(geometries, material) {
  const parts = new Map()
  const frame = new THREE.Matrix4()
  const part = new THREE.Object3D()
  const palette = new Map()
  function origin(x, z, yaw) {
    frame.makeRotationY(yaw)
    frame.setPosition(x, 0, z)
  }
  function put(type, color, x, y, z, w, h, d, rz=0, ry=0, rx=0) {
    if (!palette.has(color)) palette.set(color, new THREE.Color(color))
    if (!parts.has(type)) parts.set(type, [])
    const items = parts.get(type)
    part.position.set(x,y,z)
    part.scale.set(w,h,d)
    part.rotation.set(rx,ry,rz,'YXZ')
    part.updateMatrix()
    items.push(part.matrix.clone().premultiply(frame), palette.get(color))
  }
  function finish(parent, shadows=false, distant=false) {
    const group = new THREE.Group()
    for (const [type, all] of parts) {
      let data=all
      let shape=type
      if (distant) {
        // Shrubs, branches and small street furniture fade into the canopy at a
        // distance. Keep the skyline of every block intact with cheaper trees.
        if (type==='ball') continue
        if (type==='crown') shape='ball'
        data=[]
        const scale=new THREE.Vector3()
        for (let i=0;i<all.length;i+=2) {
          const m=all[i]
          scale.setFromMatrixScale(m)
          if(type==='post' && scale.y<2.7) continue
          if(type==='cube' && Math.max(scale.x,scale.y,scale.z)<2.1) continue
          data.push(type==='crown'?m.clone().scale(new THREE.Vector3(1.24,1.13,1.24)):m, all[i+1])
        }
        if(!data.length)continue
      }
      const mesh = new THREE.InstancedMesh(geometries[shape], material, data.length/2)
      mesh.name = type
      mesh.castShadow = shadows
      mesh.receiveShadow = !material.isMeshBasicMaterial
      for (let i=0; i<data.length; i+=2) {
        mesh.setMatrixAt(i/2, data[i])
        mesh.setColorAt(i/2, data[i+1])
      }
      mesh.computeBoundingSphere()
      group.add(mesh)
    }
    parent.add(group)
    if (!distant) parts.clear()
    return group
  }
  return { put, origin, finish, box: put.bind(null,'cube'), post: put.bind(null,'post') }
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
      haze: {value: new THREE.Color(0xfff1d9)},
      low: {value: new THREE.Color(0x9fddfb)},
      high: {value: new THREE.Color(0x419bef)}
    },
    vertexShader: `varying vec3 dir;
      void main(){
        dir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader: `varying vec3 dir;
      uniform vec3 haze, low, high;
      void main(){
        vec3 v = normalize(dir);
        vec3 color = mix(haze, low, smoothstep(-.06,.18,v.y));
        color = mix(color, high, smoothstep(.04,.56,v.y));
        color += vec3(.4,.29,.16) * pow(max(dot(v,normalize(vec3(-.7, .66, .41))),0.),6.);
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }))
  dome.frustumCulled = false
  dome.renderOrder = 10
  sky.add(dome)
  const b = batch(geometries,new THREE.MeshBasicMaterial({vertexColors:true, fog:false}))
  for(let i=0; i<25; i++){
    const a = i*2*PI/25+.05
    b.origin(0,0,a)
    const h = (i===0?127:84)+random()*(i===0?10:174)
    const size = 13+random()*20
    for(let j=-2;j<=2;j++){
      const s = size*(.45+random()*.44-Math.abs(j)*.12)
      b.put('cloud',0xffffff, j*size*.86, h+s*.55,-510+random()*10, s*2.2,s*1.2,s, 0, random()*.6)
    }
  }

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
  const copper = 0xc09379
  const copperRim = 0xf1c29a
  const main = -18
  for(let i=0; i<4; i++){
    const w=19-i*3.5, h=[73,8,6,5][i], y=[0,73,81,87][i]
    tower(copper,main,y+h/2,-360,w,h,w)
    tower(copperRim,main,y+h-.6,-360,w,1.2,w)
    for(let j=1; j<w/2; j+=2){
      for(const s of [-1,1]) tower(0x806c71,main+s*j,y+(h-1.5)/2,-360+w/2,.9,h-1.5,.5)
    }
  }
  b.put('spire',0xe8c49c,main,99,-360,9,15,9)
  tower(0xedbc90,main,110,-360,1.2,11,1.2)
  b.put('round',0x6695b2,8,35,-396,18,70,18)
  for(let y=10;y<=67;y+=3) b.put('round',0x9bbbd2,8,y,-396,18.7,.6,18.7)
  b.put('round',0xbbd1d9,8,70,-396,19,3,19)
  b.put('round',0x83abc3,8,72,-396,12,2,12)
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
  const distant=b.finish(sky)
  distant.scale.y=.81
  return sky
}

const homes = [0xf5e1b8,0x9cbdc1,0xcf8766,0xd49b54,0xe9bd8f,0x809bab,0xd8ceac,0xb5be98]
const roofs = [0x455469,0x4b5e63,0x695858,0x485665,0x725b4c]
const foliage = [0x8fbd47,0x82b94e,0x6aad50,0xb2ca4c,0x71af54,0xa4c74b,0x84b340,0x54a764]

function streetKit(base, detail, random) {
  const B=base.box, D=detail.box, pick=list=>list[Math.floor(random()*list.length)]
  const either = () => random()<.5 ? -1 : 1
  function tree(x,z,h,tone=pick(foliage)){
    const radius=h*(.245+random()*.088)
    const wood=pick([0x755044,0x6e4b39,0x73563b])
    base.post(wood,x,h*.28,z,h*.042,h*.56,h*.042)
    const rot=random()*PI
    for(const sign of [1,-1]){
      base.post(wood, x+sign*h*.076*cos(rot),h*.453,z-sign*h*.076*sin(rot),
        h*.027,h*.27,h*.027, -sign*.67, rot)
    }
    base.put('crown', tone,x,h*.755,z,radius,h*.275,radius,.2,rot)
    for(let i=0; i<5; i++){
      const a = i*PI*.4+rot
      const size = (.45+random()*.32)*radius
      const y = h*(.57+random()*.18)
      base.put('ball',i%3 ? tone : pick(foliage), x+radius*.64*cos(a),
        y,z+radius*.64*sin(a),size,size*1.1,size,.23,rot+i*.4)
    }
    B(0x699347,x,.109,z,.78,.014,.73)
  }

  function shrub(x,z,s,tone=pick(foliage),soil=.1){
    base.put('ball',tone,x,soil+s*.42,z,s,s*.8,s*.88,0,random()*6)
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
      const hedge=pick([0x78a03f,0x548842,0x7c9e3a])
      for(const sign of [-1,1]) B(hedge,x+sign*(plot*.25+.67),.65,9.97,plot/2-1.58,1.07,1.25)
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

  return {tree, lamp, hydrant, home, shrub, townhouse}
}

export function createCity(scene) {
  const geometries=makePalette()
  const material=new THREE.MeshLambertMaterial({vertexColors:true})
  const sky=createHorizon(scene, geometries)
  scene.fog=new THREE.Fog(0xcbe3ec,58,262)
  const city=new THREE.Group()
  city.name='Neighborhoods'
  scene.add(city)
  const zones=[]
  const random=seeded(425672)
  const grid=[-100,0,100,200]
  function block(x,z){
    const base=batch(geometries,material), detail=batch(geometries,material)
    const {tree, lamp, hydrant, home, shrub, townhouse}=streetKit(base,detail,random)
    const urban = (x===-100||x===0) && z===0
    const center=x+50, mid=z+50
    function buildZone(x,z,w,d) {
      const distant=base.finish(city,false,true)
      const buildings=base.finish(city,true)
      const trim=detail.finish(city)
      zones.push({x,z,w,d,buildings,trim,distant})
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
          const homesHere=rot>0 ? [0x8aafb8,0xebc590,0xb56548,0xf1d7ad,0x88acad]
            :[0xe3ae79,0x89afb0,0xf5dfa8,0xb87257,0xecbf7f]
          home(px,pitch,homesHere[i],i===3?1:2)
        } else home(px,pitch)
        tree(px,26+6*random(),9+random()*6)
      }

      for (let i=0;i<4;i++){
        // The speed, school and rail signs occupy the northbound verge.
        // Keep trunks, low branches and lights outside their sight lines.
        const northbound = rot===PI/2
        const px=hero ? (northbound?[18,39,56.5,82]:[16,37,61,82])[i]
          : (northbound?[16,35,50,79]:[16,35,57,79])[i]+random()*3
        const height=hero ? [9,10,9.8,10][i] : (northbound?9:7)+random()*3
        tree(px,northbound&&i===2?6.34:5.85,height,hero?foliage[(i+(rot>0?2:0))%foliage.length]:undefined)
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

  return function update(x,z){
    sky.position.set(x,0,z)
    for (const zone of zones){
      const dx = Math.max(0,Math.abs(x-zone.x)-zone.w)
      const dz = Math.max(0,Math.abs(z-zone.z)-zone.d)
      const dist = dx*dx+dz*dz
      zone.buildings.visible = dist<64*64
      zone.trim.visible = dist<40*40
      zone.distant.visible = !zone.buildings.visible && dist<237*237
    }
  }
}
