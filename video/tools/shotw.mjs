import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { serve } from './serve.mjs';
const [page, out, w = 1920, h = 1080] = process.argv.slice(2); const { srv, port } = serve();
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', (e) => console.log('pageerror:', e.message)); p.on('console', (m) => console.log(m.text()));
await p.goto(`http://127.0.0.1:${port}/${page}`); await p.waitForFunction('window.DONE === true', null, { timeout: 120000 });
await p.screenshot({ path: out }); await b.close(); srv.close(); console.log(out);
