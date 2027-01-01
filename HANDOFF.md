# DriveATL

[Play the owner-private build](https://driveatl-permit-6817.observantforum5.chatgpt.site) · [Editable source](https://github.com/pranftw/dmv/tree/work) · [Learning goal](GOAL.md)

The main view opens into a playable street. The lesson number opens the route list. On phones, Menu also contains the route list, camera, reset, display and driving settings. Use the arrow keys or WASD, Q and E for turn signals, V to look behind, Z and X for shoulder checks, B for reverse and F for freeway cruise. Tap Look back to latch the rear view in parking drills. P pauses. The full-screen control appears on supported browsers.

Switching from left-side traffic is off by default. Enable it from the route list, driving settings or handbook. It adds a chapter, practice questions, a linked trip, lane and turning cues and metric equivalents. Georgia drives always use the right side of the road.

## Development

Use Node 22 or newer and run the following from this directory.

```sh
npm ci
npm test
npm run build
npm run dev
```

The build produces one self-contained file at `dist/index.html`. With Vite running in another shell, run the interactive tests below. For a release, serve the built folder locally and substitute its URL for the development URL. A browser with WebGL 2 is required for driving. The study screens can run without it.

```sh
npx playwright install chromium webkit
TOUCH=1 node scripts/drive-browser.mjs http://localhost:3000/ chromium
node scripts/drive-browser.mjs http://localhost:3000/ webkit
```

The checks use normal controls with an accelerated simulation clock. Browser replays default to performance graphics. Set `HIGH_QUALITY=1` to run them with full graphics. In development, add `?test=1` to expose `window.driveTest.start(id, assist, variant)`, `press(name)`, `release(name)`, `read()` and `advance(milliseconds, paint)`. Only that mode replaces real-time play with a controllable clock. The test runner accepts `TOUCH=only` for just the Chromium touch checks. Safari on real Apple hardware still needs a device pass.

## Scope

- 26 road lessons, four parking and maneuver drills, a mapped Peachtree Street drive, and a separate free drive. A five-stage mock drive hides coaching. Clean graded drives earn peaches, and unassisted results are tracked separately.
- Atlanta drives → Freeways opens merging and exiting, carpool and solo HOV drives, Move Over and a link to the sign and decision collection. The permit page has a direct link to the collection. HOV openings and traffic are constructed exercises.
- The knowledge test uses separate 20-item Rules and Signs sections. The DDS threshold is 15 correct in **each**. Daily challenges share five Atlanta questions by local date. The first score is saved and the user can copy a result or download an image. No post is made automatically.
- `driveATL.1` stores progress, settings, exam state and daily attempts in local storage. `driveATL.active` stores active driving state in session storage. Use the same tab and origin for a driving resume. Storage and availability on file URLs depend on browser settings. There is no sync service.
- [Coverage](COVERAGE.md), [sign inventory](SIGN-COVERAGE.md) and [research notes](RESEARCH.md) describe the evidence and gaps. This independent study tool cannot certify a driver or provide supervised hours.

## Release

Keep GitHub source and the owner-only Sites artifact separate. The Sites source has a hosting configuration and the built HTML. Preserve the origin and sharing scope. Rebuild, replay, check the diff, commit and push the work branch without forcing. Update the standalone download and private artifact from the same build. Do not commit research downloads, credentials or personal browser state. There is no recurring automation.
