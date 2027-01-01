// Adapted from US Census Bureau TIGER/Line 2025, Fulton County roads (13121).
// Local metres from 33.781 N, 84.384 W. Positive distance runs south and
// lateral displacement runs west. Average the divided carriageways, then fit
// a smooth, shared axis. The training lane, signals and timing are invented.
import {drive} from './vehicle.js'
import {warn,checkSpeed,praise,collide} from './lessons.js'
export const midtown={
 id:'midtown',midtown:true,x:0,z:0,title:'Peachtree Street',
 steps:['Pass 14th Street','Follow the bend to 10th','Reach the Fox Theatre'],
 note:'Follow Peachtree Street south toward Ponce de Leon Avenue. Scan each light separately, leave room to brake and keep right through the curves. Street geometry follows Census road data. Signals, lanes and scenery are simplified for practice.'
}
const axis=[[-930,19],[-822,-16],[-746,-42],[-619,-84],[-550,-94],[-494,-96],[-415,-94],[-383,-91],[-367,-88],[-350,-82],[-337,-75],[-275,-26],[-248,-17],[-225,-12],[-146,-3.6],[-78,.8],[23,8.5],[163,19.6],[274,28.3],[338,33.3],[404,38.6],[537,49.2],[675,60],[812,71.7],[972,84.5],[1077,92.3],[1241,105.7]]
export const junctions=[
 [-619,'14th St'],[-494,'13th St'],[-367,'12th St'],[-245,'11th St'],[-78,'10th St'],
 [23,'Peachtree Pl'],[163,'8th St'],[274,'7th St'],[404,'6th St'],[537,'5th St'],
 [675,'4th St'],[812,'3rd St'],[972,'Ponce de Leon Ave'],[1077,'North Ave']
]
export const first=-734,finish=1002
const slope=(a,b)=>(b[1]-a[1])/(b[0]-a[0])
export function center(d){
 let i=1
 while(i<axis.length-1&&axis[i][0]<d)i++
 const a=axis[i-1],b=axis[i],delta=b[0]-a[0],t=(d-a[0])/delta
 const s0=slope(axis[Math.max(0,i-2)],b),s1=slope(a,axis[Math.min(axis.length-1,i+1)])
 return a[1]+(b[1]-a[1])*t*t*(3-2*t)+delta*t*(1-t)*((1-t)*s0-t*s1)
}
export const heading=d=>Math.atan((center(d+1)-center(d-1))/2)
export function place(d,x=0){
 const h=heading(d)
 return {x:center(d)+x*Math.cos(h),z:-d+x*Math.sin(h),h}
}
export function lightAt(index,t,variant=0){
 const phase=(t+index*9+variant*6+5)%24
 return phase<13?2:phase<16?1:0
}
export function initMidtown(s,variant){
 s.route={d:first,offset:2.25,phase:variant,next:0}
 Object.assign(s.car,place(first,2.25))
 s.traffic=[0x386897,0xa33b22,0xc7cdd6].map((color,i)=>{
   const d=first+56+i*165
   return {...place(d,-2.25),d,v:7,color,h:heading(d)+Math.PI,spin:0}
 })
 s.status='South to Ponce de Leon Ave'
 s.limit=25
 s.distance=junctions[0][0]-first-11.41
}
function traffic(s,dt){
 for(const t of s.traffic){
   if(t.d<s.route.d-65)t.d+=495
   let j=junctions.length-1;while(j>=0&&junctions[j][0]+11.5>t.d)j--
   const gap=j===-1?Infinity:t.d-junctions[j][0]-11.5
   const signal=lightAt(j,s.time,s.route.phase)
   const wait=signal===0||signal===1&&gap>t.v*t.v/9
   let room=wait?gap:Infinity
   for(const ahead of s.traffic){
     if(ahead.d<t.d)room=Math.min(room,Math.max(0,t.d-ahead.d-6))
   }
   const desired=Math.min(8,Math.sqrt(7*room))
   t.brake=desired<t.v||desired<1
   t.v=Math.min(desired,t.v+dt*2)
   const moved=Math.min(room,t.v*dt)
   t.d-=moved*Math.cos(heading(t.d))
   Object.assign(t,place(t.d,-2.25))
   t.h+=Math.PI
   t.spin-=moved/.34
 }
}
export function updateMidtown(s,k,dt,assist){
 const {car:c,route:r}=s
 s.time+=dt
 const before=heading(r.d)
 drive(c,k,dt,false)
 const rel=c.h-before
 r.d+=c.speed*dt*Math.cos(rel)*Math.cos(before)
 r.offset+=c.speed*dt*Math.sin(rel)
 const p=place(r.d,r.offset)
 c.x=p.x;c.z=p.z
 // Guided driving tracks the road's curve. Inputs still allow a lane departure.
 if(assist){
   c.h+=p.h-before
   if(!k.left&&!k.right)c.h+=(p.h-c.h)*Math.min(1,dt*6)
 }
 checkSpeed(s,dt)
 traffic(s,dt)
 collide(s)
 if(s.impact)return
 if(r.offset<1)warn(s,'wrong','Crossed the centerline','Oncoming drivers are on your left. Stay to the right of the double yellow lines.')
 if(r.offset>4||r.offset< -4||r.d<first-10||Math.abs(rel)>1.45)return warn(s,'edge','Outside the route','Follow Peachtree Street. Ease off before the bend and make small steering corrections.',true)
 const [d,name]=junctions[r.next]
 const gap=d-r.d-11.41
 const color=lightAt(r.next,s.time,r.phase)
 s.light=color
 s.distance=gap
 const stop=c.speed*c.speed/13.4+.38*c.speed+1.8
 if(color===0)s.status=gap<=5&&c.speed<.035?'Wait for green':gap<=stop?'↓  Brake now':'Red light in '+Math.round(gap*3.281)+' ft'
 else if(color===1)s.status='Yellow light. Stop if safe.'
 else s.status=name+' in '+Math.max(0,Math.round(gap*3.281))+' ft'
 if(gap<0){
   if(color===0)warn(s,'red'+r.next,'Red light on '+name,'Stop before the line. Watch the signal facing you, even if the last intersection was green.')
   if([0,4,12].includes(r.next)){
     s.checks[[0,4,12].indexOf(r.next)]=true
     if(color!==0)praise(s,name,'Continue south on Peachtree Street.')
   }
   r.next++
 }
 if(r.d>=finish){
   s.done=true;s.passed=!s.errors.length&&s.checks.every(Boolean)
 }
}
