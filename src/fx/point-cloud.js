// 人型の点群: 騎士の絵から点を拾う。色ではなく「膨張で作った高さ」を持たせ、左右に振ると奥の点と手前の点がずれて厚みが出る。
import { knight } from '../art/knight.js';
import { rng, ease } from '../util.js';

const MAX = 30000;
const VS = `layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;out vec4 c;out float soft;uniform float uSway,uScatter,uSize,uFlow,uBlast,uHover;uniform vec2 uHitP;
void main(){vec4 r=a1;vec2 p=a0.xy;float z=a0.z,e=a0.w;
vec2 b=vec2(p.x*cos(uSway*.55)+z*sin(uSway),p.y);
b+=vec2(vn(p*6.+uTime*.6)-.5,vn(p*6.+9.-uTime*.5)-.5)*.012;
// 一部の点は体を離れ、渦に乗って流れる
float fr=step(r.x,.10+.42*uFlow*smoothstep(-.4,.8,p.x*sin(uTime*.5)+p.y*.5+.1));float L=fract(uTime*(.06+.10*r.y)+r.z);
vec2 d=b;if(fr>.5){float k=L*L;d+=vec2(.35+1.35*r.w,.10+.35*r.y)*k*sign(sin(uTime*.0+r.z*40.)+.35);for(int i=0;i<2;i++)d+=curl(d*1.7+vec2(uTime*.12,float(i)))*.17*k;}
// 走査と爆散
vec2 o1=b-uHitP;float l=length(o1)+.02;float del=max(0.,uBlast-l*.18);d+=(o1/l*(.2+.8*r.y)+curl(b*3.+r.z*3.)*.55)*uScatter*(.5+.8*r.w)*smoothstep(0.,.12,del+.05);
// ポインターから逃げる
vec2 m=d-uPtr;float ml=length(m);d+=m/(ml+.01)*.09*exp(-ml*ml*55.)*uHover;
gl_Position=clip(d);
float mix1=smoothstep(.34,.52,fbm3(p*2.3+vec2(uTime*.10,-uTime*.16)));
vec3 blue=vec3(.05,.42,1.),org=vec3(1.,.34,.07);vec3 k=mix(blue,org,mix1);k=mix(k,k*1.3+.25,e*.7);
float scan=exp(-pow((p.y-(fract(uTime*.16)*2.6-1.3))*14.,2.));k+=vec3(.5,.9,1.2)*scan;
float tw=.55+.45*sin(uTime*(2.+5.*r.x)+r.y*60.);float a=(.26+.8*e+.3*z*4.)*tw+scan*.5;
if(fr>.5)a=mix(a,.8*(1.-L),smoothstep(0.,.1,L));
float big=step(.985,r.w);gl_PointSize=max(1.,uScale*(.0044+.0030*r.y+.008*big)*uSize*(1.+z*1.2));
soft=big;c=vec4(k,a*(1.+big));}`;
const FS = `in vec4 c;in float soft;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(uView==1){if(d>1.)discard;o=vec4(vec3(c.a),1.);return;}o=vec4(c.rgb*c.a*(smoothstep(1.,.2,d)*.9+soft*exp(-d*5.)),0.);}`;
const BG = `in vec2 uv;uniform float uBlast;uniform sampler2D uSdf;void main(){vec2 p=toP(uv);vec2 f=(p-vec2(0,-.77))*vec2(1.,3.5);float r=length(f),a=atan(f.y,f.x)/TAU;
float g=0.;for(int i=0;i<6;i++){float R=.22+float(i)*.115;float s=i%2==0?1.:-1.;float seg=step(.18+.1*float(i%3),fract(a*(6.+float(i)*5.)+uTime*.05*s));g+=smoothstep(.0055,.0,abs(r-R))*seg*(1.-float(i)*.12);}
g+=smoothstep(.02,.0,abs(r-.51))*step(.55,fract(a*90.-uTime*.1))*.5;float pu=fract(uTime*.35);g+=exp(-abs(r-pu*1.1)*30.)*(1.-pu)*.6;
vec3 c=vec3(.03,.42,.62)*g*step(p.y,-.4)*.75+vec3(.02,.25,.42)*exp(-r*2.6)*.35*step(p.y,-.35);
c+=vec3(.015,.10,.22)*exp(-length(p*vec2(1.6,.8))*2.4)*.7;
c+=vec3(.05,.5,.8)*smoothstep(.34,.0,abs(p.x))*exp(-(p.y+.77)*3.2)*step(-.77,p.y)*.07;
o=vec4(c,0);}`;

export default {
  id: 'point-cloud', accent: '#55b7ff', views: 1,
  params: { flow: [0, 1, 0.5], sway: [0, 1.2, 0.7], size: [0.5, 2.5, 1], count: [2000, MAX, MAX] },
  create(g) {
    const K = knight(g), D = K.data, R = rng(9), prog = g.program(FS, VS), bg = g.program(BG);
    const buf = g.buffer(2, MAX); buf.still = true;
    // 棄却法: 法線の傾きが大きい画素(輪郭や部品の境目)ほど選ばれやすくする
    for (let n = 0; n < MAX;) {
      const x = Math.floor(R() * D.W), y = Math.floor(R() * D.H), k = (y * D.W + x) * 4;
      if (D.color[k + 3] < 200) continue;
      const nx = D.normal[k] / 127.5 - 1, ny = D.normal[k + 1] / 127.5 - 1, e = Math.min(1, Math.hypot(nx, ny) * 1.15);
      if (R() > 0.12 + e * e) continue;
      buf.data.set([(x / D.W - 0.5) * 1.025, (y / D.H - 0.5) * 1.64 - 0.012, (D.normal[k + 2] / 255) * 0.24, e * e, R(), R(), R(), R()], n++ * 8);
    }
    let blast = 2, sc = 0, sway = 0, hit = [0, 0];
    return {
      frame({ t, dt, p, v, view, actor }) {
        if (p.clicked) { blast = 0; hit = [p.x, p.y]; } else if (blast > 8.5 && p.idle > 3) { blast = 0; hit = [0, 0.1]; }
        blast += dt;
        sc = blast < 1.3 ? ease(sc, 0.95, 3.6, dt) : ease(sc, 0, 2.6, dt);
        sway = ease(sway, p.inside && p.idle < 3 ? p.x * 0.9 : Math.sin(t * 0.7), 4, dt);
        if (!view) g.draw(bg, { uBlast: blast }, actor);
        g.draw(prog, { uSway: sway * v.sway, uScatter: sc, uSize: v.size, uFlow: v.flow, uBlast: blast, uHitP: hit, uHover: p.inside ? 1 : 0 }, actor, { verts: 1, count: Math.round(v.count), points: true, buf, blend: view ? null : 'add' });
        return { stage: { floor: -0.78, reflect: 0.35, glow: [0.05, 0.42, 0.75], glowPos: [0, -0.4] }, post: { bloom: 0.6, threshold: 0.45, exposure: 1.1 } };
      },
    };
  },
};
