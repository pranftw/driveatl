// Capture the playable Midtown route, including its traffic, with only the
// DriveATL wordmark visible. Run against a local Vite server (see HANDOFF.md).
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {replay} from './drives.mjs'

const url=new URL(process.argv[2]||'http://localhost:3000/')
url.searchParams.set('test','1')
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
  args:['--enable-unsafe-swiftshader']
})
try{
  const page=await browser.newPage({viewport:{width:960,height:480},deviceScaleFactor:2})
  await page.goto(url.href)
  await page.waitForFunction(()=>window.driveTest)
  await page.addStyleTag({content:`
    #hud,#tabs,.headtools{visibility:hidden}
    #top{padding:32px;height:auto}
    .brand{transform:scale(1.6);transform-origin:top left}
  `})
  const variant=1
  const {actions}=replay('midtown',true,{variant})
  const distance=await page.evaluate(async ({actions,variant})=>{
    const driver=window.driveTest
    driver.start('midtown',true,variant)
    // Coast toward the Fox Theatre as the blue car passes on the left.
    let remaining=187830
    for(const {up,down,ms} of actions){
      for(const key of up)driver.release(key)
      for(const key of down)driver.press(key)
      driver.advance(Math.min(remaining,ms),false)
      remaining-=ms
      if(remaining<=0)break
    }
    driver.release('forward')
    driver.advance(730)
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    driver.advance(0)
    return driver.read().route.d
  },{actions,variant})
  assert.ok(Math.abs(distance-854)<1,'Review the replay timing before replacing the preview')
  await page.screenshot({path:'public/driveatl-peachtree.jpg',quality:92})
}finally{await browser.close()}
