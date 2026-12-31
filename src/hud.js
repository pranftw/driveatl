import {icon,logo} from './icons.js'
import {lessons,mph} from './lessons.js'
import {avenues,streets} from './roads.js'
export const $=id=>document.getElementById(id)
export const pad=n=>String(n).padStart(2,'0')
export const count=lessons.length+1
const pi=Math.PI
const hints=[['↑','Accelerate','forward'],['↓','Brake','brake'],['← →','Steer','steer'],['Q E','Signal','signal']]
const button=(act,title,ic)=>`<button type="button" class="iconbtn" title="${title}" aria-label="${title}" data-action="${act}">${icon(ic,21)}</button>`
export function shell(){
 $('app').innerHTML=`
  <header id="top">
    <button class="brand" data-action="drive">${logo}<span>Drive<em>ATL</em></span></button>
    <nav>
      <button class="active" data-action="drive">${icon('SteeringWheel')}<span>Drive</span></button>
      <button data-action="practice">${icon('ClipboardCheck')}<span>Practice test</span></button>
      <button data-action="handbook">${icon('BookOpen')}<span>Handbook</span></button>
    </nav>
    <div class="headtools">
      <button class="score" title="Your progress" data-action="progress">${icon('Trophy',18)} <strong id="score">0</strong><span>/ ${count}</span></button>
      ${button('sound','Sound on or off','VolumeX')}
      ${button('pause','Pause or resume (P)','Pause')}
    </div>
  </header>
  <main id="drive">
    <canvas id="world" aria-label="Driving simulation. Use arrow keys to accelerate, brake and steer, Q and E for signals."></canvas>
    <div class="vignette"></div>
    <div id="hud">
      <section class="lesson glass">
        <button class="lessonhead" data-action="lessons" aria-label="Choose lesson or free drive">
          <span class="eyebrow" id="lessonNum"></span><span class="change">${icon('List',17)} Lessons ${icon('ChevronDown',15)}</span>
        </button>
        <h1 id="lessonTitle"></h1>
        <div id="steps"></div>
        <button id="tip" data-action="tip">${icon('Lightbulb',16)} Driving tip ${icon('ChevronRight',14)}</button>
      </section>
      <button class="map glass" data-action="map" aria-label="Expand route map">
        <canvas id="map" width="420" height="306"></canvas>
        <span class="compass">N</span>
        <span class="location">${icon('MapPin',15)}<span id="street"></span></span>
      </button>
      <div id="guide" aria-live="polite"></div>
      <div id="toast" role="status"></div>
      <div class="dials">
        <div class="speed glass">
          <canvas id="ring" width="400" height="400"></canvas>
          <div class="digits"><strong id="mph">0</strong><span>MPH</span><small id="km">0 km/h</small></div>
          <div class="blinks"><i id="left">${icon('ArrowLeft',20)}</i><b id="gear">D</b><i id="right">${icon('ArrowRight',20)}</i></div>
        </div>
        <div id="limit">SPEED<br>LIMIT<strong id="max">25</strong></div>
      </div>
      <div id="keys" class="glass">
        ${hints.map(([keys,label,name])=>`<div class="hint" id="hint-${name}"><span>${keys.split(' ').map(key=>'<kbd>'+key+'</kbd>').join('')}</span>${label}</div>`).join('')}
      </div>
      <div class="tools glass">
        ${button('camera','Switch camera (C)','Camera')}${button('reset','Restart drive (R)','RotateCcw')}${button('help','Controls and settings (?)','Keyboard')}
      </div>
      <div id="touch"><div><button data-key="left">←</button><button data-key="right">→</button></div><div><button data-key="signalL">Q</button><button data-key="signalR">E</button></div><div><button data-key="brake">↓</button><button data-key="forward">↑</button></div></div>
    </div>
    <div id="hood"><div></div></div>
    <div id="overlay" hidden></div>
  </main>
  <section id="study" hidden></section>`
}
function gauge(ctx,value,limit){
 ctx.clearRect(0,0,400,400)
 ctx.save()
 ctx.translate(200,200);ctx.lineCap='round'
 const start=pi*.725,span=pi*1.55
 function arc(to,w,r,color){
   ctx.beginPath();ctx.arc(0,0,r,start,start+span*to);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
 }
 arc(1,13,176,'#ffffff22')
 for(let i=0;i<=40;i++){
   const a=start+span*i/40
   const r=i%5===0?141:148
   ctx.strokeStyle=i%5===0?'#effaff':'#ffffff55';ctx.lineWidth=i%5===0?4:2
   ctx.beginPath();ctx.moveTo(r*Math.cos(a),r*Math.sin(a));ctx.lineTo(155*Math.cos(a),155*Math.sin(a));ctx.stroke()
 }
 const mark=Math.max(.012,Math.min(value/80,1))
 arc(mark,13,176,value>limit?'#ff785e':'#55eaba')
 const a=start+span*limit/80
 ctx.beginPath();ctx.moveTo(163*Math.cos(a),163*Math.sin(a));ctx.lineTo(187*Math.cos(a),187*Math.sin(a))
 ctx.lineWidth=6;ctx.strokeStyle='#ffbd5b';ctx.stroke()
 ctx.restore()
}
export function drawMap(canvas,s,large=false){
 const w=canvas.width,h=canvas.height
 const ctx=canvas.getContext('2d')
 const {car:c,m}=s
 const scale=large?w/460:2.32
 ctx.save()
 ctx.fillStyle='#203b39';ctx.fillRect(0,0,w,h)
 ctx.translate(w/2,h*(large?.5:.67))
 ctx.scale(scale,scale)
 const center=large&&!m.highway
 ctx.translate(center?-50:-c.x,center?-50:-c.z)
 function path(points,color,lw,dash=[]){
   ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.beginPath()
   ctx.setLineDash(dash)
   points.forEach(([x,z])=>ctx.lineTo(x,z));ctx.stroke();ctx.setLineDash([])
 }
 function dot(x,z,r,fill){
   ctx.beginPath();ctx.arc(x,z,r,0,pi*2);ctx.fillStyle=fill;ctx.fill()
 }
 if(!m.highway){
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     const x=i*100,z=j*100
     ctx.fillStyle=(i+j)%3?'#263640':'#23463d';ctx.fillRect(x,z,100,100)
     ctx.fillStyle='#ffffff0d'
     for(let a=0;a<3;a++)for(let b=0;b<3;b++)ctx.fillRect(x+a*25+14,z+b*25+14,19,16)
   }
   for(let [color,size] of [['#122333',16],['#657683',13]]){
     for(let i=-100;i<=200;i+=100){
       path([[i,-200],[i,300]],color,size)
       path([[-200,i],[300,i]],color,size)
     }
   }
   if(!m.free){
     const x=m.x,z=m.z
     const end=m.turn?[x+m.turn*28,z+2.25*m.turn]:[x+2.25,z-22]
     const pts=[[x+2.25,z+m.start+4],[x+2.25,z+10],[x+2.25,z+2.25*m.turn],end]
     ctx.lineJoin='round';path(pts,'#132b2a',8);path(pts,'#50efb9',4.3)
     dot(...end,5.8,'#fff');dot(...end,3.7,'#1da27a')
   }
 }else{
   ctx.fillStyle='#46515b';ctx.fillRect(-13,-1600,26,1710)
   path([[0,-1600],[0,80]],'#ffdc81',1)
   for(let x of [-8.5,-4.5,4.5,8.5])path([[x,-1600],[x,80]],'#c5d0d5',.4,[3,3])
   path([[14.5,40],[14.5,-350],[12,-410]],'#5d6777',4)
   path([[12,-920],[14.5,-970],[14.5,-1120],[41,-1473]],'#5d6777',4)
   path([[14.5,8],[14.5,-160],[10.5,-240],[10.5,-920],[14.5,-1040],[14.5,-1120],[32,-1353]],'#50efb9',2)
 }
 for(const a of s.traffic)if(a.visible!==false)dot(a.x,a.z,2.5,'#ffc677')
 ctx.translate(c.x,c.z);ctx.rotate(c.h)
 ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(8.25,8);ctx.lineTo(0,4.6);ctx.lineTo(-8.25,8);ctx.closePath()
 ctx.lineJoin='round';ctx.lineWidth=3.7;ctx.strokeStyle='#142b3e';ctx.stroke()
 ctx.lineWidth=1.5;ctx.strokeStyle='white';ctx.stroke();ctx.fillStyle='#4beaba';ctx.fill()
 ctx.restore()
}
let lastGauge,lastChecks,lastMessage
export function displayLesson(s){
 const {m}=s
 const num=m.highway?count:lessons.indexOf(m)+1
 $('lessonNum').textContent=m.free?'FREE DRIVE':'LESSON '+pad(num)+' / '+count
 $('lessonTitle').textContent=m.title
 lastChecks=null;lastGauge=null;lastMessage=null
 $('steps').innerHTML=m.free?'<p id="free"></p>':m.steps.map(t=>'<div class="step"><span></span>'+t+'</div>').join('')
 $('street').textContent=m.highway?'I-75 / 85 North':avenues[m.x/100+1]
}
export function updateHud(s,keys,assist,view){
 const {m,car:c,time}=s
 const speed=Math.round(Math.abs(c.speed)*mph)
 if(lastGauge!==speed+'/'+s.limit){
   gauge($('ring').getContext('2d'),speed,s.limit)
   $('mph').textContent=speed
   $('km').textContent=Math.round(Math.abs(c.speed)*3.6)+' km/h'
   $('max').textContent=s.limit
   $('limit').classList.toggle('over',speed>s.limit)
   $('mph').classList.toggle('over',speed>s.limit)
   lastGauge=speed+'/'+s.limit
 }
 $('gear').textContent=c.speed<0?'R':'D'
 $('left').classList.toggle('on',c.signal<0&&time%.8<.44)
 $('right').classList.toggle('on',c.signal>0&&time%.8<.44)
 $('hood').style.display=view===1&&!keys.rear&&!keys.lookL&&!keys.lookR?'block':'none'
 if(m.free)$('free').textContent=s.freeCrossings+' intersections  ·  '+s.errors.length+' mistakes'
 else if(lastChecks!==s.checks.join()){
   const pending=s.checks.findIndex(t=>!t)
   document.querySelectorAll('.step').forEach((el,i)=>{
     el.className='step '+(s.checks[i]?'done':pending===i?'now':'')
     el.firstChild.innerHTML=s.checks[i]?icon('Check',13):''
   })
   lastChecks=s.checks.join()
 }
 drawMap($('map'),s)
 if(!m.highway){
   const vertical=Math.abs(Math.cos(c.h))>.71
   $('street').textContent=(vertical?avenues:streets)[Math.round((vertical?c.x:c.z)/100)+1]||'Atlanta'
 }
 for(const id of ['forward','brake','steer','signal']){
   $('hint-'+id).classList.toggle('used',!!(id==='steer'?keys.left||keys.right:id==='signal'?c.signal:keys[id]))
 }
 const toast=s.message?.until>time?s.message:null
 if(toast!==lastMessage){
   $('toast').className=toast?toast.kind:''
   $('toast').innerHTML=toast?`${icon(toast.kind==='bad'?'AlertTriangle':'CircleCheck',21)}<div><b>${toast.title}</b><span>${toast.reason}</span></div>`:''
   lastMessage=toast
 }
 const d=s.distance
 let guide=''
 if(m.highway||m.free)guide=s.status||''
 else if(s.moving){
   if(!s.crossed){
     if(m.turn&&c.signal!==m.turn)guide=m.turn>0?'E  ·  Signal right':'Q  ·  Signal left'
     else if(s.stopped&&s.busy)guide=({bus:'Wait for the bus to move',rail:'Wait for the gate and lights',walk:'Wait for the pedestrian',posted:'Wait for green',green:'Wait for green'})[m.id]||'Yield to traffic'
     else if(s.stopped||(['yield','left'].includes(m.id)&&!s.busy))guide=m.turn?turnCue(s,assist):'Check both ways, then go straight'
     else if(m.id==='left')guide='Yield on green'
     else if(m.id==='yield')guide='Slow and yield'
     else if((m.id==='work'||m.id==='school')&&s.limit===25)guide='15 mph zone ahead'
     else if(d<2.5&&c.speed>.04)guide='Brake to a full stop'
     else if(d<Math.max(5,c.speed*c.speed/12+c.speed*.85+3))guide='↓  Brake now'
     else if(d>0)guide=(m.id==='rail'?'Crossing':m.id==='bus'?'School bus':'Stop line')+' in '+Math.round(d*3.281)+' ft'
   }else if(m.turn)guide=s.turnPath?'Follow the lane':turnCue(s,assist)
 }
 if(m.highway&&s.cruise)guide+='  ·  Cruise '+s.cruise
 if(!assist&&!m.free&&!m.highway)guide=''
 if($('guide').textContent!==guide)$('guide').textContent=guide
}
function turnCue(s,assist){
 if(s.beginTurn)return 'Accelerate gently to turn'
 return (s.m.turn>0?'→  Right':'←  Left')+(assist?' + ↑  Accelerate':' turn')
}
