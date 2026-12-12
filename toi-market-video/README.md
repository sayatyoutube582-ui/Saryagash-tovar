# TOI MARKET — TikTok commercials (Remotion project)

Two 9:16 commercials: a **48-second ad for wedding professionals** (`npm run pro:build`,
→ `output/TOI_MARKET_PROFESSIONALS_TIKTOK.mp4`) and the **43-second customers ad** described below.

43-second 9:16 commercial for **TOI MARKET**, the upcoming marketplace for wedding and celebration
services in Saryagash District: hosts (асабалар), bayan and dombra players, singers, DJs.

Main message: **«Барлық той қызметтері бір жерде!»**

- 1080×1920 · 30 fps · H.264 / AAC · Kazakh on-screen text
- Built with Remotion 4 + React + TypeScript, mixed with FFmpeg
- Music and SFX are generated locally (`scripts/generate_audio.py`); narration comes from ElevenLabs

## Quick start

```bash
cd toi-market-video
npm install
npm run studio          # live preview / editing
npm run build           # audio → render → mix → docs  (≈20 min on 4 CPUs)
```

When `public/audio/voiceover.wav` is ready: `npm run mix` (seconds, no re-render).

Outputs land in `output/`. Full instructions: [docs/EDITING_GUIDE.md](docs/EDITING_GUIDE.md).

## Scenes

| Time | Scene | On-screen |
|---|---|---|
| 0–6 s | The problem: family preparing for a wedding, customer searching on a phone | ТОЙҒА АДАМ ІЗДЕП ЖҮРСІЗ БЕ? |
| 6–12 s | The solution: phone mockup, app opens, home + categories | БӘРІ БІР ЖЕРДЕ! |
| 12–19 s | Host on stage → host profiles, ratings, prices, portfolio, selection | АСАБАНЫ ӨЗІҢІЗ ТАҢДАҢЫЗ! |
| 19–27 s | Bayan, dombra, singer, DJ → host's order, applications, team invitations | КОМАНДАҢЫЗДЫ БІР ЖЕРДЕН ЖИНАҢЫЗ! |
| 27–35 s | TOP advertising: START 300 ₸ / 24 сағат, PRO 700 ₸ / 3 күн, VIP 1000 ₸ / 7 күн | ӨЗІҢІЗДІ ЖАРНАМАЛАҢЫЗ! |
| 35–43 s | Brand reveal over a wedding celebration | TOI MARKET · ТОЙ ҚЫЗМЕТТЕРІ БІР ПЛАТФОРМАДА! · ЖАҚЫНДА! |

## Professionals ad (48 s)

| Time | Scene | On-screen |
|---|---|---|
| 0–7 s | Host in an empty banquet hall, empty calendar | АСАБАСЫЗ БА? · ТОЙҒА ТАПСЫРЫС ІЗДЕП ЖҮРСІЗ БЕ? |
| 7–15 s | Stage → order listings | АСАБАЛАРҒА ЖАҢА МҮМКІНДІК! · ТОЙ ТАПСЫРЫСТАРЫ БІР ЖЕРДЕ! |
| 15–23 s | Bayan, dombra, singer → their profiles | БАЯНИСТЕР · ДОМБЫРАШЫЛАР · ӘНШІЛЕР |
| 23–31 s | Host builds a team, invite accepted | ӨЗ КОМАНДАҢДЫ ЖИНА! |
| 31–40 s | TOP advertising, same prices | ҚЫЗМЕТІҢДІ ЖАРНАМАЛА! |
| 40–48 s | Brand + call to register | АСАБАЛАР МЕН ӨНЕР АДАМДАРЫНА АРНАЛҒАН! · TOI MARKET · profession ribbons · ҚАЗІРДЕН БАСТАП ТІРКЕЛУГЕ ДАЙЫНДАЛЫҢЫЗ! |

Narration: save one ElevenLabs take of `output/PROFESSIONALS_ELEVENLABS_TEXT.txt` as
`public/audio/pro/vo/full.mp3`, then `npm run pro:vo && npm run pro:mix`.

## Notes

- No official logo or app source existed in this repository, so the logo (`public/brand/toi-market-logo.svg`)
  and the app design system (`src/app/ui.tsx`) are temporary, editable designs. Swap them when the real ones exist.
- People are stylised, rim-lit illustrations (no stock footage or image generation was available).
  `src/footage.ts` provides slots to drop in licensed live-action clips per shot.
- App screens carry an "interface concept" caption and the film ends on «ЖАҚЫНДА!».
