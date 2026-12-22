# Ai.md · THE SIGMAS Interactive Lab

This is the maintenance brief for the five interactive projects indexed at [the public hub](https://thealphasigmas.github.io/gamesbygtaastra6.3/). It explains what is here, where to start, and what not to assume about the demos. It is not a claim that every experience uses a generative model at runtime.

## Project map

| Project | What it does | Start reading |
| :-- | :-- | :-- |
| Extreme Descent | Downhill driving, free-roam, stunts, crash comparison, road building and rescue. A Three.js browser game with its own simulation and damage logic. | [Game guide](./extreme-descent/README.md), [physics](./extreme-descent/physics.js), [Free Drive](./extreme-descent/roam.js), [package and tests](./extreme-descent/package.json) |
| ATELIER | 3D product customization, browser-local designs, view export and device-dependent try-on. Local landmark tracking is a separate capability from generative AI. | [Studio guide](./atelier/README.md), [app](./atelier/main.jsx), [package](./atelier/package.json) |
| Mumbai Local | Passenger and driver modes on a map-informed Panvel–CSMT route, including stop choices, AC doors, crowds and announcements. | [Published entry](./docs/mumbai-local/index.html), [cab](./docs/mumbai-local/cab.js), [alignment](./docs/mumbai-local/alignment.js), [in-game Help source](./docs/mumbai-local/main.js) |
| MITTI | Backhoe and loader sandbox: move soil, operate attachments, switch control modes and work on demolition sites. | [Published entry and controls](./docs/mitti/index.html), [game module](./docs/mitti/game.js) |
| Beyond Infinity | Space exploration and playable reconstructions, with mission timelines and rover activities. | [Client entry](./beyond-infinity/main.jsx), [dev/build scripts](./beyond-infinity/package.json), [worker build](./beyond-infinity/worker/build.mjs) |

## Keep the public build and source distinct

- [`docs/index.html`](./docs/index.html) is the public launcher. Its child folders are static browser snapshots. A change to project source is not automatically a change to its Pages copy; inspect both before describing a release.
- The Extreme Descent Pages build is V8. Keep `docs/extreme-descent/index.html` identical to `extreme-descent/dist/index.html` when publishing updates. Do not attribute behavior, tests, routes or modes from an unrelated build to this URL.
- The Beyond Infinity loading fallback in [the published HTML](./docs/beyond-infinity/index.html) uses a root-relative `/?safe=1` target. On GitHub Pages that can escape the repo path. The [repo-scoped compatibility URL](https://thealphasigmas.github.io/gamesbygtaastra6.3/beyond-infinity/?safe=1) avoids that link problem. Do not imply that worker-backed services are present in a static export.
- Treat sampled vehicle dynamics, railway alignment, product specs, and space reconstructions as approximations. Keep map, audio, model and third-party credits with their assets; an embedded credit is not a blanket commercial grant.

## Verify by playing the affected path

1. Serve `docs/` over local HTTP and open the project's actual launch URL. Check the project title, first interactive screen and asset loading before reporting a passing build.
2. Pick a project-specific acceptance case: Konkan Ghat and damage-preserving recovery; customize and save one ATELIER design; depart and operate doors on a Mumbai Local stop; scoop and dump a MITTI load; step a Beyond Infinity mission and try the repo-scoped compatibility URL.
3. Use the existing Extreme Descent `npm test` suite for handling/damage changes and ATELIER's model validation when touching generated GLBs. For graphics-only work, compare the same camera and settings, and verify collisions and controls did not change.
4. Say what you actually tested. A loading shell or HTTP 200 does not establish that a simulation finished, compatibility works, or an online service is available. Do not put API keys or credentials into a public static build.

See [README.md](./README.md) for the live links, controls and launch steps.
