<p align="center"><strong>T H E &nbsp; S I G M A S</strong></p>

# THE SIGMAS Interactive Lab

**Five hands-on browser projects: four simulators and one 3D design studio.** Start in a race car, a Mumbai local cab, a village backhoe, a Mars rover, or a product-design workspace.

[**Open the live project hub ↗**](https://thealphasigmas.github.io/gamesbygtaastra6.3/) · [What to try](#what-to-try) · [Repository guide](#repository-guide) · [AI context](./Ai.md)

| Experience | Start here | What you can do |
| :-- | :-- | :-- |
| 🏁 **Extreme Descent V6** | [Play ↗](https://thealphasigmas.github.io/gamesbygtaastra6.3/extreme-descent/) · [Source](./extreme-descent/) | Drive, tune and recover 47 vehicles; run a stunt challenge or compare game damage in the crash lab. |
| ✨ **ATELIER** | [Open studio ↗](https://thealphasigmas.github.io/gamesbygtaastra6.3/atelier/) · [Source](./atelier/) | Orbit and customize 3D products, save a design locally or export the current view. |
| 🚆 **Mumbai Local: City Ride V4** | [Ride ↗](https://thealphasigmas.github.io/gamesbygtaastra6.3/mumbai-local/) · [Source](./mumbai-local/) | Board as a passenger or take the controls along Mumbai's Harbour Line corridor. |
| 🚜 **MITTI: Village Works V5** | [Operate ↗](https://thealphasigmas.github.io/gamesbygtaastra6.3/mitti/) · [Source](./mitti/) | Dig, swing and dump a bucket load, then switch tools for a demolition job. |
| 🪐 **Beyond Infinity** | [Explore ↗](https://thealphasigmas.github.io/gamesbygtaastra6.3/beyond-infinity/) · [Source](./beyond-infinity/) | Scrub mission stages, orbit bodies and try a Mars rover expedition or lunar EVA. |

## See the projects in action

Screenshots from the published browser builds. Select an image to open the demo.

<table>
<tr><td width="50%" valign="top"><a href="https://thealphasigmas.github.io/gamesbygtaastra6.3/extreme-descent/"><img src="readme-media/extreme-descent-v6.webp" alt="V6 start screen showing the Fortuner and driving modes" width="100%"><br><strong>Extreme Descent V6</strong></a></td><td width="50%" valign="top"><a href="https://thealphasigmas.github.io/gamesbygtaastra6.3/atelier/"><img src="readme-media/atelier-watch.webp" alt="Watch customizer with dial and strap settings" width="100%"><br><strong>ATELIER 3D</strong></a></td></tr>
<tr><td width="50%" valign="top"><a href="https://thealphasigmas.github.io/gamesbygtaastra6.3/mumbai-local/"><img src="readme-media/mumbai-local.webp" alt="Panvel platform beside the AC local with boarding and driving controls" width="100%"><br><strong>Mumbai Local · City Ride</strong></a></td><td width="50%" valign="top"><a href="https://thealphasigmas.github.io/gamesbygtaastra6.3/mitti/"><img src="readme-media/mitti.webp" alt="Backhoe with the breaker tool beside a brick workshop" width="100%"><br><strong>MITTI · Village Works</strong></a></td></tr>
<tr><td width="50%" valign="top"><a href="https://thealphasigmas.github.io/gamesbygtaastra6.3/beyond-infinity/?safe=1"><img src="readme-media/beyond-infinity.webp" alt="Earth in Explore mode with the solar-system selector" width="100%"><br><strong>Beyond Infinity</strong></a></td><td></td></tr>
</table>

## What to try

<details open>
<summary><strong>01 · Extreme Descent — take a vehicle down Konkan Ghat</strong></summary>

Open **Tracks → Normal brakes → Konkan Ghat** for a timed run; repeat a layout to race your best ghost. For something different, try **Kesar Basin Free Drive**, **Mountain Rescue** with fragile cargo, or a **Door strike** in the crash lab. The road editor lets you build and test short custom courses.

| Key | Action |
| :-- | :-- |
| <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys | Drive and steer |
| <kbd>C</kbd> / <kbd>O</kbd> | Change camera / inspect doors |
| <kbd>R</kbd> / <kbd>F</kbd> | Right the car without repairing / repair damage |
| <kbd>F4</kbd> | Replay |

This link is the **V6 Pages build**. Handling, damage and crash-lab results are gameplay approximations, not vehicle safety data. [Offline instructions](./extreme-descent/README.md) · [Playtest notes](./extreme-descent/PLAYTEST.md) · [Handling guide](./extreme-descent/HANDLING.md)

</details>

<details>
<summary><strong>02 · ATELIER — customize a watch or lay out a kitchen</strong></summary>

Open the [Watch Studio](https://thealphasigmas.github.io/gamesbygtaastra6.3/atelier/#watch), orbit the model, and compare a few material and dial options. The [Kitchen Studio](https://thealphasigmas.github.io/gamesbygtaastra6.3/atelier/#kitchen) offers room, top and cabinet-only views. Save a concept on this device; the camera button exports a transparent PNG. On compatible devices, camera try-on uses local landmark tracking. Prices and dimensions are illustrative, not fit or purchase specifications. [Studio notes and asset credits](./atelier/README.md)

</details>

<details>
<summary><strong>03 · Mumbai Local — cross the creek from Vashi toward CSMT</strong></summary>

Try **Vashi bridge run**, then switch between riding and driving. In the cab, <kbd>W</kbd> powers, <kbd>X</kbd> coasts, <kbd>S</kbd> brakes and <kbd>H</kbd> sounds the horn. Choose or skip a stop with the cab controls and operate the AC doors where applicable. The route is map-informed, not a timetable or surveyed railway model; the CSMT–Masjid and Masjid–Sandhurst approaches use nearby track geometry as an approximation. See the game's **Help** for map and audio credits.

</details>

<details>
<summary><strong>04 · MITTI — move soil, then switch to a demolition tool</strong></summary>

Start in **Easy** mode. Aim with the mouse and click to work; right-click to dump or release. In **Realistic** mode use the Drive, Backhoe and Loader control panels to work each joint yourself. Try a breaker, crusher or grapple on a selected demolition site, then use **Rebuild** to reset that site. The controls in the pause menu depend on the selected mode.

</details>

<details>
<summary><strong>05 · Beyond Infinity — from mission timeline to Mars driving</strong></summary>

Browse **Explore**, **Missions** or **Galaxies**. Try the Curiosity mission timeline, switch to rover driving, or open the Apollo 11 EVA from its mission stage. Reconstructions simplify scale, time and controls. For a lighter rendering path, [open compatibility mode directly](https://thealphasigmas.github.io/gamesbygtaastra6.3/beyond-infinity/?safe=1) rather than using the loading screen's root-relative shortcut. The public Pages copy is static; do not assume that functions requiring a server work there.

</details>

## Repository guide

| Path | Purpose | Local entry point |
| :-- | :-- | :-- |
| [`docs/`](./docs/) | Static GitHub Pages hub and five browser builds | From the repo root, run `python3 -m http.server 8000 --directory docs`, then open [localhost:8000](http://localhost:8000/). |
| [`extreme-descent/`](./extreme-descent/) | Three.js driving simulator, tests and standalone HTML build | In the folder, run `npm ci`, then `npm test` or `npm run build`. Open `dist/index.html` for the self-contained build. |
| [`atelier/`](./atelier/) | React/Three.js studio and GLB tooling | Use Node 22.12+; run `npm ci` and `npm run dev` in the folder. |
| [`mumbai-local/`](./mumbai-local/) | Map, train and station simulation | Use the hosted build or serve `docs/` as above; go to `/mumbai-local/`. |
| [`mitti/`](./mitti/) | Terrain, machinery controls and village works | Serve `docs/` and go to `/mitti/`. |
| [`beyond-infinity/`](./beyond-infinity/) | React/Three.js client and worker sources | Use the static Pages copy for a quick start, or use the folder's Vite `dev` script for client development. Worker deployment is separate. |

Start with a desktop browser with hardware acceleration for the 3D experiences. Individual games provide their own quality settings or fallback modes. Device support and frame rates depend on the browser and hardware.

For maintainers or coding assistants, [**Ai.md**](./Ai.md) maps source to published builds and explains what to verify before changing anything. A public repository is not a blanket asset license; preserve the project-specific credits and verify reuse rights separately.
