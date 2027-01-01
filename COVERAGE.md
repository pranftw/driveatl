# Georgia permit and road test practice

[Georgia DDS](https://dds.georgia.gov/testing-and-training/test-and-exams-information) scores Road Rules and Road Signs separately. You need **15 of 20 in each section**. A perfect signs score cannot offset 14 correct rules answers. DDS sets a **75%** passing score on the road skills test. DriveATL counts clean driving stages, so its scores do not predict a DDS result.

## Where to start

1. Take the eight-step walkthrough. Signal right, approach the stop line, brake to a full stop, look left, right and left again, then steer and accelerate into the right lane.
2. Practice one skill at a time. Compare turns in both directions and try a clear YIELD approach after a busy one. On a two-way street, keep the yellow centerline to your left.
3. Take a fresh two-part knowledge exam. Review missed items and try related questions. Use **Before your test** for the application, screening and retest checklist.
4. Try both eight-stage driving tests. Review each missed maneuver with a qualified supervising driver. Only real supervised driving can count toward required experience.

## Study inventory

The [study bank](src/quiz.js) contains **658 distinct items**. Each trip contributes three decisions. Topic collections, mock exams and the public sample practice set reuse items from this inventory.

| Material | Items | What to practice | Checks |
|---|---:|---|---|
| [Rules and test preparation](src/bank.js) | 296 | Includes 12 knowledge-test logistics questions and six road-test preparation questions. Mock knowledge exams keep those two topics separate from Road Rules. | [Test preparation](test/permit-study.test.js) |
| [Signs, signals and pavement markings](src/signs.js) | 195 | Identify the sign or marking and choose the correct action. | [Visual inventory](SIGN-COVERAGE.md), [geometry](test/sign-geometry.test.js) |
| [49 decision trips](src/scenarios.js) | 147 | Make three consecutive choices about one situation. Get all three correct to master a trip. | [Trip order and review](test/permit-study.test.js) |
| [Daily challenge prompts](src/daily.js) | 20 | These prompts join other illustrated items in a five-question round that changes at midnight in Atlanta. | [Daily rotation and scoring](test/daily.test.js) |

The optional guide for drivers switching from left-side traffic adds four rules questions and one three-decision trip to the default selection. These seven items are included in the 658.

**Who goes first?** includes [41 right-of-way decisions](test/priority.test.js). There are 26 standalone questions and five three-decision trips covering four simultaneous arrivals, three drivers at a stop, a two-way stop, a yield sign and emergency traffic in a roundabout.

**Atlanta freeways** collects [19 trips, 46 signs and 16 FAQ entries](src/freewayStudy.js). Each [mixed round](test/freeway-study.test.js) draws one trip about entrances and exits, one about HOV and express lanes, and one about traffic and emergencies. The FAQ is reference material.

## Driving inventory

There are **36 scored drives** across the course, skills lot and Midtown. The walkthrough, free drive, destinations and repeatable variants give additional practice without adding to that total.

| Activity | What the game checks | Tests |
|---|---|---|
| [Walkthrough](src/walkthrough.js) | Pauses between steps and highlights the next control. The first stop requires zero speed. | [Walkthrough](test/walkthrough.test.js) |
| [31 course drives](src/lessons.js) | 13 core lessons, five freeway drives, one roundabout and 12 advanced lessons. Scenarios include signals, crossings, school zones, the school bus, rail gates, work crews, HOV access, night visibility and a braking queue in fog. | [City and freeway](test/drive.test.js), [right exit](test/replay.test.js), [left exit](test/left-replay.test.js), [roundabout](test/roundabout.test.js) |
| [Four lot maneuvers](src/lot.js) | Straight backing for about 50 ft, a three-point turn, parallel parking in a 22 × 10 ft bay and a reverse bay park. The reverse bay is extra practice inspired by learner reports. | [Lot replays](test/replay.test.js), [backing in Reverse](test/transmission.test.js) |
| [Midtown](src/midtown.js) | Drive south along Peachtree toward the Fox Theatre with three signal patterns, opposing cars and lane boundaries. | [Peachtree](test/midtown.test.js) |
| [City navigation](src/directions.js) | Choose one of seven stop-controlled destinations. Follow the route, yield to traffic and stop behind the destination line. A missed turn recalculates the route. A missed stop remains a driving fault. | [Directions](test/directions.test.js), [traffic](test/traffic.test.js) |
| [Automatic transmission](src/transmission.js) | Park, Reverse, Neutral and Drive (PRND). Stop before shifting. In Reverse, the accelerator backs the car up. Freeways lock out reversing. | [Gear changes](test/transmission.test.js), [controls](test/input.test.js) |
| [Two eight-stage mock tests](src/mock.js) | Road skills combines backing, parallel parking, a turnabout, a four-way stop, both turn directions, a pedestrian crossing and following distance. Challenge combines a reverse bay, reduced visibility, unusual signals, road hazards, a turn, a roundabout and either Move Over or a signed exit on the right or left. | [Stage coverage and resume](test/mock.test.js) |

The [right-of-way picker](src/priority.js) offers **nine driving situations** across three of the scored lessons.

| Lesson | Three selectable situations |
|---|---|
| Two drivers | A tie with the driver on the right, a driver on the left stopping first, or the learner stopping first. |
| Four cars stop together | A driver on the right, left or opposite side moves first. Watch who proceeds, let moving traffic clear, then check both sides while stopped. These are possible outcomes of a four-way tie. No compass direction decides the first driver. |
| At a yield sign | Traffic from the right, an empty crossing, or a car from the left followed by another from the right. Slow down and stop if necessary. |

[Driving tests](test/right-of-way.test.js) check early departures, missed glances, rolling stops and safe crossings with or without a stop at YIELD. The 12 mph approach target is a coaching setting. The [federal marking standard, §3B.19](https://mutcd.fhwa.dot.gov/pdfs/11th_Editionr1/part3r1.pdf#page=37) calls for white triangles pointing toward approaching traffic where a yield line is used.

## Georgia manual by section

The [Georgia Drivers’ Manual](https://dds.georgia.gov/drivers-manual) has 11 sections. The counts below show how many study items cite that section directly. **543** items cite a numbered section. The remaining **115** cite the manual as a whole or another [listed source](src/bank.js). A citation count measures references. Coverage varies by topic.

| Section | Items | Coverage |
|---|---:|---|
| [1 · General licensing information](https://dds.georgia.gov/drivers-manual#:~:text=Section%201%3A%20General%20Licensing%20Information) | 2 | Carrying a physical license and complying with a corrective-lens restriction. |
| [2 · Obtaining a license, permit or ID](https://dds.georgia.gov/drivers-manual#:~:text=Section%202%3A%20Obtaining%20a%20License) | 1 | Supervision on a learner’s permit. The [Class CP checklist](https://dds.georgia.gov/georgia-licenses-ids-and-permits/new-license-id-or-permit/how-do-i-learners-permit) supplements age, school and residency questions. |
| [3 · Testing information](https://dds.georgia.gov/drivers-manual#:~:text=Section%203%3A%20Testing%20Information) | 5 | Exam-room rules, assistance, rental vehicles, automated driving aids and straight backing. Check [DDS testing instructions](https://dds.georgia.gov/testing-and-training/test-and-exams-information) for current procedures. |
| [4 · Other services and information](https://dds.georgia.gov/drivers-manual#:~:text=Section%204%3A%20Other%20Services) | 1 | Updating an existing license after a change of address. |
| [5 · Traffic laws](https://dds.georgia.gov/drivers-manual#:~:text=Section%205%3A%20Traffic%20Laws) | 185 | Priority, turning, passing, speed, parking, emergency vehicles, signals and railroad crossings. |
| [6 · Teen driving laws](https://dds.georgia.gov/drivers-manual#:~:text=Section%206%3A%20Teen%20Driving%20Laws) | 6 | Consent, passenger limits, hours and young-driver penalties. See [Class D](https://dds.georgia.gov/georgia-licenses-ids-and-permits/new-license-id-or-permit/how-do-i-class-d) and [Joshua’s Law](https://dds.georgia.gov/joshuas-law-requirements) for training requirements. |
| [7 · Signs, signals and markings](https://dds.georgia.gov/drivers-manual#:~:text=Section%207%3A%20Signs) | 197 | Sign recognition, lane markings, turn arrows, pedestrian signals, roundabouts and signal outages. |
| [8 · Safety guidelines](https://dds.georgia.gov/drivers-manual#:~:text=Section%208%3A%20Safety%20Guidelines) | 71 | Blind spots, merging, following, freeway exits, equipment, fatigue, breakdowns and poor visibility. |
| [9 · Sharing the road](https://dds.georgia.gov/drivers-manual#:~:text=Section%209%3A%20Sharing%20the%20Road) | 49 | Marked and unmarked crossings, school buses, cyclists, motorcycles and trucks. |
| [10 · Losing driving privileges](https://dds.georgia.gov/drivers-manual#:~:text=Section%2010%3A%20Losing%20Your%20Driving%20Privileges) | 11 | Points, suspensions, revocation, limited permits, implied consent and insurance. |
| [11 · Crashes](https://dds.georgia.gov/drivers-manual#:~:text=Section%2011%3A%20Crashes) | 15 | Helping injured people, reporting, exchanging information, clearing lanes and damage to unattended vehicles. |

## Public sample audit

The [DDS practice page](https://dds.georgia.gov/testing-and-training/practice-test) links to a [50-item public sample](https://online.dds.ga.gov/ddsgeorgiagov/practicetest/index.aspx). It contains 45 rules prompts and five sign illustrations. The scored exam uses 20 questions per section. The table maps the public sample’s topics to independently written game questions.

| Sample items | Study focus | Game item IDs in sample order |
|---|---|---|
| 1, 10, 17, 25, 29, 38 | Night visibility, dimming, rain and fog | `rr-dim-lights`, `rr-darkness`, `rr-fog`, `rr-parking-lights`, `rr-fog-distance`, `rr-night-hours` |
| 2, 9, 13, 43 | Attention and hands-free rules | `rr-phone-age`, `rr-attention`, `rr-phone-points`, `rr-mounted` |
| 3, 21, 26 | Stopped responders and active road crews | `rr-move-over`, `rr-work-vehicle`, `rr-move-slow` |
| 4, 20, 24, 27, 31, 41 | Crash duties, DUI, suspensions and accountability | `rr-crash-aid`, `rr-dui-license`, `rr-hit-run`, `rr-chemical-test`, `rr-aggression`, `rr-litter` |
| 5, 14, 15, 19, 30, 33, 42 | Turning on red, yielding and signals changing or flashing | `rr-flash-yellow`, `rr-right-red`, `rr-yellow-conflict`, `rr-fresh-green`, `rr-yield-sign`, `rr-inside-yellow`, `rr-flash-red` |
| 6, 8, 45 | Permit supervision and passenger restraints | `rr-supervisor`, `rr-rear-belt`, `rr-belt-fit` |
| 7, 22, 34 | Motorcycles, school buses and cyclists | `rr-motorcycle-lane`, `rr-bus-center`, `rr-rider-signal` |
| 11, 23, 28, 35, 40 | Lane markings, turn approach and moving from the curb | `rr-double-yellow`, `rr-left-approach`, `rr-change-signal`, `rr-near-line`, `rr-leave-curb` |
| 12, 18, 44 | Losing control and stopping distance | `rr-edge-drop`, `rr-blowout`, `rr-distance` |
| 16, 32, 36 | Freeway merging, breakdowns and missed exits | `rr-merge-speed`, `rr-breakdown`, `rr-miss-exit` |
| 37, 39 | Railroad gates and warning lights | `rr-rail-second`, `rr-rail-arm` |
| 46–50 | Visual sign recognition | `merge`, `noRight`, `slippery`, `school`, `hill` |

## Limits of this guide

- DDS controls the live test and licensing decisions. Practice covers selected administrative requirements. Confirm your eligibility, paperwork and test appointment with DDS.
- City navigation uses a fictional district. Midtown follows simplified street centerlines. Traffic, signals, vehicle dynamics and freeway signs are simulated. Check [GDOT’s HOV guidance](https://www.dot.ga.gov/GDOT/Pages/AFV.aspx) and [Peach Pass rules](https://peachpass.com/travel-the-express-lanes/i-85-and-i-85-ext/) before traveling.
- Blowouts, ramp meters and toll-account decisions are study exercises. View controls cannot verify head movement, posture or awareness. Practice passing, braking distances and manual clutch control with a qualified supervisor. See the [DDS supervised driving guide](https://dds.georgia.gov/book/export/html/34836) and [research notes](RESEARCH.md).

Run `npm test` for the automated checks linked above. With the local server running, [browser replays](scripts/drive-browser.mjs) exercise driving inputs and the [layout audit](scripts/layout.mjs) checks controls, map pins and safe areas.
