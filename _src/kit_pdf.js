// Prints every _src/kit_html/*.html to files/kit/*.pdf and reports any page that overflows.
const { chromium } = require(process.env.PW||'playwright'); const fs = require('fs'); const path = require('path');
const HT = path.join(__dirname, 'kit_html'), OUT = path.join(__dirname, '..', 'files', 'kit');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined }); const p = await b.newPage({ ignoreHTTPSErrors: true });
  for (const f of fs.readdirSync(HT).filter(x => x.endsWith('.html'))) {
    await p.goto('file://' + path.join(HT, f)); await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => [...document.querySelectorAll('.pg')].map(g => { return g.querySelector('.ft').getBoundingClientRect().bottom > g.getBoundingClientRect().bottom + 1 }));
    await p.pdf({ path: path.join(OUT, f.replace('.html', '.pdf')), format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log(f, over.some(Boolean) ? 'OVERFLOW ' + over : 'ok');
  }
  await b.close();
})();
