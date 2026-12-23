// Sixteen far places. Moon gates, a stair that winds up to a pearl, lace pavilions, a bridge between two needles, islands that never touch the sea.
// Hard, pale porcelain above. Soft terraces below, worn by water.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,VERT,surface,threads,strand} from '../matter.js'
import {ENGRAVE} from '../engrave.js'
const {sin,cos,PI,min,max,sqrt,abs}=Math,tau=2*PI,V=T.Vector3

export function isles(scene,sea,cam,mirror){
 cam.layers.enable(3);mirror.layers.enable(3)
 // tag 0 land, 1 porcelain, 2 held daylight, 3 pearl
 const stone=paint(ENGRAVE+`varying vec2 chart;varying float kind;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-W);if(dot(n,v)<0.)n=-n;float z=clamp(dot(n,v),0.,1.);
  vec3 L=light(n),c;float lum=dot(L,vec3(.3,.5,.2));
  if(kind<.5){float bed=chart.y*17.+.35*noise(W*.22),id=floor(bed),h=hash(vec2(id,7.)),cut=isolines(bed,.25,7.,.1);
   vec3 band=h<.3?CYAN:h<.55?PEARL:h<.8?BLUSH:mix(CORAL,BLUSH,.4);
   c=mix(mix(ORBITAL,CYAN,.35)*1.05,band*1.12,smoothstep(.22,.85,lum))*(.55+.62*lum);c=mix(c,c*vec3(.62,.70,.88),cut*.6*(1.-night));
   c=mix(c,(dot(c,vec3(.3,.5,.2))*ORBITAL*1.9),.7*night);c+=shine(mix(CYAN,PEARL,h))*cut*.34*night;}
  else if(kind<1.5){float cut=max(isolines(chart.x,.0208,9.,.05)*step(.5,fract(chart.y*3.)),hair(fract(chart.y*3.)-.5,.4));
   c=mix(mix(CYAN,ORBITAL,.25),IVORY*1.08,smoothstep(.15,.8,lum))*(.66+.5*lum);c=mix(c,c*vec3(.7,.76,.9),cut*.5*(1.-night));
   c=mix(c,shine(mix(ORBITAL,CYAN,.55))*(.20+.35*lum),.8*night);c+=shine(PEARL)*(cut*.20+.5*pow(1.-z,2.5))*night;}
  else if(kind<2.5){vec2 q=chart*2.-1.;float a=atan(-v.x,v.z)+q.x*.5;c=mix(kept(vec3(sin(a),.05+max(q.y+.35,0.)*.55,-cos(a)),0.),shine(mix(ORBITAL,CYAN,.6+.3*q.y)),smoothstep(-.33,-.35,q.y)*.85);vec2 s=q-vec2(.18,.12);c=mix(c,shine(IVORY*1.5),1.-smoothstep(.15,.16,length(s)));c+=shine(CREAM)*(.45*exp(-dot(s,s)*9.)+.9*exp(-abs(q.y+.34)*70.)+.35*exp(-sq(s.x*7.))*step(q.y,-.34));}
  else{c=mix(mix(ROSE,MILK,.4+.6*n.y),APRICOT,.35*smoothstep(.1,-.8,n.y))*(.8+.4*z);c=mix(c,shine(c)*.95,night);}
  gl_FragColor=vec4(air(c,W),1.);
 }`,{side:T.DoubleSide,vert:'attribute float tag;varying vec2 chart;varying float kind;'+VERT.replace('P=position;','P=position;kind=tag;chart=uv;')})
 for(let i=0;i<8;i++){
  const coast=new T.Group(),pieces=[],lines=[]
  coast.rotation.y=-i*PI/4;scene.add(coast)
  for(const side of [-1,1]){
   const j=2*i+(side+1)/2,k=[0,2,1,3,4,0,3,1,2,4,3,0,1,3,0,2][j]
   const far=(i%2?1:-1)===side,r=far?226+18*sin(j*5):182+8*cos(j*3),a=side*(far?.2:.265)+.03*sin(j*7)
   const scale=(far?1.5:1)+.16*cos(j*4),base=new T.Matrix4().makeRotationY(-a+.5*sin(j*3)).scale(new V(scale,scale,scale)).setPosition(r*sin(a),sea,-r*cos(a))
   const put=(g,kind=1)=>{if(g.index&&!g.attributes.uv)throw Error('uv');g.applyMatrix4(base);g.setAttribute('tag',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind),1));pieces.push(g)}
   const line=(f,n,w,o={})=>strand(lines,u=>{const q=f(u);return new V(q[0],q[1],q[2]).applyMatrix4(base).toArray()},n,w*scale,{tone:.9,...o})
   // Terraces. Each step is a former sea level.
   const land=(x,z,w,h,steps=4,seed=0)=>put(surface((u,v)=>{
    const q=u*tau,p=v*steps,f=min(steps,Math.floor(p)+T.MathUtils.smoothstep(p%1,.62,1))/steps,out=1-.80*f**.8+.05*sin(v*steps*tau)
    const d=w*out*(1+.13*sin(q*2+seed)+.07*sin(q*3-seed*2+f*2)+.03*sin(q*7+seed));return [x+d*cos(q),-1.6+(h+1.6)*(v+f)*.5,z+d*sin(q)*.8]},56,steps*9),0)
   const post=(x,y,z,w,h)=>put(new T.LatheGeometry([[1.7,0],[1.7,.03],[1.15,.05],[1,.10],[.82,.5],[.9,.9],[1.25,.94],[1.5,.97],[1.5,1],[0,1]].map(([a,b])=>new T.Vector2(a*w,b*h)),28).translate(x,y,z))
   const pearl=(x,y,z,s)=>put(new T.SphereGeometry(s,24,16).translate(x,y,z),3)
   const hoop=(x,y,z,s,w,from=0,to=tau,d=1)=>put(surface((u,v)=>{const q=mix(from,to,u),b=v*tau;return [x+(s+w*cos(b))*cos(q),y+(s+w*cos(b))*sin(q),z+w*1.7*d*sin(b)]},72,10))
   const mix=T.MathUtils.lerp
   if(k===0){ // A moon gate. Its inner ring holds the day.
    land(0,0,12,5,4,j);const y=11.6;hoop(0,y,0,7.4,.52);hoop(0,y,0,6.3,.16)
    put(new T.CircleGeometry(6.2,72).translate(0,y,0),2);post(-2.6,4.2,0,.9,1.6);post(2.6,4.2,0,.9,1.6);pearl(0,y+8.4,0,.75)
    for(let q=0;q<48;q++){const c=cos(q*tau/48),s=sin(q*tau/48),l=q%4?.35:.8;line(u=>[(8.05+l*u)*c,y+(8.05+l*u)*s,0],1,.05)}
    line(u=>[9.2*cos(u*tau),y+9.2*sin(u*tau),0],64,.05)
   }else if(k===1){ // A stair winds round a needle and stops at a pearl.
    land(0,0,9,4,4,j);put(new T.LatheGeometry([[1.3,0],[.62,.08],[.42,.6],[.16,1],[0,1]].map(([a,b])=>new T.Vector2(a,b*25)),24).translate(0,3.4,0))
    for(let q=0;q<58;q++){const e=q*.29,h=4.3+q*.34,d=3.1-q*.026,g=new T.BoxGeometry(2.7-q*.022,.16,.92);g.translate(d*.55,0,0);g.rotateY(-e);g.translate(0,h,0);put(g)}
    for(const o of [0,1.1])line(u=>{const q=u*57,e=q*.29,d=(3.1-q*.026)*.55+1.35-q*.011;return [d*cos(e),4.3+q*.34+o,d*sin(e)]},110,.055)
    pearl(0,30.1,0,1.7);hoop(0,30.1,0,2.9,.09);line(u=>[3.6*cos(u*tau),30.1+1.1*sin(u*tau),3.6*sin(u*tau)],48,.05)
   }else if(k===2){ // Two needles agree on a bridge.
    for(const s of [-1,1]){land(12*s,0,6.5,4+s,4,j+s);put(new T.LatheGeometry([[1.5,0],[.8,.06],[.62,.55],[.2,1],[0,1]].map(([a,b])=>new T.Vector2(a,b*22)),24).translate(12*s,3,0));pearl(12*s,25.8,0,.9)}
    put(surface((u,v)=>[24*u-12,9+3.2*sin(u*PI),(v-.5)*2.4],40,2));put(surface((u,v)=>[24*u-12,8.7+3.2*sin(u*PI)-.9*sin(u*PI)*v,0],40,2))
    for(const z of [-1.2,1.2])for(const s of [-1,1])for(let q=1;q<12;q++){const x=12*s*(1-q/12);line(u=>[x+(12*s-x)*u,9+3.2*sin((x/24+.5)*PI)+(24.2-9-3.2*sin((x/24+.5)*PI))*u-1.6*sin(u*PI)*(q/12),z*(1-u)],8,.042)}
   }else if(k===3){ // An island that never touches the water. It is held by its own roots.
    const y=13;put(surface((u,v)=>{const q=u*tau,d=8*(v<.5?sin(v*PI)**.62*(1-.0*v):cos((v-.5)*PI)**.6)*(1+.12*sin(q*2+j)+.06*sin(q*5+v*4));return [d*cos(q),y+(v<.5?-9*(1-sin(v*PI))**1.4:1.5*sin((v-.5)*PI)),d*sin(q)*.8]},56,34),0)
    for(let q=0;q<5;q++){const e=-.9+q*.45;post(5*sin(e),y+1,-3*cos(e)+1.4,.36,4.3)}
    put(surface((u,v)=>{const e=mix(-1.05,1.05,u);return [(4.7+.6*v)*sin(e),y+5.4+.22*sin(v*PI),-(2.7+.6*v)*cos(e)+1.4]},30,4));pearl(0,y+3.4,1,1.5)
    for(let q=0;q<26;q++){const e=q*2.4,b=5.4*sqrt((q+.5)/26),l=5+4.5*sin(q*1.7)**2;line(u=>[b*cos(e)*(1-.35*u)+.5*sin(e+u*6),y-3.4-(1-b/6)*4-u*l*.8,b*.8*sin(e)*(1-.35*u)],10,.05,{tone:q%5?.8:.95,alpha:.95});if(q%4===0)pearl(b*cos(e)*.65+.5*sin(e+6),y-3.4-(1-b/6)*4-l*.8,b*.52*sin(e),.26)}
   }else{ // A pavilion of ribs. Someone has left a light on.
    land(0,0,11,5,5,j);for(let q=0;q<16;q++){const e=q*tau/16;line(u=>{const b=u*PI/2;return [6*cos(b)**.7*cos(e+u*.9),4.4+11*sin(b),6*cos(b)**.7*sin(e+u*.9)]},22,.09);line(u=>{const b=u*PI/2;return [6*cos(b)**.7*cos(e-u*.9),4.4+11*sin(b),6*cos(b)**.7*sin(e-u*.9)]},22,.09)}
    for(const h of [0,.3,.6]){const b=h*PI/2,d=6*cos(b)**.7;put(new T.TorusGeometry(d,.14,8,56).rotateX(PI/2).translate(0,4.4+11*sin(b),0))}
    pearl(0,7.2,0,2);pearl(0,16.4,0,.7)
   }
   // The land goes on under the water and comes up again, smaller.
   for(let l=0;l<3;l++)land(side*(15+l*5),-5-l*3,3.6-l*.8,2.4-l*.5,3,j+l*2)
  }
  const island=new T.Mesh(mergeGeometries(pieces.map(g=>{const q=g.index?g:g;for(const n of Object.keys(q.attributes))if(!['position','normal','uv','tag'].includes(n))q.deleteAttribute(n);return q})),stone)
  island.layers.set(3);coast.add(island)
  const o=threads(coast,lines,{sway:[.06,.44,.55,0]});o.layers.set(2);o.material.uniforms.haze={value:.0016}
 }
 // A pair of bias-cut sails, sharing a moving seam.
 const sail=paint(ENGRAVE+`varying vec2 st;void main(){
  vec3 n=normalize(cross(dFdx(W),dFdy(W)));
  float hem=max(hair(st.x-.04,.4),hair(st.x-.96,.4));
  vec3 c=mix(BLUSH,IVORY,.5+.45*sin(st.x*5.+st.y*2.))*(.62+.5*abs(dot(n,as)))+IVORY*hem*.5;
  gl_FragColor=vec4(air(mix(c,shine(c)*.72,night),W),.81);
 }`,{vert:`uniform float t;varying vec2 st;varying vec3 W,N,P;
 void main(){
  st=uv;vec3 p=position;p.z+=sin(uv.x*6.+t*.57+uv.y*4.)*.36*sin(uv.x*3.14159);
  vec3 w=(instanceMatrix*vec4(p,1.)).xyz;
  float a=t*.0023;W=vec3(w.x*cos(a)-w.z*sin(a),w.y,w.x*sin(a)+w.z*cos(a));
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
 const cloth=mergeGeometries([1,-.63].map(s=>surface((u,v)=>[s*u*5*(1-v)+v*v,sea+.18+Math.abs(s)*9*v+u*u*(1-v),2.2*sin(PI*u)*(1-v)],10,8)))
 const fleet=new T.InstancedMesh(cloth,sail,9)
 for(let j=0;j<9;j++){
  const a=j*tau/9+.34,r=158+6*cos(9*j*.7)
  fleet.setMatrixAt(j,new T.Matrix4().makeRotationY(-a).setPosition(r*sin(a),0,-r*cos(a)))
 }
 fleet.layers.set(3);fleet.boundingSphere=new T.Sphere(new T.Vector3(),180);scene.add(fleet)
}
