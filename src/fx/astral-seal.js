// 星軌の魔法陣: 線画1枚を床の楕円に潰し、同じ絵を上へ少しずつずらして足し込むことで光の柱を立ち上げる。
import { sealCanvas } from '../art/seal.js';
import { smooth } from '../util.js';

const FS = `in vec2 uv;uniform sampler2D uSeal;uniform float uDraw,uBurst,uPillar,uSpin,uFade,uTilt,uA;
const vec2 C=vec2(0.,-.42);
// 床の平面座標: 縦を潰すだけのアフィン変換
vec2 fl(vec2 p){vec2 q=p-C;q.y/=uTilt;return q;}
vec3 ringTex(vec2 q){float r=length(q);if(r>1.04)return vec3(0);
 vec2 a=rot(uTime*.22*uSpin)*q*.5+.5,b=rot(-uTime*.34*uSpin)*q*.5+.5,c=rot(uTime*.6*uSpin)*q*.5+.5;
 vec3 t=vec3(texture(uSeal,a).r,texture(uSeal,b).g,texture(uSeal,c).b);
 float an=atan(q.x,q.y)/TAU+.5;
 // 描き始めは角度、消えるときはノイズで削る
 vec3 rev=smoothstep(vec3(0.),vec3(.03),vec3(uDraw*1.2-an,uDraw*1.5-.25-fract(an+.33),uDraw*1.8-.6-fract(.66-an)));
 float ds=smoothstep(uFade-.05,uFade+.05,fbm(q*5.)*.9+.05);
 return t*rev*ds;}
vec3 tint(vec3 t){return vec3(1.,.55,.16)*t.r*1.1+vec3(.55,.42,1.)*t.g*1.25+vec3(.62,.78,1.25)*t.b*1.4;}
void main(){vec2 p=toP(uv);p.y-=0.;vec2 q=fl(p);float r=length(q)/.92;q/=.92;
vec3 t=ringTex(q);
if(uView==1){vec2 k=p/.95;vec3 s=abs(k.x)<1.&&abs(k.y)<1.?texture(uSeal,k*.5+.5).rgb:vec3(0);o=vec4(s,1);return;}
if(uView==2){o=vec4(t,1);return;}
vec3 c=tint(t)*(.75+1.3*uBurst);
// 柱: 上にずらした同じ絵を減衰させながら足す
vec3 pil=vec3(0);float j=h21(gl_FragCoord.xy+fract(uTime)*7.);float H=.2+1.05*uPillar;
for(int i=0;i<28;i++){float h=(float(i)+j)/28.;vec2 s=fl(p-vec2(0.,h*H))/.92;float fal=pow(1.-h,2.2);
 vec3 k=ringTex(s*(1.+h*.05));pil+=tint(k*vec3(.35,.5,1.))*fal;}
pil/=28.;
float shaft=.55+.75*vn(vec2(p.x*24.,uTime*1.6))+.5*vn(vec2(p.x*61.,uTime*2.6+9.));
if(uView==3){o=vec4(pil*4.*shaft*uA,1);return;}
c+=pil*(1.9+2.6*uBurst)*shaft*uPillar;
// 中央の光芒
float w=.10+.12*uBurst;float up=p.y-C.y;
float core=exp(-pow(p.x/w,2.))*smoothstep(-.06,.05,up)*exp(-max(up,0.)*(2.2-1.2*uBurst))*uPillar;
c+=vec3(.75,.8,1.3)*core*(.22+.9*uBurst)*shaft;
c+=vec3(.7,.6,1.2)*exp(-r*r*26.)*(.12+.9*uBurst)*uDraw;
// 地面のにじみ
float disc=smoothstep(1.12,.2,r);c+=(vec3(.22,.12,.55)*disc*.14+vec3(.9,.42,.1)*exp(-abs(r-1.)*9.)*.16*(.7+.6*fbm3(q*6.+uTime*.3)))*uDraw*(1.-uFade)*(1.+uBurst);
// 発動の衝撃波
float wv=(1.-uBurst);c+=vec3(.8,.6,1.)*exp(-abs(r-wv*2.1)*22.)*uBurst*1.3*step(.001,uBurst);
c+=vec3(.03,.035,.09)*(fbm(p*3.+vec2(0,-uTime*.2)))*disc*uDraw;
o=vec4(c*uA,0.);}`;
const DV = `out vec2 q;out vec4 c;uniform float uPillar,uBurst,uFade,uTilt,uA;
void main(){float id=float(gl_InstanceID);vec4 r=h14(id+5.);float L=fract(uTime*(.14+.25*r.y)+r.x);float a=r.z*TAU;float R=sqrt(r.w)*.9;
vec2 pos=vec2(cos(a)*R,-.42+sin(a)*R*uTilt+L*(.35+1.1*r.y));pos+=(curl(pos*2.+uTime*.2)*.05)*L;q=corner(gl_VertexID);
float s=.0035+.008*r.y*r.y;float st=1.+3.*uBurst;c=vec4(mix(vec3(1.,.7,.3),vec3(.7,.7,1.3),step(.4,r.x)),sin(L*PI)*uPillar*uA*(1.5+2.*uBurst));
gl_Position=clip(pos+q*s*vec2(1.,st));}`;
const DF = `in vec2 q;in vec4 c;void main(){float d=dot(q,q);float st=exp(-abs(q.x)*9.)*exp(-abs(q.y)*2.5)+exp(-abs(q.y)*9.)*exp(-abs(q.x)*2.5);o=vec4(c.rgb*c.a*(exp(-d*7.)+st*.6)*smoothstep(1.,.6,sqrt(d)),0.);}`;

export default {
  id: 'astral-seal', accent: '#b9a2ff', views: 3,
  params: { pillar: [0, 1.5, 1], spin: [0, 3, 1], tilt: [0.18, 0.6, 0.34], hold: [2, 10, 4.5] },
  create(g) {
    const main = g.program(FS), dust = g.program(DF, DV), seal = g.memo('seal', () => g.texture(sealCanvas(), { mip: true }));
    let s = 0;
    return {
      frame({ dt, p, v, actor }) {
        s += dt; if (p.clicked) s = 0;
        const end = 1.9 + v.hold; if (s > end + 1.6) s = 0;
        const burst = s > 1.35 ? Math.exp(-(s - 1.35) * 2.4) : 0;
        const fade = smooth(end, end + 1.4, s);
        const pil = smooth(1.2, 1.7, s) * v.pillar * (1 - fade);
        const u = { uSeal: seal, uDraw: smooth(0, 1.4, s) * 1.02, uBurst: burst, uPillar: pil, uSpin: v.spin, uFade: fade * 1.05 - 0.05, uTilt: v.tilt, uA: 1 - smooth(end + 1, end + 1.5, s) };
        g.draw(main, u, actor);
        g.draw(dust, u, actor, { verts: 6, count: 420, blend: 'add' });
        const k = u.uDraw * (1 - fade) * (0.7 + burst * 2);
        return { stage: { floor: -0.86, reflect: 0.12, glow: [0.8 * k, 0.5 * k, 1.2 * k], glowPos: [0, -0.3] }, post: { bloom: 0.5, threshold: 0.65, flash: burst > 0.75 ? (burst - 0.75) * 0.5 : 0, shake: [Math.sin(s * 90) * burst * 0.004, Math.cos(s * 77) * burst * 0.004] } };
      },
    };
  },
};
