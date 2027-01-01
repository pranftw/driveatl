import test from 'node:test'
import assert from 'node:assert/strict'
import {start,restore,tick,press} from '../src/engine.js'
import {midtown,lightAt,finish,junctions,center,heading} from '../src/midtown.js'
import {recordDrive,loadProgress} from '../src/storage.js'
import {replay} from '../scripts/drives.mjs'

for(const variant of [0,1,2])test('Manual Peachtree Street, signal plan '+variant,()=>{
 const {actions,s}=replay('midtown',false,{variant})
 for(const key of ['forward','left','right'])assert.ok(actions.some(a=>a.down.includes(key)),key)
 assert.equal(s.route.phase,variant)
 assert.equal(s.route.next,13)
 assert.ok(s.route.d>=finish)
 assert.deepEqual(s.errors,[])
 assert.deepEqual(s.checks,[true,true,true])
 assert.equal(s.passed,true)
})
test('Running red lights on Peachtree prevents a clean drive',()=>{
 const {actions,s}=replay('midtown',false,{roll:true})
 assert.ok(!actions.some(a=>a.down.includes('brake')))
 assert.ok(s.errors.some(e=>e.id==='red0'))
 assert.equal(s.done,true)
 assert.equal(s.passed,false)
})
for (const phase of [0,1,2])test('Southbound Peachtree Street, signal plan '+phase,()=>{
 let state=start(midtown,phase)
 press(state,'forward')
 let stops=0, moving=true
 for(let i=0;i<36000&&!state.done&&!state.impact;i++){
   const {route,car,time,distance}=state
   const v=car.speed,light=lightAt(route.next,time,phase)
   const brake=light!==2 && distance<v*v/11+2
   if(v===0&&moving){stops++;moving=false}
   if(v>1)moving=true
   const previous=state.traffic.map(t=>t.d)
   tick(state,{forward:!brake&&v<9,brake},.01,true)
   for(const [index,t] of state.traffic.entries()){
     for(const [j,[d,name]] of junctions.entries()){
       // An oncoming driver stopped exactly at the bar still faces the light.
       if(previous[index]>=d+11.5&&t.d<d+11.5)
         assert.notEqual(lightAt(j,state.time,phase),0,'Oncoming car ran red at '+name)
     }
     for(let k=0;k<index;k++){
       assert.ok(Math.abs(state.traffic[k].d-t.d)>=4.45,'Oncoming cars overlapped at '+t.d)
     }
   }
   if(i===5203)state=restore(JSON.parse(JSON.stringify(state)))
 }
 assert.deepEqual(state.errors,[])
 assert.ok(state.passed)
 assert.ok(state.route.d>=finish)
 assert.ok(stops>0)
 const data=loadProgress()
 recordDrive(data,state)
 assert.equal(data.wins.midtown,true)
})
test('Midtown checks stop bar, speeding and lane departures',()=>{
 const s=start(midtown)
 press(s,'forward')
 s.route.d=junctions[0][0]-11.5
 s.car.speed=13;s.time=12
 for(let i=0;i<300;i++)tick(s,{forward:true},.01,true)
 assert.ok(s.errors.some(e=>e.id==='red0'))
 assert.ok(s.errors.some(e=>/speed/.test(e.id)))
 const m=start(midtown)
 press(m,'forward')
 for(let i=0;i<800;i++)tick(m,{forward:true,left:true},.01,false)
 assert.ok(m.errors.some(e=>e.id==='wrong'))
 assert.ok(m.impact)
})
test('Peachtree bend is continuous around 12th St',()=>{
 assert.ok(center(-490)<-90&&center(-220)>-15)
 for(let i=-730;i<=finish;i++)assert.ok(Math.abs(heading(i+1)-heading(i))<.06)
})
