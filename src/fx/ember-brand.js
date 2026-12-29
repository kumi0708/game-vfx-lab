// 炎の刻印と炭化: 炎は「前フレームの温度を上へ運びながら冷ます」2Dの温度場。
// 騎士の輪郭(距離場 = 0)から熱を注ぐので、炎が体の形に沿って立つ。
import { knight, KNIGHT } from '../art/knight.js';
import { smooth, ease } from '../util.js';

const SIM = `in vec2 uv;${KNIGHT}uniform sampler2D uPrev;uniform float uDt,uFront,uHeat,uWind,uPaint;uniform vec2 uPV;
void main(){vec2 p=toP(uv);
vec2 cu=curl(p*3.4+vec2(0,-uTime*1.7))*.5+curl(p*8.+vec2(3,-uTime*3.2))*.32;
float T0=texture(uPrev,uv).r;
vec2 v=vec2(uWind+cu.x,.75+T0*1.05+cu.y*.55);
float T=texture(uPrev,toUV(p-v*uDt)).r;
T=max(0.,T-uDt*(.62+1.5*T*(1.-.45*T)));
float sd=ksd(p);float n=fbm(vec2(p.x*7.,p.y*5.-uTime*1.9)),n2=vn(p*vec2(17.,11.)-vec2(0,uTime*4.));
float below=smoothstep(.05,-.10,p.y-uFront);float near=smoothstep(.36,.0,abs(p.y-uFront));
float edge=smoothstep(.05,.0,abs(sd+.004));
float src=edge*smoothstep(.33,.62,n)*below*(.55+.7*near)+step(0.,sd)*smoothstep(.58,.8,n*.6+n2*.4)*below*.6*(.4+near);
// 足元の輪
vec2 f=(p-vec2(0,-.745))*vec2(1.,3.6);float fr=length(f);src+=smoothstep(.05,.0,abs(fr-.42-.03*sin(uTime*2.)))*smoothstep(.36,.62,n)*.8*step(-.9,uFront);
src*=uHeat;
// ポインターでも火を付けられる
src+=uPaint*smoothstep(.075,.0,length(p-uPtr))*(.5+n);
T=max(T,min(1.1,src*1.15));
o=vec4(T,0,0,1);}`;
const BODY = `in vec2 uv;${KNIGHT}uniform sampler2D uT;uniform float uFront,uHeat;
void main(){vec2 p=toP(uv);vec4 c=kcol(p);vec4 n=texture(uNrm,kuv(p));
if(uView==1){vec4 w=voro(p*13.,.95);o=vec4(vec3(w.x*2.2)*c.a,1);return;}
float T=texture(uT,uv).r;if(uView==2){o=vec4(vec3(T),1);return;}
float tl=0.;for(int i=0;i<4;i++)tl+=texture(uT,uv+vec2(cos(float(i)*1.57),sin(float(i)*1.57))*.03).r*.25;
vec3 l=klit(c,n,p,vec3(1.4,.5,.12)*(.4+tl*2.),.6);
float nz=fbm(p*6.);float fr=uFront-p.y+(nz-.5)*.34;float b=smoothstep(.0,.10,fr);
// 炭: 暗い地にボロノイの割れ目。割れ目の奥だけ発光
vec4 v=voro(p*13.+nz*1.5,.95),v2=voro(p*29.+3.,.95);vec3 N=knor(n);
vec3 ch=vec3(.016,.013,.013)*(.5+1.7*sat(dot(N,normalize(vec3(-.5,.6,.6)))))*(.5+vn(p*70.));
float pulse=.55+.45*sin(uTime*2.1+nz*12.);float cr=smoothstep(.10,.0,v.x)*(.4+.9*fbm3(p*5.-uTime*.25)),c2=smoothstep(.07,.0,v2.x)*.35;
ch+=heat(cr*1.05*pulse*uHeat+c2*uHeat*.5*smoothstep(.45,.7,nz))*(.30+.35*exp(-max(fr,0.)*2.));
vec3 col=mix(l,ch,b);
col+=heat(smoothstep(.07,.0,abs(fr-.035))*1.1)*.85*uHeat*step(-.9,uFront);
col+=vec3(1.,.32,.06)*tl*.12;
vec4 r=vec4(col*c.a,c.a);
// 足元の焦げと刻印
vec2 f=(p-vec2(0,-.745))*vec2(1.,3.6);float rr=length(f);vec4 vf=voro(f*8.,.9);float gz=smoothstep(.62,.3,rr)*step(p.y,-.55)*uHeat;
vec4 g=vec4(heat(smoothstep(.09,.0,vf.x)*(.4+.5*pulse)*smoothstep(.6,.25,rr))*.5*gz,gz*.8);
o=g*(1.-r.a)+r;
}`;
const FIRE = `in vec2 uv;uniform sampler2D uT;uniform float uHeat;
void main(){vec2 p=toP(uv);
float e=(fbm(vec2(p.x*9.,p.y*6.-uTime*3.4))-.5);vec2 w=vec2(vn(p*9.-vec2(0,uTime*3.))-.5,0.)*.022;
float T=texture(uT,uv+w).r;
// 細かいノイズで輪郭を削り、にじんだ温度場に鋭い炎の舌を取り戻す
float hi=ridge(vec2(p.x*13.,p.y*7.-uTime*4.2)+e*2.);float t=T-.20-.62*abs(e)*(1.25-T)-.30*(1.-hi)*(1.2-T);t=max(t,0.);t*=.98;
vec3 c=heat(t)*smoothstep(0.,.08,t)*.80;
if(uView==3){o=vec4(c,1);return;}
float sm=smoothstep(.02,.3,T)*(1.-smoothstep(0.,.2,t))*.22;
float a=smoothstep(.02,.35,t)*.75;
o=vec4(c+vec3(.10,.03,.012)*sm,min(1.,a+sm*.5));}`;
const DV = `out vec2 q;out vec4 c;uniform float uHeat,uWind,uFront;void main(){float id=float(gl_InstanceID);vec4 r=h14(id+2.);float L=fract(uTime*(.22+.35*r.y)+r.x);float n=floor(uTime*(.22+.35*r.y)+r.x);
vec2 h=h22(vec2(id,n));vec2 pos=vec2((h.x-.5)*.75,mix(-.75,min(uFront,.6),h.y)+L*(.4+.9*r.z));pos+=vec2(uWind*L*.8,0.)+curl(pos*2.6+vec2(id*.1,-uTime*.8))*.12*L;
q=corner(gl_VertexID);float s=.002+.0055*r.w*r.w;c=vec4(mix(vec3(1.4,.75,.25),vec3(1.2,.22,.04),L),(1.-L)*smoothstep(0.,.08,L)*2.2*uHeat*(.5+.5*sin(uTime*24.+id*3.)));gl_Position=clip(pos+rot(id)*q*s*vec2(1.,1.8));}`;
const DF = `in vec2 q;in vec4 c;void main(){float d=length(q);o=vec4(c.rgb*c.a*smoothstep(1.,.1,d),0.);}`;

export default {
  id: 'ember-brand', accent: '#ff8a4c', views: 3,
  params: { burn: [0, 1, 0.78], heat: [0, 1.4, 1], wind: [-0.8, 0.8, 0], auto: [0, 1, 1] },
  create(g, env) {
    const K = knight(g), sim = g.program(SIM), body = g.program(BODY), fire = g.program(FIRE), dust = g.program(DF, DV);
    const T = g.pair(env.W / 2, env.H / 2), tex = { uCol: K.col, uNrm: K.nrm, uSdf: K.sdf };
    let b = 0, s = 0, wind = 0;
    return {
      frame({ dt, p, v, view, actor }) {
        s += dt;
        const cyc = s % 9, tgt = v.auto >= 0.5 ? v.burn * smooth(0.2, 4.2, cyc) * (1 - smooth(7, 8.4, cyc)) : v.burn;
        b = ease(b, tgt, 4, dt); wind = ease(wind, v.wind, 3, dt);
        const front = -0.86 + b * 1.75, heat = v.heat * smooth(0, 0.08, b), u = { ...tex, uFront: front, uHeat: heat, uWind: wind };
        // シミュレーションは半分の解像度。uScale もそれに合わせる
        g.draw(sim, { ...u, uRes: [T.a.w, T.a.h], uScale: env.scale / 2, uPrev: T.a, uDt: Math.min(dt, 0.033), uPaint: p.down ? 1 : 0 }, T.b); T.swap();
        g.draw(body, { ...u, uT: T.a }, actor);
        if (view === 1 || view === 2) return { stage: {} };
        g.draw(fire, { ...u, uT: T.a }, actor, view ? {} : { blend: 'over' });
        g.draw(dust, u, actor, { verts: 6, count: 260, blend: 'add' });
        const k = heat * (0.55 + 0.45 * b) * (0.9 + 0.1 * Math.sin(s * 17) * Math.sin(s * 7.3));
        return { stage: { reflect: 0.55, glow: [1.5 * k, 0.42 * k, 0.08 * k], glowPos: [0, -0.3] }, post: { bloom: 0.55, threshold: 0.8 } };
      },
      dispose() { g.free(T); },
    };
  },
};
