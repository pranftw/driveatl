# Georgia permit study guide

[Georgia DDS](https://dds.georgia.gov/testing-and-training/test-and-exams-information) scores Road Rules and Road Signs separately. You need **15 of 20 on each**. Aim for three fresh practice runs at 19 or better on both, then review every missed item. These are study goals and cannot predict an exam result.

## What to practice

1. Drive the right-turn and left-turn lessons back to back. Say which lane you’ll enter before moving. After every turn onto a two-way street, check that the yellow centerline is on your left.
2. Compare a stopped school bus with a stopped emergency vehicle. Recall which traffic must stop for the bus, then rehearse the lane change or slowdown for a responder on the shoulder.
3. On the freeway, check mirrors and the blind spot, signal early, and choose a gap. Count seconds from a roadside marker to check following distance. The game asks for three seconds. DDS describes a two-second check for a car in good conditions and advises more space when conditions worsen.
4. Review [manual sections 5 and 7–11](https://dds.georgia.gov/drivers-manual) for exceptions, vehicle emergencies and license consequences. The [DDS supervised driving guide](https://dds.georgia.gov/book/export/html/34836) also covers belt fit, hill parking and night vision. Only real supervised driving can count toward road experience.

## Public sample audit

The [DDS practice page](https://dds.georgia.gov/testing-and-training/practice-test) links to a [50-item public sample](https://online.dds.ga.gov/ddsgeorgiagov/practicetest/index.aspx). Two reads returned the same 45 rules prompts and five sign illustrations. The sample has a different mix from the scored knowledge exam. The table maps concepts to original game questions. No answers were submitted.

| Sample items | Study focus | Examples in the game |
|---|---|---|
| 1, 10, 17, 25, 29, 38 | Night visibility, dimming, rain and fog | `rr-dim-lights`, `rr-darkness`, `rr-fog`, `rr-parking-lights`, `rr-night-hours` |
| 2, 9, 13, 43 | Attention and hands-free rules | `rr-attention`, `rr-phone-age`, `rr-phone-points`, `rr-mounted` |
| 3, 21, 26 | Stopped responders and active road crews | `rr-move-over`, `rr-move-slow`, `rr-work-vehicle` |
| 4, 20, 24, 27, 31, 41 | Crash duties, DUI, suspensions and accountability | `rr-crash-aid`, `rr-dui-license`, `rr-hit-run`, `rr-chemical-test`, `rr-aggression`, `rr-litter` |
| 5, 14, 15, 19, 30, 33, 42 | Turning on red, yielding and signals changing or flashing | `rr-right-red`, `rr-yield-sign`, `rr-fresh-green`, `rr-inside-yellow`, `rr-flash-red`, `rr-flash-yellow` |
| 6, 8, 45 | Permit supervision and passenger restraints | `rr-supervisor`, `rr-rear-belt`, `rr-belt-fit` |
| 7, 22, 34 | Motorcycles, school buses and cyclists | `rr-motorcycle-lane`, `rr-bus-center`, `rr-rider-signal` |
| 11, 23, 28, 35, 40 | Lane markings, turn approach and moving from the curb | `rr-double-yellow`, `rr-near-line`, `rr-left-approach`, `rr-change-signal`, `rr-leave-curb` |
| 12, 18, 44 | Losing control and stopping distance | `rr-edge-drop`, `rr-blowout`, `rr-distance` |
| 16, 32, 36 | Freeway merging, breakdowns and missed exits | `rr-merge-speed`, `rr-breakdown`, `rr-miss-exit` |
| 37, 39 | Railroad gates and warning lights | `rr-rail-arm`, `rr-rail-second` |
| 46–50 | Visual sign recognition | `merge`, `noRight`, `slippery`, `school`, `hill` |

The source banks contain 245 original [rules questions](src/bank.js) and 195 [sign, signal and marking questions](src/signs.js). See the [visual inventory](SIGN-COVERAGE.md) and [handoff](HANDOFF.md) for integration status. This audit covers the public sample only. Use the full manual and check current DDS instructions before your visit.

## Additional coverage and gaps

| Practice | What is checked | Test |
|---|---|---|
| 31 scored drives and a free drive | Guided and manual inputs, traffic conflicts, ties, signals and alternatives | [Route replays](test/replay.test.js), [driving](test/drive.test.js), [roundabout](test/roundabout.test.js) |
| Midtown | Three signal patterns, manual steering, stop lines, opposing vehicles and lane boundaries | [Peachtree](test/midtown.test.js) |
| Four freeway drives and 19 decision trips | Entry, gaps, carpool and solo HOV eligibility, lane lines, emergencies, toll differences and exits | [Driving](test/replay.test.js) and [freeway study](test/freeway-study.test.js) |
| Knowledge and review | Independent thresholds, fresh exams, question and sign integrity, dated daily challenge, optional transition practice | [Study checks](test/daily.test.js) |

The 586 items include 245 rule questions, 195 illustrations, 126 decisions in 42 trips and 20 daily-only prompts. The freeway and transition collections reuse relevant items. The opt-in transition switch exposes seven additional items within that total. [Research notes](RESEARCH.md) explain the road and learner evidence.

Remaining work includes a line-by-line legal audit beyond the sample, more traffic combinations and validating the training maneuvers with instructors. Some topics such as blowouts, ramp meters and toll-account decisions are interactive questions only. The game cannot evaluate actual head movements, real braking distances or a driver’s eligibility.
