# DriveATL

DriveATL is a free browser game for learning Georgia’s driving rules and regulations on simulated streets and freeways around Atlanta.

**[Play DriveATL](https://driveatl-permit-6817.observantforum5.chatgpt.site/)** on your phone or computer.

## Why I built DriveATL

While studying for my Georgia learner’s permit, I wanted a way to make the rules in the driver’s manual more interesting to learn. I kept coming back to four-way stops. What if the car on my right stopped just after I did? What if we stopped at the same time?

I built DriveATL with ChatGPT so I could try both situations at the same intersection. You decide when to go, see how the other drivers respond and get feedback if you make a mistake. Then you can change the arrival order and see how that changes your decision.

The idea is to play alongside the manual. Read up on a rule, try it in a guided lesson, then turn off the hints and see if you can apply it on your own. **You’ll still need real driving practice with a qualified supervisor.**

[![DriveATL gameplay on Peachtree Street approaching Atlanta’s Fox Theatre](public/driveatl-peachtree.jpg)](https://driveatl-permit-6817.observantforum5.chatgpt.site/)

## Take your first drive

The walkthrough guides you through a right turn. Use the arrow keys or WASD to drive, Q and E to signal, and Z and X to check for traffic. On a phone, use the on-screen controls. Open the map to pick a destination, or choose a lesson to practice a specific situation.

- Practice all-way stops, freeway merges, left and right exits, HOV lanes and parking.
- Try a mock road test without coaching, or take separate road rules and road signs quizzes.
- Turn on the guide for drivers used to left-side traffic in driving settings.

Progress stays in your browser. Driving requires WebGL 2. The handbook and permit practice also work without it.

## For learning only

DriveATL is independent of the Georgia Department of Driver Services (DDS). AI-generated lessons and feedback may contain mistakes. Use caution and verify the rules in the current [Georgia DDS Drivers’ Manual](https://dds.georgia.gov/drivers-manual). Playing does not count toward supervised driving hours or guarantee a passing score. Never play while driving.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Run `npm test` for the test suite and `npm run build` for a production build. The game runs from `dist/index.html` on its own. For a website, publish the whole `dist/` directory so link previews can find the screenshot.

See the [developer guide](HANDOFF.md) for browser tests and screenshot capture, the [coverage notes](COVERAGE.md) for practice topics and the [sign inventory](SIGN-COVERAGE.md) for road signs.

## Credits and licenses

Idea by [Pranav](https://pranavsastry.com/). Implementation by ChatGPT.

DriveATL builds on [pmndrs/racing-game](https://github.com/pmndrs/racing-game). The [vehicle code](src/vehicle.js) adapts its keyboard controls, steering, chassis motion and chase camera for street driving. See the [original MIT license](LICENSE.pmndrs.md).

The [sound engine](src/sound.js) adapts vehicle and road sounds from [Ocean Drive](https://github.com/StarKnightt/ocean-drive) by Prasenjit (StarKnightt). See the [source credits and MIT license](LICENSE.oceandrive.md).

The project declares [ISC](https://spdx.org/licenses/ISC.html) in [package.json](package.json). Third-party contributions retain their own licenses. The game includes the original notices under **Handbook → About → Licenses**.

- Rendering uses [Three.js](https://github.com/mrdoob/three.js), with [Lucide](https://lucide.dev/) icons and [Geist](https://github.com/vercel/geist-font) type.
- Peachtree Street follows simplified [U.S. Census Bureau TIGER/Line roads for Fulton County](https://www2.census.gov/geo/tiger/TIGER2025/ROADS/tl_2025_13121_roads.zip). See the [research notes](RESEARCH.md) for how the route was built.
- The road and grass textures use [Asphalt 02](https://polyhaven.com/a/asphalt_02) by Rob Tuytel and [Grass Ground](https://polyhaven.com/a/grass_ground) by Charlotte Baglioni, available under [CC0 from Poly Haven](https://polyhaven.com/license).
