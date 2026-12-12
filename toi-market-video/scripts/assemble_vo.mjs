#!/usr/bin/env node
// Places ElevenLabs clips public/audio/vo/s1..s6.(wav|mp3) at their voice-over windows
// (src/timeline.json) and writes public/audio/voiceover.wav. Then run: npm run mix
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tl = JSON.parse(fs.readFileSync(path.join(root, 'src/timeline.json'), 'utf8'));
const dir = path.join(root, 'public/audio/vo');
const D = tl.durationSeconds;

const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
// strip leading/trailing silence so the line starts exactly on its cue
const trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse';

const inputs = [];
const parts = [];
let warn = 0;
tl.scenes.forEach((s, i) => {
  const base = path.join(dir, `s${i + 1}`);
  const file = ['.wav', '.mp3', '.m4a', '.flac'].map((e) => base + e).find((f) => fs.existsSync(f));
  if (!file) {
    console.log(`s${i + 1}: жоқ / missing (${path.relative(root, base)}.wav) — skipped`);
    return;
  }
  const [a, b] = s.voiceoverWindow;
  const next = tl.scenes[i + 1]?.voiceoverWindow[0] ?? D;
  const len = dur(file);
  const room = next - a;
  const status = len <= b - a ? 'OK' : len <= room ? 'OK (терезеден сәл ұзын, келесі жолға дейін сыяды)' : `ТЫМ ҰЗЫН / TOO LONG by ${(len - room).toFixed(2)} s — Speed-ті арттырыңыз`;
  if (len > room) warn++;
  console.log(`s${i + 1}: ${len.toFixed(2)} s, ${a.toFixed(1)}–${b.toFixed(1)} s терезе → ${status}`);
  const ms = Math.round(a * 1000);
  inputs.push('-i', file);
  const k = inputs.length / 2 - 1;
  parts.push(`[${k}:a]aresample=48000,aformat=channel_layouts=mono,${trim},adelay=${ms}:all=1[v${k}]`);
});
if (!parts.length) {
  console.error(`Файл табылмады. ElevenLabs файлдарын ${path.relative(root, dir)}/s1.wav … s6.wav деп салыңыз.`);
  process.exit(1);
}
const n = parts.length;
const fc = parts.join(';') + ';' + Array.from({length: n}, (_, k) => `[v${k}]`).join('') + `amix=inputs=${n}:normalize=0:duration=longest,apad,atrim=0:${D},loudnorm=I=-16:TP=-1.5:LRA=7[out]`;
const out = path.join(root, 'public/audio/voiceover.wav');
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '1', out], {stdio: 'inherit'});
console.log(`\nДайын: ${path.relative(root, out)}  →  енді: npm run mix`);
if (warn) console.log(`Ескерту: ${warn} жол тым ұзын, келесі жолмен қабаттасады.`);
