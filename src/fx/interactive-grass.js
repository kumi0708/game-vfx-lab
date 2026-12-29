// 草原のインタラクション: 草1本 = 二次曲線で曲がる2Dの帯。奥から手前へ順に塗り重ねて前後を作る。
// 踏まれた向きは低解像度の「曲げマップ」に残り、時間とともに起き上がる。
import { Runner, SPRITE_VS } from '../art/runner.js';
import { tree } from '../art/scenery.js';

const YT = 0.16, YB = -1.12, S0 = 0.13;
const LAY = `const float YT=${YT},YB=${YB},S0=${S0};uniform vec2 uHalf;uniform float uWind,uTotal;uniform sampler2D uBend;
float gust(vec2 p){return fbm3(vec2(p.x*1.1-uTime*.75,p.y*2.6+uTime*.1));}
// 通し番号 → 奥行き。遠いほど密に並べる
float depthS(float u){return 1./(1./S0-u*(1./S0-1.));}
vec2 root(float u,float rx,float s){float x=(rx*2.-1.)*(uHalf.x+.15);float y=mix(YT,YB,(s-S0)/(1.-S0));y+=(.13*vn(vec2(x*1.05+4.,2.))+.03*sin(x*2.+1.)-.05)*(1.-s);return vec2(x,y);}`;
const SKY = `in vec2 uv;uniform vec2 uHalf;void main(){vec2 p=toP(uv);float y=p.y;
vec3 c=mix(vec3(1.05,.70,.42),vec3(.10,.34,.78),smoothstep(.0,.95,y+.02*p.x));vec2 sun=vec2(.75,.52);float sd=length(p-sun);c+=vec3(1.,.72,.4)*exp(-sd*2.6)*.55+vec3(1.2,1.,.75)*exp(-sd*sd*160.)*1.2;
vec2 q=vec2(p.x*.9-uTime*.012,p.y*2.3);float n=fbm(q*1.7+fbm(q*2.4)*.7);float d=smoothstep(.47,.74,n+.10*smoothstep(.2,.9,y));float li=fbm(q*1.7+vec2(.10,.14)+fbm(q*2.4)*.7);
vec3 cc=mix(vec3(.62,.62,.78),vec3(1.25,1.08,.92),smoothstep(-.10,.16,n-li+.05));c=mix(c,cc,d*.88);
for(int i=0;i<4;i++){float z=float(i);float h=.42-.085*z+(fbm(vec2(p.x*(1.1+z*.55)+z*9.,z))-.5)*(.42-.07*z)+(ridge(vec2(p.x*(3.+z)+z*4.,z))-.5)*.05;
 float m=smoothstep(h+.004,h-.004,y);vec3 k=mix(vec3(.42,.46,.70),vec3(.10,.27,.22),z/3.);float shade=fbm(vec2(p.x*9.+y*14.,y*8.+z*3.));k*=.8+.45*shade;k=mix(k,vec3(1.,.72,.50),(1.-z/3.)*.22+.22*smoothstep(h,h-.22,y));c=mix(c,k,m);}
float tl=.135+.045*fbm(vec2(p.x*13.,1.))+.05*smoothstep(.35,.7,vn(vec2(p.x*3.,4.)));c=mix(c,vec3(.09,.24,.13)*(.7+.9*fbm(p*vec2(38.,50.))),smoothstep(tl+.004,tl-.004,y));
c=mix(c,vec3(.10,.22,.05),smoothstep(.17,.05,y));o=vec4(c,1.);}`;
const GV = `${LAY}out vec3 c;out float ex;
void main(){float id=float(gl_InstanceID+uFirst);vec4 r=h14(id+1.);float u=id/uTotal;float s=depthS(u);vec2 b=root(u,r.x,s);
int row=gl_VertexID/2;float t=float(row)/5.;float sd=float(gl_VertexID%2)*2.-1.;
vec3 bt=texture(uBend,toUV(b)).xyz;float gs=gust(b);
float h=(.115+.19*r.y*(.6+.8*vn(b*3.)))*s*1.18;float w=.0052*s*(.7+.6*r.z)+.0006;
float sway=(gs-.38)*1.7*uWind+sin(uTime*(2.4+r.z*2.)+r.w*30.+b.x*5.)*.10*uWind+(r.w-.5)*.55;
vec2 push=bt.xy*2.3;float fl=sat(length(push));vec2 off=vec2(sway*(1.-fl*.7)+push.x,-fl*.62+push.y*.25);
vec2 pos=b+vec2(0,h*t*(1.-.18*abs(sway)))+off*h*t*t;vec2 tg=normalize(vec2(0,1)+off*2.*t);
pos+=vec2(tg.y,-tg.x)*sd*w*(1.-t*t);
float pt=vn(b*vec2(2.2,4.)+3.);vec3 dk=mix(vec3(.012,.055,.012),vec3(.03,.10,.03),1.-s),md=mix(vec3(.07,.27,.035),vec3(.16,.33,.03),pt),tp=mix(vec3(.30,.60,.07),vec3(.66,.68,.13),r.w*pt);
c=mix(dk,md,smoothstep(0.,.5,t));c=mix(c,tp,smoothstep(.4,1.,t)*(.55+.75*smoothstep(.36,.62,gs)));
c*=.72+.42*(sd*.5+.5)*(.5+r.z);c+=vec3(.55,.5,.10)*pow(t,3.)*smoothstep(.44,.66,gs)*.45;
c*=1.-.42*fl;float cs=smoothstep(.36,.66,fbm3(b*vec2(.8,2.2)+vec2(-uTime*.05,4.)));c*=mix(vec3(.42,.52,.62),vec3(1.12,1.04,.88),cs);c=mix(vec3(.40,.44,.20),c,smoothstep(S0-.10,.34,s));
if(uView==1)c=vec3(t,1.-s,.2);if(uView==2)c=vec3(.5+push*.5,.5);if(uView==3)c=vec3(gs*gs*2.);
ex=0.;gl_Position=clip(pos);}`;
const GF = `in vec3 c;in float ex;void main(){o=vec4(c,1.);}`;
const FV = `${LAY}out vec2 q;out vec3 k;flat out float ty;
void main(){float id=float(gl_InstanceID+uFirst);vec4 r=h14(id*1.3+77.);float u=id/uTotal;float s=depthS(u);vec2 b=root(u,r.x,s);float cl=smoothstep(.45,.62,vn(b*vec2(2.6,5.)+20.));
vec2 bt=texture(uBend,toUV(b)).xy*2.3;float gs=gust(b);float h=(.17+.09*r.y)*s;float sw=(gs-.38)*1.5*uWind+sin(uTime*2.+r.w*20.)*.08;float fl=sat(length(bt));
vec2 pos=b+vec2(0,h*(1.-.6*fl))+vec2(sw+bt.x,0.)*h;q=corner(gl_VertexID);float z=(.012+.008*r.z)*s*step(.02,cl)*step(.24,s+r.y*.12);gl_Position=clip(pos+rot(sw+r.w*6.)*q*z*vec2(1.,.82));
k=r.w<.45?vec3(1.05,1.02,.92):r.w<.75?vec3(1.1,.72,.12):r.w<.9?vec3(.95,.35,.48):vec3(.50,.45,1.05);k=mix(vec3(.7,.72,.5),k,smoothstep(.1,.4,s));ty=r.y;}`;
const FF = `in vec2 q;in vec3 k;flat in float ty;void main(){float r=length(q),a=atan(q.y,q.x);float pe=.62+.34*abs(cos(a*2.5+ty));if(r>pe)discard;vec3 c=k*(.62+.5*r);c=mix(vec3(1.1,.62,.08),c,smoothstep(.2,.28,r));o=vec4(c,1);}`;
const SIM = `in vec2 uv;uniform sampler2D uPrev;uniform float uDt,uRise,uRad;uniform vec4 uA,uB;
vec2 pu(vec2 p,vec4 k,float R){vec2 d=(p-k.xy)*vec2(1.,1.9);float l=length(d);float f=smoothstep(R,R*.25,l);return (d/(l+.01)*.75+k.zw*.55)*f;}
void main(){vec2 p=toP(uv);vec4 a=texture(uPrev,uv);a.xy*=exp(-uDt/uRise);vec2 n=pu(p,uA,uRad)+pu(p,uB,uRad*.8);float l=length(n);if(l>length(a.xy))a.xy=mix(a.xy,n,sat(uDt*18.));if(length(a.xy)>.9)a.xy=normalize(a.xy)*.9;o=a;}`;
const SP = `in vec2 t;in vec2 wp;uniform sampler2D uTex;uniform vec3 uTint;uniform float uSh;void main(){vec4 c=texture(uTex,t);if(uSh>0.){o=vec4(0,0,0,c.a*uSh);return;}vec3 k=c.rgb/max(c.a,.01);k*=k;o=vec4(k*uTint*c.a,c.a);}`;
const MO = `out vec2 q;out vec4 c;uniform vec2 uHalf;void main(){float id=float(gl_InstanceID);vec4 r=h14(id+9.);float L=fract(uTime*(.03+.05*r.y)+r.x);vec2 p=vec2(mix(-uHalf.x,uHalf.x,fract(r.z+L*.5)),-.95+r.w*1.35+sin(L*9.+id)*.07);p+=curl(p*2.+uTime*.1)*.05;q=corner(gl_VertexID);c=vec4(vec3(1.,.85,.5),sin(L*PI)*(.35+.65*r.y));gl_Position=clip(p+q*(.003+.007*r.y*r.y));}`;
const MF = `in vec2 q;in vec4 c;void main(){o=vec4(c.rgb*c.a*exp(-dot(q,q)*4.)*smoothstep(1.,.7,length(q)),0);}`;

export default {
  id: 'interactive-grass', accent: '#9fdc5c', views: 3,
  params: { blades: [4000, 42000, 30000], wind: [0, 2, 0.8], rise: [0.3, 6, 2.2], radius: [0.08, 0.4, 0.2] },
  create(g, env) {
    const sky = g.program(SKY), gp = g.program(GF, GV), fp = g.program(FF, FV), sim = g.program(SIM), sp = g.program(SP, SPRITE_VS), mp = g.program(MF, MO);
    const T = g.memo('trees', () => [g.texture(tree(3), { mip: true }), g.texture(tree(8), { mip: true })]), R = new Runner(g), bend = g.pair(384, 240);
    const uOf = (y) => { const s = Math.max(S0, Math.min(1, ((YT - y) / (YT - YB)) * (1 - S0) + S0)); return (1 / S0 - 1 / s) / (1 / S0 - 1); };
    const trees = [[-1.32, -0.06, 0.5, 1.12, 0], [1.42, 0.02, 0.4, 0.88, 1], [-0.62, 0.11, 0.13, 0.3, 1], [0.98, 0.12, 0.11, 0.25, 0], [0.5, 0.14, 0.075, 0.17, 1], [-0.25, 0.145, 0.06, 0.14, 0]];
    R.x = -0.9; R.y = -0.45;
    return {
      frame({ t, dt, p, v, view, scene }) {
        const use = p.inside && p.idle < 2.5, a = t * 0.42;
        const tx = use ? p.x : Math.sin(a * 1.0 - 0.9) * Math.min(1.15, env.half[0] * 0.75), ty = use ? Math.max(-0.95, Math.min(0.02, p.y - 0.12)) : -0.46 + Math.sin(a * 2.0) * 0.26;
        R.move(dt, tx, ty, 0.85); R.paint(dt, t);
        const s = S0 + ((YT - R.y) / (YT - YB)) * (1 - S0), z = 0.5 * s + 0.12;
        g.draw(sim, { uRes: [bend.a.w, bend.a.h], uScale: env.scale * (bend.a.w / env.W), uPrev: bend.a, uDt: dt, uRise: v.rise, uRad: v.radius * (0.35 + s), uA: [R.x, R.y - 0.01, R.vx, R.vy], uB: p.inside && p.down ? [p.x, p.y, 0, 0] : [9, 9, 0, 0] }, bend.b); bend.swap();
        const N = Math.round(v.blades), NF = Math.round(v.blades * 0.1), u = { uHalf: env.half, uWind: v.wind, uBend: bend.a };
        if (view) g.clear(scene, [0.01, 0.02, 0.04, 1]); else g.draw(sky, u, scene);
        const list = [...trees.map((q) => ({ y: q[1], f: () => g.draw(sp, { uTex: T[q[4]], uBox: [q[0] * Math.max(1, env.half[0] / 1.6), q[1] - 0.02, q[2], q[3]], uFlip: 1, uShear: Math.sin(t * 0.9 + q[0]) * 0.012 * v.wind, uSquash: 1, uTint: q[2] < 0.2 ? [0.85, 0.95, 0.9] : [0.9, 0.95, 0.75], uSh: 0 }, scene, { verts: 6, blend: 'over' }) })),
          { y: R.y, f: () => { const box = [R.x, R.y - z * 0.1, z * 0.5, z]; g.draw(sp, { uTex: R.tex, uBox: [R.x, R.y, z * 0.5, z], uFlip: R.face, uShear: -1.1, uSquash: 0.42, uTint: [1, 1, 1], uSh: 0.45 }, scene, { verts: 6, blend: 'over' }); g.draw(sp, { uTex: R.tex, uBox: box, uFlip: R.face, uShear: 0, uSquash: 1, uTint: [1.5, 1.35, 1.15], uSh: 0 }, scene, { verts: 6, blend: 'over' }); } }].sort((a, b) => b.y - a.y);
        let from = 0;
        const grass = (a0, b0) => { // 花も同じ奥行き順に挟むため、細い区間ごとに描く
          const k = Math.max(1, Math.ceil((b0 - a0) * 14));
          for (let i = 0; i < k; i++) { const q0 = a0 + ((b0 - a0) * i) / k, q1 = a0 + ((b0 - a0) * (i + 1)) / k, i0 = Math.floor(q0 * N), i1 = Math.floor(q1 * N), f0 = Math.floor(q0 * NF), f1 = Math.floor(q1 * NF); if (i1 > i0) g.draw(gp, { ...u, uTotal: N }, scene, { verts: 12, strip: true, count: i1 - i0, first: i0 }); if (f1 > f0 && !view) g.draw(fp, { ...u, uTotal: NF }, scene, { verts: 6, count: f1 - f0, first: f0 }); }
        };
        for (const q of list) { const k = uOf(q.y); if (k > from) { grass(from, k); from = k; } if (!view || view === 2) q.f(); }
        grass(from, 1);
        if (!view) g.draw(mp, u, scene, { verts: 6, count: 90, blend: 'add' });
        return { post: { bloom: 0.45, threshold: 0.95, exposure: 0.92, ca: 0.002, grade: 0.8 } };
      },
      dispose() { g.free(bend); },
    };
  },
};
