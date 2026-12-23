import * as T from 'three'
import {paint,threads,strand,orient} from '../matter.js'
import {ENGRAVE} from '../engrave.js'
const {cos,sin,PI}=Math,tau=2*PI

export function loom(room,needle,eye,palm,height){
 needle.updateMatrix()
 needle.material=paint(ENGRAVE+`void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-W);
  float y=P.y-16.2,x=P.x;
  vec2 p=vec2(x/1.08,y/4.1);
  float rim=length(p),a=atan(p.y,p.x);
  float bevel=pow(1.-abs(dot(n,v)),2.);
  float key=.5+.5*sin(x*2.7+.26*sin(.4*y));
  vec3 c=mix(ORBITAL*.8,mix(FOAM,STEEL,.35),key*key);
  c=mix(c,other(reflect(-v,n),3.),.14+.52*bevel);
  c+=shine(CYAN)*night*(.08+.22*key*key);
  float grain=isolines(x+.04*sin(y*1.6),.046,5.,.04);
  c*=1.-.14*grain;
  float line=max(hair(rim-1.,.85),hair(rim-1.09,.38));
  float braid=0.;
  for(int j=0;j<4;j++){
   float b=float(j)*1.570796;
   braid=max(braid,hair(rim-1.28-.13*sin(a*22.+b),.22));
   braid=max(braid,hair(abs(x)-.54-.25*sin(y*2.2+b),.18)*smoothstep(5.5,6.1,abs(y)));
  }
  float band=guilloche(vec2(x,y+9.)/1.22,16.,0.);
  band=max(band,guilloche(vec2(x,y-8.)/1.68,20.,0.));
  braid*=1.-smoothstep(.07,.24,fwidth(x));
  float cut=max(max(braid*.52,band*.62),line);
  c=mix(c,shine(mix(CREAM,IVORY,line)),cut);
  c+=shine(CREAM)*exp(-abs(rim-.98)*9.)*.45;
  gl_FragColor=vec4(air(c,W),1.);
 }`)
 const list=[],pearls=[]
 for(let j=0;j<48;j++){
  const a=tau*j/48
  const p=new T.Vector3(2.32*cos(a),21.78,1.26*sin(a)).applyMatrix4(needle.matrix)
  pearls.push([...p.toArray(),j%4?.112:.19])
 }
 // Two contrary helices meet every half pitch. Sample at the crossings so the knots belong to both.
 function braid(path,n,turns,width){
  for(let i=0;i<n;i++)for(const sign of [-1,1]){
   const f=u=>path(u,tau*(i/n+sign*u*turns))
   strand(list,f,n*turns*4,width,{phase:i/n*.22+.25*(sign+1),tone:sign<0?.44:1,alpha:.77})
   if(sign===1)for(let k=1;k<2*n*turns;k++)if((i+k)%5===0)pearls.push([...f(k/(2*n*turns)),width*2.85])
  }
 }
 // The return selvage opens over the sea while the other half draws in from the right.
 const foot=room.localToWorld(new T.Vector3(14.4,0,2)),base=height(foot.x,foot.z)+1.56
 braid((u,a)=>{
  const k=sin(PI*u),w=1-u,b=3.65*k
  return [eye.x+11*w+4*k+b*cos(a),eye.y*u+base*w+2*k+(.92*b+.38*u)*sin(a),eye.z+22*w+1.4*k*cos(a)]
 },14,1,.023)
 braid((u,a)=>{
  const b=9*sin(PI*u)
  return [eye.x-61*u+8*sin(tau*u)+b*cos(a),eye.y-15*u+28*sin(PI*u)-9*sin(tau*u)+(.42*(1-u)+b*.66)*sin(a),eye.z-38*u+b*.65*sin(a)]
 },18,1,.047)
 const spools=[],q=new T.Vector3()
 function spool(x,z,h,s){
  q.set(x,0,z).applyMatrix4(room.matrixWorld)
  const y=height(q.x,q.z)-.04
  spools.push([x,y,z,h,s]);pearls.push([x,y+h,z,s*.165])
  const phase=x*.37
  for(let i=0;i<3;i++){
   const a=tau*i/3
   strand(list,u=>{
    const f=u*u,w=1-u,b=sin(PI*u),angle=a+u*7
    return [x*w+eye.x*u+b*(1.15*cos(angle)+.8),y+h+(eye.y-y-h)*f+b*.87*sin(angle)+.26*u*sin(a),z*w+eye.z*u+b*.49*cos(angle)]
   },40,.012,{phase:phase+i*.02,tone:.86,alpha:.73})
  }
 }
 for(const spec of [[-6,3.8,1.43,.88],[-8,2.1,2.25,1.12],[-11,1,1.78,.93],[5.3,1.2,1.64,.94],[8,-1,2.31,1.13],[10,-5,1.49,.89],[-17,-9,2,1],[14.4,2,1.6,1],[16.26,2,1.6,.91],[12.54,2,1.6,.98],[18,-11,2.18,1.24],[-14,-11,1.86,1.12]])spool(...spec)
 const profile=[[.37,0],[.4,.04],[.36,.08],[.25,.1],[.21,.17],[.21,.62],[.32,.68],[.33,.7],[.31,.72],[.15,.75],[.063,.95],[.062,1]]
 const wood=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),28)
 const bobbins=new T.InstancedMesh(wood,paint(ENGRAVE+`void main(){
  float y=P.y,a=atan(P.x,P.z);
  float winding=smoothstep(.15,.17,y)*(1.-smoothstep(.62,.65,y));
  float wrap=isolines(y+.022*sin(4.*a+23.*y),.009,3.4,.13);
  float metal=max(hair(y-.08,.48),hair(y-.70,.6));
  vec3 c=light(normalize(N));
  c=mix(c,mix(ORBITAL,FOAM,.22+wrap*.65),winding);
  c+=shine(CYAN)*night*(.12+.28*wrap*winding);
  c=mix(c,shine(CREAM),metal);
  gl_FragColor=vec4(air(c,W),1.);
 }`),spools.length)
 const o=new T.Object3D()
 spools.forEach(([x,y,z,h,s],i)=>{o.position.set(x,y,z);o.scale.set(s,h,s);o.updateMatrix();bobbins.setMatrixAt(i,o.matrix)})
 const knots=new T.InstancedMesh(new T.SphereGeometry(1,10,7),orient,pearls.length)
 pearls.forEach(([x,y,z,s],i)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.updateMatrix();knots.setMatrixAt(i,o.matrix)})
 room.add(bobbins,knots)
 const net=threads(room,list,{pulse:.096,gain:.81}),m=net.material
 m.uniforms.palm={value:palm}
 m.fragmentShader='uniform vec3 palm;\n'+m.fragmentShader.replace('reach(W,5.)','exp(-sq(distance(W,palm)*.68))').replace('c*=.55','c=mix(c,mix(CYAN*1.4,IVORY,tone),night);c*=.55')
}
