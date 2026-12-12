#!/usr/bin/env node
// Final assembly: silent Remotion render + music + SFX (+ ElevenLabs voice-over when present).
// Produces output/TOI_MARKET_TIKTOK_FINAL.mp4 and output/TOI_MARKET_TIKTOK_PREVIEW.mp4
// (preview = same mix with burned-in timecode, scene names and voice-over cue lines).
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const r = (p) => path.join(root, p);
const cfg = JSON.parse(fs.readFileSync(r('audio.config.json'), 'utf8'));
const tl = JSON.parse(fs.readFileSync(r('src/timeline.json'), 'utf8'));
const video = r(process.env.VIDEO || 'output/.cache/video_silent.mp4');
const out = r('output');
fs.mkdirSync(path.join(out, '.cache'), {recursive: true});
if (!fs.existsSync(video)) throw new Error(`Missing ${video}. Run "npm run render:video" first.`);

const voPath = r(cfg.voiceover.file);
const hasVO = fs.existsSync(voPath);
const D = tl.durationSeconds;
const m = cfg.master;

// ---------- audio graph
const inputs = ['-i', video, '-i', r(cfg.music.file), '-i', r(cfg.sfx.file)];
let fc = '';
const musicDb = hasVO ? cfg.music.volumeDb : cfg.music.volumeDbWithoutVoiceover;
const mu = cfg.music;
const mStart = mu.startSeconds ?? 0;
const fin = mu.fadeInSeconds ?? 0;
const fout = mu.fadeOutSeconds ?? 0;
fc += `[1:a]atrim=start=${mStart},asetpts=PTS-STARTPTS,aresample=${m.sampleRate},aformat=channel_layouts=stereo,atrim=0:${D}` +
  (fin ? `,afade=t=in:st=0:d=${fin}` : '') + (fout ? `,afade=t=out:st=${D - fout}:d=${fout}` : '') + `,volume=${musicDb}dB[mus];`;
fc += `[2:a]aresample=${m.sampleRate},volume=${cfg.sfx.volumeDb}dB[sfx];`;
if (hasVO) {
  inputs.push('-i', voPath);
  const ms = Math.round(cfg.voiceover.offsetSeconds * 1000);
  fc += `[3:a]aresample=${m.sampleRate},aformat=channel_layouts=stereo,adelay=${ms}|${ms},volume=${cfg.voiceover.volumeDb}dB,asplit=2[vo][vokey];`;
  if (cfg.ducking.enabled) {
    const d = cfg.ducking;
    fc += `[mus][vokey]sidechaincompress=threshold=${d.threshold}:ratio=${d.ratio}:attack=${d.attackMs}:release=${d.releaseMs}[musd];`;
  } else {
    fc += `[vokey]anullsink;[mus]anull[musd];`;
  }
  fc += `[musd][sfx][vo]amix=inputs=3:normalize=0:duration=longest[mix];`;
} else {
  fc += `[mus][sfx]amix=inputs=2:normalize=0:duration=longest[mix];`;
}
fc += `[mix]apad,atrim=0:${D},loudnorm=I=${m.loudnessLUFS}:TP=${m.truePeakDb}:LRA=11,aresample=${m.sampleRate}[aout]`;

const run = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {stdio: 'inherit'});

const mixWav = path.join(out, '.cache', 'mix.wav');
run([...inputs, '-filter_complex', fc, '-map', '[aout]', '-t', String(D), '-c:a', 'pcm_s16le', mixWav]);

// ---------- FINAL
const finalPath = path.join(out, 'TOI_MARKET_TIKTOK_FINAL.mp4');
run(['-i', video, '-i', mixWav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', m.aacBitrate, '-ar', String(m.sampleRate), '-movflags', '+faststart', '-t', String(D), finalPath]);

// ---------- PREVIEW with guides for voice-over editing
const previewPath = path.join(out, 'TOI_MARKET_TIKTOK_PREVIEW.mp4');
const font = r(cfg.preview.font).replace(/:/g, '\\:');
const txtDir = path.join(out, '.cache', 'guides');
fs.mkdirSync(txtDir, {recursive: true});
const esc = (p) => p.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
const filters = [
  `drawbox=x=0:y=0:w=iw:h=86:color=black@0.55:t=fill`,
  `drawtext=fontfile='${font}':text='%{pts\\:hms}  f%{n}':x=28:y=24:fontsize=36:fontcolor=white`,
  `drawtext=fontfile='${font}':text='PREVIEW · ${hasVO ? 'VO' : 'NO VO'}':x=w-tw-28:y=24:fontsize=36:fontcolor=0xF3DB9A`,
];
for (const s of tl.scenes) {
  const nameFile = path.join(txtDir, `${s.id}_name.txt`);
  fs.writeFileSync(nameFile, `${s.id}  ${s.start.toFixed(1)}–${s.end.toFixed(1)}s  ${s.name}`);
  filters.push(`drawtext=fontfile='${font}':textfile='${esc(nameFile)}':x=(w-tw)/2:y=96:fontsize=30:fontcolor=0xF3DB9A:box=1:boxcolor=black@0.5:boxborderw=10:enable='between(t,${s.start},${s.end - 0.001})'`);
  // VO cue: wrap at ~38 chars
  const words = s.voiceover.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 38) {
      lines.push(cur.trim());
      cur = w;
    } else cur += ' ' + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  const voFile = path.join(txtDir, `${s.id}_vo.txt`);
  fs.writeFileSync(voFile, `VO: ${lines.join('\n')}`);
  const [a, b] = s.voiceoverWindow;
  filters.push(`drawtext=fontfile='${font}':textfile='${esc(voFile)}':x=(w-tw)/2:y=h-th-200:fontsize=34:line_spacing=10:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=18:enable='between(t,${a},${b})'`);
}
// scene progress bar
filters.push(`drawbox=x=0:y=ih-12:w=iw*t/${D}:h=12:color=0xD6B25E@0.9:t=fill`);
run(['-i', video, '-i', mixWav, '-map', '0:v', '-map', '1:a', '-vf', filters.join(','), '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-r', String(tl.fps), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', String(D), previewPath]);

// ---------- stems for the editor
fs.copyFileSync(mixWav, path.join(out, 'TOI_MARKET_AUDIO_MIX.wav'));
console.log(`Voice-over: ${hasVO ? 'included (' + cfg.voiceover.file + ')' : 'NOT FOUND - rendered music + SFX only; add public/audio/voiceover.wav and run npm run mix'}`);
console.log('Wrote', path.relative(root, finalPath), 'and', path.relative(root, previewPath));
