// 視差で輝くホロカード: 傾いたカードは「長方形 → 台形」の射影変換(3×3の2D行列)で描く。
// 絵は深さの違う平面を重ね、傾きに応じて層ごとにずらす。虹・ラメ・金箔は傾きを位相にした2Dの模様。
import { kitsune } from '../art/kitsune.js';
import { ease } from '../util.js';

const FS = `in vec2 uv;uniform sampler2D uCol,uNrm,uTails,uFrame,uBack;uniform vec3 uH0,uH1,uH2;uniform vec2 uTilt;uniform float uSide,uDepth,uFoil,uGlit,uSweep;
const vec2 HS=vec2(.5,.7);
vec3 gold(vec2 c,float n){float a=dot(c,vec2(1.1,.8))*2.2+dot(uTilt,vec2(1.7,1.2))+n*.35;float s=.5+.5*sin(a*3.1);float hi=pow(.5+.5*sin(a*3.1+.8),14.);return mix(vec3(.30,.14,.025),vec3(1.05,.62,.17),s)+vec3(1.1,.95,.6)*hi*1.1;}
vec3 holo(vec2 c,float k){float a=c.x*1.3+c.y*2.1+dot(uTilt,vec2(2.6,2.1))*1.5+k;return rainbow(a);}
// ラメ: 小片ごとに向きを持たせ、傾きと一致したものだけ光らせる
float glit(vec2 c,float s){vec4 v=voro(c*s,1.);vec2 r=h22(v.zw+3.)*2.-1.;float d=length(fract((r*1.6+uTilt*1.4)*.5+.5)-.5);return smoothstep(.13,.0,d)*smoothstep(.0,.12,v.x);}
vec3 front(vec2 c,out float fo){vec2 T=uTilt*uDepth;
// 層1: 朱い月と雲(最も奥)
vec2 b=c+T*.115;float r=length(b-vec2(0.,.17));vec3 k=mix(vec3(.05,.008,.03),vec3(.008,.008,.035),smoothstep(-.6,.6,b.y));
float mn=smoothstep(.372,.367,r);float cr=fbm(b*7.+2.);vec3 mc=mix(vec3(.95,.12,.05),vec3(.42,.015,.05),smoothstep(-.1,.4,-(b.y-.17)+.25*cr))*(.55+.75*cr);mc+=vec3(1.,.45,.15)*smoothstep(.30,.372,r)*.45;
k+=vec3(.9,.1,.05)*exp(-max(r-.367,0.)*7.)*.38;k=mix(k,mc,mn);
k+=vec3(1.,.9,.8)*stars(b*17.,.35)*(1.-mn)*.8;
fo=(1.-mn)*.62+mn*.10;
// 層2: 金雲
vec2 q=c+T*.072;float cl=fbm(q*vec2(2.1,6.5)+vec2(uTime*.03,3.));float cm=smoothstep(.50,.56,cl+.16*smoothstep(.1,-.5,q.y)-.08*smoothstep(.0,.4,q.y));float ln=smoothstep(.045,.0,abs(cl+.16*smoothstep(.1,-.5,q.y)-.08*smoothstep(.0,.4,q.y)-.555));
k=mix(k,mix(vec3(.10,.012,.045),vec3(.24,.03,.07),smoothstep(.5,.8,cl)),cm*.9);k=mix(k,gold(q,cl*4.),ln*.8);fo=mix(fo,.35,cm);
// 層3: 九尾
vec2 t=c+T*.040;vec4 tl=texture(uTails,t/(2.*HS)+.5);vec4 sd=texture(uTails,(t+vec2(-.02,.03))/(2.*HS)+.5,3.);k*=1.-sd.a*.6;vec3 tc=tl.rgb/max(tl.a,.01);tc*=tc;tc*=mix(vec3(1.),vec3(1.1,.78,.68),smoothstep(.2,-.5,t.y));k=mix(k,tc*1.25,tl.a);fo=mix(fo,.13,tl.a);
// 層4: 狐面(手前へ浮く)。法線で照らす
vec2 m=c-T*.045-vec2(0.,-.015);vec2 mu=m/.86+vec2(.5,.485);vec4 ms=texture(uCol,mu+vec2(-.012,.022),4.);float mi=step(0.,mu.x)*step(mu.x,1.)*step(0.,mu.y)*step(mu.y,1.);k*=1.-ms.a*.62*mi;
vec4 mcx=texture(uCol,mu)*mi;vec4 mn4=texture(uNrm,mu);vec2 nx=mn4.xy*2.-1.;vec3 N=vec3(nx,sqrt(max(0.,1.-dot(nx,nx))));vec3 L=normalize(vec3(-.4+uTilt.x*1.4,.6+uTilt.y*1.2,.75));
vec3 al=mcx.rgb/max(mcx.a,.01);al*=al;float df=sat(dot(N,L)),sp=pow(sat(dot(N,normalize(L+vec3(0,0,1)))),46.);
vec3 mc2=al*(vec3(.16,.12,.20)+vec3(1.02,.96,.88)*df);mc2=mix(mc2,gold(m+nx*.5,nx.x*4.+nx.y*3.),mn4.a*.9);mc2+=sp*vec3(.9,.85,.8)*.32+vec3(1.,.12,.06)*pow(1.-N.z,2.)*.55;
float eye=step(.7,al.r)*step(al.b,.12)*step(.3,al.g);mc2+=eye*vec3(1.6,.75,.08)*(1.1+.4*sin(uTime*2.4))*(1.-mn4.a);
k=mix(k,mc2,mcx.a);fo=mix(fo,.03,mcx.a);
return k;}
void main(){vec2 p=toP(uv);vec3 pv=vec3(p,1.);vec3 h=vec3(dot(uH0,pv),dot(uH1,pv),dot(uH2,pv));vec2 c=h.xy/h.z;
float px=1.6/uScale;float d=sdBox(c,HS-.045)-.045;float al=smoothstep(px,-px,d)*step(0.,h.z);
if(uView==5){o=vec4(vec3(.1+.9*step(.5,fract((floor(c.x*10.)+floor(c.y*10.))*.5)))*al,al);return;}
vec3 k;float fo;
if(uSide<0.){c.x=-c.x;vec4 bk=texture(uBack,c/(2.*HS)+.5);k=mix(vec3(.022,.008,.03),vec3(.09,.008,.03),fbm(c*4.));k+=holo(c,0.)*fbm3(c*9.)*.10*uFoil;k=mix(k,gold(c,0.),bk.a);k+=glit(c,46.)*.5*uGlit*vec3(1.,.8,.5);fo=.2;}
else{k=front(c,fo);
 if(uView==1){k=vec3(fo);o=vec4(k*al,al);return;}
 // 箔: 斜めの細線 + 大きな色むら
 float li=.5+.5*sin((c.x*.7-c.y)*330.);vec3 ho=holo(c,fbm3(c*3.)*.9);float bd=pow(.5+.5*sin(dot(c,vec2(2.,3.4))+dot(uTilt,vec2(5.,4.))+fbm3(c*2.5)*3.),2.);
 vec3 fx=ho*(.05+.34*bd)*(.55+.45*li)*fo*uFoil;
 if(uView==2){o=vec4(ho*(.2+.8*bd)*(.55+.45*li)*al,al);return;}
 float g=glit(c,58.)+glit(c+3.,31.)*.8;if(uView==3){o=vec4(vec3(g)*al,al);return;}
 k=k*(1.-.25*fo*uFoil)+fx;k+=g*(ho*.6+.5)*(.15+fo)*uGlit*1.2;
 // 層5: 枠(いちばん手前)
 vec2 f=c;vec4 fs=texture(uFrame,(f+vec2(-.006,.008))/(2.*HS)+.5,1.5);k*=1.-fs.a*.6;
 float pl=smoothstep(.002,-.002,max(abs(f.y+.543)-.066,abs(f.x)+abs(f.y+.543)*.7-.352));k=mix(k,k*.10+vec3(.025,.004,.012),pl*.88);
 float fr=texture(uFrame,f/(2.*HS)+.5).a;if(uView==4){o=vec4(vec3(fr)*al,al);return;}k=mix(k,gold(f,0.),fr);}
// 表面のつやと、走る光の帯
float sw=dot(c,normalize(vec2(1.,.55)))-uTilt.x*1.5-uSweep;k+=vec3(1.,.96,.9)*(exp(-sw*sw*40.)*.10+exp(-sw*sw*900.)*.12);
k+=vec3(.5,.6,.9)*smoothstep(-.012,.0,d)*.35;
o=vec4(k*al,al);}`;
const PV = `out vec2 q;out vec4 c;uniform vec2 uTilt;void main(){float id=float(gl_InstanceID);vec4 r=h14(id+4.);float z=r.w;float L=fract(uTime*(.035+.05*z)+r.x);vec2 p=vec2(mix(-1.6,1.6,fract(r.y+L*.35))+sin(L*13.+id)*.08,1.15-L*2.3)-uTilt*z*.22;q=corner(gl_VertexID);float a=uTime*(.8+r.z)+id*2.;float s=.012+.024*z*z;gl_Position=clip(p+rot(a*.6)*(q*vec2(1.,.35+.65*abs(cos(a))))*s);c=vec4(mix(vec3(.75,.10,.16),vec3(1.,.55,.55),r.z)*(.4+.7*abs(cos(a+.6))),.95);}`;
const PF = `in vec2 q;in vec4 c;void main(){vec2 k=q;k.y*=1.35;float d=length(k)-.82+.25*smoothstep(.45,1.,k.x)*smoothstep(.25,.0,abs(k.y))+.12*k.x;float a=smoothstep(.04,-.04,d);o=vec4(c.rgb*(.7+.5*q.x)*a,a)*c.a;}`;

export default {
  id: 'parallax-foil', accent: '#ff6a5e', views: 5,
  params: { depth: [0, 2, 1], foil: [0, 2, 1], glitter: [0, 2, 1], tilt: [0.2, 1.3, 0.75] },
  create(g) {
    const A = g.memo('kitsune', () => kitsune(g)), main = g.program(FS), petals = g.program(PF, PV);
    let rx = 0, ry = 0, flip = 0, turn = 0;
    return {
      frame({ t, dt, p, v, view, actor }) {
        const use = p.inside && p.idle < 3;
        ry = ease(ry, (use ? Math.max(-1, Math.min(1, p.x / 0.9)) : Math.sin(t * 0.8)) * v.tilt * 0.75, 6, dt);
        rx = ease(rx, (use ? Math.max(-1, Math.min(1, p.y / 0.9)) : Math.sin(t * 0.53 + 1) * 0.7) * v.tilt * 0.5, 6, dt);
        if (p.clicked) turn += Math.PI; flip = ease(flip, turn, 5, dt);
        // カード平面 → 画面の射影変換を作り、逆行列をシェーダーへ渡す
        const yaw = ry + flip, cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(rx), sx = Math.sin(rx), F = 2.6, oy = 0.08 + Math.sin(t * 1.2) * 0.012, S = 1.14;
        const m = [[cy * S, sx * sy * S], [0, cx * S]];
        const w = [(sy * cx * S) / F, (-sx * S) / F];
        // 行ベクトル形式: X = (cy·u), Y = (sx·sy·u + cx·v), W = 1 + 奥行き/F
        const M = [m[0][0], 0, 0, m[0][1] + oy * w[0], m[1][1] + oy * w[1], oy, w[0], w[1], 1];
        const [a, b, c, d, e, f, q, h, i] = M, D = a * (e * i - f * h) - b * (d * i - f * q) + c * (d * h - e * q) || 1e-6;
        const I = [[(e * i - f * h) / D, (c * h - b * i) / D, (b * f - c * e) / D], [(f * q - d * i) / D, (a * i - c * q) / D, (c * d - a * f) / D], [(d * h - e * q) / D, (b * q - a * h) / D, (a * e - b * d) / D]];
        const tilt = [Math.sin(yaw) * (cy < 0 ? -1 : 1), sx];
        const u = { uCol: A.col, uNrm: A.nrm, uTails: A.tails, uFrame: A.frame, uBack: A.back, uH0: I[0], uH1: I[1], uH2: I[2], uTilt: tilt, uSide: cy, uDepth: v.depth, uFoil: v.foil, uGlit: v.glitter, uSweep: ((t * 0.22) % 1) * 3.4 - 1.7 };
        if (!view) g.draw(petals, { uTilt: tilt }, actor, { verts: 6, count: 16, blend: 'over' });
        g.draw(main, u, actor, { blend: 'over' });
        if (!view) g.draw(petals, { uTilt: tilt, uTime: t + 40 }, actor, { verts: 6, count: 14, blend: 'over' });
        return { stage: { floor: -0.8, reflect: 0.5, glow: [0.75, 0.16, 0.14], glowPos: [0, 0] }, post: { bloom: 0.4, threshold: 0.85, exposure: 1.02 } };
      },
    };
  },
};
