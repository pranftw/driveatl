import test from 'node:test'
import assert from 'node:assert/strict'
import {guides} from '../src/guideBoards.js'

// Record the drawing commands before triangulation so a flipped arrow or
// incorrect legend is visible to tests even when its mesh still tiles cleanly.
function artwork(key){
  const [draw,w,h]=guides[key],labels=[],arrows=[]
  draw({
    panel(){return {}},
    rect(x,y,width,height,color){return {x,y,width,height,color}},
    text(field,text,x,y,size,width,ink){labels.push({field,text,x,y,ink})},
    shape(points){arrows.push(points)}
  },w,h)
  return {labels,arrows,w}
}

test('Left exit number has LEFT in black on yellow above EXIT',()=>{
  const {labels}=artwork('leftNumber')
  assert.deepEqual(labels.map(l=>l.text),['LEFT','EXIT','12'])
  const [left,exit]=labels
  assert.equal(left.field.color,0xffca09)
  assert.equal(left.ink,0x15181d)
  assert.equal(left.x,exit.x)
  assert.ok(left.y<exit.y)
})

test('Piedmont advance signs give the lane, then distances to the same split',()=>{
  for(const [key,message] of [['leftAdvance','USE LEFT LANE'],['leftHalf','1/2 MILE'],['leftQuarter','1/4 MILE']]){
    const {labels}=artwork(key)
    assert.deepEqual(labels.map(l=>l.text),['Piedmont','Ave',message])
  }
})

test('Direction arrows and gore arrows point to the correct side of each freeway',()=>{
  for(const [key,direction] of [['leftTurn',-1],['leftGore',-1],['turnoff',1],['gore',1]]){
    const {arrows,w}=artwork(key)
    assert.equal(arrows.length,1)
    const [a,b]=arrows[0]
    const tail=a.clone().lerp(b,.5)
    const tip=arrows[0].reduce((p,q)=>q.distanceTo(tail)>p.distanceTo(tail)?q:p)
    assert.ok(tip.y<tail.y,key)
    assert.equal(Math.sign(tip.x-w/2),direction,key)
  }
})
