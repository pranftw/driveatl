// Fictional Atlanta situations. Local names establish the setting. Controls,
// markings and timing describe the exercise, not conditions at a real junction.
function scene(id,topic,place,sign,source,question,choices,answer,explanation){
  return {id:'atl-'+id,topic,place,sign,source,question,choices,answer,explanation,daily:true}
}
export const cityCalls=[
  scene('prom','sharing','Peachtree Street','greenArrow','s9',
    'Your left arrow turns green. A family has cleared your destination lane but is still in the next lane going your way. Can you turn?',
    ['Yes, they cleared my lane','Wait until they clear my half of the street','Turn slowly into the empty lane'],1,
    'All lanes going your way count as your half. Stop and stay stopped for people in the crosswalk on that half or approaching within one lane of it.'),
  scene('crosswalk','sharing','Piedmont Park','markedCrosswalk','s9',
    'A van in the next lane stops at a crosswalk. You see an empty lane ahead and a dog leash stretching past the van.',
    ['Stop before the crosswalk and check for people','Roll past the van to see around it','Sound the horn and keep going'],0,
    'The van can hide someone stepping into your path. Never overtake a vehicle stopped at a crosswalk for a pedestrian.'),
  scene('bike','sharing','BeltLine crossing','bicycle','s5',
    'You signal right for a parking lot. A cyclist in the bike lane is coming up beside you. Your turn would cut across their path.',
    ['Enter the bike lane to reserve the turn','Turn first because you signaled','Yield and turn after the cyclist passes'],2,
    'Your signal gives warning. It gives you no priority. Check your right blind spot and let through riders clear the turn.'),
  scene('bus','buses','Decatur','redBus','s9',
    'Oncoming school bus. Red lights, stop arm out. Two lanes each way and a painted center turn lane. Who stops?',
    ['Drivers behind the bus only','Drivers in both directions','Only the nearest lane on each side'],1,
    'Paint does not separate the roadways. Stop and stay stopped until the bus resumes, its signals are off and children are clear.'),
  scene('median','buses','North Druid Hills','redBus','s9',
    'A loading school bus faces you across a raised concrete median. No children are crossing your side. Must you stop for the bus?',
    ['No, continue cautiously on your separate roadway','Yes, because the red lights are visible','Only if you are in the left lane'],0,
    'A physical median separates opposing traffic. Remain alert for children. A painted center turn lane would change the answer.'),
  scene('exit','highway','Downtown Connector','exit','s8',
    'Your passenger calls out the exit just as the solid white triangle starts. The next car is a long way back.',
    ['Cut across the paint while the gap is open','Stop and wait for a wider gap','Continue to the next exit'],2,
    'The striped triangle separates two paths. A gap does not make it a travel lane. Miss the exit and reroute safely.'),
  scene('gate','highway','I-75 South','expressClosed','s5',
    'You have a valid Peach Pass. The reversible express lane gate is closing, but the driver ahead slipped through.',
    ['Follow before the arm drops','Stay in the general lanes','Enter if no cars are coming toward you'],1,
    'A pass does not override the gate. Never enter a reversible express lane when the gate is closed or closing.'),
  scene('hov','highway','I-85','hovSolid','s8',
    'Your car qualifies for the HOV lane. It is clear to the left and traffic ahead has stopped. May you cross the two solid white lines?',
    ['Wait for a designated opening with a dashed line','Move over after signaling','Cross while traffic is stopped'],0,
    'Occupancy and access are separate checks. Use a marked entry, then signal and check for a safe gap.'),
  scene('lane','highway','Northside Drive','addedLane','s7',
    'You see this sign as a ramp joins on your right. Do the arriving cars immediately need your lane?',
    ['Yes, brake to give them your lane','Yes, you must change lanes now','No, they have a new lane beside yours'],2,
    'The added lane continues beside you. Stay predictable and watch for later lane changes. A merge sign would show the paths coming together.'),
  scene('blue','buses','Perimeter','emergencyShoulder','s5',
    'A patrol car flashes on the shoulder. A truck blocks the lane to your left. You are already at the speed limit.',
    ['Match the truck’s speed until you pass','Slow to a safe speed below the limit and prepare to stop','Move left and let the truck brake'],1,
    'Move over when safe. With no safe lane change, reduce speed below the limit and be ready to stop.'),
  scene('tie','priority','Virginia-Highland','allWay','s5',
    'You and the driver on your left stop at the same time. Both plan to go straight. They start moving across your path.',
    ['Drive ahead because you are on their right','Pull forward to make them stop','Wait until they clear your path'],2,
    'They should yield to their right in a tie. Protect yourself if they fail to yield. Right of way cannot prevent a crash.'),
  scene('outage','signals','West Midtown','darkSignal','s7',
    'A storm takes out all the signals. You are on the wider street. No officer is directing traffic.',
    ['Treat every approach as a stop','Keep moving on the main street','Wait for a flashing red light'],0,
    'A completely dark intersection works as an all-way stop. Stop, check for pedestrians and yield in turn.'),
  scene('arrow','signals','Buckhead','yellowArrowFlash','s7',
    'The left arrow flashes yellow. A motorcycle is coming straight at you. Its left indicator is still blinking.',
    ['Take the turn, the rider has a red light','Wait until the rider’s path is clear','Turn as soon as the rider signals'],1,
    'A flashing yellow arrow is a yielding turn. An approaching rider can still have green, and their turn signal might have been left on.'),
  scene('right','turns','Georgia Tech','noTurnRed','s5',
    'You make a full stop at a steady red. The crosswalk is empty. The car behind honks. This sign faces you.',
    ['Turn after checking left','Turn after a second full stop','Wait for green and check again'],2,
    'The sign removes the right-on-red option. When the light changes, check the sidewalk and bike lane before turning.'),
  scene('stalled','priority','Old Fourth Ward','stopBar','s5',
    'Your light is green, but the queue beyond the junction has stopped. Only the front half of your car would fit on the far side.',
    ['Wait behind the line until the whole car fits','Enter before the light changes','Stop on the far crosswalk'],0,
    'Leave the intersection and crosswalk clear for side traffic and pedestrians. Green allows you to proceed when it is safe.'),
  scene('crest','passing','Grant Park','doubleYellow','s7',
    'You need a left into a driveway across two solid yellow lines on a four-lane road. No sign bars the turn. Traffic is clear.',
    ['Never cross double yellow lines','You may cross for the safe left turn','Use the opposing lane to slow down first'],1,
    'The lines prohibit passing. They still allow a lawful left into a driveway. Signal, yield and check the sidewalk.'),
  scene('queue','passing','Buford Highway','centerTurn','s7',
    'Your left turn is 400 feet away. Traffic slows and the shared center lane is empty. When can you enter it for the turn?',
    ['Now, if no driver is coming','Only once you reach the driveway','Within 300 feet when safe'],2,
    'The shared lane is for left turns. Georgia limits entry to the last 300 feet. Watch for oncoming drivers preparing to turn too.'),
  scene('work','speed','I-20','stopPaddle','s5',
    'A flagger holds this paddle toward you. The truck in the lane beside you continues past.',
    ['Stop and wait for the flagger to release you','Follow the truck at a distance','Slow to walking speed and pass'],0,
    'A flagger’s instructions carry the authority of a regulatory sign. Follow the direction for your lane.'),
  scene('tracks','buses','East Point','tracks','s5',
    'One train clears the crossing. The red lights still flash, the gate starts rising and a second track lies ahead.',
    ['Cross once the first train clears','Wait for the lights to stop and gate to rise fully, then check again','Follow the car ahead under the gate'],1,
    'Another train may approach from the opposite direction. Wait for all warnings to end and check both ways and the space beyond.'),
  scene('rain','conditions','Ponce de Leon Avenue','slippery','s8',
    'First rain in weeks. The car ahead passes a pole and you reach it exactly two seconds later. What should change?',
    ['Keep the same gap if your headlights are on','Close the gap so you can follow its tracks','Increase the time gap and ease off'],2,
    'The two-second check is for good conditions. Rain reduces grip and visibility. Give yourself more time to react and stop.')
]

const localDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'})
export function atlantaDate(date=new Date()){
  const p=Object.fromEntries(localDate.formatToParts(date).map(x=>[x.type,x.value]))
  return [p.year,p.month,p.day].join('-')
}
export function displayDate(day){
  return new Date(day+'T12:00Z').toLocaleDateString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',year:'numeric'})
}

// One self-contained first step, a sign and three local decisions. Everyone
// gets the same questions and answer order, even near a DST change.
const stops=[
  ['garage','Atlantic Station'],['diamond','Camp Creek Parkway'],['on-ramp','I-75'],
  ['crew','North Avenue'],['country-pass','Outside the Perimeter'],['cycle','Cabbagetown'],
  ['tracks','East Atlanta'],['reversible','Roswell'],['beacon','BeltLine'],['south','Henry County']
]
const signStops=[
  ['yellowLane','Northside corridor'],['riderLeft','Inman Park'],['flaggerDistance','I-20 West'],
  ['diverging','Jimmy Carter Boulevard'],['detour','Sweet Auburn'],['beaconFlash','East Lake'],
  ['roundMulti','Marietta'],['workLane','I-285'],['noParking','Five Points'],['riderStop','Kirkwood'],
  ['driverRight','Ansley Park'],['crosswalkLines','Midtown'],['bikeLane','West End'],['redLane','Roswell Road'],
  ['speed35','Morningside'],['schoolSpeed','Druid Hills'],['amberBus','Brookhaven']
]
function shuffle(array,next){
  for(let i=array.length-1;i>0;i--){
    const k=Math.floor(next()*(i+1))
    ;[array[k],array[i]]=[array[i],array[k]]
  }
  return array
}
export function dailySet(day){
  const n=Date.parse(day+'T00:00Z')/86400000
  let seed=n
  const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const [trip,area]=stops[n%stops.length]
  const items=[['trip-'+trip+'-0',area],signStops[n%signStops.length]]
  for(let i=0;i<3;i++){
    const group=(n+i)%4
    const q=cityCalls[5*group+((n*(group+1)+group)%5)]
    items.push([q.id,q.place])
  }
  shuffle(items,next)
  return {ids:items.map(p=>p[0]),places:items.map(p=>p[1]),order:items.map(()=>shuffle([0,1,2],next))}
}
export function firstRun(day,saved){
  const set=dailySet(day)
  const restore=saved?.day===day&&Array.isArray(saved.picks)&&saved.picks.length<=5&&
    Array.isArray(saved.ids)&&saved.ids.length===5&&set.ids.every((id,i)=>saved.ids[i]===id)&&
    saved.picks.every(n=>[0,1,2].includes(n))
  const picks=restore?saved.picks.slice():[]
  const index=restore&&saved.index===picks.length-1&&picks.length?saved.index:picks.length
  return {...set,index,picks,day,mode:'daily',title:'Daily challenge',finished:index===5}
}
export function scoreText(day,marks){
  return 'DriveATL, '+displayDate(day)+'\n'+marks.filter(Boolean).length+'/5 on the Atlanta daily challenge.\n'+marks.map(hit=>hit?'✓':'×').join('  ')+'\nYour turn. #DriveATL'
}

// A single shareable still. No profile data, links, or answers are exported.
export function drawScore(canvas,day,marks){
  const c=canvas.getContext('2d')
  canvas.width=1200
  canvas.height=630
  const ink='#f3f4f5',paper='#1c1e21',accent='#ff671a'
  function box(x,y,w,h,color=ink){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function type(text,x,y,size,weight=700,color=ink){
    c.font=weight+' '+size+'px Geist, Arial, sans-serif'
    c.fillStyle=color
    c.fillText(text,x,y)
  }
  function shape(points,color=ink){
    c.fillStyle=color
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath()
    c.fill()
  }
  box(0,0,1200,630,paper)
  // Small Georgia peach next to the wordmark.
  c.fillStyle=accent
  c.beginPath()
  c.moveTo(76,53)
  c.bezierCurveTo(55,42,48,74,76,85)
  c.bezierCurveTo(104,74,97,42,76,53)
  c.fill()
  c.fillStyle='#5fa886'
  c.beginPath()
  c.ellipse(83,44,9,4,-.55,0,Math.PI*2)
  c.moveTo(76,49)
  c.ellipse(69,44,9,4,.55,0,Math.PI*2)
  c.fill()
  type('DriveATL',111,79,42)
  c.textAlign='right'
  type(displayDate(day),1144,79,36,500,'#a9adb4')
  c.textAlign='left'
  box(56,110,1088,3)
  type('Atlanta daily challenge',56,202,42)
  const score=marks.filter(Boolean).length
  type(score,44,459,280)
  type('/5',54+c.measureText(score).width,459,166,700,'#a9adb4')
  marks.forEach((hit,i)=>{
    const x=56+77*i
    box(x,519,58,58,hit?ink:'#393c41')
    c.strokeStyle=hit?paper:ink
    c.lineWidth=6
    c.beginPath()
    if(hit){c.moveTo(x+12,548);c.lineTo(x+24,560);c.lineTo(x+46,535)}
    else{c.moveTo(x+16,535);c.lineTo(x+42,561);c.moveTo(x+42,535);c.lineTo(x+16,561)}
    c.stroke()
  })
  // A simplified skyline and a pair of converging center lines.
  c.beginPath()
  c.arc(852,367,172,0,Math.PI*2)
  c.fillStyle=accent
  c.fill()
  for(const [x,w,h] of [[496,51,28],[556,63,42],[625,46,79],[692,75,140],[839,91,96],[939,54,136],[1010,66,43],[1105,39,31]])
    box(x,453-h,w,h,'#555a60')
  box(751,258,63,195)
  box(761,238,43,24)
  box(768,216,29,23)
  shape([[768,216],[783,175],[797,216]])
  box(781,148,4,32)
  for(let x=760;x<813;x+=10)box(x,270,3,149,'#777')
  shape([[890,453],[890,304],[923,258],[956,304],[956,453]])
  for(let y=308;y<426;y+=11)box(895,y,56,3,'#777')
  box(655,353,58,100)
  box(651,348,66,6)
  box(671,338,26,10)
  box(1006,368,44,85)
  box(980,389,96,64)
  box(555,414,50,39)
  box(496,449,648,5)
  shape([[797,453],[836,453],[1144,577],[496,577]])
  shape([[815,453],[818,453],[829,577],[804,577]],accent)
  for(const sign of [-1,1]){
    for(const [a,b] of [[9,14],[23,30],[43,57],[80,111]]){
      shape([[a*.99,a],[a*1.08,a],[b*1.08,b],[b*.99,b]].map(([x,y])=>[816+sign*x,y+453]),paper)
    }
  }
}
