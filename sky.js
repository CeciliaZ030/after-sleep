// Two skies. Every place has an hour above it and the hour of the opposite shore in every surface.
// One analytic sky is drawn on the dome, baked for mirrors, and sampled directly through doors.
import * as T from 'three'
const {sin,cos,PI:pi}=Math,arc=pi/4,V=T.Vector3

// The film grade is inverted for every brand colour, so a hex named here is the hex on screen.
export const LIFT=[.026,.019,.024],GAIN=[1.004,.993,.968]
const curve=c=>Math.pow((c*(1.89*c+.205))/(c*(1.87*c+.765)+.275),.4545)
export function ink(hex,gain=1){
 const n=new T.Color(hex).convertLinearToSRGB().toArray()
 return new V(...n.map((v,j)=>{let a=0,b=9,y=Math.min(.978,Math.max(0,(v-LIFT[j])/GAIN[j]));for(let k=0;k<34;k++){let m=(a+b)/2;curve(m)<y?a=m:b=m}return a*gain}))
}
const glsl=hex=>{let v=ink(hex);return `vec3(${v.toArray().map(x=>x.toFixed(5)).join(',')})`}
export const TONES=`
const vec3 PEARL=${glsl(0xf4e3d9)},IVORY=${glsl(0xf6eadf)},BLUSH=${glsl(0xebc0af)},CORAL=${glsl(0xe87868)},
 CYAN=${glsl(0x94b8cb)},ORBITAL=${glsl(0x416ca3)},COBALT=${glsl(0x233d69)},NIGHT=${glsl(0x1c171d)};
`
// zenith, upper air, low air, horizon light, below · lit cloud · sun azimuth and height from the shore · stars, cloud, horizon falloff, sun
const H=(clock,c,lit,sun,k)=>({clock,c:c.map(x=>ink(x)),lit:ink(lit),sun,k})
export const HOURS=[
 H('23:12',[0x223a66,0x3f69a0,0x8fb2c8,0xf0c6b2,0x274a7c],0xf4dcc6,[-.42,.05],[.45,.42,8,.5]),
 H('00:12',[0x1a161c,0x1c2a4c,0x2c5c99,0xa9d2df,0x173665],0x3f6494,[.5,.03],[1,.12,26,.2]),
 H('01:12',[0xa9c0cc,0xd3d9d6,0xf3e7dc,0xf8dccb,0xa3bcc6],0xfffaf1,[.7,.3],[0,.5,7,.6]),
 H('02:12',[0x1b191f,0x29262f,0x5f4c50,0xeba88c,0x20304a],0xa8766a,[-.3,.02],[.75,.3,11,.4]),
 H('03:12',[0x11151f,0x162844,0x28507f,0xe3a088,0x11203a],0x35588a,[.36,.01],[1,.16,34,.1]),
 H('04:12',[0x3f6ba4,0x6b9dc7,0xb4d6e0,0xf6eadf,0x4783b0],0xfff6e8,[-.75,.42],[0,1,9,.7]),
 H('05:12',[0x1b3560,0x2b5a98,0x77aed0,0xf2ead9,0x1f4a7e],0x87acca,[.12,.03],[.5,.2,19,.6]),
 H('06:12',[0x35609a,0x73a8ca,0xdcd0c6,0xf6c9ae,0x4f80a6],0xfbe2cf,[-.215,.135],[0,.66,8,.9]),
 H('00:00',[0x15182b,0x1f4072,0x4d86b8,0xf0d2bd,0x1b3b6b],0x6f98bd,[0,.05],[.9,.3,15,.4]),
]
export const time={value:0}
const five=()=>Array.from({length:5},()=>new V())
const sky=(p)=>({[p+'h']:{value:five()},[p+'l']:{value:new V()},[p+'s']:{value:new V(0,.1,-1)},[p+'k']:{value:new T.Vector4()}})
const bakeA=new T.WebGLRenderTarget(512,256,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping})
const bakeB=new T.WebGLRenderTarget(1536,768,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping})
export const U={...sky('a'),...sky('b'),t:time,hereMap:{value:bakeA.texture},otherMap:{value:bakeB.texture},
 agree:{value:0},hand:{value:new V(0,-99,0)},haze:{value:.0045},view:{value:new T.Vector2(1280,720)}}

export const NOISE=`
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*noise(p)+.26*noise(p*2.03+7.)+.14*noise(p*4.1+3.)+.07*noise(p*8.3)+.03*noise(p*17.1);}
`
export const SKY=NOISE+`
float starfield(vec3 d,float t){
 vec3 p=d*118.,i=floor(p),f=fract(p)-.5;float h=hash(i),s=0.;
 if(h>.972){float m=pow((h-.972)/.028,5.);s=(.2+2.6*m)*smoothstep(.26,.0,length(f-.24*(vec3(hash(i+3.),hash(i+5.),hash(i+9.))-.5)))*(.72+.28*sin(t*(1.+h*2.)+h*900.));}
 return s;
}
// The four point glint from the Atlas cover. Few, slow, never a field of effects.
float glint(vec3 d,float t){
 vec3 p=d*9.,i=floor(p);float h=hash(i+41.);if(h<.93)return 0.;
 vec3 c=normalize(i+.5),u=normalize(cross(c,vec3(.02,1.,.01))),v=cross(u,c);
 vec2 q=vec2(dot(d-c,u),dot(d-c,v))*110.;float r=(.35+.65*fract(h*77.))*(.65+.35*sin(t*.7+h*600.));
 float a=max(0.,1.-length(q)*.32/r);return a*a*(exp(-abs(q.x)*9.)+exp(-abs(q.y)*9.)+.8*exp(-dot(q,q)*8.));
}
vec3 skyAt(vec3 d,vec3 h[5],vec3 lit,vec3 s,vec4 k,float t){
 float y=d.y;
 vec3 c=mix(h[2],h[1],smoothstep(.0,.21,y));c=mix(c,h[0],smoothstep(.13,.74,y));
 float az=.5+.5*dot(normalize(d.xz+vec2(1e-4)),normalize(s.xz+vec2(1e-4)));
 float g=clamp(exp(-abs(y)*k.z)*(.24+.76*az*az),0.,1.);c=mix(c,h[3],g);
 c.g*=1.+.95*g*(1.-g)*clamp((h[3].r-h[3].g)/max(h[3].r,.01),0.,1.);c.b*=1.-.1*g; // blue meets blush through pearl, never through violet
 if(y>0.&&k.y>.01){
  vec3 p=vec3(d.x,d.y*2.7,d.z)*3.3+vec3(t*.006,0.,t*.004);
  float f=fbm(p),th=mix(.66,.4,k.y)+y*.62+.09*smoothstep(.09,.0,y),a=smoothstep(th,th+.075,f);
  if(a>0.){float l=clamp((f-fbm(p+s*.2+vec3(0.,.24,0.)))*3.6+.46,0.,1.);
   vec3 shade=mix(h[1],h[2],.6);c=mix(c,mix(shade,lit,l*l*(3.-2.*l)),a*mix(.5,.96,k.y)*smoothstep(.0,.05,y));}
   c.g*=1.+2.*a*(1.-a*mix(.5,.96,k.y))*clamp((lit.r-lit.g)/max(lit.r,.01),0.,1.)*smoothstep(.0,.05,y);
  float cirrus=fbm(vec3(d.x*3.+d.z,y*26.+d.x*3.,d.z*3.)+4.);c=mix(c,mix(h[2],lit,.45),smoothstep(.5,.78,cirrus)*.3*exp(-abs(y-.13)*8.));
 }
 c+=lit*k.w*(pow(max(dot(d,s),0.),1400.)*5.+pow(max(dot(d,s),0.),90.)*.10);
 c=mix(c,h[4],smoothstep(.0,-.26,y));
 if(y<0.){float g=hash(floor(vec2(atan(d.x,d.z)*160.,1.6/min(y,-.004))));c+=h[3]*step(.975,g)*.8*exp(y*9.)*az;}
 return c;
}
vec3 stars(vec3 d,float n,float t){return n>.01&&d.y>-.02?IVORY*(starfield(d,t)*n*smoothstep(-.02,.22,d.y)+glint(d,t)*n*2.4*smoothstep(.05,.3,d.y)):vec3(0.);}
`
export const SKYU='uniform vec3 ah[5],al,as,bh[5],bl,bs;uniform vec4 ak,bk;\n'
// Shared by every surface. here() is the sky above. other() is the sky it remembers.
export const COMMON=TONES+`
uniform sampler2D hereMap,otherMap;uniform float t,haze;uniform vec3 hand,as,al,bs,bl;uniform vec4 ak,bk;
`+SKY+`
vec2 equi(vec3 d){return vec2(atan(d.x,-d.z)*.1591549+.5,asin(clamp(d.y,-1.,1.))*.3183099+.5);}
vec3 here(vec3 d,float l){return texture2DLodEXT(hereMap,equi(d),l).rgb;}
vec3 other(vec3 d,float l){return texture2DLodEXT(otherMap,equi(d),l).rgb;}
vec3 otherSharp(vec3 d){return other(d,0.)+stars(d,bk.x,t);}
vec3 air(vec3 c,vec3 w){vec3 d=w-cameraPosition;float r=length(d);d/=r;float down=smoothstep(.02,.45,-d.y);d.y=max(d.y,.035);return mix(c,mix(here(d,1.5),here(vec3(d.x,-.4,d.z),3.),down),1.-exp(-pow(r*haze,1.35)));}
// Two temperatures. Shade is orbital blue, light is pearl. The hour only decides how much of each.
vec3 light(vec3 n){vec3 a=here(vec3(0.,.8,-.2),7.),b=here(normalize(vec3(as.x,.14,as.z)),5.);float day=dot(a,vec3(.3,.45,.25)),low=dot(b,vec3(.3,.45,.25));
 vec3 s=normalize(vec3(as.x,0.,as.z)),L=normalize(s*.55+vec3(-s.z,0.,s.x)*-.45+vec3(0.,.75,0.));float k=smoothstep(-.35,.95,dot(n,L));
 float e=.30+.46*min(day,1.6)+.16*min(low,1.8);k*=k*.96;vec3 c=mix(mix(COBALT,ORBITAL,.62+.2*n.y)*(.55+.6*e),PEARL*1.12,k);c.g*=1.+.44*k*(1.-k);return c*e+mix(BLUSH,IVORY,.55)*min(low,1.4)*.14*pow(max(dot(n,s),0.),2.);}
float reach(vec3 w,float r){float d=distance(w,hand);return exp(-d*d/(r*r));}
`
export const VERT=`varying vec3 W,N,P;void main(){vec4 p=vec4(position,1.);vec3 n=normal;P=position;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
 vec4 w=modelMatrix*p;W=w.xyz;N=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`
export function paint(frag,{vert=VERT,uniforms={},...rest}={}){
 return new T.ShaderMaterial({uniforms:{...U,...uniforms},vertexShader:vert,fragmentShader:COMMON+'varying vec3 W,N,P;\n'+frag,...rest})
}

// ---- dome
const domeWhich={value:0}
export const dome=new T.Mesh(new T.SphereGeometry(700,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{...U,which:domeWhich},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:TONES+SKY+SKYU+`uniform float t,which;varying vec3 dir;void main(){vec3 d=normalize(dir);
 gl_FragColor=vec4(which<.5?skyAt(d,ah,al,as,ak,t)+stars(d,ak.x,t):skyAt(d,bh,bl,bs,bk,t)+stars(d,bk.x,t),1.);}`}))
dome.renderOrder=-10;dome.frustumCulled=false
// A reflection pass is photographed under the other hour.
export function underOther(f){domeWhich.value=1;f();domeWhich.value=0}

// ---- hours
const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),bakeScene=new T.Scene(),bakeWhich={value:0}
bakeScene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...U,which:bakeWhich},depthTest:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:TONES+SKY+SKYU+`uniform float t,which;varying vec2 u;void main(){float a=(u.x-.5)*6.2831853,e=(u.y-.5)*3.14159265;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));
 gl_FragColor=vec4(which<.5?skyAt(d,ah,al,as,ak,t):skyAt(d,bh,bl,bs,bk,t),1.);}`})))
let baked=-9,moved=9,ready=false
export function bake(ren,force=false){
 if(!force&&ready&&moved<.0004&&Math.abs(time.value-baked)<.5)return
 const old=ren.getRenderTarget()
 for(let [k,r] of [bakeA,bakeB].entries()){bakeWhich.value=k;ren.setRenderTarget(r);ren.render(bakeScene,flat)}
 ren.setRenderTarget(old);baked=time.value;moved=0;ready=true
}
// Weights of the nine hours at a place. Each shore holds its own hour, then the walk between shores turns the clock.
function weights(x,z){
 let a=((Math.atan2(x,-z)/arc)%8+8)%8,i=Math.floor(a),f=T.MathUtils.smoothstep(a-i,.3,.7),r=Math.hypot(x,z),w=Array(9).fill(0),c=1-T.MathUtils.smoothstep(r,36,74)
 w[i]+=(1-f)*(1-c);w[(i+1)%8]+=f*(1-c);w[8]=c
 return {w,a:Math.atan2(x,-z)*(1-c)}
}
const goal={A:null,B:null},state={agree:0}
function blend(w,a){
 const o={h:five(),l:new V(),s:new V(),k:new T.Vector4()}
 w.forEach((q,j)=>{if(!q)return;const h=HOURS[j];h.c.forEach((c,m)=>o.h[m].addScaledVector(c,q));o.l.addScaledVector(h.lit,q)
 const az=a+h.sun[0];o.s.add(new V(sin(az)*cos(h.sun[1]),sin(h.sun[1]),-cos(az)*cos(h.sun[1])).multiplyScalar(q));o.k.add(new T.Vector4(...h.k).multiplyScalar(q))})
 o.s.normalize();return o
}
export function hourAt(x,z,dt,agree=0,yaw=0,pick={a:-1,b:-1}){
 state.agree=dt===null?agree:state.agree+(agree-state.agree)*(1-Math.exp(-dt*.9))
 U.agree.value=state.agree;
 let {w,a}=weights(x,z),o=Array(9).fill(0);const only=k=>o.map((_,j)=>+(j===k))
 const zero=o;if(pick.a>=0)w=only(pick.a)
 // The Atelier stands between shores, so its floor holds the day.
 o=zero.slice();w.forEach((q,j)=>{o[j===8?5:(j+4)%8]+=q*(1-state.agree);o[j]+=q*state.agree});if(pick.b>=0)o=zero.map((_,j)=>+(j===pick.b))
 const ease=dt===null?1:1-Math.exp(-dt*1.7)
 for(let [p,s] of [['a',blend(w,a)],['b',blend(o,a)]]){
  // Water cools what it keeps.
  if(p==='b')s.h.forEach(c=>c.multiply(new V(.76+.24*state.agree,1,1.18-.18*state.agree)))
  U[p+'h'].value.forEach((c,j)=>{moved+=c.distanceTo(s.h[j])*ease;c.lerp(s.h[j],ease)})
  U[p+'l'].value.lerp(s.l,ease);U[p+'s'].value.lerp(s.s,ease).normalize();U[p+'k'].value.lerp(s.k,ease)
 }
}
export function staticSky(i,a=0){const s=blend(HOURS.map((_,j)=>+(j===i)),a);return {dh:{value:s.h},dl:{value:s.l},ds:{value:s.s},dk:{value:s.k}}}
