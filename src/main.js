// 画面まわり: 作品の切り替え、調整パネル、入力、言語、解像度の自動調整
import { Engine } from './engine.js';
import { ORDER, FX, UI } from './text.js';

const $ = (id) => document.getElementById(id);
const REPO = 'https://github.com/kumi0708/game-vfx-lab';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const query = new URLSearchParams(location.search);
let L = query.get('lang') === 'en' || (!query.has('lang') && localStorage.getItem('lang') === 'en') ? 1 : 0;
let id = ORDER.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'vortex-portal';
let paused = false, bare = false, quality = 1, engine, ready = false, token = 0;
const T = (k) => UI[k][L];

function message(text) { $('msg').textContent = text || ''; $('msg').classList.toggle('on', !!text); }

function drawStrip() {
  $('strip').replaceChildren(...ORDER.map((k) => {
    const b = el('button', { onclick: () => { location.hash = k; } }, el('img', { src: `docs/images/thumbs/${k}.webp`, alt: '', loading: 'lazy' }), FX[k].name[L]);
    b.setAttribute('aria-current', k === id); return b;
  }));
  const cur = $('strip').querySelector('[aria-current=true]');
  if (cur) $('strip').scrollLeft = cur.offsetLeft - $('strip').clientWidth / 2 + 66;
}
function drawPanel() {
  const x = FX[id], def = engine && engine.def && engine.def.id === id ? engine.def : null;
  document.documentElement.lang = L ? 'en' : 'ja';
  $('title').textContent = T('title'); $('sub').textContent = T('sub'); $('hint').textContent = x.use[L];
  $('replay').textContent = T('replay'); $('pause').textContent = T(paused ? 'play' : 'pause'); $('hide').textContent = T(bare ? 'show' : 'hide');
  $('c').setAttribute('aria-label', `${x.name[L]}: ${x.lead[L]}`);
  const kids = [
    el('div', { className: 'top' }, el('a', { href: REPO, textContent: 'GitHub' }), el('button', { textContent: T('lang'), lang: L ? 'ja' : 'en', onclick: () => { L = 1 - L; localStorage.setItem('lang', L ? 'en' : 'ja'); drawStrip(); drawPanel(); } })),
    el('h2', { textContent: x.name[L] }), el('p', { className: 'lead', textContent: x.lead[L] }),
  ];
  if (def) {
    const views = el('div', { className: 'views' }, ...[UI.done, ...x.views].map((v, i) => { const b = el('button', { textContent: v[L], onclick: () => { engine.view = i; if (paused) engine.step(0); drawPanel(); } }); b.setAttribute('aria-pressed', engine.view === i); return b; }));
    const rows = Object.entries(def.params).map(([k, [a, b]]) => {
      const step = b - a > 100 ? 500 : b - a > 20 ? 1 : k === 'auto' ? 1 : 0.01, show = (n) => (step >= 1 ? Math.round(n).toLocaleString() : n.toFixed(2));
      const out = el('output', { textContent: show(engine.values[k]) });
      return el('label', {}, x.params[k][L], out, el('input', { type: 'range', min: a, max: b, step, value: engine.values[k], oninput: (e) => { engine.values[k] = +e.target.value; out.textContent = show(+e.target.value); if (paused) engine.step(0); } }));
    });
    kids.push(el('h3', { textContent: T('view') }), views, el('h3', {}, T('tune'), el('button', { className: 'txt', textContent: T('reset'), onclick: () => { for (const k in def.params) engine.values[k] = def.params[k][2]; drawPanel(); } })), ...rows);
  }
  kids.push(el('h3', { textContent: T('how') }), el('ul', { className: 'tech' }, ...x.tech.map((q) => el('li', { textContent: q[L] }))), el('p', { className: 'top', style: 'justify-content:flex-start;margin-top:18px' }, el('a', { href: `${REPO}/blob/main/src/fx/${id}.js`, textContent: `${T('source')}: ${id}.js` })));
  $('panel').replaceChildren(...kids);
}
async function open() {
  const my = ++token; ready = false; engine.view = 0; drawStrip(); drawPanel(); message(T('loading'));
  document.documentElement.style.setProperty('--ac', '#8fa0c4');
  const def = (await import(`./fx/${id}.js`)).default;
  await new Promise((r) => setTimeout(r, 40)); // 「描いています」を先に表示させる
  if (my !== token) return;
  engine.load(def); ready = true; message('');
  document.documentElement.style.setProperty('--ac', def.accent);
  $('panel').scrollTop = 0; drawPanel(); if (paused) engine.step(1 / 60);
}
function fit() {
  const r = $('stage').getBoundingClientRect(); let k = Math.min(devicePixelRatio || 1, 2) * quality;
  k *= Math.min(1, Math.sqrt(2.2e6 / (r.width * r.height * k * k))); // 描画は最大 220 万画素
  engine.resize(r.width * k, r.height * k); if (paused && ready) engine.step(1 / 60);
}

function input() {
  const c = $('c'), p = engine.ptr; let sx = 0, sy = 0, t0 = 0;
  const at = (e) => { [p.x, p.y] = engine.toP(e.clientX, e.clientY); p.idle = 0; p.inside = true; };
  c.addEventListener('pointerdown', (e) => { at(e); p.px = p.x; p.py = p.y; p.down = true; sx = e.clientX; sy = e.clientY; t0 = e.timeStamp; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', at);
  c.addEventListener('pointerup', (e) => { at(e); p.down = false; if (Math.hypot(e.clientX - sx, e.clientY - sy) < 9 && e.timeStamp - t0 < 500) p.clicked = true; if (e.pointerType === 'touch') p.inside = false; });
  c.addEventListener('pointercancel', () => { p.down = false; p.inside = false; });
  c.addEventListener('pointerleave', () => { if (!p.down) p.inside = false; });
  const fire = () => { p.x = 0.12; p.y = 0.16; p.idle = 0; p.clicked = true; };
  const setPause = () => { paused = !paused; drawPanel(); }, setBare = () => { bare = !bare; $('app').classList.toggle('bare', bare); drawPanel(); };
  $('replay').onclick = () => { if (!ready) return; const v = engine.values; engine.load(engine.def, v); if (paused) setPause(); };
  $('pause').onclick = setPause; $('hide').onclick = setBare;
  addEventListener('keydown', (e) => {
    if (e.target.matches('input,button,a') && [' ', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase(), i = ORDER.indexOf(id);
    if (k === 'arrowright') location.hash = ORDER[(i + 1) % ORDER.length];
    else if (k === 'arrowleft') location.hash = ORDER[(i + ORDER.length - 1) % ORDER.length];
    else if (k === ' ') { e.preventDefault(); fire(); } else if (k === 'p') setPause(); else if (k === 'h') setBare(); else if (k === 'r') $('replay').click();
    else if (/^[1-6]$/.test(k) && ready && +k - 1 <= FX[id].views.length) { engine.view = +k - 1; drawPanel(); }
  });
  addEventListener('hashchange', () => { const k = location.hash.slice(1); if (ORDER.includes(k) && k !== id) { id = k; open(); } });
}

try {
  engine = new Engine($('c')); window.lab = engine;
  $('c').addEventListener('webglcontextlost', () => { ready = false; message(T('lost')); });
  fit(); input();
  let timer; new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(fit, 160); }).observe($('stage'));
  open();
  let last = 0, slow = 0;
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016), raw = now - last; last = now;
    if (!ready || paused) return;
    engine.step(dt);
    // 重い端末では内部解像度を下げる
    slow = raw < 200 ? slow * 0.97 + (raw > 27 ? 1 : 0) * 0.03 : slow;
    if (slow > 0.6 && quality > 0.5 && engine.t > 2) { quality *= 0.8; slow = 0; fit(); }
  };
  requestAnimationFrame(loop);
} catch (e) { console.error(e); drawStrip(); drawPanel(); message(T('nogl')); }
