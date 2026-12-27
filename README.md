# The Last Understudy

**Every encore steals a year. Steal it back with an accomplice who knows exactly what you’ll do next.**

[Play free](https://nearbycoder.github.io/the-last-understudy/play/) · [Watch the trailer](https://nearbycoder.github.io/the-last-understudy/media/trailer-720.mp4) · [Open the playbill](https://nearbycoder.github.io/the-last-understudy/) · [English captions](docs/media/trailer.vtt)

![Vesper and her blue shadow overlooking the opera vault](docs/media/cover.webp)

An original single-player time-loop stealth heist by [nearbycoder](https://github.com/nearbycoder). As Vesper, a thief masquerading as an understudy, you have sixteen seconds and a stolen watch. Record a take and rewind. Your last self repeats the run to the exact tick, then holds the final pose. Send a shadow to a service bell while you slip past a watchman. Turn painted scenery, duck into the curtains and swap disguises to reach the vault.

## The first job

1. Move right onto the blue switch marked I. Record there. Now walk through the gate while your understudy holds the switch.
2. For an extra year, go past the stairs and pocket the red garnet. Return to the stairs and climb.
3. Steal Sylvie’s sealed contract and leave through EXIT. In the company menu you can hire Sylvie for automatic pickups or spend three years on five extra seconds from Silas.

![Stage Door, showing the clock, contract and first recorded accomplice](docs/media/stage.webp)

## The long con

- **Twelve heists** take you from the stage door to a masquerade, painted winter, a rain-swept roof and the clock vault. The watch grows from 16 to 26 seconds. You can keep two recordings after four rescues and three after eight. The last lock needs four simultaneous bows and a getaway.
- **Eleven permanent recruits** can work or rest on each new loop. Their techniques include automatic bells and disguises, delayed switch releases and the ability to pass keys, garnets and even a stolen contract from a recording to your present self. A first escape returns three years. A new Story garnet or challenge seal returns one. Repeating the same reward pays nothing. You can finish the story without a single hire.
- **Night Shift** mirrors the architecture, speeds up the watch and takes four seconds off the clock. **Bare Hands** takes away dashes and crew perks. Both open when the company escapes. Chase a separate best time in each mode, collect 60 seals and unlock twelve postcards with news from the people you freed.
- There’s a secret heist underneath the playbill. Follow the gold thread. It uses a separate save and awards a costume detail for both games.

## Controls

| Action | Keyboard | Mouse or touch | Standard gamepad |
| --- | --- | --- | --- |
| Move | A / D or ← / → | Tap the floor or hold a direction | Left stick or D-pad |
| Sneak | Hold C | Hold Sneak while moving | Hold LT |
| Interact | Space or E | Tap a prop on the current landing or the gold button | A |
| Stairs and lifts | W / S or interact | Tap the landing or the gold button | Up / down or A |
| Dash | Shift | Dash | X or RT |
| Record and rewind | R | Record | Y |
| Edit takes | F | Edit | LB |
| Start the clock and wait | H | Tap the clock | RB |
| Retry while keeping shadows | T | Retry | B |
| Pause or resume | Esc or P | Pause / Resume | Start |
| Menus | Arrows, Tab, Enter and Esc | Tap a choice | D-pad, A and B |

The clock waits for your first move. To change a take, choose **You** or an existing recording in the cutting room. Drag the timeline or focus it and use left and right. Resume at the cursor, save a shorter recording, replace a slot, trim a shadow or remove one. **Restart heist** in the pause menu starts a fresh attempt with no recordings. A confirmation protects the current takes.

For a route hint, pause and open the field guide. A costume protects you until it times out or you dash. A curtain recess hides you until you step out. The little map on portrait screens accepts taps. On a small landscape screen the actions move to the sides.

### Assistance and saves

Settings include reduced motion, increased contrast, a 30 fps economy mode, captions, speech, mute and separate master, orchestra and effects volumes. M toggles mute. Rehearsal slows the game to 78% speed and halves exposure. Unseen prevents detection. Both add four seconds and preserve rescues, purchases and new Story garnets. Personal records, Clean and challenge seals require standard rules. Restart the heist after turning assistance off for a new attempt.

The game pauses on loss of focus. It stores the current take, previous recordings, crew, results and preferences in this browser under `nearbycoder.the-last-understudy.production.v1`, with `.settings` and `.ghostlight` variants. It still runs if storage is blocked, but progress then lasts for the current tab only.

## Run locally

Everything needed at runtime is in [docs](docs). With Node.js 22 or later, run `npm run serve` and open the [local playbill](http://127.0.0.1:41831/the-last-understudy/) or [direct game](http://127.0.0.1:41831/the-last-understudy/play/). Set `PORT` to override 41831. The local server also accepts paths rooted at `/`.

You can use any static HTTP host serving `docs/` with the correct MIME types, especially `application/wasm` and `text/vtt`. Enable byte ranges for video seeking. For GitHub Pages, publish `/docs` from `main`. No runtime build, account, CDN, backend, API key or model access is needed.

## Rebuild the simulation

Use [Blood](https://blood-lang.org/) **0.0.24** on Linux or WSL with Clang and wasm-ld. The release used the x86-64 Linux compiler with store vintage `e480e909`, Ubuntu Clang 21.1.8 targeting x86_64-pc-linux-gnu and Ubuntu LLD 21.1.8, both packages `1:21.1.8-6ubuntu1`. Put the executable in PATH or set `BLOOD` to its absolute path. From the checkout root run the following.

```sh
bash scripts/build.sh
node scripts/bindings.mjs
npm test
```

The [build script](scripts/build.sh) starts a fresh compiler cache on a POSIX filesystem, runs Blood checks and native tests, and compiles the `company` package as an import-free WebAssembly library. It scopes `BLOOD_CPU=-mno-simd128` to the final Wasm build. Set `UNDERSTUDY_CACHE` to a dedicated directory to reuse a development cache. Different LLVM releases may produce different binaries.

The [Blood sources](company) implement the maps, movement, patrols, occlusion, timed switches, lifts, scenery, recordings, rewinds, career economy and awards. The browser supplies input, storage, sound, the accessible menus and the drawing code. [bindings.mjs](scripts/bindings.mjs) exports the numerical layout constants to the JavaScript host.

## Testing and production

`npm test` drives the compiled module without any installed dependencies. For browser checks use `npm ci` and Chrome, or set `CHROME_PATH` to a compatible Chromium executable. See [QA.md](QA.md) for the complete test commands, timing measurements and hardware limitations. See [PRODUCTION.md](PRODUCTION.md) for credits, prompts, camera and audio recipes, capture paths and licences.

[MIT source](LICENSE) · [CC BY 4.0 original media to the extent rights apply](MEDIA.md) · [Font licences](docs/fonts) · [Buy Me a Coffee](https://buymeacoffee.com/nearbycoder)
