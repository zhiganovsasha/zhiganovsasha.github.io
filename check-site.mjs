import { chromium } from 'playwright';

const base = 'http://localhost:4321';
const results = [];
const check = (name, ok, extra = '') =>
  results.push(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);

// Prefer the bundled Playwright Chromium; fall back to the locally installed
// Google Chrome when Playwright browsers were never downloaded on this machine.
let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: 'chrome' });
}
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

// Home: dialog via click (Blog remains unavailable with dialog)
await page.goto(base + '/');
await page.click('[data-dialog="dialog-blog"]');
check('dialog opens on click', await page.locator('#dialog-blog').isVisible());
check(
  'URL unchanged after dialog',
  page.url() === base + '/',
  page.url()
);
await page.keyboard.press('Escape');
check('dialog closes on Escape', !(await page.locator('#dialog-blog').isVisible()));

// Dialog via keyboard
await page.focus('[data-dialog="dialog-blog"]');
await page.keyboard.press('Enter');
check('dialog opens via keyboard', await page.locator('#dialog-blog').isVisible());
await page.click('#dialog-blog [data-close]');
check('dialog closes via Close button', !(await page.locator('#dialog-blog').isVisible()));

// Art Projects is active on home and in header
await page.click('a.dir-row[href="/art"]');
check('home Art Projects card navigates to /art', page.url() === base + '/art', page.url());
check(
  'Art nav aria-current',
  (await page.getAttribute('.main-nav a[href="/art"]', 'aria-current')) === 'page'
);
const artBrokenImgs = await page.evaluate(() =>
  Array.from(document.querySelectorAll('img')).filter((i) => i.complete && i.naturalWidth === 0).length
);
check('/art has no broken images on load', artBrokenImgs === 0, String(artBrokenImgs));

// CV dropdown
await page.click('.cv-trigger');
check('CV menu opens', await page.locator('.cv-menu.open').isVisible());
check(
  'CV menu aria-expanded',
  (await page.getAttribute('.cv-trigger', 'aria-expanded')) === 'true'
);
const cvHref = await page.getAttribute('.cv-menu a', 'href');
check('CV active item href', cvHref === '/cv/Alexander-Zhiganov-CV-AI-Developer.pdf', cvHref);
const disabled = await page.locator('.cv-menu span[aria-disabled="true"]').count();
check('CV disabled items count', disabled === 2, String(disabled));
await page.keyboard.press('Escape');
check('CV menu closes on Escape', !(await page.locator('.cv-menu.open').isVisible()));

// CV PDF reachable
const resp = await page.request.get(base + '/cv/Alexander-Zhiganov-CV-AI-Developer.pdf');
check('CV PDF 200', resp.status() === 200);

// Active nav state
await page.goto(base + '/development');
check(
  'AI Development aria-current',
  (await page.getAttribute('.main-nav a[href="/development"]', 'aria-current')) === 'page'
);

// Anchor card to video section
await page.click('a[href="#ai-video-production"]');
check('anchor card scrolls to section', page.url().includes('#ai-video-production'));

// YouTube embeds use nocookie
const frames = await page.locator('.video-frame iframe').all();
const srcs = await Promise.all(frames.map((f) => f.getAttribute('src')));
check('video embeds present', frames.length > 0, String(frames.length));
check(
  'embeds use youtube-nocookie',
  srcs.every((s) => s.startsWith('https://www.youtube-nocookie.com/embed/'))
);

// Email has no mailto
const mailto = await page.locator('a[href^="mailto:"]').count();
check('no mailto links anywhere', mailto === 0);

// Case study back link (unified BackLink component, DESIGN.md §11)
await page.goto(base + '/development/blob-tracker');
const backLink = page.getByRole('link', { name: 'Back to AI Development' });
const backLinkCount = await backLink.count();
check('case study has a back link', backLinkCount === 1, String(backLinkCount));
if (backLinkCount === 1) {
  await backLink.click();
  check('back link returns to /development', page.url() === base + '/development', page.url());
}

// Mobile: dialog opens on tap
const mob = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
});
await mob.goto(base + '/');
await mob.tap('[data-dialog="dialog-blog"]');
check('mobile tap opens dialog', await mob.locator('#dialog-blog').isVisible());
const mobOverflow = await mob.evaluate(
  () => document.documentElement.scrollWidth <= document.documentElement.clientWidth
);
check('mobile home no horizontal overflow', mobOverflow);

// 404 page renders site layout
const resp404 = await page.goto(base + '/nonexistent-page-check');
check('404 page returns 404', resp404?.status() === 404, String(resp404?.status()));
const h1404 = await page.locator('h1').textContent();
check('404 page renders custom heading', h1404?.trim() === '404', String(h1404));

// Education is a full page now, not a home dialog
await page.goto(base + '/education');
check('education page loads', page.url() === base + '/education');

// Middle dot check across pages
for (const p of ['/', '/development', '/development/shum-brain', '/development/studio-shum-ru', '/development/shum-telegram-assistant', '/development/blob-tracker', '/development/market-data-research', '/education', '/art', '/art/shum', '/blog']) {
  await page.goto(base + p);
  const text = await page.evaluate(() => document.body.innerText);
  check(`no middle dot on ${p}`, !text.includes('·'));
}

await browser.close();
console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL')).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
