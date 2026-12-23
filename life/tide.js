// The leading edge holds its shape. A single wave travels out to the free edge.
import * as T from 'three'
import {ENGRAVE} from '../engrave.js'
import {paint,surface,pearlMaterial,LACE} from '../matter.js'
const {sin,cos,PI,exp,min,max,hypot}=Math,V=T.Vector3,tau=2*PI
const wave=`
uniform float t;
vec3 swim(vec3 p){
 float x=abs(p.x)/26., freeEdge=smoothstep(-9.,17.,p.z);
 float phase=.55*t-4.6*x-.14*p.z;
 p.y+=x*(6.8*sin(phase)+1.4*x)+.38*sin(.55*t-.14*p.z);
 p.y+=freeEdge*(.24+.43*wind.z)*sin(p.x*1.3+phase);
 vec2 gust=breeze()*mat2(modelMatrix[0].xz,modelMatrix[2].xz);
 p.xz+=gust*freeEdge*(1.8*x+.08*max(0.,p.z));
 return p;
}`
function body(group){
 const spine=new T.InstancedMesh(new T.SphereGeometry(1,22,14),pearlMaterial(),30)
 spine.material.vertexShader=spine.material.vertexShader.replace('varying vec3 W,N,P;',wave+'varying vec3 W,N,P;').replace('p=instanceMatrix*p;', 'p=instanceMatrix*p;p.xyz+=swim(instanceMatrix[3].xyz)-instanceMatrix[3].xyz;')
 spine.material.fragmentShader=spine.material.fragmentShader.replace('gl_FragColor=',`
  c+=shine(mix(CYAN,IVORY,.67))*night*(.05+.26*pow(.5+.5*cos(t*1.35-W.y*.4),4.));
  gl_FragColor=`)
 const m=new T.Matrix4()
 let z=-11
 for(let j=0;j<30;j++){
  const r=.11+1.53*exp(-((j-4)**2)/24)+.45*exp(-j*.09)
  spine.setMatrixAt(j,m.makeScale(r,r,r).setPosition(0,0,z));z+=r*1.91
 }
 group.add(spine)
 const wing=surface((u,v)=>{
  const x=2*u-1,a=Math.abs(x),edge=Math.sqrt(1-x*x)
  return [26*x,1.3*a+edge*(.5-v)*1.6+v*v*.44*sin(x*39),-11+16*a**1.65+v*edge*(18+8*exp(-a*7)+.42*cos(x*69))]
 },156,52)
 const vert=wave+`varying vec3 W,N,P;varying vec2 s;
 void main(){
  P=position;s=uv;vec3 p=swim(P);
  vec3 a=normalize(cross(normal,vec3(0.,0.,1.))),b=cross(normal,a);
  N=mat3(modelMatrix)*normalize(cross(swim(P+.035*a)-p,swim(P+.035*b)-p));
  W=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`
 const veil=new T.Mesh(wing,paint(ENGRAVE+LACE+`varying vec2 s;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-W);n*=sign(dot(n,v));
  float g=1.-clamp(dot(n,v),0.,1.),x=abs(2.*s.x-1.);
  vec3 c=mix(FOAM,BLUSH,smoothstep(.15,.83,s.y));
  c=mix(c,other(reflect(-v,n),3.),.14+.31*g);
  c*=.52+.58*smoothstep(-.8,.85,dot(n,as));
  float hem=smoothstep(.83,.86,s.y);
  vec2 p=vec2(s.x*34.,(s.y-.86)*7.);
  vec2 flower=rosette(fract(p)-.5,8.);
  float lace=max(hexnet(p*6.,.046)*.58,max(flower.x,flower.y));
  float seam=max(1.-smoothstep(.0,.045,s.y),smoothstep(.98,1.,s.y));
  c=mix(c,IVORY,hem*.8+seam*.2);
  // A pulse follows the branching ribs from the spine to the scalloped hem.
  float rib=11.*x+3.1*sq(1.-s.y)*sin(x*2.7),d=abs(fract(rib+.5)-.5);
  float branch=.45*smoothstep(.22,.85,s.y);
  float vein=max(hair(sin(3.14159*rib),.46),hair(d-branch,.08)*.62);
  vein*=1.-smoothstep(.15,.55,fwidth(rib));
  float pulse=pow(.5+.5*cos(8.*x+4.*s.y-t*1.5),6.);
  float a=mix(.47+.36*g,lace,hem);
  a=max(a,vein);
  c=mix(c,IVORY,vein*.67);
  vec3 glow=mix(CYAN,FOAM,.22+.62*pulse);
  c+=shine(glow)*night*(.22+.42*pulse+vein*(.65+1.6*pulse)+hem*lace+1.1*seam);
  c+=shine(IVORY)*night*flower.y*hem;
  gl_FragColor=vec4(air(c,W),max(seam,a));
 }`,{vert,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true}))
 veil.renderOrder=2;group.add(veil)
 const tails=surface((u,v)=>{
  const k=Math.round(v*9),i=Math.floor(k/2)-2
  return [i*(.5+u*1.7)+.56*(k%2-.5),-.35*u+sin(i+5*u)*u+.38*(k%2-.5),10+u*(32-3*Math.abs(i))]
 },90,9)
 const idx=tails.index.array
 for(let j=1;j<9;j+=2)idx.fill(0,j*540,(j+1)*540)
 const thread=new T.Mesh(tails,paint(`varying vec2 s;void main(){
  float edge=abs(mod(s.y*9.,2.)-.5)*2.;
  float pearl=pow(.5+.5*cos(92.*s.x-t*3.+floor(s.y*4.5)),12.);
  float pulse=.5+.5*cos(12.*s.x-t*1.5);
  float core=exp(-sq(edge*3.4));
  vec3 c=mix(FOAM,IVORY,core);
  c+=shine(mix(CYAN,IVORY,pearl))*night*(.52+pulse+pearl*2.);
  gl_FragColor=vec4(air(c,W),(core+.33*(1.-edge)*night)*(1.-s.x*s.x));
 }`,{vert:wave+`varying vec3 W,N,P;varying vec2 s;void main(){
  s=uv;P=position;N=normal;vec3 p=swim(P);p.x+=s.x*2.7*sin(.55*t-.18*p.z);
  W=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true}))
 group.add(thread)
}
export default function tide({scene,player,awake,carry,underfoot,bridge,shadow,say}){
 const group=new T.Group();group.name='Tide';scene.add(group);body(group)
 const eye=new V(),home=new V(),from=new V(),land=new V(),ride={eye},ease=T.MathUtils.smoothstep
 let level=0,angle=0,radius=212,alt=90,elapsed=0,start=0,base=0,low=0,flying=false,drop=-1,offset=0,release=false,bank=0,called=0,told=false
 function pose(){
  group.position.set(radius*sin(angle),alt,-radius*cos(angle));group.rotation.y=-PI/2-angle+bank
  shadow.set(group.position.x,group.position.z,angle-bank,alt)
 }
 function move(dt,input){
  elapsed+=dt
  if((release||input.jump)&&drop<0){
   drop=0;from.copy(player);land.copy(player);land.y=max(-1.1,underfoot(land.x,land.z)+2.24)
  }
  if(drop>=0){
   drop+=dt;eye.lerpVectors(from,land,ease(drop,0,4))
   if(drop>4){flying=false;return null}
  }else{
   const end=min(elapsed,52-elapsed),lift=ease(end,3,9)
   bank*=exp(-dt*2)
   angle=start+tau*(elapsed/52-.65*sin(tau*elapsed/52)/tau)
   radius=base+(70-base)*lift;alt=low+(36-low)*lift
   pose()
   eye.copy(group.position);eye.y+=4.5+.38*sin(.55*now)
   // Rise past the nose before settling between the wings.
   const u=ease(end,0,6),lead=sin(PI*u)
   eye.lerp(home,1-u)
   eye.x+=cos(angle)*lead*19;eye.z+=sin(angle)*lead*19
   eye.y+=lead*7
   if(elapsed>52){flying=false;return null}
  }
  return ride
 }
 let now=0
 const carrier={move,letGo(){release=true}},offer={verb:'Reach up',act(){
  release=false;home.copy(player);start=angle;base=radius;low=alt;elapsed=0;drop=-1;flying=true;carry(carrier)
 }}
 return {
  tick(t,dt,current){
   now=t
   if(flying&&current!==carrier)flying=false
   if(flying&&drop<0){offset=angle-.061*t+.28;return}
   let count=0;for(const a of awake)if(a)count++
   const k=dt===null?1:1-exp(-dt*.32)
   level+=(count-level)*k
   if(count<4)told=false
   else if(!told){told=true;if(dt!==null)setTimeout(()=>say('Something is swimming up there. Wait for it on a bridge.',7000),6000)}
   // Wait on a bridge and it finds you. It always arrives nose first, then stays as long as you do.
   if(dt!==null){
    const r=hypot(player.x,player.z),on=level>3.5&&r>38&&r<82&&Math.abs(player.y-bridge(r)-2.24)<.25
    called+=((on?1:0)-called)*(1-exp(-dt*.9))
    let gap=(Math.atan2(player.x,-player.z)+.05*sin(.4*t)-angle)%tau;if(gap<0)gap+=tau;if(gap>tau-.5)gap-=tau
    offset+=called*dt*(max(-.2,min(.5,gap*.7))-.061)
   }
   angle=.061*t+offset-.28
   const near=ease(level,0,4),late=ease(level,4,8)
   const r=hypot(player.x,player.z),ahead=(player.x*sin(angle)-player.z*cos(angle))/max(1,r)
   const visit=ease(ahead,.72,.99)*near
   const lane=min(98,max(39,r))
   const bend=(lane-72+22*late)*.016*visit*(player.x*cos(angle)+player.z*sin(angle))/max(1,r)
   bank+=(bend-bank)*(dt===null?1:1-exp(-dt*1.1))
   radius+=(212-140*near-22*late+visit*(lane-72+22*late)-radius)*(dt===null?1:1-exp(-dt*1.1))
   alt+=(90-65*near-5*late+3*sin(.21*t)-visit*(13-5*late)-alt)*(dt===null?1:1-exp(-dt*1.1))
   pose()
  },
  prompt(i,x,z){
   const r=108-z
   return !flying&&level>3.97&&i%2===0&&Math.abs(x)<2.24&&r>34&&r<86&&alt<18&&Math.abs(player.y-bridge(r)-2.24)<.25&&hypot(player.x-group.position.x,player.z-group.position.z)<16?offer:null
  }
 }
}
