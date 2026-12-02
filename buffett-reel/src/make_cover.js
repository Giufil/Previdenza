// Copertina del reel: fotogramma del finale senza testi né logo -> output/copertina.png (1080x1920)
const { chromium } = require('playwright');
const path = require('path');
const root = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--force-color-profile=srgb'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(root, 'src', 'index.html'));
  await p.evaluate(() => window.ready); await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.renderAt(34.0);
    ['s1','cA','cB','cC','cD','q1','q2','s4k','s4t','ciNote','thanks','thanksSub','logo','flash','fade']
      .forEach(id => { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; });
  });
  await p.screenshot({ path: path.join(root, 'output', 'copertina.png') });
  await b.close(); console.log('ok');
})();
