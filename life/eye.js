import * as T from 'three'
import {beads,mix} from '../places.js'
import {pearlMaterial,paint,threads,strand,ring} from '../matter.js'
import {ENGRAVE} from '../engrave.js'
const {cos,sin,PI}=Math,tau=2*PI

function shell(){
 const pearl=pearlMaterial()
 pearl.fragmentShader=ENGRAVE+pearl.fragmentShader.replace('float k=reach(W,4.2);',`
 // The shell lays down uneven layers around a tilted axis.
 float latitude=P.y+.083*P.x+.041*sin(P.x*7.+P.z*4.)+.055*noise(P*6.);
 float bed=1.-smoothstep(.06,.77,abs(latitude));
 float layer=latitude+.012*sin(latitude*53.+P.x*4.)+.008*noise(P*24.);
 float vein=isolines(layer,.008,4.8,.04);
 float wash=.5+.5*sin(layer*43.+.45*sin(latitude*91.));
 c=mix(c,mix(STEEL,CREAM,wash)*(.72+.2*night),bed*.38);
 c=mix(c,mix(ORBITAL,shine(IVORY),night),bed*vein*.22);
 c+=shine(CREAM)*night*(.23+.14*wash)*(.4+.6*z);
 float k=reach(W,4.2);`)
 return pearl
}

export function makeEye(room,iris,lid,path,deck){
 iris.material=lid.material=shell()
 const frame=new T.Group(),lashes=new T.Group(),wire=[],knots=[]
 frame.scale.setScalar(1/25);iris.add(frame);frame.add(lashes)
 // A double almond. The eyelid rises with the pearl and the stitches stretch open.
 for(const d of [-1,1]){
  const lidAt=(u,h)=>[50*cos(PI*u),d*(26.3+h)*sin(PI*u)**1.37,2+4*sin(PI*u)]
  for(const h of [0,.5,2.2,2.6])strand(wire,u=>lidAt(u,h),156,h===0?.34:.14,{tone:h===.5?0:1})
  for(let j=0;j<40;j++){
   const u=(j+.5)/40,a=u*PI,s=sin(a)
   const tip=[(54+6*s)*cos(a-.08*s),d*(30+7*s+2*cos(a*8))*s**1.25,4+4*cos(2*a)]
   for(const side of [-1,1]){
    const p=lidAt(u+side*.0125,2.2)
    strand(wire,v=>[mix(p[0],tip[0],v)+3*sin(PI*v)*s,mix(p[1],tip[1],v),mix(p[2],tip[2],v)+3*sin(v*PI)],20,.14,{tone:side===1?.96:.18})
   }
   knots.push([...tip,j%4?.23:.47])
   // Each stitch runs from the pearl's equator to the outer lid.
   const x=25.2*cos(a),y=d*25.2*s
   for(const side of [-1,1]){
    const p=lidAt(u,0)
    strand(wire,v=>[mix(x,p[0],v),mix(y,p[1],v)+d*(1.9+side*.85)*sin(PI*v)*cos(a)**2,2+v*(p[2]-2)],22,.105,{tone:.95})
   }
  }
 }
 threads(lashes,wire);beads(lashes,knots.length,i=>knots[i])
 const ripples=[]
 for(let j=0;j<9;j++)strand(ripples,ring(3.3,-2.14,-68,25.6+j*.61+j*j*.24,PI/2),180,j%3?.058:.12,{tone:.94,alpha:1-j*.07})
 threads(room,ripples)
 walk(room,path,deck)
 lilies(room)
 return lashes
}

// The plank inlay repeats the radial ribs of the floating cups.
const blossom=ENGRAVE+`
float blossom(vec2 p){
 float r=length(p),a=atan(p.y,p.x);
 float flower=hair(r-.56-.24*cos(a*7.),.19);
 float lip=hair(r-.93,.27),seed=hair(r-.18,.23);
 float near=1.-smoothstep(.035,.12,fwidth(r));
 return max(lip,max(flower,seed)*near);
}`
function walk(room,path,deck){
 deck.material=paint(blossom+`void main(){
  vec2 p=P.xz*vec2(7.,2.06);
  float x=abs(p.x),y=abs(p.y);
  float outline=max(hair(x-3.32,.68),hair(y-.91,.46));
  float braid=max(hair(x-3.07-.1*cos(p.y*13.8),.43),hair(x-3.07+.1*cos(p.y*13.8),.43));
  float edge=max(hair(x-2.85,.32),hair(y-.84,.18));
  float seal=blossom(vec2(x-2.23,p.y)/.48);
  float inlay=max(max(braid,outline),max(edge,seal));
  vec3 c=mix(light(normalize(N)),PEARL,.25);
  c=mix(c,STEEL*.58,smoothstep(2.84,2.86,x)*(1.-smoothstep(3.31,3.33,x))*.65);
  c=mix(c,mix(ORBITAL,shine(IVORY*.56),night),inlay*.78);
  gl_FragColor=vec4(air(c,W),1.);
 }`)
 const wire=[],lamps=[]
 for(const d of [-1,1])for(let k=0;k<6;k++){
  const post=i=>{const [x,y,z]=path(i*3);return [x+d*3.4,y+1.53,z]}
  const A=post(k),B=post(k+1)
  for(const p of k===5?[A,B]:[A]){
   wire.push([...p,p[0],p[1]-1.56,p[2],.062,0,.22,1])
   lamps.push([...p,.105])
  }
  const drape=(u,h)=>[mix(A[0],B[0],u),mix(A[1],B[1],u)-h*u*(1-u),mix(A[2],B[2],u)]
  for(const h of [1.32,2.65])strand(wire,u=>drape(u,h),24,.029,{tone:.94})
  for(let j=1;j<12;j++)wire.push([...drape((j-1)/12,1.32),...drape(j/12,2.65),.012,0,.82,.8])
  const [x,y,z]=drape(.5,2.65)
  lamps.push([x,y-.35,z,.195])
  for(let j=0;j<5;j++)strand(wire,u=>[x+.27*sin(u*PI)*cos(j*tau/5),y-.7*u,z+.27*sin(u*PI)*sin(j*tau/5)],16,.023)
  lamps.push([x,y-.72,z,.054])
 }
 threads(room,wire);beads(room,lamps.length,i=>lamps[i])
}

function lilies(room){
 const material=paint(blossom+`void main(){
  float r=length(P.xy),a=atan(P.y,P.x);
  float vein=max(blossom(P.xy),hair(r-.43-.19*cos(a*7.),.18));
  vec3 c=mix(FOAM,BLUSH,.32+.24*cos(a*7.+r*3.));
  c=mix(c,mix(ORBITAL,shine(CREAM),night),vein*.77);
  gl_FragColor=vec4(air(c,W),1.);
 }`,{side:T.DoubleSide})
 const discs=new T.InstancedMesh(new T.CircleGeometry(1,72),material,36),m=new T.Object3D(),seeds=[]
 for(let j=0;j<36;j++){
  const d=j%2?1:-1,z=3-j*1.12+sin(11*j)*2.1,x=d*(6.35+3.4*(1+sin(j*3.74)))+Math.max(0,-22-z)*.23
  const r=.62+.42*cos(j*4.77)
  m.position.set(x,-2.12,z);m.rotation.set(-PI/2,0,j);m.scale.setScalar(r);m.updateMatrix();discs.setMatrixAt(j,m.matrix)
  seeds.push([x,-2.12+r*.16,z,r*.21])
 }
 room.add(discs);beads(room,seeds.length,i=>seeds[i])
}
