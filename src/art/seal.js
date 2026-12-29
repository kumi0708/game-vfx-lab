// 魔法陣の線画。回転速度の違う3つの輪を RGB の各チャンネルに分けて1枚に収める。
import { mkCanvas } from '../inflate.js';
import { rng } from '../util.js';

export function sealCanvas(S = 1024) {
  const c = mkCanvas(S, S), x = c.getContext('2d'), R = rng(77);
  x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = 'lighter'; x.translate(S / 2, S / 2); x.scale(S / 1024, S / 1024); x.lineCap = 'round'; x.lineJoin = 'round';
  const ring = (r, w) => { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); };
  const at = (n, r, f, off = 0) => { for (let i = 0; i < n; i++) { x.save(); x.rotate((i + off) / n * Math.PI * 2); x.translate(0, -r); f(i); x.restore(); } };
  const glyph = (s, w = 4) => { // 3×4 の格子点を結ぶ架空のルーン
    x.lineWidth = w; x.beginPath(); x.moveTo(0, -s); x.lineTo(0, s);
    for (let i = 0; i < 3; i++) { const a = [(Math.floor(R() * 3) - 1) * s * 0.6, (Math.floor(R() * 4) / 3 * 2 - 1) * s], b = [(Math.floor(R() * 3) - 1) * s * 0.6, (Math.floor(R() * 4) / 3 * 2 - 1) * s]; x.moveTo(...a); x.lineTo(...b); }
    x.stroke();
  };
  const poly = (n, r, step, w, off = 0) => { x.lineWidth = w; x.beginPath(); for (let i = 0; i <= n; i++) { const a = ((i * step) / n + off) * Math.PI * 2; x.lineTo(Math.sin(a) * r, -Math.cos(a) * r); if (step > 1 && i && (i * step) % n === 0 && i < n) { const b = ((i * step + 1) / n + off) * Math.PI * 2; x.moveTo(Math.sin(b) * r, -Math.cos(b) * r); } } x.stroke(); };
  // R: 外輪
  x.strokeStyle = x.fillStyle = '#f00';
  ring(500, 7); ring(486, 2.5); ring(398, 5); ring(386, 2);
  at(28, 442, () => glyph(24, 5)); at(28, 442, () => { x.beginPath(); x.arc(0, 0, 3.5, 0, 7); x.fill(); }, 0.5);
  at(112, 479, (i) => { x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, i % 4 ? 8 : 16); x.stroke(); });
  at(8, 494, () => { x.beginPath(); x.moveTo(0, -14); x.lineTo(13, 6); x.lineTo(0, 22); x.lineTo(-13, 6); x.closePath(); x.fill(); });
  // G: 中輪
  x.strokeStyle = x.fillStyle = '#0f0';
  ring(368, 3); poly(7, 366, 2, 4.5); poly(7, 366, 3, 2.2); ring(236, 3); ring(226, 1.5);
  at(7, 366, () => { x.save(); x.fillStyle = '#000'; x.globalCompositeOperation = 'source-over'; x.restore(); ring(27, 4); ring(19, 1.5); glyph(11, 3); });
  at(7, 290, () => { ring(9, 2.5); }, 0.5); at(14, 254, () => glyph(10, 2.6));
  // B: 内輪
  x.strokeStyle = x.fillStyle = '#00f';
  ring(212, 5); ring(200, 1.8);
  at(12, 0, () => { x.lineWidth = 3; x.beginPath(); x.moveTo(0, -70); x.bezierCurveTo(52, -110, 52, -160, 0, -198); x.bezierCurveTo(-52, -160, -52, -110, 0, -70); x.stroke(); });
  at(12, 0, () => { x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, -88); x.bezierCurveTo(28, -115, 28, -145, 0, -176); x.bezierCurveTo(-28, -145, -28, -115, 0, -88); x.stroke(); });
  ring(66, 4); ring(56, 1.6); poly(6, 56, 2, 3); at(24, 66, (i) => { x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, i % 2 ? -8 : -18); x.stroke(); });
  return c;
}
