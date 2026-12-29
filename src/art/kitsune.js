// ホロカードの絵柄「月下の狐面」。面は膨張処理、九つの尾は毛の筆跡、枠は金の線画として別々に作る。
import { inflate, mkCanvas, curve } from '../inflate.js';
import { rng } from '../util.js';

const W0 = '#f3ece2', RED = '#b3131f', GOLD = '#dca544', INK = '#0b0710';
const flat = (x, y, d, h) => ({ h: h, m: 0 });
const mask = [
  { mirror: 1, color: W0, r: 34, trim: 7, trimColor: GOLD, metal: 0, pts: [[438, 268], [486, 150], [604, 26, 0], [642, 178], [600, 344], [520, 330]].map((p) => p), fn: (x, y, d, h, c, m) => ({ h, m: d < 7 ? 1 : 0 }) },
  { mirror: 1, color: RED, r: 26, z: -0.7, metal: 0, pts: [[492, 262], [524, 170], [590, 82, 0], [604, 190], [578, 300], [530, 300]], base: 30 },
  { color: W0, r: 120, z: 0.62, trim: 8, trimColor: GOLD, metal: 0, pts: [[384, 214], [470, 226], [556, 282], [590, 372], [556, 470], [486, 548], [434, 636], [384, 672], [334, 636], [282, 548], [212, 470], [178, 372], [212, 282], [298, 226]], base: 12, fn: (x, y, d, h) => ({ h, m: d < 8 ? 1 : 0 }) },
  { color: W0, r: 64, z: 0.75, metal: 0, pts: [[384, 392], [424, 452], [444, 552], [416, 628], [384, 650], [352, 628], [324, 552], [344, 452]], base: 66 },
  { mirror: 1, color: RED, r: 10, z: 0.4, metal: 0, pts: [[424, 424], [462, 352], [520, 316], [580, 306, 0], [562, 372], [512, 428], [456, 452]], base: 84 },
  { mirror: 1, color: INK, r: 14, z: -1, metal: 0, pts: [[436, 418], [474, 366], [554, 330, 0], [534, 382], [484, 420]], base: 80 },
  { mirror: 1, color: '#ffc23a', r: 12, z: 0.8, metal: 0.05, pts: [[474, 402], [492, 368], [518, 360], [512, 390], [492, 410]], base: 70 },
  { mirror: 1, color: INK, r: 5, metal: 0, pts: [[495, 404], [500, 382], [506, 366, 0], [507, 388], [500, 406]], base: 84 },
  { color: RED, r: 9, z: 0.5, metal: 0, pts: [[384, 232, 0], [404, 286], [398, 338], [384, 372, 0], [370, 338], [364, 286]], base: 84 },
  { mirror: 1, color: RED, r: 8, z: 0.5, metal: 0, pts: [[408, 330, 0], [430, 280], [470, 252, 0], [452, 296], [420, 334]], base: 84 },
  { mirror: 1, color: GOLD, r: 7, metal: 1, k: 0.8, pts: [[414, 246, 0], [450, 236], [498, 248, 0], [454, 246]], base: 88 },
  ...[[466, 478, 574, 420], [456, 512, 552, 478], [448, 546, 516, 532]].map(([a, b, c, d]) => ({ mirror: 1, color: RED, r: 7, z: 0.5, metal: 0, pts: [[a, b], [(a + c) / 2, (b + d) / 2 - 10], [c, d, 0], [(a + c) / 2 + 4, (b + d) / 2 + 9]], base: 78 })),
  { color: INK, r: 16, z: 0.8, metal: 0.25, pts: [[384, 568], [410, 574], [404, 600], [384, 614], [364, 600], [358, 574]], base: 112 },
  { mirror: 1, color: '#7c0d18', r: 5, z: -1, metal: 0, pts: [[386, 632], [412, 628], [440, 598, 0], [418, 638], [386, 644]], base: 96 },
  { mirror: 1, color: RED, r: 9, metal: 0, pts: [[596, 352], [612, 352], [620, 470], [616, 560], [602, 560], [602, 470]], base: 10, fn: (x, y, d, h) => ({ h: h + Math.sin((y + x) * 0.5) * 3, m: 0 }) },
  { mirror: 1, color: GOLD, r: 24, pts: [[609, 540], [634, 562], [632, 592], [609, 606], [586, 592], [584, 562]], base: 14, fn: (x, y, d, h) => ({ h: h - (Math.abs(y - 578) < 3 ? 9 : 0) }) },
  { mirror: 1, color: RED, r: 8, metal: 0, pts: [[600, 604], [618, 604], [628, 712, 0], [609, 700], [590, 712, 0]], base: 8, fn: (x, y, d, h) => ({ h: h + Math.sin(x * 0.9) * 3, m: 0 }) },
];
function tails(W = 768, H = 1075) {
  const cv = mkCanvas(W, H), c = cv.getContext('2d'), R = rng(21); c.lineCap = 'round';
  const list = []; for (let i = 0; i < 9; i++) { const f = (i - 4) / 4; list.push({ f, a: f * 1.62, L: 470 + 60 * Math.cos(f * 2.2) }); }
  list.sort((a, b) => Math.abs(b.f) - Math.abs(a.f));
  for (const { f, a, L } of list) {
    const bx = W / 2 + f * 60, by = H * 0.80, s = f === 0 ? 0.001 : Math.sign(f);
    const at = (t, o) => { const an = a * (0.45 + 0.75 * t) - s * 1.25 * t * t * t, r = L * t; const w = 92 * Math.sin(Math.pow(t, 0.75) * Math.PI * 0.94 + 0.1); return [bx + Math.sin(an) * r + Math.cos(an) * o * w, by - Math.cos(an) * r * 1.12 + Math.sin(an) * o * w]; };
    for (let k = 0; k < 760; k++) {
      const o = (R() * 2 - 1), edge = Math.abs(o), t0 = R() * 0.8, t1 = Math.min(1, t0 + 0.12 + R() * 0.16), l = Math.max(0, 1 - edge * 0.55 - (o * s > 0 ? 0.12 : 0)) * (0.55 + 0.45 * R());
      const tip = Math.max(0, (t1 - 0.72) / 0.28), g = [255 * l * (1 - tip * 0.15), (232 - 10 * edge) * l * (1 - tip * 0.82), (222 + 20 * edge) * l * (1 - tip * 0.8)];
      c.strokeStyle = `rgba(${g.map((q) => q | 0).join()},.9)`; c.lineWidth = 2 + R() * 4.5 * (1 - tip * 0.5);
      const p0 = at(t0, o * (1 - t0 * 0.12)), pm = at((t0 + t1) / 2, o), p1 = at(t1, o * (1 - tip * 0.55)); c.beginPath(); c.moveTo(...p0); c.quadraticCurveTo(pm[0] * 2 - (p0[0] + p1[0]) / 2, pm[1] * 2 - (p0[1] + p1[1]) / 2, ...p1); c.stroke();
    }
  }
  return cv;
}
// 金の線画。白で描いておき、金属の輝きはシェーダーで付ける
function frame(W = 768, H = 1075) {
  const cv = mkCanvas(W, H), c = cv.getContext('2d'), R = rng(5); c.strokeStyle = c.fillStyle = '#fff'; c.lineJoin = 'round'; c.lineCap = 'round';
  const rr = (m, r, w) => { c.lineWidth = w; c.beginPath(); c.roundRect(m, m, W - 2 * m, H - 2 * m, r); c.stroke(); };
  rr(22, 34, 9); rr(38, 22, 2.5);
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { c.save(); c.translate(sx > 0 ? 38 : W - 38, sy > 0 ? 38 : H - 38); c.scale(sx, sy);
    c.lineWidth = 4; for (const k of [1, 0.72, 0.46]) { c.beginPath(); c.moveTo(0, 150 * k); c.bezierCurveTo(56 * k, 146 * k, 40 * k, 74 * k, 84 * k, 84 * k); c.bezierCurveTo(74 * k, 40 * k, 146 * k, 56 * k, 150 * k, 0); c.stroke(); }
    c.beginPath(); c.arc(30, 30, 9, 0, 7); c.fill(); c.restore(); }
  // 下の銘板
  c.lineWidth = 4; c.beginPath(); c.moveTo(150, H - 172); c.lineTo(W - 150, H - 172); c.lineTo(W - 112, H - 120); c.lineTo(W - 150, H - 68); c.lineTo(150, H - 68); c.lineTo(112, H - 120); c.closePath(); c.stroke();
  c.font = '800 66px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('月 下 妖 狐', W / 2, H - 126);
  c.font = '600 17px Georgia,serif'; c.fillText('G E K K A   Y O K O', W / 2, H - 84);
  for (let i = 0; i < 5; i++) { c.save(); c.translate(W / 2 + (i - 2) * 42, 74); c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 16, a = (k * Math.PI) / 5; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.fill(); c.restore(); }
  return cv;
}
// 裏面: 青海波と三つ巴
function back(W = 768, H = 1075) {
  const cv = mkCanvas(W, H), c = cv.getContext('2d'); c.strokeStyle = c.fillStyle = '#fff';
  c.save(); c.beginPath(); c.roundRect(44, 44, W - 88, H - 88, 20); c.clip(); c.globalAlpha = 0.45; c.lineWidth = 2.4;
  for (let y = -1; y < 34; y++) for (let x = -1; x < 12; x++) { const X = x * 80 + (y % 2 ? 40 : 0), Y = y * 34; c.save(); c.beginPath(); c.rect(X - 40, Y - 41, 80, 41); c.clip(); for (const r of [38, 28, 18, 8]) { c.beginPath(); c.arc(X, Y, r, Math.PI, 0); c.stroke(); } c.restore(); } c.restore();
  c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(W / 2, H / 2, 226, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
  c.lineWidth = 9; c.beginPath(); c.arc(W / 2, H / 2, 218, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H / 2, 200, 0, 7); c.stroke();
  for (let i = 0; i < 3; i++) { c.save(); c.translate(W / 2, H / 2); c.rotate((i * Math.PI * 2) / 3); c.beginPath(); c.arc(0, -88, 58, 0, 7); c.fill(); c.beginPath(); curve(c, [[-56, -100], [0, -150], [96, -140], [158, -50], [150, 40, 0], [118, -44], [52, -78]], 1); c.fill(); c.restore(); }
  c.lineWidth = 9; c.beginPath(); c.roundRect(22, 22, W - 44, H - 44, 34); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.roundRect(38, 38, W - 76, H - 76, 22); c.stroke();
  return cv;
}
export function kitsune(g) {
  const m = inflate(768, 768, mask), o = { w: 768, h: 768 }, t = { mip: true };
  return { col: g.texture(m.color, { ...o, mip: true }), nrm: g.texture(m.normal, { ...o, mip: true }), tails: g.texture(tails(), t), frame: g.texture(frame(), t), back: g.texture(back(), t) };
}
