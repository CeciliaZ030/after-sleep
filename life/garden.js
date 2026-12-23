import {plant} from './botany.js'
import * as T from 'three'
import {paint,orient,porcelain,surface} from '../matter.js'
const V=T.Vector3,{sin,cos,hypot,min,max,abs,PI}=Math
const X=-5.4,Z=-17.4,ease=(a,b,t)=>T.MathUtils.smoothstep((t-a)/(b-a),0,1)

// Each petal unfolds about its own hinge. All five share one root and one clock.
function flowers(parent,roots,age,giant=false){
 const n=roots.length,each=giant?17:5,o=new T.Object3D(),g=surface((u,v)=>[u*2-1,.5-.5*cos(v*PI),0],giant?22:4,giant?26:7)
 const petals=new T.InstancedMesh(g,paint(`varying float hue;void main(){
  vec3 n=normalize(cross(dFdx(W),dFdy(W)));
  vec3 dye=mix(CORAL,BLUSH,smoothstep(.12,.6,hue));dye=mix(dye,PEARL,smoothstep(.64,.84,hue));
  vec3 c=mix(dye*.42,dye*1.14,smoothstep(0.,.85,P.y))*(.72+.4*abs(n.y));
  // Thin as skin. Veins run to the rim, and the sun comes through.
  float vein=pow(.5+.5*cos(P.x*(20.+9.*P.y)),9.)*smoothstep(.1,.5,P.y)*(1.-P.y);
  c=mix(c,dye*1.32+here(normalize(W-cameraPosition),2.)*.3,.44*smoothstep(.2,.95,P.y));c-=dye*vein*.13;
  c+=IVORY*(.34*pow(P.y,5.)+.3*pow(abs(P.x),6.)*P.y)*(1.-.6*night);
  // By night the petals keep the warmth they took in, like a paper lamp.
  c=mix(c,shine(mix(ORBITAL*.55,mix(dye,BLUSH,.25)*.92,smoothstep(.05,.75,P.y)))*(.62+.38*abs(n.y)),night*.86);
  c+=shine(mix(BLUSH,IVORY,.6))*night*(.42*vein+.30*pow(P.y,7.)+.34*pow(abs(P.x),9.)*P.y);
  gl_FragColor=vec4(air(c,W),1.);}`,{side:T.DoubleSide,uniforms:{age},vert:`
  attribute vec4 bud;attribute float ply;uniform float age,t;varying float hue;varying vec3 W,N,P;
  void main(){
   P=position;hue=bud.z;float v=P.y,x=P.x,k=smoothstep(0.,1.,(age-bud.x)/bud.y);
   float rise=smoothstep(0.,bud.y*.55,age-bud.x);
   float a=.16-.05*ply+k*(1.18-.36*ply+.19*sin(instanceMatrix[3].x+t*.57)+.26*v);
   float w=sqrt(max(0.,1.-pow(abs(v*1.86-.86),2.8)))*(1.-.16*ply);
   vec3 l=vec3(x*w*(.15+.32*k),v*cos(a)+.11*x*x*w,.06+v*sin(a));
   // The rim is longer than the petal, so it ruffles.
   float rim=k*v*v*v;l.y+=rim*.05*sin(x*11.+bud.z*40.+instanceMatrix[0].x*9.);l.z+=rim*.045*cos(x*13.+instanceMatrix[0].z*7.+t*.5);
   vec4 b=instanceMatrix[3];vec4 p=modelMatrix*vec4(b.xyz-vec3(0.,bud.w*(1.-rise),0.)+mat3(instanceMatrix)*l*rise,1.);
   W=p.xyz;N=normal;gl_Position=projectionMatrix*viewMatrix*p;}`}),each*n)
 const buds=[],growth=[],plies=[]
 function grow(material){
  const {uniforms,fragmentShader,vertexShader,side}=material
  const m=new T.ShaderMaterial({uniforms:{...uniforms,age},fragmentShader,vertexShader,side})
  m.vertexShader='uniform float age;attribute vec3 root;\n'+m.vertexShader.replace('p=instanceMatrix*p;',`
   float k=smoothstep(0.,root.y*.55,age-root.x);
   p=instanceMatrix*vec4(p.xyz*k,1.);p.y-=root.z*(1.-k);`)
  return m
 }
 const cores=new T.InstancedMesh(new T.SphereGeometry(.19,giant?24:6,giant?16:4),grow(orient),n)
 // Stems lean before they stand up.
 const stalk=new T.CylinderGeometry(.022,.046,1,giant?14:4,giant?28:3,true),q=stalk.attributes.position
 for(let j=0;j<q.count;j++)q.setX(j,q.getX(j)+(giant?.34:.2)*sin(PI*(q.getY(j)+.5))*(.75-q.getY(j)))
 const stems=new T.InstancedMesh(stalk,grow(porcelain),n)
 roots.forEach(([x,y,z,s,h,a,tilt,hue,delay],j)=>{
  o.position.set(x,y+h/2,z);o.rotation.set(0,0,0);o.scale.set(s,h,s);o.updateMatrix();stems.setMatrixAt(j,o.matrix)
  o.position.y=y+h;o.scale.setScalar(s);o.updateMatrix();cores.setMatrixAt(j,o.matrix)
  growth.push(delay,giant?6:1.55,h)
  for(let k=0;k<each;k++){
   const ply=k<8&&giant?0:giant?(k<13?1:2):0,count=giant?[8,5,4][ply]:5
   o.rotation.set(tilt,a+(k+ply*.5)*2*PI/count,.26*sin(j),'ZXY');o.scale.setScalar(s*[1,.8,.52][ply]);o.updateMatrix()
   petals.setMatrixAt(j*each+k,o.matrix);buds.push(delay+ply*.7,giant?6:1.55,giant?hue+.17*ply:hue,h);plies.push(ply)
  }
 })
 g.setAttribute('ply',new T.InstancedBufferAttribute(new Float32Array(plies),1));g.setAttribute('bud',new T.InstancedBufferAttribute(new Float32Array(buds),4))
 for(const mesh of [cores,stems])mesh.geometry.setAttribute('root',new T.InstancedBufferAttribute(new Float32Array(growth),3))
 const group=new T.Group();group.add(stems,cores,petals);parent.add(group);group.visible=false
 return group
}

export default function garden({room,far,parts:{big,stem,growth,soil,r},carry,wake,awake,touch,sound}){
 const age={value:-1},roots=[]
 plant(room,soil,growth)
 for(let j=0;j<10;j++){
  const a=j*2.4,d=4+j*1.6,cx=X+d*cos(a),cz=Z+d*.8*sin(a)
  for(let k=0;k<18;k++){
   const x=cx+7*(r()+r()-1),z=cz+5*(r()+r()-1),s=.27+.95*r()**2
   roots.push([x,soil(x,z)-.15,z,s,s*(1.4+r()),r()*6,.35+r()*.9,r(),hypot(x-X,z-Z)*.25])
  }
 }
 const field=flowers(room,roots,age),tower=flowers(far,[[6,-2,-28,17,37,.2,1.04,.27,1]],age,true)
 const floor=soil(X,Z),impact=new V(X,floor+.09,Z),world=room.localToWorld(impact.clone())
 const ripple=new T.Mesh(surface((u,v)=>{const x=28*u-14,z=28*v-14;return [x,z,soil(X+x,Z-z)-floor]},36,36),paint(`uniform float age;void main(){
 float a=exp(-sq((length(P.xy)-age*4.)*1.8))*(1.-smoothstep(.2,3.,age));
 float d=length(P.xy);
 float pool=night*(1.-smoothstep(-.8,0.,age))*(.19*exp(-sq(d*.26))+.13*exp(-sq((d-3.1+.08*sin(t+P.x))*2.7)));
 gl_FragColor=vec4(mix(CREAM,PEARL,step(0.,age))*1.4,a*.85+pool);}`,{uniforms:{age},transparent:true,depthWrite:false}))
 ripple.rotation.x=-PI/2;ripple.position.copy(impact);room.add(ripple)
 const snail=new T.Group(),head=new T.Group(),beads=new T.InstancedMesh(new T.SphereGeometry(1,16,10),orient,2)
 const o=new T.Object3D()
 function bead(j,x,y,z,w,h,d){o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();beads.setMatrixAt(j,o.matrix)}
 bead(0,0,.08,0,.37,.09,.13);bead(1,-.06,.27,0,.23,.23,.16)
 snail.add(beads,head);head.position.set(.23,.12,0);room.add(snail)
 const tips=new T.InstancedMesh(new T.SphereGeometry(.031,8,6),orient,2);head.add(tips)
 for(const sign of [-1,1]){
  const feeler=new T.Mesh(new T.CylinderGeometry(.012,.024,.22,6),porcelain)
  feeler.position.set(.05,.09,sign*.057);feeler.rotation.z=-.48;head.add(feeler)
  tips.setMatrixAt(sign<0?0:1,new T.Matrix4().makeTranslation(.1,.19,sign*.057))
 }
 const eye=new V(),from=new V(),local=new V(),ride={eye,roll:0,bend:0}
 let aim=null,mode=0,elapsed=0,now=0,start=-1,noticed=0,hit=false
 const path={allowPrompt:true,release(){if(mode===2){if(elapsed<8.5)mode=3;else elapsed=max(12.5,elapsed)}},move(dt,i){
  if(!mode)return null
  if(mode===1){
   const yaw=i.yaw+3*PI/4,s=dt*(i.run?10:5.65)*(1-.83*growth.value)/max(1,hypot(i.side,i.fwd))
   local.x+=s*(i.side*cos(yaw)-i.fwd*sin(yaw));local.z-=s*(i.fwd*cos(yaw)+i.side*sin(yaw))
   local.y=soil(local.x,local.z)+2.24-1.82*growth.value
   if(!inside(local.x,local.z)){mode=0;return null}
  }else{
   if(i.jump)path.release()
   elapsed+=mode===3?-dt:dt
   if(elapsed<=0){mode=1;path.allowPrompt=true}
   const h=ease(0,5,elapsed),out=ease(14,21,elapsed)
   local.copy(from).lerp(centre,h).lerp(land,out)
   aim??=max(-.62,min(.62,-i.pitch-.14));ride.tilt=aim*ease(0,5,elapsed)*ease(21,16,elapsed)
   ride.roll=PI*ease(1.5,8.5,elapsed)*ease(19.5,12.5,elapsed);ride.bend=ease(2,5,elapsed)*ease(19,16,elapsed)
   if(elapsed>=21){mode=0;wake();start=now;return null}
  }
  eye.copy(local);room.localToWorld(eye);return ride
 }}
 const centre=new V(X,8,Z),land=new V(-2,soil(-2,-6)+2.24,-6)
 const offer=[{x:X,y:floor-1.8,z:Z,r:4.7,verb:'Look inside',act(){
  mode=2;aim=null;from.copy(local);elapsed=0;path.allowPrompt=false;sound.note(659,0,.14,5);touch(world)
 }}]
 const inside=(x,z)=>abs(x)<14&&z< -4&&z> -26&&hypot(x-X,z-Z)<14
 return {
  prompts:()=>mode===1?offer:null,
  tick(t,dt,me){
   now=t
   if(!me.here||dt===null){mode=0;ride.tilt=ride.roll=ride.bend=0;if(awake[3]&&dt===null)start=t-20}
   if(!mode&&!awake[3]&&me.here&&dt!==null&&inside(me.x,me.z)){
    mode=1;local.set(me.x,me.y,me.z);path.allowPrompt=true;carry(path)
   }
   const size=mode?ease(14,4,hypot(me.x-X,me.z-Z))*ease(14,9,abs(me.x))*ease(-26,-22,me.z):0
   growth.value+=(size-growth.value)*(dt===null?1:1-Math.exp(-dt*5))
   const w=awake[3]?t-start:-1,stretch=ease(0,2,w),fall=ease(2,3.5,w),s=5+.7*stretch+.09*sin(t*.7)
   stem.position.y=-26*ease(3,8,w);stem.visible=w<8
   big.visible=w<3.5;big.scale.set(25/s,s*(1-.98*fall**5),25/s)
   big.position.set(X,15.52-1.51*s-(15.52-1.51*s-floor)*fall*fall,Z)
   age.value=w-3.5;ripple.visible=age.value<3
   if(age.value>=0&&!hit){hit=true;if(dt!==null&&me.here){sound.note(196,0,.22,6)}}
   field.visible=age.value>=0;tower.visible=age.value>=1
   const x=-3.74+.65*sin(t*.075),z=-12.2
   snail.position.set(x,soil(x,z),z)
   noticed+=((1-ease(.6,3,hypot(x-me.x,z-me.z)))-noticed)*(dt===null?1:1-Math.exp(-dt*3))
   head.rotation.z=noticed*.7+.09*sin(t);head.rotation.y=-noticed*.9
  },
  reset(){mode=0;start=-1;hit=false;ride.tilt=ride.bend=ride.roll=growth.value=0;field.visible=tower.visible=ripple.visible=false;stem.visible=big.visible=true;stem.position.y=0}
 }
}
