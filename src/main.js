import './style.css'
import {createView} from './view.js'
import {createFreeway} from './freeway.js'
import {createSound} from './sound.js'
import {keyboard} from './vehicle.js'
import {course} from './lessons.js'
import {yard} from './lot.js'
import {scoredRoutes as routes,start,press,tick,routeById} from './engine.js'
import {storageKey,loadProgress,resumeDrive,checkpoint,recordDrive} from './storage.js'
import {createStudy} from './study.js'
import {signSVG} from './signs.js'
import {skyline,maneuver} from './illustrations.js'
import {$,shell,titleFor,updateHud,displayLesson,drawMap,count,pad} from './hud.js'
import {icon} from './icons.js'

shell()
const saved=loadProgress()
const study=createStudy($('study'),saved,save,()=>act('drive'),goPage)
const total=group=>routes.filter(m=>group[m.id]).length
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{$('storage').hidden=false}
  $('score').textContent=total(saved.wins)
}
save()
const taps=new Set()
const testing=new URLSearchParams(location.search).get('test')==='1'
const sound=createSound()
let dirty=true
const invalidate=()=>{dirty=true}
for(const event of ['signready','resize','pageshow'])window.addEventListener(event,invalidate)
document.fonts.ready.then(invalidate)
let enabled=false, tab='drive', panel='', state, view=0, keys={}, sim, lastSave=0, last=0
const original=document.querySelector('[data-action="pause"]').innerHTML
const soundBtn=document.querySelector('[data-action="sound"]')
const menu=document.querySelector('.menu')
const dock=document.querySelector('#hud footer')
const smallScreen=matchMedia('(pointer:coarse) and (max-width:950px)')
function layoutControls(){
 const bar=document.querySelector('.tools')
 const drives=document.querySelector('.drivepick')
 if(smallScreen.matches)$('tabs').append(drives,bar)
 else{
   dock.prepend(drives)
   dock.append(bar)
 }
}
smallScreen.addEventListener('change',layoutControls)
layoutControls()
const rear=document.querySelector('[data-key=rear]')
const screenButton=document.querySelector('[data-action=screen]')
screenButton.hidden=!document.fullscreenEnabled
document.addEventListener('fullscreenchange',()=>{
 const full=!!document.fullscreenElement
 screenButton.innerHTML=icon(full?'Minimize':'Expand',21)
 screenButton.setAttribute('aria-label',screenButton.title=full?'Exit full screen':'Full screen')
})
function clearKeys(){dirty=true;keys={};taps.clear();rear.removeAttribute('aria-pressed')}
function setMenu(show){
 $('tabs').classList.toggle('open',show)
 menu.setAttribute('aria-expanded',show)
 menu.textContent=show?'Close':'Menu'
}
function togglePauseIcon(){
 const inactive=panel||tab!=='drive'
 document.querySelector('[data-action="pause"]').innerHTML=inactive?icon('Play'):original
 sound.pause(!!inactive)
}
function goPage(id){
 if(state)checkpoint(state)
 tab=id
 $('app').classList.toggle('playing',id==='drive')
 clearKeys()
 document.querySelectorAll('nav>button:not(.drivepick)').forEach(b=>b.classList.toggle('active',b.dataset.action===(id==='drive'&&state?.m.lot?'road':id)))
 $('drive').hidden=id!=='drive'
 $('study').hidden=id==='drive'
 if(id==='drive'){
   window.dispatchEvent(new Event('resize'))
   if(state){
     displayLesson(state,saved.transition)
     updateHud(state,keys,saved.assist,view,saved.transition)
   }
 }
 togglePauseIcon()
}
function close(){
 panel=''
 $('overlay').hidden=true
 $('hud').inert=false
 $('overlay').innerHTML=''
 clearKeys()
 togglePauseIcon()
}
function go(m,restored,run){
 if(!m||!sim)return unavailable()
 close()
 state=restored||start(m,testing?0:(saved.tries[m.id]||0)%3)
 if(run)state.run=run
 view=restored?.view??(m.lot?2:0)
 lastSave=0
 goPage('drive')
 sim.setup(state,createFreeway)
 render(.016)
 if(restored&&!testing)act('pause')
}
function unavailable(){
 goPage('drive')
 modal('error','DriveATL','Driving view unavailable','<p>Use a browser with WebGL 2 enabled. You can still use the permit test and handbook.</p><div class="buttons">'+btn('practice','Permit test','ClipboardCheck','primary')+'</div>')
}
function btn(id,label,ic='',style='ghost'){
 return `<button class="${style}" data-action="${id}">${ic?icon(ic,17):''}${label}</button>`
}
const resume=()=>btn('resume','Resume drive','Play','primary')
function modal(id,tag,heading,html,wide=false){
 panel=id
 clearKeys()
 $('overlay').innerHTML=`<section role="dialog" aria-modal="true" aria-label="${heading}" class="modal${wide?' wide':''}">
  <div class="between"><span class="eyebrow">${tag}</span>${['result','error'].includes(id)?'':`<button class="iconbtn" data-action="resume" aria-label="Close">${icon('X',18)}</button>`}</div>
  <h2>${heading}</h2>${html}</section>`
 $('overlay').hidden=false
 $('hud').inert=true
 togglePauseIcon()
 $('overlay').querySelector('button')?.focus({preventScroll:true})
}
const title=m=>titleFor(m,saved.transition)
const legal='<details class="legal"><summary>For learning only · Disclaimer</summary><p>DriveATL is independent of Georgia DDS. Streets and test results are simulated. This game cannot replace the current DDS manual, legal advice or supervised driving. Never play while driving. To the extent permitted by law, the developer accepts no liability for reliance on this game or for real-world driving decisions.</p></details>'
function transition(){
 return `<div class="change"><button class="transition" role="switch" data-action="transition" aria-checked="${saved.transition}">Switching from left-side traffic <span></span></button>
 ${saved.transition?`<p>Right-side driving tips, km/h and a practice trip are on.</p><button class="link" data-action="switch-trip">Practice the switch ${icon('ArrowRight',17)}</button>`:''}</div>`
}
function featured(){
 return `<button class="featured" data-action="go-midtown"><span><small>Midtown · 1.1 mi</small><b>Peachtree Street</b><span>Drive to the Fox ${icon('ArrowRight',17)}</span></span>${skyline()}</button>`
}
function driveList(list){
 return '<div class="lessonlist">'+list.map(m=>`
    <button data-action="go-${m.id}" class="item ${state.m===m?'selected':''} ${saved.wins[m.id]?'won':''}">
    <span>${pad(routes.indexOf(m)+1)}</span><span class="itemart">${m.lot?maneuver(m):signSVG(m.sign)}</span>${title(m)}${icon(saved.wins[m.id]?'Peach':'ChevronRight',18)}</button>`).join('')+'</div>'
}
function choose(){
 modal('lessons','Atlanta, Georgia','Choose your drive',`
  ${featured()}
  <div class="modes">${btn('go-free','Free drive','Map')}${btn('freeways','Freeways','Route')}${btn('road','Road test','TrafficCone')}</div>
  ${transition()}
  <div class="subheading"><h3>Lessons</h3><span>${icon('Peach',19)} ${course.filter(m=>saved.wins[m.id]).length} / ${course.length}</span></div>
  ${driveList(course)}${legal}`,true)
}
function road(){
 modal('road','Georgia road skills','Road test practice',`
   <p>Start with the cones, then put your skills together on a five-stage drive without coaching. Your steering setting stays in effect.</p>
   ${driveList(yard)}
   <div class="buttons">${btn('mock','Start mock drive','Flag','primary')}${btn('checklist','Test day checklist','ClipboardCheck')}</div>
   <p>Georgia lists backing, parallel parking and turnabouts. Some drivers also report a reverse bay park. Test routes and tasks vary.</p>
   <a target="_blank" rel="noopener" href="https://dds.georgia.gov/testing-and-training/test-and-exams-information">DDS road skills requirements ↗</a>${legal}`,true)
}
function mock(){
 const pick=ids=>ids[Math.floor(Math.random()*ids.length)]
 const ids=['back',pick(['parallel','turnabout']),pick(['right','posted','pedgreen']),pick(['order','green','brakes']),pick(['school','rail','left','walk'])]
 go(routeById(ids[0]),null,{ids,index:0,hits:0})
}
function help(){
 const rows=[['Accelerate and brake','↑','↓'],['Steer left and right','←','→'],['Toggle left and right signals','Q','E'],['Brake or reverse','Space','B'],['Look left, right and behind','Z','X','V'],['Camera, horn and freeway cruise','C','H','F'],['Headlights, low, high, off','L'],['Restart and pause','R','P']]
 modal('help','DriveATL','Driving settings',`
 ${transition()}
 <button class="row setting transition" role="switch" data-action="assist" aria-checked="${saved.assist}">Steering help and route cues<span></span></button>
 <button class="row setting transition" role="switch" data-action="quality" aria-checked="${saved.small}">Performance graphics<span></span></button>
 <h3>Controls</h3>
 <p class="touchhelp">Hold Gas to accelerate and Brake to stop. Tap a signal before changing lanes. Hold Look back and check the side you want to move toward. In the skills course, tap Look back once to keep looking behind, then hold Reverse. Brake to a complete stop before changing direction.</p>
 <details class="keyboardhelp" ${matchMedia('(pointer:coarse)').matches?'':'open'}><summary>Keyboard shortcuts</summary>
 <p>Use the arrows or WASD. Hold the brake until you see 0 mph. Tap a signal again to cancel it. Hold V while backing with B. In the lot, dashed lines preview where the rear wheels will go. On touchscreens, tap Look back to switch the rear view on or off in the lot.</p>
 ${rows.map(([label,...codes])=>'<div class="row"><span>'+label+'</span><div>'+codes.map(k=>'<kbd>'+k+'</kbd>').join('')+'</div></div>').join('')}
 </details><p>With assistance, signal before the junction, then tap the turn direction near the stop line and accelerate when clear. On the freeway, check V and your blind spot before tapping to change lanes.</p>
 ${legal}<div class="buttons">${resume()}</div>`)
}
function progress(){
 modal('progress','Saved in this browser','Your progress',`
   <div class="harvest"><strong>${total(saved.wins)} <span>/ ${count}</span></strong><span>Georgia peaches</span><div>${routes.map(m=>`<span title="${title(m)}" class="${saved.wins[m.id]?'earned':''}">${icon('Peach',25)}</span>`).join('')}</div></div>
   <p>Collect one peach per clean drive. You have ${total(saved.manual)} solo wins with steering help off.</p>
   <div class="badge"><b>${Object.keys(saved.seen).length} questions attempted</b><span>${Object.keys(saved.bad).length} questions need review.</span></div>
   ${saved.history.slice(-3).reverse().map(t=>'<div class="row">'+(routeById(t.id)?title(routeById(t.id)):'Drive')+'<span>'+(t.passed?'Clean drive':t.errors.length+' errors')+'</span></div>').join('')}
   <div class="buttons">${btn('lessons','Lessons','Route')}${btn('practice','Practice test','ClipboardCheck','primary')}</div>`)
}
function result(){
 const {m,passed,errors}=state
 const {run}=state
 const next=run?routeById(run.ids[run.index+1]):m.free?null:routes[routes.indexOf(m)+1]
 recordDrive(saved,state)
 checkpoint(state)
 save()
 const hits=run?run.hits+Number(passed):0
 const heading=run&&!next?`${hits} / 5 clean stages`:passed?'Clean drive':state.impact?errors.at(-1).title:'Review your drive'
 modal('result',title(m),heading,`
   ${errors.map((err,i)=>'<div class="badge bad">'+(heading===err.title?'':'<b>'+err.title+'</b>')+'<span>'+err.reason+'</span></div>').join('')}
   ${!passed&&!errors.length?'<p>Still to practice, '+m.steps.filter((_,i)=>!state.checks[i]).join(', ')+'</p>':''}
   ${m.lot&&passed?'<b>'+(m.id==='back'?state.lot.feet+' ft backed':m.id==='parallel'?state.lot.gap+' in from curb':'Aligned in the marked zone')+'</b>':''}
   ${passed?'<div class="peachreward">'+icon('Peach',30)+total(saved.wins)+' / '+count+' Georgia peaches</div>':''}
   <p>${m.note}</p>
   ${run?'<p>'+hits+' clean out of '+(run.index+1)+' stages. This is a practice score only.</p>':''}
   <div class="buttons">${run&&next?btn('next-stage','Next stage','ArrowRight','primary'):btn('reset','Try again','RotateCcw',passed?'ghost':'primary')}${run?(next?'':btn('mock','New mock drive','Flag','primary')):passed&&next&&next.lot===m.lot?btn('go-'+next.id,'Next lesson','ArrowRight','primary'):''}${btn(m.lot||run?'road':'lessons',m.lot||run?'Road test':'Lessons','List')}</div>`)
}
function act(action){
 dirty=true
 const m=state?.m
 if(['practice','handbook','daily','checklist'].includes(action)){
   goPage(action==='checklist'?'handbook':action)
   if(action==='checklist')return study.action('read:roadtest')
   if(action==='daily')return study.daily()
   return action==='practice'?study.home():study.handbook()
 }
 if(!sim&&action!=='sound')return unavailable()
 if(action.startsWith('go-'))return go(routeById(action.slice(3)))
 switch(action){
 case 'freeways':
   return modal('freeways','Atlanta · I-75 / I-85','Freeway practice',`
   <p>Match the flow, check for a gap and read the lane signs. The carpool lane on the Connector and the tolled Express Lanes have different rules.</p>
   ${driveList(course.filter(m=>m.highway))}
   <div class="buttons">${btn('freeway-rules','Signs and decisions','BookOpen','primary')}${btn('lessons','All drives')}</div>
   ${legal}`,true)
 case 'freeway-rules':goPage('practice');return study.action('freeways')
 case 'switch-trip':goPage('practice');return study.action('trip:transition')
 case 'transition':{
   saved.transition=!saved.transition
   save()
   displayLesson(state,saved.transition)
   const current=panel
   act(current)
   $('overlay').querySelector('[data-action=transition]')?.focus({preventScroll:true})
   return
 }
 case 'mock':return mock()
 case 'next-stage':{
   const run=state.run
   return go(routeById(run.ids[run.index+1]),null,{...run,index:run.index+1,hits:run.hits+Number(state.passed)})
 }
 case 'road':goPage('drive');return road()
 case 'resume':case 'drive':
   if(action==='drive'&&!panel&&tab==='drive'){goPage('drive');return choose()}
   goPage('drive')
   if(state.done||state.impact)return result()
   return close()
 case 'pause':
   if(tab!=='drive'||panel)return act('resume')
   return modal('paused','Paused',title(m),`<p>${m.note}</p><div class="buttons">${resume()}${btn('reset','Restart','RotateCcw')}</div><div class="buttons">${btn('lessons','Lessons','List')}${btn('help','Controls','Keyboard')}</div>`)
 case 'quality':saved.small=!saved.small;sim.quality(saved.small);save();return help()
 case 'assist':saved.assist=!saved.assist;save();return help()
 case 'reset':return go(m,null,state.run)
 case 'help':return help()
 case 'map':
   modal('map',m.midtown?'Midtown · South up':'Atlanta, Georgia',m.midtown?'Peachtree Street':'Practice map',`<canvas id="bigmap" width="720" height="520"></canvas>
   <p>${m.midtown?'Follow Peachtree south toward the Fox Theatre. Street shapes use 2025 U.S. Census road data. Signals and lane layouts are simulated.':'This practice layout is fictional. The arrow shows your heading and blue dots show traffic.'}</p>
   ${m.midtown?'':featured()}<div class="buttons">${resume()}${btn('lessons','Change route')}</div>`)
   return drawMap($('bigmap'),state,true)
 case 'tip':return modal('tip','Georgia driving tip',title(m),`<p>${m.note}</p>${transition()}${legal}<div class="buttons">${resume()}${btn('help','Controls','Keyboard')}</div>`)
 case 'lessons':return choose()
 case 'sound':
   enabled=!enabled
   sound.enable(enabled)
   soundBtn.innerHTML=icon(enabled?'Volume2':'VolumeX',21)
   return togglePauseIcon()
 case 'screen':
   if(document.fullscreenElement)return document.exitFullscreen()
   return document.documentElement.requestFullscreen?.().catch(()=>act('help'))
 case 'camera':
   view=(view+1)%3;state.view=view
   return

 case 'progress':goPage('drive');return progress()
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-action]')
 if(button===menu){
   const show=menu.getAttribute('aria-expanded')!=='true'
   if(show&&state?.moving&&!panel&&tab==='drive')act('pause')
   return setMenu(show)
 }
 setMenu(false)
 if(button){button.blur();act(button.dataset.action)}
 if(e.target===$('overlay')&&panel!=='result')act('resume')
})
function input(name,down,repeat=false){
 dirty=true
 if(menu.getAttribute('aria-expanded')==='true'){
   if(down&&name==='pause')setMenu(false)
   return false
 }
 if(!sim||tab!=='drive')return false
 if(!down){
   if(!taps.has(name))keys[name]=false
   else keys[name]='tap'
   return true
 }
 if(repeat)return true
 if(name==='pause'){act('pause');return true}
 if(name==='reset'){act('reset');return true}
 if(panel)return false
 if(name==='help'||name==='camera'){act(name);return true}
 press(state,name)
 if(!['signalL','signalR','lights'].includes(name)){keys[name]=true;taps.add(name)}
 return true
}
keyboard(input)
document.querySelectorAll('[data-key]').forEach(el=>{
 el.onpointerdown=e=>{
   e.preventDefault()
   if(el===rear&&state?.m.lot){
     const show=el.getAttribute('aria-pressed')!=='true'
     el.setAttribute('aria-pressed',show)
     return input('rear',show)
   }
   el.setPointerCapture(e.pointerId)
   input(el.dataset.key,true)
 }
 el.onlostpointercapture=()=>{if(el!==rear||!state?.m.lot)input(el.dataset.key,false)}
})
window.addEventListener('blur',()=>{
 clearKeys()
 if(state?.moving&&!panel&&tab==='drive')act('pause')
})
function step(dt){
 if(state.m.flash!==undefined)state.flashClock=(state.flashClock||0)+dt
 if(state.moving&&!state.done&&!state.impact){
   if(saved.assist)state.usedHelp=true
   tick(state,keys,dt,saved.assist)
 }
 for(const key of taps)if(keys[key]==='tap')keys[key]=false
 taps.clear()
}
function render(dt){
 if(state.time>lastSave+1){
   if(!checkpoint(state))$('storage').hidden=false
   lastSave=state.time
 }
 sim.draw(state,view,keys,dt,saved.assist&&!state.run)
 updateHud(state,keys,saved.assist,view,saved.transition)
 if(enabled)sound.update(state,keys)
 if(!panel&&(state.done||state.impact))result()
}
function frame(now){
 requestAnimationFrame(frame)
 if(tab!=='drive'||panel){last=now;return}
 if(!state.moving&&!Object.values(keys).some(Boolean)){
   if(!dirty&&state.m.flash===undefined){last=now;return}
   if(!dirty&&now-last<65)return
 }
 dirty=false
 const dt=Math.min(.1,(now-last)/1000)
 last=now
 const n=Math.max(1,Math.ceil(dt*100))
 for(let i=0;i<n;i++)step(dt/n)
 render(dt)
}
window.addEventListener('pagehide',()=>{if(state)checkpoint(state)})
try{
 sim=createView($('world'))
 if(saved.small)sim.quality(true)
 const previous=resumeDrive()
 go(previous?.m||course[0],previous)
 if(testing){
   let queued=false
   window.addEventListener('signready',()=>{
     if(queued)return
     queued=true
     requestAnimationFrame(()=>{queued=false;if(tab==='drive'&&!panel)render(.016)})
   })
   window.driveTest=Object.freeze({
     start:(id,assist=true,variant=0)=>{saved.assist=assist;go(routeById(id),start(routeById(id),variant))},
     read:()=>JSON.parse(JSON.stringify(state)),
     press:name=>input(name,true),
     release:name=>input(name,false),
     advance:(ms,paint=true)=>{
       if(tab!=='drive'||panel)return
       for(let n=0;n<ms;n+=10)step(Math.min(10,ms-n)/1000)
       if(paint||state.done||state.impact)render(.016)
     }
   })
 }else requestAnimationFrame(frame)
}catch(e){
 console.error(e)
 sim=null
 unavailable()
}
