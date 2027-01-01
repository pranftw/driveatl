import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const file=path=>readFileSync(new URL('../'+path,import.meta.url))
const homepage=JSON.parse(file('package.json')).homepage
// Link crawlers only see the initial HTML. Check it before any JavaScript runs.
const head=file('index.html').toString().split('<script')[0]
const tags=Object.fromEntries([...head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)]
  .map(([,name,value])=>[name,value]))

test('X and Open Graph describe the same public game without running scripts',()=>{
  assert.equal(head.match(/<link rel="canonical" href="([^"]+)"/)?.[1],homepage)
  assert.equal(tags['og:url'],homepage)
  assert.equal(tags['twitter:card'],'summary_large_image')
  for(const key of ['title','description','image','image:alt']){
    assert.ok(tags['og:'+key],key)
    assert.equal(tags['twitter:'+key],tags['og:'+key])
  }
  assert.equal(tags['og:description'],tags.description)
  assert.ok(tags['twitter:title'].length<=70)
  assert.ok(tags['twitter:description'].length<=200)
})

test('the share image ships as a separate wide JPEG on the game host',()=>{
  const image=new URL(tags['og:image'])
  assert.equal(image.protocol,'https:')
  assert.equal(image.origin,new URL(homepage).origin)
  assert.equal(tags['og:image:type'],'image/jpeg')
  const bytes=file('public'+image.pathname)
  assert.equal(bytes.readUInt16BE(),0xffd8)
  assert.ok(bytes.length<5_000_000)
  assert.equal(Number(tags['og:image:width']),2*Number(tags['og:image:height']))
})
