import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {sign,streets,avenues} from '../src/roads.js'
import {junctions} from '../src/midtown.js'
import {signSVG} from '../src/signs.js'
import {plates} from '../src/signData.js'
import {streetBlade} from '../src/signGeometry.js'
import {guides,guide} from '../src/guideBoards.js'

// A fully tiled plate has equal areas on both sides. Missing counters,
// overlapping letters or a glyph extending past a border break that invariant.
function areas(mesh){
  assert.equal(mesh.material.map,null)
  assert.ok(mesh.material.vertexColors)
  const {index,attributes:{position:p,color}}=mesh.geometry
  assert.equal(color.count,p.count)
  const result={front:0,back:0}
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
    if(p.getZ(a)!==p.getZ(b)||p.getZ(b)!==p.getZ(c))continue
    const area=((p.getX(b)-p.getX(a))*(p.getY(c)-p.getY(a))-
      (p.getY(b)-p.getY(a))*(p.getX(c)-p.getX(a)))/2
    const side=p.getZ(a)<0?'back':'front'
    const signed=side==='front'?area:-area
    assert.ok(signed>=-1e-8)
    result[side]+=signed
  }
  return result
}

test('All roadside signs share indexed meshes and preserve their reverse silhouettes',()=>{
  const parent=new Group()
  for(const id of [...Object.keys(plates),'speed15','speed30','speed55']){
    const mesh=sign(parent,id,0,0,2,1.6,false)
    const duplicate=sign(parent,id,0,18,2,1.5,false)
    assert.equal(mesh.geometry,duplicate.geometry,id)
    assert.equal(mesh.material,duplicate.material,id)
    const {front,back}=areas(mesh)
    assert.ok(front>.3&&front<1,id)
    assert.ok(Math.abs(front-back)<1e-7,id)
  }
  assert.equal(parent.children.length,(Object.keys(plates).length+3)*2)
})

test('Roadside wording stays in sync with the study artwork',()=>{
  for(const [id,[,,labels]] of Object.entries(plates)){
    const original=Array.from(signSVG(id).matchAll(/<text [^>]+>([^<]+)<\/text>/g),m=>m[1])
    assert.deepEqual(labels.map(row=>row[1]).sort(),original.sort(),id)
  }
})

test('Overhead, roundabout and street signs have complete, nonoverlapping faces',()=>{
  const parent=new Group()
  for(const key of [...Object.keys(guides),'10th St','Peachtree St','Piedmont Ave','North Ave']){
    assert.ok(Math.abs(areas(guide(parent,key,0,0,0,1,1)).front-1)<1e-7,key)
  }
  for(const name of [...avenues,...streets,...junctions.map(row=>row[1])]){
    const blade=streetBlade(parent,name,0,0,0,2.68,.55)
    assert.ok(Math.abs(areas(blade).front-1)<1e-7,name)
  }
})
