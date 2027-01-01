// node scripts/layout.mjs [URL]      LAYOUT_SHOTS=/tmp/hud saves review images.
import {chromium} from 'playwright'
import {existsSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'

const url=new URL(process.argv[2]||'http://localhost:3000/')
url.searchParams.set('test','1')
const shots=process.env.LAYOUT_SHOTS
if(shots)mkdirSync(shots,{recursive:true})
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
  args:['--enable-unsafe-swiftshader']
})
const widths=process.env.LAYOUT_WIDTHS?.split(',').map(Number)
const failures=[]
let checked=0
// Dimensions in CSS pixels. Test genuine env(safe-area-inset-*) values with
// Chromium's device emulation rather than patching the application's CSS.
const phones=[[320,568],[375,667],[390,844,47,0,34],[520,360],[568,320],[667,375],[812,375,0,44,21],[844,390,0,47,21],[932,430,0,59,21]]
const tablets=[[768,1024,24,0,20],[1024,768]]
const desktops=[[820,600],[960,540],[1081,720],[1366,768],[1440,900],[1920,1080]]
const district=['rear','backward','lookL','lookR']
const controls={tour:[],accelerate:[],glance:['lookL','lookR'],intro:[],night:['lights'],tie:['lookL','lookR'],
  highway:['rear','lookL','lookR','cruise'],leftExit:['rear','lookL','lookR','cruise'],parallel:['rear','backward'],free:district}

function audit({id,expected,touch,top,bottom,left,right}){
  const issues=[]
  const visible=(selector,scope=document)=>[...scope.querySelectorAll(selector)].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().width)
  const name=e=>e.dataset.key||e.dataset.action||e.dataset.destination||e.id||e.getAttribute('class')||e.tagName
  // Only the topmost layer is interactive while a menu or dialog is open.
  const panel=document.querySelector('#tabs.open')||document.querySelector('#overlay:not([hidden]) .modal')
  const boxes=visible('.brand,.headtools,#tabs')
  if(!panel)boxes.push(...visible('.lesson,#navigation,.speed,#limit,#guide,#toast,#parking,#shifter,.drivepick,.tools,[data-key]'))
  else if(!boxes.includes(panel))boxes.push(panel)
  for(const [i,el] of boxes.entries()){
    const r=el.getBoundingClientRect()
    const overflow=Math.max(left-r.left,r.right-innerWidth+right,top-r.top,r.bottom-innerHeight+bottom)
    if(overflow>.5)issues.push(name(el)+' outside safe area by '+Math.ceil(overflow)+'px')
    for(const other of boxes.slice(i+1)){
      if(el.contains(other)||other.contains(el))continue
      const b=other.getBoundingClientRect()
      const w=Math.min(r.right,b.right)-Math.max(r.left,b.left)
      const h=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)
      if(w>1&&h>1)issues.push(name(el)+' overlaps '+name(other)+' '+Math.round(w)+'×'+Math.round(h))
    }
  }
  // Keep the left gear bank, pedals, wheel, signals and right utilities on
  // the same baseline. Compare the actual button and glyph centers too.
  const equal=(label,values)=>{
    if(values.length<2)return
    const delta=Math.max(...values)-Math.min(...values)
    if(delta>.55)issues.push(label+' off by '+delta.toFixed(2)+'px')
  }
  const boxesFor=selector=>visible(selector).map(e=>e.getBoundingClientRect())
  const centerX=r=>r.x+r.width/2
  const centerY=r=>r.y+r.height/2
  if(!panel){
    const controls=boxesFor('#hud .wheel button,#hud .pedals button'+(touch?'':',#shifter button,.tools button,.indicators button'))
    equal('lower button centers',controls.map(centerY))
    equal('lower button heights',controls.map(r=>r.height))
    equal('speed digits',boxesFor('.speed,.digits strong,.blinks b').map(centerX))
    equal('speed limit',boxesFor('.speed,#limit').map(centerY))
    for(const el of visible('#top .iconbtn,#hud :is(.iconbtn,[data-key],.lessonhead,#tip)')){
      const button=el.getBoundingClientRect()
      const svg=el.querySelector('svg')?.getBoundingClientRect()
      if(!svg||!svg.width){issues.push(name(el)+' missing icon');continue}
      equal(name(el)+' icon x',[centerX(svg),centerX(button)])
      equal(name(el)+' icon y',[centerY(svg),centerY(button)])
    }
    if(!touch){
      equal('speedometer over gear bank',boxesFor('.speed,#shifter').map(centerX))
      equal('left & right group width',boxesFor('#shifter,.tools').map(r=>r.width))
      if(!document.querySelector('#drive.tour'))equal('upper row bottom edge',boxesFor('.speed:has(.digits),#extra:has(button:not([hidden]))').map(r=>r.bottom))
      const upper=boxesFor('#extra button')
      const lower=boxesFor('.tools button')
      if(lower.length>=upper.length)upper.forEach((r,i)=>{
        equal('right column '+i,[centerX(r),centerX(lower[lower.length-upper.length+i])])
      })
    }
  }
  if(panel&&panel.scrollWidth>panel.clientWidth+1)issues.push('panel horizontal overflow')
  if(panel?.id==='tabs'&&panel.scrollHeight>panel.clientHeight+1)issues.push('hidden menu controls')
  if(id.startsWith('map-')){
    const map=document.querySelector('#district')?.getBoundingClientRect()
    const pins=visible('#district .pin')
    if(!map||pins.length!==7)issues.push('expected 7 destination pins')
    for(const [i,pin] of pins.entries()){
      const p=pin.getBoundingClientRect()
      const clip=Math.max(map.left-p.left,map.top-p.top,p.right-map.right,p.bottom-map.bottom)
      if(clip>.5)issues.push(name(pin)+' clipped by '+Math.ceil(clip)+'px')
      if(pins.slice(i+1).some(other=>{
        const r=other.getBoundingClientRect()
        return r.left<p.right-1&&r.right>p.left+1&&r.top<p.bottom-1&&r.bottom>p.top+1
      }))issues.push(name(pin)+' overlaps another pin')
    }
  }
  if(id==='highway'||id==='leftExit'){
    if(visible('#guide,#toast.good').length)issues.push('freeway cue obscures guide signs')
    if(!visible('.lesson #prompt').length)issues.push('missing freeway cue')
  }
  if(id==='priority'){
    const cases=visible('.case')
    if(cases.length!==9)issues.push('missing situations')
    for(const row of cases){
      const bounds=row.getBoundingClientRect()
      const label=row.querySelector('span').getBoundingClientRect()
      const arrow=row.querySelector('svg')
      const box=arrow.getBoundingClientRect(),ink=arrow.getBBox()
      const before=label.left-bounds.left
      const after=bounds.right-(box.left+(ink.x+ink.width)*box.width/arrow.viewBox.baseVal.width)
      if(before<16||Math.abs(before-after)>3)issues.push('unbalanced case padding '+before+' / '+after)
      equal('case vertical centering',[centerY(label),centerY(box),centerY(bounds)])
    }
  }
  if(!panel&&id.startsWith('shift-')){
    const gears=visible('#shifter button')
    if(gears.map(e=>e.textContent).join('')!=='PRND'||gears.filter(e=>e.getAttribute('aria-pressed')==='true').length!==1)
      issues.push('gear buttons missing or ambiguous')
  }
  // Include direct text nodes in .step as well as wrapped text and keyboard
  // symbols in the walkthrough. Text ranges include font metrics and leading.
  for(const row of visible(panel?'.legend>div':'.instruction,.step,.routing #lessonTitle,.location,.blinks')){
    const r=row.getBoundingClientRect()
    if(row.matches('.step')&&!row.querySelector('svg.icon :is(circle,path)'))issues.push('missing step icon')
    if(row.matches('.step:not(.done)')){
      const glyph=row.querySelector('svg.icon')
      if(!glyph?.querySelector('path')||glyph.querySelector('circle'))issues.push('expected arrow on unfinished step')
      if(glyph&&!row.matches('.now')&&getComputedStyle(glyph).color!=='rgb(255, 255, 255)')issues.push('pending arrow must be white')
    }
    if(row.matches('.step.now')&&!row.matches('[aria-current=step]'))issues.push('unmarked current step')
    if(row.scrollWidth>row.clientWidth+1)issues.push(name(row)+' clipped')
    if(row.matches('.instruction,.legend>div')&&!!row.querySelector('kbd')===touch)issues.push('unexpected shortcut visibility')
    for(const item of row.childNodes){
      const range=document.createRange()
      range.selectNode(item)
      const rect=item.nodeType===Node.TEXT_NODE?range.getBoundingClientRect():item.getBoundingClientRect()
      if(!rect.width||!rect.height)continue
      const offset=rect.y+rect.height/2-r.y-r.height/2
      if(Math.abs(offset)>1.5)issues.push(name(row)+' '+item.nodeName+' off-center by '+offset.toFixed(1)+'px')
    }
  }
  const number=document.querySelector('#lessonNum')
  if(!panel&&number.scrollWidth>number.clientWidth+1)issues.push('heading truncates')
  if(!panel&&number.offsetHeight>parseFloat(getComputedStyle(number).lineHeight)+1)issues.push('counter wraps')
  const buttons=panel?visible('button',panel):visible('#top button,#hud button')
  if(expected){
    for(const key of ['left','right','signalL','signalR','brake','forward',...expected])
      if(!buttons.some(b=>b.dataset.key===key))issues.push('missing '+key)
    const next={tour:'signalR',accelerate:'forward',glance:'lookL'}[id]
    if(next&&!buttons.some(b=>b.dataset.key===next&&b.classList.contains('next')))issues.push('missing highlight '+next)
  }
  for(const el of buttons){
    if(panel)el.scrollIntoView({block:'nearest'})
    const r=el.getBoundingClientRect()
    if((el.matches('[data-key],#shifter button,.pin')&&(Math.abs(r.height-44)>.1||r.width<43.99))||(touch&&(r.width<44||r.height<44)))
      issues.push(name(el)+' target '+Math.round(r.width)+'×'+Math.round(r.height))
    if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)issues.push(name(el)+' clipped content')
    const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    if(hit?.closest('button')!==el)issues.push(name(el)+' obscured')
  }
  if(panel)panel.scrollTop=0
  return issues
}

async function run(touch,sizes){
  if(widths)sizes=sizes.filter(([width])=>widths.includes(width))
  if(!sizes.length)return
  const page=await browser.newPage({hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
  const cdp=await page.context().newCDPSession(page)
  await page.addInitScript(()=>localStorage.setItem('driveATL.1',JSON.stringify({small:true})))
  // In geometry-only runs skip rasterizing the 3D background in software.
  // Every UI element, the canvas maps and their hit testing run unchanged.
  if(!shots&&process.env.LAYOUT_FAST)await page.addInitScript(()=>{
    for(const method of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])
      WebGL2RenderingContext.prototype[method]=()=>{}
  })
  await page.goto(url.href)
  await page.waitForFunction(()=>window.driveTest)
  await page.evaluate(()=>document.fonts.ready)
  for(const [width,height,top=0,side=0,bottom=0] of sizes){
    const insets={top,bottom,left:side,right:side}
    await page.setViewportSize({width,height})
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets})
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
    const inspect=async (id,expected=controls[id])=>{
      checked++
      const label=width+'x'+height+'-'+id
      const issues=await page.evaluate(audit,{id,expected,touch,...insets})
      if(issues.length){
        failures.push(label)
        console.error(label+' '+issues.join(', '))
      }
      if(shots)await page.screenshot({path:join(shots,label+'.png')})
    }
    for(const id of Object.keys(controls)){
      await page.evaluate(id=>{
        const test=window.driveTest
        if(id==='accelerate'){test.press('signalR');test.advance(10)}
        else if(id==='glance'){
          test.press('forward');test.advance(7000,false);test.release('forward')
          test.press('brake');test.advance(2000,false);test.release('brake');test.advance(10)
        }else test.start(id)
        if(id==='night'){test.press('forward');test.advance(500)}
        if(id==='parallel'){test.press('signalR');test.press('rear');test.advance(100)}
      },id)
      await inspect(id)
      if(['intro','highway','parallel','free'].includes(id)){
        const toggle=page.locator('.shift-toggle')
        if(touch)await toggle.click()
        await inspect('shift-'+id,controls[id])
        if(touch)await toggle.click()
      }
      if(['tour','intro','parallel','free'].includes(id)){
        const map=page.locator('#navigation .map')
        if(await map.isVisible())await map.click()
        else{
          if(await page.locator('.menu').isVisible())await page.locator('.menu').click()
          await page.locator('#tabs [data-action=navigate]').click()
        }
        await inspect('map-'+id)
        if(id==='free'){
          await page.locator('[data-destination="200,-100"]').click()
          await page.locator('[data-action=start-nav]').click()
          await inspect('routing',district)
          await page.keyboard.press('m')
          await inspect('map-active')
        }
        await page.locator('.modal [data-action=resume]').first().click()
        const restored=await page.evaluate(id=>{
          const s=window.driveTest.read()
          return !document.querySelector('#hud').inert&&document.querySelector('#overlay').hidden&&
            s.m.id===id&&(id!=='free'||s.nav?.id==='200,-100')
        },id)
        if(!restored)failures.push(width+'x'+height+' map did not restore '+id)
        await inspect('resume-'+id,controls[id])
      }
    }
    for(const action of ['lessons','help','progress']){
      if(action==='help'&&!await page.locator('.tools').isVisible()){
        await page.locator('.menu').click()
        await inspect('menu')
      }
      await page.locator('[data-action='+action+']:visible').first().click()
      await page.locator('.modal').waitFor()
      await inspect(action)
      if(action==='lessons'){
        await page.locator('[data-action=priority]').click()
        await inspect('priority')
      }
      await page.locator('.modal [data-action=resume]').first().click()
    }
    console.log(width+'×'+height+' checked')
  }
  await page.close()
}
try{
  await run(true,[...phones,...tablets])
  await run(false,desktops)
  console.log(checked+' layout checks')
  if(failures.length){
    console.error(failures.length+' layout checks failed')
    process.exitCode=1
  }
}finally{await browser.close()}
