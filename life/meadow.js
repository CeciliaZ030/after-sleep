// The same branching stitch grows in the shallows, dries into a fan and hardens into a shell.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,VERT,surface,threads,strand,pearlMaterial,LACE} from '../matter.js'
import {ENGRAVE} from '../engrave.js'
const {sin,cos,hypot,PI,exp,abs}=Math,tau=2*PI
// Dissolve the surface before the near plane can enter a shell or a pearl.
const visibility='smoothstep(.55,1.36,dist)*(1.-smoothstep(54.,72.,dist))'
const stipple='if(fade<1.&&hash(floor(gl_FragCoord.xy))>fade)discard;'
const pearl=pearlMaterial()
pearl.fragmentShader=pearl.fragmentShader.replace('void main(){',`void main(){
 float dist=distance(cameraPosition,W),fade=${visibility};${stipple}`)
const vary='varying vec2 st;varying float warmth;'
function enamel(body,veil=false){
 const vert=vary+'uniform float t;'+VERT.replace('P=position;',`
  st=uv;P=position;warmth=instanceColor.x;
  p.x+=instanceColor.y*p.y*p.y;
  ${veil?`p.x*=.84+instanceColor.y*4.;
  p.y+=.16*st.y*sin(st.x*13.+instanceMatrix[3].z);
  p.z+=st.y*st.y*.12*sin(t*.62+instanceMatrix[3].x+st.x*5.)*wind.z;`:''}`)
 return paint(ENGRAVE+LACE+vary+`
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-W);if(dot(v,n)<0.)n=-n;
  float opacity=1.,dist=distance(cameraPosition,W);
  vec3 dye=mix(mix(CYAN,PEARL,smoothstep(.12,.5,warmth)),mix(BLUSH,CORAL,.55),smoothstep(.5,.92,warmth));
  vec3 L=light(n);float lum=dot(L,vec3(.3,.5,.2));vec3 c=mix(mix(mix(ORBITAL,CYAN,.55),dye,.25),mix(dye,IVORY,.35)*1.15,smoothstep(.18,.8,lum))*(.62+.5*lum);c=mix(c,shine(mix(ORBITAL,CYAN,.3))*(.10+.5*lum),night*.75);
  vec3 vein=mix(mix(ORBITAL,CORAL,warmth)*.63,shine(mix(FOAM,mix(PEARL,BLUSH,.35),warmth))*.8,night);
  ${body}
  float fade=${visibility};
  ${veil?'opacity*=fade;if(opacity<.012)discard;':stipple}
  gl_FragColor=vec4(air(c,W),opacity);
 }`,{vert,side:T.DoubleSide,transparent:veil,depthWrite:!veil,forceSinglePass:true})
}
// Successive forks split the veins. Each pair encloses a fine hexagonal ground.
const fan=enamel(`
 float y=st.y,x=st.x+.009*sin(y*13.+st.x*17.)*y,veins=0.;
 for(int j=0;j<4;j++){
  float f=float(j),m=3.*exp2(f),a=.09+.21*f;
  float branch=abs(fract(x*m)-.5)-.25*smoothstep(a,a+.24,y);
  veins=max(veins,hair(branch,.55-.16*f)*smoothstep(a-.08,a,y)*(1.-smoothstep(a+.23,a+.29,y)));
 }
 float scallop=y-.936+.036*cos(st.x*24.*3.14159)+.025*sin(19.*x+warmth*10.);
 float hem=max(hair(scallop,.7),hair(scallop+.046,.2));
 float net=hexnet(vec2(x*(y+.17)*58.,y*40.),.058)*(1.-smoothstep(.012,.036,fwidth(x)+fwidth(y)));
 float stem=hair(x-.5,.8)*(1.-smoothstep(.06,.32,y));
 float rib=max(stem,max(veins,hem));
 opacity=(.26+.5*net+.8*rib+.24*smoothstep(.7,1.,y))*(1.-smoothstep(-.005,.005,scallop));
 c=mix(dye*.92+light(n)*.18,vein,rib*.82);c=mix(c,shine(mix(CYAN,dye,.4))*(.22+.3*y),night*(1.-rib)*.8);c+=shine(FOAM)*night*.2*net;
`,true)
const shell=enamel(`
 float a=st.x+.013*cos(st.y*6.283),r=isolines(a,.009,6.,.12);
 float seam=hair(st.y-.5,.6),lip=hair(st.x-.985,1.3);
 c*=.81+.16*cos(a*138.);
 c=mix(c,vein,.54*r+.35*seam);c+=mix(IVORY,shine(IVORY),night)*lip*.7;
`)
const dial=enamel(`
 float u=st.x,band=st.y;
 float edge=max(hair(band-.15,.6),hair(band-.86,.6));
 float tick=max(isolines(u,.00625,4.,.04)*step(band,.38),isolines(u,.03125,9.,.23)*step(band,.65));
 c=mix(c,vein,max(edge,tick)*.92);
`)
const valve=enamel(`
 float rib=isolines(st.x,.05,6.,.25),growth=isolines(st.y+.012*sin(st.x*125.),.033,5.,.04);
 c=mix(c,vein,.38*rib+.18*growth);c+=IVORY*.56*hair(st.y-.965,.5);
`)
const fanShape=surface((u,v)=>{
 const a=(u-.5)*2.36*(.42+.58*v),r=2.7*v
 return [sin(a)*r*.77,cos(a)*r-.14+.53*v,.21*sin(a*8)*v+.32*a*a]
},32,9)
const whorl=surface((u,v)=>{
 const a=(u-1)*tau*2.35+.41,r=1.48*exp((u-1)*2.35),b=v*tau
 const d=r*(1+.46*cos(b))
 return [d*cos(a),1.01+d*sin(a),.58*r*sin(b)]
},80,12)
const scale=surface((u,v)=>{
 const a=u*tau,r=1.78+.28*v
 return [r*cos(a),.04+r*sin(a),.088*sin(PI*v)]
},80,4)
const oyster=mergeGeometries([-.3,1.13].map(tilt=>surface((u,v)=>{
 const a=(u-.5)*2.45,r=v*(1.9+.034*cos(u*tau*20)),h=Math.sign(tilt)*(.26+.043*cos(u*tau*20))*sin(PI*v)
 return [r*sin(a)*.78,.42+r*cos(a)*sin(tilt)+h*cos(tilt),r*cos(a)*cos(tilt)-h*sin(tilt)]
},40,7)))

export function meadow({scene,cam,xyz,height,walk,sea}){
 let seed=638
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const beds=[],filaments=[],view=new T.Frustum(),vp=new T.Matrix4()
 cam.layers.enable(2)
 function bed(geometry,material,layer=3){
  const sites=[]
  beds.push({geometry,material,layer,sites})
  return (x,y,z,size,yaw,warmth,lean=0)=>{
   const m=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(size,size,size)).setPosition(x,y,z)
   sites.push({m,tint:new T.Color(warmth,lean,0),bounds:new T.Sphere(new T.Vector3(x,y,z),3.7*size)})
   return m
  }
 }
 const grow=[bed(fanShape,fan,2),bed(whorl,shell),bed(scale,dial),bed(oyster,valve)]
 const lamp=bed(new T.SphereGeometry(1,24,16),pearl),bud=bed(new T.SphereGeometry(1,14,9),pearl,2)
 // Weighted species lists, from Terminal to Waiting Room. 4 is the pearl reed.
 const mix=['02014','00134','22104','04043','24201','33104','00423','11324']
 for(let i=0;i<8;i++){
  const lines=[],centres=[],warm=[.85,.16,.64,.98,.08,.54,.31,.76][i]
  function clear(a,b,pad){
   if(hypot(a,b)<14+pad||hypot(abs(a)-20,b+.48)<6.3+pad||hypot(a,b+26)<8+pad)return false
   if(b<0&&abs(a)<[16,19,10,11,10,14,12,14][i]+pad)return false
   const [x,z]=xyz(i,a,b)
   return walk(x,z)>3.15+pad&&height(x,z)>sea-.12
  }
  for(let tries=0;tries<460&&centres.length<21;tries++){
   const a=68*rand()-34,b=rand()*65-32
   if(!clear(a,b,1.9)||centres.some(([u,v])=>hypot(a-u,b-v)<6))continue
   centres.push([a,b])
   const [cx,cz]=xyz(i,a,b),dx=height(cx+1,cz)-height(cx-1,cz),dz=height(cx,cz+1)-height(cx,cz-1)
   const theta=Math.atan2(dx,dz),turn=theta+i*PI/4
   const main=+mix[i][Math.floor(rand()*5)]
   for(let j=0;j<6;j++){
    const d=j?(j%2?1:-1)*(1.36+j*.84):0
    const u=a+d*cos(turn)+rand()-.5,v=b-d*sin(turn)+rand()-.5
    const type=j?(rand()<.52?4:rand()<.47?0:main):main
    const size=j?.24+.43*rand():.74+.68*rand()
    if(!clear(u,v,type===4?.53:1.75*size))continue
    const [x,z]=xyz(i,u,v),y=height(x,z),yaw=theta+rand()*1.7-.85
    if(type===4){
     for(let l=0;l<11;l++){
      const q=rand()*tau,h=(1.34+rand()*2.2)*size,s=.27+rand()*1.34
      const stem=t=>[x+size*(s*cos(q)*t*t+.5*(sin(t*3+q)-sin(q))*t),y-.14+t*h,z+size*s*sin(q)*t*t]
      strand(lines,stem,7,.013*size,{tone:l%6?.91:2})
      bud(...stem(1),(.045+.062*rand())*size,0,warm)
     }
    }else{
     const m=grow[type](x,y,z,size,yaw,warm+.16*(rand()-.5),type===3?0:(rand()-.5)*.11)
     if(type===3)lamp(...new T.Vector3(0,.67,.95).applyMatrix4(m).toArray(),size*.46,0,warm)
    }
   }
  }
  // Low tufts between the high-water mark and the first sounding.
  for(let j=0;j<320;j++){
   const a=35*sin(j*12.23),b=37*cos(j*2.7),[x,z]=xyz(i,a,b),y=height(x,z)
   if(y<sea-.5||y>sea+.12||walk(x,z)<4||abs(a)<16||hypot(abs(a)-20,b+.48)<7)continue
   for(let l=0;l<9;l++){
    const q=l*2.4,h=.58+.41*cos(q+j)
    strand(lines,t=>[x+t*(.63*cos(q)+.23*sin(7*t+q)),y-.13+t*h,z+t*.53*sin(q)],7,.028,{tone:l%3?.48:.93})
   }
  }
  if(lines.length){
   const o=threads(scene,lines);o.layers.set(2);filaments.push(o)
   o.material.fragmentShader=o.material.fragmentShader.replace('clamp(a,0.,1.)','clamp(a,0.,1.)*(1.-smoothstep(54.,72.,r))')
  }
 }
 for(const b of beds){
  const o=b.mesh=new T.InstancedMesh(b.geometry,b.material,b.sites.length)
  o.layers.set(b.layer);o.frustumCulled=false;scene.add(o)
  if(b.material===fan)o.renderOrder=2
 }
 // Cull individual colonies before uploading the visible prefixes. Only the main eye sees the lace.
 return ()=>{
  cam.updateMatrixWorld()
  view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  for(const b of beds){
   const o=b.mesh;o.count=0
   for(const p of b.sites){
    if(p.bounds.distanceToPoint(cam.position)>72||!view.intersectsSphere(p.bounds))continue
    if(b.material!==pearl)o.setColorAt(o.count,p.tint)
    o.setMatrixAt(o.count++,p.m)
   }
   o.visible=o.count>0
   if(o.visible){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
  }
  for(const o of filaments)o.visible=o.geometry.boundingSphere.distanceToPoint(cam.position)<72
 }
}

// In the shallows a wreath of foam shelters a still patch of the sky.
// Draw on the moving water itself so the rim always meets the tide.
export const shallows=`
 if(dep<3.2&&dist<46.){
  vec2 cell=floor(x/8.),p=fract(x/8.)-.5;
  float seed=hash(cell);
  p-=.31*(vec2(seed,hash(cell+7.))-.5);
  p*=vec2(3.2,4.1);
  float q=atan(p.y,p.x),r=length(p)+.036*sin(5.*q+seed*17.)+.02*sin(9.*q+t*.44);
  float lace=max(hair(r-.91,.54),hair(r-.96,.13));
  lace=max(lace,hair(r-.81-.066*cos(24.*q),.21)*(1.-smoothstep(.02,.07,fwidth(r))));
  float edge=smoothstep(.04,.44,dep)*(1.-smoothstep(1.3,3.2,dep))*(1.-smoothstep(24.,46.,dist))*smoothstep(.38,.56,seed);
  vec3 glass=here(reflect(-eye,vec3(0.,1.,0.)),.8);
  col=mix(col,glass,edge*.84*(1.-smoothstep(.77,.91,r)));
  col+=edge*lace*mix(IVORY,shine(FOAM)*.58,night);
  foam+=.47*hair(l-.54,.26)*(1.-smoothstep(.05,.71,dep));
 }`
