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
