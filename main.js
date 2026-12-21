import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
const $=s=>document.getElementById(s), pi=Math.PI, tau=2*pi, V=T.Vector3, R=108, arc=pi/4
const names=['The Terminal','The Archive','The Observatory','The Garden','The Exchange','The Pool','The Cathedral','The Waiting Room']
const verbs=['Wake the signal','Catch a frame','Align the orbit','Tune the light','Receive a pulse','Touch the reflection','Pluck the thread','Delay the dawn']
const words=['A note below the threshold of hearing.','A second of summer, saved twice.','Your shadow falls across a smaller moon.','Light turns to sound.','The line is open.','For one second, gravity forgets you.','The room remembers your voice.','One minute until the end of sleep.']
const pos=Array.from({length:8},(_,i)=>[0,i===0?2:1.79,i===6?-8:0])
const pitches=[.043,.24,.25,.147,.26,.12,.206,.123]
const ren=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',canvas:$('view')})
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.046,185)
scene.fog=new T.FogExp2(0x688eba,.0128)
const hemi=new T.HemisphereLight(0xffecf4,0x839ff5,1.07),sun=new T.DirectionalLight(0xffdbc8,1.9)
scene.add(hemi,sun,sun.target)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.4,far:70});sun.shadow.normalBias=.021;sun.shadow.bias=-.00016
const fill=new T.PointLight(0xff8066,18,8);scene.add(fill)
function mesh(g,m,par=scene,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o
}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,36,22)
function box(x,y,z,w,h,d,m,p){const o=mesh(cube,m,p,x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;return o}
function basic(c,intensity=1){return new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(intensity)})}
function surface(color,shininess=28){return new T.MeshPhongMaterial({color,shininess,specular:0x443451})}
const rose=basic(0xff947b,2.6),ivory=surface(0xeecfcd),glass=surface(0x597bbe),navy=surface(0x344f91),blue=basic(0x9ae3ff,1.55),gold=basic(0xffdebc,1.84)
const time={value:0}
let seed=32;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const sky=mesh(new T.SphereGeometry(169,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:time},
vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 dir;uniform float t;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 f=fract(p);vec2 b=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),mix(hash(b+vec2(0,1)),hash(b+1.),f.x),f.y);}
void main(){vec3 v=normalize(dir);float h=v.y;float a=atan(v.x,v.z);vec2 p=vec2(9.*v.x+v.z*7.,h*42.+v.z*3.);float c=.6*n(p)+.26*n(p*2.6)+.14*n(p*7.);
vec3 col=mix(vec3(.044,.148,.342),vec3(.009,.018,.047),smoothstep(.04,.44,h));
col=mix(col,vec3(.014,.008,.029),smoothstep(.47,.95,h));
col+=vec3(.531,.285,.209)*exp(-abs(h-.034)*13.)*(.64+c*.6);
col+=vec3(.18,.244,.28)*exp(-abs(h+.005)*70.);
col+=vec3(.246,.156,.138)*smoothstep(.48,.85,c)*exp(-abs(h-.096)*6.);
col=mix(col,vec3(.043,.128,.318),smoothstep(.0,.36,-h));gl_FragColor=vec4(col,1.);}`}))
const pts=[],colors=[]
for(let i=0;i<11500;i++){const a=rand()*tau,h=rand()*.96+.04,r=Math.sqrt(1-h*h);pts.push(96*r*Math.sin(a),96*h,96*r*Math.cos(a));const k=rand()**5*3+.14;colors.push(k,k*.84,k*.94)}
let sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(pts,3));sg.setAttribute('color',new T.Float32BufferAttribute(colors,3))
const stars=new T.Points(sg,new T.PointsMaterial({size:1.38,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.79,blending:T.AdditiveBlending,fog:false,depthWrite:false}));scene.add(stars)
function canvasTex(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const halo=canvasTex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [a,b] of [[0,1],[.12,.67],[.33,.27],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+b+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(p,x,y,z,s,color=0xff907a,opacity=.55){
 let o=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));o.scale.setScalar(s);o.position.set(x,y,z);p.add(o);return o}
const env=canvasTex(512,256,c=>{let g=c.createLinearGradient(0,0,0,256);['#201d46','#7799ee','#fff4eb','#e39bcd','#243567','#496cb5'].forEach((k,j)=>g.addColorStop(j/5,k));c.fillStyle=g;c.fillRect(0,0,512,256);for(let j=0;j<12;j++){c.fillStyle='#fff8df';c.fillRect(rand()*512,rand()*153,rand()*78,5+rand()*16)}});env.mapping=T.EquirectangularReflectionMapping

const rooms=[],beacons=[],orbMat=basic(0xfff1d8,1.97),small=new T.SphereGeometry(1,9,6),med=new T.SphereGeometry(1,17,12)

function label(p,txt,x,y,z,width,rot=0){
 let tex=canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#fff4e5';c.font='bold 64px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2,990)})
 let o=mesh(new T.PlaneGeometry(width,width/8),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),p,x,y,z);o.rotation.y=rot;return o
}
function tor(p,x,y,z,r,t,m){return mesh(new T.TorusGeometry(r,t,8,90),m,p,x,y,z)}
function xyz(i,x,z){let a=i*arc;return [Math.sin(a)*(R-z)+Math.cos(a)*x,-Math.cos(a)*(R-z)+Math.sin(a)*x]}
function local(i,x,z){let a=i*arc;return [Math.cos(a)*x+Math.sin(a)*z,R-Math.sin(a)*x+Math.cos(a)*z]}

// Tidelands. All elevation, path painting, map and collision samples share one height field.
const {sin,cos,hypot,abs,min,max,floor}=Math,clamp=T.MathUtils.clamp
const smooth=(a,b,t)=>{let q=clamp((t-a)/(b-a),0,1);return q*q*(3-2*q)}
const mix=(a,b,t)=>a+(b-a)*t
const SEA=-2.25,extent=152,N=400,step=extent*2/N,road=R-11,sz=N+1
const terrain=new T.PlaneGeometry(304,304,N,N);terrain.rotateX(-pi/2)
const attr=terrain.attributes.position,heights=new Float32Array(sz*sz),rgb=new Float32Array(3*sz*sz),depths=new Uint8Array(sz*sz),paths=new Float32Array(sz*sz)
const biomes=[0x234485,0x403567,0x485797,0x5364a2,0x402d60,0x1c4287,0x747ac4,0x9f7496].map(x=>new T.Color(x))
const sand=new T.Color(0x758ed0),trail=new T.Color(0xa693c5),cliff=new T.Color(0x575b88)
const backs=[8,22,6,13,6,18,19,9.3]
function noise(x,y){
 let a=floor(x),b=floor(y),u=smooth(0,1,x-a),v=smooth(0,1,y-b)
 function h(a,b){let m=Math.imul(a,374761393)+Math.imul(b,668265263);m=Math.imul(m^(m>>>13),1274126177);return ((m^(m>>>16))>>>0)/2147483648-1}
 return mix(mix(h(a,b),h(a+1,b),u),mix(h(a,b+1),h(a+1,b+1),u),v)
}
const landid=(x,z)=>(Math.round(Math.atan2(x,-z)/arc)+8)%8
const lane=(b)=>20+1.4*sin(.24*b)
function roadR(a){return road+1.6*sin(8*a)**2+1.62*sin(16*a)**2}
function layout(x,z){
 let i=landid(x,z),[a,b]=local(i,x,z),r=hypot(x,z),theta=Math.atan2(x,-z)
 let n=noise(x*.089,z*.089),grain=noise(x*.21,z*.21)
 let bdist=hypot(a*.97,b*.837)+4*n+1.6*grain
 let ground=max(1- .383*max(0,bdist-23),.65-.402*max(0,r-13+n*2))
 let hill=(noise(x*.061+19,z*.072)*3.6+1.83*n+.54*grain+1.8)*smooth(15,24,bdist)*(1-smooth(28,39,bdist))
 let h=clamp(ground+hill,-7,7.5)
 let pad=max(abs(a)-10,-b-backs[i]-.68,b-10.5)
 h=mix(-.102,h,smooth(0,7,pad))
 let ring=abs(r-roadR(theta))
 let spoke=(i%2===0 && r<road+1)?abs(a):999
 let fork=min(hypot(abs(a)-lane(b),max(0,b-11,-b-23)),hypot(max(0,abs(a)-20),b+22))
 let walk=min(ring,spoke,fork)
 let plot=min(hypot(a-20,b+3),hypot(a+20,b+3),hypot(a,b+26))
 h=mix(h,.53,smooth(10,7.26,plot))
 if(fork<5)h=mix(h,.44,smooth(5,1.2,fork))
 if(ring<6)h=mix(h,-.077,smooth(6,1.66,ring))
 if(spoke<4&&r<road&&r>12)h=mix(h,min(.31,h),smooth(4,1,spoke))
 if(r<32)h=mix(h,.27,smooth(32,30,r))
 if(i===5||i===7||i===0)h=mix(h,-4.9,smooth(8,4,b)*smooth(19,13,abs(a)))
 return [h,walk,pad,i,ring,spoke]
}
const mapBase=document.createElement('canvas');mapBase.width=mapBase.height=sz
const mc=mapBase.getContext('2d'),mapData=mc.createImageData(sz,sz)
for(let j=0;j<attr.count;j++){
 let x=attr.getX(j),z=attr.getZ(j),[h,d,pad,i,ring,spoke]=layout(x,z)
 heights[j]=h;attr.setY(j,h);depths[j]=clamp(Math.round((h+7)*17),0,255);paths[j]=d
 let n=noise(x*.231,z*.231)
 let c=biomes[i].clone().lerp(cliff,smooth(2,6,h)).lerp(sand,smooth(.07,-1.97,h)).lerp(trail,smooth((ring<2?2.4:1.62)+.13*n,.77,d)*.91)
 c.multiplyScalar(1+n*.12+noise(x*1.29,z*1.29)*.04)
 c.toArray(rgb,j*3)
 const mapColor=(h<SEA?new T.Color(0x233c68).lerp(new T.Color(0x478baa),smooth(-6,-2,h)):c.clone().multiplyScalar(.73+.051*h)).convertLinearToSRGB()
 mapData.data.set([mapColor.r*255,mapColor.g*255,mapColor.b*255,255],j*4)
}
mc.putImageData(mapData,0,0)
terrain.setAttribute('color',new T.BufferAttribute(rgb,3));terrain.computeVertexNormals()
const earth=mesh(terrain,new T.MeshPhongMaterial({vertexColors:true,shininess:5,specular:0x131626}))
earth.receiveShadow=true
const heightTex=new T.DataTexture(depths,sz,sz,T.RedFormat);heightTex.magFilter=heightTex.minFilter=T.LinearFilter;heightTex.needsUpdate=true
function sample(array,x,z){
 let u=clamp((x+extent)/step,0,N-.00001),v=clamp((z+extent)/step,0,N-.00001),a=floor(u),b=floor(v),k=a+b*sz
 return mix(mix(array[k],array[k+1],u-a),mix(array[k+sz],array[k+sz+1],u-a),v-b)
}
const height=(x,z)=>sample(heights,x,z)
function bridge(r){return .414+1.33*sin(pi*clamp((r-31)/57,0,1))**2}
function underfoot(x,z){
 if(hypot(x,z)<31.18)return .47
 let h=height(x,z),r=hypot(x,z),i=landid(x,z),[a,b]=local(i,x,z)
 if(abs(a)<9.5&&b<11&&b>-backs[i]&&i!==7)h=max(h,-.008)
 if(i%2===0&&abs(a)<2.272&&r>=30.5&&r<=88.62)h=max(h,bridge(r))
 return h
}
const secrets=[],motions=[],discoveries=['You can hear the space between two keystrokes.','The missing frame shows you asleep.','Light from a sun that went out yesterday.','There is a pearl inside every frequency.','Someone is breathing on the line.','Below you, the sky is still awake.','The thread unravels into a single note.','Departure delayed by one more dream.']
const chrome=surface(0xaabcfb,92),shell=surface(0xe7b8c1,55),verm=surface(0xe87868,55),ink=surface(0x201d44)
for(let m of [chrome,shell,verm]){m.envMap=env;m.combine=T.MixOperation;m.reflectivity=m===chrome?.84:.22}
const flare=basic(0xe87868,2.7),pale=basic(0xffc6ba,1.2)
function pearl(p,x,y,z,r,m=chrome){let o=mesh(ball,m,p,x,y,z);o.scale.setScalar(r);return o}
function orbit(p,x,y,z,r,m=gold,w=.024,tilt=0,spin=0){let o=tor(p,x,y,z,r,w,m);o.rotation.set(tilt,0,spin,'ZXY');return o}
function line(p,pts,m,w=.025){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length*3,w,6,false)
 return mesh(g,m,p)
}
function batch(p,g,m,count,f){
 let o=new T.InstancedMesh(g,m,count),a=new T.Object3D()
 for(let j=0;j<count;j++){f(a,j);a.updateMatrix();o.setMatrixAt(j,a.matrix)}
 p.add(o);return o
}
function dots(p,n,f,m=gold){return batch(p,small,m,n,(o,j)=>{let [x,y,z,r]=f(j);o.position.set(x,y,z);o.scale.setScalar(r)})}
function drift(o,h=.3,s=.35){let y=o.position.y;motions.push(t=>o.position.y=y+h*sin(t*s))}
function planet(p,x,y,z,r){
 const m=new T.ShaderMaterial({vertexShader:`varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 n;
 void main(){vec3 a=normalize(n);float h=a.y+.014*sin(a.x*5.);float b=.55+.07*sin(h*22.)+.045*sin(h*111.)+.028*sin(h*310.);
 float l=smoothstep(-.62,.87,dot(a,vec3(-.61,.68,.42)));
 vec3 c=mix(vec3(.042,.048,.113),mix(vec3(1.,.088,.098),vec3(1.5,.87,.62),b+h*.34),pow(l,1.6));
 c+=vec3(.83,.29,.33)*pow(1.-abs(a.z),2.6);gl_FragColor=vec4(c,1.);}`})
 let o=mesh(new T.SphereGeometry(r,100,64),m,p,x,y,z);o.rotation.z=.27
 for(let j=0;j<27;j++)orbit(p,x,y,z,r*(1.19+j*.034+(j>15?.11:0)),j%5===0?gold:j%2?verm:shell,r*(j%6?.006:.017),1.36,.27)
 glow(p,x,y,z,r*5,0xff9589,.46)
}

// PHASE II • nacre, suspended textile and the six Atlas forms
const nacre=new T.ShaderMaterial({
 vertexShader:`varying vec3 n;varying vec3 eye;
 void main(){vec4 p=vec4(position,1.);
 vec3 nn=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;nn=mat3(instanceMatrix)*nn;
 #endif
 vec4 a=modelViewMatrix*p;n=normalMatrix*nn;eye=-a.xyz;gl_Position=projectionMatrix*a;}`,
 fragmentShader:`varying vec3 n;varying vec3 eye;void main(){
 vec3 v=normalize(eye),N=normalize(n);float z=clamp(dot(v,N),0.,1.);
 float l=dot(N,vec3(-.52,.74,.4));float f=1.-z;
 vec3 c=mix(vec3(.045,.104,.255),vec3(1.14,.92,.77),smoothstep(-.66,.75,l));
 c+=.092*cos(13.*z+N.x*3.+N.y*6.+vec3(1.3,3.6,5.1));
 c=mix(c,vec3(1.32,.428,.31),.77*exp(-pow(abs(N.y+.57-.27*N.x)*5.,2.))*z);
 c=mix(c,vec3(.47,.84,1.),exp(-pow(abs(N.y-.25-.24*N.x)*4.,2.))*.44);
 float a=dot(N,normalize(vec3(-.43,.61,.75)));
 c+=vec3(1.,.92,.77)*(pow(f,2.)*1.17+.32*pow(max(a,0.),12.)+2.8*pow(max(a,0.),156.));
 gl_FragColor=vec4(mix(c,vec3(.23,.33,.56),smoothstep(33.,112.,length(eye))),1.);}`
})
const stage=new T.Group();scene.add(stage)
const formNames=['Pearl','Thread','Orbit','Veil','Ripple','Horizon']
const forms=[],tuned=Array(6).fill(false)
let near=-1,studio=false
const brass=basic(0xffce9d,1.32)
const linen=new T.MeshBasicMaterial({color:0xffe4d0,transparent:true,opacity:.55,depthWrite:false})
function silk(parent,x,y,z,w,h,rot,offset){
 let mat=new T.ShaderMaterial({uniforms:{t:time,phase:{value:offset}},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`uniform float t,phase;varying vec2 s;varying float shade;
 void main(){s=uv;float a=t*.47+phase+s.x*6.;float b=17.*s.x+4.*s.y+phase+sin(a);
 vec3 p=position;p.y+=sin(a+s.y)*1.22+.27*cos(b);p.z+=1.38*sin(a*.91)+.87*sin(b)+.15*sin(b*3.);
 shade=.5+.5*cos(b);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 s;varying float shade;void main(){
 float trim=smoothstep(.47,.495,abs(s.y-.5));
 float fibres=.5+.5*sin(s.y*480.+sin(s.x*19.));
 vec3 tint=mix(vec3(.135,.245,.52),vec3(1.22,.68,.57),shade);
 gl_FragColor=vec4(tint+trim*.78,(.21+.33*shade+.18*fibres+trim*.34)*smoothstep(0.,.095,min(s.x,1.-s.x)));}`})
 let o=mesh(new T.PlaneGeometry(w,h,130,18),mat,parent,x,y,z);o.rotation.y=rot
}
function lace(p,r,z,h){
 let pts=[]
 for(let k=0;k<20;k++)for(let j=0;j<=300;j++){
 const a=j*pi/300,s=sin(a*22+k*.25),rad=r+s*.64+.063*k
 let v=new V(rad*cos(a),rad*sin(a)*h,z+.55*cos(a*22+k*.25))
 if(j)pts.push(...lastPt.toArray(),...v.toArray())
 var lastPt=v
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));p.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0xffedd7,transparent:true,opacity:.49})))
 dots(p,177,j=>{let a=j*pi/176,b=r+.64*sin(a*22);return [b*cos(a),b*sin(a)*h,z+.55*cos(a*22),j%8?.044:.158]},nacre)
}
function dial(parent,x,z,r){
 for(let j of [0,.17,.81])orbit(parent,x,.501,z,r+j,j===0?brass:chrome,j===0?.032:.018,pi/2)
 dots(parent,96,j=>[x+r*cos(j*tau/96),.54,z+r*sin(j*tau/96),j%8?.036:.087],nacre)
}
const floorMat=new T.MeshPhongMaterial({color:0x233d69,shininess:50,envMap:env,combine:T.MixOperation,reflectivity:.17})
mesh(new T.CylinderGeometry(31.15,31.6,3.2,160),floorMat,stage,0,-1.13,0).receiveShadow=true
for(let r of [7.4,15,28,30])dial(stage,0,0,r)
for(let i=0;i<6;i++){
 const a=i*tau/6,p=new T.Group(),s=new T.Group()
 p.rotation.y=pi+a;p.position.set(21*sin(a),0,21*cos(a));stage.add(p);p.add(s)
 s.position.y=5.85
 dial(p,0,0,5.26)
 const tag=label(p,'0'+(i+1)+'    /    '+formNames[i].toUpperCase().split('').join(' '),0,1.37,3.87,3.75)
 const mark=pearl(p,0,.82,4.42,.154,flare)
 glow(p,0,.88,4.42,1.61,0xff7959,.72)
 const halo=orbit(p,0,.56,0,5.11,rose,.052,pi/2)
 forms.push({p,s,mark,halo,tag})
 if(i===0){
 mesh(new T.SphereGeometry(3.47,96,64),nacre,s)
 for(let j=0;j<22;j++)orbit(s,0,0,0,6.28+j*.058,j%7?linen:brass,.012,1.34+j*.006,.36)
 for(let j=0;j<3;j++)orbit(s,0,0,0,5.4+j*.92,linen,.014,.83*j,-.55)
 let strand=new T.Group();strand.rotation.set(1.35,0,.36,'ZXY');s.add(strand)
 let beads=dots(strand,196,j=>[7.66*cos(j*tau/196),7.66*sin(j*tau/196),0,j%49?.049:.51],nacre)
 let moon=pearl(strand,0,0,0,.54,verm)
 motions.push(t=>{beads.rotation.z=t*.071;moon.position.set(7.97*cos(1+t*.18),7.97*sin(1+t*.18),0)})
 }else if(i===1){
 for(let k=0;k<25;k++){
 let path=Array.from({length:65},(_,j)=>{let u=j/64,a=u*10+k*.149;return new V(14*u-7,3*sin(a)+k*.086-1,2*cos(a))})
 const o=line(s,path,k%5?linen:rose,k%5?.025:.063)
 if(k%4===0){const b=pearl(s,0,0,0,.27,nacre);motions.push(t=>o.geometry.parameters.path.getPoint(.5+.499*sin(t*.47+k),b.position))}
 }
 }else if(i===2){
 for(let k=0;k<9;k++){const o=orbit(s,0,0,0,3+k*.47,k%3?chrome:rose,.079,.8,.23*k)
 pearl(o,3+k*.47,0,0,.41,nacre);motions.push(t=>{o.rotation.x=1.18+.46*cos(t*.21+k);o.rotation.z=k*.36+t*.16})}
 pearl(s,0,0,0,1.27,nacre)
 }else if(i===3){
 for(let j=0;j<4;j++){silk(s,0,j-2,-j*.8,14,6,.044*j,j*.95);lace(p,5,-j*.78,1.83)}
 }else if(i===4){
 for(let j=0;j<14;j++){let r=orbit(s,0,0,0,1,j%3?blue:brass,.013,pi/2)
 motions.push(t=>{let u=(j+t*1.22)%14/14;r.scale.setScalar(.04+6.41*u);r.position.y=-5+Math.pow(1-u,3)*9.4})}
 pearl(s,0,4.86,0,.78,nacre)
 }else{
 let disk=mesh(new T.CircleGeometry(4.53,120),new T.ShaderMaterial({
 side:T.DoubleSide,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){if(v.y<.49&&fract(v.y*22.)<.82-v.y*1.54)discard;
 gl_FragColor=vec4(mix(vec3(1.35,.074,.058),vec3(1.44,1.,.67),v.y*v.y),1.);}`}),s)
 for(let k=0;k<23;k++){let d=k*.23;box(0,-d,-1,16,.04,.1,k%4?chrome:brass,s)}
 orbit(s,0,0,0,6.16,gold,.037)
 glow(s,0,0,1,23,0xffb084,.62)
 }
}
for(let j=0;j<6;j++){
 const a=(j+.5)*pi/3
 silk(stage,28*sin(a),7,28*cos(a),14,7,a,j)
}
function animateAtelier(t){
 for(let [i,{s,p,mark,halo}] of forms.entries()){
 let d=hypot(player.x-p.position.x,player.z-p.position.z),v=1-smooth(3,13,d)
 s.position.y=5.85+.196*sin(t*.72+i)+v*.22+(tuned[i]?.55:0)
 s.rotation.y=.12*sin(t*.37+i)+.25*v+(tuned[i]?.35*sin(t*.85):0)
 halo.visible=tuned[i]||v>.62;mark.material=tuned[i]?blue:flare
 }
}
motions.push(animateAtelier)
function atelier(i=0){
 const a=i*pi/3
 warp((4-Math.round(a/arc)+8)%8);player.set(7.3*sin(a),2.71,7.3*cos(a));yaw=pi+a;pitch=.267
 studio=true;near=-1;announce()
}
function activate(){
 tuned[near]=!tuned[near];let n=tuned.filter(Boolean).length
 note(notes[near]);note(notes[near]*1.5,.24)
 toast(n===6?'All six voices joined. Ascend at the Axis to hear the chord.':formNames[near]+(tuned[near]?' tuned':' released')+'   /   '+n+' of 6')
}

for(let i=0;i<8;i++){
 let p=new T.Group();scene.add(p);rooms.push(p);let [x,z]=xyz(i,0,0);p.position.set(x,0,z);p.rotation.y=-i*arc
 if(i===6){for(let k=0;k<6;k++)lace(p,7,4-k*6,1.51)}
 if([0,1,2,3,4,6,7].includes(i))for(let sign of [-1,1]){
  silk(p,sign*(i===0?16:12),6,-9,28,7,sign*1.42,i+sign)
  dots(p,166,k=>[sign*10+1.72*cos(k*.12),5+2.92*sin(k*.12),7-k*.18,k%13?.045:.19],nacre)
 }
 if(i===5)for(let j=0;j<8;j++)orbit(p,0,.13,-12,j*1.4+1.2,linen,.033,pi/2)
 let q=new T.Group();p.add(q);q.position.set(...pos[i]);beacons.push(q)
 pearl(q,0,0,0,.147,flare);orbit(q,0,0,0,.356,gold,.017);glow(q,0,0,0,2.12,0xff473a,.94)
 let star=new T.Group(),a=i%2?-20:20;scene.add(star);let [u,v]=xyz(i,a,-.48);star.position.set(u,2.18,v)
 mesh(new T.OctahedronGeometry(.37),blue,star).scale.y=1.53;glow(star,0,0,0,3,0x81adff,.65);secrets.push(star)
 for(let dir of [-1,1]){
 let s=dir*20
 if(s!==a){
 dots(p,340,j=>[s+2.38*sin(j*.13),.22+j*.014,-.48+.32*cos(j*.4),.033+.044*rand()],gold)
 glow(p,s,2,-.48,6,0xff948a,.87)
 }
 for(let j=0;j<7;j++)orbit(p,s,2,-3,2.5+.23*j,j===3?blue:chrome,.036,.14*j,.4*j+i)
 dots(p,110,j=>[s+4*sin(j*.12),.7+.051*j,-3+4*cos(j*.12),.025+.065*(j%9===0)],shell)
 }
 // A string of pearls delineates the coast road.
 for(let sign of [-1,1])dots(p,80,j=>{let a=(j/80-.5)*arc,r=roadR(i*arc+a)+sign*1.78;return [r*sin(a),.22+.1*cos(j*pi/5),R-r*cos(a),j%10?.043:.144]},sign<0?blue:gold)
 if(i%2===0){
 batch(p,cube,glass,58,(o,j)=>{o.position.set(0,bridge(j+31)-.14,R-j-31);o.scale.set(4.58,.28,.975)})
 for(let s of [-1,1])line(p,Array.from({length:59},(_,j)=>new V(s*2.22,bridge(j+30.5)+.024,R-j-30.5)),gold,.045)
 for(let k=2;k<7;k++)orbit(p,0,1,R-20-k*10,4.3+k*.38,k%3?chrome:rose,k%3?.13:.048,.18*sin(k))
 }
 if(i===0){
 const cap=new RoundedBoxGeometry(1.49,1.05,1.49,2,.129)
 let keys=[],matrix=new T.Object3D()
 for(let j=0;j<25;j++)for(let k=-9;k<=9;k++){
 let X=1.59*k,Z=6.4-1.59*j
 keys.push([X,Z,.09+.17*cos(k*.59+j*.37)+max(0,abs(k)-4)*(.312+.18*sin(j*.59+k))])
 }
 const pads=new T.InstancedMesh(cap,shell,keys.length),marks=new T.InstancedMesh(cube,gold,keys.length)
 p.add(pads,marks);pads.receiveShadow=true;pads.castShadow=true
 keys.forEach(([x,z],j)=>pads.setColorAt(j,new T.Color(j%19===0||j%23===3?0xff5145:j%4?0xfff4e9:0xc6cafd)))
 pads.frustumCulled=marks.frustumCulled=false
 motions.push(t=>{if(!p.visible)return;keys.forEach(([x,z,h],j)=>{
 let y=h+.104*sin(x*.54+z*.42+t)-.34*(1-smooth(.22,2.1,hypot(player.x-x,player.z+R-z)))
 matrix.position.set(x,y,z);matrix.scale.setScalar(1);matrix.updateMatrix();pads.setMatrixAt(j,matrix.matrix)
 matrix.position.y=y+.53;matrix.scale.set(j%3?.29:.093,.014,j%3?.086:.37);matrix.updateMatrix();marks.setMatrixAt(j,matrix.matrix)
 });pads.instanceMatrix.needsUpdate=marks.instanceMatrix.needsUpdate=true})
 let sun=mesh(new T.CircleGeometry(12,120),new T.ShaderMaterial({vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;void main(){if(v.y<.53&&fract(v.y*25.)<.77-v.y*1.44)discard;gl_FragColor=vec4(mix(vec3(1.65,.032,.075),vec3(2.,1.22,.77),pow(v.y,2.3)),1.);}`}),p,0,10,-36)
 glow(p,0,10,-37,63,0xff6959,.79)
 for(let k=0;k<5;k++)orbit(p,0,10,-36,12.52+k*k*.36,k?rose:gold,.043)
 for(let d of [-1,1])for(let j=0;j<12;j++){
 let x=d*(6+j*.84),h=3+j*1.54
 box(x,h/2,-9-j*.83,.38,h,.75,chrome,p);box(x,h,-9-j*.83,.39,.13,.78,rose,p)
 }
 label(p,'S  Y  S    /    0  1        +        A  F  T  E  R    S  L  E  E  P',0,3.63,-4,8.4)
 }else if(i===1){
 let library=new T.Group();p.add(library);library.position.set(0,7,-11);library.rotation.z=.29
 let film=surface(0x82b5d1);film.envMap=env.clone();film.envMap.mapping=T.EquirectangularRefractionMapping;film.refractionRatio=.91;film.combine=T.MixOperation;film.reflectivity=.57;film.opacity=.6;film.transparent=true;film.depthWrite=false;film.side=T.DoubleSide
 for(let k=0;k<4;k++){
 let disk=new T.Group();library.add(disk);disk.rotation.x=.18*k
 function arrange(o,j){let a=j*tau/55,r=6+k*3.83,h=1.5+sin(7*a+k)
 o.position.set(r*sin(a),h*cos(a*4+k),r*cos(a));o.rotation.set(.21,a,.12);o.scale.set(1.37,2.38,.091)}
 batch(disk,cube,film,55,arrange)
 batch(disk,cube,k%2?blue:rose,55,(o,j)=>{arrange(o,j);o.position.y+=.86;o.scale.set(.94,.062,.146)})
 motions.push(t=>disk.rotation.y=t*(k%2?-.071:.057))
 }
 pearl(p,0,7,-11,3,ink);orbit(p,0,7,-11,3.18,blue,.075);glow(p,0,7,-8,11,0x717fff)
 }else if(i===2){
 planet(p,-2,16,-38,18)
 for(let k=0;k<16;k++)orbit(p,0,.18,-5,3+k*.88,k%3?shell:blue,.039,pi/2)
 for(let j=-6;j<=6;j++)drift(pearl(p,j*2.35,2+.065*j*j,-11+.17*j*j,.22+.16*(j%2===0)),.59,.61+j*.045)
 }else if(i===3){
 pearl(p,0,9,-22,4.7,gold);glow(p,0,9,-19,33,0xffac77,.98)
 for(let k=0;k<3;k++){
 let paths=[]
 for(let j=0;j<360;j++){
 let x=(rand()>.5?1:-1)*(1.5+rand()*18),z=6-rand()*32,h=.74+rand()**3*(2.4+abs(x)*.7)
 paths.push([x,z,h])
 }
 batch(p,new T.CylinderGeometry(.012,.059,1,6),[chrome,shell,blue][k],paths.length,(o,j)=>{let [x,z,h]=paths[j];o.position.set(x*.95,h*.5-.13,z);o.scale.y=h+.45;o.rotation.z=Math.atan2(.1*x,h)})
 dots(p,paths.length,j=>{let [x,z,h]=paths[j];return [x*.9,h,z,.052+.154*rand()]},[rose,chrome,gold][k])
 }
 }else if(i===4){
 for(let k=0;k<56;k++){
 let a=tau*k/56,pts=Array.from({length:31},(_,j)=>{let r=3.5+.05*(j-11)**2+1.57*sin(k*18+j*.27);return new V(r*cos(a+j*.122),j*1.66-2,-9+r*sin(a+j*.122))})
 let wire=line(p,pts,k%5?verm:flare,k%5?.078:.036)
 let pulse=pearl(p,0,0,0,.139,gold)
 motions.push(t=>wire.geometry.parameters.path.getPoint((k*.317+t*.093)%1,pulse.position))
 }
 }else if(i===5){
 for(let d of [-1,1])for(let j=0;j<36;j++){
 let x=d*(5.8+2.2*sin(j*.21))
 box(x,(j-7)*.42,-j*1.06,3.68,.28,1,shell,p)
 box(x,(j-7)*.42+.16,-j*1.06+.47,3.68,.022,.04,blue,p)
 }
 for(let j=0;j<43;j++)drift(pearl(p,rand()*28-14,.75+rand()**3*9,-4-rand()*24,.16+rand()**3*1.44,j%7?nacre:gold),.46,.35+rand()*.44)
 orbit(p,0,0,-21,10,blue,.11)
 }else if(i===6){
 for(let k=0;k<10;k++){
 let z=5-k*3.46
 for(let j=0;j<9;j++){
 let pts=Array.from({length:85},(_,l)=>{let a=l*pi/84,r=7.5+.52*sin(18*a+j*.48)+.126*j;return new V(r*cos(a),-.42+r*sin(a)*1.54,z+.62*cos(18*a+j*.48))})
 line(p,pts,j%4?shell:gold,j%4?.033:.047)
 if(j===3)dots(p,85,l=>[...pts[l].toArray(),l%4?.107:.232],chrome)
 }
 }
 pearl(p,0,5,-34,10,orbMat);glow(p,0,5,-24,39,0xffe6dd,.76)
 }else{
 for(let j=0;j<58;j++){
 let y=max(0,j-12)*.58,x=j<13?0:sin((j-12)*.12)*5
 box(x,y-.13,6-j*2.34,7,.25,2.12,shell,p)
 box(x,y,7-j*2.34,7,.054,.08,rose,p)
 for(let d of [-1,1])box(x+d*5,y+3,6-j*2.34,.083,15,.083,j%4?chrome:rose,p)
 }
 for(let k=0;k<8;k++)orbit(p,3.3,5.82,-36-k*.39,3.24+.27*k,k%2?rose:gold,.053)
 glow(p,3.3,5.82,-36,19,0xffddad,.82)
 let counter=label(p,'',0,4,-5,7)
 let prev=-1;motions.push(t=>{let n=59-floor(t)%59;if(prev===n)return;prev=n;let tex=counter.material.map,c=tex.image.getContext('2d');c.clearRect(0,0,1024,128);c.fillText('0 8    /    0 0 : '+String(n).padStart(2,'0'),512,64);tex.needsUpdate=true})
 }
}
// Hollow axis at the centre of the lagoon
for(let k=0;k<27;k++)orbit(scene,0,k*.8,0,2.46+.38*cos(k*.32),k%4?chrome:rose,.121,pi/2)
// A suspended, walkable score appears above the lagoon when the six voices agree.
const canticle=new T.Group();stage.add(canticle);canticle.position.y=19.14
mesh(new T.RingGeometry(5.82,18.25,160),new T.MeshPhongMaterial({color:0x82b5d1,transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false}),canticle).rotation.x=-pi/2
for(let x of [6,9,12,15,18])orbit(canticle,0,.014,0,x,brass,.028,pi/2)
for(let j=0;j<6;j++){
 let a=j*pi/3,choir=new T.Group();canticle.add(choir);choir.position.set(15*sin(a),0,15*cos(a));choir.rotation.y=a
 lace(choir,3.27,0,1.7);drift(pearl(choir,0,2.3,0,.7,nacre),.64,.4+j*.07)
}
let lastVoice=-1
function sing(){
 canticle.visible=tuned.every(Boolean)
 if(!balcony||!canticle.visible)return
 let voice=forms.findIndex(({p})=>hypot(player.x-p.position.x*15/21,player.z-p.position.z*15/21)<3)
 if(voice!==lastVoice&&voice>=0)note(notes[voice],0,.25)
 lastVoice=voice
}
motions.push(sing)
mesh(new T.CylinderGeometry(6,6,.17,96),shell,scene,0,19.05,0)
pearl(scene,0,24,0,3.28,flare);glow(scene,0,24,0,21,0xff8a7a)
for(let k=0;k<7;k++)orbit(scene,0,24,0,6+k*.99,k%2?blue:shell,.06,1.29,.39)
const dust=dots(scene,5300,()=>[rand()*280-140,rand()**2*31,rand()*280-140,rand()*.06],gold)
motions.push(t=>dust.position.y=.66*sin(t*.32))

const water=new Reflector(new T.PlaneGeometry(32,37),{color:0x416ca3,textureWidth:512,textureHeight:384,clipBias:.003})
water.position.set(0,.036,-10.5);water.rotation.x=-pi/2;rooms[5].add(water)
water.material.uniforms.clock=time
water.material.fragmentShader='uniform float clock;\n'+water.material.fragmentShader.replace('texture2DProj( tDiffuse, vUv )','texture2DProj( tDiffuse, vUv + vec4(0.006*sin(gl_FragCoord.y*.28+clock)+.004*cos(gl_FragCoord.x*.15+gl_FragCoord.y*.2+clock),.005*sin(gl_FragCoord.y*.36-clock),0.,0.)*vUv.w )')
// Planar reflection, refracted shallow colour and depth-sensitive foam.
const sea=new Reflector(new T.PlaneGeometry(636,636,360,360),{textureWidth:568,textureHeight:352,multisample:0,clipBias:.001})
sea.rotation.x=-pi/2;sea.position.y=SEA;scene.add(sea)
const reflectSea=sea.onBeforeRender,reflectPool=water.onBeforeRender
sea.onBeforeRender=function(r,s,c){const was=water.visible;water.visible=false;reflectSea.call(this,r,s,c);water.visible=was}
water.onBeforeRender=function(r,s,c){sea.visible=false;reflectPool.call(this,r,s,c);sea.visible=true}
const waveCode=`
uniform float t;
uniform sampler2D terrainH;
float bottomAt(vec2 x){return texture2D(terrainH,clamp((x/304.+.5)*(400./401.)+.5/401.,0.,1.)).r*15.-7.;}
void swell(inout vec3 d,inout vec2 grad,vec2 x,vec2 u,float k,float a,float speed){
 float p=dot(x,u)*k+t*speed;
 float c=cos(p),s=sin(p);
 d.xz+=u*a*.55*c;d.y+=s*a;grad+=u*k*a*c;
}
`
Object.assign(sea.material.uniforms,{t:time,terrainH:{value:heightTex}})
sea.material.vertexShader=waveCode+`
uniform mat4 textureMatrix;varying vec4 ref;varying vec3 P;varying vec2 slope;
void main(){
 vec3 w=(modelMatrix*vec4(position,1.)).xyz;
 vec3 d=vec3(0.);vec2 g=vec2(0.);
 swell(d,g,w.xz,vec2(.88,.475),.468,.31,1.72);
 swell(d,g,w.xz,vec2(-.24,.97),.754,.169,2.17);
 swell(d,g,w.xz,vec2(-.809,.588),1.16,.073,2.635);
 float f=.22+.78*smoothstep(-.3,3.,-2.25-bottomAt(w.xz));
 P=w+f*d*(1.-smoothstep(65.,132.,length(w.xz-cameraPosition.xz)));slope=g*f;ref=textureMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
sea.material.fragmentShader=waveCode+`
uniform sampler2D tDiffuse;varying vec4 ref;varying vec3 P;varying vec2 slope;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 x){
 vec2 a=floor(x),b=fract(x);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),b.x),b.y);
}
void main(){
 vec2 x=P.xz;float dep=max(0.,P.y-bottomAt(x));vec3 eye=normalize(cameraPosition-P);float dist=length(cameraPosition-P);
 vec3 d=vec3(0.);vec2 g=slope;float wind=noise(x*.51+t*.25);
 swell(d,g,x,vec2(.224,.975),2.82,.044,3.7);
 swell(d,g,x+wind,vec2(.82,.572),5.73,.018,5.14);
 swell(d,g,x+wind*.37,vec2(-.39,.921),10.72,.009,6.32);
 swell(d,g,x+wind*.185,vec2(.667,.745),19.24,.0036,8.14);
 g*=mix(.89,.3,smoothstep(18.,92.,dist));
 vec3 N=normalize(vec3(-g.x,1.,-g.y));
 vec3 dir=reflect(-eye,N);
 float f=.048+.87*pow(1.-clamp(dot(N,eye),.0,1.),4.);
 vec2 uv=clamp(ref.xy/ref.w+vec2(dot(g,vec2(viewMatrix[0].x,viewMatrix[2].x))*.072,g.y*.071+g.x*.04)+vec2(0.,(P.y+2.25)*.023),.006,.994);
 vec3 reflected=texture2D(tDiffuse,uv).rgb;
 vec3 body=mix(vec3(.05,.28,.5),vec3(.012,.06,.225),1.-exp(-.78*dep));
 body+=vec3(.056,.145,.203)*(wind+d.y+P.y+2.19);
 float glint=max(dot(dir,normalize(vec3(.16,.244,-1.))),0.);
 float spec=pow(glint,262.)*3.7+pow(glint,22.)*.383+pow(max(dot(dir,normalize(vec3(-.457,.35,.686))),0.),233.)*1.2;
 vec3 col=mix(body,max(reflected,vec3(.044,.106,.226)),f)+spec*vec3(1.,.686,.474);
 float l=noise(x*1.71+wind*2.+t*.25)*.6+.4*noise(x*6.78-t*.44);
 float foam=(1.-smoothstep(.11,.89,dep+l*.31))*(.51+.49*sin(dep*19.-t*2.+wind*9.));
 foam+=smoothstep(.29,.46,P.y+2.25)*smoothstep(.51,.87,l)*.46;
 col=mix(col,vec3(.901,.986,1.),clamp(foam*1.62*l,0.,1.));
 gl_FragColor=vec4(mix(col,vec3(.39,.436,.53),smoothstep(72.,161.,dist)),1.);
}`

const half=ren.extensions.has('EXT_color_buffer_float'),target=new T.WebGLRenderTarget(1,1,{type:half?T.HalfFloatType:T.UnsignedByteType,samples:ren.capabilities.maxSamples>=4?4:0})
const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const bloomA=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:target.texture.type}),bloomB=bloomA.clone()
const screenVS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const blur=new T.ShaderMaterial({uniforms:{tex:{value:null},dir:{value:new T.Vector2()},cut:{value:0}},vertexShader:screenVS,fragmentShader:`varying vec2 u;uniform vec2 dir;uniform float cut;uniform sampler2D tex;
void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){
 float f=float(i);float a=exp(-f*f*.064);vec3 v=texture2D(tex,u+dir*f).rgb;
 c+=max(v-vec3(cut),vec3(0.))*a;w+=a;}gl_FragColor=vec4(c/w,1.);}`})
const exposure={value:1},film={value:.05},halation={value:.48}
const fx=new T.ShaderMaterial({uniforms:{tint:{value:new V(1,1,1)},exposure,film,halation,blurred:{value:bloomB.texture},tex:{value:target.texture},px:{value:new T.Vector2()},t:time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tex;uniform sampler2D blurred;uniform vec3 tint;uniform float exposure,film,halation;uniform vec2 px;uniform float t;
void main(){
 vec2 e=(u-.5)*.0015;vec3 c=vec3(texture2D(tex,u+e).r,texture2D(tex,u).g,texture2D(tex,u-e).b);c+=texture2D(blurred,u).rgb*halation;c*=tint*exposure;
 c=(c*(1.89*c+.205))/(c*(1.87*c+.765)+.275);
 c=pow(max(c,vec3(0.)),vec3(.4545));
 float d=length(u-.5);c*=1.-.284*d*d;
 c=c*vec3(1.008,.995,.969)+vec3(.019,.014,.031);
 c+=film*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))+floor(t*9.)*.004))-.5);
 gl_FragColor=vec4(c,1.);
}`})
const quad=mesh(new T.PlaneGeometry(2,2),fx,post)
let yaw=0,pitch=0,current=0,steps=0,clock=0,drag=null,locked=false,finished=false,last=0,zone=-1,prompt=false,keys={},stick=[0,0],timer,ctx,master,muted=false
const notes=[392,493.88,587.33,659.25,587.33,493.88,440,392],found=Array(8).fill(false)
const player=new V()
function audio(){if(!window.AudioContext||muted)return;if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.37;master.connect(ctx.destination)}ctx.resume()}
let voices=[]
function score(dt){
 if(!ctx||muted)return
 if(!voices.length){
  for(let j=0;j<8;j++){
   let gain=ctx.createGain();gain.gain.value=0;gain.connect(master);voices.push(gain)
   for(let k of [.25,.5,.501,1.5]){
    let osc=ctx.createOscillator(),g=ctx.createGain();osc.frequency.value=notes[j]*k
    osc.type=k===.25?'triangle':'sine';g.gain.value=k>1?.016:.058
    osc.connect(g);g.connect(gain);osc.start()
   }
  }
 }
 voices.forEach((g,j)=>{let a=Math.atan2(player.x,-player.z)-j*arc
 g.gain.setTargetAtTime(Math.pow(max(0,cos(a)),8)*(.58+.31*sin(clock*.44+j)),ctx.currentTime,1.38)})
}
addEventListener('pointerdown',audio)
addEventListener('keydown',audio)
function note(f,offset=0,vol=.31,len=3.8){if(!ctx||muted)return;for(let [mult,g] of [[.5,.22],[1,1],[2,.24],[3.003,.072]]){let osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+offset;osc.frequency.value=f*mult;amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(vol*g,t+.025);amp.gain.exponentialRampToValueAtTime(.0001,t+len);osc.connect(amp);amp.connect(master);osc.start(t);osc.stop(t+len+.1)}}
function toast(msg,duration=4800){clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,duration)}
function refresh(){
 $('total').textContent=found.filter(Boolean).length+' / 8';$('collected').textContent=$('total').textContent+' notes'
 $('notes').innerHTML=found.map((v,i)=>'<i class="'+(v?'on':'')+'"></i>').join('')
 $('grid').innerHTML=''
 names.forEach((n,j)=>{const b=document.createElement('button');b.innerHTML='<img alt="" src="'+THUMBS[j]+'"><span>'+(found[j]?'✦ ':'0'+(j+1)+' ')+n+'</span>';b.onclick=()=>{closeMap();warp(j)};b.className=j===current?'selected':'';$('grid').append(b)})
}
let quietTimer
function announce(){
 document.body.classList.remove('quiet');clearTimeout(quietTimer)
 quietTimer=setTimeout(()=>document.body.classList.add('quiet'),clock<2?10000:3200)
}
function station(i){
 announce()
 current=i;zone=i;$('title').textContent=names[i];$('num').textContent='0'+(i+1)
 const [x,z]=xyz(i,0,-2);sun.position.set(x-10,20,z+9);sun.target.position.set(x,0,z);sun.target.updateMatrixWorld()
 rooms.forEach((r,j)=>{r.visible=Math.min(Math.abs(j-i),8-Math.abs(j-i))<=2})
 ren.shadowMap.needsUpdate=true
 fill.position.copy(rooms[i].localToWorld(new V(...pos[i])));fill.position.y+=.47;fill.intensity=[4,2,5,3,2,4,12,2][i]
 refresh()
}
function resetKeys(){keys={};stick=[0,0];$('knob').style.transform='';drag=null}
function warp(i){
 near=-1;studio=false;passage=-1;balcony=false;lift=false;jump=0;velocity=0;swim=false;sideQuest=false;prompt=false;
 const [x,z]=xyz(i,0,8.55);player.set(x,2.24,z);yaw=-i*arc;pitch=pitches[i];resetKeys();station(i);$('toast').hidden=true;clearTimeout(timer)
}
function advance(){
 if(!prompt||finished||direct)return
 audio()
 if(near>=0){activate();return}
 if(passage>=0){
 note(392);note(587.33,.19);warp(passage)
 $('view').animate([{filter:'brightness(5) blur(14px)'},{filter:'none'}],{duration:850});return
 }
 if(lift){
 balcony=!balcony;if(balcony&&tuned.every(Boolean)){tuned.forEach((_,j)=>note(notes[j],j*.24,.19,7));toast('Walk through the six arches. Return to the center to descend.')}let a=Math.atan2(player.x,-player.z);yaw=-a;pitch=balcony?-.38:-.09
 player.set(4.43*sin(a),balcony?21.38:2.63,-4.43*cos(a));resetKeys();note(392);note(balcony?784:196,.23);return
 }
 if(sideQuest){keeps[current]=true;note(notes[current]*1.5);note(notes[current]*2,.21);toast(discoveries[current]);chart();return}
 if(current===7&&found.every(Boolean)){
 finished=true;unlock();resetKeys();$('end').showModal();let t=0;notes.forEach((n,j)=>{note(n,t);note(j<4?196:146.83,t,.095);t+=[.48,.48,.72,.9,.48,.48,.78,1][j]});return
 }
 found[current]=true;note(notes[current]);refresh();toast(words[current]+(found.every(Boolean)?'   ✦   Play the lullaby at Gate 08.':''))
}
$('end').addEventListener('cancel',()=>{finished=false})
function unlock(){if(document.pointerLockElement)document.exitPointerLock()}
function closeMap(){$('atlas').close();resetKeys()}
function map(){if(finished||direct)return;document.body.classList.remove('hide');if($('atlas').open){closeMap();return}resetKeys();unlock();chart();$('atlas').showModal()}
$('map').onclick=map;$('close').onclick=closeMap;$('act').onclick=advance
$('home').onclick=()=>{closeMap();studio?atelier():warp(current)}
$('again').onclick=()=>{finished=false;$('end').close();if(ctx){master.gain.value=0;ctx.close();voices=[];ctx=master=null}tuned.fill(false);found.fill(false);keeps.fill(false);atelier()}
$('stay').onclick=()=>{finished=false;$('end').close()}
$('sound').onclick=()=>{muted=!muted;if(master)master.gain.value=muted?0:.37;$('sound').textContent=muted?'Sound off':'Sound on';if(!muted){audio();note(392,0,.12)}}
$('lock').onclick=()=>{closeMap();if(locked)unlock();else try{$('view').requestPointerLock()?.catch(()=>toast('Drag the view to look around.'))}catch{toast('Drag the view to look around.')}}
document.addEventListener('pointerlockchange',()=>{locked=!!document.pointerLockElement;$('lock').textContent=locked?'Esc · Release':'Mouse look';resetKeys()})
addEventListener('blur',resetKeys)
addEventListener('keydown',e=>{
 if(finished||exporting)return
 if(e.code==='KeyC'&&!e.repeat&&!$('atlas').open){toggleDirector();return}
 if(direct){
 if(e.code==='Escape'){toggleDirector();return}
 if(e.code==='KeyH'&&!e.repeat)$('fold').click()
 keys[e.code]=true;return
 }
 if(e.code==='KeyM'&&!e.repeat){map();return}
 if($('atlas').open)return
 if(e.code==='KeyE'&&!e.repeat)advance()
 if(e.code==='KeyR'&&!e.repeat)studio?atelier():warp(current)
 if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('hide')
 if(e.code.startsWith('Arrow'))e.preventDefault()
 keys[e.code]=true
})
addEventListener('keyup',e=>keys[e.code]=false)
function turn(dx,dy,s=.0036){if(exporting)return;yaw-=dx*s;pitch=T.MathUtils.clamp(pitch-dy*s,-1.42,1.32)}
document.addEventListener('mousemove',e=>{if(locked)turn(e.movementX,e.movementY,.0021)})
$('view').onpointerdown=e=>{if(exporting)return;if(locked){advance();return}drag={x:e.clientX,y:e.clientY,id:e.pointerId,d:0};$('view').setPointerCapture(e.pointerId)}
$('view').onpointermove=e=>{if(!drag||e.pointerId!==drag.id||locked)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;turn(dx,dy,e.pointerType==='touch'?.006:.004);drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy)}
$('view').onpointerup=e=>{if(drag&&drag.d<6)advance();drag=null}
$('view').onpointercancel=()=>drag=null
function joy(e){const b=$('pad').getBoundingClientRect();let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,r=Math.max(36,Math.hypot(x,y));stick=[x/r,-y/r];$('knob').style.transform='translate('+36*stick[0]+'px,'+(-36*stick[1])+'px)'}
$('pad').onpointerdown=e=>{$('pad').setPointerCapture(e.pointerId);joy(e)}
$('pad').onpointermove=e=>{if($('pad').hasPointerCapture(e.pointerId))joy(e)}
$('pad').onlostpointercapture=()=>{stick=[0,0];$('knob').style.transform=''}

function nearest(x,z){return (Math.round(Math.atan2(x,-z)/arc)+8)%8}
function valid(x,z){
 if(balcony)return hypot(x,z)>2.46&&hypot(x,z)<(tuned.every(Boolean)?18:5.63)
 if(hypot(x,z)>146||hypot(x,z)<3.36)return false
 return true
}
const keeps=Array(8).fill(false)
let balcony=false,lift=false,jump=0,velocity=0,sideQuest=false,swim=false,passage=-1
function hop(){if(direct)return;if(jump<.001&&!swim){velocity=6.3;jump=.012}}

function drawChart(c,s,large){
 c.fillStyle='#274471';c.fillRect(-300,-300,600,600);c.drawImage(mapBase,-extent,-extent,extent*2,extent*2)
 c.lineWidth=1.56;c.strokeStyle='#ffdcb6'
 for(let k=0;k<4;k++){c.beginPath();c.moveTo(...xyz(k*2,0,R-13));c.lineTo(...xyz(k*2,0,R-89));c.stroke()}
 c.beginPath();for(let j=0;j<=240;j++){let a=j*tau/240;c.lineTo(sin(a)*roadR(a),-cos(a)*roadR(a))}c.stroke()
 for(let i=0;i<8;i++){
  let [x,z]=xyz(i,0,0),a=secrets[i].position
  c.fillStyle=found[i]?'#ffdbaf':'#392957';c.beginPath();c.arc(x,z,large?7.5:4.6,0,tau);c.fill()
  c.fillStyle=found[i]?'#171635':'white';c.textAlign='center';c.textBaseline='middle';c.font='bold '+(large?9:6)+'px sans-serif';c.fillText(i+1,x,z+.35)
  c.fillStyle=keeps[i]?'#496b88':'#c5ffff';c.beginPath();c.moveTo(a.x,a.z-4);c.lineTo(a.x+3,a.z);c.lineTo(a.x,a.z+4);c.lineTo(a.x-3,a.z);c.fill()
 }
 c.fillStyle='#f6b488';c.beginPath();c.arc(0,0,7,0,tau);c.fill();c.fillStyle='#233d69';c.fillText('9',0,.5)
 for(let [j,{p}] of forms.entries()){c.fillStyle=tuned[j]?'#99ffff':'#ffceb2';c.beginPath();c.arc(p.position.x,p.position.z,3,0,tau);c.fill()}
 if(large){c.fillStyle='#f54f57';c.strokeStyle='white';c.lineWidth=1.3;c.beginPath();c.arc(player.x,player.z,4.6,0,tau);c.fill();c.stroke()}
}
function chart(){
 $('forms').textContent=tuned.filter(Boolean).length+' / 6 tuned'

 const c=$('chart'),g=c.getContext('2d');g.save();g.translate(320,320);g.scale(640/304,640/304);drawChart(g,640/304,true);g.restore()
 $('keeps').textContent=keeps.filter(Boolean).length+' / 8 keepsakes'
}
$('jump').onpointerdown=hop
addEventListener('keydown',e=>{if(!direct&&e.code==='Space'&&!e.repeat&&!finished&&!$('atlas').open){e.preventDefault();hop()}})
function coastUpdate(i,x,z,dt){
 let y=underfoot(player.x,player.z),r=hypot(player.x,player.z)
 if(i===0&&abs(x)<15.1&&z<7.2&&z>-32.4)y=max(y,.49+max(0,abs(x)/1.59-4)*(.312+.18*sin((6.4-z)*.37/1.59+x/1.59)))
 if(i===7&&z<7&&z>-37&&abs(x-5*sin(max(0,(6-z)/2.34-12)*.12))<3.52)y=max(y,max(0,Math.round((6-z)/2.34)-12)*.58)
 if(i===5&&z<0&&z>-31&&abs(abs(x)-(5.8+2.2*sin(-z*.21/1.06)))<1.85)y=max(y,(-z/1.06-7)*.42+.14)
 else if(i===5&&abs(x)<16&&z>-29&&z<8)y=.04
 passage=i===7&&z< -31&&z> -37&&abs(x-3.3)<3.1?0:hypot(x-(i%2?20:-20),z+.48)<2.46?(i+1)%8:-1
 lift=r<6
 if(balcony)y=19.14
 swim=y<SEA-1.18
 velocity-=17.8*dt;jump=max(0,jump+velocity*dt);if(!jump)velocity=0
 let floatY=SEA+1.04+.152*sin(clock*1.83+player.x*.41+player.z*.22)
 player.y+=(max(2.24+y,floatY)-player.y)*(1-Math.exp(-dt*13))
 cam.position.copy(player);cam.position.y+=jump
 water.visible=i===5&&Math.abs(z)<42
 let side=secrets[i]
 sideQuest=side.position.distanceTo(player)<3.09
 for(let j=0;j<8;j++){secrets[j].rotation.y=clock*.75;secrets[j].scale.setScalar(keeps[j]?.38:1);secrets[j].position.y=2.18+.13*sin(clock*2.2)}
 stage.visible=r<91
 studio=r<32
 near=studio&&!balcony?forms.findIndex(({p})=>hypot(player.x-p.position.x,player.z-p.position.z)<6.57):-1
 $('num').textContent=studio?'09':'0'+(i+1)
 const title=balcony?(tuned.every(Boolean)?'The Choir':'Apogee'):r<6?'The Axis':studio?'The Atelier':swim?'Open Water':r<82?'The Lagoon':names[i]
 if($('title').textContent!==title){$('title').textContent=title;announce()}
 if(Math.abs(sun.target.position.x-player.x)+Math.abs(sun.target.position.z-player.z)>14){
 sun.position.set(player.x-10,20,player.z+9);sun.target.position.set(player.x,0,player.z);sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true
 }
 motions.forEach(f=>f(clock));score(dt)
}

const held=k=>keys[k]?1:0
function update(dt){
 turn((held('ArrowRight')-held('ArrowLeft'))*dt*550,(held('ArrowDown')-held('ArrowUp'))*dt*406)
 const side=held('KeyD')-held('KeyA')+stick[0],fwd=held('KeyW')-held('KeyS')+stick[1],len=Math.hypot(side,fwd),s=dt*(swim?.66:1)*((keys.ShiftLeft||keys.ShiftRight)?11:5.65)/Math.max(1,len)
 const dx=s*(side*Math.cos(yaw)-fwd*Math.sin(yaw)),dz=s*(-fwd*Math.cos(yaw)-side*Math.sin(yaw))
 let n=Math.ceil(Math.hypot(dx,dz)/.095)
 for(let j=0;j<n;j++){
 if(valid(player.x+dx/n,player.z))player.x+=dx/n
 if(valid(player.x,player.z+dz/n))player.z+=dz/n
 }
 if(len>.1)steps+=s*2.6
 const i=hypot(player.x,player.z)<32?current:nearest(player.x,player.z);if(i!==zone)station(i)
 const [x,z]=local(i,player.x,player.z),[u,v,w]=pos[i]
 coastUpdate(i,x,z,dt);
cam.position.y+=len*.025*Math.sin(steps)
 cam.rotation.set(pitch,yaw,0,'YXZ')
 sky.position.copy(cam.position);stars.position.copy(cam.position)
 beacons.forEach((o,k)=>{o.position.y=pos[k][1]+Math.sin(clock*1.68)*.104;o.lookAt(cam.position);o.scale.setScalar(found[k]?.46:1)})
 prompt=near>=0||passage>=0||lift||sideQuest||Math.hypot(x-u,z-w)<[3.8,3.6,2.82,3.24,3.09,3.06,3.47,3.04][i]
 $('act').hidden=!prompt
 if(prompt)$('verb').textContent=near>=0?(tuned[near]?'Release ':'Tune ')+formNames[near]:passage>=0?'Cross to '+names[passage]:lift?(balcony?'Descend':'Ascend'):sideQuest?(keeps[i]?'Recall keepsake':'Take keepsake'):i===7&&found.every(Boolean)?'Play the lullaby':found[i]?'Replay note':verbs[i]
 const goal=found.every(Boolean)?7:found[i]?Array.from({length:8},(_,j)=>(j+i+1)%8).find(k=>!found[k]):i
 const [gx,gz]=xyz(goal,pos[goal][0],pos[goal][2]),a=Math.atan2(gx-player.x,player.z-gz)+yaw
 $('bearing').style.transform='rotate('+a+'rad)'
 $('dest').textContent=goal===i?(found.every(Boolean)?'Gate 08':verbs[i]):names[goal]
 $('distance').textContent=Math.round(Math.hypot(gx-player.x,gz-player.z))+' m'
}
let pixelBudget=1850000,average=0,frames=0
function resize(){
 if(exporting)return
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5,Math.sqrt(pixelBudget/(w*h)))
 ren.setPixelRatio(d);ren.setSize(w,h);cam.aspect=w/h;cam.fov=direct?+$('lens').value:w<h?78:62;cam.updateProjectionMatrix()
 target.setSize(Math.floor(w*d),Math.floor(h*d));bloomA.setSize(Math.ceil(w*d/3),Math.ceil(h*d/3));bloomB.setSize(bloomA.width,bloomA.height);fx.uniforms.px.value.set(1/(w*d),1/(h*d))
}
addEventListener('resize',resize)
// Camera rig. Keep the walking pose independent of the director.
let direct=false,exporting=false,stopRender=false,walking,frozen=false,preview=null
const rig=new V(),D=$('director')
$('visit').onclick=()=>{closeMap();atelier()}
$('directorBtn').onclick=$('leave').onclick=toggleDirector
$('fold').onclick=()=>{D.classList.toggle('compact');$('fold').textContent=D.classList.contains('compact')?'Open':'Fold'}
function toggleDirector(){
 if(exporting||finished)return
 unlock();resetKeys();document.body.classList.remove('hide')
 direct=!direct;document.body.classList.toggle('direct',direct);D.hidden=!direct
 stopPreview()
 if(direct){
  walking={yaw,pitch};rig.copy(cam.position);$('shots').value=-1;D.classList.remove('compact');$('fold').textContent='Fold'
 }else{
  yaw=walking.yaw;pitch=walking.pitch;forms.forEach(f=>f.tag.visible=true);beacons.concat(secrets).forEach(o=>o.visible=true);station(current);update(0)
 }
 resize()
}
const angles=[...names,...formNames.map(n=>'Atelier · '+n),'The Axis','Lagoon crossing','Open sea']
angles.forEach((n,j)=>$('shots').add(new Option(n,j)))
$('shots').onchange=()=>{
 stopPreview();let i=+$('shots').value
 if(i<0)return
 if(i<8){let [x,z]=xyz(i,0,8.55);rig.set(x,2.51,z);yaw=-i*arc;pitch=pitches[i]}
 else if(i<14){let a=(i-8)*pi/3;rig.set(sin(a)*7.6,2.84,cos(a)*7.6);yaw=pi+a;pitch=.23}
 else if(i===14){rig.set(-23,30,31);yaw=-.64;pitch=-.51}
 else if(i===15){rig.set(0,3.75,-48);yaw=pi;pitch=.15}
 else{rig.set(27,2,-143);yaw=0;pitch=-.098}
 $('shots').blur()
}
$('down').onclick=()=>rig.y=max(-1.1,rig.y-1.5)
$('up').onclick=()=>rig.y=min(88,rig.y+1.5)
$('freeze').onclick=()=>{frozen=!frozen;$('freeze').textContent=frozen?'Resume':'Freeze'}
function grade(){
 cam.fov=+$('lens').value;$('deg').textContent=cam.fov+'°';cam.updateProjectionMatrix()
 let n=$('light').selectedIndex
 sun.color.set([0xffdbc8,0xffcca1,0x92bcff,0xff9770][n]);hemi.color.set([0xffecf4,0xffe6cc,0x86aaff,0xffb0ac][n])
 fx.uniforms.tint.value.set(...[[1,1,1],[1.15,1.02,.85],[.59,.78,1.11],[1.28,.78,.73]][n])
 scene.fog.density=+$('fog').value;exposure.value=2**+$('ev').value;film.value=+$('grain').value;halation.value=+$('glow').value
}
allInputs()
function allInputs(){D.querySelectorAll('input,#light').forEach(e=>e.oninput=grade)}
$('resetLook').onclick=()=>{D.querySelectorAll('input').forEach(e=>e.value=e.defaultValue);$('light').selectedIndex=0;grade()}
function viewFrom(pos,y,p){
 forms.forEach(f=>f.tag.visible=false)
 cam.position.copy(pos);cam.rotation.set(p,y,0,'YXZ')
 sky.position.copy(pos);stars.position.copy(pos)
 const r=hypot(pos.x,pos.z)
 stage.visible=r<95
 rooms.forEach((o,j)=>{let d=hypot(pos.x-o.position.x,pos.z-o.position.z);o.visible=d<121})
 water.visible=rooms[5].visible&&pos.distanceTo(rooms[5].position)<54
 beacons.forEach(o=>o.visible=false);secrets.forEach(o=>o.visible=false)
 if(sun.target.position.distanceTo(pos)>12){sun.position.set(pos.x-10,pos.y+19,pos.z+9);sun.target.position.copy(pos);sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true}
 motions.forEach(f=>f(clock))
}
function fly(dt){
 if(preview){preview.elapsed+=dt;loopFrame(preview,preview.elapsed/preview.sec%1);return}
 let s=dt*(keys.ShiftLeft||keys.ShiftRight?19:5)
 let a=held('KeyD')-held('KeyA')+stick[0],b=held('KeyW')-held('KeyS')+stick[1]
 turn((held('ArrowRight')-held('ArrowLeft'))*dt*470,(held('ArrowDown')-held('ArrowUp'))*dt*390)
 rig.x+=s*(a*cos(yaw)-b*sin(yaw)*cos(pitch));rig.z-=s*(b*cos(yaw)*cos(pitch)+a*sin(yaw))
 rig.y=clamp(rig.y+s*(held('KeyE')-held('KeyQ')+sin(pitch)*b),-1.12,88)
 let scale=min(1,161/hypot(rig.x,rig.z));rig.x*=scale;rig.z*=scale
 viewFrom(rig,yaw,pitch)
}
function shot(){const w=+$('quality').value
 return {start:clock,elapsed:0,origin:rig.clone(),y:yaw,p:pitch,mode:$('move').selectedIndex,w,sec:w===640?3:w===1280?6:8,fps:w===640?12:24}}
function loopFrame(o,u){
 let a=tau*u,side=0,forward=0,up=0,y=o.y,p=o.p
 if(o.mode===0){side=sin(a)*2.1;forward=.43*(1-cos(a));y+=.165*sin(a)}
 if(o.mode===1)forward=1.64*(1-cos(a))
 if(o.mode===2){up=1.13*(1-cos(a));side=.63*sin(a);p-=up*.057}
 const v=o.origin.clone().add(new V(side*cos(o.y)-forward*sin(o.y),up,-side*sin(o.y)-forward*cos(o.y)))
 clock=time.value=o.start+(frozen?0:(1-cos(a))*o.sec*.23)
 viewFrom(v,y,p)
}
function stopPreview(){if(preview){clock=time.value=preview.start;preview=null}$('preview').textContent='Preview loop'}
$('preview').onclick=()=>{if(preview)stopPreview();else{preview=shot();$('preview').textContent='Stop preview'}}
$('cancel').onclick=()=>stopRender=true
function download(blob,name){
 const link=$('saved');if(link.href)URL.revokeObjectURL(link.href)
 link.href=URL.createObjectURL(blob);link.download=name;link.textContent='Download again · '+name;link.hidden=false;link.click()
}
// One VP8 keyframe per sample. Offline rendering preserves pacing on slower GPUs.
function packMovie(frames,w,h,fps){
 const bytes=(...a)=>Uint8Array.from(a)
 function num(n){let a=[n&255];while(n>=256){n=Math.floor(n/256);a.unshift(n&255)}return bytes(...a)}
 function tag(id,...body){
  body=body.map(v=>typeof v==='number'?num(v):typeof v==='string'?new TextEncoder().encode(v):v)
  let size=body.reduce((a,v)=>a+v.length,0),k=1
  while(size>=128**k-1)k++
  let b=new Uint8Array(num(id).length+k+size),j=0
  for(let v of [num(id),num(128**k+size),...body]){b.set(v,j);j+=v.length}return b
 }
 let duration=new DataView(new ArrayBuffer(8));duration.setFloat64(0,1000*frames.length/fps)
 let head=tag(0x1a45dfa3,tag(0x4286,1),tag(0x42f7,1),tag(0x42f2,4),tag(0x42f3,8),tag(0x4282,'webm'),tag(0x4287,2),tag(0x4285,2))
 let info=tag(0x1549a966,tag(0x2ad7b1,1000000),tag(0x4489,new Uint8Array(duration.buffer)),tag(0x4d80,'Phase II'),tag(0x5741,'Phase II'))
 let tracks=tag(0x1654ae6b,tag(0xae,tag(0xd7,1),tag(0x73c5,1),tag(0x83,1),tag(0x86,'V_VP8'),tag(0x23e383,Math.round(1e9/fps)),tag(0xe0,tag(0xb0,w),tag(0xba,h))))
 let blocks=frames.map((v,j)=>{let ms=Math.round(j*1000/fps);return tag(0xa3,bytes(129,ms>>8,ms&255,128),v)})
 return new Blob([head,tag(0x18538067,info,tracks,tag(0x1f43b675,tag(0xe7,0),...blocks))],{type:'video/webm'})
}
function canvasBlob(format){return new Promise((resolve,reject)=>$('view').toBlob(b=>b?resolve(b):reject(Error('Image encoder unavailable')),format,.9))}
async function capture(movie){
 if(exporting)return
 stopPreview();let o=shot(),w=movie?o.w:+$('resolution').value,h=2*Math.round(w/cam.aspect/2)
 if(h>4096){w=2*Math.round(w*2048/h);h=4096}
 const frames=[],n=movie?o.sec*o.fps:1
 exporting=true;stopRender=false;$('cancel').hidden=false;$('settings').inert=true;$('saved').hidden=true
 try{
 ren.setPixelRatio(1);ren.setSize(w,h,false);target.setSize(w,h);bloomA.setSize(Math.ceil(w/3),Math.ceil(h/3));bloomB.setSize(bloomA.width,bloomA.height)
 for(let j=0;j<n;j++){
 $('status').textContent='Rendering '+(j+1)+' / '+n
 await new Promise(requestAnimationFrame)
 if(stopRender){$('status').textContent='Render canceled';return}
 loopFrame(o,j/n);render()
 if(movie){
 let buf=new Uint8Array(await (await canvasBlob('image/webp')).arrayBuffer())
 // Some browsers include a VP8X header, color profile or alpha chunk.
 const dv=new DataView(buf.buffer)
 let offset=12
 while(offset+8<=buf.length&&dv.getUint32(offset)!==0x56503820){
  const size=dv.getUint32(offset+4,true)
  offset+=8+size+(size&1)
 }
 if(offset+8>buf.length)throw Error('Use a browser with lossy WebP encoding.')
 frames.push(buf.subarray(offset+8,offset+8+dv.getUint32(offset+4,true)))
 }else download(await canvasBlob('image/png'),'Phase-II.png')
 }
 if(movie)download(packMovie(frames,w,h,o.fps),'Phase-II.webm')
 $('status').textContent=w+' × '+h+(movie?' · '+o.sec+'s · '+o.fps+' fps':' · PNG')
 }catch(e){$('status').textContent=e.message}
 finally{clock=time.value=o.start;exporting=false;$('cancel').hidden=true;$('settings').inert=false;resize();last=performance.now()}
}
$('snap').onclick=()=>capture(false);$('rec').onclick=()=>capture(true)

resize();atelier()
function frame(t){
 if(exporting){requestAnimationFrame(frame);return}
 if(last&&t-last<500&&document.visibilityState==="visible"){
  average+=t-last;frames++
  if(frames===48){
   if(average/frames>38&&pixelBudget>490000){pixelBudget=Math.max(480000,Math.min(pixelBudget*.68,innerWidth*innerHeight*.75));resize()}
   frames=0;average=0
  }
 }
 const dt=Math.max(0,Math.min(.1,(t-last)*.001));last=t;if(!direct||!frozen)clock+=dt;time.value=clock
 if(direct)fly(dt)
 else if(!$('atlas').open&&!finished)update(dt)
 render()
 $('loader').hidden=true
 requestAnimationFrame(frame)
}
function render(){
 ren.setRenderTarget(target);ren.render(scene,cam)
 quad.material=blur;blur.uniforms.tex.value=target.texture;blur.uniforms.dir.value.set(1/bloomA.width,0);blur.uniforms.cut.value=half?.74:.62;ren.setRenderTarget(bloomA);ren.render(post,flat)
 blur.uniforms.tex.value=bloomA.texture;blur.uniforms.dir.value.set(0,1/bloomA.height);blur.uniforms.cut.value=0;ren.setRenderTarget(bloomB);ren.render(post,flat)
 quad.material=fx;ren.setRenderTarget(null);ren.render(post,flat)
}
requestAnimationFrame(frame)
