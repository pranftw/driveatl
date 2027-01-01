import test from 'node:test'
import assert from 'node:assert/strict'
import {freewayFAQ, freewayRoutes, freewaySignIds} from '../src/freewayStudy.js'
import {byId, makeSet, scoreSet, weakSet} from '../src/quiz.js'
import {signSVG} from '../src/signs.js'
import {sources} from '../src/bank.js'
import {scenarios} from '../src/scenarios.js'

const progress = () => ({seen:{}, bad:{}, exams:[]})

test('Each freeway trip is playable and each category rotates through unseen trips', () => {
  const data = progress()
  const trips = freewayRoutes.flatMap(([,group]) => group)
  assert.equal(new Set(trips).size, trips.length)
  assert.ok(trips.length >= 19)
  for(const id of trips){
    const trip = scenarios.find(t => t.id === id)
    assert.equal(trip.steps.length, 3, id)
    assert.ok(trip.steps.some(q => q.sign), id)
  }
  const played = new Set()
  for(let i=0;i<Math.max(...freewayRoutes.map(([,group]) => group.length));i++){
    const run = makeSet('corridor',data)
    assert.equal(new Set(run.ids).size,9)
    freewayRoutes.forEach(([,group],n) => {
      const ids = run.ids.slice(n*3,n*3+3)
      const trip = byId.get(ids[0]).trip
      assert.ok(group.includes(trip))
      assert.deepEqual(ids, [0,1,2].map(i => 'trip-'+trip+'-'+i))
      played.add(trip)
    })
    for(const id of run.ids)data.seen[id]={n:(data.seen[id]?.n||0)+1}
    assert.equal(scoreSet({...run,picks:run.ids.map(id=>byId.get(id).answer)}).hits,9)
  }
  assert.deepEqual(played, new Set(trips))
})

test('Freeway signs and rules are distinct practice decks with valid source art', () => {
  assert.equal(new Set(freewaySignIds).size,freewaySignIds.length)
  for(const id of freewaySignIds){
    assert.equal(byId.get(id).sign,id)
    assert.notEqual(signSVG(id),signSVG('unknown'))
  }
  for(const mode of ['freewaySigns','freewayRules']){
    const data=progress()
    for(let i=0;i<2;i++){
      const {ids,order}=makeSet(mode,data)
      assert.equal(new Set(ids).size,12)
      for(const [n,id] of ids.entries()){
        assert.deepEqual(order[n].slice().sort(),[0,1,2])
        assert.ok(!data.seen[id])
        data.seen[id]={n:1}
        if(mode==='freewaySigns')assert.ok(freewaySignIds.includes(id))
        else assert.ok(['highway','managed'].includes(byId.get(id).topic))
      }
    }
  }
})

test('Freeway FAQ entries have valid illustrations and direct agency references', () => {
  const official = ['dds.georgia.gov','www.dot.ga.gov','peachpass.com','mutcd.fhwa.dot.gov','511ga.org']
  for(const [question,sign,answer,...refs] of freewayFAQ){
    assert.ok(question.endsWith('?') && answer && refs.length)
    assert.ok(byId.get(sign).sign)
    for(const ref of refs){
      const source=sources.find(s=>s.id===ref)
      assert.ok(official.includes(new URL(source.url).hostname),ref)
    }
  }
  assert.match(byId.get('hovAtlanta').explanation,/September 30, 2025/)
  assert.equal(byId.get('rr-afv').source,'gdot-afv')
  assert.equal(byId.get('rr-pass-balance').source,'verify')
})

test('Local toll account procedures stay in practice and related review', () => {
  const data = progress()
  data.bad['trip-carpool-0']={choice:0}
  assert.ok(weakSet(data).every(q=>q.topic==='managed'))
  for(let i=0;i<30;i++){
    const {ids}=makeSet('exam',data)
    for(const id of ids){
      const q=byId.get(id)
      assert.notEqual(q.topic,'managed')
      assert.ok(!['peach85','pass-faq'].includes(q.source))
    }
  }
})
