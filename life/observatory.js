import * as T from 'three'
import {astrolabe} from './astrolabe.js'
import {ss} from '../places.js'
const {sin,cos,PI,abs,hypot,min}=Math
export default function observatory({room,far,parts:{dial,moon,sun,engraved,height},player,carry,wake,awake,touch,sound}){
 const rete=astrolabe(room,dial,height)
 const eclipse=new T.Group();eclipse.position.copy(dial.position);eclipse.quaternion.copy(dial.quaternion);far.add(eclipse)
 const eye=new T.Vector3(),start=eye.clone(),land=eye.clone(),hand=eye.clone()
 const axis=new T.Vector3(1,0,0).applyQuaternion(room.quaternion),frame=new T.Quaternion(),flat=frame.clone(),from=frame.clone()
 const body={eye,hand,frame}
 let riding=false,elapsed=0,fall=0,phase=1.2,cover=0,pause=0,approach=0,departure=0,radius=18.25
 function orbit(a,r=18.25){
  // The scale passes the eye. At conjunction the orbit bows out over the water.
  radius=r
  moon.position.set(r*sin(a),-r*cos(a)-3.89*cos(.29),3.1-3.89*sin(.29)+10*(1-r/18.25))
  engraved.uniforms.shadow.value=PI/2-a+.04*sin(a*3)
 }
 function leave(){
  if(fall)return
  fall=.001;start.copy(eye);from.copy(frame)
  departure=phase;approach=radius
 }
 const hold={verb:'Hold still',act(){
  wake();pause=6;touch(hand);sound.note(196,0,.2,9);sound.note(293.66,.35,.15,9)
 }}
 const ride={jump:leave,offer:()=>fall?null:!awake[2]&&abs(elapsed-13)<2?hold:elapsed>=41?off:null,
  move(dt,input){
   if(!riding)return null
   if(input.jump)leave()
   if(fall){
    fall+=dt
    const u=ss(0,3.8,fall)
    eye.lerpVectors(start,land,u);eye.y+=sin(u*PI)*2
    orbit(departure*(1-u),approach+(18.25-approach)*u)
    frame.slerpQuaternions(from,flat,u)
    if(u===1){phase=0;riding=false;return null}
   }else{
    if(pause>0)pause-=dt
    else elapsed=min(42,elapsed+dt)
    const a=PI*2*ss(1.6,42,elapsed)
    phase=Math.atan2(sin(a),cos(a))
    const rim=ss(2,7,abs(elapsed-13))
    orbit(a,18.25*rim)
    frame.setFromAxisAngle(axis,-.52*(1-rim))
    moon.getWorldPosition(eye);eye.y+=3.89
    const u=ss(0,1.6,elapsed)
    eye.lerp(start,1-u);eye.y+=.92*sin(PI*u)
    if(elapsed>=42&&(input.fwd||input.side))leave()
   }
   hand.copy(eye);hand.y-=2.24
   return body
  }}
 const off={verb:'Step off',act:leave}
 const board=[{x:0,y:.5,z:-18,r:6,verb:'Step on',act(){
  start.copy(player);eye.copy(player);land.copy(player);elapsed=fall=pause=phase=0;riding=true;frame.identity()
  touch(player);sound.note(392,0,.13,4);carry(ride)
 }}],none=[]
 return {
  prompts:()=>!riding&&abs(phase)<.07?board:none,
  tick(t,dt,me){
   rete.rotation.z=t*.013
   if(riding&&player.distanceToSquared(eye)>.001)riding=false
   if(!riding){
    const near=me.here&&hypot(me.x,me.z+18)<10
    if(dt===null)phase=near?0:1.2+t*.049
    else phase=near?phase*Math.exp(-dt*1.65):phase+dt*.049
    phase=Math.atan2(sin(phase),cos(phase));orbit(phase)
   }
   cover=awake[2]?dt===null?1:min(1,cover+dt/9):0
   sun.material.uniforms.cover.value=ss(0,1,cover)
   const parent=awake[2]?eclipse:dial
   if(sun.parent!==parent)parent.add(sun)
  },
  reset(){riding=false;phase=1.2;cover=0;dial.add(sun)}
 }
}
