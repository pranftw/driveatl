import {icon} from './icons.js'
import {drawDistrict} from './districtMap.js'
import {destinations,chooseDestination} from './directions.js'

const feet=m=>Math.max(0,Math.round(m/.3048))
const distance=(m,metric)=>feet(m)+' ft'+(metric?' · '+Math.round(m)+' m':'')
export const destination=nav=>destinations.find(p=>p.id===nav?.id)
const glyph=t=>t>0?'CornerUpRight':t<0?'CornerUpLeft':'ArrowUp'
const action=t=>t>0?'Right':t<0?'Left':'Straight'

// Draw previews on an independent route, without altering an active trip,
// traffic, stop order or the learner's position.
export function planTrip(modal,btn,s,metric){
 const active=!!s.nav
 const interactive=!s.crossed&&!s.turnPath&&!!s.approach
 const options=new Map()
 for(const d of destinations){
   const trial={...s}
   if(chooseDestination(trial,d.id))options.set(d.id,trial.nav)
 }
 let selected=s.nav||options.get('100,0')||options.values().next().value
 const note=!interactive?'Finish crossing before changing your destination.':
   'Choose a pin. Follow the route and stop before the white line at your destination.'
 modal('navigate','Atlanta · Practice district',active?'Your route':'Choose a destination',`
   <div class="planner">
     <div id="district"><canvas id="overview" width="1040" height="800" aria-label="Practice district map, north up. White arrow shows your position. Blue dots mark traffic."></canvas></div>
     <div class="trip-details">
       <div id="trip-summary" aria-live="polite"></div>
       <div class="buttons">${btn('start-nav','Start navigation','Navigation','primary')}${active?btn('cancel-nav','End navigation','RouteOff'):btn('go-free','Explore without a destination','SteeringWheel')}</div>
       <p>${note}</p>
       <small>Simulated streets · North up</small>
     </div>
   </div>`,true)
 const district=document.getElementById('district')
 const canvas=district.firstElementChild, ctx=canvas.getContext('2d')
 const start=document.querySelector('[data-action=start-nav]')
 const summary=document.getElementById('trip-summary')
 const project=drawDistrict(ctx,s,{large:true,preview:selected})
 for(const d of destinations){
   const pin=document.createElement('button'),[x,y]=project(d.x,d.z)
   pin.type='button'
   pin.className='pin'
   pin.dataset.destination=d.id
   pin.dataset.hint=d.name
   pin.setAttribute('aria-label',d.name)
   pin.disabled=!options.has(d.id)
   pin.innerHTML=icon('MapPin',17)
   pin.style.left=100*x/canvas.width+'%'
   pin.style.top=100*y/canvas.height+'%'
   pin.onclick=()=>{
     selected=options.get(d.id)
     drawDistrict(ctx,s,{large:true,preview:selected})
     refresh()
   }
   district.append(pin)
 }
 function refresh(){
   for(const el of district.querySelectorAll('.pin'))el.setAttribute('aria-pressed',el.dataset.destination===selected?.id)
   const goal=destination(selected)
   start.disabled=!goal||(!interactive&&!active)
   if(!goal){summary.innerHTML='<b>Route unavailable</b>';return}
   const current=s.nav?.id===selected.id
   start.dataset.hint=current?'Resume navigation':'Start navigation'
   start.setAttribute('aria-label',start.dataset.hint)
   start.dataset.target=selected.id
   const blocks=selected.path.length-1
   summary.innerHTML=`<b>${goal.name}</b><span>${blocks<0?'Return to the grid':distance(selected.remaining,metric)+' · '+(blocks?blocks+' '+(blocks===1?'block':'blocks'):'Next stop')}</span>`
 }
 refresh()
}
export function directions(s,metric){
 const n=s.nav
 const title=document.getElementById('lessonTitle')
 const note=document.getElementById('free')
 const finish=n.path.length===1
 const turn=finish?'Stop ahead':action(n.turn)+(n.turn?' on ':' along ')+n.street
 const changed=s.approach?.turn&&s.approach.turn!==n.turn
 const heading=changed?action(s.approach.turn)+' turn selected':n.missed?'Missed stop':!n.path.length?'Follow the loop':turn
 const symbol=changed?glyph(s.approach.turn):finish?'MapPin':glyph(n.turn)
 if(title.dataset.direction!==heading){
   title.dataset.direction=heading
   title.innerHTML=icon(symbol,21)+'<span>'+heading+'</span>'
 }
 const label=changed?'Route will update':n.missed||!n.path.length?'Finding a new route':s.crossed?'Clear the intersection':
   distance(n.distance,metric)+(finish?' · Destination':n.distance<.5?' · At the line':' · Next intersection')
 if(note.textContent!==label)note.textContent=label
}
