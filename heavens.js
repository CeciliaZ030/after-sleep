// The instrument in the sky. Four great dials, one ringed world, and eight figures drawn between stars.
// By day it is a faint engraving on the blue. By night it is lit, and each figure brightens when its shore wakes.
import * as T from 'three'
import {U} from './sky.js'
import {threads,strand,ring,paint,pearlMaterial} from './matter.js'
const {sin,cos,PI,hypot,abs}=Math,tau=2*PI,arc=PI/4,V=T.Vector3
// Figures in a plane, x to the right and y up, about one unit wide. Pairs are lines.
const FIGURES=[
 {p:[[-.9,-.5],[-.5,-.4],[-.1,-.1],[.25,.4],[.7,.62],[1.05,.45],[1.0,.12],[.72,.18],[-.5,-.75],[.0,-.6],[.45,-.2]],l:[0,1,1,2,2,3,3,4,4,5,5,6,6,7,1,8,8,9,9,10,10,3]}, // wave
 {p:[[0,-.6],[0,.55],[-.45,.78],[-1,.6],[-1,-.5],[-.45,-.36],[.45,.78],[1,.6],[1,-.5],[.45,-.36]],l:[0,1,1,2,2,3,3,4,4,5,5,0,1,6,6,7,7,8,8,9,9,0]}, // book
 {p:[...Array.from({length:9},(_,j)=>[.85*cos(j*tau/9),.85*sin(j*tau/9)]),[.2,.1],[1.35,.5],[-1.35,-.5]],l:[...Array.from({length:9},(_,j)=>[j,(j+1)%9]).flat(),11,9,9,10]}, // orbit
 {p:[[.0,1],[-.3,.45],[-.56,-.05],[-.42,-.5],[0,-.7],[.42,-.5],[.56,-.05],[.3,.45],[.35,1.3],[.9,1.2]],l:[0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,0,0,8,8,9]}, // drop
 {p:[[0,1.4],[-.2,.7],[.2,.7],[0,.4],[0,-1.3],[-1.2,.1],[-.6,.7],[.7,.35],[1.4,.75]],l:[0,1,1,3,3,2,2,0,3,4,5,6,6,1,2,7,7,8]}, // needle
 {p:[[-1.3,-.5],[-.8,-.3],[-.45,.3],[-.35,.8],[-.2,.2],[.1,-.05],[.35,.5],[.45,1.2],[.6,.5],[.9,-.2],[1.4,-.5]],l:[0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10]}, // peaks
 {p:[[-.8,-.8],[-.8,.1],[-.55,.7],[0,1.1],[.55,.7],[.8,.1],[.8,-.8],[0,.2],[-.3,-.05],[.3,-.05]],l:[0,1,1,2,2,3,3,4,4,5,5,6,3,7,7,8,8,9,9,7]}, // arch
 {p:[[-1.3,0],[-.7,.42],[0,.6],[.7,.42],[1.3,0],[.7,-.42],[0,-.6],[-.7,-.42],[0,.22],[-.2,-.05],[.2,-.05]],l:[0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,0,8,9,9,10,10,8]}, // eye
]
export function buildHeavens({scene,awake}){
 const root=new T.Group();scene.add(root);const sets=[]
 const far=(o,day,night)=>{const m=o.material;m.uniforms.haze={value:0};m.uniforms.hand={value:new V(0,-999,0)};m.depthTest=true;o.frustumCulled=false;o.renderOrder=-5;sets.push([m.uniforms.gain,day,night]);return o}
 // Four great dials stand beyond the horizon, one in each quarter. Precise in their divisions, with a pearl that travels.
 const dials=[[.5,.20,250,.5,.20],[2.42,.30,225,-.62,-.3],[4.55,.24,262,.44,.5],[6.45,.33,232,-.4,-.15]].map(([az,e,r,turn,lean],k)=>{
  const a=az*arc,D=500,g=new T.Group();g.position.set(D*cos(e)*sin(a),D*sin(e),-D*cos(e)*cos(a));g.lookAt(0,0,0);g.rotateY(turn);g.rotateX(lean);root.add(g);const inner=new T.Group();g.add(inner);const l=[]
  const circle=(q,w,a,n=150)=>strand(l,u=>[q*cos(u*tau),q*sin(u*tau),0],n,w,{tone:.85,alpha:a})
  circle(r,.7,1);circle(r+3,.3,.7);circle(r+15,.3,.6);circle(r*.72,.34,.7);circle(r*.72-3,.22,.5);circle(r*.44,.3,.6)
  for(let j=0;j<240;j++){const a=j/240*tau,q=j%10===0?11:j%5===0?7:3.6,c=cos(a),s=sin(a);l.push([(r+3)*c,(r+3)*s,0,(r+3+q)*c,(r+3+q)*s,0,j%10?.26:.5,0,j%10?.45:1,j%10?.55:.95])}
  for(let q=0;q<5;q++)strand(l,u=>{const h=r*.86+r*.085*sin(u*tau*(12+k*4)+q*tau/5);return [h*cos(u*tau),h*sin(u*tau),0]},600,.22,{tone:.55,alpha:.62}) // guilloche
  far(threads(inner,l),.24,.8)
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,20,14),pearlMaterial(),5),m=new T.Matrix4();beads.material.uniforms.haze={value:0}
  for(let j=0;j<5;j++){const a=j*2.399+k*1.7+.6,s=[8,2.4,4.4,1.9,3][j],q=[r,r*.72,r*.72,r*.44,r][j];beads.setMatrixAt(j,m.makeScale(s,s,s).setPosition(q*cos(a),q*sin(a),0))}
  beads.frustumCulled=false;beads.renderOrder=-4;inner.add(beads);return [inner,(k%2?-1:1)*.004]})
 // A ringed world on the far side of the sea.
 const world=new T.Group();root.add(world);{const a=3.42*arc;world.position.set(520*sin(a),104,-520*cos(a));world.rotation.set(.34,-a,.36,'YXZ')}
 const globe=new T.Mesh(new T.SphereGeometry(44,72,48),paint(`void main(){vec3 n=normalize(N),v=normalize(cameraPosition-W);float y=P.y/44.+.02*sin(atan(P.z,P.x)*5.+t*.04);
  float b=noise(vec3(y*11.,2.,1.))*.6+noise(vec3(y*31.,5.,P.x*.02))*.4;vec3 c=mix(mix(APRICOT,CORAL,.35),mix(CREAM,ROSE,.4),smoothstep(.25,.75,b));c=mix(c,STEEL,smoothstep(.62,.8,noise(vec3(y*17.,9.,3.)))*.5);
  float day=smoothstep(-.45,.8,dot(n,normalize(vec3(as.x,.55,as.z)*vec3(-1.,1.,-1.)+vec3(-.7,0.,.2))));float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
  float ringShade=exp(-sq((P.y*.9+P.z*.35-6.)*.16))*.45;
  c=c*(.06+1.05*day)*(1.-ringShade)+BLUSH*rim*.5*day+CYAN*.10*rim;
  gl_FragColor=vec4(c,mix(.0,1.,smoothstep(.0,.4,night))+mix(.22,0.,night)*(.35+.65*day));}`,{transparent:true}));globe.renderOrder=-6;globe.frustumCulled=false;world.add(globe)
 {const l=[];for(let k=0;k<46;k++){const r=60+k*1.12+(k>27?5:0)+(k>38?3:0);strand(l,u=>[r*cos(u*tau),0,r*sin(u*tau)],128,k%7===0?.62:.34,{tone:k%5===1?.35:.9,alpha:(k%3?.55:.95)})}far(threads(world,l,{pulse:.012}),.07,.8)}
 // Eight figures.
 const figures=FIGURES.map(({p,l},i)=>{
  const g=new T.Group(),a=i*arc+[.30,-.26,-.34,.34,-.30,.30,-.34,.30][i],e=[.62,.70,.66,.68,.70,.72,.76,.66][i],R=560,S=74
  g.position.set(R*cos(e)*sin(a),R*sin(e),-R*cos(e)*cos(a));g.lookAt(0,0,0);g.rotateY(PI);root.add(g)
  const at=([x,y])=>[-x*S*-1,y*S,0],lines=[]
  for(let j=0;j<l.length;j+=2){const A=at(p[l[j]]),B=at(p[l[j+1]]),d=hypot(B[0]-A[0],B[1]-A[1]),q=6/d;if(q<.45)lines.push([A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q,0,B[0]-(B[0]-A[0])*q,B[1]-(B[1]-A[1])*q,0,.42,j*.13,.8,.85])}
  p.forEach((s,j)=>{if(j%3===0){const [x,y]=at(s);strand(lines,ring(x,y,0,4.6),28,.26,{tone:.7,alpha:.6})}})
  const o=threads(g,lines,{pulse:.05});far(o,0,.0);sets.pop()
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(at),3));geo.setAttribute('k',new T.Float32BufferAttribute(p.map((_,j)=>(j*.618)%1),1))
  const stars=new T.Points(geo,paint(`varying float k;uniform float lit;void main(){vec2 q=(gl_PointCoord-.5)*2.;float r=length(q),a=exp(-r*r*26.)*1.6+max(0.,1.-r)*(exp(-abs(q.x)*26.)+exp(-abs(q.y)*26.))*.8;
   gl_FragColor=vec4(mix(IVORY,k>.8?CORAL:CYAN,k>.5?.45:.0)*1.5,min(1.,a)*smoothstep(.4,1.,night)*(.55+.45*lit));}`,{transparent:true,depthWrite:false,uniforms:{lit:{value:0}},vert:`attribute float k;varying float kk;uniform float t,lit;uniform vec2 view;varying vec3 W,N,P;varying float k_;void main(){W=(modelMatrix*vec4(position,1.)).xyz;N=P=vec3(0.);k_=k;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);gl_PointSize=view.y*(.018+.022*k)*(.8+.2*sin(t*(.5+k)+k*40.))*(1.+.4*lit);}`.replaceAll('varying float kk;','')}))
  stars.material.fragmentShader=stars.material.fragmentShader.replace('varying float k;','varying float k_;').replace('void main(){vec2 q=(gl','void main(){float k=k_;vec2 q=(gl')
  stars.frustumCulled=false;stars.renderOrder=-5;g.add(stars)
  return {gain:o.material.uniforms.gain,lit:stars.material.uniforms.lit,v:0}
 })
 return {root,tick(t,dt){
  const n=U.night.value,k=dt===null?1:1-Math.exp(-dt*.7)
  for(const [g,a,b] of sets)g.value=a+(b-a)*n
  for(const [o,s] of dials)o.rotation.z=t*s
  figures.forEach((f,i)=>{f.v+=(+awake[i]-f.v)*k;f.lit.value=f.v;f.gain.value=n*(.42+.58*f.v)})
 }}
}
