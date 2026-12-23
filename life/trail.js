// At night a person draws. Two strands follow the feet, coral where they are now, pearl where they were.
import * as T from 'three'
import {U} from '../sky.js'
import {threads} from '../matter.js'
const {sin,cos,hypot,min,max}=Math
export function trail({scene,player}){
 const N=260,S=2,step=.34,mesh=threads(scene,Array.from({length:N*S},(_,j)=>[0,-99,0,0,-99,0,.026,(j%N)/N,.9,0,0,1]),{pulse:.22,live:true}),g=mesh.geometry.attributes
 for(const k of ['a','b','q'])g[k].setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false
 const last=new T.Vector3(),tip=Array.from({length:S},()=>[0,0,0]),born=new Float32Array(N).fill(-1e3);let head=0,walked=0,fresh=true
 return {reset(){fresh=true;born.fill(-1e3)},
  // floor is where the feet are. on is false while carried or in the air.
  tick(t,dt,floor,on){
   const n=U.night.value;mesh.visible=n>.02;if(!mesh.visible||!on||dt===null){fresh=true;if(!mesh.visible||dt===null)return}
   const x=player.x-last.x,z=player.z-last.z,d=hypot(x,z)
   if(on&&(fresh||d>4)){last.copy(player);for(const p of tip)p.splice(0,3,player.x,floor+.12,player.z);fresh=false}
   else if(on&&d>step){
    walked+=d;for(let s=0;s<S;s++){
     const w=(s?-1:1)*.17*sin(walked*1.15),q=[player.x-z/d*w,floor+.13+.07*cos(walked*1.15)*(s?-1:1),player.z+x/d*w],j=head+s*N
     g.a.setXYZ(j,...tip[s]);g.b.setXYZ(j,...q);tip[s]=q}
    born[head]=t;head=(head+1)%N;last.copy(player);g.a.needsUpdate=g.b.needsUpdate=true
   }
   for(let j=0;j<N;j++){const age=t-born[j],k=min(1,age/5),a=age>80?0:n*(1-k*.45)*(1-max(0,age-50)/30);for(let s=0;s<S;s++){g.q.setZ(j+s*N,k<.25?2:.3+k*.6);g.q.setW(j+s*N,a)}}
   g.q.needsUpdate=true
  }}
}
