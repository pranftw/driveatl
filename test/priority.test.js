import test from 'node:test'
import assert from 'node:assert/strict'
import {rules,sources} from '../src/bank.js'
import {byId,makeSet,weakSet,scenarioPool} from '../src/quiz.js'
import {priorityTrips} from '../src/scenarios.js'
import {priorityArt} from '../src/priorityArt.js'

const data=()=>({seen:{},bad:{},exams:[]})
const answer=id=>{
  const q=byId.get(id)
  return q.choices[q.answer]
}

test('Four simultaneous arrivals have no assigned winner, unlike two crossing cars or an earlier third driver',()=>{
  assert.match(answer('rr-four-tie'),/Nobody/)
  assert.match(answer('rr-four-wave'),/let the van clear/)
  assert.match(answer('rr-three-tie'),/on your right/)
  assert.match(answer('rr-three-first'),/opposite/)
  assert.match(answer('allWay'),/to your right/)
  assert.equal(byId.get('allWay').source,'s5')
  assert.match(priorityArt('rr-four-tie'),/all four directions/)
  assert.match(priorityArt('rr-three-tie'),/left and right/)
})

test('Opposing turns, an ending road and clear yield signs use different rules',()=>{
  assert.match(answer('rr-opposite-left'),/Yield to the oncoming/)
  assert.match(answer('rr-opposite-turns'),/You, until/)
  assert.match(answer('rr-ending-road'),/your road ends/)
  assert.match(answer('rr-yield-right'),/whole crossing is safe/)
  assert.match(answer('rr-yield-crosswalk'),/Before entering/)
  assert.match(answer('rr-round-empty'),/No. Enter/)
  assert.match(answer('roundMulti'),/both lanes/)
  assert.match(answer('yield'),/stop if needed/)
  assert.match(answer('rr-siren-priority'),/clear of the intersection/)
  assert.match(answer('rr-circle-siren'),/Beyond the roundabout/)
})

test('The focused right-of-way deck and all five trips can be played and reviewed',()=>{
  const pool=rules.filter(q=>q.topic==='priority')
  assert.equal(pool.length,26)
  assert.equal(new Set(makeSet('topic',data(),pool).ids).size,pool.length)
  assert.equal(priorityTrips.length,5)
  for(const t of priorityTrips){
    const trip=scenarioPool.filter(q=>q.trip===t.id)
    const {ids}=makeSet('trip',data(),trip)
    assert.deepEqual(ids,[0,1,2].map(i=>'trip-'+t.id+'-'+i))
    const progress=data()
    progress.bad[ids[0]]={choice:(trip[0].answer+1)%3}
    const review=weakSet(progress)
    assert.ok(review.length&&review.every(q=>q.topic==='priority'))
  }
})

test('Each statutory exception and the emergency roundabout scenario have precise references',()=>{
  for(const [id,section] of [['rr-ending-road',70],['rr-opposite-left',71],['rr-yield-crosswalk',72],['rr-siren-priority',74]]){
    const source=sources.find(s=>s.id===byId.get(id).source)
    assert.ok(source.url.endsWith('/section-40-6-'+section+'/'))
  }
  const faq=sources.find(s=>s.id===byId.get('rr-circle-siren').source)
  assert.equal(faq.url,'https://www.dot.ga.gov/GDOT/Pages/RoundaboutsDrivers.aspx')
})
