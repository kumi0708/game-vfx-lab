// 雪に残る足跡: 雪面は「へこみの深さ」を書き込んだ1枚の画像。傾きから法線を作り、日向と青い影を塗り分ける。
import { Runner, SPRITE_VS } from '../art/runner.js';
import { pine, fence, lantern } from '../art/scenery.js';

const SIM = `in vec2 uv;uniform sampler2D uPrev;uniform float uDt,uFill,uDeep;uniform vec4 uA,uB,uFoot;
void main(){vec2 p=toP(uv);vec4 a=texture(uPrev,uv);a.rg*=exp(-uDt*uFill);
// 体が押し分けた溝: 移動した線分までの距離で掘り、両脇に盛り上げる
vec2 k=vec2(1.,1.55);float n=(fbm3(p*26.)-.5)*.022;float d=sdSeg(p*k,uA.xy*k,uA.zw*k)+n;float on=uB.x;
float dig=smoothstep(.062,.012,d)*.5*uDeep;float rim=smoothstep(.050,.072,d)*smoothstep(.118,.078,d)*.40*uDeep*(.5+vn(p*40.));
a.g=max(a.g,rim*on);a.r=max(a.r,dig*on);a.g*=1.-smoothstep(.066,.03,d)*on;
if(uFoot.z>0.){vec2 q=(p-uFoot.xy)*k;float f=length(q*vec2(1.,1.35)+n*.4);a.r=max(a.r,smoothstep(.036,.018,f)*1.0*uDeep);}
o=a;}`;
const GND = `in vec2 uv;uniform sampler2D uSnow,uShadow;uniform float uDusk;uniform vec4 uLamp;
float drift(vec2 p){return fbm3(p*vec2(.9,1.8)+4.)*.40+fbm3(p*vec2(3.,6.))*.016;}
float H(vec2 p){vec4 s=texture(uSnow,toUV(p));return drift(p)-s.r*.105+s.g*.085;}
void main(){vec2 p=toP(uv);float e=.0035;float h=H(p);vec2 g=vec2(H(p+vec2(e,0))-H(p-vec2(e,0)),H(p+vec2(0,e))-H(p-vec2(0,e)))/(2.*e);
vec4 s=texture(uSnow,uv);
if(uView==1){o=vec4(vec3(.5)+vec3(-s.r,0.,s.g)*.5+vec3(0,(s.g-s.r)*.2,0),1);return;}
vec3 N=normalize(vec3(-g*1.05,1.));if(uView==2){o=vec4(pow(N*.5+.5,vec3(2.2)),1);return;}
vec3 L=normalize(mix(vec3(-.72,.42,.52),vec3(-.85,.25,.34),uDusk));float df=dot(N,L);
// 溝の中の自己影: 光の方向へ数歩たどって高さを比べる
float sh=1.;for(int i=1;i<=8;i++){float t=float(i)*.0095;float hh=H(p+L.xy*t);sh=min(sh,sat(1.-(hh-h-t*.52)*26.));}
float ts=texture(uShadow,uv).r;float lit=smoothstep(.12,.75,df)*sh*(1.-ts*.86);
vec3 sun=mix(vec3(1.05,1.0,.92),vec3(1.15,.62,.38),uDusk),sky=mix(vec3(.30,.44,.80),vec3(.13,.15,.42),uDusk);
vec3 c=sky*(.55+.5*N.z)*(1.-.35*s.r)+sun*lit*.78;
c+=vec3(.12,.32,.62)*s.r*(1.-lit)*.35;// 雪の内部で散る青い光
c+=sun*smoothstep(.55,.0,abs(df-.32))*.10*(1.-ts);
// きらめき: 粒ごとの向きがちょうど合ったときだけ光る
vec2 cell=floor(p*230.);vec2 rn=h22(cell);float gl=pow(sat(1.-abs(fract(rn.x+dot(p,vec2(.7,.4))*.5+uTime*.035)-.5)*2.),60.)*step(.80,rn.y);c+=sun*gl*2.4*(lit+.12);
vec2 ld=(uLamp.xy-p)*vec2(1.,1.6);float ll=length(ld);c+=vec3(1.4,.62,.16)*exp(-ll*4.6)*(.25+uDusk*1.6)*sat(dot(N,normalize(vec3(ld,.22)))*.8+.35);
c=mix(c,mix(vec3(.80,.88,1.),vec3(.62,.42,.55),uDusk),smoothstep(.45,1.1,p.y)*.55);
o=vec4(c,1);}`;
const SP = `in vec2 t;in vec2 wp;uniform sampler2D uTex;uniform vec3 uTint;uniform float uSh,uGlow,uSink;void main(){vec4 c=texture(uTex,t);c*=smoothstep(uSink,uSink+.035,t.y);if(uSh>0.){o=vec4(uSh*c.a*smoothstep(1.,.3,t.y),0,0,c.a);return;}vec3 k=c.rgb/max(c.a,.01);k*=k;vec3 r=k*uTint;r+=k*uGlow*step(1.25,k.r+k.g*.6-k.b*.35)*vec3(1.6,1.1,.6);o=vec4(r*c.a,c.a);}`;
const FV = `out vec2 q;out vec4 c;uniform vec2 uHalf;uniform float uFall;void main(){float id=float(gl_InstanceID);vec4 r=h14(id+3.);float z=r.w*r.w;float v=(.10+.42*z)*(1.+.4*r.y);float L=fract(uTime*v*.5+r.x);
vec2 p=vec2(mix(-uHalf.x-.2,uHalf.x+.2,fract(r.z+uTime*(.02+.05*z)))+sin(uTime*(.7+r.y)+id)*.05,mix(uHalf.y+.1,-uHalf.y-.1,L));q=corner(gl_VertexID);float s=.003+.016*z*z;c=vec4(vec3(1.),(.85-.5*z)*step(r.y,uFall));gl_Position=clip(p+q*s);}`;
const FF = `in vec2 q;in vec4 c;void main(){float a=smoothstep(1.,.15,length(q))*c.a;o=vec4(c.rgb*a,a);}`;
const PV = `layout(location=0) in vec4 a0;out vec2 q;out float a;void main(){q=corner(gl_VertexID);a=a0.w;gl_Position=clip(a0.xy+q*a0.z);}`;
const PF = `in vec2 q;in float a;uniform float uDusk;void main(){float d=length(q)+(vn(q*3.+a*4.)-.5)*.6;float k=smoothstep(.9,.1,d)*a;o=vec4(mix(vec3(.95,.98,1.05),vec3(.85,.62,.62),uDusk)*k,k);}`;

export default {
  id: 'snow-trail', accent: '#a9c8ff', views: 2,
  params: { depth: [0.2, 1.6, 1], fill: [0, 0.6, 0.05], dusk: [0, 1, 0.25], fall: [0, 1, 0.6] },
  create(g, env) {
    const sim = g.program(SIM), gnd = g.program(GND), sp = g.program(SP, SPRITE_VS), fl = g.program(FF, FV), pf = g.program(PF, PV);
    const [P, F, Lt] = g.memo('snow', () => [[g.texture(pine(2), { mip: true }), g.texture(pine(5), { mip: true })], g.texture(fence(), { mip: true }), g.texture(lantern(), { mip: true })]);
    const snow = g.pair(env.W, env.H), shadow = g.target(env.W / 2, env.H / 2), R = new Runner(g), pb = g.buffer(1, 90), puff = [];
    const k = Math.max(1, env.half[0] / 1.6);
    // [絵, x, y(接地), 半幅, 高さ]
    const props = [[P[0], -1.42 * k, 0.42, 0.34, 1.05], [P[1], -0.95 * k, 0.6, 0.26, 0.8], [P[1], 1.38 * k, 0.5, 0.33, 1.0], [P[0], 0.92 * k, 0.66, 0.22, 0.7], [P[0], 0.35 * k, 0.76, 0.2, 0.62], [P[1], -0.35 * k, 0.8, 0.19, 0.58], [F, 0.95 * k, 0.1, 0.5, 0.29], [Lt, -0.98 * k, 0.04, 0.13, 0.44], [P[0], -1.5 * k, -0.86, 0.42, 1.25], [P[1], 1.62 * k, -0.98, 0.4, 1.2]];
    const lamp = [-0.98 * k, 0.2, 0, 0];
    R.x = -0.7; R.y = -0.5;
    return {
      frame({ t, dt, p, v, view, scene }) {
        const use = p.inside && p.idle < 2.5, a = t * 0.5 + 0.2;
        const tx = use ? p.x : Math.sin(a) * 0.95, ty = use ? Math.min(0.3, Math.max(-0.95, p.y - 0.1)) : -0.38 + Math.sin(a * 2) * 0.34;
        const ox = R.x, oy = R.y; R.move(dt, tx, ty, 0.62); R.paint(dt, t);
        const z = 0.44 - R.y * 0.1, st = R.steps[0];
        const uf = st ? [st[0] + R.face * 0.045, st[1] + st[2] * 0.012, 1, 0] : [0, 0, 0, 0];
        g.draw(sim, { uPrev: snow.a, uDt: dt, uFill: v.fill, uDeep: v.depth, uA: [ox, oy, R.x, R.y], uB: [R.sp > 0.04 ? 1 : 0, 0, 0, 0], uFoot: uf }, snow.b); snow.swap();
        if (st) for (let i = 0; i < 9; i++) { if (puff.length > 85) puff.shift(); puff.push({ x: st[0], y: st[1] + 0.01, vx: -R.vx * 0.3 + (Math.sin(i * 7.7 + t * 9) * 0.22), vy: 0.12 + 0.2 * Math.abs(Math.sin(i * 3.1 + t)), l: 1 }); }
        // 影: 同じ絵を横に倒して(せん断)描くだけ
        g.clear(shadow); const half = { uRes: [shadow.w, shadow.h], uScale: env.scale / 2 }, sq = 0.3 + 0.12 * v.dusk, sx = 2.3 + 1.2 * v.dusk;
        for (const q of props) g.draw(sp, { ...half, uTex: q[0], uBox: [q[1], q[2], q[3], q[4]], uFlip: 1, uShear: -sx, uSquash: -sq, uSh: 1, uSink: -1, uGlow: 0, uTint: [0, 0, 0] }, shadow, { verts: 6, blend: 'over' });
        g.draw(sp, { ...half, uTex: R.tex, uBox: [R.x, R.y, z * 0.5, z], uFlip: R.face, uShear: -sx, uSquash: -sq, uSh: 1, uSink: 0.06, uGlow: 0, uTint: [0, 0, 0] }, shadow, { verts: 6, blend: 'over' });
        g.draw(gnd, { uSnow: snow.a, uShadow: shadow, uDusk: v.dusk, uLamp: lamp }, scene);
        if (view) return {};
        const d = v.dusk, tint = [1.02 - 0.12 * d, 1.0 - 0.42 * d, 1.02 - 0.35 * d], spr = props.map((q) => ({ y: q[2], f: () => g.draw(sp, { uTex: q[0], uBox: [q[1], q[2] - 0.015, q[3], q[4]], uFlip: 1, uShear: 0, uSquash: 1, uSh: 0, uSink: 0, uGlow: q[0] === Lt ? 0.7 + 1.8 * d : 0, uTint: tint }, scene, { verts: 6, blend: 'over' }) }));
        spr.push({ y: R.y, f: () => {
          g.draw(sp, { uTex: R.tex, uBox: [R.x, R.y - z * 0.13, z * 0.5, z], uFlip: R.face, uShear: 0, uSquash: 1, uSh: 0, uSink: 0.125, uGlow: 0, uTint: tint.map((q) => q * 1.35) }, scene, { verts: 6, blend: 'over' });
          let n = 0; for (let i = puff.length - 1; i >= 0; i--) { const q = puff[i]; q.l -= dt * 1.7; if (q.l <= 0) { puff.splice(i, 1); continue; } q.vy -= dt * 0.5; q.x += q.vx * dt; q.y += q.vy * dt; pb.data.set([q.x, q.y, 0.014 + 0.045 * (1 - q.l), q.l * q.l * 0.5], n++ * 4); }
          if (n) g.draw(pf, { uDusk: d }, scene, { verts: 6, count: n, buf: pb, blend: 'over' });
        } });
        spr.sort((x, y) => y.y - x.y).forEach((q) => q.f());
        g.draw(fl, { uHalf: env.half, uFall: v.fall }, scene, { verts: 6, count: 420, blend: 'over' });
        return { post: { bloom: 0.35, threshold: 1.15, exposure: 0.74, ca: 0.002, grade: 0.7 } };
      },
      dispose() { g.free(snow); g.free(shadow); },
    };
  },
};
