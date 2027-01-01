// Exercise every choice from the actual picker, including retry and saved
// completion, then navigate to the matching question collection.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium,webkit} from 'playwright'
import {caseIds} from '../src/priority.js'
import {replay} from './drives.mjs'

const url=new URL(process.argv[2]||'http://localhost:3000/')
url.searchParams.set('test','1')
const safari=process.argv[3]==='webkit'
const browser=await (safari?webkit.launch():chromium.launch({
  executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
  args:['--enable-unsafe-swiftshader']
}))
try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
  if(!process.env.HIGH_QUALITY)await page.addInitScript(()=>localStorage.setItem('driveATL.1',JSON.stringify({small:true})))
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const tap=action=>page.locator('#overlay [data-action="'+action+'"]').tap()
  await page.goto(url.href)
  await page.waitForFunction(()=>window.driveTest)
  await page.locator('.lessonhead').tap()
  await tap('priority')
  assert.equal(await page.locator('.case').count(),9)
  for(const tag of caseIds){
    const [id,index]=tag.split('-'),variant=Number(index)
    await tap('case-'+tag)
    const state=await page.evaluate(()=>window.driveTest.read())
    assert.equal(state.m.id,id)
    assert.equal(state.variant,variant)
    const {actions}=replay(id,true,{variant})
    const passed=await page.evaluate(actions=>{
      const d=window.driveTest
      for(const [i,action] of actions.entries()){
        for(const key of action.up)d.release(key)
        for(const key of action.down)d.press(key)
        d.advance(action.ms,i===Math.floor(actions.length/2))
      }
      return d.read().passed
    },actions)
    assert.ok(passed,tag)
    if(tag==='four-1'){
      await tap('reset')
      const retry=await page.evaluate(()=>window.driveTest.read())
      assert.deepEqual(retry,state)
      await page.locator('.lessonhead').tap()
    }
    await tap('priority')
    assert.match(await page.locator('[data-action=case-'+tag+']').getAttribute('aria-label'),/Completed/)
    console.log(tag+' passed')
  }
  const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('driveATL.1')))
  assert.deepEqual(Object.keys(progress.cases).sort(),[...caseIds].sort())
  assert.equal(Object.keys(progress.wins).length,3)
  await tap('priority-study')
  await page.locator('[data-study="topic:priority"]').tap()
  await page.locator('.quiz').waitFor()
  assert.deepEqual(errors,[])
  console.log('Nine scenarios, exact retry, progress and study questions verified')
}finally{await browser.close()}
