// QC helper: bundle once, render a list of frames of the master composition to JPEG.
// usage: node scripts/stills.mjs <outDir> <scale> <frame> [frame...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [outDir, scale, ...frames] = process.argv.slice(2);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const browser = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const opts = {serveUrl, browserExecutable: fs.existsSync(browser) ? browser : null, chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition({...opts, id: process.env.COMP || 'TOIMarketAd'});
fs.mkdirSync(outDir, {recursive: true});
for (const fr of frames) {
  await renderStill({...opts, composition, frame: Number(fr), output: path.join(outDir, `f${String(fr).padStart(4, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 85, scale: Number(scale)});
  process.stdout.write(`${fr} `);
}
console.log('done');
