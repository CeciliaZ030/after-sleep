// The same pierced shell, unrolled along the bridges and turned around the doors.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ENGRAVE} from '../engrave.js'
import {surface,paint,threads,strand,ring,lace,porcelain,nacre} from '../matter.js'
import {band,beads} from '../places.js'
const {sin,cos,PI:pi,abs}=Math,tau=2*pi
function mount(p,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o
}

const deck=paint(ENGRAVE+`
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-W);
 if(n.y<.6||P.y<0.){gl_FragColor=vec4(air(light(n)*.8+shine(CYAN)*night*.13,W),1.);return;}
 vec3 m=reflect(-v,n);m.y=abs(m.y);
 float x=abs(P.x),z=P.z-19.45,a=z*6.2831853/6.45;
 float f=sq(1.-clamp(dot(v,n),0.,1.)),d=distance(cameraPosition,W);
 vec3 c=mix(light(n)*.78,otherSharp(m),.4+.46*f);
 float scroll=abs(x-1.68)-.21*cos(a*3.);
 float line=max(hair(scroll,.2),max(hair(x-1.34,.24),hair(x-2.04,.55)));
 float shell=smoothstep(1.34,1.37,x)*(1.-smoothstep(2.,2.04,x));
 c=mix(c,mix(FOAM,CREAM,.5+.5*cos(a*3.)),shell*.36);
 float eye=length(vec2(P.x,z-6.45*floor(z/6.45+.5)) * vec2(1.,.51));
 line=max(line,max(hair(eye-1.27,.1),hair(eye-1.17,.1))*.68);
 line=max(line,guilloche(vec2(P.x,sin(a)*1.03)/.74,8.,0.)*smoothstep(.72,.86,cos(a)));
 line*=1.-smoothstep(8.,32.,d);
 // The lamp wells reflect into the glazed border.
 float pool=exp(-sq((x-1.83)*3.)-sq(sin(a*.5)*2.));
 float lit=1.-smoothstep(3.,10.,distance(hand,W));
 c=mix(c,COBALT,line*.82*(1.-smoothstep(.44,.8,night)));
 c+=shine(mix(CYAN,IVORY,lit*.68))*(line*(.04+smoothstep(.57,1.,night)*.32)+pool*night*(.035+.45*lit));
 gl_FragColor=vec4(air(c,W),1.);
}`,{side:T.DoubleSide})
const lamp=paint(`
void main(){
 float lit=1.-smoothstep(3.,10.,distance(hand,W));
 float z=max(0.,dot(normalize(N),normalize(cameraPosition-W)));
 vec3 c=mix(light(normalize(N)),IVORY,.46*z);
 c=mix(c,shine(mix(CYAN,CREAM,lit)*(.32+lit*1.35)*(.44+z)),night);
 gl_FragColor=vec4(air(c,W),1.);
}`)

export function crossing(p,R,bridge){
 const lines=[],lights=[],bay=6.45
 // Leave daylight between the glazed slab and the keel.
 const depth=r=>1+.58*sin(pi*(r-30.5)/(9*bay))**2
 const section=(points,lower)=>surface((u,v)=>{
  const r=30.5+9*bay*u,[x,y]=points[Math.round(v*(points.length-1))]
  return [x,bridge(r)+y-(lower?depth(r)*1.28:0),R-r]
 },108,points.length-1)
 mount(p,mergeGeometries([
  section([[2.29,-.16],[2.29,-.035],[2.21,0],[-2.21,0],[-2.29,-.035],[-2.29,-.16],[-1.95,-.23],[1.95,-.23],[2.29,-.16]],false),
  section([[.16,0],[0,.14],[-.16,0],[0,-.14],[.16,0]],true)
 ]),deck)
 for(const side of [-1,1]){
  const rail=(j,h,x=2.21)=>[side*x,bridge(j)+h,R-j]
  strand(lines,u=>{
   const r=30.5+9*bay*u
   return rail(r,-1.28*depth(r),.17)
  },108,.056)
  for(let k=0;k<=9;k++){
   const j=30.5+bay*k
   lights.push([...rail(j,1.17),.138])
   for(const d of [-1,1])strand(lines,u=>rail(j+d*.18*sin(pi*u),1.16*u),12,.045)
   if(k===9)break
   const top=u=>1.15-.31*sin(pi*u)
   strand(lines,u=>rail(j+bay*u,top(u)),40,.054,{tone:1})
   strand(lines,u=>rail(j+bay*u,.065),4,.047)
   for(let b=0;b<6;b++){
    for(const d of [-1,1])strand(lines,u=>{
     const v=(b+u)/6
     return rail(j+bay*v,.065+(top(v)-.065)*(.5+d*.5*sin(pi*u)))
    },12,.024,{tone:d>0?1:.48})
    strand(lines,u=>{
     const r=j+bay*b/6,f=depth(r)
     return rail(r+.34*sin(pi*u),-.16-(1.28*f-.16)*(1-u)**.68,.12+2.17*u)
    },12,.067,{tone:.65})
   }
  }
 }
 threads(p,lines)
 beads(p,lights.length,j=>lights[j],lamp)
}

export function threshold(g){
 const lines=[],studs=[],frame=[]
 for(const [r,w,h,z] of [[2.24,.1,.32,0],[2.77,.08,.19,-.08],[2.91,.04,.08,-.13]]){
  frame.push(band(r,w,h,112).rotateX(pi/2).translate(0,0,z))
  strand(lines,ring(0,0,z+h/2+.007,r),144,.018,{tone:1})
 }
 lace(g,surface((u,v)=>{
  const a=v*tau,r=2.27+.5*u
  return [r*cos(a),r*sin(a),-.08+.18*sin(u*pi)]
 },5,192),{cells:[1,32],hem:0,glow:.12})
 for(let j=0;j<96;j++){
  const a=tau*j/96,f=r=>[r*cos(a),r*sin(a),-.015]
  strand(lines,u=>f(2.78+u*(j%4?.095:.15)),1,j%4?.014:.028)
  if(j%3===0)studs.push([...f(2.77),j%12?.046:.094])
 }
 // The sill is buried in the medallion. The two shoes clasp the hoop.
 for(const d of [-1,1]){
  frame.push(band(.53,.43,.21,48).translate(d*1.98,-1.92,0))
  for(let j=0;j<14;j++){
   const a=tau*j/14
   strand(lines,u=>[d*(1.98+.53*cos(a)*(1-u)+.62*u),-1.82+u*.88,.53*sin(a)*(1-u)+.13*u],10,.024)
  }
 }
 mount(g,mergeGeometries(frame),porcelain)
 threads(g,lines);beads(g,studs.length,j=>studs[j])
}

export function verge(p,i,R,arc,roadR){
 const lines=[],ps=[]
 for(const sign of [-1,1]){
  const edge=(u,w,h)=>{
   const a=(u-.5)*arc,r=roadR(i*arc+a)+sign*w
   return [r*sin(a),h,R-r*cos(a)]
  }
  for(let j=0;j<40;j++){
   ps.push([...edge(j/40,1.78,.12),j%10?.055:.154])
   for(const d of [-1,1])strand(lines,u=>edge((j+u)/40,1.78+d*.15*sin(pi*u),.12-.13*sin(pi*u)),8,.018,{tone:d>0?.4:1,alpha:.82})
  }
 }
 threads(p,lines);beads(p,ps.length,j=>ps[j])
}

// Miniatures of the eight gestures. The parent owns the bob, spin and recall.
export function keepsake(p,i){
 const l=[],ps=[]
 const hoop=(r,y=0,tilt=0,spin=0,w=.014)=>strand(l,ring(0,y,0,r,tilt,spin),64,w,{tone:1})
 const pearl=(x,y,z,r)=>ps.push([x,y,z,r])
 if(i===0){
  // A trefoil bow and a cut bit.
  for(let j=0;j<3;j++){
   const a=j*tau/3
   strand(l,ring(.091*sin(a),.24+.091*cos(a),0,.105),36,.027)
  }
  mount(p,new T.CylinderGeometry(.032,.026,.55,16),nacre,0,-.17)
  for(const y of [-.24,-.39])strand(l,u=>[.145*u,y,0],1,.052)
  pearl(0,.24,0,.065);pearl(0,.043,0,.055)
 }else if(i===1){
  const fold=(u,v)=>[.66*(u-.5),.69*(v-.5)+.1*abs(u-.5),.13*abs(u*2-1)+.055*sin(6*u+v)]
  mount(p,surface(fold,24,8),porcelain)
  for(const u of [0,.5,1])strand(l,v=>fold(u,v),16,.018)
  for(const v of [0,1])strand(l,u=>fold(u,v),24,.018)
  for(let j=0;j<6;j++)strand(l,u=>{
   const [x,y,z]=fold(.07+.35*u,.27+.1*j)
   return [x,y+.01*sin(32*u+j),z+.006]
  },32,.009,{tone:0})
  pearl(.17,.04,.09,.078)
 }else if(i===2){
  for(let j=0;j<3;j++)hoop(.405-.058*j,0,j*.63,j*.83,.022)
  pearl(0,0,0,.144);pearl(0,.405,0,.05)
 }else if(i===3){
  for(let j=0;j<9;j++)strand(l,u=>{
   const a=tau*j/9+u*1.6,r=.217*sin(pi*u)*(1.36-u)
   return [r*cos(a),u*.78-.42,r*sin(a)]
  },28,.016)
  pearl(0,-.11,0,.158);pearl(0,.36,0,.086)
 }else if(i===4){
  mount(p,new T.CylinderGeometry(.016,.016,.94,12),nacre)
  for(let d of [-1,1])strand(l,u=>{
   const a=12*pi*u*d,r=.068+.14*sin(pi*u)
   return [r*cos(a),.6*u-.3,r*sin(a)]
  },180,.018,{tone:d>0?1:.32})
  for(const d of [-1,1]){hoop(.15,d*.3,pi/2);pearl(0,d*.34,0,.074)}
 }else if(i===5){
  const shell=(u,v)=>{
   const a=tau*u,r=v*(.4+.033*cos(a*14))
   return [r*cos(a),-.26+v*v*(.32+.042*cos(a*14)),r*sin(a)]
  }
  mount(p,surface(shell,112,12),porcelain)
  strand(l,u=>shell(u,1),144,.018)
  pearl(0,.185,0,.119)
 }else if(i===6){
  hoop(.406,0,0,0,.025)
  for(let j=0;j<8;j++){
   const a=tau*j/8
   strand(l,ring(.2*cos(a),.2*sin(a),0,.2),48,.012)
   pearl(.4*cos(a),.4*sin(a),0,.034)
  }
  pearl(0,0,0,.083)
 }else{
  for(const d of [-1,1])mount(p,surface((u,v)=>{
   const a=pi*u
   return [.46*cos(a),d*sin(a)*(.176+v*.11),sin(a)*(.09-.23*v)]
  },48,6),porcelain)
  for(const d of [-1,1])strand(l,u=>[.46*cos(pi*u),d*.176*sin(pi*u),.09*sin(pi*u)],48,.019)
  pearl(0,0,0,.153)
 }
 // Blue thread keeps the silhouettes legible against a sunlit horizon.
 const wire=threads(p,l)
 wire.material.fragmentShader=wire.material.fragmentShader.replace('gl_FragColor=vec4(c,',`
  c=mix(mix(ORBITAL,STEEL,.20+.25*tone),c,.1+.9*night);
  gl_FragColor=vec4(c,`)
 beads(p,ps.length,j=>ps[j])
}
