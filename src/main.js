import {caseIds,cleanCases,practiceMenu} from './priority.js'
import './style.css'
import geist from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?inline'
import {loadGeist} from './type.js'
import {controls,tooltips,hint,keyIcon,touch} from './controls.js'
import {setGear} from './transmission.js'
import {destination,planTrip} from './navigation.js'
import {chooseDestination} from './directions.js'
import {mockIds} from './mock.js'
import {tour,cue} from './walkthrough.js'
import {createView} from './view.js'
import {createFreeway} from './freeway.js'
import {createSound} from './sound.js'
import {keyboard} from './vehicle.js'
import {course} from './lessons.js'
import {yard} from './lot.js'
import {scoredRoutes as routes,start,press,tick,routeById} from './engine.js'
import {saveProgress,loadProgress,resumeDrive,checkpoint,recordDrive} from './storage.js'
import {createStudy} from './study.js'
import {credits} from './notices.js'
import {signSVG} from './signs.js'
import {skyline,maneuver} from './illustrations.js'
import {$,shell,titleFor,updateHud,displayLesson,drawMap,count,pad} from './hud.js'
import {icon} from './icons.js'

const fontReady=loadGeist(geist)
shell()
tooltips()
const saved=loadProgress()
const study=createStudy($('study'),saved,save,()=>act('drive'),goPage)
const total=group=>routes.filter(m=>group[m.id]).length
function save(){
  if(!saveProgress(saved))$('storage').hidden=false
  $('score').textContent=total(saved.wins)
}
$('score').textContent=total(saved.wins)
const taps=new Set()
const testing=new URLSearchParams(location.search).get('test')==='1'
const notice=$('disclaimer')
if(!testing){
  notice.addEventListener('keydown',e=>e.stopPropagation())
  notice.querySelector('button').onclick=()=>{
    if(notice.close)notice.close()
    else notice.removeAttribute('open')
  }
  if(notice.showModal)notice.showModal()
  else notice.setAttribute('open','')
}
const sound=createSound()
let planning=null
let dirty=true
const invalidate=()=>{dirty=true}
for(const event of ['signready','resize','pageshow'])window.addEventListener(event,invalidate)
document.fonts.ready.then(invalidate)
let enabled=false, tab='drive', panel='', state, view=0, keys={}, sim, lastSave=0, last=0
const original=document.querySelector('[data-action="pause"]').innerHTML
const soundBtn=document.querySelector('[data-action="sound"]')
const menu=document.querySelector('.menu')
const dock=document.querySelector('#hud footer')
const smallScreen=matchMedia('(pointer:coarse) and (max-width:950px), (max-width:760px)')
function layoutControls(){
 if(menu.getAttribute('aria-expanded')==='true')setMenu(false)
 const bar=document.querySelector('.tools')
 const drives=$('tabs').querySelector('[data-action=navigate]')
 if(smallScreen.matches)$('tabs').append(drives,bar)
 else{
   $('tabs').querySelector('[data-action=drive]').after(drives)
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
 hint(screenButton,full?'Exit full screen':'Full screen')
})
function clearKeys(){dirty=true;keys={};taps.clear();rear.removeAttribute('aria-pressed')}
function setMenu(show){
 if(show===menuOpen())return
 clearKeys()
 $('tabs').classList.toggle('open',show)
 menu.setAttribute('aria-expanded',show)
 menu.innerHTML=icon(show?'X':'Menu')
 menu.setAttribute('aria-label',show?'Close menu':'Open menu')
 togglePauseIcon()
}
function menuOpen(){return menu.getAttribute('aria-expanded')==='true'}
function togglePauseIcon(){
 const inactive=panel||tab!=='drive'
 document.querySelector('[data-action="pause"]').innerHTML=inactive?icon('Play'):original
 hint(document.querySelector('[data-action="pause"]'),inactive?'Resume (P)':'Pause (P)')
 sound.pause(!!inactive||menuOpen())
}
function goPage(id){
 if(state)checkpoint(state)
 tab=id
 $('app').classList.toggle('playing',id==='drive')
 clearKeys()
 const active=id==='drive'?(state?.m.lot?'road':state?.nav?'navigate':'drive'):id
 document.querySelectorAll('nav>button').forEach(b=>b.classList.toggle('active',b.dataset.action===active))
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
function go(m,restored,run,resuming=false){
 if(!m||!sim)return unavailable()
 if(state?.m.tour&&!m.tour&&!testing&&!saved.tutorial){saved.tutorial=true;save()}
 close()
 state=restored||start(m,testing?0:(saved.tries[m.id]||0)%3)
 if(run)state.run=run
 view=restored?.view??(m.lot?2:0)
 lastSave=0
 goPage('drive')
 sim.setup(state,createFreeway)
 render(.016)
 if(resuming&&!testing)act('pause')
}
function unavailable(){
 goPage('drive')
 modal('error','DriveATL','Driving view unavailable','<p>Use a browser with WebGL 2 enabled. You can still use the permit test and handbook.</p><div class="buttons">'+btn('practice','Permit test','ClipboardCheck','primary')+'</div>')
}
function btn(id,label,ic='Route',style='ghost'){
 return `<button class="${style}" data-action="${id}" aria-label="${label}" data-hint="${label}">${icon(ic,20)}</button>`
}
const resume=()=>btn('resume','Resume drive','Play','primary')
function modal(id,tag,heading,html,wide=false){
 panel=id
 clearKeys()
 $('overlay').innerHTML=`<section role="dialog" aria-modal="true" aria-label="${heading}" class="modal${wide?' wide':''}">
  <div class="between"><span class="eyebrow">${tag}</span>${['result','error'].includes(id)?'':`<button class="iconbtn" data-action="resume" aria-label="Close" data-hint="Close">${icon('X',18)}</button>`}</div>
  <h2>${heading}</h2>${html}</section>`
 $('overlay').hidden=false
 $('hud').inert=true
 togglePauseIcon()
 $('overlay').querySelector('button')?.focus({preventScroll:true})
}
const title=m=>titleFor(m,saved.transition)
const legal='<details class="legal"><summary>For learning only · Disclaimer</summary><p>DriveATL is independent of Georgia DDS. AI-generated lessons and feedback may contain mistakes. Use caution and verify rules in the current Georgia DDS Drivers’ Manual. Streets and test results are simulated. This game cannot replace the current DDS manual, legal advice or supervised driving. Never play while driving. To the extent permitted by law, the developer accepts no liability for reliance on this game or for real-world driving decisions.</p></details>'
function setting(id,label,checked){
 return `<div class="setting"><span>${label}</span><button class="transition" role="switch" aria-label="${label}" data-action="${id}" aria-checked="${checked}"><span></span></button></div>`
}
function transition(){
 return `<div class="change">${setting('transition','Switching from left-side traffic',saved.transition)}
 ${saved.transition?`<div class="setting"><p>Show km/h and tips for driving on the right.</p>${btn('switch-trip','Practice driving on the right','ArrowRight')}</div>`:''}</div>`
}
function featured(){
 return `<div class="featured"><span><small>Midtown · 1.1 mi</small><b>Peachtree Street</b><span>To the Fox Theatre</span></span>${skyline()}${btn('go-midtown','Drive Peachtree Street','ArrowRight')}</div>`
}
function driveList(list){
 return '<div class="lessonlist">'+list.map(m=>`
    <div class="item ${state.m===m?'selected':''} ${saved.wins[m.id]?'won':''}">
    <span>${pad(routes.indexOf(m)+1)}</span><span class="itemart">${m.lot?maneuver(m):signSVG(m.sign)}</span>${title(m)}<button data-action="go-${m.id}" aria-label="${title(m)}">${icon(saved.wins[m.id]?'Peach':'ChevronRight',18)}</button></div>`).join('')+'</div>'
}
function choose(){
 modal('lessons','Atlanta, Georgia','Choose your drive',`
  ${featured()}
  <div class="modes">${btn('go-tour','First drive walkthrough','CirclePlay')}${btn('navigate','Choose a destination','MapPinned')}${btn('go-free','Free drive','Map')}${btn('freeways','Freeways','Route')}${btn('road','Road test','TrafficCone')}</div>
  <div class="setting priority-entry"><span>Right of way <small>${cleanCases(saved)} / ${caseIds.length}</small></span>${btn('priority','Practice right of way','ChevronRight')}</div>
  ${transition()}
  <div class="subheading"><h3>Lessons</h3><span>${icon('Peach',19)} ${course.filter(m=>saved.wins[m.id]).length} / ${course.length}</span></div>
  ${driveList(course)}${legal}`,true)
}
function road(){
 modal('road','Georgia road skills','Road test practice',`
   <p>Each mock drive has eight stages. You’ll get a destination and a review after each stage. Route hints are off. Your steering setting stays the same.</p>
   <div class="test-options">
     <section><div><h3>Road skills</h3><p>Back up, park, turn around and navigate city traffic.</p></div>${btn('mock','Start road skills test','Flag','primary')}</section>
     <section><div><h3>Hazard challenge</h3><p>Handle poor visibility, faulty signals and freeway traffic.</p></div>${btn('challenge','Start hazard challenge','AlertTriangle')}</section>
   </div>
   <div class="subheading"><h3>Practice a maneuver</h3>${btn('checklist','Test day checklist','ClipboardCheck')}</div>
   ${driveList(yard)}
   <p>The three Georgia lot exercises are straight backing, parallel parking and a turnabout. Reverse bay parking is extra practice.</p>
   <p>These scores are for practice only. An examiner also watches how you sit, look around and operate your vehicle. Practice in a real car with a qualified supervisor.</p>
   <a target="_blank" rel="noopener" href="https://dds.georgia.gov/testing-and-training/test-and-exams-information">DDS road skills requirements ${icon('ExternalLink',16)}</a>${legal}`,true)
}
function mock(mode){
 const ids=mockIds(mode)
 go(routeById(ids[0]),null,{mode,ids,index:0,hits:0,missed:[]})
}
function help(){
 const grouped=[['signalL','signalR'],['left','right'],['brake','forward'],['lookL','lookR'],['rear','backward'],['lights','cruise']]
 const navigation=[['MapPinned','Navigation','M'],['Camera','Camera','C'],['RotateCcw','Restart','R'],['Pause','Pause','P'],['Settings2','Settings','?']]
 const entry=([symbol,label,key])=>`<div>${icon(symbol,19)}<span>${label}</span>${touch.matches?'':keyIcon(key)}</div>`
 modal('help','DriveATL','Controls',`
 <div class="setting replay"><span>First drive walkthrough</span>${btn('go-tour','Start walkthrough','CirclePlay')}</div>
 <div class="legend">${grouped.flat().map(key=>entry(controls[key])).join('')}${navigation.map(entry).join('')}</div>
 <p>${touch.matches?'Hold a menu icon to see its name. Tap a signal again to cancel it. In the lot, tap the rearview mirror to keep looking back.':'Use the arrow keys or WASD. Space also brakes. Hold V while reversing with B. Tap a signal again to cancel it.'}</p>
 <h3>Automatic transmission</h3>
 <p>${touch.matches?'Tap the speedometer or gear indicator.':'Select a gear or press 1 through 4.'} Stop before shifting. The brake holds the car while you select Park, Reverse, Neutral or Drive. In Reverse, check behind you and use the accelerator to back up.</p>
 <h3>Driving preferences</h3>
 ${transition()}
 ${setting('assist','Steering assist and route cues',saved.assist)}
 ${setting('quality','Reduce graphics for slower devices',saved.small)}
 <p>With steering assist on, signal before a turn. When the road is clear, tap the direction you want to turn, then accelerate gently.</p>
 ${legal}<div class="buttons">${resume()}</div>`)
}
function progress(){
 modal('progress','Saved in this browser','Your progress',`
   <div class="harvest"><strong>${total(saved.wins)} <span>/ ${count}</span></strong><span>Georgia peaches</span><div>${routes.map(m=>`<span title="${title(m)}" class="${saved.wins[m.id]?'earned':''}">${icon('Peach',25)}</span>`).join('')}</div></div>
   <p>Each clean drive earns a peach. You’ve completed ${total(saved.manual)} without steering assist.</p>
   <div class="badge"><b>${Object.keys(saved.seen).length} questions attempted</b><span>${Object.keys(saved.bad).length} questions need review.</span></div>
   ${saved.history.slice(-3).reverse().map(t=>'<div class="row">'+(routeById(t.id)?title(routeById(t.id)):'Drive')+'<span>'+(t.passed?'Clean drive':'Review')+'</span></div>').join('')}
   <div class="buttons">${btn('lessons','Lessons','Route')}${btn('practice','Practice test','ClipboardCheck','primary')}</div>`)
}
function result(){
 const {m,passed,errors}=state
 if(m.tour){
   if(!testing&&!saved.tutorial){saved.tutorial=true;save()}
   checkpoint(state)
   return modal('result','Walkthrough complete','Your first right turn',`
    <p>You signaled, stopped and checked both ways. Try the first lesson at your own pace.</p>
    <div class="buttons">${btn('go-intro','Start the first lesson','ArrowRight','primary')}${btn('reset','Replay walkthrough','RotateCcw')}${btn('lessons','Choose a drive','Route')}</div>${credits}`)
 }
 if(state.nav){
   const nav=state.nav
   const goal=destination(nav)
   const faults=errors.slice(nav.errors)
   recordDrive(saved,state)
   checkpoint(state)
   save()
   return modal('result',goal.name,nav.arrived?'You’ve arrived':'Drive interrupted',`
    <p>${nav.reroutes?'Route changes · '+nav.reroutes+'<br>':''}${faults.length?'Review these decisions before you try again.':'You reached the destination and stopped behind the line.'}</p>
    ${faults.map(err=>'<div class="badge bad"><b>'+err.title+'</b><span>'+err.reason+'</span></div>').join('')}
    <div class="buttons">${btn('navigate','Choose another destination','MapPinned','primary')}${btn('reset','Repeat route','RotateCcw')}${btn('go-free','Free drive','SteeringWheel')}</div>`)
 }
 const {run}=state
 const next=run?routeById(run.ids[run.index+1]):m.free?null:routes[routes.indexOf(m)+1]
 recordDrive(saved,state)
 checkpoint(state)
 save()
 const hits=run?run.hits+Number(passed):0
 const missed=run?[...(run.missed||[]),...(passed?[]:[m.id])]:[]
 const heading=run&&!next?`${hits} / ${run.ids.length} clean stages`:passed?'Clean drive':state.impact?errors.at(-1).title:'Review your drive'
 const label=run?(run.mode==='challenge'?'Hazard challenge':'Road skills')+' · '+(run.index+1)+' / '+run.ids.length:title(m)
 modal('result',label,heading,`
   ${errors.map((err,i)=>'<div class="badge bad">'+(heading===err.title?'':'<b>'+err.title+'</b>')+'<span>'+err.reason+'</span></div>').join('')}
   ${!passed&&!errors.length?'<p>Still to practice, '+m.steps.filter((_,i)=>!state.checks[i]).join(', ')+'</p>':''}
   ${m.lot&&passed?'<b>'+(m.id==='back'?state.lot.feet+' ft backed':m.id==='parallel'?state.lot.gap+' in from curb':'Aligned in the marked zone')+'</b>':''}
   ${passed?'<div class="peachreward">'+icon('Peach',30)+total(saved.wins)+' / '+count+' Georgia peaches</div>':''}
   ${errors.some(err=>err.reason===m.note)?'':'<p>'+m.note+'</p>'}
   ${run?(next?'<p>Up next · '+title(next)+'</p>':'<p>This is a practice score. Georgia DDS uses its own road test and scoring.</p>'+(missed.length?'<h3>Practice again</h3>'+driveList(missed.map(routeById)):'')):''}
   <div class="buttons">${resultActions(m,run,next,passed)}</div>`)
}
function resultActions(m,run,next,passed){
 if(state.practiceCase)return btn('priority','Pick another situation','List','primary')
   +btn('reset','Replay this situation','RotateCcw')+btn('shuffle-case','Random situation','Shuffle')
 const roadMenu=m.lot||run
 const actions=[]
 if(run&&next)actions.push(btn('next-stage','Next stage','ArrowRight','primary'))
 else{
   actions.push(btn('reset','Try again','RotateCcw',passed?'ghost':'primary'))
   if(run)actions.push(btn(run.mode==='challenge'?'challenge':'mock','New mock drive','Flag','primary'))
   else if(passed&&next&&next.lot===m.lot)actions.push(btn('go-'+next.id,'Next lesson','ArrowRight','primary'))
 }
 actions.push(btn(roadMenu?'road':'lessons',roadMenu?'Road test':'Lessons','List'))
 return actions.join('')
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
 if(action==='shuffle-case'||action.startsWith('case-')){
   const untried=caseIds.filter(id=>!saved.cases[id])
   const pool=untried.length?untried:caseIds
   const tag=action==='shuffle-case'?pool[Math.floor(Math.random()*pool.length)]:action.slice(5)
   if(!caseIds.includes(tag))return
   const [id,n]=tag.split('-')
   const next=start(routeById(id),Number(n))
   next.practiceCase=true
   return go(next.m,next)
 }
 if(action.startsWith('gear-')){
   if(panel||tab!=='drive'||m.tour)return
   // A stationary shift applies the foot brake automatically. This works
   // for a single pointer, without requiring simultaneous mouse presses.
   const hold=state.car.speed===0&&!keys.forward&&!keys.backward
   if(hold)state.car.brake=true
   setGear(state,action.slice(-1),!!keys.brake||hold)
   setShiftOpen(false)
   render(.016)
   return
 }
 switch(action){
 case 'shift':return setShiftOpen(!$('shifter').classList.contains('open'))
 case 'skip':return go(course[0])
 case 'freeways':
   return modal('freeways','Atlanta','Freeway practice',`
   <p>Practice merging, reading lane signs and taking exits on either side. The Piedmont Ave interchange is fictional.</p>
   ${driveList(course.filter(m=>m.highway))}
   <div class="buttons">${btn('freeway-rules','Signs and decisions','BookOpen','primary')}${btn('lessons','All drives')}</div>
   ${legal}`,true)
 case 'priority':return modal('priority','Driving practice','Right of way',practiceMenu(saved,btn),true)
 case 'priority-study':goPage('practice');return study.action('priority')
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
 case 'mock':return mock('road')
 case 'challenge':return mock('challenge')
 case 'next-stage':{
   const run=state.run
   return go(routeById(run.ids[run.index+1]),null,{...run,index:run.index+1,hits:run.hits+Number(state.passed),missed:[...(run.missed||[]),...(state.passed?[]:[m.id])]})
 }
 case 'road':goPage('drive');return road()
 case 'resume':case 'drive':
   if(action==='drive'&&!panel&&tab==='drive'){goPage('drive');return choose()}
   goPage('drive')
   if(state.done||state.impact)return result()
   return close()
 case 'pause':
   if(tab!=='drive'||panel)return act('resume')
   return modal('paused','Paused',title(m),`<p>${m.note}</p><div class="buttons">${resume()}${btn('reset','Restart','RotateCcw')}${btn('lessons','Lessons','List')}${btn('help','Controls','Keyboard')}</div>${credits}`)
 case 'quality':saved.small=!saved.small;sim.quality(saved.small);save();return help()
 case 'assist':saved.assist=!saved.assist;save();return help()
 case 'reset':{
   if(state.practiceCase)return act('case-'+m.id+'-'+state.variant)
   if(!state.nav)return go(m,null,state.run)
   const trip=start(routeById('free'))
   chooseDestination(trip,state.nav.id)
   return go(trip.m,trip)
 }
 case 'navigate':
   if(tab!=='drive')goPage('drive')
   planning=m.free&&!state.done&&!state.impact?state:start(routeById('free'))
   return planTrip(modal,btn,planning,saved.transition)
 case 'start-nav':{
   const target=$('overlay').querySelector('[data-action=start-nav]').dataset.target
   if(planning===state&&state.nav?.id===target)return act('resume')
   if(!chooseDestination(planning,target))return
   return go(planning.m,planning)
 }
 case 'cancel-nav':
   chooseDestination(state,null)
   return act('resume')
 case 'help':return help()
 case 'map':
   if(m.free||m.tour||m.id==='intro')return act('navigate')
   modal('map',m.midtown?'Midtown · South up':'Atlanta, Georgia',m.midtown?'Peachtree Street':'Practice map',`<canvas id="bigmap" width="720" height="520"></canvas>
   <p>${m.midtown?'Follow Peachtree south toward the Fox Theatre. Street shapes use 2025 U.S. Census road data. Signals and lane layouts are simulated.':'This practice layout is fictional. The arrow shows your heading and blue dots show traffic.'}</p>
   ${m.midtown?'':featured()}<div class="buttons">${resume()}${btn('navigate','Choose a destination','MapPinned')}${btn('lessons','Change route')}</div>`)
   return drawMap($('bigmap'),state,true)
 case 'tip':return modal('tip','Georgia driving tip',title(m),`<p>${m.note}</p>${transition()}${legal}<div class="buttons">${resume()}${btn('help','Controls','Keyboard')}</div>`)
 case 'lessons':return choose()
 case 'sound':
   enabled=!enabled
   sound.enable(enabled)
   hint(soundBtn,enabled?'Mute sound':'Turn on sound')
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
function setShiftOpen(show){
 $('shifter').classList.toggle('open',show)
 document.querySelector('.shift-toggle').setAttribute('aria-expanded',show)
}
// Dialog navigation stays in the foreground until the learner goes back.
document.addEventListener('keydown',e=>{
 if(/^[1-4]$/.test(e.key)&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!panel&&sim&&tab==='drive'&&!menuOpen()&&!state?.m.tour){
   e.preventDefault()
   return act('gear-'+'PRND'[Number(e.key)-1])
 }
 if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&sim&&tab==='drive'&&(!panel||panel==='navigate')){
   e.preventDefault()
   setMenu(false)
   return act(panel?'resume':'navigate')
 }
 if(e.key!=='Tab'||!panel||tab!=='drive')return
 const items=Array.from($('overlay').querySelectorAll('button:not([disabled]),a[href],summary')).filter(el=>el.offsetWidth)
 const first=items[0],last=items.at(-1)
 if(!first)return
 if(!$('overlay').contains(document.activeElement)||document.activeElement===(e.shiftKey?first:last)){
   e.preventDefault()
   ;(e.shiftKey?last:first).focus()
 }
})
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-action]')
 if(button?.dataset.action!=='shift')setShiftOpen(false)
 if(button===menu){
   const show=menu.getAttribute('aria-expanded')!=='true'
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
   if(!keys[name])return true
   if(!taps.has(name))keys[name]=false
   else keys[name]='tap'
   return true
 }
 if(repeat)return true
 if(name==='pause'){
   if($('shifter').classList.contains('open'))setShiftOpen(false)
   else act('pause')
   return true
 }
 if(name==='reset'){act('reset');return true}
 if(panel)return false
 if(name==='help'||name==='camera'){act(name);return true}
 if(state.m.tour&&name!==cue(state))return true
 press(state,name)
 if(!['signalL','signalR','lights'].includes(name)){keys[name]=true;taps.add(name)}
 return true
}
keyboard(input)
document.querySelectorAll('[data-key]').forEach(el=>{
 el.onpointerdown=e=>{
   e.preventDefault()
   setShiftOpen(false)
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
 const glance=state.glance
 const controls=state.m.tour?{...keys,lookL:glance==='lookL',lookR:glance==='lookR'}:keys
 sim.draw(state,view,controls,dt,(state.m.tour||saved.assist)&&!state.run)
 updateHud(state,controls,saved.assist,view,saved.transition)
 if(enabled)sound.update(state,keys)
 if(!panel&&(state.done||state.impact))result()
}
function frame(now){
 requestAnimationFrame(frame)
 if(notice.hasAttribute('open')){last=now;return}
 if(tab!=='drive'||panel||menuOpen()){last=now;return}
 if((!state.moving||state.m.tour&&!state.glance)&&!Object.values(keys).some(Boolean)){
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
async function boot(){
try{
 await fontReady
 sim=createView($('world'))
 if(saved.small)sim.quality(true)
 const previous=resumeDrive()
 const first=!testing&&!saved.tutorial?tour:course[0]
 go(previous?.m||first,previous,undefined,!!previous)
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
       if(tab!=='drive'||panel||menuOpen())return
       for(let n=0;n<ms;n+=10)step(Math.min(10,ms-n)/1000)
       if(paint||state.done||state.impact)render(Math.max(.016,ms/1000))
     }
   })
 }else requestAnimationFrame(frame)
}catch(e){
 console.error(e)
 sim=null
 unavailable()
}
}
boot()
