import * as T from 'three'
import {group,box,mesh,batch,label,paintText} from './models.js'

// An interpretation of 660 Peachtree, built for the view along the sidewalk.
// The two faces of the blade share one texture and one clock for the chase lights.
function blade(){
  const mat=paintText((c,w,h)=>{
    const red=c.createLinearGradient(0,0,w,0)
    for(const [offset,color] of [[0,'#7b1021'],[.32,'#eb2b2a'],[.73,'#c61420'],[1,'#7b1021']])red.addColorStop(offset,color)
    c.fillStyle=red
    c.fillRect(0,0,w,h)
    c.strokeStyle='#ffb958'
    c.lineWidth=4
    c.strokeRect(19,18,w-38,h-36)
    c.textAlign='center'
    c.textBaseline='middle'
    c.font='900 254px Arial, sans-serif'
    for(const [i,ch] of [...'FOX'].entries()){
      c.save()
      c.translate(w/2,224+i*301)
      c.scale(1,1.46)
      c.fillStyle='#610b15'
      c.fillText(ch,4,7,w-68)
      c.lineWidth=8
      c.strokeStyle='#ff8f26'
      c.strokeText(ch,0,0,w-68)
      c.fillStyle='#fff7ca'
      c.fillText(ch,0,0,w-68)
      c.restore()
    }
    c.fillStyle='#fff8d0'
    c.shadowColor='#ffe064'
    c.shadowBlur=8
    for(const x of [9,w-9])for(let y=8;y<h;y+=16){
      c.beginPath()
      c.arc(x,y,4.8,0,Math.PI*2)
      c.fill()
    }
    for(const y of [9,h-9])for(let x=25;x<w-13;x+=16)c.fillRect(x-4,y-4,8,8)
  },284,1024)
  mat.transparent=false
  if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    const chase={value:0}
    mat.onBeforeRender=()=>{chase.value=performance.now()/110}
    mat.onBeforeCompile=shader=>{
      shader.uniforms.chase=chase
      shader.fragmentShader='uniform float chase;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        if (abs(vMapUv.x - 0.5) > 0.44) {
          float bulb = floor(vMapUv.y * 64.);
          diffuseColor.rgb *= .68 + .47*cos(bulb*1.571-chase);
        }`)
    }
  }
  return mat
}
function marquee(){
  const mat=paintText((c,w,h)=>{
    c.fillStyle='#fff4c9'
    c.fillRect(0,0,w,h)
    c.fillStyle='#201d24'
    c.font='bold 67px Arial, sans-serif'
    c.textAlign='center'
    c.fillText('THE FABULOUS FOX',w/2,84,w-60)
    c.font='bold 41px Arial, sans-serif'
    c.fillText('A T L A N T A    •    1 9 2 9',w/2,139)
    for(const y of [0,h-18]){
      c.fillStyle='#d85521'
      c.fillRect(0,y,w,18)
      c.fillStyle='#ffffd9'
      for(let x=5;x<w;x+=18)c.fillRect(x,y+3,10,11)
    }
  },960,178)
  mat.transparent=false
  return mat
}

export function foxTheatre(parent){
  const root=group(parent)
  const wall=0xd1a47e,limestone=0xffe4b7,brick=0x9e5837,trim=0xb58259,
    patina=0x367770,gold=0xeaa444,red=0xb7221c,glass=0x294050,bronze=0x442e29
  const block=(...args)=>box(root,...args)
  const drum=(x,y,z,top,bottom,h,color)=>mesh(root,new T.CylinderGeometry(top,bottom,h,16),color,x,y,z)
  // Reusable pointed window recess with a splayed surround.
  const arch=new T.Shape()
  arch.moveTo(-.5,0).lineTo(-.5,.53)
  arch.bezierCurveTo(-.5,.79,-.14,.91,0,1)
  arch.bezierCurveTo(.14,.91,.5,.79,.5,.53)
  arch.lineTo(.5,0)
  const archFace=new T.ShapeGeometry(arch,5)
  function arcade(x,y,z,width,height,side=0){
    const dx=side, dz=side?0:-1
    for(const [d,c,r] of [[.02,limestone,1],[.055,brick,.89],[.09,glass,.75]]){
      const a=mesh(root,archFace,c,x+d*dx,y,z+d*dz)
      a.scale.set(width*r,height*(.5+r*.5),1)
      a.rotation.y=side?side*Math.PI/2:Math.PI
    }
    block(bronze,x+.125*dx,y+.36*height,z+.125*dz,.11,.72*height,.11)
    block(bronze,x+.125*dx,y+.52*height,z+.125*dz,side?.1:.72*width,.11,side?.72*width:.1)
  }
  function cupola(x,y,z,r){
    drum(x,y+.22*r,z,r,1.04*r,.44*r,brick)
    drum(x,y+.51*r,z,1.1*r,1.1*r,.14*r,limestone)
    const cap=mesh(root,new T.SphereGeometry(r,16,5,0,2*Math.PI,0,Math.PI/2),patina,x,y+.58*r,z)
    cap.scale.y=1.15
    drum(x,y+2.06*r,z,.014,.088*r,.98*r,gold)
    mesh(root,new T.SphereGeometry(.11*r,8,6),gold,x,y+2*r,z)
  }
  block(wall,0,6.65,13.3,51.6,13.3,26)
  block(brick,0,9.7,17,41,14,18)
  block(trim,0,16.7,17,41.3,.5,18.3)
  for(const [y,c,h] of [[.54,trim,1.08],[4.9,brick,.28],[5.2,limestone,.35],[11.8,brick,.21],[12.3,limestone,.44],[13.2,trim,.36]])
    block(c,0,y,13.3,51.9,h,26.33)
  // Terracotta and green tile frieze with corner rosettes.
  block(patina,0,12.74,.31,51.6,.45,.11)
  for(let i=-31;i<=31;i++)block(gold,i*.813,12.74,.23,.24,.24,.075).rotation.z=.785
  for(let x=-24;x<=24;x+=4){
    if(x===16)continue
    arcade(x,5.91,.3,2.74,5.1)
    block(limestone,x,5.91,.095,3.1,.21,.59)
    arcade(x,.16,.3,3.52,4.65)
    block(bronze,x,1.42,.16,2.79,2.8,.13)
    for(const s of [-1,1]){
      block(glass,x+s*.67,1.61,.05,1.17,2.22,.14)
      block(gold,x+s*.19,1.33,-.05,.046,.54,.064)
      block(trim,x+s*.67,.45,-.035,1.15,.17,.055)
    }
    if(x!==-24){
      block(limestone,x-2,10.47,.22,.75,.75,.24).rotation.z=.785
      block(patina,x-2,10.47,.101,.49,.49,.09).rotation.z=.785
      block(gold,x-2,10.47,.052,.24,.24,.09)
    }
    block(limestone,x,13.54,.69,1.1,.66,.85)
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const z=3+4*i
      arcade(s*25.8,5.91,z,2.72,5.1,s)
      arcade(s*25.8,1.12,z,2.33,3.63,s)
      block(limestone,s*25.28,13.54,z,.85,.66,1.1)
    }
    // Two low domes frame the loggia above the ticket doors.
    const x=s*6
    block(trim,x,7.35,.35,1.55,14.7,1.55)
    for(const y of [5.2,12.34,14.6])block(limestone,x,y,.35,1.86,.39,1.86)
    cupola(x,14.8,.35,.84)
    block(brick,x*.9,2.17,.15,.59,4.34,.9)
  }
  block(wall,0,13.8,.93,10.8,2.64,1.66)
  block(limestone,0,15,.93,10.9,.35,1.85)
  for(let i=-6;i<=6;i++)arcade(.77*i,12.64,.1,.7,1.91)

  // Octagonal minaret and open upper lantern.
  const mx=16
  block(trim,mx,7.78,2.42,5.32,15.56,5)
  for(let i=-1;i<=1;i++)arcade(mx+1.52*i,6,-.08,1.37,6.07)
  arcade(mx,.18,-.08,4.23,5.1)
  for(let i=-2;i<=2;i++){
    block(brick,mx+i,13.66,-.112,.74,.74,.122).rotation.z=.785
    block(limestone,mx+i,13.66,-.19,.57,.57,.04).rotation.z=.785
    block(patina,mx+i,13.66,-.22,.36,.36,.04)
  }
  block(limestone,mx,5.28,-.16,5.47,.26,.43)
  block(limestone,mx,15.45,2.42,5.72,.53,5.42)
  drum(mx,17.66,2.42,1.99,2.4,4.05,wall)
  for(const y of [16.17,18.78,19.11])drum(mx,y,2.42,2.43-(y-16)*.1,2.48-(y-16)*.1,.19,brick)
  drum(mx,19.7,2.42,2.55,2.07,.71,trim)
  drum(mx,20.06,2.42,2.56,2.56,.3,limestone)
  drum(mx,21.51,2.42,1.39,1.39,2.69,bronze)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    drum(mx+1.58*Math.cos(a),21.51,2.42+1.58*Math.sin(a),.13,.13,2.69,limestone)
  }
  cupola(mx,22.82,2.42,1.85)
  cupola(-16,13.35,4.55,3.65)

  // Suspended illuminated marquee. Keep the whole cantilever within 4.3 m.
  block(bronze,0,4.15,-1.93,10.98,.33,4.52)
  block(red,0,5.16,-1.93,10.79,1.79,4.46)
  for(const y of [4.32,6.05])block(gold,0,y,-1.93,11.08,.17,4.59)
  for(let i=0;i<5;i++)block(0xffdd89,0,3.97,-.66-i*.74,10.31,.07,.17)
  const front=marquee(), sign=blade()
  label(root,front,0,5.16,-4.18,10.72,1.61).rotation.y=Math.PI
  block(red,0,12.08,-2.23,.64,12.12,3.66)
  block(gold,0,12.08,-4.07,.35,12.11,.12)
  for(const side of [-1,1]){
    label(root,front,5.41*side,5.16,-2.18,3.88,1.61).rotation.y=side*Math.PI/2
    label(root,sign,.33*side,12.08,-2.23,3.63,12.12).rotation.y=side*Math.PI/2
  }
  for(let i=0;i<3;i++)block(i===1?red:gold,0,18.24+i*.27,-2.23,.76,.27,3.79-i*.94)
  for(const y of [8,13,17])block(bronze,0,y,0,.25,.28,1)
  batch(root)
  return root
}
