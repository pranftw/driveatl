import test from 'node:test'
import assert from 'node:assert/strict'
import {rules, topics, sources} from '../src/bank.js'
import {scenarios} from '../src/scenarios.js'
import {signSVG} from '../src/signs.js'
import {atlantaDate, cityCalls, dailySet, firstRun, scoreText} from '../src/daily.js'
import {allItems, byId, isEnabled, makeSet, sample, scoreSet, signPool, weakSet} from '../src/quiz.js'

const progress = () => ({bad:{}, seen:{}, exams:[]})

test('Every practice item has a unique ID, real source and valid choices and illustrations', () => {
  assert.equal(allItems.length, byId.size)
  for (const q of allItems) {
    assert.ok(q.question && q.explanation && q.choices[q.answer], q.id)
    assert.equal(q.choices.length, 3, q.id)
    assert.equal(new Set(q.choices).size, 3, q.id)
    assert.ok(sources.some(s => s.id === q.source && s.url.startsWith('https://')), q.id)
    if (q.sign) assert.notEqual(signSVG(q.sign), signSVG('unknown'), q.id)
  }
  assert.ok(scenarios.every(s => s.steps.length === 3))
  assert.equal(new Set(sample.map(q => q.id)).size, 50)
  assert.equal(sample.filter(q => q.topic).length, 45)
  assert.equal(sample.filter(q => q.sign).length, 5)
  assert.ok(rules.some(q => q.topic === 'roadtest'))
})

test('The Atlanta date advances at local midnight on either side of daylight saving', () => {
  assert.equal(atlantaDate(new Date('2026-07-01T03:59:59Z')), '2026-06-30')
  assert.equal(atlantaDate(new Date('2026-07-01T04:00:00Z')), '2026-07-01')
  assert.equal(atlantaDate(new Date('2026-01-01T04:59:59Z')), '2025-12-31')
  assert.equal(atlantaDate(new Date('2026-01-01T05:00:00Z')), '2026-01-01')
})

test('Each daily has five different illustrations, common question and answer order, and Atlanta locations', () => {
  const encountered = new Set()
  let yesterday = []
  for (let i = 0; i < 400; i++) {
    const day = new Date(Date.UTC(2026, 0, i)).toISOString().slice(0, 10)
    const set = dailySet(day)
    assert.deepEqual(dailySet(day), set)
    assert.equal(set.ids.length, 5)
    assert.equal(new Set(set.ids.map(id => byId.get(id).sign)).size, 5)
    assert.ok(set.places.every(Boolean))
    assert.ok(set.ids.every(id => !yesterday.includes(id)))
    for (const id of set.ids) {
      assert.ok(byId.get(id).sign)
      assert.ok(isEnabled(byId.get(id), {}))
      encountered.add(id)
    }
    for (const order of set.order) assert.deepEqual([...order].sort(), [0, 1, 2])
    yesterday = set.ids
  }
  assert.ok(cityCalls.every(q => encountered.has(q.id)))
})

test('Daily restores the feedback screen, records the first score and starts fresh on a different date', () => {
  const day = '2026-01-02'
  const saved = {...firstRun(day), picks:[0, 1], index:1}
  const feedback = firstRun(day, saved)
  assert.equal(feedback.index, 1)
  assert.deepEqual(feedback.picks, [0, 1])
  assert.equal(firstRun(day, {...saved, index:2}).index, 2)
  assert.equal(firstRun(day, {...saved, picks:[-1, 2]}).picks.length, 0)
  assert.equal(firstRun(day, {...saved, ids:[]}).picks.length, 0)
  const done = {...saved, picks:[2, 1, 0, 0, 1], index:5}
  assert.equal(firstRun(day, done).finished, true)
  assert.equal(firstRun(day, {...done,index:4}).finished, false)
  assert.equal(firstRun('2026-01-03', done).picks.length, 0)
  const replay = firstRun(day)
  replay.picks.push(0)
  assert.deepEqual(firstRun(day, done).picks, [2, 1, 0, 0, 1])
  const share = scoreText(day, [true, true, false, true, false])
  assert.match(share, /3\/5/)
  assert.doesNotMatch(share, /https?:|localhost|\.html/)
  assert.ok(saved.ids.every(id => !share.includes(byId.get(id).question)))
})

test('Weak practice connects missed rules, signs and road decisions without repeating those exact items', () => {
  const data = progress()
  for (const id of ['rr-test-rental', 'railroad', 'trip-flood-2','atl-prom']) data.bad[id] = {choice:0}
  const practice = weakSet(data)
  assert.ok(practice.some(q => q.topic === 'roadtest'))
  assert.ok(practice.some(q => q.topic === 'conditions'))
  assert.ok(practice.some(q => q.topic === 'sharing'))
  assert.ok(practice.some(q => ['tracks','railMarking','yellowCircle','threeTracks','gateDown','railHelp','crossbuck'].includes(q.sign)))
  assert.ok(practice.every(q => !data.bad[q.id]))
  assert.equal(new Set(practice).size, practice.length)
  assert.ok(practice.length <= 10)
})

test('The transition guide, questions and trip are opt-in, while ordinary lane and roundabout rules stay available', () => {
  const data = progress()
  data.bad['rr-overseas'] = {choice:0}
  const optional = allItems.filter(q => !isEnabled(q,data))
  assert.ok(optional.some(q => q.topic === 'transition'))
  assert.ok(optional.some(q => q.trip === 'transition'))
  assert.ok(topics.filter(t => isEnabled(t,data)).every(t => !/India|driving on the left/.test(t.notes.join(' '))))
  assert.ok(isEnabled(byId.get('rr-round-entry'), data))
  assert.ok(isEnabled(byId.get('rr-left-lane'), data))
  assert.deepEqual(weakSet(data), [])
  assert.deepEqual(makeSet('topic',data,optional).ids, [])
  for (const q of [...rules,...signPool]) if (isEnabled(q,data)) data.seen[q.id] = {n:1}
  assert.deepEqual(makeSet('fresh',data).ids, [])
  data.transition = true
  assert.ok(optional.every(q => isEnabled(q,data)))
  assert.ok(weakSet(data).some(q => q.topic === 'transition'))
  assert.ok(makeSet('fresh',data).ids.includes('rr-overseas'))
  assert.ok(makeSet('exam',data).ids.every(id => byId.get(id).topic !== 'transition'))
})

test('Three consecutive practice exams have 120 distinct questions and separate section scores', () => {
  const data = progress()
  for (const [rules,signs] of [[15,15],[20,14],[14,20]]) {
    const set = makeSet('exam',data)
    assert.equal(set.ids.length, 40)
    const picks = set.ids.map((id,i) => {
      const q = byId.get(id)
      assert.equal(Boolean(q.sign), i >= 20)
      data.seen[id] = {n:1}
      return i % 20 < (i < 20 ? rules : signs) ? q.answer : (q.answer + 1) % 3
    })
    assert.deepEqual(scoreSet({...set,picks}), {rules,signs,hits:rules+signs})
    data.exams.push(set)
  }
  assert.equal(new Set(data.exams.flatMap(e => e.ids)).size, 120)
})
