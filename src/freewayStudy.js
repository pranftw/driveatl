// One complete trip from each group makes a mixed freeway round.
export const freewayRoutes = [
  ['Entrances and exits', ['meter', 'on-ramp', 'brookwood', 'lane-drop', 'diamond']],
  ['HOV and express lanes', ['hov-evening', 'carpool', 'toll', 'akers', 'override', 'express', 'south']],
  ['Traffic and emergencies', ['perimeter', 'buffer', 'stranded', 'collision', 'blowout', 'truck', 'move-over']]
]

export const freewaySignIds = [
  'hovAtlanta', 'hovEntry', 'hovSolid', 'hovHours', 'north85', 'rampMeter', 'perGreen',
  'meterAhead', 'exitOnly', 'exitLeft', 'rampSpeed', 'minSpeed', 'newRates', 'hotOnly',
  'tollRates', 'roadside511', 'expressGate', 'exitSplit', 'gore', 'merge', 'laneEnds',
  'addedLane', 'expressClosed', 'expressOpen', 'diverging', 'yellowLane', 'yellowLaneFlash',
  'redLane', 'greenLane', 'speed55', 'emergencyShoulder', 'hazards', 'brakeLights', 'milepost',
  'doubleWhite', 'interstate', 'exit', 'workLane', 'mergeBoard', 'slower', 'distanceGuide',
  'toInterstate', 'reducedSpeed', 'chevron', 'clearance', 'noTrucks'
]

// Illustrations are examples. Each answer links directly to the governing agency or operator.
export const freewayFAQ = [
  ['Can I use HOV 2+ late at night or on Sunday?', 'hovAtlanta',
    'Check the posted hours. With no time exception shown, an ordinary car needs two people including the driver, even on a quiet Sunday. A toll pass cannot replace a passenger. DDS lists motorcycles and buses separately.',
    'gdot-afv', 's8'],
  ['Can I drive alone with an electric vehicle plate?', 'hovHours',
    'Georgia’s alternative fuel exemption expired September 30, 2025. A solo electric car must follow the same HOV occupancy and I-85 toll rules as other cars. Use the GDOT update if your handbook still lists the old exemption.',
    'gdot-afv'],
  ['Where can I enter or leave a diamond lane?', 'hovSolid',
    'Use a designated opening. Do not cross double solid white lines. At a dashed opening, signal, check mirrors and blind spots, then move only when clear. Start looking early for an exit on the opposite side of the freeway.',
    's8'],
  ['Does HOV 2+ mean I ride free on I-85 Express?', 'hotOnly',
    'Two people qualify for a 2+ carpool lane. I-85 Express and its Extension use high occupancy toll lanes. One or two people in an ordinary car normally pay with an active, accepted pass. If an incident sign says HOT 3+ ONLY, stay out with fewer than three.',
    'peach85', 'pass-faq'],
  ['How do three people qualify for the I-85 waiver?', 'north85',
    'Count the driver. Use a registered transponder and an active Peach Pass Toll Personal or Toll Corporate account with at least $5. While parked, verify everyone in Peach Pass Verify. Keep it running in the background. Park, reverify and select End Carpool before anyone leaves. Pay n Go and partner passes cannot claim this benefit.',
    'verify', 'pass-faq', 'peach85'],
  ['Why did a single I-85 trip produce two tolls?', 'newRates',
    'The original corridor and the Extension meet near Old Peachtree Road. Paid travel through both can produce separate 85A and 85B charges. Each facility sets its rate when you enter. The top price is to the next exit, the bottom to the last. NEW TOLL RATES marks a new facility.',
    'peach85', 'pass-faq'],
  ['Does my I-85 waiver work on I-75 or I-575?', 'expressGate',
    'Private carpools and motorcycles pay on I-75 South Metro and the I-75/I-575 Northwest Corridor. These lanes reverse and schedules can change. Follow live signs and stay out if the entrance gate is closed or closing.',
    'peach', 'peach-nwc', 's5'],
  ['What about motorcycles or a small trailer?', 'noTrucks',
    'The I-85 motorcycle benefit requires certification, a proper plate, a mounted transponder and an active Peach Pass Toll Personal or Toll Corporate account. Trailers, even empty ones, and tractor-trailers are excluded from Georgia Express Lanes. The operator limits vehicles to two axles and six wheels, with an exception for over-the-road buses.',
    'pass-cert', 'pass-faq'],
  ['Does a green ramp meter give me priority?', 'perGreen',
    'No. Stop at red and respect the posted number of vehicles per green for your lane. Through traffic has priority. DDS recommends using the acceleration lane to match traffic within the limit. Signal and check for a gap before merging beyond the solid line.',
    'gdot-meter', 'meter-sign', 's8'],
  ['I am trapped in an EXIT ONLY lane. What now?', 'exitOnly',
    'Look early for a legal opening. If no safe gap develops, take the exit and reroute. Stay out of the striped triangle, called the gore. Never back up on the freeway. Slow in the deceleration lane. A yellow ramp speed is advice for good conditions.',
    's8', 'exit-guide', 'ramp-advice'],
  ['Does the sign above the next lane apply to me?', 'redLane',
    'Check the signal directly above your lane. A green arrow allows travel and a red X closes the lane. A steady yellow X means move out safely. A flashing yellow X reserves the lane for a left turn. Check for separate direction, toll and occupancy restrictions.',
    's7'],
  ['Is the interstate speed limit always 70 mph?', 'minSpeed',
    'DDS lists 65 mph on urban interstates and 70 on rural interstates unless otherwise posted. Follow the active limit, including a lower limit through roadwork. Slow below a posted minimum when necessary for safety. A conviction for 85 mph or more on any road, or 75 or more on a two-lane road, adds a $200 Super Speeder fee.',
    's5'],
  ['How close can I follow in Connector traffic?', 'brakeLights',
    'Keep a safe gap. DDS suggests counting two seconds after the vehicle ahead passes a fixed point in good conditions. Increase that gap in heavy traffic, at night, in rain and around roadwork. After a driver cuts in, ease off to rebuild space.',
    's8'],
  ['Can I stay in the left lane at the speed limit?', 'slower',
    'In an ordinary passing lane, generally move right when safe for faster approaching traffic, even at the limit. Do not speed. Exceptions include preparing for a left exit, following police directions, paying a toll and conditions that make a lane change unsafe.',
    's5'],
  ['What if a truck blocks me from moving over?', 'emergencyShoulder',
    'For a stopped emergency vehicle with warning lights, move a lane away when safe and legal. If blocked, slow below the posted limit to a safe speed and prepare to stop. Recheck the gap as you approach. There is no single safe reduction for every scene.',
    's5'],
  ['Do I call 511 or 911 after a breakdown?', 'roadside511',
    'Call 911 for an emergency, immediate danger or possible injury. For non-emergency help on a Georgia interstate, call 511 from a safe location. Give the operator your highway, direction and nearest exit or mile marker. HERO serves metro Atlanta.',
    'ga511', 'hero']
]
