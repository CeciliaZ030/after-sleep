// The six forms at human size. Tuning one completes its verb, slowly, and stays completed.
// Pearl settles · Thread carries · Orbit measures · Veil permits · Ripple answers · Horizon joins
import * as T from 'three'
import {ENGRAVE} from './engrave.js'
import {pearl,beads,band,silk,lace,door,threads,strand,ring,surface,nacre,chrome,porcelain,coral,dew,paint,ss,mix} from './places.js'
const {sin,cos,PI:pi,abs}=Math,tau=2*pi
export const formNames=['Pearl','Thread','Orbit','Veil','Ripple','Horizon']
export const formVerbs=['settles','carries','measures','permits','answers','joins']

// Both floors are cut from the same plan. Fold into sextants so the burin
// only needs to trace one rosette, even when all six are in view.
export const floorMat=paint(ENGRAVE+`
uniform float voice[6];
void main(){
 vec3 v=normalize(cameraPosition-W),n=normalize(N);
 if(n.y<.5){gl_FragColor=vec4(air(light(n),W),1.);return;}
 vec2 p=P.xz;float r=length(p),a=atan(p.x,p.y),d=distance(cameraPosition,W);
 float upper=step(10.,W.y),span=mix(21.,15.,upper),size=mix(5.42,3.05,upper);
 float i=floor(a/1.04719755+.5),b=i*1.04719755;
 vec2 q=p-span*vec2(sin(b),cos(b));
 float h=length(q),u=atan(q.x,q.y),k=voice[int(mod(i+6.,6.))];
 vec3 m=reflect(-v,vec3(0.,1.,0.));
 float mirror=(.55+.35*sq(1.-v.y))*(1.-.56*night);
 vec3 c=mix(COBALT*.55,other(m,0.),mirror);
 vec3 sky=stars(normalize(m+vec3(0.,.16*night,0.)),bk.x,t);
 c+=shine(sky)*mix(vec3(mirror),IVORY*(.65+upper),night);
 // Two eccentric tracks cross at each socket. Shell changes grain at every division.
 float e=r-span,l=sin(3.*a),track=abs(e)-l*l*size*.86;
 float edge=r-mix(30.5,17.8,upper),hub=r-6.3;
 float L=max(hair(track,.32),hair(track-.19,.06)*.58)*smoothstep(size,size+.6,h);
 L=max(L,max(hair(edge,.54),hair(edge+.28,.08)));
 L=max(L,max(hair(hub,.48),hair(hub-.28,.12)));
 float spoke=sin(a*90.)*r/90.,ticks=hair(spoke,.15)*(1.-smoothstep(.24,.28,abs(hub+.31+.12*cos(30.*a))));
 L=max(L,ticks*(1.-smoothstep(.1,.4,fwidth(spoke))));
 float petal=length(vec2(sin(a-b)*r*1.85,cos(a-b)*r-11.))-4.4;
 L=max(L,max(hair(petal,.22),hair(petal+.32,.1)*.65));
 float detail=guilloche(q/size,12.,k*.45);
 float dial=h/size-1.08;
 detail=max(detail,max(hair(dial,.35),hair(sin(60.*u)*h/60.,.08)*smoothstep(.99,1.,h/size)*(1.-smoothstep(1.055,1.08,h/size))));
 float shell=max(exp(-sq(track*3.)),exp(-sq((h/size-.8)*6.)));
 vec3 tile=mix(FOAM,CREAM,.5+.5*cos(u*12.+.8*sin(h*8.)));
 c=mix(c,tile,shell*.26*(1.-night*.88));
 float fade=1.-smoothstep(10.,42.,d),wake=k*(.48+.52*sq(.5+.5*cos(h*2.-t*1.6)));
 float line=max(L*.76,detail)*fade;
 c=mix(c,COBALT,line*.82*(1.-smoothstep(.44,.8,night)));
 c+=shine(mix(CYAN,IVORY,.29+wake*.65))*line*(.052+smoothstep(.57,1.,night)*(.19+.44*wake));
 c=mix(c,shine(CORAL),reach(W,2.1)*(.24+.54*line));
 gl_FragColor=vec4(air(c,W),1.);
}`,{uniforms:{voice:{value:[]}}})

export function buildAtelier({scene,stage,motions,player,label}){
 const base=new T.Mesh(new T.CylinderGeometry(31.15,31.6,3.2,200),floorMat);base.position.y=-1.13;stage.add(base)
 const forms=[],on=Array(6).fill(0)
 // Six pierced settings. Each scallop rises toward the object it carries.
 const mounts=[],profile=[[2.9,.47],[2.9,.56],[2.8,.61],[2.6,.62],[2.53,.69],[2.42,.69],[2.42,.49]]
 const feet=new T.InstancedMesh(new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),96),porcelain,6)
 stage.add(feet)
 floorMat.uniforms.voice.value=on
 for(let i=0;i<6;i++){
  const a=i*tau/6,p=new T.Group(),s=new T.Group();p.rotation.y=pi+a;p.position.set(21*sin(a),0,21*cos(a));stage.add(p);p.add(s);s.position.y=5.85
  p.updateMatrix();feet.setMatrixAt(i,p.matrix)
  const rise=[.94,.67,.48,.26,.88,.4][i],n=12+2*i
  for(const d of [-1,1])for(let j=0;j<n;j++){
   strand(mounts,u=>{
    const b=tau*(j+d*u*1.5)/n,r=2.57-.54*sin(pi*u)+.14*u
    // The setting dips behind the small name on the near side.
    const clearance=ss(.22,.62,abs(cos(b+a)))
    return [p.position.x+r*cos(b),.66+rise*sin(pi*u)*(.16+.84*clearance),p.position.z+r*sin(b)]
   },16,j%2?.017:.026,{tone:j%2?.32:.84,alpha:.76})
  }
  strand(mounts,ring(p.position.x,.71,p.position.z,2.52,pi/2),96,.032,{tone:1})
  const tag=label(p,'0'+(i+1)+'    '+formNames[i],0,1.34,4.0,3.75);const mark=pearl(p,0,.82,4.42,.154,coral)
  const list=[];strand(list,ring(0,.505,0,5.11,pi/2),120,.05,{tone:2});const halo=threads(p,list);halo.visible=false
  forms.push({p,s,mark,halo,tag})
  if(i===0){
   pearl(s,0,0,0,3.47)
   const fine=[];for(let j=0;j<12;j++){
    const path=ring(0,0,0,1,1.38,.36)
    strand(fine,u=>path(u).map(v=>v*(6.55+.83*cos(tau*(u*9+j/12)))),360,.023,{tone:j%3?.8:1,alpha:j%3?.62:1})
   }
   for(const r of [5.55,5.64,7.53])strand(fine,ring(0,0,0,r,1.38,.36),180,.042)
   threads(s,fine)
   const strandG=new T.Group();strandG.rotation.set(1.35,0,.36,'ZXY');s.add(strandG)
   const loose=beads(strandG,150,j=>{const u=j/150*tau;return [7.95*cos(u),7.95*sin(u),.0,.052+.05*(.5+.5*sin(u*6))]})
   const mate=pearl(strandG,0,0,0,.62),far=pearl(strandG,0,0,0,.34,chrome)
   motions.push(t=>{const k=on[0];loose.rotation.z=t*.05;const q=1+t*.14*(1-k);mate.position.set(7.95*cos(q),7.95*sin(q),0);far.position.set(7.95*cos(q+mix(2.4,.16,k)),7.95*sin(q+mix(2.4,.16,k)),0)})
  }else if(i===1){
   // Straight lines only. The curve is what they agree on.
   const list=[],n=130,A=ring(0,0,0,4.6,1.25,0),B=ring(0,0,0,4.6,1.25,0)
   for(const d of [-1,1])for(let j=0;j<n;j++){const u=j/n,p=A(u),q=B(u+.36*d);list.push([p[0]*1.25,p[1]-3.3,p[2],q[0]*1.25,q[1]+3.5,q[2],.017,(j*.377)%1,j%10?.35:1,j%10?.6:1])}
   for(const y of [-3.3,3.5])for(const d of [-1,1])strand(list,u=>{
    const [x,h,z]=A(u);return [x*1.25,y+h+d*.19*sin(u*tau*26),z]
   },416,.036,{tone:1})
   const h=threads(s,list,{pulse:.16});for(const y of [-3.3,3.5]){const o=new T.Mesh(band(4.6,.12,.12,160),porcelain);o.scale.x=1.25;o.position.y=y;o.rotation.x=1.25-pi/2;s.add(o)}
   motions.push(t=>{h.material.uniforms.pulse.value=mix(.05,.3,on[1])})
  }else if(i===2){
   const rings=[4.7,3.95,3.2].map((r,k)=>{const o=new T.Group(),m=new T.Mesh(band(r,.3,.42-.06*k,200),k===1?chrome:porcelain);m.rotation.x=pi/2;o.add(m);const l=[];for(let j=0;j<120;j++){const u=j/120*tau,q=j%10?.12:.3;l.push([(r-.17)*cos(u),(r-.17)*sin(u),.0,(r-.17-q)*cos(u),(r-.17-q)*sin(u),0,.016,0,1,.8])}
    for(const d of [-1,1])strand(l,ring(0,0,d*(.218-.03*k),r),144,.032,{tone:1})
    threads(o,l);pearl(o,r,0,0,.23,k?nacre:chrome);s.add(o);return o})
   pearl(s,0,0,0,1.42)
   motions.push(t=>{rings.forEach((o,k)=>{const w=1-on[2];o.rotation.set(w*(1.05+.5*cos(t*.21+k*1.9)),w*(.7*k-.4+.4*sin(t*.17+k)),t*(.07+.03*k)*(k%2?-1:1))})})
  }else if(i===3){
   pearl(s,0,-.4,-2.2,2.15);const cloth=[]
   for(let j=0;j<3;j++){const o=silk(s,surface((u,v)=>[mix(-5.2,5.2,u),mix(-4.4,4.6,v),.25*sin(u*9+j)*(1-v*.5)],120,40),{phase:j*1.7,alpha:.62-.1*j,warm:.75-.3*j});o.position.z=.7-j*.85+.6;cloth.push(o)}
   const trim=lace(s,surface((u,v)=>[mix(-5.2,5.2,v),mix(-5.08-.32*sin(pi*12*v)**2,-4.25,u),1.45],20,140),{cells:[1,12],petals:8,hem:0,phase:0,move:'p.z+=.5*sin(p.x*.673+3.5+t*.4)+.2*sin(p.x*1.5+t*.9);'});cloth.push(trim)
   const top=lace(s,surface((u,v)=>[mix(-5.2,5.2,v),4.6-.92*u*(.48+.52*sin(pi*6*v)**2),1.52],10,144),{cells:[1,12],hem:0,move:'p.z+=.5*sin(s.y*7.+t*.4);'})
   cloth.push(top)
   motions.push(()=>cloth.forEach((o,j)=>{const k=on[3];o.position.y=k*(6.2+(j%3)*.5);o.scale.y=mix(1,.34,k)}))
  }else if(i===4){
   const drop=pearl(s,0,3,0,.42,dew)
   const dish=new T.Mesh(new T.CircleGeometry(5.1,140),paint(ENGRAVE+`uniform float amp,beat;void main(){vec3 v=normalize(cameraPosition-W),n0=normalize(N);float r=length(P.xy);
    vec3 cx=normalize(dFdx(W)*dFdy(r)-dFdy(W)*dFdx(r)+1e-6);vec3 rad=normalize(cross(cx,n0));
    float front=beat*5.6,env=exp(-sq((r-front)*.62))*(1.-beat*.55)+.16;float slope=cos(r*7.2-t*3.1)*env*amp*(1.-smoothstep(4.5,5.1,r));
    vec3 n=normalize(n0+rad*slope*.34);vec3 m=reflect(-v,n);m.y=abs(m.y);float f=sq(1.-clamp(dot(n,v),0.,1.));vec3 c=mix(COBALT*.6,otherSharp(normalize(m)),.7+.3*f);
    c+=IVORY*pow(max(dot(m,normalize(bs+vec3(0.,.28,0.))),0.),24.)*.7;c+=BLUSH*.25*max(slope,0.);
    float rip=hair(sin(r*3.6-t*1.55),.28)*env;
    c+=shine(mix(CYAN,IVORY,.45))*(rip*.63+guilloche(P.xy/5.1,18.,0.)*smoothstep(3.2,4.2,r)*.26);c=mix(c,IVORY*1.4,smoothstep(4.99,5.04,r));gl_FragColor=vec4(air(c,W),1.);}`,{side:T.DoubleSide,uniforms:{amp:{value:1},beat:{value:0}}}))
   dish.rotation.x=-pi/2+.36;dish.position.y=-2.4;s.add(dish)
   const lip=new T.Mesh(band(5.14,.13,.23,144),nacre);lip.position.copy(dish.position);lip.rotation.x=.36;s.add(lip)
   const guide=[];strand(guide,u=>[0,-2.4+u*9.5,0],2,.016,{tone:1,alpha:.7});threads(s,guide)
   motions.push(t=>{const q=(t/mix(5.2,3.4,on[4]))%1,fall=.42;drop.visible=true;const u=q<fall?q/fall:1;drop.position.y=q<fall?mix(4.8,-2.2,u*u):mix(-2.4,4.8,ss(fall+.16,1,q));drop.scale.setScalar(q<fall?.42:.42*ss(fall+.14,.9,q));dish.material.uniforms.beat.value=q<fall?ss(.0,1,(q+1-fall)):(q-fall);dish.material.uniforms.amp.value=mix(.75,1.5,on[4])})
  }else{
   const o=door(s,new T.CircleGeometry(4.55,140),7,{split:1});const m=new T.Mesh(band(4.72,.2,.34,200),nacre);m.rotation.x=pi/2;s.add(m)
   const l=[]
   strand(l,u=>[mix(-4.56,4.56,u),-.137,.05],2,.032,{tone:1})
   for(const d of [-1,1])for(let j=0;j<8;j++)strand(l,u=>{
    const a=pi*u,r=4.94+.28*sin(16*a+j*pi/4)
    return [d*r*sin(a),r*cos(a),.04*cos(16*a+j*pi/4)]
   },160,.025,{tone:1,alpha:.78})
   threads(s,l)
   motions.push(()=>{o.material.uniforms.one.value=on[5]})
  }
 }
 threads(stage,mounts)
 // The Axis. Pairs of reeds cross between the waist and the crown.
 const tower=[],knots=[]
 for(const d of [-1,1])for(let j=0;j<36;j++){
  const reed=u=>{
   const a=tau*j/36+d*(u*2.7+.05*sin(4*pi*u))
   const r=2.75+2.95*u-2.32*sin(pi*u)+.065*d*cos(18*a)
   return [r*cos(a),.6+u*18.38,r*sin(a)]
  }
  strand(tower,reed,56,j%3?.025:.063,{phase:j/36,tone:j%3?.44:1,alpha:j%3?.68:1})
  if(d===1&&j%2===0)for(const u of [.05,.4,.91])knots.push([...reed(u),u===.4?.085:.124])
 }
 for(const u of [.05,.4,.91])strand(tower,ring(0,.6+18.38*u,0,2.75+2.95*u-2.32*sin(pi*u),pi/2),96,.055,{tone:1})
 beads(scene,knots.length,j=>knots[j])
 threads(scene,tower,{pulse:.065})
 const rim=new T.Mesh(band(2.75,.16,.3,120),porcelain);rim.position.y=.6;scene.add(rim)
 const apogee=new T.Mesh(new T.CylinderGeometry(6,5.7,.17,120),porcelain);apogee.position.y=19.05;scene.add(apogee)
 pearl(scene,0,24.4,0,3.28);const crown=[];for(let k=0;k<26;k++)strand(crown,ring(0,24.4,0,5.4+k*.085+(k>16?.5:0),1.29,.39),170,.03,{tone:.95,alpha:k%5?.42:.95});threads(scene,crown)
 // The Choir. Six lace arches on a sheet of sky.
 const canticle=new T.Group();stage.add(canticle);canticle.position.y=19.14
 const sheet=new T.Mesh(new T.CylinderGeometry(18.25,18.25,.08,200),floorMat);sheet.position.y=.0;canticle.add(sheet)
 for(let j=0;j<6;j++){const a=j*pi/3,c=new T.Group();canticle.add(c);c.position.set(15*sin(a),0,15*cos(a));c.rotation.y=a
  for(let q=0;q<3;q++)lace(c,surface((u,v)=>{const b=v*pi,r=mix(3.0,4.5+.34*sin(b*9)**2,u)+q*.5;return [r*cos(b),r*sin(b)*1.6,(q-1)*1.15+u*.3]},10,110),{cells:[1,9],petals:8,hem:0,density:1-.22*q,glow:.19})
  const ps=[];for(let k=0;k<=36;k++){const b=k/36*pi;ps.push([2.95*cos(b),2.95*sin(b)*1.6,-1.15,k%6?.045:.12])}beads(c,ps.length,k=>ps[k])
  const o=pearl(c,0,2.6,0,.62);motions.push(t=>o.position.y=2.6+.3*sin(t*.5+j))}
 return {forms,canticle,on}
}
