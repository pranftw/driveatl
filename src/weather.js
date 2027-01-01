import * as T from 'three'

// The city and freeway share a horizon. Swap only the sky materials so the
// daytime palette and lighting can be restored without rebuilding the scene.
function makeSky(scene){
  const sky=scene.getObjectByName('Atlanta skyline')
  if(!sky)return ()=>{}
  const dome=sky.children.find(m=>m.isMesh)
  const skyline=sky.children.find(m=>m.isGroup)
  const clear=dome.material
  const evening=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:clear.vertexShader,
    fragmentShader:`
      varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        vec3 horizon=vec3(.21,.161,.152);
        vec3 dusk=vec3(.093,.124,.173);
        vec3 blue=vec3(.023,.045,.081);
        vec3 color=mix(horizon,dusk,smoothstep(-.018,.115,d.y));
        color=mix(color,blue,smoothstep(.04,.31,d.y));
        vec2 cell=vec2(atan(d.x,d.z),asin(d.y))*77.;
        vec2 p=fract(cell)-.5;
        float seed=fract(sin(dot(floor(cell),vec2(12.9898,78.233)))*43758.54);
        color+=0.42*smoothstep(.981,1.,seed)*smoothstep(.09,.25,d.y)*(1.-smoothstep(.02,.13,length(p)));
        float r=distance(d,normalize(vec3(-.132,.178,-1.)));
        color+=vec3(.25,.33,.42)*exp(-r*39.);
        color=mix(color,vec3(.77,.76,.68),1.-smoothstep(.018,.020,r));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })
  const mist=new T.MeshBasicMaterial({color:0xb5c7cd,side:T.BackSide,fog:false,depthWrite:false})
  const clouds=new T.MeshBasicMaterial({color:0x4d5885,vertexColors:true,fog:false})
  const lit=new T.ShaderMaterial({
    vertexShader:`
      varying vec3 where;
      varying vec3 tint;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        where=p.xyz;
        tint=instanceColor;
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 where;
      varying vec3 tint;
      void main(){
        vec3 c=vec3(.016,.025,.053)+vec3(.042,.071,.155)*tint;
        vec2 grid=vec2((where.x+where.z)/2.4,where.y/3.6);
        vec2 local=fract(grid);
        float seed=fract(sin(dot(floor(grid),vec2(18.21,7.49)))*1534.32);
        float lit=step(.54,seed)*step(.32,local.x)*step(.38,local.y)*step(local.y,.85);
        c=mix(c,seed>.74?vec3(.92,.56,.25):vec3(.3,.51,.85),lit*.52);
        if(where.y>87. && abs(where.x+18.)<8.)c=vec3(.89,.42,.12);
        if(where.y>114.)c=vec3(1.,.06,.048);
        if(where.y>76. && abs(where.x-34.)<11.)c=vec3(.42,.63,1.);
        c=mix(vec3(.093,.124,.16),c,smoothstep(.0,42.,where.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
  const daylight=skyline.children.map(m=>m.material)
  return mode=>{
    dome.material=mode==='night'?evening:mode==='fog'?mist:clear
    skyline.visible=mode!=='fog'
    skyline.children.forEach((mesh,i)=>{
      mesh.material=mode==='night'?(mesh.name==='cloud'?clouds:lit):daylight[i]
    })
  }
}

// A single draw call per set of lights. Screen-facing halos fade with distance,
// while ground pools are world-space ellipses parallel to the asphalt.
function lights(parent,capacity,tint,ground=false,diffuse=false){
  const geo=new T.PlaneGeometry(1,1)
  const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{hue:{value:new T.Color(tint)},strength:{value:1},reach:{value:110}},
    vertexShader:`
      varying vec2 v;
      varying float opacity;
      uniform float reach;
      void main(){
        v=uv*2.-1.;
        vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        opacity=1.-smoothstep(reach*.39,reach,-p.z);
        ${ground?
          'p=modelViewMatrix*instanceMatrix*vec4(position,1.);':
          'p.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);'}
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 v;
      varying float opacity;
      uniform vec3 hue;
      uniform float strength;
      void main(){
        float r=length(v);
        float power=${diffuse?'pow(max(1.-r*r,0.),5.)':ground?
          'pow(max(1.-r*r,0.),3.)':
          'exp(-6.*r)+.66*exp(-32.*r)+.52*(1.-smoothstep(.045,.105,r))'};
        gl_FragColor=vec4(hue,opacity*power*strength);
      }`
  })
  const bank=new T.InstancedMesh(geo,mat,capacity)
  bank.count=0
  bank.frustumCulled=false
  bank.renderOrder=12
  parent.add(bank)
  const part=new T.Object3D()
  let moved=false
  function place(x,y,z,width,height,heading=0){
    if(bank.count===capacity)return
    moved=true
    part.position.set(x,y,z)
    part.scale.set(width,height,1)
    part.rotation.set(ground?-Math.PI*.5:0,-heading,0,'YXZ')
    part.updateMatrix()
    bank.setMatrixAt(bank.count++,part.matrix)
  }
  return {
    place,
    reset(){bank.count=0},
    refresh(strength,reach){
      bank.visible=strength>0&&bank.count>0
      if(moved)bank.instanceMatrix.needsUpdate=true
      moved=false
      mat.uniforms.strength.value=strength
      mat.uniforms.reach.value=reach
    }
  }
}

function nightWindows(scene,parent){
  const block=scene.getObjectByName('Neighborhoods')
  if(!block)return ()=>{}
  const windows=new Set([0x436476,0x4d6872,0x385a70,0x32536b,0x38596a,0x3a5866])
  const halo=lights(parent,144,0xffdfaa)
  const pool=lights(parent,144,0xffca87,true)
  const palette=[]
  const color=new T.Color(), matrix=new T.Matrix4(), pos=new T.Vector3()
  block.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.name!=='cube')return
    const source=mesh.instanceColor.array
    let evening
    for(let i=0;i<mesh.count;i++){
      mesh.getColorAt(i,color)
      const shade=color.getHex()
      const lamp=shade===0xfff9d6
      if(!lamp&&!windows.has(shade))continue
      mesh.getMatrixAt(i,matrix)
      pos.setFromMatrixPosition(matrix)
      const seed=Math.abs(Math.sin(pos.x*3.37+pos.y*11.9+pos.z*4.28)*713.41)%1
      if(lamp){
        halo.place(pos.x,pos.y-.089,pos.z,3.76,3.76)
        pool.place(pos.x,.037,pos.z,12.7,12.7)
      }else if(seed<.51)continue
      // Values above one emulate emissive windows under blue ambient light.
      // Reuse the instanced geometry for both the near and far streets.
      evening??=source.slice()
      if(lamp)color.setRGB(14,7,1.9)
      else if(seed<.65)color.setRGB(1.48,1.78,2.39)
      else color.setRGB(6.6,2.69,.61).multiplyScalar(.55+seed*.4)
      color.toArray(evening,i*3)
    }
    if(evening)palette.push({mesh,clear:source.slice(),evening})
  })
  halo.refresh(1,98)
  pool.refresh(.154,88)
  return active=>{
    for(const {mesh,clear,evening} of palette){
      mesh.instanceColor.array.set(active?evening:clear)
      mesh.instanceColor.needsUpdate=true
    }
  }
}

function trafficLights(parent){
  const halo=lights(parent,64,0xfff2ce)
  const pool=lights(parent,32,0xffecba,true)
  const brakes=lights(parent,2,0xff3a2c)
  return s=>{
    const fog=s.m.weather==='fog'
    halo.reset()
    pool.reset()
    brakes.reset()
    for(const vehicle of s.traffic){
      if(vehicle.visible===false)continue
      const {x,z,h}=vehicle
      const sin=Math.sin(h), cos=Math.cos(h)
      for(const side of [-1,1]){
        const sx=x+2.34*sin+side*.615*cos, sz=z-2.34*cos+side*.615*sin
        // Rear-facing brake lamps stay visible through mist while the
        // headlight bloom sits behind the lead vehicle.
        if(s.m.queue&&vehicle.brake)brakes.place(x+side*.66,.82,z+2.28,1.35,1.1)
        if(!s.m.queue)halo.place(sx,.63,sz,1.73,1.35)
      }
      pool.place(x+8*sin,.042,z-8*cos,5.4,14,h)
    }
    brakes.refresh(.89,58)
    halo.refresh(fog ? .86 : 1.2,fog?57:104)
    pool.refresh(fog ? .072 : .17,fog?56:90)
  }
}

// One unshadowed light catches the sides of vehicles and pedestrians. Two
// projected beams model the asymmetric cutoff of dipped headlights without
// adding any shadow maps or full-screen post-processing passes.
function headlights(parent){
  const lamps=new T.Group()
  parent.add(lamps)
  const spot=new T.SpotLight(0xfff1cd,0,48,.486,.76,.56)
  spot.position.set(0,.77,-2.3)
  lamps.add(spot,spot.target)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{high:{value:0},fog:{value:0}},
    vertexShader:`
      varying vec2 beam;
      void main(){
        beam=vec2(position.x,position.y+46.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 beam;
      uniform float high;
      uniform float fog;
      void main(){
        float x=beam.x, d=beam.y;
        float range=mix(35.+4.*smoothstep(-2.,1.5,x),85.,high);
        range=mix(range,22.,fog);
        float width=.23+sqrt(d)*mix(1.05,.84,high);
        float offset=.63+.036*d;
        float left=exp(-pow(abs((x+offset)/width),2.));
        float right=exp(-pow(abs((x-offset)/width),2.));
        float span=(left+right)*.54;
        float nearFade=smoothstep(0.,2.6,d);
        float cutoff=1.-smoothstep(.31*range,range,d);
        float peak=mix(.31,.42,high);
        float power=peak*span*nearFade*cutoff;
        gl_FragColor=vec4(mix(vec3(1.,.901,.729),vec3(.92,.96,1.),high),power);
      }`
  })
  const beams=new T.Mesh(new T.PlaneGeometry(34,92),material)
  beams.position.set(0,.053,-48.21)
  beams.rotation.x=-Math.PI/2
  beams.renderOrder=12
  lamps.add(beams)
  const backscatter=lights(lamps,1,0xfff5df,false,true)
  backscatter.place(0,2.1,-10.3,31,5.7)
  const tail=lights(lamps,2,0xff381e)
  const brake=lights(lamps,2,0xff2d19,true)
  for(const side of [-1,1]){
    tail.place(.555*side,.78,2.267,1.37,.56)
    brake.place(.62*side,.036,2.36,2.16,2.46)
  }
  return s=>{
    const high=s.lamps==='high'
    const on=high||s.lamps==='low'
    const fog=s.m.weather==='fog'
    lamps.position.set(s.car.x,0,s.car.z)
    lamps.rotation.y=-s.car.h
    spot.intensity=on?(high?14:9):0
    spot.color.setHex(high?0xe9f4ff:0xffefcd)
    spot.distance=fog?27:high?89:40
    spot.target.position.set(.38,high?1.6:.12,-16)
    beams.visible=on
    material.uniforms.high.value=Number(high)
    material.uniforms.fog.value=Number(fog)
    backscatter.refresh(fog&&high ? .236 : 0,100)
    tail.refresh(s.car.brake ? .76 : on ? .35 : 0,28)
    brake.refresh(s.car.brake ? .21 : 0,28)
  }
}

function effects(scene,sun,hemi){
  const original={
    fog:scene.fog,sun:sun.color.clone(),intensity:sun.intensity,
    sky:hemi.color.clone(),ground:hemi.groundColor.clone(),ambient:hemi.intensity
  }
  const evening=new T.Fog(0x566373,25,145)
  const mist=new T.Fog(0xb5c7cd,4,74)
  const root=new T.Group(), streetlights=new T.Group()
  root.name='Low visibility'
  scene.add(root)
  root.add(streetlights)
  const sky=makeSky(scene)
  const windows=nightWindows(scene,streetlights)
  const traffic=trafficLights(root)
  const player=headlights(root)
  let last
  function switchMode(mode){
    const night=mode==='night', fog=mode==='fog'
    root.visible=night||fog
    streetlights.visible=night
    sky(mode)
    windows(night)
    scene.fog=night?evening:fog?mist:original.fog
    sun.color.set(night?0xb6ceff:fog?0xe8f0ee:original.sun)
    sun.intensity=night ? .56 : fog ? .47 : original.intensity
    hemi.color.set(night?0xb6c8da:fog?0xd8e2f4:original.sky)
    hemi.groundColor.set(night?0x858998:fog?0xc4c9ce:original.ground)
    hemi.intensity=night ? .69 : fog ? 1.91 : original.ambient
  }
  return s=>{
    const mode=s.m.weather
    if(last!==mode){
      switchMode(mode)
      last=mode
    }
    if(!root.visible)return
    const glare=s.lamps==='high'
    mist.far=glare?40:74
    mist.near=glare?1:4
    player(s)
    traffic(s)
  }
}

export function createWeather(scene,sun,hemi){
  let apply
  return s=>{
    if(!apply&&s.m.weather)apply=effects(scene,sun,hemi)
    apply?.(s)
  }
}
