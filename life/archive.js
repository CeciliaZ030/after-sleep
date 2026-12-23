import * as T from 'three'
import {paint} from '../matter.js'
import {ss} from '../places.js'

export default function archive({room,far,parts,player,carry,wake,awake,touch,sound}){
 const {reader,release,inside,gate,picture,script}=parts
 // A folded keel and two creases per wing.
 const paper=[],nose=[0,0,-.94],tail=[0,-.21,.68]
 for(const h of [-1,1]){
  const root=[h*.14,.06,.47],tip=[h*1.14,.28,.66],elbow=[h*.74,.19,-.22]
  paper.push(...nose,...tail,...root,...nose,...root,...elbow,...root,...tip,...elbow)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(paper,3))
 const age={value:0},birds=new T.InstancedMesh(geo,paint(`void main(){
 vec3 n=normalize(cross(dFdx(W),dFdy(W)));
 vec3 c=mix(ORBITAL*.54,IVORY*1.42,smoothstep(-.8,.55,n.y+n.x*.6));
 gl_FragColor=vec4(mix(c,air(c,W),.5),1.);}`,{side:T.DoubleSide,uniforms:{age},vert:`
 uniform float age,t;varying vec3 W,N,P;
 void main(){
 float j=float(gl_InstanceID),u=j/59.,f=smoothstep(0.,6.5,age-3.4*u);
 float a=t*.116-u*3.85+.14*sin(j*27.),r=27.+3.5*sin(j*5.)+3.*sin(a*2.);
 vec3 from=vec3((mod(j,2.)*2.-1.)*(2.+mod(j,9.)),6.+mod(j*7.,15.),-23.+u*17.);
 vec3 to=vec3(r*cos(a),31.+8.*sin(a*2.+t*.12)+2.4*sin(j*17.)+sin(j+t),-17.+r*sin(a));
 vec3 p=position;p.y+=abs(p.x)*(.44*sin(4.2*t+j*7.)+.32*cos(a*3.));
 p.xz=mat2(-cos(a),-sin(a),sin(a),-cos(a))*p.xz;
 P=mix(from,to,f)+p*(1.38+.32*sin(j))*smoothstep(0.,.04,f);
 vec4 w=modelMatrix*vec4(P,1.);W=w.xyz;N=normal;gl_Position=projectionMatrix*viewMatrix*w;
 }`}),60)
 birds.frustumCulled=birds.visible=false;far.add(birds)
 // The same exposure fills the sphere. The last few frames hang at its horizon.
 const sky=new T.Mesh(new T.SphereGeometry(1.45,48,32),paint(picture+`
 uniform float inside;void main(){
 vec3 d=normalize(P);float a=atan(d.x,-d.z),y=asin(d.y);
 vec3 c=still(vec2(a*.75,y*.75),0.);
 float k=floor(a*2.22817+.5),h=sin(k*5.)*.22+.09;
 vec2 q=vec2(fract(a*2.22817+.5)-.5,(y-h)*3.6);
 float b=max(abs(q.x)*1.14,abs(q.y));
 if(abs(k)>.5&&b<.48)c=mix(c,b>.425?IVORY:still(q,k),.84);
 gl_FragColor=vec4(c,inside);}`,{side:T.BackSide,transparent:true,depthWrite:false,depthTest:false,uniforms:{inside}}))
 sky.visible=false;sky.renderOrder=8;room.add(sky)
 const eye=new T.Vector3(),start=new T.Vector3(),ride={eye}
 let elapsed=0,active=false,ageSeconds=0,returnAt=0
 function move(dt,input){
  if(!active)return null
  elapsed+=dt
  if((input.jump||input.fwd<-.3)&&!returnAt)returnAt=elapsed
  const out=returnAt?ss(0,2,elapsed-returnAt):ss(13,20,elapsed)
  const enter=ss(0,6,returnAt||elapsed)*(1-out)
  inside.value=ss(1.1,3.8,returnAt||elapsed)*(1-ss(.28,.92,out))
  sky.visible=inside.value>0
  sky.position.set(start.x*(1-enter),start.y+8*enter,start.z+(-26-start.z)*enter)
  eye.copy(sky.position);room.localToWorld(eye)
  if(out===1)active=false
  return ride
 }
 const carrier={move},prompts=[{x:0,y:0,z:-16,r:3.2,verb:'Step inside',act(){
  room.worldToLocal(start.copy(player));active=true;elapsed=returnAt=0
  carry(carrier);touch(player.clone());wake()
  sound.note(329.63,0,.13,5);sound.note(493.88,.5,.1,6)
 }}]
 function clear(){active=sky.visible=false;inside.value=0}
 return {
  prompts:()=>prompts,
  tick(t,dt,me){
   if(!me.here||dt===null)clear()
   reader.value.set(me.x,me.z)
   script.visible=me.here&&Math.abs(me.z+3)<8
   gate.visible=inside.value<1
   ageSeconds=awake[1]?dt===null?12:Math.min(12,ageSeconds+dt):0
   release.value=ss(0,2,ageSeconds);birds.visible=awake[1];age.value=ageSeconds
  },
  reset(){clear();birds.visible=false;gate.visible=true;ageSeconds=age.value=release.value=0;reader.value.set(0,100);script.visible=false}
 }
}
