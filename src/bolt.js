// 稲妻: 線分の中点を法線方向へずらす処理を繰り返し、途中から枝を生やす。
// 折れ線の1区間 = 1枚の2D四角形。シェーダーは線分までの距離だけで芯とにじみを描く。
import { rng } from './util.js';

const VS = `layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;out vec2 q;flat out vec4 s;flat out vec4 k;
void main(){vec2 a=a0.xy,b=a0.zw;float R=a1.x*9.;vec2 d=b-a;float l=length(d);vec2 t=l>0.?d/l:vec2(1,0),n=vec2(-t.y,t.x);
vec2 c=corner(gl_VertexID);vec2 p=(a+b)*.5+t*c.x*(l*.5+R)+n*c.y*R;q=p;s=a0;k=a1;gl_Position=clip(p);}`;
const FS = `in vec2 q;flat in vec4 s;flat in vec4 k;uniform vec3 uCore,uHalo;
void main(){float d=sdSeg(q,s.xy,s.zw)/k.x;
vec3 c=uCore*smoothstep(1.,.35,d)*2.1+uHalo*(exp(-d*.85)*.34*smoothstep(9.,5.,d));o=vec4(c*k.y,0.);}`;

export class Bolts {
  constructor(g, max = 2400) { this.g = g; this.max = max; this.buf = g.buffer(2, max); this.p = g.program(FS, VS); this.n = 0; }
  begin() { this.n = 0; }
  seg(ax, ay, bx, by, w, b) {
    if (this.n >= this.max) return;
    this.buf.data.set([ax, ay, bx, by, w, b, 0, 0], this.n++ * 8);
  }
  add(ax, ay, bx, by, { seed = 1, width = 0.006, bright = 1, jag = 0.16, branch = 0.35, depth = 0, grow = 1 } = {}) {
    const R = rng(seed);
    let pts = [[ax, ay], [bx, by]];
    let amp = Math.hypot(bx - ax, by - ay) * jag;
    const it = depth ? 4 : 6;
    for (let i = 0; i < it; i++) {
      const nx = [pts[0]];
      for (let j = 1; j < pts.length; j++) {
        const a = pts[j - 1], b = pts[j], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, o = (R() - 0.5) * 2 * amp;
        nx.push([(a[0] + b[0]) / 2 - (dy / l) * o, (a[1] + b[1]) / 2 + (dx / l) * o], b);
      }
      pts = nx; amp *= 0.52;
    }
    const n = Math.max(1, Math.floor((pts.length - 1) * grow));
    for (let i = 0; i < n; i++) {
      const u = i / (pts.length - 1);
      const w = width * (1 - (depth ? 0.75 : 0.35) * u);
      this.seg(...pts[i], ...pts[i + 1], w, bright * (depth ? 1 - 0.6 * u : 1));
      if (depth < 2 && R() < branch / 7) {
        const a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) + (R() < 0.5 ? -1 : 1) * (0.4 + R() * 0.7);
        const L = Math.hypot(bx - ax, by - ay) * (0.15 + R() * 0.3);
        this.add(...pts[i], pts[i][0] + Math.cos(a) * L, pts[i][1] + Math.sin(a) * L, { seed: seed * 7.3 + i, width: width * 0.55, bright: bright * 0.7, jag: 0.2, branch, depth: depth + 1 });
      }
    }
  }
  draw(target, core, halo) { if (this.n) this.g.draw(this.p, { uCore: core, uHalo: halo }, target, { verts: 6, count: this.n, buf: this.buf, blend: 'add' }); }
}
