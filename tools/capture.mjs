// README 用の画像を撮る開発用ツール。
//   準備: npm i --no-save playwright-core && pip install pillow
//   実行: node tools/capture.mjs <出力フォルダ> [作品id ...]  → python3 tools/encode.py <出力フォルダ>
import { mkdir, writeFile } from 'node:fs/promises';
import { serve } from './serve.mjs';
const { chromium } = await import(process.env.PW || 'playwright-core');
const [out, ...only] = process.argv.slice(2);

// clip: 動画の [開始秒, 長さ] / still: 一覧用の1枚 / view: 途中の絵を撮る時刻 / act: 操作の再現
const SHOTS = {
  'parallax-foil': { clip: [0.4, 7.8], still: 2.6, view: 2.6, fps: 11 },
  'interactive-grass': { clip: [1.0, 4.5], still: 3.7, view: 3.7 },
  'vortex-portal': { clip: [1.5, 5], still: 1.6, view: 1.6 },
  'ember-brand': { clip: [0.3, 8.6], still: 4.0, view: 4.0, fps: 10 },
  'frost-shatter': { clip: [0.5, 6.4], still: 4.05, view: 2.4, fps: 12 },
  'mirror-fracture': { clip: [1.0, 7.2], still: 3.4, view: 1.4, fps: 11 },
  'rift-strike': { clip: [0, 5.2], still: 1.6, view: 1.6 },
  'magnetic-aegis': { clip: [0.5, 5.2], still: 0.78, view: 2.6 },
  'point-cloud': { clip: [2.2, 6], still: 5.4, view: 6.2 },
  'astral-seal': { clip: [0, 8], still: 3.2, view: 2.6, fps: 11 },
  'snow-trail': { clip: [2, 5.5], still: 8, view: 8 },
  'rain-ripples': { clip: [1, 4.5], still: 5.0, view: 5.0 },
};
const s = await serve(0), url = `http://127.0.0.1:${s.address().port}/tools/shot.html`;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const save = async (name, d) => writeFile(`${out}/${name}`, Buffer.from(d.split(',')[1], 'base64'));
const page = async () => { const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 800))); await p.goto(url); await p.waitForFunction('window.ready'); return p; };
// 毎回 t=0 から 1/60 秒刻みで進めるので、撮り直しても同じ絵になる
const run = (p, arg) => p.evaluate(async ({ id, times, view, w, h, buffer, png }) => {
  E.resize(w, h); E.view = 0; E.buffer = null; await E.loadId(id); const r = [];
  for (const t of times) { for (;;) { const last = E.t + 1 / 60 >= t - 1e-4; E.view = last ? view || 0 : 0; E.buffer = last ? buffer : null; E.step(1 / 60); if (last) break; } r.push(E.canvas.toDataURL(png ? 'image/png' : 'image/jpeg', 0.95)); }
  return r;
}, arg);

const jobs = Object.entries(SHOTS).filter(([k]) => !only.length || only.includes(k)).map(([id, c]) => async (p) => {
  const n = (await p.evaluate(async (i) => (await import(`../src/fx/${i}.js`)).default.views, id)), fps = c.fps || 14, dir = `${id}@${fps}`;
  await mkdir(`${out}/${dir}`, { recursive: true });
  const times = Array.from({ length: Math.round(c.clip[1] * fps) }, (_, i) => c.clip[0] + (i + 1) / fps);
  const fr = await run(p, { id, times, w: 960, h: 600 }); for (let i = 0; i < fr.length; i++) await save(`${dir}/${String(i).padStart(3, '0')}.jpg`, fr[i]);
  await save(`still-${id}.png`, (await run(p, { id, times: [c.still], w: 1440, h: 900, png: 1 }))[0]);
  for (let v = 0; v <= n; v++) await save(`view-${id}-${v}.png`, (await run(p, { id, times: [c.view], view: v, w: 960, h: 600, png: 1 }))[0]);
  console.log(id, fr.length, 'frames', n, 'views');
});
if (!only.length || only.includes('figures')) jobs.push(async (p) => {
  for (const [i, buffer] of ['actor', 'scene', 'bloom', null].entries()) await save(`pipe-${i}.png`, (await run(p, { id: 'vortex-portal', times: [1.6], buffer, w: 960, h: 600, png: 1 }))[0]);
  await save('inflate.png', (await run(p, { id: '../../tools/figure-inflate', times: [0.02], w: 1800, h: 700, png: 1 }))[0]);
});
await mkdir(out, { recursive: true });
await Promise.all(Array.from({ length: 4 }, async () => { const p = await page(); while (jobs.length) await jobs.shift()(p); await p.close(); }));
await b.close(); s.close();
