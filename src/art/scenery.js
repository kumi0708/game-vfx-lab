// 背景の一枚絵(木・松・柵・灯籠・夜の店先)をすべて Canvas 2D の筆づかいで描く。
import { mkCanvas } from '../inflate.js';
import { rng } from '../util.js';

// 広葉樹: 影の葉 → 中間 → 日向の順に、数千枚の小さな筆跡を重ねる
export function tree(seed = 1, W = 512, H = 640) {
  const cv = mkCanvas(W, H), c = cv.getContext('2d'), R = rng(seed);
  c.lineCap = 'round';
  const limb = (x, y, a, l, w, d) => { const x2 = x + Math.sin(a) * l, y2 = y - Math.cos(a) * l; for (const [o, col, k] of [[0, '#2a1a14', 1], [-0.22, '#6d4a34', 0.4]]) { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); c.moveTo(x + w * o, y); c.quadraticCurveTo((x + x2) / 2 + (R() - 0.5) * l * 0.2, (y + y2) / 2, x2 + w * o, y2); c.stroke(); } if (d) for (const s of [-1, 1]) limb(x2, y2, a + s * (0.35 + R() * 0.4), l * 0.68, w * 0.6, d - 1); };
  limb(W / 2, H - 6, 0, H * 0.3, 34, 3);
  const blobs = []; for (let i = 0; i < 22; i++) { const a = R() * 6.28, r = Math.sqrt(R()); blobs.push([W / 2 + Math.cos(a) * r * W * 0.27, H * 0.33 + Math.sin(a) * r * H * 0.19, W * (0.09 + R() * 0.075)]); }
  blobs.sort((a, b) => b[1] - a[1]);
  const pal = ['#152f1c', '#1d4424', '#2c5a2a', '#47772f', '#76963a', '#b9b84e'];
  for (const [bx, by, br] of blobs) for (let i = 0; i < 430; i++) {
    const a = R() * 6.28, r = Math.sqrt(R()), dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    const l = Math.max(0, Math.min(0.999, 0.42 - dx * 0.28 - dy * 0.46 + (R() - 0.5) * 0.42 - (by / H - 0.36) * 0.7)) * (0.35 + 0.65 * (i / 520));
    c.globalAlpha = 0.85; c.fillStyle = pal[Math.floor(l * pal.length)];
    c.save(); c.translate(bx + dx * br * 1.25, by + dy * br); c.rotate(R() * 3.1); c.beginPath(); c.ellipse(0, 0, 5 + R() * 5, 2.4 + R() * 2.4, 0, 0, 7); c.fill(); c.restore();
  }
  return cv;
}
// 雪をかぶった松: 垂れた枝先を1本ずつ重ね、上面にだけ雪の筆を置く
export function pine(seed = 1, W = 400, H = 640) {
  const cv = mkCanvas(W, H), c = cv.getContext('2d'), R = rng(seed), X = W / 2;
  c.lineCap = 'round';
  let G = c.createLinearGradient(X - 16, 0, X + 16, 0); G.addColorStop(0, '#7a5642'); G.addColorStop(1, '#2c1c18'); c.fillStyle = G; c.fillRect(X - 14, H * 0.78, 28, H * 0.22 - 8);
  const rows = 17;
  for (let i = 0; i < rows; i++) {
    const u = i / (rows - 1), y = H * (0.86 - 0.78 * u), w = W * (0.45 * Math.pow(1 - u, 0.85) + 0.025) * (0.86 + R() * 0.22), n = Math.max(3, Math.round(15 * (1 - u) + 3));
    for (const pass of [0, 1]) for (let k = 0; k < n; k++) {
      const f = ((k + 0.5) / n) * 2 - 1 + (pass ? 0 : (R() - 0.5) * 0.1), len = w * Math.abs(f), x2 = X + f * w, dr = H * (0.035 + 0.045 * (1 - f * f)) + R() * 6, y2 = y + dr - Math.abs(f) * H * 0.012, th = W * 0.052 * (1 - u * 0.55);
      const sh = Math.max(0, Math.min(1, 0.55 - f * 0.55));
      if (!pass) {
        c.strokeStyle = `rgb(${10 + sh * 34},${44 + sh * 62},${46 + sh * 34})`; c.lineWidth = th * 1.7; c.beginPath(); c.moveTo(X + f * w * 0.15, y - H * 0.05); c.quadraticCurveTo(X + f * len * 0.6, y - 8, x2, y2); c.stroke();
        c.lineWidth = 2.2; for (let q = 0; q < 9; q++) { const g = 0.35 + 0.65 * (q / 8), bx = X + (x2 - X) * g, by = y - 8 + (y2 - y + 8) * g * g; c.strokeStyle = `rgb(${14 + sh * 50 * R()},${56 + sh * 76 * R()},${50 + sh * 40 * R()})`; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (R() - 0.5) * 10 + f * 9, by + th * (0.9 + R() * 0.9)); c.stroke(); }
      } else {
        const v = R(); if (v < 0.14) continue;
        const l = sh; c.strokeStyle = `rgb(${120 + l * 135},${150 + l * 103},${205 + l * 50})`; c.lineWidth = th * (0.75 + v * 0.55); c.beginPath(); c.moveTo(X + f * w * 0.2, y - H * 0.052); c.quadraticCurveTo(X + f * len * 0.62, y - 13, X + (x2 - X) * 0.94, y2 - 7); c.stroke();
      }
    }
  }
  return cv;
}
export function fence(W = 640, H = 190) {
  const cv = mkCanvas(W, H), c = cv.getContext('2d');
  const box = (x, y, w, h, a, b, d) => { const G = c.createLinearGradient(x, y, x + w * (h > w ? 1 : 0), y + h * (h > w ? 0 : 1)); G.addColorStop(0, a); G.addColorStop(0.5, b); G.addColorStop(1, d); c.fillStyle = G; c.fillRect(x, y, w, h); };
  const snow = (x, y, w, h) => { const G = c.createLinearGradient(0, y - h, 0, y + h * 0.4); G.addColorStop(0, '#fff'); G.addColorStop(1, '#a9c0ea'); c.fillStyle = G; c.beginPath(); c.moveTo(x - 3, y + 3); c.bezierCurveTo(x - 5, y - h, x + w * 0.3, y - h * 1.15, x + w * 0.5, y - h); c.bezierCurveTo(x + w * 0.7, y - h * 1.2, x + w + 5, y - h, x + w + 3, y + 3); c.closePath(); c.fill(); };
  for (const y of [70, 120]) { box(10, y, W - 20, 17, '#d5503d', '#a02a24', '#5e1418'); for (let x = 14; x < W - 80; x += 104) snow(x + (y % 7), y, 88, 11); }
  for (let i = 0; i < 6; i++) { const x = 20 + i * 113; box(x, 42, 28, 142, '#e2644a', '#ab2f27', '#5b1318'); box(x - 2, 52, 32, 9, '#f0c766', '#c4902f', '#7a4d14'); snow(x - 3, 42, 34, 17); }
  return cv;
}
export function lantern(W = 200, H = 340) {
  const cv = mkCanvas(W, H), c = cv.getContext('2d'), X = W / 2;
  const poly = (p, a, b) => { const G = c.createLinearGradient(X - 70, 0, X + 70, 0); G.addColorStop(0, a); G.addColorStop(1, b); c.fillStyle = G; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(X + q[0], q[1]) : c.moveTo(X + q[0], q[1]))); c.closePath(); c.fill(); };
  poly([[-46, 332], [-38, 300], [38, 300], [46, 332]], '#9aa3b8', '#3b4358'); poly([[-17, 302], [-14, 196], [14, 196], [17, 302]], '#a7b0c4', '#424a60'); poly([[-46, 200], [-34, 178], [34, 178], [46, 200]], '#a3acc0', '#3d455b');
  poly([[-33, 180], [-33, 112], [33, 112], [33, 180]], '#8f98ad', '#3d455b'); c.fillStyle = '#ffd27a'; c.fillRect(X - 21, 124, 42, 44); c.fillStyle = '#fff3cf'; c.fillRect(X - 12, 132, 24, 30); c.fillStyle = '#4a4f62'; c.fillRect(X - 2, 124, 4, 44); c.fillRect(X - 21, 144, 42, 4);
  poly([[-74, 118], [-28, 76], [28, 76], [74, 118], [40, 112], [-40, 112]], '#a3acc0', '#3a4258');
  let G = c.createLinearGradient(0, 40, 0, 118); G.addColorStop(0, '#fff'); G.addColorStop(1, '#b4c9ee'); c.fillStyle = G; c.beginPath(); c.moveTo(X - 74, 114); c.bezierCurveTo(X - 40, 88, X - 26, 58, X, 54); c.bezierCurveTo(X + 26, 58, X + 40, 88, X + 74, 114); c.bezierCurveTo(X + 40, 104, X - 40, 104, X - 74, 114); c.fill();
  return cv;
}
// 夜の路地の店並み。地面に反転して映すため、下端が地面と接する高さで描く
export function alley(W = 1800, H = 1000) {
  const cv = mkCanvas(W, H), c = cv.getContext('2d'), R = rng(12), gy = H;
  c.fillStyle = '#05070f'; c.fillRect(0, 0, W, H);
  const glow = (x, y, r, col, a) => { const G = c.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, col); G.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; c.fillStyle = G; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
  const pane = (x, y, w, h, nx, ny, a, b) => { const G = c.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, a); G.addColorStop(1, b); c.fillStyle = G; c.fillRect(x, y, w, h); for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(60,20,5,${0.12 + R() * 0.25})`; const bw = w * (0.08 + R() * 0.16), bh = h * (0.2 + R() * 0.45); c.fillRect(x + R() * (w - bw), y + h - bh, bw, bh); } c.fillStyle = '#120a08'; for (let i = 0; i <= nx; i++) c.fillRect(x + (w * i) / nx - 3, y, 6, h); for (let i = 0; i <= ny; i++) c.fillRect(x, y + (h * i) / ny - 3, w, 6); };
  let x = 0, k = 0;
  const names = ['酒', '麺', '湯', '宿', '茶', '鮨'];
  while (x < W) {
    const w = [280, 320, 290, 310, 270, 330][k % 6], top = 120 + R() * 180, wood = ['#1b1012', '#14131d', '#1d1510'][k % 3];
    c.fillStyle = wood; c.fillRect(x, top, w - 8, H - top);
    c.fillStyle = 'rgba(255,190,120,.05)'; for (let i = 0; i < w; i += 14) c.fillRect(x + i, top, 2, H);
    // 二階の窓
    for (let i = 0; i < 2; i++) { const on = R() < 0.7, wx = x + 34 + i * (w * 0.45), ww = w * 0.33; pane(wx, top + 80, ww, 150, 3, 3, on ? '#ffbf62' : '#10182c', on ? '#d5762a' : '#0a0f1e'); if (on) glow(wx + ww / 2, top + 155, 190, '#c0601a', 0.35); }
    // 瓦の庇
    c.fillStyle = '#0c1020'; c.beginPath(); c.moveTo(x - 14, H - 480); c.lineTo(x + w + 6, H - 480); c.lineTo(x + w - 12, H - 530); c.lineTo(x + 6, H - 530); c.fill(); c.strokeStyle = '#27345a'; c.lineWidth = 4; for (let i = 0; i < w; i += 18) { c.beginPath(); c.arc(x + i, H - 482, 9, 0, 3.14); c.stroke(); }
    // 一階の格子戸と暖簾
    pane(x + 30, H - 400, w - 68, 392, 6, 4, '#ffd98f', '#f08a30'); glow(x + w / 2, H - 200, 340, '#e07a22', 0.5);
    const nc = ['#8e1a28', '#1f3a78', '#5a2a6a'][k % 3], nw = (w - 80) / 4;
    for (let i = 0; i < 4; i++) { c.fillStyle = nc; c.beginPath(); const a = x + 36 + i * nw; c.moveTo(a, H - 420); c.lineTo(a + nw - 5, H - 420); c.lineTo(a + nw - 7 + R() * 5, H - 300); c.quadraticCurveTo(a + nw / 2, H - 290, a + 2, H - 302); c.fill(); }
    c.fillStyle = '#fff1d8'; c.font = '700 74px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.fillText(names[k % 6], x + 36 + nw * 2 - 4, H - 330);
    // 提灯
    for (const lx of [x + 6, x + w - 30]) { const ly = H - 400; glow(lx, ly, 200, '#ff4a1c', 0.75); const G = c.createRadialGradient(lx - 5, ly, 4, lx, ly, 52); G.addColorStop(0, '#fff0b8'); G.addColorStop(0.35, '#ff8a3a'); G.addColorStop(1, '#c01a12'); c.fillStyle = G; c.beginPath(); c.ellipse(lx, ly, 34, 48, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,10,5,.5)'; c.lineWidth = 2; for (let j = -3; j <= 3; j++) { c.beginPath(); c.ellipse(lx, ly + j * 12, 34 * Math.sqrt(1 - (j * 12 / 48) ** 2), 3, 0, 0, 3.14); c.stroke(); } c.fillStyle = '#17100e'; c.fillRect(lx - 16, ly - 54, 32, 9); c.fillRect(lx - 16, ly + 45, 32, 9); }
    if (k % 2) { const nx = x + w * 0.5, col = ['#24d6ff', '#ff3d9a'][(k >> 1) % 2]; glow(nx, H - 600, 260, col, 0.55); c.strokeStyle = col; c.lineWidth = 7; c.strokeRect(nx - 62, H - 690, 124, 150); c.fillStyle = '#fff'; c.shadowColor = col; c.shadowBlur = 26; c.font = '700 92px "Hiragino Sans","Yu Gothic",sans-serif'; c.fillText(['雨', '夢'][(k >> 1) % 2], nx, H - 582); c.shadowBlur = 0; }
    x += w; k++;
  }
  c.fillStyle = 'rgba(3,4,10,.55)'; c.fillRect(0, gy - 10, W, 10);
  return cv;
}
export function leaf(S = 128) {
  const cv = mkCanvas(S, S), c = cv.getContext('2d'); c.translate(S / 2, S * 0.56); c.scale(S / 128, S / 128);
  c.fillStyle = '#d8431f'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.62, L = [30, 44, 52, 58, 52, 44, 30][i], b = a + 0.31; if (!i) c.moveTo(Math.cos(a - 0.4) * 12, Math.sin(a - 0.4) * 12); c.quadraticCurveTo(Math.cos(a - 0.17) * L * 0.6, Math.sin(a - 0.17) * L * 0.6, Math.cos(a) * L, Math.sin(a) * L); c.quadraticCurveTo(Math.cos(a + 0.17) * L * 0.6, Math.sin(a + 0.17) * L * 0.6, Math.cos(b) * 15, Math.sin(b) * 15); } c.closePath(); c.fill();
  c.strokeStyle = '#ffb35c'; c.lineWidth = 1.8; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.62; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); c.stroke(); } c.strokeStyle = '#8a2a18'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, 20, 14, 46); c.stroke();
  return cv;
}
