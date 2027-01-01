// Draw the scale once per range and viewport. Live telemetry only rotates the
// needle and changes the length of the stroke. No bitmap resampling on zoom.
const start=132.12, sweep=275.76
const polar=(angle,r)=>{
 const a=angle*Math.PI/180
 return [(200+r*Math.cos(a)).toFixed(2),(200+r*Math.sin(a)).toFixed(2)]
}
const arc='M'+polar(start,183)+'A183 183 0 1 1 '+polar(start+sweep,183)
const mark=(a,r1,r2)=>'M'+polar(a,r1)+'L'+polar(a,r2)
const scales=new WeakMap()
export function gauge(ring,value,limit){
 const scale=limit>30?80:limit<10?10:40
 const small=ring.clientWidth<140
 const key=scale+'/'+limit+'/'+small
 const angle=f=>start+sweep*f
 if(scales.get(ring)!==key){
   const ticks=scale===10?40:80
   let major='',minor='',numbers=''
   for(let i=0;i<=ticks;i+=small?2:1){
     const a=angle(i/ticks)
     if(i%(ticks/8)===0)major+=mark(a,149,176)
     else minor+=mark(a,162,176)
     if(i%(ticks/4)===0&&!small&&scale>10){
       const [x,y]=polar(a,126)
       numbers+='<text x="'+x+'" y="'+y+'">'+i/ticks*scale+'</text>'
     }
   }
   ring.innerHTML=`
     <g fill="none" stroke-width="9">
       <path stroke="#555962" d="${arc}"/>
       <path class="sweep" stroke="currentColor" pathLength="1" d="${arc}"/>
     </g>
     <path stroke="#a4aab0" stroke-width="2.3" d="${minor}"/>
     <path stroke="white" stroke-width="4" d="${major}"/>
     <g fill="#ececee" font-size="21" font-weight="550" text-anchor="middle" dominant-baseline="central">${numbers}</g>
     ${scale>10?'<path stroke="#ff6842" stroke-width="7" d="'+mark(angle(limit/scale),156,190)+'"/>':''}
     <path class="needle" stroke="currentColor" stroke-width="9" d="M337 200h54"/>`
   scales.set(ring,key)
 }
 const progress=Math.min(value/scale,1)
 ring.style.color=value>limit?'#ff6042':'#ffae72'
 ring.querySelector('.sweep').setAttribute('stroke-dasharray',progress+' 1')
 ring.querySelector('.needle').setAttribute('transform','rotate('+angle(progress)+' 200 200)')
}
