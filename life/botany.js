import * as T from 'three'
import {paint,threads,strand,surface,orient} from '../matter.js'
import {ENGRAVE} from '../engrave.js'
const {sin,cos,PI,hypot,abs}=Math,tau=2*PI

// The same displacement field at every joint keeps drops on their threads.
const nod=`
vec3 nod(vec3 p){
 float h=max(p.y,0.);
 vec2 d=p.xz-hand.xz;
 p.xz+=h*(breeze()*(.075+.05*sin(.56*p.z+.23*p.x+t*1.3))+.26*d*exp(-dot(d,d)*.86));
 return p;
}`
export function plant(room,soil,growth){
 let seed=77
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const lines=[],dew=[],leaves=[],o=new T.Object3D()
 function leaf(x,z,a,h,w,bend){
  o.position.set(x,soil(x,z)-.08,z);o.rotation.y=a;o.scale.set(w,h,bend);o.updateMatrix()
  leaves.push(o.matrix.clone())
 }
 function stem(x,z,h,bow){
  const y=soil(x,z)-.05
  const path=u=>[x+bow*u*u+.13*sin(u*PI),y+h*u,z+.24*u*u]
  strand(lines,path,9,.022,{tone:.38})
  return path(1)
 }
 function clock([x,y,z],r){
  dew.push([x,y,z,.11*r])
  for(let i=0;i<55;i++){
   const a=i*2.4,v=1-1.83*i/55,d=Math.sqrt(1-v*v),s=r*(.84+.16*rand())
   const tip=[x+s*d*cos(a),y+s*v,z+s*d*sin(a)]
   lines.push([x,y,z,...tip,.009,a,.84,.73])
   for(let j=-1;j<=1;j++){
    const b=a+j*.91
    lines.push([...tip,tip[0]+s*(d*cos(a)+.41*cos(b))*.17,tip[1]+s*(v+.38)*.17,tip[2]+s*(d*sin(a)+.41*sin(b))*.17,.014,a,1,.85])
   }
  }
 }
 function umbel([x,y,z],r){
  for(let i=0;i<16;i++){
   const a=tau*i/16
   const rib=(u,b)=>[x+r*u*cos(b),y+r*(1.3*u-.98*u*u),z+r*u*sin(b)]
   strand(lines,u=>rib(u,a),6,.017)
   for(const k of [.63,1])strand(lines,u=>rib(k*(1-.18*sin(PI*u)),a+u*tau/16),5,.013)
   dew.push([...rib(1,a),.042*r])
  }
 }
 // Stands recur along the two banks of the path. Each has a dominant species.
 for(let j=0;j<34;j++){
  const z=6-j*.98,x=Math.min(0,z*.31)+(j%2?1:-1)*(3.4+11*rand())
  if(hypot(x+5.4,z+17.4)<4)continue
  const size=.6+rand()*.65
  for(let i=0;i<15;i++){
   const X=x+3*(rand()-.5),Z=z+5*(rand()-.5),h=size*(.35+rand()**2*(z< -8?3.9:1.55))
   leaf(X,Z,sin(.4*z)+rand()*3,h,.045+h*.035,h*(.18+rand()*.34))
  }
  for(let i=0;i<10;i++)leaf(x,z,2.4*i,.35+.38*rand(),.14+.09*rand(),.44+rand()*.65)
  for(let i=0;i<6;i++){
   const top=stem(x+2*rand()-1,z+2*rand()-1,size*(.85+1.6*rand()+(i?0:1.4)),rand()-.5)
   if(i)dew.push([...top,.038+.11*rand()**2])
   else if(j%4===0)clock(top,size*.85)
   else if(j%4===1)umbel(top,size)
   else if(j%4===2){
    strand(lines,u=>{const a=tau*1.73*u,r=.52*(1-.87*u);return [top[0]+.52-r*cos(a),top[1]+r*sin(a),top[2]-.26*u]},44,.035)
   }else dew.push([...top,.18])
  }
 }
 // A suspension polygon, radial stays, then one continuous scalloped capture spiral.
 function web(x,y,z,r){
  const n=24
  const point=(i,k)=>{
   const a=tau*i/n,d=r*k*(1+.07*sin(3*a)+.06*cos(5*a))
   return [x+d*cos(a),y+d*sin(a),z+.21*d*cos(a)+.17*k*k]
  }
  for(let i=0;i<n;i++){
   const edge=point(i,1)
   let prev=[x,y,z]
   if(i%6===2||i===0||i===12){
    const X=x+Math.sign(edge[0]-x)*(1.26+.2*sin(tau*i/n))*r,Z=z+.21*(X-x)
    const top=stem(X,Z,edge[1]-soil(X,Z)+.28,0)
    lines.push([...edge,...top,.018,0,1,1]);dew.push([...top,.088])
   }
   for(let j=1;j<=14;j++){
    const k=j===14?1:(j+i/n)/14,A=point(i,k),B=point(i+1,j===14?1:k+1/(14*n))
    lines.push([...prev,...A,.009,0,.8,.82]);prev=A
    strand(lines,u=>A.map((v,l)=>v+(B[l]-v)*u-(l===1?.018:0)*sin(PI*u)),2,j===14?.014:.006,{alpha:.81})
    if(rand()<.15)dew.push([...A,.013+.029*rand()])
   }
  }
 }
 for(let j=0;j<14;j++){
  const z=-5-j*.83,x=.31*z+(j%2?1:-1)*(1.54+.53*sin(j))
  for(let k=0;k<6;k++)leaf(x,z,2.4*k,.36+.17*sin(j+k),.096,.44+.16*cos(j+k))
  dew.push([...stem(x,z,.6+.28*cos(j),.13),.056])
 }
 clock(stem(-5.4,1.8,3.8,.34),1.04);umbel(stem(5.3,1.8,1.9,-.14),.83)
 web(4.5,2.48,-3.6,1.58);web(-8.1,1.84,-10.8,1.22)
 const net=threads(room,lines,{gain:.85}),m=net.material
 m.vertexShader='uniform vec3 hand;\n'+m.vertexShader.replace('void main()',nod+'void main()').replace('vec4 ea=', 'A=nod(A);B=nod(B);vec4 ea=')
 m.fragmentShader=m.fragmentShader.replace('reach(W,5.)','reach(W,1.9)').replace('c*=.55','c=mix(c,mix(CYAN*1.8,IVORY,tone),night);c*=.55')
 const pearl=new T.ShaderMaterial({uniforms:orient.uniforms,vertexShader:'uniform vec3 hand;uniform float t;\n'+orient.vertexShader.replace('void main()',nod+'void main()').replace('W=w.xyz;','w.xyz=nod(w.xyz);W=w.xyz;'),fragmentShader:orient.fragmentShader})
 // Reserve rounded silhouettes for the larger lamps. Both sizes have smooth radial normals.
 for(const detail of [0,1]){
  const batch=dew.filter(d=>+(d[3]>.068)===detail)
  const shell=new T.IcosahedronGeometry(1,detail)
  shell.setAttribute('normal',shell.attributes.position)
  const tips=new T.InstancedMesh(shell,pearl,batch.length)
  batch.forEach(([x,y,z,s],i)=>{o.rotation.y=0;o.position.set(x,y,z);o.scale.setScalar(s);o.updateMatrix();tips.setMatrixAt(i,o.matrix)})
  room.add(tips)
 }
 const blade=surface((u,v)=>[u*2-1,v,0],2,6)
 const grass=new T.InstancedMesh(blade,paint(ENGRAVE+`void main(){
  float x=abs(P.x),v=P.y;
  float rib=hair(P.x,.46),edge=hair(x-.97,.16);
  float veins=isolines(v-.14*x*x-.11*x,.064,5.,.04)*(1.-x)*smoothstep(0.,.26,v);
  float cut=max(rib,max(.55*edge,.57*veins))*(1.-smoothstep(.12,1.1,fwidth(P.x)));
  vec3 c=mix(ORBITAL,CYAN,v)*(.74+.32*P.x+.17*sin(W.x+W.z));
  vec3 sap=mix(FOAM,CORAL*1.4,reach(W,1.8));
  c=mix(c,mix(sap,shine(sap)*.72,night),cut*.85);
  gl_FragColor=vec4(air(c,W),1.);}`,{side:T.DoubleSide,uniforms:{growth},vert:`
  uniform float t,growth;uniform vec3 hand;varying vec3 W,N,P;
  `+nod+`
  void main(){
   P=position;float v=P.y,x=P.x,b=length(instanceMatrix[2].xyz)/length(instanceMatrix[1].xyz);
   float wide=smoothstep(.55,1.1,b);
   float w=pow(1.-v,.68)*(.59+sin(3.14*v));
   vec3 l=vec3(x*w,v*(1.-(.2+.46*wide)*v*v)+.06*w*abs(x),mix(v*v,v,wide));
   l=mat3(instanceMatrix)*l;
   l.y*=1.+growth*.7*smoothstep(1.48,2.4,length(instanceMatrix[1].xyz));
   W=nod((modelMatrix*vec4(l+instanceMatrix[3].xyz,1.)).xyz);N=normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
  }`}),leaves.length)
 leaves.forEach((m,i)=>grass.setMatrixAt(i,m));room.add(grass)
}
