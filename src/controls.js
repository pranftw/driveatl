import {icon} from './icons.js'

// One vocabulary for touch, mouse, keyboard, the instructor and the help panel.
export const controls={
  signalL:['CornerUpLeft','Signal left','Q'],
  signalR:['CornerUpRight','Signal right','E'],
  left:['ChevronLeft','Steer left','←'],
  right:['ChevronRight','Steer right','→'],
  brake:['CircleStop','Brake','↓'],
  forward:['Gauge','Accelerate','↑'],
  rear:['PanelTop','Look back','V'],
  backward:['CircleArrowDown','Reverse','B'],
  lookL:['ArrowLeftFromLine','Look left','Z'],
  lookR:['ArrowRightFromLine','Look right','X'],
  cruise:['CircleGauge','Cruise at 50 mph','F'],
  lights:['Lightbulb','Headlights','L']
}
export const touch=matchMedia('(pointer:coarse)')
const keyArrows={'←':'ArrowLeft','→':'ArrowRight','↓':'ArrowDown','↑':'ArrowUp'}
export function keyIcon(key){
  return '<kbd>'+(keyArrows[key]?icon(keyArrows[key],18):key)+'</kbd>'
}
export function control(name){
  const [symbol,label,key]=controls[name]
  return `<button type="button" data-key="${name}" aria-label="${label}" data-hint="${label} · ${key}">${icon(symbol,name==='left'||name==='right'?24:21)}</button>`
}
export function hint(el,label){
  el.dataset.hint=label
  el.setAttribute('aria-label',label)
}
export function tooltips(){
  const tip=document.createElement('div')
  tip.id='tooltip'
  tip.setAttribute('role','tooltip')
  tip.hidden=true
  document.body.append(tip)
  let timer,active
  function hide(){
    clearTimeout(timer)
    active=null
    tip.hidden=true
  }
  function show(target,delay){
    if(!target||active===target)return
    hide()
    active=target
    timer=setTimeout(()=>{
      if(!target.isConnected||!target.offsetWidth)return hide()
      const rect=target.getBoundingClientRect()
      tip.replaceChildren()
      for(const part of target.dataset.hint.split(/([↑↓←→])/)){
        if(keyArrows[part])tip.insertAdjacentHTML('beforeend',icon(keyArrows[part],16))
        else tip.append(part)
      }
      tip.hidden=false
      const x=rect.left+(rect.width-tip.offsetWidth)/2
      tip.style.left=Math.round(Math.max(8,Math.min(x,innerWidth-tip.offsetWidth-8)))+'px'
      tip.style.top=Math.round(rect.top>tip.offsetHeight+16?rect.top-tip.offsetHeight-8:rect.bottom+8)+'px'
    },delay)
  }
  const target=e=>e.target.closest?.('[data-hint]')
  document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&!e.buttons)show(target(e),340)})
  document.addEventListener('pointerout',e=>{if(!active?.contains(e.relatedTarget))hide()})
  document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))show(target(e),240)})
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
  // Let phone users identify a navigation symbol without activating it.
  let held
  document.addEventListener('pointerdown',e=>{
    hide()
    held=null
    const el=target(e)
    if(e.pointerType==='touch'&&el&&!el.hasAttribute('data-key')){
      show(el,450)
      held=el
    }
  },true)
  document.addEventListener('pointerup',()=>{
    if(!held||tip.hidden)held=null
    hide()
  },true)
  document.addEventListener('click',e=>{
    if(held&&held===target(e)){
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    held=null
    hide()
  },true)
  for(const event of ['pointercancel','focusout','scroll','resize','blur'])window.addEventListener(event,hide,true)
}
