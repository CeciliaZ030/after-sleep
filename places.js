// Eight shores, eight hours. Each is one primitive at a scale the body cannot hold.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {U} from './sky.js'
import {orient,nacre,chrome,porcelain,ink,coral,dew,threads,strand,ring,surface,silk,lace,doily,skin,door,paint} from './matter.js'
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
function observatory(p,motions){
 const g=new T.Group();p.add(g);g.position.set(9,11,-47);g.rotation.set(.1,-.3,0)
 const engraved=paint(`void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.),f=pow(1.-z,3.);vec3 c=light(n);float a=atan(P.z,P.x)/6.2831853,r=length(P.xz);
 float e=fwidth(a)*720.+1e-4,m=abs(fract(a*720.)-.5);float face=(r-24.6)/3.4;float major=step(.5,1.-step(.02,abs(fract(a*72.+.5)-.5)));
 float tick=(1.-smoothstep(.10,.10+e,.5-m))*step(face,.24+.16*major)*(1.-smoothstep(.2,.6,e));c=mix(c,COBALT*.7,tick*.75);
 for(int i=0;i<4;i++){float q=.46+float(i)*.12;c=mix(c,COBALT*.8,(1.-smoothstep(.0,fwidth(face)*1.2,abs(face-q)-.003))*.5);}
 c=mix(c,other(reflect(-v,n),1.5),.1+.7*f);c+=IVORY*pow(max(dot(reflect(-v,n),as),0.),40.)*.8;gl_FragColor=vec4(air(c,W),1.);}`)
 const ringMesh=new T.Mesh(band(26.3,3.4,2.2,320),engraved);ringMesh.rotation.x=pi/2;g.add(ringMesh)
 door(g,new T.CircleGeometry(24.8,160),6,{az:2*pi/4})
 const arm=new T.Group();g.add(arm);const thin=new T.Mesh(band(30.6,.34,.34,320),chrome);thin.rotation.x=pi/2;arm.add(thin);arm.rotation.set(.5,.72,0)
 const list=[];for(let k=0;k<34;k++)strand(list,ring(0,0,.3,8.2+k*.23+(k>20?.9:0),0,0),150,.018,{tone:.9,alpha:k%6?.42:.95});for(let k=0;k<12;k++){const a=k*tau/12;list.push([8.2*cos(a),8.2*sin(a),.3,24.6*cos(a),24.6*sin(a),.3,.02,0,.8,.4])}
 const fine=threads(g,list,{gain:.8});fine.renderOrder=4
 const moon=pearl(g,0,0,7,4.6),mate=pearl(g,0,0,8,1.1,chrome)
 motions.push(t=>{const a=.9+t*.045;moon.position.set(16.5*cos(a),4+9.5*sin(a),6.5+3*sin(a*.7));mate.position.set(16.5*cos(a+.62),4+9.5*sin(a+.62),9);arm.rotation.z=t*.02;fine.rotation.z=-t*.011})
 beads(p,72,j=>{const a=j*tau/72;return [16*cos(a),.12,-13+16*sin(a),j%6?.05:.17]})
}
// 04 · PEARL. One drop is about to fall. The whole morning is inside it, upside down.
function garden(p,motions){
 const r=rng(77),stems=[],drops=[]
 for(let j=0;j<820;j++){
  const s=r()>.5?1:-1,x=s*(1.7+19*r()**1.15),z=7-r()*36,w=abs(sin(x*.31+z*.11)*cos(z*.27-x*.06)),h=.35+(1.05+abs(x)*.2)*w*1.5+r()*.45,lean=.62*sin(z*.4+x*.2)+.3*(r()-.5)
  const f=u=>[x+lean*h*u*u*.62,u*h*(1-.1*u),z+.24*h*u*u*sin(x)]
  strand(stems,f,6,.013,{tone:u=>.05+.7*u*u,alpha:u=>.3+.6*u,phase:r()});if(j%2===0){const q=f(1);drops.push([q[0],q[1]-.02,q[2],.035+.13*r()**3])}
 }
 threads(p,stems,{sway:[.035,.9,1.1,0]});beads(p,drops.length,j=>drops[j],dew)
 const curve=new T.CatmullRomCurve3([[17,-3,-13],[16.6,7,-16],[12,17,-19],[3.5,21.6,-19],[-3.6,19.4,-18],[-5.4,15.4,-17.4]].map(a=>new V(...a))),fr=curve.computeFrenetFrames(90)
 const stalk=surface((u,v)=>{const q=curve.getPoint(u),i=Math.min(90,Math.round(u*90)),a=v*tau,w=mix(.62,.075,u**.7);return q.addScaledVector(fr.normals[i],w*cos(a)).addScaledVector(fr.binormals[i],w*sin(a)).toArray()},90,14)
 p.add(new T.Mesh(stalk,porcelain))
 const pts=[];for(let j=0;j<=60;j++){const a=j*pi/60,q=1-j/60;pts.push(new T.Vector2(max(.0001,sin(a)*(1-.62*ss(.5,1,1-j/60)*(1))*1),cos(a)*(j<30?1+.55*(cos(a)**3):1)))}
 const hang=new T.Group();hang.position.set(-5.4,15.5,-17.4);p.add(hang)
 const big=new T.Mesh(new T.LatheGeometry(pts.reverse(),96),dew);big.position.y=-7.6;big.scale.setScalar(5);hang.add(big)
 motions.push(t=>{big.scale.set(5-.09*sin(t*.8),5+.17*sin(t*.8),5-.09*sin(t*.8));hang.rotation.z=.018*sin(t*.4)})
 const rip=[];for(let k=0;k<3;k++)strand(rip,ring(-5.4,.05,-17.4,1.2+k*k*.13+k*.5,pi/2),90,.03,{tone:.95,alpha:.95-k*.09});threads(p,rip)
}
// 05 · THREAD. Every line on the coast passes through one eye.
function exchange(p){
 const eye=[3.4,12.5,-20],shape=new T.Shape(),hole=new T.Path(),H=46
 const w=y=>1.9*Math.pow(max(0,sin(pi*min(1,.36+.64*(1-y/H)))),.8)*ss(0,.03,1-y/H+.004)
 for(let j=0;j<=80;j++){const y=j/80*H;j?shape.lineTo(-w(y),y):shape.moveTo(-w(0),0)}for(let j=80;j>=0;j--){const y=j/80*H;shape.lineTo(w(y),y)}
 hole.absellipse(0,16.2,.92,4.1,0,tau);shape.holes.push(hole)
 const needle=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.7,bevelEnabled:true,bevelSize:.32,bevelThickness:.42,bevelSegments:5,curveSegments:48}),nacre)
 needle.position.set(eye[0],eye[1]-16.2,eye[2]-.35);needle.rotation.set(0,-.12,0);p.add(needle)
 const list=[],r=rng(5)
 for(const d of [-1,1])for(let j=0;j<190;j++){
  const u=j/189,a=mix(-.25,1.22,u)*pi
  const A=[-6+27*cos(a)*-1,1.4+24*sin(a*.86+.12),9+7*sin(a*2)],q=(d>0?u:1-u),E=[eye[0]+.42*sin(u*tau),eye[1]+mix(-3.1,3.1,q),eye[2]]
  const b=mix(-.42,1.02,u),B=[eye[0]+86*sin(b*2.2-.7),1+62*u**1.5+d*2,-104+26*cos(b*3)]
  const ph=r(),tone=.25+.7*(j%7===0)+.12*r(),al=j%7?.5:.95
  list.push([...A,...E,.016,ph,tone,al*.55,0,.3],[...E,...B,.03,ph,tone,al,.3,1])
 }
 threads(p,list,{pulse:.045})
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
 const water=new T.Mesh(g,paint(`uniform float inside;void main(){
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
  c=mix(c,CORAL,reach(W,2.)*.55);float veil=mix(1.,smoothstep(.15,8.,distance(cameraPosition,W)),inside);
  gl_FragColor=vec4(air(c,W),(gl_FrontFacing?.46:.96)*(.12+.88*veil));
 }`,{transparent:true,side:T.DoubleSide,uniforms:{lift,inside},vert:`attribute vec3 lifted,tilted;uniform float lift,t;varying vec3 W,N,P;
 void main(){P=mix(position,lifted,lift);P.y+=.23*sin(P.x*.36+t*.55+P.z*.21)*lift;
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
 for(let d of [-1,1])boxes(p,24,porcelain,(o,j)=>{j+=6;o.position.set(d*(5.8+2.2*sin(j*.21)),(j-7)*.42,-j*1.06);o.scale.set(3.68,.2,1.03)})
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
 m.fragmentShader='varying float bright;'+m.fragmentShader.replace('if(a<.012)','c+=bright*mix(CREAM,IVORY,bright)*1.65;a*=1.+bright;if(a<.012)')
 const cloth=surface((u,v)=>[u,v,0],46,24)
 const drapes=new T.InstancedMesh(cloth,paint(`varying vec2 s;varying float slope;
 void main(){
 vec3 n=normalize(vec3(-slope,.12,1.)),v=normalize(cameraPosition-W);
 float f=abs(dot(n,v)),lightness=smoothstep(-1.3,1.3,n.x);
 vec3 c=mix(mix(ROSE,APRICOT,.62)*.68,MILK,lightness)*(.76+.31*f);
 c+=CREAM*pow(lightness,6.)*.15;
 float hem=1.-smoothstep(.012,.024,min(s.x,1.-s.y));
 c=mix(c,IVORY,hem);gl_FragColor=vec4(air(c,W),.53+.35*(1.-f)+hem*.26);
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
 drapes.frustumCulled=false;drapes.renderOrder=2;p.add(drapes)
 const rose=new T.Group();p.add(rose);rose.position.set(0,10.4,-36);const d=doily(rose,11.2,{petals:20,alpha:1.6});motions.push(t=>d.rotation.z=t*.012)
 const ribs=[],pearls=[]
 for(let k=0;k<=5;k++){
  const z=7-9*k,f=u=>{const a=u*pi,c=cos(a);return [7.3*Math.sign(c)*abs(c)**.86,.75+14.1*sin(a)**.8,z]}
  for(let j=0;j<2;j++)strand(ribs,u=>{const q=f(u);return [q[0]*(1-.012*j),q[1]-.12*j,z+.05*j]},64,.048,{tone:1})
  for(let j=0;j<=8;j++)pearls.push([...f(j/8),.142])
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
function waiting(p,motions,{player}){
 const path=j=>[j<13?0:sin((j-12)*.12)*5,max(0,j-12)*.58,6-j*2.34]
 boxes(p,58,porcelain,(o,j)=>{const [x,y,z]=path(j);o.position.set(x,y-.11,z);o.scale.set(7,.2,2.06)})
 const rail=[],beadsAt=[]
 for(const d of [-1,1])for(let k=0;k<14;k++){const a=path(k*4),b=path(k*4+4),A=[a[0]+d*3.4,a[1]+1.25,a[2]],B=[b[0]+d*3.4,b[1]+1.25,b[2]];rail.push([A[0],A[1],A[2],A[0],a[1],A[2],.035,0,.9,1]);const f=u=>[mix(A[0],B[0],u),mix(A[1],B[1],u)-1.9*u*(1-u),mix(A[2],B[2],u)];strand(rail,f,14,.022,{tone:.9});beadsAt.push([...A,.15]);for(let q=1;q<14;q++)beadsAt.push([...f(q/14),.04])}
 threads(p,rail);beads(p,beadsAt.length,j=>beadsAt[j])
 const sun=new T.Mesh(new T.SphereGeometry(1,220,140),paint(`void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.);float h=n.y+.02*fbm(n*9.);
  vec3 sd=normalize(vec3(as.x,.3,as.z));float side=1.+dot(n,sd);
  vec3 c=mix(mix(ORBITAL,CYAN,.5),PEARL*1.1,smoothstep(.62,1.06,side+.16*dot(n,normalize(vec3(-sd.z,0.,sd.x))*-1.)));c=mix(BLUSH*.95,c,smoothstep(.62,.80,h));c=mix(c,CORAL*.95,.28*exp(-sq((h-.655)*16.)));c*=.94+.1*sin(h*90.+fbm(n*14.)*5.)*smoothstep(1.,.5,h);
  c=mix(c,IVORY*2.4,pow(1.-z,7.));c=mix(here(normalize(vec3(-v.x,.03,-v.z)),2.),c,smoothstep(-3.,20.,W.y)*.62+.38);gl_FragColor=vec4(c,1.);}`))
 sun.scale.setScalar(150);sun.position.set(20,-160,-270);p.add(sun);sun.frustumCulled=false
 motions.push((t,dt)=>{const h=U.hand.value,d=hypot(h.x-p.position.x,h.z-p.position.z),g=1-ss(26,58,d);sun.visible=p.visible&&g>.01;sun.position.y=mix(-162,-92,g)})
 const gate=new T.Group();gate.position.set(3.3,5.82,-36);p.add(gate)
 door(gate,new T.CircleGeometry(3.05,96),0,{bend:.9,up:.16});const frame=new T.Mesh(band(3.22,.3,.5,160),nacre);frame.rotation.x=pi/2;gate.add(frame)
 const halo=[];for(let k=0;k<9;k++)strand(halo,ring(0,0,-.2-k*.12,3.6+k*.14),110,.016,{tone:.95,alpha:.9-k*.08});threads(gate,halo)
}
export const build=[terminal,archive,observatory,garden,exchange,pool,cathedral,waiting]
export {silk,lace,doily,door,threads,strand,ring,surface,nacre,chrome,porcelain,ink,coral,dew,skin,paint,sphere,small,rng,ss,mix}
