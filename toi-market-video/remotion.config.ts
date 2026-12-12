import {Config} from '@remotion/cli/config';
import fs from 'node:fs';

// Use the locally installed headless Chrome when present (no download needed).
// Override with REMOTION_BROWSER=/path/to/chrome if your machine differs.
const candidates = [
  process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
].filter(Boolean) as string[];
const browser = candidates.find((p) => fs.existsSync(p));
if (browser) Config.setBrowserExecutable(browser);

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(16);
Config.setConcurrency(4);
Config.setChromiumOpenGlRenderer('swangle');
