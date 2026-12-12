// Shared helper: resolves the ad selected with AD=<key> (see ads.json).
import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const r = (p) => path.join(root, p);
const ads = JSON.parse(fs.readFileSync(r('ads.json'), 'utf8'));
export const AD_KEY = process.env.AD || 'customers';
if (!ads[AD_KEY] || AD_KEY.startsWith('_')) throw new Error(`Unknown AD="${AD_KEY}". Use one of: ${Object.keys(ads).filter((k) => !k.startsWith('_')).join(', ')}`);
export const ad = ads[AD_KEY];
export const tl = JSON.parse(fs.readFileSync(r(ad.timeline), 'utf8'));
export const cfg = JSON.parse(fs.readFileSync(r(ad.audioConfig), 'utf8'));
