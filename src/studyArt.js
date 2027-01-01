// The buildings approximate the Atlanta skyline. The roadway is illustrative.
const tower = (x,y,w,bottom,stripes=0) => `<rect x="${x}" y="${y}" width="${w}" height="${bottom-y}"/>`+
  Array.from({length:stripes},(_,i)=>`<rect fill="var(--paper)" opacity=".38" x="${x+4+(w-9)*i/(stripes-1)}" y="${y+4}" width="1" height="${bottom-y-4}"/>`).join('')

export const atlanta = `<svg class="atlanta" viewBox="0 0 640 226" role="img" aria-label="An illustrated highway leading to the Atlanta skyline at sunset" fill="var(--ink)">
  <circle cx="434" cy="106" r="87" fill="#ff671a"/>
  <g fill="var(--wash)">
    ${[[0,139,42],[30,121,16],[64,115,42],[129,132,57],[196,102,33],[232,81,40],[268,112,43],[332,79,43],[381,102,42],[487,114,58],[542,78,22],[551,132,71],[600,114,32]].map(a=>tower(...a,165)).join('')}
    <path d="M95 115v-12h6V93h18v10h7v55H95zM348 79l10-20 12 20Z"/>
  </g>
  <g fill="var(--text)">
    ${[[45,143,52],[172,136,60],[212,116,43],[286,91,25],[341,125,46],[424,130,54],[508,113,25],[565,135,24]].map(a=>tower(...a,165)).join('')}
    <path d="M216 117v-17h34v17ZM351 128V95l16-16 15 16v33Z"/>
  </g>
  <path d="M308 85V57h9V44h5V31l9-20 9 20v13h5v13h9v28Z"/>
  <path d="M331 23V2" stroke="var(--ink)" stroke-width="2"/>
  ${tower(308,62,46,166,7)}
  <path d="M396 153V91h4v-9h30v9h4v62Z"/>
  ${Array.from({length:13},(_,i)=>`<path d="M398 ${94+4*i}h32" stroke="#888"/>`).join('')}
  <path d="M444 122V63l26-23 26 23v59Zm13-56h26l-13-13Z" fill-rule="evenodd"/>
  ${tower(444,73,52,164,9)}
  <path d="M574 151v-42h4v-6h37v6h3v42Z"/>
  ${tower(573,111,46,162,6)}
  <path fill="#818891" d="M12 150l55-18 106-13 52 31-39-3-88 17Z"/>
  <path fill="var(--paper)" d="m12 150 55-18 32 29 42-29 45 15-87 13-35-16Z"/>
  <path d="M0 154h26l38-10 34 16 42-30 77 23h40v-26h51v24h41v-33h35v17h44v-4h53v-15h25v26h22v-17h19v21h48v-9h45v29H0Z"/>
  <g fill="var(--paper)" opacity=".44"><path d="M261 132h42v2h-42zm0 7h42v2h-42zm0 7h42v2h-42zm93-23h24v2h-24zm0 7h24v2h-24z"/></g>
  <path d="M0 166H640L522 226H65Z" fill="var(--hairline)"/>
  <path d="M260 163H379L601 226H39Z"/>
  <path d="M263 163 62 226H51l210-63ZM377 163 588 226h-10l-203-63Z" fill="var(--paper)"/>
  <path d="M317 163h5l7 63h-21Z" fill="#ff671a"/>
  ${[-1,1].map(side=>`<g transform="translate(320 163) scale(${side} 1)" fill="var(--paper)">
    <path d="M28 2h2l5 3h-2ZM40 9h3l10 5h-4Zm22 12h5l17 9h-6Zm38 22h7l36 19h-10Z"/>
  </g>`).join('')}
  <g stroke="var(--text)" fill="none"><path stroke-width="5" d="M48 168V82h212"/><path stroke-width="2" d="M44 168V73h216v10M51 74l10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8"/></g>
  <rect x="99" y="52" width="148" height="56" rx="4" fill="#126447"/>
  <rect x="102" y="55" width="142" height="50" rx="2" fill="none" stroke="#fff"/>
  <g fill="white"><text x="114" y="88" font-size="25" font-family="Geist,Arial,sans-serif" font-weight="650" letter-spacing="-.7">Atlanta</text>
  <path d="M214 94V76l-6 7-3-3 11-13 11 13-3 3-6-7v18Z"/></g>
</svg>`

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
  ${topCar(394,39,'#eee',-90)}${topCar(225,98,'#ff671a',90)}
</svg>`
export const bay=`<svg viewBox="0 0 624 160" role="img" aria-label="A 22 by 10 foot parallel parking bay with a car centered along the curb.">
  <path d="M0 0h624v160H0z" fill="var(--wash)"/>
  <path d="M0 54h624v106H0z" fill="#555"/>
  <g stroke="var(--ink)" stroke-width="1.6" fill="none"><path d="M202 15v20m220-20v20M202 25h70m80 0h70"/></g>
  <text x="312" y="33" fill="var(--ink)" text-anchor="middle" font-family="Geist,Arial" font-size="24" font-weight="650">22 ft</text>
  <path d="M202 54v100h220V54" stroke="#fff" stroke-width="3" fill="none"/>
  <g fill="#ff671a"><rect x="186" y="54" width="16" height="16"/><rect x="186" y="138" width="16" height="16"/><rect x="422" y="54" width="16" height="16"/><rect x="422" y="138" width="16" height="16"/></g>
  <path d="M467 60v93m-8-93h16m-16 93h16" fill="none" stroke="#fff" stroke-width="2"/>
  <text x="488" y="114" fill="#fff" font-family="Geist,Arial" font-size="24" font-weight="650">10 ft</text>
  <g transform="translate(312 96) scale(2.05)">${topCar(0,0,'#ff671a',-90)}</g>
</svg>`
