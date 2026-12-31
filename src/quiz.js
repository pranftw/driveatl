import {rules} from './bank.js'
import {signQuestions} from './signs.js'
import {scenarios} from './scenarios.js'
export const signPool=signQuestions.map(q=>({...q,sign:q.id}))
export const scenarioPool=scenarios.flatMap(t=>t.steps.map((q,i)=>({...q,trip:t.id,id:'trip-'+t.id+'-'+i,question:q.scene})))
export const allItems=[...rules,...signPool,...scenarioPool]
export const byId=new Map(allItems.map(q=>[q.id,q]))
// Match the concepts in DDS's public sample, using independently written prompts.
export const sample = [
  'dim-lights', 'phone-age', 'move-over', 'crash-aid', 'flash-yellow',
  'supervisor', 'motorcycle-lane', 'rear-belt', 'attention', 'darkness',
  'double-yellow', 'edge-drop', 'phone-points', 'right-red', 'yellow-conflict',
  'merge-speed', 'fog', 'blowout', 'fresh-green', 'dui-license',
  'work-vehicle', 'bus-center', 'left-approach', 'hit-run', 'parking-lights',
  'move-slow', 'chemical-test', 'change-signal', 'fog-distance', 'yield-sign',
  'aggression', 'breakdown', 'inside-yellow', 'rider-signal', 'near-line',
  'miss-exit', 'rail-second', 'night-hours', 'rail-arm', 'leave-curb',
  'litter', 'flash-red', 'mounted', 'distance', 'belt-fit'
].map(id => 'rr-' + id).concat(['merge', 'noRight', 'slippery', 'school', 'hill']).map(id => byId.get(id))
function mix(a){
 const b=[...a]
 for(let i=b.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[b[i],b[j]]=[b[j],b[i]]
 }
 return b
}
export function makeSet(mode,data,selected){
 const weight=q=>data.bad[q.id]?-1:data.seen[q.id]?.n||0
 function take(pool,n){
   const p=mix(pool).sort((a,b)=>weight(a)-weight(b))
   // Keep broad coverage even when the review list is long.
   const due=p.filter(q=>weight(q)<0).slice(0,Math.ceil(n*.25))
   return mix([...new Set([...due,...p.filter(q=>weight(q)>=0),...p])].slice(0,n))
 }
 const exams=mode==='exam'
 const pool=selected?(mode==='trip'?selected:mix(selected)):exams?[...take(rules,20),...take(signPool,20)]:
   mode==='sample'?mix(sample):mode==='fresh'?take([...rules,...signPool].filter(q=>!data.seen[q.id]),20):
   take(mode==='rules'?rules:signPool,20)
 return {ids:pool.map(q=>q.id),order:pool.map(()=>mix([0,1,2]))}
}
export function scoreSet({picks,ids}){
 const correct=ids.map((id,i)=>Number(picks[i]===byId.get(id).answer))
 const count=a=>a.reduce((sum,n)=>sum+n,0)
 return {hits:count(correct),rules:count(correct.slice(0,20)),signs:count(correct.slice(20))}
}
