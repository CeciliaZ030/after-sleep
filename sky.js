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
float sq(float x){return x*x;}
const vec3 PEARL=${glsl(0xf4e3d9)},IVORY=${glsl(0xf6eadf)},BLUSH=${glsl(0xe6b7ae)},CORAL=${glsl(0xe87868)},
 MILK=${glsl(0xf8f4ec)},FOAM=${glsl(0xd2e6df)},ROSE=${glsl(0xe0c6c4)},APRICOT=${glsl(0xe39f80)},STEEL=${glsl(0x86abc8)},CREAM=${glsl(0xf5d8b6)},
 CYAN=${glsl(0x82b5d1)},ORBITAL=${glsl(0x416ca3)},COBALT=${glsl(0x233d69)},NIGHT=${glsl(0x1c171d)};
`
// zenith, upper air, low air, horizon light, below · lit cloud · sun azimuth and height from the shore · stars, cloud, horizon falloff, sun
const H=(clock,c,lit,sun,k)=>({clock,c:c.map(x=>ink(x)),lit:ink(lit),sun,k})
export const HOURS=[
 H('23:12',[0x4f7fbc,0x82b5d1,0xebc4ba,0xf09a80,0x4a80b8],0xf8e2d2,[-.42,.05],[.10,.42,8,.6]),
 H('00:12',[0x3a66a4,0x5f97cb,0x9fcfe2,0xf6d9c2,0x3f78b2],0xc3dae2,[.5,.03],[.55,.2,20,.3]),
 H('01:12',[0x82b5d1,0xb6d7e2,0xf4e3d9,0xf6c6b0,0x7fb0cc],0xfffaf1,[.7,.3],[0,.5,7,.6]),
 H('02:12',[0xe0806f,0xea9b88,0xf0b9a6,0xf9dcc8,0x6f9ccb],0xf8e0cf,[-.3,.05],[.12,.35,9,.6]),
 H('03:12',[0x3c67a3,0x5590c8,0x8cc2dc,0xf3a890,0x3f70a8],0xb4ccda,[.36,.03],[.5,.22,22,.3]),
 H('04:12',[0x4a8ac8,0x78b5dc,0xb2dcea,0xf6e6d6,0x4a92c6],0xfff6e8,[-.75,.42],[0,1,9,.7]),
 H('05:12',[0x4a80bd,0x78b2d8,0xb0d8e6,0xf7dcc6,0x4c86bc],0xd3e2e6,[.12,.03],[.18,.24,26,.45]),
 H('06:12',[0x5590c8,0x88bfdc,0xecc5b8,0xf5a98c,0x5f9ac4],0xfbe2cf,[-.215,.135],[0,.66,8,.9]),
 H('00:00',[0x4176b4,0x6ca6d4,0xb8d8e2,0xf5b8a0,0x4280ba],0xf3e0d2,[.62,.07],[.35,.36,11,.45]),
]
// The same nine places under the stars. Never black, never violet. Each keeps its own ember on the horizon.
// The third pair is the moon.
export const NIGHTS=[
 H('23:12',[0x0c1a38,0x173563,0x336899,0xec9276,0x0c2142],0x5e8fb6,[-.36,.33],[1,.24,15,.5]),
 H('00:12',[0x0b1c3d,0x1b4075,0x4286b6,0xc9e4e0,0x0d2547],0x78a9c6,[.52,.42],[1,.2,17,.5]),
 H('01:12',[0x11244a,0x285284,0x5f9cbf,0xf6dcc2,0x122d54],0x93b8cb,[.62,.36],[.9,.3,13,.5]),
 H('02:12',[0x0e1c3c,0x2a4a74,0xb8776b,0xf2a07e,0x10274a],0xe59a80,[-.62,.34],[1,.26,11,.5]),
 H('03:12',[0x091630,0x132d57,0x2d5d90,0xf28f70,0x0b1e3c],0x4d7da6,[.5,.40],[1,.16,20,.5]),
 H('04:12',[0x0d264d,0x1f5388,0x5099c0,0xe0efe6,0x0f305b],0xa6cbd8,[-.66,.40],[.9,.62,13,.5]),
 H('05:12',[0x0b203d,0x185574,0x4ca3b2,0xeaf0da,0x0d2e4e],0x8cc4c8,[.40,.44],[1,.2,18,.5]),
 H('06:12',[0x0f2146,0x265384,0x7aa9c2,0xf7b797,0x112c51],0xa9c2cc,[-.40,.36],[.9,.4,12,.5]),
 H('00:00',[0x0b1a38,0x193868,0x3f78a9,0xf2bd9f,0x0c2242],0x6d9bbd,[.55,.38],[1,.24,15,.5]),
]
// 0 is day, 1 is night. goal is what the person asked for. Everything drawn follows U.night.
export const nightfall={goal:0,value:0}
const DUSK=new V(.098,.182,.29)
export const time={value:0}
const five=()=>Array.from({length:5},()=>new V())
const sky=(p)=>({[p+'h']:{value:five()},[p+'l']:{value:new V()},[p+'s']:{value:new V(0,.1,-1)},[p+'k']:{value:new T.Vector4()}})
const bakeA=new T.WebGLRenderTarget(512,256,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping})
const bakeB=new T.WebGLRenderTarget(1536,768,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping})
export const WIND=`uniform vec3 wind;
vec2 breeze(){return wind.xy*wind.z;}`
const bakeC=new T.WebGLRenderTarget(512,256,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping})
export const U={night:{value:0},dusk:{value:new V(1,1,1)},...sky('c'),keptMap:{value:bakeC.texture},wind:{value:new V(1,0,0)},...sky('a'),...sky('b'),t:time,hereMap:{value:bakeA.texture},otherMap:{value:bakeB.texture},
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
// The river. A band of far stars across the sky, with dark water in it.
uniform float night;
vec3 river(vec3 d){
 const vec3 pole=vec3(.62,.50,-.604);float b=dot(d,pole);vec3 q=d*2.6;
 float bend=fbm(q+3.)-.45,x=(b+bend*.24)/.21,core=exp(-x*x);if(core<.01)return vec3(0.);
 float dust=fbm(d*7.+vec3(0.,b*9.,0.)),lane=smoothstep(.40,.60,fbm(d*5.3+11.)+.22*exp(-x*x*9.));
 vec3 c=mix(ORBITAL*.55,CYAN*.42,dust)*core*(.30+1.1*dust*dust)+mix(BLUSH,IVORY,.4)*.26*exp(-x*x*4.5)*smoothstep(.38,.75,dust);
 return c*(1.-.82*lane*exp(-x*x*1.6));
}
// Three depths of stars. Near ones have a colour and a cross, far ones are only dust in the river.
vec3 cosmos(vec3 d,float t){
 vec3 c=vec3(0.);float b=dot(d,vec3(.62,.50,-.604)),band=exp(-sq(b/.24));
 for(int i=0;i<3;i++){float n=i==0?64.:i==1?150.:300.;vec3 p=d*n,k=floor(p),f=fract(p)-.5;float h=hash(k+float(i)*31.),lim=i==0?.965:i==1?mix(.955,.90,band):mix(.965,.80,band);
  if(h<lim)continue;float m=(h-lim)/(1.-lim),e=hash(k+7.);vec3 o=(vec3(hash(k+3.),hash(k+5.),hash(k+9.))-.5)*.5;
  float r=length(f-o),s=(.22+2.6*pow(m,5.))*smoothstep(i==0?.16:.24,.0,r)*(.74+.26*sin(t*(.6+2.*e)+e*90.));
  c+=s*(e<.12?mix(CORAL,IVORY,.35):e<.42?mix(CYAN,IVORY,.4)*1.1:IVORY)*(i==2?.75:1.35);}
 return c;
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
  if(a>0.){float l=clamp((f-fbm(p+s*.2+vec3(0.,.24,0.)))*3.6+.46,0.,1.);l*=l*(3.-2.*l);
   float q=a*mix(.5,.96,k.y)*smoothstep(.0,.05,y);c=mix(c,mix(mix(h[1],h[2],.6),lit,l),q);
   q*=l;c.g*=1.+.7*q*(1.-q)*clamp((lit.r-lit.g)/max(lit.r,.01),0.,1.);}
  float cirrus=fbm(vec3(d.x*3.+d.z,y*26.+d.x*3.,d.z*3.)+4.);c=mix(c,mix(h[2],lit,.45),smoothstep(.5,.78,cirrus)*.3*exp(-abs(y-.13)*8.));
 }
 if(night>.001&&y>-.05)c+=river(d)*night*smoothstep(-.02,.30,y);
 c+=(night>.5?vec3(.0):lit)*k.w*(pow(max(dot(d,s),0.),1400.)*3.4+pow(max(dot(d,s),0.),90.)*.10);
 c=mix(c,h[4],smoothstep(.0,-.26,y));
 return c;
}
vec3 stars(vec3 d,float n,float t){if(night>.5)return d.y>-.02?(cosmos(d,t)*smoothstep(-.01,.25,d.y)+IVORY*glint(d,t)*2.2*smoothstep(.05,.3,d.y))*(night*2.-1.):vec3(0.);return n>.01&&d.y>-.02?IVORY*(starfield(d,t)*n*smoothstep(-.02,.22,d.y)+glint(d,t)*n*2.4*smoothstep(.05,.3,d.y)):vec3(0.);}

// A moon with a near face. m is where it hangs.
vec3 moon(vec3 c,vec3 d,vec3 m,float t){
 const float R=.052;float k=dot(d,m);if(k<.9)return c;
 vec3 u=normalize(cross(m,vec3(0.,1.,0.))),v=cross(u,m);vec2 q=vec2(dot(d,u),dot(d,v))/R;float r=length(q),e=fwidth(r)+1e-4;
 float a=1.-smoothstep(1.-e,1.+e,r);vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));
 float seas=fbm(n*2.1+5.),pit=noise(n*9.),day=smoothstep(-.34,.62,dot(n,normalize(vec3(-.72,.42,.52))));
 vec3 s=mix(MILK,mix(STEEL,ROSE,.4),smoothstep(.40,.60,seas)*.75)*(.9+.2*pit)*(.05+1.5*day)+CYAN*.10*(1.-day);
 c+=mix(CYAN,PEARL,.5)*(.36*exp(-max(r-1.,0.)*1.5)+.10*exp(-max(r-1.,0.)*.35))*(1.-a)+IVORY*.12*exp(-sq((r-3.1)*22.));
 return mix(c,s,a);
}
`
export const SKYU='uniform vec3 ah[5],al,as,bh[5],bl,bs;uniform vec4 ak,bk;\n'
// Shared by every surface. here() is the sky above. other() is the sky it remembers.
export const COMMON=TONES+WIND+`
uniform sampler2D hereMap,otherMap,keptMap;uniform vec3 dusk;uniform float t,haze;uniform vec3 hand,as,al,bs,bl;uniform vec4 ak,bk;
`+SKY+`
vec2 equi(vec3 d){return vec2(atan(d.x,-d.z)*.1591549+.5,asin(clamp(d.y,-1.,1.))*.3183099+.5);}
// Night falls on every surface in air(). shine() keeps its light through it. Skies seen in a surface already have their own night.
vec3 shine(vec3 c){return c/dusk;}
vec3 here(vec3 d,float l){return shine(texture2DLodEXT(hereMap,equi(d),l).rgb);}
vec3 other(vec3 d,float l){return shine(texture2DLodEXT(otherMap,equi(d),l).rgb);}
// The day, kept inside a thing. By day it is simply the other sky.
vec3 kept(vec3 d,float l){return shine(texture2DLodEXT(keptMap,equi(d),l).rgb);}
vec3 otherSharp(vec3 d){return other(d,0.)+shine(stars(d,bk.x,t));}
// Surfaces keep their own hue. Distance takes contrast from them, never colour.
vec3 vivid(vec3 c,float k){float l=dot(c,vec3(.25,.6,.15));return max(mix(vec3(l),c,k),0.);}
vec3 air(vec3 c,vec3 w){c=vivid(c*dusk,1.28);vec3 d=w-cameraPosition;float r=length(d);d/=r;float down=smoothstep(.02,.45,-d.y);d.y=max(d.y,.035);return mix(c,dusk*mix(here(d,1.5),here(vec3(d.x,-.4,d.z),3.),down),1.-exp(-pow(r*haze,1.35)));}
// Two temperatures. Shade is orbital blue, light is pearl. The hour only decides how much of each.
vec3 light(vec3 n){vec3 a=here(vec3(0.,.8,-.2),7.),b=here(normalize(vec3(as.x,.14,as.z)),5.);float day=mix(dot(a,vec3(.3,.45,.25)),.55,night),low=mix(dot(b,vec3(.3,.45,.25)),.8,night);
 vec3 s=normalize(vec3(as.x,0.,as.z)),L=normalize(s*.55+vec3(-s.z,0.,s.x)*-.45+vec3(0.,.75,0.));float k=smoothstep(-.35,.95,dot(n,L));
 float e=.46+.36*min(day,1.6)+.16*min(low,1.8);k*=k*.96;k=mix(k,pow(k,1.7)*1.05,night);vec3 c=mix(mix(COBALT,ORBITAL,.86+.12*n.y)*(.55+.6*e),PEARL*1.12,k);c.g*=1.+.44*k*(1.-k);return c*e*mix(1.,.55+.75*k,night)+mix(BLUSH,IVORY,.55)*min(low,1.4)*.14*sq(max(dot(n,s),0.));}
float reach(vec3 w,float r){float d=distance(w,hand);return exp(-d*d/(r*r));}
`
export const VERT=`varying vec3 W,N,P;void main(){vec4 p=vec4(position,1.);vec3 n=normal;P=position;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
 vec4 w=modelMatrix*p;W=w.xyz;N=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`
export function paint(frag,{vert=VERT,uniforms={},...rest}={}){
 return new T.ShaderMaterial({uniforms:{...U,...uniforms},vertexShader:WIND+vert,fragmentShader:COMMON+'varying vec3 W,N,P;\n'+frag,...rest})
}

// ---- dome
const domeWhich={value:0}
export const dome=new T.Mesh(new T.SphereGeometry(700,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{...U,which:domeWhich},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:TONES+SKY+SKYU+`uniform float t,which;varying vec3 dir;void main(){vec3 d=normalize(dir);
 vec3 c=which<.5?skyAt(d,ah,al,as,ak,t)+stars(d,ak.x,t):skyAt(d,bh,bl,bs,bk,t)+stars(d,bk.x,t);if(night>.5)c=mix(c,moon(c,d,which<.5?as:bs,t),night*2.-1.);gl_FragColor=vec4(c,1.);}`}))
dome.renderOrder=-10;dome.frustumCulled=false
// A reflection pass is photographed under the other hour.
export function underOther(f){domeWhich.value=1;f();domeWhich.value=0}

// ---- hours
const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),bakeScene=new T.Scene(),bakeWhich={value:0}
const keptNight={value:0}
const bakeQuad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...U,which:bakeWhich},depthTest:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:TONES+SKY+SKYU+`uniform vec3 ch[5],cl,cs;uniform vec4 ck;uniform float t,which;varying vec2 u;void main(){float a=(u.x-.5)*6.2831853,e=(u.y-.5)*3.14159265;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));
 gl_FragColor=vec4(which<.5?skyAt(d,ah,al,as,ak,t):which<1.5?skyAt(d,bh,bl,bs,bk,t):skyAt(d,ch,cl,cs,ck,t),1.);}`}));bakeScene.add(bakeQuad)
let baked=-9,moved=9,ready=false
export function bake(ren,force=false){
 if(!force&&ready&&moved<.0004&&Math.abs(time.value-baked)<.5)return
 const old=ren.getRenderTarget()
 for(let [k,r] of [bakeA,bakeB,bakeC].entries()){bakeWhich.value=k;bakeQuad.material.uniforms.night=k===2?keptNight:U.night;ren.setRenderTarget(r);ren.render(bakeScene,flat)}
 ren.setRenderTarget(old);baked=time.value;moved=0;ready=true
}
// Weights of the nine hours at a place. Each shore holds its own hour, then the walk between shores turns the clock.
function weights(x,z){
 let a=((Math.atan2(x,-z)/arc)%8+8)%8,i=Math.floor(a),f=T.MathUtils.smoothstep(a-i,.3,.7),r=Math.hypot(x,z),w=Array(9).fill(0),c=1-T.MathUtils.smoothstep(r,36,74)
 w[i]+=(1-f)*(1-c);w[(i+1)%8]+=f*(1-c);w[8]=c
 return {w,a:Math.atan2(x,-z)*(1-c)}
}
const state={agree:0}
const clear=[ink(0x82b5d1),ink(0xd2e6df),ink(0xf4e3d9),ink(0xf6eadf),ink(0x82b5d1)]
function blend(w,a,table=HOURS){
 const o={h:five(),l:new V(),s:new V(),k:new T.Vector4()}
 w.forEach((q,j)=>{if(!q)return;const h=table[j];h.c.forEach((c,m)=>o.h[m].addScaledVector(c,q));o.l.addScaledVector(h.lit,q)
 const az=a+h.sun[0];o.s.add(new V(sin(az)*cos(h.sun[1]),sin(h.sun[1]),-cos(az)*cos(h.sun[1])).multiplyScalar(q));o.k.add(new T.Vector4(...h.k).multiplyScalar(q))})
 o.s.normalize();return o
}
const tmp=new V()
export function hourAt(x,z,dt,agree=0,pick={a:-1,b:-1},dawn=0,reverse=false){
 const t=time.value,d=.38+.52*sin(.032*t)+.18*sin(.077*t)
 U.wind.value.set(cos(d),sin(d),.5+.32*sin(.43*t)+.18*sin(.73*t))
 state.agree=dt===null?agree:state.agree+(agree-state.agree)*(1-Math.exp(-dt*.9))
 U.agree.value=state.agree;
 let {w,a}=weights(x,z);const only=k=>Array.from({length:9},(_,j)=>+(j===k));if(pick.a>=0)w=only(pick.a)
 // The Atelier stands between shores, so its floor holds the day.
 let o=Array(9).fill(0);w.forEach((q,j)=>{o[j===8?5:(j+4)%8]+=q*(1-state.agree);o[j]+=q*state.agree});if(pick.b>=0)o=only(pick.b)
 if(reverse){const above=w;w=o;o=above}
 if(dawn>0)for(let j=0;j<9;j++){w[j]+=(+(j===7)-w[j])*dawn;o[j]+=(+(j===7)-o[j])*dawn}
 const ease=dt===null?1:1-Math.exp(-dt*1.7)
 // Night takes six seconds to fall. It comes down from the top of the sky.
 const n0=nightfall.value;nightfall.value=dt===null?nightfall.goal:n0+Math.max(-dt/6,Math.min(dt/6,nightfall.goal-n0))
 const N=T.MathUtils.smootherstep(nightfall.value,0,1);moved+=Math.abs(N-U.night.value);U.night.value=N
 U.dusk.value.set(1,1,1).lerp(DUSK,N)
 const dark=N?blend(w,a,NIGHTS):null
 for(let [p,s] of [['a',blend(w,a)],['b',blend(o,a)],['c',blend(o,a)]]){
  if(dawn>0){for(let j=0;j<5;j++)s.h[j].lerp(clear[j],dawn*.68);s.k.y*=1-.65*dawn}
  // Water cools what it keeps.
  if(p==='b')s.h.forEach(c=>c.multiply(new V(.9+.1*state.agree,1,1.04-.04*state.agree)))
  // Under the stars the sea and the sky are the same place.
  if(N&&p!=='c'){const q=p==='a'?1:.86;s.h.forEach((c,j)=>c.lerp(tmp.copy(dark.h[j]).multiplyScalar(q),Math.min(1,N*(1.5-.12*j))));s.l.lerp(dark.l,N);s.s.lerp(dark.s,N).normalize();s.k.lerp(dark.k,N)}
  U[p+'h'].value.forEach((c,j)=>{moved+=c.distanceTo(s.h[j])*ease;c.lerp(s.h[j],ease)})
  U[p+'l'].value.lerp(s.l,ease);U[p+'s'].value.lerp(s.s,ease).normalize();U[p+'k'].value.lerp(s.k,ease)
 }
}
export function staticSky(i,a=0){const s=blend(HOURS.map((_,j)=>+(j===i)),a);return {dh:{value:s.h},dl:{value:s.l},ds:{value:s.s},dk:{value:s.k}}}
