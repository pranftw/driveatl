import {junctions,center as streetCenter,first,finish} from './midtown.js'
import sideStreets from './streets.json'
import {icon,logo} from './icons.js'
import {mph} from './lessons.js'
import {scoredRoutes as routes} from './engine.js'
import {layout} from './lot.js'
import {avenues,streets} from './roads.js'
export const $=id=>document.getElementById(id)
export const pad=n=>String(n).padStart(2,'0')
export const count=routes.length
const pi=Math.PI
const hints=[['↑','Accelerate','forward'],['↓','Brake','brake'],['← →','Steer','steer'],['Q E','Signal','signal']]
const button=(act,title,ic)=>`<button type="button" class="iconbtn" title="${title}" aria-label="${title}" data-action="${act}">${icon(ic,21)}</button>`
export function shell(){
 $('app').innerHTML=`
  <header id="top">
    <button aria-label="DriveATL" class="brand" data-action="drive">${logo}<span>DriveATL</span></button>
    <nav id="tabs">
      <button class="active" aria-label="Drive" data-action="drive">${icon('SteeringWheel')}<span>Drive</span></button>
      <button data-action="road" aria-label="Road test">${icon('TrafficCone')}<span>Road test</span></button>
      <button data-action="practice" aria-label="Permit test">${icon('ClipboardCheck')}<span>Permit test</span></button>
      <button data-action="handbook" aria-label="Handbook">${icon('BookOpen')}<span>Handbook</span></button>
      <button data-action="daily" aria-label="Daily challenge">${icon('Zap',16)}<span>Daily challenge</span></button>
    </nav>
    <div class="headtools">
      <button class="score" title="Georgia peaches earned and progress" data-action="progress">${icon('Peach',23)} <strong id="score">0</strong><span>/ ${count}</span></button>
      ${button('sound','Sound on or off','VolumeX')}
      ${button('pause','Pause or resume (P)','Pause')}
      <button class="menu" aria-expanded="false" aria-controls="tabs" data-action="menu">Menu</button>
    </div>
  </header>
  <aside id="storage" hidden role="status">Storage is unavailable. Progress may only last until you close this page.</aside>
  <main id="drive">
    <canvas id="world" aria-label="Driving simulation. Use arrow keys to accelerate, brake and steer, Q and E for signals."></canvas>

    <div id="hud">
      <section class="lesson">
        <button class="lessonhead" data-action="lessons" aria-label="Choose lesson or free drive">
          <span id="lessonNum"></span>${icon('ChevronDown',16)}
        </button>
        <h1 id="lessonTitle"></h1>
        <div id="steps"></div><div id="prompt"></div>
        <button id="tip" data-action="tip" title="Driving tip" aria-label="Driving tip">${icon('Info',18)}</button>
      </section>
      <aside id="navigation"><button class="map" data-action="map" aria-label="Expand route map">
        <canvas id="map" width="420" height="306"></canvas>
        <span id="direction" class="compass">N</span>
        <span class="expand">${icon('Expand',16)}</span>
        <span class="location">${icon('Navigation',16)}<span id="street"></span></span>
      </button>
      </aside>
      <div id="guide" aria-live="polite"></div>
      <div id="toast" role="status"></div>
      <div class="dials">
        <div class="speed">
          <canvas id="ring" width="400" height="400"></canvas>
          <div class="digits"><strong id="mph">0</strong><span>mph</span><small id="km">0 km/h</small></div>
          <div class="blinks"><i id="left">${icon('ArrowLeft',20)}</i><b id="gear">D</b><i id="right">${icon('ArrowRight',20)}</i></div>
        </div>
        <div id="limit">SPEED<br>LIMIT<strong id="max">25</strong></div>
      </div>
      <div id="parking" hidden></div>
      <footer>
      <button data-action="lessons" class="drivepick">${icon('Route',19)}<span id="driveroute">Atlanta drives</span>${icon('ChevronDown',15)}</button>
      <div id="keys">
        ${hints.map(([keys,label,name])=>`<div class="hint" id="hint-${name}"><span>${keys.split(' ').map(key=>'<kbd>'+key+'</kbd>').join('')}</span>${label}</div>`).join('')}
      </div>
      <div class="tools">
        ${button('screen','Full screen','Expand')}${button('camera','Switch camera (C)','Camera')}${button('reset','Restart drive (R)','RotateCcw')}${button('help','Controls and settings (?)','Settings2')}
      </div>
      </footer>
      <div id="extra">${[['rear','Look back','V'],['backward','Reverse','B'],['lookL','Look left','Z'],['lookR','Look right','X'],['cruise','Cruise','F'],['lights','Lights','L']].map(([key,text,k])=>`<button data-key="${key}" aria-label="${text}">${text}</button>`).join('')}</div>
      <div id="touch">
        <div class="wheel"><button data-key="left" aria-label="Steer left">${icon('ChevronLeft',22)}</button><button data-key="right" aria-label="Steer right">${icon('ChevronRight',22)}</button></div>
        <div class="indicators">${['Left','Right'].map(side=>`<button aria-label="Signal ${side.toLowerCase()}" data-key="signal${side[0]}">${icon('CornerUp'+side,18)}<span>Signal</span></button>`).join('')}</div>
        <div class="pedals"><button data-key="brake" aria-label="Brake">${icon('CircleStop',18)}<span>Brake</span></button><button data-key="forward" aria-label="Accelerate">${icon('Gauge',18)}<span>Gas</span></button></div>
      </div>
    </div>
    <div id="hood"><div></div></div>
    <div id="overlay" hidden></div>
  </main>
  <section id="study" hidden></section>`
}
function gauge(ctx,value,limit){
 ctx.clearRect(0,0,400,400)
 ctx.save()
 ctx.translate(200,200)
 const start=pi*.734,span=pi*1.532
 const scale=limit>30?80:limit<10?10:40
 const progress=Math.min(value/scale,1)
 const active=value>limit?'#ff6042':'#ffc047'
 function line(a,r1,r2,width,color){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
   ctx.moveTo(r1*Math.cos(a),r1*Math.sin(a));ctx.lineTo(r2*Math.cos(a),r2*Math.sin(a));ctx.stroke()
 }
 const ticks=scale===10?40:80
 const small=matchMedia('(max-width:760px),(max-height:520px)').matches
 ctx.font='550 21px Geist,Arial'
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(let i=0;i<=ticks;i+=small?2:1){
   const big=i%(ticks/8)===0
   const a=start+span*i/ticks
   line(a,big?149:162,176,big?4:2.3,i/ticks<progress?active:big?'#fff':'#a4aab0')
   if(i%(ticks/4)===0&&!small&&scale>10){
     ctx.fillStyle='#ececee'
     ctx.fillText(String(i/ticks*scale),Math.cos(a)*126,Math.sin(a)*126)
   }
 }
 for(const [frac,color] of [[1,'#555962'],[progress,active]]){
   ctx.beginPath();ctx.arc(0,0,183,start,start+span*frac)
   ctx.strokeStyle=color;ctx.lineWidth=9;ctx.stroke()
 }
 if(scale>10)line(start+span*limit/scale,156,190,7,'#ff6842')
 line(start+span*progress,137,191,9,active)
 ctx.restore()
}
export function drawMap(canvas,s,large=false){
 const w=canvas.width,h=canvas.height
 const ctx=canvas.getContext('2d')
 const {car:c,m}=s
 const crossing=['tie','order'].includes(m.id)
 const scale=m.midtown?(large?.255:1.14):crossing&&!large?5:m.lot?(large?11:8.2):m.circle?(large?3.4:2.45):m.highway?4:large?w/460:1.94
 ctx.save()
 ctx.fillStyle='#242d31';ctx.fillRect(0,0,w,h)
 ctx.translate(w/2,h*(large?.5:.67))
 ctx.scale(scale,scale)
 const center=large&&!m.highway&&!m.circle&&!m.lot
 if(m.midtown&&large)ctx.translate(0,134)
 else ctx.translate(center?-50:-c.x,center?-50:-c.z)
 function path(points,color,lw,dash=[]){
   ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.beginPath()
   ctx.setLineDash(dash)
   points.forEach(([x,z])=>ctx.lineTo(x,z));ctx.stroke();ctx.setLineDash([])
 }
 function dot(x,z,r,fill){
   ctx.beginPath();ctx.arc(x,z,r,0,pi*2);ctx.fillStyle=fill;ctx.fill()
 }
 if(m.midtown){
   ctx.fillStyle='#2e343a'
   ctx.fillRect(-1500,-1700,3000,3100)
   ctx.lineJoin='round'
   for(const pts of sideStreets)path(pts,'#596168',large?10:14)
   const pts=[]
   for(let d=first;d<finish;d+=6)pts.push([streetCenter(d),-d])
   path(pts,'#161b21',large?37:20)
   path(pts,'#ff9b4c',large?20:9)
   ctx.textBaseline='middle'
   ctx.font=large?'550 48px Geist, Arial':'550 19px Geist,Arial'
   ctx.fillStyle='#dadde0';ctx.strokeStyle='#353b41';ctx.lineWidth=large?14:5;ctx.lineJoin='round'
   junctions.forEach(([d,name],i)=>{
     if(!large&&Math.abs(s.route.d-d)>210)return
     ctx.textAlign=i%2?'right':'left'
     const dx=streetCenter(d)+(i%2?-1:1)*(large?56:24)
     ctx.strokeText(name,dx,-d)
     ctx.fillText(name,dx,-d)
   })
   dot(streetCenter(finish),-finish,large?29:12,'#ff620a')
   dot(streetCenter(finish),-finish,large?14:6,'white')
 }else if(m.lot){
   const {box:[x,z,w,d],curb,left=-6}=layout(m.id)
   ctx.fillStyle='#505867';ctx.fillRect(left,-26,curb-left,52)
   ctx.fillStyle='#49bd99';ctx.fillRect(x,z,w,d)
   ctx.strokeStyle='white';ctx.lineWidth=.26;ctx.strokeRect(x,z,w,d)
 }else if(m.circle){
   for(const [color,size] of [['#272d33',12],['#656e75',10]]){
     for(const dir of [-1,1]){
       path([[0,dir*98],[0,dir*17]],color,size)
       path([[dir*98,0],[dir*17,0]],color,size)
     }
     dot(0,0,17+size/2,color)
   }
   dot(0,0,13,'#374c42')
   const ring=Array.from({length:30},(_,i)=>[17*Math.sin(.41+i*.08),17*Math.cos(.41+i*.08)])
   path([[2.25,80],[2.25,21],...ring,[2.25,-21],[2.25,-57]],'#ff9b4c',3)
 }else if(m.move){
   ctx.fillStyle='#474e56';ctx.fillRect(-13,-1600,26,1710)
   for(let x of [-8.5,-4.5,4.5,8.5])path([[x,-1600],[x,80]],'#89929d',.4,[3,3])
   path([[10.5,-275],[10.5,-440],[6.5,-490],[6.5,-850]],'#ff9b4c',2.5)
   dot(s.police.x,s.police.z,4,'#ff585c')
 }else if(!m.highway){
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     const x=i*100,z=j*100
     ctx.fillStyle='#30363b';ctx.fillRect(x,z,100,100)
     ctx.fillStyle='#41494f'
     ctx.fillRect(x+48,z,4,100)
     ctx.fillRect(x,z+50,100,4)
     for(let a=0;a<4;a++)for(let b=0;b<4;b++){
       const k=Math.abs(13*i+7*j+3*a+11*b)
       const park=k%7===0
       ctx.fillStyle=park?'#374f46':k%2?'#383e44':'#3a4147'
       ctx.fillRect(x+a*21+11,z+b*21+11,park?18:12+k%5,park?18:10+k%7)
     }
   }
   for(let i=-100;i<=200;i+=100){
     path([[i,-200],[i,300]],'#59626b',14)
     path([[-200,i],[300,i]],'#59626b',14)
   }
   ctx.font='550 11px Geist, Arial';ctx.fillStyle='#d4dade';ctx.textAlign='center'
   if(!crossing||large)
   streets.forEach((t,n)=>ctx.fillText(t,Math.round(c.x/100)*100-46,(n-1)*100+4))
   if(!m.free){
     const x=m.x,z=m.z
     const end=m.turn?[x+m.turn*28,z+2.25*m.turn]:[x+2.25,z-16]
     const pts=[[x+2.25,z+m.start+4],[x+2.25,z+10],[x+2.25,z+2.25*m.turn],end]
     ctx.lineJoin='round';path(pts,'#202428',10);path(pts,'#ffa257',6)
     dot(...end,8,'#252a30');dot(...end,6.2,'#ffa257');dot(...end,2.6,'white')
   }
 }else{
   ctx.fillStyle='#474e56';ctx.fillRect(-13,-1600,26,1710)
   path([[0,-1600],[0,80]],'#ffdc81',1)
   for(let x of [-8.5,-4.5,4.5,8.5])path([[x,-1600],[x,80]],'#89929d',.4,[3,3])
   path([[14.5,40],[14.5,-350],[12,-410]],'#5b636c',4)
   path([[12,-920],[14.5,-970],[14.5,-1120],[41,-1473]],'#5b636c',4)
   if(m.hov){
     for(const x of [4.2,4.8]){
       for(const [a,b] of [[80,-190],[-380,-650],[-860,-1600]])path([[x,a],[x,b]],'#9ca3a9',.32)
     }
   }
   const route=m.solo?[[6.5,8],[6.5,-500],[10.5,-540],[10.5,-920],[14.5,-970],[14.5,-1120],[32,-1353]]:
     m.hov?[[6.5,8],[6.5,-240],[2.5,-280],[2.5,-700],[6.5,-740],[6.5,-950]]:
       [[14.5,8],[14.5,-160],[10.5,-240],[10.5,-920],[14.5,-1040],[14.5,-1120],[32,-1353]]
   path(route,'#ff9b4c',1.7)
 }
 for(const a of s.traffic)if(a.visible!==false){
   const radius=(crossing?10:6)/scale
   dot(a.x,a.z,radius+2/scale,'#1f232b');dot(a.x,a.z,radius,'#75bdfa')
 }
 ctx.translate(c.x,c.z);ctx.rotate(c.h);ctx.scale(2.45/scale,2.45/scale)
 ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(8.25,8);ctx.lineTo(0,4.6);ctx.lineTo(-8.25,8);ctx.closePath()
 ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#191e22';ctx.stroke()
 ctx.lineWidth=1.5;ctx.strokeStyle='#e8e9ec';ctx.stroke();ctx.fillStyle='#ffffff';ctx.fill()
 ctx.restore()
}
let lastGauge,lastChecks,lastMessage
export const titleFor=(m,transition)=>m.id==='intro'&&!transition?'Your first stop':m.title
const switchTips={
 intro:['Keep yellow on your left','Stop before the white line','Scan left, right, then left'],
 right:['Signal for the shorter turn','Stop before the white line','Keep close to the right curb'],
 left:['Signal for the longer turn','Yield to oncoming traffic','Finish right of the centerline'],
 circle:['Look left and yield','Circle counterclockwise','Signal right for exit 2'],
 highway:['Check left before merging','Keep a safe following gap','Exit on your right']
}
export function displayLesson(s,transition=false){
 const {m}=s
 const num=routes.indexOf(m)+1
 $('lessonNum').textContent=s.run?'Mock drive '+(s.run.index+1)+' / 5':m.free?'Free drive':'Lesson '+pad(num)+' / '+count
 $('lessonTitle').textContent=titleFor(m,transition)
 $('km').hidden=!transition
 $('direction').textContent=m.midtown?'S':'N'
 $('driveroute').textContent=m.lot?'Skills course':m.midtown?'Midtown drive':'Atlanta drives'
 $('drive').classList.toggle('lot',!!m.lot)
 $('drive').classList.toggle('highway',!!m.highway)
 $('drive').classList.toggle('glance',['order','tie'].includes(m.id))
 $('drive').classList.toggle('mock',!!s.run)
 $('tip').hidden=!!s.run
 $('steps').hidden=!!s.run
 $('parking').hidden=!m.lot||!!s.run
 $('parking').textContent=''
 const special=m.lot?['rear','backward']:m.highway?['rear','lookL','lookR','cruise']:m.weather?['lights']:m.free?['backward','rear']:['tie','order'].includes(m.id)?['lookL','lookR']:[]
 for(const el of $('extra').children)el.hidden=!special.includes(el.dataset.key)
 $('hint-signal').innerHTML=m.weather?'<span><kbd>L</kbd></span> Lights':m.lot?'<span><kbd>V</kbd><kbd>B</kbd></span> Back up':'<span><kbd>Q</kbd><kbd>E</kbd></span> Signal'
 lastChecks=null;lastGauge=null;lastMap=-1;lastMessage=undefined
 $('steps').innerHTML=m.free?'<p id="free"></p>':(transition&&switchTips[m.id]||m.steps).map(t=>'<div class="step"><span></span>'+t+'</div>').join('')
 $('street').textContent=m.midtown?'Peachtree St NE':m.circle?'Peachtree St':m.lot?'Skills course':m.highway?'I-75 / 85 North':avenues[m.x/100+1]
}
const coarse=matchMedia('(pointer:coarse)')
let lastMap=-1
export function updateHud(s,keys,assist,view,transition=false){
 const {m,car:c,time}=s
 const speed=Math.abs(c.speed)<.035?0:Math.max(1,Math.round(Math.abs(c.speed)*mph))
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
 if(m.free)$('free').textContent=s.freeCrossings+' intersections  '+s.errors.length+' mistakes'
 else if(lastChecks!==s.checks.join()){
   const pending=s.checks.findIndex(t=>!t)
   document.querySelectorAll('.step').forEach((el,i)=>{
     el.className='step '+(s.checks[i]?'done':pending===i?'now':'')
     el.firstChild.innerHTML=s.checks[i]?icon('Check',13):''
   })
   lastChecks=s.checks.join()
 }
 if(m.lot&&!s.run){
   const metrics=[]
   if(keys.rear)metrics.push('Looking back')
   if(m.id==='back')metrics.push((s.lot.feet??0)+' ft')
   else if(m.id==='parallel'&&s.lot.gap<=40)metrics.push(s.lot.gap+' in to curb')
   if(m.id!=='back'&&s.moving)metrics.push(s.lot.angle+'° to align')
   $('parking').textContent=metrics.join('   /   ')
 }else if(!m.lot&&(time<lastMap||time-lastMap>=.066)){
    drawMap($('map'),s)
    lastMap=time
 }
 if(coarse.matches){
   for(const b of document.querySelectorAll('.indicators button'))b.classList.toggle('lit',c.signal===(b.dataset.key==='signalL'?-1:1))
   const cruise=$('extra').querySelector('[data-key=cruise]')
   cruise.classList.toggle('lit',!!s.cruise)
   const label=s.cruise?s.cruise+' mph':'Cruise'
   if(cruise.textContent!==label)cruise.textContent=label
 }
 if(!m.highway&&!m.circle&&!m.lot&&!m.midtown){
   const vertical=Math.abs(Math.cos(c.h))>.71
   $('street').textContent=(vertical?avenues:streets)[Math.round((vertical?c.x:c.z)/100)+1]||'Atlanta'
 }
 for(const id of ['forward','brake','steer','signal']){
   $('hint-'+id).classList.toggle('used',!!(id==='steer'?keys.left||keys.right:id==='signal'?c.signal:keys[id]))
 }
 const toast=!s.run&&s.message?.until>time?s.message:null
 if(toast!==lastMessage){
   $('toast').className=toast?toast.kind:''
   $('toast').innerHTML=toast?`${icon(toast.kind==='bad'?'AlertTriangle':'CircleCheck',21)}<div><b>${toast.title}</b><span>${toast.reason}</span></div>`:''
   lastMessage=toast
 }
 const d=s.distance
 let guide=''
 if(m.highway||m.free||m.circle||m.lot||m.id==='tie'||m.midtown)guide=s.status||''
 else if(m.weather&&s.lamps!=='low')guide='L  '+(s.lamps==='high'?'High beams  Cycle to low':'Lights off  Use low beams')
 else if(s.moving){
   if(!s.crossed){
     if(m.turn&&c.signal!==m.turn&&d>14)guide=m.turn>0?'E  Signal right':'Q  Signal left'
     else if(m.id==='flashyellow')guide=d>6?'Flashing yellow  Approach with caution':'Check both ways  Proceed if clear'
     else if(m.id==='brakes'&&s.busy)guide=s.ahead<10?'Brake  Give the car room':'Watch the car ahead'
     else if(['pedgreen','left'].includes(m.id)&&s.busy)guide=m.id==='pedgreen'?'Stop for the pedestrian':'Yield to oncoming traffic'
     else if(s.stopped&&s.busy)guide=({bus:'Wait for the bus to move',rail:'Wait for the gate and lights',walk:'Wait for the pedestrian',posted:'Wait for green',green:'Wait for green'})[m.id]||'Yield to traffic'
     else if(m.turn&&c.signal!==m.turn&&(s.stopped||!s.busy&&s.light===2))guide=m.turn>0?'E  Signal right':'Q  Signal left'
     else if(s.stopped||(['yield','left','pedgreen','green','posted','bus','rail','walk'].includes(m.id)&&!s.busy))guide=m.turn?turnCue(s,assist):'Check both ways, then go straight'
     else if(m.id==='red'&&s.light===2)guide=turnCue(s,assist)
     else if(m.id==='yield')guide='Slow and yield'
     else if((m.id==='work'||m.id==='school')&&s.limit===25)guide='15 mph zone ahead'
     else if(d<2.5&&c.speed>.04)guide='Brake to a full stop'
     else if(c.speed<.1&&d>4.6&&d<14)guide='Ease forward to the line'
     else if(d<Math.max(3.6,c.speed*c.speed/13.4+c.speed*.34+1.8))guide='↓  Brake now'
     else if(d>0)guide=(m.id==='rail'?'Crossing':m.id==='bus'?'School bus':'Stop line')+' in '+Math.round(d*3.281)+' ft'
   }else if(m.turn)guide=s.turnPath?'Follow the lane':turnCue(s,assist)
 }
 if(!m.highway&&!m.lot&&c.speed*mph>=s.limit-2&&!guide.includes('Brake')&&keys.forward)guide='Ease off the accelerator'
 if(m.highway&&s.cruise&&guide&&!coarse.matches)guide+='  ·  Cruise '+s.cruise
 if(m.weather&&s.lamps==='low'&&!guide)guide='Low beams on'

 guide=guide.replace(/ *· */g,'  ')
 if(transition)guide=guide.replace(/(\d+) ft/g,(_,feet)=>feet+' ft ('+Math.round(feet*.3048)+' m)')
 if(coarse.matches)guide=guide.replace(/Accelerate with W or cruise at 50 with F|W  Accelerate or F  Cruise at 50/,'Gas or cruise at 50 mph')
   .replace(/^[EQ] +Signal/i,'Signal').replace('↓  Brake','Brake').replace('↑  Pull','Pull')
   .replace(/→  Right \+ ↑  Accelerate/,'Steer right and tap gas').replace(/←  Left \+ ↑  Accelerate/,'Steer left and tap gas')
   .replace('  ↓ or Space','').replace('F for 50 mph','Cruise at 50 mph')
   .replace(/^V \+ B \+ →  /,'Look back · ').replace(/^V \+ B  /,'Look back · ')
   .replace(/^B \+ →  /,'').replace(/^[VBXZFL] +/,'').replace('↓  ','')
 if(!assist&&!m.free||s.run)guide=''
 if(m.hov&&!s.moving&&!s.run)guide=coarse.matches?'Tap Gas to start':'Press ↑ to start'
 if($('guide').textContent!==guide){
   $('guide').textContent=guide
   $('prompt').textContent=guide
 }
}
function turnCue(s,assist){
 if(s.beginTurn)return 'Accelerate gently to turn'
 return (s.m.turn>0?'→  Right':'←  Left')+(assist?' + ↑  Accelerate':' turn')
}
