// Peachtree looking south. Keep the center spire and the vanishing point
// clear of both the title and the action at the right of the card.
export function skyline(){
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const blocks=repeat(27,i=>'M'+(22+i*15)+' 123v-'+(15+i*31%39)+'h'+(9+i%5*3)+'V123Z')
 // Small irregular branches stay legible on a phone without a bitmap.
 const leaves=(x,y,w,h)=>repeat(72,i=>{
   const a=i*Math.PI/36
   const r=.91+.09*Math.sin(5*a+x)+.098*Math.sin(11*a)+.075*Math.cos(23*a+y)
   return (i?'L':'M')+Math.round(x+w*r*Math.cos(a))+' '+Math.round(y+h*r*Math.sin(a))
 })+'Z'
 const trees=[[70,147,1.74],[116,135,1.05],[140,131,.93],[163,128,.56],[175,125,.43],[186,124,.31],
   [235,123,.26],[245,125,.46],[262,128,.76],[288,133,.77],[322,139,1.17],[390,154,1.75]]
 const canopy=trees.map(([x,y,s],i)=>'<use href="#ptTree" transform="translate('+x+' '+y+') scale('+(i%2?-s:s)+' '+(i%3?s:s*.86)+')" opacity="'+(s<.8?.84:1)+'"/>').join('')
 return `<svg class="skyline" viewBox="0 0 400 159" aria-hidden="true">
 <defs>
  <linearGradient id="ptSky" x2="0" y2="1">
   <stop stop-color="#333e48"/><stop offset=".35" stop-color="#7592a0"/>
   <stop offset=".74" stop-color="#f6d2a6"/>
  </linearGradient>
  <radialGradient id="ptGlow">
   <stop stop-color="#fff2c8"/><stop offset=".48" stop-color="#ffad75" stop-opacity=".84"/><stop offset="1" stop-color="#ffc49a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="ptHaze" x2="0" y2="1">
   <stop stop-color="#fcddbd" stop-opacity="0"/><stop offset=".9" stop-color="#edd1b3" stop-opacity=".96"/>
  </linearGradient>
  <linearGradient id="ptGlass">
   <stop stop-color="#3d5661"/><stop offset=".22" stop-color="#c6ccbc"/><stop offset=".4" stop-color="#859da1"/><stop offset="1" stop-color="#455f70"/>
  </linearGradient>
  <linearGradient id="ptLeaf" x2=".5" y2="1">
   <stop stop-color="#a8af72"/><stop offset=".4" stop-color="#557257"/><stop offset="1" stop-color="#223e3e"/>
  </linearGradient>
  <linearGradient id="ptRoad" x2="0" y2="1">
   <stop stop-color="#a3a19b"/><stop offset=".51" stop-color="#56616b"/><stop offset="1" stop-color="#34404a"/>
  </linearGradient>
  <pattern id="ptFloors" width="4" height="4" patternUnits="userSpaceOnUse">
   <path d="M0 1h4" stroke="#263f4f" opacity=".58"/><path d="M0 3h3" stroke="#ffedca" opacity=".32"/>
  </pattern>
  <g id="ptTree">
   <path d="M-1 1l.3-15-9-10 9 7 2-16 1 17 9-9-10 12L1 1Z" fill="#364043"/>
   <path fill="url(#ptLeaf)" d="${leaves(-6,-30,14,10)+leaves(3,-36,15,15)+leaves(9,-26,9,8)}"/>
   <path fill="url(#ptLeaf)" d="${leaves(-9,-34,10,9)+leaves(-1,-42,9,8)+leaves(8,-33,8,7)}"/>
  </g>
 </defs>
 <path fill="url(#ptSky)" d="M0 0h400v159H0z"/>
 <ellipse fill="url(#ptGlow)" cx="158" cy="78" rx="151" ry="72"/>
 <circle fill="#fff0c8" cx="157" cy="75" r="26"/>
 <path fill="#ffe2be" opacity=".39" d="M66 65l33-6 21 1 13-2 23 4 28 2ZM235 47l22-4 9-4h21l7 3 50 5ZM313 62l33-5 28 3 26-2v4Z"/>
 <path fill="#929c9a" d="${blocks}"/>
 <path fill="#758891" d="M89 123V71h9V60h13v63m8 0V78l24-12v57m5 0V89h14v34m61 0V70h15v53m32 0V73h21v50m5 0V58l18-8v73m9 0V71h14v52"/>
 <path fill="url(#ptFloors)" d="M119 79l24-12v56h-24zm151-5h21v49h-21zm26-15 18-8v73h-18z"/>
 <path fill="url(#ptGlass)" d="M161 122V63q10-4 20 0v59z"/>
 <path fill="url(#ptFloors)" d="M161 122V63h20v59z"/>
 <path fill="#405668" d="M162 62v-4h4v-2h10v2h4v4zM235 123V60l14-19 14 19v63z"/>
 <path fill="#879fa6" d="M235 60l14-19-4 19v63h-10z"/>
 <path fill="#b7c2be" d="M245 60l4-19 5 19z"/>
 <path fill="url(#ptFloors)" d="M235 61h28v62h-28z"/>
 <path fill="#734f46" d="M193 123V51h5v-8h3v-7h20v7h3v8h5v72z"/>
 <path fill="#da9463" d="M193 51h5v-8h3v-7h10v87h-18z"/>
 <path fill="#405561" d="${repeat(8,i=>'M'+(195+i*4)+' 55h2v67h-2z')}M200 45h22v5h-22z"/>
 <path fill="url(#ptFloors)" d="M193 55h36v68h-36z"/>
 <path stroke="#ffbd76" stroke-width="1.6" fill="none" d="M201 36l10-18 10 18zm10-25v25m-10 0 14-10m6 10-14-10m-3 5h14M201 40h20"/>
 <path fill="url(#ptHaze)" d="M0 71h400v53H0Z"/>
 <path fill="#755749" d="M0 74l111 15 20 9 43 5v27L0 159ZM400 80l-73 10-28 8-47 7v28l148 25Z"/>
 <path fill="#40525a" d="M69 90l96 19v6l-96-12zm0 24 96 5v12l-96 12zm202-7 129-18v12l-129 13zm0 12 129-10v38l-129-17z"/>
 <path fill="#dfc498" d="M38 76l77 14 16 7 43 6-42-4-16-6zm223 29 51-10 88-12v3z"/>
 <path fill="#e6b084" d="M78 111l44 1-5 3-44 1zm50 2 27 2-2 2-27-1zm159 2 35-2 4 3-36 1z"/>
 <path fill="#b3a794" d="M0 151l205-30 195 25v13H0z"/>
 ${canopy}
 <path fill="none" stroke="#36494a" stroke-width="2" d="M105 137V74l13-6h13m165 67V86l-11-4h-10m-133 50V99l9-3h8m111 34v-26l-7-3h-6"/>
 <path stroke="#ffd29a" stroke-width="2" d="M120 69h11M275 83h10M153 97h7M257 102h5"/>
 <path fill="url(#ptRoad)" d="M18 159l185-38h17l171 38Z"/>
 <path fill="#e9ede8" opacity=".88" d="M39 159l164-38-154 38zm315 0-135-38 144 38z"/>
 <path fill="#f6b760" d="M139 159l70-38-62 38zm13 0 58-38-51 38z"/>
 <path fill="#f4ead9" d="M267 159l-20-13h-5l16 13zm-27-18-9-6h-3l8 6zm-14-10-5-4h-1l4 4z"/>
 </svg>`
}

export function maneuver(m){
 const path=({turnabout:'M43 49Q43 14 15 19Q28 22 38 14Q14 19 14 47',parallel:'M20 5V16Q20 21 31 24T42 34V48',back:'M30 4V45',reverse:'M14 5Q11 33 48 33'})[m.id]
 return `<svg class="maneuver" viewBox="0 0 60 54" aria-hidden="true"><path stroke="#9b9da2" d="M2 0V54M58 0V54" stroke-width="2" stroke-dasharray="7 4"/>
 <path d="${path}" stroke="#fb660a" stroke-width="4" fill="none"/>
 <path d="${path}" stroke="#15181b" stroke-width="10" stroke-dasharray="12 200" fill="none"/></svg>`
}
