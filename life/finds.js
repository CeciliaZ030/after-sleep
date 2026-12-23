import * as T from 'three'
import {orient,chrome,coral,surface,pearlMaterial} from '../matter.js'

// A pair of valves, a key with a pearl bow, a pearl still caught in its knot.
export default function finds({scene,player,xyz,height,note}){
 const {sin,cos,PI}=Math
 const tones=[523.25,783.99,659.25]
 const sites=[
  [0,24.1,10.79,0,.24],[1,-19,11,1,-.34],[2,31,15,2,.8],
  [3,-24.1,10.79,1,.65],[4,-30,14,0,-.55],[5,18,11,2,-1],
  [6,24.1,10.79,1,.19],[7,-24.1,10.79,0,-.3],
  [0,-15,34.9,2,1.7],[2,12,33.9,0,2.4],[5,12,40.2,1,1.6],[7,-15,31.8,2,1]
 ]
 function batch(g,m){
  const mesh=new T.InstancedMesh(g,m,48);mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);return mesh
 }
 const bead=batch(new T.SphereGeometry(1,24,16),orient)
 const loop=batch(new T.TorusGeometry(1,.12,8,36),chrome)
 const ribbon=batch(new T.TorusGeometry(1,.036,6,40),coral)
 const stem=batch(new T.CylinderGeometry(.036,.036,.48,16),chrome)
 const tooth=batch(new T.BoxGeometry(),chrome)
 const shell=pearlMaterial()
 shell.side=T.DoubleSide
 shell.fragmentShader=shell.fragmentShader.replace('n=normalize(N)','n=normalize(N)*(gl_FrontFacing?1.:-1.)')
 const valve=batch(surface((u,v)=>{
  const a=(u-.5)*2.65,b=.5+.5*cos(u*PI*24),r=v*(.54+.02*b)
  return [r*sin(a)*.84,(.13+.024*b)*sin(PI*v)*(1-.42*a*a),r*cos(a)]
 },72,14),shell)
 const batches=[bead,loop,ribbon,stem,tooth,valve]
 const pieces=sites.map(([i,x,z,type,a])=>{
  const [u,v]=xyz(i,x,z),root=new T.Group(),moving=new T.Group(),parts=[]
  root.position.set(u,height(u,v),v)
  root.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(height(u-.5,v)-height(u+.5,v),1,height(u,v-.5)-height(u,v+.5)).normalize())
  root.rotateY(a-i*PI/4);root.add(moving)
  function put(mesh,x,y,z,s,rx=0,rz=0,parent=moving){
   const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,0,rz)
   if(Array.isArray(s))o.scale.set(...s);else o.scale.setScalar(s)
   parent.add(o);parts.push({mesh,o})
  }
  if(type===0){
   moving.position.set(0,.125,-.23)
   put(valve,0,0,0,1);put(valve,0,.125,-.23,[1,-.8,1],0,0,root)
   put(bead,0,.15,.09,.121,0,0,root)
  }else if(type===1){
   moving.position.y=.045
   put(loop,-.24,0,0,.15,PI/2);put(bead,-.24,0,0,.072)
   for(let j=0;j<6;j++)put(loop,-.24+.099*cos(j*PI/3),0,.099*sin(j*PI/3),.043,PI/2)
   put(stem,.14,0,0,1,0,PI/2)
   for(const x of [.23,.34])put(tooth,x,0,.06,[.058,.054,x>.3?.19:.14])
   for(const x of [-.085,-.04,.18])put(bead,x,0,0,.045)
  }else{
   moving.position.y=.096
   put(bead,0,0,0,.245)
   put(ribbon,0,0,0,.247,.51)
   for(const s of [-1,1])put(ribbon,.24,.055,s*.063,[.104,.056,.09],PI/2,.67*s)
   put(bead,.24,.052,0,.044)
  }
  return {root,moving,parts,type,start:-1}
 })
 function tick(t,dt){
  for(const b of batches)b.count=0
  for(const p of pieces){
   const d=p.root.position.distanceTo(player)
   if(d>22)continue
   if(p.start===-1&&d<3.18&&dt!==null){p.start=t;note(tones[p.type],0,.085,3.8)}
   const u=p.start===-1?0:dt===null?1:Math.min(1,Math.max(0,(t-p.start)/2.8))
   const a=1-(1-u)**3
   if(p.type===0)p.moving.rotation.x=-.19-1.08*a
   if(p.type===1){p.moving.rotation.y=.34*a;p.moving.position.y=.045+.16*sin(a*PI)}
   if(p.type===2){p.moving.position.x=.19*a;p.moving.rotation.z=-.8*a}
   p.root.updateMatrixWorld()
   for(const {mesh,o} of p.parts)mesh.setMatrixAt(mesh.count++,o.matrixWorld)
  }
  for(const b of batches){b.visible=b.count>0;if(b.visible)b.instanceMatrix.needsUpdate=true}
 }
 return {tick,reset(){for(const p of pieces)p.start=-1}}
}
