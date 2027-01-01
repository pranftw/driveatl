// A single sunset drawing for the page and the downloadable scorecard.
// These are illustrative views of the Atlanta skyline and Downtown Connector.
const dusk = '#475158', steel = '#68757b', clear = '#aab5b8', light = '#e3e5df', peach = '#ffa46c'
const rect = (x,y,w,h) => 'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z'
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
const towers = (coords,y) => coords.map(([x,top,w])=>rect(x,top,w,y-top)).join('')
const skyline = [
  [peach,'M327 111a91 91 0 0 1 182 0Z'],
  ['#f59059','M327 108H509A91 91 0 0 1 490 163H346A91 91 0 0 1 327 108Z'],
  ['#1d2023','M373 68h39l-15 2h-70l-7-2h23l17-3ZM478 82h74l-8-3h-17l-8-4h-25l-13 4h-16l-6 3Z'],
  ['#323a40','M0 174v-43l26-6 35 8 43-6 12 4 52-10 14 6 29-8 41 6 170 5 124-21 13 5 35-3 18 7 28-4v60Z'],
  [dusk,towers([[6,142,30],[41,119,16],[67,120,26],[98,110,34],[139,133,48],[172,116,46],[229,100,28],[274,96,42],[337,92,42],[381,111,38],[435,108,42],[488,100,36],[552,80,20],[606,121,25]],176)],
  [dusk,'M95 119v-14h6v-7h24v7h9v14ZM344 99l15-24 14 24ZM535 142V88h15v54Z'],
  [steel,towers([[105,137,44],[163,146,64],[239,127,46],[290,120,42],[350,135,48],[492,123,38],[566,131,46]],174)],
  [steel,'M200 150V105h9V91h24v14h6v45ZM357 149v-41l14-17 16 17v41Z'],
  [clear,'M266 105V74h3V66h15v8h4v31ZM514 135V104h5V97h20v7h6v31Z'],
  // Bank of America Plaza, crown and antenna.
  [light,'M302 159V62h8V49h5V36l10-19 10 19v13h5v13h8v97Z'+rect(324,5,2,22)],
  [peach,'M318 38l7-15 7 15v10h-14Z'],
  [steel,repeat(7,i=>rect(306+i*6,67,2,85))+rect(313,53,24,3)+rect(313,58,24,2)],
  [dusk,rect(302,65,4,79)+rect(304,60,5,4)],
  [clear,rect(346,66,3,88)],
  // A stepped tower and a gabled tower with an open crown.
  [clear,'M386 159V94h4v-8h29v8h5v65Z'],
  [dusk,repeat(13,i=>rect(389,98+4*i,32,1.5))],
  [light,'M444 156V69l25-23 25 23v87Z'],
  ['#f59059','M456 70h26l-13-13Z'],
  [steel,repeat(8,i=>rect(447+i*6,78,2.5,69))],
  [clear,rect(444,78,4,67)],
  [clear,'M571 165v-52h6v-6h33v6h5v52Z'],
  [steel,repeat(6,i=>rect(574+i*7,116,2,47))],
  // The folded roof of Mercedes-Benz Stadium.
  [clear,'M9 156l58-20 106-13 52 31-39-3-88 17Z'],
  [steel,'M12 154l55-18 32 29 42-29 45 15-87 13-35-16Z'],
  [light,'M66 136l34 28 41-28-45 10Z'],
  ['#394249','M0 157h26l38-9 34 16 42-30 77 23h40v-25h42v24h43v-33h36v17h47v-4h52v-15h33v25h19v-17h19v21h40v-8h52v34H0Z'],
  [steel,rect(257,132,42,3)+rect(342,123,36,3)+rect(477,121,33,3)+rect(529,129,19,3)],
  ['#d3b195',repeat(4,i=>rect(262+8*i,141,3,2)+rect(347+i*7,131,3,2)+rect(484+6*i,129,3,2))+repeat(2,i=>rect(534+i*6,138,3,2)+rect(605+i*8,149,3,2))],
  ['#30383d','M0 176H640L597 192H41Z'],
  [steel,'M275 171h90l235 89H40Z'],
  ['#3e474d','M278 172h84l228 88H50Z'],
  [light,'M281 172L74 260H68l211-88ZM360 172l212 88h-6l-208-88Z'],
  [peach,'M318 172h4l7 88h-18Z'],
  [light,[-1,1].map(side=>[[4,7],[12,17],[24,34],[48,72]].map(([a,b])=>{
    const p=(dy,s)=>[320+side*(19+dy*s),172+dy].join(' ')
    return 'M'+p(a,1.08)+'L'+p(a,1.21)+'L'+p(b,1.21)+'L'+p(b,1.08)+'Z'
  }).join('')).join('')],
  [clear,'M49 179h210l-8 4H49ZM591 179H381l8 4h202Z'],
  [steel,'M216 173v-47h18v2h-16v45ZM424 173v-47h-18v2h16v45ZM484 173v-62h-20v2h17v60Z'],
  [peach,rect(226,128,8,2)+rect(406,128,8,2)+rect(464,113,8,2)]
]
const sign = `<g stroke="#8d989d" fill="none">
    <path stroke-width="5" d="M48 175V88h207"/>
    <path stroke-width="2" d="M44 175V79h211v10M51 80l10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8"/>
  </g>
  <rect x="98" y="57" width="148" height="56" rx="4" fill="#17684e"/>
  <rect x="101" y="60" width="142" height="50" rx="2" fill="none" stroke="#f1f2f1"/>
  <g fill="#f1f2f1"><text x="113" y="93" font-size="25" font-family="Geist" font-weight="650">Atlanta</text>
  <path d="M213 99V81l-6 7-3-3 11-13 11 13-3 3-6-7v18Z"/></g>`
export const atlanta = `<svg class="atlanta" viewBox="0 0 640 260" role="img" aria-label="The Downtown Connector and the Atlanta skyline at sunset">
  ${skyline.map(([color,d])=>'<path d="'+d+'" fill="'+color+'"/>').join('')}
  ${sign}
</svg>`

// Crop to the central towers on the smaller social artwork. The exported
// image stays synchronous so a scorecard can be saved immediately after play.
export function paintSkyline(c,x,y,w,h){
  c.save()
  c.beginPath()
  c.rect(x,y,w,h)
  c.clip()
  c.translate(x+w/2,y)
  c.scale(h/260,h/260)
  c.translate(-320,0)
  for(const [color,d] of skyline){
    c.fillStyle=color
    c.fill(new Path2D(d))
  }
  c.restore()
}

// Distances in these diagrams are explanatory. Only marked dimensions carry scale.
function topCar(x,y,ink,rot=0){
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="-15" y="-32" width="30" height="64" rx="7" fill="${ink}"/>
    <path d="M-13-9l2-8q11-4 22 0l2 8Zm0 25h26l-2 6q-11 4-22 0Z" fill="#252525"/>
    <path d="M-14-7h2v21h-2Zm26 0h2v21h-2Z" fill="#252525"/>
    <path d="M-12-28h7m10 0h7" stroke="white" stroke-width="2"/>
    <path d="M-12 28h7m10 0h7" stroke="#db3621" stroke-width="2"/>
    <path d="M-18-6h5m26 0h5" stroke="${ink}" stroke-width="3"/>
  </g>`
}
export const lanes=`<svg viewBox="0 0 624 136" role="img" aria-label="A two-way street. Each car travels on the right of the yellow center lines.">
  <path d="M0 0h624v136H0z" fill="var(--wash)"/>
  <path d="M0 8h624v120H0z" fill="#505050"/>
  <path d="M0 65h624M0 71h624" stroke="#ffd058" stroke-width="3"/>
  <path d="M0 14h624M0 122h624" stroke="white" stroke-width="2"/>
  <path d="M93 98h59m-9-9 10 9-10 9M529 39h-59m9-9-10 9 10 9" stroke="#fff" stroke-width="4" fill="none"/>
  ${topCar(394,39,'#eee',-90)}${topCar(225,98,'#ffa46c',90)}
</svg>`
export const bay=`<svg viewBox="0 0 624 160" role="img" aria-label="A 22 by 10 foot parallel parking bay with a car centered along the curb.">
  <path d="M0 0h624v160H0z" fill="var(--wash)"/>
  <path d="M0 54h624v106H0z" fill="#555"/>
  <g stroke="var(--ink)" stroke-width="1.6" fill="none"><path d="M202 15v20m220-20v20M202 25h70m80 0h70"/></g>
  <text x="312" y="33" fill="var(--ink)" text-anchor="middle" font-family="Geist" font-size="24" font-weight="650">22 ft</text>
  <path d="M202 54v100h220V54" stroke="#fff" stroke-width="3" fill="none"/>
  <g fill="#ffa46c"><rect x="186" y="54" width="16" height="16"/><rect x="186" y="138" width="16" height="16"/><rect x="422" y="54" width="16" height="16"/><rect x="422" y="138" width="16" height="16"/></g>
  <path d="M467 60v93m-8-93h16m-16 93h16" fill="none" stroke="#fff" stroke-width="2"/>
  <text x="488" y="114" fill="#fff" font-family="Geist" font-size="24" font-weight="650">10 ft</text>
  <g transform="translate(312 96) scale(2.05)">${topCar(0,0,'#ffa46c',-90)}</g>
</svg>`
