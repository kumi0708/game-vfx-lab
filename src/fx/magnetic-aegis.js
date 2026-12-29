// 磁気嵐の盾: 装甲板を1枚ずつ膨張させてアトラスに並べ、板ごとの2Dバネで弾ませる。
import { inflate } from '../inflate.js';
import { Bolts } from '../bolt.js';

// 右半分の板だけを定義する(P座標)。mirror で左右に複製
const PLATES = [
  { p: [[0, .60], [.21, .54], [.185, .30], [0, .20], [-.185, .30], [-.21, .54]], k: 1.0 },
  { m: 1, p: [[.235, .535], [.56, .60], [.60, .36], [.44, .24], [.21, .285]] },
  { m: 1, p: [[.605, .335], [.585, .05], [.52, -.05], [.40, .03], [.455, .215]] },
  { m: 1, p: [[.565, -.08], [.42, -.38], [.235, -.235], [.36, -.09], [.40, -.005], [.505, -.075]] },
  { m: 1, p: [[.40, -.405], [.02, -.75], [.02, -.44], [.215, -.26]] },
  { m: 1, p: [[.60, .625], [.88, .78], [.745, .30], [.625, .02], [.64, .34]], wing: 1 },
];
const S = 256, COLS = 4, ROWS = 3;
function build(g) {
  const list = [];
  for (const pl of PLATES) for (const s of pl.m ? [1, -1] : [1]) list.push({ pts: pl.p.map(([x, y]) => [x * s, y]), wing: pl.wing });
  const W = S * COLS, H = S * ROWS, C = new Uint8Array(W * H * 4), Nn = new Uint8Array(W * H * 4);
  const out = list.map((l, i) => {
    const xs = l.pts.map((q) => q[0]), ys = l.pts.map((q) => q[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, half = Math.max(Math.max(...xs) - cx, Math.max(...ys) - cy) * 1.06;
    const px = l.pts.map(([x, y]) => [((x - cx) / half * 0.5 + 0.5) * S, (0.5 - (y - cy) / half * 0.5) * S, 0]);
    const r = inflate(S, S, [{ color: l.wing ? '#7e8ca0' : '#66738a', trimColor: '#c4d3e6', r: 20, z: 0.75, trim: 7, k: 0, pts: px, fn: (x, y, d, h) => {
      // 溝を一段彫り、内側に橙の表示灯を並べる
      const gx = x / S, gy = y / S;
      let ht = h - (d > 17 && d < 21 ? 7 : 0) + (d > 21 ? 3 : 0);
      if (d > 24 && !l.wing) { const u = (gx * 9 + gy * 3) % 1; if (u < 0.1) ht -= 4; }
      const lamp = !l.wing && d > 27 && Math.abs(gy - 0.5) < 0.05 && Math.abs(((gx * 14) % 1) - 0.5) < 0.3 && Math.abs(gx - 0.5) < 0.14;
      return lamp ? { h: ht - 3, c: [255, 120, 10], m: 0 } : { h: ht };
    } }]);
    const ox = (i % COLS) * S, oy = Math.floor(i / COLS) * S;
    for (let y = 0; y < S; y++) { C.set(r.color.subarray(y * S * 4, (y + 1) * S * 4), ((y + oy) * W + ox) * 4); Nn.set(r.normal.subarray(y * S * 4, (y + 1) * S * 4), ((y + oy) * W + ox) * 4); }
    return { cx, cy, half, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, i };
  });
  return { plates: out, col: g.texture(C, { w: W, h: H }), nrm: g.texture(Nn, { w: W, h: H }) };
}
const PV = `layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;out vec2 t;out vec2 wp;flat out vec2 an;
void main(){vec2 q=corner(gl_VertexID);float i=a1.x;t=(vec2(mod(i,4.),floor(i/4.))+q*.5+.5)/vec2(${COLS}.,${ROWS}.);an=vec2(a1.y,a1.z);wp=a0.xy+rot(a1.y)*q*a0.z;gl_Position=clip(wp);}`;
const PF = `in vec2 t;in vec2 wp;flat in vec2 an;uniform sampler2D uC,uN;uniform vec4 uHit;uniform float uPow;
void main(){vec4 c=texture(uC,t);if(c.a<.01)discard;vec4 n=texture(uN,t);vec2 q=rot(an.x)*(n.xy*2.-1.);vec3 N=vec3(q,sqrt(max(0.,1.-dot(q,q))));
if(uView==1){o=vec4((N*.5+.5)*c.a,c.a);return;}
vec3 al=c.rgb*c.rgb/max(c.a*c.a,.01);
// 梳いたチタンの筋
al*=.75+.45*vn(vec2(wp.x*8.,wp.y*190.));
vec3 L=normalize(vec3(-.45,.7,.55));float df=sat(dot(N,L)),sp=pow(sat(dot(N,normalize(L+vec3(0,0,1)))),42.);vec3 R=reflect(vec3(0,0,-1),N);
float lamp=1.-n.a;
vec3 col=al*(.10+df*.85)+al*(smoothstep(.1,.6,R.y)*.9+.3*smoothstep(.08,0.,abs(R.y+.15)))*vec3(.8,.95,1.15)+vec3(.8,.95,1.1)*sp*.5;
// 奥の核と着弾点からの照り返し
vec2 d0=-wp;col+=vec3(.05,.75,.85)*sat(dot(N.xy,normalize(d0+1e-3))+.15)*exp(-length(d0)*2.1)*.9*uPow;
vec2 d1=uHit.xy-wp;col+=vec3(.5,1.1,1.3)*(sat(dot(N,normalize(vec3(d1,.12)))))*exp(-length(d1)*4.5)*uHit.w*3.2;
col+=vec3(.1,.8,.9)*pow(1.-N.z,2.5)*.5*uPow;
col=mix(col,vec3(1.6,.55,.08)*(.6+.4*sin(uTime*4.+wp.x*9.)),lamp*step(.3,c.r));
o=vec4(col*c.a,c.a);}`;
const EN = `in vec2 uv;uniform vec4 uHits[4];uniform float uPow;
float sh(vec2 p){p.x=abs(p.x);// 盾の外形(凸の折れ線5本の最大値)
 float d=dot(p-vec2(0,.58),normalize(vec2(-.03,1.)));d=max(d,dot(p-vec2(.60,.4),normalize(vec2(1.,-.06))));d=max(d,dot(p-vec2(.57,-.08),normalize(vec2(1.,-.5))));d=max(d,dot(p-vec2(.41,-.39),normalize(vec2(1.,-1.02))));return d;}
vec3 hex(vec2 p){const vec2 s=vec2(1.,1.7320508);vec2 a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;vec2 k=abs(g);return vec3(.5-max(dot(k,s*.5),k.x),p-g);}
void main(){vec2 p=toP(uv);float d=sh(p);float in_=smoothstep(.02,-.01,d);vec3 hx=hex(p*13.);
float rip=0.;for(int i=0;i<4;i++){float r=distance(p,uHits[i].xy);float a=uHits[i].z;rip+=exp(-pow((r-a*1.25)*9.,2.))*exp(-a*2.3)*uHits[i].w;}
if(uView==2){o=vec4(vec3(hx.x)*in_+vec3(.1,.8,1.)*rip,1);return;}
float r=length(p);vec3 c=vec3(0);
float n=fbm(p*4.+vec2(uTime*.4,-uTime*.3));
c+=vec3(.004,.05,.075)*in_*(.2+n*1.3)*uPow;
c+=vec3(.08,.7,.8)*smoothstep(.07,.0,hx.x)*in_*(.05+.6*rip+.35*exp(-r*4.))*uPow;
c+=vec3(.05,.5,.6)*step(.72,h21(hx.yz+floor(uTime*3.)))*in_*(.035+rip*.4)*uPow;
c+=vec3(.12,.9,1.)*exp(-abs(d)*60.)*.45*uPow+vec3(.03,.5,.6)*exp(-max(d,0.)*7.)*.16*uPow;
// 核
float pu=.85+.15*sin(uTime*5.);c+=(vec3(.7,1.2,1.25)*exp(-r*r*190.)*1.8+vec3(.08,.75,.85)*exp(-r*9.5)*.5)*pu*uPow;
float an=atan(p.y,p.x);c+=vec3(.2,.95,1.)*(smoothstep(.006,0.,abs(r-.155))+smoothstep(.012,0.,abs(r-.19))*step(.45,fract(an/TAU*24.+uTime*.12)))*.75*uPow;
c+=vec3(.3,1.,1.1)*exp(-abs(p.y)*130.)*exp(-abs(p.x)*4.)*.45*uPow;
c+=vec3(.2,.95,1.1)*rip*.42*(in_*.8+.2);
// 足元の投影円
vec2 f=(p-vec2(0,-.86))*vec2(1.,3.8);float fr=length(f);float fa=atan(f.y,f.x);
c+=vec3(.04,.55,.62)*(smoothstep(.01,0.,abs(fr-.62))+.6*smoothstep(.008,0.,abs(fr-.56))+.5*smoothstep(.03,0.,abs(fr-.59))*step(.5,fract(fa/TAU*60.+uTime*.2))+.35*smoothstep(.62,.0,fr)*(.4+n))*step(p.y,-.5)*uPow*.6;
o=vec4(c,in_*.8);}`;
const SPEAR = `in vec2 uv;uniform vec4 uSp;uniform vec4 uHit;void main(){vec2 p=toP(uv);vec3 c=vec3(0);
if(uSp.w>0.){vec2 a=uHit.xy,b=uSp.xy;vec2 d=normalize(a-b);float L=distance(a,b);float k=uSp.z*L;vec2 q=p-b;float x=dot(q,d),y=dot(q,vec2(-d.y,d.x));
 float tail=smoothstep(k-.9,k,x)*step(x,k);float w=.012*smoothstep(k,k-.12,x)+.0015;c+=vec3(1.3,.85,.4)*tail*exp(-abs(y)/w)*2.2+vec3(1.,.4,.1)*tail*exp(-abs(y)*30.)*.35;}
vec2 h=p-uHit.xy;float r=length(h),f=uHit.w;float an=atan(h.y,h.x);
float ray=pow(vn(vec2(an*5.,uHit.z*3.+7.)),4.)*3.;c+=(vec3(1.,1.2,1.25)*exp(-r*r*420./(f+.05))*3.+vec3(.3,1.,1.1)*exp(-r*9.)*(.5+ray)*1.1)*f;
c+=vec3(1.,1.1,1.2)*exp(-abs(h.y)*140.)*exp(-abs(h.x)*3.5)*f*1.4;
o=vec4(c,0);}`;
const DV = `layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;out vec2 q;out vec4 c;void main(){q=corner(gl_VertexID);vec2 d=a0.zw;float l=length(d)+1e-4;d/=l;gl_Position=clip(a0.xy+d*q.x*(.004+l*.022)+vec2(-d.y,d.x)*q.y*.0036);c=vec4(mix(vec3(.4,1.2,1.4),vec3(1.7,.8,.25),a1.y),a1.x);}`;
const DF = `in vec2 q;in vec4 c;void main(){o=vec4(c.rgb*c.a*smoothstep(1.,.2,abs(q.x))*smoothstep(1.,0.,abs(q.y))*1.8,0);}`;

export default {
  id: 'magnetic-aegis', accent: '#4fe3ea', views: 2,
  params: { power: [0, 1.5, 1], kick: [0.2, 2.5, 1], spring: [10, 90, 34], bolts: [0, 1.5, 1] },
  create(g) {
    const A = g.memo('plates', () => build(g)), pl = g.program(PF, PV), en = g.program(EN), sp = g.program(SPEAR), dp = g.program(DF, DV);
    const buf = g.buffer(2, 16), bolts = new Bolts(g), db = g.buffer(2, 500), sparks = [];
    let s = 0, next = 0.5, n = 0, spear = null, seq = 0; const hits = Array.from({ length: 4 }, () => [0, 0, 9, 0]);
    const rnd = (k) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };
    const fire = (x, y, big) => { const a = rnd(++n) * 1.6 - 0.8 + (rnd(n + 50) < 0.5 ? 0 : Math.PI); spear = { x, y, bx: x + Math.cos(a) * 2.4, by: y + Math.sin(a) * 1.4 + 0.3, t: 0, big }; };
    const impact = (h) => {
      hits[seq++ % 4] = [h.x, h.y, 0, h.big ? 1.5 : 1];
      for (const q of A.plates) { // 着弾点から遠ざかる向きへ撃力を与える
        const dx = q.cx - h.x, dy = q.cy - h.y, l = Math.hypot(dx, dy) + 0.08, k = (h.big ? 2.7 : 1.1) * Math.exp(-l * (h.big ? 0.7 : 2.4));
        const ox = h.big ? q.cx / (Math.hypot(q.cx, q.cy) + 0.05) : dx / l, oy = h.big ? q.cy / (Math.hypot(q.cx, q.cy) + 0.05) : dy / l;
        q.vx += ox * k * 1.5; q.vy += oy * k * 1.5; q.va += (rnd(q.i + n * 3) - 0.5) * k * (h.big ? 13 : 7);
      }
      for (let i = 0; i < (h.big ? 170 : 70); i++) { const a = rnd(i * 3 + n) * 6.283, v = (0.3 + 2.2 * rnd(i + n * 7) ** 2) * (h.big ? 1.3 : 1); if (sparks.length > 480) sparks.shift(); sparks.push({ x: h.x, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 0.3, l: 1, d: 0.8 + rnd(i * 5 + n) * 1.6, k: rnd(i * 9) < 0.35 ? 1 : 0 }); }
    };
    return {
      frame({ dt, p, v, view, actor }) {
        s += dt; next -= dt;
        if (p.clicked) { const l = Math.max(1, Math.hypot(p.x, p.y) / 0.55); fire(p.x / l, p.y / l, n % 3 === 2); next = 2.4; }
        else if (next <= 0) { fire((rnd(n + 20) - 0.5) * 0.8, rnd(n + 30) * 0.7 - 0.25, n % 3 === 1); next = n % 3 === 2 ? 2.7 : 1.5; }
        if (spear) { spear.t += dt * 6.5; if (spear.t >= 1) { impact(spear); spear = null; } }
        for (const h of hits) h[2] += dt;
        A.plates.forEach((q, i) => {
          const k = v.spring, c = 2 * Math.sqrt(k) * 0.2; // 減衰比 0.2
          q.vx += (-k * q.x - c * q.vx) * dt; q.vy += (-k * q.y - c * q.vy) * dt; q.va += (-k * 1.1 * q.a - c * q.va) * dt;
          q.x += q.vx * dt * v.kick; q.y += q.vy * dt * v.kick; q.a += q.va * dt * v.kick;
          const br = 1 + Math.sin(s * 1.3 + q.cx * 2) * 0.008;
          buf.data.set([q.cx * br + q.x, q.cy * br + q.y + Math.sin(s * 1.1) * 0.012, q.half, 0, q.i, q.a, 0, 0], i * 8);
        });
        const h = hits[(seq + 3) % 4], f = Math.exp(-h[2] * 6) * h[3], uHit = spear ? [spear.x, spear.y, n, f] : [h[0], h[1], n, f];
        const u = { uPow: v.power, uHits: hits.flat(), uHit };
        g.draw(en, u, actor);
        if (view === 2) return { stage: {} };
        g.draw(pl, { ...u, uC: A.col, uN: A.nrm, uHit: [h[0], h[1], 0, f] }, actor, { verts: 6, count: A.plates.length, buf, blend: 'over' });
        if (view) return { stage: {} };
        bolts.begin();
        if (v.bolts > 0) {
          const tk = Math.floor(s * 11);
          for (let i = 0; i < 11; i++) { // 核から板へ、板から板へ
            const q = A.plates[Math.floor(rnd(tk + i * 7) * A.plates.length)], w = A.plates[Math.floor(rnd(tk * 3 + i * 5) * A.plates.length)];
            const en1 = Math.exp(-h[2] * 1.6); if (rnd(tk * 5 + i) > 0.3 + en1 * 0.7) continue;
            const from = i % 3 ? [0, 0] : [w.cx + w.x, w.cy + w.y], out = 1 + en1 * 0.45 * rnd(i + tk);
            bolts.add(from[0], from[1], (q.cx + q.x) * out, (q.cy + q.y) * out, { seed: tk * 31 + i, width: 0.0036, bright: v.bolts * (0.45 + en1 * 0.8), jag: 0.16, branch: 0.7 });
          }
          if (f > 0.05) for (let i = 0; i < 7; i++) { const a = rnd(i + n * 9 + tk) * 6.283, L = 0.35 + 0.5 * rnd(i * 3 + tk); bolts.add(h[0], h[1], h[0] + Math.cos(a) * L, h[1] + Math.sin(a) * L, { seed: tk * 7 + i, width: 0.0045, bright: Math.min(1.6, f * 1.8) * v.bolts, branch: 1, jag: 0.18 }); }
        }
        bolts.draw(actor, [0.75, 1.2, 1.25], [0.05, 0.7, 0.95]);
        g.draw(sp, { ...u, uSp: spear ? [spear.bx, spear.by, spear.t, 1] : [0, 0, 0, 0] }, actor, { blend: 'add' });
        let c = 0;
        for (let i = sparks.length - 1; i >= 0; i--) { const k = sparks[i]; k.l -= dt * k.d; if (k.l <= 0) { sparks.splice(i, 1); continue; } k.vy -= dt * 1.5; k.vx *= 1 - dt * 1.4; k.vy *= 1 - dt * 1.4; k.x += k.vx * dt; k.y += k.vy * dt; if (k.y < -0.84) { k.y = -0.84; k.vy *= -0.4; } db.data.set([k.x, k.y, k.vx, k.vy, k.l, k.k, 0, 0], c++ * 8); }
        if (c) g.draw(dp, {}, actor, { verts: 6, count: c, buf: db, blend: 'add' });
        const G = v.power * 0.75 + f;
        return { stage: { floor: -0.86, reflect: 0.45, glow: [0.05 * G, 0.75 * G, 0.85 * G], glowPos: [0, 0] }, post: { bloom: 0.5, threshold: 0.75, ca: 0.005 + f * 0.018, flash: Math.max(0, f - 0.8) * 0.12, shake: [Math.sin(s * 90) * f * 0.006, Math.cos(s * 79) * f * 0.006] } };
      },
    };
  },
};
