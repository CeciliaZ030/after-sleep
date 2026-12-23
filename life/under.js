import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {paint,orient,nacre,porcelain,chrome,coral,silk,lace,surface} from '../matter.js'
import {pearl,band} from '../places.js'

const {sin,cos,PI,hypot}=Math
export function buildUnder({rooms,terrain,player,change}){
 const under={value:0,scene:null,fromPool:false,
  dive(pool=false){
   if(!under.scene)under.scene=world(rooms,terrain)
   under.fromPool=pool;under.value=1;change(true)
  },
  reset(){under.value=0;under.fromPool=false},
  prompt(x,z){return hypot(player.x,player.z)<12||hypot(x,z+9)<15?rise:null},
  enter:{verb:'Dive',act:()=>under.dive()}
 }
 const rise={verb:'Surface',act:()=>change(false)}
 return under
}

function world(rooms,terrain){
 const scene=new T.Scene()
 const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
 const lost=rooms.map(r=>{
  const p=new T.Group();scene.add(p);p.quaternion.copy(r.quaternion);p.position.copy(r.position);p.translateZ(-10);return p
 })
 const block=(p,w,h,d,x,y,z,m=porcelain)=>mesh(p,new RoundedBoxGeometry(w,h,d,4,.45),m,x,y,z)
 // One key, broken free of its stem.
 const key=block(lost[0],13,8,13,0,1,0,nacre);key.rotation.set(.42,-.34,.19)
 const points=key.geometry.attributes.position
 for(let j=0;j<points.count;j++){
  const y=points.getY(j),x=points.getX(j),z=points.getZ(j),k=.93-.028*y
  points.setXYZ(j,k*x,y-Math.max(0,y)*.28*(1-(x/6.5)**2),k*z)
 }
 key.geometry.computeVertexNormals()
 silk(lost[1],surface((u,v)=>[(u-.5)*23,12*Math.sin(PI*u)**3-1+v*2,(v-.5)*16],72,40),{alpha:.94,warm:.8})
 const arc=mesh(lost[2],new T.TorusGeometry(11,1.3,36,128,PI*.88),nacre,-1,1,0);arc.rotation.set(.32,.43,-.34)
 for(let j=0;j<7;j++){
  const a=j*2*PI/7,o=pearl(lost[3],3*cos(a),2,3*sin(a),1,j%2?nacre:orient)
  o.scale.set(2.4,8,2);o.rotation.set(0,PI/2-a,.29,'YXZ')
 }
 const needle=lost[4];needle.rotateZ(.23)
 mesh(needle,band(3,.68,.82,96),chrome,7,1).rotation.x=PI/2
 mesh(needle,new T.CylinderGeometry(.52,.06,21,32),chrome,-6,1).rotation.z=-PI/2
 // The old pin has fallen into the sand.
 const pin=lost[5];pin.rotateZ(-.42)
 pearl(pin,0,9,0,4.7,orient)
 mesh(pin,new T.CylinderGeometry(.38,.23,13,32),chrome,0,1)
 lace(lost[6],surface((u,v)=>[(u-.5)*26,9+2.6*cos(u*PI*3)-v*11,(v-.5)*7+3*sin(u*PI*3)],90,40),
  {cells:[5,2],density:2.4,tone:'ORBITAL',move:'p.z+=.38*sin(s.x*9.+t*.42)*s.y;' })
 const door=lost[7];door.rotateZ(-.16)
 block(door,8,16,.68,0,5,0,nacre);pearl(door,2.9,4,.52,.52,coral)
 const centres=lost.map(p=>new T.Vector2(p.position.x,p.position.z))
 const floor=paint(`uniform vec2 centres[8];void main(){
  vec3 n=normalize(N);float l=dot(n,normalize(vec3(.6,1.,.32)));
  float f=noise(vec3(W.xz*.19,t*.1)),g=noise(vec3(W.xz*.047,1.));
  float d=100.;for(int i=0;i<8;i++)d=min(d,distance(W.xz,centres[i]));
  vec3 c=mix(ORBITAL*.6+CYAN*.6,CREAM*.8+PEARL*.12,smoothstep(.42,1.12,l+.5*g-.12));
  c=mix(c,CORAL*.45+BLUSH*.6,.42*smoothstep(.45,.75,g));c*=.68+.46*f+.26*exp(-sq((f-.52)*13.));
  c*=1.-.56*exp(-sq(d*.12));c+=CREAM*exp(-sq(length(W.xz)*.11));
  // Distance is water here. It turns blue, never pale.
  float far=length(W-cameraPosition);c=mix(c,ORBITAL*.5+CYAN*.75,.86*(1.-exp(-far*.017)));
  gl_FragColor=vec4(c,1.);}`,{uniforms:{centres:{value:centres}}})
 // The dunes use every other sample from the same coast.
 const sand=new T.BufferGeometry(),indices=[],n=terrain.parameters.widthSegments+1
 sand.setAttribute('position',terrain.attributes.position);sand.setAttribute('normal',terrain.attributes.normal)
 for(let z=0;z<n-2;z+=2)for(let x=0;x<n-2;x+=2){
  const k=x+n*z;indices.push(k,k+2*n,k+2,k+2*n,k+2*n+2,k+2)
 }
 sand.setIndex(indices);mesh(scene,sand,floor).scale.y=.46
 mesh(scene,new T.PlaneGeometry(1200,1200),floor,0,-3.24).rotation.x=-PI/2
 const sky=mesh(scene,new T.SphereGeometry(640,48,32),paint(`void main(){
  vec3 d=normalize(W-cameraPosition);
  vec2 p=cameraPosition.xz+d.xz*(53.-cameraPosition.y)/max(.04,d.y);
  vec3 q=vec3(p*.067,t*.095);
  float a=noise(q),b=noise(q*1.8+a),c=noise(q*.47+b*.35);
  float ripples=noise(vec3(q.x*4.,q.y*2.,q.z*1.2)+b*2.);
  b+=.19*(ripples-.5);
  float caustic=exp(-sq((b-.5)*7.));
  vec3 sea=mix(ORBITAL*.72+CYAN*.2,CYAN*.7+FOAM*.42,smoothstep(.2,1.,c+.25*a));
  sea+=CYAN*caustic*.72+PEARL*.22*smoothstep(.5,.8,b);
  // Looking up through the water, the ring and the keyboard are still there.
  vec2 drift=p+5.*(b-.5)+2.*(ripples-.5);
  vec2 ring=drift-vec2(126.,0.);
  vec2 keys=drift+vec2(0.,126.);
  vec2 cell=abs(fract(keys/5.)-.5);
  sea+=FOAM*.45*smoothstep(.53,.32,max(cell.x,cell.y))*smoothstep(27.,15.,abs(keys.x))*smoothstep(39.,12.,abs(keys.y));
  vec2 throat=drift-vec2(-89.,89.);
  sea+=PEARL*.41*exp(-sq((length(throat*vec2(.8,1.))-14.)*.34));
  sea+=IVORY*.63*exp(-sq((length(ring)-27.)*.29));
  vec3 horizon=mix(ORBITAL*.5+CYAN*.75,here(d,2.),.05);
  gl_FragColor=vec4(mix(horizon,sea,smoothstep(.035,.38,d.y)),1.);}`,{side:T.BackSide,depthWrite:false}))
 sky.renderOrder=-10
 mesh(scene,new T.CylinderGeometry(11,4,56,48,1,true),paint(`void main(){
  float a=abs(dot(normalize(N),normalize(W-cameraPosition)));
  gl_FragColor=vec4(mix(CREAM,MILK,a)*1.6,pow(a,3.)*smoothstep(54.,27.,W.y)*(.63+.18*sin(W.y*.36-t*.72)));}`,{side:T.BackSide,transparent:true,depthWrite:false}),0,25)
 const g=new T.BufferGeometry(),pts=[]
 for(let j=0;j<850;j++)pts.push(80*sin(j*734.3),j%32,80*cos(j*57.17))
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const dust=new T.Points(g,paint(`varying float fade;void main(){gl_FragColor=vec4(PEARL*1.7,fade*exp(-sq(length(gl_PointCoord-.5)*5.)));}`,
 {transparent:true,depthWrite:false,vert:`uniform float t;uniform vec2 view;varying float fade;
 void main(){vec3 p=position;p.y=mod(p.y+t*.46,32.)-5.;p.x+=sin(t*.28+p.z);
 p.xz+=80.*floor((cameraPosition.xz-p.xz)/80.+.5);
 vec4 v=viewMatrix*vec4(p,1.);fade=smoothstep(39.,8.,length(v.xyz))*smoothstep(27.,18.,p.y);
 gl_Position=projectionMatrix*v;gl_PointSize=clamp(view.y*.18/max(1.,-v.z),2.,18.);}`}))
 dust.frustumCulled=false;scene.add(dust)
 return scene
}
