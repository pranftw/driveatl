import {icon} from './icons.js'
import {signSVG} from './signs.js'

// These describe observations, not a prescribed order of departure. Keep the
// three indexes in sync with stopOrder, simultaneousStop and yieldGap.
export const situations=[
 ['tie','Two drivers',['You tie with the car on the right','The car on the left stops first','You stop first']],
 ['four','Four-way tie',['The driver on the right moves first','The driver on the left moves first','The oncoming driver moves first']],
 ['gaps','At a yield sign',['Traffic from the right','An empty crossing','A second car from the other side']]
]
export const caseIds=situations.flatMap(([id,,names])=>names.map((_,variant)=>id+'-'+variant))
export const cleanCases=saved=>caseIds.filter(id=>saved.cases[id]).length
export function practiceMenu(saved,btn){
 const completed=cleanCases(saved)
 return `<div class="subheading"><h3>Pick a situation</h3><span>${icon('CircleCheck',18)}${completed} / ${caseIds.length}</span></div>
 <div class="situations">${situations.map(([id,heading,names])=>`
   <section>
    <h4>${signSVG(id==='gaps'?'yield':'stop')}${heading}</h4>
    ${names.map((name,i)=>{
       const tag=id+'-'+i
       const won=!!saved.cases[tag]
       return `<div class="case"><span>${name}</span><button data-action="case-${tag}" aria-label="${heading}. ${name}${won?'. Completed':''}">${icon(won?'CircleCheck':'ChevronRight',18)}</button></div>`
    }).join('')}
   </section>`).join('')}</div>
   <p>When all four drivers stop together, everyone has someone on the right. Watch who starts moving, let them clear and check again before you go.</p>
   <div class="setting"><span>Practice without knowing who moves first</span>${btn('shuffle-case','Random situation','Shuffle','primary')}</div>
   <div class="setting"><span>More right-of-way decisions</span>${btn('priority-study','Practice right-of-way questions','BookOpen')}</div>
   <div class="buttons">${btn('lessons','All drives','List')}</div>`
}
