import {gauge} from './instruments.js'
import {drawDistrict} from './districtMap.js'
import {directions,destination} from './navigation.js'
import {mockObjective} from './mock.js'
import {controls,control,touch as coarse,hint,keyIcon} from './controls.js'
import {steps as prompts} from './walkthrough.js'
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
const button=(act,title,ic)=>`<button type="button" class="iconbtn" data-hint="${title}" aria-label="${title}" data-action="${act}">${icon(ic,21)}</button>`
export function shell(){
 $('app').innerHTML=`
  <header id="top">
    <div class="brand">${logo}<span>DriveATL</span></div>
    <nav id="tabs" aria-label="Activities">
      ${button('drive','Drive','SteeringWheel')}
      ${button('navigate','Choose a destination (M)','MapPinned')}
      ${button('road','Road test','TrafficCone')}
      ${button('practice','Permit test','ClipboardCheck')}
      ${button('handbook','Handbook','BookOpen')}
      ${button('daily','Daily challenge','Zap')}
    </nav>
    <div class="headtools">
      <button class="score" data-hint="Your progress" aria-label="Your progress" data-action="progress">${icon('Peach',22)}<strong id="score">0</strong><span>/ ${count}</span></button>
      ${button('sound','Turn on sound','VolumeX')}
      ${button('pause','Pause (P)','Pause')}
      <button class="menu iconbtn" aria-label="Open menu" aria-expanded="false" aria-controls="tabs" data-action="menu">${icon('Menu')}</button>
    </div>
  </header>
  <aside id="storage" hidden role="status">Progress couldn’t be saved. Check browser storage or reload if you played in another tab.</aside>
  <main id="drive">
    <canvas id="world" aria-label="Driving simulation. Use arrow keys to accelerate, brake and steer, Q and E for signals."></canvas>

    <div id="hud">
      <section class="lesson">
        <div class="lessonmeta"><span id="lessonNum"></span>
          <button class="lessonhead" data-action="lessons" aria-label="Choose a drive" data-hint="Choose a drive">${icon('ChevronDown',16)}</button>
          <button id="tip" data-action="tip" data-hint="Driving tip" aria-label="Driving tip">${icon('Info',18)}</button>
        </div>
        <h1 id="lessonTitle"></h1>
        <div id="steps"></div><div id="prompt" aria-live="polite" aria-atomic="true"></div>
        <div id="coach" aria-live="polite" aria-atomic="true" hidden></div>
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
          <svg id="ring" viewBox="0 0 400 400" aria-hidden="true"></svg>
          <div class="digits"><strong id="mph">0</strong><span>mph</span><small id="km">0 km/h</small></div>
          <div class="blinks"><i id="left">${icon('ArrowLeft',20)}</i><b id="gear">D</b><i id="right">${icon('ArrowRight',20)}</i></div>
        </div>
        <svg id="limit" viewBox="0 0 54 72" role="img" aria-label="Speed limit 25 mph">
          <rect width="54" height="72" rx="7" fill="#f6f7f6"/>
          <rect x="3" y="3" width="48" height="66" rx="5" stroke="currentColor" stroke-width="2.2" fill="none"/>
          <g fill="currentColor" font-family="Geist" font-weight="700" text-anchor="middle">
            <text x="27" y="18" font-size="11.5">SPEED</text>
            <text x="27" y="30.5" font-size="11.5">LIMIT</text>
            <text id="max" x="27" y="60.5" font-size="32">25</text>
          </g>
        </svg>
        <button class="shift-toggle" data-action="shift" aria-label="Change gear" aria-expanded="false" aria-controls="shifter"><span></span>${icon('ChevronDown',14)}</button>
      </div>
      <div id="shifter" role="group" aria-label="Gear selector">
        ${['Park','Reverse','Neutral','Drive'].map((name,i)=>`<button data-action="gear-${name[0]}" aria-label="${name}" aria-pressed="${i===3}" data-hint="${name} · ${i+1}">${name[0]}</button>`).join('')}
      </div>
      <div id="parking" hidden></div>
      <footer>

      <div class="tools">
        ${button('screen','Full screen','Expand')}${button('camera','Switch camera (C)','Camera')}${button('reset','Restart drive (R)','RotateCcw')}${button('help','Controls and settings (?)','Settings2')}
      </div>
      </footer>
      <div id="extra">${['rear','backward','lookL','lookR','cruise','lights'].map(control).join('')}</div>
      <div id="touch">
        <div class="wheel">${control('left')}${control('right')}</div>
        <div class="indicators">${control('signalL')}${control('signalR')}</div>
        <div class="pedals">${control('brake')}${control('forward')}</div>
      </div>
    </div>
    <div id="hood"><div></div></div>
    <div id="overlay" hidden></div>
  </main>
  <section id="study" hidden></section>`
}
export function drawMap(canvas,s,large=false){
 const [w,h]=large?[720,520]:[420,306]
 const ratio=Math.min(2,Math.max(1,Math.ceil(canvas.clientWidth*devicePixelRatio/w*2)/2))
 if(canvas.width!==w*ratio){
   canvas.width=w*ratio
   canvas.height=h*ratio
 }
 const ctx=canvas.getContext('2d')
 if(s.m.free){
   ctx.resetTransform()
   return drawDistrict(ctx,s,{large})
 }
 ctx.setTransform(ratio,0,0,ratio,0,0)
 const {car:c,m}=s
 const crossing=['tie','four','gaps','order'].includes(m.id)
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
   path(pts,'#ffa257',large?20:9)
   ctx.textBaseline='middle'
   ctx.font=large?'550 48px Geist':'550 19px Geist'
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
   path([[2.25,80],[2.25,21],...ring,[2.25,-21],[2.25,-57]],'#ffa257',3)
 }else if(m.leftExit){
   // The deceleration lane is on the driver's left. No HOV or entry lane here.
   ctx.fillStyle='#474e56';ctx.fillRect(.5,-1600,12,1710)
   for(const x of [4.5,8.5])path([[x,-1600],[x,80]],'#89929d',.4,[3,3])
   path([[.5,-870],[-1.5,-920],[-1.5,-1120],[-33.75,-1550]],'#5b636c',4)
   path([[.5,80],[.5,-870],[-3.5,-920],[-3.5,-1120],[-35.75,-1550]],'#ffdc81',.55)
   path([[6.5,8],[6.5,-530],[2.5,-570],[2.5,-945],[-1.5,-985],[-1.5,-1120],[-18.75,-1350]],'#ffa257',1.7)
 }else if(m.move){
   ctx.fillStyle='#474e56';ctx.fillRect(-13,-1600,26,1710)
   for(let x of [-8.5,-4.5,4.5,8.5])path([[x,-1600],[x,80]],'#89929d',.4,[3,3])
   path([[10.5,-275],[10.5,-440],[6.5,-490],[6.5,-850]],'#ffa257',2.5)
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
   ctx.font='550 11px Geist';ctx.fillStyle='#d4dade';ctx.textAlign='center'
   if(large||!crossing&&canvas.clientWidth>=155)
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
   path(route,'#ffa257',1.7)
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
window.addEventListener('resize',()=>{lastGauge=null;lastMap=-1})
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
 $('lessonNum').textContent=s.run?'Stage '+(s.run.index+1)+' / '+s.run.ids.length:s.nav?destination(s.nav).name.replace(/ (St|Ave)\b/g,''):m.free?'Free drive':'Lesson '+pad(num)+' / '+count
 $('lessonTitle').textContent=s.run?mockObjective(m.id):titleFor(m,transition)
 delete $('lessonTitle').dataset.direction
 $('drive').classList.toggle('routing',!!s.nav)
 $('drive').classList.toggle('district',!!m.free)
 $('km').hidden=!transition
 $('direction').textContent=m.midtown?'S':'N'
 $('drive').classList.toggle('tour',!!m.tour)
 $('shifter').classList.remove('open')
 document.querySelector('.shift-toggle').setAttribute('aria-expanded','false')
 $('coach').hidden=!m.tour
 $('coach').dataset.stage=''
 const tip=$('tip')
 tip.dataset.action=m.tour?'skip':m.free?'navigate':'tip'
 hint(tip,m.tour?'Skip walkthrough':m.free?'Choose a destination':'Driving tip')
 tip.innerHTML=icon(m.tour?'X':m.free?'MapPinned':'Info',18)
 for(const button of document.querySelectorAll('[data-key].next'))button.classList.remove('next')
 $('drive').classList.toggle('lot',!!m.lot)
 $('drive').classList.toggle('highway',!!m.highway)
 $('drive').classList.toggle('glance',['order','tie','four','gaps'].includes(m.id)||!!m.free)
 $('drive').classList.toggle('mock',!!s.run)
 $('tip').hidden=!!s.run
 $('steps').hidden=!!s.run||!!m.tour
 $('parking').hidden=!m.lot||!!s.run
 $('parking').textContent=''
 const special=m.lot?['rear','backward']:m.highway?['rear','lookL','lookR','cruise']:
   m.weather?['lights']:m.free?['backward','rear','lookL','lookR']:m.tour?[]:m.circle?['lookL']:['lookL','lookR']
 for(const el of $('extra').children)el.hidden=!special.includes(el.dataset.key)
 lastChecks=null;lastGauge=null;lastMap=-1;lastMessage=undefined
 $('steps').innerHTML=m.free?'<p id="free"></p>':(transition&&switchTips[m.id]||m.steps).map(t=>'<div class="step"><span></span>'+t+'</div>').join('')
 $('street').textContent=m.midtown?'Peachtree St NE':m.circle?'Peachtree St':m.lot?'Skills course':m.leftExit?'Piedmont Ave':m.highway?'I-75 / 85 North':avenues[m.x/100+1]
}
function coach(s){
 const panel=$('coach')
 if(panel.dataset.stage===String(s.stage))return
 panel.dataset.stage=s.stage
 const [key,heading,detail]=prompts[s.stage]
 const [symbol,,shortcut]=controls[key]
 $('lessonNum').innerHTML='<span class="wide-label">Walkthrough · </span><span class="short-label">Step </span>'+(s.stage+1)+' / '+prompts.length
 $('lessonTitle').textContent=heading
 panel.innerHTML=`<div class="instruction">${icon(symbol,18)}<span>${detail}</span>${coarse.matches?'':keyIcon(shortcut)}</div><div class="progress" style="--done:${100*(s.stage+1)/prompts.length}%"></div>`
 for(const el of $('extra').children)el.hidden=!['lookL','lookR'].includes(el.dataset.key)||!key.startsWith('look')
 for(const button of document.querySelectorAll('[data-key]'))button.classList.toggle('next',button.dataset.key===key)
}
let lastMap=-1
export function updateHud(s,keys,assist,view,transition=false){
 const {m,car:c,time}=s
 const speed=Math.abs(c.speed)<.035?0:Math.max(1,Math.round(Math.abs(c.speed)*mph))
 if(lastGauge!==speed+'/'+s.limit){
   gauge($('ring'),speed,s.limit)
   $('mph').textContent=speed
   $('km').textContent=Math.round(Math.abs(c.speed)*3.6)+' km/h'
   $('max').textContent=s.limit
   $('limit').setAttribute('aria-label','Speed limit '+s.limit+' mph')
   $('limit').classList.toggle('over',speed>s.limit)
   $('mph').classList.toggle('over',speed>s.limit)
   lastGauge=speed+'/'+s.limit
 }
 const gear=c.speed<0?'R':s.gear||'D'
 if($('shifter').dataset.selected!==gear){
   $('shifter').dataset.selected=gear
   $('gear').textContent=gear
   document.querySelector('.shift-toggle span').textContent=gear
   for(const el of $('shifter').children)el.setAttribute('aria-pressed',el.dataset.action==='gear-'+gear)
 }
 $('left').classList.toggle('on',c.signal<0&&time%.8<.44)
 $('right').classList.toggle('on',c.signal>0&&time%.8<.44)
 $('hood').style.display=view===1&&!keys.rear&&!keys.lookL&&!keys.lookR?'block':'none'
 if(s.nav)directions(s,transition)
 else if(m.free)$('free').textContent=s.freeCrossings+' intersection'+(s.freeCrossings===1?'':'s')+' · '+s.errors.length+' mistake'+(s.errors.length===1?'':'s')
 else if(lastChecks!==s.checks.join()){
   const pending=s.checks.findIndex(t=>!t)
   document.querySelectorAll('.step').forEach((el,i)=>{
     el.className='step '+(s.checks[i]?'done':pending===i?'now':'')
     el.firstChild.innerHTML=s.checks[i]?icon('CircleCheck',17):icon('ArrowRight',18)
     if(pending===i)el.setAttribute('aria-current','step')
     else el.removeAttribute('aria-current')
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
 {
   for(const b of document.querySelectorAll('.indicators button'))b.classList.toggle('lit',c.signal===(b.dataset.key==='signalL'?-1:1))
   const cruise=$('extra').querySelector('[data-key=cruise]')
   cruise.classList.toggle('lit',!!s.cruise)
   const preset=s.cruise||(s.road?.exited?30:50)
   const cruiseHint=(s.cruise?'Cancel cruise at ':'Cruise at ')+preset+' mph · F'
   if(cruise.dataset.hint!==cruiseHint)hint(cruise,cruiseHint)
   const light=$('extra').querySelector('[data-key=lights]')
   light.classList.toggle('lit',!!m.weather&&s.lamps!=='off')
   if(light.dataset.beam!==s.lamps&&m.weather){
     light.dataset.beam=s.lamps
     light.innerHTML=icon(s.lamps==='high'?'Sun':'Lightbulb',21)
     hint(light,({low:'Low beams on',high:'High beams on',off:'Headlights off'})[s.lamps]+' · L')
   }
   for(const b of document.querySelectorAll('[data-key]'))b.classList.toggle('used',!!keys[b.dataset.key])
 }
 if(!m.highway&&!m.circle&&!m.lot&&!m.midtown){
   const vertical=Math.abs(Math.cos(c.h))>.71
   $('street').textContent=(vertical?avenues:streets)[Math.round((vertical?c.x:c.z)/100)+1]||'Atlanta'
 }
 if(m.tour){
   coach(s)
   if($('toast').firstChild)$('toast').replaceChildren()
   if($('guide').firstChild){$('guide').replaceChildren();delete $('guide').dataset.cue}
   return
 }
 // On freeways the completed step already provides confirmation. Keep
 // the center of the windshield clear for overhead signs and hazards.
 const toast=(!s.run||s.message?.transmission)&&s.message?.until>time&&
   !(m.highway&&s.message.kind==='good')?s.message:null
 if(toast!==lastMessage){
   $('toast').className=toast?toast.kind:''
   $('toast').innerHTML=toast?`${icon(toast.kind==='bad'?'AlertTriangle':'CircleCheck',21)}<div><b>${toast.title}</b><span>${toast.reason}</span></div>`:''
   lastMessage=toast
 }
 const d=s.distance
 let guide=''
 if(m.highway||m.free||m.circle||m.lot||['tie','four','gaps'].includes(m.id)||m.midtown)guide=s.status||''
 else if(m.weather&&s.lamps!=='low')guide=s.lamps==='high'?'Switch to low beams':'Turn on low beams'
 else if(s.moving){
   if(!s.crossed){
     if(m.turn&&c.signal!==m.turn&&d>14)guide=m.turn>0?'E  Signal right':'Q  Signal left'
     else if(m.id==='flashyellow')guide=d>6?'Flashing yellow  Approach with caution':'Check both ways  Proceed if clear'
     else if(m.queue&&s.busy)guide=s.ahead<10?'Brake to leave space':'Watch the car ahead'
     else if(['pedgreen','left'].includes(m.id)&&s.busy)guide=m.id==='pedgreen'?'Stop for the pedestrian':'Yield to oncoming traffic'
     else if(m.control==='walk'&&s.busy&&s.trigger!==null)guide=s.stopped?'Stay stopped for the pedestrian':'Stop for the pedestrian'
     else if(s.stopped&&s.busy)guide=({bus:'Wait for the bus to move',rail:'Wait for the gate and lights',walk:'Wait for the pedestrian',posted:'Wait for green',green:'Wait for green'})[m.id]||'Yield to traffic'
     else if(m.turn&&c.signal!==m.turn&&(s.stopped||!s.busy&&s.light===2))guide=m.turn>0?'E  Signal right':'Q  Signal left'
     else if(s.stopped||((m.control==='walk'||['yield','left','pedgreen','green','posted','bus','rail'].includes(m.id))&&!s.busy))guide=m.turn?turnCue(s,assist):'Check both ways, then go straight'
     else if(m.id==='red'&&s.light===2)guide=turnCue(s,assist)
     else if(m.id==='yield')guide='Slow and yield'
     else if((m.id==='work'||m.id==='school')&&s.limit===25)guide='15 mph zone ahead'
     else if(d<2.5&&c.speed>.04)guide='Brake to a full stop'
     else if(c.speed<.1&&d>(m.queue?4:4.6)&&d<14)guide='Ease forward to the line'
     else if(d<Math.max(3.6,c.speed*c.speed/13.4+c.speed*.34+1.8))guide='↓  Brake now'
     else if(d>0)guide=(m.id==='rail'?'Crossing':m.id==='bus'?'School bus':m.control==='walk'?'Crosswalk':'Stop line')+' in '+Math.round(d*3.281)+' ft'
   }else if(m.turn)guide=s.turnPath?'Follow the lane':turnCue(s,assist)
 }
 if(!m.highway&&!m.lot&&c.speed*mph>=s.limit-2&&!guide.includes('Brake')&&keys.forward)guide='Ease off the accelerator'
 if(m.weather&&s.lamps==='low'&&!guide)guide='Low beams on'

 guide=guide.replace(/ *· */g,'  ')
 if(transition)guide=guide.replace(/(\d+) ft/g,(_,feet)=>feet+' ft ('+Math.round(feet*.3048)+' m)')
 if(m.lot&&s.gear==='R'){
   if(guide.startsWith('↑'))guide='Stop, then select Drive'
   else guide=guide.replace(/^B(?= )/,'↑').replace('V + B','V + ↑')
 }
 if(coarse.matches)guide=guide.replace(/Accelerate with W or cruise at 50 with F|W  Accelerate or F  Cruise at 50/,'Accelerate or cruise at 50 mph')
   .replace(/^[EQ] +Signal/i,'Signal').replace('↓  Brake','Brake').replace('↑  Pull','Pull')
   .replace(/→  Right \+ ↑  Accelerate/,'Steer right and accelerate').replace(/←  Left \+ ↑  Accelerate/,'Steer left and accelerate')
   .replace('  ↓ or Space','').replace('F for 50 mph','Cruise at 50 mph')
   .replace(/^V \+ B \+ →  /,'Look back · ').replace(/^V \+ B  /,'Look back · ')
   .replace(/^[B↑] \+ [←→]  /,'').replace(/^[VBXZFL↑↓] +/,'')
 if(!assist&&!m.free||s.run)guide=''
 if((m.hov||m.leftExit)&&!s.moving&&!s.run)guide='Accelerate to start'
 if(m.highway)guide=guide.replace(/  +/g,' · ')
 if($('guide').dataset.cue!==guide){
   $('prompt').classList.toggle('moving',!!s.moving)
   $('guide').dataset.cue=guide
   for(const el of [$('guide'),$('prompt')]){
     el.replaceChildren()
     if(!guide)continue
     const text=document.createElement('span')
     for(const part of guide.split(/([↑↓←→])/)){
       const name={'↑':'ArrowUp','↓':'ArrowDown','←':'ArrowLeft','→':'ArrowRight'}[part]
       if(!name){text.append(part);continue}
       const arrow=document.createElement('span')
       arrow.className='cue-arrow'
       arrow.setAttribute('role','img')
       arrow.setAttribute('aria-label',part)
       arrow.innerHTML=icon(name,17)
       text.append(arrow)
     }
     el.append(text)
   }
 }
}
function turnCue(s,assist){
 if(s.beginTurn)return 'Accelerate gently to turn'
 return (s.m.turn>0?'→  Right':'←  Left')+(assist?' + ↑  Accelerate':' turn')
}
