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
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Helvetica Neue,Arial,Helvetica,sans-serif" font-weight="bold" font-size="${size}" textLength="${width}" lengthAdjust="spacingAndGlyphs" fill="${c}">${t}</text>`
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
const crossbuck = group('rotate(-30 60 60)',panel(label('RAIL',66,16,33,ink,26)+label('ROAD',66,16,34,ink,94),117,27))+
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

const drawings = {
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
  roundabout: warning([0,120,240].map(a=>group(`rotate(${a} 60 60)`,line('M88 61A28 28 0 0 0 66 33',7)+path('M73 24L51 33L71 43Z'))).join('')),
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
  advisory: group('translate(21 0) scale(.65)',warning(curve))+group('translate(24 61) scale(.6)',panel(label('25',63,49,60)+label('MPH',86,21,54),89,71,Y)),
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
  laneEnds: warning(line('M44 34V86M79 83V69L62 50V25',6)+line('M61 68V78M61 82V89',3)),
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
  interstate: path(shield,W,ink,1)+path('M60 11Q36 20 19 12Q14 23 12 36H108Q106 23 101 12Q84 20 60 11Z',R)
    +path('M11 40Q5 88 60 112Q115 88 109 40Z',blue)+label('INTERSTATE',31,13,79,W)+label('75',85,52,58,W),
  usRoute: usRoute+label('41',79,61,62),
  stateRoute: gaRoute+label('38',78,55,53,ink,57),
  junction: group('translate(27 -8) scale(.55)',panel(label('JCT',74,42,85),116,69))
    +group('translate(0 43) scale(.5)',usRoute+label('41',79,61,62))
    +group('translate(60 43) scale(.5)',gaRoute+label('38',78,55,53,ink,57)),
  milepost: panel(label('MILE',29,17,46,W)+label('4',67,39,24,W)+label('4',101,39,24,W),62,117,guideGreen,W),
  exit: panel(label('EXIT',49,22,47,W,36)+label('44',49,30,37,W,84)+group('translate(31 46) scale(.52) rotate(-45 60 60)',arrow(W)),117,93,guideGreen,W),
  bikeRoute: panel(group('translate(5 -8) scale(.915)',bike.replaceAll(ink,W))+label('BIKE ROUTE',91,17,95,W),117,93,guideGreen,W),
  hospital: panel(label('H',91,94,68,W),116,116,blue,W),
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
  handSignal: lane + path('M33 75L25 53Q24 47 30 49L37 58V36Q39 30 43 36V50H45V30Q48 24 51 30V50H53V33Q56 27 59 33V51H61V39Q64 33 67 39V73L62 86H39Z',O)
    +label('5',78,50,28,O,86),
  beacon: rect(16,17,88,45,ink,8)+rect(38,54,44,48,ink,8)
    +circle(39,39,15,lensRed)+circle(81,39,15,lensRed)+circle(60,79,15,'#373a45'),
  beaconFlash: rect(16,17,88,45,ink,8)+rect(38,54,44,48,ink,8)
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
}

export function signSVG(id) {
  const face = /^speed\d{1,3}$/.test(id) ? speed(id.slice(5)) : Object.prototype.hasOwnProperty.call(drawings,id) ? drawings[id] : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 120 120" fill="${ink}" stroke="none">${face}</svg>`
}

// Original scenarios keyed to Georgia DDS, Drivers’ Manual §7. Some prompts
// apply right-of-way and turning rules from §5 to signs in the handbook.
const questions = [
  ['stop','Stop','There is a stop line several feet before this sign. Where must you first come to a complete stop?',
    ['At the signpost','At the marked line','At the far edge of the crosswalk'],1,
    'Stop before crossing the line, even when you see no traffic. Without a line, stop before the near crosswalk. Without either, stop where you can see traffic before entering.'],
  ['allWay','All-way stop','This plaque sits under a stop sign. You and a car to your right reach the intersection together. Both are going straight. Who goes first?',
    ['You, since you are on its left','Whoever signals first','The driver to your right'],2,
    'Every approach has a stop. Yield to pedestrians, then use arrival order. In a tie, yield to the vehicle on your right.'],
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
    'A pentagon warns of a school area. Look for children, crossing guards and a separate posted school-speed limit.'],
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
]
export const signQuestions = questions.map(([id,title,question,choices,answer,explanation,source='s7']) =>
  ({id,title,question,choices,answer,explanation,source}))
