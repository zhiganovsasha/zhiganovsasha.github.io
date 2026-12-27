#!/usr/bin/env node
// Generates the poster frames for the AI Video Production cases on /ai.
//
// As of 2026-12-28 the page uses direct VideoEmbed players and no longer shows
// these posters, so nothing depends on them right now. The images are kept so a
// return to posters stays cheap; regenerate only if a case video changes and
// the posters are put back into use. See docs/TODO.md.
//
//   node scripts/process-video-posters.mjs
//
// Source is the video's own YouTube thumbnail (a frame from the work), the
// same approach scripts/process-shum-media.mjs uses for the SHUM dossier.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'ai', 'video');

// slug must match the poster filenames used in src/pages/ai/index.astro
const CASES = [
  { slug: 'kirigami', videoId: 'GHEVjcgCb8M' },
  { slug: 'rubberized', videoId: '9HRzqbhamd0' },
  { slug: 'shum-maer', videoId: 'eEAHjD6OBbI' },
  { slug: 'combinat-nonsense', videoId: '8Ad_SmF3bGE' },
];

// Variants match the srcset in VideoFacade: 1280w for desktop, 640w for phones.
const VARIANTS = [
  { width: 1280, suffix: '' },
  { width: 640, suffix: '-640' },
];

async function download(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function posterBuffer(videoId, width) {
  const height = Math.round((width * 9) / 16);
  let source;
  try {
    source = await download(`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`);
  } catch {
    // Some videos have no maxres thumbnail; hqdefault is always available.
    source = await download(`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`);
  }
  return sharp(source)
    .resize(width, height, { fit: 'cover', position: 'center' })
    .webp({ quality: 80, effort: 5 })
    .toBuffer();
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const { slug, videoId } of CASES) {
    for (const { width, suffix } of VARIANTS) {
      const buffer = await posterBuffer(videoId, width);
      const name = `video-${slug}${suffix}.webp`;
      await fs.promises.writeFile(path.join(OUT_DIR, name), buffer);
      console.log(`  ${name} — ${Math.round(buffer.length / 1024)} KB`);
    }
  }
  console.log(`Wrote ${CASES.length * VARIANTS.length} posters to ${path.relative(ROOT, OUT_DIR)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
