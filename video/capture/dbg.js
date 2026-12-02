const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('https://www.androidheadlines.com/2026/08/ex-google-engineer-linwei-ding-conviction-economic-espionage-overturned.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(8000);
  const info = await page.evaluate(() => ({ bodyBg: getComputedStyle(document.body).backgroundColor, htmlBg: getComputedStyle(document.documentElement).backgroundColor, htmlClass: document.documentElement.className, bodyClass: document.body.className.slice(0, 120),
    fixed: [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed').map(e => e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 50) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height) + ' bg=' + getComputedStyle(e).backgroundColor).slice(0, 15) }));
  console.log(JSON.stringify(info, null, 1));
  await page.screenshot({ path: '/tmp/claude-0/-home-user-Phone-Claude-clode-/4bdeeb00-afc9-552e-ba0a-3cd72572a6ba/scratchpad/dbg_androidh.png' });
  await browser.close();
})();
