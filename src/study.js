import './study.css'
import {icon} from './icons.js'
import {rules,topics,sources} from './bank.js'
import {signQuestions,signSVG} from './signs.js'
import {scenarios} from './scenarios.js'
import {notices} from './notices.js'
import {makeSet,scoreSet,allItems,byId,signPool,scenarioPool,sample} from './quiz.js'

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const source=id=>sources.find(s=>s.id===id)||sources[0]
const go=(action,label,ic='',style='ghost')=>`<button data-study="${action}" class="${style}">${ic?icon(ic,18):''}${label}</button>`
const link=id=>`<a href="${source(id).url}" target="_blank" rel="noopener noreferrer">${source(id).title} ${icon('ExternalLink',14)}</a>`
const signArt=id=>`<div class="art">${signSVG(id)}</div>`
const bar=(n,max)=>`<div class="track"><div style="width:${100*n/max}%"></div></div>`
const pic=(id,sz=22)=>`<span class="pic">${icon(id,sz)}</span>`
const keyOf=(a,b)=>a+':'+b
const decks={
  signs:['Road Signs','Read a sign, signal or pavement marking and choose the correct response.'],
  rules:['Road Rules','Practice Georgia laws, right of way and safe driving habits.'],
  exam:['Georgia practice exam','Take both parts with feedback after submission.'],
  sample:['DDS sample topics','Rehearse the 45 rules and 5 signs in the public practice sample using new questions.'],
  missed:['Review mistakes','Revisit your missed questions, with answers in a new order.'],
  fresh:['Unseen questions','Cover material you have not practiced yet.']
}
export function createStudy(root,data,save,toDrive){
  let series=null,topic='basics',section='guide',filter='',query=''
  const seen=q=>data.seen[q.id]?.n||0
  const done=q=>seen(q)&&!data.bad[q.id]
  const wrong=()=>allItems.filter(q=>data.bad[q.id])
  const area=(heading,summary,action,tag='Georgia permit prep')=>`
    <div class="studyhead"><div><div class="eyebrow">${tag}</div><h1>${heading}</h1><p>${summary}</p></div>${action||''}</div>`
  function show(content,scroll=true){
    root.innerHTML='<div class="paper">'+content+'</div>'
    if(scroll)root.scrollTop=0
  }
  function tile(id,title,desc,graphic){
    return go(id,`${graphic}<span><b>${title}</b><small>${desc}</small></span>`,'','study-tile')
  }
  function deck(id,n,graphic){
    return tile('start:'+id,decks[id][0],n+' questions',graphic)
  }
  function home(){
    const missed=wrong().length
    const latest=data.exams.at(-1)
    const pending=data.pending
    const fresh=allItems.filter(q=>!seen(q)&&!q.trip)
    const extra=pending?go('continue','Resume '+pending.title,'Play','primary'):''
    show(area('Practice test','Build confidence with original questions based on Georgia DDS materials.',extra)+`
      <div class="examrow">
        <div class="examcard">
          <div class="eyebrow">Full exam · 40 questions</div>
          <h2>Georgia knowledge test</h2>
          <p>Road Rules and Road Signs each have 20 questions. You need 15 correct on each part. Aim for 19 or better in both.</p>
          <div class="buttons">${go('start:exam','Start exam','ClipboardCheck','primary')}${go('start:sample','DDS sample topics','NotebookPen')}</div>
          <div class="signstack">${signSVG('stop')}${signSVG('merge')}${signSVG('speed35')}</div>
        </div>
        <aside class="readiness"><div class="between"><h3>Readiness</h3>${icon('Trophy')}</div>
          <p>${latest?'Last exam · '+latest.rules+'/20 rules &nbsp; '+latest.signs+'/20 signs':'Take a full exam to see your scores.'}</p>
          ${['Road Rules','Road Signs'].map((text,i)=>{
            const pool=i?signPool:rules
            const n=pool.filter(done).length
            return `<div class="between"><span>${text}</span><b>${n} / ${pool.length}</b></div>${bar(n,pool.length)}`
          }).join('')}
          <small>Questions last answered correctly</small>
        </aside>
      </div>
      <div class="subhead"><h3>Focused practice</h3>${link('practice')}</div>
      <div class="studygrid">
      ${deck('rules',20,pic('CarFront'))}
      ${deck('signs',20,pic('TrafficCone'))}
      ${tile('trips','Road decisions',scenarios.filter(q=>data.drills[q.id]).length+' of '+scenarios.length+' trips mastered',pic('Route'))}
      ${fresh.length?deck('fresh',Math.min(20,fresh.length),pic('Flag')):tile('start:sample','DDS sample topics','50 questions',pic('Flag'))}
      ${tile('missed','Review mistakes',missed+' to revisit',pic('RotateCcw'))}
      ${tile('topics','Practice by topic',topics.length+' topic sets',pic('BookOpen'))}
      </div>
      ${data.exams.length?examHistory():''}
      <p class="fine">The mock exam follows the DDS scoring format. Its questions are independent study material. The public DDS sample covers 45 rules and 5 signs. ${link('exam')}</p>`)
  }
  function examHistory(){
    const recent=data.exams.slice(-3)
    const strong=recent.filter(x=>x.rules>=19&&x.signs>=19).length
    return `<div class="subhead"><h3>Recent exams</h3><span>${strong} / 3 at 19+ in both sections</span></div>
      <div class="history">${data.exams.slice(-6).reverse().map(t=>`<div class="row"><span>${new Date(t.date).toLocaleDateString()}</span><span>Rules <b>${t.rules}/20</b></span><span>Signs <b>${t.signs}/20</b></span><em>${t.rules>=15&&t.signs>=15?'Pass':'Review'}</em></div>`).join('')}</div>`
  }
  const back=()=>go('home','Practice home','ClipboardCheck')
  const topicCards=()=>topics.map(t=>{
    const pool=rules.filter(q=>q.topic===t.id)
    return tile('topic:'+t.id,t.title,pool.filter(done).length+' / '+pool.length+' correct',pic('BookOpen'))
  }).join('')
  function subpage(id){
    if(id==='trips')return show(area('Road decisions','Each trip has three connected decisions. Apply the rules as the situation changes.',back())+
      '<div class="studygrid trips">'+scenarios.map(t=>tile('trip:'+t.id,t.title,t.summary,pic(data.drills[t.id]?'CircleCheck':'Route'))).join('')+'</div>')
    if(id==='topics')return show(area('Practice by topic','Choose a section and review its rules. Every answer comes with an explanation.',back())+'<div class="studygrid">'+topicCards()+'</div>')
    const pool=wrong()
    show(area('Review mistakes',pool.length?pool.length+' questions are ready for another attempt.':'Your review list is clear. Missed questions will appear here.',back())+
      (pool.length?go('start:missed','Practice missed questions','Play','primary')+pool.map(q=>detail(q,data.bad[q.id].choice)).join(''):''))
  }
  function remember(){
    if(series&&series.mode==='exam'&&!series.finished){
      data.pending=series
      save()
    }
  }
  function launch(mode,id){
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
      title=decks[mode][0]
      if(mode==='missed')chosen=wrong()
    }
    if(mode==='exam'&&data.pending&&data.pending.index>=0){
      return show(area('Exam in progress','You can return to question '+(data.pending.index+1)+' or start a fresh test.',back())+
        '<div class="buttons">'+go('continue','Resume exam','Play','primary')+go('restart','Start fresh','RotateCcw')+'</div>')
    }
    const set=makeSet(mode,data,chosen)
    if(!set.ids.length)return home()
    series={...set,title,id,mode,index:0,picks:[],finished:false}
    remember()
    question()
  }
  function question(){
    const {mode,index:i,ids,picks,order}=series
    const q=byId.get(ids[i])
    const exam=mode==='exam'
    const pick=picks[i]
    const reveal=!exam&&Number.isInteger(pick)
    const part=q.trip?'Road decisions':q.sign?'Road Signs':'Road Rules'
    const indicator=exam?'${part} · '+(i%20+1)+' / 20':series.title+' · '+(i+1)+' / '+ids.length
    const last=i===ids.length-1
    const lock=Number.isInteger(pick)?'':'disabled'
    show(`<div class="testbox"><div class="between testhead"><button data-study="home">${icon('X',18)} ${exam?'Save & exit':'End practice'}</button>
      <span>${indicator.replace('${part}',part)}</span></div>
      ${bar(i+Number(Number.isInteger(pick)),ids.length)}
      <div class="quiz">
        <div class="eyebrow">${exam?'Part '+(i<20?'1':'2')+' of 2':part}</div>
        <div class="question ${q.sign?'illustrated':''}">${q.sign?signArt(q.sign):''}<h2>${q.question}</h2></div>
        <div class="answers">${order[i].map((n,j)=>{
          const selected=pick===n
          const cls=reveal?(q.answer===n?'correct':selected?'incorrect':''):selected?'picked':''
          return `<button data-study="ans:${n}" class="response ${cls}" aria-pressed="${selected}" ${reveal?'disabled':''}><kbd>${'ABC'[j]}</kbd><span>${q.choices[n]}</span>${cls?icon(cls==='incorrect'?'CircleX':'CircleCheck',21):''}</button>`
        }).join('')}</div>
        ${reveal?`<div role="status" class="explain ${pick===q.answer?'':'miss'}"><h4>${pick===q.answer?'Correct':'Review this rule'}</h4><p>${q.explanation}</p>${link(q.source)}</div>`:''}
        <div class="between next">${exam&&i?go('previous','Previous'):'<small>'+(exam?'Answers at the end':'Choose A, B or C')+'</small>'}
        <button data-study="next" class="primary" ${lock}>${last?exam?'Submit exam':'See results':exam&&i===19?'Start Road Signs':'Next question'}</button></div>
      </div></div>`,!reveal)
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
    if(mode!=='exam'){record(byId.get(ids[i]),n);save()}
    remember();question()
    if(mode!=='exam')root.querySelector('.next').scrollIntoView({block:'nearest'})
  }
  function detail(q,choice){
    const isGood=choice===q.answer
    return `<article class="review">${q.sign?signArt(q.sign):''}<div><b>${q.question}</b>
      ${!isGood&&Number.isInteger(choice)?'<p class="misstep">You chose '+q.choices[choice]+'</p>':''}
      <p><em>${q.choices[q.answer]}</em></p><p>${q.explanation}</p>${link(q.source)}</div></article>`
  }
  function finish(){
    if(series.finished)return
    series.finished=true
    const {mode,picks,ids,title}=series
    const exam=mode==='exam'
    const {hits,rules:rr,signs:rs}=scoreSet(series)
    const correct=hits===ids.length
    if(exam){
      ids.forEach((id,i)=>record(byId.get(id),picks[i]))
      data.pending=null
      data.exams.push({rules:rr,signs:rs,date:Date.now()})
    }
    if(mode==='trip'&&correct)data.drills[series.id]=true
    save()
    const result=exam?(rr>=15&&rs>=15?'Practice exam passed':'More practice needed'):correct?'Perfect round':'Practice complete'
    const retry=mode==='trip'?keyOf('trip',series.id):'redo'
    const results=ids.map((id,i)=>[byId.get(id),picks[i]])
    const missed=results.filter(([q,pick])=>q.answer!==pick)
    show(area(result,exam?'The passing score is 15/20 on each part. Aim for 19/20 on both.':title,back(),'Your results')+`
      <div class="examresult">${(exam?[[rr,'Road Rules'],[rs,'Road Signs']]:[[hits,'Correct']]).map(([n,text])=>`<div><small>${text}</small><h2>${n} / ${exam?20:ids.length}</h2>${bar(n,exam?20:ids.length)}</div>`).join('')}</div>
      <div class="buttons">${!correct?go(retry,mode==='trip'?'Replay trip':'Retry mistakes','RotateCcw','primary'):go(mode==='trip'?'trips':'start:exam',mode==='trip'?'More trips':'New exam','Flag','primary')}${go('drive','Go driving','SteeringWheel')}</div>
      ${missed.length?'<h3 class="subhead">Missed questions</h3>'+missed.map(pair=>detail(...pair)).join(''):''}
      <details><summary>Review all answers</summary>${results.map(pair=>detail(...pair)).join('')}</details>`)
  }
  function handbook(){
    const selected=topics.find(t=>t.id===topic)||topics[0]
    const tabs=[['guide','Study guide'],['library','Sign library'],['sources','Official DDS links'],['about','About']]
    show(area('Handbook','Reference for Georgia drivers and newcomers to right-side traffic.')+
      '<div class="pills">'+tabs.map(([id,title])=>go('section:'+id,title,'',section===id?'primary':'ghost')).join('')+'</div>'+
      (section==='guide'?`<div class="reading"><div class="toc">${topics.map(t=>go('read:'+t.id,t.title,'',topic===t.id?'highlight':'')).join('')}</div>
        <article><span class="eyebrow">Georgia driving guide</span><h2>${selected.title}</h2>
          ${selected.notes.map(n=>'<p>'+n+'</p>').join('')}
          <div class="buttons">${go('topic:'+selected.id,'Practice this topic','ClipboardCheck','primary')}${link(selected.source)}</div>
        </article></div>`:
       section==='library'?`<div class="between librarysearch"><label>${icon('Search',19)}<input id="lookup" autocomplete="off" placeholder="Search signs and meanings" value="${esc(query)}"></label><span id="signcount"></span></div><div class="signs" id="library"></div>`:
       section==='sources'?'<div class="studygrid resources">'+sources.filter(s=>!s.section).map(s=>'<article><h3>'+link(s.id)+'</h3><p>'+s.description+'</p></article>').join('')+'</div>':
       `<article class="about"><h3>About DriveATL</h3><p>DriveATL is an independent Georgia permit study game. Its fictional streets teach rules and judgment. It cannot assess your real driving ability, give credit for supervised hours or guarantee an exam result.</p><p>The practice material uses the ${link('manual')} and ${link('practice')}. In-game driving distances, reaction windows, speeds chosen for practice and keyboard checks are training aids. Check the current official instructions for your license class.</p>
       <p>Driving code adapts <a href="https://github.com/pmndrs/racing-game" target="_blank" rel="noopener">pmndrs/racing-game</a>. Engine and road sounds adapt <a href="https://github.com/StarKnightt/ocean-drive" target="_blank" rel="noopener">Ocean Drive</a>. Original Atlanta-inspired scenery and signs are generated in your browser.</p>
       <h3>Licenses</h3>${notices.map(([title,n])=>'<details><summary>'+title+'</summary><pre>'+esc(n)+'</pre></details>').join('')}</article>`))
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
      case 'drive':return toDrive()
      case 'home':return home()
      case 'continue':series=data.pending;return question()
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
      case 'redo':return launch('redo')
      case 'read':topic=id;return handbook()
      case 'section':section=id;return handbook()
      case 'sign':{
        const q=byId.get(id)
        show(area(q.title,'',go('section:library','Sign library','BookOpen'),'Sign reference')+'<article class="signinfo">'+signArt(id)+'<div><p>'+q.explanation+'</p>'+link(q.source)+'<div class="buttons">'+go('single:'+id,'Test me','ClipboardCheck','primary')+'</div></div></article>')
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
    if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();action('next')}
  })
  return {home,handbook,action}
}
