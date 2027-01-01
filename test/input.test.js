import test from 'node:test'
import assert from 'node:assert/strict'
import {keyboard} from '../src/vehicle.js'

const button=key=>({nodeName:'BUTTON',closest(){return this},dataset:{key}})
const editor={nodeName:'INPUT'}

function keys(t,accept=()=>true){
  const previous=globalThis.window
  const win=globalThis.window=new EventTarget()
  const events=[]
  const dispose=keyboard((name,down)=>{
    events.push([name,down])
    return accept(name)
  })
  t.after(()=>{
    dispose()
    if(previous===undefined)delete globalThis.window
    else globalThis.window=previous
  })
  function send(type,key,options={}){
    const {target={nodeName:'BODY'},prevent,...props}=options
    const e=Object.assign(new Event(type,{cancelable:true}),{key,...props})
    Object.defineProperty(e,'target',{value:target})
    if(prevent)e.preventDefault()
    win.dispatchEvent(e)
    return e.defaultPrevented
  }
  return {
    down:(...args)=>send('keydown',...args),up:(...args)=>send('keyup',...args),
    blur:()=>win.dispatchEvent(new Event('blur')),events,dispose
  }
}

test('Accepted keys release under modifiers, a changed layout or focus inside an editor',t=>{
  const {events,down,up}=keys(t)
  for(const modifier of ['ctrlKey','metaKey','altKey']){
    assert.equal(down('w',{code:'KeyW'}),true)
    assert.equal(up('w',{code:'KeyW',[modifier]:true}),true)
  }
  down('W',{code:'KeyW'})
  up('Ω',{code:'KeyW',target:editor,prevent:true})
  assert.deepEqual(events,Array(4).fill([['forward',true],['forward',false]]).flat())
})

test('WASD, arrows and space hold actions until the final alias releases',t=>{
  const {events,down,up}=keys(t)
  for(const [name,...aliases] of [
    ['forward','w','ArrowUp'],['left','a','ArrowLeft'],
    ['right','ArrowRight','d'],['brake','ArrowDown','s',' ']
  ]){
    for(const key of aliases)assert.equal(down(key),true)
    for(const key of aliases.slice(0,-1))assert.equal(up(key),true)
    assert.deepEqual(events,[[name,true]])
    up(aliases.at(-1))
    assert.deepEqual(events.splice(0),[[name,true],[name,false]])
  }
})

test('Space and Enter operate the focused driving button exactly once across focus changes',t=>{
  const {events,down,up}=keys(t)
  for(const key of [' ','Enter']){
    assert.equal(down(key,{target:button('signalR')}),true)
    assert.equal(down(key,{target:button('forward'),repeat:true}),true)
    assert.equal(up(key,{target:button('forward')}),true)
    assert.deepEqual(events.splice(0),[['signalR',true],['signalR',false]])
    assert.equal(down(key,{target:button()}),false)
    assert.equal(up(key),false)
  }
  down(' ')
  up(' ',{target:button('signalR')})
  assert.deepEqual(events,[['brake',true],['brake',false]])
})

test('Ignored shortcuts and declined commands never produce phantom releases',t=>{
  const {events,down,up}=keys(t,()=>false)
  for(const options of [
    {ctrlKey:true},{metaKey:true},{altKey:true},{isComposing:true},{repeat:true},
    {prevent:true},{target:editor},{target:{nodeName:'SELECT'}},{target:{isContentEditable:true}}
  ]){
    down('r',options)
    assert.equal(up('r'),false)
  }
  assert.deepEqual(events,[])
  assert.equal(down('w'),false)
  assert.equal(up('w'),false)
  assert.deepEqual(events,[['forward',true]])
})

test('Blur and teardown release each action once and clear repeat ownership',t=>{
  const {events,down,up,blur,dispose}=keys(t)
  down('w')
  down('ArrowUp')
  down('q')
  down('q',{repeat:true})
  blur()
  up('w')
  down('ArrowUp',{repeat:true})
  assert.deepEqual(events.splice(0),[['forward',true],['signalL',true],['forward',false],['signalL',false]])
  down('w')
  dispose()
  up('w')
  down('d')
  assert.deepEqual(events,[['forward',true],['forward',false]])
})
