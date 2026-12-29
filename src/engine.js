// 1つの作品を動かすエンジン。画面サイズ・時間・ポインターを管理し、作品 → 舞台 → 仕上げ の順に描く。
import { GPU } from './gl.js';
import { Post } from './post.js';
import { Stage } from './stage.js';

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.g = new GPU(canvas);
    this.post = new Post(this.g);
    this.stage = new Stage(this.g);
    this.ptr = { x: 0, y: 0, px: 0, py: 0, down: false, clicked: false, inside: false, idle: 99 };
    this.t = 0; this.view = 0; this.values = {}; this.fx = null;
  }
  resize(w, h) {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    if (this.W === w && this.H === h) return;
    this.W = w; this.H = h;
    this.canvas.width = w; this.canvas.height = h;
    this.g.free(this.scene); this.g.free(this.actor);
    const keep = this.g.owned; this.g.owned = null; // 画面用のバッファは作品の持ち物にしない
    this.scene = this.g.target(w, h); this.actor = this.g.target(w, h);
    this.post.resize(w, h);
    this.g.owned = keep;
    // 横 3.2 × 縦 2 の範囲が必ず収まる倍率
    this.scale = Math.min(h / 2, w / 3.0);
    if (this.fx) this.load(this.def, this.values);
  }
  async loadId(id) { return this.load((await import(`./fx/${id}.js`)).default); }
  load(def, values) {
    if (this.fx && this.fx.dispose) this.fx.dispose();
    this.g.beginOwned();
    this.def = def;
    this.values = values || Object.fromEntries(Object.entries(def.params).map(([k, p]) => [k, p[2]]));
    this.t = 0;
    this.half = [this.W / this.scale / 2, this.H / this.scale / 2];
    this.g.globals = { uRes: [this.W, this.H], uScale: this.scale };
    this.fx = def.create(this.g, { W: this.W, H: this.H, scale: this.scale, half: this.half });
  }
  toP(cx, cy) { // CSS 座標 → P 座標
    const r = this.canvas.getBoundingClientRect();
    return [((cx - r.left) / r.width - 0.5) * 2 * this.half[0], (0.5 - (cy - r.top) / r.height) * 2 * this.half[1]];
  }
  step(dt) {
    if (!this.fx) return;
    this.t += dt;
    const { g, ptr } = this;
    ptr.idle += dt;
    g.globals = { uRes: [this.W, this.H], uScale: this.scale, uTime: this.t, uPtr: [ptr.x, ptr.y], uView: this.view };
    g.clear(this.actor);
    const f = { t: this.t, dt, p: ptr, v: this.values, view: this.view, actor: this.actor, scene: this.scene, half: this.half };
    const r = this.fx.frame(f) || {};
    const raw = this.view > 0 ? 1 : 0;
    if (r.stage && !raw) this.stage.draw(this.actor, this.scene, r.stage);
    // buffer は解説図の撮影用。後処理の途中のバッファをそのまま表示する
    const peek = { actor: this.actor, scene: this.scene }[this.buffer];
    if (this.buffer === 'bloom') { this.post.run(this.scene, r.post); this.post.run(this.post.last, { raw: 1 }); } else if (peek) this.post.run(peek, { raw: 1 });
    else this.post.run(r.stage && raw ? this.actor : this.scene, { ...r.post, raw });
    ptr.clicked = false; ptr.px = ptr.x; ptr.py = ptr.y;
  }
}
