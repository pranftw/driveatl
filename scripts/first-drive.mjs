// Run on a clean profile. Only the test clock advances programmatically.
// Every action must come from a pointer or a keyboard and reach the UI.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {existsSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'

const url=new URL(process.argv[2]||'http://localhost:3000/')
const safari=process.argv[3]==='webkit'
const browser=await (safari?webkit.launch():chromium.launch({
 executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
 args:['--enable-unsafe-swiftshader']
}))
const folder=process.env.FIRST_SHOTS
if(folder)mkdirSync(folder,{recursive:true})
const errors=[]
async function play(method){
 const touch=method==='touch'
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
 page.on('pageerror',error=>errors.push(error.message))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 const capture=async name=>{
   if(folder)await page.screenshot({path:join(folder,method+'-'+name+'.png')})
 }
 const cdp=touch?await page.context().newCDPSession(page):null
 await page.goto(url.href)
 const notice=page.getByRole('dialog',{name:'For learning only'})
 await notice.getByText(/AI-generated lessons and feedback may contain mistakes/).waitFor()
 await notice.getByText('Continue').click()
 await notice.waitFor({state:'hidden'})
 await page.waitForSelector('#drive.tour')
 await page.waitForFunction(()=>document.fonts.status==='loaded')
 await page.waitForTimeout(550)
 await capture('first')
 await page.locator('#tip').click()
 await page.waitForSelector('#drive:not(.tour)')
 await page.reload()
 await notice.getByText('Continue').click()
 await page.waitForSelector('#drive:not(.tour) .lessonhead')
 await page.waitForFunction(()=>document.querySelector('#lessonTitle')?.textContent==='Your first stop')
 const deterministic=new URL(url)
 deterministic.searchParams.set('test','1')
 await page.goto(deterministic.href)
 await page.waitForFunction(()=>window.driveTest)
 await page.locator('.lessonhead').click()
 await capture('picker')
 await page.locator('[data-action=go-tour]').click()
 const sequence=[
   ['signalR','e',50],['forward','ArrowUp',6800],['brake','ArrowDown',1500],
   ['lookL','z',850],['lookR','x',850],['lookL','z',850],['right','ArrowRight',80],['forward','ArrowUp',6000]
 ]
 for(const [i,[key,code,ms]] of sequence.entries()){
   const offsets=await page.locator('.instruction').evaluate(row=>{
     const r=row.getBoundingClientRect()
     return [...row.children].map(el=>{
       const b=el.getBoundingClientRect()
       return Math.abs(b.y+b.height/2-r.y-r.height/2)
     })
   })
   assert.ok(offsets.every(n=>n<.55),'Walkthrough alignment at '+key+' '+offsets)
   const el=page.locator('[data-key='+key+']')
   const clock=dt=>page.evaluate(dt=>window.driveTest.advance(dt),dt)
   assert.equal(await el.evaluate(b=>b.classList.contains('next')&&b.innerText===''&&b.clientHeight===44),true,key)
   const r=await el.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2
   if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   else if(method==='mouse'){
     await page.mouse.move(x,y)
     await page.mouse.down()
   }else await page.keyboard.down(code)
   if(i===3||i===7){
     const partial=i===3?330:2950
     await clock(partial)
     await capture('turn-'+i)
     await clock(ms-partial)
   }else await clock(ms)
   if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   else if(method==='mouse')await page.mouse.up()
   else await page.keyboard.up(code)
   await clock(10)
   if(i<7)assert.equal(await page.evaluate(()=>window.driveTest.read().stage),i+1,key)
   if(i===1||i===2)await capture('stop-'+i)
 }
 const state=await page.evaluate(()=>window.driveTest.read())
 assert(state.passed)
 assert.equal(state.errors.length,0)
 assert.equal(await page.locator('#score').innerText(),'0')
 await capture('finish')
 await page.locator('[data-action=go-intro]').click()
 assert.equal(await page.evaluate(()=>window.driveTest.read().m.id),'intro')
 if(touch)await page.locator('.menu').click()
 await page.locator('[data-action=help]').click()
 await capture('help')
 await page.locator('.modal [data-action=resume]').first().click()
 if(touch)await page.locator('.menu').click()
 await page.locator('nav [data-action=road]').click()
 await capture('road')
 await page.locator('[data-action=challenge]').click()
 await capture('challenge')
 assert.equal(await page.evaluate(()=>window.driveTest.read().run.ids.length),8)
 console.log(method+' first drive, skip, reload, replay, stop, scans, turn and challenge passed')
 await page.close()
}
try{
 for(const method of safari?['keyboard']:['mouse','touch','keyboard'])await play(method)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
