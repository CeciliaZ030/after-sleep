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
 vec3 key=mix(PEARL,CYAN,smoothstep(.0,.38,up));key=mix(key,mix(ORBITAL,CYAN,.5)*1.2,smoothstep(.45,1.,up));key=mix(key,CYAN,step(12.5,id0)*(1.-up)*.9*(1.-smoothstep(.02,.4,h)));key=mix(key,mix(BLUSH,CORAL,.35)*(1.+.45*up),step(id0,1.5)*.9);
 vec3 c=(mix(vec3(lum),sh,.22*(1.-up))+.14*mix(vec3(1.),CYAN*1.6,.7)*(1.-smoothstep(.15,.8,lum)))*mix(key,key*CYAN*1.9,.6*(1.-up)*(1.-smoothstep(.2,.75,lum))*step(1.5,id0))*mix(1.25,1.75,up)*ao;c=mix(c,other(reflect(-v,n),1.6),(.07+.6*f)*ao);
 
 c=mix(c,CORAL*vec3(1.35,.95,.78)*(1.25-.25*smoothstep(-.5,.5,P.y)),h*.95);c+=vec3(1.7,.32,.13)*h*(1.-smoothstep(-.52,.05,P.y));
 if(P.y>.5){vec2 q=P.xz*vec2(1.,1.);float id=floor(ch);vec2 g=vec2(mod(id,4.),floor(id/4.));vec2 u=clamp(q/1.02+.5,0.02,.98);float a=texture2D(glyphs,(vec2(g.x+u.x,3.-g.y+1.-u.y))/4.).r;c=mix(c,mix(ORBITAL*.8,IVORY*3.2,max(h,max(kept,lit*(.55+.45*sin(t*.9-O.y*.35+O.x*.2))))),a*mix(.72,1.,max(h,max(kept,lit))));}
 c+=IVORY*pow(max(dot(reflect(-v,n),normalize(as+vec3(0.,.35,0.))),0.),50.)*.5;
 c=mix(c,mix(CORAL*1.25,PEARL*1.3,smoothstep(0.,4.,woke)),front*.85);c+=PEARL*lit*.07;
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
function archive(p,motions){
 const n=26,g=surface((u,v)=>[u*20,v*(19+2.6*sin(u*2.2+.4)),0],26,10),a=new T.Object3D(),book=new T.Group();p.add(book);book.position.set(4.6,-.9,-25)
 const mat=paint(`varying vec2 s;varying float id;float box2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
 void main(){vec3 n=normalize(cross(dFdx(W),dFdy(W))),v=normalize(cameraPosition-W);n*=sign(dot(n,v));float z=clamp(dot(n,v),0.,1.);
 vec3 amb=here(vec3(n.x,.5,n.z),5.);vec3 paper=PEARL*(.24+mix(vec3(dot(amb,vec3(.3,.5,.2))),amb,.35)*.8+.16*z)*mix(.55,1.,s.x);
 vec2 q=s;float row=floor(q.y*3.),y=fract(q.y*3.);vec2 e=vec2((q.x-.53)*20./6.4,y-.5);float d=box2(vec2((q.x-.53)*20.,(y-.5)*6.6),vec2(8.4,2.86),.5);
 float az=id*.105+row*.05;vec3 dir=normalize(vec3((q.x-.5)*1.7,y*.86+.015,-1.));float C=cos(az),S=sin(az);dir.xz=vec2(C*dir.x-S*dir.z,S*dir.x+C*dir.z);
 vec3 pic=otherSharp(dir)*1.04;float soft=1.-smoothstep(-.02,.05,d);vec3 c=mix(paper,pic,soft);
 float hole=box2(vec2((q.x-.965)*20.,(fract(q.y*24.)-.5)*.82),vec2(.17,.2),.08);if(hole<0.)discard;
 c+=IVORY*smoothstep(.994,1.,s.x)*.8;c=mix(c,other(reflect(-v,n),2.),.05+.55*pow(1.-z,4.));float h=reach(W,5.5);c=mix(c,c*vec3(1.25,.8,.7)+CORAL*.35,h*.7);
 gl_FragColor=vec4(air(c,W),1.);}`,{side:T.DoubleSide,vert:`uniform float t;varying vec3 W,N,P;varying vec2 s;varying float id;void main(){s=uv;id=float(gl_InstanceID);P=position;vec3 p=position;
 float a=uv.x*(.34*sin(id*1.7+t*.21)+.2)*(.6+.4*sin(id+uv.y*2.));p.z+=uv.x*uv.x*20.*a*.42+.16*sin(uv.x*8.-t*.8+id);p.x-=uv.x*uv.x*abs(a)*1.6;
 vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);W=w.xyz;N=normal;gl_Position=projectionMatrix*viewMatrix*w;}`})
 const o=new T.InstancedMesh(g,mat,n);book.add(o)
 const set=(j,f)=>{a.rotation.y=f;a.scale.setScalar(1);a.position.set(0,0,0);a.updateMatrix();o.setMatrixAt(j,a.matrix)}
 // page angles run from the left cover, past the reader, to the right cover
 const angle=j=>-pi*(.985-.97*j/(n-1))
 for(let j=0;j<n;j++)set(j,angle(j));o.computeBoundingSphere();o.boundingSphere.radius+=4
 motions.push(t=>{const q=(t/19)%1,e=ss(.08,.92,q);set(n-1,mix(angle(n-1),angle(0),e));o.instanceMatrix.needsUpdate=true})
 const list=[];for(let k=0;k<7;k++)strand(list,u=>[.22*cos(k*tau/7),u*24-1,.22*sin(k*tau/7)],2,.05,{tone:.9});threads(book,list)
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
 const list=[],r=rng(5),grip=new V(-3.55,1.66,4.6),ends=[]
 for(let j=0;j<288;j++){
  const u=j/287,b=2.8*u-1.42,a=u*3.9-.33
  const A=j<80?[grip.x+4*(u-.14),grip.y+9*(u-.14),grip.z]:[-6-27*cos(a),1.4+24*sin(a*.86+.12),9+7*sin(a*2)]
  const E=[eye.x+.24*sin(u*tau),eye.y+(j<80?(j-40)*.036:mix(-2.2,2.2,u)),eye.z]
  const B=[eye.x+84*sin(b),2+62*u**1.5,-104+26*cos(b*3)]
  const ph=r(),tone=.08+.84*(j%7===0)+.16*r(),al=j%7?.35:.89
  list.push([...A,...E,.017,ph,tone,al,0,.3],[...E,...B,.023,ph,tone,al,.3,1])
  if(j<80)ends.push(new V(...A).distanceTo(eye)+eye.distanceTo(new V(...B)))
 }
 const fan=threads(p,list,{pulse:.033}),m=fan.material
 m.vertexShader='uniform vec3 palm;\n'+m.vertexShader.replace('vec4 ea=',`
  vec3 delta=A-palm;
  A.xy+=normalize(delta.xy+vec2(.001))*exp(-dot(delta,delta)*.85)*.42;
  vec4 ea=`)
 m.uniforms.palm={value:new V()}
 return {eye,grip,ends,palm:m.uniforms.palm.value,height}
}
// 06 · RIPPLE. It is day. Someone has pinched the water and lifted it, and the night came with it.
function pool(p,motions){
 const pins=[[5.2,20,-28.5,3.5],[-7.5,12.4,-23,2.9]]
 const lift=(x,z)=>{let y=0;for(const [k,[a,h,b,w]] of pins.entries()){const dx=x-a,dz=(z-b)*1.12,r=hypot(dx,dz),q=Math.atan2(dz,dx)+k,f=1+ss(.15,2.4,r)*(.3*sin(q*6+r*.22)+.13*sin(q*13+1.3+r*.3));y+=(h*Math.exp(-Math.pow(r*f/w,.78)))**2.2}return y**(1/2.2)}
 const g=surface((u,v)=>{const x=mix(-17,17,u),z=mix(-7,-44,v),e=ss(0,.1,u)*ss(1,.9,u)*ss(0,.16,v);return [x,-.16+lift(x,z)*e,z]},300,280)
 skin(p,g,{move:'p.x+=.14*sin(p.y*.5-t*.7)*smoothstep(1.,9.,p.y);p.y+=.05*sin(p.x*1.4+p.z-t*1.6)*(1.-smoothstep(0.,3.,p.y));'})
 const st=[];for(const [a,h,b] of pins){pearl(p,a,h-.15,b,.3,coral);strand(st,u=>[a,h+u*44,b],3,.03,{tone:1})}threads(p,st)
 for(let d of [-1,1])boxes(p,36,porcelain,(o,j)=>{o.position.set(d*(5.8+2.2*sin(j*.21)),(j-7)*.42,-j*1.06);o.scale.set(3.68,.2,.98)})
 const r=rng(9);for(let j=0;j<15;j++){const x=(r()*2-1)*13,z=-5-r()*19,s=.12+.75*r()**3,h=1+r()**2*11,b=pearl(p,x,h,z,s,j%4===1?nacre:dew);motions.push(t=>{b.position.y=.6+((h+t*.16*(1.3-s))%12)})}
}
// 07 · VEIL as structure. A cathedral that is only the gaps between threads.
function cathedral(p,motions){
 const tab=[0];{let q=null;for(let k=0;k<=400;k++){const a=mix(-.03,1.03,k/400)*pi,c=cos(a),s=max(0,sin(a)),p=[8.8*Math.sign(c)*abs(c)**.86,17.5*s**.8];if(q)tab.push(tab.at(-1)+hypot(p[0]-q[0],p[1]-q[1]));q=p}}
 const even=u=>{const l=u*tab[400];let k=1;while(k<400&&tab[k]<l)k++;return mix(-.03,1.03,(k-1+(l-tab[k-1])/(tab[k]-tab[k-1]||1))/400)*pi}
 const vault=(sc,y0)=>surface((u,v)=>{const a=even(u),z=mix(7,-38,v),bay=abs(cos(v*pi*5)),n=bay**3,rx=(8.8-1.5*n)*sc,c=cos(a),s=max(0,sin(a));
  return [rx*Math.sign(c)*abs(c)**.86,y0+(17.5-3.4*n*s)*sc*s**.8,z+.35*sin(a*2)*n]},150,190)
 lace(p,vault(1,.75),{cells:[14,24],petals:8,glow:.0,move:'p.x+=.09*sin(p.z*.5+t*.5)*(1.-abs(s.x-.5)*1.2);p.y+=.07*sin(p.z*.8+t*.6);'})
 // The vault is lace as structure. These hang from it as cloth: gathered, tied with a pearl, and let go.
 const arch=x=>.75+14.1*max(0,1-abs(x/7.4)**2.33)**.4,ties=[]
 for(const z of [-3,-14.5,-26])for(const s of [-1,1]){
  const cloth=(u,v,deep=0)=>{const x0=s*mix(.7,6.9,u),xt=s*mix(5.75,6.95,u),k=min(1,v/.66),q=max(0,(v-.66)/.34),g=k**3*(1-q*.6),fold=sin(u*tau*4.5+z+v*1.6)+.3*sin(u*tau*9+2+v*3);
   return [mix(x0,xt,k**1.7)+(u-.5)*s*q*2.2,v<.66?mix(arch(x0),4.7,k)-1.9*sin(pi*k)*(1-u):mix(4.7,.72,q),z+deep+fold*mix(.10,.40,g)]}
  const sway='p.z+=.10*sin(t*.55+p.y*.4+phase)*(1.-smoothstep(3.,14.,p.y));p.x+=.04*sin(t*.43+p.y*.6+phase);'
  silk(p,surface((u,v)=>cloth(u,v),110,80),{phase:z+s,alpha:1.15,warm:1,move:sway})
  // Lace is the hem: down the open edge and along the floor.
  lace(p,surface((u,v)=>{const q=cloth(0,v,.06),r=cloth(.03,v,.06),l=hypot(r[0]-q[0],r[1]-q[1])||1;return [q[0]-s*(u-.3)*.95,q[1]-(1-min(1,v/.66))*(u-.3)*.95,q[2]+.05*sin(v*70)*u]},8,220),{cells:[1,18],petals:8,phase:z+s,move:sway,hem:0,glow:.12})
  ties.push([s*6.35,4.7,z+.42,.3])
 }
 beads(p,ties.length,j=>ties[j])
 const rose=new T.Group();p.add(rose);rose.position.set(0,9.4,-39);const d=doily(rose,11.2,{petals:24});motions.push(t=>d.rotation.z=t*.012)
 const ribs=[],pearls=[]
 for(let k=0;k<=5;k++){const z=7-45*(k/5)+(k===5?.2:0),f=u=>{const a=mix(-.03,1.03,u)*pi,c=cos(a),s=max(0,sin(a));return [7.3*Math.sign(c)*abs(c)**.86,.75+14.1*s**.8,z]};for(let j=0;j<3;j++)strand(ribs,u=>{const q=f(u);return [q[0]*(1-.012*j),q[1]-.12*j,q[2]+.05*j]},70,.03,{tone:1});for(let j=0;j<=64;j++)pearls.push([...f(j/64),j%8?.055:.17])}
 // the thread you pluck
 strand(ribs,u=>[0,1.8+u*14.8,-8],8,.026,{tone:1});threads(p,ribs,{sway:[.012,.8,2,0]});beads(p,pearls.length,j=>pearls[j])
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
