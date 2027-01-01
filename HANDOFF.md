# DriveATL

[Play DriveATL](https://driveatl-permit-6817.observantforum5.chatgpt.site/) · [Source](src/) · [Learning goal](GOAL.md)

On a fresh visit, follow the highlighted controls through the eight-step walkthrough. Tap the chevron beside the step or lesson number to choose a drive. The walkthrough can be skipped with the close icon and replayed from the drive list. Hover or focus a control to see what it does. On a phone, press and hold a menu icon for its label.

- **Right of way** in the drive list opens nine selectable situations. Compare different arrival orders, a simultaneous four-car stop and three YIELD approaches. Shuffle favors situations you have yet to complete cleanly. Replay preserves your selected traffic pattern. **Who goes first?** in Permit test offers 41 decisions, including three-way ties and conflicting turns.
- **Map** or **M** opens the route planner. Choose a pin, start navigation and use the mini-map and next-turn directions. The seven destinations are in a simulated practice district with twelve other drivers. A missed turn recalculates the route. Finish behind the destination stop line. Peachtree Street is a separate drive based on simplified public road centerlines.
- **Controls** include the arrow keys or WASD, Q and E for turn signals, V to look behind, Z and X to check the sides, L for headlights and F for freeway cruise. In parking drills, tap the rear-view symbol to keep looking back. P pauses. Menu on a phone also has camera, reset, display and driving settings. Full screen is available on supported browsers.
- **Gears** are P, R, N and D. Select one with the gear strip or keys 1 through 4. On touchscreens tap the speedometer or parking gear indicator. Stop before shifting. The brake holds the stationary car while you select a gear. In Reverse use the accelerator while checking behind you. The B shortcut also backs up from a stop.

Switching from left-side traffic is off by default. Enable it from the route list, driving settings or handbook. It adds a chapter, practice questions, a linked trip, lane and turning cues and metric equivalents. Georgia drives always use the right side of the road.

## Development

Use Node 22 or newer and run the following from this directory.

```sh
npm ci
npm test
npm run build
npm run dev
```

The game is self-contained in `dist/index.html`. The build also copies the social image and robots file from `public/`. With Vite running in another shell, run the interactive tests below. For a release, serve the built folder locally and substitute its URL for the development URL. A browser with WebGL 2 is required for driving. The study screens can run without it.

```sh
npx playwright install chromium webkit
TOUCH=1 node scripts/drive-browser.mjs http://localhost:3000/ chromium
node scripts/drive-browser.mjs http://localhost:3000/ webkit
node scripts/first-drive.mjs http://localhost:3000/ chromium
node scripts/first-drive.mjs http://localhost:3000/ webkit
node scripts/intersections.mjs http://localhost:3000/ chromium
node scripts/intersections.mjs http://localhost:3000/ webkit
node scripts/layout.mjs http://localhost:3000/
```

The checks use normal controls with an accelerated simulation clock. Browser replays default to performance graphics. Set `HIGH_QUALITY=1` to run them with full graphics. In development, add `?test=1` to expose `window.driveTest.start(id, assist, variant)`, `press(name)`, `release(name)`, `read()` and `advance(milliseconds, paint)`. Only that mode replaces real-time play with a controllable clock. The test runner accepts `TOUCH=only` for just the Chromium touch checks and `FREEWAY_ONLY=1` for focused lane and ramp replays. Safari on real Apple hardware still needs a device pass.

The layout checks measure margins, icon centers, control rows, map pins, safe areas and overlaps. `LAYOUT_FAST=1` skips rasterizing the 3D scene for geometry checks. `LAYOUT_SHOTS=/tmp/driveatl` saves screenshots with the scene rendered. For first-drive screenshots use `FIRST_SHOTS=/tmp/walkthrough`.

## Graphics

The controls, instruments and study signs are SVG. The maps draw paths and labels locally. Road signs, pavement markings and guide boards use 3D geometry. [Sign geometry tests](test/sign-geometry.test.js) check silhouettes, lettering and mesh coverage. The outlines in `src/signData.js` ship with source. Regenerate them after changing their SVG designs or font with [the outline script](scripts/sign-outlines.py), which lists its optional Python packages. No Python installation is needed to build or play.

## Scope

- 31 road lessons, four parking and maneuver drills, a mapped Peachtree Street drive and a separate free drive. Two eight-stage mock drives hide coaching. Clean graded drives earn peaches, and unassisted results are tracked separately.
- The freeway shortcut in the drive list opens merging, right and left exits, carpool and solo HOV drives, Move Over and a link to the sign and decision collection. For the left exit, choose **A signed left exit** and follow Exit 12 for Piedmont Ave. This interchange is fictional. The permit page has a direct link to the collection. HOV openings and traffic are constructed exercises.
- The knowledge test uses separate 20-item Rules and Signs sections. The DDS threshold is 15 correct in **each**. Daily challenges share five Atlanta questions by local date. The first score is saved and the user can copy a result or download an image. No post is made automatically.
- `driveATL.1` stores progress, settings, exam state and daily attempts in local storage. `driveATL.active` stores active driving state in session storage. Use the same tab and origin for a driving resume. Storage and availability on file URLs depend on browser settings. There is no sync service.
- [Coverage](COVERAGE.md), [sign inventory](SIGN-COVERAGE.md) and [research notes](RESEARCH.md) describe the evidence and gaps. This independent study tool cannot certify a driver or provide supervised hours.

## Release

To refresh the share image, start Vite and run `node scripts/share-preview.mjs` with Playwright Chromium installed. The script drives the Midtown route and captures a 1920 × 960 JPEG near the Fox Theatre. It hides the controls and enlarges the wordmark for small screens. Review the framing before rebuilding. The image is fetched by link crawlers separately from the game.

If the public URL changes, update the canonical, Open Graph and X tags in `index.html` along with the homepage and documentation. **Copy for X** uses the canonical URL, so it never shares a testing address. Check that the deployed page and image both return HTTP 200 without a login.

Keep GitHub source and the Sites artifact separate. The Sites source has a hosting configuration and the entire built `dist/` directory. Preserve the origin and sharing scope. Rebuild, replay, check the diff, commit and push the work branch without forcing. Update the standalone download and site from the same build. Do not commit research downloads, credentials or personal browser state. There is no recurring automation.
