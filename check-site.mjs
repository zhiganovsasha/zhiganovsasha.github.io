import { chromium } from 'playwright';

// Optional base URL argument lets scripts/run-checks.mjs pick a free port.
const base = (process.argv[2] || 'http://localhost:4321').replace(/\/$/, '');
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

// CV: a button that opens the list of CV formats (DESIGN.md §11a). The
// earlier single-direct-link pattern is superseded; these checks follow
// the shipped markup.
const cvButton = page.locator('[data-cv-button]');
check('CV trigger is a button', (await cvButton.count()) === 1);
check(
  'CV trigger starts collapsed',
  (await cvButton.getAttribute('aria-expanded')) === 'false'
);
await cvButton.click();
check(
  'CV button expands the format list',
  (await cvButton.getAttribute('aria-expanded')) === 'true' &&
    (await page.locator('[data-cv-list]').isVisible())
);
const cvHrefs = await page.locator('[data-cv-list] a.cv-item').evaluateAll((els) =>
  els.map((el) => el.getAttribute('href'))
);
check('CV menu lists downloadable PDFs', cvHrefs.length > 0, String(cvHrefs.length));
check(
  'CV entries point at /cv PDFs and download',
  cvHrefs.every((h) => h && h.startsWith('/cv/') && h.endsWith('.pdf')) &&
    (await page
      .locator('[data-cv-list] a.cv-item')
      .evaluateAll((els) => els.every((el) => el.hasAttribute('download'))))
);
await cvButton.click();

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

// Video case studies ship as click-to-load facades: a poster plus a play
// button, with the player injected only on click. A direct embed would pull
// about 1.2 MB of YouTube player code per video on first paint.
const facades = await page.locator('[data-video-facade]').all();
const directFrames = await page.locator('iframe[src*="youtube"]').count();
check('video facades present', facades.length > 0, String(facades.length));
check('no eager YouTube iframes', directFrames === 0, String(directFrames));
check(
  'each facade has a poster and a play control',
  facades.length > 0 &&
    (await page.locator('[data-video-facade] img.video-poster-img').count()) === facades.length &&
    (await page.locator('[data-video-facade] [data-play-trigger]').count()) === facades.length
);
if (facades.length > 0) {
  await page.locator('[data-video-facade] [data-play-trigger]').first().click();
  await page.waitForSelector('.video-frame iframe', { timeout: 5000 }).catch(() => {});
  const src = await page.locator('.video-frame iframe').first().getAttribute('src');
  check(
    'facade swaps in a youtube-nocookie player',
    Boolean(src) && src.startsWith('https://www.youtube-nocookie.com/embed/'),
    String(src)
  );
}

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

// Mobile section bar (DESIGN.md §11a)
const bar = await mob.evaluate(() => {
  const nav = document.querySelector('.section-bar');
  if (!nav) return null;
  const cells = [...nav.querySelectorAll('a')];
  return {
    visible: getComputedStyle(nav).display !== 'none',
    labels: cells.map((c) => c.textContent.trim()),
    cells: cells.length,
    mid: cells[Math.floor(cells.length / 2)]?.textContent.trim(),
    headerNav: getComputedStyle(document.querySelector('.main-nav')).display,
    height: Math.round(cells[0].getBoundingClientRect().height),
    width: Math.round(cells[0].getBoundingClientRect().width),
  };
});
check('section bar visible on mobile', bar?.visible === true);
check('section bar has five sections', bar?.cells === 5, String(bar?.cells));
check('section bar labels', bar?.labels.join(',') === 'AI,Talks,Art,Blog,Contact', bar?.labels.join(','));
check('Art sits in the middle', bar?.mid === 'Art', String(bar?.mid));
check('desktop nav hidden on mobile', bar?.headerNav === 'none', String(bar?.headerNav));
check('section bar cells are 44px tall', (bar?.height ?? 0) >= 44, String(bar?.height));

await mob.goto(base + '/art');
const artCurrent = await mob.evaluate(() => {
  const active = document.querySelector('.section-bar a[aria-current="page"]');
  if (!active) return null;
  const lbl = active.querySelector('.lbl');
  const cs = getComputedStyle(lbl);
  return {
    label: active.textContent.trim(),
    weight: cs.fontWeight,
    clip: cs.webkitBackgroundClip,
    fill: cs.webkitTextFillColor,
  };
});
check('active section marked in bar', artCurrent?.label === 'Art', String(artCurrent?.label));
check('active section weight differs', artCurrent?.weight === '700', String(artCurrent?.weight));
check(
  'active section is filled with the spectrum',
  artCurrent?.clip === 'text' && artCurrent?.fill === 'rgba(0, 0, 0, 0)',
  JSON.stringify(artCurrent)
);
const contactLinks = await mob.evaluate(() => {
  const visible = (el) => el.getClientRects().length > 0;
  return {
    bar: [...document.querySelectorAll('.section-bar a[href="#contact"]')].filter(visible).length,
    header: [...document.querySelectorAll('.site-header a[href="#contact"]')].filter(visible)
      .length,
  };
});
check(
  'contact lives in the bar, not the header',
  contactLinks.bar === 1 && contactLinks.header === 0,
  JSON.stringify(contactLinks)
);

// The bar is opaque and the page reserves its height, so the footer is never
// hidden behind it (DESIGN.md §11a).
await mob.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await mob.waitForTimeout(150);
const barBottom = await mob.evaluate(() => {
  const barEl = document.querySelector('.section-bar');
  const footer = document.getElementById('contact');
  const cs = getComputedStyle(barEl);
  const alpha = cs.backgroundColor.match(/rgba?\(([^)]+)\)/)?.[1].split(',')[3];
  return {
    clears: footer.getBoundingClientRect().bottom <= barEl.getBoundingClientRect().top + 1,
    opaque: alpha === undefined || Number(alpha) === 1,
    reserved: getComputedStyle(document.body).paddingBottom,
  };
});
check('footer clears the section bar', barBottom.clears);
check('section bar is opaque', barBottom.opaque);
check('page reserves the bar height', parseFloat(barBottom.reserved) >= 44, barBottom.reserved);

// Sticky in-page nav on case studies: an anchor target must land below it,
// not underneath it (the nav wraps to several rows on phones).
await mob.goto(base + '/development/shum-brain');
await mob.click('.brain-nav a:nth-child(3)');
await mob.waitForTimeout(600);
const anchorLanding = await mob.evaluate(() => {
  const navEl = document.querySelector('.brain-nav');
  const heading = document.querySelector(location.hash + ' h2');
  return {
    headingTop: Math.round(heading.getBoundingClientRect().top),
    navBottom: Math.round(navEl.getBoundingClientRect().bottom),
  };
});
check(
  'case study anchor lands below the sticky nav',
  anchorLanding.headingTop >= anchorLanding.navBottom &&
    anchorLanding.headingTop <= anchorLanding.navBottom + 120,
  JSON.stringify(anchorLanding)
);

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
