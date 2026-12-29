// 次元を裂く雷撃: 細長いレンズ形の距離場を「窓」にして、奥に別の宇宙を描く。縁には中点変位の稲妻を這わせる。
import { Bolts } from '../bolt.js';
import { smooth } from '../util.js';

const FS = `in vec2 uv;uniform vec2 uPos,uDir;uniform float uOpen,uFlash,uLen,uWid,uLine;
void main(){vec2 p=toP(uv)-uPos;vec2 q=vec2(dot(p,uDir),dot(p,vec2(-uDir.y,uDir.x)));
float s=q.x/uLen;float w=uWid*pow(max(0.,1.-s*s),1.25)*uOpen;
// 切り口のぎざぎざ: 長さ方向だけに細かいノイズ
float j=(ridge(vec2(q.x*4.2+3.,sign(q.y)*4.+uTime*.35))-.5)*.085*smoothstep(1.,.6,abs(s))*uOpen+(vn(vec2(q.x*30.,sign(q.y)*9.))-.5)*.016*uOpen;
float d=w+j*step(.001,w)-abs(q.y);
if(uView==1){o=vec4(d>0.?vec3(.9,.6,1.)*(.4+.6*fract(d*22.)):vec3(.12,.16,.3)*(.5+.5*fract(-d*22.)),1);return;}
float in_=smoothstep(0.,.006,d)*step(.002,w);
vec3 c=vec3(0);
if(in_>0.){ // 窓の奥。層ごとに動く量を変えて距離感を出す
 vec2 off=uPtr*.12;vec2 k=p-off*.3;
 float n=fbm(k*2.3+vec2(uTime*.05,1.)+fbm(k*3.)*1.1),m=fbm(k*4.5-uTime*.04+n*1.5);
 c=mix(vec3(.012,.004,.05),vec3(.30,.03,.62),smoothstep(.42,.86,n));c+=vec3(.95,.18,.95)*pow(m,4.)*2.6*smoothstep(.45,.85,n);c+=vec3(.08,.16,.85)*pow(1.-n,3.)*1.5;
 for(int i=0;i<3;i++){float z=float(i);c+=mix(vec3(1),vec3(.7,.75,1.4),h11(z+3.))*stars((p-off*(.2+.3*z))*(9.+7.*(2.-z)),.45)*(.5+.45*z);}
 // 環のある惑星: 円と、潰した円環の前後を描き分ける
 vec2 b=p-vec2(.02,.0)-off*.55;float R=.105;float r=length(b);vec2 rb=rot(-.35)*b;float rr=length(rb*vec2(1.,3.6));
 float ring=smoothstep(.155,.165,rr)*smoothstep(.275,.262,rr)*(.55+.45*sin(rr*230.));bool back=rb.y>0.;
 vec3 rc=mix(vec3(1.,.55,1.2),vec3(.55,.45,1.4),smoothstep(.16,.27,rr))*1.25;
 if(back)c=mix(c,rc,ring*.85);
 float sh=sat(dot(normalize(vec3(b,sqrt(max(0.,R*R-r*r)))),normalize(vec3(-.6,.7,.25))));
 vec3 pl=vec3(.012,.004,.03)+vec3(.45,.16,.9)*pow(sh,1.6)*(.7+.6*fbm3(rb*vec2(8.,42.)));pl+=vec3(1.,.55,1.4)*pow(sat(r/R),9.)*sat(.25+sh)*1.1;
 c=mix(c,pl,smoothstep(R,R-.004,r));c+=vec3(.6,.2,1.1)*exp(-max(r-R,0.)*26.)*.35*step(R,r);
 if(!back)c=mix(c,rc,ring*.9);
 c*=.30+.45*smoothstep(0.,.13,d);c+=vec3(.6,.12,1.2)*exp(-d*30.)*.4;}
if(uView==2){o=vec4(c*in_,1);return;}
float live=smoothstep(0.,.06,uOpen)*smoothstep(1.06,.9,abs(s));
float ed=abs(d);
vec3 e=vec3(1.,.82,1.25)*exp(-ed*230.)*1.8+vec3(.6,.14,1.3)*exp(-ed*34.)*.5+vec3(.35,.08,.95)*exp(-max(-d,0.)*8.)*.14*step(d,0.);
e*=live*(.75+.5*vn(vec2(q.x*7.,uTime*7.)));
// 開く前の一閃
float ln=exp(-abs(q.y)*170.)*3.+exp(-abs(q.y)*26.)*.35;float tip=smoothstep(1.1,.0,abs(s));
e+=vec3(.9,.72,1.3)*ln*uLine*tip;
e+=vec3(.6,.35,1.2)*exp(-length(p*vec2(1.,1.4))*2.6)*uFlash*.6;
o=vec4(c*in_+e,in_);}`;
const DV = `out vec2 q;out vec4 c;uniform vec2 uPos,uDir;uniform float uAge,uLen,uOpen;
void main(){float id=float(gl_InstanceID);vec4 r=h14(id+11.);float t=max(uAge-.1,0.);float L=t/(.7+2.6*r.y);
vec2 n=vec2(-uDir.y,uDir.x);float s=(r.x*2.-1.);vec2 v=n*(r.z<.5?-1.:1.)*(.25+1.1*r.w)*(1.-s*s)+uDir*s*.5;
vec2 pos=uPos+uDir*s*uLen*.95+v*(1.-exp(-t*1.6))*.75+vec2(0,-.12*t*t*r.y)+curl(vec2(id,t)*.7)*.05*t;
q=corner(gl_VertexID);float z=.003+.008*r.w*r.w;c=vec4(mix(vec3(.75,.35,1.5),vec3(1.,.9,1.3),r.y),smoothstep(1.,.3,L)*step(.001,t)*2.5*(.6+.4*sin(t*20.+id)));gl_Position=clip(pos+rot(t*3.+id)*q*z);}`;
const DF = `in vec2 q;in vec4 c;void main(){float d=abs(q.x)+abs(q.y);o=vec4(c.rgb*c.a*(smoothstep(.55,.35,d)+.35*smoothstep(1.,0.,length(q))),0.);}`;

export default {
  id: 'rift-strike', accent: '#c07bff', views: 2,
  params: { width: [0.05, 0.4, 0.24], length: [0.5, 1.4, 1.12], bolts: [0, 1.5, 1], hold: [0.5, 6, 2.8] },
  create(g) {
    const main = g.program(FS), dust = g.program(DF, DV), bolts = new Bolts(g);
    let s = 0, pos = [0, 0.05], dir = [Math.cos(0.42), Math.sin(0.42)], start = null, n = 0;
    return {
      frame({ dt, p, v, actor }) {
        s += dt;
        // ドラッグの始点と終点で斬る向きを決める
        if (p.down && !start) start = [p.x, p.y];
        if (!p.down && start) {
          const dx = p.x - start[0], dy = p.y - start[1], l = Math.hypot(dx, dy);
          if (l > 0.12) { dir = [dx / l, dy / l]; if (dir[0] < 0) dir = [-dir[0], -dir[1]]; pos = [(p.x + start[0]) / 2, (p.y + start[1]) / 2]; } else pos = [p.x * 0.8, p.y * 0.8];
          start = null; s = 0; n++;
        }
        if (p.clicked && s > 0.05) { s = 0; n++; }
        const close = 0.7 + v.hold;
        if (s > close + 1.7) { s = 0; n++; pos = [0, 0.05]; const a = [0.42, -0.35, 0.75, 0.2][n % 4]; dir = [Math.cos(a), Math.sin(a)]; }
        const o0 = smooth(0.14, 0.55, s), over = 1 + 0.18 * Math.exp(-(s - 0.4) * 5) * Math.sin((s - 0.4) * 22) * (s > 0.4 ? 1 : 0);
        const open = o0 * over * (1 - smooth(close, close + 0.35, s));
        const flash = Math.exp(-s * 6) + (s > close + 0.3 ? Math.exp(-(s - close - 0.3) * 9) * 0.6 : 0);
        const line = Math.exp(-s * 7) * 1.4 + (s > close + 0.28 ? Math.exp(-(s - close - 0.28) * 8) : 0);
        g.draw(main, { uPos: pos, uDir: dir, uOpen: open, uFlash: flash, uLen: v.length, uWid: v.width, uLine: line }, actor, {});
        const k = v.bolts * (s < close + 0.3 ? 1 : 0);
        bolts.begin();
        if (k > 0) {
          const L = v.length, nx = -dir[1], ny = dir[0], tick = Math.floor(s * 14);
          const P = (u, w) => [pos[0] + dir[0] * u * L + nx * w, pos[1] + dir[1] * u * L + ny * w];
          const W = (u) => v.width * Math.pow(Math.max(0, 1 - u * u), 1.25) * open;
          for (const side of [-1, 1]) { bolts.add(...P(-0.98, 0), ...P(0, side * W(0) * 1.02), { seed: tick * 3 + side + 9, width: 0.0045, bright: 0.8 * k, jag: 0.05, branch: 0.5 }); bolts.add(...P(0, side * W(0) * 1.02), ...P(0.98, 0), { seed: tick * 5 + side + 77, width: 0.0045, bright: 0.8 * k, jag: 0.05, branch: 0.5 }); }
          for (let i = 0; i < 9; i++) {
            const T = Math.floor(s * 7 + i * 0.37), r = Math.abs(Math.sin(T * 91.7 + i * 47.3) * 43758.5) % 1, r2 = Math.abs(Math.sin(T * 13.1 + i * 7.7) * 24634.6) % 1;
            if (r2 > 0.62 && s > 0.5) continue;
            const u = r * 1.7 - 0.85, side = i % 2 ? 1 : -1, len = (0.16 + 0.34 * r2) * (1 + flash);
            const a = P(u, side * W(u)), b = P(u + (r2 - 0.3) * 0.35, side * (W(u) + len));
            const age = (s * 7 + i * 0.37) % 1;
            bolts.add(...a, ...b, { seed: T * 17 + i, width: 0.0052, bright: k * (1.25 - age) * 1.1, branch: 1.1, jag: 0.17 });
          }
          if (s < 0.3) bolts.add(...P(-1.5, 0), ...P(1.5, 0), { seed: n + 5, width: 0.013, bright: 2 * (1 - s / 0.3), jag: 0.03, branch: 1.2 });
        }
        bolts.draw(actor, [1.0, 0.85, 1.25], [0.55, 0.13, 1.25]);
        g.draw(dust, { uPos: pos, uDir: dir, uAge: s, uLen: v.length, uOpen: open }, actor, { verts: 6, count: 260, blend: 'add' });
        const q = open * 0.9 + flash * 2;
        return { stage: { reflect: 0.45, glow: [0.7 * q, 0.22 * q, 1.4 * q], glowPos: [pos[0], pos[1]] }, post: { bloom: 0.5, threshold: 0.75, ca: 0.006 + flash * 0.05, flash: flash > 0.6 ? (flash - 0.6) * 0.45 : 0, shake: [Math.sin(s * 95) * flash * 0.008, Math.cos(s * 83) * flash * 0.008] } };
      },
    };
  },
};
