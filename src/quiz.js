import {cityCalls} from './daily.js'
import {rules} from './bank.js'
import {signQuestions} from './signs.js'
import {scenarios,priorityTrips} from './scenarios.js'
import {freewayRoutes,freewaySignIds} from './freewayStudy.js'
export const signPool=signQuestions.map(q=>({...q,sign:q.id}))
export const scenarioPool=scenarios.flatMap(t=>t.steps.map((q,i)=>({...q,trip:t.id,id:'trip-'+t.id+'-'+i,question:q.scene})))
export const allItems=[...rules,...signPool,...scenarioPool,...cityCalls]
export const byId=new Map(allItems.map(q=>[q.id,q]))
// One opt-in covers the guide chapter, its rule questions and the linked trip.
export function isEnabled(q,data){
 return !!data.transition||![q.id,q.topic,q.trip].includes('transition')
}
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
const signFamilies=[
  'stop allWay yield octagon triangle stopAhead yieldAhead stopBar',
  'oneWay doNotEnter wrongWay keepRight throughTraffic verticalOneWay noPass noPassing noBicycles noTrucks noUturn noRight noLeft noParking',
  'greenArrow yellowArrowFlash yellowArrow yellowRight greenStraight yellowLight redLight greenLight redFlash yellowFlash darkSignal noRightRed noTurnRed signalAhead',
  'beacon beaconFlash beaconDark beaconYellowFlash beaconYellow walkSignal handSignal walkWord waitHand waitWord flashWord pedestrian pushButton unmarkedWalk markedCrosswalk crosswalkLines pedBars',
  'redBus amberBus school yellowSchool schoolSpeed',
  'railroad tracks railMarking yellowCircle threeTracks gateDown railHelp crossbuck',
  'riderLeft riderRight riderStop riderAlt bikeLane bikeClearance bikeTurn bicycle bikeRoute bikeWay driverLeft driverRight driverStop',
  'greenLane redLane yellowLane yellowLaneFlash centerTurn rightOnly eitherLane turnOnly slower',
  'hovAtlanta hovEntry hovSolid hovHours expressClosed expressOpen expressGate newRates hotOnly tollRates',
  'rampMeter perGreen meterAhead gore merge laneEnds addedLane diverging exitSplit exitOnly exitLeft',
  'roadWork flagger flaggerDistance workLane workLength workAhead fines barricade drum stopPaddle slowPaddle detour detourAhead roadClosed mergeBoard',
  'minSpeed rampSpeed speed15 speed25 speed35 speed55 reducedSpeed advisory roundSpeed sharpLeftSpeed',
  'doubleYellow doubleWhite brokenWhite brokenYellow solidYellow brokenDoubleWhite brokenCenter fourLane edgeWhite stripedMedian medianLeft',
  'roundabout roundSingle roundMulti',
  'roadside511 brakeLights hazards signalLeft emergencyShoulder',
  'north85 interstate usRoute stateRoute toInterstate eastGuide westGuide milepost distanceGuide junction exit',
  'parking services camping parkArrow hospital hospitalLeft picnic',
  'curveRight curveLeft sharpRight reverseTurn winding chevron hill',
  'sideRoad angledRoad crossRoad roadEnds twoWay dividedBegins dividedEnds',
  'diamond narrowBridge softShoulder roughDip bump clearance slippery deer slowMoving noPavement'
].map(group=>new Set(group.split(' ')))
const tripTopics={
  ...Object.fromEntries(priorityTrips.map(t=>[t.id,'priority'])),
  meter:'highway','hov-evening':'managed',carpool:'managed',toll:'managed',akers:'managed',override:'managed',
  'lane-drop':'highway',perimeter:'speed',stranded:'vehicle',buffer:'buses',
  'school-run':'responsibility','late-show':'permit',garage:'basics','shared-turn':'turns',diamond:'highway','on-ramp':'highway',express:'highway',truck:'highway',
  blackout:'signals',crew:'speed','move-over':'buses',siren:'buses',downpour:'conditions',fog:'conditions',
  freeze:'conditions',night:'conditions',blowout:'vehicle','country-pass':'passing',parallel:'parking',
  cycle:'sharing',rider:'sharing',collision:'parking','parked-car':'parking',tracks:'buses',
  peachtree:'habits',brookwood:'highway',match:'sharing',reversible:'signals',flood:'conditions',
  beacon:'signals',airport:'parking',south:'highway','road-day':'roadtest',transition:'transition'
}
function family(q){
 if(q.topic)return q.topic
 if(q.trip)return tripTopics[q.trip]
 if(q.sign)return 'sign-'+signFamilies.findIndex(g=>g.has(q.sign))
}
export function weakSet(data){
 const grouped=new Set(mix(allItems.filter(q=>data.bad[q.id]&&isEnabled(q,data))).map(family))
 const candidates=mix([...rules,...signPool].filter(q=>isEnabled(q,data)&&!data.bad[q.id]&&grouped.has(family(q))))
 candidates.sort((a,b)=>(data.seen[a.id]?.n||0)-(data.seen[b.id]?.n||0))
 // Start with one related item per weak topic. Exact repeats have their own deck.
 const related=[...grouped].map(f=>candidates.find(q=>family(q)===f)).filter(Boolean)
 return [...new Set([...related,...candidates])].slice(0,10)
}
export function makeSet(mode,data,selected){
 const activeRules=rules.filter(q=>isEnabled(q,data))
 if(selected)selected=selected.filter(q=>isEnabled(q,data))
 const weight=q=>data.bad[q.id]?-1:data.seen[q.id]?.n||0
 function take(pool,n){
   const p=mix(pool).sort((a,b)=>weight(a)-weight(b))
   // Keep broad coverage even when the review list is long.
   const due=p.filter(q=>weight(q)<0).slice(0,Math.ceil(n*.25))
   return mix([...new Set([...due,...p.filter(q=>weight(q)>=0),...p])].slice(0,n))
 }
 const exams=mode==='exam'
 // Two earlier sets stay out of the next exam. Prefer unseen material
 // before spaced repeats, leaving immediate remediation to the review deck.
 const recent=new Set((data.exams||[]).slice(-2).flatMap(e=>e.ids||[]))
 const weak=new Set(allItems.filter(q=>data.bad[q.id]).map(family))
 function freshExam(pool){
   const priority=q=>(data.seen[q.id]?.n||0)*2+(weak.has(family(q))?0:1)
   const ranked=mix(pool.filter(q=>!recent.has(q.id))).sort((a,b)=>priority(a)-priority(b))
   const broad=new Map()
   for(const q of ranked)if(!broad.has(family(q)))broad.set(family(q),q)
   // Always use new questions where possible and cover multiple topics.
   const order=[...new Set([...broad.values(),...ranked])].sort((a,b)=>(data.seen[a.id]?.n||0)-(data.seen[b.id]?.n||0))
   return mix(order.slice(0,20))
 }
 // Keep a trip intact, alternating through less familiar routes before repeating.
 if(mode==='corridor'){
   selected=freewayRoutes.flatMap(([,trips])=>{
     const encounters=id=>data.seen['trip-'+id+'-0']?.n||0
     const [trip]=mix(trips).sort((a,b)=>encounters(a)-encounters(b))
     return scenarioPool.filter(q=>q.trip===trip)
   })
 }
 // Keep test logistics, road test equipment and toll accounts in focused practice.
 const pool=selected?(['trip','corridor'].includes(mode)?selected:mix(selected)):
   exams?[...freshExam(rules.filter(q=>!['transition','managed','testday','roadtest'].includes(q.topic))),...freshExam(signPool.filter(q=>!['peach85','pass-faq'].includes(q.source)))]:
   mode==='freewaySigns'?take(freewaySignIds.map(id=>byId.get(id)),12):
   mode==='freewayRules'?take(activeRules.filter(q=>['highway','managed'].includes(q.topic)),12):
   mode==='weak'?mix(weakSet(data)):mode==='sample'?mix(sample):mode==='fresh'?take([...activeRules,...signPool].filter(q=>!data.seen[q.id]),20):
   take(mode==='rules'?activeRules:signPool,20)
 return {ids:pool.map(q=>q.id),order:pool.map(()=>mix([0,1,2]))}
}
export function scoreSet({picks,ids}){
 const correct=ids.map((id,i)=>Number(picks[i]===byId.get(id).answer))
 const count=a=>a.reduce((sum,n)=>sum+n,0)
 return {hits:count(correct),rules:count(correct.slice(0,20)),signs:count(correct.slice(20))}
}
