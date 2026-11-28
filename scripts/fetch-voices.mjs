// Downloads the natural Hindi and English voices into ./voices so they ship with the app.
// Runs automatically in the GitHub Pages workflow. Run it yourself with: node scripts/fetch-voices.mjs
// Optional: VOICES="hi_IN-priyamvada-medium,en_US-lessac-medium" node scripts/fetch-voices.mjs
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Pin the voice repository to one exact commit so a later change upstream cannot alter what you ship.
// Find the hash on https://huggingface.co/rhasspy/piper-voices/commits/main, then set PIPER_VOICES_REV
// (for example in the workflow's env) or replace 'main' below.
const REV = process.env.PIPER_VOICES_REV || 'main';
if (REV === 'main') console.warn('WARNING: PIPER_VOICES_REV is not set, so voices come from the moving "main" branch. Files are still checked against the repository checksums.');
const HF = 'https://huggingface.co/rhasspy/piper-voices/resolve/' + REV + '/';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'voices');
const exists = (p) => access(p).then(() => true, () => false);

const res0 = await fetch(HF + 'voices.json');
if (!res0.ok) throw new Error('voices.json -> ' + res0.status);
const all = await res0.json();
const ok = (k) => all[k] && !['x_low', 'low'].includes(all[k].quality);
let want = (process.env.VOICES || '').split(',').map((s) => s.trim()).filter(Boolean);
if (!want.length) {
  const hi = Object.keys(all).filter((k) => k.startsWith('hi_IN-') && ok(k));
  const pref = ['hi_IN-priyamvada-medium', 'hi_IN-pratham-medium'].filter((k) => hi.includes(k));
  want = (pref.length ? pref : hi.slice(0, 2));
  const en = ['en_US-lessac-medium', 'en_GB-alba-medium'].find((k) => all[k]) || Object.keys(all).find((k) => k.startsWith('en_') && ok(k));
  if (en) want.push(en);
}
if (!want.length) throw new Error('No voices found. Is huggingface.co reachable?');

const catalog = {};
for (const id of want) {
  const v = all[id];
  if (!v) { console.warn('Skipping unknown voice', id); continue; }
  catalog[id] = v;
  for (const rel of Object.keys(v.files)) {
    if (!/\.(onnx|onnx\.json)$/.test(rel)) continue;
    if (!/^[A-Za-z0-9_\-]+(\/[A-Za-z0-9_\-]+)*\.onnx(\.json)?$/.test(rel)) throw new Error('Unsafe file path in voice list: ' + rel);
    const dest = join(OUT, rel);
    if (await exists(dest)) { console.log('have', rel); continue; }
    console.log('get ', rel);
    const r = await fetch(HF + rel);
    if (!r.ok) throw new Error(rel + ' -> ' + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    const want = v.files[rel] && v.files[rel].md5_digest;
    if (want) {
      const got = createHash('md5').update(buf).digest('hex');
      if (got !== want) throw new Error('Checksum mismatch for ' + rel + ' (expected ' + want + ', got ' + got + '). Not writing it.');
    } else console.warn('No checksum listed for ' + rel);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, buf);
  }
}
await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, 'voices.json'), JSON.stringify(catalog));
console.log('Voices ready:', Object.keys(catalog).join(', '));
