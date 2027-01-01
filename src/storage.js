import {byId} from './quiz.js'
import {scoredRoutes as routes,restore} from './engine.js'

export const storageKey='driveATL.1',driveKey='driveATL.active'
export function loadProgress(){
  const data={wins:{},manual:{},bad:{},seen:{},exams:[],tries:{},drills:{},daily:{},history:[],assist:true,small:false,transition:false}
  try{
    const obj=JSON.parse(localStorage.getItem(storageKey))
    for(const [key,fallback] of Object.entries(data)){
      if(obj?.[key]!=null&&typeof obj[key]===typeof fallback&&Array.isArray(obj[key])===Array.isArray(fallback))data[key]=obj[key]
    }
    const p=obj?.pending
    if(p?.mode==='exam'&&!p.finished&&p.ids.length===40&&new Set(p.ids).size===40&&
       Number.isInteger(p.index)&&p.index>=0&&p.index<40&&Array.isArray(p.picks)&&
       p.ids.every((id,i)=>byId.has(id)&&!byId.get(id).trip&&!byId.get(id).daily&&!!byId.get(id).sign===(i>=20)&&
        Array.isArray(p.order[i])&&p.order[i].length===3&&[0,1,2].every(n=>p.order[i].includes(n))&&
       (p.picks[i]==null?i>=p.index:[0,1,2].includes(p.picks[i]))))
      data.pending={...p,title:'Georgia practice exam'}
  }catch{}
  return data
}
export function resumeDrive(){
  try{return restore(JSON.parse(sessionStorage.getItem(driveKey)))}catch{}
}
export function checkpoint(s){
  try{
    if(s.done||s.impact||!s.moving&&!s.run)sessionStorage.removeItem(driveKey)
    else sessionStorage.setItem(driveKey,JSON.stringify(s))
    return true
  }catch{return false}
}
export function recordDrive(data,s){
  if(s.recorded||!(s.done||s.impact))return
  s.recorded=true
  const id=s.m.id
  if(s.passed&&routes.includes(s.m)){
    data.wins[id]=true
    if(!s.usedHelp)data.manual[id]=true
  }
  data.tries[id]=(data.tries[id]||0)+1
  data.history.push({id,date:Date.now(),assisted:!!s.usedHelp,passed:s.passed,errors:s.errors.map(e=>e.id)})
  data.history=data.history.slice(-100)
}
