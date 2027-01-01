import test from 'node:test'
import assert from 'node:assert/strict'
import {rules, sources} from '../src/bank.js'
import {byId, makeSet, sample, scenarioPool, weakSet} from '../src/quiz.js'

const emptyProgress=()=>({seen:{},bad:{},exams:[]})
const sourceUrl=id=>sources.find(source=>source.id===id)?.url

test('The manual, test checklist and public practice test link directly to Georgia DDS',()=>{
  assert.equal(sourceUrl('manual'),'https://dds.georgia.gov/drivers-manual')
  assert.equal(sourceUrl('official-practice'),'https://online.dds.ga.gov/ddsgeorgiagov/practicetest/index.aspx')
  for(const id of ['exam','permit','practice','teen','education']){
    assert.equal(new URL(sourceUrl(id)).hostname,'dds.georgia.gov')
  }
  assert.equal(new Set(sources.map(source=>source.id)).size,sources.length)
})

test('The dedicated knowledge test checklist covers screening, section scores and retests',()=>{
  const day=rules.filter(q=>q.topic==='testday')
  const ids=makeSet('topic',emptyProgress(),day).ids
  assert.equal(ids.length,12)
  assert.deepEqual(new Set(ids),new Set(day.map(q=>q.id)))
  assert.ok(day.every(q=>['exam','s3','permit'].includes(q.source)))
  for(const [slug,expected] of [
    ['vision-test',/20\/60.*140°/],['section-split',/each section requires at least 15/],
    ['permit-retest',/one day.*appointment/],['second-failure',/Seven days/]
  ]){
    const q=byId.get('rr-'+slug)
    assert.ok(ids.includes(q.id))
    assert.match(q.choices[q.answer],expected)
  }
})

test('Test logistics stay in focused study and do not replace road rules on mock exams',()=>{
  const data=emptyProgress()
  const disallowed=new Set(['testday','roadtest','managed','transition'])
  for(let i=0;i<20;i++){
    const exam=makeSet('exam',data)
    assert.equal(exam.ids.length,40)
    for(const id of exam.ids.slice(0,20)){
      const topic=byId.get(id).topic
      assert.ok(topic&&!disallowed.has(topic),id)
    }
    assert.ok(exam.ids.slice(20).every(id=>byId.get(id).sign))
    data.exams.push(exam)
  }
  assert.ok(sample.every(q=>!disallowed.has(q.topic)))
  data.bad['rr-test-access']={choice:2}
  assert.ok(weakSet(data).some(q=>q.topic==='testday'&&q.id!=='rr-test-access'))
})

test('Child restraints and phone exceptions cite Georgia safety guidance at the point of review',()=>{
  for(const [ref,keys] of [
    ['child-safety',['child-40','booster-belt','child-airbag','child-rear']],
    ['hands-free',['phone-signal','phone-video','phone-voice','phone-report','phone-stream']]
  ]){
    assert.equal(new URL(sourceUrl(ref)).hostname,'www.gahighwaysafety.org')
    for(const key of keys)assert.equal(byId.get('rr-'+key).source,ref)
  }
})

test('Pickup and late concert trips preserve order and lead to relevant review questions',()=>{
  for(const [id,topic] of [['school-run','responsibility'],['late-show','permit']]){
    const data=emptyProgress()
    const trip=scenarioPool.filter(q=>q.trip===id)
    const {ids}=makeSet('trip',data,trip)
    assert.deepEqual(ids,[0,1,2].map(i=>'trip-'+id+'-'+i))
    data.bad[ids[0]]={choice:(trip[0].answer+1)%3}
    const related=weakSet(data)
    assert.ok(related.length>0)
    assert.ok(related.every(q=>q.topic===topic))
  }
})
