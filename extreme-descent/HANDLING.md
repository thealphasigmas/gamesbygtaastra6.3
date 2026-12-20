# V6 driving and collision notes

The 12 road cars, stretch limousine and two buggies each have dedicated setups in `physics.js`. The other 32 vehicles use class presets with wheelbase, tyre radius and drivetrain adjustments. The inputs in `real.js` provide the road cars' dimensions, mass, engine data and calibration targets. The chassis settings below are simulation estimates. Price does not directly determine traction or safety.

## Stock vehicle setups

| Car | Front ride frequency | Bump stroke | Compression / rebound damping ratios | Dry peak grip | Simulated 100–0 km/h |
|---|---:|---:|---:|---:|---:|
| Fortuner | 1.56 Hz | 157 mm | 0.51 / 0.74 | 0.945 | 41.9 m |
| Phantom VIII | 1.39 Hz | 119 mm | 0.55 / 0.84 | 1.090 | 36.1 m |
| AMG G 63 | 1.78 Hz | 146 mm | 0.62 / 0.80 | 1.030 | 38.7 m |
| Thar Roxx | 1.45 Hz | 177 mm | 0.51 / 0.69 | 0.904 | 43.6 m |
| Swift | 1.81 Hz | 100 mm | 0.52 / 0.70 | 0.986 | 39.8 m |
| Scorpio-N | 1.59 Hz | 153 mm | 0.54 / 0.73 | 0.963 | 41.3 m |
| Tata Nano | 1.67 Hz | 86 mm | 0.48 / 0.64 | 0.873 | 44.4 m |
| Maruti Suzuki Alto K10 | 1.84 Hz | 93 mm | 0.50 / 0.68 | 0.929 | 42.0 m |
| Maruti Suzuki WagonR | 1.65 Hz | 108 mm | 0.49 / 0.69 | 0.925 | 42.3 m |
| Hyundai Creta | 1.72 Hz | 128 mm | 0.55 / 0.76 | 1.030 | 38.3 m |
| Toyota Innova Crysta | 1.52 Hz | 144 mm | 0.50 / 0.72 | 0.940 | 42.0 m |
| Range Rover Autobiography | 1.46 Hz | 164 mm | 0.58 / 0.85 | 1.060 | 37.5 m |
| Stretch Limousine | 1.40 Hz | 112 mm | 0.56 / 0.84 | 1.000 | 38.9 m |
| Open Dune Buggy | 1.61 Hz | 204 mm | 0.52 / 0.79 | 0.970 | 39.4 m |
| 4×4 Desert Buggy | 1.53 Hz | 244 mm | 0.58 / 0.83 | 0.988 | 39.1 m |

Distances come from the 120 Hz solver, on a level dry test surface with Assisted handling, stock tuning and a settled chassis. The simulation applies full brake immediately at 100 km/h and stops measuring below 0.2 m/s. No reaction distance is included. These values describe gameplay only.

## What changes on the road

- A short key press at speed winds on less steering than a held press. Releasing it centres the rack faster. Assisted mode applies a grip-limited stabilising yaw moment. The car keeps its heading, so the driver still needs to correct through bends. Beginner adds road-following assistance. Simulation gives more direct control and allows wheel lock.
- Each tyre samples the local surface. Braking and cornering compete for available grip. Suspension travel, progressive bump stops, axle roll bars and corner loads change how the vehicle lands and turns. A finite tyre radius supports the wheel as it passes the lip of a stair tread.
- At high compression rates the dampers soften to absorb sharp hits. Progressive bump stops limit travel. A taller tyre with longer travel resists rolling losses in sand better than a city tyre. The stretch limousine has extra steering lock at low speed but needs more room to turn because of its long wheelbase.
- Free mode reads slope under each wheel regardless of heading. The surfaces in the three Infinite Stairs bypasses change grip and rolling resistance. Beginner leaves steering to the player in the open world and while following a bypass.
- Damage uses the local contact and closing speed. A glancing impact can have a high vehicle speed and a much lower normal speed. Wheel, steering, brake, engine, gearbox and cooling damage affect driving. Replay reconstructs the recorded wear and dents. Repair clears their effects.
- The model uses a rigid chassis, four suspension probes and local mesh deformation. It approximates tyre forces and does not simulate the full suspension linkage or structural failure of a physical car. Use the lab to compare game setups only.

## Reproducing the steering checks

Run `node handling.test.mjs` after installing the project dependencies. It checks braking load transfer, outside-wheel loading, steering release and recovery after a 0.5 m drop for all 47 cars.

The Fortuner fixture uses the actual curved Infinite Stairs collision surface and railings, with no randomized hazards. It starts on the route tangent at nine distances from 190 to 1,340 m, settles for 40 ticks and sets speed to 113 km/h as the steering key goes down. It tests left and right at 100, 200 and 300 ms, then coasts for two seconds with no correction. All 54 runs stayed upright. The 36 shorter trials avoided contact. Two 300 ms trials steered against a bend and reached a guardrail. This isolates the steering response and leaves route choice and obstacle avoidance to the driver.

The same suite tests all 47 cars with sustained full steering near 4 m/s on flat asphalt. At the first 90° change of heading the Nano has moved 4.77 m sideways and the limousine 11.25 m. These are in-game offsets and do not measure a vehicle's real turning circle. The sand fixture uses Beginner mode and starts at right angles to the usual track direction. The final fixture tests wheel grip on each of the three Infinite Stairs bypasses.
