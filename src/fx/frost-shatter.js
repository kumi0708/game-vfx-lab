// 氷結と砕氷: 騎士の距離場をボロノイのセル単位で判定し、角ばった氷の輪郭を作る。
// 砕けるときは「セル1つ = 四角形1枚」にして、凍った瞬間の絵を切り分けて飛ばす。
import { knight, KNIGHT } from '../art/knight.js';
import { smooth } from '../util.js';

const G = `const vec2 K=vec2(12.5,8.);`;
const BODY = `in vec2 uv;${KNIGHT}uniform float uShow,uFrost,uGlow;
void main(){vec2 p=toP(uv);
// 足元に広がる氷の膜
vec2 f=(p-vec2(0.,-.745))*vec2(1.,3.3);float fr=length(f);float sp=uFrost*.85+(fbm(f*4.)-.5)*.35;
vec4 vf=voro(f*7.,.9);float ice=smoothstep(sp,sp-.12,fr);
vec3 fc=vec3(.10,.42,.55)*(.35+.5*fbm(f*6.))+vec3(.6,.95,1.1)*smoothstep(.05,.0,vf.x)*.5+vec3(.3,.8,1.)*exp(-abs(fr-sp)*22.)*.5;
vec4 r=vec4(fc*ice*.34,ice*.7)*step(p.y,-.5);
vec4 c=kcol(p);vec4 n=texture(uNrm,kuv(p));
if(uView==1){o=vec4(knor(n)*.5+.5,1.)*c.a;return;}
vec3 l=klit(c,n,p,vec3(.35,.8,1.1),.7+uGlow);
l+=vec3(.25,.6,.8)*uGlow*.35*fbm3(p*20.);
r=r*(1.-c.a)+vec4(l*c.a,c.a);o=r;}`;
const ICE = `in vec2 uv;${KNIGHT}${G}uniform float uFront,uThick,uCrack;
void main(){vec2 p=toP(uv);vec4 v=voro(p*K,.92);vec2 id=v.zw;vec2 ctr=(id+.5+(h22(id)-.5)*.92)/K;
float rnd=h21(id+3.);
float th=uThick*(.35+1.1*rnd*rnd)*(1.+1.5*smoothstep(-.3,-.8,ctr.y));
float sd=ksd(ctr);float in_=step(-th,sd)*step(-.80,ctr.y);
float fr=uFront-ctr.y+(rnd-.5)*.28;in_*=step(0.,fr);
if(uView==2){o=vec4(vec3(h21(id),h21(id+7.),h21(id+13.))*(.4+.6*step(.03,v.x))*(in_*.85+.15),1.);return;}
if(in_<.5){o=vec4(0);return;}
// セルごとに傾きの違う平らな面を与える
vec2 tl=(h22(id+5.)-.5)*1.5;vec2 lo=p-ctr;
vec4 v2=voro(p*K*2.1+7.,1.);tl+=(h22(v2.zw)-.5)*.45;
vec3 N=normalize(vec3(tl+lo*3.2,1.));
// 屈折: 面の傾きだけ騎士の絵をずらして読む
vec2 rp=p-N.xy*.05;vec4 c=kcol(rp);vec3 body=klit(c,texture(uNrm,kuv(rp)),rp,vec3(.4,.8,1.),.5)*c.a;
vec3 L=normalize(vec3(-.5,.65,.55)),H=normalize(L+vec3(0,0,1));
float df=sat(dot(N,L)),spc=pow(sat(dot(N,H)),160.),fres=pow(1.-N.z,1.6);
float cl=fbm(p*9.+rnd*7.);
vec3 deep=mix(vec3(.02,.12,.19),vec3(.13,.45,.58),df);
vec3 col=mix(body*vec3(.55,.9,1.1)*1.15+deep*.16,deep*(.25+cl*.9),mix(.62,.20,c.a)+.34*smoothstep(.5,.78,cl));
col+=vec3(.55,.95,1.15)*fres*.22+vec3(.8,1.,1.1)*spc*.9;
col+=vec3(.75,.97,1.1)*pow(ridge(p*7.+rnd*20.),7.)*.8;
float e=v.x;
col+=vec3(.55,.92,1.1)*smoothstep(.05,.0,e)*.30+vec3(.4,.8,1.)*smoothstep(.03,0.,v2.x)*.10;
// 凍っていく先端の白い霜
col+=vec3(.8,1.,1.1)*smoothstep(.16,0.,fr)*.35;
// 胸から走る亀裂
float cr=uCrack*1.5-length(p-vec2(0,.27));col+=vec3(.8,1.2,1.4)*smoothstep(.07,.0,e)*smoothstep(0.,.1,cr)*1.6*step(.001,uCrack);
float al=mix(1.,smoothstep(.0,.045,e),step(sd,-th+.13));
if(uView==3){o=vec4((N*.5+.5)*al,1.);return;}
o=vec4(col*al,al*.93);}`;
const SV = `${G}out vec2 src;flat out vec2 cid;flat out vec3 lt;uniform float uT,uForce;
void main(){int n=gl_InstanceID;vec2 id=vec2(n%26-13,n/26-8);cid=id;vec2 ctr=(id+.5+(h22(id)-.5)*.92)/K;vec4 r=h14(float(n)*1.7+3.);
vec2 q=corner(gl_VertexID)*.95/K;src=ctr+q;
vec2 dir=ctr-vec2(0,.12);float l=length(dir)+.05;vec2 v=(dir/l*(.75+1.1*r.x)+vec2((r.y-.5)*.5,.55*r.z))*uForce;
float t=max(0.,uT-l*.06);float dr=1.-exp(-t*1.9);
vec2 pos=ctr+v*dr*.85+vec2(0,-.55*t*t);
float gy=-.80+r.w*.13;float land=step(pos.y,gy);pos.y=max(pos.y,gy);
float a=(r.y-.5)*9.*dr;float fl=cos((r.z*7.+2.)*dr*1.2);fl=mix(fl,.3,land);
float g=mix(1.,.55+.6*r.x,smoothstep(0.,.4,t));
vec2 w=rot(a)*(q*vec2(1.,fl))*g;gl_Position=clip(pos+w);
lt=vec3(.6+.6*pow(abs(fl),2.),pow(abs(fl),60.)*step(.02,t)*step(land,.5),smoothstep(2.6,1.7,t+r.x*.5));}`;
const SF = `${G}in vec2 src;flat in vec2 cid;flat in vec3 lt;uniform sampler2D uIce;
void main(){vec4 v=voro(src*K,.92);if(distance(v.zw,cid)>.1)discard;vec4 c=texture(uIce,toUV(src));
c.rgb*=lt.x;c.rgb+=vec3(.5,.85,1.)*lt.y*.35*c.a;c.rgb+=vec3(.6,1.,1.2)*smoothstep(.07,0.,v.x)*.22*c.a;o=c*lt.z;}`;
const PV = `out vec2 q;out vec4 c;uniform float uT,uFrost;
void main(){float id=float(gl_InstanceID);vec4 r=h14(id+31.);q=corner(gl_VertexID);
if(id<260.){float t=uT;float a=r.x*TAU;vec2 v=vec2(cos(a),sin(a)*.8+.35)*(.4+1.9*r.y);vec2 pos=vec2((r.z-.5)*.4,.1+(r.w-.5)*1.)+v*(1.-exp(-t*2.2))*.75+vec2(0,-.35*t*t);
 float s=.004+.013*r.w*r.w;pos.y=max(pos.y,-.8);c=vec4(vec3(.65,.95,1.1),step(.001,t)*smoothstep(2.4,.6,t+r.x)*1.5);gl_Position=clip(pos+rot(id+t*5.*r.y)*q*s*vec2(1.,.55));}
else{float L=fract(uTime*(.08+.1*r.y)+r.x);vec2 pos=vec2((r.z-.5)*1.5,-.78+L*(.25+.9*r.w))+curl(vec2(r.z*4.,uTime*.2+L))*.08;c=vec4(vec3(.6,.9,1.),sin(L*PI)*uFrost*.9);gl_Position=clip(pos+q*(.002+.004*r.y));}}`;
const PF = `in vec2 q;in vec4 c;void main(){float d=abs(q.x)+abs(q.y);o=vec4(c.rgb*c.a*(smoothstep(.9,.6,d)*.8+.2*exp(-dot(q,q)*3.)),0.);}`;
const MIST = `in vec2 uv;uniform float uT,uFrost;void main(){vec2 p=toP(uv);float t=uT;
float k=step(.001,t)*exp(-t*1.5);float r=length((p-vec2(0,.05))*vec2(1.,.8));float n=fbm(p*3.2-normalize(p+1e-3)*t*1.2+uTime*.1);
float m=n*smoothstep(.35+t*1.4,.0,r)*k*1.1;m+=fbm(vec2(p.x*2.2+uTime*.12,p.y*7.-uTime*.05))*exp(-abs(p.y+.76)*7.)*smoothstep(1.1,.2,abs(p.x))*uFrost*.28;
o=vec4(vec3(.22,.42,.52)*m,m*.5);}`;

export default {
  id: 'frost-shatter', accent: '#7fdcff', views: 3,
  params: { thick: [0.02, 0.2, 0.1], force: [0.3, 2, 1], freeze: [1, 5, 2.4], slow: [0.2, 1.5, 0.75] },
  create(g, env) {
    const K = knight(g), body = g.program(BODY), ice = g.program(ICE), shard = g.program(SF, SV), pt = g.program(PF, PV), mist = g.program(MIST);
    const rt = g.target(env.W, env.H), tex = { uCol: K.col, uNrm: K.nrm, uSdf: K.sdf };
    let s = 0, burst = 0, broken = false;
    return {
      frame({ dt, p, v, view, actor }) {
        const crackAt = v.freeze + 0.7, breakAt = crackAt + 0.7;
        s += dt;
        if (p.clicked) { if (!broken && s > v.freeze * 0.45) s = Math.max(s, breakAt - 0.12); else { s = 0; broken = false; } }
        if (!broken && s >= breakAt) { broken = true; burst = 0; }
        if (broken) { burst += dt * v.slow; if (burst > 3) { broken = false; s = 0; } }
        const front = -0.95 + smooth(0, 1, s / v.freeze) * 2.1, crack = smooth(crackAt, breakAt, s);
        const frost = broken ? Math.exp(-burst * 0.7) : smooth(0, v.freeze * 0.6, s);
        const flash = broken ? Math.exp(-burst * 7) : 0;
        if (!broken || view > 1) g.draw(ice, { ...tex, uFront: front, uThick: v.thick, uCrack: crack }, rt);
        g.draw(body, { ...tex, uFrost: frost, uGlow: broken ? Math.exp(-burst * 1.2) : 0 }, actor);
        if (view === 1) return { stage: {} };
        if (view > 1) { g.draw(ice, { ...tex, uFront: 2, uThick: v.thick, uCrack: 0 }, actor); return { stage: {} }; }
        if (!broken) g.draw(g.program(COPY), { uSrc: rt }, actor, { blend: 'over' });
        else g.draw(shard, { uIce: rt, uT: burst, uForce: v.force }, actor, { verts: 6, count: 26 * 17, blend: 'over' });
        g.draw(pt, { uT: broken ? burst : 0, uFrost: frost }, actor, { verts: 6, count: 420, blend: 'add' });
        g.draw(mist, { uT: broken ? burst : 0, uFrost: frost }, actor, { blend: 'over' });
        return { stage: { reflect: 0.5, glow: [0.15 * frost, 0.6 * frost + flash, 0.9 * frost + flash], glowPos: [0, -0.2] }, post: { bloom: 0.32, threshold: 0.95, ca: 0.004 + flash * 0.03, flash: flash * 0.12, shake: [Math.sin(s * 90) * (flash * 0.008 + crack * (broken ? 0 : 0.0016)), Math.cos(s * 77) * flash * 0.008] } };
      },
      dispose() { g.free(rt); },
    };
  },
};
const COPY = 'in vec2 uv;uniform sampler2D uSrc;void main(){o=texture(uSrc,uv);}';
