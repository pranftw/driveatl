// Small vector scenes for drive selection. The skyline and roadside details
// share a horizon so the compositions can extend to the edge of any sheet.
export function skyline(){
 let towers='',trees=''
 const tower=(x,w,h,c,face,cap='')=>{
   const y=133-h
   let glass=''
   for(let j=y+5;j<131;j+=6)glass+='<path d="M'+(x+2)+' '+j+'h'+(w-4)+'" stroke="#fff" opacity=".29" stroke-width="2"/>'
   towers+='<g fill="'+c+'">'+cap+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>'+glass+'<path fill="'+face+'" d="M'+x+' '+y+'h'+w*.32+'v'+h+'H'+x+'Z"/></g>'
 }
 for(let i=0;i<27;i++)tower(53+i*14,9+i%4*3,13+i*11%39,'#a3b4ba','#becbcc')
 tower(136,21,61,'#819399','#afbdc0')
 tower(163,22,84,'#6c858d','#94aaa9','<path d="m163 49 4-14 3 8h10l3-8 2 14z"/>')
 tower(189,19,45,'#42555c','#748389')
 tower(203,29,73,'#344e58','#69808a','<path d="M203 60 213 41h12l7 19Z"/><path fill="#d4ebed" d="m212 49 9-13 3 13Z"/>')
 tower(257,27,96,'#825548','#c18767','<path d="M256 38h29l-4-11h-4l-6.5-21-7.5 21h-3z"/><path fill="#edb67d" d="m271 5-2 24h-7z"/><path d="m262 28 9-23 7 23m-12-5h11m-12-5h10m-11 10h15M271 2v24" fill="none" stroke="#a0714d"/>')
 tower(281,17,52,'#2c4149','#66767b')
 tower(310,24,64,'#476976','#7897a1','<path d="M310 70V60l24-12v22z"/>')
 tower(338,19,40,'#263f4c','#56727a')
 tower(370,16,50,'#526674','#7c919b')
 for(let i=0;i<52;i++){
   const x=i*8,r=7+13*(.5+.5*Math.sin(i*7.8)),y=136-Math.abs(x-208)*.11-5*Math.sin(i*.4)
   trees+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+['#476652','#304635','#638052','#8da268'][i%4]+'"/>'
 }
 return `<svg class="skyline" aria-hidden="true" viewBox="0 0 400 159" preserveAspectRatio="xMidYMax slice"><path fill="#d5e9f4" d="M0 0h400v159H0z"/><circle fill="#ffa858" cx="107" cy="80" r="42"/><path fill="white" opacity=".85" d="M0 62h39q15-20 30-4h28l22 9H0Zm290-31h27q13-15 26-3h27l22 6H273Z"/>${towers}${trees}
 <path fill="#203930" d="M0 113q90 12 203 19 112-4 197-24v51H0Z"/>
 <path fill="#adb2ab" d="m0 159 209-30 191 30"/><path fill="#3a4248" d="m29 159 180-30 160 30"/>
 <path fill="#ffb642" d="m146 159 61-29-50 29zm-16 0 76-29-69 29z"/>
 <path fill="#fff" d="m259 159-15-8h-6l10 8zm-27-13-8-5h-3l7 5zm75 13-95-29 103 29z"/>
 <path stroke="#233432" stroke-width="3" d="M78 143V76h34m221 59V81h-27M132 135V97h25m133 37v-32h-17" fill="none"/>
 <path stroke="#233432" d="M2 53q91 48 130 53l77 21M400 73q-69 30-111 34l-79 22" fill="none"/>
 <path fill="#f4bb4e" d="M104 76h10l-3 4h-10zm201 5h9l2 4h-10zm-153 16h6l-2 3h-6zm121 5h6l2 3h-6z"/><path fill="#23684b" stroke="#fff" d="M320 95h80v21h-80z"/><text x="360" y="110" text-anchor="middle" fill="white" font-family="Geist,Arial" font-size="12" font-weight="600">Peachtree St</text></svg>`
}

export function maneuver(m){
 const path=({turnabout:'M43 49Q43 14 15 19Q28 22 38 14Q14 19 14 47',parallel:'M20 5V16Q20 21 31 24T42 34V48',back:'M30 4V45',reverse:'M14 5Q11 33 48 33'})[m.id]
 return `<svg class="maneuver" viewBox="0 0 60 54" aria-hidden="true"><path stroke="#9b9da2" d="M2 0V54M58 0V54" stroke-width="2" stroke-dasharray="7 4"/>
 <path d="${path}" stroke="#fb660a" stroke-width="4" fill="none"/>
 <path d="${path}" stroke="#15181b" stroke-width="10" stroke-dasharray="12 200" fill="none"/></svg>`
}
