# Release checks

These checks were run on 27 December 2026 with Node.js 22.15.1, Chrome 159.0.8154.113 on Windows, Playwright Core 1.57.0 and axe-core 4.14.1. The compiler ran under Ubuntu in WSL. Browser tests start their own loopback HTTP servers and fresh profiles. Screenshots go to the ignored `.private/inspection/` directory.

## Reproduce

```sh
bash scripts/build.sh
node scripts/bindings.mjs
npm test
npm ci
npm run qa
npm run qa:controls
npm run qa:seals
npm run qa:site
npm run qa:access
npm run qa:media
npm run qa:realtime
```

The first two commands require the [documented compiler and linker](README.md#rebuild-the-simulation). Skip them to test the checked-in module directly. Browser checks expect Chrome, or a compatible Chromium binary named in `CHROME_PATH`. Media checks use FFmpeg and FFprobe. There is no external service dependency during play or testing.

| Check | Result |
| --- | --- |
| Blood 0.0.24 | Package check and 5 native tests passed, with zero lint findings. A fresh cache reproduced the release module byte for byte with Ubuntu Clang and wasm-ld 21.1.8. |
| `npm test` | 11 tests passed. Import-free Wasm, enforced progression, exact replay, edit/trim/eject/replace, alarms, pressure, ghost pickups, assistance, storage damage, guest timing, all challenge routes and all 60 seals. |
| `qa` | Keyboard campaign through dawn and casebook, device-specific opening heists and hires, movement and contextual prompts, pause on blur, reload during a take, blocked storage, hidden curtain, editor, mirrored controls, bonus room and wardrobe reward. |
| `qa:controls` | Separate mouse-only, touch-only and standard gamepad campaigns reached the final four-part bow, exit, dawn and casebook. Each matched the keyboard run at 11,219 active simulation ticks. |
| `qa:seals` | One fresh browser profile completed 48 heists. It played all three modes without hires, recruited all eleven helpers, then took every garnet with a clean getaway. It retained 60 seals, 36 best times, 12 postcards and the full company after reload. |
| `qa:site` | Project-prefixed URLs, media types and byte ranges, 13 viewport sizes, opening calls to action, cast, keyboard gallery, trailer, English captions, opt-out on replay, separate music and cue, guide, mobile menu, secret entry, controller and direct play. |
| `qa:access` | Automated scans reported zero axe violations on 13 views at both 1280 × 800 and emulated 390 × 844 touch. This includes both live heists, the editor, pause and restart confirmation. |
| `qa:media` | Full video/audio decode, codec and container checks, 13 ordered non-overlapping caption intervals, seven landscape WebPs, all 29 game MP3s and a byte-identical copy of cue 02 for the arcade. |

## Blood 0.0.28 rebuild

On 30 December 2026, the package check, all five native tests and all 11 Node tests passed with Blood 0.0.28 and Node 26.15.1. Lint reported no findings. Two builds with separate caches, Ubuntu Clang 21.1.8 and wasm-ld 21.1.8 produced identical files. The module still has 19 exports and no imports.

The shipped `docs/play/game.wasm` is 31,244 bytes. SHA-256 is `e571a9031d3adffd290c598d457ab3e7a058b838d02db895f30a1475ecac02b4`.

To repeat the playbill controller regression check six times, run `node tests/site.mjs pad`. It opens the trapdoor, presses Back and immediately presses Start, before the browser can dispatch the deferred dialog close event.

## Play time and method

The browser route checks generate key presses, clicks, touch contacts or standard mapped pad states. They control the browser animation clock to sample exact 60 Hz ticks. Their reference run uses a separate copy of the compiled module. The browser receives no injected progress, inventory, unlocked rooms, solutions or debug state. Screens, positions, records and results are read back for assertions.

For the separate **real-time run**, Chrome’s animation clock was left untouched. A script played a rehearsed route with ordinary keyboard and mouse events under standard rules. It opened the guide, took the first garnet, deliberately walked into the watch once, retried, read two hints, hired seven crew members, bowed with three recorded shadows and escaped. The ending appeared **318.29 seconds** after starting the test, including **190.42 seconds** on the running simulation clock. Loading the initial title is outside that interval. The script pauses to read between moves. The run measures a rehearsed route. First-time players need additional time to learn the puzzles.

| Rehearsed campaign | Active simulation ticks | Active time |
| --- | ---: | ---: |
| Story, no hires | 11,219 | 3 min 7 s |
| Night Shift | 11,435 | 3 min 11 s |
| Bare Hands | 12,063 | 3 min 21 s |
| Story, all hires and clean garnet detours | 13,506 | 3 min 45 s |

To try the first optional challenge, leave a shadow on switch I, walk past the stairs and take the red garnet. Double back, go upstairs, take the contract and reach the exit in the same loop. The first clear with the stone pays four years.

## Layout, sound and deployment

- The gameplay rotation check covers 320 × 568, 360 × 740, 430 × 932, 768 × 1024, 568 × 320, 640 × 360, 844 × 390, 932 × 430 and 1024 × 768. Other route tests exercise desktop, phone and tablet layouts. The playbill checks range from 320 × 568 to 1920 × 1080, including 480 × 320 landscape.
- The film decodes to 1,332 frames at 30 fps with stereo AAC. Its `moov` box precedes the media data. FFmpeg 9.0.2 measured the decoded trailer at −15.3 LUFS integrated with a true peak of −2.2 dBTP. Offline English speech recognition matched the scripts in the separated dialogue and the final trailer. The isolated arcade clip was transcribed as “Leave your shadow on the switch.”
- The local server mounts the site at `/the-last-understudy/`. Direct play, the secret query string, Wasm, relative assets, the cover, trailer byte ranges, timed text and the sound bite were checked under that prefix. The checked-in static release is [docs](docs).
- **Scope.** Gamepad hardware was simulated through the standard browser mapping. Touch used Chrome device emulation and real browser touch events. Physical phones and controllers, human listening, human first-play timing and a full screen-reader audit remain outside these automated checks. The stealth action is visually driven. The local checks do not establish the deployment status of a public host.
