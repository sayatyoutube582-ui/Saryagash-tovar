# TOI MARKET — Editing guide

How to finish, change and re-render the TOI MARKET commercial.

## 1. Deliverables

| File | What it is |
|---|---|
| `output/TOI_MARKET_TIKTOK_FINAL.mp4` | Clean master: 1080×1920, 30 fps, H.264 + AAC 48 kHz, 43 s. Music + SFX now. Narration is added when `voiceover.wav` exists (see §2). |
| `output/TOI_MARKET_TIKTOK_PREVIEW.mp4` | Same cut with burned-in guides for the voice-over session: timecode + frame number, scene name, the narration line for each voice-over window, and a progress bar. **Do not publish.** |
| `output/TOI_MARKET_AUDIO_MIX.wav` | The audio mix of the current master (for NLE editors). |
| `output/VOICEOVER_SCRIPT.txt` | Kazakh narration with timecodes, voice-over windows and TTS-ready spelling. |
| `output/SCENE_TIMINGS.md` | Scene table, SFX cue list, music map. |
| `output/VOICEOVER_CUES.srt` | Narration windows as subtitles: import into Premiere / Resolve / CapCut as a guide track. |
| `output/TIMING_MARKERS.csv` | Scene, voice-over and SFX markers (seconds + timecode). |
| `public/audio/music_track.opus` | The music used in the current mix (supplied track). It starts at 5.0 s of the track so its big entrance lands on the 6 s solution hit. Set in `audio.config.json` → `music.startSeconds`. |
| `public/audio/background_music.wav` | Original generated music bed (120 BPM, D minor pentatonic, dombra-style plucks): fallback. To use it again set `music.file` to it and `startSeconds` to 0. |
| `public/audio/sound_effects.wav` | All SFX on one track, timed to the picture. |
| `public/brand/toi-market-logo.svg` | Editable temporary vector logo (emblem + wordmark). |

## 2. Adding the ElevenLabs voice-over (no re-render)

**Easiest way:** use `output/ELEVENLABS_VOICEOVER.txt` (ready-to-paste lines, settings, v3 tags).
Generate the 6 lines as separate files, save them as `public/audio/vo/s1.wav … s6.wav`, then run
`npm run vo` (places each line on its cue, trims silence, checks that it fits, writes `voiceover.wav`)
and `npm run mix`.

**Manual way:**

1. Record the narration from `output/VOICEOVER_SCRIPT.txt` (use the "TTS нұсқасы" lines for ElevenLabs).
2. Assemble it into ONE file that starts at 00:00 and lasts ≤ 43 s, with each line starting inside its window
   (use `TOI_MARKET_TIKTOK_PREVIEW.mp4` or `VOICEOVER_CUES.srt` to place them).
3. Save it as `public/audio/voiceover.wav` (WAV, 44.1 or 48 kHz, mono or stereo).
4. Run `npm run mix`. This takes a few seconds and rewrites FINAL, PREVIEW and the audio mix.
   The music ducks automatically under the voice (side-chain compression).

Adjust levels in `audio.config.json`:

| Key | Default | Meaning |
|---|---|---|
| `voiceover.volumeDb` | 0 | Narration gain |
| `voiceover.offsetSeconds` | 0 | Shift the whole narration later (e.g. 0.2) |
| `music.file` / `music.startSeconds` | music_track.opus / 5.0 | Which music and where in it the video starts |
| `music.fadeInSeconds` / `fadeOutSeconds` | 0.8 / 2.5 | Music fades |
| `music.volumeDb` | −15 | Music level when narration is present |
| `music.volumeDbWithoutVoiceover` | −9 | Music level when there is no narration |
| `sfx.volumeDb` | −10 | Sound-effects level |
| `ducking.*` | on | Side-chain ducking of music under the voice |
| `master.loudnessLUFS` | −14 | Final loudness (TikTok / Reels / Shorts standard) |

If a line runs long, either speed it up slightly in ElevenLabs or shorten the text in `src/timeline.json`
(then `npm run docs`), keeping the meaning.

## 3. Project structure

```
toi-market-video/
├── src/
│   ├── timeline.json        # scenes, on-screen text, voice-over lines/windows, SFX cues (single source of truth)
│   ├── Root.tsx             # compositions: TOIMarketAd (master), S1–S6 (per scene), Logo (still)
│   ├── Video.tsx            # master timeline + cut flashes
│   ├── theme.ts             # brand colours, fonts, safe area
│   ├── fonts.ts             # local fonts (Inter + Cormorant Garamond, full Kazakh Cyrillic)
│   ├── footage.ts           # optional live-action footage slots
│   ├── scenes/              # Scene1Problem … Scene6Brand
│   ├── app/                 # TOI MARKET app mockups: ui.tsx (design system), screens.tsx (6 screens)
│   ├── components/          # Logo, Phone mockup, Headline (kinetic type), Fx (bokeh, particles, grain…), Footage
│   ├── characters/          # rim-lit silhouettes: host, bayan, dombra, singer, DJ, family, tus kiiz
│   └── lib/anim.ts          # easing / spring helpers
├── public/
│   ├── audio/               # voiceover.wav (you add), background_music.wav, sound_effects.wav
│   ├── brand/               # toi-market-logo.svg
│   ├── fonts/  textures/  footage/
├── scripts/
│   ├── generate_audio.py    # builds music + SFX from timeline.json
│   ├── mix.mjs              # FFmpeg mix + FINAL + PREVIEW
│   ├── build_docs.mjs       # VO script, timings, markers
│   └── stills.mjs           # QC stills (one bundle, many frames)
├── audio.config.json        # mix levels
└── output/                  # deliverables
```

## 4. Commands

```bash
npm install                     # once
npm run studio                  # open Remotion Studio: scrub, edit and preview every scene live
npm run audio                   # regenerate music + SFX (after changing SFX cues)
npm run render:video            # render the silent picture → output/.cache/video_silent.mp4 (~15–25 min on 4 CPUs)
npm run mix                     # mix audio, write FINAL + PREVIEW
npm run docs                    # regenerate VO script, timings, markers
npm run build                   # all of the above
node scripts/stills.mjs out 0.5 0 300 600   # QC stills at given frames
```

Chrome: `remotion.config.ts` uses the locally installed headless Chrome if present. On another machine,
Remotion downloads its own, or set `REMOTION_BROWSER=/path/to/chrome`.

## 5. Common edits

- **Text on screen:** each scene's `<Headline lines=…>` in `src/scenes/SceneN*.tsx`; keep `timeline.json`'s `onScreenText` in sync.
- **Prices:** `PACKAGES` in `src/scenes/Scene5Top.tsx` (START 300 ₸ / 24 сағат, PRO 700 ₸ / 3 күн, VIP 1000 ₸ / 7 күн). Also the "1000 ₸" on the TOP screen in `src/app/screens.tsx`.
- **Colours / fonts:** `src/theme.ts` (brand) and `A` in `src/app/ui.tsx` (app). The mockups and the film share these tokens.
- **Real logo:** replace `LogoMark` / `Wordmark` in `src/components/Logo.tsx` (or render an SVG file with `<Img>`). Always scale with a single size value; never set width and height independently.
- **Real app screens:** when the TOI MARKET app exists, update `src/app/ui.tsx` tokens and `screens.tsx` to match it, or replace a screen with a screenshot (`<Img src={staticFile('screens/home.png')} />`, 390×844 logical size).
- **Live-action footage:** put a clip in `public/footage/` and set it in `src/footage.ts` (slots: family, stage host, bayan, dombra, singer, DJ, celebration). It is muted, cropped to 9:16 and graded to the navy/gold look; titles and UI stay on top. Use only footage you have the rights to.
- **Timing:** scene boundaries are in `timeline.json`; the animation beats inside a scene are constants at the top of each scene file (e.g. `TAP_CARD = 138`), aligned with the SFX cues.

## 6. Content rules kept in this cut

- All app screens are labelled “Қосымша әзірленуде · интерфейс үлгісі” (app in development, interface concept) and the film ends on **ЖАҚЫНДА!** (coming soon): no feature is presented as already available.
- Profiles (names, ratings, prices, portfolio) are illustrative demo data, not real people.
- The advertising screen states that the profile is shown in the TOP section for the chosen period and that **the number of orders is not guaranteed** (“Тапсырыс санына кепілдік берілмейді”).
- Key text stays inside the TikTok safe area (top ≥ 210 px, key UI above ~1520 px, 60 px side margins).

## 7. Platform export notes

- TikTok / Reels / Shorts accept the FINAL file as is (H.264 High, yuv420p, 30 fps, AAC 48 kHz, −14 LUFS, faststart).
- Add platform captions in the app itself (the burned-in guides are only in the PREVIEW).
