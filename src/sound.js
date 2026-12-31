// Vehicle and road synthesis adapted from Ocean Drive by Prasenjit (StarKnightt).
// See LICENSE.oceandrive.md for the MIT license and original source links.
import {config} from './vehicle.js'

const clamp = v => Math.max(0,Math.min(v,1))
const random = () => Math.random()*2-1
function chain(...nodes){
  for(let i=1;i<nodes.length;i++)nodes[i-1].connect(nodes[i])
  return nodes[nodes.length-1]
}

// Pink noise uses Paul Kellet's refined filter. Blend the extra tail back into
// the head at equal power to keep the cabin quiet at the loop seam.
function noise(ctx,kind){
  const count=Math.floor(3.11*ctx.sampleRate)
  const fade=Math.floor(.15*ctx.sampleRate)
  const samples=new Float32Array(count+fade)
  let last=0, b0=0, b1=0, b2=0, b3=0, b4=0, b5=0, b6=0
  for(let i=0;i<samples.length;i++){
    const w=random()
    if(kind==='brown'){
      last=(last+.02*w)/1.02
      samples[i]=last*3.6
    }else if(kind==='pink'){
      b0=.99886*b0+w*.0555179
      b1=.99332*b1+w*.0750759
      b2=.969*b2+w*.153852
      b3=.8665*b3+w*.3104856
      b4=.55*b4+w*.5329522
      b5=-.7616*b5-w*.016898
      samples[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11
      b6=w*.115926
    }else samples[i]=w
  }
  for(let i=0;i<fade;i++){
    const a=i/fade*Math.PI/2
    samples[i]=samples[i]*Math.sin(a)+samples[count+i]*Math.cos(a)
  }
  const buffer=ctx.createBuffer(1,count,ctx.sampleRate)
  buffer.copyToChannel(samples.subarray(0,count),0)
  const source=ctx.createBufferSource()
  source.buffer=buffer
  source.loop=true
  source.start()
  return source
}

function exhaustWave(ctx){
  const n=90, re=new Float32Array(n), im=new Float32Array(n)
  for(let k=1;k<n;k++){
    im[k]=k**(-.62)*(1+.8*Math.exp(-(((k-7)/3)**2)))*(k%2?1:.75)
  }
  return ctx.createPeriodicWave(re,im)
}

function switchClick(ctx,frequency){
  const sr=ctx.sampleRate, n=Math.floor(sr*.043)
  const buffer=ctx.createBuffer(1,n,sr), data=buffer.getChannelData(0)
  for(let i=0;i<n;i++){
    const t=i/sr
    data[i]=(.44*random()+.56*Math.sin(2*Math.PI*frequency*t))*Math.exp(-t/.006)
      + .21*Math.sin(2*Math.PI*423*t)*Math.exp(-t/.012)
  }
  return buffer
}

function mix(ctx){
  function gain(level=0){
    const node=ctx.createGain()
    node.gain.value=level
    return node
  }
  function filter(type,hz,q=.7){
    const node=ctx.createBiquadFilter()
    node.type=type
    node.frequency.value=hz
    node.Q.value=q
    return node
  }
  function osc(hz,type='sine'){
    const node=ctx.createOscillator()
    node.frequency.value=hz
    node.type=type
    node.start()
    return node
  }
  function shape(drive){
    const node=ctx.createWaveShaper()
    node.curve=Float32Array.from({length:512},(_,i)=>Math.tanh((i/511*2-1)*drive))
    return node
  }
  const master=gain()
  chain(master,filter('highpass',27),ctx.destination)
  const white=noise(ctx,'white'), pink=noise(ctx,'pink'), brown=noise(ctx,'brown')
  function tap(source,fx,dest=master){
    const level=gain()
    chain(source,fx,level,dest)
    return level.gain
  }

  // One persistent six-cylinder engine. Its pulse, half order, intake and gated
  // exhaust share a firing frequency, avoiding per-frame oscillator creation.
  const motor=gain(), exhaust=osc(35), half=osc(17.5), gate=osc(35,'square')
  exhaust.setPeriodicWave(exhaustWave(ctx))
  const lp=filter('lowpass',285,.8), peak=filter('peaking',140,1.1)
  peak.gain.value=4
  chain(exhaust,shape(2),lp,peak,gain(.5),motor)
  chain(half,gain(.115),motor)
  const wobble=chain(osc(2.8),gain(6))
  wobble.connect(exhaust.detune)
  wobble.connect(half.detune)
  const rumble=tap(brown,filter('lowpass',320),motor)
  const intake=tap(pink,filter('bandpass',1250,.8),motor)
  chain(gate,gain(.055),rumble)
  motor.connect(master)

  const roll=tap(brown,filter('lowpass',160))
  const roar=tap(pink,filter('bandpass',650,.6))
  const air=tap(white,filter('bandpass',2800,.8))
  const scrub=tap(white,filter('bandpass',1400,1.2))
  const squeal=osc(1840), brake=gain()
  chain(osc(5.5),gain(35),squeal.detune)
  chain(squeal,brake,master)
  const passing=filter('bandpass',740,.59)
  const stereo=ctx.createStereoPanner?.()
  const traffic=tap(pink,passing,stereo||master)
  if(stereo)stereo.connect(master)

  // Slight detuning models the two vibrating diaphragms of the horn.
  const hornInput=gain(.25), horn=gain()
  for(const hz of [420,420*1.005,520,520*.996])osc(hz,'sawtooth').connect(hornInput)
  chain(hornInput,shape(3),filter('bandpass',950,1.3),horn,master)
  const ticks=[switchClick(ctx,835),switchClick(ctx,1230)]
  const relay=gain(.38)
  relay.connect(master)
  function click(lit){
    const node=ctx.createBufferSource()
    node.buffer=ticks[Number(lit)]
    node.connect(relay)
    node.start()
  }
  const targets=new Map()
  function target(param,value,tau=.06){
    if(targets.get(param)===value)return
    targets.set(param,value)
    param.setTargetAtTime(value,ctx.currentTime,tau)
  }
  let silent=true, lastBlink=null, gear=0, owner
  function mute(value){
    if(silent===value)return
    silent=value
    target(master.gain,value ? 0 : .37,value ? .014 : .055)
    if(value){
      lastBlink=null
      target(horn.gain,0,.01)
    }
  }
  function update(s,keys){
    const c=s.car
    const speed=Math.abs(c.speed)
    if(c!==owner){
      owner=c
      gear=0
      lastBlink=null
    }
    // Speed is in m/s. Overlapping shift thresholds stop the sound hunting
    // between gears while the player holds a steady posted speed.
    while(gear<4&&speed>[7,14,21,29][gear])gear++
    while(gear>0&&speed<[0,5.6,12,18,26][gear])gear--
    const load=s.cruise ? .32 : clamp(Math.abs(c.engine)/config.force)
    const rpm=Math.max(715,speed*[346,194,135,99,78][gear])+load*295
    const fire=rpm/20, rev=clamp((rpm-700)/5500), fast=clamp(speed/22)
    target(exhaust.frequency,fire,.093)
    target(half.frequency,fire/2,.093)
    target(gate.frequency,fire,.093)
    target(lp.frequency,278+rev*1260+load*550,.09)
    target(rumble,.07+.16*load+.06*rev)
    target(intake,.11*load*(.3+rev))
    target(motor.gain,.093+.124*load+.052*rev,.095)
    target(roll,.123*clamp(speed/6))
    target(roar,.041+.181*fast*fast)
    target(air,.034*fast*fast)
    target(scrub,c.brake ? .084*clamp(speed/5) : .043*clamp((Math.abs(c.steer)*speed-2)/2))
    target(brake.gain,c.brake&&speed>.55&&speed<5 ? .011*(1-speed/5) : 0,.04)
    target(horn.gain,keys.horn ? .31 : 0,keys.horn ? .012 : .023)

    // Pan the nearest vehicle relative to the driver's heading. Relative
    // velocity along the line of sight shifts the tire noise as it passes.
    let nearest=44, side=0, closing=0
    const sin=Math.sin(c.h), cos=Math.cos(c.h)
    for(const other of s.traffic){
      const dx=other.x-c.x,dz=other.z-c.z,d=Math.hypot(dx,dz)
      if(other.visible===false||d>=nearest)continue
      nearest=Math.max(1,d)
      side=(dx*cos+dz*sin)/nearest
      const vx=c.speed*sin-(other.v||0)*Math.sin(other.h)
      const vz=(other.v||0)*Math.cos(other.h)-c.speed*cos
      closing=(dx*vx+dz*vz)/nearest
    }
    const train=s.train===undefined?0:clamp(1-Math.hypot(s.train,c.z-s.m.z)/42)
    target(traffic,.24*(1-nearest/44)**2+.4*train)
    target(passing.frequency,train?215:740*343/(343-closing))
    if(stereo)target(stereo.pan,.83*(train?Math.sign(s.train)*train:side))

    // Same .8-second cycle and .44-second lit interval as the lamp meshes.
    const blink=c.signal?s.time%.8<.44:null
    if(blink!==null&&blink!==lastBlink)click(blink)
    lastBlink=blink
  }
  return {mute,update}
}

export function createSound(){
  let ctx,graph,suspendTimer,enabled=false,paused=false
  function enable(value){
    clearTimeout(suspendTimer)
    enabled=!!value
    if(enabled){
      try{
        const Audio=window.AudioContext||window.webkitAudioContext
        if(!Audio){enabled=false;return false}
        if(!graph){
          ctx=new Audio()
          graph=mix(ctx)
        }
        if(ctx.state!=='running')ctx.resume().catch(()=>{})
      }catch{
        ctx?.close().catch(()=>{})
        enabled=false
        graph=null
        return false
      }
    }else if(graph){
      graph.mute(true)
      // Fade first, then stop all processing. The next sound button gesture
      // resumes the same context, including on Safari.
      suspendTimer=setTimeout(()=>ctx.suspend().catch(()=>{}),140)
    }
    return enabled
  }
  function pause(value){
    paused=!!value
    if(paused)graph?.mute(true)
  }
  function update(s,keys={}){
    if(!enabled||!graph)return
    const quiet=paused||s.paused||s.done||s.impact
    graph.mute(!!quiet)
    if(!quiet)graph.update(s,keys)
  }
  return {enable,update,pause}
}
