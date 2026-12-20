# V6 validation

Automated checks used Chromium and the Node simulation suite. The project includes the simulation tests and their output. Browser tests used external scripts, including a diagnostic bundle for deliberate rollovers, gauge sampling and frame stepping.

- Tested all 47 chassis, including 54 steering trials with the Fortuner at 113 km/h on stairs. Two 300 ms inputs touched the guardrail. No vehicle rolled in those trials.
- Checked all 240 panel strike cases and five crash lab fixtures. The offline browser tests covered reports, replay, camera changes, retries and repairs. A Nano door strike at 100 km/h detached the panel. Right car preserved that damage and Repair restored the panel.
- Tested all 47 cars at each of five basin starts in simulation. In WebGL and Lite, placed a damaged Nano and open buggy upside down, checked recovery preserved damage and then repaired them. Sampled HUD and instrument values and inspected cockpit and open-panel views.
- Five scripted mountain deliveries, plus damage, timeout, recovery, retry and best-time checks. Started a Range Rover delivery in Chromium and checked penalties and restart.
- Sampled all eight tracks, navigation, weather, garage, editor save, reload and test drive in Lite. Launched all nine stunt events. The Fortuner met seven goals, including Clean landing and Touchdown. Festival run and Precision gates were sampled only. Ran the park simulation suite again after adding Touchdown.
- Offline Lite at 1280 × 720 in headless Chromium with GPU disabled, Fortuner on Konkan Ghat, 7.2 seconds with throttle held. Observed 423 animation frames, median interval 16.7 ms, 95th percentile 18.1 ms. This measures one short run. WebGL checks used software rendering for visual inspection.

No exhaustive completion of every route, vehicle, input device, weather or graphics combination. Hardware GPU performance and mobile compatibility remain unverified.
