import {avenues, streets, grid, freeControl} from './roads.js'

const short=name=>name.replace(/ N[EW]$/,'')
const block=grid[1]-grid[0]
const at=(x,z)=>({id:x+','+z,x,z,name:short(avenues[grid.indexOf(x)])+' & '+short(streets[grid.indexOf(z)])})
export const destinations=grid.flatMap(x=>grid
  .filter(z=>freeControl(x,z)==='stop'&&!(x===0&&z===100))
  .map(z=>at(x,z)))

// Search by blocks first and turns second. An intersection reached from
// another direction is a different state because U-turns aren't available.
function route(j,goal){
  const pending=[{...j,path:[[j.x||0,j.z||0]],turns:0}]
  const seen=new Set()
  while(pending.length){
    pending.sort((a,b)=>a.path.length-b.path.length||a.turns-b.turns)
    const {x,z,fx,fz,path,turns}=pending.shift()
    if(x===goal.x&&z===goal.z)return path
    const state=[x,z,fx,fz].join(',')
    if(seen.has(state))continue
    seen.add(state)
    for(const [dx,dz] of [[fx,fz],[-fz,fx],[fz,-fx]]){
      const nx=x+dx*block,nz=z+dz*block
      if(grid.includes(nx)&&grid.includes(nz))
        pending.push({x:nx,z:nz,fx:dx,fz:dz,path:[...path,[nx,nz]],turns:turns+Number(dx!==fx)})
    }
  }
}

function plan(s,goal){
  const {approach:j,nav}=s
  nav.path=route(j,goal)
  const next=nav.path[1]
  const dx=next?(next[0]-j.x)/block:j.fx,dz=next?(next[1]-j.z)/block:j.fz
  nav.turn=(j.fx*dz-j.fz*dx)||0
  nav.street=short(dx?streets[grid.indexOf(j.z)]:avenues[grid.indexOf(j.x)])
  nav.crossings=s.freeCrossings
  nav.missed=false
}

export function chooseDestination(s,id){
  if(!s.m.free||s.impact)return false
  if(id===null){
    if(s.nav?.arrived)s.done=s.passed=false
    s.nav=null
    return true
  }
  const goal=destinations.find(d=>d.id===id),j=s.approach
  if(!goal||!j||s.crossed||s.turnPath)return false
  // Never start a trip already inside its finish window or too close to brake.
  if(goal.x===j.x&&goal.z===j.z&&
    (s.stopped||s.distance<=Math.max(4.6,s.car.speed**2/13.4+1.8)))return false
  s.done=s.passed=false
  s.nav={id,errors:s.errors.length,reroutes:0,arrived:false}
  plan(s,goal)
  updateDirections(s)
  return true
}

export function updateDirections(s){
  const {nav,approach:j}=s
  if(!s.m.free||!nav||nav.arrived||s.impact)return
  if(!j){
    // Between the final junction and the district loop there is no next
    // turn. Rebuild on the far side, once freeDrive has assigned a lane.
    if(nav.path.length){
      nav.path=[]
      nav.turn=0
      nav.street=''
      nav.missed=false
      nav.reroutes++
      nav.crossings=s.freeCrossings
      nav.distance=nav.remaining=0
    }
    return
  }
  if(nav.crossings!==s.freeCrossings||!nav.path.length){
    const expected=nav.path[1]
    if(nav.path.length&&(!expected||expected[0]!==j.x||expected[1]!==j.z))nav.reroutes++
    plan(s,destinations.find(d=>d.id===nav.id))
  }
  nav.distance=Math.max(0,s.distance)
  nav.remaining=Math.max(0,s.distance+block*(nav.path.length-1))
  if(nav.path.length!==1||nav.missed)return
  if(s.crossed){
    nav.missed=true
    s.message={kind:'bad',title:'Missed your stop',reason:'Follow the new route back and stop behind the line.',until:s.time+4.8}
  }else if(s.stopped){
    nav.arrived=true
    nav.distance=nav.remaining=0
    s.done=true
    s.passed=s.errors.length===nav.errors
  }
}

// Rebuild the instructions from the current grid before trusting a saved
// path, its display text or its score baseline. Old free drives have no nav.
export function validateNavigation(s){
  const {nav,approach:j}=s
  if(nav==null)return true
  const goal=destinations.find(d=>d.id===nav.id)
  if(!s.m?.free||!goal||nav.arrived!==false||typeof nav.missed!=='boolean'||
     !Array.isArray(nav.path)||!Array.isArray(s.errors)||
     !Number.isSafeInteger(nav.errors)||nav.errors<0||nav.errors>s.errors.length||
     !Number.isSafeInteger(nav.crossings)||nav.crossings!==s.freeCrossings||
     !Number.isSafeInteger(nav.reroutes)||nav.reroutes<0||nav.reroutes>nav.crossings)return false
  if(j===null)return !nav.path.length&&nav.street===''&&nav.turn===0&&!nav.missed&&
    nav.distance===0&&nav.remaining===0
  if(!grid.includes(j?.x)||!grid.includes(j.z)||!Number.isFinite(s.distance)||
     !Number.isInteger(j.fx)||!Number.isInteger(j.fz)||Math.abs(j.fx)+Math.abs(j.fz)!==1)return false
  const expected={}
  plan({...s,nav:expected},goal)
  return nav.street===expected.street&&nav.turn===expected.turn&&
    nav.distance===Math.max(0,s.distance)&&nav.remaining===Math.max(0,s.distance+block*(expected.path.length-1))&&
    (!nav.missed||expected.path.length===1)&&nav.path.length===expected.path.length&&
    expected.path.every(([x,z],i)=>{
      const p=nav.path[i]
      return Array.isArray(p)&&p.length===2&&p[0]===x&&p[1]===z
    })
}
