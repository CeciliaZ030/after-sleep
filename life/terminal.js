// The keys are ground. Keep walking and the ground stands up, and gravity goes with it.
// Room space for thought, world space for the eye. c is a column, r is a row, both continuous.
import * as T from 'three'
import {coral,nacre,orient,porcelain,threads,strand} from '../matter.js'
import {pearl,boxes} from '../places.js'
const {sin,cos,floor,min,max,hypot,exp,abs}=Math,V=T.Vector3,X=new V(1,0,0)
const EYE=2.24,PITCH=1.59,CREST={c:9,r:46}
const SCALE=[196,220,246.94,293.66,329.63,392,440,493.88,587.33,659.25,783.99,880,987.77]
export default function terminal({room,far,parts:{cols,meshes,mat},player,touch,sound,carry,wake,awake,toWorld,toRoom}){
 const key=(c,r)=>cols[c]?.[r]
 // The surface between four keys.
 const at=(c,r,o)=>{const c0=floor(c),r0=floor(r),u=c-c0,v=r-r0,k=(i,j)=>key(max(-17,min(17,i)),max(0,min(64,j))),A=k(c0,r0),B=k(c0+1,r0),C=k(c0,r0+1),D=k(c0+1,r0+1)
  for(const f of ['x','y','z','a','s'])o[f]=(A[f]*(1-u)+B[f]*u)*(1-v)+(C[f]*(1-u)+D[f]*u)*v;return o}
 const solid=(c,r)=>{const k=key(Math.round(c),Math.round(r));return !!k&&k.n>=0}
 const p={},eye=new V(),want=new V(),hand=new V(),frame=new T.Quaternion(),tilt=new T.Quaternion(),inv=room.quaternion.clone().invert(),flat=new T.Quaternion()
 let now=0,mode=null,c=0,r=0,last=-1,wokeAt=-1,fall=0,from=new V(),fromQ=new T.Quaternion(),land=new V(),wait=0
 const stand=(q,lift)=>want.set(q.x,q.y+cos(q.a)*lift,q.z+sin(q.a)*lift)
 const lean=a=>frame.copy(room.quaternion).multiply(tilt.setFromAxisAngle(X,a)).multiply(inv)
 function press(c,r,loud=1){const k=key(c,r);if(!k||k.n<0)return;const b=meshes[k.m].geometry.attributes.born;b.setX(k.n,now);b.addUpdateRange?.(k.n,1);b.needsUpdate=true
  const step=((c+17)*2+r)%SCALE.length;sound.note(SCALE[step]*(r>38?2:1),0,.085*loud,1.9)}
 // Pearl key. It is the only one that was never pressed.
 const goal=at(CREST.c,CREST.r,{}),spot=new V(goal.x,goal.y,goal.z),up=new V(0,cos(goal.a),sin(goal.a)),top=new T.Group();room.add(top);top.position.copy(spot).addScaledVector(up,1.05*goal.s);top.rotation.x=goal.a
 const button=pearl(top,0,0,0,.62,coral);button.scale.y=.34
 mat.uniforms.crest.value.copy(toWorld(spot))
 // Awake, seen from everywhere: keys that let go of the crest and go on up.
 const N=24,rise=boxes(far,N,orient,(o,j)=>{const u=j/(N-1),a=u*3.6;o.position.set(12+u*26+sin(a)*(6+u*22),spot.y+7+u*112,-38-cos(a)*(6+u*18));o.rotation.set(a*.7,a,u*2.2);const s=5*(1-u*.66);o.scale.set(s,s*.66,s)});rise.visible=false
 const base=[];{const m=new T.Matrix4();for(let j=0;j<N;j++){rise.getMatrixAt(j,m);base.push(m.clone())}}
 const m4=new T.Matrix4(),turn=new T.Matrix4()
 function wave(dt,i){
  const speed=i.run?8.2:5.2,len=max(1,hypot(i.side,i.fwd)),q=at(c,r,p),yaw=i.yaw+Math.PI*0
  const dx=(i.side*cos(yaw)-i.fwd*sin(yaw))/len,dz=(-i.fwd*cos(yaw)-i.side*sin(yaw))/len,ds=speed*dt/(PITCH*q.s)
  const nc=c+dx*ds,nr=r-dz*ds;if(solid(nc,r)&&abs(nc)<16.6)c=nc;if(solid(c,nr))r=nr
  const kc=Math.round(c),kr=Math.round(r),id=kc*100+kr;if(id!==last){last=id;press(kc,kr)}
  at(c,r,p);stand(p,EYE+.5*p.s);room.localToWorld(want)
  if(wait<1)wait=min(1,wait+dt*1.6);eye.lerp(want,1-exp(-dt*(4+wait*14)));lean(p.a)
  stand(p,.95*p.s);hand.copy(want);room.localToWorld(hand)
  if(r<21.6)return null
  if(i.jump&&p.a>.5){mode='fall';fall=0;from.copy(eye);fromQ.copy(frame);land.set(max(-13,min(13,p.x*.8)),0,-9);land.y=at(land.x/PITCH,(6.4-land.z)/PITCH,{}).y+.5+EYE;room.localToWorld(land)}
  return {eye,frame,hand}
 }
 // Letting go is always allowed. The air holds you.
 function drop(dt){fall=min(1,fall+dt/3.6);const e=fall*fall*(3-2*fall);eye.lerpVectors(from,land,e);eye.y+=sin(e*Math.PI)*3.2;frame.slerpQuaternions(fromQ,flat,min(1,e*1.15));hand.copy(eye);hand.y-=2;return fall>=1?null:{eye,frame,hand}}
 const move=(dt,i)=>{const o=mode==='fall'?drop(dt):wave(dt,i);if(!o)mode=null;return o}
 const open=()=>{wokeAt=now;wake();touch(toWorld(spot));button.material=orient;[0,2,4,7,9,11].forEach((k,j)=>sound.note(SCALE[k],j*.34,.2,7))}
 return {
  tick(t,dt,me){now=t
   if(dt!==null&&me.here&&!mode&&me.z<-29&&me.z>-34&&abs(me.x)<21){mode='wave';c=me.x/PITCH;r=(6.4-me.z)/PITCH;eye.copy(player);last=-1;wait=0;carry({move})}
   if(me.here&&!mode&&me.z<7){const kc=Math.round(me.x/PITCH),kr=Math.round((6.4-me.z)/PITCH),id=kc*100+kr;if(id!==last&&kr>=0&&kr<25&&abs(kc)<10){last=id;press(kc,kr,.7)}}
   // The pearl key answers a foot, not a button.
   if(mode==='wave'&&!awake[0]&&hypot(c-CREST.c,r-CREST.r)<.95)open()
   if(!me.here)mode=null
   const w=awake[0]?(dt===null?99:t-wokeAt):-1;mat.uniforms.woke.value=w;top.position.copy(spot).addScaledVector(up,(1.05-.34*min(1,max(0,w)*2.5)+(w<0?.07*sin(t*1.6):0))*goal.s)
   rise.visible=w>2;if(rise.visible){const g=min(1,(w-2)/9);for(let j=0;j<N;j++){const q=max(0,min(1,g*2.2-j/N*1.2));m4.copy(base[j]);m4.elements[13]=spot.y+(m4.elements[13]-spot.y)*q+.5*sin(t*.4+j*.6);turn.makeRotationY(t*.05+j);m4.multiply(turn);const s=q*q*(3-2*q);for(let e=0;e<12;e++)if(e%4<3)m4.elements[e]*=s;rise.setMatrixAt(j,m4)}rise.instanceMatrix.needsUpdate=true}
  },
  where:()=>[c,r],
  reset(){mode=null;wokeAt=-1;button.material=coral;for(const m of meshes){const b=m.geometry.attributes.born;b.array.fill(-99);b.needsUpdate=true}}
 }
}
