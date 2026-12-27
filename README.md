# The Last Understudy

![The masked thief and her echo overlooking the opera vault](docs/media/cover.webp)

An opera house steals a year from each performer at every encore. Get in, take the contracts, and get everyone out.

This is a time-loop stealth game with twelve authored heists. Leave recorded shadows to hold switches, ring service bells and power lifts. Edit your route on the watch. Put liberated years into a permanent crew and bring four versions of yourself to the last bow.

## Run locally

With Node.js 22+, run `npm run serve` and open [the playbill](http://127.0.0.1:41831/the-last-understudy/) or [the game](http://127.0.0.1:41831/the-last-understudy/play/). A regular static server rooted at `docs/` works as well. Serve `.wasm` with the `application/wasm` media type. No runtime packages, backend, account or API key are needed.

![Stage Door played in the browser](docs/media/stage.webp)

## Build and test

Install [Blood](https://blood-lang.org/) 0.0.24 on Linux or WSL with Clang and wasm-ld. The release build uses Ubuntu Clang 21.1.8 (6ubuntu1) for x86_64-pc-linux-gnu and Ubuntu LLD 21.1.8. Put the Blood executable in PATH or set `BLOOD` to its absolute path. From the checkout root, run the following.

```sh
bash scripts/build.sh
node scripts/bindings.mjs
npm test
```

The build uses a fresh compiler cache by default. It runs Blood checks and native tests, then compiles the company package as a standalone WebAssembly library. The build script scopes `BLOOD_CPU=-mno-simd128` to the WebAssembly command. Compiler and linker versions can affect the binary size. The JavaScript tests drive the compiled game through every scene with normal inputs. They require no installed npm packages.

## Controls

| Action | Keyboard | Standard pad |
|---|---|---|
| Move | A / D or left / right | Left stick or D-pad |
| Sneak | Hold C | Left trigger |
| Use a prop or stairs | Space or E | A |
| Dash | Shift | X |
| Record and rewind | R | Y |
| Edit a take | F | Left bumper |
| Wait | H | Right bumper |
| Retry | T | B |
| Pause | Esc | Start |

Use the onscreen buttons with a mouse or touch. Tap the floor or an object on the current landing to walk there. The field guide has a route hint for each room.

## Licences

[MIT for code](LICENSE), [CC BY 4.0 for original media to the extent rights apply](MEDIA.md), [SIL OFL for bundled fonts](docs/fonts).
