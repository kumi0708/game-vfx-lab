// このラボの中心になる技法「平面図形の膨張」。
//   1. Canvas 2D で部品の輪郭を塗る
//   2. 輪郭までの距離(距離変換)を画素ごとに求める
//   3. 距離を丸い断面とみなして高さに変える
//   4. 高さの傾きから法線マップを作る
// これだけで、メッシュを使わずに光の当たる立体的な絵ができる。

// Felzenszwalb の線形時間距離変換
function dt1(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s;
    do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * (q - r)); } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; }
}
export function distance(inside, w, h) {
  const g = new Float64Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = inside[i] ? 1e9 : 0;
  const n = Math.max(w, h);
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n + 1), z = new Float64Array(n + 2);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; dt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; dt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
  const out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = Math.sqrt(g[i]);
  return out;
}

// 点列を滑らかな閉曲線にする。k=0 で直線の多角形、1 で Catmull-Rom。
export function curve(c, pts, k = 1, close = true) {
  const n = pts.length, at = (i) => (close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), s = k / 6;
    const kb = b[2] === 0 ? 0 : s, kd = d[2] === 0 ? 0 : s; // 3番目の値が0なら角を立てる
    c.bezierCurveTo(b[0] + (d[0] - a[0]) * kb, b[1] + (d[1] - a[1]) * kb, d[0] - (e[0] - b[0]) * kd, d[1] - (e[1] - b[1]) * kd, d[0], d[1]);
  }
  if (close) c.closePath();
}

export const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

// 部品リストから3枚の画像データを作る。
//  color : 色 + 被覆率 / normal : 法線xy・高さ・金属度 / sdf : 全身の輪郭までの距離
export function inflate(W, H, parts, { detail } = {}) {
  const C = mkCanvas(W, H), c = C.getContext('2d', { willReadFrequently: true });
  const col = new Float32Array(W * H * 4), hgt = new Float32Array(W * H), met = new Float32Array(W * H);
  for (const part of parts) {
    for (const flip of part.mirror ? [1, 0] : [0]) {
      const pts = flip ? part.pts.map((p) => [W - p[0], p[1], p[2]]) : part.pts;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
      x0 = Math.max(0, Math.floor(x0 - 24)); y0 = Math.max(0, Math.floor(y0 - 24)); x1 = Math.min(W, Math.ceil(x1 + 24)); y1 = Math.min(H, Math.ceil(y1 + 24));
      const w = x1 - x0, h = y1 - y0;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(x0, y0, w, h);
      c.beginPath(); curve(c, pts, part.k ?? 1); c.fillStyle = '#fff'; c.fill();
      if (part.cut) { c.globalCompositeOperation = 'destination-out'; for (const q of part.cut) { c.beginPath(); curve(c, flip ? q.map((p) => [W - p[0], p[1], p[2]]) : q, part.k ?? 1); c.fill(); } c.globalCompositeOperation = 'source-over'; }
      const px = c.getImageData(x0, y0, w, h).data;
      const ins = new Uint8Array(w * h);
      for (let i = 0; i < ins.length; i++) ins[i] = px[i * 4 + 3] > 127 ? 1 : 0;
      const d = distance(ins, w, h);
      const r = part.r ?? 20, z = part.z ?? 1, base = part.base ?? 0;
      const A = hex(part.color), T = part.trimColor ? hex(part.trimColor) : [214, 170, 92];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, a = px[i * 4 + 3] / 255;
        if (a <= 0) continue;
        const j = (y + y0) * W + x + x0;
        const e = Math.min(1, d[i] / r);
        let ht = Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))) * r * z;
        let m = part.metal ?? 1, R = A[0], G = A[1], B = A[2];
        // 縁取り: 距離が一定範囲の画素だけ金色にして盛り上げる
        if (part.trim && d[i] < part.trim) { [R, G, B] = T; m = 1; ht += Math.sin((d[i] / part.trim) * Math.PI) * part.trim * 0.55; }
        else if (part.trim && d[i] < part.trim + 2.5) { R *= 0.35; G *= 0.35; B *= 0.35; }
        const X = flip ? W - 1 - (x + x0) : x + x0;
        if (part.fn) { const q = part.fn(X, y + y0, d[i], ht, [R, G, B], m); if (q) { ht = q.h ?? ht; m = q.m ?? m; if (q.c) [R, G, B] = q.c; } }
        ht += base;
        col[j * 4] = col[j * 4] * (1 - a) + R * a; col[j * 4 + 1] = col[j * 4 + 1] * (1 - a) + G * a; col[j * 4 + 2] = col[j * 4 + 2] * (1 - a) + B * a;
        col[j * 4 + 3] = col[j * 4 + 3] * (1 - a) + a; hgt[j] = hgt[j] * (1 - a) + ht * a; met[j] = met[j] * (1 - a) + m * a;
      }
    }
  }
  if (detail) detail(hgt, col, met, W, H);
  { const q = blur(blur(hgt, W, H, 1), W, H, 1); hgt.set(q); }
  const cov = new Uint8Array(W * H), inv = new Uint8Array(W * H);
  let top = 1;
  for (let i = 0; i < W * H; i++) { cov[i] = col[i * 4 + 3] > 0.5 ? 1 : 0; inv[i] = 1 - cov[i]; top = Math.max(top, hgt[i]); }
  const din = distance(cov, W, H), dout = distance(inv, W, H);
  // 高さをぼかした値との差で、谷を暗く落とす(環境遮蔽の近似)
  const bl = blur(blur(hgt, W, H, 9), W, H, 9);
  const color = new Uint8Array(W * H * 4), normal = new Uint8Array(W * H * 4), sdf = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const j = y * W + x, k = ((H - 1 - y) * W + x) * 4; // GL は下の行から並べる
    const a = Math.min(1, col[j * 4 + 3]);
    const ao = Math.max(0.25, Math.min(1, 1 + (hgt[j] - bl[j]) * 0.045));
    for (let q = 0; q < 3; q++) color[k + q] = Math.min(255, col[j * 4 + q] * ao);
    color[k + 3] = a * 255;
    const xm = x > 0 ? j - 1 : j, xp = x < W - 1 ? j + 1 : j, ym = y > 0 ? j - W : j, yp = y < H - 1 ? j + W : j;
    let nx = (hgt[xm] - hgt[xp]) * 0.5, ny = (hgt[yp] - hgt[ym]) * 0.5;
    const l = Math.hypot(nx, ny, 1); nx /= l; ny /= l;
    normal[k] = nx * 127.5 + 127.5; normal[k + 1] = ny * 127.5 + 127.5; normal[k + 2] = Math.max(0, Math.min(255, (hgt[j] / top) * 255)); normal[k + 3] = met[j] * 255;
    const s = cov[j] ? din[j] : -dout[j];
    sdf[k] = Math.max(0, Math.min(255, 127.5 + s * 1.0)); // 1画素 = 1段階
    sdf[k + 1] = Math.max(0, Math.min(255, 127.5 + s * 0.25));
    sdf[k + 3] = 255;
  }
  return { W, H, color, normal, sdf, hgt, top };
}
function blur(a, W, H, r) {
  const t = new Float32Array(W * H), b = new Float32Array(W * H), n = 2 * r + 1;
  for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * W + Math.max(0, x)]; for (let x = 0; x < W; x++) { t[y * W + x] = s / n; s += a[y * W + Math.min(W - 1, x + r + 1)] - a[y * W + Math.max(0, x - r)]; } }
  for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.max(0, y) * W + x]; for (let y = 0; y < H; y++) { b[y * W + x] = s / n; s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x]; } }
  return b;
}
