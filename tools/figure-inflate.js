// README の図「平面図形の膨張」: 輪郭 → 距離 → 高さ → 法線 → 照明 を横に並べて描く
import { knight, KNIGHT } from '../src/art/knight.js';
export default { id: 'figure-inflate', params: {}, views: 0, create(g, env) {
  const k = knight(g), p = g.program(`in vec2 uv;${KNIGHT}uniform vec2 uHalf;
void main(){vec2 p=toP(uv);float W=uHalf.x*2./5.;float i=floor((p.x+uHalf.x)/W);p.x=mod(p.x+uHalf.x,W)-W*.5;p*=.93;vec4 c=kcol(p),n=texture(uNrm,kuv(p));vec3 bg=vec3(.006,.009,.02);vec3 k=bg;
if(i<.5)k=mix(bg,vec3(.85),c.a);
else if(i<1.5){float d=ksd(p);k=vec3(.5+.5*sin(d*170.))*(d>0.?vec3(1.,.55,.15):vec3(.08,.2,.5))*(d>0.?1.:exp(d*9.)*.8);}
else if(i<2.5)k=mix(bg,vec3(pow(n.z,1.6)*1.1),c.a);
else if(i<3.5)k=mix(bg,pow(knor(n)*.5+.5,vec3(2.2)),c.a);
else k=mix(bg,klit(c,n,p,vec3(.5,.7,1.2),1.),c.a);
k+=vec3(.05,.07,.12)*smoothstep(W*.5-.004,W*.5,abs(p.x/.93));o=vec4(k,1);}`);
  return { frame(f) { g.draw(p, { uCol: k.col, uNrm: k.nrm, uSdf: k.sdf, uHalf: env.half }, f.scene); return { post: { raw: 0, bloom: 0.1, grade: 0, ca: 0 } }; } };
} };
