// Copertina del reel: fotogramma del finale senza testi né logo, in alta qualità.
// - render a 2x (2160x3840) e foto scontornata ingrandita 2x + nitidezza (buffett_ku_cutout_sharp2x.png)
// - niente particelle davanti al volto né grana pellicola
// Output: output/copertina.png (1080x1920, ridotta da 2x) e output/copertina_2x.png (2160x3840)
const { chromium } = require('playwright');
const path = require('path');
const root = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--force-color-profile=srgb'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(root, 'src', 'index.html'));
  await p.evaluate(() => window.ready); await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.renderAt(34.0);
    ['s1','cA','cB','cC','cD','q1','q2','s4k','s4t','ciNote','thanks','thanksSub','logo','flash','fade','fx','grain']
      .forEach(id => { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; });
    document.getElementById('photo').style.backgroundImage = "url('../assets/photo/buffett_ku_cutout_sharp2x.png')";
  });
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(root, 'output', 'copertina_2x.png') });
  await b.close(); console.log('ok');
})();
