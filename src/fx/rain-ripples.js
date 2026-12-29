// 水たまりの波紋: 波動方程式を2Dの画像上で解き、その傾きで「上下反転した店並みの絵」を揺らす。
// 縦方向の伝わりを遅くすると、円い波紋が寝た楕円になり、地面が奥へ続いて見える。
import { alley, leaf } from '../art/scenery.js';

const SIM = `in vec2 uv;uniform sampler2D uPrev;uniform vec4 uDrop[10];uniform float uDamp;
void main(){vec2 e=1./uRes;vec4 a=texture(uPrev,uv);float l=texture(uPrev,uv-vec2(e.x,0)).r,r=texture(uPrev,uv+vec2(e.x,0)).r,d=texture(uPrev,uv-vec2(0,e.y)).r,t=texture(uPrev,uv+vec2(0,e.y)).r;
vec2 p=toP(uv);float ps=mix(1.,.34,smoothstep(-1.,.6,p.y));// 奥ほど波を小さく遅く
float lap=(l+r-2.*a.r)*.42*ps+(d+t-2.*a.r)*.42*ps*.18;float v=(a.r-a.g)*uDamp+lap;float h=a.r+v;
for(int i=0;i<10;i++){if(uDrop[i].z>0.){vec2 q=(p-uDrop[i].xy)*vec2(1.,2.4)/(uDrop[i].w*ps);h-=uDrop[i].z*exp(-dot(q,q));}}
h*=.9995;o=vec4(h,a.r,0,1);}`;
const FS = `in vec2 uv;uniform sampler2D uWave,uCity;uniform float uWet,uDist,uGloss;
const float YC=.38;
// 店並みの絵。左右は折り返して繰り返す
vec3 city(vec2 p,float lod){vec2 u=vec2(p.x/2.7+.5,(p.y-YC)/1.5);vec3 c=textureLod(uCity,vec2(u.x,clamp(u.y,0.,1.)),lod).rgb;return c*c*vec3(.34,.31,.36)*step(0.,u.y);}
// 走査線ごとの拡大率だけで床を寝かせる
vec2 flr(vec2 p){float z=1./(YC+.42-p.y);return vec2(p.x*z,z*1.25);}
vec3 stone(vec2 f){f*=vec2(8.,11.);f+=(vec2(vn(f*.7),vn(f*.7+9.))-.5)*.5;vec4 v=voro(f,.62);vec2 r=h22(v.zw);float h=smoothstep(.02,.24,v.x);return vec3(h*(.62+.38*r.x),r.y,v.x);}
float hg(vec2 f){vec3 s=stone(f);return s.x*.34+fbm3(f*22.)*.10*s.x+1.25*fbm(f*vec2(1.7,2.)+1.7)-.36;}
void main(){vec2 p=toP(uv);
if(uView==1){float h=texture(uWave,uv).r;o=vec4(vec3(.2)+vec3(max(h,0.),.0,max(-h,0.))*7.+abs(h)*2.,1);return;}
if(p.y>YC){ // 店先そのもの
 vec3 c=city(p,0.)*.9;float k=smoothstep(YC+.075,YC+.07,p.y);vec3 cu=vec3(.035,.045,.075)*(.6+.8*vn(p*vec2(9.,40.)))*(1.-.6*smoothstep(.485,.5,abs(fract(p.x*2.3)-.5)));cu+=city(vec2(p.x,2.*(YC+.075)-p.y),4.)*.35;c=mix(c,cu,k);o=vec4(c,1);if(uView>1)o=vec4(0,0,0,1);return;}
vec2 f=flr(p);float e=.004;float h=hg(f),hx=hg(f+vec2(e,0))-h,hy=hg(f+vec2(0,e))-h;vec3 st=stone(f);
float lv=mix(.10,.62,uWet);float wat=smoothstep(-.035,.03,lv-h);// 低い所から水に沈む
if(uView==2){o=vec4(mix(vec3(h*.8),vec3(.05,.35,.8),wat*.75),1);return;}
vec2 tx=1./vec2(textureSize(uWave,0));vec2 w=vec2(texture(uWave,uv+vec2(tx.x,0)).r-texture(uWave,uv-vec2(tx.x,0)).r,texture(uWave,uv+vec2(0,tx.y)).r-texture(uWave,uv-vec2(0,tx.y)).r);
w+=(vec2(vn(p*vec2(16.,44.)+uTime*.8),vn(p*vec2(16.,44.)+9.-uTime*.7))-.5)*.010;
vec2 nS=-vec2(hx,hy)/e*.05;float far=smoothstep(-1.,YC,p.y);
// 反射点は接地線での折り返し
vec2 m=vec2(p.x,2.*YC-p.y);
vec3 rw=city(m+w*vec2(1.4,3.4)*uDist,1.2)*1.0;
// 濡れた石は縦に伸びたぼけた映り込み
vec3 rs=vec3(0);float j=h21(gl_FragCoord.xy);for(int i=0;i<7;i++){float a=(float(i)+j)/7.-.5;rs+=city(m+vec2(nS.x*.35+a*.05,a*.75+nS.y*.3),3.5);}rs/=7.;
vec3 al=mix(vec3(.030,.036,.055),vec3(.060,.055,.060),st.y)*(.45+.9*st.x);
vec3 lamp=city(vec2(p.x,YC+.45),6.5);
vec3 dry=al*(.22+lamp*5.)*(.5+.9*sat(nS.y*1.2+.55))+rs*(.10+.55*uGloss)*(.3+.7*st.x)*(.45+.55*sat(.6+nS.y));
float fr=mix(.8,1.,far);vec3 deep=al*.35*(.3+lamp*2.);
vec3 c=mix(dry,rw*fr+deep,wat);
if(uView==3){o=vec4(rw,1);return;}
// 波の斜面が拾う細い光
float sl=w.y*.9-w.x*.5;c+=(lamp*2.2+vec3(.03,.045,.09))*smoothstep(.006,.07,sl)*1.15*mix(.35,1.,wat)*uDist;
c+=lamp*smoothstep(.05,.0,abs(lv-h))*.18;// 水際
c*=mix(.8,1.,smoothstep(-1.15,-.1,p.y));
o=vec4(c,1);}`;
const RAIN = `out vec2 q;out float a;uniform vec2 uHalf;uniform float uRain;void main(){float id=float(gl_InstanceID);vec4 r=h14(id+1.);float z=r.w;float v=2.4+2.4*z;float L=fract(uTime*v*.45+r.x);float n=floor(uTime*v*.45+r.x);float x=h11(id*3.1+n)*2.-1.;vec2 p=vec2(x*(uHalf.x+.2)+.12*L,mix(uHalf.y+.2,-uHalf.y-.2,L));q=corner(gl_VertexID);a=(.10+.30*z)*step(r.y,uRain);gl_Position=clip(p+vec2(q.x*(.0012+.0014*z)-q.y*.010,q.y*(.05+.09*z)));}`;
const RF = `in vec2 q;in float a;void main(){o=vec4(vec3(.50,.62,.85)*a*smoothstep(1.,0.,abs(q.x))*smoothstep(1.,-.6,q.y)*.55,0);}`;
const SV = `layout(location=0) in vec4 a0;out vec2 q;out float a;void main(){int k=gl_VertexID/6;q=corner(gl_VertexID%6);float t=a0.z,s=a0.w;float g=float(k)-2.;vec2 v=vec2(g*.085,.30+.12*h11(float(k)+a0.x*9.));vec2 p=a0.xy+(v*t-vec2(0,.95*t*t))*s;a=smoothstep(.36,.1,t)*.8;gl_Position=clip(p+q*.0042*s);}`;
const SF = `in vec2 q;in float a;void main(){o=vec4(vec3(.75,.8,.95)*a*smoothstep(1.,.2,length(q)),0);}`;
const LV = `layout(location=0) in vec4 a0;out vec2 t;out float s;uniform sampler2D uWave;void main(){vec2 q=corner(gl_VertexID);t=q*.5+.5;float h=textureLod(uWave,toUV(a0.xy),0.).r;s=1.+h*3.;gl_Position=clip(a0.xy+vec2(0,h*.12)+(rot(a0.z)*q)*vec2(1.,.45)*a0.w);}`;
const LF = `in vec2 t;in float s;uniform sampler2D uTex;void main(){vec4 c=texture(uTex,t);o=vec4(c.rgb*c.rgb*.8*s,c.a);}`;

export default {
  id: 'rain-ripples', accent: '#ffb066', views: 3,
  params: { rain: [0, 1, 0.5], wet: [0, 1, 0.62], distort: [0, 2.5, 1], gloss: [0, 1, 0.6] },
  create(g, env) {
    const sim = g.program(SIM), fs = g.program(FS), rn = g.program(RF, RAIN), sp = g.program(SF, SV), lf = g.program(LF, LV);
    const [city, lt] = g.memo('rain', () => [g.texture(alley(), { mip: true, repeat: true }), g.texture(leaf(), { mip: true })]), W = 640, wave = g.pair(W, (W * env.H) / env.W), sb = g.buffer(1, 40), lb = g.buffer(1, 9);
    const splash = []; let acc = 0, n = 0, dragAcc = 0;
    const leaves = Array.from({ length: 9 }, (_, i) => ({ x: Math.sin(i * 12.9) * 1.4, y: -0.95 + ((i * 0.37) % 1) * 1.1, a: i * 1.7 }));
    const rnd = (k) => { const v = Math.sin(k * 91.3 + 47.1) * 43758.5; return v - Math.floor(v); };
    return {
      frame({ t, dt, p, v, view, scene }) {
        const dr = []; acc += dt * v.rain * 26;
        while (acc > 1 && dr.length < 6) { acc--; n++; const x = (rnd(n) * 2 - 1) * env.half[0], y = -1 + rnd(n + 0.5) * 1.36; dr.push([x, y, 0.05 + 0.05 * rnd(n + 0.2), 0.020]); splash.push({ x, y, t: 0, s: 1 - (y + 1) * 0.4 }); }
        acc = Math.min(acc, 2);
        dragAcc += dt; // なぞると航跡、クリックで大きな波紋
        if (p.clicked && p.y < 0.38) { dr.push([p.x, p.y, 0.34, 0.045]); for (let i = 0; i < 4; i++) splash.push({ x: p.x + (i - 1.5) * 0.02, y: p.y, t: 0, s: 1.6 }); } else if (p.inside && p.y < 0.38 && dragAcc > 0.05 && Math.hypot(p.x - p.px, p.y - p.py) > 0.004) { dr.push([p.x, p.y, 0.10, 0.026]); dragAcc = 0; }
        if (p.idle > 2 && Math.floor(t / 2.3) !== Math.floor((t - dt) / 2.3)) { const x = Math.sin(t * 2.1) * 0.85, y = -0.3 + Math.cos(t * 1.7) * 0.4; dr.push([x, y, 0.3, 0.045]); }
        const zero = [0, 0, 0, 1], su = { uRes: [wave.a.w, wave.a.h], uScale: (env.scale * wave.a.w) / env.W, uDamp: 0.992 };
        for (let i = 0; i < 2; i++) { g.draw(sim, { ...su, uPrev: wave.a, uDrop: Array.from({ length: 10 }, (_, k) => (i ? zero : dr[k] || zero)).flat() }, wave.b); wave.swap(); }
        g.draw(fs, { uWave: wave.a, uCity: city, uWet: v.wet, uDist: v.distort, uGloss: v.gloss }, scene);
        if (view) return {};
        leaves.forEach((q, i) => { q.a += Math.sin(t * 0.4 + i) * dt * 0.12; q.x += Math.sin(t * 0.23 + i * 2) * dt * 0.012; lb.data.set([q.x, q.y, q.a, 0.078 - (q.y + 1) * 0.032], i * 4); });
        g.draw(lf, { uTex: lt, uWave: wave.a }, scene, { verts: 6, count: 9, buf: lb, blend: 'over' });
        let c = 0; for (let i = splash.length - 1; i >= 0; i--) { const q = splash[i]; q.t += dt; if (q.t > 0.36) { splash.splice(i, 1); continue; } if (c < 40) sb.data.set([q.x, q.y, q.t, q.s], c++ * 4); }
        if (c) g.draw(sp, {}, scene, { verts: 30, count: c, buf: sb, blend: 'add' });
        g.draw(rn, { uHalf: env.half, uRain: v.rain }, scene, { verts: 6, count: 300, blend: 'add' });
        return { post: { bloom: 0.7, threshold: 0.55, exposure: 1.15, ca: 0.003 } };
      },
      dispose() { g.free(wave); },
    };
  },
};
