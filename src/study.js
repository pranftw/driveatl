import './study.css'
import './daily.css'
import {atlanta,lanes,bay} from './studyArt.js'
import {atlantaDate,displayDate,firstRun,scoreText,drawScore} from './daily.js'
import {icon} from './icons.js'
import {rules,topics,sources} from './bank.js'
import {signQuestions,signSVG,splitGantry} from './signs.js'
import {freewayRoutes,freewayFAQ} from './freewayStudy.js'
import {scenarios,priorityTrips} from './scenarios.js'
import {priorityArt} from './priorityArt.js'
import {credits,notices} from './notices.js'
import {makeSet,scoreSet,allItems,byId,signPool,scenarioPool,weakSet,isEnabled} from './quiz.js'

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const source=id=>sources.find(s=>s.id===id)||sources[0]
// Keep chapter titles, answer choices and trip descriptions as readable content.
// Each standalone control has a symbol, an accessible name and the app tooltip.
const go=(action,label,ic='',style='ghost',attrs='')=>ic?
  `<button data-study="${action}" class="study-symbol ${style}" aria-label="${esc(label)}" data-hint="${esc(label)}" ${attrs}>${icon(ic,21)}</button>`:
  `<button data-study="${action}" class="${style}">${label}</button>`
const link=id=>`<a href="${source(id).url}" target="_blank" rel="noopener noreferrer">${source(id).title} ${icon('ExternalLink',14)}</a>`
const signArt=(id,alt='')=>`<div class="art" ${alt?'role="img" aria-label="'+esc(alt)+'"':'aria-hidden="true"'}>${signSVG(id)}</div>`
const bar=(n,max)=>`<div class="track" aria-hidden="true"><div style="width:${100*n/max}%"></div></div>`
const chapterSigns={
  basics:'roundabout',priority:'allWay',turns:'rightOnly',signals:'greenArrow',passing:'noPassing',speed:'speed35',
  buses:'school',sharing:'bicycle',highway:'interstate',conditions:'slippery',vehicle:'hazards',parking:'parking',
  responsibility:'noTurnRed',habits:'brakeLights',consequences:'wrongWay',documents:'emergencyShoulder',
  managed:'hovAtlanta',permit:'stateRoute',testday:'greenLight',roadtest:'stop',transition:'twoWay'
}
const chapterResources={
  priority:['ga-intersection','ga-left','ga-yield'],permit:['teen','education'],testday:['permit','official-practice'],roadtest:['s3'],
  managed:['peach85','pass-faq'],responsibility:['child-safety'],habits:['hands-free']
}
const tripSigns={
  'four-corners':'allWay','three-cars':'stop','side-street':'unmarkedWalk','yield-gap':'yield','circle-call':'roundSingle',
  'school-run':'school','late-show':'redLight',meter:'rampMeter','hov-evening':'hovAtlanta',carpool:'north85',toll:'newRates',akers:'expressGate',
  override:'hotOnly','lane-drop':'exitOnly',perimeter:'minSpeed',stranded:'roadside511',buffer:'emergencyShoulder',
  peachtree:'rightOnly',brookwood:'interstate',match:'bicycle',reversible:'greenLane',flood:'barricade',
  beacon:'beaconYellow',airport:'parking',south:'expressOpen','road-day':'stop',garage:'pedestrian',diamond:'diverging',
  'shared-turn':'centerTurn',truck:'noTrucks',blackout:'darkSignal',crew:'flagger','move-over':'emergencyShoulder',
  siren:'hospital',downpour:'slippery',fog:'edgeWhite',freeze:'slippery',night:'deer',blowout:'hazards',
  'country-pass':'noPassing',parallel:'parking',cycle:'bikeLane',rider:'signalLeft',collision:'milepost',
  'parked-car':'brakeLights',tracks:'crossbuck',transition:'twoWay',express:'hovEntry','on-ramp':'merge'
}
function chapterFigure(id){
  if(id==='basics'||id==='transition')return lanes
  if(id==='roadtest')return bay
  return signArt(chapterSigns[id])
}
function emphasize(text){
  const mark=text.indexOf('. ')
  return mark>0&&mark<100?'<strong>'+text.slice(0,mark+1)+'</strong>'+text.slice(mark+1):text
}
const keyOf=(a,b)=>a+':'+b
const decks={
  corridor:'Atlanta freeways',freewaySigns:'Freeway signs',freewayRules:'Freeway rules',
  signs:'Road signs',rules:'Road rules',exam:'Georgia practice exam',sample:'DDS sample topics',
  missed:'Review mistakes',weak:'Weak topics',fresh:'Unseen questions'
}
export function createStudy(root,data,save,toDrive,goPage){
  let series=null,topic='basics',section='guide',query=''
  const checked=new Set()
  const seen=q=>data.seen[q.id]?.n||0
  const done=q=>seen(q)&&!data.bad[q.id]
  const active=q=>isEnabled(q,data)
  const wrong=()=>allItems.filter(q=>active(q)&&data.bad[q.id])
  const canResume=()=>data.pending?.ids.every(id=>active(byId.get(id)))
  const area=(heading,summary,action,tag='Georgia learner’s permit')=>`
    <div class="studyhead"><div><div class="eyebrow">${tag}</div><h1>${heading}</h1><p>${summary}</p></div>${action||''}</div>`
  function show(content,scroll=true){
    root.innerHTML='<div class="paper">'+content+'</div>'
    if(scroll){
      root.scrollTop=0
      const heading=root.querySelector('h1, .question h2')
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
    }
  }
  function tile(id,title,desc,graphic=''){
    return go(id,`${graphic}<span><b>${title}</b><small>${desc}</small></span>`,'','study-tile')
  }
  function deck(id,n){
    return tile('start:'+id,decks[id],n+(n===1?' question':' questions'))
  }
  function home(){
    const missed=wrong().length
    const latest=data.exams.at(-1)
    const trips=scenarios.filter(active)
    const activeRules=rules.filter(active)
    const fresh=[...activeRules,...signPool].filter(q=>!seen(q))
    const daily=firstRun(atlantaDate(),data.daily)
    const today=daily.finished?scoreSet(daily).hits+' / 5 today':daily.picks.length?'Resume today’s round':'Five Atlanta decisions'
    show(`<header class="permit-intro">
        <div>
          <div class="eyebrow">Georgia learner’s permit</div>
          <h1>Knowledge test practice</h1>
          <p>Answer 20 questions on rules and 20 on signs. Pass with <strong>15 correct in each section.</strong></p>
          <div class="buttons">
            ${canResume()?go('continue','Resume exam','Play','primary')+go('start:exam','New exam','RotateCcw'):go('start:exam','Start exam','Play','primary')}
            ${go('start:sample','Sample topics','NotebookPen')}
          </div>
        </div>
        ${atlanta}
      </header>
      <div class="examrow">
        <aside class="readiness">
          <div class="between"><h3>Your progress</h3>${icon('Peach',24)}</div>
          <p>${latest?'Last exam · <strong>'+latest.rules+'/20</strong> rules and <strong>'+latest.signs+'/20</strong> signs.':'Each question counts if your latest answer was correct.'}</p>
          ${['Road rules','Road signs'].map((text,i)=>{
            const pool=i?signPool:activeRules
            const n=pool.filter(done).length
            return `<div class="between"><span>${text}</span><b>${n} <span>/ ${pool.length}</span></b></div>${bar(n,pool.length)}`
          }).join('')}
          ${latest?'<small>Each question counts if your latest answer was correct.</small>':''}
          <div class="dds-links"><h3>Georgia DDS</h3>${link('manual')}${link('exam')}${link('permit')}</div>
        </aside>
        <section class="practice-list">
          <div class="between"><h3>Focused practice</h3>${link('official-practice')}</div>
          ${tile('daily','Daily challenge',today)}
          ${tile('priority','Who goes first?','Stops, ties and yielding')}
          ${tile('freeways','Atlanta freeways','HOV, ramps and exits')}
          ${tile('trips','Road decisions',trips.filter(q=>data.drills[q.id]).length+' / '+trips.length+' trips mastered')}
          ${deck('rules',20)}${deck('signs',20)}
          ${tile('topic:testday','Before your test',activeRules.filter(q=>q.topic==='testday').length+' questions')}
          ${tile('topics','Practice by topic',topics.filter(active).length+' topics')}
          ${fresh.length?deck('fresh',Math.min(20,fresh.length)):''}
          ${tile('missed','Review mistakes',missed+' to revisit')}
          ${weakSet(data).length?tile('start:weak','Weak topics','Try related questions'):''}
        </section>
      </div>
      ${data.exams.length?examHistory():''}
      <p class="fine">DriveATL uses original practice questions. The sample covers 45 rules and five signs. DDS may test any topic in the manual.</p>`)
  }
  function examHistory(){
    const recent=data.exams.slice(-3)
    const strong=recent.filter(x=>x.rules>=19&&x.signs>=19).length
    return `<div class="subhead"><h3>Recent exams</h3><span>${strong} / 3 at 19+ in both sections</span></div>
      <div class="history">${data.exams.slice(-6).reverse().map(t=>`<div class="row"><span>${new Date(t.date).toLocaleDateString()}</span><span>Rules <b>${t.rules}/20</b></span><span>Signs <b>${t.signs}/20</b></span><em>${t.rules>=15&&t.signs>=15?'Pass':'Review'}</em></div>`).join('')}</div>`
  }
  const back=()=>go('home','Practice home','ArrowLeft')
  const topicCards=()=>topics.filter(active).map(t=>{
    const pool=rules.filter(q=>q.topic===t.id)
    return tile('topic:'+t.id,t.title,pool.filter(done).length+' / '+pool.length+' correct',signArt(chapterSigns[t.id]))
  }).join('')
  function priority(){
    const completed=priorityTrips.filter(t=>data.drills[t.id]).length
    const pool=rules.filter(q=>q.topic==='priority')
    show(area('Who goes first?','Check the signs, who arrived first and whose paths cross. You drive the orange car in the diagrams.',back(),'Right of way')+
      `<div class="subhead"><h3>Road decisions</h3><span>${completed} / ${priorityTrips.length} mastered</span></div>
      <div class="studygrid trips">${priorityTrips.map(t=>tile('trip:'+t.id,t.title+(data.drills[t.id]?'<span class="mastered">Mastered</span>':''),t.summary,priorityArt('trip-'+t.id+'-0')||signArt(tripSigns[t.id]))).join('')}</div>
      <div class="subhead"><h3>Practice</h3></div>
      <div class="studygrid freeway-drills">
        ${tile('topic:priority','Stops and right of way',pool.length+' questions')}
        ${tile('read:priority','Read the rules','Georgia handbook')}
      </div>
      <p class="fine">A four-way tie gives every driver someone on the right. Wait for a clear opening and check every approach again. ${link('s5')}</p>`)
  }
  const freewayBack=()=>go('freeways','Atlanta freeways','ArrowLeft')
  function freeways(){
    const group=([name,ids])=>`<section>
      <div class="subhead"><h3>${name}</h3><span>${ids.filter(id=>data.drills[id]).length} / ${ids.length} mastered</span></div>
      <div class="studygrid trips">${ids.map(id=>{
        const t=scenarios.find(t=>t.id===id)
        return tile('fwtrip:'+id,t.title+(data.drills[id]?'<span class="mastered">Mastered</span>':''),t.summary,signArt(tripSigns[id]))
      }).join('')}</div></section>`
    show(`<header class="permit-intro freeway-intro">
      <div><div class="eyebrow">Road decisions</div><h1>Atlanta freeways</h1>
        <p>Time a merge, read a toll sign or handle a breakdown. Each round has <strong>three trips and nine decisions.</strong></p>
        <div class="buttons">${go('start:corridor','Play a mixed round','Play','primary')}${go('fwfaq','Freeway FAQ','CircleHelp')}</div>
      </div>${splitGantry()}</header>
      <div class="studygrid freeway-drills">${deck('freewaySigns',12)}${deck('freewayRules',12)}</div>
      ${freewayRoutes.map(group).join('')}
      <p class="fine">Get all three decisions right to master a trip. Signs, toll prices and layouts are examples. Check current rules before driving.</p>
      <div class="buttons">${back()}${go('fwfaq','Freeway FAQ','CircleHelp')}</div>`)
  }
  function freewayAnswers(){
    show(area('Freeway FAQ','Check the sources for current restrictions and tolls.',freewayBack(),'Atlanta freeways')+
      '<div class="freeway-answers">'+freewayFAQ.map(([q,sign,answer,...refs])=>
        `<details><summary>${q}</summary><div>${signArt(sign)}<div><p>${answer}</p><div class="buttons">${refs.map(link).join('')}</div></div></div></details>`).join('')+'</div>')
  }
  function subpage(id){
    if(id==='trips'){
      const trips=scenarios.filter(active)
      show(area('Road decisions','Make three decisions per trip. Get all three right to master it.',back())+
        `<div class="between librarysearch"><label>${icon('Search',19)}<input type="search" aria-label="Find a trip" placeholder="Find a trip"></label><span id="tripcount" role="status"></span></div><div class="studygrid trips"></div>`)
      const input=root.querySelector('input')
      function list(){
        const term=input.value.trim().toLowerCase()
        const results=trips.filter(t=>[t.title,t.summary,...t.steps.map(s=>s.scene)].join(' ').toLowerCase().includes(term))
        root.querySelector('#tripcount').textContent=results.length+(results.length===1?' trip':' trips')
        root.querySelector('.trips').innerHTML=results.map(t=>tile('trip:'+t.id,t.title+(data.drills[t.id]?'<span class="mastered">Mastered</span>':''),t.summary,signArt(tripSigns[t.id]))).join('')||'<p>No trips found. Try a location or road sign.</p>'
      }
      input.oninput=list
      return list()
    }
    if(id==='topics')return show(area('Practice by topic','See the rule behind each answer.',back())+'<div class="studygrid topics">'+topicCards()+'</div>')
    const pool=wrong()
    const related=weakSet(data).length
    show(area('Review mistakes',pool.length?pool.length+(pool.length===1?' question':' questions')+' to retry.':'You’re caught up. Missed questions will appear here.',back())+
      (pool.length?'<div class="buttons">'+go('start:missed','Retry mistakes','Play','primary')+(related?go('start:weak','Try related questions','Lightbulb'):'')+'</div>'+pool.map(q=>detail(q,data.bad[q.id].choice)).join(''):''))
  }
  function remember(){
    if(series?.mode==='daily'&&!series.replay){
      const {day,ids,picks,index}=series
      data.daily={day,ids,picks:[...picks],index}
      save()
    }
    if(series&&series.mode==='exam'&&!series.finished){
      data.pending=series
      save()
    }
  }
  function launch(mode,id,freeway=['corridor','freewaySigns','freewayRules'].includes(mode)){
    let chosen,title
    if(mode==='trip'){
      const t=scenarios.find(t=>t.id===id)
      chosen=scenarioPool.filter(q=>q.trip===id)
      title=t.title
    }else if(mode==='topic'){
      chosen=rules.filter(q=>q.topic===id)
      title=topics.find(t=>t.id===id).title
    }else if(mode==='single'){
      chosen=[byId.get(id)]
      title='Sign check'
    }else if(mode==='redo'){
      chosen=series.ids.filter((q,i)=>series.picks[i]!==byId.get(q).answer).map(q=>byId.get(q))
      title='Retry missed questions'
    }else{
      title=decks[mode]
      if(mode==='missed')chosen=wrong()
    }
    if(mode==='exam'&&data.pending&&data.pending.index>=0){
      if(!canResume())return show(area('Exam in progress','Turn on the transition guide to resume this exam.',back())+
        '<div class="buttons">'+go('transition','Open guide','BookOpen')+go('restart','Start fresh','RotateCcw')+'</div>')
      return show(area('Exam in progress','Resume at question '+(data.pending.index+1)+' or start over.',back())+
        '<div class="buttons">'+go('continue','Resume exam','Play','primary')+go('restart','Start fresh','RotateCcw')+'</div>')
    }
    const set=makeSet(mode,data,chosen)
    if(!set.ids.length)return home()
    const fromPriority=mode==='topic'&&id==='priority'||mode==='trip'&&priorityTrips.some(t=>t.id===id)||mode==='redo'&&series.fromPriority
    series={...set,title,id,mode,freeway,fromPriority,index:0,picks:[],finished:false}
    remember()
    question()
  }
  function question(){
    const {mode,index:i,ids,picks,order}=series
    const q=byId.get(ids[i])
    const image=priorityArt(q.id)||(q.sign?signArt(q.sign,byId.get(q.sign)?.title||'Road sign'):'')
    const exam=mode==='exam'
    const pick=picks[i]
    const reveal=!exam&&Number.isInteger(pick)
    const daily=mode==='daily'
    const part=mode==='corridor'?scenarios.find(t=>t.id===q.trip).title+' · '+(i%3+1)+' / 3':q.trip?'Road decisions':q.place||(q.sign?'Road signs':'Road rules')
    const indicator=`<span class="test-progress">${exam?part:series.title} <b>${exam?i%20+1:i+1} / ${exam?20:ids.length}</b></span>`
    const last=i===ids.length-1
    const nextLabel=last?exam?'Submit exam':'See results':exam&&i===19?'Start road signs':'Next question'
    const nextAttrs=!Number.isInteger(pick)?'disabled':reveal?'aria-describedby="study-reason"':''
    show(`<div class="testbox"><div class="between testhead">${go(series.fromPriority?'priority':series.freeway?'freeways':'home',exam||daily&&!series.replay?'Save and exit':'End practice','X')}
      ${indicator}</div>
      ${ids.length<=5?`<div class="stages" aria-hidden="true">${ids.map((id,k)=>`<span class="${k===i?'current':k<i?picks[k]===byId.get(id).answer?'right':'wrong':''}"></span>`).join('')}</div>`:bar(i+Number(Number.isInteger(pick)),ids.length)}
      <div class="quiz">
        ${daily?`<div class="daily-meta"><b>${series.places[i]}</b><small>${series.replay?'Replay':displayDate(series.day)}</small></div>`:`<div class="eyebrow">${exam?'Part '+(i<20?'1':'2')+' of 2':part}</div>`}
        <div class="question ${image?'illustrated':''}">${image}<h2 id="study-prompt">${q.question}</h2></div>
        <div class="answers" role="group" aria-labelledby="study-prompt">${order[i].map((n,j)=>{
          const selected=pick===n
          const cls=reveal?(q.answer===n?'correct':selected?'incorrect':''):selected?'picked':''
          const key='ABC'[j]
          const marker=icon(cls==='incorrect'?'CircleX':cls?'CircleCheck':'ArrowRight',20)
          return `<button data-study="ans:${n}" class="response ${cls}" aria-keyshortcuts="${key}" aria-pressed="${selected}" ${reveal?'disabled':''}><span class="choice-marker" aria-hidden="true">${marker}</span><span>${q.choices[n]}</span><span aria-hidden="true" class="choice-key">${key}</span></button>`
        }).join('')}</div>
        ${reveal?`<div role="status" class="explain ${pick===q.answer?'':'miss'}"><h4>${pick===q.answer?'Correct':'Review this rule'}</h4><p id="study-reason">${q.explanation}</p>${link(q.source)}</div>`:''}
        <div class="between next">${exam&&i?go('previous','Previous question','ArrowLeft'):'<small>'+(exam?'Results after submission':'')+'</small>'}
        ${go('next',nextLabel,last?'Flag':'ArrowRight','primary',nextAttrs)}</div>
      </div></div>`,!reveal)
    if(Number.isInteger(pick)){
      const next=root.querySelector('[data-study="next"]')
      next.focus({preventScroll:true})
      next.closest('.next').scrollIntoView({block:'nearest'})
    }
  }
  function record(q,pick){
    const past=data.seen[q.id]||{n:0,correct:0}
    past.n++
    past.when=Date.now()
    if(pick===q.answer){past.correct++;delete data.bad[q.id]}
    else data.bad[q.id]={choice:pick}
    data.seen[q.id]=past
  }
  function answer(n){
    const {picks,index:i,mode,ids}=series
    if(series.finished||mode!=='exam'&&picks[i]!==undefined)return
    picks[i]=n
    if(mode!=='exam'){
      record(byId.get(ids[i]),n)
      if(mode!=='daily'||series.replay)save()
    }
    remember();question()
  }
  function detail(q,choice,location=q.place){
    const isGood=choice===q.answer
    return `<article class="review">${priorityArt(q.id)||(q.sign?signArt(q.sign):'')}<div>${location?'<div class="eyebrow">'+location+'</div>':''}<b>${q.question}</b>
      ${!isGood&&Number.isInteger(choice)?'<p class="misstep">You chose '+q.choices[choice]+'</p>':''}
      <p><em>${q.choices[q.answer]}</em></p><p>${q.explanation}</p>${link(q.source)}</div></article>`
  }
  function daily(replay=false){
    // Replaying yesterday's open scorecard must not preview today's challenge.
    series=firstRun(replay?series.day:atlantaDate(),replay?null:data.daily)
    series.replay=replay
    return series.finished?dailyResult():question()
  }
  function dailyResult(){
    const {day,ids,picks,replay}=series
    const marks=ids.map((id,i)=>byId.get(id).answer===picks[i])
    const hits=marks.filter(Boolean).length
    const heading=replay?'Replay complete':hits===5?'A perfect five':'Your daily result'
    const label=hits+' of 5 correct'
    show(`<section class="daily-result">
      ${area(heading,replay?label+'. Your first score stays on the card.':label+'. Next round at midnight in Atlanta.',back(),'Daily challenge')}
      ${replay?'':`<canvas role="img" aria-label="DriveATL daily challenge for ${displayDate(day)}. ${label}."></canvas>`}
      <div class="buttons score-actions">${replay?go('daily','First result','CalendarDays','primary'):go('download','Save scorecard','Download','primary')+go('copy','Copy for X','Copy')}
      ${go('replay','Play again','RotateCcw')}</div>
      <div class="share-note" role="status"></div>
      <details><summary>Review your answers</summary>
      ${ids.map((id,i)=>detail(byId.get(id),picks[i],series.places[i])).join('')}</details>
    </section>`)
    if(!replay)drawScore(root.querySelector('canvas'),day,marks)
  }
  async function share(op){
    const note=root.querySelector('.share-note')
    if(op==='download'){
      const a=document.createElement('a')
      a.download='DriveATL-'+series.day+'.png'
      a.href=root.querySelector('canvas').toDataURL('image/png')
      a.click()
      return
    }
    // Share the public game, never a local file, test URL or player state.
    const playURL=document.querySelector('link[rel="canonical"]').href
    const message=scoreText(series.day,series.ids.map((id,i)=>byId.get(id).answer===series.picks[i]))+'\n'+playURL
    try{
      await navigator.clipboard.writeText(message)
      note.textContent='Score and game link copied.'
    }catch{
      note.textContent='Copy the selected text to share on X.'
      const field=note.appendChild(document.createElement('textarea'))
      field.readOnly=true
      field.setAttribute('aria-label','Your score and game link')
      field.value=message
      field.style.height=field.scrollHeight+2+'px'
      field.select()
    }
  }
  function finish(){
    if(series.finished)return
    series.finished=true
    const {mode,picks,ids,title}=series
    const exam=mode==='exam'
    const {hits,rules:rr,signs:rs}=scoreSet(series)
    const correct=hits===ids.length
    if(mode==='daily'){
      series.index=ids.length
      remember()
      return dailyResult()
    }
    if(exam){
      ids.forEach((id,i)=>record(byId.get(id),picks[i]))
      data.pending=null
      data.exams.push({rules:rr,signs:rs,date:Date.now(),ids})
      for(const exam of data.exams.slice(0,-2))delete exam.ids
    }
    if(mode==='trip'&&correct)data.drills[series.id]=true
    if(mode==='corridor'){
      for(let i=0;i<ids.length;i+=3){
        const trip=ids.slice(i,i+3).map(id=>byId.get(id))
        if(trip.every((q,j)=>q.answer===picks[i+j]))data.drills[trip[0].trip]=true
      }
    }
    save()
    const result=exam?(rr>=15&&rs>=15?'Practice exam passed':'More practice needed'):correct?'Perfect round':'Practice complete'
    const retry=mode==='trip'?keyOf(series.freeway?'fwtrip':'trip',series.id):'redo'
    const more=series.fromPriority?go('priority','More right-of-way exercises','Route','primary'):series.freeway?go('start:corridor','New mixed round','Play','primary'):
      go(mode==='trip'?'trips':'start:exam',mode==='trip'?'More trips':'New exam',mode==='trip'?'Route':'Play','primary')
    const results=ids.map((id,i)=>[byId.get(id),picks[i]])
    const missed=results.filter(([q,pick])=>q.answer!==pick)
    show(area(result,exam?'You need 15 out of 20 in each section.':title,series.fromPriority?go('priority','Who goes first?','ArrowLeft'):series.freeway?freewayBack():back(),'Your results')+`
      <div class="examresult">${(exam?[[rr,'Road rules'],[rs,'Road signs']]:[[hits,'Correct']]).map(([n,text])=>`<div><small>${text}</small><h2>${n} / ${exam?20:ids.length}</h2>${bar(n,exam?20:ids.length)}</div>`).join('')}</div>
      <div class="buttons">${!correct?go(retry,mode==='trip'?'Replay trip':'Retry mistakes','RotateCcw','primary'):more}${go('drive','Go driving','SteeringWheel')}</div>
      ${missed.length?'<h3 class="subhead">Missed questions</h3>'+missed.map(pair=>detail(...pair)).join(''):''}
      <details><summary>Review all answers</summary>${results.map(pair=>detail(...pair)).join('')}</details>`)
  }
  function handbook(){
    const available=topics.filter(active)
    const selected=available.find(t=>t.id===topic)||available[0]
    topic=selected.id
    const tabs=[['guide','Study guide','BookOpen'],['library','Sign library','TrafficCone'],['sources','Sources','ScrollText'],['about','About','Info']]
    const toggle=`<div class="guide-switch"><span id="switch-label">Switching from left-side traffic</span><button class="transition" role="switch" data-study="transition" aria-labelledby="switch-label" aria-checked="${!!data.transition}" data-hint="${data.transition?'Hide':'Show'} the transition guide"><span></span></button></div>`
    const pageTitle=tabs.find(([id])=>id===section)[1]
    show(area(pageTitle,'Georgia rules, signs and test requirements.',toggle,'Handbook')+
      '<div class="pills" role="group" aria-label="Handbook sections">'+tabs.map(([id,title,ic])=>go('section:'+id,title,ic,section===id?'primary':'ghost',section===id?'aria-current="page"':'')).join('')+'</div>'+
      (section==='guide'?`<div class="reading">
        <div class="chapter-select"><span>Chapter ${available.indexOf(selected)+1} of ${available.length}</span><select aria-label="Choose a chapter">${available.map(t=>`<option ${t.id===topic?'selected':''} value="${t.id}">${t.title}</option>`).join('')}</select>${icon('ChevronDown',20)}</div>
        <div class="toc">${available.map(t=>go('read:'+t.id,t.title,'',topic===t.id?'highlight':'')).join('')}</div>
        <article><div class="chapterhead"><h2>${selected.title}</h2>${chapterFigure(topic)}</div>
          ${selected.notes.map((n,i)=>topic==='roadtest'&&i<selected.notes.length-1?
            `<label class="prep"><input type="checkbox" value="${i}" ${checked.has(String(i))?'checked':''}><span>${emphasize(n)}</span></label>`:
            '<p>'+emphasize(n)+'</p>').join('')}
          <div class="buttons">${go('topic:'+selected.id,'Practice this topic','ClipboardCheck','primary')}${topic==='transition'?go('trip:transition','Practice the switch','Route'):''}${['managed','highway'].includes(topic)?go('freeways','Atlanta freeways','Route'):''}${link(selected.source)}${(chapterResources[topic]||[]).map(link).join('')}</div>
        </article></div>`:
       section==='library'?`<div class="between librarysearch"><label>${icon('Search',19)}<input id="lookup" aria-label="Search signs and meanings" type="search" autocomplete="off" placeholder="Search signs and meanings" value="${esc(query)}"></label><span id="signcount"></span></div><div class="signs" id="library"></div>`:
       section==='sources'?'<div class="studygrid resources">'+sources.filter(s=>!s.section).map(s=>'<article><h3>'+link(s.id)+'</h3><p>'+s.description+'</p></article>').join('')+'</div>':
       `<article class="about"><h3>About DriveATL</h3>${credits}
       <p>DriveATL is for learning and practice only. AI-generated lessons and feedback may contain mistakes. Use caution and verify rules in the current Georgia DDS Drivers’ Manual. It has no affiliation with or endorsement from the Georgia Department of Driver Services (DDS). It cannot assess your real driving ability, give credit for supervised hours or guarantee an exam result.</p>
       <p>Road layouts and situations are illustrative. Check current law and DDS requirements, practice with a qualified supervisor and always follow actual signs, signals and officer instructions. Never use the game while driving. To the extent permitted by law, the developer accepts no legal responsibility for harm, losses or decisions arising from use of the game.</p>
       <p>Practice questions draw on the ${link('manual')} and the ${link('official-practice')}. The actual exam can cover other material. In-game driving distances, reaction windows, speeds chosen for practice and keyboard checks are training aids. Check the current official instructions for your license class.</p>
       <p>DriveATL adapts the controls and chase camera from the pmndrs racing game and the engine and road sounds from <a href="https://github.com/StarKnightt/ocean-drive" target="_blank" rel="noopener noreferrer">Ocean Drive</a> by Prasenjit (StarKnightt). Your browser renders the Atlanta scenery and signs.</p>
       <h3>Licenses</h3>${notices.map(([title,n])=>'<details><summary>'+title+'</summary><pre>'+esc(n)+'</pre></details>').join('')}</article>`))
    if(section==='guide'){
      root.querySelector('select').onchange=e=>action('read:'+e.target.value)
      root.querySelectorAll('.prep input').forEach(input=>{
        input.onchange=()=>input.checked?checked.add(input.value):checked.delete(input.value)
      })
    }
    if(section==='library'){
      renderSigns()
      root.querySelector('input').oninput=e=>{query=e.target.value;renderSigns()}
    }
  }
  function renderSigns(){
    const q=query.trim().toLowerCase()
    const pool=signQuestions.filter(t=>[t.title,t.explanation,t.question].join(' ').toLowerCase().includes(q))
    root.querySelector('#signcount').textContent=pool.length+' signs & signals'
    root.querySelector('#library').innerHTML=pool.map(t=>go('sign:'+t.id,signArt(t.id)+'<span>'+t.title+'</span>','','tile-sign')).join('')||'<p>Try another word, such as yield or lane.</p>'
  }
  function action(a){
    const [op,id]=a.split(':')
    switch(op){
      case 'daily':goPage?.('daily');return daily()
      case 'replay':return daily(true)
      case 'copy':case 'download':return share(op)
      case 'drive':return toDrive()
      case 'home':goPage?.('practice');return home()
      case 'priority':goPage?.('practice');return priority()
      case 'freeways':goPage?.('practice');return freeways()
      case 'fwtrip':return launch('trip',id,true)
      case 'fwfaq':return freewayAnswers()
      case 'continue':series=data.pending;return question()
      case 'transition':
        data.transition=!data.transition
        save()
        goPage?.('handbook')
        if(data.transition){section='guide';topic='transition'}
        return handbook()
      case 'restart':data.pending=null;return launch('exam')
      case 'ans':return answer(Number(id))
      case 'next':
        if(series?.finished||!Number.isInteger(series.picks[series.index]))return
        if(series.index===series.ids.length-1)return finish()
        series.index++;remember();return question()
      case 'previous':if(series.index>0)series.index--;remember();return question()
      case 'topics':case 'trips':case 'missed':return subpage(op)
      case 'topic':case 'trip':case 'single':return launch(op,id)
      case 'start':return launch(id)
      case 'redo':return launch('redo',undefined,series.freeway)
      case 'read':if(id==='priority')goPage?.('handbook');topic=id;section='guide';return handbook()
      case 'section':section=id;return handbook()
      case 'sign':{
        const q=byId.get(id)
        show(area(q.title,'',go('section:library','Sign library','ArrowLeft'),'Sign reference')+'<article class="signinfo">'+signArt(id)+'<div><p>'+q.explanation+'</p>'+link(q.source)+'<div class="buttons">'+go('single:'+id,'Test me','ClipboardCheck','primary')+'</div></div></article>')
      }
    }
  }
  root.addEventListener('click',e=>{
    const key=e.target.closest('[data-study]')?.dataset.study
    if(key)action(key)
  })
  window.addEventListener('keydown',e=>{
    if(root.hidden||e.metaKey||e.altKey||e.ctrlKey||e.repeat||e.target.nodeName==='INPUT'||!root.querySelector('.quiz'))return
    const idx='abc'.indexOf(e.key.toLowerCase())
    if(idx>=0){e.preventDefault();answer(series.order[series.index][idx])}
    if(e.key==='Enter'&&!e.target.closest('a,button')){e.preventDefault();action('next')}
  })
  return {home,handbook,action,daily}
}
