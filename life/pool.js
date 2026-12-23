import * as T from 'three'
import {paint} from '../matter.js'
import {beads,ss} from '../places.js'

const {PI,sin,cos,min}=Math,V=T.Vector3
export default function pool({parts:{water,tips,lift,inside},room,far,carry,player,sound,touch,awake,wake,under}){
 const eye=new V(),from=new V(),frame=new T.Quaternion(),ride={eye,frame},slide={move}
 const turn=new T.Quaternion(),up=new V(0,1,0),axis=new V(1,0,0).applyQuaternion(room.quaternion)
 let elapsed=0,side=1,age=0,moving=false
 const offers=[-1,1].map(d=>({x:d*5,y:8,z:-28.5,r:4.3,verb:'Let go',act(){
  elapsed=0;side=d;room.worldToLocal(from.copy(player));touch(player);sound.note(523,0,.2,6);carry(slide)
 }}))
 function move(dt,input){
  if(input.jump)return null
  moving=true;elapsed+=dt
  const u=min(1,elapsed/19),s=u*(.32+.68*u),a=10*s,r=(3.1-1.42*ss(.15,.32,s))*(1-s*s),blend=ss(0,.21,u)
  eye.set(side*r*cos(a),10.4-8.6*s-2.6*s**14,-29+side*r*sin(a)+8*s).lerp(from,1-blend)
  frame.setFromAxisAngle(up,side*PI*ss(0,.76,u))
  frame.multiply(turn.setFromAxisAngle(axis,-.31*ss(0,.33,u)-.64*ss(.76,1,u)))
  room.localToWorld(eye)
  if(u===1){under.dive(true);return null}
  return ride
 }
 // A sun stays inside each bead even when it turns away from the dawn.
 const sun=paint(`void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);
  float z=max(0.,dot(n,v));vec3 q=n-v*z;
  vec3 c=kept(normalize(-v-q*1.7),.4)*.84+CYAN*.18;
  c+=other(reflect(-v,n),1.)*pow(1.-z,2.);
  float d=length(q-.25*(bs-v*dot(v,bs)));
  c+=shine(CREAM)*(2.5*smoothstep(.22,.16,d)+.64*exp(-d*d*6.));
  gl_FragColor=vec4(air(c,W),1.);}`,{uniforms:{lift},vert:`uniform float t,lift;uniform vec3 hand;varying vec3 W,N,P;
  void main(){vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   float k=fract(o.x*13.47),h=fract(k*72.+t*(.035+k*.027));
   float grow=instanceMatrix[3].y>10.?smoothstep(.5,.91,lift):1.;
   o.y+=h*12.*grow;o.x+=sin(k*40.+t*.4)*.55;
   vec3 d=o.xyz-hand-vec3(0.,1.15,0.);o.xyz+=d*2.8*exp(-dot(d,d)*.64);
   N=mat3(modelMatrix)*mat3(instanceMatrix)*normal;P=position;
   W=o.xyz+N*grow*smoothstep(0.,.1,h)*smoothstep(1.,.75,h);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`})
 const drops=beads(room,40,j=>[(j%2?1:-1)*(j>31?2.45:5.7+3*sin(j*2.1)),0,-5-j*.64,.12+.35*sin(j*3.4)**6],sun)
 const rim=beads(far,32,j=>[19*cos(j*2.4),20+3.4*cos(j*2.4)-1.8*sin(j*2.4),-23+15.6*sin(j*2.4),.15+.59*sin(j*7)**4],sun)
 rim.visible=false;drops.frustumCulled=rim.frustumCulled=false
 return {prompts:()=>offers,
  returned(){if(!awake[5]){wake();far.add(water);touch(player);sound.note(293.66,0,.19,8);sound.note(440,1,.15,8)}},
  tick(t,dt,me){
   inside.value=moving&&dt!==null?min(1,elapsed*1.6):0;moving=false
   drops.visible=me.far<55
   if(!awake[5])return
   age=dt===null?10:min(10,age+dt)
   lift.value=ss(0,10,age);tips.visible=age<1.6;tips.position.y=48*ss(0,1.6,age)
   rim.visible=age>5;rim.position.y=-20*(1-lift.value)
  },
  reset(){moving=false;age=inside.value=lift.value=tips.position.y=0;room.add(water);tips.visible=true;rim.visible=false}
 }
}
