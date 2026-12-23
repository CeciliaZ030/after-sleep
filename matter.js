// Six primitives as six behaviours of matter: Pearl settles, Thread carries, Orbit measures, Veil permits, Ripple answers, Horizon joins.
import * as T from 'three'
import {paint,VERT,COMMON,SKYU,U,staticSky} from './sky.js'
const {sin,cos,PI:pi}=Math,tau=2*pi,V=T.Vector3,D=T.DoubleSide

// ---- Pearl. A porcelain body, a thin lustre and one sharp reflection of the other hour.
const nacreFrag=(body,mirror,extra='')=>`void main(){
 vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.),f=pow(1.-z,3.2);
 vec3 r=reflect(-v,n),s=other(r,1.2);float key=dot(n,normalize(as+vec3(0.,.55,0.)))*.5+.5;
 vec3 amb=here(n,6.)*.55+here(vec3(n.x,.35,n.z),5.)*.45;
 ${body}
 float lustre=.5+.5*sin(z*10.+n.y*5.-n.x*3.);c=mix(c,c*mix(vec3(1.06,.99,.88),vec3(.88,1.,1.06),lustre),.6);
 c=mix(c,s,${mirror});
 c+=IVORY*(pow(max(dot(r,normalize(bs+vec3(0.,.35,0.))),0.),420.)*4.+pow(max(dot(r,normalize(as+vec3(.3,.8,0.))),0.),160.)*1.3);
 ${extra}
 float q=reach(W,4.2);c=mix(c,c*vec3(1.18,.82,.72)+CORAL*.12,q*.5);
 gl_FragColor=vec4(air(c,W),1.);}`
export const nacre=paint(nacreFrag('vec3 c=mix(light(n)*1.15,PEARL*vec3(.86,.85,.80),.5);c+=BLUSH*exp(-sq(dot(n,-normalize(as+vec3(-.2,.7,.1)))-.62)*22.)*.12*z;','.13+.7*f'))
// Orient. A pearl has no mirror. Light goes in, passes through layers and comes back in broad soft colour that slides as you walk.
export const orient=paint(`vec3 layer(vec3 c,vec3 k,vec2 d,vec2 s,float m){return mix(c,k,m*exp(-dot(d*d,s)));}
void main(){
 vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.),q=1.-z;
 vec3 cr=normalize(cross(vec3(0.,1.,0.),v)),cu=cross(v,cr);vec2 e=vec2(dot(n,cr),dot(n,cu));
 vec3 g=n+W*.035;float w=noise(g*1.5+4.)-.5,w2=noise(g*2.7+11.)-.5;
 float slide=dot(normalize(cross(vec3(0.,1.,0.),v)),normalize(vec3(as.x,0.,as.z)+1e-4)),k0=.40+.16*slide,co=cos(k0),si=sin(k0);
 vec2 p=e+vec2(w2,w)*.34;p=vec2(co*p.x+si*p.y,-si*p.x+co*p.y);p.y-=.16*p.x*p.x-.05*slide;
 vec3 c=mix(mix(ROSE,MILK,.35),MILK,smoothstep(-.35,.55,p.y));
 c=layer(c,CREAM,p-vec2(-.62,-.02),vec2(9.,1.6),.75);c=layer(c,CREAM,p-vec2(.42,.70),vec2(1.5,13.),.70);
 c=layer(c,FOAM,p-vec2(-.02,.14),vec2(1.1,13.),.95);c=layer(c,CYAN*1.12,p-vec2(.62,.12),vec2(5.,8.),.58);
 c=layer(c,ROSE,p-vec2(.0,-.26),vec2(1.2,10.),.80);c=layer(c,APRICOT,p-vec2(.16,-.55),vec2(1.7,22.),.96);
 c=layer(c,STEEL,p-vec2(.14,-.80),vec2(1.6,26.),.92);c=layer(c,STEEL,p-vec2(.86,-.12),vec2(16.,5.),.40);
 c=mix(c,CREAM,smoothstep(.55,.95,q)*.8);
 vec2 g0=e-vec2(-.33,.40);c+=IVORY*(.30*exp(-dot(g0,g0)*5.)+.50*exp(-dot(g0,g0)*26.));vec2 g1=e-vec2(.46,-.50);c+=mix(BLUSH,IVORY,.5)*.16*exp(-dot(g1,g1)*30.);
 vec3 r=reflect(-v,n),s=other(r,6.),h=here(n,6.5);float hl=max(dot(h,vec3(.3,.5,.2)),.04),day=min(dot(here(vec3(0.,.8,-.2),7.),vec3(.3,.5,.2)),1.);
 c*=mix(vec3(1.),h/hl,.13)*mix(.84,1.03,day);
 c=mix(c,s,.07+.16*q*q);
 c+=mix(CREAM,BLUSH,.4)*pow(q,5.)*.30;
 c*=1.+.13*(hash(floor(gl_FragCoord.xy*.62))-.5);
 c=mix(c,shine(c)*(.34+.42*smoothstep(-.9,.8,e.y+.35*e.x)),night);
 float k=reach(W,4.2);c=mix(c,c*vec3(1.18,.82,.72)+CORAL*.12,k*.5);
 gl_FragColor=vec4(air(c,W),1.);}`)
export const chrome=paint(nacreFrag('vec3 c=ORBITAL*.4;','.93','c*=.9;'))
export const porcelain=paint(nacreFrag('vec3 c=light(n);','.05+.62*f'),{side:D})
export const ink=paint(nacreFrag('vec3 c=COBALT*(.3+amb*.4)*mix(.5,1.1,key);','.16+.7*f'),{side:D})
// Human touch. The only saturated warmth in the world.
export const coral=paint(`void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.);
 vec3 c=CORAL*mix(.82,1.7,pow(z,1.6))+BLUSH*pow(z,7.)*1.5+IVORY*pow(1.-z,3.)*.5;gl_FragColor=vec4(c,1.);}`)
// A drop inverts the world behind it. Real dew does this.
export const dew=paint(`void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.),f=pow(1.-z,3.);
 vec3 q=n-v*dot(n,v);float k=dot(q,q);vec3 e=normalize(-v*(1.-.35*k)-q*(.75+.9*k));
 vec3 c=mix(otherSharp(e),kept(e,0.),night);
 c*=mix(.55,1.06,smoothstep(.0,.62,z));
 c+=other(reflect(-v,n),1.)*f*.8+IVORY*(pow(max(dot(reflect(-v,n),normalize(vec3(-.45,.75,.5))),0.),260.)*5.);
 c+=here(-n,3.)*pow(1.-z,1.4)*.25;gl_FragColor=vec4(air(c,W),1.);}`)

// ---- Thread. Screen-width ribbons, so a hair stays a hair at any resolution and distance.
const threadGeo=(()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);return g})()
const threadVert=`attribute vec3 a,b;attribute vec4 q;attribute vec2 u01;uniform vec2 view;uniform vec4 sway;uniform float t;varying vec3 W;varying float thin,side,u,ph,tone,fade;
void main(){vec3 A=(modelMatrix*vec4(a,1.)).xyz,B=(modelMatrix*vec4(b,1.)).xyz;
 if(sway.x>0.){A+=sway.x*vec3(sin(A.y*sway.y+t*sway.z),cos(A.x*sway.y+t*sway.z*.8),sin(A.x*sway.y*1.3+t*sway.z*.6));B+=sway.x*vec3(sin(B.y*sway.y+t*sway.z),cos(B.x*sway.y+t*sway.z*.8),sin(B.x*sway.y*1.3+t*sway.z*.6));}
 vec4 ea=viewMatrix*vec4(A,1.),eb=viewMatrix*vec4(B,1.);float n=-.12;
 if(ea.z>n&&eb.z<n)ea=mix(ea,eb,(ea.z-n)/(ea.z-eb.z));else if(eb.z>n&&ea.z<n)eb=mix(eb,ea,(eb.z-n)/(eb.z-ea.z));
 vec4 ca=projectionMatrix*ea,cb=projectionMatrix*eb;
 vec4 e=mix(ea,eb,position.x),c=mix(ca,cb,position.x);
 vec2 d=(cb.xy/cb.w-ca.xy/ca.w)*view;d/=max(length(d),1e-4);
 float px=q.x*projectionMatrix[1][1]*view.y*.5/max(-e.z,.05),w=max(px,.8);
 thin=min(1.,px/.8);side=position.y;u=mix(u01.x,u01.y,position.x);ph=q.y;tone=q.z;fade=q.w;W=mix(A,B,position.x);
 c.xy+=vec2(-d.y,d.x)*position.y*(w+.9)/view*2.*c.w*.5;gl_Position=(ea.z>n&&eb.z>n)?vec4(2.,2.,2.,1.):c;}`
const threadFrag=`varying float thin,side,u,ph,tone,fade;uniform float pulse,gain;void main(){
 float s=abs(side);vec3 low=mix(ORBITAL,CYAN,.35);vec3 c=mix(low,IVORY*1.12,clamp(tone,0.,1.));if(tone>1.5)c=CORAL*1.35;
 c*=.55+.5*(1.-s*s);c=mix(c,here(normalize(vec3(0.,.3,-1.)),6.),.12);
 float b=pulse>0.?exp(-sq((fract(u*1.+ph-t*pulse)-.5)*46.)):0.;
 float h=reach(W,5.);c+=mix(IVORY*2.4,CORAL*3.,h)*b;c=mix(c,CORAL*1.5,h*.75);
 float a=thin*fade*(1.-smoothstep(.45,1.,s))*gain*(1.+b*3.);
 float r=distance(W,cameraPosition);a*=exp(-pow(r*haze*.8,1.5));gl_FragColor=vec4(c,clamp(a,0.,1.));}`
// spec: [ax,ay,az, bx,by,bz, width, phase, tone, alpha, u0, u1]
// live threads change every frame and stay small instances. All others are one plain mesh, which draws several times faster.
export function threads(parent,list,{pulse=0,sway=[0,1,1,0],gain=1,live=false}={}){
 const n=list.length,c=live?1:4,g=live?new T.InstancedBufferGeometry():new T.BufferGeometry(),a=new Float32Array(n*3*c),b=new Float32Array(n*3*c),q=new Float32Array(n*4*c),u=new Float32Array(n*2*c);let widest=0
 list.forEach((s,j)=>{widest=Math.max(widest,s[6]);for(let k=j*c;k<(j+1)*c;k++){a.set(s.slice(0,3),k*3);b.set(s.slice(3,6),k*3);q.set(s.slice(6,10),k*4);u.set([s[10]??0,s[11]??1],k*2)}})
 if(live){g.index=threadGeo.index;g.setAttribute('position',threadGeo.attributes.position);g.instanceCount=n
  const set=(k,v,m)=>g.setAttribute(k,new T.InstancedBufferAttribute(v,m));set('a',a,3);set('b',b,3);set('q',q,4);set('u01',u,2)}
 else{const side=new Int8Array(n*16),idx=new Uint32Array(n*6),half=(v,m)=>new T.Float16BufferAttribute(Uint16Array.from(v,x=>T.DataUtils.toHalfFloat(x)),m)
  for(let j=0;j<n;j++){side.set([0,-1,0,0, 1,-1,0,0, 1,1,0,0, 0,1,0,0],j*16);const k=j*4;idx.set([k,k+1,k+2,k,k+2,k+3],j*6)}
  g.setAttribute('position',new T.BufferAttribute(side,4));g.setIndex(new T.BufferAttribute(idx,1))
  g.setAttribute('a',new T.BufferAttribute(a,3));g.setAttribute('b',new T.BufferAttribute(b,3));g.setAttribute('q',half(q,4));g.setAttribute('u01',half(u,2))}
 const box=new T.Box3();list.forEach(s=>{box.expandByPoint(new V(s[0],s[1],s[2]));box.expandByPoint(new V(s[3],s[4],s[5]))})
 g.boundingSphere=box.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=sway[0]*2
 const m=paint(threadFrag,{vert:threadVert,transparent:true,depthWrite:false,uniforms:{pulse:{value:pulse},gain:{value:gain},sway:{value:new T.Vector4(...sway)}},side:D})
 m.fragmentShader=m.fragmentShader.replace('varying vec3 W,N,P;','varying vec3 W;')
 const o=new T.Mesh(g,m);o.renderOrder=3;if(widest<.05)o.layers.set(2) // too fine to see in moving water
 parent.add(o);return o
}
export function strand(out,f,n,w,{tone=.8,alpha=1,phase=0}={}){
 let p=f(0);for(let j=1;j<=n;j++){const r=f(j/n);out.push([...p,...r,w,phase,typeof tone==='function'?tone(j/n):tone,typeof alpha==='function'?alpha(j/n):alpha,(j-1)/n,j/n]);p=r}return out
}
export const ring=(x,y,z,r,tilt=0,spin=0)=>{const e=new T.Euler(tilt,0,spin,'ZXY'),v=new V();return u=>v.set(r*cos(u*tau),r*sin(u*tau),0).applyEuler(e).add(new V(x,y,z)).toArray()}

// ---- Surfaces from a rule f(u,v)
export function surface(f,nu,nv){
 const pos=[],uv=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){pos.push(...f(i/nu,j/nv));uv.push(i/nu,j/nv)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;idx.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}
const clothVert=move=>`uniform float t,phase;varying vec3 W,N,P;varying vec2 s;
vec3 rule(vec3 p,vec2 s){${move}return p;}
void main(){s=uv;P=position;vec4 w=modelMatrix*vec4(rule(position,uv),1.);W=w.xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`
// ---- Veil. Light passes through it. It tells you something is behind before it tells you what.
export function silk(parent,geo,{phase=0,move='float a=s.x*7.+t*.4+phase;p.z+=.5*sin(a)+.22*sin(a*2.3+s.y*4.);p.y+=.18*sin(a*1.1)*s.y;',alpha=.7,warm=.5}={}){
 const o=new T.Mesh(geo,paint(`uniform float alpha,warmth;varying vec2 s;void main(){vec3 n=normalize(cross(dFdx(W),dFdy(W))),v=normalize(cameraPosition-W);n*=sign(dot(n,v));
 float z=clamp(dot(n,v),0.,1.),g=1.-z;vec3 through=here(-v,3.5),r=other(reflect(-v,n),3.);
 float weft=.5+.5*sin(s.y*900.),fold=smoothstep(.15,.95,z);
 vec3 c=mix(through*1.05,mix(CYAN,mix(BLUSH,PEARL,.3)*1.05,warmth),.62+.2*warmth)*mix(.62,1.12,fold);
 c=mix(c,r,.16+.38*sq(g));c+=IVORY*pow(max(dot(reflect(-v,n),normalize(as+vec3(0.,.8,0.))),0.),14.)*.34;
 float hem=smoothstep(.972,.985,max(abs(s.y-.5),0.)*2.);c=mix(c,IVORY,hem*.8);
 c=mix(c,c*.8+shine(mix(CYAN,PEARL,warmth))*(.10+.34*pow(g,2.)+.5*hem),night);float a=alpha*(.42+.58*pow(g,1.3))+hem*.35+.03*weft;c=mix(c,CORAL*1.1,reach(W,4.)*.45);
 gl_FragColor=vec4(air(c,W),clamp(a,0.,1.)*smoothstep(0.,.02,s.x)*smoothstep(1.,.98,s.x));}`,{vert:clothVert(move),transparent:true,depthWrite:false,side:D,uniforms:{phase:{value:phase},alpha:{value:alpha},warmth:{value:warm}}}))
 o.renderOrder=2;geo.computeBoundingSphere();geo.boundingSphere.radius+=1.5;parent.add(o);return o
}
// The nearest fold is found first, so a cloth never cuts through itself.
export function nearest(o){
 const m=o.material.clone();m.uniforms=o.material.uniforms;m.colorWrite=false;m.depthWrite=true
 const q=o.isInstancedMesh?new T.InstancedMesh(o.geometry,m,o.count):new T.Mesh(o.geometry,m)
 if(o.isInstancedMesh)q.instanceMatrix=o.instanceMatrix
 q.frustumCulled=o.frustumCulled;q.renderOrder=o.renderOrder-.5;o.parent.add(q);return o
}
// ---- Lace. Structure made of holes: hexagonal ground, rosettes, picot edge, a pearl where threads agree.
const LACE=`
float ln(float d,float w){float e=fwidth(d)*1.1+1e-5;return 1.-smoothstep(w-e,w+e,abs(d));}
float hexnet(vec2 p,float w){const vec2 k=vec2(1.,1.7320508);vec2 a=mod(p,k)-k*.5,b=mod(p+k*.5,k)-k*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float d=.5-max(dot(g,normalize(k)),g.x);return ln(d,w);}
vec2 rosette(vec2 p,float petals){float r=length(p),a=atan(p.y,p.x);float m=0.,q=0.;
 float petal=abs(cos(a*petals*.5));m=max(m,ln(r-.40*petal-.06,.017));m=max(m,ln(r-.25*petal-.04,.011));m=max(m,ln(r-.09,.014));m=max(m,ln(r-.475,.014));
 m=max(m,ln(sin(a*petals*.5+1.5708)*r,.006)*step(r,.44)*step(.09,r));
 float n=petals*2.;vec2 c=vec2(cos(floor(a/6.2831853*n+.5)/n*6.2831853),sin(floor(a/6.2831853*n+.5)/n*6.2831853))*.475;q=1.-smoothstep(.020,.028,length(p-c));q=max(q,1.-smoothstep(.034,.044,r));return vec2(m,q);}
`
export function lace(parent,geo,{cells=[14,24],petals=8,move='',phase=0,tone='IVORY',hem=1,glow=.0,density=1}={}){
 const o=new T.Mesh(geo,paint(LACE+`varying vec2 s;void main(){vec2 p=s*vec2(${cells[0].toFixed(1)},${cells[1].toFixed(1)});
 vec3 v=normalize(cameraPosition-W),n=normalize(cross(dFdx(W),dFdy(W)));n*=sign(dot(n,v));
 vec2 cell=fract(p)-.5;float odd=mod(floor(p.x)+floor(p.y),2.);
 float w=length(vec2(fwidth(p.x),fwidth(p.y)));
 float net=hexnet(p*9.,.05)*.62*(1.-smoothstep(.03,.075,w));vec2 q=rosette(cell,odd<.5?${petals.toFixed(1)}:${(petals+4).toFixed(1)});
 float clear=1.-smoothstep(.49,.47,length(cell));float a=max(net*mix(.0,1.,clear),q.x),pearl=q.y;
 float bar=max(ln(cell.x-.5,.012),ln(cell.y-.5,.012))+max(ln(cell.x+.5,.012),ln(cell.y+.5,.012));a=max(a,clamp(bar,0.,1.)*.8);
 float edge=min(s.x,1.-s.x)*${cells[0].toFixed(1)};float scal=.32+.2*abs(sin(p.y*3.14159));a=mix(a,max(ln(edge-scal,.03),ln(edge-scal-.09,.012)),${hem.toFixed(1)}*step(edge,scal+.05));
 a=mix(a,.27,smoothstep(.05,.2,w));
 float z=clamp(dot(n,v),0.,1.);vec3 c=light(n)*.55+${tone}*(.3+.26*z);
 c=mix(c,other(reflect(-v,n),4.),.12);c+=${tone}*${glow.toFixed(2)};
 c=mix(c,shine(c)*.62,night);c=mix(c,mix(IVORY*1.45,shine(IVORY*1.3),night)+other(reflect(-v,n),2.)*.3,pearl);float h=reach(W,5.);c=mix(c,CORAL*1.25,h*.8);
 a=max(a*${density.toFixed(2)},pearl);if(a<.012)discard;gl_FragColor=vec4(air(c,W),clamp(a,0.,1.));}`,{vert:clothVert(move),transparent:true,depthWrite:false,side:D,uniforms:{phase:{value:phase}}}))
 o.renderOrder=2;geo.computeBoundingSphere();geo.boundingSphere.radius+=1.5;parent.add(o);return o
}
// Radial lace. One gesture repeated around a centre.
export function doily(parent,r,{tone='IVORY',petals=24,alpha=1}={}){
 const o=new T.Mesh(new T.RingGeometry(r*.13,r*1.04,240,8),paint(LACE+`void main(){vec2 p=P.xy/${r.toFixed(2)};float d=length(p),a=atan(p.y,p.x),m=0.,q=0.;
 for(int i=0;i<5;i++){float f=float(i),b=.2+f*.165,n=${petals.toFixed(1)}*(i<2?.5:1.)*(i==4?1.5:1.);float k=abs(cos(a*n*.5+f*1.5708));
  m=max(m,ln(d-b,.0026));m=max(m,ln(d-b-.012,.0012));m=max(m,ln(d-b-.13*k,.0026));m=max(m,ln(d-b-.085*k,.0014));m=max(m,ln(d-b-.13*(1.-k*k),.0011));
  float g=floor(a/6.2831853*n+.5)/n*6.2831853;q=max(q,1.-smoothstep(.0075,.0105,length(p-(b+.137)*vec2(cos(g),sin(g)))));}
 float net=hexnet(p*46.,.045)*.3*step(d,.95)*(1.-smoothstep(.1,.5,fwidth(p.x)*46.));m=max(m,net);
 vec3 v=normalize(cameraPosition-W);vec3 c=${tone}*(.5+here(vec3(0.,.6,-.5),5.)*.55);c=mix(c,IVORY*1.7,q);c=mix(c,shine(c)*.7,night);c=mix(c,CORAL*1.3,reach(W,6.)*.8);
 float A=max(m,q)*${alpha.toFixed(2)};if(A<.01)discard;gl_FragColor=vec4(air(c,W),A);}`,{transparent:true,depthWrite:false,side:D}))
 o.renderOrder=2;parent.add(o);return o
}
// ---- Water, lifted. The surface keeps its own sky even when it leaves the pool.
export function skin(parent,geo,{move='',phase=0}={}){
 const o=new T.Mesh(geo,paint(`varying vec2 s;void main(){vec3 g=normalize(cross(dFdx(W),dFdy(W))),v=normalize(cameraPosition-W);float front=dot(g,v)>0.?1.:-1.;vec3 n=normalize(N);n*=sign(dot(n,v));
 n=normalize(n+.09*vec3(noise(W*1.4+t*.4)-.5,noise(W*1.4+9.-t*.3)-.5,noise(W*1.4+21.)-.5)+.03*sin(W.y*7.-t*2.));
 float z=clamp(dot(n,v),0.,1.),f=.12+.88*pow(1.-z,2.6);vec3 r=reflect(-v,n);r.y=abs(r.y)*.86+.02;
 // The sky is dyed into the cloth, so it bends where the cloth bends.
 vec3 dye=normalize(vec3((s.x-.5)*1.7,.03+P.y*.06,-1.));vec3 c=mix(other(dye,0.)*.85+ORBITAL*.2+stars(dye,1.4,t)*1.5,other(normalize(r),1.),clamp(f*.8,0.,1.));float day=dot(n,normalize(vec3(-.62,.5,.6)));c*=.38+1.15*smoothstep(-.6,.9,day);c+=ORBITAL*.7*smoothstep(.2,1.,day)+PEARL*1.1*pow(max(day,0.),14.);
 c+=IVORY*pow(max(dot(reflect(-v,n),normalize(as+vec3(0.,.6,0.))),0.),90.)*1.8;c+=CYAN*pow(1.-z,5.)*.55;
 c=mix(c,CORAL*1.2,reach(W,4.)*.5);gl_FragColor=vec4(mix(c,air(c,W),.3),1.);}`,{vert:clothVert(move),side:D,uniforms:{phase:{value:phase}}}))
 geo.computeBoundingSphere();geo.boundingSphere.radius+=1.5;parent.add(o);return o
}
// ---- Horizon. A door is a cut in this hour. You see the next one through it.
export function door(parent,geo,hour,{az=0,bend=.25,up=0,split=0}={}){
 const o=new T.Mesh(geo,paint(SKYU.replace(/ah\[5\],al,as,bh\[5\],bl,bs/,'dh[5],dl,ds').replace('ak,bk','dk')+`uniform float seam,one;varying vec2 s;void main(){vec3 d=normalize(W-cameraPosition),n=normalize(N);vec2 q=(s-.5)*2.;float r=length(q);
 vec3 e=normalize(d+vec3(0.,${up.toFixed(2)}+q.y*${bend.toFixed(2)}*r*r,0.));
 vec3 c;float line=0.;
 if(seam>0.){float y=q.y+.03;float wob=.004*sin(q.x*60.+t*2.)+.003*sin(q.x*23.-t);line=exp(-abs(y+wob)*170.);
  if(y+wob>0.)c=shine(skyAt(normalize(vec3(q.x*.9+ds.x,y*.92+.012,-1.)),dh,dl,ds,dk,t));
  else{float k=-y;float rip=(noise(vec3(q.x*(3.+9.*(1.-k)),1.4/max(k,.012),t*.5))-.5);vec3 m=normalize(vec3(q.x*.9+rip*.2,k*1.05+.02+rip*.16*(1.-k),-1.));c=mix(here(m,0.)*.94+stars(m,ak.x*.7,t),shine(skyAt(m,dh,dl,ds,dk,t)),one);
   float path=exp(-sq((q.x-.0)*(4.-2.2*k)));c+=dl*path*smoothstep(.15,.5,rip)*1.6;}
  c+=IVORY*line*1.6;}
 else c=shine(skyAt(e,dh,dl,ds,dk,t)+stars(e,dk.x,t));
 float rim=smoothstep(.975,1.,r);c=mix(c,shine(IVORY*1.3),rim*.9);gl_FragColor=vec4(air(c,W),1.);}`,
 {vert:VERT.replace('varying vec3 W,N,P;','varying vec3 W,N,P;varying vec2 s;').replace('P=position;','P=position;s=uv;'),side:D,uniforms:{night:{value:0},...staticSky(hour,az),seam:{value:split},one:{value:0}}}))
 parent.add(o);return o
}
export {U,VERT,COMMON,paint}
export {LACE}
// Keep the two baked skies live when adapting a pearl.
export function pearlMaterial(){
 return new T.ShaderMaterial({uniforms:{...orient.uniforms},vertexShader:orient.vertexShader,fragmentShader:orient.fragmentShader})
}
