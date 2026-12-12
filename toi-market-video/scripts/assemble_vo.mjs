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

// ---- single-file mode: public/audio/vo/full.wav (whole text in one ElevenLabs take)
const full = ['.wav', '.mp3', '.m4a', '.flac'].map((e) => path.join(dir, 'full' + e)).find((f) => fs.existsSync(f));
if (full) {
  const res = execFileSync('sh', ['-c', `ffmpeg -hide_banner -i "${full}" -af silencedetect=noise=-38dB:d=0.25 -f null - 2>&1`]).toString();
  const starts = [...res.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...res.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const total = dur(full);
  const gaps = starts.map((st, i) => ({st, en: ends[i] ?? total})).filter((g) => g.st > 0.3 && g.en < total - 0.1);
  const need = tl.scenes.length - 1;
  if (gaps.length < need && !JSON.parse(fs.readFileSync(path.join(root, 'audio.config.json'), 'utf8')).voiceover?.splitAt) {
    console.error(`full файлында ${need} үзіліс табылмады (${gaps.length} табылды). Сөйлемдер арасына "..." қойып, қайта жасаңыз немесе s1…s6 етіп бөлек жасаңыз.`);
    process.exit(1);
  }
  const manual = JSON.parse(fs.readFileSync(path.join(root, 'audio.config.json'), 'utf8')).voiceover?.splitAt;
  const cuts = manual?.length === need ? manual.map((t) => ({st: t, en: t})) : gaps.sort((a, b) => b.en - b.st - (a.en - a.st)).slice(0, need).sort((a, b) => a.st - b.st);
  const bounds = [0, ...cuts.map((g) => (g.st + g.en) / 2), total];
  for (let i = 0; i < tl.scenes.length; i++) {
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', full, '-ss', String(bounds[i]), '-to', String(bounds[i + 1]), path.join(dir, `s${i + 1}.wav`)]);
  }
  console.log(`full файлы ${tl.scenes.length} жолға бөлінді (үзілістер: ${cuts.map((g) => g.st.toFixed(1) + 's').join(', ')})`);
}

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
