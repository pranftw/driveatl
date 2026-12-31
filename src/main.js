import {notices} from "./notices.js"
import './style.css'
import {createView} from './view.js'
import {createFreeway} from './freeway.js'
import {createSound} from './sound.js'
import {keyboard,actions} from './vehicle.js'
import {startLesson,lessons,free,highway,updateCity,signalCar} from './lessons.js'
import {initFree} from './freeDrive.js'
import {initHighway,updateHighway} from './highway.js'
import {$,shell,updateHud,displayLesson,drawMap,count,pad} from './hud.js'
import {icon} from './icons.js'
import {sources} from './bank.js'

shell()
document.querySelector("#study").dataset.licenses=JSON.stringify(notices)
const storageKey='driveATL.1'
const saved={wins:{},bad:{},seen:{},exams:[],tries:{},drills:{},assist:true,small:false}
try{Object.assign(saved,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
  $('score').textContent=Object.values(saved.wins).filter(Boolean).length
}
save()
const all=[...lessons,highway]
const sound=createSound()
let enabled=false, tab='drive', panel='', state, view=0, keys={}, sim, errorCount=0, last=0
const original=document.querySelector('[data-action="pause"]').innerHTML
const soundBtn=document.querySelector('[data-action="sound"]')
function clearKeys(){keys={}}
function togglePauseIcon(){
 const inactive=panel||tab!=='drive'
 document.querySelector('[data-action="pause"]').innerHTML=inactive?icon('Play'):original
 sound.pause(!!inactive)
}
function goPage(id){
 tab=id
 clearKeys()
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.action===id))
 $('drive').hidden=id!=='drive'
 $('study').hidden=id==='drive'
 if(id==='drive')window.dispatchEvent(new Event('resize'))
 togglePauseIcon()
}
function close(){
 panel=''
 $('overlay').hidden=true
 $('overlay').innerHTML=''
 clearKeys()
 togglePauseIcon()
}
function go(m){
 close()
 goPage('drive')
 state=startLesson(m)
 if(m.free)initFree(state)
 if(m.highway)initHighway(state)
 errorCount=0
 sim.setup(state,createFreeway)
 displayLesson(state)
 updateHud(state,keys,saved.assist,view)
 sim.draw(state,view,keys,.016,saved.assist)
}
function btn(id,label,ic='',style='ghost'){
 return `<button class="${style}" data-action="${id}">${ic?icon(ic,17):''}${label}</button>`
}
const resume=()=>btn('resume','Resume drive','Play','primary')
function modal(id,tag,heading,html,wide=false){
 panel=id
 clearKeys()
 $('overlay').innerHTML=`<section role="dialog" aria-modal="true" aria-label="${heading}" class="modal${wide?' wide':''}">
  <div class="between"><span class="eyebrow">${tag}</span>${id==='result'?'':`<button class="iconbtn" data-action="resume" aria-label="Close">${icon('X',18)}</button>`}</div>
  <h2>${heading}</h2>${html}</section>`
 $('overlay').hidden=false
 togglePauseIcon()
 $('overlay').querySelector('button')?.focus({preventScroll:true})
}
function choose(){
 modal('lessons','Atlanta, Georgia','Choose your drive',`
  <div class="buttons">${btn('go-free','City free drive','Map','primary')}${btn('go-highway','Freeway drive','Route')}</div>
  <p>Start anywhere. Complete a drive without a mistake to earn its trophy.</p>
  <div class="lessonlist">${all.map((m,i)=>`
    <button data-action="go-${m.id}" class="item ${state.m===m?'selected':''} ${saved.wins[m.id]?'won':''}">
    <span>${pad(i+1)}</span>${m.title}${icon(saved.wins[m.id]?'CircleCheck':'ChevronRight',18)}</button>`).join('')}
  </div>`,true)
}
function help(){
 const rows=[['Accelerate and brake','↑','↓'],['Steer left and right','←','→'],['Toggle left and right signals','Q','E'],['Brake or reverse','Space','B'],['Look left, right and behind','Z','X','V'],['Camera, horn and freeway cruise','C','H','F'],['Restart and pause','R','P']]
 modal('help','Driving settings','Controls',`
 <p>Use the arrows or WASD. Hold the brake until you see 0 mph. Tap a signal again to cancel it.</p>
 ${rows.map(([label,...codes])=>'<div class="row"><span>'+label+'</span><div>'+codes.map(k=>'<kbd>'+k+'</kbd>').join('')+'</div></div>').join('')}
 <p>With assistance, signal before the junction, then tap the turn direction near the stop line and accelerate when clear. On the freeway, check V and your blind spot before tapping to change lanes.</p>
 <div class="row">Steering help and route cues${btn('assist',saved.assist?'On':'Off')}</div>
 <div class="row">Graphics${btn('quality',saved.small?'Performance':'High')}</div>
 <div class="buttons">${resume()}</div>`)
}
function progress(){
 modal('progress','Saved in this browser','Your progress',`
   <div class="badge"><b>${Object.keys(saved.wins).length} of ${count} lessons mastered</b><span>Complete each route with no violations.</span></div>
   <div class="badge"><b>${Object.keys(saved.seen).length} questions attempted</b><span>${Object.keys(saved.bad).length} questions need review.</span></div>
   <div class="buttons">${btn('lessons','Lessons','Route')}${btn('practice','Practice test','ClipboardCheck','primary')}</div>`)
}
function result(){
 const {m,passed,errors}=state
 const idx=all.indexOf(m),next=all[idx+1]
 if(passed)saved.wins[m.id]=true
 saved.tries[m.id]=(saved.tries[m.id]||0)+1
 save()
 modal('result',m.title,passed?'Lesson complete':state.impact?errors.at(-1).title:'Review your drive',`
   ${errors.map((err,i)=>'<div class="badge bad">'+(state.impact&&i===errors.length-1?'':'<b>'+err.title+'</b>')+'<span>'+err.reason+'</span></div>').join('')}
   <p>${m.note}</p>
   <div class="buttons">${btn('reset','Try again','RotateCcw',passed?'ghost':'primary')}${passed&&next?btn('go-'+next.id,'Next lesson','ArrowRight','primary'):btn('lessons','Lessons','List')}${passed&&!next?btn('practice','Take a test','ClipboardCheck','primary'):''}</div>`)
}
function infoPage(id){
 goPage(id)
 $('study').innerHTML='<div style="max-width:650px;margin:44px auto;padding:20px"><h2>Official Georgia DDS resources</h2>'+sources.slice(0,7).map(a=>'<div class="badge"><b><a target="_blank" rel="noopener" href="'+a.url+'">'+a.title+'</a></b><span>'+a.description+'</span></div>').join('')+'</div>'
}
function act(action){
 const m=state.m
 if(action.startsWith('go-'))return go([free,...all].find(r=>r.id===action.slice(3)))
 switch(action){
 case 'resume':case 'drive':
   goPage('drive')
   if(state.done||state.impact)return result()
   return close()
 case 'pause':
   if(tab!=='drive'||panel)return act('resume')
   return modal('paused','Paused',m.title,`<p>${m.note}</p><div class="buttons">${resume()}${btn('reset','Restart','RotateCcw')}</div><div class="buttons">${btn('lessons','Lessons','List')}${btn('help','Controls','Keyboard')}</div>`)
 case 'quality':saved.small=!saved.small;sim.quality(saved.small);save();return help()
 case 'assist':saved.assist=!saved.assist;save();return help()
 case 'reset':return go(m)
 case 'help':return help()
 case 'map':
   modal('map','Practice map','Atlanta streets',`<p>The practice layout is fictional. Your arrow points in the direction you’re facing. Amber dots show traffic.</p><canvas id="bigmap" width="720" height="630"></canvas><div class="buttons">${resume()}${btn('lessons','Change route')}</div>`)
   return drawMap($('bigmap'),state,true)
 case 'tip':return modal('tip','Georgia driving tip',m.title,`<p>${m.note}</p><div class="buttons">${resume()}${btn('help','Controls','Keyboard')}</div>`)
 case 'lessons':return choose()
 case 'sound':
   enabled=!enabled
   sound.enable(enabled)
   soundBtn.innerHTML=icon(enabled?'Volume2':'VolumeX',21)
   return togglePauseIcon()
 case 'camera':
   view=(view+1)%3
   return
 case 'practice':case 'handbook':return infoPage(action)
 case 'progress':goPage('drive');return progress()
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-action]')
 if(button){button.blur();act(button.dataset.action)}
 if(e.target===$('overlay')&&panel!=='result')act('resume')
})
const taps=new Set()
function input(name,down,repeat=false){
 if(tab!=='drive')return false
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
 if(name==='signalL'||name==='signalR')signalCar(state,name==='signalL'?-1:1)
 else{keys[name]=true;taps.add(name)}
 if(['forward','backward','cruise','signalL','signalR'].includes(name))state.moving=true
 return true
}
keyboard(input)
document.querySelectorAll('[data-key]').forEach(el=>{
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);input(el.dataset.key,true)}
 el.onlostpointercapture=()=>input(el.dataset.key,false)
})
window.addEventListener('blur',()=>{
 clearKeys()
 if(state?.moving&&!panel&&tab==='drive')act('pause')
})
function step(dt){
 if(state.moving&&!state.done&&!state.impact){
   if(state.m.highway)updateHighway(state,keys,dt,saved.assist)
   else updateCity(state,keys,dt,saved.assist)
   if(state.errors.length>errorCount)errorCount=state.errors.length
 }
 for(const key of taps)if(keys[key]==='tap')keys[key]=false
 taps.clear()
}
function render(dt){
 sim.draw(state,view,keys,dt,saved.assist)
 updateHud(state,keys,saved.assist,view)
 if(enabled)sound.update(state,keys)
 if(!panel&&(state.done||state.impact))result()
}
function frame(now){
 requestAnimationFrame(frame)
 if(tab!=='drive'||panel){last=now;return}
 if(!state.moving&&!Object.values(keys).some(Boolean)&&now-last<65)return
 const dt=Math.min(.1,(now-last)/1000)
 last=now
 const n=Math.max(1,Math.ceil(dt*100))
 for(let i=0;i<n;i++)step(dt/n)
 render(dt)
}
try{
 sim=createView($('world'))
 if(saved.small)sim.quality(true)
 go(lessons[0])
 requestAnimationFrame(frame)
}catch(e){
 console.error(e)
 modal('error','DriveATL','Driving view unavailable','<p>Use a browser with WebGL 2 enabled. The practice tests and handbook are available from the top bar.</p>')
}
