// Original SVG drawings. Use a square texture so diamonds, shields and plaques
// share a placement point without stretching the printed face of the sign.
const ink = '#101115', W = '#fff', R = '#d71924', Y = '#ffcb07', O = '#ff771b', F = '#d7fa37'
const rect = (x,y,w,h,c,r=0,s='none',sw=0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`
const path = (d,c=ink,s='none',w=0) => `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const line = (d,w=5,c=ink) => path(d,'none',c,w)
const circle = (x,y,r,c=ink,s='none',sw=0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`
const group = (transform,body) => `<g transform="${transform}">${body}</g>`
const label = (t,y,size,width,c=ink,x=60) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Geist" font-weight="bold" font-size="${size}" textLength="${width}" lengthAdjust="spacingAndGlyphs" fill="${c}">${t}</text>`
const panel = (body,w=89,h=117,c=W,border=ink) =>
  rect(60-w/2,60-h/2,w,h,c,5,ink,.6) + rect(63-w/2,63-h/2,w-6,h-6,c,3,border,2.3) + body
const warning = (body,bg=Y) => group('rotate(45 60 60)', panel('',84,84,bg)) + body
const speed = n => panel(label('SPEED',26,20,67)+label('LIMIT',46,20,58)+label(n,102,66,n.length===3?74:68))
const octagon = 'M36 2H84L118 36V84L84 118H36L2 84V36Z'
const triangle = 'M8 17H112Q119 17 115 24L64 112Q60 119 56 112L5 24Q1 17 8 17Z'
const stop = path(octagon,W,ink,.6)+group('translate(2 2) scale(.967)',path(octagon,R))+
  group('translate(5 5) scale(.917)',path(octagon,'none',W,2.9))+label('STOP',76,45,98,W)
const yieldSign = path(triangle,W,ink,.5)+group('translate(1.2 1.2) scale(.98)',path(triangle,R))+
  path('M21 29H99L60 96Z',W)+label('YIELD',52,18,47,R)
const walk = circle(55,32,6.1) + path('M49 40Q57 36 61 42L67 50L76 54Q80 56 77 61L64 56L58 50L58 62L68 72L78 86Q79 89 73 91L61 78L51 68L48 76L40 91Q34 91 34 87L41 71L45 59L46 51L40 56L37 66Q34 69 31 65L35 52Z')
const school = path('M3 48L57 3Q60 1 63 3L117 48V113Q117 117 113 117H7Q3 117 3 113Z',F,ink,.7)
  + path('M7 50L60 6L113 50V113H7Z','none',ink,2.6)
  + group('translate(134 4) scale(-1.04 1.04)', walk)
  + group('translate(82 30) scale(-.75 .75)', walk)
  + line('M46 70L55 66L62 62',5) + path('M86 69L97 72L94 84L83 81Z') + line('M88 70L89 67L95 68L94 72',2)
const oneWay = rect(1,38,118,44,ink,4,W,1.6)+path('M7 46H83V41L114 60L83 79V74H7Z',W)+label('ONE WAY',67,19,81,ink,51)
const crossbuck = group('rotate(-30 60 60)',panel(label('RAIL',66,16,30,ink,23)+label('ROAD',66,16,30,ink,97),117,27))+
  group('rotate(30 60 60)',panel(label('CROSSING',66,16,98),117,27))
const bike = circle(36,68,15,'none',ink,4.5)+circle(84,68,15,'none',ink,4.5)
  +line('M36 68L51 49L60 68H36M60 68L75 47H51M60 68L48 41M41 41H55M84 68L73 37H84',4)
const truck = rect(24,45,45,23,ink,1.4)+path('M24 70H73V50H86L96 62V73H24Z')
  +path('M77 54H84L91 62H77Z',W)+circle(39,74,7,ink,W,1)+circle(81,74,7,ink,W,1)
const ban = body => panel(body + circle(60,60,46,'none',R,10)+line('M28 28L92 92',10,R),116,116)
const rightTurn = path('M35 96V47Q35 40 42 40H68V23L97 46L68 69V52H47V96Z')
const turnLane = path('M79 92V68Q79 48 55 48H44V36L22 53L44 70V58H55Q69 58 69 69V92Z')
const ahead = path('M56 53V39H47L60 20L73 39H64V53Z')
const divided = group('translate(6 7) scale(.90)',path('M53 20H67V44A7 7 0 0 1 53 44Z')
  +line('M41 34V45Q41 52 48 61V88M72 90V63Q72 58 77 52Q79 49 79 41V36',7)
  +path('M37 74L48 94L59 74ZM70 45L79 25L88 45Z'))
const curve = line('M46 91V66Q46 42 70 42',10)+path('M61 25L89 42L61 59L66 42Z')
const arrow = (c=ink) => path('M13 54H75V38L107 60L75 82V66H13Z',c)
const guideGreen = '#06754a', blue = '#0747a3'
const shield = 'M60 6Q32 16 16 6Q-21 85 60 117Q141 85 104 6Q88 16 60 6Z'
const usRoute = rect(3,7,114,106,ink,4)+path('M60 10Q42 19 24 10L9 26Q19 45 11 61Q0 92 37 97Q53 99 60 109Q67 99 83 97Q120 92 109 61Q101 45 111 26L96 10Q77 19 60 10Z',W)
const gaRoute = rect(2,2,116,116,ink,4)+path('M10 11H69L65 16L71 27L79 31L89 45L92 52L104 62L111 72L105 78L100 98H90L91 106L86 107L84 101L32 102L26 85L25 71L27 65L24 59Z',W)

// Rays represent flashing lights, with the state also named in each prompt.
const housing = rect(39,3,42,114,'#1a1b22',8,W,2)
  +[25,60,95].map(y=>circle(60,y,15,'#373a45','#0d0d14',3)).join('')
const shine = (x,y,r,c) => group(`translate(${x} ${y}) scale(${r/15})`,[-1,1].map(n=>
  line(`M${26*n} 0h${12*n}M${26*n} -10l${10*n} -6M${26*n} 10l${10*n} 6`,4,c)).join(''))
const arrowLens = (c,y) => group(`translate(75 ${y+8}) scale(-.26) `,path('M13 27H68V7L110 33L68 59V40H13Z',c))
const lensRed = '#ff301b', amber = '#ffc400', green = '#33f682'
const lane = rect(10,10,100,100,'#141823',5,W,2)
const xSignal = (c) => lane + line('M31 31L89 89M89 31L31 89',13,c)
const asphalt = rect(3,3,114,114,'#50545d',9)
const road = asphalt + line('M14 3V117M106 3V117',2.8,W)
const dash = (x,c=Y) => line([4,36,68,100].map(y=>`M${x} ${y}v16`).join(''),3.3,c)
const travel = (x,y=86) => group(`translate(${x} ${y})`,rect(-9,-17,18,34,'#68cdfb',4,'#1b2930',1)
  +path('M-7 -7Q0 -10 7 -7L6 -2H-6ZM-6 8H6L7 12H-7Z','#21354a') + rect(-7,-16,4,2,W)+rect(3,-16,4,2,W)
  +rect(-7,14,4,2,lensRed)+rect(3,14,4,2,lensRed)+path('M-8 -23L0 -34L8 -23Z',W))

// Additional DDS examples, including the grouped illustrations in the web
// manual. All numbers and symbols are drawn here, with no external bitmaps.
const hand = path('M33 75L25 53Q24 47 30 49L37 58V36Q39 30 43 36V50H45V30Q48 24 51 30V50H53V33Q56 27 59 33V51H61V39Q64 33 67 39V73L62 86H39Z',O)
const pedestrianPlate = text=>rect(3,18,114,84,ink,6,W,2)+text
const hybrid = rect(16,17,88,45,ink,8)+rect(38,54,44,48,ink,8)
const grey='#3e4046'
const hybridYellow = hybrid+circle(39,39,15,grey)+circle(81,39,15,grey)
const circleArrows = [0,120,240].map(a=>group(`rotate(${a} 60 60)`,line('M88 61A28 28 0 0 0 66 33',7)+path('M73 24L51 33L71 43Z'))).join('')
const besideSpeed = body=>group('translate(21 0) scale(.65)',warning(body))
  +group('translate(24 61) scale(.6)',panel(label('25',64,41,54)+label('MPH',86,21,54),89,71,Y))
const service = (symbol,left=false)=>group('translate(17 -1) scale(.72)',panel(symbol,116,116,blue,W))
  +group('translate(26 67) scale(.57)',panel(group(`${left?'rotate(180 60 60) ':''}translate(6 17) scale(.9 .72)`,arrow(W)),116,58,blue,W))
const smallInterstate = no=>path(shield,W,ink,1)+path('M60 11Q36 20 19 12Q14 23 12 36H108Q106 23 101 12Q84 20 60 11Z',R)
  +path('M11 40Q5 88 60 112Q115 88 109 40Z',blue)+label('INTERSTATE',31,13,79,W)+label(no,85,52,58,W)
const toRoute = group('translate(35 -15) scale(.42)',panel(label('TO',75,42,68),96,62))
  +group('translate(21 25) scale(.65)',smallInterstate('20'))
const compass = (east)=>panel(label(east?'EAST':'WEST',44,17,41,W,75)
  +label(east?'Roswell':'Marietta',73,21,90,W)
  +group('translate(43 69) scale(.31)'+(east?'':' rotate(180 60 60)'),arrow(W))
  +group('translate(12 22) scale(.26)',gaRoute+label('120',75,53,58,ink,58)),117,94,guideGreen,W)
const passSign = word=>panel(rect(7,14,41,17,Y)+label('LEFT',27,14,33,ink,27)+label('EXPRESS',49,19,92,W)
  +label('LANES',66,19,70,W)+rect(9,71,102,20,ink)+label(word,87,16,86,word==='CLOSED'?amber:W)
  +label('PEACH PASS ONLY',103,11,93,W),117,103,guideGreen,W)
const stripes = rect(4,66,112,14,W,1,ink,.6)+[11,34,57,80,103].map(x=>path(`M${x} 66h10l-7 14h-10Z`,O)).join('')
const streetWork = body=>warning(body,O)
const workTaper = line('M44 34V86M79 83V69L62 50V25',6)+line('M61 68V78M61 82V89',3)
const aheadFlasher = (x,y,c)=>circle(x,y,6.3,c,ink,1.2)
  +line(`M${x-8} ${y-8}l-4 -4M${x} ${y-11}v-5M${x+8} ${y-8}l4 -4`,2.5,c)
const bus = c=>rect(33,81,13,22,ink,2)+rect(93,81,13,22,ink,2)
  +rect(30,24,79,68,'#ffa900',7,ink,2)+rect(33,42,73,20,ink,1)
  +rect(57,41,25,45,'#ffa900',1,ink,1.3)+rect(60,44,19,16,ink,1)
  +label('SCHOOL BUS',36,7,38,ink,69)+rect(30,84,79,6,ink,1)
  +aheadFlasher(39,33,c)+aheadFlasher(100,33,c)+circle(39,73,5,R)+circle(100,73,5,R)
const rearCar = (c='#619acf')=>rect(40,72,13,22,ink,3)+rect(92,72,13,22,ink,3)
  +path('M36 82V60L43 36Q44 31 51 31H94Q101 31 102 36L109 60V82Z',c,ink,1.4)
  +path('M44 57L49 36H96L101 57Z','#31495c')+rect(62,65,21,10,W,2,ink,.8)+rect(37,61,16,8,R,2)+rect(93,61,16,8,R,2)
const arm = d=>line(d,10,ink)+line(d,6,'#e9a96a')
const driverArm = d=>rearCar()+arm('M43 55H22'+d)
const rider = rect(55,74,10,37,ink,3)+circle(60,28,11,ink)+path('M49 41H71L73 74H47Z','#2769a7',ink,1)
  +line('M53 72L46 84L50 98M67 72L74 84L70 98',7,ink)+rect(50,65,20,6,W)
const turnRightOnly=group('translate(120 0) scale(-1 1) translate(6 -9) scale(.93)',turnLane)+label('ONLY',102,21,57)
const trafficCircle=(multi=false)=>{
  const curb='#e3e2db', laneColor='#50545d'
  return rect(1,1,118,118,'#87b887',6)+rect(33,2,54,116,laneColor)+rect(2,33,116,54,laneColor)
    +circle(60,60,47,laneColor,curb,2)+circle(60,60,multi?20:27,'#87b887',curb,2)
    +(multi?'<circle cx="60" cy="60" r="33" fill="none" stroke="white" stroke-dasharray="6 4" stroke-width="1.6"/>':'')
    +[0,90,180,270].map(a=>group(`rotate(${a} 60 60)`,
      line('M60 107V118',3,Y)+line('M97 61Q98 49 91 41',3,W)+path('M99 42L87 36L89 50Z',W)
      +[39,45,51,69,75,81].map(x=>rect(x,109,3,6,W)).join(''))).join('')
    +group('translate(85 86) scale(.26)',yieldSign)
    +group('translate(34 49) scale(.49)',travel(77,87))
}
const diamondMark=path('M35 51L44 74L35 97L26 74Z','none',W,3.1)
const divider = rect(3,3,114,114,'#50545d',8)+rect(55,3,10,114,'#75a774')+line('M50 3V117M70 3V117',2.4,Y)
  +line('M9 4V116M111 4V116',2,W)+dash(30,W)+dash(90,W)
const smallCar=(x,y,heading=0)=>group(`translate(${x} ${y}) rotate(${heading}) scale(.54)`,travel(0,0))

const drawings = {
  // Freeway sign studies. Exit names, destinations and rates are examples.
  north85: panel(label('NORTH',30,18,66,W)+group('translate(29 35) scale(.51)',smallInterstate('85')),93,106,guideGreen,W),
  rampMeter: rect(42,48,36,70,ink,5)+circle(60,66,12,lensRed)+circle(60,99,12,'#343842')
    +group('translate(1 -36) scale(.98)',panel(label('STOP HERE',58,14,81)+label('ON RED',74,15,61),101,42)),
  perGreen: panel(label('1 VEHICLE',43,20,86)+label('PER',66,20,38)+label('GREEN',90,21,68),108,89),
  meterAhead: group('translate(10 19) scale(.83)',warning(label('RAMP',47,12,32)+label('METERED',60,12,60)+label('WHEN',73,12,36)+label('FLASHING',86,12,47)))
    +rect(49,2,22,23,ink,4)+circle(60,13,8,amber)+shine(60,13,8,amber),
  exitOnly: panel(label('Peachtree',45,17,87,W)+label('Street',63,17,53,W)
    +rect(6,71,108,25,Y)+label('EXIT',89,16,33,ink,26)+label('ONLY',89,16,36,ink,92)
    +path('M54 74H61V83H66L57 93L48 83H54Z'),117,84,guideGreen,W),
  exitLeft: panel(rect(7,19,52,18,Y)+label('LEFT',33,15,39,ink,33)+label('EXIT',33,15,32,W,83)
    +group('translate(9 39) scale(.45)',smallInterstate('75'))+label('NORTH',60,14,41,W,82)
    +group('translate(61 61) scale(.37) rotate(-135 60 60)',arrow(W)),117,94,guideGreen,W),
  rampSpeed: panel(label('RAMP',31,22,65)+label('30',83,60,63)+label('MPH',106,22,58),88,116,Y),
  minSpeed: panel(label('SPEED LIMIT',22,15,74)+label('65',57,41,49)+line('M20 62H100',2)
    +label('MINIMUM',78,14,68)+label('40',108,35,46)),
  newRates: panel(rect(6,21,108,20,Y)+label('NEW TOLL RATES',35,13,100)
    +label('EXPRESS LANES',58,13,98,W)+rect(8,65,104,28,ink)+label('NEXT  $1.50',84,15,94,amber),117,89,guideGreen,W),
  hotOnly: panel(label('EXPRESS',39,16,82,W)+label('LANES',55,16,62,W)
    +rect(8,61,104,31,ink)+label('HOT 3+ ONLY',82,18,96,amber),117,88,guideGreen,W),
  tollRates: panel(label('EXPRESS LANES',34,13,98,W)+rect(8,40,104,53,ink)
    +label('NEXT',60,14,38,amber,32)+label('$1.00',60,14,38,amber,87)
    +label('LAST',84,14,38,amber,32)+label('$4.00',84,14,38,amber,87),117,90,guideGreen,W),
  roadside511: panel(label('TRAVEL',32,17,73,W)+label('INFO',50,18,47,W)
    +label('511',93,48,68,W),96,104,blue,W),
  expressGate: asphalt+line('M23 2V117M98 2V117',3,W)+rect(12,43,15,20,ink)
    +rect(18,47,89,10,W)+[20,40,60,80,100].map(x=>path('M'+x+' 47h7l-4 10h-7Z',R)).join('')
    +smallCar(60,91)+group('translate(40 0) scale(.33)',xSignal(lensRed)),
  exitSplit: asphalt+line('M7 4V116M51 4V116M51 85L109 4',3,W)
    +line('M53 63L61 70M53 44L70 57M53 25L78 46M53 6L88 34',3,W)+smallCar(29,78),
  stop,
  allWay: panel(label('ALL WAY',72,34,97,W),117,55,R,W),
  yield: yieldSign,
  noTurnRed: panel(label('NO',31,25,36)+label('TURN',56,25,65)+label('ON',81,25,36)+label('RED',106,25,52)),
  doNotEnter: rect(2,2,116,116,W,5,ink,.6) + circle(60,60,55,R) + rect(16,51,88,18,W)
    + label('DO NOT',43,21,82,W)+label('ENTER',94,22,78,W),
  oneWay,
  keepRight: panel(label('KEEP',29,20,51)+label('RIGHT',50,20,58)+path('M39 55L75 91V71L89 84V105H67L54 92H64L31 62Z')),
  school,
  pedestrian: warning(group('translate(5 1) scale(.94)',walk)),
  railroad: circle(60,60,58,Y,ink,.6)+circle(60,60,54,Y,ink,3)+line('M30 18L90 102M30 102L90 18',8)
    +label('R',70,28,20,ink,26)+label('R',70,28,20,ink,94),
  crossbuck,
  tracks: group('translate(6 -12) scale(.9)',crossbuck)+group('translate(18 56) scale(.7)',
    panel(label('2',63,27,17)+label('TRACKS',82,18,75),96,60)),
  curveRight: warning(curve),
  merge: warning(path('M43 90V48H32L48 22L64 48H53V90Z')+line('M81 83Q81 72 65 66Q48 60 48 47',9)),
  stopAhead: warning(ahead
    + group('translate(41 54) scale(.317)',path(octagon,R,ink,6))),
  signalAhead: warning(rect(46,24,28,72,ink,3)+circle(60,38,8.5,'#ff241c')+circle(60,60,8.5,Y)+circle(60,82,8.5,'#00bf69')),
  roadWork: warning(label('ROAD',49,16,40)+label('WORK',66,16,45)+label('AHEAD',83,16,50),O),
  roundabout: warning(circleArrows),
  wrongWay: panel(label('WRONG',55,24,98,W)+label('WAY',83,24,52,W),117,76,R,W),
  noUturn: ban(line('M79 87V49A19 19 0 0 0 41 49V72',11)+path('M23 65L41 93L59 65Z')),
  noRight: ban(rightTurn),
  noLeft: ban(group('translate(120 0) scale(-1 1)',rightTurn)),
  noBicycles: ban(bike),
  noTrucks: ban(truck),
  noParking: ban(label('P',90,82,53)),
  slower: panel(label('SLOWER',32,21,73)+label('TRAFFIC',53,21,73)+label('KEEP',78,21,54)+label('RIGHT',99,21,60)),
  reducedSpeed: panel(label('REDUCED',32,20,71)+label('SPEED',55,20,58)+label('AHEAD',90,20,63)+label('ZONE',72,16,38)),
  schoolSpeed: panel(rect(28,5,64,19,F)+label('SCHOOL',19,15,58)+label('SPEED',40,16,53)+label('LIMIT',55,16,48)+label('20',86,40,44)
    +label('WHEN',99,11,34)+label('FLASHING',110,11,56),72),
  turnOnly: panel(group('translate(6 -9) scale(.93)',turnLane)+label('ONLY',102,21,57)),
  eitherLane: panel(path('M68 98V43H55L73 18L91 43H78V98Z') + path('M73 76Q73 55 54 55H44V44L24 60L44 76V65H54Q68 65 68 80Z')),
  sharpRight: warning(group('translate(7 9) scale(.85)',rightTurn)),
  reverseTurn: warning(line('M45 90V62H74V42',9)+path('M61 45L74 25L87 45Z')),
  winding: warning(line('M60 94Q60 88 47 79Q37 71 61 65T72 48T60 34',9)+path('M45 40L60 16L76 40Z')),
  curveLeft: warning(group('translate(120 0) scale(-1 1)',curve)),
  advisory: besideSpeed(curve),
  chevron: panel(path('M29 9H51L96 60L51 111H29L72 60Z'),89,117,Y),
  sideRoad: warning(line('M53 27V93M53 59H87',13)),
  angledRoad: warning(line('M52 27V93M52 52L82 82',12)),
  crossRoad: warning(line('M60 24V96M26 60H94',13)),
  roadEnds: warning(line('M60 48V95M29 48H91',13)),
  narrowBridge: warning(line('M39 30L47 39V81L39 90M81 30L73 39V81L81 90',7)),
  softShoulder: warning(label('SOFT',56,18,47)+label('SHOULDER',74,17,78)),
  roughDip: warning(label('DIP',71,32,48)),
  bump: warning(label('BUMP',71,30,76)),
  twoWay: warning(path('M38 35H48V68H58L43 90L28 68H38ZM72 85H82V52H92L77 30L62 52H72Z')),
  dividedBegins: warning(divided),
  dividedEnds: warning(group('rotate(180 60 60)',divided)),
  clearance: warning(path('M55 46V37H46L60 18L74 37H65V46ZM55 74V83H46L60 102L74 83H65V74Z')+label('12′–6″',69,25,72)),
  hill: warning(path('M28 43L78 89L96 74Z')+group('rotate(25 60 60) translate(15 5) scale(.78)',truck)),
  slippery: warning(path('M34 53L39 38H76L81 53V69H34Z')+path('M41 49L44 41H72L75 49Z',Y)+circle(42,59,3,Y)+circle(73,59,3,Y)
    +rect(36,67,8,6,ink,1)+rect(71,67,8,6,ink,1)+line('M40 73Q72 76 58 82Q53 84 54 88M75 73Q86 78 76 81T66 93',3)),
  yieldAhead: warning(ahead+group('translate(36 49) scale(.4)',yieldSign)),
  laneEnds: warning(workTaper),
  addedLane: warning(path('M39 86V48H31L43 31L55 48H47V86ZM66 48H58L70 31L82 48H74V57Q74 65 85 69V77Q66 72 66 59Z')),
  noPassing: path('M4 15L116 60L4 105Z',Y,ink,1)+path('M8 21L106 60L8 99Z','none',ink,2)
    +label('NO',51,14,19,ink,36)+label('PASSING',65,15,50,ink,44)+label('ZONE',79,14,29,ink,35),
  bicycle: warning(bike),
  deer: warning(path('M43 58Q51 54 62 52L75 39L83 38L90 46L88 49L79 46L77 58L72 63L83 67L78 81L75 80L77 70L67 67L69 79H66L60 66L47 69L37 77L29 73L24 73V70L34 70L40 63L35 55Z')
    +line('M78 42L69 32L64 32L59 27M73 37L72 28L68 24M66 32L63 25M80 44L79 36L75 32',2.5)),
  flagger: warning(circle(58,36,7)+path('M49 47Q58 41 66 46L77 54L73 61L67 57V67L74 88L65 91L58 72L50 91L41 88L49 66V54L34 58V51Z')
    +line('M35 49L33 70',3)+path('M32 55Q24 53 21 66L33 70Z'),O),
  roadClosed: panel(label('ROAD',55,31,78)+label('CLOSED',87,30,96),117,85),
  detour: panel(label('DETOUR',54,23,94)+group('translate(29 33) scale(.65)',arrow()),117,74,O),
  slowMoving: path('M4 99L55 11Q60 3 65 11L116 99Q120 106 112 106H8Q0 106 4 99Z',R,ink,.6)
    +path('M25 92L60 31L95 92Z','#ff8420'),
  interstate: smallInterstate('75'),
  usRoute: usRoute+label('41',79,61,62),
  stateRoute: gaRoute+label('38',78,55,53,ink,57),
  junction: group('translate(27 -8) scale(.55)',panel(label('JCT',74,42,85),116,69))
    +group('translate(0 43) scale(.5)',usRoute+label('47',79,61,62))
    +group('translate(60 43) scale(.5)',gaRoute+label('38',78,55,53,ink,57)),
  milepost: panel(label('MILE',29,17,46,W)+label('4',67,39,24,W)+label('4',101,39,24,W),62,117,guideGreen,W),
  exit: panel(label('EXIT',49,22,47,W,36)+label('44',49,30,37,W,84)+group('translate(31 46) scale(.52) rotate(-45 60 60)',arrow(W)),117,93,guideGreen,W),
  bikeRoute: panel(group('translate(5 -8) scale(.915)',bike.replaceAll(ink,W))+label('BIKE ROUTE',91,17,95,W),117,93,guideGreen,W),
  hospital: panel(label('H',90,84,64,W),116,116,blue,W),
  parking: panel(label('P',72,70,43,W)+group('translate(22 46) scale(.645)',arrow(W)),89,117,guideGreen,W),
  redLight: housing + circle(60,25,14,lensRed),
  yellowLight: housing + circle(60,60,14,amber),
  greenLight: housing + circle(60,95,14,green),
  redFlash: housing + circle(60,25,14,lensRed) + shine(60,25,15,lensRed),
  yellowFlash: housing + circle(60,60,14,amber) + shine(60,60,15,amber),
  yellowArrowFlash: housing + arrowLens(amber,60) + shine(60,60,15,amber),
  greenArrow: housing + arrowLens(green,95),
  yellowArrow: housing + arrowLens(amber,60),
  darkSignal: housing,
  redLane: xSignal(lensRed),
  yellowLane: xSignal(amber),
  yellowLaneFlash: group('translate(20 20) scale(.6667)',xSignal(amber)) + shine(60,60,23,amber),
  greenLane: lane + path('M54 21H66V73L88 51L97 60L60 98L23 60L32 51L54 73Z',green),
  walkSignal: lane + group('translate(133 -18) scale(-1.23 1.23)',walk.replaceAll(ink,W)),
  handSignal: lane + hand
    +label('5',78,50,28,O,86),
  beacon: hybrid
    +circle(39,39,15,lensRed)+circle(81,39,15,lensRed)+circle(60,79,15,'#373a45'),
  beaconFlash: hybrid
    +circle(39,39,15,lensRed)+circle(81,39,15,'#482426')+circle(60,79,15,'#373a45')+line('M11 29L4 24M11 39H3M11 49L4 54M32 11L29 4M46 11L50 4',4,lensRed),
  solidYellow: road + dash(56) + line('M64 3V117',3.3,Y) + travel(85),
  brokenYellow: road + dash(64) + line('M56 3V117',3.3,Y) + travel(85),
  doubleYellow: road + line('M56 3V117M64 3V117',3.3,Y) + travel(85),
  doubleWhite: road + line('M56 3V117M64 3V117',3.3,W) + travel(85),
  brokenWhite: road + dash(60,W) + travel(85),
  brokenDoubleWhite: road + dash(56,W) + dash(64,W) + travel(85),
  centerTurn: asphalt + line('M36 3V117M84 3V117',2.8,Y) + dash(42) + dash(78) +
    group('translate(39 62) scale(.38 .48)',turnLane.replaceAll(ink,W)) +
    group('rotate(180 60 60) translate(39 62) scale(.38 .48)',turnLane.replaceAll(ink,W))+travel(99),
  stripedMedian: road + path('M58 9L37 114H79Z','none',Y,3) + line('M54 31L66 42M51 44L70 63M47 61L74 88M43 79L76 112M40 96L57 113',3,Y)+travel(93),
  markedCrosswalk: asphalt + line('M14 49V117M106 49V117M16 52H104',4,W) + travel(60,91)
    +[15,28,41,54,67,80,93,106].map(x=>rect(x-4,13,8,23,W)).join(''),
  bikeLane: asphalt + line('M17 3V117M77 3V117M109 3V117',2.8,W) + travel(46)
    +group('translate(76.2 51) scale(.28 .43)',bike.replaceAll(ink,W))+path('M90 61V43H85L93 31L101 43H96V61Z',W),
  railMarking: road+line('M15 20H105M15 100H105M41 26L79 94M41 94L79 26',5,W)
    +label('R',71,30,20,W,32)+label('R',71,30,20,W,88),

  // Shapes, colors and reference examples
  octagon: path(octagon,R,W,2),
  triangle: path(triangle,R,W,1.8)+path('M21 29H99L60 96Z',W),
  diamond: warning(''),
  yellowCircle: circle(60,60,57,Y,ink,1)+circle(60,60,52,Y,ink,2),
  yellowSchool: school.replaceAll(F,Y),
  noPavement: panel(label('NO',29,21,26)+label('PARKING',53,20,72)+label('ON',78,20,28)+label('PAVEMENT',100,19,74)),
  throughTraffic: panel(label('THRU',54,22,63,W)+label('TRAFFIC',77,22,84,W),117,73,guideGreen,W),
  verticalOneWay: panel(label('ONE',39,28,57)+label('WAY',68,28,62)+group('translate(13 57) scale(.79 .56)',arrow())),
  noRightRed: panel(label('NO RIGHT',30,20,69)+label('TURN',54,21,46)+label('ON RED',78,21,62)+label('AFTER STOP',102,17,73)),
  noPass: panel(label('DO',37,27,36)+label('NOT',69,27,52)+label('PASS',101,27,64)),
  pedBars: warning(group('translate(7 -1) scale(.9)',walk)+line('M33 75H45M64 75H87M46 87H74',3)),
  roundSpeed: besideSpeed(circleArrows),
  sharpLeftSpeed: besideSpeed(group('translate(113 9) scale(-.85 .85)',rightTurn)),
  toInterstate: toRoute,
  eastGuide: compass(true),
  westGuide: compass(false),
  distanceGuide: panel(label('Decatur',52,18,65,W,45)+label('4',52,18,12,W,98)+label('Atlanta',77,18,61,W,43)+label('12',77,18,21,W,94),117,75,guideGreen,W),
  bikeWay: panel(group('translate(15 -5) scale(.75)',bike.replaceAll(ink,W))+label('BIKE ROUTE',77,17,91,W)+group('translate(32 66) scale(.47)',arrow(W)),117,109,guideGreen,W),
  parkArrow: panel(label('PARKING',57,22,94,guideGreen)+group('translate(37 50) scale(.4)',arrow(guideGreen)),117,70,W,guideGreen),
  services: panel(label('FOOD  •  PHONE',31,14,92,W)+label('GAS  •  LODGING',48,14,94,W)
    +label('HOSPITAL',65,14,65,W)+label('CAMPING',82,14,60,W)+label('NEXT RIGHT',103,16,88,W),117,109,blue,W),
  camping: service(path('M14 94L64 20L70 24L25 94ZM94 94L49 24L55 20L106 94Z',W)+path('M34 94L60 50L86 94Z',W),true),
  picnic: service(line('M27 41H93M16 60H104M45 42L27 91M75 42L93 91',9,W)),
  hospitalLeft: service(label('H',90,84,64,W),true),
  expressOpen: passSign('ENTRANCE'),
  expressClosed: passSign('CLOSED'),

  // Construction and maintenance signs and signals
  detourAhead: streetWork(label('DETOUR',58,17,64)+label('1000 FT',77,17,55)),
  workLength: panel(label('ROAD',42,18,48)+label('CONSTRUCTION',65,19,96)+label('5 MILES',88,19,62),117,90,O),
  workAhead: streetWork(label('ROAD',49,16,37)+label('CONSTRUCTION',65,15,86)+label('1500 FT',81,15,49)),
  flaggerDistance: streetWork(label('FLAGMAN',58,18,74)+label('500 FT',77,17,51)),
  workLane: streetWork(workTaper),
  fines: panel(rect(20,6,80,21,O)+label('WORK ZONE',21,15,72)+label('SPEEDING',45,17,65)
    +label('FINES',64,17,45)+label('INCREASED',82,17,70)+label('MINIMUM FINE',96,12,68)+label('$100',111,17,37)),
  barricade: rect(11,37,8,78,grey)+rect(101,37,8,78,grey)+stripes+group('translate(0 22)',stripes)
    +group('translate(22 -5) scale(.63)',panel(label('ROAD',55,31,78)+label('CLOSED',87,30,96),117,85))
    +group('translate(33 43) scale(.45)',panel(label('DETOUR',54,23,94)+group('translate(29 33) scale(.65)',arrow()),117,74,O)),
  drum: rect(21,102,78,10,ink,2)+path('M27 102L33 16H87L93 102Z',O,ink,1)+path('M31 34H89L90 50H30ZM29 69H91L92 85H28Z',W),
  mergeBoard: rect(54,78,12,36,grey)+rect(3,23,114,63,ink,4,W,1.5)
    +[[19,54],[35,54],[51,54],[67,54],[83,54],[99,54],[31,43],[43,32],[31,65],[43,76]]
      .map(([x,y])=>circle(x,y,4.6,amber)).join(''),
  slowPaddle: rect(56,54,8,62,grey)+group('translate(17 2) scale(.72)',path(octagon,O,ink,2)+group('translate(4 4) scale(.93)',path(octagon,'none',ink,3))+label('SLOW',73,35,94)),
  stopPaddle: rect(56,54,8,62,grey)+group('translate(17 2) scale(.72)',stop),

  // Signals, pedestrian controls and hybrid beacons
  greenStraight: housing + group('rotate(90 60 95)',arrowLens(green,95)),
  yellowRight: housing + group('rotate(180 60 60)',arrowLens(amber,60)),
  rightOnly: panel(turnRightOnly),
  walkWord: pedestrianPlate(label('WALK',73,36,96,W)),
  waitHand: lane+group('translate(12 0)',hand),
  waitWord: pedestrianPlate(label('DON’T',56,31,88,O)+label('WALK',86,31,82,O)),
  flashWord: group('translate(17 17) scale(.72)',pedestrianPlate(label('DON’T',56,31,88,lensRed)+label('WALK',86,31,82,lensRed)))+shine(60,60,23,lensRed),
  pushButton: panel(label('PUSH BUTTON',28,15,73)+label('TO CROSS',45,15,57)+group('translate(37 34) scale(.38)',arrow())
    +circle(60,87,17,grey,ink,2)+circle(60,87,12,'#c4c8cc',W,2)),
  beaconDark: hybridYellow+circle(60,79,15,grey),
  beaconYellowFlash: hybridYellow+circle(60,79,15,amber)+shine(60,79,15,amber),
  beaconYellow: hybridYellow+circle(60,79,15,amber),

  // Markings and junctions
  crosswalkLines: asphalt+line('M3 38H117M3 67H117',4,W)+smallCar(81,97)
    +group('translate(0 23) scale(.5)',walk.replaceAll(ink,W)),
  unmarkedWalk: asphalt+[[0,0],[86,0],[0,84],[86,84]].map(([x,y])=>rect(x,y,34,36,'#d9d5cb')+rect(x===0?0:96,y===0?0:94,24,26,'#8fb279')).join('')
    +line('M58 0V36M58 84V120M0 58H34M86 58H120',2,Y)+smallCar(74,103)+group('translate(45 58) scale(.37)',walk.replaceAll(ink,W)),
  stopBar: asphalt+line('M60 48V117',2.6,Y)+line('M61 53H114',5,W)+smallCar(85,88),
  brokenCenter: road+dash(60)+travel(84)+group('rotate(180 60 60)',travel(84)),
  edgeWhite: asphalt+line('M92 3V117',4,W)+dash(19,W)+travel(56),
  medianLeft: divider+smallCar(79,91)+smallCar(39,29,180),
  fourLane: road+line('M57 3V117M63 3V117',3,Y)+dash(35,W)+dash(85,W)+smallCar(96,82)+smallCar(24,32,180),
  bikeTurn: asphalt+line('M10 3V117M54 3V117M74 3V117M110 3V117',2.4,W)+smallCar(92,94)
    +group('translate(108 9) scale(-.31 .55)',turnLane.replaceAll(ink,W))
    +group('translate(51 43) scale(.215 .43)',bike.replaceAll(ink,W))+path('M62 50V33H58L64 22L70 33H66V50Z',W),
  roundSingle: trafficCircle(false),
  roundMulti: trafficCircle(true),
  gore: asphalt + path('M12 117V3H69V117Z','#656974')+line('M11 4V116M65 4V116M65 24L110 116',3,W)
    +line('M68 51L77 62M68 70L88 93M68 90L89 115',3,W)+smallCar(43,86),
  hovEntry: road+diamondMark+dash(60,W)+smallCar(83,79),
  hovSolid: road+diamondMark+line('M57 3V117M64 3V117',3,W)+smallCar(83,79),
  hovAtlanta: panel(rect(19,5,82,37,ink)+line('M60 10L81 23L60 36L39 23Z',3.6,W)
    +label('HOV',66,25,61)+label('2+',91,31,40)+label('ONLY',109,19,57)),
  hovHours: panel(rect(19,5,82,26,ink)+path('M60 7L76 18L60 29L44 18Z','none',W,2.3)
    +label('HOV 2+',53,24,68)+label('ONLY',74,21,49)+label('6–9 AM',91,17,57)+label('MON–FRI',107,15,63)),
  diverging: rect(2,2,116,116,'#8bb281',6)+line('M1 50H119M1 70H119',16,grey)+line('M1 50H119M1 70H119',1.2,W)
    +line('M44 119V98L76 78V42L44 22V1M76 119V98L44 78V42L76 22V1',20,'#545968')
    +line('M76 119V98L44 78V42L76 22V1',1.6,W)+path('M38 58L44 46L50 58ZM70 63L76 75L82 63Z',W)+smallCar(76,106),

  // Vehicle, cyclist and railroad signals
  driverLeft: driverArm('H5'),
  driverRight: driverArm('V23'),
  driverStop: driverArm('V87'),
  riderLeft: rider+arm('M50 47H10'),
  riderRight: rider+arm('M50 47H25V18'),
  riderAlt: rider+arm('M70 47H110'),
  riderStop: rider+arm('M50 47H25V76'),
  bikeClearance: panel(rect(6,9,108,24,Y)+label('STATE LAW',26,17,83)+label('3 FEET',65,34,85)+label('MINIMUM',85,19,79)
    +label('PASSING BIKES',102,13,89),116,110),
  amberBus: bus(amber),
  redBus: bus(lensRed)+group('translate(2 45) scale(.26)',stop),
  emergencyShoulder: group('translate(-4 0) scale(.94)',rearCar(W)+rect(53,24,39,7,ink)+aheadFlasher(60,26,'#0b59fc')+aheadFlasher(86,26,lensRed))
    +line('M20 15V100',3,W),
  hazards: rearCar()+aheadFlasher(44,65,amber)+aheadFlasher(101,65,amber),
  brakeLights: rearCar()+rect(37,61,16,8,lensRed,2)+rect(93,61,16,8,lensRed,2)+rect(61,52,23,4,lensRed),
  signalLeft: rearCar()+aheadFlasher(44,65,amber),
  threeTracks: group('translate(6 -12) scale(.9)',crossbuck)+group('translate(18 56) scale(.7)',panel(label('3',63,27,17)+label('TRACKS',82,18,75),96,60)),
  gateDown: rect(23,12,6,101,grey)+rect(5,25,43,18,ink,5)+circle(16,34,6,lensRed)+circle(37,34,6,'#663131')
    +rect(13,53,26,24,grey,4)+rect(24,60,91,9,W,1,ink,1)+[33,55,77,99].map(x=>path(`M${x} 60h11l-5 9h-11Z`,R)).join('')
    +[43,72,105].map(x=>circle(x,56,4,lensRed,ink,1)).join(''),
  railHelp: panel(label('REPORT PROBLEM',30,15,95,W)+label('OR EMERGENCY',45,15,88,W)
    +label('1-800-555-01XX',64,17,92,W)+label('X-ING   123 456 A',83,15,93,W)+label('RAILROAD',100,12,57,W),117,103,blue,W),
}

export function signSVG(id) {
  const face = /^speed\d{1,3}$/.test(id) ? speed(id.slice(5)) : Object.prototype.hasOwnProperty.call(drawings,id) ? drawings[id] : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 120 120" fill="${ink}" stroke="none">${face}</svg>`
}

// Original scenarios keyed to Georgia DDS, Drivers’ Manual §7. Some prompts
// apply right-of-way and turning rules from §5 to signs in the handbook.
const questions = [
  ['hovAtlanta','Carpool lane','This high-occupancy vehicle sign has no hours posted. Which ordinary passenger car meets its occupancy rule on Sunday?',
    ['A solo car with a Peach Pass','A driver with one passenger','A solo electric car with an alternative fuel plate'],1,
    'Count the driver. Two people meet this posted requirement. The federal alternative fuel exemption expired September 30, 2025.','gdot-afv'],
  ['north85','Interstate direction','The Connector splits ahead. Which route and direction does this panel identify?',
    ['I-85 North','I-75 North','Exit 85 for North Avenue'],0,
    'Read the shield and compass direction together. Look for the lane arrows on the full overhead signs well before the split.'],
  ['rampMeter','Red ramp meter','A red meter faces your entrance lane. The freeway itself looks clear. Where do you wait?',
    ['At the far end of the acceleration lane','On the shoulder beside the signal','Behind the stop line until your green'],2,
    'The meter controls releases from the ramp. A green lets you accelerate toward a gap. Through traffic still has priority.','gdot-meter'],
  ['perGreen','Vehicles per green','The car ahead passes the active meter on green under this sign. How many more may take that same green in your lane?',
    ['None','One','Two if the ramp is clear'],0,
    'This example permits one vehicle per green. Stop at the line and wait for the next green for your lane. Read the number at each ramp.','meter-sign'],
  ['meterAhead','Metered ramp ahead','The yellow beacon on this sign flashes. What should you expect around the curve?',
    ['A closed freeway','An active entrance signal and possibly a queue','A crossing for buses only'],1,
    'The flashing warning announces a metered entrance. Check for the back of the line and watch your lane’s signal.','meter-ahead'],
  ['exitOnly','Exit-only lane','This panel is directly above you. You want to stay on the freeway and a long dashed opening is clear to the left.',
    ['Continue in this lane past the exit','Drive along the shoulder until the exit ends','Signal, check and move left safely before the split'],2,
    'The marked lane leaves the freeway. If you cannot move over safely, take the exit and reroute.','exit-guide'],
  ['exitLeft','Left exit','You need the route on this sign. Where should you plan to leave the main lanes?',
    ['On the right because this is an interstate','On the left as marked','On either side of the median'],1,
    'The LEFT plaque and diagonal arrow identify a left exit. Choose a legal lane early. The sign does not permit crossing a restricted lane.','exit-guide'],
  ['rampSpeed','Ramp advisory speed','What does the yellow 30 mean as you enter a curving ramp?',
    ['A minimum speed','A new 30 mph freeway limit','A recommended ramp speed in good conditions'],2,
    'Slow in the deceleration lane before the curve. This yellow sign gives an advisory speed. Poor grip or visibility may call for less.','ramp-advice'],
  ['minSpeed','Posted minimum','On a clear, dry road your vehicle cannot maintain even 40 mph. The lanes are otherwise flowing freely. What is the safer plan?',
    ['Leave at a safe exit and choose a suitable road','Travel on the shoulder','Continue in the left lane with hazard lights'],0,
    'Observe the posted minimum under normal conditions. Slow as needed for safety, including queues, weather and hazards.','s5'],
  ['newRates','New toll rates','A yellow banner appears where the I-85 Express Lanes meet the Extension. What changes?',
    ['The existing toll doubles retroactively','The next facility has its own charge','The lane becomes free after this sign'],1,
    'The original corridor and Extension are priced separately. Take the next available legal exit to avoid continuing into the second facility. The drawing uses an example price.','peach85'],
  ['hotOnly','Temporary occupancy restriction','You are alone with a valid toll pass. An I-85 entrance board now reads HOT 3+ ONLY. May you pay to enter?',
    ['No, stay in the general lanes','Yes, paying overrides the message','Yes, if you plan to take the next exit'],0,
    'This incident message restricts access to carpools of three or more. Follow current lane directions even if your usual trip permits paid solo entry.','pass-faq'],
  ['tollRates','Two toll prices','This example lists a top and bottom price from your entrance. You intend to ride to the last exit of this facility. Which amount applies?',
    ['$1','$5','$4'],2,
    'Peach Pass describes the upper figure as the rate to the next exit and the lower figure as the rate to the last. The prices here are illustrative.','pass-faq'],
  ['roadside511','Georgia 511','You have a flat tire on I-285 and are safely clear of traffic. Nobody is hurt or in immediate danger. What can this number help with?',
    ['A test appointment','Roadside help from a metro Atlanta HERO unit','A toll refund'],1,
    'Dial 511 from safety and request an operator for interstate roadside help. In an emergency, call 911.','ga511'],
  ['expressGate','Reversible lane gate','You see this barrier across an express ramp. Navigation says your direction should be open.',
    ['Go around the end if clear','Move the barrier to the side','Stay out and follow an open route'],2,
    'Never enter a closed or closing reversible lane. The direction can change with demand and the posted schedule is approximate.','s5'],
  ['exitSplit','Painted exit triangle','The striped triangular area has already begun on your right. You need that exit. What is your next move?',
    ['Continue forward and reroute at a later exit','Cross the stripes if no car is beside you','Stop in the triangle for a gap'],0,
    'Follow the marked travel lanes. Leave only at a designated exit and never reverse on the freeway.','s8'],
  ['stop','Stop','There is a stop line several feet before this sign. Where must you first come to a complete stop?',
    ['At the signpost','At the marked line','At the far edge of the crosswalk'],1,
    'Stop before crossing the line, even when you see no traffic. Without a line, stop before the near crosswalk. Without either, stop where you can see traffic before entering.'],
  ['allWay','All-way stop','This plaque sits under a stop sign. You and a car to your right reach the intersection together. Both are going straight. Who goes first?',
    ['You, since you are on its left','Whoever signals first','The driver to your right'],2,
    'Every approach has a stop. Yield to pedestrians, then use arrival order. For two drivers arriving together on crossing streets, the driver on the left yields to the one on the right.','s5'],
  ['yield','Yield','Traffic is approaching closely on the road you want to enter. What does the triangle require?',
    ['Slow and stop if needed to let it pass','Enter at the same speed as traffic','Stop, then take priority over approaching cars'],0,
    'Reduce speed, look for vehicles and pedestrians, and stop if necessary. A gap must be safe enough that entering will not force another driver to brake.'],
  ['noTurnRed','No turn on red','The traffic light is red. You have stopped completely and the way is clear. Can you turn right here?',
    ['Yes, after a second check','Yes, from the curb lane only','No, wait for a signal permitting the turn'],2,
    'This sign cancels the usual permission to turn right after stopping at a circular red. Recheck the crosswalk when the signal changes.'],
  ['doNotEnter','Do not enter','Your navigation app directs you onto a ramp displaying this sign toward you. What should you do?',
    ['Stay out and choose a legal route','Enter if the ramp appears empty','Use only its rightmost lane'],0,
    'The ramp carries traffic toward you. A route suggestion cannot override a regulatory sign.'],
  ['wrongWay','Wrong way','You see this sign facing you just after entering a ramp. What does it mean?',
    ['A detour has ended','You are heading against traffic','The ramp is closed to trucks'],1,
    'You have entered from the wrong direction. Stop as safely as possible, stay clear of oncoming traffic and avoid continuing onto the highway.'],
  ['oneWay','One-way street','This sign points right along a cross street. What does it tell you about that street?',
    ['Only the near lane goes right','Traffic on it moves only to the right','Every driver approaching the junction must turn right'],1,
    'The arrow gives the permitted direction of travel along that street. Still look both ways for pedestrians and other road users.'],
  ['keepRight','Keep right','A narrow traffic island ahead carries this sign. What does it require?',
    ['Pass the island on its right','Take the next street to the right','Use either side if clear'],0,
    'Keep the obstruction to your left as you go by. The diagonal arrow directs movement around the island.'],
  ['speed25','Speed limit 25','What does the number on this white sign represent in Georgia?',
    ['A recommended speed of 25 mph','A maximum of 25 km/h','A maximum of 25 mph in good conditions'],2,
    'US limits use miles per hour. 25 mph is about 40 km/h. Slow further when visibility, traffic or road conditions demand it.'],
  ['speed35','Speed limit 35','Traffic is flowing at 43 mph in clear weather here. What is your legal maximum?',
    ['43 mph if you stay with the group','35 mph','40 mph if passing'],1,
    'A white speed-limit sign is regulatory. Other drivers’ speed does not raise your limit or give you a passing allowance.'],
  ['speed15','Speed limit 15','A foggy curve makes 15 mph too fast to see and stop safely. What should you do?',
    ['Hold 15 mph to avoid slowing traffic','Treat the number as a minimum','Reduce speed below 15 mph'],2,
    'The posted speed is a ceiling. Choose a speed that lets you respond within the distance you can see.'],
  ['noUturn','No U-turn','What movement does the red slash specifically forbid?',
    ['Reversing your direction with a U-turn','Turning left into the cross street','Moving into the left lane'],0,
    'The curved arrow comes back toward you. The slash prohibits that exact movement. Check other controls for left-turn restrictions.'],
  ['noRight','No right turn','Your light is green and no one is crossing. What does this sign prohibit?',
    ['Turning right only while the light is red','Entering the right lane','Turning right at this intersection'],2,
    'The slash across a right-angle arrow prohibits the turn even on green. Continue by a legal route.'],
  ['noLeft','No left turn','Which maneuver does this sign prohibit?',
    ['Passing on the left','Turning left at the intersection','Changing to the left lane'],1,
    'The bent arrow shows a left turn. A red circle and diagonal slash forbid the movement shown inside.'],
  ['noBicycles','No bicycles','What does this sign tell a bicyclist?',
    ['Bicycle travel is prohibited here','Walkers must use the bicycle lane','Bicycles may ride only on the shoulder'],0,
    'The bicycle inside the red prohibition symbol identifies which road users may not enter. Regulatory signs apply to cyclists too.'],
  ['noTrucks','No trucks','Which restriction does this sign impose?',
    ['Trucks must stay in the right lane','Trucks may not enter this road','Trucks may enter but cannot pass'],1,
    'A truck crossed out in red indicates a truck restriction. A yellow truck sign would instead warn of a possible hazard.'],
  ['noParking','No parking','What does a crossed-out P prohibit?',
    ['Passing a slower vehicle','Picking up passengers on every street','Parking in the marked area'],2,
    'The letter P stands for parking. Check nearby signs and arrows for the extent of the restriction.'],
  ['slower','Slower traffic keep right','You are going more slowly than most drivers on a road with several lanes in your direction. Where should you normally travel?',
    ['In the right lane when clear','In the lane closest to the median','In the shoulder lane'],0,
    'In the US, the outside lane on a multilane road is usually on the right. Move right when safe and leave the left lane available for passing.'],
  ['reducedSpeed','Reduced speed ahead','Which action does this message call for?',
    ['Reduce to exactly 25 mph','Begin slowing for a lower limit ahead','Hold speed until a police officer directs you'],1,
    'Look for the next speed-limit sign. Plan your deceleration so you meet the lower limit on entering that zone.'],
  ['schoolSpeed','School speed limit','The yellow lamps above this sign are flashing, but no children are visible. What is the posted maximum?',
    ['20 mph','The regular limit unless children are in sight','20 km/h'],0,
    'Flashing lights activate this posted school-zone limit. Check each sign because the speed and conditions can vary by location.'],
  ['turnOnly','Left turn only','This sign hangs over your lane. The light permits traffic to move, and you want to go straight. What is allowed from this lane?',
    ['Straight or left','Straight if no one else is turning','Left only'],2,
    'An ONLY arrow assigns the lane to that movement. If you cannot change lanes legally and safely in advance, follow the arrow and reroute.'],
  ['eitherLane','Straight or left','This overhead sign applies to your lane. Which movements are permitted when the signal allows?',
    ['Straight or left','Straight or right','Left only'],0,
    'Read both arrowheads from the base up. The lane serves through traffic and left turns. A left-turning driver must still yield when required.'],

  ['school','School area','You can see only the five-sided outline of the sign ahead. What should you anticipate?',
    ['A railroad crossing','A school zone or school crossing','A yield-controlled junction'],1,
    'The pentagon warns of a school area. DDS describes advance placement 150–700 feet before the school or crossing. Look for children and separate speed signs.'],
  ['pedestrian','Pedestrian crossing','A vehicle in the next lane stops for someone crossing here. You cannot see the person. What should you do?',
    ['Pass slowly if your lane looks clear','Proceed after sounding the horn','Stop behind the crosswalk and do not pass'],2,
    'The stopped vehicle may hide a pedestrian. Never overtake a vehicle stopped for someone crossing at a crosswalk.'],
  ['railroad','Railroad ahead','Which hazard does this round yellow sign announce?',
    ['Railroad tracks ahead','A road closed to vehicles','An intersection with four stop signs'],0,
    'Slow down, look and listen for trains, and prepare to stop. The round warning comes before the tracks. Never try to beat a train.'],
  ['crossbuck','Railroad crossing','You approach this crossbuck without gates or signals. What must you do?',
    ['Cross promptly unless a flagger tells you to stop','Yield to trains and cross only when clear','Treat it as a warning of tracks several blocks ahead'],1,
    'A crossbuck identifies the crossing itself. Slow down, look and listen in both directions, and verify that you can clear every track.'],
  ['tracks','Multiple tracks','One train has just passed this crossing. What does the lower plaque tell you?',
    ['There are two road lanes ahead','The next crossing is two miles away','There is a second track to check before crossing'],2,
    'A train on the near track can hide another one. Check both directions on every track. Wait for all warnings to stop and gates to rise before proceeding safely.'],
  ['curveRight','Right curve','What change in the road does this yellow diamond predict?',
    ['A right turn is required at the next junction','A lane joins from the right','The road curves to the right'],2,
    'A curved arrow follows the road’s alignment. Adjust your speed before entering the bend and stay within your lane.'],
  ['curveLeft','Left curve','What is the correct response to this sign?',
    ['Move into the left lane','Adjust speed before a bend to the left','Prepare for a left-turn-only lane'],1,
    'The road bends left. On a two-way road, keep to the right of the centerline through the entire curve.'],
  ['sharpRight','Sharp right turn','How does this right-angle arrow differ from a smoothly curved arrow?',
    ['It warns of a sharper turn to the right','It indicates a right-turn lane ending','It requires a turn onto a side road'],0,
    'A sharp change of alignment needs extra speed control before steering. A yellow diamond warns about the road ahead.'],
  ['reverseTurn','Reverse turn','Read the arrow from the bottom. What comes first?',
    ['A sharp left, then a sharp right','A right turn followed by a dead end','A sharp right, then a sharp left'],2,
    'Trace the stem upward. The first change is to the right and the next is to the left. Reduce speed before the first turn.'],
  ['winding','Winding road','What should you expect beyond this sign?',
    ['One turn followed by a straight road','A series of bends','A slippery surface only during rain'],1,
    'A winding arrow means successive curves. Maintain a controlled speed and avoid cutting across the centerline.'],
  ['advisory','Advisory speed','What does the yellow 25 MPH plaque below the curve sign mean?',
    ['The minimum speed through the bend','A new speed limit for the whole road','A recommended speed for this curve'],2,
    'The yellow plaque advises a speed for the hazard. Slow before the curve, stay within the legal limit and reduce speed further if conditions warrant.'],
  ['chevron','Chevron','Several of these signs line the outside of a bend. How should you read them?',
    ['Follow the bend to the right','Take the next exit to the right','The right lane ends here'],0,
    'Chevrons show the direction of a curve. Follow the alignment while remaining in your lane.'],
  ['sideRoad','Side road','What does the short bar on the right represent?',
    ['A lane ending on the right','A mandatory right turn','A side road entering from the right'],2,
    'The main route continues straight. Scan right for vehicles entering or crossing your path.'],
  ['angledRoad','Angled side road','What does this warning indicate?',
    ['A side road joins at an angle','An uphill grade','A lane shifts to the left'],0,
    'The diagonal branch marks an angled intersection. The joining traffic may be harder to see than at a square corner.'],
  ['crossRoad','Crossroad','What can you infer from this sign alone?',
    ['Everyone must stop','A road crosses yours ahead','Your road has priority'],1,
    'The black cross warns of an intersection. Check actual signs, signals and approaching traffic to determine priority.'],
  ['roadEnds','T intersection','What will happen to the road you are following?',
    ['It ends at a cross street','It becomes a one-way street','An extra through lane opens'],0,
    'There is no through road at a T. Slow down and prepare to stop or yield before turning left or right.'],
  ['narrowBridge','Narrow bridge','What is the warning here?',
    ['The road divides around an island','Clearance above the road is limited','A narrow bridge lies ahead'],2,
    'The sides pinch inward, showing reduced width. Approach cautiously, stay in your lane and allow space for opposing traffic.'],
  ['softShoulder','Soft shoulder','You need space to pass a vehicle waiting to turn. What does this warning tell you?',
    ['Use the shoulder only for passing','The shoulder may not support your vehicle','A paved passing lane opens soon'],1,
    'A soft shoulder may give way or pull your wheels off course. Stay on the roadway and reserve the shoulder for emergencies.'],
  ['roughDip','Dip','Which road feature should you prepare for?',
    ['A low spot in the pavement','A long downhill grade','A raised speed hump'],0,
    'Ease off before the depression so the vehicle stays under control as the pavement drops and rises.'],
  ['bump','Bump','What should you do as you approach this warning?',
    ['Prepare to drive under a low bridge','Slow before a raised area of pavement','Drive on the shoulder to avoid a dip'],1,
    'A bump is a rise in the surface. Reduce speed before reaching it and keep your path steady.'],
  ['twoWay','Two-way traffic','After leaving a one-way section, which traffic pattern should you expect?',
    ['Both lanes run forward','The oncoming lane will be on your right','Traffic can approach in the lane to your left'],2,
    'The opposing arrows warn of two-way traffic. Keep right, especially after turns where an old left-driving habit may return.'],
  ['dividedBegins','Divided highway begins','Where is the black median symbol relative to your approach?',
    ['Ahead, where traffic splits around a divider','Behind, where a divider ends','On the shoulder of a one-way street'],0,
    'Read upward from the bottom. The median starts ahead, so follow your lane to the right of the divider.'],
  ['dividedEnds','Divided highway ends','What change in separation does this sign show?',
    ['A new divider will separate the directions','The median ends and opposing traffic comes closer','A second lane opens on your right'],1,
    'The black divider is at the bottom, where you approach. Ahead, opposing lanes share an undivided road. Stay right of the centerline.'],
  ['clearance','Low clearance','Your rental truck and load measure 12 feet 8 inches high. What should you do here?',
    ['Proceed slowly under the center','Proceed if the truck itself is under 12 feet','Use another route'],2,
    'The underpass has 12 feet 6 inches of vertical clearance. The entire load exceeds that height by two inches.'],
  ['hill','Steep hill','What driving technique is particularly useful for this hazard?',
    ['Coast in neutral','Select a lower gear to control downhill speed','Hold the brakes hard throughout the descent'],1,
    'Slow before the steep downgrade. Engine braking in a suitable lower gear helps prevent the brakes from overheating.'],
  ['slippery','Slippery when wet','Light rain starts after a long dry spell. What should you expect here?',
    ['A winding road with normal grip','Extra traction during the first minutes','Reduced grip, especially early in the rain'],2,
    'Water mixed with road residue can make the first part of a shower particularly slippery. Slow down, increase following distance and steer gently.'],
  ['merge','Merge from right','What distinguishes this sign from an added-lane warning?',
    ['Traffic from the right joins your traffic stream','The entering lane continues separately','Your own lane must turn right'],0,
    'The black lines join. Check mirrors, anticipate merging vehicles and make room when safe. Traffic entering must yield to traffic already on the highway.'],
  ['laneEnds','Right lane ends','You are driving in the right lane. What does this symbol indicate?',
    ['An extra lane starts on the right','Traffic enters from the left','The right lane ends, so plan a safe merge left'],2,
    'The right boundary tapers inward and the dashed divider ends. Check mirrors and blind spots, signal and merge into a safe gap.'],
  ['addedLane','Added lane','What do the two separate arrowheads show?',
    ['Both lanes must immediately merge','Entering traffic has its own additional lane','The right lane is for exits only'],1,
    'The paths stay separate. Expect an additional lane from the right and watch for drivers who may change lanes.'],
  ['signalAhead','Traffic signal ahead','What does this yellow sign require you to anticipate?',
    ['A signal-controlled intersection','An immediate stop at this sign','A railroad crossing with lights'],0,
    'This is an advance warning. Slow down, look ahead for a queue and follow the actual signal at the intersection.'],
  ['stopAhead','Stop ahead','Where should you plan to stop?',
    ['At this yellow diamond','At the stop control ahead','Only if another driver is present'],1,
    'The pictured octagon warns of an upcoming STOP sign. Start slowing now and stop at the marked line if present.'],
  ['yieldAhead','Yield ahead','What does the small inverted triangle tell you?',
    ['A yield sign is coming up','You have priority over joining traffic','A stop is mandatory at the diamond'],0,
    'Slow down and look for conflicts before reaching the yield sign. Prepare to stop if there is no safe gap.'],
  ['roundabout','Roundabout','At this Atlanta roundabout, which way do vehicles circulate?',
    ['Clockwise around an island on your right','Either direction depending on the exit','Counterclockwise around an island on your left'],2,
    'Choose your lane early, stop for pedestrians and yield to vehicles circulating from your left. Enter to the right, then signal before exiting.'],
  ['noPassing','No-passing zone','This pennant appears on the left shoulder. When must a pass be complete?',
    ['By the time you reach the pennant','By the next intersection','Before you reach the next speed sign'],0,
    'The sideways pennant marks the beginning of the no-passing zone. Do not start a pass unless you can return safely before the zone.'],
  ['bicycle','Bicycle crossing','How should you interpret a bicycle in a yellow diamond?',
    ['Bicycles must leave the road','Only bicycles may use your lane','Bicyclists may cross or enter ahead'],2,
    'The diamond warns about possible conflicts. Check the road edges and look for cyclists before turning or moving across a bike lane.'],
  ['deer','Deer crossing','A deer runs across the road beyond this sign. What should you do?',
    ['Swerve into the opposing lane','Slow under control and watch for more deer','Accelerate as soon as it crosses'],1,
    'More animals may follow. Scan both shoulders and brake steadily while keeping control of your lane.'],
  ['roadWork','Road work','What does the orange background tell you before the words are legible?',
    ['A work zone or temporary construction hazard lies ahead','A permanent school zone begins here','There is a service area nearby'],0,
    'Expect workers, equipment, stopped vehicles or changing lane layouts. Slow down and obey temporary speed limits and directions.'],
  ['flagger','Flagger ahead','You see this orange symbol, then a worker with a STOP paddle. A traffic light farther ahead is green. What do you do?',
    ['Proceed on green if no equipment is moving','Drive past the worker at walking speed','Stop as the flagger directs'],2,
    'A flagger controls movements through a work zone. Wait for instructions to proceed, even if a distant traffic signal is green.'],
  ['roadClosed','Road closed','The road ahead looks empty beyond a barrier marked with this sign. May you go around it?',
    ['Yes, if you are a local resident','No, use an available legal route','Yes, if no one is working'],1,
    'A road closure prohibits entry even when a hazard is hidden. Watch for detour instructions.'],
  ['detour','Detour','What does the arrow on this orange sign indicate?',
    ['A permanent one-way street','The temporary route around a closure','A new entrance to the interstate'],1,
    'The sign directs traffic right around work or another obstruction. Follow the temporary route and continue to obey intersection controls.'],
  ['slowMoving','Slow-moving vehicle','You see this orange triangle with a red border on the back of a vehicle. What should you expect?',
    ['A vehicle traveling under 25 mph','An oversize vehicle traveling over 55 mph','A vehicle transporting hazardous cargo'],0,
    'The gap can close rapidly as you approach a slow-moving vehicle. Ease off early and pass only when legal and safe.'],
  ['interstate','Interstate route','What does 75 identify on this red, white and blue shield?',
    ['Exit 75','A 75 mph maximum','Interstate 75'],2,
    'The shield names the interstate route. Check separate speed-limit signs and green guide signs for exits.'],
  ['usRoute','US highway','What route does this black-and-white shield identify?',
    ['US Route 41','Georgia State Route 41','Interstate 41'],0,
    'A white shield identifies a US numbered highway. Georgia state routes usually use the state outline.'],
  ['stateRoute','Georgia state route','Which road does this marker identify?',
    ['US Route 38','Georgia State Route 38','Interstate 38'],1,
    'Recognize the Georgia outline around the number. It identifies a state highway, while the red and blue shield identifies an interstate.'],
  ['junction','Route junction','What does JCT above a pair of route markers mean?',
    ['The first route is closed','These are the next two exit numbers','The indicated highways meet or cross ahead'],2,
    'JCT stands for junction. Watch for directional arrows to choose the appropriate lane for your route.'],
  ['milepost','Mile marker','You need to report a breakdown. What location detail does this narrow green marker give you?',
    ['44 miles to your exit','Your position near mile 44 on this route','44 miles to the next fuel stop'],1,
    'Report the road, direction of travel and nearest mile marker. Mile numbers generally increase northward or eastward.'],
  ['exit','Exit number','Which interpretation of this green sign is correct?',
    ['Exit 44 branches off to the right','The next exit is 44 miles away','You are entering Route 44'],0,
    'The arrow shows the exit path and 44 identifies the exit. If you miss the split, continue to another exit instead of backing up.'],
  ['bikeRoute','Bicycle route','How does this green sign differ from a bicycle symbol painted inside a bike lane?',
    ['It reserves this entire road for bicycles','It directs bicycles onto the sidewalk','It identifies a designated bicycle route'],2,
    'A green guide sign identifies a bicycle route. Expect cyclists along the road and check for a marked bicycle lane separately.'],
  ['hospital','Hospital','What service does the white H on blue identify?',
    ['Highway patrol','Hospital','Hotel'],1,
    'Blue and white signs direct drivers to services. The letter H identifies a hospital.'],
  ['parking','Public parking','What does the green sign direct you toward?',
    ['A passing lane on the right','A reserved pickup area','Public parking to the right'],2,
    'The P identifies parking and the arrow gives its direction. Check individual spaces for restrictions before parking.'],

  ['redLight','Steady red','You intend to continue straight. This light is steady and the intersection is empty. What should you do?',
    ['Come to a full stop and wait for green','Proceed after yielding as at a stop sign','Coast through if the crosswalk is clear'],0,
    'A steady circular red holds through traffic. Stop at the line, or before the crosswalk or intersection if there is no line.'],
  ['yellowLight','Steady yellow','You are approaching at a speed that lets you stop safely before the line when the light turns steady yellow. What now?',
    ['Accelerate before the red','Slow and stop before the line','Continue at the same speed regardless of distance'],1,
    'Steady yellow warns that the light is changing to red. Stop if you can do so safely. If already in the intersection, clear it safely.'],
  ['greenLight','Circular green','The light turns green while a vehicle ahead still blocks the far side of the intersection. What should you do?',
    ['Enter behind the last car','Drive into the crosswalk to reserve space','Wait until you can clear the intersection'],2,
    'A green signal permits movement only when the path is safe and clear. Allow vehicles and pedestrians already crossing to finish.'],
  ['redFlash','Flashing red','This red lamp is flashing at an intersection. What action matches it?',
    ['Stop fully, yield, then proceed when safe','Wait for a steady green in all cases','Slow down without stopping if clear'],0,
    'Treat flashing red like a stop sign. Check for pedestrians and traffic. Other approaches may have flashing yellow.'],
  ['yellowFlash','Flashing yellow','How should you respond to a flashing circular yellow light?',
    ['Stop and wait for the signal to change','Slow down, check carefully and proceed when safe','Continue at full speed because cross traffic must stop'],1,
    'Flashing yellow calls for caution. Reduce speed and be prepared to stop for a conflict.'],
  ['yellowArrowFlash','Flashing yellow arrow','The left arrow is flashing yellow and an oncoming car is approaching. What does your turn require?',
    ['A complete stop followed by immediate priority','An immediate turn while opposing traffic has red','Yield to oncoming traffic and pedestrians before turning'],2,
    'A flashing yellow arrow is a permissive turn. Opposing traffic may still have green. Wait for a safe gap.'],
  ['greenArrow','Green left arrow','A pedestrian is still crossing the street you are turning into. What does this green arrow allow?',
    ['A left turn after the path is clear','An immediate turn ahead of the pedestrian','A choice of left or straight on the arrow alone'],0,
    'The arrow permits movement in its direction. Stop for pedestrians and yield to anyone still in the intersection.'],
  ['yellowArrow','Steady yellow arrow','A steady yellow left arrow appears after a green arrow. What is happening?',
    ['A protected left turn is just beginning','The protected movement is ending','A left turn is permitted after a mandatory stop'],1,
    'Prepare to stop if you can safely. If you have already entered, clear the intersection carefully. A flashing yellow arrow has a different meaning.'],
  ['darkSignal','Signal outage','All the traffic lights at a regular intersection are completely dark. No officer is directing traffic. What is the Georgia rule?',
    ['Treat every approach as having a stop sign','Give priority only to the busier street','Slow down as at a flashing yellow light'],0,
    'Stop completely and apply all-way-stop priority. If the signals are flashing instead, obey the flashing color facing you.'],
  ['redLane','Red lane signal','This red X appears overhead above an otherwise empty lane. May you travel under it?',
    ['Yes, to complete a pass','Yes, when the lane looks clear','No, the lane is closed to your direction'],2,
    'A red X prohibits travel in the lane beneath it. On a reversible roadway, that lane may carry opposing traffic.'],
  ['yellowLane','Steady yellow lane signal','A steady yellow X appears over the reversible lane you are using. What should you do?',
    ['Wait there for a left turn','Clear the lane as soon as safely possible','Stay until the X turns red'],1,
    'A steady yellow X warns that the lane is closing. Check mirrors and blind spots, signal and move to an open lane.'],
  ['yellowLaneFlash','Flashing yellow lane signal','A yellow X is flashing over a reversible lane. According to Georgia DDS, which movement does that permit?',
    ['Traveling straight through','Using the lane to turn left','Passing a stopped vehicle on the right'],1,
    'A flashing yellow X permits a left turn. Watch for conflicting traffic and yield as required. A steady yellow X means clear the lane.'],
  ['greenLane','Green lane signal','What does this downward green arrow over a lane mean?',
    ['The lane below is open in your direction','Drivers must turn at the next intersection','Traffic below must yield to all adjacent lanes'],0,
    'The downward arrow identifies an available lane. Continue to check road markings and obey the intersection signals.'],
  ['walkSignal','Walk signal','You have a green light to turn right and pedestrians facing this signal start to cross your path. What should you do?',
    ['Turn through the gap before they reach your lane','Sound your horn so they wait','Stop and allow them to cross safely'],2,
    'A WALK indication allows pedestrians to start crossing. Check the destination crosswalk before turning, even on a green vehicle signal.'],
  ['handSignal','Flashing hand and countdown','The orange hand is flashing with five seconds left. What does this mean for pedestrians?',
    ['Start crossing if they can finish in five seconds','Do not start, but finish crossing if already in the street','Stop immediately in the roadway'],1,
    'The countdown gives people already crossing time to finish. Drivers must still watch and stop for pedestrians in the crosswalk.'],
  ['beacon','Pedestrian hybrid beacon','Both upper red lights on this pedestrian beacon are steady. What must you do?',
    ['Stop and remain stopped while the lights are steady red','Yield only if a pedestrian is in your lane','Stop briefly and proceed through solid red if clear'],0,
    'Solid double red holds traffic while people cross. Wait for the beacon to change before proceeding.'],
  ['beaconFlash','Flashing pedestrian beacon','The two upper reds now flash alternately at a pedestrian hybrid beacon. The car ahead proceeds. What must you do?',
    ['Follow it without stopping if you see no pedestrian','Wait for a green signal on the beacon','Make your own full stop and proceed only once the crosswalk is clear'],2,
    'Each driver must stop at alternating flashing red. Proceed carefully after pedestrians clear the crosswalk. The beacon returns to dark when finished.'],

  ['solidYellow','Solid yellow on your side','You are driving the blue car. May you cross the yellow lines to pass a slow car here?',
    ['Yes, because one stripe is broken','No, the line nearest you is solid','Yes, when no vehicle is coming'],1,
    'Use the line closest to your lane. Its solid yellow stripe bars passing from your side even with a clear view.'],
  ['brokenYellow','Broken yellow on your side','Which statement applies to the blue car on this two-lane road?',
    ['A pass may be legal if safe and otherwise permitted','Only opposing traffic may pass','Neither direction may pass here'],0,
    'The broken yellow line is on your side. First check sight distance, traffic, posted restrictions and whether the location itself prohibits passing.'],
  ['doubleYellow','Double solid yellow','A driveway is on the left of this two-way road. Which movement may be allowed across the centerlines if otherwise safe and legal?',
    ['Passing a vehicle below the limit','Passing an ordinary car waiting to turn right','Turning left into the driveway'],2,
    'Double solid yellow bars ordinary passing both ways. A lawful left turn across the lines is different. Signal and yield to oncoming traffic and pedestrians.'],
  ['doubleWhite','Double solid white','Your exit is coming up on the other side of these two solid white lines. What should you do?',
    ['Cross after signaling','Wait for a permitted opening or take a later exit','Cross only if the adjacent lane is empty'],1,
    'Solid double white lines prohibit lane changes across them. A missed exit is safer than a prohibited last-second move.'],
  ['brokenWhite','Broken white line','What do the white dashes between these traffic lanes tell the blue car’s driver?',
    ['The lanes carry traffic in opposite directions','The next lane is a shoulder','The lanes run in the same direction'],2,
    'White dashes separate lanes of travel in the same direction. Check mirrors and your blind spot, then change lanes only after signaling and finding a safe gap.'],
  ['brokenDoubleWhite','Double dashed white','An adjacent lane you are eligible to use is separated by double dashed white lines. May you cross here?',
    ['Yes, if clear and other controls permit','No, every double white line forbids crossing','Only in an emergency'],0,
    'Georgia distinguishes dashed and solid pairs. The dashed segment allows access. Check eligibility, lane signals and traffic before moving over.'],
  ['centerTurn','Two-way left-turn lane','What is the center lane with opposing turn arrows for?',
    ['Passing stopped traffic for up to 300 feet','Left turns from either direction','Passing cars turning right'],1,
    'In Georgia, enter this shared lane only to make a left turn and no more than 300 feet before it. Look for drivers entering from the other direction.'],
  ['stripedMedian','Yellow traffic striping','How should the blue car approach this yellow hatched area?',
    ['Keep to its right','Drive over it if the lane is narrow','Use it as a passing lane'],0,
    'Yellow diagonal striping can warn of an obstruction or narrowing roadway. Stay outside the striped area and follow the path on the right.'],
  ['markedCrosswalk','Stop line and crosswalk','You face a steady red light. Which of these markings tells you where to stop?',
    ['The first ladder stripe','The far edge of the ladder markings','The solid white bar before the ladder markings'],2,
    'Keep the front of your vehicle behind the stop line. The row of white stripes marks the pedestrian crossing and must remain clear.'],
  ['bikeLane','Bicycle lane','You need to turn right across this marked lane while a cyclist approaches from behind. What should you do?',
    ['Move in early to block the bicycle lane','Yield to the cyclist before crossing the lane to turn','Turn first because you are ahead'],1,
    'Check your mirror and right blind spot. Georgia allows crossing a bike lane to turn after yielding to cyclists. Do not drive or park in it.'],
  ['railMarking','Railroad pavement marking','Beyond this pavement warning, red railroad lights start flashing. How far before the nearest rail must you stop?',
    ['At least 15 feet and no more than 50 feet','At least 5 feet and no more than 10 feet','At least 75 feet and no more than 100 feet'],0,
    'The X and two R letters warn of tracks. Stop 15 to 50 feet from the nearest rail when the warning activates. Wait until signals stop, gates rise and all tracks are clear.','s5'],

  ['octagon','Octagon','A sign is too dirty to read. What can you tell from its eight sides?',
    ['You must make a full stop','Stop only for crossing traffic','Expect a lower speed limit'],0,
    'Recognize a stop sign by its outline. Look for the stop line or near crosswalk before you reach the sign.'],
  ['triangle','Inverted triangle','You recognize this outline at the mouth of a ramp. Which rule applies?',
    ['Stop even if the highway is empty','Give priority to conflicting traffic','You have priority over merging traffic'],1,
    'The downward triangle means yield. Reduce speed to suit conditions and stop if needed to give way.'],
  ['diamond','Yellow diamond','You see this sign from too far away to read the symbol. What does its shape and color tell you?',
    ['A state route starts here','Roadside services are available','Watch for a hazard or a change ahead'],2,
    'Yellow diamonds warn you. Start looking for what might change in the roadway or traffic pattern.'],
  ['yellowCircle','Round warning','Even with the lettering obscured, this round yellow sign tells you to prepare for what?',
    ['A roundabout','A railroad crossing','A school crossing'],1,
    'The round railroad warning appears before the tracks. Slow down, look and listen in both directions.'],
  ['yellowSchool','Yellow school sign','Does a yellow background change the meaning of this pentagon compared with a fluorescent yellow-green one?',
    ['Yes, yellow means an ordinary pedestrian crossing','No, both warn of school activity','Yes, yellow is a playground marker only'],1,
    'Both colors can warn of a school area or crossing. Look for children and check separate speed restrictions.'],
  ['noPavement','No parking on pavement','A tall white rectangular sign carries this instruction. How should you classify it?',
    ['A suggested parking location','An advance warning about the road surface','A regulation you must obey'],2,
    'Vertical white rectangles commonly regulate conduct. Leave the paved road clear and find a legal parking place.'],
  ['throughTraffic','Through traffic','What is the usual job of a wide green sign like this one?',
    ['Help you follow a route','Warn of a construction hazard','Set a new speed limit'],0,
    'Green horizontal rectangles commonly guide traffic. Look for arrows and lane markings directing you along the route.'],
  ['verticalOneWay','Direction of travel','You want to turn left onto the street identified by this sign. Can you?',
    ['Yes, after a stop','No, traffic there moves right only','Yes, if you use the closest lane'],1,
    'Read the arrow on a one-way sign in either rectangular format. Enter only in the permitted direction.'],
  ['noRightRed','No right turn on red','The lane is clear and you have come to a full stop. Which action follows this sign?',
    ['Right turn after a second stop','Wait for a signal permitting the turn','Right turn if a driver behind signals'],1,
    'The prohibition continues after you stop. The words AFTER STOP do not give permission to turn.'],
  ['noPass','Do not pass','You can see a long open stretch beyond this white sign. May you overtake an ordinary moving car here?',
    ['No, this is a passing restriction','Yes, if no opposing vehicle is visible','Yes, after signaling for five seconds'],0,
    'Obey the posted restriction even when the road looks clear. A yellow pennant may also mark the start of a no-passing area.','s5'],
  ['speed55','Speed limit 55','You pass this sign on a two-lane road and plan to overtake another car. How fast may you go in ideal conditions?',
    ['No more than 55 mph','60 mph during the pass','The speed of the fastest nearby car'],0,
    'This number is the legal maximum in good conditions. A pass must fit within the speed limit.'],
  ['pedBars','Crosswalk warning','What should you watch for where this sign appears?',
    ['A school bus turning lane','People crossing the roadway','Workers directing a detour'],1,
    'Scan both sides. Stop and stay stopped for people in the crosswalk on your half or approaching within one lane of it.'],
  ['roundSpeed','Roundabout advisory','What does this combination tell you before reaching the circle?',
    ['You have priority if traveling at 25 mph','Enter at a minimum of 25 mph','Expect a roundabout and slow to the advised speed or below'],2,
    'Slow in advance, stop for pedestrians and yield to traffic already circulating. The plaque gives a recommended speed.'],
  ['sharpLeftSpeed','Sharp left advisory','Which hazard does the yellow 25 MPH plaque refer to?',
    ['A mandatory change into the left lane','A sharp left turn in the road','A left exit in 25 miles'],1,
    'The angular arrow shows a sharp bend. Reduce speed before it and keep right of the centerline through the turn.'],
  ['toInterstate','To an interstate','What does TO above this shield add to its meaning?',
    ['This route leads toward I-20','You are already on I-20','The next exit is 20 miles away'],0,
    'The plaque identifies a route leading to the numbered highway. Follow the next directional signs to reach the entrance.'],
  ['eastGuide','Eastbound route','You need Georgia 120 east toward Roswell. What information does this sign provide?',
    ['Follow the right arrow for that route','Continue straight for 120 miles','Turn right onto Interstate 120'],0,
    'The state outline names the route, EAST gives its direction and Roswell is the destination shown. Use the arrow to plan your turn.'],
  ['westGuide','Westbound route','Which direction along Georgia 120 does this sign point you toward?',
    ['East toward Marietta','South to mile marker 120','West toward Marietta'],2,
    'The arrow shows the immediate turn. The compass word tells you which direction along the numbered road you will be following.'],
  ['distanceGuide','Destination distances','What does 12 indicate next to Atlanta?',
    ['The remaining distance in miles','A state highway number','An exit number'],0,
    'Numbers beside place names on this type of guide sign give distances. A route number normally appears in a route marker.'],
  ['bikeWay','Bicycle route direction','What does the arrow below the bicycle symbol indicate?',
    ['Bicycles are forbidden beyond this junction','Drivers must pull right to let bicycles pass','The designated bicycle route continues to the right'],2,
    'The green panel gives route directions. Look for cyclists approaching or making the turn.'],
  ['parkArrow','Parking direction','How should you use this green-on-white sign?',
    ['Look to the right for public parking','Park on the right shoulder here','Follow a passing lane on the right'],0,
    'The arrow leads to a parking area. Check the rules at the space itself before leaving the vehicle.'],
  ['services','Services at next right','What does the blue background tell you about this list?',
    ['These facilities are closed','These are official highway destinations only','These services are accessible at the indicated turn'],2,
    'Blue panels point to motorist services such as fuel, food, lodging, medical care, telephones or camping.'],
  ['camping','Campground','Which service lies in the direction of this arrow?',
    ['A highway maintenance depot to the left','A picnic area to the right','A campground to the left'],2,
    'The tent symbol identifies camping. Read the arrow beneath it to plan your turn.'],
  ['picnic','Picnic area','Where does this symbol direct you?',
    ['A picnic area on the right','A campground on the left','A bridge crossing straight ahead'],0,
    'A picnic table marks a place to stop for a picnic. This arrow points right.'],
  ['hospitalLeft','Hospital direction','You are following hospital signs. What should you do here?',
    ['Prepare for a legal left turn','Stop at the sign and wait for assistance','Turn right immediately'],0,
    'The H identifies a hospital and the lower arrow tells you the direction. Observe the normal turning and yielding rules.'],
  ['expressOpen','Express lane entrance','Your navigation suggests this entrance but you have no eligible toll account. Where should you stay?',
    ['In the express lane if you have a passenger','In the entrance lane until the next toll booth','In the regular lanes'],2,
    'This entrance specifies Peach Pass access. Check the posted eligibility and toll rules before choosing a managed lane.'],
  ['expressClosed','Express lane closed','You have a toll pass. May you enter while this message is displayed?',
    ['Yes, provided the gate is still moving','Yes, unless you see opposing traffic','No, follow the open regular lanes'],2,
    'Reversible lanes close during changes of direction. A valid pass never overrides a closure.'],

  ['detourAhead','Detour ahead','When should you expect the temporary route to begin?',
    ['At this sign','After the next 1,000 miles','About 1,000 feet ahead'],2,
    'This orange advance warning gives distance in feet. Watch for the directional detour signs ahead.','s5'],
  ['workLength','Construction length','What does 5 MILES describe on this construction sign?',
    ['The speed through the work area','The length of the work area','The number of lanes closed'],1,
    'Expect an extended work zone. Read the speed signs and keep watching for changes all the way through.'],
  ['workAhead','Construction ahead','How should you react to an orange construction sign with a distance in feet?',
    ['Stop at the sign','Set a minimum speed of 15 mph','Prepare for construction about 1,500 feet ahead'],2,
    'The sign gives advance notice to adjust speed and position. Temporary markings and workers may alter the route.'],
  ['flaggerDistance','Flagger in 500 feet','What should you anticipate beyond this warning?',
    ['A person directing traffic ahead','A mandatory detour after five miles','A school crossing guard at the sign'],0,
    'Slow down and look for the flagger. Follow the directions given, including instructions to stop.'],
  ['workLane','Work-zone merge','Which lane needs to merge in this temporary layout?',
    ['Both lanes end at a barrier','The left lane tapers into the right','The right lane tapers into the left'],2,
    'The right boundary narrows toward the remaining lane. Signal and find a safe opening without driving through the work area.','s5'],
  ['fines','Work-zone penalties','What does this regulatory sign communicate?',
    ['A minimum driving speed of 100 mph','Increased fines for speeding in this work zone','A toll charged to all passing traffic'],1,
    'Watch for separately posted speed limits. The amount shown is a penalty warning, and speeding can carry more serious consequences.','s5'],
  ['barricade','Detour at a closure','The closed road looks empty beyond this barricade. Which path is indicated?',
    ['The detour to the right','A temporary lane through the striped barrier','The shoulder past the barricade'],0,
    'Respect the closure. The orange arrow directs you onto a temporary alternative route.'],
  ['drum','Traffic drum','A row of these devices cuts across your usual lane. What is it doing?',
    ['Reserving a place for emergency parking','Channeling traffic around a work area','Marking the edge of a bicycle lane'],1,
    'Use the open path marked by the drums. Leave clearance for workers, equipment and unexpected lane shifts.','s5'],
  ['mergeBoard','Flashing arrow board','A slow work truck displays this flashing pattern ahead. What should you do?',
    ['Go around it on the right','Slow, yield and move left when safe','Stop alongside the truck for directions'],1,
    'Maintenance vehicles can move while the crew works. Follow the arrow and change lanes only with a safe gap.','s5'],
  ['slowPaddle','Flagger slow paddle','A flagger waves traffic forward with this face of a paddle showing. What should you do?',
    ['Wait until the paddle is removed entirely','Proceed slowly and watch the flagger','Resume your normal open-road speed'],1,
    'The SLOW face calls for reduced speed. Maintain space and be prepared for another instruction.','s5'],
  ['stopPaddle','Flagger stop paddle','After you make a complete stop for a flagger holding this paddle, when can you go?',
    ['When your count reaches three','When the flagger permits you to proceed','As soon as opposing traffic disappears'],1,
    'The flagger controls release of traffic. A full stop alone does not grant permission to enter the work area.','s5'],

  ['greenStraight','Straight green arrow','Which movement does this arrow alone permit if the intersection is clear?',
    ['Straight ahead only','Any turn from this lane','Left or straight ahead'],0,
    'Follow the direction of the arrow only. Wait for pedestrians and vehicles still clearing your path.'],
  ['yellowRight','Steady yellow right arrow','You began a right turn on a green arrow. Now this steady yellow arrow appears. What should you do?',
    ['Reverse to the stop line','Finish clearing the junction safely','Stop in the crosswalk'],1,
    'The protected movement is ending. If you have already entered, clear the intersection. Approaching drivers should prepare to stop.'],
  ['rightOnly','Right turn only','This overhead sign applies to your lane. Your route calls for going straight. Which plan is legal?',
    ['Drive straight on green from this lane','Go straight if the cross street is empty','Change lanes safely in advance or turn right and reroute'],2,
    'The arrow and ONLY restrict the lane to right turns. Choose the correct lane before entering the intersection.'],
  ['walkWord','WALK indication','A pedestrian faces this word signal. What movement should a turning driver anticipate?',
    ['People waiting until the next signal','Only pedestrians already in the roadway may continue','Pedestrians starting across the street'],2,
    'The walking person and WALK word signal allow a pedestrian to begin crossing. Check the crosswalk before you turn.'],
  ['waitHand','Steady raised hand','What does this steady orange hand mean for someone waiting at the curb?',
    ['Start crossing if there is a gap','Do not begin crossing','Run to the median'],1,
    'The steady hand tells pedestrians to stay at the curb. Drivers must still look for people in the roadway.'],
  ['waitWord','Steady DON’T WALK','You are turning and the pedestrian display is steady. Someone is still crossing your path. What should you do?',
    ['Stop and let the person clear your path','Proceed because the pedestrian signal changed','Turn around the person on the far side'],0,
    'The display tells people waiting at the curb to stay there. It does not give you permission to endanger someone already crossing.'],
  ['flashWord','Flashing DON’T WALK','This lettering is flashing while a pedestrian is halfway across. What should the pedestrian do?',
    ['Complete the crossing','Turn around and return to the starting curb','Wait in the traffic lane for WALK'],0,
    'Flashing letters or a flashing hand mean finish a crossing already started. People still at the curb should wait.'],
  ['pushButton','Pedestrian push button','A pedestrian presses this button. What does the button do?',
    ['Immediately guarantee that all cars have stopped','Request a crossing phase','Allow a pedestrian to ignore the crossing display'],1,
    'The pedestrian must wait for the crossing indication and watch for vehicles. Drivers should anticipate a signal change.'],
  ['beaconDark','Inactive pedestrian beacon','These three lights are dark at a marked pedestrian hybrid beacon. The crosswalk and sidewalks are clear. What now?',
    ['Proceed cautiously and keep watching for people','Treat it as a failed conventional traffic light','Wait for a green indication'],0,
    'A pedestrian hybrid beacon normally stays dark until someone activates it. This differs from a conventional intersection signal outage.'],
  ['beaconYellowFlash','Flashing pedestrian beacon','The bottom yellow lamp begins flashing on a pedestrian hybrid beacon. What does that indicate?',
    ['The crossing cycle has ended','You must wait for a green arrow','A pedestrian has requested a crossing'],2,
    'The beacon is active. Look for pedestrians and be ready to slow for steady yellow followed by two red lights.'],
  ['beaconYellow','Steady yellow pedestrian beacon','The lower lamp has changed from flashing to steady yellow. What comes next?',
    ['Double steady red, so prepare to stop','A green light for drivers','The crossing immediately goes dark'],0,
    'Reduce speed and prepare to stop. The two steady reds hold road traffic while pedestrians cross.'],

  ['crosswalkLines','Parallel crosswalk lines','A pedestrian is crossing between these two white lines in the middle of a block. How should you respond?',
    ['Stop and let the pedestrian cross','Continue because there is no intersection','Stop only if the stripes form a ladder'],0,
    'A marked crosswalk can be midblock and can use parallel lines. Stop and stay stopped for pedestrians in your path.'],
  ['unmarkedWalk','Unmarked crosswalk','At this corner a pedestrian steps from one sidewalk toward the next. There are no painted stripes. What applies?',
    ['The car has priority until stripes are painted','The pedestrian must use a different corner','Stop and respect the unmarked crosswalk'],2,
    'At an intersection the sidewalk can continue across the road as an unmarked crosswalk. Look for people before entering or turning.','s9'],
  ['stopBar','Stop line','The signal is red. What does this broad white bar across your lane tell you?',
    ['Where to begin braking','Where pedestrians must wait','The point your front bumper must stay behind'],2,
    'Leave the front bumper behind the stop line. The signal or sign itself may stand farther ahead.'],
  ['brokenCenter','Broken yellow centerline','A single dashed yellow stripe separates two lanes. What does this indicate?',
    ['A shoulder on the left','Same-direction lanes with unrestricted passing','Opposing traffic with passing possible when otherwise safe and legal'],2,
    'Yellow separates opposite directions here. A broken centerline can permit passing either way, subject to visibility, distance and location rules.'],
  ['edgeWhite','White edge line','On a dark road, what is the role of the solid white line on the far right?',
    ['It separates opposing traffic','It opens an additional passing lane','It marks the edge of the traveled way'],2,
    'An edge line helps you hold position when pavement and shoulder are hard to distinguish. Keep your vehicle inside the lane.'],
  ['medianLeft','Yellow median edge','Why are there solid yellow edge lines beside this raised or grass divider?',
    ['They identify the left edges next to the median','They mark bicycle lanes on both sides','They mark express lane access points'],0,
    'On a divided road, yellow can mark the left edge beside a median. White lane lines separate traffic moving together on your side.'],
  ['fourLane','Four-lane undivided road','Which markings should the blue car on the right cross to pass in the same direction?',
    ['The broken white lane divider on your side','The two solid yellow lines','The outer white edge line'],0,
    'The double yellow lines separate opposing directions. Use an available same-direction lane when passing is permitted and safe.'],
  ['bikeTurn','Bike lane beside a turn lane','You are in the right-turn-only lane. Why is the bike lane on your left here?',
    ['Cyclists must turn left','Cyclists can continue straight beside the turn lane','The bike lane is reserved for passing cars'],1,
    'A through bike lane may run left of the right-turn-only lane. Check for cyclists before moving across their path.'],
  ['roundSingle','Single-lane roundabout','As your car approaches this circle, traffic inside is coming from your left. When should you enter?',
    ['When pedestrians are clear and there is a safe gap in circulating traffic','Whenever a vehicle on your right has exited','Immediately because entering vehicles have priority'],0,
    'Enter to the right in a safe gap. Travel counterclockwise around the center island and signal before exiting right.'],
  ['roundMulti','Multilane roundabout','An approaching car is in the inner circulating lane. The outer lane beside it looks empty. Which traffic do you yield to?',
    ['Circulating vehicles in both lanes','Only traffic in the outside lane','Only vehicles signaling an exit'],0,
    'Select the lane marked for your exit before entry. Yield to all circulating vehicles, then maintain your lane through the roundabout.'],
  ['gore','Freeway gore area','What is the white triangular area between the acceleration lane and freeway traffic?',
    ['A place to wait for traffic','A painted separation that entering drivers must avoid','An extra passing lane for the merge'],1,
    'Entering traffic must stay in the acceleration lane until the solid white boundary ends. Signal, yield and merge only when clear.','s8'],
  ['hovEntry','HOV access','You meet the posted occupancy requirement for the diamond lane. What do the dashed white lines allow?',
    ['A lane change here if clear','Access only for emergency vehicles','Access without checking traffic'],0,
    'A diamond marks a special-use lane. Check posted requirements, then cross at an authorized opening after signaling and checking your blind spot.','s8'],
  ['hovSolid','HOV barrier lines','A carpool passenger points to this diamond lane. May you move left across the double solid white lines?',
    ['Yes, while the occupancy restriction is active','Yes, if the lane is clear','No, wait for a designated opening'],2,
    'A qualifying vehicle must still obey the solid double white lane boundary. Look for dashed entry markings.','s8'],
  ['hovHours','Posted carpool restriction','At 8 a.m. on Tuesday, who meets this posted rule in an ordinary gasoline passenger car?',
    ['A driver alone with a toll account','A driver carrying one passenger','A driver alone who is about to turn'],1,
    'The example requires at least two occupants during the displayed weekday hours. Read each lane’s actual signs and access markings.','s8'],
  ['diverging','Diverging diamond','The signal and marked path at an interchange briefly guide your direction to the left of opposing traffic. What should you do?',
    ['Ignore the lane markings and keep right throughout','Follow the controlled crossover in your marked lane','Cross into the freeway ramp immediately'],1,
    'A diverging diamond deliberately swaps sides for part of the interchange. Follow the arrows and signals back across on your through route.','s8'],

  ['driverLeft','Left-turn hand signal','A driver extends the left arm straight out of the window. What maneuver should you anticipate?',
    ['A right turn','A left turn','A stop'],1,
    'A horizontal left arm signals a left turn. A signal alone cannot guarantee the driver’s path.','s5'],
  ['driverRight','Right-turn hand signal','A driver’s left elbow is out the window, forearm pointing up. What movement does this signal?',
    ['Turning right','Stopping','Turning left'],0,
    'The driver’s left arm bent upward indicates a right turn. A straight left arm would indicate a left turn.','s5'],
  ['driverStop','Slow or stop hand signal','The driver ahead extends the left arm with the forearm down. What should you prepare for?',
    ['A right turn','An invitation to pass','Slowing or stopping'],2,
    'The downward arm signals slowing or stopping. Increase your margin and check for a hazard ahead.','s5'],
  ['riderLeft','Cyclist signaling left','A cyclist in front stretches the left arm straight out. What is the rider indicating?',
    ['An invitation for you to pass','An intended left turn','An intended stop'],1,
    'The rider may move toward the left-turn position. Give space, scan for traffic and hold back if your paths could conflict.','s9'],
  ['riderRight','Cyclist signaling right','A cyclist’s left arm is bent upward at the elbow. What is the intended direction?',
    ['Left','Right','Straight ahead'],1,
    'An upturned left forearm is a right-turn signal. A cyclist may also extend the right arm horizontally.','s9'],
  ['riderAlt','Alternative right signal','A cyclist extends the right arm straight out to the right. How should you interpret it?',
    ['The rider is telling you to pass on the right','The rider is stopping','The rider intends to turn right'],2,
    'A cyclist can point directly right as an alternative to the bent left arm. Watch for the turn and allow space.','s9'],
  ['riderStop','Cyclist slowing','A cyclist extends the left arm with the forearm downward. Which response is appropriate?',
    ['Leave space for the cyclist to slow or stop','Pass immediately on the right','Assume the cyclist will turn left'],0,
    'The downward signal indicates slowing or stopping. Look ahead for the reason the rider is slowing.','s9'],
  ['bikeClearance','Bicycle passing clearance','You cannot change lanes safely. What minimum clearance must you maintain throughout an otherwise legal pass?',
    ['One foot','Three feet','One vehicle length'],1,
    'Change lanes away if possible. Otherwise reduce speed under Georgia’s passing rule and leave at least three feet throughout. Wait if you cannot.','s9'],
  ['amberBus','School bus amber lights','A school bus ahead starts flashing amber lights. What should you anticipate?',
    ['A stop to load or unload children','A bus turning left','Permission to finish passing'],0,
    'Slow and prepare to stop. Look beyond the bus for children who may approach the roadway.','s5'],
  ['redBus','School bus red lights','You approach this loading bus from behind on a road with two lanes in your direction. What must you do?',
    ['Pass if a median separates opposing traffic','Pass in the other lane below 15 mph','Stop and remain stopped while the warning is active and children cross'],2,
    'A median only affects traffic approaching from the opposite carriageway. All vehicles behind this bus must stop and wait until it is safe.','s9'],
  ['emergencyShoulder','Emergency lights on shoulder','Flashing lights mark a police vehicle stopped beside your lane. An adjacent lane is available and clear. What must you do?',
    ['Stop alongside the police vehicle','Drive past at the same speed in your lane','Move over safely to leave a buffer lane'],2,
    'Move over when safe. If you cannot change lanes safely, slow below the speed limit and be ready to stop.','s5'],
  ['hazards','Hazard flashers','Your car breaks down on the freeway and is safely off the road. What does flashing both indicators together communicate?',
    ['You intend to merge left','Your vehicle may present a hazard','Passing is always safe'],1,
    'Use hazard lights to warn others of a breakdown. Get help from a safe place and avoid walking along the expressway.','s8'],
  ['brakeLights','Brake signal','The rear lamps and center red brake lamp on the car ahead brighten together. What should you do?',
    ['Treat it as permission to pass','Assume the car is turning left','Prepare for a slowdown or stop'],2,
    'Brake lamps communicate deceleration or a stop. Check the space ahead and behind and slow smoothly when possible.','s5'],
  ['signalLeft','Flashing left indicator','The vehicle ahead flashes only its left turn signal. Is this an instruction for you to pass?',
    ['Yes, if the road is straight','Yes, when the centerline is broken','No, anticipate the driver’s own movement'],2,
    'Georgia prohibits flashing a turn signal to invite a driver behind to pass. Give the signaling driver room and judge hazards yourself.','s5'],
  ['threeTracks','Three-track crossing','What does the number below this crossbuck count?',
    ['Road lanes','Miles to the nearest station','Railroad tracks you need to clear'],2,
    'Check every track for another train. Enter only when you have room to clear the entire crossing without stopping.'],
  ['gateDown','Lowered crossing gate','A train has passed, but the gate remains down. What must you do?',
    ['Go around if you can see both ways','Wait until gates are raised, signals stop and every track is clear','Proceed as soon as the gate starts rising'],1,
    'Do not cross through, under or around a lowered barrier. Another train could be approaching.','s5'],
  ['railHelp','Railroad emergency sign','You have evacuated a car stalled on the tracks. Which information from this blue sign helps you alert the railroad?',
    ['A public parking location','The next train’s arrival time','The emergency number and crossing ID'],2,
    'Stay clear of the tracks and use the number on the actual crossing sign to report the hazard and its location. This drawing uses sample details.','s5'],
]
export const signQuestions = questions.map(([id,title,question,choices,answer,explanation,source='s7']) =>
  ({id,title,question,choices,answer,explanation,source}))

// An illustrative northbound gantry at the split. Reuse the quiz shield artwork.
export function splitGantry(){
  const guide=(x,number,city,len,turn)=>group('translate('+x+' 10)',
    rect(0,0,196,100,'#126447',5)+rect(3,3,190,94,'none',3,W,1.7)
    +group('translate(29 8) scale(.38)',smallInterstate(number))
    +label('NORTH',40,21,81,W,118)+label(city,77,25,len,W,turn?85:111)
    +group('translate('+(turn?147:9)+' 56) scale(.33) rotate('+(turn?-45:-135)+' 60 60)',arrow(W)))
  return `<svg class="gantry" viewBox="0 0 530 178" aria-hidden="true">
    ${circle(386,100,84,'#ff671a')}
    ${path('M0 156H64V152H92V133H120V148H154V140H191V162H258V139H314V164H369V146H405V156H530V178H0Z','var(--hairline)')}
    ${line('M27 173V55H503V173',7,'var(--text)')}
    ${line('M27 35H503V55H27V35'+Array.from({length:12},(_,i)=>'M'+(27+40*i)+' 55l20 -20 20 20').join(''),2,'var(--text)')}
    ${guide(62,'75','Marietta',97,false)}
    ${guide(272,'85','Greenville',121,true)}
    ${rect(0,171,530,7,'var(--text)')}
  </svg>`
}
