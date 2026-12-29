// すべてのシェーダーで共有する GLSL。座標 P は画面中央が原点、縦方向がおよそ -1〜1。
export const HEAD = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uRes;      // 描画先の画素数
uniform float uScale;   // 1.0 = 何画素か
uniform float uTime;
uniform vec2 uPtr;      // ポインター(P座標)
uniform int uView;      // 0:完成 1〜:途中経過の表示
uniform int uFirst;
#define PI 3.14159265
#define TAU 6.2831853
#define sat(x) clamp(x,0.,1.)
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec4 h14(float p){vec4 q=fract(vec4(p)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float fbm3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
// 尾根状ノイズ: 稲妻や炎の筋に使う
float ridge(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*(1.-abs(vn(p)*2.-1.));p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
vec2 curl(vec2 p){float e=.08;float a=vn(p+vec2(0,e))-vn(p-vec2(0,e)),b=vn(p+vec2(e,0))-vn(p-vec2(e,0));return vec2(a,-b)/(2.*e);}
// ボロノイ: x=辺までの距離 y=中心までの距離 zw=セル番号
vec4 voro(vec2 p,float j){vec2 n=floor(p),f=fract(p),mg=vec2(0),mr=vec2(0);float md=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+.5+(h22(n+g)-.5)*j-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  float e=9.;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),r=g+.5+(h22(n+g)-.5)*j-f;vec2 q=r-mr;if(dot(q,q)>1e-5)e=min(e,dot(.5*(mr+r),normalize(q)));}
  return vec4(e,sqrt(md),n+mg);}
float sdSeg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)));}
float sdBox(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
vec3 rainbow(float t){return .5+.5*cos(TAU*(t+vec3(0.,.33,.67)));}
// 温度 0〜1 を黒体放射風の色へ
vec3 heat(float t){t=max(t,0.);return vec3(1.,.32,.055)*smoothstep(0.,.45,t)*1.1+vec3(1.1,.75,.18)*smoothstep(.32,.8,t)*1.5+vec3(.9,.9,.8)*smoothstep(.72,1.2,t)*2.;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec2 toP(vec2 u){return (u-.5)*uRes/uScale;}
vec2 toUV(vec2 p){return p*uScale/uRes+.5;}
vec4 clip(vec2 p){return vec4(p*uScale/uRes*2.,0.,1.);}
vec2 corner(int i){return vec2(i==1||i==2||i==4?1.:-1.,i==2||i==4||i==5?1.:-1.);}
// 散らばる星
float stars(vec2 p,float d){vec2 i=floor(p),f=fract(p);vec2 r=h22(i);float k=h21(i+9.7);float b=step(1.-d,k);
  vec2 q=f-.2-.6*r;float s=length(q);return b*(exp(-s*s*900.)+.25*exp(-s*s*90.)+.25*exp(-abs(q.x)*60.)*exp(-abs(q.y)*400.)+.25*exp(-abs(q.y)*60.)*exp(-abs(q.x)*400.))*(.6+.4*sin(uTime*2.+r.x*50.));}
`;

export const FULL_VS = `#version 300 es
precision highp float;
out vec2 uv;
void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=q;gl_Position=vec4(q*2.-1.,0.,1.);}
`;
