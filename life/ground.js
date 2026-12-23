import * as T from 'three'
import {U} from '../sky.js'

export function ground(player){
 const prints=Array.from({length:24},()=>new T.Vector4(0,0,0,0)),last=new T.Vector3()
 let index=0,walking=false,now=0
 return {uniforms:{shadow:{value:new T.Vector4()},prints:{value:prints}},
  reset(){for(const p of prints)p.w=0;walking=false},
  tick(t,dt,onSand){
   const age=dt??Math.abs(t-now);now=t
   for(const p of prints)if(p.w>0)p.w=Math.max(0,p.w-age*(.017+.016*U.wind.value.z))
   if(!walking||!onSand||dt===null)last.copy(player)
   walking=onSand
   const x=player.x-last.x,z=player.z-last.z,d=Math.hypot(x,z)
   if(d<.89)return
   const foot=index%2?1:-1
   prints[index++%24].set(player.x-foot*.14*z/d,player.z+foot*.14*x/d,Math.atan2(x,z)+foot*.09,1)
   last.copy(player)
  }}
}

export const sandShader=`
uniform vec4 prints[24],shadow;
vec3 dunes(vec3 c,vec3 n,vec3 v,float dist){
 vec2 p=W.xz;
 vec2 delta=p-shadow.xy;
 if(shadow.w<42.&&dot(delta,delta)<1000.){
  vec2 axis=vec2(cos(shadow.z),sin(shadow.z));
  float x=abs(dot(delta,vec2(-axis.y,axis.x)))/26.;
  float shade=exp(-sq((dot(delta,axis)+12.*x*x)/9.)-x*x*x*x);
  c*=1.-.32*shade*(1.-smoothstep(15.,42.,shadow.w));
 }
 float crest=smoothstep(.8,3.8,W.y)*smoothstep(.6,.95,n.y);
 if(crest>0.&&dist<36.){
  // Crossfade two moving patches so changes of heading never drag the whole beach.
  float a=fract(t*.14),b=fract(a+.5);
  vec2 q=wind.xy*10.;
  float veil=mix(noise(vec3((p-q*a)*vec2(.55,1.4),t*.14)),noise(vec3((p-q*b)*vec2(.55,1.4),t*.14)),abs(2.*a-1.));
  c+=PEARL*.17*crest*smoothstep(.32,.93,wind.z)*smoothstep(.32,.86,veil)*(1.-smoothstep(15.,36.,dist));
 }
 if(dist>7.5)return c;
 float wet=1.-smoothstep(-2.28,-1.44,W.y+.07*noise(W*4.));
 vec3 s=mix(c, mix(c*.56,here(reflect(-v,n),2.),.19+.45*sq(1.-abs(dot(n,v)))),wet);
 float warp=noise(W*2.7),d=p.x*.91+p.y*.41;
 float ridge=sin(20.*(d+W.y*.36)+warp*5.+noise(W*6.)*1.4+dot(n.xz,wind.xy)*4.);
 s*=1.+ridge*.087*smoothstep(.16,.76,warp)*(1.-wet);
 vec2 cell=floor(p*123.);
 float grit=hash(cell),spark=hash(cell+7.);
 s*=.90+.20*grit;
 s+=mix(BLUSH,PEARL,spark)*smoothstep(.965,1.,grit)*pow(.5+.5*cos(dot(v.xz,vec2(21.,15.))+spark*52.),9.)*.8;
 for(int i=0;i<24;i++){
  vec4 f=prints[i];vec2 r=p-f.xy;
  if(f.w<=0.||dot(r,r)>.11)continue;
  vec2 a=vec2(sin(f.z),cos(f.z));
  vec2 h=vec2(dot(r,vec2(-a.y,a.x)),dot(r,a));
  h.x+=.028*(mod(float(i),2.)*2.-1.)*exp(-sq(h.y*14.));
  float k=length(h/vec2(.12+.021*sin(14.*h.y),.236))+.09*(warp-.5);
  float press=1.-smoothstep(.49,1.08,k);
  s*=1.+smoothstep(0.,.59,f.w)*(.22*exp(-sq((k-1.08)*5.))-press*(.47-h.y*.84));
 }
 return mix(c,s,1.-smoothstep(4.,7.5,dist));
}`
