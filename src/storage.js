import {byId} from './quiz.js'
import {scoredRoutes as routes,restore} from './engine.js'

export const storageKey='driveATL.1',driveKey='driveATL.active'
// Compare against the exact version read by this tab. A second window
// or an unreadable record must never be replaced by startup defaults.
const snapshots=new WeakMap()
export function saveProgress(data){
  try{
    if(!snapshots.has(data)||snapshots.get(data)!==localStorage.getItem(storageKey))return false
    const text=JSON.stringify(data)
    localStorage.setItem(storageKey,text)
    snapshots.set(data,text)
    return true
  }catch{return false}
}
export function loadProgress(){
  const data={wins:{},cases:{},manual:{},bad:{},seen:{},exams:[],tries:{},drills:{},daily:{},history:[],assist:true,small:false,transition:false,tutorial:false}
  try{
    const snapshot=localStorage.getItem(storageKey)
    const obj=JSON.parse(snapshot)
    if(snapshot!==null&&(!obj||typeof obj!=='object'||Array.isArray(obj)))return data
    for(const [key,fallback] of Object.entries(data)){
      if(obj?.[key]!=null&&typeof obj[key]===typeof fallback&&Array.isArray(obj[key])===Array.isArray(fallback))data[key]=obj[key]
    }
    const p=obj?.pending
    if(p?.mode==='exam'&&!p.finished&&Array.isArray(p.ids)&&Array.isArray(p.order)&&p.ids.length===40&&new Set(p.ids).size===40&&
       Number.isInteger(p.index)&&p.index>=0&&p.index<40&&Array.isArray(p.picks)&&
       p.ids.every((id,i)=>byId.has(id)&&!byId.get(id).trip&&!byId.get(id).daily&&!!byId.get(id).sign===(i>=20)&&
        Array.isArray(p.order[i])&&p.order[i].length===3&&[0,1,2].every(n=>p.order[i].includes(n))&&
       (p.picks[i]==null?i>=p.index:[0,1,2].includes(p.picks[i]))))
      data.pending={...p,title:'Georgia practice exam'}
    snapshots.set(data,snapshot)
  }catch{}
  return data
}
export function resumeDrive(){
  try{return restore(JSON.parse(sessionStorage.getItem(driveKey)))}catch{}
}
export function checkpoint(s){
  try{
    if(s.done||s.impact||!s.moving&&!s.run&&!s.nav)sessionStorage.removeItem(driveKey)
    else sessionStorage.setItem(driveKey,JSON.stringify(s))
    return true
  }catch{return false}
}
export function recordDrive(data,s){
  if(s.m.tour||s.recorded||!(s.done||s.impact))return
  s.recorded=true
  const id=s.m.id
  if(s.passed&&routes.includes(s.m)){
    data.wins[id]=true
    if(['tie','four','gaps'].includes(id))(data.cases??={})[id+'-'+s.variant]=true
    if(!s.usedHelp)data.manual[id]=true
  }
  data.tries[id]=(data.tries[id]||0)+1
  data.history.push({id,date:Date.now(),assisted:!!s.usedHelp,passed:s.passed,errors:s.errors.map(e=>e.id)})
  data.history=data.history.slice(-100)
}
