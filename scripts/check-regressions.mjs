#!/usr/bin/env node
// Regression guards for the defects fixed on 2026-12-27. Runs against a
// preview server (npm run build && npx astro preview) and fails with a
// non-zero exit code, so CI catches a return of the same problems.
//
//   node scripts/check-regressions.mjs [baseUrl]
//
// What it asserts, and why each one exists:
//   contrast      --faint was used as a text colour at ~3:1 (Lighthouse
//                 flagged five pages). DESIGN.md §2 makes --mute the
//                 quietest text tone; this walks every text node and
//                 recomputes the blended ratio.
//   third-party   Four direct YouTube iframes loaded 1.19 MB of player
//                 code before playback. VideoFacade now defers them.
//   cls           Gallery thumbnails swapped in after paint and the body
//                 font arrived late (0.17 CLS). Both are fixed at the
//                 source; this measures the result.
//   srcset        Collection thumbnails ship 560w/720w/900w variants.
//                 A missing variant silently falls back to the 900px file.
import { chromium } from 'playwright';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(projectRoot, 'dist');
const base = (process.argv[2] || 'http://localhost:4321').replace(/\/$/, '');

const results = [];
const check = (name, ok, extra = '') =>
  results.push({ ok, line: `${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}` });

// --- Routes: taken from the build, so a new page is covered automatically.
const routes = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name === 'index.html') {
      const rel = path.relative(distDir, dir).split(path.sep).join('/');
      routes.push('/' + rel + (rel ? '/' : ''));
    }
  }
};
walk(distDir);

if (routes.length === 0) {
  console.error('No built pages found. Run `npm run build` first.');
  process.exit(1);
}

// --- Contrast, computed from rendered styles rather than from a token list.
// Exemptions follow WCAG: inactive controls, text hidden from assistive tech,
// mid-reveal opacity animations, and gradient-clipped text.
const CONTRAST_PROBE = () => {
  const parseColor = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map((x) => parseFloat(x.trim()));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const srgb = (c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const lum = (c) => 0.2126 * srgb(c.r) + 0.7152 * srgb(c.g) + 0.0722 * srgb(c.b);
  const blend = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });
  const ratio = (a, b) => {
    const l1 = Math.max(lum(a), lum(b));
    const l2 = Math.min(lum(a), lum(b));
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const bgOf = (el) => {
    let cur = el;
    const stack = [];
    while (cur) {
      const c = parseColor(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0) {
        stack.push(c);
        if (c.a >= 1) break;
      }
      cur = cur.parentElement;
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = stack.length - 1; i >= 0; i--) base = blend(stack[i], base);
    return base;
  };

  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const text = (node.textContent || '').trim();
    if (!text) continue;
    const el = node.parentElement;
    if (!el) continue;
    if (
      el.closest(
        '[hidden], .sr-only, script, style, noscript, [aria-hidden="true"], video, details:not([open])'
      )
    )
      continue;
    if (el.closest(':disabled, [disabled], [aria-disabled="true"]')) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if ((cs.webkitBackgroundClip || cs.backgroundClip) === 'text') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    let op = 1;
    let cur = el;
    while (cur) {
      op *= parseFloat(getComputedStyle(cur).opacity || '1');
      cur = cur.parentElement;
    }
    // Below full opacity the element is mid-reveal, not at rest.
    if (op < 0.99) continue;
    const fg = parseColor(cs.color);
    if (!fg || fg.a === 0) continue;
    const bg = bgOf(el);
    const r = ratio(blend(fg, bg), bg);
    const size = parseFloat(cs.fontSize);
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    if (r < need) {
      out.push({
        text: text.slice(0, 48),
        selector: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).trim().split(/\s+/).join('.') : ''),
        ratio: Math.round(r * 100) / 100,
        need,
      });
    }
  }
  return out;
};

// --- Layout shift: buffered observer started before navigation.
const CLS_BOOTSTRAP = () => {
  window.__cls = 0;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) window.__cls += entry.value;
    }
  }).observe({ type: 'layout-shift', buffered: true });
};

// A page may legitimately budget above these; each is a regression marker
// rather than a performance target. CLS 0.1 is the Core Web Vitals bound.
const CLS_LIMIT = 0.1;

let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: 'chrome' });
}

const externalHosts = new Set();
const clsFailures = [];
const contrastFailures = [];
let checkedPages = 0;

for (const route of routes) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.addInitScript(CLS_BOOTSTRAP);

  const thirdParty = new Set();
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith('http')) return;
    const origin = new URL(url).origin;
    if (origin !== base) {
      thirdParty.add(origin);
      externalHosts.add(origin);
    }
  });

  // networkidle is the right signal here: lazy images and the font preload
  // have to settle before layout shift is meaningful. On a slow runner it can
  // time out, and that is reported as a plain failure rather than a crash.
  let response;
  try {
    response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 45000 });
  } catch (error) {
    check(`${route} settles within 45s`, false, String(error.message || error).slice(0, 120));
    await context.close();
    continue;
  }
  if (!response || response.status() !== 200) {
    check(`${route} responds 200`, false, String(response && response.status()));
    await context.close();
    continue;
  }
  // Let lazy content settle before measuring.
  await page.waitForTimeout(600);

  const cls = await page.evaluate(() => window.__cls || 0);
  if (cls > CLS_LIMIT) clsFailures.push(`${route} ${cls.toFixed(3)}`);

  const lowContrast = await page.evaluate(CONTRAST_PROBE);
  for (const item of lowContrast) contrastFailures.push(`${route} ${item.selector} "${item.text}" ${item.ratio}:1 (needs ${item.need}:1)`);

  if (thirdParty.size > 0) {
    check(`${route} loads no third-party code`, false, [...thirdParty].join(', '));
  }

  checkedPages += 1;
  await context.close();
}

check(`${checkedPages} built page(s) reachable`, checkedPages === routes.length, `${checkedPages}/${routes.length}`);
check('no page loads third-party code before interaction', externalHosts.size === 0, [...externalHosts].join(', '));
check(
  `cumulative layout shift stays under ${CLS_LIMIT}`,
  clsFailures.length === 0,
  clsFailures.join('; ')
);
check(
  'every text node clears WCAG AA contrast',
  contrastFailures.length === 0,
  `${contrastFailures.length} failure(s)`
);
for (const failure of contrastFailures.slice(0, 20)) console.log('  contrast: ' + failure);

// --- The player must fill its slot after a click. Astro scopes component
// styles to elements rendered at build time, so an iframe created in JS fell
// back to the browser default 300x150 inside a 647px-wide slot (fixed
// 2026-12-27). Comparing the iframe box to the facade box catches any repeat,
// whatever the cause.
//
// Each facade is first brought on screen the way a visitor reaches it: open
// closed details, step its carousel, and select its Video tab. The play
// control is then clicked through a direct element click, because a forced
// Playwright click during a panel transition can land on an overlay and skip
// the assertion without failing — that made this check pass on broken code.
const facadePages = [];
for (const route of routes) {
  const file = path.join(distDir, route.replace(/^\//, ''), 'index.html');
  if (existsSync(file) && readFileSync(file, 'utf8').includes('data-video-facade')) facadePages.push(route);
}

const playerProblems = [];
let playersChecked = 0;

const REVEAL = (index) => {
  const el = document.querySelectorAll('[data-video-facade]')[index];
  if (!el) return 'missing';

  let cur = el;
  while (cur) {
    if (cur.tagName === 'DETAILS' && !cur.open) cur.open = true;
    cur = cur.parentElement;
  }

  // Step the carousel forward until this slide is on screen. Counting clicks
  // from the current position is wrong: the carousel keeps its position
  // between facades, so "click index times" overshoots on the second one.
  const slide = el.closest('[data-slide]');
  const carousel = el.closest('[data-carousel]');
  if (slide && carousel && slide.hasAttribute('hidden')) {
    const next = carousel.querySelector('[data-next]');
    const slides = [...carousel.querySelectorAll('[data-slide]')];
    for (let guard = 0; guard < slides.length; guard += 1) {
      if (!slide.hasAttribute('hidden')) break;
      if (!next || next.disabled) break;
      next.click();
    }
  }

  // The SHUM dossier keeps its video in a separate tab panel.
  if (el.closest('[hidden]')) {
    const card = el.closest('.dossier-card') || el.closest('.media-switcher') || document;
    const videoTab = [...card.querySelectorAll('[role="tab"]')].find((tab) =>
      /^video$/i.test((tab.textContent || '').trim())
    );
    if (videoTab) videoTab.click();
    else return 'no video tab';
  }
  return 'ok';
};

const PLAY = (index) => {
  const el = document.querySelectorAll('[data-video-facade]')[index];
  const btn = el && el.querySelector('[data-play-trigger]');
  if (!btn) return 'no control';
  btn.click();
  return 'ok';
};

const MEASURE = (index) => {
  const el = document.querySelectorAll('[data-video-facade]')[index];
  const iframe = el && el.querySelector('iframe');
  if (!el || !iframe) return null;
  const i = iframe.getBoundingClientRect();
  const f = el.getBoundingClientRect();
  return {
    ifW: i.width,
    ifH: i.height,
    fW: f.width,
    fH: f.height,
    src: iframe.getAttribute('src') || '',
  };
};

for (const route of facadePages) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(base + route, { waitUntil: 'networkidle' });

  const total = await page.locator('[data-video-facade]').count();
  for (let i = 0; i < total; i += 1) {
    const revealed = await page.evaluate(REVEAL, i);
    if (revealed === 'missing') continue;
    if (revealed !== 'ok') {
      playerProblems.push(`${route} facade ${i}: ${revealed}`);
      continue;
    }
    // Panel and carousel transitions are CSS-driven; give them a beat.
    await page.waitForTimeout(350);

    const played = await page.evaluate(PLAY, i);
    if (played !== 'ok') {
      playerProblems.push(`${route} facade ${i}: ${played}`);
      continue;
    }
    await page.waitForTimeout(900);

    const measured = await page.evaluate(MEASURE, i);
    playersChecked += 1;
    if (!measured) {
      playerProblems.push(`${route} facade ${i}: no player element after click`);
      continue;
    }
    if (!measured.src.startsWith('https://www.youtube-nocookie.com/embed/')) {
      playerProblems.push(`${route} facade ${i}: no player loaded (src "${measured.src.slice(0, 30)}")`);
      continue;
    }
    // 2px tolerance for subpixel rounding.
    if (Math.abs(measured.ifW - measured.fW) > 2 || Math.abs(measured.ifH - measured.fH) > 2) {
      playerProblems.push(
        `${route} facade ${i}: player ${Math.round(measured.ifW)}x${Math.round(measured.ifH)} in a ${Math.round(measured.fW)}x${Math.round(measured.fH)} slot`
      );
    }
  }
  await context.close();
}

check(
  'the video player fills its slot after clicking play',
  facadePages.length > 0 && playersChecked > 0 && playerProblems.length === 0,
  `${playersChecked} player(s) on ${facadePages.length} page(s)` +
    (playerProblems.length ? '; ' + playerProblems.slice(0, 4).join('; ') : '')
);
// --- Responsive thumbnails. Variants are height-based (560 and 720 tall), so
// the width descriptors differ per photo; what matters is that every gallery
// thumbnail offers three candidates, that each file exists, and that the
// smallest is genuinely smaller than the fallback. Without this a missing
// variant silently falls back to the full-size thumbnail.
const galleryPages = routes.filter((route) => {
  const file = path.join(distDir, route.replace(/^\//, ''), 'index.html');
  return existsSync(file) && readFileSync(file, 'utf8').includes('class="photo-thumb"');
});

const thumbnailProblems = [];
let thumbnailsChecked = 0;
for (const route of galleryPages) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  const thumbs = await page.evaluate(() =>
    [...document.querySelectorAll('img.photo-thumb')].map((img) => ({
      src: img.getAttribute('src'),
      srcset: img.getAttribute('srcset'),
    }))
  );
  for (const thumb of thumbs) {
    thumbnailsChecked += 1;
    const candidates = thumb.srcset
      ? [...thumb.srcset.matchAll(/(\S+)\s+(\d+)w/g)].map((m) => ({ url: m[1], width: Number(m[2]) }))
      : [];
    if (candidates.length !== 3) {
      thumbnailProblems.push(`${route} ${thumb.src}: ${candidates.length} candidate(s), expected 3`);
      continue;
    }
    const widths = candidates.map((c) => c.width);
    if (widths[0] >= widths[1] || widths[1] >= widths[2]) {
      thumbnailProblems.push(`${route} ${thumb.src}: candidates not in ascending width`);
    }
    if (widths[0] > widths[2] * 0.8) {
      thumbnailProblems.push(`${route} ${thumb.src}: smallest candidate is barely smaller`);
    }
    for (const candidate of candidates) {
      if (!existsSync(path.join(distDir, candidate.url))) {
        thumbnailProblems.push(`${route} ${candidate.url} not built`);
      }
    }
  }
  await context.close();
}
check(
  'gallery thumbnails offer three existing responsive variants',
  galleryPages.length > 0 && thumbnailsChecked > 0 && thumbnailProblems.length === 0,
  `${thumbnailsChecked} thumbnail(s) on ${galleryPages.length} page(s)` +
    (thumbnailProblems.length ? '; ' + thumbnailProblems.slice(0, 5).join('; ') : '')
);

// --- The render-blocking anchor that keeps the gallery from shifting.
const missingAnchor = galleryPages.filter((route) => {
  const file = path.join(distDir, route.replace(/^\//, ''), 'index.html');
  return !readFileSync(file, 'utf8').includes('rel="expect"');
});
check(
  'gallery pages keep the render-blocking layout anchor',
  galleryPages.length > 0 && missingAnchor.length === 0,
  missingAnchor.join(', ')
);

await browser.close();

const lines = results.map((r) => r.line);
console.log(lines.join('\n'));
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
