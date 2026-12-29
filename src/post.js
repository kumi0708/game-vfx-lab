// 仕上げ: HDR の明るい部分を縮小→拡大でにじませ(ブルーム)、色収差・トーンマップ・周辺減光・粒子感を加える。
const DOWN = `in vec2 uv;uniform sampler2D uSrc;uniform vec2 uTexel;uniform float uTh;
vec3 s(vec2 d){return min(texture(uSrc,uv+d*uTexel).rgb,vec3(40.));}
void main(){vec3 c=s(vec2(0))*.125;
c+=(s(vec2(-2,2))+s(vec2(2,2))+s(vec2(-2,-2))+s(vec2(2,-2)))*.03125;
c+=(s(vec2(0,2))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(-2,0)))*.0625;
c+=(s(vec2(-1,1))+s(vec2(1,1))+s(vec2(-1,-1))+s(vec2(1,-1)))*.125;
if(uTh>0.){float b=max(c.r,max(c.g,c.b));c*=smoothstep(uTh*.6,uTh*1.8,b);}
o=vec4(c,1.);}`;
const UP = `in vec2 uv;uniform sampler2D uSrc,uBase;uniform vec2 uTexel;
void main(){vec3 c=vec3(0);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(x==0?2.:1.)*(y==0?2.:1.)/16.;c+=texture(uSrc,uv+vec2(x,y)*uTexel).rgb*w;}
o=vec4(texture(uBase,uv).rgb+c*.72,1.);}`;
const FINAL = `in vec2 uv;uniform sampler2D uSrc,uBloom;uniform float uBloomAmt,uExposure,uCA,uFlash,uGrade;uniform vec2 uShake;uniform int uRaw;
vec3 aces(vec3 x){return sat((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));}
void main(){vec2 u=uv+uShake;
if(uRaw==1){o=vec4(pow(sat(texture(uSrc,uv).rgb),vec3(1./2.2)),1.);return;}
vec2 d=u-.5;vec3 c;float k=uCA*dot(d,d);
c.r=texture(uSrc,u-d*k).r;c.g=texture(uSrc,u).g;c.b=texture(uSrc,u+d*k).b;
c+=texture(uBloom,u).rgb*uBloomAmt;
c+=uFlash;
c=aces(c*uExposure);
c=pow(c,vec3(1./2.2));
c=mix(c,c*c*(3.-2.*c),.22*uGrade);
c*=1.-.55*uGrade*smoothstep(.25,.95,length(d*vec2(1.,.9))*1.25);
c+=(h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.018;
o=vec4(c,1.);}`;

export class Post {
  constructor(g) {
    this.g = g;
    this.down = g.program(DOWN);
    this.up = g.program(UP);
    this.final = g.program(FINAL);
    this.mips = [];
  }
  resize(w, h) {
    this.mips.forEach((m) => { this.g.free(m.d); this.g.free(m.u); });
    this.mips = [];
    for (let i = 0; i < 6; i++) {
      w = Math.max(2, w >> 1); h = Math.max(2, h >> 1);
      this.mips.push({ d: this.g.target(w, h), u: this.g.target(w, h) });
    }
  }
  run(src, { bloom = 0.35, threshold = 0.8, exposure = 1, ca = 0.004, flash = 0, shake = [0, 0], grade = 1, raw = 0 } = {}, out = null) {
    const { g, mips } = this;
    if (!raw) {
      let s = src;
      mips.forEach((m, i) => { g.draw(this.down, { uSrc: s, uTexel: [1 / s.w, 1 / s.h], uTh: i ? 0 : threshold }, m.d); s = m.d; });
      for (let i = mips.length - 2; i >= 0; i--) {
        g.draw(this.up, { uSrc: s, uBase: mips[i].d, uTexel: [1 / s.w, 1 / s.h] }, mips[i].u);
        s = mips[i].u;
      }
      this.last = s;
    }
    g.draw(this.final, { uSrc: src, uBloom: raw ? src : this.last, uBloomAmt: bloom * 0.42, uExposure: exposure, uCA: ca, uFlash: flash, uShake: shake, uGrade: grade, uRaw: raw }, out);
  }
}
