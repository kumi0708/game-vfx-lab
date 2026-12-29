// 渦のポータル: 円を対数らせんでねじった縞だけで吸い込みを描く。
// 横向きは「x を cos で割って潰し、奥の層ほど横へずらす」2D変形で表す。
import { ease } from '../util.js';

const COMMON = `uniform float uOpen,uTwist,uSpeed,uYaw,uSuck;
const vec2 C=vec2(0.,.12);const float R0=.6;
// 層ごとの平面座標。z が大きいほど奥にあり、傾けたときに横へずれる
vec2 plane(vec2 p,float z){vec2 q=p-C;q.x+=z*sin(uYaw);q.x/=max(abs(cos(uYaw)),.06);return q/max(uOpen,.001);}
`;
const FS = `in vec2 uv;${COMMON}
// 円周方向のノイズを半径の対数でねじる。継ぎ目が出ないよう角度は単位ベクトルで渡す
float streak(vec2 q,float f,float tw,float sp,float sd){float r=length(q)+1e-4;float a=atan(q.y,q.x)+tw*log(r)+uTime*sp;vec2 d=vec2(cos(a),sin(a));return fbm(d*f+vec2(log(r)*1.3+uTime*uSuck,sd));}
float arms(vec2 q,float n,float tw,float sp,float ph){float r=length(q)+1e-4;return .5+.5*cos(n*(atan(q.y,q.x)+tw*log(r)+uTime*sp)+ph);}
void main(){vec2 p=toP(uv);
vec2 q=plane(p,0.);float r=length(q);float ang=atan(q.y,q.x);
float wob=(fbm(vec2(cos(ang),sin(ang))*2.2+uTime*.35)-.5)*.09;
float R=R0+wob;
vec3 teal=vec3(.10,.85,.80),vio=vec3(.52,.13,1.),white=vec3(.8,1.,1.);
vec3 col=vec3(0);float a=0.;
float s1=streak(q,3.2,uTwist,uSpeed,0.);
if(uView==1){o=vec4(vec3(fract((ang+uTwist*log(r+1e-4)+uTime*uSpeed)/TAU*8.))*smoothstep(1.,.98,r/R0*.9),1);return;}
if(uView==2){o=vec4(vec3(s1*s1*1.4)*smoothstep(1.35,.9,r/R0),1);return;}
// 内側: 奥行きの違う4層を重ねる
float mask=smoothstep(R,R-.03,r);
if(mask>0.){vec3 in_=mix(vec3(.018,.004,.05),vec3(.002,.004,.018),smoothstep(0.,.6,r));
 for(int i=3;i>=0;i--){float z=.09+float(i)*.13;vec2 k=plane(p,-z)*(1.+z*.9);float kr=length(k);
  float ar=pow(arms(k,2.,uTwist*1.05,uSpeed*(1.+float(i)*.18),float(i)*.9),2.2);
  float st=streak(k,4.+float(i)*1.7,uTwist,uSpeed*(1.+float(i)*.2),float(i)*7.);
  float lit=pow(st*1.5,4.2)*(.10+.62*ar)*smoothstep(.02,.4,kr+.12);
  vec3 cc=mix(vio,teal,smoothstep(.25,.75,arms(k,1.,uTwist*.8,uSpeed*.6,float(i)*.6+1.)));
  in_+=cc*lit*(1.25-float(i)*.2);
  in_+=vec3(.8,.85,1.)*stars(rot(uTime*uSpeed*.35+float(i))*k*(9.+float(i)*4.),.35)*(.35+.65*smoothstep(.6,.1,kr));}
 float cr=length(plane(p,-.62)*1.5);
 in_+=white*exp(-cr*cr*260.)*1.1+teal*exp(-cr*11.)*.18;
 in_*=.45+.8*smoothstep(.0,.8,r/R);
 col=in_*mask;a=mask;}
if(uView==3){o=vec4(col,1);return;}
// 縁: 細い筋を束ねた光の輪。外へほどける
float e=(r-R);
float fil=pow(streak(q,5.5,uTwist*.75,uSpeed*1.25,3.)*1.5,3.5);
float fil2=pow(streak(q,9.,uTwist*.6,uSpeed*1.6,11.)*1.5,4.);
float side=smoothstep(-.9,.9,sin(ang*1.-.6+uTime*.22));
vec3 rc=mix(vio,teal,side);
float band=exp(-abs(e)*(e>0.?13.:17.));
col+=rc*band*(.06+.75*fil+.6*fil2);
col+=mix(rc,white,.65)*exp(-abs(e+.02)*70.)*(.12+.9*fil);
col+=rc*exp(-max(e,0.)*4.5)*step(0.,e)*fil2*.28;
col*=smoothstep(0.,.12,uOpen);
if(uView==4){o=vec4(rc*band*(.22+1.7*fil+1.2*fil2)+mix(rc,white,.65)*exp(-abs(e+.02)*70.)*(.5+1.6*fil),1);return;}
// 台座: 潰した円を重ねるだけ
vec2 b=(p-vec2(0.,-.76))*vec2(1.,3.4);float br=length(b);
float up=length((p-vec2(0.,-.715))*vec2(1.,3.4));
vec4 ped=vec4(0);
float body=smoothstep(.335,.33,min(br,max(up,abs(p.x)>.33?9.:0.)));
if(p.y<-.70&&br<.34||up<.33){vec3 pc=mix(vec3(.012,.016,.03),vec3(.05,.07,.11),smoothstep(-.33,.2,p.x)*step(.33,up));
 if(up<.33){pc=vec3(.012,.017,.034)*(1.+.6*fbm3(b*9.));pc+=teal*(smoothstep(.012,.0,abs(up-.24))+smoothstep(.006,.0,abs(up-.29))*.6+smoothstep(.02,.0,abs(up-.265))*step(.5,fract(atan(b.y,b.x)/TAU*36.))*.35)*uOpen*.9;
  pc+=mix(vio,teal,.6)*exp(-up*7.)*.25*uOpen;pc+=vec3(.2,.3,.4)*smoothstep(.02,0.,abs(up-.322))*.5;}
 ped=vec4(pc,1.);}
col=col*(1.-ped.a*(1.-a)*.0)+ped.rgb*(1.-a);a=max(a,ped.a);
o=vec4(col,a);}`;
// 塵: 軌道の外側から中心へ、同じらせん式に乗って落ちる
const DV = `out vec2 q;out vec4 c;${COMMON}
void main(){float id=float(gl_InstanceID);vec4 r=h14(id+1.);float L=fract(uTime*(.05+.12*r.y)*(.5+uSpeed)+r.x);
float rad=mix(1.15,.03,pow(L,.8))*R0*(1.+.3*r.z);float a=r.w*TAU-uTwist*log(rad)-uTime*uSpeed;
float z=smoothstep(R0,.0,rad)*.30;vec2 g=vec2(cos(a),sin(a))*rad*uOpen;
vec2 t=vec2(-sin(a),cos(a));g.x*=cos(uYaw);t.x*=cos(uYaw);g.x+=z*sin(uYaw);t=normalize(t);
q=corner(gl_VertexID);float s=(.0022+.005*r.z*r.z);vec2 pos=C+g+t*q.x*s*(2.5+6.*uSpeed)+vec2(-t.y,t.x)*q.y*s;
c=vec4(mix(vec3(.6,.35,1.),vec3(.55,1.,.95),r.y),smoothstep(0.,.15,L)*smoothstep(1.,.8,L)*uOpen*(1.5-.9*smoothstep(R0*.7,0.,rad)));gl_Position=clip(pos);}`;
const DF = `in vec2 q;in vec4 c;void main(){float d=length(q);o=vec4(c.rgb*c.a*smoothstep(1.,0.,d)*smoothstep(1.,0.,d),0.);}`;

export default {
  id: 'vortex-portal', accent: '#5fe6d8', views: 4,
  params: { open: [0, 1, 1], twist: [0.5, 5, 2.4], speed: [0, 2, 0.8], suck: [0, 1.5, 0.45] },
  create(g) {
    const main = g.program(FS), dust = g.program(DF, DV);
    let yaw = 0, target = 0, open = 0;
    return {
      frame({ t, dt, p, v, actor }) {
        if (p.down) target = Math.max(-1.25, Math.min(1.25, target + (p.x - p.px) * 1.4));
        else if (p.idle > 2.5) target = Math.sin(t * 0.55) * 0.95;
        yaw = ease(yaw, target, 5, dt);
        open = ease(open, v.open, 2.4, dt);
        const u = { uOpen: open, uTwist: v.twist, uSpeed: v.speed, uSuck: v.suck, uYaw: yaw };
        g.draw(main, u, actor);
        g.draw(dust, u, actor, { verts: 6, count: 700, blend: 'add' });
        const k = open * (0.9 + 0.1 * Math.sin(t * 3));
        return { stage: { floor: -0.78, reflect: 0.5, glow: [0.35 * k, 0.55 * k, 1.1 * k], glowPos: [0, 0.1] }, post: { bloom: 0.42, threshold: 0.7, ca: 0.006 } };
      },
    };
  },
};
