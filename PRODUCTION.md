# Staging The Last Understudy

The Last Understudy is an original game by **nearbycoder**. This file describes the release assets, their sources and the offline edit. Everything needed to play or host the site is checked into [docs](docs).

## Art direction

The cover began as a wordless, landscape [ImageGen painting](art/cover-source.png). The [full brief](art/cover-prompt.md) called for an adult thief in a split burgundy scarf, a blue accomplice, a golden vault and the graphic shapes of a printed 1930s crime poster. The 1672 × 941 [WebP](docs/media/cover.webp) appears on the playbill, title screen and the end card of the film.

The live stage uses original drawing code. Its coordinates are 1200 units wide by 600 tall. Each landing is a distinct bank of props. Floors, stair endpoints, shutter states, light sweeps and patrol positions come from the simulation. [Scenery](docs/play/scenery.js) paints the arches, winter flats, silk drapes, brass work, rooftops and clock. [Actors](docs/play/actors.js) constructs jointed legs and arms, planted steps, upright and crouched poses, moving cloth and the thief’s ivory mask. [Stage](docs/play/stage.js) composites the live lights, dust, disguises, patrols, pressure plates, recording trails and entrances. The clock and cone positions share the simulation’s time base. Portrait screens crop to a following camera above an interactive plan.

The twelve [cameos](docs/cameos.js) are hand-drawn SVG profiles, also used as the stamps on the company’s postcards. The [morning tram](docs/play/dawn.js) runs as a separate canvas scene. The [playbill](docs/index.html) has its own gold ticket, suspended pull cord, trapdoor, cue, overture and responsive controls guide. A single seeded grain texture gives the paper its finish.

## Recordings

OpenAI Sound generated the original instrumental scores, foley and performances for this game. The [recording briefs](art/sound-prompts.json) include the creative directions, timed sections and scripts. They are the requested performances. Exact mastering cuts are in [mix.py](scripts/mix.py).

Two distinct preset voices were selected in the Sound voice catalogue. The spoken performances were made with VoiceCaster presets and Sound’s `extend_audio` workflow. Rook is the lookout, close and hushed. Vesper narrates the film in the first person. All spoken words are scripted. The in-game [cue sheet](docs/play/sound.js) provides text for all twelve Rook lines, including the closing line. The playbill carries a complete transcript and [English trailer captions](docs/media/trailer.vtt).

| Recording | Purpose | Shipped asset |
| --- | --- | --- |
| Gilt | Pizzicato and low winds in the first six heists | [gilt.mp3](docs/audio/gilt.mp3) |
| Midnight | Cello, flute and muted brass for heists seven through twelve and the secret room | [midnight.mp3](docs/audio/midnight.mp3) |
| Curtain Call | Oboe and strings for the first tram of the morning | [curtaincall.mp3](docs/audio/curtaincall.mp3) |
| Velvet | A separate orchestral score for the trailer | [Final film](docs/media/trailer-720.mp4) |
| Rooker | Rook’s whispered directions | [Twelve cue clips](docs/audio) |
| Sable | Vesper’s narration | [Final film](docs/media/trailer-720.mp4) |
| Foley, Timepiece and Soles | Switch, bell, silk, pages, vault, lift, whistle, door, watch and footsteps | [Fourteen effects](docs/audio) |

The arcade sample is [shadow.mp3](docs/media/shadow.mp3), the same mastered, isolated recording as cue 02. Its complete transcript is **“Leave your shadow on the switch.”**

The original 48 kHz WAVs and matching Sound continuation data were saved locally and excluded from publication. No runtime access to the original files or a generation service is required. The game streams no external audio. It decodes its own MP3s using the browser’s audio context. The music loops have equal-power crossfades at the joins. Speech is levelled per cue, queued and captioned together, with a gain reduction on the score while Rook speaks. The title and pause menus offer sound controls. The playbill’s music starts only on request.

## Trailer and stills

The [capture script](scripts/capture.mjs) starts a fresh browser game and drives it with real keyboard and pointer input. It steps the animation clock to sample one frame for each two 60 Hz simulation ticks. Camera moves in the edit follow the live canvas captures. The rewind insert is an actual mouse scrub and cut in the browser’s take editor.

[stills.py](scripts/stills.py) extracts the playbill frames from the same rushes. [trailer.py](scripts/trailer.py) specifies shot boundaries, pans, typography, music automation, speech cuts and effects placement. It mixes the three layers at 48 kHz with a speech-driven duck, a small reduction in the orchestra’s consonant band and a peak envelope before AAC encoding. The film uses the game’s footsteps, mechanisms, bell and cloth sounds. The final title uses the original cover and local fonts.

| File | Format |
| --- | --- |
| [trailer-720.mp4](docs/media/trailer-720.mp4) | 44.4 seconds, 1280 × 720, 30 fps, H.264 High 3.1, YUV 4:2:0, BT.709, AAC-LC stereo, metadata first |
| [trailer.vtt](docs/media/trailer.vtt) | English WebVTT with speech and selected sound cues |
| [door.webp](docs/media/door.webp), [masque.webp](docs/media/masque.webp), [slate.webp](docs/media/slate.webp), [archive.webp](docs/media/archive.webp) | 1600 × 800 live stage captures |
| [stage.webp](docs/media/stage.webp), [cutting-room.webp](docs/media/cutting-room.webp) | Full browser gameplay and editor stills |

### Optional media work

The playable build and all tests run from the distributed assets. There is no audio generation step. For new captures, install the browser test dependency with `npm ci` and use Python 3.12 with Pillow, NumPy, SciPy, SoundFile, FontTools and Brotli. The video and audio recipes also use FFmpeg with libx264, AAC and libmp3lame.

```sh
node scripts/capture.mjs
python scripts/stills.py
python scripts/trailer.py contact
```

Capture writes local frames and the event timeline to the ignored `.private/shoot/` directory. Stills generation replaces the gallery images. The contact-sheet command renders a proof in `.private/inspection/`. The full audio and film recipes are supplied for reference and adaptation. They require the original or replacement recordings, which are separate from this repository. `python scripts/mix.py DIRECTORY` expects the named WAVs from the recording briefs. `python scripts/trailer.py` uses narration and score masters named `sable.wav` and `velvet.wav` in `.private/originals/`.

## Credits and licensing

- Game, code, designs, art direction, writing and production by [nearbycoder](https://github.com/nearbycoder). Original code is [MIT licensed](LICENSE). See [MEDIA.md](MEDIA.md) for CC BY 4.0 attribution of original media to the extent rights apply.
- The included WebAssembly is compiled with [Blood](https://blood-lang.org/) by Anomaly. The [Blood MIT notice](docs/play/Blood-MIT.txt) accompanies the compiled module.
- The self-hosted Latin font files were obtained through Google Fonts. Bodoni Moda is by the [Bodoni Moda Project Authors](https://github.com/indestructible-type/Bodoni) ([OFL](docs/fonts/bodonimoda-OFL.txt)), Barlow Condensed by the [Barlow Project Authors](https://github.com/jpt/barlow) ([OFL](docs/fonts/barlowcondensed-OFL.txt)), and DM Sans by the [DM Sans Project Authors](https://github.com/googlefonts/dm-fonts) ([OFL](docs/fonts/dmsans-OFL.txt)).
- [Playwright Core](https://github.com/microsoft/playwright) and [axe-core](https://github.com/dequelabs/axe-core) are development tools licensed under Apache 2.0 and MPL 2.0 respectively. The site ships no third-party JavaScript. Its front page loads an anonymous counter from bloodhog.com.
- The recording and editing tools are offline production dependencies. No voice IDs, access credentials, private generator data or raw capture files are required by the site.
