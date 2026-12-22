# Extreme Descent V8 • THE SIGMAS

Open **dist/index.html** directly in a recent browser. Everything needed for the game is bundled. Optional spoken directions depend on the device's installed voices and speech services. The hosted version keeps V7's save key. A downloaded copy, a different origin or another browser can have separate saves.

## Play

- Choose **Drive → Mountain passes**. Select the Rolls-Royce Cullinan, then try the 3 km Sahyadri Sprint or the 21 km Malshej Ghat. There are nine long routes of 20–30 km plus the sprint. The routes are fictional interpretations with continuous elevation and turns. They do not follow real GPS surveys.
- Press M for tracks. **World tours** retains V7's stage-based routes and activities. **Classic tracks** has the shorter layouts. Free roam opens the existing basin. No AI traffic has been added.
- WASD or arrows drive. S brakes, then engages reverse when held at rest. On mountain passes use the warning, suggested entry speed and map to anticipate hairpins. Slow before the turn and use a light throttle through it. The optional gravel lane is on the right and pays extra for distance driven. Use **Driving options** for spoken Hindi or English directions, weather, tyre pressure and ABS.
- R rights the car. Backspace returns to the last checkpoint. F repairs when allowed. R retains damage, brake heat, wear and fuel. One life and daily runs end on recovery. Use Escape to pause, retry or see the **Damage scan**. The display shows modelled damage, disc temperature, coolant and the last uninterrupted stop from over 36 km/h.
- Try the **Run** selector for 15 optional challenges. Avalanche and flood use moving pursuit fronts. Parking is a precision stop in the last 20 m. Daily uses a UTC date seed for rock placement. Endurance uses simplified wear and fuel. Time attack, Midnight and Hill climb add eight seconds per recovery or repair. Route-specific best times are local. The classic Normal brakes ghost remains available on classic tracks.
- **Playground** opens the stunt park, crash lab, editor and earlier modes. Try Triple loop, Corkscrew, Wall ride or Broken bridge. The editor supports the new twist, bank and gap sections. Approach straight. Stunt loops and banked tracks use guided contact constraints with speed and load checks. The gate and multi-ramp courses require steering.
- O opens panels, C switches views, F4 replays, Y reviews an impact, T shows telemetry. Replay also samples moving tour actors and rotor heat. Existing capture options include X for a photo and Z for video in supported browsers. Low quality and Lite are available in Settings. Lite uses 2D projection and sprites, with reduced camera and scenery detail.

## Vehicles and measurements

48 selectable vehicles including the Phantom VIII and the new AWD Cullinan. Refer to **real.js** for vehicle data sources and estimates. The original concepts have individual speed ceilings and braking packages. Downhill momentum can exceed the flat-road power limit. Pedal pressure, bias, tyre friction, damage and heat influence stopping. In the garage, compare a vehicle's 0–100 time and dry and wet 100–0 stopping distances.

**performance.csv** contains stock fixed-step simulation results. Run **node measure.mjs > performance.csv** after installing dependencies to reproduce them. Maximum speed is the peak over 140 seconds on level ground. The brake test starts at 100 km/h on level ground with cool brakes, assisted steering and grip factors 1.0 and 0.76. It excludes human reaction time. Heat tests artificially repeat stops with retained heat. These are gameplay approximations. Never use the results as real-world braking guidance or a safety rating.

The models are original procedural meshes, not manufacturer CAD or scanned 3D assets. Recorded visuals and sound are simulated. Mountain scenery uses repeated instanced assets and limited-distance geometry. Flood and slide effects are stylised. The component display is a schematic. No soft-body crash solver, full fluid physics or new multiplayer server is included.

## Build and checks

Install Node.js and run npm ci, npm run build and npm test. The output is dist/index.html. The new passes.test.mjs samples the route geometry, verifies finish triggers and runs scripted steering through the practice route in the Cullinan, Fortuner and Nano. The other long routes have been sampled without a full driving run through every challenge. braking.test.mjs checks cold and repeated stops. Regression coverage includes hinges, damage, lab launches, handling, classic routes, the editor and recovery. Browser checks used Chromium in Lite and software WebGL. Real-device frame rates depend on hardware.

V7.md describes legacy tours. Older V6 documentation follows for compatibility.

---

# Extreme Descent V6 • THE SIGMAS

Open dist/index.html in a current desktop browser. The standalone HTML has the same game, including the models, sounds, typefaces and menus. No asset server or login is required for offline play. Use WebGL 2 and hardware acceleration for the full cabin and 3D views.

## New in V6

- **Free Drive** opens Kesar Basin. Choose any vehicle and start at the airfield, market, dunes, ridge or jump yard. There is no timer. The downhill Free Drive option still starts on the selected course.
- **Mountain Rescue** takes fragile supplies to a clinic on Konkan Ghat. Green detours cost eight seconds. The amber lines risk falling rocks or a weak bridge. Slow below 65 km/h on the bridge. Repair and recovery each cost five seconds and cannot heal damaged cargo.
- **R / Right car** places the car upright and keeps damage. **F / Repair** restores parts in place. **Ctrl+R** retries the activity.
- Added Tata Nano, Maruti Suzuki Alto K10 and WagonR, Hyundai Creta, Toyota Innova Crysta, Range Rover Autobiography, Stretch Limousine and two buggies. Updated steering, suspension, grip, cockpit details, glass, paint and panel damage.
- Infinite Stairs has new grades, bends and optional lanes. Scenery, road shading and vegetation vary with route and quality settings. Try **Touchdown** in the stunt park and land near the white stripe for more points.

## Other activities

1. **Crash lab** → Toyota Fortuner → Door strike. Compare 20 km/h with 90 km/h. The post brushes the open left door. Check the hinge row, watch the slow replay, scrub through contact, switch cameras and inspect the car. Select Change test to compare the next result with the last one. Ctrl+R repeats the setup. F repairs after the test.
2. **Tracks** → Normal brakes → Konkan Ghat. Stay within either green opening at a split, use the brakes before turns, and watch for the rail viaduct. Finish the timed layout, then retry to race your best ghost. The ghost toggle is in Settings. The fixed layout depends on track and obstacle density. Backspace returns to the last grounded checkpoint. Each manual recovery, checkpoint return or repair costs five seconds in Normal brakes.
3. **Tracks** → Infinite Stairs. Bends, road works and fork choices break up the descent. Use short taps and steer back into the new heading. Try Light density and Beginner for a gentler run. No brakes disables both brake inputs. Free drive uses regular brakes with shuffled hazards.
4. **Wild Run** → Stunt ramps or Roll practice. Each terrain keeps its centre and roll ramps and gets an earlier left kicker and landing targets. Aim for a bullseye. Jump practice starts on the original full-width launch approach.
5. **Stunt park** → Vertical loop. Hold W through the entry and look for a lane change on exit. Try Double loop, Long jump, Hang time, Barrel roll, Clean landing, Precision gates and Festival run. The score and goal appear during the run. Drive over the finish line for a breakdown.
6. **Build a road** lets you pick, add, move and remove sections. Select the surface, feature, lane, size and offset. Test route uses unsaved edits. Save locally and Reload use one slot in the current browser. The editor supports one to ten sequential 320 m sections and one feature per section.

## Vehicle controls

Press O for inspection or use the Doors button. Keys 1 and 2 operate the front doors, 3 and 4 the rear doors where fitted, 5 the boot and 6 the bonnet. Key 7 toggles hazards. The × marker means detached and ! indicates hinge stress. Repair resets broken parts and closes panels. The garage offers 15 featured vehicles and 32 concepts. Garage → Tune vehicle shows estimated suspension parameters. The featured vehicles use individual setups. See HANDLING.md and real.js for calibration details and assumptions.
## Controls

- WASD or arrows for steering, throttle and braking. Hold brake past a stop for automatic reverse. Space is the handbrake. Shift disengages the clutch, Q and E change gears in manual.
- R recovers near your current position. Ctrl R restarts the course. F repairs. H sounds the horn. L toggles lights.
- G or V opens the garage. M opens tracks. Esc or P pauses. F1 shows help. T displays telemetry. F2 hides the HUD.
- C cycles cameras. Drag to orbit, scroll to zoom. F3 toggles free camera, IJKL move, U/O raise and lower.
- B toggles slow motion. F4 replays up to the last 30 simulation seconds. Scrub, change speed or camera, use brackets for frame stepping. Repairs and resets clear the recording.
- X saves a clean PNG. Z starts or stops a WebM clip in browsers supporting MediaRecorder. Choose landscape or a portrait crop in settings. Downloads and fullscreen depend on browser permissions.
- Touch controls support basic driving. Gamepad left stick steers, right and left triggers drive and brake, A applies handbrake.

## Retained from V5

- Five crash fixtures with configurable car, speed and applicable angle. The lab measures vehicle speed and closing speed separately. Contact location governs dents, glass damage, mechanical losses and detachable parts. The last report supplies comparison deltas.
- Independent hinged panels, localised wear, breakaway pieces and an isolated door inspection camera. Revised bodies, tyres, rims, cabins, lights and working gauges. Updated engine, suspension, skid and wind audio.
- Speed-dependent steering, class and car-specific suspension, per-wheel grip and load transfer. New road layouts, landscape detail, landmarks, finish medals, checkpoints, clean-pass records and a personal ghost on repeat layouts.
- Eight stunt courses, scored Wild Run targets, and the local section editor. Original courses, weather, time of day, tuning, recovery and replay remain available.

## Scope and limitations

This is an original browser game. Vehicle likenesses, performance, damage, tilt-drop rollover tests and handling are approximations. No manufacturer has validated these results. They must not be used to judge real-world vehicle safety. The chassis is rigid with local mesh deformation and swept panel contacts. Panels do not hit one another, and released debris does not damage the chassis again. Loops use a speed-dependent guided contact model. Replay restores sampled poses, damage and panel movement. Some sparks, sounds and particles differ.

Graphics quality and frame times depend on the GPU. Lite uses projected terrain, pre-rendered car views and simplified panel animation. The full cockpit, free camera, moving landmarks and detailed visual damage need WebGL. Lite keeps the same simulation. The terrain and distant scenery are largely decorative. Settings → Low or Medium and Auto scaling reduce rendering cost. The saved ghost needs the same course layout and configuration. Runs longer than nine minutes can retain a best time without a new ghost. Browser storage limits, private browsing or moving the offline file may affect saves. The live and offline games store records separately.

## Rebuild and validation

With Node 22 or later, run npm ci, npm test and npm run build. The project includes source, the lockfile, HTML build and license notices. test-results.txt contains headless simulation results. The validation notes in PLAYTEST.md describe browser coverage and limitations.
