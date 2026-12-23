// Eight shores, eight hours. Each is one primitive at a scale the body cannot hold.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {ENGRAVE} from './engrave.js'
import {U} from './sky.js'
import {orient,nacre,chrome,porcelain,ink,coral,dew,threads,strand,ring,surface,silk,lace,doily,skin,door,paint,nearest} from './matter.js'
const {sin,cos,PI:pi,abs,max,min,hypot}=Math,tau=2*pi,V=T.Vector3
const sphere=new T.SphereGeometry(1,64,40),small=new T.SphereGeometry(1,12,8),cube=new T.BoxGeometry()
const ss=(a,b,t)=>{t=min(1,max(0,(t-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
export function pearl(p,x,y,z,r,m=orient){const o=new T.Mesh(sphere,m);o.position.set(x,y,z);o.scale.setScalar(r);p.add(o);return o}
export function beads(p,n,f,m=orient){
 const o=new T.InstancedMesh(small,m,n),a=new T.Object3D()
 for(let j=0;j<n;j++){const [x,y,z,r]=f(j);a.position.set(x,y,z);a.scale.setScalar(r);a.updateMatrix();o.setMatrixAt(j,a.matrix)}
 o.computeBoundingSphere();p.add(o);return o
}
export function boxes(p,n,m,f){const o=new T.InstancedMesh(cube,m,n),a=new T.Object3D();for(let j=0;j<n;j++){a.rotation.set(0,0,0);f(a,j);a.updateMatrix();o.setMatrixAt(j,a.matrix)}o.computeBoundingSphere();p.add(o);return o}
// A flat band turned on a lathe. Machine precision, seen as porcelain.
export function band(r,width,depth,seg=220){const a=width/2,b=depth/2,e=Math.min(a,b)*.35;return new T.LatheGeometry([[r-a+e,-b],[r+a-e,-b],[r+a,-b+e],[r+a,b-e],[r+a-e,b],[r-a+e,b],[r-a,b-e],[r-a,-b+e],[r-a+e,-b]].map(x=>new T.Vector2(...x)),seg)}

// 01 · HORIZON. The keyboard is the ground, then it rises and breaks over you.
function terminal(p){
 const glyphs=document.createElement('canvas');glyphs.width=glyphs.height=512
 const c=glyphs.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,512,512);c.fillStyle='#fff';c.font='500 62px Body,Geist,sans-serif';c.textAlign='center';c.textBaseline='middle'
 const draw=()=>{c.fillStyle='#000';c.fillRect(0,0,512,512);c.fillStyle='#fff';'A F T E R S L P ⏎ 0 1 2 3 . / ⌘'.split(' ').forEach((s,j)=>c.fillText(s,64+128*(j%4),64+128*(j>>2)));tex.needsUpdate=true}
 const tex=new T.CanvasTexture(glyphs);tex.anisotropy=4;draw();document.fonts?.ready.then(draw)
 const near=[],far=[],cols={}
 for(let k=-17;k<=17;k++){
  const height=(j)=>.09+.17*cos(k*.59+j*.37)+max(0,abs(k)-4)*(.312+.18*sin(j*.59+k))
  const col=cols[k]=[];for(let j=0;j<25;j++){col.push({x:1.59*k,y:height(j),z:6.4-1.59*j,a:0,s:1,m:0,n:near.length});near.push([1.59*k,height(j),6.4-1.59*j,0,1,(k*7+j*3+170)%16])}
  const u=ss(-19,13,k),R=mix(24,12.2,u),lim=mix(.62,3.75,u)
  let z=6.4-1.59*24,y=height(24),a=0,x=1.59*k,sc=1
  for(let j=0;j<40;j++){
   sc=1+.034*j;const ds=1.59*sc;a=min(lim,a+ds/R*ss(0,7,j+1));z-=cos(a)*ds;y+=sin(a)*ds
   const gone=a>=lim&&j>12&&(j-12)*.16*((k*k*7+j)%5)>.8;col.push({x:1.59*k*(1+.021*j)+max(0,j-14)*.12,y,z,a,s:sc,m:1,n:gone?-1:far.length})
   if(gone)continue
   far.push([1.59*k*(1+.021*j)+max(0,j-14)*.12,y,z,a,sc,(k*5+j*11+340)%16])
  }
 }
 const mat=paint(`uniform sampler2D glyphs;uniform float woke;uniform vec3 crest;varying float pressed;varying vec3 O;varying float ch;void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.),f=pow(1.-z,3.);
 float ao=mix(mix(.16,.82,smoothstep(1.2,6.,O.y)),1.,smoothstep(-.52,.42,P.y));float d=distance(O,hand-vec3(0.,.6,0.));float h=exp(-d*d/11.),rest=max(0.,t-pressed),kept=step(0.,pressed)*exp(-rest*.09);h=max(h,kept*exp(-rest*.22)*.9);
 float ring=distance(O,crest)-woke*11.,front=woke<0.?0.:exp(-sq(ring*.34)),lit=woke<0.?0.:smoothstep(3.,-3.,ring);
 vec3 sh=light(n);float lum=dot(sh,vec3(.3,.5,.2)),id0=mod(floor(ch)*7.+3.,16.),up=smoothstep(1.5,27.,O.y+1.5*sin(id0*2.4));
 // The wave has a body colour. Pearl at the shore, cyan as it rises, orbital at the crest, a few blush keys all the way up.
 vec3 key=mix(PEARL,mix(CYAN,PEARL,.3),smoothstep(.0,.2,up));key=mix(key,CYAN*1.05,smoothstep(.16,.42,up));key=mix(key,mix(ORBITAL,CYAN,.5)*1.2,smoothstep(.45,1.,up));key=mix(key,CYAN,step(12.5,id0)*(1.-up)*.9*(1.-smoothstep(.02,.4,h)));key=mix(key,mix(BLUSH,CORAL,.35)*(1.+.45*up),step(id0,1.5)*.9);
 vec3 c=(mix(vec3(lum),sh,.22*(1.-up))+.14*mix(vec3(1.),CYAN*1.6,.7)*(1.-smoothstep(.15,.8,lum)))*mix(key,key*CYAN*1.9,.6*(1.-smoothstep(.0,.22,up))*(1.-smoothstep(.2,.75,lum))*step(1.5,id0))*mix(1.25,1.75,up)*ao;c=mix(c,other(reflect(-v,n),1.6),(.07+.6*f)*ao);
 
 vec3 warm=mix(mix(CORAL,BLUSH,.22),mix(CORAL,PEARL,.45),smoothstep(0.,9.,rest)*step(0.,pressed));c=mix(c,mix(PEARL,warm,smoothstep(.0,.6,h))*(1.08-.2*(1.-smoothstep(-.5,.5,P.y))),smoothstep(.12,.5,h)*.97);c+=CORAL*.7*h*(1.-smoothstep(-.52,.05,P.y));
 if(P.y>.5){vec2 q=P.xz*vec2(1.,1.);float id=floor(ch);vec2 g=vec2(mod(id,4.),floor(id/4.));vec2 u=clamp(q/1.02+.5,0.02,.98);float a=texture2D(glyphs,(vec2(g.x+u.x,3.-g.y+1.-u.y))/4.).r;c=mix(c,mix(ORBITAL*.8,IVORY*3.2,max(h,max(kept,lit*(.55+.45*sin(t*.9-O.y*.35+O.x*.2))))),a*mix(.72,1.,max(h,max(kept,lit))));}
 c+=IVORY*pow(max(dot(reflect(-v,n),normalize(as+vec3(0.,.35,0.))),0.),50.)*.5;
 c=mix(c,mix(mix(CORAL,BLUSH,.3),PEARL*1.2,smoothstep(0.,2.6,woke)),front*.8);c=mix(c,c*1.16,lit);
 gl_FragColor=vec4(air(c,W),1.);}`,{uniforms:{glyphs:{value:tex},woke:{value:-1},crest:{value:new V()}},vert:`attribute float glyph,born;varying float pressed;uniform float t,woke;uniform vec3 crest;uniform vec3 hand;varying vec3 W,N,P,O;varying float ch;void main(){P=position;ch=glyph+.25;pressed=born;
 vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);O=o.xyz;vec4 l=instanceMatrix*vec4(position,1.);vec3 up=normalize(mat3(instanceMatrix)*vec3(0.,1.,0.));vec3 q=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
 l.xyz+=up*(.104*sin(q.x*.54+q.z*.42+q.y*.3+t)-.34*(1.-smoothstep(.22,2.1,distance(O,hand-vec3(0.,.6,0.)))));
 if(woke>=0.){float r=distance(O,crest),q=r-woke*11.;l.xyz+=up*(1.3*exp(-q*q*.09)+.42*smoothstep(4.,-9.,q)*sin(r*.28-t*.85));}
 vec4 w=modelMatrix*l;W=w.xyz;N=mat3(modelMatrix)*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`})
 const meshes=[]
 for(const [list,seg] of [[near,2],[far,1]]){
  const g=new RoundedBoxGeometry(1.49,1.05,1.49,seg,.13),o=new T.InstancedMesh(g,mat,list.length),a=new T.Object3D()
  g.setAttribute('glyph',new T.InstancedBufferAttribute(new Float32Array(list.map(l=>l[5])),1));const born=new T.InstancedBufferAttribute(new Float32Array(list.length).fill(-99),1);born.setUsage(T.DynamicDrawUsage);g.setAttribute('born',born)
  list.forEach(([x,y,z,r,s],j)=>{a.position.set(x,y,z);a.rotation.set(r,0,0);a.scale.setScalar(s);a.updateMatrix();o.setMatrixAt(j,a.matrix)})
  o.computeBoundingSphere();o.boundingSphere.radius+=3;p.add(o);meshes.push(o)
 }
 const r=rng(12);beads(p,150,j=>{const u=r(),a=r();return [mix(2,40,u)+r()*4,mix(14,25,u)-a*a*15+r()*3,-24-r()*10+a*7,.07+r()**4*.62]})
 return {cols,meshes,mat}
}
// 02 · VEIL. A book stands open. Every page kept one second of daylight.
function archive(p){
 const reader={value:new T.Vector2(0,100)},inside={value:0},release={value:0}
 // All the leaves share a spine. A travelling bulge pushes their leading edges apart.
 const leaf=`uniform vec2 reader;uniform float t,inside;
 vec3 turn(vec2 s,float id){
  float j=floor(id*.5),h=mod(id,2.)*2.-1.,a=.018+j*.137;
  float l=s.x*(25.-j*.32),z=-27.+l*cos(a);
  float near=1.-smoothstep(3.,13.,abs(reader.y-z-3.));
  float bend=near*(1.-smoothstep(4.,10.,abs(reader.x)))*smoothstep(0.,8.,l);
  float x=l*sin(a)+(.32+.45*sin(s.x*4.+t*.37+j*.46+s.y*2.))*s.x*s.x;
  x+=(3.6*bend+inside*5.)*exp(-j*.23);
  return vec3(h*x,-.5+s.y*(24.-.62*j+2.6*sin(s.x*3.+j*.18)),z-.6*bend);
 }`
 const picture=`vec3 still(vec2 q,float a){
  float y=q.y+.022,sea=1.-smoothstep(-.003,.003,y);
  float ripple=sea*(noise(vec3(q.x*24.,.34/(abs(y)+.009),a))-.5);
  vec2 d=vec2(q.x-.22*sin(a)+.094*ripple,abs(y)-.115+.12*ripple);
  vec3 c=mix(CREAM*1.04,mix(CYAN,ORBITAL,.67),smoothstep(.0,.41,abs(y)+ripple*.09));
  c=mix(c,APRICOT*1.38,.55*exp(-abs(y)*11.));
  c+=IVORY*(.36*exp(-dot(d,d)*62.)+1.6*(1.-smoothstep(.054,.058,length(d))));
  return c*(1.-sea*(.32-.28*ripple))+CREAM*.17*noise(vec3(q.x*6.,q.y*25.,a));
 }`
 const mat=paint(picture+`varying vec2 s;varying float id;uniform float release;
 float box2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
 void main(){
  bool gate=id<0.;float rows=gate?1.:3.,row=floor(s.y*rows);
  vec2 q=vec2(s.x,fract(s.y*rows))-.5;
  float d=box2(q,vec2(gate?.446:.434,.445),.029);
  if(box2(vec2(abs(q.x)-.472,fract(q.y*8.)*.125-.0625),vec2(gate?.014:.009,.029),.006)<0.)discard;
  vec3 paper=mix(BLUSH,IVORY,.45+.35*sin(s.x*4.+id*.42))*(.6+.5*s.y);
  if(gate)paper=mix(CORAL*1.35,PEARL,release);
  vec3 c=mix(paper,still(q*vec2(gate?.825:2.88,1.),gate?0.:id*.29+row*.16),1.-smoothstep(-.002,.002,d));
  c+=CREAM*.55*exp(-abs(d)*145.);
  gl_FragColor=vec4(air(c,W),1.);
 }`,{side:T.DoubleSide,uniforms:{reader,inside,release},vert:leaf+`varying vec3 W,N,P;varying vec2 s;varying float id;
 void main(){s=uv;P=position;N=normal;
 #ifdef USE_INSTANCING
 id=float(gl_InstanceID);P=turn(s,id);
 #else
 id=-1.;
 #endif
 vec4 w=modelMatrix*vec4(P,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`})
 const pages=new T.InstancedMesh(new T.PlaneGeometry(1,1,44,10),mat,22);pages.frustumCulled=false;p.add(pages)
 const gate=new T.Mesh(new T.PlaneGeometry(6.6,8),mat);gate.position.set(0,3.8,-18);p.add(gate)
 // Cursive loops follow the paper through the same bend.
 const writing=[]
 for(let j=0;j<2;j++)for(let k=0;k<6;k++){
  strand(writing,u=>{const a=u*tau*5,l=.035+.018*sin(k*13+a*.2)
   return [.948+(.0028+.002*sin(a*.4+k))*sin(a)+.0015*sin(a*.2),(.063+k*.025+u*.021+l*.045*cos(a)),j]},55,.009,{tone:.04})
 }
 const script=threads(p,writing),m=script.material
 Object.assign(m.uniforms,{reader,inside})
 m.vertexShader=leaf+m.vertexShader.replace('uniform float t;','').replace('vec4(a,1.)','vec4(turn(a.xy,a.z)+vec3((1.-2.*a.z)*.025,0.,0.),1.)').replace('vec4(b,1.)','vec4(turn(b.xy,b.z)+vec3((1.-2.*b.z)*.025,0.,0.),1.)')
 m.fragmentShader=m.fragmentShader.replace('a*=exp','a*=1.-smoothstep(1.1,2.4,r);a*=exp')
 script.frustumCulled=false
 return {reader,inside,release,gate,picture,script}
}
// 03 · ORBIT. An instrument wide enough to hold an evening. Outside it is already morning.
function observatory(p){
 const dial=new T.Group();p.add(dial);dial.position.set(0,22.25,-32);dial.rotation.x=-.29
 const engraved=paint(`uniform float shadow;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-W);
  float a=atan(P.z,P.x),r=length(P.xz)-16.8;
  vec3 c=mix(PEARL,light(n),.68);
  float unit=a*57.29578,w=max(.001,fwidth(unit)),k=floor(unit+.5);
  float major=step(mod(k,10.),.1),halfway=step(mod(k,5.),.1);
  float u=abs(unit-k),d=abs(r-.82);
  float tick=(1.-smoothstep(.032,.032+w,u))*(1.-smoothstep(.27,.29,d-.21*halfway-.25*major));
  float dotMark=length(vec2((r-1.89)*.92,u*.317));
  tick=max(tick,major*(1.-smoothstep(.066,.066+fwidth(r),dotMark)));
  float s=abs(sin((a-shadow)*.5))*37.;
  c=mix(c,COBALT,tick*(1.-smoothstep(.23,.94,w))*.92);
  c=mix(c,ORBITAL,.62*exp(-s*2.)+.36*exp(-s*26.));
  c=mix(c,other(reflect(-v,n),2.),.07+.55*pow(1.-abs(dot(v,n)),3.));
  gl_FragColor=vec4(air(c,W),1.);
 }`,{uniforms:{shadow:{value:0}}})
 const rim=new T.Mesh(band(18.25,2.9,1.4,384),engraved);rim.rotation.x=pi/2;dial.add(rim)
 const dusk=door(dial,new T.CircleGeometry(16.9,160),0,{az:pi/2,bend:.18,up:-.35})
 dusk.material.uniforms.dk.value.w=0
 const lip=new T.Mesh(band(19.86,.19,.3,320),chrome);lip.rotation.x=pi/2;dial.add(lip)
 const moon=pearl(dial,0,0,3.1,1.65)
 const sun=new T.Mesh(new T.PlaneGeometry(33,33),paint(`uniform float cover;
 void main(){
  float r=length(P.xy),a=atan(P.y,P.x);
  float flare=.18*sin(a*7.+t*.22)+.09*sin(a*13.-t*.32)+.08*sin(a*29.)+.05*sin(a*59.-t*.15);
  float q=max(0.,r-5.),b=q*(1.+flare*cover);
  vec3 c=mix(IVORY,BLUSH,smoothstep(0.,1.4,b));
  c=mix(c,CORAL,smoothstep(.8,2.7,b));
  c=mix(c,CREAM,smoothstep(3.,8.,b));
  float alpha=exp(-b*mix(1.35,.31,cover));
  c=mix(c,mix(ORBITAL,FOAM,smoothstep(-5.,9.,P.y+.6*P.x)),1.-smoothstep(4.76*cover,5.*cover+.001,r));
  c+=IVORY*cover*.35*exp(-sq((r-5.)*2.));
  c=mix(c,BLUSH,.32*cover*exp(-sq((b-3.8)*1.6)));
  c.g*=1.+.65*alpha*(1.-alpha);
  gl_FragColor=vec4(c,alpha*(1.-smoothstep(13.,16.,r)));
 }`,{transparent:true,depthWrite:false,uniforms:{cover:{value:0}}}))
 dial.add(sun);sun.position.z=.2
 return {dial,moon,sun,engraved}
}
// 04 · PEARL. One drop is about to fall. The whole morning is inside it, upside down.
function garden(p,motions,{height}){
 const r=rng(77),q=new V(),soil=(x,z)=>{q.set(x,0,z).applyMatrix4(p.matrixWorld);return height(q.x,q.z)}
 const curve=new T.CatmullRomCurve3([[17,-3,-13],[16.6,7,-16],[12,17,-19],[3.5,21.6,-19],[-3.6,19.4,-18],[-5.4,15.4,-17.4]].map(a=>new V(...a))),fr=curve.computeFrenetFrames(72)
 const stalk=surface((u,v)=>{const a=v*tau,i=Math.round(u*72),w=mix(.62,.075,u**.7);return curve.getPoint(u).addScaledVector(fr.normals[i],w*cos(a)).addScaledVector(fr.binormals[i],w*sin(a)).toArray()},72,10)
 const stem=new T.Mesh(stalk,porcelain);p.add(stem)
 const pts=[]
 for(let j=0;j<=40;j++){const a=j*pi/40,b=-cos(a);pts.push(new T.Vector2(max(.001,sin(a)*(1-.62*ss(0,1,b))),b+.51*max(0,b)**4))}
 const morning=paint(`void main(){
  vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.);
  vec3 q=n-v*z;vec3 d=normalize(-v*(1.-dot(q,q)*.8)-q*1.65);
  float h=d.y+.06*noise(d*9.)+.03*noise(d*23.);
  vec3 c=mix(mix(CYAN,ORBITAL,smoothstep(.0,.8,-h)),here(d,0.),smoothstep(-.012,.014,h));
  c+=here(reflect(-v,n),1.)*pow(1.-z,2.)*.8+IVORY*pow(max(0.,dot(n,normalize(v+as))),48.)*.85;
  gl_FragColor=vec4(air(c,W),1.);}`)
 const big=new T.Mesh(new T.LatheGeometry(pts,46),morning);p.add(big)
 const growth={value:0},drops=[]
 const blade=surface((u,v)=>[(u-.5)*(1-v*v),v,v*v*.21],1,4)
 const grass=new T.InstancedMesh(blade,paint(`void main(){
  vec3 c=mix(ORBITAL,CYAN,smoothstep(0.,.76,P.y));c=mix(c,FOAM,P.y*P.y);
  c*=.77+.34*sin(P.x*3.+W.x*1.5+W.z);
  gl_FragColor=vec4(air(c,W),1.);}`,{side:T.DoubleSide,uniforms:{growth},vert:`
  uniform float t,growth;varying vec3 W,N,P;
  void main(){P=position;vec3 b=instanceMatrix[3].xyz;vec3 l=mat3(instanceMatrix)*position;
   float tall=smoothstep(1.48,2.4,length(instanceMatrix[1].xyz));
   l.y*=1.+growth*.7*tall;
   l.x+=tall*l.y*P.y*.32*sin(b.z*.56+b.x*.23);
   vec4 w=modelMatrix*vec4(l+b,1.);w.x+=tall*.062*l.y*P.y*sin(w.z*.53+t*.72);W=w.xyz;N=normal;gl_Position=projectionMatrix*viewMatrix*w;}`}),1000)
 const o=new T.Object3D()
 for(let j=0;j<grass.count;j++){
  const z=5-32*r(),x=(r()-.5)*36,d=hypot(x+5.4,z+17.4),path=abs(x-min(0,z*.31))
  const h=(.24+ss(20,4,d)*(1.3+3*r())+.6*r())*mix(.09,1,ss(1.15,3.8,path)*ss(2,5,d))
  o.position.set(x,soil(x,z)-.06,z);o.rotation.y=1.1*sin(z*.5)+r()*2
  o.scale.set(.07+h*.061,h,h);o.updateMatrix();grass.setMatrixAt(j,o.matrix)
  if(drops.length<30&&h>.44&&h<1.46&&path<6)drops.push([...q.set(0,1,.21).applyMatrix4(o.matrix).toArray(),.055+r()*.13])
 }
 p.add(grass);beads(p,drops.length,j=>drops[j],morning)
 return {big,stem,growth,soil,r}
}
// 05 · THREAD. Every line on the coast passes through one eye.
function exchange(p,motions,{height}){
 const eye=new V(3.4,12.5,-20),shape=new T.Shape(),hole=new T.Path(),H=46
 const w=y=>1.98*sin(pi*min(1,.36+.64*(1-y/H)))**.8*(1-.98*ss(20,46,y))
 for(let j=0;j<=80;j++){const y=j/80*H;j?shape.lineTo(-w(y),y):shape.moveTo(-w(0),0)}for(let j=80;j>=0;j--){const y=j/80*H;shape.lineTo(w(y),y)}
 hole.absellipse(0,16.2,1.08,4.1,0,tau);shape.holes.push(hole)
 const needle=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.7,bevelEnabled:true,bevelSize:.32,bevelThickness:.42,bevelSegments:5,curveSegments:48}),porcelain)
 needle.position.set(eye.x,eye.y-16.2,eye.z-.35);needle.rotation.y=-.18;p.add(needle)
 // One cloth is drawn through the eye. It lies on the sand on this side and fills the sky on the other.
 const grip=new V(-3.55,1.66,4.6),ends=[],list=[],r=rng(5)
 const near=(u,k)=>{const f=(1-k)**.8,g=k**1.75,w=cos(u*39+k*2.6)+.45*cos(u*71-k*3)
  return [mix(mix(-31,-4.9,u),eye.x,k)+.22*sin(u*tau)*k-.4*w*f*k,mix(.9+1.1*(1-u)*sin(u*9),eye.y+(u-.5)*3.9,g)+.62*w*f,mix(mix(-13,5.4,u)+5*sin(u*pi),eye.z,k)+.5*w*f*k]}
 const beyond=(u,k)=>{const f=k**.7,w=cos(u*31-k*4)+.4*cos(u*57+k*5),lift=sin(k*pi*1.35+u*1.8)
  return [mix(eye.x,eye.x+mix(-9,64,u**.9),k**1.1)+3*lift*k,mix(eye.y+(u-.5)*3.9,mix(66,20,u)+9*sin(u*pi*1.6),k**.86)+7*lift*k*(1-.35*k)+1.5*w*f,mix(eye.z,mix(-74,-34,u),k)+1.8*w*f]}
 nearest(silk(p,surface(near,150,44),{alpha:.93,warm:.86,move:'float q=1.-s.y;p.y+=q*s.y*1.1*sin(s.y*7.-t*.9+s.x*5.);p.x+=q*s.y*.5*sin(t*.6+s.x*9.);'}))
 nearest(silk(p,surface(beyond,150,56),{alpha:.86,warm:.92,phase:2,move:'p.y+=s.y*2.7*sin(s.y*8.-t*.62+s.x*4.);p.x+=s.y*1.4*sin(t*.41+s.x*7.+s.y*3.);'}))
 // A few threads have come loose from it. None of them is straight.
 for(let j=0;j<80;j++)ends.push(new V(grip.x+(j-40)*.05,grip.y,grip.z).distanceTo(eye)+90+j*.4)
 for(let j=0;j<11;j++){
  const u=j/10,x=grip.x+1.7*(u-.5),y=grip.y+.9*(r()-.5),z=grip.z-.6+1.1*r(),turn=r()*6
  strand(list,k=>{const q=(1-k)**7,c=k*(1-k);return [mix(x,eye.x,k)-2.8*q+.8*c*sin(k*9+turn),mix(y,eye.y+(u-.5)*1.6,k**1.6)-1.3*q+.7*c*cos(k*8+turn),mix(z,eye.z,k)-1.4*q]},30,.007+.005*r(),{phase:u,tone:.8+.2*r(),alpha:.8})
 }
 for(let j=0;j<14;j++){const u=(j+r())/14,h=.5+1.6*r();strand(list,k=>{const q=beyond(u,k);return [q[0],q[1]+h*sin(k*pi),q[2]]},24,.03,{phase:u,tone:1,alpha:.75})}
 const fan=threads(p,list,{pulse:.033}),m=fan.material
 m.vertexShader='uniform vec3 palm;\n'+m.vertexShader.replace('vec4 ea=',`
  vec3 delta=A-palm;A.xy+=normalize(delta.xy+vec2(.001))*exp(-dot(delta,delta)*.6)*.5;
  delta=B-palm;B.xy+=normalize(delta.xy+vec2(.001))*exp(-dot(delta,delta)*.6)*.5;
  vec4 ea=`)
 m.uniforms.palm={value:new V()}
 return {eye,grip,ends,palm:m.uniforms.palm.value,height}
}
// 06 · RIPPLE. It is day. Someone has pinched the water and lifted it, and the night came with it.
function pool(p){
 // Both faces share the same rim. The two high points become dimples underneath.
 const pins=[[5.8,21,-34],[-6.3,16,-32]],shape=up=>surface((u,v)=>{
  const a=u*tau,b=(v-.5)*pi,r=cos(b),x=16*r*cos(a),z=-23+15*r*sin(a)
  let h=0
  for(const [px,y,pz] of pins){
   const dx=x-px,dz=z-pz,d=hypot(dx,dz),w=1+.09*sin(Math.atan2(dx,dz)*4+d*.35)
   h+=y*Math.exp(-d*w/3.6)
  }
  if(up)return [x*1.22,23+5.9*sin(b)+.18*x-.12*(z+23)-max(0,-sin(b))*h*.34,z*1.06]
  return [x,.03+sin(b)*(.88+h*1.48),z]
 },128,76)
 const g=shape(false),end=shape(true)
 g.setAttribute('lifted',end.attributes.position);g.setAttribute('tilted',end.attributes.normal)
 const lift={value:0},inside={value:0}
 const water=new T.Mesh(g,paint(ENGRAVE+`uniform float inside;varying vec2 bed;void main(){
  vec3 v=normalize(cameraPosition-W),n=normalize(N);n*=sign(dot(n,v));
  n=normalize(n+.034*sin(W.yzx*.84+t*.46+sin(W.zxy*.57-t*.31)));
  float f=pow(1.-clamp(dot(n,v),0.,1.),2.3);
  vec3 r=reflect(-v,n),q=refract(-v,n,.71);
  vec3 c=other(normalize(q-1.08*n),.7)*.55+ORBITAL*.37;
  c=mix(c,other(r,1.),.19+.76*f);
  float swell=noise(W*.32+t*.16);
  float caustic=sin(W.x*.49+t*.54+sin(W.z*.67)+swell)+sin(W.z*.57-t*.64+W.y*.36-swell);
  c*=.81+.35*swell;
  c+=CYAN*exp(-sq(caustic*3.1))*.29;
  c+=FOAM*(.28*exp(-sq(caustic*3.2))+.09)*smoothstep(.2,-.7,n.y);
  c+=PEARL*(pow(max(dot(r,bs),0.),64.)+.48*pow(f,3.))+CYAN*.28;
  // Bipolar coordinates on the original sheet stay attached as it lifts.
  vec2 a=bed-vec2(5.8,-34.),b=bed-vec2(-6.3,-32.);
  float angle=atan(a.x*b.y-a.y*b.x,dot(a,b)),potential=log((length(a)+.03)/(length(b)+.03));
  float stream=angle*5.092958+.043*sin(potential*7.+t*.42);
  float etch=isolines(stream,.0625,6.,.04),spine=isolines(stream,.5,14.,.15);
  float run=pow(.5+.5*cos(potential*5.-t*.72+sin(angle*8.)),6.);
  float filaments=(.44*etch+.56*spine)*smoothstep(.0,2.,abs(P.y));
  c=mix(c,c*ORBITAL,filaments*(1.-night)*.72);
  c+=shine(mix(CYAN,IVORY,run))*(filaments*(.15+.46*run)+run*.044)*night;
  c+=shine(stars(normalize(vec3(bed.x,P.y+4.,bed.y+3.)),.24,t))*.84;
  c=mix(c,CORAL,reach(W,2.)*.55);float veil=mix(1.,smoothstep(.15,8.,distance(cameraPosition,W)),inside);
  gl_FragColor=vec4(air(c,W),(gl_FrontFacing?.46:.96)*(.12+.88*veil));
 }`,{transparent:true,side:T.DoubleSide,uniforms:{lift,inside},vert:`varying vec2 bed;attribute vec3 lifted,tilted;uniform float lift,t;varying vec3 W,N,P;
 void main(){bed=position.xz;P=mix(position,lifted,lift);P.y+=.23*sin(P.x*.36+t*.55+P.z*.21)*lift;
 W=(modelMatrix*vec4(P,1.)).xyz;N=mat3(modelMatrix)*mix(normal,tilted,lift);
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`}))
 water.frustumCulled=false;p.add(water)
 const tips=new T.Group();p.add(tips)
 const st=[]
 for(const [a,,b] of pins){
  const pos=g.attributes.position
  let k=0
  for(let j=1;j<pos.count;j++)if(hypot(pos.getX(j)-a,pos.getZ(j)-b)<2&&pos.getY(j)>pos.getY(k))k=j
  const x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k)
  pearl(tips,x,y,z,.38,coral);strand(st,u=>[x,y+u*44,z],3,.03,{tone:1})
 }threads(tips,st)
 // One continuous pair of stringers carries each flight.
 const tread=paint(ENGRAVE+`void main(){
  vec3 n=normalize(N);vec3 c=mix(light(n),FOAM,.23);
  float x=P.x*3.68,d=(.5-P.z)*1.03+(.5-P.y)*.18;
  float edge=max(hair(d-.07,.9),hair(d-.15,.32));
  float loop=hair(d-.11-.036*sin(x*32.),.22)*smoothstep(.09,.015,fwidth(x));
  // The return of the nosing is visible from beneath the flight.
  float underside=step(P.y,-.499);
  vec2 q=P.xz*vec2(2.12,2.38);
  float flute=length(q)+.055*cos(atan(q.y,q.x)*10.);
  float back=max(hair(flute-.87,.48),hair(flute-.76,.25));
  float line=max(max(edge,.72*loop),underside*back);
  c=mix(c,ORBITAL,line*.78);c+=shine(mix(CYAN,FOAM,edge))*night*(.17*line+.046);
  gl_FragColor=vec4(air(c,W),1.);}`)
 const rails=[],ends=[],stepX=(d,j)=>d*(5.8+2.2*sin(j*.21))
 boxes(p,48,tread,(o,k)=>{
  const d=k<24?-1:1,j=k%24+6,x=stepX(d,j),y=(j-7)*.42,z=-j*1.06
  o.position.set(x,y,z);o.scale.set(3.68,.18,1.03)
  for(const h of [-1,1])ends.push([x+h*1.76,y+.11,z+.39,.086])
 })
 for(const d of [-1,1])for(const h of [-1,1])for(const k of [0,1]){
  strand(rails,u=>{const j=6+23.4*u;return [stepX(d,j)+h*1.61,(j-7)*.42-.27-k*.14,-j*1.06]},88,k?.027:.083,{tone:k?1:.32})
 }
 threads(p,rails);beads(p,ends.length,j=>ends[j])
 return {water,tips,lift,inside}
}

// 07 · VEIL as structure. A cathedral that is only the gaps between threads.
function cathedral(p,motions){
 const tab=[0];{let q=null;for(let k=0;k<=400;k++){const a=mix(-.03,1.03,k/400)*pi,c=cos(a),s=max(0,sin(a)),p=[8.8*Math.sign(c)*abs(c)**.86,17.5*s**.8];if(q)tab.push(tab.at(-1)+hypot(p[0]-q[0],p[1]-q[1]));q=p}}
 const even=u=>{const l=u*tab[400];let k=1;while(k<400&&tab[k]<l)k++;return mix(-.03,1.03,(k-1+(l-tab[k-1])/(tab[k]-tab[k-1]||1))/400)*pi}
 const vault=(sc,y0)=>surface((u,v)=>{const a=even(u),z=mix(7,-38,v),bay=abs(cos(v*pi*5)),n=bay**3,rx=(8.8-1.5*n)*sc,c=cos(a),s=max(0,sin(a));
  return [rx*Math.sign(c)*abs(c)**.86,y0+(17.5-3.4*n*s)*sc*s**.8,z+.35*sin(a*2)*n]},92,85)
 const pulse={value:new Float32Array(5)},loose={value:0}
 const canopy=lace(p,vault(1,.75),{cells:[14,16],petals:8,density:1.26,move:`
 float wave=0.;
 for(int i=0;i<5;i++){float d=p.z-2.5+float(i)*9.;wave+=song[i]*exp(-d*d*.036);}
 p.x+=.43*wave*sin(t*2.+p.y*.23)+.09*sin(p.z*.5+t*.5);
 p.y+=.36*wave*sin(s.x*3.14159)+.07*sin(p.z*.8+t*.6);bright=wave;`})
 const m=canopy.material
 m.uniforms.song=pulse
 m.vertexShader='uniform float song[5];varying float bright;'+m.vertexShader
 // Close up, reveal the two twisted plies of the thread and their binding stitch.
 m.fragmentShader='varying float bright;'+m.fragmentShader.replace('if(a<.012)',`
 vec2 ply=sin(vec2(p.x+p.y,p.x-p.y)*185.);
 float twist=ply.x*ply.y,stitch=smoothstep(.22,.82,twist);
 float near=1.-smoothstep(.004,.016,w);
 c*=1.+near*(twist*.32-.11);a*=1.-near*(1.-stitch)*.52;
 a*=smoothstep(.19,.79,distance(cameraPosition,W));
 c+=bright*mix(CREAM,IVORY,bright)*1.65;a*=1.+bright;if(a<.012)`)
 // Shell marquetry. Each bay answers the note underfoot.
 const pave=new T.Mesh(new T.PlaneGeometry(15,27.2),paint(ENGRAVE+`
 uniform float song[5];void main(){
  vec2 p=vec2(P.x,6.5+P.y);float bay=clamp(floor((p.y+7.)/9.),0.,2.);
  vec2 q=vec2(p.x,p.y+2.5-bay*9.);
  float r=length(q),a=atan(q.y,q.x);
  float e=abs(p.x),border=hair(e-6.64,.6)+hair(e-6.84,.22);
  float pearl=cos(12.*a),petal=r-2.98-.74*pearl;
  float rose=guilloche(q/4.32,12.,0.);
  float line=max(rose,max(hair(petal,.36),hair(petal-.09,.12))*.67);
  float shell=.5+.5*sin(r*6.+4.*pearl+noise(W*1.6));
  vec3 c=mix(FOAM,CREAM,.28+.52*shell)*(.47+.17*shell);
  c=mix(c,CYAN*.66,.46*smoothstep(3.9,4.2,r));
  float note=song[int(bay)];
  c=mix(c,ORBITAL*.8,min(1.,line+border)*.82);
  c+=shine(mix(CYAN,CREAM,.52+.45*pearl))*(.48*night+note*.45)*(line+.32*border);
  float alpha=max(smoothstep(4.41,4.25,r),.72*border);
  gl_FragColor=vec4(air(c,W),alpha*smoothstep(13.6,13.4,abs(P.y)));
 }`,{transparent:true,depthWrite:false,uniforms:{song:pulse}}))
 pave.position.set(0,-.055,-6.5);pave.rotation.x=-pi/2;p.add(pave)
 const cloth=surface((u,v)=>[u,v,0],46,24)
 const drapes=new T.InstancedMesh(cloth,paint(ENGRAVE+`varying vec2 s;varying float slope;
 void main(){
 vec3 n=normalize(vec3(-slope,.12,1.)),v=normalize(cameraPosition-W);
 float f=abs(dot(n,v)),lightness=smoothstep(-1.3,1.3,n.x);
 vec3 c=mix(mix(ROSE,APRICOT,.62)*.68,MILK,lightness)*(.76+.31*f);
 c+=CREAM*pow(lightness,6.)*.15;
 float edge=min(min(s.x,1.-s.x),1.-s.y);
 float hem=max(1.-smoothstep(.009,.017,edge),.7*hair(edge-.035,.4));
 float lit=pow(lightness,3.);
 vec3 moonlight=mix(ORBITAL*.52,FOAM*.73,lit)+CYAN*(.22+.54*pow(1.-f,3.));
 c=mix(mix(c,IVORY,hem),shine(moonlight+mix(CREAM,IVORY,lit)*hem*.85),night);
 gl_FragColor=vec4(air(c,W),.53+.35*(1.-f)+hem*.26);
 }`,{side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{loose},vert:`
 varying vec3 W,N,P;varying vec2 s;varying float slope;uniform float loose,t;
 void main(){
 s=uv;float j=float(gl_InstanceID),h=mod(j,2.)*2.-1.,z=-2.-12.*floor(j*.5);
 float u=s.x,v=s.y,k=min(1.,v/.66),q=max(0.,(v-.66)/.34),x0=mix(.7,6.9,u);
 float drop=smoothstep(0.,4.,loose-j*.94);
 float x=mix(x0,mix(5.75,6.95,u),pow(k,1.7))+(u-.5)*q*2.2;
 float y=v<.66?mix(.75+14.1*pow(max(0.,1.-pow(x0/7.4,2.33)),.4),4.7,k)-1.9*sin(3.14159*k)*(1.-u):mix(4.7,.45,q);
 float a=u*28.+z+v*1.6+t*.27;
 slope=h*(cos(a)+.64*cos(2.*a+v*3.))*(.96+.44*k);
 float fold=sin(a)+.32*sin(a*2.+v*3.);
 x=mix(x,x0+1.9*sin(v*2.4)+v*sin(t*.58+j),drop*v*1.1);
 y+=drop*v*v*(3.+1.1*sin(t*.56+j+u*5.));
 z+=fold*(.19+.26*k+.31*drop)+v*(.18+drop)*sin(t*.54+v*5.+j);
 P=vec3(x*h,y,z);N=normal;vec4 w=modelMatrix*vec4(P,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`}),6)
 drapes.frustumCulled=false;drapes.renderOrder=5;p.add(drapes);nearest(drapes)
 const rose=new T.Group();p.add(rose);rose.position.set(0,10.4,-36);const d=doily(rose,11.2,{petals:20,alpha:1.6});motions.push(t=>d.rotation.z=t*.012)
 const glass=new T.Mesh(new T.CircleGeometry(11.13,112),paint(ENGRAVE+`void main(){
  vec2 q=P.xy/11.13;float r=length(q),a=atan(q.y,q.x);
  vec3 sky=kept(normalize(vec3(q.x,.19+q.y*.63,-1.)),1.);
  float foil=guilloche(q,20.,0.);
  vec3 c=mix(sky,shine(CREAM),.22+.24*cos(a*10.)*sin(r*9.));
  c+=shine(IVORY)*(.82*exp(-r*r*14.)+.22*foil);
  gl_FragColor=vec4(air(c,W),night*.73*smoothstep(1.,.79,r));
 }`,{transparent:true,depthWrite:false,side:T.DoubleSide}))
 glass.position.z=-.12;rose.add(glass)
 const ribs=[],pearls=[]
 for(let k=0;k<=5;k++){
  const z=7-9*k,f=u=>{const a=u*pi,c=cos(a);return [7.3*Math.sign(c)*abs(c)**.86,.75+14.1*sin(a)**.8,z]}
  for(let j=0;j<2;j++)strand(ribs,u=>{const q=f(u);return [q[0]*(1-.012*j),q[1]-.12*j,z+.05*j]},64,.048,{tone:1})
  strand(ribs,f,88,.146,{tone:.43})
  for(let j=0;j<=8;j++)pearls.push([...f(j/8),j===4?.42:.142])
  if(k===5)continue
  // Diagonal ribs meet at the boss above the middle of the bay.
  for(const h of [-1,1])for(const side of [-1,1]){
   const arch=u=>{
    const a=pi*.5*u,n=cos(a)**3
    return [h*(8.8-1.5*n)*cos(a)**.86,.75+(17.5-3.4*n*sin(a))*sin(a)**.8,z-4.5+side*4.5*(1-u)]
   }
   strand(ribs,arch,52,.092,{tone:.76})
   for(const j of [-1,1])strand(ribs,u=>{
    const v=arch(u);v[2]+=j*.53*sin(5*pi*u)**2;return v
   },100,.032,{tone:1})
  }
  pearls.push([0,18.22,z-4.5,.51])
  // A thread suspends a little crown of milk glass at each springing.
  for(const h of [-1,1]){
   const x=h*4.88,y=5.1+1.23*sin(k*2.7+h),b=z-4.5
   strand(ribs,u=>[x,y+u*(15.65-y),b],6,.028,{tone:1})
   strand(ribs,ring(x,y,b,.58,pi/2),40,.052)
   pearls.push([x,y-.25,b,.39])
   for(let j=0;j<7;j++){
    const a=tau*j/7,dx=.58*cos(a),dz=.58*sin(a),l=.45+.36*cos(2*a+k)
    strand(ribs,u=>[x+dx*u,y+1.15*(1-u),b+dz*u],3,.021)
    strand(ribs,u=>[x+dx,y-u*l,b+dz],2,.017)
    pearls.push([x+dx,y-l,b+dz,.119])
   }
  }
 }
 strand(ribs,u=>[0,1.8+u*14.8,-8],8,.026,{tone:1})
 strand(ribs,u=>[0,1.65+u*14,-19],8,.023,{tone:1})
 threads(p,ribs);beads(p,pearls.length,j=>pearls[j])
 const knot=beads(p,1,()=>[0,1.65,-19,.23],coral)
 const ties=beads(p,6,j=>[(j%2?1:-1)*6.35,4.7,-1.62-12*Math.floor(j/2),.34])
 const knots=beads(p,7,j=>{const a=.008+.018*j;return [7.3*cos(a)**.86,.75+14.1*sin(a)**.8,0,.048]})
 return {pulse,loose,knot,ties,knots}
}
// 08 · HORIZON. A pearl rises half out of the sea, and the sea completes it. It is an eye, opening. The door is its pupil.
function waiting(p){
 const path=j=>[j<13?0:sin((j-12)*.12)*5,max(0,j-12)*.58,6-j*2.34]
 boxes(p,19,porcelain,(o,j)=>{const [x,y,z]=path(j);o.position.set(x,y-.11,z);o.scale.set(7,.2,2.06)})
 const rail=[],beadsAt=[]
 for(const d of [-1,1])for(let k=0;k<4;k++){const a=path(k*4),b=path(k*4+4),A=[a[0]+d*3.4,a[1]+1.25,a[2]],B=[b[0]+d*3.4,b[1]+1.25,b[2]];rail.push([A[0],A[1],A[2],A[0],a[1],A[2],.035,0,.9,1]);const f=u=>[mix(A[0],B[0],u),mix(A[1],B[1],u)-1.9*u*(1-u),mix(A[2],B[2],u)];strand(rail,f,14,.022,{tone:.9});beadsAt.push([...A,.15]);for(let q=1;q<14;q++)beadsAt.push([...f(q/14),.04])}
 threads(p,rail);beads(p,beadsAt.length,j=>beadsAt[j])
 const iris=pearl(p,3.3,-2.25,-68,25)
 const lid=pearl(p,3.3,-2.25,-43,10);lid.scale.y=7.4
 const light=pearl(p,0,-2,0,.17,coral)
 const pool=new T.Mesh(new T.PlaneGeometry(14,14),paint(`void main(){
  float r=length(P.xy);
  gl_FragColor=vec4(mix(BLUSH,CORAL,smoothstep(0.,2.,r)),.74*exp(-r*.64));
 }`,{transparent:true,depthWrite:false,side:T.DoubleSide}))
 pool.rotation.x=-pi/2;light.add(pool)
 const gate=new T.Group();gate.position.set(3.3,5.82,-36);p.add(gate)
 door(gate,new T.CircleGeometry(3.05,96),0,{bend:.9,up:.16});const frame=new T.Mesh(band(3.22,.3,.5,160),nacre);frame.rotation.x=pi/2;gate.add(frame)
 const halo=[];for(let k=0;k<9;k++)strand(halo,ring(0,0,-.2-k*.12,3.6+k*.14),110,.016,{tone:.95,alpha:.9-k*.08});threads(gate,halo)
 return {iris,lid,light}
}
export const build=[terminal,archive,observatory,garden,exchange,pool,cathedral,waiting]
export {silk,lace,doily,door,threads,strand,ring,surface,nacre,chrome,porcelain,ink,coral,dew,skin,paint,sphere,small,rng,ss,mix}
