import * as T from 'three'
import {makeEye} from './eye.js'
import {ss} from '../places.js'
const {sin,abs,min,max,sqrt}=Math
export default function waiting({room,far,parts:{iris,lid,light,path,deck},player,carry,wake,awake,touch,sound}){
 const lashes=makeEye(room,iris,lid,path,deck)
 const eye=new T.Vector3(),frame=new T.Quaternion(),axis=eye.clone(),body={eye,frame}
 let rest=0,rising=false,lying=false,dawn=0,base=0,lift=0,now=0
 function ground(x,z){
  const q=1-((x-3.3)**2+(z+43)**2)/100
  return q>0?lid.position.y+7.4*sqrt(q):null
 }
 const bed={move(dt,i){
  if(!lying)return null
  if(i.fwd||i.side||i.jump)rising=true
  rest=max(0,min(1,rest+dt*(rising?-.56:.34)))
  const u=ss(0,1,rest)
  eye.y=base+u*(-1.8+.085*sin(now*.83)+3.2*ss(1.9,9,lift))
  frame.setFromAxisAngle(axis,.76*u)
  if(!rest){lying=false;return null}
  return body
 },jump(){rising=true}}
 const sleep=[{x:3,y:2,z:-29,r:4.7,verb:'Lie down',act(){
  rest=lift=0;rising=false;lying=true;eye.copy(player);base=eye.y
  axis.set(1,0,0).applyQuaternion(room.quaternion)
  touch(player);sound.note(220,0,.12,6);carry(bed)
  for(let j=0;j<7;j++)if(!awake[j])return
  wake()
 }}]
 sleep.push({...sleep[0],x:3.3,y:5,z:-40,r:5})
 return {
  ground,walkable:(x,z)=>abs(x-3.3)<5&&z>=-42&&z<-37,
  get dawn(){return ss(0,1,dawn)},
  prompts:()=>sleep,
  tick(t,dt,me){
   now=t
   if(lying&&player.distanceToSquared(eye)>.001)lying=false
   dawn=awake[7]?dt===null?1:min(1,dawn+dt/12):0
   const parent=awake[7]?far:room
   if(iris.parent!==parent)parent.add(iris)
   if(lying&&!rising)lift=min(9,lift+(dt??10))
   lashes.scale.y=1+.22*ss(0,1,dawn)+.045*ss(0,1,rest)
   iris.position.y=-2.25+30*ss(0,1,dawn)+(lying?3.2*ss(1.9,9,lift)*ss(0,1,rest):0)+.36*sin(t*.4)
   light.visible=me.here&&me.z<5&&me.z>-29&&abs(me.x)<8
   const centre=5*sin(max(0,(6-me.z)/2.34-12)*.12)
   const side=me.x>centre?1:-1
   light.position.set(centre+side*4.45+(me.x-centre)*.32,-1.96+.06*sin(t*2),me.z-.7)
  },
  reset(){lying=false;dawn=0;room.add(iris)}
 }
}
