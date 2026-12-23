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
 const keyVert=`attribute float glyph,born;varying float pressed;uniform float t,woke;uniform vec3 crest;uniform vec3 hand;varying vec3 W,N,P,O;varying float ch;void main(){P=position;ch=glyph+.25;pressed=born;
 vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);O=o.xyz;vec4 l=instanceMatrix*vec4(position,1.);vec3 up=normalize(mat3(instanceMatrix)*vec3(0.,1.,0.));vec3 q=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
 l.xyz+=up*(.104*sin(q.x*.54+q.z*.42+q.y*.3+t)-.34*(1.-smoothstep(.22,2.1,distance(O,hand-vec3(0.,.6,0.)))));
 if(woke>=0.){float r=distance(O,crest),q=r-woke*11.;l.xyz+=up*(1.3*exp(-q*q*.09)+.42*smoothstep(4.,-9.,q)*sin(r*.28-t*.85));}
 vec4 w=modelMatrix*l;W=w.xyz;N=mat3(modelMatrix)*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`
 const mat=paint(ENGRAVE+`uniform sampler2D glyphs;
 float legend(vec2 p,float id){
  vec2 cell=vec2(mod(id,4.),3.-floor(id/4.));
  return texture2D(glyphs,(cell+clamp(p*vec2(1.,-1.)+.5,.03,.97))*.25).r;
 }
 uniform float woke;uniform vec3 crest;varying float pressed;varying vec3 O;varying float ch;void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.),f=pow(1.-z,3.);
 float ao=mix(mix(.16,.82,smoothstep(1.2,6.,O.y)),1.,smoothstep(-.52,.42,P.y));float d=distance(O,hand-vec3(0.,.6,0.));float h=exp(-d*d/11.),rest=max(0.,t-pressed),kept=step(0.,pressed)*exp(-rest*.09);h=max(h,kept*exp(-rest*.22)*.9);
 float ring=distance(O,crest)-woke*11.,front=woke<0.?0.:exp(-sq(ring*.34)),lit=woke<0.?0.:smoothstep(3.,-3.,ring);
 vec3 sh=light(n);float lum=dot(sh,vec3(.3,.5,.2)),id0=mod(floor(ch)*7.+3.,16.),up=smoothstep(1.5,27.,O.y+1.5*sin(id0*2.4));
 // The wave has a body colour. Pearl at the shore, cyan as it rises, orbital at the crest, a few blush keys all the way up.
 vec3 key=mix(PEARL,mix(CYAN,PEARL,.3),smoothstep(.0,.2,up));key=mix(key,CYAN*1.05,smoothstep(.16,.42,up));key=mix(key,mix(ORBITAL,CYAN,.5)*1.2,smoothstep(.45,1.,up));key=mix(key,CYAN,step(12.5,id0)*(1.-up)*.9*(1.-smoothstep(.02,.4,h)));key=mix(key,mix(BLUSH,CORAL,.35)*(1.+.45*up),step(id0,1.5)*.9);
 vec3 c=(mix(vec3(lum),sh,.22*(1.-up))+.14*mix(vec3(1.),CYAN*1.6,.7)*(1.-smoothstep(.15,.8,lum)))*mix(key,key*CYAN*1.9,.6*(1.-smoothstep(.0,.22,up))*(1.-smoothstep(.2,.75,lum))*step(1.5,id0))*mix(1.25,1.75,up)*ao;c=mix(c,other(reflect(-v,n),1.6),(.07+.6*f)*ao);
 
 vec3 warm=mix(mix(CORAL,BLUSH,.22),mix(CORAL,PEARL,.45),smoothstep(0.,9.,rest)*step(0.,pressed));c=mix(c,mix(PEARL,warm,smoothstep(.0,.6,h))*(1.08-.2*(1.-smoothstep(-.5,.5,P.y))),smoothstep(.12,.5,h)*.97);c+=CORAL*.7*h*(1.-smoothstep(-.52,.05,P.y));
 // The light moves beneath a row. Its colour reaches the shoulder through a thin shell.
 float tide=pow(.5+.5*cos(O.x*.27+O.z*.46-O.y*.39-t*.68+1.6*sin(O.z*.24)),5.);
 float touch=smoothstep(.32,.96,h),pulse=max(front,max(tide,lit*(.55+.45*sin(t*.9-O.y*.35+O.x*.2))));
 vec3 lamp=mix(CYAN,FOAM,.12+.68*pulse);
 lamp=mix(lamp,mix(CORAL,PEARL,.16),touch);
 float wall=1.-smoothstep(.38,.525,P.y),foot=1.-smoothstep(-.52,.38,P.y);
 vec3 blue=mix(COBALT*.38,ORBITAL*.54,.18+.46*ao+.22*f+.14*sin(id0*3.));
 blue+=CYAN*(.035+.08*pulse)*ao+lamp*(.036+.15*pulse)*wall+lamp*(.14+.52*pulse)*foot;
 blue=mix(blue,mix(ORBITAL*.6,CORAL*.82,smoothstep(.12,.84,touch)),smoothstep(.0,.48,touch)) + PEARL*.32*front;
 // A few keys are lamps of their own. Someone is still typing.
 {float who=hash(floor(O.xz*3.1+O.y));vec3 own=who>.982?mix(CORAL,BLUSH,.25)*.8:who>.945?PEARL*.62:vec3(0.);blue=mix(blue,own*(.62+.3*ao+.12*sin(t*.7+who*400.)),step(.945,who)*(1.-touch));}
 c=mix(c,shine(blue),night);
 vec2 q=P.xz;
 float px=length(fwidth(q)),fine=1.-smoothstep(.012,.065,px);
 vec2 corner=abs(q)-.48;
 float edge=length(max(corner,0.))+min(max(corner.x,corner.y),0.)-.13;
 vec3 cut=mix(ORBITAL*.42,shine(lamp)*.62,night);
 if(abs(P.y)>.50&&max(abs(q.x),abs(q.y))<.70){
  float fillet=(hair(edge,.26)+.56*hair(edge+.034,.12))*fine;
  c=mix(c,cut,.51*fillet);
  if(P.y>0.){
   float mark=legend(q,floor(ch)),small=legend((q-vec2(-.43,-.43))*3.,id0)*fine;
   vec3 letter=mix(ORBITAL*.48,IVORY*2.6,max(h,max(kept,lit)));
   c=mix(c,mix(letter,shine(mix(CYAN,IVORY,.42+.48*pulse)),night),max(mark,.7*small)*mix(.82,1.,night));
   if(id0<5.&&fine>0.)c=mix(c,cut,.46*guilloche((q-vec2(.405,.405))/.145,8.,id0)*fine);
  }else{
   float r=length(q);
   float socket=px<.09?guilloche(q/.61,12.,id0):.12;
   c=mix(c,cut,.74*socket);
   c=mix(c,shine(FOAM)*.78,(1.-smoothstep(.12,.16,r))*.82);
  }
 }else{
  float seam=P.y+.19+.045*sin(7.*(q.x+q.y)+id0)+.025*cos(q.x*9.-q.y*8.);
  float layer=smoothstep(-.03,.03,-seam)*smoothstep(-.52,-.41,P.y);
  c=mix(c,mix(CYAN*.66,shine(lamp)*(.24+.54*pulse),night),layer*.56);
  float lip=max(hair(seam,.42),.63*hair(seam+.065,.18))*(1.-smoothstep(.025,.16,fwidth(seam)));
  c=mix(c,mix(IVORY,shine(lamp),night),lip*mix(.23,.66,night));
 }
 c+=IVORY*pow(max(dot(reflect(-v,n),normalize(as+vec3(0.,.35,0.))),0.),50.)*.5*(1.-night);
 c=mix(c,mix(mix(CORAL,BLUSH,.3),PEARL*1.2,smoothstep(0.,2.6,woke)),front*.8);c=mix(c,c*1.16,lit);
 // Keep cool half-tones on the cyan side of pearl.
 c.g=max(c.g,min(c.r,c.b)*1.03);
 gl_FragColor=vec4(air(c,W),1.);}`,{uniforms:{glyphs:{value:tex},woke:{value:-1},crest:{value:new V()}},vert:keyVert})
 const meshes=[]
 for(const [list,seg] of [[near,2],[far,1]]){
  const g=new RoundedBoxGeometry(1.49,1.05,1.49,seg,.13),o=new T.InstancedMesh(g,mat,list.length),a=new T.Object3D()
  g.setAttribute('glyph',new T.InstancedBufferAttribute(new Float32Array(list.map(l=>l[5])),1));const born=new T.InstancedBufferAttribute(new Float32Array(list.length).fill(-99),1);born.setUsage(T.DynamicDrawUsage);g.setAttribute('born',born)
  list.forEach(([x,y,z,r,s],j)=>{a.position.set(x,y,z);a.rotation.set(r,0,0);a.scale.setScalar(s);a.updateMatrix();o.setMatrixAt(j,a.matrix)})
  o.computeBoundingSphere();o.boundingSphere.radius+=3;p.add(o);meshes.push(o)
 }
 // A turned pearl switch hangs from each of the detached caps, sharing its displacement.
 const loose=far.filter(([x,y,z,a,s])=>s>1.52&&y>9)
 const stem=new T.LatheGeometry([[0,-.96],[.13,-.94],[.17,-.87],[.145,-.8],[.13,-.68],[.28,-.58],[.31,-.51]].map(v=>new T.Vector2(...v)),12)
 const switchMat=paint(`void main(){
  vec3 n=normalize(N);
  vec3 c=mix(CYAN,PEARL,.53+.4*n.y+.07*cos(P.y*56.));
  c*=.74+.26*n.x;c+=FOAM*.4*smoothstep(.8,.96,-P.y);
  gl_FragColor=vec4(air(mix(c,shine(c)*.56,night),W),1.);
 }`,{vert:keyVert,uniforms:mat.uniforms})
 const stems=new T.InstancedMesh(stem,switchMat,loose.length),axis=new T.Object3D()
 loose.forEach(([x,y,z,a,s],j)=>{axis.position.set(x,y,z);axis.rotation.x=a;axis.scale.setScalar(s);axis.updateMatrix();stems.setMatrixAt(j,axis.matrix)})
 stems.computeBoundingSphere();stems.boundingSphere.radius+=3;p.add(stems)
 // The unravelling edge is still strung through its last few switches.
 const silkwork=[],knots=[]
 for(const k of [6,10,14,17]){
  let last
  for(const cap of cols[k].slice(41)){
   if(cap.n<0)continue
   if(last){
    const from=last,len=cap.z-from.z
    if(len>5){
     const path=u=>[mix(from.x,cap.x,u)+sin(pi*u)*(1.8+k*.24),mix(from.y,cap.y,u)-sin(pi*u)*len*.31,mix(from.z,cap.z,u)]
     strand(silkwork,path,36,.054,{tone:.9,phase:k*.19})
     for(const u of [.31,.47,.53,.69])knots.push([...path(u),u===.47?.26:.12])
    }
   }
   last=cap
  }
 }
 if(knots.length){threads(p,silkwork,{pulse:.09});beads(p,knots.length,j=>knots[j])}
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
 // The same little archipelago fills the eye when the reader steps through a print.
 const picture=ENGRAVE+`vec3 still(vec2 q,float a){
  float y=q.y+.022+.053*sin(a*3.),px=max(.0006,fwidth(y));
  float sea=1.-smoothstep(-px,px,y),k=max(0.,-y);
  float wave=noise(vec3(q.x*19.,sqrt(k+.008)*100.,a))-.5;
  float rip=wave*sea*smoothstep(.0,.08,k);
  float x=q.x+.056*rip,h=abs(y)+.07*rip;
  float sun=.42*sin(2.3*a),alt=.14+.083*sin(a*4.);
  vec2 d=vec2(x-sun,h-alt);
  vec3 c=mix(CREAM*1.12,mix(CYAN,ORBITAL,.62+.24*sin(a)),smoothstep(.0,.42,h));
  c=mix(c,APRICOT*1.36,.52*exp(-h*12.));
  c+=CREAM*.17*noise(vec3(x*4.,h*22.,a));
  float radius=.055+.028*cos(a*4.),r=length(d)-radius;
  c+=IVORY*(.34*exp(-dot(d,d)*45.)+1.5*(1.-smoothstep(-px,px,r)));
  c+=CREAM*.26*hair(r-.017,.18);
  // A pair of receding headlands and their broken reflections.
  for(int j=0;j<2;j++){
   float z=float(j),u=x+.46*sin(a*5.+z*3.+1.9);
   float crag=.66*noise(vec3(x*12.+a*4.,z*8.,a))+.24*noise(vec3(x*52.,a,z));
   float ridge=(.036+.14*crag)*exp(-sq(u*(3.7+z*2.)))-.02-.015*z;
   c=mix(c,mix(CYAN,ORBITAL,.18+.59*z)*(.84+crag*.3),(.64+.3*z)*(1.-smoothstep(-px,px,h-ridge)));
  }
  float path=x-sun-.32*sqrt(k)*sin(19.*k+a);
  float light=exp(-sq(path/(.018+.25*k)));
  c*=1.-sea*(.36-.38*rip);
  c+=CREAM*sea*light*(.21+1.16*smoothstep(.04,.31,wave));
  return c+IVORY*.26*hair(y,.26);
 }`
 const mat=paint(picture+`varying vec3 viewPage;varying vec2 s;varying float id;uniform float release;
 float box2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
 void main(){
  bool gate=id<0.;float rows=gate?1.:3.,row=floor(s.y*rows);
  vec2 q=vec2(s.x,fract(s.y*rows))-.5;
  float d=box2(q,vec2(gate?.436:.407,.422),.029);
  float hole=box2(vec2(abs(q.x)-.472,fract(q.y*8.)*.125-.0625),vec2(gate?.014:.009,.029),.006);
  float margin=.5-abs(q.x),end=.5-abs(q.y);
  float w=max(.0001,fwidth(d)),detail=1.-smoothstep(.003,.019,w);
  float fold=.5+.5*sin(s.x*4.+id*.42);
  vec3 paper=mix(BLUSH,IVORY,.45+.35*sin(s.x*4.+id*.42))*(.6+.5*s.y);
  if(gate)paper=mix(CORAL*1.35,PEARL,release);
  vec3 moon=mix(COBALT*.62,ORBITAL*1.25,fold*.45+s.y*.33+.22*smoothstep(.35,.5,abs(q.x)));
  paper=mix(paper,shine(moon),night)+shine(CYAN)*(.58*night*(1.-night));
  vec3 thread=mix(ORBITAL*.8,shine(CYAN)*.98,night);
  // Ledger lines, crossed binding stitches and a watermark pressed into the gutter.
  float rule=max(hair(d-.011,.26),hair(d-.018,.12));
  float hem=margin-.012,loop=.004*cos(q.y*201.);
  float stitch=max(hair(hem-loop,.18),hair(hem+loop,.18));
  float stamp=guilloche(vec2((abs(q.x)-.444)*(gate?.83:2.86),q.y)/.084,10.,row);
  float ledger=max(hair(end-.024,.18),hair(end-.046,.16))*smoothstep(.07,.1,margin);
  paper=mix(paper,thread,detail*max(max(.62*rule,.64*stitch),max(.48*stamp,.31*ledger)));
  float edge=max(hair(margin-.002,.47),hair(hole,.3));
  paper+=mix(CREAM*.25,shine(CYAN),night)*(.72*edge+.36*exp(-abs(hole)*132.)+.4*exp(-margin*95.));
  if(hole<0.)discard;
  vec3 c=paper;
  if(d<w){
   // From arm’s length the emulsion opens into a panorama.
   vec2 printUV=q*vec2(gate?.825:2.88,1.);
   vec2 horizon=.53*vec2(atan(viewPage.x,max(abs(viewPage.z),.001)),atan(viewPage.y,length(viewPage.xz)));
   float open=gate?0.:1.-smoothstep(1.4,4.,abs(viewPage.z));
   vec3 image=still(mix(printUV,horizon,open),gate?0.:id*.87+row*1.37);
   c=mix(paper,shine(image),1.-smoothstep(-w,w,d));
  }
  c+=shine(CREAM)*(.38*exp(-abs(d)*145.)+.23*hair(d,.42));
  gl_FragColor=vec4(air(c,W),1.);
 }`,{side:T.DoubleSide,uniforms:{reader,inside,release},vert:leaf+`varying vec3 W,N,P,viewPage;varying vec2 s;varying float id;
 void main(){s=uv;P=position;N=normal;viewPage=vec3(0.,0.,1.);
 #ifdef USE_INSTANCING
 id=float(gl_InstanceID);P=turn(s,id);
 // Use one tangent plane for the entire print so a moon stays round through the bend.
 vec3 start=turn(vec2(.12,.2),id),end=turn(vec2(.88,.2),id);
 vec2 axis=normalize(end.xz-start.xz);
 vec3 eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
 viewPage=vec3(dot(P.xz-eye.xz,axis),P.y-eye.y,dot(start.xz-eye.xz,vec2(-axis.y,axis.x)));
 #else
 id=-1.;
 #endif
 vec4 w=modelMatrix*vec4(P,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`})
 const pages=new T.InstancedMesh(new T.PlaneGeometry(1,1,44,10),mat,22);pages.frustumCulled=false;p.add(pages)
 const gate=new T.Mesh(new T.PlaneGeometry(6.6,8),mat);gate.position.set(0,3.8,-18);p.add(gate)
 // Silk markers hang over the lip of the photograph and curl out towards the reader.
 for(const h of [-1,1]){
  const length=h<0?3.6:1.75
  silk(gate,surface((u,v)=>{
   const a=5*u+h,w=(v-.5)*.24
   return [h*(2.59+.42*u*u+.15*sin(a)*u)+w*cos(a*u),4.08-u*length+.15*abs(2*v-1)*u**8,.12+.5*u+w*sin(a*u)]
  },40,4),{warm:h<0?.92:.28,alpha:.95,move:`
   p.x+=s.x*s.x*.32*sin(5.*s.x+t*.62);
   p.z+=s.x*.17*cos(8.*s.x-t*.54);`})
 }
 // The outermost edge of a leaf is extended to make an index tab.
 const tabMat=paint(ENGRAVE+`varying vec2 s;varying float id;
 void main(){
  vec3 c=mix(CYAN,CREAM,.5+.46*sin(id*3.));
  c=mix(c,shine(mix(ORBITAL,CYAN,.36)),night);
  float seal=guilloche((s-.5)*vec2(2.5,4.),8.,id);
  float hem=hair(min(s.y,1.-s.y)-.07,.2);
  c=mix(c,shine(FOAM),.54*max(hem,seal));
  gl_FragColor=vec4(air(c,W),1.);
 }`,{side:T.DoubleSide,uniforms:{reader,inside},vert:leaf+`varying vec3 W,N,P;varying vec2 s;varying float id;
 void main(){
  id=float(gl_InstanceID)+2.;s=uv;
  float y=.15+.061*floor(id*.5)+.055*(s.y-.5)*(1.-.24*pow(s.x,8.));
  P=turn(vec2(1.,y),id);
  P.z+=s.x*.86;P.x+=sign(P.x)*.18*sin(3.*s.x);
  vec4 w=modelMatrix*vec4(P,1.);W=w.xyz;N=normal;gl_Position=projectionMatrix*viewMatrix*w;
 }`})
 const tabs=new T.InstancedMesh(new T.PlaneGeometry(1,1,10,3),tabMat,20)
 tabs.frustumCulled=false;p.add(tabs)
 // Cursive loops follow the paper through the same bend.
 const writing=[]
 for(let j=0;j<2;j++)for(let k=0;k<6;k++){
  strand(writing,u=>{const a=u*tau*5,l=.035+.018*sin(k*13+a*.2)
   return [.939+(.0038+.002*sin(a*.4+k))*sin(a)+.0025*sin(a*.2),(.063+k*.025+u*.021+l*.045*cos(a)),j]},55,.014,{tone:.16})
 }
 const script=threads(p,writing),m=script.material
 Object.assign(m.uniforms,{reader,inside})
 m.vertexShader=leaf+m.vertexShader.replace('uniform float t;','').replace('vec4(a,1.)','vec4(turn(a.xy,a.z)+vec3((1.-2.*a.z)*.025,0.,0.),1.)').replace('vec4(b,1.)','vec4(turn(b.xy,b.z)+vec3((1.-2.*b.z)*.025,0.,0.),1.)')
 m.fragmentShader=m.fragmentShader.replace('a*=exp','a*=1.-smoothstep(3.,7.,r);a*=exp')
 script.frustumCulled=false
 return {reader,inside,release,gate,picture,script}
}
// 03 · ORBIT. An instrument wide enough to hold an evening. Outside it is already morning.
function observatory(p,motions,{height}){
 const dial=new T.Group();p.add(dial);dial.position.set(0,22.25,-32);dial.rotation.x=-.29
 const engraved=paint(`uniform float shadow;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-W);
  float a=atan(P.z,P.x),r=length(P.xz)-16.8;
  float lay=.5+.5*sin(a*3.+r*1.6);vec3 c=mix(PEARL,light(n),.42)*mix(vec3(1.),mix(vec3(.72,.93,1.10),vec3(1.10,.90,.80),lay),.8); // cut from one shell
  float unit=a*57.29578,w=max(.001,fwidth(unit)),k=floor(unit+.5);
  float major=step(mod(k,10.),.1),halfway=step(mod(k,5.),.1);
  float u=abs(unit-k),d=abs(r-.82);
  float tick=(1.-smoothstep(.032,.032+w,u))*(1.-smoothstep(.27,.29,d-.21*halfway-.25*major));
  float dotMark=length(vec2((r-1.89)*.92,u*.317));
  tick=max(tick,major*(1.-smoothstep(.066,.066+fwidth(r),dotMark)));
  float s=abs(sin((a-shadow)*.5))*37.;
  float fillet=abs(r-2.22-.14*cos(a*36.));
  float cut=max(1.-smoothstep(.014,.014+fwidth(r),fillet),1.-smoothstep(.012,.012+fwidth(r),abs(r-2.53)));
  tick=max(cut*.72,tick*(1.-smoothstep(.23,.94,w)));
  c=mix(c,shine(mix(ORBITAL*.8,FOAM*.45,.45+.25*n.y+.18*sin(a*2.))),night);
  c=mix(c,mix(COBALT,shine(IVORY*1.25),night),tick*.95);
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
  float stream=noise(vec3(cos(a)*48.,sin(a)*48.,q*.28-t*.12));
  float edge=exp(-abs(r-5.)*4.);
  c=mix(c,COBALT*.38+CYAN*.17*pow(min(1.,r*.2),6.),night*cover*(1.-smoothstep(4.7,5.,r)));
  c+=IVORY*cover*(edge*2.+stream*stream*exp(-q*.54)*step(5.,r));
  alpha+=cover*.45*stream*exp(-q*.32)*step(5.,r);
  c=mix(c,BLUSH,.32*cover*exp(-sq((b-3.8)*1.6)));
  c.g*=1.+.65*alpha*(1.-alpha);
  gl_FragColor=vec4(c,min(alpha,1.)*(1.-smoothstep(13.,16.,r)));
 }`,{transparent:true,depthWrite:false,uniforms:{cover:{value:0}}}))
 dial.add(sun);sun.position.z=.2
 return {dial,moon,sun,engraved,height}
}
// 04 · PEARL. One drop is about to fall. The whole morning is inside it, upside down.
function garden(p,motions,{height}){
 // Keep the original bloom sequence independent of planting density.
 const r=rng(18306507),q=new V(),soil=(x,z)=>{q.set(x,0,z).applyMatrix4(p.matrixWorld);return height(q.x,q.z)}
 const curve=new T.CatmullRomCurve3([[17,-3,-13],[16.6,7,-16],[12,17,-19],[3.5,21.6,-19],[-3.6,19.4,-18],[-5.4,15.4,-17.4]].map(a=>new V(...a))),fr=curve.computeFrenetFrames(72)
 const stalk=surface((u,v)=>{const a=v*tau,i=Math.round(u*72),w=mix(.62,.075,u**.7);return curve.getPoint(u).addScaledVector(fr.normals[i],w*cos(a)).addScaledVector(fr.binormals[i],w*sin(a)).toArray()},72,10)
 const stem=new T.Mesh(stalk,porcelain);p.add(stem)
 const pts=[]
 for(let j=0;j<=40;j++){const a=j*pi/40,b=-cos(a);pts.push(new T.Vector2(max(.001,sin(a)*(1-.62*ss(0,1,b))),b+.51*max(0,b)**4))}
 const morning=paint(`void main(){
  vec3 v=normalize(cameraPosition-W),n=normalize(N);float z=clamp(dot(n,v),0.,1.);
  vec3 q=n-v*z;vec3 d=normalize(-v*(1.-dot(q,q)*.8)-q*1.65);
  float h=d.y+.035*noise(d*9.)+.016*noise(d*23.);
  vec3 sea=mix(CYAN,ORBITAL,smoothstep(.0,.85,-h));
  vec3 c=mix(mix(sea,shine(sea),night),kept(d,0.),smoothstep(-.012,.014,h));
  // A second dawn, including the sun and its path on the inverted water.
  float x=dot(q,normalize(cross(v,vec3(0.,1.,0.))))+.19;
  float sun=length(vec2(x,h-.16));
  float glint=exp(-sq((x+.026*sin(h*140.))/(.017+.045*abs(h))))*exp(-abs(h)*4.);
  c+=shine(CREAM)*(.16*exp(-sun*8.)+.42*glint);
  c+=here(reflect(-v,n),1.)*pow(1.-z,2.)*.55+shine(IVORY)*pow(1.-z,5.)*.7;
  gl_FragColor=vec4(air(c,W),1.);}`)
 const big=new T.Mesh(new T.LatheGeometry(pts,60),morning);p.add(big)
 const growth={value:0}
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
 // The fine warp picks up moonlight even on a face-on fold.
 const veil=o=>{
  nearest(o)
  o.material.fragmentShader=o.material.fragmentShader.replace('float a=alpha',`
   float warp=s.x*84.+.34*sin(13.*s.y+4.*s.x);
   float thread=(1.-smoothstep(.015,.06+fwidth(warp),abs(fract(warp)-.5)))*(1.-smoothstep(.2,.65,fwidth(warp)));
   c+=shine(mix(CYAN,CREAM,.38))*night*(.14+.32*thread+.18*g);
   float a=alpha`)
 }
 veil(silk(p,surface(near,150,44),{alpha:.93,warm:.86,move:'float q=1.-s.y;p.y+=q*s.y*1.1*sin(s.y*7.-t*.9+s.x*5.);p.x+=q*s.y*.5*sin(t*.6+s.x*9.);'}))
 veil(silk(p,surface(beyond,150,56),{alpha:.86,warm:.92,phase:2,move:'p.y+=s.y*2.7*sin(s.y*8.-t*.62+s.x*4.);p.x+=s.y*1.4*sin(t*.41+s.x*7.+s.y*3.);'}))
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
 return {eye,needle,grip,ends,palm:m.uniforms.palm.value,height}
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
  float e=abs(p.x),swing=.17*sin(p.y*2.0944),border=max(hair(e-6.6-swing,.35),hair(e-6.6+swing,.35))*.7; // two threads that cross, never a rule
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
 const deck=boxes(p,19,porcelain,(o,j)=>{const [x,y,z]=path(j);o.position.set(x,y-.11,z);o.scale.set(7,.2,2.06)})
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
 return {iris,lid,light,path,deck}
}
export const build=[terminal,archive,observatory,garden,exchange,pool,cathedral,waiting]
export {silk,lace,doily,door,threads,strand,ring,surface,nacre,chrome,porcelain,ink,coral,dew,skin,paint,sphere,small,rng,ss,mix}
