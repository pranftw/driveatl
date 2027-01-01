// A plan view from the learner's approach. Each arm starts at the bottom
// and rotates with its lane markings, stop line and approaching vehicle.
const diagrams={
  'rr-four-tie':'four','rr-four-wave':'four','trip-four-corners-0':'four',
  'rr-three-first':'first','trip-three-cars-0':'first','rr-three-tie':'three',
  'rr-tie':'right','trip-three-cars-1':'right','trip-three-cars-2':'right',
  'rr-arrival':'left','rr-opposite-left':'turn','trip-side-street-1':'two'
}
const positions={
  four:[0,-90,90,180],first:[0,-90,180],three:[0,-90,90],
  right:[0,-90],left:[0,90],turn:[0,180],two:[0,180]
}
const descriptions={
  four:'Cars approach from all four directions.',
  first:'Cars approach from opposite you and from your right.',
  three:'Cars approach from your left and right.',
  right:'A car approaches from your right.',
  left:'A car approaches from your left.',
  turn:'Your left turn crosses an oncoming car’s path.',
  two:'Your left turn crosses an oncoming car’s path. Cross traffic has no stop signs.'
}
export function priorityArt(id){
  const view=diagrams[id]
  if(!view)return ''
  const orange='#ffa46c',white='#e2e9ed'
  const arm=angle=>{
    const stop=view!=='two'||Math.abs(angle)!==90
    const paint=angle?white:orange
    return `<g transform="rotate(${angle} 74 74)">
      <path stroke="#d5aa63" stroke-width="2" d="M74 148V101"/>
      ${stop?`<path d="M76 102H95" stroke="${white}" stroke-width="3"/>
        <path d="M101 97h5l4 4v5l-4 4h-5l-4-4v-5z" fill="#cf5146" stroke="#fff" stroke-width="1.4"/>`:''}
      ${positions[view].includes(angle)?`<g transform="translate(78 109)">
        <rect width="16" height="31" rx="5" fill="${paint}" stroke="#20282a" stroke-width="1.3"/>
        <path fill="#334448" d="M2 11V8Q8 5 14 8V11ZM2 22H14V25Q8 27 2 25Z"/>
        <path d="M2 3H5M11 3H14" stroke="white" stroke-width="2"/>
        <path d="M2 28H5M11 28H14" stroke="#e05245" stroke-width="2"/>
      </g>`:''}
      </g>`
  }
  const paths=view==='turn'||view==='two'?`
    <path d="M62 51V91m-6-6 6 6 6-6" stroke="${white}" stroke-width="4" fill="none"/>
    <path d="M86 96V75Q86 62 73 62H43m7-7-7 7 7 7" stroke="${orange}" stroke-width="4" fill="none"/>`:''
  return `<div class="art" role="img" aria-label="You are the orange car below. ${descriptions[view]}">
    <svg viewBox="0 0 148 148" aria-hidden="true" stroke-linejoin="round">
      <rect width="148" height="148" rx="12" fill="#2d3b39"/>
      <path fill="#535c60" d="M52 0H96V40Q96 52 108 52H148V96H108Q96 96 96 108V148H52V108Q52 96 40 96H0V52H40Q52 52 52 40Z"/>
      ${[0,-90,90,180].map(arm).join('')}${paths}
    </svg></div>`
}
