import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {paint,orient,porcelain,chrome,coral,silk,lace,surface,threads,strand,LACE} from '../matter.js'
import {ENGRAVE} from '../engrave.js'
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
 const relic=paint(ENGRAVE+`void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-W);
  float edge=pow(1.-clamp(abs(dot(v,n)),0.,1.),3.),k=.5+.5*dot(n,normalize(vec3(.4,.8,.2)));
  vec3 c=mix(light(n),FOAM,.36)+CREAM*.31*edge;
  c=mix(c,shine(mix(CYAN*.26,PEARL*.67,k*k)+IVORY*.64*edge),night);
  float rim=guilloche(P.xy/3.5,16.,.03*t);
  c=mix(c,ORBITAL,rim*.56)+shine(CREAM)*rim*night*.31;
  gl_FragColor=vec4(air(c,W),1.);
 }`)
 const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
 const lost=rooms.map(r=>{
  const p=new T.Group();scene.add(p);p.quaternion.copy(r.quaternion);p.position.copy(r.position);p.translateZ(-10);return p
 })
 const block=(p,w,h,d,x,y,z,m=porcelain)=>mesh(p,new RoundedBoxGeometry(w,h,d,4,.45),m,x,y,z)
 // One key, broken free of its stem.
 const key=block(lost[0],13,8,13,0,1,0,relic);key.rotation.set(.42,-.34,.19)
 const points=key.geometry.attributes.position
 for(let j=0;j<points.count;j++){
  const y=points.getY(j),x=points.getX(j),z=points.getZ(j),k=.93-.028*y
  points.setXYZ(j,k*x,y-Math.max(0,y)*.28*(1-(x/6.5)**2),k*z)
 }
 key.geometry.computeVertexNormals()
 const page=silk(lost[1],surface((u,v)=>[(u-.5)*23,12*Math.sin(PI*u)**3-1+v*2,(v-.5)*16],72,40),{alpha:.94,warm:.8})
 // A page from the Archive still has its woven margin.
 const paper=page.material
 paper.fragmentShader=ENGRAVE+paper.fragmentShader.replace('gl_FragColor=vec4(air(c,W)',`
  float edge=min(s.y,1.-s.y),scallop=.059+.032*cos(94.24778*s.x);
  float picot=max(hair(edge-scallop,.6),hair(edge-scallop-.014,.26));
  float vein=isolines(edge+.07*sin(8.*s.x+4.*s.y),.015,7.,.04)*smoothstep(.38,.09,edge);
  c=mix(c,shine(mix(ORBITAL*.36,FOAM*.45,fold)+CYAN*.15),night*.84);
  c+=shine(CREAM)*(.64*picot+.12*vein);a+=.44*picot+.1*vein;
  gl_FragColor=vec4(air(c,W)`)
 const arc=mesh(lost[2],new T.TorusGeometry(11,1.3,36,128,PI*.88),relic,-1,1,0);arc.rotation.set(.32,.43,-.34)
 for(let j=0;j<7;j++){
  const a=j*2*PI/7,o=pearl(lost[3],3*cos(a),2,3*sin(a),1,j%2?relic:orient)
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
  {cells:[5,2],density:2.4,tone:'mix(CYAN*.58,FOAM,night)',move:'p.z+=.38*sin(s.x*9.+t*.42)*s.y;' })
 const door=lost[7];door.rotateZ(-.16)
 block(door,8,16,.68,0,5,0,relic);pearl(door,2.9,4,.52,.52,coral)
 const centres=lost.map(p=>new T.Vector2(p.position.x,p.position.z))
 // The opposite hour already runs here. The water has its own extinction colour.
 const depth=`vec3 deep(){return COBALT*.46+ORBITAL*.085;}`
 const floor=paint(depth+ENGRAVE+`uniform vec2 centres[8];void main(){
  vec3 n=normalize(N);float l=dot(n,normalize(vec3(.6,1.,.32)));
  float f=noise(vec3(W.xz*.19,t*.1)),g=noise(vec3(W.xz*.047,1.));
  float d=100.;for(int i=0;i<8;i++)d=min(d,distance(W.xz,centres[i]));
  vec3 c=mix(ORBITAL*.6+CYAN*.6,CREAM*.8+PEARL*.12,smoothstep(.42,1.12,l+.5*g-.12));
  c=mix(c,CORAL*.45+BLUSH*.6,.42*smoothstep(.45,.75,g));c*=.68+.46*f+.26*exp(-sq((f-.52)*13.));
  c*=1.-.56*exp(-sq(d*.12));c+=CREAM*exp(-sq(length(W.xz)*.11));
  // Distance is water here. It turns blue, never pale.
  float far=length(W-cameraPosition);c=mix(c,ORBITAL*.5+CYAN*.75,.86*(1.-exp(-far*.017)));
  float ridge=W.y*1.1+g*1.6+.24*f;
  float comb=isolines(ridge,.047,9.,.06)*smoothstep(70.,4.,far);
  float caustic=exp(-sq((f-.52)*14.));
  vec3 dark=deep()*(.34+.84*l)+CYAN*(.022+.102*caustic)*g;
  dark+=mix(CYAN,FOAM,.39)*(.16*exp(-sq(d*.105))+.085*comb*(.3+caustic));
  // Moving patches of light collect at the crests.
  float wake=pow(.5+.5*cos(ridge*7.-t*.56),5.)*smoothstep(.42,.76,g);
  dark+=CYAN*(.19*comb+.044)*wake;
  c*=1.-.16*comb;
  gl_FragColor=vec4(mix(c,mix(dark,deep(),1.-exp(-far*.023)),night),1.);}`,{uniforms:{centres:{value:centres}}})
 // The dunes use every other sample from the same coast.
 const sand=new T.BufferGeometry(),indices=[],n=terrain.parameters.widthSegments+1
 sand.setAttribute('position',terrain.attributes.position);sand.setAttribute('normal',terrain.attributes.normal)
 for(let z=0;z<n-2;z+=2)for(let x=0;x<n-2;x+=2){
  const k=x+n*z;indices.push(k,k+2*n,k+2,k+2*n,k+2*n+2,k+2)
 }
 sand.setIndex(indices);mesh(scene,sand,floor).scale.y=.46
 mesh(scene,new T.PlaneGeometry(1200,1200),floor,0,-3.24).rotation.x=-PI/2
 const sky=mesh(scene,new T.SphereGeometry(640,48,32),paint(depth+`void main(){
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
  vec3 ray=normalize(d+vec3(b-.5,0.,ripples-.5)*.032);
  vec3 ceiling=deep()*.54+ORBITAL*(.11+.45*c*c)+CYAN*caustic*.062;
  ceiling+=cosmos(ray,t)*.92+IVORY*glint(ray,t)+river(ray)*.73;
  sea=mix(sea,ceiling,night);horizon=mix(horizon,deep(),night);
  gl_FragColor=vec4(mix(horizon,sea,smoothstep(.035,.38,d.y)),1.);}`,{side:T.BackSide,depthWrite:false}))
 sky.renderOrder=-10
 mesh(scene,new T.CylinderGeometry(11,4,56,48,1,true),paint(`void main(){
  float a=abs(dot(normalize(N),normalize(W-cameraPosition)));
  gl_FragColor=vec4(mix(CREAM,MILK,a)*1.6,pow(a,3.)*smoothstep(54.,27.,W.y)*(.63+.18*sin(W.y*.36-t*.72)));}`,{side:T.BackSide,transparent:true,depthWrite:false}),0,25)
 const g=new T.BufferGeometry(),pts=[]
 for(let j=0;j<850;j++)pts.push(80*sin(j*734.3),j%32,80*cos(j*57.17))
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const dust=new T.Points(g,paint(`varying float fade;void main(){gl_FragColor=vec4(mix(PEARL,FOAM,night)*1.7,fade*exp(-sq(length(gl_PointCoord-.5)*5.)));}`,
 {transparent:true,depthWrite:false,vert:`uniform float t;uniform vec2 view;varying float fade;
 void main(){vec3 p=position;p.y=mod(p.y+t*.46,32.)-5.;p.x+=sin(t*.28+p.z);
 p.xz+=80.*floor((cameraPosition.xz-p.xz)/80.+.5);
 vec4 v=viewMatrix*vec4(p,1.);fade=smoothstep(39.,8.,length(v.xyz))*smoothstep(27.,18.,p.y);
 gl_Position=projectionMatrix*v;gl_PointSize=clamp(view.y*.18/max(1.,-v.z),2.,18.);}`}))
 dust.frustumCulled=false;scene.add(dust)
 reef(scene,terrain,centres)
 return scene
}

// A colony at each lost object and a second population out in the open water.
// Anchor roots to the same alternate terrain samples used by the seabed.
function reef(scene,terrain,centres){
 const {width,widthSegments:n}=terrain.parameters,ground=terrain.attributes.position
 const tau=PI*2,branches=[],arms=[],shells=[],bells=[],tails=[]
 const plant=(x,z,j)=>{
  const at=v=>2*Math.round((v/width+.5)*n/2)
  const k=at(x)+at(z)*(n+1)
  x=ground.getX(k);z=ground.getZ(k)
  const y=.46*ground.getY(k)-.13,angle=j*4.32,size=1.55+.67*sin(j*13.9)
  // Red sea fans. Daughter stems fork from the same bend and join at the tips.
  const point=(u,v)=>[x+size*(u*cos(angle)+.14*sin(v*2)),y+v*size,z+size*(u*sin(angle)+.14*cos(3*u))]
  const tips=[]
  function fork(u,v,a,l,rank){
   const b=a+.26*sin(5*u+v+j)
   const curve=t=>point(u+l*t*sin(a+(b-a)*t),v+l*t*cos(a+(b-a)*t))
   strand(branches,curve,4,.015+.013*rank,{tone:j%3===0?.73:2,alpha:.84})
   u+=l*sin(b);v+=l*cos(b)
   if(!rank){tips.push(curve(1));return}
   for(const h of [-1,1])fork(u,v,b*.75+h*(.37+.08*cos(v*3)),l*.79,rank-1)
  }
  fork(0,0,.2*sin(j),.83,5)
  for(let i=1;i<tips.length;i++){
   const p=tips[i-1],q=tips[i]
   if(hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<size*.46)
    strand(branches,t=>p.map((v,k)=>v+(q[k]-v)*t-(k===1?.06*sin(PI*t):0)),4,.016,{tone:.89})
  }
  for(let i=0;i<19;i++){
   const a=i*2.4,r=.24+.69*i/19
   strand(arms,t=>{
    const d=size*r*(.1+.63*t*t),s=a+.54*sin(t*4+a)
    return [x+1.6+d*cos(s),y+size*(1.2-.44*r)*t+.12*t*sin(a+t*7),z+d*sin(s)]
   },10,.035,{tone:i%4?.81:2,phase:i*.31})
  }
  for(let h of [-1,1])shells.push([x-.84+h*.75,y+.14,z+1.16,.52+.24*cos(j*5+h),angle+h])
 }
 function jelly(x,y,z,r){
  bells.push([x,y,z,r,0])
  for(let i=0;i<16;i++){
   const a=tau*i/16,l=1.15+1.44*sin(i*7.32)**2
   strand(tails,u=>{
    const q=a+u*.88,s=r*(.95+.09*cos(a*8)-.47*u+.11*sin(u*8+a))
    return [x+cos(q)*s+r*.44*u*sin(6*u),y+r*(.065-l*u),z+sin(q)*s+r*.21*u*sin(a+4*u)]
   },19,i%4?.021:.045,{tone:i%5?.84:2,alpha:u=>1-u*u,phase:i/16})
  }
 }
 centres.forEach(({x,y:z},j)=>{
  const a=j*PI/4,local=(u,v)=>[x+u*cos(a)+v*sin(a),z+u*sin(a)-v*cos(a)]
  for(let i=0;i<3;i++)plant(...local(i===0?-8:i===1?10:17,-12+6*i+2*sin(j)),j*3+i)
  // A larger solitary bell beyond the edge of each reef.
  const [aX,aZ]=local(-11+9*sin(j*4),25+4*cos(j*2))
  jelly(aX,10+4*cos(j*4.6),aZ,5.4+1.6*sin(j*7.7))
  for(let i=0;i<2;i++){
   const [u,v]=local((i?17:-15)+2.4*sin(j*3.1+i),i?1:-5+3*cos(j))
   jelly(u,7+2*i+2*sin(j),v,2.4+1.1*cos(j+i*2))
  }
 })
 for(let j=0;j<20;j++){
  const a=2.4*j,r=16+3.7*j,x=r*cos(a),z=r*sin(a)
  plant(x,z,24+j);jelly(x-7,5+5*sin(j)**2,z+6,1.3+2.45*cos(j*3.7)**2)
 }
 // The water absorbs fine threads well before the silhouette disappears.
 for(const strands of [
  threads(scene,branches),
  threads(scene,arms,{pulse:.11,sway:[.12,1.6,.64,0]}),
  threads(scene,tails,{pulse:.073,sway:[.36,.74,.52,0]})
 ]){
  const m=strands.material
  m.uniforms.haze={value:.021}
  // A warm pearl core keeps the translucent coral clear against cobalt water.
  m.fragmentShader=m.fragmentShader.replace('c=CORAL*1.35','c=mix(CORAL,CREAM,.23)*1.35')
 }
 function instances(list,geometry,material){
  const o=new T.InstancedMesh(geometry,material,list.length),a=new T.Object3D()
  list.forEach(([x,y,z,r,turn],j)=>{
   a.position.set(x,y,z);a.scale.setScalar(r);a.rotation.y=turn;a.updateMatrix();o.setMatrixAt(j,a.matrix)
  })
  scene.add(o)
 }
 // Fluted valves. The concentric growth rings cross raised radial ribs.
 instances(shells,surface((u,v)=>{
  const a=(u-.5)*2.34,r=v*(1+.045*cos(a*32))
  return [r*sin(a),.34*sin(v*PI*.88)+.06*v*cos(a*32),r*cos(a)]
 },26,5),paint(ENGRAVE+`void main(){
  float a=atan(P.x,P.z),r=length(P.xz);
  float flute=.5+.5*cos(a*32.),groove=isolines(r-.025*flute,.046,5.,.04);
  vec3 c=mix(APRICOT,FOAM,flute)*(.64+.27*P.y);
  c=mix(c,ORBITAL,groove*.4);c+=shine(CREAM)*night*(.1+.23*groove);
  gl_FragColor=vec4(air(c,W),1.);}`,{side:T.DoubleSide}))
 // Bell and filaments move in the same current as the threads in matter.js.
 instances(bells,surface((u,v)=>{
  const a=tau*u,b=PI*.5*v,r=(.95+.09*cos(8*a))*cos(b)+.12*sin(2*b)
  return [r*cos(a),.74*sin(b)+.065*cos(16*a)*(1-v),r*sin(a)]
 },48,10),paint(LACE+ENGRAVE+`varying vec2 s;void main(){
  vec2 p=s*vec2(16.,4.);float w=length(fwidth(p));
  float thread=rosette(fract(p)-.5,6.).x*(1.-smoothstep(.06,.22,w));
  float rib=hair(sin(s.x*25.13274),.38),hem=hair(s.y-.06,.7);
  float rim=max(max(rib,hem),thread*.86);
  float heart=pow(s.y,3.),pulse=.5+.5*sin(t*.71+W.y*.87);
  vec3 c=mix(mix(ORBITAL,CYAN,night),FOAM,rim)+mix(BLUSH,CREAM,pulse)*heart;
  c=mix(c,shine(c)*(.35+.41*rim+.31*pulse),night);
  gl_FragColor=vec4(air(c,W),(.31-.16*night+.6*rim+.23*heart)*exp(-sq(distance(cameraPosition,W)*.013)));
 }`,{side:T.DoubleSide,transparent:true,depthWrite:false,vert:`
 varying vec2 s;varying vec3 W,N,P;uniform float t;
 void main(){
  s=uv;P=position;N=normal;
  P.xz*=1.+.11*sin(t*.71+instanceMatrix[3].y*.87)*sin(s.y*3.14159);
  vec3 a=(instanceMatrix*vec4(P,1.)).xyz;
  W=a+.36*vec3(sin(a.y*.74+t*.52),cos(a.x*.74+t*.416),sin(a.x*.962+t*.312));
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`}))
}
