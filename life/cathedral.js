import * as T from 'three'
import {paint,orient,coral,surface,threads,strand} from '../matter.js'
import {ss} from '../places.js'

export default function cathedral({room,far,parts,carry,wake,awake,sound,touch,player}){
 const {pulse,loose,knot,ties,knots}=parts
 // The upper selvage catches a gust first. The lower edge trails behind.
 const veil=new T.Mesh(surface((u,v)=>[u,v,0],156,28),paint(`
 varying vec2 s;varying float flight;
 void main(){
 vec3 n=normalize(cross(dFdx(W),dFdy(W))),v=normalize(cameraPosition-W);
 float f=abs(dot(n,v)),l=.5+.5*dot(n,normalize(vec3(.32,.9,.16)));
 vec3 c=mix(mix(ROSE,APRICOT,.32)*.65,IVORY*1.33,l);
 c=mix(c,FOAM,.22*f);c+=CREAM*pow(1.-f,3.)*.52;
 float edge=min(s.y,1.-s.y),x=s.x*32.;
 float scallop=.048+.04*abs(sin(x*3.14159));
 vec2 q=vec2(fract(x)-.5,(edge-.072)*6.);
 float petal=length(q)-.36*abs(cos(atan(q.y,q.x)*3.));
 float lace=1.-smoothstep(.028,.028+fwidth(petal),abs(petal));
 float hem=max(lace,1.-smoothstep(.005,.014,abs(edge-scallop)));
 float a=mix(.28+.45*(1.-f)+.23*l,.83,hem)*smoothstep(.0,.015,edge);
 a*=max(hem,smoothstep(.04,.12,edge));
 gl_FragColor=vec4(mix(c,air(c,W),.46),a*flight);
 }`,{side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{loose},vert:`
 uniform float loose,t;varying vec3 W,N,P;varying vec2 s;varying float flight;
 void main(){
 s=uv;float u=s.x,v=s.y-.5;
 float g=smoothstep(.25,8.5,loose-u*2.7);flight=smoothstep(0.,.26,g);
 float a=u*9.5-t*.36-v*.92,b=u*17.+t*.22+v*1.7;
 float twist=1.45*sin(a*.71)+.59*cos(b*.82+v);
 float width=(17.+4.5*sin(b*.54))*(.45+.55*sin(u*3.14159));
 float fold=sin(v*19.+a*1.35)+.45*sin(v*37.+b)+.24*sin(v*51.-a);
 float y=34.+7.*sin(a)+3.6*cos(b*.88)+4.8*sin(u*5.+v+t*.24)+width*v*cos(twist)+fold*sin(twist);
 float z=-17.+9.*cos(a*.77)+width*v*sin(twist)-fold*cos(twist);
 float x=(u-.5)*79.+4.*sin(v*3.+a)+3.*cos(t*.21)+1.4*fold*sin(a*.6);
 P=mix(vec3(v*11.,14.-2.*v*v,-3.-u*28.),vec3(x,y,z),g);
 vec4 w=modelMatrix*vec4(P,1.);N=normal;W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`}))
 veil.frustumCulled=veil.visible=false;veil.renderOrder=2;far.add(veil)
 const stitches=[]
 for(const h of [-1,1]){
  strand(stitches,u=>{
   const a=u*Math.PI*.11,r=u*125
   return [7.3*Math.cos(a)**.86+h*.018*Math.sin(r),.75+14.1*Math.sin(a)**.8,h*.018*Math.cos(r)]
  },228,.019,{tone:h===1?.4:1})
  for(let j=0;j<12;j++)strand(stitches,u=>{
   const a=.008+j*.009+.009*u
   return [7.3*Math.cos(a)**.86-h*.1*Math.sin(u*Math.PI),.75+14.1*Math.sin(a)**.8,.07*Math.sin(u*Math.PI*2)]
  },12,.013)
 }
 const seam=threads(room,stitches)
 const matrix=new T.Matrix4()
 const notes=[220,293.66,329.63,440,493.88],ages=new Float32Array(5).fill(99)
 let lastLoose=-1,bay=-1,active=false,elapsed=0,returnAt=0
 const start=new T.Vector3(),eye=new T.Vector3(),ride={eye}
 const carrier={move(dt,input){
  if(!active)return null
  elapsed+=dt
  if(!returnAt&&(input.jump||input.fwd<-.3))returnAt=elapsed
  const down=returnAt?ss(0,3.8,elapsed-returnAt):ss(12,21,elapsed)
  const u=ss(0,8,returnAt||elapsed)*(1-down)
  eye.set(start.x*(1-u),start.y+(10.4-start.y)*u,start.z+(-26-start.z)*u)
  room.localToWorld(eye)
  if(down===1)active=false
  return ride
 }}
 const prompts=[{x:0,y:0,z:-19,r:3.3,verb:'Hold the thread',act(){
  room.worldToLocal(start.copy(player));elapsed=returnAt=0;active=true
  touch(player.clone());wake();carry(carrier);sound.note(659.25,0,.14,7)
 }}]
 return {
  prompts:()=>prompts,
  tick(t,dt,me){
   if(!me.here||dt===null)active=false
   const j=me.here&&Math.abs(me.x)<7.3?Math.floor((7-me.z)/9):-1
   if(dt===null)ages.fill(99)
   else if(j>=0&&j<5&&bay!==j){sound.note(notes[j],0,.11,4.6);ages[j]=0}
   bay=j
   for(let k=0;k<5;k++){
    ages[k]+=dt||0
    pulse.value[k]=ss(0,.14,ages[k])*(1-ss(.14,4.5,ages[k]))
   }
   const rib=Math.round((7-me.z)/9)
   seam.visible=me.here&&rib>=0&&rib<=5&&Math.abs(Math.abs(me.x)-7.3)<2.6&&Math.abs(me.z-7+rib*9)<2.6
   seam.position.z=7-rib*9;seam.scale.x=me.x<0?-1:1
   knots.visible=seam.visible;knots.position.z=seam.position.z;knots.scale.x=seam.scale.x
   loose.value=awake[6]?dt===null?12:Math.min(12,loose.value+dt):0
   if(loose.value!==lastLoose)updateTies()
   veil.visible=awake[6];knot.material=loose.value>.72?orient:coral
  },
  reset(){active=veil.visible=seam.visible=knots.visible=false;bay=-1;ages.fill(99);pulse.value.fill(0);loose.value=0;knot.material=coral;updateTies()}
 }
 function updateTies(){
   lastLoose=loose.value
   ties.visible=lastLoose<7.1
   for(let k=0;k<6;k++){
    const u=ss(0,2.4,loose.value-k*.94)
    matrix.makeScale(.34*(1-u),.34*(1-u),.34*(1-u))
    matrix.setPosition((k%2?1:-1)*6.35,4.7-u*4,-1.62-12*Math.floor(k/2))
    ties.setMatrixAt(k,matrix)
   }
   ties.instanceMatrix.needsUpdate=true
 }
}
