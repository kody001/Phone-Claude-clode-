// Load each URL in Chromium, save page text + a viewport screenshot, and log hosts that failed to load.
const { chromium } = require('playwright');
const fs = require('fs');
const urls = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', locale: 'en-US' });
  for (const [id, url] of Object.entries(urls)) {
    const page = await ctx.newPage(); const failed = new Set();
    page.on('requestfailed', r => { try { failed.add(new URL(r.url()).host); } catch {} });
    let status = 'ERR';
    try { const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); status = resp ? resp.status() : 'none';
      await page.waitForTimeout(5000); } catch (e) { status = 'ERR ' + e.message.split('\n')[0]; }
    let text = ''; try { text = await page.evaluate(() => document.body.innerText); } catch {}
    fs.writeFileSync(`${out}/${id}.txt`, `URL: ${page.url()}\nTITLE: ${await page.title().catch(()=>'')}\n\n${text}`);
    await page.screenshot({ path: `${out}/${id}.png` }).catch(() => {});
    console.log(id, status, 'chars=' + text.length, 'failedHosts=' + [...failed].join(','));
    await page.close();
  }
  await browser.close();
})();
