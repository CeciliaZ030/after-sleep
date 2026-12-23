import * as T from 'three'
import {beads,band} from '../places.js'
import {threads,strand,ring,paint,chrome} from '../matter.js'
import {ENGRAVE} from '../engrave.js'
const {cos,sin,PI}=Math,tau=2*PI
// At the top of the ride the back of the moon passes z=.338 at r=14.52.
const polar=(a,r,z)=>[cos(a)*r,sin(a)*r,Math.min(z,.286+Math.max(0,13.7-r)*.44)]

export function astrolabe(room,dial,height){
 const rete=new T.Group(),wire=[],stars=[]
 dial.add(rete)
 // Keep the entire moving plate behind the rider. The ecliptic is eccentric.
 for(const [x,y,z,r,w,n] of [[0,0,.258,15.95,.49,120],[-1.2,1.35,.57,11.46,.38,72],[0,0,.93,6.52,.18,36]]){
  const scale=paint(ENGRAVE+`void main(){
   float a=atan(P.z,P.x),d=length(P.xz)-${r.toFixed(3)};
   float k=a*${(n/tau).toFixed(5)},h=abs(fract(k+.5)-.5);
   float mark=hair(h,.32)*step(d,${(w*.29).toFixed(3)}-step(.5,mod(floor(k+.5),6.))*${(w*.35).toFixed(3)});
   vec3 c=mix(COBALT,STEEL,.33+.3*cos(a*2.));
   c=mix(c,IVORY,clamp(mark+hair(abs(d)-${(w*.41).toFixed(4)},.12),0.,1.));
   gl_FragColor=vec4(air(shine(c),W),1.);}`)
  const hoop=new T.Mesh(band(r,w,.084,192),scale)
  hoop.rotation.x=PI/2;hoop.position.set(x,y,z);rete.add(hoop)
  strand(wire,ring(x,y,z,r+w*.5+.09),200,.052,{tone:.95})
 }
 // Lobed bridges and split, flame-shaped pointers. Each tongue reads a different star.
 for(let j=0;j<12;j++){
  const a=j*tau/12,b=a+PI/12
  for(const s of [-1,1]){
   const arc=u=>polar(a+s*u*PI/12,15.8-7.65*sin(u*PI*.5)**2,.48+.4*u)
   strand(wire,arc,42,.18,{tone:.98})
   strand(wire,u=>polar(a+s*u*PI/12,15.8-7.65*sin(u*PI*.5)**2-.22,.48+.4*u),42,.07,{tone:0})
  }
  // Scalloped double border between the two outer scales.
  for(const d of [-1,1])strand(wire,u=>polar(a+u*PI/6,15.5-(.93+.26*d)*sin(PI*u)**2,.28),42,.052,{tone:d===1?.92:.08})
  for(const [start,len,turn] of [[a,5.85+1.85*sin(j*4),.095],[b,1.63,-.07]]){
   const r=start===a?15.83:8.15
   const f=(u,s)=>polar(start+turn*(u+.48*sin(tau*u))+s*.043*sin(PI*u)*(1.3-u),r-len*u,.92+.15*u)
   for(const s of [-1,1])strand(wire,u=>f(u,s),30,.105,{tone:s===1?1:.02})
   stars.push([...f(1,0),start===a?.29:.17])
  }
 }
 threads(rete,wire);beads(rete,stars.length,i=>stars[i])
 instruments(room,height)
 return rete
}

function instruments(room,height){
 const wire=[],pearls=[]
 const foot=new T.LatheGeometry([[.73,-.24],[.73,.02],[.64,.11],[.53,.14],[.52,.23],[.32,.27],[.18,.43],[.075,.71],[.14,.86],[.17,.92],[.13,1.04],[0,1.04]].map(p=>new T.Vector2(...p)),48)
 const stems=new T.InstancedMesh(foot,paint(ENGRAVE+`void main(){
  float a=atan(P.z,P.x),flute=hair(sin(a*9.+P.y*3.),.3);
  vec3 c=mix(light(normalize(N)),FOAM,.22);
  c=mix(c,mix(ORBITAL,shine(CREAM),night),flute*.53);
  gl_FragColor=vec4(air(c,W),1.);
 }`),3)
 room.add(stems)
 for(const [i,x,z] of [[0,-6,-3],[1,6.2,-6],[2,-9,-12]]){
  const v=room.localToWorld(new T.Vector3(x,0,z)),base=height(v.x,v.z),y=base+2.1
  const at=(a,r,h)=>[x+r*cos(a),base+h,z+r*sin(a)]
  stems.setMatrixAt(i,new T.Matrix4().makeTranslation(x,base,z))
  for(let j=0;j<6;j++){
   const a=j*tau/6
   strand(wire,u=>at(a+.4*u,.83*(1-u)**3+.09,1.24*u-.18),18,.033)
  }
  for(const h of [.12,.21,.9,1])strand(wire,ring(x,base+h,z,h<.5?.6:.16,PI/2),48,.044)
  if(i===0){
   for(let j=0;j<5;j++){
    const hoop=new T.Mesh(band(1.25-.093*j,j===2?.14:.05,.048,84),chrome)
    hoop.rotation.set(.31+j*.55,.6,j*.47);hoop.position.set(x,y,z);room.add(hoop)
    strand(wire,ring(x,y,z,1.29-.093*j,.31+j*.55,j*.47),90,.025)
   }
   pearls.push([x,y,z,.41])
  }else if(i===1){
   strand(wire,u=>[x,y-1.2+1.94*u,z],1,.085)
   strand(wire,u=>[x+3.4*(u-.5),y+.45+.27*cos(u*tau)+.32*u,z],60,.08)
   strand(wire,u=>[x+3.4*(u-.5),y+.72+.32*u+.36*sin(u*PI),z],48,.035,{tone:.04})
   for(const d of [-1,1]){
    const h=y-.51+.16*d,X=x+1.7*d
    for(let j=0;j<5;j++)strand(wire,u=>[X+.51*u*cos(j*tau/5),h+1.39*(1-u),z+.51*u*sin(j*tau/5)],1,.018)
    for(let j=0;j<6;j++)strand(wire,ring(X,h-j*.035,z,.52-.014*j*j,PI/2),46,.03)
    pearls.push([X,h+.18,z,d<0?.3:.38])
   }
   pearls.push([x,y+.75,z,.16])
  }else{
   const plate=new T.Mesh(new T.CircleGeometry(1.43,96),paint(ENGRAVE+`void main(){
    float r=length(P.xy);
    vec3 c=mix(FOAM,STEEL,smoothstep(.15,1.42,r));
    c=mix(c,mix(COBALT,shine(IVORY),night),guilloche(P.xy/1.1,12.,.3)*.87);
    gl_FragColor=vec4(air(c,W),1.);
   }`,{side:T.DoubleSide}))
   plate.rotation.x=-PI/2;plate.position.set(x,base+.989,z);room.add(plate)
   for(let j=0;j<4;j++)strand(wire,ring(x,base+1,z,1.43-j*.105,PI/2),90,.049)
   for(let j=0;j<60;j++)wire.push([...at(j*tau/60,1.43,1),...at(j*tau/60,j%5?1.26:.98,1),.027,0,1,1])
   for(const d of [-1,1])strand(wire,u=>[x-1.17*cos(u*PI*.75),base+1+1.85*u*u,z+d*.32*sin(PI*u)],48,.083)
   pearls.push([x+.83,base+2.85,z,.19])
  }
 }
 threads(room,wire);beads(room,pearls.length,i=>pearls[i])
}
