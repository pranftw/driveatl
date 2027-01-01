// Start Vite first. Run with node scripts/drive-browser.mjs [URL] [chromium|webkit].
// On Chromium, TOUCH=1 adds touch drives and TOUCH=only runs them on their own.
// FREEWAY_ONLY=1 restricts both runs to freeway lessons.
// The generated replay contains key transitions, no direct edits to the car.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium,webkit} from 'playwright'
import {routes} from '../src/engine.js'
import {replay} from './drives.mjs'

const url=new URL(process.argv[2]||'http://localhost:3000/')
url.searchParams.set('test','1')
const isWebkit=process.argv[3]==='webkit'
const freeway=id=>routes.some(m=>m.id===id&&m.highway)
const browser=await (isWebkit?webkit.launch():chromium.launch({
  executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
  args:['--enable-unsafe-swiftshader']
}))
try{
  if(!isWebkit&&process.env.TOUCH==='only'){
    await driveByTouch(browser,url.href)
  }else await browserReplays()
}finally{await browser.close()}

async function browserReplays(){
  const page=await browser.newPage({viewport:{width:768,height:540}})
  const errors=[]
  page.on('pageerror',err=>{console.error(err);errors.push(err.message)})
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  if(!process.env.HIGH_QUALITY)await page.addInitScript(()=>localStorage.setItem('driveATL.1',JSON.stringify({small:true})))
  await page.goto(url.href)
  await page.waitForFunction(()=>window.driveTest)
  const cases=[
    ['midtown',true],['midtown',false],['midtown',false,{variant:1}],
    ['midtown',true,{variant:2}],['midtown',true,{roll:true}],
    ...routes.map(m=>[m.id,true]),
    ['free',true],['free',false],
    ...routes.map(m=>[m.id,false]),
    ['flashyellow',true,{roll:true,speed:10}],
    ['tie',false,{variant:1}],['tie',true,{variant:2}],
    ['tie',true,{cutsIn:true}],['tie',true,{variant:1,cutsIn:true}],
    ['tie',false,{variant:2,roll:true}],
    ['hov',true,{shifts:[[100,'L'],[700,'R']]}],['hov',false,{noLook:true}],
    ['solo',true,{shifts:[[210,'L'],[325,'R'],[500,'R'],[962,'R']]}],
    ['solo',true,{shifts:[[901,'R'],[995,'R']]}],
    ['solo',false,{shifts:[[901,'R'],[995,'R']]}],['solo',true,{shifts:[]}],
    ['leftExit',true,{shifts:[[901,'L'],[995,'L']]}],
    ['leftExit',false,{shifts:[[901,'L'],[995,'L']]}],
    ['leftExit',true,{shifts:[[300,'L']]}],['leftExit',false,{shifts:[[300,'L']]}],
    ['brakes',true,{early:true}],
    ['pedgreen',true,{roll:true}],['blackout',true,{roll:true}],
    ['flashred',true,{roll:true}],['brakes',true,{roll:true}],
    ['flashyellow',true,{roll:true}],['fog',true,{noLights:true}],
    ['night',true,{noLights:true}],['highway',true,{noLook:true}],
    ['parallel',true,{noSignal:true}],['turnabout',true,{noLook:true}],
    ['reverse',false,{noLook:true}],['back',true,{noLook:true}]
  ]
  const selected=process.env.FREEWAY_ONLY?cases.filter(([id])=>freeway(id)):cases
  for(const [id,assist,options] of selected){
    const {actions,s:expected}=replay(id,assist,options)
    const result=await page.evaluate(({id,assist,actions,variant})=>{
      const t=window.driveTest
      t.start(id,assist,variant)
      for(let i=0;i<actions.length;i++){
        const {up,down,ms}=actions[i]
        for(const key of up)t.release(key)
        for(const key of down)t.press(key)
        t.advance(ms,i===actions.length-1||i===Math.floor(actions.length*.5))
      }
      const s=t.read()
      return {done:s.done,passed:s.passed,variant:s.route?.phase??s.variant,errors:s.errors.map(e=>e.id),crossings:s.freeCrossings,
        result:!!document.querySelector('#overlay [role=dialog]')}
    },{id,assist,actions,variant:options?.variant})
    assert.deepEqual(result,{done:expected.done,passed:expected.passed,variant:expected.route?.phase??expected.variant,errors:expected.errors.map(e=>e.id),
      crossings:expected.freeCrossings,result:id!=='free'},id)
    if(id==='free')assert.equal(result.crossings,1)
    else if(!options)assert.equal(result.passed,true,id)
    console.log(id,assist?'guided':'manual',result.passed?'clean':result.errors.join(',')||'crossed')
  }
  if(!process.env.FREEWAY_ONLY)await keyboardStops(page)
  assert.deepEqual(errors,[])
  console.log(selected.length+' browser replays verified in '+browser.browserType().name())
  await page.close()
  if(!isWebkit&&process.env.TOUCH)await driveByTouch(browser,url.href)
}

// TOUCH=1 adds actual pedal presses, simultaneous steering and rear-view
// toggles in emulated phones. Only the simulation clock is accelerated.
async function driveByTouch(browser,url) {
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  await page.addInitScript(()=>localStorage.setItem('driveATL.1',JSON.stringify({small:true})))
  await page.goto(url)
  await page.waitForFunction(()=>window.driveTest)
  const cdp=await page.context().newCDPSession(page)
  const fingers=new Map()
  let id=0
  async function hold(key){
    const button=page.locator('[data-key='+key+']')
    // Measure the layout box, independent of any active press animation.
    const {x,y,size,tappable}=await button.evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      return {x,y,size:Math.min(el.offsetHeight,el.offsetWidth),tappable:document.elementFromPoint(x,y)?.closest('button')===el}
    })
    assert.ok(size>=44,'Touch target too small: '+key)
    assert.ok(tappable,'Touch target obscured: '+key)
    const point={x,y,id:++id}
    fingers.set(key,point)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...fingers.values()]})
  }
  async function release(key){
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[fingers.get(key)]})
    fingers.delete(key)
  }
  const cross=[[3250,'forward'],[3000]]
  const approach=[[3450,'forward'],[880],[2000,'brake']]
  const park=[[80,'signalR'],[80,'rear']]
  const changeLeft=[[90,'signalL'],[580],[400,'rear'],[320],[400,'lookL'],[670],[120,'left']]
  const peachtree=replay('midtown').actions.map(({ms,down})=>[ms,...down])
  const drives=[
    ['midtown',393,852,peachtree],
    ['leftExit',844,390,[[120,'forward'],[10840],...changeLeft,[27030],...changeLeft,
      [1950],[1150,'brake'],[100,'cruise'],[24500]]],
    ['hov',390,844,[[120,'forward'],[8160],...changeLeft,[18010],[90,'signalR'],[580],[400,'rear'],[320],[400,'lookR'],[670],
      [120,'right'],[11500]]],
    ['intro',320,568,[[2800,'forward'],[1800,'brake'],[2110,'forward'],[1400,'brake'],...cross]],
    ['right',390,844,[[100,'signalR'],...approach,[100,'right'],...cross]],
    ['back',360,640,[[80,'rear'],[10300,'backward'],[600,'brake']]],
    ['parallel',390,844,[...park,[5070,'backward','right'],[4680,'backward','left'],[270,'brake'],
      [80,'rear'],[1160,'forward'],[300,'brake']]],
    ['reverse',844,390,[...park,[6440,'backward','right'],[3210,'backward'],[500,'brake']]],
    ['turnabout',390,844,[[100,'signalL'],[6850,'left','forward'],[290,'brake'],[100,'rear'],
      [3240,'right','backward'],[290,'brake'],[100,'rear'],[6580,'left','forward'],[1800,'forward']]],
    ['highway',667,375,[[120,'cruise'],[7400],[90,'signalL'],[600],[400,'rear'],[330],[400,'lookL'],
      [670],[120,'left'],[34200],[180,'signalR'],[500],[400,'rear'],[310],[400,'lookR'],[670],
      [120,'right'],[1950],[1150,'brake'],[100,'cruise'],[24500]]]
  ]
  for(const [route,width,height,inputs] of drives){
    if(process.env.FREEWAY_ONLY&&!freeway(route))continue
    await page.setViewportSize({width,height})
    await page.evaluate(route=>window.driveTest.start(route),route)
    for(const [i,[ms,...keys]] of inputs.entries()){
      for(const key of fingers.keys())if(!keys.includes(key))await release(key)
      for(const key of keys)if(!fingers.has(key))await hold(key)
      // Long Peachtree replay has over 100 pedal transitions.
      const paint=route!=='midtown'||i%16===0||i===inputs.length-1
      await page.evaluate(([ms,paint])=>window.driveTest.advance(ms,paint),[ms,paint])
    }
    for(const key of fingers.keys())await release(key)
    const s=await page.evaluate(()=>window.driveTest.read())
    assert.deepEqual(s.errors,[],route)
    assert.ok(s.passed,route+' '+s.status)
    console.log(route,width+'×'+height,'touch passed')
  }
  await page.close()
}

// One normal-speed approach, a coast, a full stop and a check of the cross
// street. Leave immediately only if the other driver has arrived later.
async function keyboardStops(page){
  await page.setViewportSize({width:1366,height:768})
  const drive=async(ms,key)=>{
    if(key)await page.keyboard.down(key)
    await page.evaluate(ms=>window.driveTest.advance(ms,false),ms)
    if(key)await page.keyboard.up(key)
  }
  for(const variant of [0,1,2]){
    await page.evaluate(n=>window.driveTest.start('tie',true,n),variant)
    await drive(3450,'ArrowUp')
    await drive(880)
    await drive(2000,'ArrowDown')
    const {stopped,busy}=await page.evaluate(()=>window.driveTest.read())
    assert.ok(stopped)
    assert.equal(busy,variant!==2)
    if(busy)await drive(5000)
    await drive(3250,'ArrowUp')
    await drive(3000)
    assert.ok(await page.evaluate(()=>window.driveTest.read().passed))
  }
  console.log('3 all-way stops passed with keyboard')
}
