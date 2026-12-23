// The drowned observatories. The stair, the suspended bell, the viaduct and the empty arch.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,VERT,surface,threads,strand} from '../matter.js'
import {ENGRAVE} from '../engrave.js'
const {sin,cos,PI}=Math,tau=2*PI

export function isles(scene,sea,cam,mirror){
 cam.layers.enable(3);mirror.layers.enable(3)
 const stone=paint(ENGRAVE+`varying vec2 chart;varying float kind;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-W);if(dot(n,v)<0.)n=-n;
  float bed=W.y+.55*sin(.4*W.x)+.32*sin(W.z*.57);
  float cut=isolines(bed,.46,7.,.1);
  vec3 c=light(n)*.42+mix(ORBITAL,STEEL,smoothstep(-3.,12.,bed))*.22;
  c*=.77+.22*sin(bed*1.6)+.24*cut;
  if(kind>.5)c=light(n)*.78+CREAM*.10;
  if(kind>1.5)c=kept(normalize(vec3(-v.x,.08+chart.y*.3,-v.z)),2.)*.8+shine(CREAM)*1.3;
  gl_FragColor=vec4(air(c,W),1.);
 }`,{side:T.DoubleSide,vert:'attribute float tag;varying vec2 chart;varying float kind;'+VERT.replace('P=position;','P=position;kind=tag;chart=uv;')})
 for(let i=0;i<8;i++){
  const coast=new T.Group(),pieces=[],roots=[]
  coast.rotation.y=-i*PI/4;scene.add(coast)
  for(let side of [-1,1]){
   const j=2*i+(side+1)/2,k=[0,2,1,3,2,0,3,1,0,3,2,1,3,0,0,2][j]
   const far=(i%2?1:-1)===side,r=far?230+20*sin(j*5):179+8*cos(j*3),a=side*(far?.205:.26)+.035*sin(j*7)
   const scale=(far?1.38:.87)+.18*cos(j*4),base=new T.Matrix4().makeRotationY(-a).scale(new T.Vector3(scale,scale,scale)).setPosition(r*sin(a),sea,-r*cos(a))
   function add(g,x,y,z,kind=1){
    g.translate(x,y,z).applyMatrix4(base)
    g.setAttribute('tag',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind),1))
    pieces.push(g)
   }
   function stack(x,z,h,w,b=-2){
    add(surface((u,v)=>{
     const q=u*tau,d=w*(.94+.08*cos(5*q+v)+.06*sin(q*9+2*v)+.14*sin(q*3+j))*(b>0?.11+.89*Math.sqrt(v):1.22-.38*v)
     return [d*cos(q)+w*.2*sin(v*4),b+(h-b)*v,d*sin(q)*.72]
    },18,5),x,0,z,0)
    add(new T.CylinderGeometry(.76*w,.9*w,.38,24),x,h,z)
   }
   function arch(x,y,w,h){
    const l=h-w
    for(let s of [-1,1])add(new T.BoxGeometry(.78,l,1.55),x+s*w,y+l/2,0)
    add(surface((u,v)=>{
     const q=u*PI,d=w+[-.39,.39,.39,-.39,-.39][v*4]
     return [cos(q)*d,l+sin(q)*d,v<.5||v===1?-.775:.775]
    },32,4),x,y,0)
    add(new T.SphereGeometry(.71,12,8),x,y+l+.4,0,2)
    add(new T.CylinderGeometry(.05,.05,w-.4,6),x,y+l+.4+(w-.4)/2,0)
   }
   const h=5+3*(1+sin(j*8))
   if(k===2){
    for(let s of [-1,1])stack(10*s,0,h+3+s*2,2.4)
    add(surface((u,v)=>[20*u-10,h+1+4*u-18*u*(1-u),v*2-1],28,1),0,0,0)
    arch(10,h+5,1.4,6)
   }else{
    const b=k===1?5:-2,y=k===1?14:h
    stack(0,0,y,7,b)
    if(k===1)for(let l=0;l<19;l++){
     const q=l*2.4
     strand(roots,u=>new T.Vector3(3*cos(q)*(1-u)+.66*sin(q+u*5),7-u*(5+2*cos(l)),2*sin(q)).applyMatrix4(base).toArray(),9,.084,{tone:.77})
    }
    if(k===3){
     for(let l=0;l<26;l++)add(new T.BoxGeometry(.65,.39,2),-4+l*.62,y+.19+l*.37,0)
     add(new T.SphereGeometry(.9,16,10),11.5,y+12,0,2)
    }else arch(0,y,k===1?2.45:4,k===1?7:13)
   }
   for(let l=0;l<4;l++)stack(side*(10+l*3.6),-6-l*2,1.6+(4-l)*(1+.83*sin(j+l)),3.6-l*.81)
  }
  const island=new T.Mesh(mergeGeometries(pieces),stone)
  island.layers.set(3);coast.add(island)
  if(roots.length)threads(coast,roots,{sway:[.19,.44,.55,0]}).layers.set(2)
 }
 // A pair of bias-cut sails, sharing a moving seam.
 const sail=paint(ENGRAVE+`varying vec2 st;void main(){
  vec3 n=normalize(cross(dFdx(W),dFdy(W)));
  float hem=max(hair(st.x-.04,.4),hair(st.x-.96,.4));
  vec3 c=mix(BLUSH,IVORY,.5+.45*sin(st.x*5.+st.y*2.))*(.32+.7*abs(dot(n,as)))+IVORY*hem*.5;
  gl_FragColor=vec4(air(mix(c,shine(c)*.72,night),W),.81);
 }`,{vert:`uniform float t;varying vec2 st;varying vec3 W,N,P;
 void main(){
  st=uv;vec3 p=position;p.z+=sin(uv.x*6.+t*.57+uv.y*4.)*.36*sin(uv.x*3.14159);
  vec3 w=(instanceMatrix*vec4(p,1.)).xyz;
  float a=t*.0023;W=vec3(w.x*cos(a)-w.z*sin(a),w.y,w.x*sin(a)+w.z*cos(a));
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
 const cloth=mergeGeometries([1,-.63].map(s=>surface((u,v)=>[s*u*5*(1-v)+v*v,sea+.18+Math.abs(s)*9*v+u*u*(1-v),2.2*sin(PI*u)*(1-v)],10,8)))
 const fleet=new T.InstancedMesh(cloth,sail,9)
 for(let j=0;j<9;j++){
  const a=j*tau/9+.34,r=158+6*cos(9*j*.7)
  fleet.setMatrixAt(j,new T.Matrix4().makeRotationY(-a).setPosition(r*sin(a),0,-r*cos(a)))
 }
 fleet.layers.set(3);fleet.boundingSphere=new T.Sphere(new T.Vector3(),180);scene.add(fleet)
}
