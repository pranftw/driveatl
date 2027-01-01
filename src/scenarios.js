// Original linked practice decisions. Each step continues after the safe
// action, so the learner can recover from a mistake without losing the trip.
// Each step links to a DDS rule or a local source in bank.js. The named
// settings are real. Controls and traffic in these exercises are illustrative.
function trip(id,title,summary,steps) {
  return {id,title,summary,steps}
}
function step(source,scene,choices,answer,explanation,sign) {
  return {scene,choices,answer,explanation,source,...(sign?{sign}:{})}
}

// First use arrival order, then consider paths, signs and new hazards.
export const priorityTrips=[
  trip('four-corners','Four cars, one moment','Break a four-way tie without guessing who goes first.',[
    step('s5','You are in the orange car. All four drivers stop together and want to go straight. Who has a clear claim to the first turn?',
      ['The driver on the busiest street','The first driver to creep forward','No single driver. Check all three other approaches'],2,
      'Everyone has a vehicle to the right. The DDS tie rule alone cannot pick one driver here. Pause and look for a clear, safe sequence.'),
    step('s5','The car on your right starts across. A driver behind you honks. What should you do?',
      ['Stay stopped and let the other car finish','Move up alongside it','Start as soon as its front bumper passes'],0,
      'Let the whole vehicle clear your path. A horn behind you cannot give you a clear lane.','allWay'),
    step('s5','The intersection clears. The other two drivers are waiting. A pedestrian steps into the crosswalk in front of you.',
      ['Go before the pedestrian reaches your lane','Stay stopped for the pedestrian and check traffic again','Ask another car to turn around the pedestrian'],1,
      'At an all-way stop everyone yields to pedestrians. Once the crossing and your path are clear, take your turn without unnecessary delay.','markedCrosswalk')
  ]),
  trip('three-cars','Three at the line','Compare arrival order with a tie on your right.',[
    step('s5','An oncoming car stops first. You and a driver on your right stop together a few seconds later. You plan to turn left. Both other drivers are going straight.',
      ['Let the oncoming car go first','Start ahead of both cars','Wave the car on your right past the earlier arrival'],0,
      'At an all-way stop, arrival order comes before a tie. Let the earlier driver proceed if the crossing is clear.'),
    step('s5','The oncoming car clears the intersection. You and the driver on your right are still waiting. You both need the same lane.',
      ['Go because you have waited long enough','Yield to the driver on your right','Both start at once'],1,
      'You reached the stop together on crossing streets. The driver on the left yields to the one on the right.'),
    step('s5','That car clears. A new car stops behind its line on your right. No one else is crossing. Do you owe the new car another turn?',
      ['Yes, anyone on the right always goes first','Yes, until that street is empty','No. Check that it is safe, then take your turn'],2,
      'Each vehicle has its own place in the order. The new driver arrived later, so there is no tie. Stay alert in case they follow the first car.')
  ]),
  trip('side-street','Two stop signs','Turn left across a busy two-way street.',[
    step('ga-yield','You and the driver opposite have STOP signs. Cross traffic has none. You stopped before a van on the left reached the corner. It is still approaching quickly.',
      ['Turn now because you arrived first','Wait for a safe gap in both directions','Pull into the near lane to claim a turn'],1,
      'Through traffic does not join an all-way queue. Give way to any vehicle close enough to be an immediate hazard.','stop'),
    step('ga-left','The through road clears. You and the oncoming driver reached your stop signs together. You want to turn left and they start straight across.',
      ['Wait until the oncoming car clears','Turn across its path because you signaled','Turn alongside it'],0,
      'A left turn crosses the oncoming lane. Yield to the conflicting vehicle and keep your wheels straight as you wait.'),
    step('s9','The car clears. A person is now crossing the lane you want to turn into. There are no painted stripes at this ordinary intersection.',
      ['Pass in front while they are walking slowly','Turn behind them before they clear your path','Stay stopped until the crossing is safe and check traffic again'],2,
      'Crosswalks at intersections can be unmarked. A gap in vehicle traffic does not clear a pedestrian from your turn.','unmarkedWalk')
  ]),
  trip('yield-gap','Reading a yield','Decide when slowing is enough and when you need a stop.',[
    step('s7','You slow at a YIELD sign. You can see both ways, no pedestrians are present and there is a clear gap.',
      ['Stop for a fixed three seconds','Keep your original speed at every yield','Continue at a safe speed while checking the gap'],2,
      'YIELD requires slowing to a reasonable speed. Stop when necessary to give way or see that the path is safe.','yield'),
    step('ga-yield','At the next YIELD you need to cross a two-way road. A car from your left slows. From the right, a motorcycle is too close for you to clear the far lane.',
      ['Go as soon as the car on your left slows','Wait before the crossing for a gap in both lanes','Enter the road and wait on the yellow lines'],1,
      'A conflict can come from either direction. Stop if needed before entering the crossing.','twoWay'),
    step('ga-intersection','A block later your street ends at a T without signs or signals. A car from your left on the continuing road reaches it at the same time.',
      ['Yield because your road ends','Go because you are on the right','Treat the junction as an all-way stop'],0,
      'A driver on the ending road at an uncontrolled T yields to conflicting traffic from either side.','roadEnds')
  ]),
  trip('circle-call','A siren in the circle','Handle circulating traffic and an approaching ambulance.',[
    step('s7','Your approach to a two-lane roundabout has a YIELD sign. A car is circulating in the inner lane. It could cross your path to exit.',
      ['Enter beside the car','Yield to circulating traffic in both lanes','Use the island to get ahead'],1,
      'Choose your lane before entry and wait for a safe gap in both circulating lanes. Watch for pedestrians at the entry.','roundMulti'),
    step('gdot-round','You enter when clear. Now you hear a siren and see an ambulance with flashing lights. There is no room to pull over inside the circle. Your marked exit is clear.',
      ['Stop in the narrow lane','Change lanes to reach the island','Signal, clear the circle and pull safely to the right'],2,
      'GDOT generally advises clearing the roundabout before pulling over. Here there is no safe space inside. Keep the exit crosswalk and intersection open.','roundabout'),
    step('ga-response','You have pulled right beyond the exit. The ambulance is passing when you see another emergency vehicle close behind it with lights and siren.',
      ['Stay stopped until both pass, then check before rejoining','Follow the ambulance into the gap','Move left to make the vehicle pass on the right'],0,
      'Each approaching emergency vehicle needs a clear path. Stay stopped to the right until they pass unless an officer directs otherwise.','hospital')
  ])
]

export const scenarios = [
  ...priorityTrips,
  trip('peachtree','Which Peachtree?','Find the Fox Theatre without letting the map run the car.',[
    step('fox','While parked, you check tickets for 660 Peachtree Street NE. The route lists a West Peachtree exit. Which address should you use?',
      ['660 West Peachtree Street','660 Peachtree Street NE','The first result for Peachtree Road'],1,
      'The Fox is on Peachtree Street NE. West Peachtree is a separate street. An exit name can describe the way in without being the destination.'),
    step('s5','On the way, a friend sends a new parking pin. Your phone is in a cup holder. Traffic is creeping along North Avenue.',
      ['Hold the phone low to check the pin','Rest it on your thigh to read the message','Have your passenger navigate or park legally first'],2,
      'Georgia bars holding or supporting a phone with your body while driving. Even a mounted screen can steal attention from people and traffic.'),
    step('s7','You reach a junction in a lane marked for a right turn only. You need to continue straight. There is no longer a safe gap to change lanes.',
      ['Make the required turn when safe and reroute','Continue straight if the light is green','Wait for a gap in the intersection'],0,
      'The lane arrow still controls when the light changes. Use the next legal route back.','rightOnly')
  ]),

  trip('school-run','Afternoon pickup','Get a young passenger home through school traffic.',[
    step('s5','A parent asks you to pull up beside a car already parked by the school. A six-year-old is waiting on the sidewalk.',
      ['Stop next to the parked car with hazards on','Find a legal pickup spot along the curb','Pull onto the crosswalk to load quickly'],1,
      'Georgia prohibits double parking, even for a brief stop. Pick a legal spot where a child can reach your door without stepping into traffic.','markedCrosswalk'),
    step('child-safety','Your passenger is 45 inches tall and uses a booster. The rear middle seat has only a lap belt. The rear side seat has a lap and shoulder belt.',
      ['Install the booster in the middle','Use an adult belt alone up front','Use the booster in the suitable rear side seat'],2,
      'A belt-positioning booster needs a lap and shoulder belt. Follow the booster and vehicle instructions before setting off.'),
    step('s5','You leave the school. Across a painted center turn lane a bus stops with red lights flashing.',
      ['Stop until the bus releases traffic and the children are clear','Go slowly because you face the bus','Keep going if no children are in your lane'],0,
      'Paint does not separate the roadways. On an undivided road, including a street with a center turn lane, traffic in both directions must stop.','redBus')
  ]),

  trip('late-show','The late show','Plan a Midtown concert trip with a Class D license.',[
    step('s6','You are 17 and have held Class D for eight months. Your sister and two 17-year-old friends from other households need rides to Midtown.',
      ['Take all three if everyone buckles up','Take both friends and leave your sister at home','Take your sister and one friend'],2,
      'In the second six months, you may carry only one passenger under 21 outside your immediate family. Your sister is immediate family.'),
    step('hands-free','Your passengers arrive. A text with directions pops up as you stop at a red light near the venue.',
      ['Have a passenger read the directions','Pick up the phone while stopped','Read the text on a dashboard mount'],0,
      'The signal has stopped traffic, but you are still driving. Have a passenger help or wait until you can park legally.','redLight'),
    step('teen','The show ends at 11:50 p.m. and the drive home takes 25 minutes. Your sister is a sober 24-year-old with a valid Class C license.',
      ['Start driving before midnight and finish the trip','Have your sister drive or arrange another ride','Drive with your sister supervising after midnight'],1,
      'Class D prohibits driving from midnight to 5 a.m. The restriction applies even when the trip starts earlier or an adult rides beside you.')
  ]),

  trip('brookwood','The Brookwood split','Choose between I-75 and I-85 as the Connector divides.',[
    step('s8','Northbound past Midtown, signs list I-75 toward Marietta and I-85 toward Greenville. You need Marietta. Your passenger says both roads go north.',
      ['Stay with any northbound arrow','Look for I-75 and its lane arrows now','Wait for a local Marietta street exit'],1,
      'The routes share the Downtown Connector and then separate. Check the highway number, destination and arrows early enough to plan each lane change.'),
    step('s8','One broken white line remains between you and the correct lanes. The car you just passed is still beside your rear door. Your signal is on.',
      ['Hold your lane until you have room and recheck the blind spot','Start across so the other driver knows to ease up','Brake sharply and fall behind the car'],0,
      'A signal announces your intentions. Make a visual check and leave enough space to see the vehicle you passed clearly in the rearview mirror.','brokenWhite'),
    step('s8','You reach I-75 safely. Ahead, brakes light up across three lanes. A sedan moves into your following gap and the driver behind you is close.',
      ['Close up to prevent another cut-in','Change lanes immediately toward the smallest queue','Ease off early and rebuild your stopping space'],2,
      'Scanning beyond the next vehicle gives you time to slow progressively. Rebuild the cushion in front so you have room to brake gently.','brakeLights')
  ]),

  trip('match','The final whistle','Navigate the crowds around Mercedes-Benz Stadium.',[
    step('stadium','You are driving for a rideshare service after a match. A passenger at Gate 1 asks you to meet in the nearest traffic lane.',
      ['Check the event’s pickup zones and follow staff directions','Wait on Northside Drive in a travel lane','Arrange to meet on a freeway shoulder'],0,
      'The stadium publishes designated rideshare zones and nearby MARTA options. Use the current event plan so crowds and cars meet in the right place.'),
    step('s5','On Northside Drive an officer waves your lane past the turn to the pickup zone. Your light is green.',
      ['Turn before the next group of fans arrives','Go where the officer directs and find a legal route back','Wait at the green light for the passenger to arrive'],1,
      'An officer directing traffic takes precedence over the usual signal or turn. Watch for people crossing between groups.','greenLight'),
    step('s5','At the permitted pickup a passenger reaches for the traffic-side door. A cyclist is riding through the gap beside you.',
      ['Crack the door so the cyclist will slow','Open it because the car is parked','Keep it closed and use the curb side when safe'],2,
      'A door must never block a passing rider. Check mirrors and look back before opening on the traffic side.','bicycle')
  ]),

  trip('reversible','Across the Chattahoochee','Read the overhead lane controls on the Roswell approach.',[
    step('s7','On a three-lane stretch of South Atlanta Street, a green arrow points down over the center lane. The curb lane is busy. What does the arrow allow?',
      ['Left turns only','Travel in your direction after a safe lane change','Passing without checking behind'],1,
      'A downward green arrow opens that lane to your direction. Check mirrors and your blind spot, signal and enter only when clear.','greenLane'),
    step('s7','You are now in that lane. The next overhead signal shows a steady yellow X. A safe opening is available on your right.',
      ['Signal, check and clear the lane now','Continue straight until the red X','Wait in the lane for a left turn'],0,
      'A steady yellow X means clear the lane. Georgia distinguishes it from a flashing yellow X, which permits a left turn.','yellowLane'),
    step('s7','Back in the curb lane you pass a queue. The middle lane is empty under a red X, and the next intersection shows green.',
      ['Use the center lane up to the intersection','Enter only to pass the queue','Remain out of the center lane'],2,
      'The green light controls movement at the junction. The red X closes the lane to your direction even while it looks empty.','redLane')
  ]),

  trip('flood','A flooded underpass','Change plans during a summer storm on the west side.',[
    step('s5','Afternoon sun still cuts through the clouds on Marietta Street. Heavy rain starts, but the automatic lights stay off.',
      ['Switch on low-beam headlights and slow down','Leave just the parking lights on','Use high beams to see through the rain'],0,
      'Georgia requires headlights in rain, even in daylight. Keep them low and give yourself extra space.','slippery'),
    step('flood','Water now covers the road under a bridge. An SUV makes it through. You can see the far end but cannot see the pavement.',
      ['Follow the SUV’s wheel tracks','Stay out of the water and find a safe way back','Walk in first to measure the depth'],1,
      'Water can hide a washed-out road. Neither a larger vehicle making it across nor seeing the far end proves it is safe. Never enter floodwater on foot or by car.'),
    step('flood','The map routes you around the block to the other end of the underpass. A barricade blocks only part of the road and the water looks lower.',
      ['Pass on the dry shoulder','Move the barricade enough to squeeze by','Respect the closure and take a dry, open route'],2,
      'Stay outside a flooded road closure. The surface underneath may still be damaged even as water recedes.','barricade')
  ]),

  trip('beacon','A trail crossing at dusk','Read the changing lights at a BeltLine trail crossing.',[
    step('s7','Two red lamps sit above one yellow at a marked trail crossing. All are dark. A runner approaches the push button on the sidewalk.',
      ['Treat this as a failed intersection light','Maintain speed until a red light appears','Scan the crossing and get ready to slow or stop'],2,
      'A pedestrian hybrid beacon normally rests dark. The crosswalk is still active. Watch both ends for people entering it.','beaconDark'),
    step('s7','The yellow lamp flashes, then holds steady. You can stop smoothly before the white line. The runner waits at the edge.',
      ['Slow and prepare to stop for double red','Pass quickly while the runner is waiting','Watch for a green arrow next'],0,
      'Steady yellow follows the flashing warning. When both red lights come on, drivers must stop.','beaconYellow'),
    step('s7','You stopped for solid red. Now the red lamps flash alternately. The runner is clear, but a second walker remains in the crosswalk.',
      ['Go as soon as the first person clears','Wait until the crossing is clear, then proceed cautiously','Wait until a green light appears'],1,
      'Each driver must stop. Once pedestrians have cleared the crosswalk, you may proceed with caution during alternating red. This beacon has no green phase.','beaconFlash')
  ]),

  trip('airport','An early airport pickup','Collect a friend at Hartsfield-Jackson after a flight delay.',[
    step('airport','You arrive before your friend. You want to park and walk in to meet them at the domestic terminal. Which option should you look for?',
      ['International hourly parking','A bus loading aisle','Open domestic hourly parking'],2,
      'ATL lists parking separately for domestic and international terminals. Check the current lot status and signs for the terminal your passenger is using.'),
    step('s5','Your friend calls from outside. A parked car fills the only curb space near them. They want you to pull alongside it for ten seconds.',
      ['Keep moving to a legal space','Stop beside the car with hazards on','Stop on the crosswalk just ahead'],0,
      'The street side of a parked car and the crosswalk must stay clear. Brief passenger pickup does not justify double parking.'),
    step('s8','On the way home your friend says their bag might be missing. You are on I-85 with an empty paved shoulder and an exit ahead.',
      ['Pull onto the shoulder to search the trunk','Leave at an exit and park safely before checking','Stop in the striped space beside the ramp'],1,
      'Save the shoulder for an emergency. Finding a bag can wait for a safe, legal stop off the expressway.')
  ]),

  trip('south','A trailer to McDonough','Check Peach Pass access on I-75 South before moving day.',[
    step('peach','You plan to take the I-75 South Metro Express Lanes in a car with an active Peach Pass. A small rental trailer is hitched behind you.',
      ['Plan to use the general lanes','Use the toll lane if the trailer is empty','Use the express lane only in daylight'],0,
      'Peach Pass excludes vehicles with trailers on this corridor. A registered transponder alone does not qualify the combination.','expressOpen'),
    step('peach','You return without the trailer. A major event has ended, and the overhead sign says the lanes are closed though the usual schedule says open.',
      ['Rely on the posted weekly schedule','Wait on the shoulder for the next reversal','Follow the current signs and stay in general traffic'],2,
      'The published schedule is approximate. Events and incidents can change when the reversible lanes operate in each direction.','expressClosed'),
    step('s5','At the next entrance the access gate begins to close. The vehicle ahead makes it through with room to spare.',
      ['Continue until the arm is horizontal','Remain outside the gated entrance','Follow the car if the toll reader is lit'],1,
      'Georgia prohibits entering reversible express lanes when the gates are closing as well as when they are closed.')
  ]),

  trip('road-day','Your examiner is on camera','Practice a virtual DDS road test from setup to the first turn.',[
    step('exam','You arrive for a virtual road test with a licensed 20-year-old friend and a licensed 25-year-old relative. Who can accompany you in the car?',
      ['The 20-year-old because they hold a license','The 25-year-old licensed adult','Neither, because the examiner is remote'],1,
      'A virtual examiner uses a dual-facing camera and hands-free device. A licensed adult aged 21 or older must be in the vehicle.'),
    step('exam','The examiner asks for a straight backing exercise. The rear camera is clear and the car has a parking assist button.',
      ['Look only at the image and steer straight','Let the parking system take over','Check the area, turn your head and look back while reversing slowly'],2,
      'DDS asks you to look back throughout the maneuver and reverse about 50 feet in a smooth, straight line. Control the vehicle yourself.'),
    step('exam','Now you are on the street. The examiner asks for a right turn. The signal is green, and a cyclist is already moving through the junction beside you.',
      ['Signal and yield until the cyclist is clear before turning','Turn immediately to follow the instruction','Edge across the cyclist’s path to improve your view'],0,
      'Your examiner gives a route. You decide when movement is safe. Approach in the proper lane, signal early and yield to anyone already crossing your path.','bikeLane')
  ]),

  trip('meter','One car per green','Join a metered ramp near Spaghetti Junction.',[
    step('meter-ahead','Your turn onto an entrance ramp reveals a flashing yellow beacon. A curve hides the rest of the ramp.',
      ['Slow smoothly and watch for a queue','Accelerate immediately to freeway speed','Wait under the yellow beacon'],0,
      'The advance warning tells you to expect an active meter. A stopped line of vehicles could be out of view.','meterAhead'),
    step('meter-sign','Two cars remain in your lane. The sign says one vehicle per green. The car in front moves, and you can still see green.',
      ['Follow as long as the light stays green','Pass using the shoulder','Stop behind the line and wait for your own green'],2,
      'One release goes to the first car. Each lane follows its own signal and the number on the posted plaque.','perGreen'),
    step('s8','Your light turns green. Cars on the interstate are moving at 45 mph in a 55 zone. The first gap is too small.',
      ['Enter immediately because your meter is green','Use the acceleration lane to match the flow and find a safe gap','Accelerate to 55 mph regardless of the queue'],1,
      'The meter releases you onto the ramp. You must still yield at the merge. Check mirrors and blind spot, signal and enter beyond the solid boundary.','merge')
  ]),

  trip('hov-evening','A Sunday on the Connector','Read HOV eligibility, access markings and an approaching exit.',[
    step('gdot-afv','You drive a solo electric car with a Georgia AFV tag. The HOV sign shows 2+ ONLY with no hours posted. It is a quiet Sunday.',
      ['Use the lane because it is off-peak','Stay in the general lanes','Enter with a Peach Pass'],1,
      'No weekend exception appears on this sign. GDOT confirms that the federal fuel-plate exception expired September 30, 2025.','hovAtlanta'),
    step('s8','After picking up a friend, you return north on the Connector. The HOV lane is open. Two solid white lines separate it from you.',
      ['Wait for a marked dashed opening','Move in after checking your mirrors','Cross only the first line and wait'],0,
      'Two people satisfy HOV 2+. The double solid lines still prohibit crossing. When the lines open, signal and check your blind spot.','hovSolid'),
    step('s8','You entered legally. Your right-side exit is approaching. The HOV lines are dashed again, but another car is alongside.',
      ['Move across now and expect the other driver to yield','Stop in the diamond lane to wait','Wait for a safe gap at a legal opening, even if you miss the exit'],2,
      'The dashed lines permit a move when clear. Plan ahead, check each lane and accept a missed exit over a rushed weave.','hovEntry')
  ]),

  trip('carpool','Three to Gwinnett','Set up an eligible I-85 trip, then finish it correctly.',[
    step('verify','You and two friends are parked near Chamblee Tucker Road. You have an active Peach Pass Toll Personal account, a mounted transponder and $3 in the account.',
      ['Only $1 is needed with three occupants','No balance is needed when carpooling','Bring the account to at least $5 before verifying'],2,
      'For the I-85 benefit you have enough people, including the driver. Check the eligible account, transponder and minimum balance before the ride.','north85'),
    step('verify','The balance now qualifies. Everyone is seated and the car is parked. Which action starts the carpool benefit?',
      ['Verify all three occupants in Peach Pass Verify before driving','Take a photo after entering the lane','Use the ordinary payment app at the end'],0,
      'Verify the three people before leaving. Keep the app running in the background. Never pick up the phone while driving.','expressOpen'),
    step('pass-faq','You pull into a legal parking space at your destination. Your friends reach for the doors. What should happen before everyone leaves?',
      ['Remove the transponder','Verify occupants again and select End Carpool','Leave the app to recognize an empty vehicle'],1,
      'Reverify the carpool when parked at the destination and finish it in the app. The I-85 toll waiver depends on both checks.')
  ]),

  trip('toll','The second toll','Read changing prices between I-85 and the Extension.',[
    step('pass-faq','The pictured rates are examples. You have a valid transponder, are traveling alone and plan to take the very next exit. Which amount applies?',
      ['$1','$4','$5'],0,
      'Read each line as a price from this entrance to the indicated exit. The top line is for the next exit. The two figures are not added.','tollRates'),
    step('pass-faq','You change plans and stay in the lane. Another sign shows a higher entrance rate for new drivers. What happens to your current facility rate?',
      ['The highest rate on your trip applies','Your rate stays set from entry, with the amount depending on your exit','The new sign doubles your charge'],1,
      'Demand changes the entrance price. The rate is set at entry for this facility. Riding farther may still cost more.'),
    step('peach85','Near Old Peachtree Road a yellow NEW TOLL RATES banner appears. You want to avoid a second facility charge.',
      ['Ignore the banner because you already paid','Cross the marked buffer immediately','Follow signs to the next legal exit before the Extension'],2,
      'The I-85 Express Lanes and Extension have separate prices. Paid travel on both can result in separate 85A and 85B entries.','newRates')
  ]),

  trip('akers','Akers Mill after the game','Use a reversible Northwest Corridor entrance after a late event.',[
    step('peach-nwc','You are heading north from Cumberland. A friend remembers using the Akers Mill ramp as an exit in the morning. Why might it be an entrance now?',
      ['The ramp can change direction with the express lanes','Anyone can use it either way after dark','A toll account lets you choose the direction'],0,
      'The Northwest Corridor is reversible. At Akers Mill the ramp can serve southbound exits or northbound entries. Read the signs for the current direction.','expressOpen'),
    step('verify','All three of you have used Peach Pass Verify on I-85. The Northwest Corridor is now open northbound. Does that carpool benefit carry over here?',
      ['Yes, because the lane reverses','Yes, after the evening peak','No, plan on paying with a valid pass'],2,
      'The Verify carpool benefit is specific to I-85 and its Extension. An ordinary private carpool must pay on the Northwest Corridor.'),
    step('s5','As you approach, the gate begins lowering. You booked a meeting on the other side of town and the general lanes look slow.',
      ['Use the emergency access gate','Stay outside and continue on an open route','Enter before the gate finishes moving'],1,
      'Georgia bars entering a reversible express lane when the gate is closing or closed. No schedule or travel estimate overrides the barrier.','expressGate')
  ]),

  trip('override','The board changes','Make a paid solo trip on I-85 during an incident.',[
    step('peach85','Your solo vehicle has a funded, accepted E-ZPass transponder. The I-85 Express board displays a toll and the entrance is open. Which trip is available?',
      ['A free carpool trip','A normal paid trip','A paid trip only with two passengers'],1,
      'I-85 accepts eligible interoperable toll accounts for payment. A partner account by itself cannot claim the Peach Pass Verify waiver.','tollRates'),
    step('pass-faq','Before you enter, the price board changes to HOT 3+ ONLY. Traffic is building near an incident. You still have money in the account.',
      ['Stay in general traffic','Pay the previous price and enter','Follow a bus onto the shoulder'],0,
      'A temporary restriction can replace normal paid entry during an incident. A solo car must stay out when the sign requires three people.','hotOnly'),
    step('s5','A patrol car with emergency lights is now stopped on your right shoulder. The next lane left is open to you, legal and clear.',
      ['Continue beside it at the same speed','Stop in the travel lane','Check, signal and move over to leave a buffer'],2,
      'Georgia requires a safe lane change away from this stopped emergency vehicle when possible. Look for people and debris.','emergencyShoulder')
  ]),

  trip('lane-drop','The disappearing lane','Recognize a lane drop and choose a safe exit speed.',[
    step('exit-guide','You want to keep going straight on the freeway. The yellow EXIT ONLY panel points at your lane. Traffic to your left is bumper to bumper.',
      ['Keep straight beyond the fork','Straddle the lane line until someone yields','Look early for a safe legal gap or take the exit'],2,
      'This lane leaves the freeway. Signal and check early. If no opening develops, follow the lane and reroute.','exitOnly'),
    step('s8','You stay in the lane. At the split another driver swerves toward you across the painted triangle.',
      ['Ease off and create space while keeping a predictable path','Accelerate to defend the lane','Move into the striped triangle to block them'],0,
      'Keep control and adjust for the immediate hazard. The striped area separates paths. Avoid a second sudden lane change.','exitSplit'),
    step('ramp-advice','You reach a yellow 30 MPH ramp plaque. It has started raining, and the bend is tighter than you expected.',
      ['Accelerate to hold exactly 30 mph','Slow before the bend and go below 30 if needed','Wait until mid-curve to brake hard'],1,
      'Yellow gives a ramp advisory under favorable conditions. Ease off and reduce speed before turning so wet tires have more grip available for steering.','rampSpeed')
  ]),

  trip('perimeter','Rush hour on I-285','Balance a posted limit, following space and a tailgater.',[
    step('s5','A regulatory sign on this stretch of I-285 says 55 mph. Your map still displays 65, and traffic in the next lane is faster.',
      ['Use 55 as the maximum and slow further if conditions require','Use 65 until the map updates','Match the fastest lane to avoid being passed'],0,
      'Official signs govern this section. Georgia’s general interstate speeds apply only where a different limit is not posted.','speed55'),
    step('s8','A delivery van merges ahead. Counting from a bridge shadow gives you barely two seconds behind it, and the traffic is heavy.',
      ['Close up so another car cannot get in','Ease off and rebuild a larger gap','Maintain exactly two seconds in all conditions'],1,
      'DDS uses a two-second check in good conditions. Heavy traffic, darkness, construction and bad weather call for more room.','brakeLights'),
    step('s5','Traffic opens. You have finished passing in the ordinary left lane. A faster car closes from behind. No hazard or left exit requires you to stay there.',
      ['Stay left because you are doing the limit','Speed up to keep the driver behind you','Signal, check and move right when safe'],2,
      'Georgia generally requires yielding the passing lane to faster approaching traffic even at the limit. Do not speed or force an unsafe lane change.')
  ]),

  trip('stranded','A flat near the airport','Choose between 511, 911 and a risky walk on the shoulder.',[
    step('s8','A tire warning becomes a flat. You get fully onto a safe shoulder, clear of the travel lanes. Traffic is flying by.',
      ['Switch on hazards and avoid exposure to traffic','Stand behind the car and wave','Walk up the shoulder carrying the tire'],0,
      'Warn traffic without stepping into it. Avoid walking along the freeway. If possible, stay well clear of passing vehicles.','hazards'),
    step('ga511','Nobody is injured and there is no immediate danger. You have your highway, direction and nearest mile marker. Who can arrange interstate roadside assistance?',
      ['The DDS appointment line','Your toll billing office','Georgia 511, through a live operator'],2,
      'From a safe place, dial 511 and ask for help. HERO serves metro Atlanta. CHAMP provides assistance elsewhere on Georgia interstates.','roadside511'),
    step('ga511','While waiting safely away from the roadway, you see a crash with possible injuries and debris blocking two lanes. Which call takes priority now?',
      ['Wait for the roadside unit to arrive','Call 911 and describe the location and injuries','Call the toll company to close the lane'],1,
      'Immediate danger and possible injuries require an emergency call. Give direction, location and a description of the hazards from a safe place.','milepost')
  ]),

  trip('buffer','No room to move over','Protect a roadside crew when a truck blocks your escape lane.',[
    step('s5','On a posted 55 mph section you see a stopped wrecker with warning lights on the right shoulder. A tractor-trailer occupies the lane to your left.',
      ['Force the truck to slow for you','Slow below the limit to a safe speed and prepare to stop','Hold 55 because you cannot move over'],1,
      'When you cannot make a safe lane change, reduce speed below the posted limit and be prepared to stop. A fixed five mph reduction may be unsafe.','emergencyShoulder'),
    step('s9','The truck inches ahead before you reach the scene. Its trailer still overlaps the front of your car. A driver behind you flashes their lights.',
      ['Move left behind the truck now','Accelerate along the shoulder','Stay slowed and look for a genuinely safe gap'],2,
      'A vehicle overlapping yours leaves no room for a lane change. A flash from another driver does not clear your blind spot.'),
    step('s5','Well before the wrecker, the lane to your left is now legal and clear. You have enough space around the truck and a clear blind spot.',
      ['Signal and move over safely','Stay beside the wrecker because you already slowed','Stop next to the crew to ask if they need help'],0,
      'The conditions have changed. Provide the buffer lane when a safe move is available. Stay alert until clear of the entire scene.','brokenWhite')
  ]),

  trip('transition','New side of the road','Rehearse the move from driving on the left to driving on the right.',[
    step('guide','You learned in a right-hand-drive car. In a typical US car you feel too close to parked vehicles on the right. Where should you recalibrate?',
      ['On a busy street by tracking your right mirror','In a quiet lot with your supervisor, parking and comparing gaps','In a narrow lane by hugging the yellow line'],1,
      'The seat has moved across the car. Use a painted bay to check both edges. Park securely and get out to compare the actual gaps with what you saw from the seat.'),
    step('s5','At the lot exit your old habit is to turn left into the near lane. The new street is a normal two-way road in Georgia.',
      ['Use the near lane until a vehicle appears','Use the near lane, then change lanes','Yield, cross the near lane and turn onto the right half'],2,
      'In Georgia the near lane carries traffic from your left. Look both ways for people and vehicles. Turn to the right of the new road’s centerline.','twoWay'),
    step('s7','Next comes a single-lane roundabout. Your old instinct is to watch the right for approaching cars. Where does circulating traffic come from here?',
      ['Your left','Your right','Either direction around the island'],0,
      'Check the crossing, look left and yield to traffic already in the circle. Enter to the right and travel counterclockwise with the island on your left.','roundSingle')
  ]),

  trip('garage','A downtown garage','Exit across a busy sidewalk and turn onto a two-way street.',[
    step('s9','The garage ramp ends at a sidewalk. A runner is approaching from your right. From the driver’s seat, a pillar hides most of the street.',
      ['Creep across the sidewalk for a better view','Stop before the sidewalk and let the runner pass','Stop with the front wheels at the street edge'],1,
      'Keep the entire sidewalk clear. Once the runner passes, check both directions again and edge forward only where you can see.','pedestrian'),
    step('s5','You want to turn left onto a two-way street. A car is coming from your left in the nearest lane. The far lane looks empty.',
      ['Turn into the empty far lane immediately','Enter the near lane facing left','Wait for both lanes to clear, then cross to the far lane'],2,
      'On this US street the near lane goes right. A left turn crosses that lane. Once clear, finish to the right of the centerline in your new direction.','twoWay'),
    step('s9','Your lane is now clear. At the next corner, a pedestrian steps into the street where the sidewalk continues. There are no white stripes.',
      ['Stop before the crossing and stay stopped for the pedestrian','Continue until you see a marked crossing','Go around on the left if the next lane is open'],0,
      'An intersection can have an unmarked crosswalk. Look for where the sidewalk would continue, especially when the familiar paint is missing.')
  ]),

  trip('shared-turn','The shop across Peachtree','Find a safe opening in a two-way center turn lane.',[
    step('s7','Your shop is on the left, about 450 feet ahead. The shared center lane is empty. Cars beside it are slowing.',
      ['Use the center lane now to avoid the queue','Stay in traffic and enter no more than 300 feet before the turn','Wait in the right lane until level with the driveway'],1,
      'Georgia reserves this lane for left turns. Enter it no earlier than 300 feet before yours, and only when safe.','centerTurn'),
    step('s7','Now 200 feet away, you signal. An oncoming sedan enters the shared lane facing you, planning its own left turn.',
      ['Enter and stop nose to nose','Flash your lights to claim the space','Wait in your lane until the sedan clears'],2,
      'Both directions use the same strip of pavement. Check the center lane itself, as well as traffic in the opposing through lanes.','centerTurn'),
    step('s9','You are in the turn lane. A gap opens in traffic, but a parent with a stroller is crossing the shop entrance on the sidewalk.',
      ['Wait for the sidewalk to clear and recheck the traffic gap','Turn and wait across the oncoming lane','Pull up to the stroller and let it pass beside you'],0,
      'Your path includes the sidewalk. Wait for the person to clear before committing, then find a fresh opening all the way into the driveway.')
  ]),

  trip('diamond','Why are we on the left?','Follow Camp Creek Parkway through the diverging diamond at I-285.',[
    step('s8','A green signal and lane markings guide your traffic across to the left of opposing traffic on a bridge. You recognize a diverging diamond interchange.',
      ['Straighten across the paint to stay on the right','Follow the marked crossover in your lane','Treat the lanes across the bridge as one-way in either direction'],1,
      'This design deliberately moves traffic to the opposite side for part of the interchange. The signals and painted path control the crossover.','greenLight'),
    step('s8','On the bridge, the lane to your left feeds the freeway. You want to go straight. A passenger says you have to take the ramp now.',
      ['Stay in the marked through lane toward the next crossover','Move into the ramp lane, then cut back across','Move back to the usual side before the crossover'],0,
      'Traffic shifts left here so ramp traffic can turn without crossing opposing through lanes. Continue with the markings for your destination.'),
    step('s5','At the far crossover, your light is green but a police officer holds up a hand and stops your lane.',
      ['Continue slowly because the crossover is open','Follow the car beside you','Wait for the officer to release your lane'],2,
      'An officer directing traffic controls this movement. Once released, follow the marked crossover back to ordinary right-hand traffic.')
  ]),

  trip('on-ramp','A gap on I-75','Enter the freeway without cutting across the painted triangle.',[
    step('s8','The entrance ramp runs beside I-75. A large gap opens on your left while a solid white line still borders the triangular painted area.',
      ['Cross now while the gap is wide','Stay on the ramp and adjust speed until the solid line ends','Stop at the tip of the triangle to wait for a signal'],1,
      'The triangle is the gore area. Use the acceleration lane until the solid boundary ends. A convenient gap does not authorize crossing it.','interstate'),
    step('s8','The line ends. The gap is still there in your mirror, but a quick look over your left shoulder reveals a small car alongside.',
      ['Signal and move over to make the car slow','Ease left until the driver sees you','Adjust speed to let it go by, then recheck the gap'],2,
      'Freeway traffic has priority. Keep scanning the lane ahead while finding room, signal and check the blind spot again before merging.','merge'),
    step('s8','Once settled on the freeway, your passenger wants to swap drivers. There is a wide, empty paved shoulder and a rest area ahead.',
      ['Use the rest area','Use the shoulder with hazard lights on','Stop on the paved divider between ramps'],0,
      'A driver change is a routine stop. Reserve the expressway shoulder for emergencies and use an exit or rest area for planned stops.')
  ]),

  trip('express','The diamond lane','Read three different controls on a busy Atlanta freeway.',[
    step('s8','You and a passenger meet the posted HOV 2+ rule. The diamond lane is moving faster, but two solid white lines separate it from you.',
      ['Enter since you have two people','Cross one line at a time','Keep going until a permitted opening'],2,
      'Eligibility and lane access are separate checks. Double solid white lines prohibit crossing even for a qualifying carpool.','doubleWhite'),
    step('s7','At a marked opening the pair of white lines becomes dashed. A motorcycle is approaching quickly in the HOV lane.',
      ['Signal, let the rider pass and check the gap again','Cross now because the dashed pair gives you priority','Wait until a single yellow line appears'],0,
      'Dashed white lines permit the lane change when safe. The rider already using the lane keeps priority.','brokenDoubleWhite'),
    step('s7','Farther along your route, a reversible express lane has a red X above it. Your toll account is active and the lane appears clear.',
      ['Enter if you can see the next gantry','Use an open lane in your direction','Enter and leave before the next red X'],1,
      'A red X closes the lane to your direction. The roadway may be changing direction, even if it is empty right now.','redLane')
  ]),

  trip('truck','Beside an eighteen-wheeler','Avoid a truck’s blind spots as your exit approaches.',[
    step('s9','You have caught a tractor-trailer. From the lane to its left you cannot see the driver’s face in the side mirror. Traffic ahead prevents a clean pass.',
      ['Match the truck’s speed beside the cab','Drop back where the driver can see you','Move alongside the trailer on the right'],1,
      'The big mirrors still leave large blind spots. If you cannot see the driver in the mirror, assume the driver cannot see you.'),
    step('s9','Traffic opens and you pass legally. Your right-side exit is coming up, but only one of the truck’s headlights appears in your rearview mirror.',
      ['Move right and brake for the exit','Move right without braking until the ramp','Wait for ample space, even if you miss the exit'],2,
      'Look for the entire front of the truck in your mirror and leave a generous gap. A loaded truck can need much more stopping distance than a car.','exit'),
    step('s8','You miss the ramp by one car length. The shoulder is clear and your navigation screen still shows the old route.',
      ['Continue to the next available exit','Reverse only along the shoulder','Use the median crossover to return'],0,
      'Continue forward to a designated exit. Reversing on an expressway is prohibited, and a median crossing is not a substitute for a ramp.')
  ]),

  trip('blackout','The storm takes out the lights','Respond as a junction moves from dark to flashing signals.',[
    step('s7','After a thunderclap, all the regular intersection lights go completely dark. No officer is present. You are on the wider road.',
      ['Treat the wider road as having priority','Stop as at an all-way stop','Proceed as if your light were flashing yellow'],1,
      'When the entire signal fails, every approach must stop. Check pedestrians and use all-way-stop arrival order.','darkSignal'),
    step('s7','Before you enter, the signal restarts. Your light now flashes red. A car on the cross street faces flashing yellow and continues toward you.',
      ['Go first because you stopped earlier','Expect the other car to make its own stop','Stay stopped and yield until a safe gap opens'],2,
      'Once the lights flash, follow your own color. Flashing red requires a stop and a safe gap. A driver facing flashing yellow may proceed cautiously.','redFlash'),
    step('s7','One block later you face flashing yellow. A van beside you stops, hiding the crosswalk. You see a shoe beyond its front wheel.',
      ['Stop before the crossing and check for a pedestrian','Continue since your light requires no automatic stop','Drive past the van slowly to improve your view'],0,
      'Flashers call for caution. A stopped van can hide a crossing pedestrian. Never pass a vehicle stopped to let someone cross.','yellowFlash')
  ]),

  trip('crew','The work zone moves','Respond to an arrow truck, a narrow lane and a flagger.',[
    step('s5','A striping truck crawls along your lane with amber lights and a flashing arrow directing traffic left. The left lane is busy.',
      ['Slow, yield and merge left when safe','Pass the truck on the shoulder','Stay close to the truck until the lane opens'],0,
      'Mobile maintenance is a work zone even without a line of cones. Follow the arrow, signal and allow enough space for the truck to stop.','roadWork'),
    step('s5','You are through the merge. Workers stand inches from your right lane edge. Cones and opposing traffic leave no lane available for another move.',
      ['Follow the right edge so oncoming traffic has more space','Slow and shift slightly away from the crew within your lane','Briefly cross the centerline for more clearance'],1,
      'When changing lanes is impossible, give workers as much room as you safely can inside your lane. Expect people or equipment to move.'),
    step('s5','A flagger releases your lane, then raises STOP again before you reach the work area. The car in front keeps going.',
      ['Follow it through while the lane is still open','Pass at the lowest posted advisory speed','Stop as directed and wait for a new instruction'],2,
      'A flagger has the authority of a regulatory sign. Your own instruction matters even if the previous driver was waved through.','flagger')
  ]),

  trip('move-over','Three flashing vehicles','Distinguish roadside crews, an emergency scene and a postal vehicle.',[
    step('s5','On a multilane road, a utility truck with flashing amber lights and cones is parked on your shoulder. You have time and a clear adjacent lane.',
      ['Keep your lane and reduce speed slightly','Signal, check mirrors and blind spot, then move over','Move only if a police vehicle is also present'],1,
      'Georgia’s Move Over rule covers this roadside utility crew. Create an open buffer lane when you can do so safely.'),
    step('s5','A second scene appears ahead. A stopped fire engine has its warning lights on. A stream of trucks blocks the lane beside you.',
      ['Slow below the limit and be ready to stop','Continue at the posted limit while using the horn','Force a gap by steering toward the nearest truck'],0,
      'When a safe move is impossible, reduce speed below the posted limit and prepare to stop. Adjust further for people and debris.'),
    step('s5','On a 40 mph road, a postal vehicle ahead displays flashing amber lights. A lane change is impossible. Which passing plan fits the DDS speed rule?',
      ['Hold 40 mph if the worker is seated','Slow to 35 mph and cover the brake','Slow to 30 mph or less and be prepared to stop'],2,
      'For this postal vehicle, compare 10 mph below the limit with 25 mph. The higher value is 30 mph. Slow further or wait if necessary.','speed40')
  ]),

  trip('siren','The siren behind you','Clear a path, let the crew pass and choose where to park.',[
    step('s5','You are already halfway across a clear intersection when you hear a siren. A fire engine is approaching from behind with flashing lights.',
      ['Stop in the middle so the engine can choose a path','Clear the junction, then safely pull right and stop','Turn left across the engine’s likely path'],1,
      'Leave the intersection available for the emergency vehicle to turn. Move safely to the shoulder or as far right as possible and stop.'),
    step('s5','The engine passes. The next lane opens behind it and a car starts following it closely. You are ready to rejoin traffic.',
      ['Follow the car to get through the next light','Wait until the fire engine is 100 feet ahead','Check for other responders and stay at least 200 feet behind'],2,
      'An ordinary driver must stay at least 200 feet behind a responding emergency vehicle. Listen for others before signaling back into traffic.'),
    step('s5','The fire engine stops to answer a fire alarm near your destination. A legal-looking parking space is about 350 feet away.',
      ['Find parking more than 500 feet from the apparatus','Park there since it exceeds 200 feet','Park there only if you leave the hazard lights on'],0,
      'The parking rule differs from the following rule. Do not park within 500 feet of fire apparatus stopped in response to a fire alarm.')
  ]),

  trip('downpour','The first rain in weeks','Manage low grip, standing water and a tightening curve.',[
    step('s8','Rain begins at noon after a long dry spell. Your low beams are on. You count two seconds from the car ahead to your car at a roadside pole.',
      ['Keep the two-second gap until puddles form','Close up so its tail lights are easier to see','Slow gently and increase the following gap'],2,
      'Early rain mixes with oil and residue. DDS highlights the first half hour as especially slippery. Increase the gap before traction gets worse.','slippery'),
    step('s8','You reach standing water. The steering suddenly feels light and your car seems to glide over the pavement.',
      ['Ease off the accelerator and keep steering steady','Brake hard until the steering firms up','Accelerate gently to push water away'],0,
      'The tires may be hydroplaning. Let speed fall and avoid abrupt steering or braking while the tires regain contact.'),
    step('s8','Grip returns. A right bend tightens more than expected. You are already in the curve and still feel too fast.',
      ['Steer tightly and brake hard at the same time','Ease off, brake carefully as needed and hold your lane','Straighten the car across the centerline to slow down'],1,
      'Hard braking on a wet curve can trigger a skid. Slow smoothly, keep a steady line and do most of your braking before the next curve.','curveRight')
  ]),

  trip('fog','Tail lights in the fog','Choose lights and spacing when visibility collapses.',[
    step('s8','A bank of fog closes in between exits. You cannot safely leave the road yet. Which lighting should you use while moving?',
      ['Low-beam headlights','High beams and parking lights','Hazard flashers in place of headlights'],0,
      'Use low beams and slow down. High beams reflect back into your eyes. DDS advises against driving through fog with parking or hazard lights on.'),
    step('s8','Two faint red lights appear ahead. For a moment they look far away, then they suddenly seem close.',
      ['Match their apparent speed','Slow further and increase your margin','Overtake before the fog gets thicker'],1,
      'Fog makes distance hard to judge. Treat the lights as a warning that a vehicle could be much closer or slower than you think.'),
    step('s5','Glare from oncoming lights briefly makes the road hard to see. A solid white line remains visible along your right edge.',
      ['Look directly at the lights to estimate their distance','Steer closer to the yellow centerline','Slow and use the right edge line as a guide'],2,
      'The pavement edge helps you hold your lane when visibility drops. Leave the road at a safe location if the fog is too heavy to continue.')
  ]),

  trip('freeze','An icy morning','Prepare the car, test the surface and recover from a rear skid.',[
    step('s8','Overnight sleet has coated the windows. The windshield is clear in front of your seat, but the side windows and rear glass are still icy.',
      ['Leave once the side mirrors are visible','Clear all windows and check visibility before moving','Drive slowly while the rear defroster catches up'],1,
      'Clear every window before operating the vehicle. Good side and rear visibility is essential when you pull out and scan for hazards.'),
    step('s8','At low speed on a clear, empty stretch, the pavement looks slick. How can you judge the grip available?',
      ['Brake hard once to check the stopping distance','Make a quick turn to see if the car slides','Test the brakes gently and make only slight steering adjustments'],2,
      'When it is safe to test, gentle inputs help you feel how the car responds. Increase spacing and slow gradually well before a turn or stop.','slippery'),
    step('s8','On a shaded patch the rear of your car starts sliding to the right. What is your first correction?',
      ['Ease off and steer gently to the right, then straighten as grip returns','Turn sharply left and hold the brake','Add power and keep the wheel fixed'],0,
      'In a rear skid, steer in the direction the rear slides. Avoid overcorrecting. Once control returns, brake lightly if needed and steer toward a safe path.')
  ]),

  trip('night','Deer beyond the headlights','Drive from a lit town onto a dark rural road.',[
    step('s5','You are still on a well-lit road just outside town. There is no traffic ahead. Is this a good place to use high beams?',
      ['Yes, whenever the opposing lane is empty','Yes, if you are above 35 mph','Keep low beams on the lighted road'],2,
      'Save high beams for dark rural stretches when other vehicles are not nearby. Allow enough stopping distance within the road you can see.'),
    step('s11','Later on a dark road with high beams on, you spot a deer standing still on the shoulder ahead. The opposing lane appears empty.',
      ['Slow immediately, briefly blink the lights and switch to low beams','Keep high beams fixed on the deer and maintain speed','Move into the opposite lane to pass it'],0,
      'A deer can suddenly bolt toward the road. DDS recommends slowing and switching to low beams to avoid blinding it. Short horn blasts may help.','deer'),
    step('s11','The deer crosses. A second deer immediately runs out behind it as headlights appear in the opposite lane.',
      ['Steer across the centerline before the oncoming car arrives','Brake under control and keep your lane','Swerve onto the shoulder behind the deer'],1,
      'Deer often travel in groups. Reduce speed as much as safely possible. Swerving may cause a head-on collision or send you off the pavement.')
  ]),

  trip('blowout','A bang on the Connector','Control a tire blowout and make an emergency stop.',[
    step('s8','At freeway speed you hear a bang, and the steering pulls hard to one side. You have room ahead but cars are alongside.',
      ['Grip the wheel, ease off the accelerator and stabilize the car','Use maximum braking while steering toward the shoulder','Turn hard away from the pull'],0,
      'Control comes first. Let the car slow and use light braking only if necessary and safe. Avoid a sudden lane change at speed.'),
    step('s8','The blowout has carried you onto a wide, clear shoulder. Your car is still moving quickly. What now?',
      ['Return to the lane before the edge rises','Stay on the shoulder and let the car coast to a safe stop','Accelerate along the shoulder to reach the exit'],1,
      'A quick correction back onto the pavement can send the car across traffic. With the tire failed and a safe shoulder available, let the car stop there.'),
    step('s8','The car is safely off the roadway. You can see a service sign about half a mile away and have a working phone.',
      ['Walk along the shoulder to the service station','Leave the lights off to conserve power','Activate hazard lights and call for assistance from a safe place'],2,
      'Signal the breakdown with your flashers. Avoid walking along the freeway or standing near moving traffic to seek help.','services')
  ]),

  trip('country-pass','Behind a slow pickup','Plan a legal two-lane pass and check who is behind you.',[
    step('s5','The yellow line on your side becomes broken as you approach a bridge only 80 feet away. The oncoming lane is empty.',
      ['Pass before the bridge if you can accelerate quickly','Stay behind the pickup through the bridge area','Pass on the paved shoulder instead'],1,
      'Georgia prohibits passing on a two-lane road within 100 feet of a bridge, viaduct or tunnel. Broken paint alone does not settle the decision.','brokenYellow'),
    step('s5','Well beyond the bridge, you see a long, clear passing zone. A sedan behind has already moved into the left lane to pass you.',
      ['Hold your lane and do not speed up','Signal left and start your own pass first','Flash a turn signal to wave the sedan past'],0,
      'Check behind before pulling out. Let the overtaking car finish without increasing speed. Georgia also prohibits flashing a turn signal as an invitation to pass.'),
    step('s5','The sedan is now far ahead. You could pass the pickup and return right before the pennant, but an oncoming car would be only 180 feet away as you finish.',
      ['Pass since you would finish before the pennant','Go if the pickup slows a little','Wait for a longer opening'],2,
      'You need both clearances. Finish before the no-passing zone begins and before opposing traffic comes within 200 feet.','noPassing')
  ]),

  trip('parallel','One space on the right','Parallel park using the car ahead as a reference.',[
    step('s5','You find a legal curb space on your right. You signal and check traffic. Where should you line up before backing?',
      ['Beside the car ahead, about two feet door to door','Beside the car behind, about one foot away','With your nose angled into the empty space'],0,
      'Start roughly even with the vehicle ahead of the space. Check the area behind you and back slowly with the wheels turned toward the curb.'),
    step('s5','You are backing with the wheels turned right. Your front door passes the rear bumper of the car ahead. The path behind is clear.',
      ['Turn sharply left right now','Keep full right steering until the bumper reaches the curb','Straighten the wheels and continue backing diagonally'],2,
      'This is the reference point for straightening. Continue slowly on the diagonal until your own front bumper clears the car ahead.'),
    step('s5','Your front bumper is now clear and there is room behind. How do you bring the nose into the space?',
      ['Keep the wheels straight and reverse to the curb','Steer sharply left while backing slowly, then stop and center','Steer right again and accelerate forward'],1,
      'Turning left while reversing brings the front inward. Stop before the car behind, then steer right as you pull forward to center the car.')
  ]),

  trip('cycle','A cyclist by the curb','Pass safely, account for a bike lane and check before a turn.',[
    step('s9','A cyclist ahead moves away from a row of parked cars into your travel lane. An empty bike lane runs along the curb.',
      ['Use the bike lane to get around the rider','Sound the horn until the rider moves back','Give the rider room and wait for a safe pass'],2,
      'A cyclist may use the full travel lane. Parked car doors and damaged pavement can make the curb side dangerous.','bikeRoute'),
    step('s9','The road narrows. A lane change is unsafe. You are in a 30 mph zone, and you have room to leave four feet. Which plan meets the passing rule?',
      ['Hold 30 mph because you have more than three feet','Slow to 25 mph or less and maintain the clearance','Use 28 mph if the cyclist keeps straight'],1,
      'Compare 30 minus 10 with 25. The higher value is 25 mph. Maintain at least three feet and slow further or wait if conditions demand it.','speed30'),
    step('s9','At the next red light, the rider catches up in the bike lane on your right. Your light turns green. You want to turn right and the rider continues straight.',
      ['Yield, recheck the right blind spot and turn once clear','Turn first because you passed the rider earlier','Enter the bicycle lane and wait there for a gap'],0,
      'An earlier pass gives you no priority at the turn. Watch for a rider arriving from behind before crossing a bike lane.','bikeLane')
  ]),

  trip('rider','One small headlight','Read a motorcyclist’s movement without guessing.',[
    step('s9','A motorcycle approaches as you wait to turn left into a side street. The rider’s turn signal is on, but the bike is still moving straight.',
      ['Turn now because the rider signaled','Wait until the rider’s path is certain and the way is clear','Begin turning and stop halfway if the rider continues'],1,
      'Some motorcycle signals do not cancel automatically. The narrow outline can also make the bike look farther away or slower than it is.'),
    step('s9','The rider turns into your destination street. You follow. When the bike passes a mailbox you count two seconds before reaching it on dry pavement.',
      ['Open the gap to three or four seconds','Keep the same gap because the road is dry','Close to one second near the next intersection'],0,
      'DDS recommends three or four seconds behind a motorcycle in good conditions. A rider may stop quickly or change position around a hazard.'),
    step('s9','The rider moves left within the lane to avoid rough pavement, then returns to the right edge. There is room for your car beside the motorcycle.',
      ['Pass in the lane if you can leave three feet','Sound your horn and pass beside the rider','Wait until you can pass legally in an adjacent lane'],2,
      'A motorcycle gets the full lane. The bicycle clearance rule does not authorize sharing that lane to pass a motorcycle.')
  ]),

  trip('collision','A collision on I-285','Clear a travel lane, summon help and protect the scene.',[
    step('s11','You and another driver stop after a minor collision on a multilane freeway. Nobody appears seriously hurt, both cars drive normally and a safe shoulder is open.',
      ['Stay in the travel lane until photos are taken','Leave one car in the lane to preserve its position','Move both cars to safety if doing so creates no further danger'],2,
      'Under these conditions Georgia requires moving the vehicles out of traffic. Moving safely by itself does not establish fault or mean you fled the scene.'),
    step('s11','Now safely on the shoulder, the other driver develops neck pain. The visible damage seems minor. You can see a green mile marker.',
      ['Call 911 now and report the highway, direction and mile marker','Wait for a repair estimate to see if reporting is required','Help the driver stand up and walk before calling'],0,
      'An injury triggers immediate notification regardless of damage cost. Request medical help and avoid moving the injured person unless absolutely necessary.','milepost'),
    step('s11','Help is on the way. The dispatcher asks you to stay safe. You have reflective triangles in your trunk, but getting them would expose you to fast traffic.',
      ['Stand in the travel lane to warn drivers','Use hazard lights and stay clear of traffic','Walk back along the freeway to place the triangles'],1,
      'Warn approaching drivers only when it is safe to do so. Use your flashers and avoid exposing yourself or others to a second collision.')
  ]),

  trip('parked-car','A scrape in a parking lot','Respond when the other driver is away from the vehicle.',[
    step('s11','While backing a borrowed car, you scrape an unattended parked car. The mark looks minor. What is the first thing to do?',
      ['Stop safely and try to find the owner','Leave if the damage seems under $500','Drive around the block before deciding'],0,
      'Stop immediately in a safe place. The duty to contact the owner or leave identifying information applies even to apparently minor damage.'),
    step('s11','You cannot locate the owner. What information should you leave on the parked car?',
      ['A phone number and the time of the scrape','Your name and address plus the name of the owner of the car you drove','Only the borrowed car’s license plate number'],1,
      'Leave the identifying information where the owner will notice it. The name of the vehicle owner matters because you borrowed the car.'),
    step('s11','A better look reveals a broken lamp and deep damage clearly over $500. You have already left a visible note. Is anything else required?',
      ['Wait for the parked car’s owner to call','Notify only the person who lent you the car','Notify law enforcement immediately as well'],2,
      'Leaving a note fulfills a separate responsibility. Damage over $500 also requires immediate notification of the nearest law enforcement agency.')
  ]),

  trip('tracks','Stalled on the tracks','Get everyone clear and find the crossing’s emergency contact.',[
    step('s5','You drove onto a clear railroad crossing with room beyond it. Your engine suddenly cuts out directly over the rails and will not restart.',
      ['Keep trying the ignition until warning lights come on','Get everyone out and away from the tracks immediately','Stay inside and call a towing company first'],1,
      'Get people clear first. A disabled car can be replaced. Do not wait for a warning signal or spend time collecting belongings.','crossbuck'),
    step('s5','Everyone is out. There is no train in view. You spot the blue Emergency Notification System sign from a safe position beside the road.',
      ['Walk down the tracks to look around the bend','Return to push the car off before calling','Use the sign’s emergency number and report the blocked crossing'],2,
      'The sign provides a direct emergency contact for that railroad. Report the vehicle on the rails immediately. If you cannot reach the railroad, call 911.'),
    step('s5','You are on the phone with the railroad. Two tracks run through the crossing and you do not know the street name. What detail is most useful?',
      ['Read the crossing identifier from the emergency sign','Describe the color of the last train','Give only the number of tracks on the plaque'],0,
      'The identifier pinpoints the crossing for emergency staff. Stay clear of all tracks while help is arranged.','tracks')
  ])
]
