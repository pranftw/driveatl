import * as T from 'three'
import {group, box, mesh, label, paintText, batch} from './models.js'

const ink=0x202c39, rubber=0x14202c, glass=0x314d69, steel=0xbac7ce
const yellow=0xffb600, white=0xfffcf1, red=0xd41422
const {PI,cos,sin} = Math
const contact=new T.MeshBasicMaterial({color:0x182032,transparent:true,opacity:.32,depthWrite:false})

function drum(p,c,x,y,z,r,len,n=12) {
  return mesh(p,new T.CylinderGeometry(r,r,len,n),c,x,y,z)
}
function lens(p,c,x,y,z,r,len=.03) {
  const m=drum(p,c,x,y,z,r,len)
  m.rotation.x=PI/2
  return m
}
function beacon() {
  return new T.MeshBasicMaterial({color:0x720f14})
}
function flash(lights,t,active) {
  lights.forEach((m,i)=>m.color.setHex(active && ((t%.72<.36)===(i===0)) ? 0xff3123 : 0x710e14))
}

let busName, stopName
export function schoolBus(parent){
  const bus=group(parent)
  const lights=[beacon(),beacon()]
  box(bus,contact,0,.047,0,2.48,.009,8.93)
  box(bus,rubber,0,.61,-.08,2.29,.52,8.62)
  box(bus,yellow,0,1.81,-.8,2.46,2.55,7.32)
  box(bus,yellow,0,3.02,-.8,2.45,.43,7.36,.2)
  box(bus,0xffcf53,0,3.226,-.8,2.06,.031,7.01)
  // Cab and folding entry door. The front of the bus points down +Z.
  box(bus,ink,0,2.21,2.86,2.34,1.19,.052)
  for(const s of [-1,1]){
    box(bus,glass,s*.563,2.222,2.89,1.064,1.037,.025)
    box(bus,0x4d6b84,s*.563,2.62,2.913,1.054,.2,.021)
    box(bus,rubber,s*.546,1.886,2.923,.832,.028,.032).rotation.z=s*.23
    box(bus,ink,s*1.365,2.47,2.82,.408,.049,.053)
    box(bus,ink,s*1.53,2.24,2.82,.183,.476,.23,.055)
    box(bus,ink,s*1.226,2.19,-.8,.048,1.06,7.14)
    for(let i=0;i<8;i++){
      const wz=2.287-i*.885
      box(bus,glass,s*1.25,2.17,wz,.023,.92,.808)
      box(bus,steel,s*1.266,2.316,wz,.026,.052,.808)
    }
    for(const y of [.67,1.26,1.621,2.756])box(bus,rubber,s*1.235,y,-.8,.029,.087,7.174)
    for(const wz of [-2.65,3.29]){
      box(bus,yellow,s*.98,1.014,wz,.566,.213,1.558,.094)
      for (const [r,w,c] of [[.484,.346,rubber],[.292,.361,steel],[.216,.369,ink],[.126,.376,steel]]){
        drum(bus,c,s*1.097,.491,wz,r,w,16).rotation.z=PI/2
      }
    }
  }
  for(const wz of [2.54,2.063]){
    box(bus,rubber,-1.276,1.57,wz,.053,2.292,.479)
    box(bus,glass,-1.303,1.577,wz,.021,2.128,.396)
    box(bus,rubber,-1.322,1.626,wz,.024,.108,.41)
  }
  box(bus,yellow,0,1.037,3.534,1.732,1.081,1.591,.123)
  box(bus,ink,0,.991,4.325,1.16,.835,.066,.031)
  for(let i=0;i<7;i++)box(bus,steel,0,.686+i*.102,4.363,1.042,.032,.038)
  box(bus,rubber,0,.502,4.389,2.494,.356,.221,.053)
  box(bus,0xefede2,0,.51,4.508,.451,.16,.027)
  box(bus,rubber,0,.497,-4.416,2.489,.33,.17)
  box(bus,ink,0,1.581,-4.469,1.046,2.196,.054)
  box(bus,yellow,0,1.597,-4.5,.989,2.131,.026)
  box(bus,glass,0,2.124,-4.52,.91,.932,.012)
  for(let i=0;i<2;i++){
    const s=i*2-1
    box(bus,yellow,s*.97,.938,3.928,.56,.651,.789,.087)
    lens(bus,ink,s*.954,.936,4.313,.177,.077)
    lens(bus,0xfffada,s*.954,.936,4.361,.138)
    lens(bus,0xf88721,s*.954,1.225,4.307,.072)
    box(bus,glass,s*.855,2.13,-4.466,.524,.959,.051)
    for(const y of [.921,1.29])lens(bus,red,s*.927,y,-4.494,.134)
    for(const z of [2.877,-4.487]){
      const dz=Math.sign(z)
      box(bus,ink,s*.873,2.946,z,.586,.313,.048,.033)
      lens(bus,lights[i],s*1.019,2.946,z+dz*.04,.117)
      lens(bus,0xd57911,s*.743,2.946,z+dz*.04,.117)
    }
  }
  busName??=paintText((ctx,w,h)=>{
    ctx.fillStyle='#10151b'
    ctx.font='900 74px Arial'
    ctx.textAlign='center'
    ctx.fillText('SCHOOL BUS',w/2,h*.738,w*.97)
  })
  label(bus,busName,0,2.953,2.914,1.067,.305)
  label(bus,busName,0,2.953,-4.519,1.067,.305).rotation.y=PI
  batch(bus)

  const arm=group(bus,1.314,1.62,1.758)
  box(arm,ink,.262,0,0,.528,.158,.063)
  const disk=lens(arm,red,.677,0,0,.524,.071,8)
  disk.rotation.y=PI/8
  stopName??=paintText((ctx,w,h)=>{
    ctx.beginPath()
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4
      ctx.lineTo(w*(.5+.478*cos(a)),h*(.5+.478*sin(a)))
    }
    ctx.closePath()
    ctx.strokeStyle='#fff'
    ctx.lineWidth=9
    ctx.stroke()
    ctx.fillStyle='#fff'
    ctx.font='bold 95px Arial'
    ctx.textAlign='center'
    ctx.fillText('STOP',w/2,h*.588,w*.808)
  },384,384)
  for(const s of [-1,1]){
    label(arm,stopName,.677,0,.039*s,1.048,1.048).rotation.y=s<0?PI:0
    lens(arm,lights[0],.677,.313,.056*s,.074,.039)
    lens(arm,lights[1],.677,-.313,.056*s,.074,.039)
  }
  batch(arm)
  bus.userData.update=(t,active)=>{
    arm.rotation.y=active?0:PI/2
    flash(lights,t,active)
  }
  bus.userData.update(0,false)
  return bus
}

export function pedestrian(parent) {
  const person=group(parent), hips=group(person,0,.91,0)
  const skin=0xac6941, jacket=0xef6430, jeans=0x274864, hair=0x352c31
  const head=group(hips,0,.674,0)
  box(person,contact,0,.039,0,.48,.013,.376)
  box(hips,jeans,0,.008,0,.226,.189,.334,.046)
  box(hips,jacket,.004,.294,0,.263,.545,.397,.071)
  box(hips,0xff874a,.074,.51,0,.253,.186,.408,.074)
  box(hips,skin,0,.586,0,.139,.184,.153,.056)
  box(hips,0x244f65,.173,.333,0,.183,.387,.349,.068)
  box(hips,0x33748a,.266,.258,0,.062,.192,.278,.03)
  box(head,skin,-.041,.049,0,.234,.258,.219,.085)
  box(head,hair,-.023,.161,0,.288,.145,.244,.061)
  box(head,hair,.043,.083,0,.148,.198,.23,.044)
  box(head,skin,-.163,.038,0,.045,.056,.054,.013)
  const limbs=[]
  for(let s of [-1,1]){
    box(head,hair,-.147,.076,s*.064,.031,.025,.017)
    box(head,skin,-.006,.052,s*.11,.046,.068,.022,.009)
    box(hips,ink,-.051,.428,s*.153,.237,.274,.045,.019)
    const arm=group(hips,0,.478,s*.232)
    const elbow=group(arm,0,-.282,0)
    const thigh=group(hips,0,.001,s*.1)
    const knee=group(thigh,0,-.41,0)
    box(arm,jacket,0,-.114,0,.144,.324,.141,.058)
    box(elbow,jacket,0,-.099,0,.113,.274,.117,.045)
    box(elbow,skin,0,-.278,0,.101,.154,.092,.04)
    box(thigh,jeans,0,-.197,0,.165,.455,.142,.051)
    box(knee,jeans,0,-.168,0,.126,.437,.126,.042)
    box(knee,ink,-.047,-.396,0,.243,.118,.129,.039)
    box(knee,white,-.047,-.441,0,.243,.042,.127,.012)
    limbs.push({arm,elbow,thigh,knee,s})
    for(const part of [arm,elbow,thigh,knee]) batch(part)
  }
  batch(hips)
  batch(head)
  person.userData.update=(t,active)=>{
    const phase=t*6.12
    const stride=active?sin(phase):0
    hips.position.y=.924-.05*stride*stride
    hips.rotation.y=.089*stride
    head.rotation.y=active?-.075*stride:.48
    for(const {arm,elbow,thigh,knee,s} of limbs){
      const swing=s*stride
      arm.rotation.z=.33*swing+.091
      elbow.rotation.z=-.316+.103*swing
      thigh.rotation.z=-.404*swing-(active?.095:0)
      knee.rotation.z=active?.137+.61*Math.max(0,s*cos(phase)):.02
    }
  }
  person.userData.update(0,false)
  return person
}

export function commuterTrain(parent) {
  const train=group(parent)
  box(train,contact,0,.064,0,34,.026,2.95)
  for(const s of [-1,1]){
    const x=8.61*s
    box(train,0x667788,x,.747,0,16.04,.674,2.708)
    box(train,0xd3dce0,x,2.293,0,16.68,2.969,3.1,.221)
    box(train,steel,x,3.843,0,14.2,.38,2.448,.142)
    box(train,ink,x,2.654,0,16.715,1.398,3.153,.14)
    box(train,ink,x+s*8.366,2.284,0,.081,2.544,2.692)
    box(train,glass,x+s*8.427,2.58,0,.04,1.212,2.463)
    box(train,0xe1e6ed,x+s*8.358,1.337,0,.095,.701,2.934)
    for(const side of [-1,1]){
      const z=side*1.572
      box(train,0xfff8d2,x+s*8.422,1.48,side*1.116,.051,.143,.357)
      for(const [j,c] of [0x2987c2,0xe06b27,0xffc833].entries()){
        box(train,c,x,1.693-j*.144,z,16.37,.147,.065)
      }
      for(let i=-7;i<=7;i++){
        const dx=x+i*1.057
        if(i%5===0){
          box(train,0xb6c5cb,dx,2.101,z,1.352,2.431,.093)
          for(const k of [-1,1])box(train,glass,dx+k*.324,2.62,z+side*.055,.522,1.114,.03)
          box(train,ink,dx,2.088,z+side*.066,.034,2.424,.023)
        }else box(train,glass,dx,2.657,z,.865,1.13,.038)
      }
      const ax=x+side*5.4
      box(train,rubber,ax,.53,0,2.934,.471,2.651)
      for(const dir of [-1,1]){
        lens(train,rubber,ax+dir*.962,.48,0,.44,2.771)
        lens(train,steel,ax+dir*.962,.48,0,.269,2.811)
      }
    }
  }
  box(train,ink,0,2.023,0,.656,2.565,2.44)
  batch(train)
  // The caller controls the train's position along the track.
  train.userData.update=()=>{}
  return train
}

export function crossingGate(parent){
  const gate=group(parent)
  const lights=[beacon(),beacon()]
  drum(gate,steel,0,1.561,0,.089,3.12)
  box(gate,steel,0,.24,0,.572,.456,.572)
  box(gate,0x8d9aa5,0,1.064,0,.467,.579,.435)
  box(gate,ink,0,2.659,0,1.174,.09,.108)
  for(let i=0;i<2;i++){
    const x=i===0?-.351:.351
    lens(gate,white,x,2.685,.126,.305,.053)
    lens(gate,rubber,x,2.685,.164,.285,.092)
    lens(gate,lights[i],x,2.685,.218,.192)
    box(gate,ink,x,2.896,.295,.42,.06,.31)
  }
  batch(gate)
  const arm=group(gate,0,1.132,.266)
  box(arm,white,-2.7,0,0,5.4,.178,.091)
  for(let i=0;i<7;i++){
    box(arm,red,-.409-i*.768,0,0,.365,.1785,.099)
  }
  for(let i=0;i<3;i++)lens(arm,lights[i%2],-.77-2.25*i,.145,.037,.071,.104)
  batch(arm)
  gate.userData.update=(t,active)=>{
    arm.rotation.z=active?0:-1.493
    flash(lights,t,active)
  }
  gate.userData.update(0,false)
  return gate
}
