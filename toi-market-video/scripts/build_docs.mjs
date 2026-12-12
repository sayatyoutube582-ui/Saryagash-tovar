#!/usr/bin/env node
// Generates the voice-over script, scene timings and editor markers from the ad's timeline.
// Select the ad with AD=customers|pro (see ads.json). File names get the ad's docsPrefix.
import fs from 'node:fs';
import path from 'node:path';
import {AD_KEY, ad, cfg, root, tl} from './ad.mjs';

const P = ad.docsPrefix;
const npmVo = AD_KEY === 'pro' ? 'npm run pro:vo' : 'npm run vo';
const npmMix = AD_KEY === 'pro' ? 'npm run pro:mix' : 'npm run mix';
const out = path.join(root, 'output');
fs.mkdirSync(out, {recursive: true});

const tc = (s) => {
  const m = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  const fr = Math.round((s - Math.floor(s)) * tl.fps);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
};
const srtT = (s) => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
};
// Pronunciation-friendly text for TTS (Latin brand words spelled the way they are said)
const ttsRaw = (s) => s.replace(/TOI MARKET/g, 'Той Маркет').replace(/\bDJ\b/g, 'диджей').replace(/\bTOP\b/g, 'топ').replace(/300/g, 'үш жүз');

const ttsText = (scene) => scene.tts ?? ttsRaw(scene.voiceover);

// ---------------- VOICEOVER_SCRIPT.txt
let vo = `${ad.title}
TikTok / Reels / Shorts
ДИКТОР МӘТІНІ / VOICE-OVER SCRIPT (Kazakh)
Жалпы ұзақтығы / Total length: ${tl.durationSeconds} s, ${tl.fps} fps, ${tl.width}x${tl.height}

Дауыс: жылы, сенімді, заманауи ер немесе әйел дауысы; асықпай, бірақ серпінді.
Voice: warm, confident, modern; unhurried but energetic. Natural Kazakh pronunciation.

ElevenLabs:
  - Use a model that supports Kazakh (check the model's language list), stability ~0.45,
    similarity ~0.8, style ~0.3. Export WAV 48 kHz (or 44.1 kHz) mono/stereo.
  - Paste ONLY the text (no timecodes) into ElevenLabs.
  - Easiest: generate the whole text as ONE file and save it as ${ad.voDir}/full.wav (or .mp3),
    or one file per line as ${ad.voDir}/s1.wav … s${tl.scenes.length}.wav
  - Then run: ${npmVo}   (cuts the take into lines and puts each on its cue → ${cfg.voiceover.file})
  - Then run: ${npmMix}  (no video re-render needed)

Айту ережесі / Pronunciation:
  TOI MARKET -> "Той Маркет"      DJ -> "диджей"      TOP -> "топ"
  Each line has a TTS-ready variant with these spellings.

Timecode format: MM:SS:FF (${tl.fps} fps). Each line must fit inside its window.
================================================================================
`;
for (const s of tl.scenes) {
  const [a, b] = s.voiceoverWindow;
  const words = s.voiceover.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
  vo += `
[${s.id}] ${s.name}
Сахна / Scene: ${tc(s.start)} – ${tc(s.end)}   (${(s.end - s.start).toFixed(1)} s)
Дикторға терезе / VO window: ${tc(a)} – ${tc(b)}   (${(b - a).toFixed(1)} s, ${words} сөз, ~${(words / (b - a)).toFixed(1)} сөз/с)
Экрандағы мәтін / On-screen: ${s.onScreenText.join('  |  ')}

МӘТІН:       ${s.voiceover}
TTS нұсқасы: ${ttsText(s)}
--------------------------------------------------------------------------------`;
}
vo += `

ТОЛЫҚ МӘТІН (бір файл үшін) / FULL TEXT (single take):
${tl.scenes.map((s) => s.voiceover).join('\n')}

TTS нұсқасы:
${tl.scenes.map((s) => ttsText(s)).join('\n')}

Ескерту: жарнамада тапсырыс санына немесе клиентке кепілдік берілмейді.
Note: the narration must not promise guaranteed customers or bookings.
`;
fs.writeFileSync(path.join(out, `${P}VOICEOVER_SCRIPT.txt`), vo);
fs.writeFileSync(path.join(root, `${P}VOICEOVER_SCRIPT.txt`), vo);
// paste-ready ElevenLabs text: TTS spelling only, one line per scene, no timecodes
const eleven = tl.scenes.map((s) => ttsText(s)).join('\n\n') + '\n';
if (AD_KEY !== 'customers') fs.writeFileSync(path.join(out, `${AD_KEY === 'pro' ? 'PROFESSIONALS_' : P}ELEVENLABS_TEXT.txt`), eleven);

// ---------------- SCENE_TIMINGS.md
let md = `# ${ad.title} — Scene timings

Generated from \`${ad.timeline}\` (the single source of truth for scenes, voice-over windows and SFX cues).
Format: ${tl.width}×${tl.height}, ${tl.fps} fps, ${tl.durationSeconds} s (${tl.durationSeconds * tl.fps} frames). Timecodes are \`MM:SS:FF\`.

| # | Scene | Start | End | Frames | On-screen text | VO window |
|---|---|---|---|---|---|---|
`;
for (const s of tl.scenes) {
  md += `| ${s.id} | ${s.name} | ${tc(s.start)} | ${tc(s.end)} | ${s.start * tl.fps}–${s.end * tl.fps - 1} | ${s.onScreenText.join(' / ')} | ${tc(s.voiceoverWindow[0])}–${tc(s.voiceoverWindow[1])} |\n`;
}
md += `\n## Scene contents\n\n`;
for (const s of tl.scenes) {
  md += `### ${s.id} — ${s.name} (${s.start}–${s.end} s)\n\n- **Visual:** ${s.visual}\n- **On-screen:** ${s.onScreenText.map((x) => `“${x}”`).join(', ')}\n- **Voice-over:** ${s.voiceover}\n\n`;
}
md += `## Sound-effect cues (sound_effects.wav)\n\n| Time | Frame | Type | Note |\n|---|---|---|---|\n`;
for (const c of tl.sfx) md += `| ${tc(c.t)} | ${Math.round(c.t * tl.fps)} | ${c.type} | ${c.note} |\n`;
const G = tl.scenes[1].start;
const RV = tl.scenes[tl.scenes.length - 1].start;
const keyName = {50: 'D', 52: 'E', 48: 'C', 55: 'G', 57: 'A'}[tl.music?.rootMidi ?? 50] ?? 'D';
md += `\n## Music map (background_music.wav, ${tl.music?.bpm ?? 120} BPM, ${keyName} minor pentatonic)\n
| Time | Section |
|---|---|
| 0–${G} s | Intro: low pads + soft dombra plucks (tension) |
| ${G}–${RV - 2} s | Groove: kick / clap / hats, sub bass, dombra ostinato |
| ${RV - 2}–${RV} s | Breakdown + riser |
| ${RV}–${tl.durationSeconds} s | Reveal chord, dombra flourishes at ${RV + 3.6} s and ${RV + 5.2} s, fade out |
`;
fs.writeFileSync(path.join(out, `${P}SCENE_TIMINGS.md`), md);

// ---------------- markers for NLEs
let srt = '';
tl.scenes.forEach((s, i) => {
  srt += `${i + 1}\n${srtT(s.voiceoverWindow[0])} --> ${srtT(s.voiceoverWindow[1])}\n${s.voiceover}\n\n`;
});
fs.writeFileSync(path.join(out, `${P}VOICEOVER_CUES.srt`), srt);
let csv = 'Name,Start (s),End (s),Start TC,Duration (s),Type,Description\n';
for (const s of tl.scenes) csv += `"${s.id} ${s.name}",${s.start},${s.end},${tc(s.start)},${s.end - s.start},scene,"${s.onScreenText.join(' / ')}"\n`;
for (const s of tl.scenes) csv += `"VO ${s.id}",${s.voiceoverWindow[0]},${s.voiceoverWindow[1]},${tc(s.voiceoverWindow[0])},${(s.voiceoverWindow[1] - s.voiceoverWindow[0]).toFixed(1)},voiceover,"${s.voiceover}"\n`;
for (const c of tl.sfx) csv += `"SFX ${c.type}",${c.t},${c.t},${tc(c.t)},0,sfx,"${c.note}"\n`;
fs.writeFileSync(path.join(out, `${P}TIMING_MARKERS.csv`), csv);

// ---------------- editing guide (kept in docs/, copied to output/)
fs.copyFileSync(path.join(root, 'docs/EDITING_GUIDE.md'), path.join(out, 'EDITING_GUIDE.md'));
console.log(`[${AD_KEY}] docs written to output/: ${P}VOICEOVER_SCRIPT.txt, ${P}SCENE_TIMINGS.md, ${P}VOICEOVER_CUES.srt, ${P}TIMING_MARKERS.csv, EDITING_GUIDE.md`);
