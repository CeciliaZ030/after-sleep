import * as T from 'three'
import {gunzipSync} from 'fflate'
import {Reflector} from 'three/addons/objects/Reflector.js'
const $=s=>document.getElementById(s), pi=Math.PI, tau=2*pi, V=T.Vector3, R=83, arc=pi/4
const names=['The Terminal','The Archive','The Observatory','The Garden','The Exchange','The Pool','The Cathedral','The Waiting Room']
const verbs=['Press the coral key','Read the disk','Light the lamp','Touch the petals','Answer the phone','Touch the water','Ring the bell','Open the suitcase']
const words=['One finger on the keyboard. The first note of a lullaby.','Nine seconds of rain on a car roof. Someone is singing in the front seat.','The lamp hums along. The second voice was yours.','Each glass petal rings a little later than the last.','“Do you remember how it ends?” The sea is loud on the line.','For one long second, you are weightless.','The room sings back. You remember the hand that taught you.','A music box. Its last tooth catches, then slips into place.']
const pos=[[0,1.97,1.12],[0,2.45,.39],[2.81,2.28,-2],[0,2.85,.48],[0,2,1.5],[-1.5,1.21,-2],[0,2.7,-9.52],[-2.33,1.56,.78]]
const pitches=[-.178,.025,.092,.029,.038,.008,.225,.043]
const ren=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',canvas:$('view')})
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.046,185)
scene.fog=new T.FogExp2(0x909fdb,.0143)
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
vec3 col=mix(vec3(.074,.189,.488),vec3(.008,.012,.064),smoothstep(.04,.44,h));
col=mix(col,vec3(.014,.008,.029),smoothstep(.47,.95,h));
col+=vec3(.531,.24,.308)*exp(-abs(h-.034)*13.)*(.64+c*.6);
col+=vec3(.18,.244,.28)*exp(-abs(h+.005)*70.);
col+=vec3(.225,.091,.14)*smoothstep(.48,.85,c)*exp(-abs(h-.096)*6.);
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
const floors=surface(0x385da5,48);floors.envMap=env;floors.reflectivity=.073;floors.combine=T.MixOperation
const rooms=[],beacons=[],orbMat=basic(0xfff1d8,1.97),small=new T.SphereGeometry(1,9,6),med=new T.SphereGeometry(1,17,12)
function load(i,parent){
 const raw=gunzipSync(Uint8Array.from(atob(DATA[i]),c=>c.charCodeAt(0))),data=raw.buffer
 let k=4+new DataView(data).getUint32(0,true)
 const [mats,parts,orbs]=JSON.parse(new TextDecoder().decode(raw.subarray(4,k)))
 const group=new T.Group();parent.add(group);group.rotation.x=-pi/2
 if(i===0){group.scale.setScalar(.68);group.position.set(-1.064,.794,.442);group.rotation.x+=.256}
 for(const [n,[c,r,metal,e]] of Object.entries(mats)){
 let color=new T.Color(...c),m=new T.MeshPhongMaterial({color,shininess:Math.max(6,95-r*146),specular:new T.Color(.13+metal*.32,.1+metal*.36,.14+metal*.44),side:T.DoubleSide})
 if(e){m.emissive=color.clone().multiplyScalar(e*.578);if(e>=1)m.color.multiplyScalar(.2)}
 if(metal>.1||n==='Opaline'){m.envMap=env;m.reflectivity=metal*.7+.21;m.combine=T.MixOperation}
 if(n==='Opaline'){m.transparent=true;m.opacity=.78}
 mats[n]=m
 }
 for(const [n,count,num] of parts){
 let g=new T.BufferGeometry(),a=new Int16Array(data,k,count*6),p=new Float32Array(count*3),norm=new Float32Array(count*3);k+=count*12
 for(let j=0;j<count;j++)for(let d=0;d<3;d++){p[j*3+d]=a[j*6+d]/950;norm[j*3+d]=a[j*6+3+d]/127}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(norm,3));g.setIndex(new T.BufferAttribute(new Uint32Array(data,k,num),1));k+=4*num
 const o=mesh(g,mats[n],group);o.castShadow=o.receiveShadow=!mats[n].emissive.r
 }
 const sets={}
 for(let [n,a] of orbs){let b=Math.max(...a.slice(0,3).map(Math.abs),...a.slice(4,7).map(Math.abs),...a.slice(8,11).map(Math.abs));let g=b>.63?2:b>.1?1:0;let t=sets[n+g]??={m:mats[n],g,items:[]};t.items.push(a)}
 for(let {m,g,items} of Object.values(sets)){
  let o=new T.InstancedMesh([small,med,ball][g],m,items.length)
  items.forEach((a,j)=>o.setMatrixAt(j,new T.Matrix4().set(...a,0,0,0,1)));group.add(o);o.castShadow=g>0&&!m.emissive.r;o.receiveShadow=true
 }
}
function label(p,txt,x,y,z,width,rot=0){
 let tex=canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#fff4e5';c.font='bold 64px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2,990)})
 let o=mesh(new T.PlaneGeometry(width,width/8),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),p,x,y,z);o.rotation.y=rot;return o
}
function tor(p,x,y,z,r,t,m){return mesh(new T.TorusGeometry(r,t,8,90),m,p,x,y,z)}
function xyz(i,x,z){let a=i*arc;return [Math.sin(a)*(R-z)+Math.cos(a)*x,-Math.cos(a)*(R-z)+Math.sin(a)*x]}
function local(i,x,z){let a=i*arc;return [Math.cos(a)*x+Math.sin(a)*z,R-Math.sin(a)*x+Math.cos(a)*z]}
for(let i=0;i<8;i++){
 let p=new T.Group();scene.add(p);rooms.push(p);let [x,z]=xyz(i,0,0);p.position.set(x,0,z);p.rotation.y=-i*arc
 load(i,p)
 const back=[8,22,6,13,6,18,19,9.3][i]
 box(0,-.31,(11-back)/2,19,.6,11+back,i===5?navy:floors,p)
 for(let sign of [-1,1]){
  box(sign*9.38,.014,(11-back)/2,.044,.041,11+back,blue,p)
  box(sign*9.38,.12,(5.68-back)/2,.17,.24,back+5.68,ivory,p)
  for(let k=0;k<back+5;k+=3.35){box(sign*9.38,.46,5.23-k,.095,.9,.095,ivory,p);mesh(ball,gold,p,sign*9.38,.96,5.23-k).scale.setScalar(.103)}
  box(sign*9.38,.84,(5.68-back)/2,.06,.052,back+5.68,gold,p)
  let x=sign*6.71
  box(x,.73,5.1,.084,1.47,.084,ivory,p)
  box(x,1.48,5.1,3.18,.62,.096,navy,p)
  box(x,1.19,5.168,3.06,.022,.026,rose,p)
  label(p,(sign<0?'←  ':'')+names[(i+sign+8)%8].slice(4).toUpperCase()+(sign>0?'  →':''),x,1.49,5.16,3.02)
 }
 for(let zz of [11,-back])box(0,.026,zz,18.85,.05,.049,gold,p)
 if(!i){box(0,.15,0,9.4,.31,3.93,ivory,p);box(0,.235,0,9.426,.064,3.95,rose,p);
  box(0,.68,0,9.4,.294,3.925,ivory,p).rotation.x=.256;
  box(0,.65,-1.86,9.26,1.04,.22,ivory,p);
  for(let x of [-4.54,4.54])box(x,.41,-.82,.195,.73,1.93,ivory,p);
  const moon=mesh(ball,surface(0xffadb4),p,7.87,7.61,-20.1);moon.scale.setScalar(3.13);moon.material.emissive.setHex(0x4e132d);moon.material.fog=false;
  for(let r of [3.65,4,4.52,4.86,5.19]){let o=tor(p,7.87,7.61,-20.1,r,r===4.52?.136:.035,r===4.52?ivory:gold);o.rotation.set(1.36,.34,.08)}
  for(let j=0;j<5;j++){
  const o=tor(p,0,.023,0,5.66+j*.213,j===1?.024:.008,j===1?rose:blue);o.rotation.x=pi/2;o.scale.y=.774}
  glow(p,-1,1.42,.44,3);glow(p,2,1.43,.42,2)}
 if(i===4)box(0,.12,-.66,15,.24,5.41,navy,p)
 const marker=new T.Group();p.add(marker);marker.position.set(...pos[i])
 mesh(ball,orbMat,marker).scale.setScalar(.103)
 tor(marker,0,0,0,.226,.012,gold)
 glow(marker,0,0,.056,1.11,0xffb299,.96)
 beacons.push(marker)
}
// Pearl swags along the public walkway and star charts on the outer shelves
function strand(points,r,mat,p){
 const line=new T.CatmullRomCurve3(points)
 return mesh(new T.TubeGeometry(line,Math.max(10,points.length*3),r,5,false),mat,p)
}
function rowOfPearls(p,coords,mat){
 const pearls=new T.InstancedMesh(small,mat,coords.length)
 coords.forEach(([x,y,z,r],i)=>pearls.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(x,y,z)))
 p.add(pearls)
}
for(const sign of [-1,1]){
 const p=rooms[1],arr=[]
 for(let j=0;j<=8;j++){
  let z=5.08-j*3
  box(sign*4.81,3.91,z,.114,7.96,.16,ivory,p)
  box(sign*4.88,3.91,z,.025,7.94,.039,gold,p)
 }
 for(let z of [1.97,-4.06,-10.06,-16.06]){
  let line=[]
  for(let j=0;j<8;j++){
   let a=z-2.49+.716*j,b=2.28+rand()*3.5
   line.push(new V(sign*4.91,b,a));arr.push([sign*4.91,b,a,.05+.08*rand()])
   if(j%4===1)glow(p,sign*4.98,b,a,1.15,0xffc5b0)
  }
  strand(line,.015,blue,p)
 }
 for(let z of [1.97,-4.06,-10.06,-16.06]){
  for(let j=0;j<=45;j++){
   let a=j/45;arr.push([sign*4.93,7.6-5.2*a*(1-a),z-3+6*a,j%5?.037:.075])
  }
 }
 rowOfPearls(p,arr,gold)
}
for(const p of rooms){
 let arr=[]
 for(let sign of [-1,1]){
  for(let j=0;j<(p===rooms[4]||p===rooms[2]?3:4);j++)for(let k=0;k<=24;k++){
   let t=k/24;arr.push([sign*9.38,.91-1.58*t*(1-t),5.23-3.35*(j+t),k%6?.029:.048])
  }
 }
 rowOfPearls(p,arr,ivory)
}

// Tidelands. All elevation, path painting, map and collision samples share one height field.
const {sin,cos,hypot,abs,min,max,floor}=Math,clamp=T.MathUtils.clamp
const smooth=(a,b,t)=>{let q=clamp((t-a)/(b-a),0,1);return q*q*(3-2*q)}
const mix=(a,b,t)=>a+(b-a)*t
const SEA=-2.25,extent=152,N=400,step=extent*2/N,road=R-11,sz=N+1
const terrain=new T.PlaneGeometry(304,304,N,N);terrain.rotateX(-pi/2)
const attr=terrain.attributes.position,heights=new Float32Array(sz*sz),rgb=new Float32Array(3*sz*sz),depths=new Uint8Array(sz*sz),paths=new Float32Array(sz*sz)
const biomes=[0x679fae,0x887eaf,0x7183b6,0x729d93,0xc9869d,0x50a6b3,0x8c84bc,0xc197ac].map(x=>new T.Color(x))
const sand=new T.Color(0xf2c3af),trail=new T.Color(0xf2c2af),cliff=new T.Color(0x575b88)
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
 if(r<15)h=mix(h,.39,smooth(15,9,r))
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
function bridge(r){return .414+1.33*sin(pi*clamp((r-13)/50,0,1))**2}
function underfoot(x,z){
 let h=height(x,z),r=hypot(x,z),i=landid(x,z),[a,b]=local(i,x,z)
 if(abs(a)<9.5&&b<11&&b>-backs[i])h=max(h,-.008)
 if(i%2===0&&abs(a)<2.272&&r>=12.5&&r<=63.62)h=max(h,bridge(r))
 return h
}
const packs=new Map(),dummy=new T.Object3D(),obstacles=[],secrets=[]
const pistachio=surface(0x93d7ce),coral=surface(0xff897e),leaf=surface(0x4c81a2),plum=surface(0x795881),salmon=surface(0xe488ac),snow=surface(0xffe5d3),periwinkle=surface(0x928fd8),ink=surface(0x293662),pewter=surface(0x859fbc)
const rod=new T.CylinderGeometry(1,1,1,12),cone=new T.CylinderGeometry(.02,1,1,12),hoop=new T.TorusGeometry(1,.057,7,36),gem=new T.IcosahedronGeometry(1,0),bud=new T.IcosahedronGeometry(1,1),pane=basic(0xffb387,1.31)
let site=0
function inst(g,m,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
 let k=[g.id,m.id,site].join(':')
 if(!packs.has(k))packs.set(k,{g,m,site,arr:[]})
 dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();packs.get(k).arr.push(dummy.matrix.clone())
}
function prop(g,m,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
 let [u,v]=xyz(site,x,z)
 inst(g,m,u,y,v,w,h,d,rx,ry-site*arc,rz)
}
function solid(x,z,w,d){obstacles.push([site,x,z,w+.27,d+.27])}
function pole(x,z,h=3.42){
 let y=height(...xyz(site,x,z))
 prop(rod,ink,x,y+h*.5,z,.077,h,.077)
 prop(rod,ivory,x,y+.24,z,.211,.61,.211)
 prop(rod,ivory,x,y+h-.15,z,.22,.24,.22)
 prop(med,gold,x,y+h+.17,z,.285,.421,.285)
 prop(hoop,rose,x,y+h+.176,z,.571)
}
function arch(x,y,z,r,h,m=ivory){
 for(let j of [-1,1]){prop(rod,m,x+r*j,y+h/2,z,.189,h,.189);prop(rod,ink,x+r*j,y+.31,z,.316,.62,.316)}
 for(let k=0;k<22;k++){
 let a=(k+.5)*pi/22
 prop(cube,m,x+r*cos(a),y+h+r*sin(a),z,.36,r*.154,.38,0,0,a)
 prop(cube,gold,x+r*cos(a),y+h+r*sin(a),z+.199,.052,r*.151,.03,0,0,a)
 }
}
function blossom(x,y,z,h,r,col){
 prop(rod,leaf,x,y+h/2,z,.028,h,.028)
 for(let j of [-1,1])prop(bud,pistachio,x+j*r*.39,y+h*.58,z,.15*r,.62*r,.22*r,0,0,-j*.76)
 prop(bud,gold,x,y+h,z,r*.283)
 for(let j=0;j<6;j++){let a=j*tau/6;prop(bud,col,x+.542*r*cos(a),y+h+.542*r*sin(a),z,r*.475,r*.252,r*.24,.22,0,a)}
}
function tree(x,z,h,c){
 let y=height(x,z)
 inst(rod,plum,x,y+h*.28,z,.087*h,h*1.05,.088*h)
 for(let j=0;j<4;j++){
 let a=j*2.09, off=j===3?0:h*.237
 inst(bud,c,x+cos(a)*off,y+h*(j===3?1:.777),z+sin(a)*off,h*.34,h*(.265+rand()*.16),h*.337)
 }
 for(let j=0;j<7;j++){let a=rand()*tau;inst(gem,pane,x+cos(a)*h*.467,y+h*(.62+.427*rand()),z+sin(a)*h*.467,.067)}
}
for(site=0;site<8;site++){
 for(let k=0;k<650;k++){
 let a=rand()*tau,d=14+rand()*24,[x,z]=xyz(site,cos(a)*d,sin(a)*d),y=height(x,z)
 if(landid(x,z)!==site||y<SEA-.46||sample(paths,x,z)<2.7)continue
 let [u,v]=local(site,x,z)
 if((abs(u)<11&&v<12&&v>-backs[site]-1)||abs(abs(u)-20)<7&&abs(v+3)<11||abs(u)<7&&abs(v+26)<6)continue
 if(y<-.83||y>3.31){let r=.22+rand()*.976;inst(bud,y<0?pewter:plum,x,y-.2,z,r,r*.81,r*1.21,rand(),a);continue}
 if(k<91&&abs(u)>6&&sample(paths,x,z)>4.4){tree(x,z,2.8+rand()*4.6,[salmon,periwinkle,pistachio,salmon,coral,pistachio,periwinkle,salmon][site]);continue}
 for(let j=0;j<6;j++){
 const xx=x+rand()-.5,zz=z+rand()-.5,hh=.133+rand()*.47,yy=height(xx,zz)
 inst(cone,j%3?leaf:pistachio,xx,yy+.36*hh,zz,.055,hh,.065,rand()*.6,a)
 if(j%3===0)inst(gem,j===0?pane:ivory,xx,yy+.84*hh,zz,.068)
 }
 }
 for(let side of [-1,1]){
  for(let n=-20;n<11;n+=6)pole(side*(lane(n)+2.2),n,2.93)
  for(let j=0;j<6;j++){
   let a=(site+side*(j+.5)/12)*arc,r=roadR(a)+side*2.47
   pole(sin(a-site*arc)*r,R-r*cos(a-site*arc),2.54)
  }
 }
 if(!(site%2)){
  for(let k=13;k<=63;k++){
   let h=bridge(k)
   prop(cube,snow,0,h-.146,R-k,4.6,.286,.98)
   for(let side of [-1,1]){
    prop(cube,rose,side*2.17,h+.023,R-k,.094,.031,1)
    if(k%5===0){
     prop(rod,pewter,side*2.16,(h-4)/2,R-k,.193,h+4,.193)
     prop(rod,ink,side*2.16,h+.613,R-k,.087,1.26,.087)
     prop(med,gold,side*2.16,h+1.34,R-k,.197)
    }
   }
  }
  for(let k of [21,37,53])arch(0,bridge(k),R-k,2.28,2.67)
 }
}
const sideNames=['Signal pier','Reading grove','Sky survey','Seed nursery','Long distance','Tide bells','Choir garden','Airship dock']
const discoveries=[
 'The radio is still broadcasting the sound of rain.',
 'One book has your name on the spine. The pages smell like summer.',
 'The brass telescope is aimed at a window in your old house.',
 'Every seed has a different ringtone.',
 'The operator remembers your number.',
 'Each shell rings once for every tide it has seen.',
 'Eight voices are waiting for a ninth.',
 'The last airship is carrying the morning mail.'
]
function deck(x,z,w,d,y=.64){
 prop(cube,navy,x,y-.48,z,w,.92,d)
 for(let j=0;j<d;j++)prop(cube,ivory,x,y-.041,z-d*.5+j+.5,w,.082,.972)
 for(let a of [-1,1])prop(cube,gold,x+a*(w/2-.18),y+.012,z,.054,.025,d)
}
function bench(x,z,y){
 prop(cube,coral,x,y+.49,z,3.06,.163,.89)
 prop(cube,silkMat,x,y+1,z-.35,3.06,1,.19,-.12)
 for(let j of [-1,1])prop(cube,ink,x+j*1.172,y+.229,z,.098,.5,.654)
 solid(x,z,1.52,.43)
}
const silkMat=surface(0xf9b1b4)
function gazebo(x,z,style){
 deck(x,z,10,10)
 for(let side of [-1,1])for(let k of [-1,1]){
  prop(rod,ivory,x+side*4.43,3.53,z+k*4.4,.196,5.84,.196)
  for(let y of [1,5.83])prop(rod,style,x+side*4.43,y,z+k*4.4,.386,.498,.386)
  solid(x+side*4.43,z+k*4.4,.2,.2)
 }
 for(let j=0;j<13;j++)prop(cube,j%2?snow:style,x-5.1+j*.85,6.3+.18*cos(j*pi/6),z,.731,.225,10.6)
 prop(cube,ivory,x,6.09,z+4.44,10.8,.27,.33)
 for(let j=0;j<48;j++){
 let t=j/47;prop(small,gold,x-4.5+t*9,6.1-1.04*abs(sin(t*pi*2)),z+4.61,j%4?.058:.11)
 }
}
function tower(x,z,h){
 let y=height(...xyz(site,x,z))
 prop(rod,ivory,x,y+h*.5,z,.149,h,.149)
 for(let j=0;j<4;j++){
 prop(rod,coral,x,y+h*(.3+j*.16),z,.17,.71,.17)
 prop(hoop,blue,x,y+h*(.55+.116*j),z,2.48-.49*j,2.48-.49*j,1,pi/2)
 }
 prop(med,rose,x,y+h,z,.353)
 solid(x,z,.18,.18)
}
function shelves(x,z,angle=0){
 prop(cube,ink,x,2.61,z,3.52,4,.55,0,angle)
 for(let j=0;j<5;j++){
  prop(cube,ivory,x,.71+j*.761,z,3.62,.102,1.026,0,angle)
  for(let k=-6;k<=6;k++){
   let h=.43+rand()*.227
   prop(cube,[blue,coral,snow,periwinkle,pewter][floor(rand()*5)],x+k*.251*cos(angle)+.297*sin(angle),.78+j*.761+h*.5,z-k*.251*sin(angle)+.297*cos(angle),.203,h,.316,0,angle)
  }
 }
 solid(x,z,angle?.478:1.81,angle?1.81:.478)
}
function shrine(x,z,theme){
 let y=height(...xyz(site,x,z))
 for(let k=0;k<4;k++)prop(rod,k%2?theme:ivory,x,y+.082+.152*k,z,2.15-.34*k,.153,2.15-.34*k)
 prop(hoop,gold,x,y+2.24,z,1.501)
 prop(med,theme,x,y+2.24,z,.67)
 for(let j=0;j<28;j++){
 let a=j*tau/28;prop(small,ivory,x+1.141*cos(a),y+2.24+1.141*sin(a),z,.046)
 }
 solid(x,z,1.36,1.36)
}
for(site=0;site<8;site++){
 const accent=[coral,periwinkle,blue,pistachio,coral,glass,ivory,salmon][site]
 const east=site%2?-20:20,west=-east
 deck(east,-3,10,10);gazebo(west,-3,accent)
 label(rooms[site],sideNames[site].toUpperCase(),east,3.941,1.47,5.4)
 prop(cube,ink,east,3.941,1.351,5.62,.908,.198)
 for(let s of [-1,1])prop(rod,ivory,east+s*2.6,2.42,1.35,.084,3.612,.084)
 bench(west+2,-.23,.64)
 if(site===0){
  for(let i=-2;i<=2;i++){
   tower(east+i*2,-6,7+5*(i%2===0?1:.06))
   for(let j=0;j<4;j++){
    prop(cube,ink,west+i*1.4,.953,-6+j*.989,1.33,.632,.942)
    prop(cube,(i+j)%3===0?coral:silkMat,west+i*1.4,1.385,-6+j*.989,1.19,.374,.859)
    prop(cube,gold,west+i*1.4,1.589,-6+j*.989,.437,.035,.069)
   }
  }
  solid(west,-4.55,3.38,2.03)
  for(let j=0;j<5;j++){
   let h=2.2+j*.995
   prop(hoop,j===2?rose:ivory,0,h,-26,4.1-.47*j,4.1-.47*j,2,pi/2)
  }
  tower(0,-26,11.8)
 }else if(site===1){
  for(let x of [west,east]){
   shelves(x-1.82,-6.58);shelves(x+1.82,-6.58);shelves(x-3.67,-3.68,pi/2)
   prop(rod,ivory,x,1.15,-3,.146,1.04,.146);prop(rod,coral,x,1.72,-3,1.051,.135,1.051)
   prop(cube,snow,x-.271,1.884,-3,.62,.135,.89,0,0,-.2)
   prop(cube,snow,x+.271,1.884,-3,.62,.135,.89,0,0,.2)
   solid(x,-3,1,1)
  }
  for(let i=-2;i<=2;i++)arch(0,.39,-24-i*1.6,3.77,3.4,i%2?ivory:periwinkle)
 }else if(site===2){
  for(let x of [east,west]){
   prop(rod,ink,x,1.72,-3,1.17,2.16,1.17)
   prop(rod,ivory,x,3.06,-3,.65,6.12,.65,.977)
   for(let t of [-2.89,-1,1.53,2.87])prop(rod,coral,x,3.06+t*cos(.977),-3+t*sin(.977),.754,.238,.754,.977)
   prop(rod,blue,x,4.78,-.445,.609,.049,.609,.977)
   solid(x,-3,1.132,2.87)
   for(let j=0;j<5;j++)prop(hoop,j%2?gold:periwinkle,x,3,-3,3.863,3.863,1,pi*j/5,.43)
  }
  shrine(0,-26,glass)
  for(let i=0;i<12;i++)prop(med,i%2?salmon:ivory,6*cos(i*pi/6),4+sin(i),-26+6*sin(i*pi/6),.42)
 }else if(site===3){
  for(let x of [east,west])for(let j=-2;j<=2;j++)for(let k of [-3,3]){
   let xx=x+k,z=-3+j*1.72
   prop(rod,coral,xx,1.04,z,.68,.8,.68);prop(rod,ink,xx,1.453,z,.565,.07,.565)
   blossom(xx,1.46,z,1+rand()*1.843,.78,rand()>.51?silkMat:periwinkle)
   solid(xx,z,.626,.626)
  }
  for(let i=0;i<9;i++)blossom(4.54*cos(i*.698),.1,-26+4.54*sin(i*.698),4+rand()*4,2.05,i%2?salmon:ivory)
  for(let x of [east,west])for(let i=0;i<5;i++)arch(x,.67,-6.8+i*1.97,4.39,1.98,pistachio)
 }else if(site===4){
  for(let x of [west,east])for(let j of [-3,0,3]){
   prop(cube,coral,x+j,2.577,-4.864,2.42,3.88,.32)
   prop(cube,ink,x+j,2.89,-4.672,1.477,1.913,.17)
   for(let side of [-1,1])prop(cube,salmon,x+j+side*1.16,2.58,-3.94,.125,3.88,2.11)
   prop(cube,ivory,x+j,4.56,-3.94,2.45,.195,2.58)
   for(let k=0;k<12;k++)prop(cube,k===4?rose:ivory,x+j+.288*(k%3-1),3.31-floor(k/3)*.31,-4.55,.239,.218,.131)
   label(rooms[site],'LINE 0'+(2+j/3),x+j,4.241,-4.643,2.14)
   solid(x+j,-4.81,1.19,.33)
  }
  for(let i=-1;i<2;i++)tower(i*4.17,-26,15-3*abs(i))
 }else if(site===5){
  for(let x of [east,west])for(let k=0;k<3;k++){
   if(x===east&&k===1)continue
   let u=x-3.04+k*3.04
   prop(cube,silkMat,u,1.04,-2,1.73,.321,3.38)
   prop(cube,ivory,u,1.6,-3.43,1.741,.291,1.89,.68)
   prop(rod,ivory,u,2.75,-5,.079,4.25,.079)
   prop(cone,k%2?coral:periwinkle,u,4.87,-5,1.784,1.2,1.784)
   solid(u,-2.25,.89,1.96)
  }
  for(let j=-2;j<=2;j++){
   let h=3.3+1.67*cos(j)
   prop(rod,snow,j*2.32,.56+h*.5,-26,.463,h+.72,.463)
   prop(med,gold,j*2.32,h+1,-26,.5)
  }
 }else if(site===6){
  for(let x of [east,west]){
   for(let j=-6;j<=6;j++){
    let h=3+Math.cos(j*.83)*1.9
    prop(rod,pewter,x+j*.635,h*.5+.65,-6.41,.269,h,.269)
    prop(rod,gold,x+j*.635,h+.65,-6.41,.293,.149,.293)
   }
   solid(x,-6.41,4.15,.499)
   for(let j of [-3,0,3])arch(x,.64,-3+j,3.97,2.03)
  }
  shrine(0,-26,coral)
 }else{
  for(let x of [west,east]){
   for(let j=-1;j<=1;j++)bench(x+j*3.26,-5.516,.65)
   for(let k=0;k<8;k++)prop(cube,k%2?rose:ivory,x, .662,-6.41+k,.097,.024,.62)
  }
  for(let j of [-1,1]){
   prop(ball,j===1?coral:silkMat,j*8.57,8.4,-26,3.12,3.12,7.6)
   prop(cube,ink,j*8.57,4.99,-26,3.82,1.37,6.1)
   for(let k=-3;k<=3;k++)prop(cube,gold,j*8.57-j*1.94,5.1,-26+k*.753,.07,.446,.43)
   for(let k=-1;k<=1;k++)prop(hoop,gold,j*8.57,8.4,-26+k*2.9,3.21-.22*abs(k),3.21-.22*abs(k),1)
  }
 }
 const [gx,gz]=xyz(site,east,-.48)
 const star=new T.Group();star.position.set(gx,2.16,gz);scene.add(star)
 mesh(gem,blue,star).scale.set(.239,.459,.239);tor(star,0,0,0,.53,.022,gold);glow(star,0,0,0,2.19,0x7bfaff,.8)
 secrets.push(star)
}
// Central beacon and outlying sea stacks
for(let k=0;k<17;k++){
 const y=k*1.18+1,r=3.04-k*.113
 inst(rod,k%4===1?coral:snow,0,y,0,r,1.22,r)
 inst(rod,k%4===1?rose:pewter,0,y+.566,0,r+.034,.092,r+.034)
}
inst(rod,navy,0,20.63,0,2.2,.321,2.2)
inst(ball,gold,0,22.21,0,1.54)
inst(cone,coral,0,24.88,0,2.59,2.67,2.59)
for(let j=0;j<8;j++)inst(rod,ink,1.656*cos(j*arc),22.21,1.656*sin(j*arc),.084,3.47,.084)
glow(scene,0,22.25,0,13,0xffc395,.94)

for(let i=0;i<21;i++){
 let a=i*tau/21+.07,r=164+rand()*22,h=6+rand()**2*18
 for(let k=-3;k<=3;k++){
 let t=a+k*.024,u=r+rand()*6
 inst(bud,k%2?plum:pewter,sin(t)*u,SEA-2,cos(t)*u,4+rand()*3,h*(1-.24*abs(k)),6,rand()*.48,t,.21)
 }
}
// Lantern balcony and pearl balustrade
inst(rod,navy,0,18.86,0,6.15,.37,6.15)
inst(rod,ivory,0,19.07,0,6.14,.135,6.14)
inst(rod,rose,0,18.83,0,6.18,.063,6.18)
for(let j=0;j<96;j++){
 const t=j*tau/96,x=5.94*sin(t),z=5.94*cos(t)
 if(!(j%6))inst(rod,coral,x,19.56,z,.064,.91,.064)
 inst(small,gold,x,20.03-.27*abs(sin(t*8)),z,j%6?.059:.126)
}
for(let j=0;j<8;j++){
 let a=j*arc
 inst(cube,ink,2.94*sin(a),2.51,2.94*cos(a),1.42,3.97,.172,0,a)
 inst(cube,pane,3.045*sin(a),2.51,3.045*cos(a),1.17,3.64,.042,0,a)
 for(let k=-4;k<=4;k++){
 let t=a+arc*.5+k*.052
 inst(bud,k%2?salmon:periwinkle,10*sin(t),.56,10*cos(t),.91,.47+rand()*.57,.92)
 inst(med,gold,10*sin(t),1.61,10*cos(t),.093)
 }
}

for(let {g,m,arr} of packs.values()){
 let o=new T.InstancedMesh(g,m,arr.length)
 arr.forEach((v,i)=>o.setMatrixAt(i,v))
 o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=true;scene.add(o)
}
packs.clear()

const water=new Reflector(new T.PlaneGeometry(18.9,21.42),{color:0x85b4ec,textureWidth:512,textureHeight:384,clipBias:.003})
water.position.set(0,.036,-7.28);water.rotation.x=-pi/2;rooms[5].add(water)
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
 g*=mix(1.,.3,smoothstep(18.,92.,dist));
 vec3 N=normalize(vec3(-g.x,1.,-g.y));
 vec3 dir=reflect(-eye,N);
 float f=.048+.87*pow(1.-clamp(dot(N,eye),.0,1.),4.);
 vec2 uv=clamp(ref.xy/ref.w+vec2(dot(g,vec2(viewMatrix[0].x,viewMatrix[2].x))*.072,g.y*.071+g.x*.04)+vec2(0.,(P.y+2.25)*.023),.006,.994);
 vec3 reflected=texture2D(tDiffuse,uv).rgb;
 vec3 body=mix(vec3(.085,.51,.52),vec3(.012,.102,.29),1.-exp(-.78*dep));
 body+=vec3(.056,.145,.203)*(wind+d.y+P.y+2.19);
 float glint=max(dot(dir,normalize(vec3(.16,.244,-1.))),0.);
 float spec=pow(glint,262.)*3.7+pow(glint,22.)*.383+pow(max(dot(dir,normalize(vec3(-.457,.35,.686))),0.),233.)*1.2;
 vec3 col=mix(body,max(reflected,vec3(.044,.106,.226)),f)+spec*vec3(1.,.686,.474);
 float l=noise(x*1.71+wind*2.+t*.25)*.6+.4*noise(x*6.78-t*.44);
 float foam=(1.-smoothstep(.11,.89,dep+l*.31))*(.51+.49*sin(dep*19.-t*2.+wind*9.));
 foam+=smoothstep(.29,.46,P.y+2.25)*smoothstep(.51,.87,l)*.46;
 col=mix(col,vec3(.901,.986,1.),clamp(foam*1.62*l,0.,1.));
 gl_FragColor=vec4(mix(col,vec3(.521,.438,.666),smoothstep(72.,161.,dist)),1.);
}`

const half=ren.extensions.has('EXT_color_buffer_float'),target=new T.WebGLRenderTarget(1,1,{type:half?T.HalfFloatType:T.UnsignedByteType,samples:ren.capabilities.maxSamples>=4?4:0})
const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const bloomA=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:target.texture.type}),bloomB=bloomA.clone()
const screenVS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const blur=new T.ShaderMaterial({uniforms:{tex:{value:null},dir:{value:new T.Vector2()},cut:{value:0}},vertexShader:screenVS,fragmentShader:`varying vec2 u;uniform vec2 dir;uniform float cut;uniform sampler2D tex;
void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){
 float f=float(i);float a=exp(-f*f*.064);vec3 v=texture2D(tex,u+dir*f).rgb;
 c+=max(v-vec3(cut),vec3(0.))*a;w+=a;}gl_FragColor=vec4(c/w,1.);}`})
const fx=new T.ShaderMaterial({uniforms:{blurred:{value:bloomB.texture},tex:{value:target.texture},px:{value:new T.Vector2()},t:time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tex;uniform sampler2D blurred;uniform vec2 px;uniform float t;
void main(){
 vec3 c=texture2D(tex,u).rgb;c+=texture2D(blurred,u).rgb*.676;
 c=(c*(1.89*c+.205))/(c*(1.87*c+.765)+.275);
 c=pow(max(c,vec3(0.)),vec3(.4545));
 float d=length(u-.5);c*=1.-.284*d*d;
 c=c*vec3(1.01,.97,.966)+vec3(.019,.014,.031);
 c+=.044*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))+floor(t*9.)*.004))-.5);
 gl_FragColor=vec4(c,1.);
}`})
const quad=mesh(new T.PlaneGeometry(2,2),fx,post)
let yaw=0,pitch=0,current=0,steps=0,clock=0,drag=null,locked=false,finished=false,last=0,zone=-1,prompt=false,keys={},stick=[0,0],timer,ctx,master,muted=false
const notes=[392,493.88,587.33,659.25,587.33,493.88,440,392],found=Array(8).fill(false)
const player=new V()
function audio(){if(!window.AudioContext||muted)return;if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.37;master.connect(ctx.destination)}ctx.resume()}
function note(f,offset=0,vol=.31,len=3.8){if(!ctx||muted)return;for(let [mult,g] of [[.5,.22],[1,1],[2,.24],[3.003,.072]]){let osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+offset;osc.frequency.value=f*mult;amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(vol*g,t+.025);amp.gain.exponentialRampToValueAtTime(.0001,t+len);osc.connect(amp);amp.connect(master);osc.start(t);osc.stop(t+len+.1)}}
function toast(msg,duration=4800){clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,duration)}
function refresh(){
 $('total').textContent=found.filter(Boolean).length+' / 8'
 $('notes').innerHTML=found.map((v,i)=>'<i class="'+(v?'on':'')+'"></i>').join('')
 $('grid').innerHTML=''
 names.forEach((n,j)=>{const b=document.createElement('button');b.innerHTML='<img alt="" src="'+THUMBS[j]+'"><span>'+(found[j]?'✦ ':'0'+(j+1)+' ')+n+'</span>';b.onclick=()=>{closeMap();warp(j)};b.className=j===current?'selected':'';$('grid').append(b)})
}
function station(i){
 current=i;zone=i;$('title').textContent=names[i];$('num').textContent='0'+(i+1)
 const [x,z]=xyz(i,0,-2);sun.position.set(x-10,20,z+9);sun.target.position.set(x,0,z);sun.target.updateMatrixWorld()
 rooms.forEach((r,j)=>{r.visible=Math.min(Math.abs(j-i),8-Math.abs(j-i))<=2})
 ren.shadowMap.needsUpdate=true
 fill.position.copy(rooms[i].localToWorld(new V(...pos[i])));fill.position.y+=.47;fill.intensity=[4,2,5,3,2,4,12,2][i]
 refresh()
}
function resetKeys(){keys={};stick=[0,0];$('knob').style.transform='';drag=null}
function warp(i){
 balcony=false;lift=false;jump=0;velocity=0;swim=false;sideQuest=false;prompt=false;
 const [x,z]=xyz(i,0,8.55);player.set(x,i===0?3.094:2.24,z);yaw=-i*arc;pitch=pitches[i];resetKeys();station(i);$('toast').hidden=true;clearTimeout(timer)
}
function advance(){
 if(!prompt||finished)return
 audio()
 if(lift){
 balcony=!balcony;let a=Math.atan2(player.x,-player.z);yaw=-a;pitch=balcony?-.38:-.09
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
function map(){if(finished)return;document.body.classList.remove('hide');if($('atlas').open){closeMap();return}resetKeys();unlock();chart();$('atlas').showModal()}
$('map').onclick=map;$('close').onclick=closeMap;$('act').onclick=advance
$('home').onclick=()=>warp(current)
$('again').onclick=()=>{finished=false;$('end').close();if(ctx){master.gain.value=0;ctx.close();ctx=master=null}found.fill(false);keeps.fill(false);warp(0)}
$('stay').onclick=()=>{finished=false;$('end').close()}
$('sound').onclick=()=>{muted=!muted;if(master)master.gain.value=muted?0:.37;$('sound').textContent=muted?'Sound off':'Sound on';if(!muted){audio();note(392,0,.12)}}
$('lock').onclick=()=>{if(locked)unlock();else try{$('view').requestPointerLock()?.catch(()=>toast('Drag the view to look around.'))}catch{toast('Drag the view to look around.')}}
document.addEventListener('pointerlockchange',()=>{locked=!!document.pointerLockElement;$('lock').textContent=locked?'Esc · Release':'Mouse look';resetKeys()})
addEventListener('blur',resetKeys)
addEventListener('keydown',e=>{
 if(finished)return
 if(e.code==='KeyM'&&!e.repeat){map();return}
 if($('atlas').open)return
 if(e.code==='KeyE'&&!e.repeat)advance()
 if(e.code==='KeyR'&&!e.repeat)warp(current)
 if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('hide')
 if(e.code.startsWith('Arrow'))e.preventDefault()
 keys[e.code]=true
})
addEventListener('keyup',e=>keys[e.code]=false)
function turn(dx,dy,s=.0036){yaw-=dx*s;pitch=T.MathUtils.clamp(pitch-dy*s,-1.42,1.32)}
document.addEventListener('mousemove',e=>{if(locked)turn(e.movementX,e.movementY,.0021)})
$('view').onpointerdown=e=>{if(locked){advance();return}drag={x:e.clientX,y:e.clientY,id:e.pointerId,d:0};$('view').setPointerCapture(e.pointerId)}
$('view').onpointermove=e=>{if(!drag||e.pointerId!==drag.id||locked)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;turn(dx,dy,e.pointerType==='touch'?.006:.004);drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy)}
$('view').onpointerup=e=>{if(drag&&drag.d<6)advance();drag=null}
$('view').onpointercancel=()=>drag=null
function joy(e){const b=$('pad').getBoundingClientRect();let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,r=Math.max(36,Math.hypot(x,y));stick=[x/r,-y/r];$('knob').style.transform='translate('+36*stick[0]+'px,'+(-36*stick[1])+'px)'}
$('pad').onpointerdown=e=>{$('pad').setPointerCapture(e.pointerId);joy(e)}
$('pad').onpointermove=e=>{if($('pad').hasPointerCapture(e.pointerId))joy(e)}
$('pad').onlostpointercapture=()=>{stick=[0,0];$('knob').style.transform=''}
const blocked=[
 [[0,0,5.08,2.45]],
 [[-3.99,-7.35,1.22,12.94],[3.99,-7.35,1.22,12.94],[0,-.8,1.91,1.95]],
 [[-.46,-1.5,2.75,3.19],[2.81,-2,1.03,1.03],[0,-5.45,9.5,.74]],
 [[0,-1,1.8,1.53],...[-5,-1.56,1.88,5.32].map((x,j)=>[x,-6-2.2*(j%2),1.78,1.47])],
 [[0,-.66,4.05,2.1]],
 [[-.96,3.79,.93,.91]],
 [[0,-10,2.07,2.1]],
 [[.89,-1.2,3.99,.93],[.89,-4.27,3.99,.93],[-2.33,.53,.76,.61],[0,-9,10,.35]]
]
for(let j=0;j<8;j++)for(let h of [-1,1])blocked[5].push([-1.5+h*2.4,-2-j*2.1,.41,.41])
for(let j=0;j<6;j++)for(let h of [-1,1])blocked[6].push([h*4.45,.37-3.32*j,.87,.94])
function nearest(x,z){return (Math.round(Math.atan2(x,-z)/arc)+8)%8}
function valid(x,z){
 if(balcony)return hypot(x,z)>2.46&&hypot(x,z)<5.63
 if(hypot(x,z)>146||hypot(x,z)<3.36)return false
 const i=nearest(x,z),[a,b]=local(i,x,z)
 if(abs(abs(a)-6.71)<1.88&&abs(b-5.1)<.41)return false
 if(abs(abs(a)-9.38)<.23&&b> -backs[i]&&b<5.74)return false
 if(obstacles.some(([j,u,v,w,h])=>j===i&&abs(a-u)<w&&abs(b-v)<h))return false
 return !blocked[i].some(([u,v,w,h])=>abs(a-u)<w&&abs(b-v)<h)
}
const keeps=Array(8).fill(false)
let balcony=false,lift=false,jump=0,velocity=0,sideQuest=false,swim=false,focusSite=-1
function hop(){if(jump<.001&&!swim){velocity=6.3;jump=.012}}
function compass(){
 let c=$('radar'),g=c.getContext('2d'),w=c.width
 g.clearRect(0,0,w,w);g.save();g.translate(w/2,w/2)
 let sc=w/107;g.scale(sc,sc);g.rotate(yaw);g.translate(-player.x,-player.z)
 drawChart(g,sc,false);g.restore()
 g.fillStyle='white';g.beginPath();g.moveTo(w/2,w/2-13);g.lineTo(w/2+9,w/2+10);g.lineTo(w/2,w/2+6);g.lineTo(w/2-9,w/2+10);g.fill()
}
function drawChart(c,s,large){
 c.fillStyle='#274471';c.fillRect(-300,-300,600,600);c.drawImage(mapBase,-extent,-extent,extent*2,extent*2)
 c.lineWidth=1.56;c.strokeStyle='#ffdcb6'
 for(let k=0;k<4;k++){c.beginPath();c.moveTo(...xyz(k*2,0,R-13));c.lineTo(...xyz(k*2,0,R-64));c.stroke()}
 c.beginPath();for(let j=0;j<=240;j++){let a=j*tau/240;c.lineTo(sin(a)*roadR(a),-cos(a)*roadR(a))}c.stroke()
 for(let i=0;i<8;i++){
  let [x,z]=xyz(i,0,0),a=secrets[i].position
  c.fillStyle=found[i]?'#ffdbaf':'#392957';c.beginPath();c.arc(x,z,large?7.5:4.6,0,tau);c.fill()
  c.fillStyle=found[i]?'#171635':'white';c.textAlign='center';c.textBaseline='middle';c.font='bold '+(large?9:6)+'px sans-serif';c.fillText(i+1,x,z+.35)
  c.fillStyle=keeps[i]?'#496b88':'#c5ffff';c.beginPath();c.moveTo(a.x,a.z-4);c.lineTo(a.x+3,a.z);c.lineTo(a.x,a.z+4);c.lineTo(a.x-3,a.z);c.fill()
 }
 c.fillStyle='#f6b488';c.beginPath();c.arc(0,0,4,0,tau);c.fill()
 if(large){c.fillStyle='#f54f57';c.strokeStyle='white';c.lineWidth=1.3;c.beginPath();c.arc(player.x,player.z,4.6,0,tau);c.fill();c.stroke()}
}
function chart(){
 const c=$('chart'),g=c.getContext('2d');g.save();g.translate(320,320);g.scale(640/304,640/304);drawChart(g,640/304,true);g.restore()
 $('keeps').textContent=keeps.filter(Boolean).length+' / 8 keepsakes'
}
$('jump').onpointerdown=hop
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!finished&&!$('atlas').open){e.preventDefault();hop()}})
function coastUpdate(i,x,z,dt){
 let y=underfoot(player.x,player.z),r=hypot(player.x,player.z)
 if(i===0)y+=.854*(1-smooth(9,14,hypot(x,z)))
 if(i===6&&abs(x)<2.37&&z>-11&&z<4.38)y+=clamp(.21+(.0-z+4)*.059,0,1.01)
 if(i===5&&abs(x)<9.33&&z>-18&&z<6.04)y+=z<3.36?-.34:.22
 if(abs(abs(x)-20)<5.12&&abs(z+3)<5.12)y=max(.64,y)
 lift=r<6||balcony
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
 const title=balcony?'Lantern gallery':r<16?'The Beacon':swim?'Open Water':r<61?'The Lagoon':abs(abs(x)-20)<9&&abs(z+3)<11?(x*(i%2?-1:1)>0?sideNames[i]:['Key workshop','Book pavilion','West telescope','Glasshouse','Call booths','Sun terrace','Pipe pavilion','Departure lounge'][i]):names[i]
 if($('title').textContent!==title)$('title').textContent=title
 if(Math.abs(sun.target.position.x-player.x)+Math.abs(sun.target.position.z-player.z)>14){
 sun.position.set(player.x-10,20,player.z+9);sun.target.position.set(player.x,0,player.z);sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true
 }
 compass()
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
 const i=hypot(player.x,player.z)<10?current:nearest(player.x,player.z);if(i!==zone)station(i)
 const [x,z]=local(i,player.x,player.z),[u,v,w]=pos[i]
 coastUpdate(i,x,z,dt);
cam.position.y+=len*.025*Math.sin(steps)
 cam.rotation.set(pitch,yaw,0,'YXZ')
 sky.position.copy(cam.position);stars.position.copy(cam.position)
 beacons.forEach((o,k)=>{o.position.y=pos[k][1]+Math.sin(clock*1.68)*.104;o.lookAt(cam.position);o.scale.setScalar(found[k]?.46:1)})
 prompt=lift||sideQuest||Math.hypot(x-u,z-w)<[3.8,3.6,2.82,3.24,3.09,3.06,3.47,3.04][i]
 $('act').hidden=!prompt
 if(prompt)$('verb').textContent=lift?(balcony?'Descend':'Ride to the lantern'):sideQuest?(keeps[i]?'Recall keepsake':'Take keepsake'):i===7&&found.every(Boolean)?'Play the lullaby':found[i]?'Replay note':verbs[i]
 const goal=found.every(Boolean)?7:found[i]?Array.from({length:8},(_,j)=>(j+i+1)%8).find(k=>!found[k]):i
 const [gx,gz]=xyz(goal,pos[goal][0],pos[goal][2]),a=Math.atan2(gx-player.x,player.z-gz)+yaw
 $('bearing').style.transform='rotate('+a+'rad)'
 $('dest').textContent=goal===i?(found.every(Boolean)?'Gate 08':verbs[i]):names[goal]
 $('distance').textContent=Math.round(Math.hypot(gx-player.x,gz-player.z))+' m'
}
let pixelBudget=1850000,average=0,frames=0
function resize(){
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5,Math.sqrt(pixelBudget/(w*h)))
 ren.setPixelRatio(d);ren.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?78:62;cam.updateProjectionMatrix()
 target.setSize(Math.floor(w*d),Math.floor(h*d));bloomA.setSize(Math.ceil(w*d/3),Math.ceil(h*d/3));bloomB.setSize(bloomA.width,bloomA.height);fx.uniforms.px.value.set(1/(w*d),1/(h*d))
}
addEventListener('resize',resize)
resize();warp(0)
function frame(t){
 if(last&&t-last<500&&document.visibilityState==="visible"){
  average+=t-last;frames++
  if(frames===48){
   if(average/frames>38&&pixelBudget>490000){pixelBudget=Math.max(480000,Math.min(pixelBudget*.68,innerWidth*innerHeight*.75));resize()}
   frames=0;average=0
  }
 }
 const dt=Math.max(0,Math.min(.1,(t-last)*.001));last=t;clock+=dt;time.value=clock
 if(!$('atlas').open&&!finished)update(dt)
 ren.setRenderTarget(target);ren.render(scene,cam)
 quad.material=blur;blur.uniforms.tex.value=target.texture;blur.uniforms.dir.value.set(1/bloomA.width,0);blur.uniforms.cut.value=half?.74:.62;ren.setRenderTarget(bloomA);ren.render(post,flat)
 blur.uniforms.tex.value=bloomA.texture;blur.uniforms.dir.value.set(0,1/bloomA.height);blur.uniforms.cut.value=0;ren.setRenderTarget(bloomB);ren.render(post,flat)
 quad.material=fx;ren.setRenderTarget(null);ren.render(post,flat)
 $('loader').hidden=true
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
