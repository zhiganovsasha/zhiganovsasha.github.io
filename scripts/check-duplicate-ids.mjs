#!/usr/bin/env node
// Scans built HTML for duplicate element ids. Run after `npm run build`.
// Duplicate ids silently break dialogs and aria references (seen 2026-12-27
// with #photo-inquiry-dialog on multi-gallery collection pages), so this guard
// fails the check with a non-zero exit code.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(projectRoot, 'dist');

const htmlFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else if (entry.name.endsWith('.html')) htmlFiles.push(fullPath);
  }
};

try {
  walk(distDir);
} catch (error) {
  if (error.code === 'ENOENT') {
    console.error('dist/ not found. Run `npm run build` first.');
    process.exit(1);
  }
  throw error;
}

let failingPages = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const counts = new Map();
  for (const match of html.matchAll(/\sid="([^"]+)"/g)) {
    counts.set(match[1], (counts.get(match[1]) ?? 0) + 1);
  }
  const duplicates = [...counts.entries()].filter(([, count]) => count > 1);
  if (duplicates.length > 0) {
    failingPages += 1;
    const relative = path.relative(projectRoot, file);
    const listed = duplicates.map(([id, count]) => `"${id}" x${count}`).join(', ');
    console.error(`FAIL ${relative}: ${listed}`);
  }
}

if (failingPages > 0) {
  console.error(`${failingPages} of ${htmlFiles.length} page(s) contain duplicate ids.`);
  process.exit(1);
}
console.log(`OK: ${htmlFiles.length} page(s), no duplicate ids.`);
