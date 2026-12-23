// The six forms at human size. Tuning one completes its verb, slowly, and stays completed.
// Pearl settles · Thread carries · Orbit measures · Veil permits · Ripple answers · Horizon joins
import * as T from 'three'
import {U} from './sky.js'
import {pearl,beads,band,silk,lace,doily,door,threads,strand,ring,surface,nacre,chrome,porcelain,coral,dew,paint,ss,mix} from './places.js'
const {sin,cos,PI:pi,abs,max}=Math,tau=2*pi
export const formNames=['Pearl','Thread','Orbit','Veil','Ripple','Horizon']
export const formVerbs=['settles','carries','measures','permits','answers','joins']

// A floor that is another sky, engraved once with the plan of the room.
export const floorMat=paint(`uniform float rad;float ln(float d,float w){float e=fwidth(d)+1e-5;return 1.-smoothstep(w,w+e*1.3,abs(d));}
void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);if(n.y<.5){vec3 c=light(n);gl_FragColor=vec4(air(c,W),1.);return;}
 vec2 p=P.xz;float r=length(p);float d=length(cameraPosition-W);
 vec3 m=normalize(reflect(-v,vec3(0.,1.,0.))+vec3(.006*sin(p.x*1.1+t*.4),0.,.006*cos(p.y*.9-t*.3)));float f=pow(1.-clamp(v.y,0.,1.),2.);
 vec3 c=mix(COBALT*.5,otherSharp(m),.62+.36*f);
 float a=atan(p.x,p.y),L=0.;float fade=1.-smoothstep(16.,60.,d);
 L=max(L,ln(r-7.4,.012));L=max(L,ln(r-15.,.01));L=max(L,ln(r-28.2,.014));L=max(L,ln(r-28.45,.006));L=max(L,ln(r-30.6,.03));
 float tk=fract(a/6.2831853*360.)-.5,major=step(abs(fract(a/6.2831853*36.+.5)-.5),.05);L=max(L,(1.-smoothstep(.05,.05+fwidth(tk)*1.4,abs(tk)))*step(28.45,r)*step(r,28.9+.8*major)*.8);
 for(int i=0;i<6;i++){float b=float(i)*1.0471976;vec2 q=p-21.*vec2(sin(b),cos(b));float k=length(q);L=max(L,ln(k-5.3,.016));L=max(L,ln(k-5.48,.006));L=max(L,ln(k-6.1,.006)*.7);
  float along=dot(p,vec2(sin(b),cos(b))),off=dot(p,vec2(cos(b),-sin(b)));L=max(L,ln(off,.006)*step(7.4,along)*step(along,15.7)*.7);}
 c=mix(c,IVORY*1.05,L*.62*fade);float h=reach(W,2.6);c=mix(c,CORAL*1.1,(h*.32+L*h*.6));
 c+=IVORY*pow(max(dot(m,normalize(bs+vec3(0.,.02,0.))),0.),300.)*2.;gl_FragColor=vec4(air(c,W),1.);}`)

export function buildAtelier({scene,stage,motions,player,label}){
 const base=new T.Mesh(new T.CylinderGeometry(31.15,31.6,3.2,200),floorMat);base.position.y=-1.13;stage.add(base)
 const forms=[],on=Array(6).fill(0)
 for(let i=0;i<6;i++){
  const a=i*tau/6,p=new T.Group(),s=new T.Group();p.rotation.y=pi+a;p.position.set(21*sin(a),0,21*cos(a));stage.add(p);p.add(s);s.position.y=5.85
  const tag=label(p,'0'+(i+1)+'    '+formNames[i],0,1.34,4.0,3.75);const mark=pearl(p,0,.82,4.42,.154,coral)
  const list=[];strand(list,ring(0,.505,0,5.11,pi/2),120,.05,{tone:2});const halo=threads(p,list);halo.visible=false
  forms.push({p,s,mark,halo,tag})
  if(i===0){
   pearl(s,0,0,0,3.47)
   const fine=[];for(let j=0;j<30;j++)strand(fine,ring(0,0,0,5.7+j*.062,1.34+j*.004,.36),150,.014,{tone:.9,alpha:j%7?.42:1});threads(s,fine)
   const strandG=new T.Group();strandG.rotation.set(1.35,0,.36,'ZXY');s.add(strandG)
   const loose=beads(strandG,150,j=>{const u=j/150*tau;return [7.95*cos(u),7.95*sin(u),.0,.052+.05*(.5+.5*sin(u*6))]})
   const mate=pearl(strandG,0,0,0,.62),far=pearl(strandG,0,0,0,.34,chrome)
   motions.push(t=>{const k=on[0];loose.rotation.z=t*.05;const q=1+t*.14*(1-k);mate.position.set(7.95*cos(q),7.95*sin(q),0);far.position.set(7.95*cos(q+mix(2.4,.16,k)),7.95*sin(q+mix(2.4,.16,k)),0)})
  }else if(i===1){
   // Straight lines only. The curve is what they agree on.
   const list=[],n=130,A=ring(0,0,0,4.6,1.25,0),B=ring(0,0,0,4.6,1.25,0)
   for(const d of [-1,1])for(let j=0;j<n;j++){const u=j/n,p=A(u),q=B(u+.36*d);list.push([p[0]*1.25-0,p[1]-3.3,p[2],q[0]*1.25,q[1]+3.5,q[2],.017,(j*.377)%1,j%10?.35:1,j%10?.6:1])}
   const h=threads(s,list,{pulse:.16});for(const y of [-3.3,3.5]){const o=new T.Mesh(band(4.6,.12,.12,160),porcelain);o.scale.x=1.25;o.position.y=y;o.rotation.x=1.25-pi/2;s.add(o)}
   motions.push(t=>{h.material.uniforms.pulse.value=mix(.05,.3,on[1])})
  }else if(i===2){
   const rings=[4.7,3.95,3.2].map((r,k)=>{const o=new T.Group(),m=new T.Mesh(band(r,.3,.42-.06*k,200),k===1?chrome:porcelain);m.rotation.x=pi/2;o.add(m);const l=[];for(let j=0;j<120;j++){const u=j/120*tau,q=j%10?.12:.3;l.push([(r-.17)*cos(u),(r-.17)*sin(u),.0,(r-.17-q)*cos(u),(r-.17-q)*sin(u),0,.016,0,1,.8])}threads(o,l);pearl(o,r,0,0,.23,k?nacre:chrome);s.add(o);return o})
   pearl(s,0,0,0,1.42)
   motions.push(t=>{rings.forEach((o,k)=>{const w=1-on[2];o.rotation.set(w*(1.05+.5*cos(t*.21+k*1.9)),w*(.7*k-.4+.4*sin(t*.17+k)),t*(.07+.03*k)*(k%2?-1:1))})})
  }else if(i===3){
   pearl(s,0,-.4,-2.2,2.15);const cloth=[]
   for(let j=0;j<3;j++){const o=silk(s,surface((u,v)=>[mix(-5.2,5.2,u),mix(-4.4,4.6,v),.25*sin(u*9+j)*(1-v*.5)],120,40),{phase:j*1.7,alpha:.62-.1*j,warm:.75-.3*j});o.position.z=.7-j*.85+.6;cloth.push(o)}
   const trim=lace(s,surface((u,v)=>[mix(-5.2,5.2,v),mix(-5.3,-4.25,u),1.45],20,140),{cells:[1,12],petals:8,hem:0,phase:0,move:'p.z+=.5*sin(p.x*.673+3.5+t*.4)+.2*sin(p.x*1.5+t*.9);'});cloth.push(trim)
   motions.push(()=>cloth.forEach((o,j)=>{const k=on[3];o.position.y=k*(6.2+(j%3)*.5);o.scale.y=mix(1,.34,k)}))
  }else if(i===4){
   const drop=pearl(s,0,3,0,.42,dew)
   const dish=new T.Mesh(new T.CircleGeometry(5.1,140),paint(`uniform float amp,beat;void main(){vec3 v=normalize(cameraPosition-W),n0=normalize(N);float r=length(P.xy);vec3 dir=normalize(W-(W-0.));
    vec3 cx=normalize(dFdx(W)*dFdy(r)-dFdy(W)*dFdx(r)+1e-6);vec3 rad=normalize(cross(cx,n0));
    float front=beat*5.6,env=exp(-pow((r-front)*.62,2.))*(1.-beat*.55)+.16;float slope=cos(r*7.2-t*3.1)*env*amp*(1.-smoothstep(4.5,5.1,r));
    vec3 n=normalize(n0+rad*slope*.34);vec3 m=reflect(-v,n);m.y=abs(m.y);float f=pow(1.-clamp(dot(n,v),0.,1.),2.);vec3 c=mix(COBALT*.6,otherSharp(normalize(m)),.7+.3*f);
    c+=IVORY*pow(max(dot(m,normalize(bs+vec3(0.,.28,0.))),0.),24.)*.7;c+=BLUSH*.25*max(slope,0.);c=mix(c,IVORY*1.4,smoothstep(4.99,5.04,r));gl_FragColor=vec4(air(c,W),1.);}`,{side:T.DoubleSide,uniforms:{amp:{value:1},beat:{value:0}}}))
   dish.rotation.x=-pi/2+.36;dish.position.y=-2.4;s.add(dish)
   const guide=[];strand(guide,u=>[0,-2.4+u*9.5,0],2,.016,{tone:1,alpha:.7});threads(s,guide)
   motions.push(t=>{const q=(t/mix(5.2,3.4,on[4]))%1,fall=.42;drop.visible=true;const u=q<fall?q/fall:1;drop.position.y=q<fall?mix(4.8,-2.2,u*u):mix(-2.4,4.8,ss(fall+.16,1,q));drop.scale.setScalar(q<fall?.42:.42*ss(fall+.14,.9,q));dish.material.uniforms.beat.value=q<fall?ss(.0,1,(q+1-fall)):(q-fall);dish.material.uniforms.amp.value=mix(.75,1.5,on[4])})
  }else{
   const o=door(s,new T.CircleGeometry(4.55,140),7,{split:1});const m=new T.Mesh(band(4.72,.2,.34,200),nacre);m.rotation.x=pi/2;s.add(m)
   const l=[];strand(l,u=>[mix(-15,15,u),-.137,.05],2,.03,{tone:1,alpha:1});for(let k=1;k<5;k++)for(const d of [-1,1])strand(l,u=>[d*mix(4.8,7.8+k,u),-.137-d*0-k*.22,.05],2,.016,{tone:.8,alpha:.8-.14*k});threads(s,l)
   motions.push(()=>{o.material.uniforms.one.value=on[5]})
  }
 }
 // The Axis. A tower of straight threads between two rims.
 const tower=[];for(const d of [-1,1])for(let j=0;j<96;j++){const u=j/96*tau,v=u+d*2.05;tower.push([2.75*cos(u),.47,2.75*sin(u),5.7*cos(v),18.98,5.7*sin(v),.022,(j*.61)%1,j%8?.4:1,j%8?.55:1])}
 threads(scene,tower,{pulse:.05})
 const rim=new T.Mesh(band(2.75,.16,.3,120),porcelain);rim.position.y=.6;scene.add(rim)
 const apogee=new T.Mesh(new T.CylinderGeometry(6,5.7,.17,120),porcelain);apogee.position.y=19.05;scene.add(apogee)
 pearl(scene,0,24.4,0,3.28);const crown=[];for(let k=0;k<26;k++)strand(crown,ring(0,24.4,0,5.4+k*.085+(k>16?.5:0),1.29,.39),170,.03,{tone:.95,alpha:k%5?.42:.95});threads(scene,crown)
 // The Choir. Six lace arches on a sheet of sky.
 const canticle=new T.Group();stage.add(canticle);canticle.position.y=19.14
 const sheet=new T.Mesh(new T.CylinderGeometry(18.25,18.25,.08,200),floorMat);sheet.position.y=.0;canticle.add(sheet)
 for(let j=0;j<6;j++){const a=j*pi/3,c=new T.Group();canticle.add(c);c.position.set(15*sin(a),0,15*cos(a));c.rotation.y=a
  for(let q=0;q<3;q++)lace(c,surface((u,v)=>{const b=v*pi,r=mix(3.0,4.5,u)+q*.5;return [r*cos(b),r*sin(b)*1.6,(q-1)*1.15+u*.3]},10,110),{cells:[1,9],petals:8,hem:0,density:1-.22*q,glow:.12})
  const ps=[];for(let k=0;k<=36;k++){const b=k/36*pi;ps.push([2.95*cos(b),2.95*sin(b)*1.6,-1.15,k%6?.045:.12])}beads(c,ps.length,k=>ps[k])
  const o=pearl(c,0,2.6,0,.62);motions.push(t=>o.position.y=2.6+.3*sin(t*.5+j))}
 return {forms,canticle,on}
}
