// 走る旅人。2Dの骨(腿・脛・腕)を毎フレーム Canvas に描き、マフラーは鎖の物理で揺らす。
import { mkCanvas } from '../inflate.js';

export class Runner {
  constructor(g) {
    this.g = g; this.S = 256; this.cv = mkCanvas(256, 256); this.c = this.cv.getContext('2d');
    this.tex = g.texture(this.cv); this.ph = 0; this.face = 1; this.run = 0; this.lean = 0;
    this.scarf = Array.from({ length: 11 }, (_, i) => ({ x: 118 - i * 9, y: 96, px: 118 - i * 9, py: 96 }));
    this.x = 0; this.y = -0.4; this.vx = 0; this.vy = 0; this.steps = [];
  }
  // 目標へ加速しながら走る。足が着いた瞬間は steps に積む
  move(dt, tx, ty, speed) {
    const dx = tx - this.x, dy = (ty - this.y) * 1.6, l = Math.hypot(dx, dy), want = Math.min(speed, l * 3);
    const k = 1 - Math.exp(-dt * 5);
    this.vx += ((l > 0.03 ? (dx / l) * want : 0) - this.vx) * k; this.vy += ((l > 0.03 ? (dy / l) * want * 0.62 : 0) - this.vy) * k;
    this.x += this.vx * dt; this.y += this.vy * dt;
    const sp = Math.hypot(this.vx, this.vy * 1.6);
    if (Math.abs(this.vx) > 0.04) this.face = this.vx > 0 ? 1 : -1;
    this.run += (Math.min(1, sp / 0.45) - this.run) * k;
    const old = this.ph; this.ph += dt * (3 + sp * 15) * Math.min(1, this.run * 3 + 0.02);
    this.steps.length = 0;
    if (Math.floor(old / Math.PI - 0.6) !== Math.floor(this.ph / Math.PI - 0.6) && this.run > 0.15) this.steps.push([this.x, this.y, Math.floor(this.ph / Math.PI - 0.6) % 2 ? 1 : -1]);
    this.sp = sp;
  }
  paint(dt, t) {
    const { c, ph, run } = this, B = 232;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 256, 256); c.lineCap = c.lineJoin = 'round';
    const bob = -Math.abs(Math.cos(ph)) * 7 * run + Math.sin(t * 2) * 1.2 * (1 - run), lean = 0.26 * run;
    const hx = 122, hy = B - 74 + bob, sx = hx + Math.sin(lean) * 58, sy = hy - Math.cos(lean) * 58;
    const limb = (pts, w, a, b) => { // 暗い地 + 上面の明るい線で丸みを出す
      for (const [off, col, k] of [[0, a, 1], [-0.16, b, 0.45]]) { for (let i = 0; i < pts.length - 1; i++) { c.strokeStyle = col; c.lineWidth = (w - i * w * 0.14) * k; c.beginPath(); c.moveTo(pts[i][0] + w * off, pts[i][1] + w * off); c.lineTo(pts[i + 1][0] + w * off, pts[i + 1][1] + w * off); c.stroke(); } }
    };
    const leg = (q, a, b) => {
      const th = 0.95 * Math.sin(q) * run + 0.06 * (1 - run), fl = (0.22 + 1.35 * Math.max(0, Math.cos(q))) * run, L = 38;
      const k = [hx + Math.sin(th) * L, hy + Math.cos(th) * L], s = th - fl, f = [k[0] + Math.sin(s) * L, Math.min(B - 4, k[1] + Math.cos(s) * L)];
      limb([[hx, hy], k], 19, a, b); limb([k, f], 16, '#2b1c17', '#5b3d2e');
      c.save(); c.translate(...f); c.rotate(Math.max(-0.9, Math.min(0.7, -s * 0.8))); c.fillStyle = '#2b1c17'; c.beginPath(); c.ellipse(6, 1, 13, 6.5, 0, 0, 7); c.fill(); c.fillStyle = '#6b4a38'; c.beginPath(); c.ellipse(6, -1.5, 9, 3, 0, 0, 7); c.fill(); c.restore();
    };
    const arm = (q, a, b) => { const th = -0.95 * Math.sin(q) * run + 0.1, L = 25, k = [sx + Math.sin(th) * L, sy + 8 + Math.cos(th) * L], s = th + 0.35 + 1.0 * run; limb([[sx, sy + 8], k, [k[0] + Math.sin(s) * L, k[1] + Math.cos(s) * L]], 14, a, b); };
    // マフラー: 位置ベースの鎖
    const S = this.scarf, wind = -(520 * run + 130);
    S[0].x = sx - 6; S[0].y = sy + 4;
    for (let i = 1; i < S.length; i++) { const p = S[i], vx = (p.x - p.px) * 0.9, vy = (p.y - p.py) * 0.9; p.px = p.x; p.py = p.y; p.x += vx + (wind + Math.sin(t * 9 + i * 0.8) * 160) * dt * dt * 4; p.y += vy + (240 + Math.sin(t * 7 + i * 0.9) * 700 * (0.3 + run)) * dt * dt; }
    for (let it = 0; it < 6; it++) for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, k = (l - 8.5) / l; b.x -= dx * k; b.y -= dy * k; }
    const scarf = (w, col) => { for (let i = 1; i < S.length; i++) { c.strokeStyle = col; c.lineWidth = w * (0.75 + 0.5 * Math.sin((i / S.length) * 3.1)); c.beginPath(); c.moveTo(S[i - 1].x, S[i - 1].y); c.lineTo(S[i].x, S[i].y); c.stroke(); } };
    arm(ph + Math.PI, '#1b2748', '#33467a'); leg(ph + Math.PI, '#222a40', '#3b4666');
    // 外套
    const fl = 1 + run, w1 = Math.sin(t * 8) * 4 * fl, w2 = Math.sin(t * 8 + 1.4) * 5 * fl;
    const cloak = (o) => { c.beginPath(); c.moveTo(sx + 12, sy - 4); c.quadraticCurveTo(sx + 22, sy + 30, hx + 20 + o, hy + 12); c.quadraticCurveTo(hx, hy + 26, hx - 22 - run * 26, hy + 26 - run * 8 + w1); c.quadraticCurveTo(hx - 34 - run * 34, hy + 6 + w2, sx - 34 - run * 14, sy + 26 + w1 * 0.4); c.quadraticCurveTo(sx - 26, sy, sx - 6, sy - 10); c.closePath(); };
    leg(ph, '#2d3753', '#4d5b82');
    let G = c.createLinearGradient(sx - 40, sy, hx + 24, hy + 20); G.addColorStop(0, '#5b7fd0'); G.addColorStop(0.45, '#2f4a94'); G.addColorStop(1, '#1a2856'); cloak(0); c.fillStyle = G; c.fill();
    c.save(); cloak(0); c.clip(); c.strokeStyle = 'rgba(160,195,255,.28)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sx - 4 + i * 5, sy + 4); c.quadraticCurveTo(sx - 8 + i * 4, sy + 36, hx - 34 - run * 26 + i * 15, hy + 26 + w1); c.stroke(); } c.strokeStyle = '#e0b765'; c.lineWidth = 5; c.beginPath(); c.moveTo(hx + 20, hy + 12); c.quadraticCurveTo(hx, hy + 26, hx - 22 - run * 26, hy + 26 - run * 8 + w1); c.stroke(); c.restore();
    c.strokeStyle = '#4a2f22'; c.lineWidth = 6; c.beginPath(); c.moveTo(hx - 13, hy - 8); c.lineTo(hx + 17, hy - 4); c.stroke();
    arm(ph, '#27396d', '#5472bd');
    // 頭とフード
    const qx = sx + 9 + run * 4, qy = sy - 24;
    c.fillStyle = '#f0c9a4'; c.beginPath(); c.ellipse(qx + 6, qy + 2, 14, 16, 0, 0, 7); c.fill();
    c.fillStyle = '#1a1420'; c.beginPath(); c.ellipse(qx + 13, qy + 2, 2.2, 3.4, 0, 0, 7); c.fill();
    G = c.createLinearGradient(qx - 24, qy - 22, qx + 12, qy + 16); G.addColorStop(0, '#7296e2'); G.addColorStop(0.5, '#34509d'); G.addColorStop(1, '#1b2a5a');
    c.fillStyle = G; c.beginPath(); c.moveTo(qx + 13, qy - 17); c.bezierCurveTo(qx + 2, qy - 32, qx - 24, qy - 24, qx - 34 - run * 5, qy - 6); c.bezierCurveTo(qx - 24, qy + 2, qx - 22, qy + 18, qx - 6, qy + 24); c.bezierCurveTo(qx + 6, qy + 18, qx - 4, qy - 4, qx + 13, qy - 17); c.fill();
    c.strokeStyle = '#e0b765'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(qx + 13, qy - 17); c.bezierCurveTo(qx - 4, qy - 4, qx + 6, qy + 18, qx - 6, qy + 24); c.stroke();
    scarf(15, '#8f1226'); scarf(9, '#d92b41');
    c.strokeStyle = '#b81c35'; c.lineWidth = 13; c.beginPath(); c.moveTo(sx - 9, sy - 1); c.quadraticCurveTo(sx + 4, sy + 7, sx + 15, sy - 1); c.stroke(); c.strokeStyle = '#ee5163'; c.lineWidth = 4; c.beginPath(); c.moveTo(sx - 9, sy - 3); c.quadraticCurveTo(sx + 4, sy + 4, sx + 14, sy - 4); c.stroke();
    this.g.upload(this.tex, this.cv);
  }
}
// 1枚の絵を2D平面に置く共通シェーダー。せん断を掛ければ地面に伸びる影にもなる
export const SPRITE_VS = `out vec2 t;out vec2 wp;uniform vec4 uBox;uniform float uFlip,uShear,uSquash;
void main(){vec2 q=corner(gl_VertexID);t=q*.5+.5;t.x=uFlip<0.?1.-t.x:t.x;vec2 l=vec2(q.x*uBox.z,(q.y*.5+.5)*uBox.w*uSquash);l.x+=l.y*uShear;wp=uBox.xy+l;gl_Position=clip(wp);}`;
