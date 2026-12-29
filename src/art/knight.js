// 剣を地面に突き立てた騎士。右半身の輪郭点だけを書き、左右反転で全身にする。
import { inflate } from '../inflate.js';

const STEEL = '#8f9bb0', DARK = '#4a5468', CLOTH = '#27356e', LEATHER = '#4b3528';

const fold = (freq, amp, sway = 0) => (x, y, d, h) => ({ h: h + (Math.sin(x * freq + Math.sin(y * 0.012) * sway) + 0.45 * Math.sin(x * freq * 2.3 + y * 0.01)) * amp * Math.min(1, d / 14), m: 0 });
const lames = (step, y0) => (x, y, d, h) => { const t = ((y - y0) / step) % 1; return { h: h + (t < 0 ? 0 : t) * 7 }; };

const parts = [
  // マント(左右一体)
  { color: CLOTH, r: 26, z: 0.5, trim: 9, pts: [[250, 226], [390, 226], [446, 300], [470, 480], [492, 700], [512, 930, 0], [470, 912], [440, 934], [404, 910], [366, 930], [320, 908], [274, 930], [236, 910], [200, 934], [170, 912], [128, 930, 0], [148, 700], [170, 480], [194, 300]], fn: fold(0.085, 11, 1.4) },
  // 脚
  { mirror: 1, color: DARK, r: 30, pts: [[326, 500], [410, 500], [414, 590], [402, 668], [352, 668], [334, 590]] },
  { mirror: 1, color: STEEL, r: 26, trim: 5, pts: [[350, 520], [413, 512], [418, 590], [404, 650], [376, 640], [352, 650], [342, 590]], base: 8 },
  { mirror: 1, color: STEEL, r: 28, trim: 5, pts: [[350, 690], [404, 690], [413, 760], [398, 850], [392, 896], [356, 896], [350, 850], [343, 760]], base: 4, fn: (x, y, d, h) => ({ h: h + Math.max(0, 9 - Math.abs(x - 378) * 1.1) }) },
  { mirror: 1, color: STEEL, r: 22, trim: 5, pts: [[344, 664], [362, 640], [378, 628, 0], [396, 640], [412, 664], [400, 694], [378, 716, 0], [356, 694]], base: 20 },
  { mirror: 1, color: STEEL, r: 20, trim: 4, pts: [[352, 884], [394, 884], [408, 916], [430, 944], [434, 964, 0], [348, 964, 0], [346, 920]], base: 10, fn: lames(17, 884) },
  // 腰布と腰の装甲
  { color: '#2c3d86', r: 18, z: 0.6, trim: 6, pts: [[288, 430, 0], [352, 430, 0], [362, 560], [368, 690, 0], [320, 724, 0], [272, 690, 0], [278, 560]], base: 6, fn: fold(0.13, 5, 0.8) },
  { mirror: 1, color: STEEL, r: 26, trim: 6, pts: [[340, 424], [386, 416], [420, 470], [436, 552, 0], [394, 578], [350, 548, 0], [342, 480]], base: 16, fn: lames(38, 424) },
  // 胴
  { color: STEEL, r: 48, z: 0.9, trim: 6, pts: [[258, 226], [320, 238], [382, 226], [412, 272], [404, 330], [382, 392], [374, 424, 0], [320, 440], [266, 424, 0], [258, 392], [236, 330], [228, 272]], base: 14, fn: (x, y, d, h) => ({ h: h + Math.max(0, 10 - Math.abs(x - 320) * 0.45) + (y > 344 ? ((y - 344) % 25) * 0.32 : 0) - (Math.abs(y - (344 - Math.abs(x - 320) * 0.3)) < 2.4 ? 7 : 0) }) },
  { color: '#6d5626', r: 11, pts: [[258, 408], [320, 418], [382, 408], [388, 432], [320, 446], [252, 432]], base: 36, metal: 0.4 },
  // 胸の紋章
  { color: '#e2b45c', r: 9, k: 0, pts: [[320, 262], [330, 288], [352, 298], [330, 308], [320, 340], [310, 308], [288, 298], [310, 288]], base: 58 },
  // 腕
  { mirror: 1, color: DARK, r: 24, pts: [[408, 288], [456, 292], [464, 350], [456, 408], [420, 408], [408, 350]], base: 12 },
  { mirror: 1, color: STEEL, r: 22, trim: 4, pts: [[420, 338], [462, 334], [466, 372], [452, 398], [424, 396]], base: 18 },
  { mirror: 1, color: STEEL, r: 22, trim: 5, pts: [[462, 396], [448, 440], [400, 470], [356, 484], [342, 456], [374, 428], [420, 388]], base: 34 },
  { mirror: 1, color: STEEL, r: 19, trim: 4, pts: [[424, 378], [452, 372], [474, 392], [470, 424], [444, 436], [420, 416]], base: 46 },
  // 剣
  { color: '#b9c6da', r: 17, z: 0.8, k: 0, pts: [[302, 500], [338, 500], [336, 900], [320, 962], [304, 900]], base: 44, fn: (x, y, d, h) => ({ h: h - (Math.abs(x - 320) < 4 && y < 800 ? 6 : 0) }) },
  { color: '#d9a94c', r: 10, pts: [[236, 486, 0], [262, 494], [320, 490], [378, 494], [404, 486, 0], [396, 512], [352, 512], [320, 524], [288, 512], [244, 512]], base: 56 },
  { color: LEATHER, r: 10, k: 0, pts: [[310, 420], [330, 420], [331, 494], [309, 494]], base: 52, metal: 0.1, fn: (x, y, d, h) => ({ h: h + Math.sin((y + x * 0.5) * 0.7) * 2 }) },
  { color: '#d9a94c', r: 13, pts: [[320, 392], [336, 406], [320, 424], [304, 406]], base: 58 },
  { mirror: 1, color: DARK, r: 13, trim: 3, pts: [[306, 446], [332, 440], [352, 448], [356, 476], [334, 486], [308, 482]], base: 64, fn: (x, y, d, h) => ({ h: h + Math.abs(Math.sin((y - 440) * 0.28)) * 4 }) },
  // 肩当て: 3段重ね
  { mirror: 1, color: STEEL, r: 26, trim: 5, pts: [[402, 280], [448, 266], [486, 304], [492, 352, 0], [452, 340], [410, 330]], base: 36 },
  { mirror: 1, color: STEEL, r: 30, trim: 6, pts: [[388, 246], [440, 234], [482, 270], [496, 318, 0], [448, 308], [398, 300]], base: 48 },
  { mirror: 1, color: STEEL, r: 32, trim: 6, pts: [[368, 218], [418, 200], [466, 228], [490, 280, 0], [440, 272], [388, 274]], base: 60 },
  // 首と兜
  { color: STEEL, r: 18, trim: 5, pts: [[270, 212], [320, 190], [370, 212], [378, 236], [320, 262], [262, 236]], base: 50 },
  { mirror: 1, color: '#e2b45c', r: 9, pts: [[350, 132, 0], [382, 108], [404, 62], [408, 26, 0], [424, 78], [406, 132], [366, 158, 0]], base: 40 },
  { color: STEEL, r: 44, z: 0.95, pts: [[320, 62], [352, 74], [368, 112], [366, 158], [350, 196], [320, 218, 0], [290, 196], [274, 158], [272, 112], [288, 74]], base: 56 },
  { color: STEEL, r: 26, trim: 4, k: 0.7, pts: [[320, 112], [364, 122], [364, 160], [348, 196], [320, 222, 0], [292, 196], [276, 160], [276, 122]], base: 74, fn: (x, y, d, h) => ({ h: h + Math.max(0, 13 - Math.abs(x - 320) * 0.7) }) },
  // 目のスリット
  { mirror: 1, color: '#05070d', r: 6, z: -1, k: 0.4, pts: [[326, 146], [356, 134], [355, 143], [328, 156]], base: 84, metal: 0 },
  { mirror: 1, color: '#05070d', r: 4, z: -1, k: 0.2, pts: [[331, 172], [335, 171], [335, 198], [331, 200]], base: 84, metal: 0 },
  { mirror: 1, color: '#05070d', r: 4, z: -1, k: 0.2, pts: [[340, 170], [344, 168], [342, 190], [340, 191]], base: 84, metal: 0 },
  { color: '#e2b45c', r: 8, k: 0.5, pts: [[320, 40, 0], [330, 84], [328, 116], [320, 134, 0], [312, 116], [310, 84]], base: 90 },
];

export const knight = (g) => g.memo('knight', () => {
  const data = inflate(640, 1024, parts), o = { w: 640, h: 1024 };
  return { data, col: g.texture(data.color, o), nrm: g.texture(data.normal, o), sdf: g.texture(data.sdf, o) };
});

// 騎士を使うシェーダー共通の部品
export const KNIGHT = `uniform sampler2D uCol,uNrm,uSdf;
const vec2 KH=vec2(.5125,.82);const vec2 KC=vec2(0.,-.012);
vec2 kuv(vec2 p){return (p-KC)/(2.*KH)+.5;}
float kin(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
// 輪郭までの距離(P座標。内側が正)
float ksd(vec2 p){vec2 u=kuv(p);vec2 c=clamp(u,.002,.998);vec4 s=texture(uSdf,c);
  float a=(s.r-.5)*255./1024.*1.64,b=(s.g-.5)*1020./1024.*1.64;float d=abs(s.r-.5)<.47?a:b;return d-length((u-c)*2.*KH);}
vec4 kcol(vec2 p){vec2 u=kuv(p);return texture(uCol,u)*kin(u);}
vec3 knor(vec4 n){vec2 q=n.xy*2.-1.;return vec3(q,sqrt(max(0.,1.-dot(q,q))));}
// 2枚の絵(色・法線)だけから陰影を付ける。環境の映り込みは法線の向きで決まる縞で近似
vec3 klit(vec4 c,vec4 nn,vec2 p,vec3 rimC,float rimA){vec3 N=knor(nn);float m=nn.a;
  vec3 al=c.rgb/max(c.a,.001);al*=al;al*=.86+.28*fbm3(p*38.);
  vec3 L=normalize(vec3(-.55,.62,.6)),V=vec3(0,0,1),H=normalize(L+V);
  float df=max(dot(N,L),0.),sp=pow(max(dot(N,H),0.),mix(12.,60.,m));
  vec3 R=reflect(-V,N);
  float env=smoothstep(.1,.5,R.y)*.75+.5*smoothstep(.06,.0,abs(R.y-.12+.05*sin(R.x*7.)))+.12*smoothstep(0.,-.8,R.y);
  vec3 col=al*(vec3(.085,.10,.15)+df*vec3(1.15,1.08,1.)*mix(1.,.65,m));
  col+=al*env*m*vec3(.75,.88,1.15)*1.25;
  col+=sp*mix(.06,1.5,m)*(al+.15);
  float rim=pow(1.-N.z,2.2);
  col+=rimC*rimA*rim*smoothstep(-.2,.7,N.x+.25*N.y)*(.3+al);
  col+=vec3(.10,.2,.5)*rim*smoothstep(.1,.8,-N.x)*.45;
  col*=mix(.4,1.,smoothstep(-.85,-.1,p.y));
  return col;}
`;
