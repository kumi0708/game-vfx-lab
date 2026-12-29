// 共通の舞台。主役を描いた1枚の画像を、床の線で上下に折り返して映り込みを作る(3Dの反射計算はしない)。
const FS = `in vec2 uv;uniform sampler2D uActor;uniform float uFloor,uReflect;uniform vec3 uGlow;uniform vec2 uGlowPos;
void main(){vec2 p=toP(uv);
float hz=uFloor+.16;
vec3 wall=mix(vec3(.004,.007,.018),vec3(.009,.019,.055),exp(-dot((p-vec2(.35,.45))*vec2(.75,.95),(p-vec2(.35,.45))*vec2(.75,.95))));
wall+=vec3(.02,.012,.035)*exp(-length(p-vec2(-1.3,.2))*1.6);
wall*=.85+.3*fbm3(p*1.7+3.);
float dy=hz-p.y;
vec3 fl=mix(vec3(.007,.011,.024),vec3(.002,.003,.007),sat(dy*1.2));
// 床の石目: 奥ほど詰まるよう y を逆数で引き伸ばすだけ
vec2 fp=vec2(p.x/(dy+.32),1./(dy+.32))*2.2;
fl*=.75+.55*fbm3(fp*vec2(3.,2.));
vec2 g=abs(fract(fp*.9)-.5);fl*=1.-.35*smoothstep(.488,.5,max(g.x,g.y));
vec3 c=mix(wall,fl,smoothstep(-.07,.09,dy));
// 光源が床と壁に落とす明かり
vec2 q=p-vec2(uGlowPos.x,uFloor);
c+=uGlow*(.16*exp(-dot(q*vec2(.95,3.6),q*vec2(.95,3.6))*1.4)*smoothstep(.12,-.1,p.y-uFloor)*(.6+.8*fbm3(fp*4.))+.035*exp(-length(p-uGlowPos)*1.5));
float d=uFloor-p.y;
if(d>0.){vec4 r=vec4(0);float w=0.;float j=h21(gl_FragCoord.xy);
 for(int i=0;i<10;i++){float a=(float(i)+j)/10.*2.-1.;float k=1.-abs(a)*.6;
  vec2 s=vec2(p.x+a*(.01+d*.07)+(vn(fp*9.)-.5)*.02,uFloor+d*(1.+a*.03));
  r+=texture(uActor,toUV(s))*k;w+=k;}
 r/=w;float f=uReflect*exp(-d*2.6);c=c*(1.-r.a*f)+r.rgb*f;
}
vec4 a=texture(uActor,uv);
o=vec4(c*(1.-a.a)+a.rgb,1.);}`;

export class Stage {
  constructor(g) { this.g = g; this.p = g.program(FS); }
  draw(actor, out, { floor = -0.74, reflect = 0.42, glow = [0, 0, 0], glowPos = [0, 0] } = {}) {
    this.g.draw(this.p, { uActor: actor, uFloor: floor, uReflect: reflect, uGlow: glow, uGlowPos: glowPos }, out);
  }
}
