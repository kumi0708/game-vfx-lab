// 砕ける鏡: 衝突点を中心に輪状に置いた種点でボロノイ分割し、放射状の割れ目を作る。
// 破片は「自分の種点が最寄りになる画素だけを残した四角形」。最後は時間を巻き戻して元に戻す。
import { rng, smooth, clamp } from '../util.js';

const N = 72;
const COM = `const int N=${N};uniform vec2 uSeed[N];const vec2 C=vec2(0.,.1);const float R=.62;
// i番目の破片の縁までの距離(内側が正)
float cellEdge(vec2 p,int i){vec2 a=uSeed[i];float e=9.;for(int j=0;j<N;j++){if(j==i)continue;vec2 b=uSeed[j],d=a-b;e=min(e,dot(p-(a+b)*.5,d)/length(d));}return e;}`;
// 鏡に映る月夜の湖。水平線で折り返して波で揺らすだけ
const IMG = `in vec2 uv;void main(){vec2 p=(uv*2.-1.);
vec3 c;float hz=-.18;float wy=p.y;vec2 q=p;float water=step(p.y,hz);
if(water>.5){float d=hz-p.y;q.y=2.*hz-p.y;q.x+=(vn(vec2(p.x*5.,p.y*46.+uTime*1.6))-.5)*(.03+d*.22);q.y+=(vn(vec2(p.x*9.+4.,p.y*60.-uTime))-.5)*d*.18;}
c=mix(vec3(.42,.11,.62),vec3(.012,.03,.16),smoothstep(-.2,.75,q.y));c+=vec3(.05,.30,.55)*exp(-pow((q.y-.12-.12*sin(q.x*2.+1.))*4.,2.))*.7;
float au=fbm(vec2(q.x*2.3+q.y*.8,q.y*.7+uTime*.03));c+=vec3(.05,.55,.62)*pow(au,3.)*smoothstep(.0,.5,q.y)*2.;
c+=vec3(.9,.95,1.)*stars(q*13.,.4)*smoothstep(0.,.4,q.y);
vec2 m=q-vec2(.14,.42);float mo=smoothstep(.2,.192,length(m))*smoothstep(.165,.185,length(m-vec2(-.075,.05)));
c+=vec3(1.,.97,.85)*mo*1.7+vec3(.45,.42,.75)*exp(-length(m)*4.2)*.75;
float cl=fbm(q*vec2(2.2,5.)+vec2(uTime*.04,0));c=mix(c,vec3(.45,.24,.62)+.35*exp(-length(m)*3.),smoothstep(.55,.85,cl)*.55*smoothstep(-.2,.3,q.y));
float m1=hz+.10+.2*fbm(vec2(q.x*2.1+3.,1.))*smoothstep(-.4,1.,abs(q.x));float m2=hz+.015+.085*fbm(vec2(q.x*7.,4.))+.06*smoothstep(.45,1.,abs(q.x));
c=mix(c,vec3(.10,.09,.30),smoothstep(m1+.004,m1-.004,q.y));
float pine=m2+.05*pow(abs(fract(q.x*15.)-.5)*2.,1.)*h11(floor(q.x*15.)+2.);c=mix(c,vec3(.012,.018,.07),smoothstep(pine+.004,pine-.004,q.y));
if(water>.5){c=c*.62+vec3(.01,.03,.09);float gl=vn(vec2(p.x*22.,p.y*90.+uTime*3.));c+=vec3(.9,.9,1.)*smoothstep(.76,.95,gl)*exp(-pow((p.x-.14)*4.5,2.))*.9;}
o=vec4(c,1);}`;
const FRAME = `// 金の額縁: 円環の距離から断面の丸みと彫り模様を作る
vec4 frame(vec2 p){vec2 q=p-C;float r=length(q),a=atan(q.y,q.x);float w=.034;float d=abs(r-R-w)-w;if(d>.004)return vec4(0);
float u=(r-R)/(2.*w);float h=cos((u-.5)*PI);float orn=sin(a*72.)*.5+.5;float bead=smoothstep(.25,.75,u)*smoothstep(.95,.7,u);
vec2 n2=normalize(q)*sin((u-.5)*PI)*1.1+vec2(-sin(a),cos(a))*cos(a*72.)*.45*bead;vec3 N=normalize(vec3(n2,.75));
vec3 L=normalize(vec3(-.5,.7,.5));float df=sat(dot(N,L)),sp=pow(sat(dot(N,normalize(L+vec3(0,0,1)))),40.);
vec3 g=vec3(.62,.36,.10)*(.10+df*.9)*(.65+.35*orn)+vec3(1.,.8,.45)*sp*1.1;g+=vec3(.35,.2,.7)*pow(1.-N.z,2.)*.4*sat(-N.y+.4);
float al=smoothstep(.003,-.001,d);return vec4(g*al,al);}`;
const BACK = `in vec2 uv;uniform sampler2D uImg;uniform float uOpen,uCrack,uGlow,uTm;uniform vec2 uHit;${COM}${FRAME}
void main(){vec2 p=toP(uv);vec2 q=p-C;float r=length(q);float ed=smoothstep(R+.004,R-.004,r);
vec3 c=vec3(0);
if(uView==1){o=vec4(texture(uImg,q/R*.5+.5).rgb*ed,1);return;}
if(uView==2){int b=0;float m=9.;for(int i=0;i<N;i++){float d=distance(p,uSeed[i]);if(d<m){m=d;b=i;}}float e=cellEdge(p,b);o=vec4((.25+.75*rainbow(h11(float(b))))*smoothstep(0.,.008,e)*ed+vec3(1)*smoothstep(.012,.008,m),1);return;}
// 割れた奥にある別の星空: 渦を巻く紫の雲と日食
float tw=2.2*(1.-exp(-uTm*.8));vec2 k=rot(1.6*log(r+.12)+uTm*.25+tw)*q;
float n=fbm(k*4.+2.),m=fbm(k*vec2(9.,9.)+n*2.);
vec3 s=vec3(.012,.003,.035)+vec3(.30,.04,.75)*pow(n,2.2)*1.25+vec3(.85,.15,.9)*pow(m,4.)*1.1;s*=smoothstep(.0,.3,r)*.9+.2;
s+=stars(q*12.+3.,.4)*.9+stars(q*21.,.3)*vec3(.7,.7,1.2)*.7;
float er=length(q-vec2(0.,.0));float R2=.17;s=mix(s,vec3(.004,.001,.01),smoothstep(R2,R2-.01,er));
float wob=fbm3(vec2(atan(q.y,q.x)*1.2,uTime*.5))*.03;s+=vec3(1.,.42,.16)*exp(-abs(er-R2-wob)*46.)*1.15+vec3(1.,.85,.7)*exp(-abs(er-R2)*190.)*1.6;
vec2 fq=rot(-.42)*q;s+=vec3(1.,.5,.35)*exp(-abs(fq.y)*70.)*exp(-abs(fq.x)*3.2)*.8;
vec3 img=texture(uImg,q/R*.5+.5).rgb;
c=mix(img,s,uOpen);
if(uOpen<.5&&uCrack>0.){int b=0;float md=9.;for(int i=0;i<N;i++){float d=distance(p,uSeed[i]);if(d<md){md=d;b=i;}}
 float e=cellEdge(p,b);float reach=smoothstep(0.,.08,uCrack*1.5-distance(p,uHit));
 vec2 sh=(h22(vec2(b,3))-.5)*.05*reach;c=texture(uImg,(q+sh)/R*.5+.5).rgb*(1.-.25*reach*h11(float(b)));
 c+=vec3(.7,.85,1.2)*smoothstep(.0055,.0,e)*reach*1.3+vec3(.4,.2,.9)*smoothstep(.03,0.,e)*reach*.25;}
// 面を滑る映り込みの光
c+=vec3(.35,.4,.6)*smoothstep(.1,.0,abs(fract((q.x+q.y*.55)*.42-uTime*.09)-.5)-.03)*.16*(1.-uOpen);
c*=ed;float al=ed;
// 渦が額の外へもれる
float ou=max(r-R,0.);float leak=pow(fbm(k*3.),2.)*exp(-ou*5.)*uOpen*uGlow;c+=vec3(.42,.08,1.1)*leak*1.3*(1.-ed);
vec4 f=frame(p);c=c*(1.-f.a)+f.rgb;al=max(al,f.a);o=vec4(c,al);}`;
const SV = `${COM}out vec2 src;flat out int id;flat out vec4 lt;uniform float uT,uForce;uniform vec2 uHit;
void main(){int n=gl_InstanceID;id=n;vec2 s=uSeed[n];vec4 r=h14(float(n)*2.3+7.);float far=distance(s,uHit);float sz=.05+.26*smoothstep(0.,.8,far);
vec2 q=corner(gl_VertexID)*sz;src=s+q;vec2 d=(s-uHit)/(far+.04);
float t=max(0.,uT-far*.12);float dr=1.-exp(-t*2.6);float sl=t*.05;
vec2 v=(d*(.35+.7*r.x)+vec2(r.y-.5,r.z-.35)*.3)*uForce;vec2 pos=s+v*(dr*.62+sl)+vec2(0,.02)*sin(uT*1.3+r.w*6.)*dr;
float a=(r.y-.5)*3.4*(dr+sl*2.);float fl=cos((r.z-.5)*5.5*(dr+sl*4.));
vec2 w=rot(a)*(rot(-r.w*3.)*((rot(r.w*3.)*q)*vec2(1.,fl)));
gl_Position=clip(pos+w);lt=vec4(fl,r.x,dr,step(length(s-C),R+.06));}`;
const SF = `${COM}in vec2 src;flat in int id;flat in vec4 lt;uniform sampler2D uImg;
void main(){vec2 q=src-C;float r=length(q);float e=min(cellEdge(src,id),R-r);if(e<0.||lt.w<.5)discard;
vec2 sh=(h22(vec2(id,3))-.5)*.05+vec2(lt.x-1.,lt.y-.5)*.35*lt.z;
vec3 c=texture(uImg,clamp((q+sh)/R*.5+.5,0.,1.)).rgb*(.55+.45*abs(lt.x));
float tilt=abs(lt.x);c=mix(c,vec3(.42,.52,.75)*(.25+.5*vn(q*9.+float(id))),.4*(1.-tilt)*lt.z);
c+=vec3(.7,.9,1.25)*smoothstep(.02,.0,abs(fract(dot(q,vec2(1.3,.8))*1.7+lt.x*1.8+lt.y)-.5)-.05)*.16*lt.z;
c+=vec3(.75,.95,1.3)*smoothstep(.0075,.001,e)*(.45+.6*lt.y)+vec3(.35,.2,.85)*smoothstep(.03,.0,e)*.3;
float al=smoothstep(0.,.0025,e);o=vec4(c*al,al);}`;
const DV = `out vec2 q;out vec4 c;uniform float uT,uForce;uniform vec2 uHit;void main(){float id=float(gl_InstanceID);vec4 r=h14(id+3.);float t=uT;float a=r.x*TAU;
vec2 pos=uHit+vec2(cos(a),sin(a))*(.1+1.5*r.y)*(1.-exp(-t*(1.2+r.z*2.)))*.8*uForce+vec2(0,-.03*t*t);q=corner(gl_VertexID);float s=.0025+.009*r.w*r.w*r.w;
c=vec4(mix(vec3(.7,.85,1.3),vec3(1.1,.55,1.3),r.z),step(.001,t)*(.4+1.6*pow(abs(sin(t*(2.+4.*r.y)+id)),6.)));gl_Position=clip(pos+rot(id+t)*q*s*vec2(1.,.6));}`;
const DF = `in vec2 q;in vec4 c;void main(){float d=abs(q.x)+abs(q.y);o=vec4(c.rgb*c.a*smoothstep(1.,.5,d),0.);}`;

export default {
  id: 'mirror-fracture', accent: '#a78bff', views: 2,
  params: { force: [0.2, 2, 1], slow: [0.1, 1.5, 0.8], hold: [1, 6, 3.4], calm: [0.5, 4, 1.8] },
  create(g) {
    const img = g.program(IMG), back = g.program(BACK), shard = g.program(SF, SV), dust = g.program(DF, DV), rt = g.target(1024, 1024);
    let s = 0, hit = [0.12, 0.18], n = 0, tm = 0; const seeds = new Float32Array(N * 2);
    const make = () => { // 衝突点に近いほど細かい輪に種を置く
      const R = rng(41 + n * 13); let i = 0;
      [[0.05, 5], [0.14, 9], [0.27, 12], [0.45, 14], [0.68, 15], [0.98, 17]].forEach(([r, m]) => { const o = R() * 7; for (let k = 0; k < m; k++) { const a = o + ((k + (R() - 0.5) * 0.7) / m) * 6.2832, q = r * (0.8 + R() * 0.42); seeds[i++] = hit[0] + Math.cos(a) * q; seeds[i++] = hit[1] + Math.sin(a) * q; } });
    };
    make();
    return {
      frame({ dt, p, v, view, actor }) {
        const c0 = v.calm, b0 = c0 + 0.55, e0 = b0 + v.hold, r0 = e0 + 1.1;
        s += dt;
        if (p.clicked && s < c0) { const dx = p.x, dy = p.y - 0.1, l = Math.max(1, Math.hypot(dx, dy) / 0.5); hit = [dx / l, 0.1 + dy / l]; make(); s = c0; } else if (p.clicked && s > b0 + 0.4 && s < e0) s = e0;
        if (s > r0 + 0.6) { s = 0; n++; const a = n * 2.4; hit = [Math.cos(a) * 0.2, 0.1 + Math.sin(a) * 0.2]; make(); }
        const crack = smooth(c0, b0, s), broken = s > b0 && s < r0;
        // 巻き戻し: 破片の時刻そのものを 0 に戻す
        const fwd = (s - b0) * v.slow, T = s < e0 ? fwd : v.hold * v.slow * Math.pow(1 - clamp((s - e0) / 1.1), 2.2);
        const flash = Math.exp(-Math.abs(s - b0) * 8) * (s > b0 ? 1 : 0) + Math.exp(-Math.abs(s - r0) * 8) * 0.7;
        tm = Math.max(0, T);
        g.draw(img, {}, rt);
        const u = { uImg: rt, uSeed: seeds, uHit: hit, uCrack: s > r0 ? 1 - clamp((s - r0) * 3) : crack, uOpen: broken ? 1 : 0, uGlow: Math.min(1, tm * 1.5), uTm: tm, uT: tm, uForce: v.force };
        g.draw(back, u, actor);
        if (broken && !view) { g.draw(dust, u, actor, { verts: 6, count: 320, blend: 'add' }); g.draw(shard, u, actor, { verts: 6, count: N, blend: 'over' }); }
        const k = broken ? 0.7 + flash : 0.18;
        return { stage: { reflect: 0.4, glow: [0.55 * k, 0.25 * k, 1.2 * k], glowPos: [0, 0.1] }, post: { bloom: 0.5, threshold: 0.75, ca: 0.005 + flash * 0.03, flash: flash * 0.1, shake: [Math.sin(s * 91) * flash * 0.007, Math.cos(s * 83) * flash * 0.007] } };
      },
      dispose() { g.free(rt); },
    };
  },
};
