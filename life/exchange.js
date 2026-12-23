import {loom} from './loom.js'
import * as T from 'three'
import {threads,strand} from '../matter.js'
const V=T.Vector3,{PI,hypot,min,max,abs}=Math
const ease=(a,b,t)=>T.MathUtils.smoothstep((t-a)/(b-a),0,1)

export default function exchange({room,far,parts:{eye,needle,grip,ends,palm,height},player,carry,wake,awake,touch,sound}){
 loom(room,needle,eye,palm,height)
 const rays=[],lines=[],count=48,anchor=room.localToWorld(eye.clone())
 // Each destination hangs from the same radius as this shore.
 for(let i=0;i<8;i++){
  if(i===4)continue
  const end=room.worldToLocal(room.position.clone().applyAxisAngle(new V(0,1,0),(4-i)*PI/4))
  end.y=38
  const sag=eye.distanceTo(end)*.046
  strand(lines,u=>[eye.x+(end.x-eye.x)*u,eye.y+(end.y-eye.y)*u+sag*(Math.cosh(2*u-1)-Math.cosh(1)),eye.z+(end.z-eye.z)*u],count,.094,{tone:1,phase:i*.17})
  rays.push({i,born:null})
 }
 const silk=threads(far,lines,{pulse:.059,live:true}),attrs=silk.geometry.attributes
 silk.visible=false
 const times=new Float32Array(rays.length)
 for(let j=0;j<lines.length;j++)attrs.q.setW(j,0)
 attrs.q.setUsage(T.DynamicDrawUsage)
 let last=-99
 function connect(t,dt){
  let visible=false,dirty=false
  for(let k=0;k<rays.length;k++){
   const ray=rays[k]
   if(!awake[4]||!awake[ray.i]){
    ray.born=null
    if(times[k]){times[k]=0;dirty=true;for(let j=0;j<count;j++)attrs.q.setW(k*count+j,0)}
    continue
   }
   if(dt===null)ray.born=t-10
   if(ray.born===null)ray.born=last=max(t,last+1.15)
   const f=ease(0,4,t-ray.born)
   visible ||= f>0
   if(times[k]===f)continue
   times[k]=f;dirty=true
   for(let j=0;j<count;j++)attrs.q.setW(k*count+j,ease(j-2,j+1,f*(count+2)-2)*.94)
  }
  if(dirty)attrs.q.needsUpdate=true
  silk.visible=visible
 }
 const start=grip.clone(),from=new V(),local=new V(),pos=new V(),hand=new V(),land=new V(),frame=new T.Quaternion(),Y=new V(0,1,0),X=new V(1,0,0),tilt=new T.Quaternion()
 const ride={eye:pos,hand,frame,slit:0}
 const coast=new T.CatmullRomCurve3([eye,new V(9,20,-38),new V(-6,30,-51),new V(-28,33,-33),new V(-27,22,-4),new V(-12,10,4),new V(-6,2.14,-4)])
 start.y+=.53
 let mode=0,elapsed=0,angle=0,pitch=0,release=0,duration=0,turn=0,dip=0,next=0
 function drift(){
  mode=2;release=0;from.copy(local)
  turn=angle>PI?angle-2*PI:angle;dip=pitch
  duration=max(3.2,abs(turn)*2.6,local.y*.17)
  land.set(max(-16,min(16,local.x)),0,max(-17,min(5,local.z)))
  room.localToWorld(land);land.y=height(land.x,land.z)+2.24;room.worldToLocal(land)
 }
 const path={release(){if(mode===1)drift()},move(dt,i){
  if(!mode)return null
  if(i.jump&&mode===1)drift()
  if(mode===2){
   release+=dt;const f=ease(0,duration,release)
   local.lerpVectors(from,land,f);angle=turn*(1-f);pitch=dip*(1-f);ride.slit*=1-ease(0,.6,release)
   if(f===1){mode=0;return null}
  }else{
   elapsed+=dt
   const u=elapsed/8
   if(u<1){
    local.lerpVectors(from,start,ease(0,2,elapsed)).lerp(eye,u*u*(1.55-.55*u))
   }else{
    if(!awake[4]){wake();touch(anchor);sound.note(392,0,.2,6);sound.note(587,.48,.12,6)}
    const v=min(1,(elapsed-8)/17)
    coast.getPoint(v*(.78+1.44*v-1.22*v*v),local)
   }
   ride.slit=ease(5.5,8,elapsed)*ease(9.35,8,elapsed)
   angle=2*PI*ease(8,24.5,elapsed)
   pitch=.22*ease(0,3,elapsed)-.73*ease(8,14,elapsed)+.51*ease(19,25,elapsed)
   if(elapsed>=25){mode=0;return null}
  }
  pos.copy(local);room.localToWorld(pos)
  hand.copy(pos);hand.y-=.53
  frame.setFromAxisAngle(Y,angle).multiply(tilt.setFromAxisAngle(X,-pitch))
  return ride
 }}
 const offer=[{x:grip.x,y:0,z:grip.z,r:2.9,verb:'Take hold',act(){
  ride.slit=elapsed=angle=pitch=0;mode=1;from.copy(player);room.worldToLocal(from);local.copy(from)
  sound.note(220,0,.17,4);carry(path)
 }}]
 return {
  prompts:()=>offer,
  tick(t,dt,me){
   if(dt===null||!me.here){mode=0;next=0;if(dt===null)last=t-10}
   palm.copy(player);palm.y-=.62
   const d=hypot(me.x-grip.x,me.z-grip.z)
   if(me.here&&!mode&&d<2.8&&t>next&&dt!==null){
    const j=max(0,min(79,Math.round(40+(me.x-grip.x)*30)))
    sound.note(36000/ends[j],0,.09*(1-d/2.8),3.7);next=t+.88
   }
   connect(t,dt)
  },
  reset(){mode=0;next=0;silk.visible=false;last=-99;for(const ray of rays)ray.born=null}
 }
}
