// Render deterministico frame-per-frame: Chromium (Playwright) -> ffmpeg (H.264).
// Uso:  node render.js stills 1.5 4.6 8.5   -> PNG di anteprima in output/stills
//       node render.js video                -> output/video_noaudio.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const FPS = parseInt(process.env.FPS || "60"), W = 1080, H = 1920; let END = 19.8;
const root = path.resolve(__dirname, '..');

(async () => {
  const mode = process.argv[2] || 'video';
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--font-render-hinting=none'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(root, 'src', 'index.html'));
  await page.evaluate(() => window.ready);
  await page.waitForTimeout(300);
  END = await page.evaluate(() => window.END || 19.8);

  if (mode === 'stills') {
    const dir = path.join(root, 'output', 'stills'); fs.mkdirSync(dir, { recursive: true });
    for (const s of process.argv.slice(3)) {
      await page.evaluate(t => window.renderAt(t), parseFloat(s));
      await page.screenshot({ path: path.join(dir, `t_${s}.png`) });
    }
    await browser.close(); return;
  }

  // opzionale: node render.js video <frameIniziale> <frameFinale> <file>  (render a blocchi in parallelo)
  const out = process.argv[5] ? path.resolve(process.argv[5]) : path.join(root, 'output', 'video_noaudio.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1',
    '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(END * FPS);
  const t0 = Date.now();
  const F0 = process.argv[3] ? parseInt(process.argv[3]) : 0, F1 = process.argv[4] ? Math.min(parseInt(process.argv[4]), N) : N;
  for (let f = F0; f < F1; f++) {
    await page.evaluate(t => window.renderAt(t), f / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('done', out);
})();
