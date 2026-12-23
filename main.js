import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {ENGRAVE} from './engrave.js'
import {buildHeavens} from './heavens.js'
import {time,U,nightfall,dome,bake,hourAt,underOther,HOURS,COMMON,TONES,LIFT,GAIN} from './sky.js'
import {build,door,threads,strand,ring,pearl,nacre,coral,paint} from './places.js'
import {buildAtelier,formNames} from './atelier.js'
import {buildUnder} from './life/under.js'
import {createSound,notes} from './sound.js'
import {sandShader,ground} from './life/ground.js'
import finds from './life/finds.js'
import {isles} from './life/isles.js'
import {meadow,shallows} from './life/meadow.js'
import {crossing,threshold,verge,keepsake} from './life/connections.js'
import tide from './life/tide.js'
import {trail as lightPath} from './life/trail.js'
import {buildLives} from './life/index.js'
const $=s=>document.getElementById(s), pi=Math.PI, tau=2*pi, V=T.Vector3, R=108, arc=pi/4
const names=['The Terminal','The Archive','The Observatory','The Garden','The Exchange','The Pool','The Cathedral','The Waiting Room']
const verbs=['Wake the signal','Catch a frame','Align the orbit','Tune the light','Receive a pulse','Touch the reflection','Pluck the thread','Delay the dawn']
const words=['A note below the threshold of hearing.','A second of summer, saved twice.','Your shadow falls across a smaller moon.','Light turns to sound.','The line is open.','For one second, gravity forgets you.','The room remembers your voice.','One minute until the end of sleep.']
const pos=Array.from({length:8},(_,i)=>[0,i===0?2:1.79,i===6?-8:0])
const pitches=[.043,.24,.25,.147,.26,.12,.206,.123]
const ren=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',canvas:$('view')})
ren.toneMapping=T.NoToneMapping
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.07,900)
scene.add(dome)
function mesh(g,m,par=scene,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o
}
let seed=32;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function canvasTex(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const halo=canvasTex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [a,b] of [[0,1],[.12,.67],[.33,.27],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+b+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(p,x,y,z,s,color=0xe87868,opacity=.55){
 let o=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));o.scale.setScalar(s);o.position.set(x,y,z);p.add(o);return o}
const player=new V()
const rooms=[],beacons=[],parts=[]

function label(p,txt,x,y,z,width,rot=0){
 let tex=canvasTex(1024,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#fff4e5';c.font='400 58px Data,monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2,990)})
 document.fonts?.ready.then(()=>{const c=tex.image.getContext('2d');c.clearRect(0,0,1024,128);c.fillStyle='#fff4e5';c.font='400 58px Data,monospace';c.fillText(txt,512,64,990);tex.needsUpdate=true})
 let o=mesh(new T.PlaneGeometry(width,width/8),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),p,x,y,z);o.rotation.y=rot;return o
}
function xyz(i,x,z){let a=i*arc;return [Math.sin(a)*(R-z)+Math.cos(a)*x,-Math.cos(a)*(R-z)+Math.sin(a)*x]}
function local(i,x,z){let a=i*arc;return [Math.cos(a)*x+Math.sin(a)*z,R-Math.sin(a)*x+Math.cos(a)*z]}

// Tidelands. All elevation, path painting, map and collision samples share one height field.
const {sin,cos,hypot,abs,min,max,floor}=Math,clamp=T.MathUtils.clamp
const smooth=(a,b,t)=>{let q=clamp((t-a)/(b-a),0,1);return q*q*(3-2*q)}
const mix=(a,b,t)=>a+(b-a)*t
const SEA=-2.25,extent=152,N=400,step=extent*2/N,road=R-11,sz=N+1
const terrain=new T.PlaneGeometry(304,304,N,N);terrain.rotateX(-pi/2)
const attr=terrain.attributes.position,heights=new Float32Array(sz*sz),rgb=new Float32Array(3*sz*sz),depths=new Uint16Array(sz*sz),paths=new Float32Array(sz*sz)
const biomes=[0xe6a897,0xe6b7ae,0xe9a08d,0x82b5d1,0xeaa090,0xf4e3d9,0xe6b7ae,0xe8a593].map(x=>new T.Color(x))
const sand=new T.Color(0xf4e3d9),trail=new T.Color(0xf4e3d9),cliff=new T.Color(0xd9806c)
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
 heights[j]=h;attr.setY(j,h);depths[j]=T.DataUtils.toHalfFloat(clamp((h+7)/15,0,1));paths[j]=d
 let n=noise(x*.231,z*.231)
 let c=biomes[i].clone().lerp(cliff,smooth(2,6,h)).lerp(sand,smooth(.07,-1.97,h)).lerp(trail,smooth((ring<2?2.4:1.62)+.13*n,.77,d)*.91)
 c.multiplyScalar(1+n*.12+noise(x*1.29,z*1.29)*.04)
 c.toArray(rgb,j*3)
 const mapColor=(h<SEA?new T.Color(0x82b5d1).lerp(new T.Color(0xc4dde2),smooth(-6,-2,h)):c.clone().multiplyScalar(.73+.051*h)).convertLinearToSRGB()
 mapData.data.set([mapColor.r*255,mapColor.g*255,mapColor.b*255,255],j*4)
}
mc.putImageData(mapData,0,0)
terrain.setAttribute('color',new T.BufferAttribute(rgb,3));terrain.setAttribute('walk',new T.BufferAttribute(paths,1));terrain.computeVertexNormals()
// One set of vertices, a hundred tiles. Only the tiles in view are drawn, in the frame and in its reflections.
function coast(g,m){
 const M=10,cell=N/M,a=attr
 for(let q=0;q<M;q++)for(let p=0;p<M;p++){
  const idx=[],box=new T.Box3(),v=new V();let wet=true
  for(let j=q*cell;j<(q+1)*cell;j++)for(let i=p*cell;i<(p+1)*cell;i++){const k=j*sz+i;idx.push(k,k+sz,k+1,k+sz,k+sz+1,k+1)}
  for(let j=q*cell;j<=(q+1)*cell;j++)for(let i=p*cell;i<=(p+1)*cell;i++){box.expandByPoint(v.fromBufferAttribute(a,j*sz+i));if(v.y>SEA-1.2)wet=false}
  if(wet)continue // always under the waves
  const t=new T.BufferGeometry();for(const n of ['position','normal','color','walk'])t.setAttribute(n,g.attributes[n]);t.setIndex(idx);t.boundingBox=box;t.boundingSphere=box.getBoundingSphere(new T.Sphere());mesh(t,m)
 }
}
// The coast is one soft body. Lines belong to the person walking on it.
const beach=ground(player)
const relief=new T.DataTexture(heights,sz,sz,T.RedFormat,T.FloatType);relief.needsUpdate=true // read point by point, so no filter is needed
coast(terrain,paint(`${ENGRAVE}${sandShader}
uniform vec2 centres[8];float focus(vec2 p){float d=99.;for(int i=0;i<8;i++)d=min(d,distance(p,centres[i]));return d;}
uniform sampler2D relief;
// The ground is made of flat triangles. The engraver draws the curve that runs through them.
float lie(vec2 x){vec2 p=(x/304.+.5)*400.,i=floor(p+.5),f=p-i;ivec2 q=ivec2(i);vec3 a=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)),b=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y));float h=0.;
 for(int j=0;j<3;j++)for(int k=0;k<3;k++)h+=a[k]*b[j]*texelFetch(relief,clamp(q+ivec2(k-1,j-1),ivec2(0),ivec2(400)),0).r;return h;}
varying vec3 tint;varying float way;void main(){vec3 v=normalize(cameraPosition-W),n=normalize(N);float dist=length(cameraPosition-W);
 vec3 amb=light(normalize(n*vec3(1.5,1.,1.5)));amb=mix(vec3(dot(amb,vec3(.3,.5,.2))),amb,.4);amb+=.16*(1.-smoothstep(.1,.8,amb.g)); // blue shade on warm sand would be mauve
 vec3 c=mix(tint,PEARL*.75,.08)*(amb*1.28+.09*mix(BLUSH,CYAN,.4));
 // Sand is one soft body. Wide drifts of blush and pearl, no engraving.
 float drift=noise(vec3(W.xz*.055,W.y*.22+3.)),fine=noise(vec3(W.xz*.21,W.y*.5+9.));
 c=mix(c,c*mix(vec3(.90,.97,1.07),vec3(1.12,1.0,.93),smoothstep(.25,.75,drift+.18*(fine-.5))),.75);
 c*=.96+.10*smoothstep(-1.5,5.,W.y);
 // Lines appear only around a person, as rings from their own steps.
 float near=distance(W.xz,hand.xz),k=near/.72+.10*noise(vec3(W.xz*.6,3.)),ek=fwidth(k),comb=1.-smoothstep(.02+ek*.4,.05+ek*1.5,abs(fract(k)-.5));
 c=mix(c,c*1.35+BLUSH*.10,comb*.55*(1.-smoothstep(1.2,4.6,near))*(1.-smoothstep(.25,.7,ek)));
 float g=pow(1.-clamp(dot(n,v),0.,1.),4.);c=mix(c,other(reflect(-v,n),4.),g*.34);
 // The engraving. Lines follow the height of the land and circle each place. Their width is the shade.
 float place=focus(W.xz),lum=dot(amb,vec3(.3,.5,.2)),bank=smoothstep(-2.3,-1.7,W.y);
 float lay=lie(W.xz)*1.15+2.6*noise(vec3(W.xz*.043,5.))+.7*noise(vec3(W.xz*.13,8.)),rake=place*.62+.5*noise(vec3(W.xz*.12,2.));
 float f=mix(lay,rake,smoothstep(16.,9.,place));
 // The land is laid down in bands, like agate. Neighbouring bands take different colours of the shell.
 {float g=lay*1.9+.5*noise(vec3(W.xz*.31,4.)),id=floor(g),q=fract(g),h=hash(vec2(id,3.)),h2=hash(vec2(id+1.,3.)),e=clamp((q-.5)/max(fwidth(g)*1.5,.03)+.5,0.,1.);
  #define SHELL(h) (h<.22?vec3(.80,.97,1.13):h<.42?vec3(1.13,1.05,1.02):h<.60?vec3(1.10,.86,.76):h<.76?vec3(1.02,.98,.90):vec3(.93,.90,.93))
  c*=mix(vec3(1.),mix(SHELL(h),SHELL(h2),e),.85*smoothstep(9.,17.,place)*smoothstep(1.6,2.6,way)*bank);
  c+=c*.16*exp(-sq((q-.5)*9.))*smoothstep(9.,17.,place)*bank*(1.-night);}
 float shade=clamp(1.15-lum*.95,0.,1.),quiet=smoothstep(.34,.62,noise(vec3(W.xz*.036,31.))+.45*shade);
 float road=smoothstep(1.5,2.4,way),cut=isolines(f,.05,mix(17.,9.,shade),shade*mix(.8,.1,night))*bank*road*mix(mix(.45,.5,night),1.,max(quiet,.8*smoothstep(17.,12.,place)));
 // A medallion lies under every threshold and every keepsake.
 float turn8=floor(atan(W.x,-W.z)/.7853982+.5)*.7853982;vec2 lp=vec2(cos(turn8)*W.x+sin(turn8)*W.z,108.-sin(turn8)*W.x+cos(turn8)*W.z);
 vec2 seal=vec2(abs(lp.x)-20.,lp.y+.48)/6.2,rose=vec2(lp.x,lp.y+26.)/8.;
 float medal=0.;if(dot(seal,seal)<1.1)medal=guilloche(seal,12.,t*.02);else if(dot(rose,rose)<1.1)medal=guilloche(rose,16.,-t*.015);
 cut=max(cut*smoothstep(.98,1.06,min(length(seal),length(rose))),medal*bank);
 float edge=max(hair(way-1.55,.5),hair(way-1.75,.2)*.7)*bank*step(12.,length(W.xz));float bead=smoothstep(.10,.06,abs(way-1.65))*smoothstep(.2,.6,sin(lay*40.));
 cut=max(cut,max(edge,.0*bead))*(1.-smoothstep(70.,150.,dist));
 {float l=dot(c,vec3(.3,.5,.2));c=mix(c,l*mix(ORBITAL*1.5,mix(CYAN,tint,.35)*1.25,smoothstep(.25,.95,l)),.86*night);}
 c=mix(c,c*mix(vec3(.60,.70,.86),vec3(.74,.62,.60),smoothstep(.3,.9,lum)),cut*1.05*(1.-night));
 float run=pow(.5+.5*sin(f*1.7-t*.5+noise(vec3(W.xz*.05,t*.05))*9.),5.);
 c+=shine(mix(mix(CYAN,ORBITAL,.35),PEARL,clamp(run+medal*.6,0.,1.)))*cut*night*(.10+.50*run+.35*medal+.25*edge);
 // Mica. It answers the angle of the eye, so it moves when a person does.
 {vec2 mc=W.xz*(dist<9.?9.:dist<26.?3.6:1.3),mi=floor(mc);float h=hash(mi);vec2 mf=fract(mc)-.5-.5*(vec2(hash(mi+3.),hash(mi+9.))-.5);
 float glit=step(.86,h)*smoothstep(.20,.02,length(mf*vec2(1.,clamp(abs(v.y)*3.,.2,1.))))*pow(.5+.5*cos(dot(v,vec3(31.,17.,23.))+h*600.+t*.3),14.);
 c+=shine(mix(CYAN,IVORY,hash(mi+5.)))*glit*bank*mix(.35,1.5,night)*(1.-smoothstep(50.,95.,dist));}
 c=dunes(c,n,v,dist);
 float q=reach(W,3.4);c=mix(c,c*vec3(1.35,.86,.76)+CORAL*.07,q*.6);
 gl_FragColor=vec4(air(c,W),1.);}`,{uniforms:{...beach.uniforms,relief:{value:relief},centres:{value:pos.map(([x,,z],i)=>new T.Vector2(...xyz(i,x,z)))}},vert:`attribute vec3 color;attribute float walk;varying float way;varying vec3 W,N,P,tint;void main(){tint=color;way=walk;P=position;W=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`}))
const heightTex=new T.DataTexture(depths,sz,sz,T.RedFormat,T.HalfFloatType);heightTex.magFilter=heightTex.minFilter=T.LinearFilter;heightTex.needsUpdate=true
function sample(array,x,z){
 let u=clamp((x+extent)/step,0,N-.00001),v=clamp((z+extent)/step,0,N-.00001),a=floor(u),b=floor(v),k=a+b*sz
 return mix(mix(array[k],array[k+1],u-a),mix(array[k+sz],array[k+sz+1],u-a),v-b)
}
const height=(x,z)=>sample(heights,x,z)
const tend=meadow({scene,cam,xyz,height,walk:(x,z)=>sample(paths,x,z),sea:SEA})
function bridge(r){return .414+1.33*sin(pi*clamp((r-31)/57,0,1))**2}
function underfoot(x,z){
 if(hypot(x,z)<31.18)return .47
 let h=height(x,z),r=hypot(x,z),i=landid(x,z),[a,b]=local(i,x,z)
 if(abs(a)<9.5&&b<11&&b>-backs[i]&&i!==7)h=max(h,-.008)
 if(i%2===0&&abs(a)<2.272&&r>=30.5&&r<=88.62)h=max(h,bridge(r))
 return h
}
const secrets=[],motions=[],discoveries=['You can hear the space between two keystrokes.','The missing frame shows you asleep.','Light from a sun that went out yesterday.','There is a pearl inside every frequency.','Someone is breathing on the line.','Below you, the sky is still awake.','The thread unravels into a single note.','Departure delayed by one more dream.']
const stage=new T.Group();scene.add(stage)
let near=-1,studio=false
const tuned=Array(6).fill(false),{forms,canticle,on}=buildAtelier({scene,stage,motions,player:player,label})
function animateAtelier(t,dt){
 for(let [i,{s,p,mark,halo}] of forms.entries()){
 let d=hypot(player.x-p.position.x,player.z-p.position.z),v=1-smooth(3,13,d)
 on[i]=dt===null?+tuned[i]:on[i]+(tuned[i]-on[i])*(1-Math.exp(-dt*1.35))
 s.position.y=5.85+.12*sin(t*.5+i)+on[i]*.3
 s.rotation.y=[.12,.1,.05,0,.0,0][i]*sin(t*.37+i)+(i===1?t*.05:0)
 halo.visible=tuned[i];mark.material=tuned[i]?nacre:coral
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
 note(notes[near]);note(notes[near]*1.5,.24);touch(forms[near].p.localToWorld(new V(0,.8,4.4)))
 toast(n===6?'All six voices joined. Ascend at the Axis to hear the chord.':formNames[near]+(tuned[near]?' tuned':' released')+'   /   '+n+' of 6')
}

for(let i=0;i<8;i++){
 let p=new T.Group();scene.add(p);rooms.push(p);let [x,z]=xyz(i,0,0);p.position.set(x,0,z);p.rotation.y=-i*arc;p.updateMatrixWorld()
 parts[i]=build[i](p,motions,{player,height})
 // One coral point per place. It is where the hand goes.
 let q=new T.Group();p.add(q);q.position.set(...pos[i]);beacons.push(q)
 pearl(q,0,0,0,.15,coral);{const l=[];strand(l,ring(0,0,0,.37),60,.012,{tone:1});threads(q,l)}glow(q,0,0,0,1.5,0xe87868,.55)
 let star=new T.Group(),a=i%2?-20:20;scene.add(star);let [u,v]=xyz(i,a,-.48);star.position.set(u,2.18,v)
 keepsake(star,i);secrets.push(star)
 // A threshold shows the hour it leads to.
 if(i<7){const s=i%2?20:-20,g=new T.Group();p.add(g);g.position.set(s,2.42,-.48)
  door(g,new T.CircleGeometry(2.2,80),(i+1)%8,{az:i*arc})
  threshold(g)}
 verge(p,i,R,arc,roadR)
 if(i%2===0)crossing(p,R,bridge)
}
// One thing at a time may carry the body. It returns the eye, and the frame the eye stands in.
let carrier=null,offer=null
const sound=createSound(),{audio,note}=sound
const under=buildUnder({rooms,terrain,player,change:crossSea})
function crossSea(down){
 const pool=under.fromPool
 if(!down){
  warp(current);update(0)
  if(pool||current===5)life.lives[5].returned()
  return
 }
 part();carrier=offer=null;prompt=swim=sideQuest=lift=studio=false;near=passage=-1
 jump=velocity=0;resetKeys();jumpHour=true;$('toast').hidden=true;$('compass').style.visibility='hidden'
 if(pool){
  const [x,z]=xyz(5,0,9);player.set(x,0,z);yaw=-5*arc;pitch=.21
 }
 player.y=height(player.x,player.z)*.46+2.24;sound.under(1)
}
const life=buildLives({under,rooms,scene,parts,player,touch:p=>touch(p),say:(s,ms)=>toast(s,ms),sound,carry:c=>{carrier=c;jump=velocity=0}})
const shells=finds({scene,player,xyz,height,note});motions.push(shells.tick)
const swimmer=tide({scene,player,awake:life.awake,carry:c=>{carrier=c;jump=velocity=0},underfoot,bridge,shadow:beach.uniforms.shadow.value,say:(s,ms)=>toast(s,ms)})
motions.push((t,dt)=>swimmer.tick(t,dt,carrier))
const heavens=buildHeavens({scene,awake:life.awake});motions.push(heavens.tick)
const path=lightPath({scene,player})
let lastVoice=-1
function sing(){
 canticle.visible=tuned.every(Boolean)
 if(!balcony||!canticle.visible)return
 let voice=forms.findIndex(({p})=>hypot(player.x-p.position.x*15/21,player.z-p.position.z*15/21)<3)
 if(voice!==lastVoice&&voice>=0){note(notes[voice],0,.25);const p=forms[voice].p.position;touch(new V(p.x*15/21,19.2,p.z*15/21))}
 lastVoice=voice
}
motions.push(sing)
// Suspended light. Sparse enough to count.
{const n=1500,p=new Float32Array(n*3),k=new Float32Array(n);for(let j=0;j<n;j++){p.set([rand()*280-140,.4+rand()**2*26,rand()*280-140],j*3);k[j]=rand()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('k',new T.BufferAttribute(k,1))
 const m=paint(`varying float b;void main(){vec2 q=(gl_PointCoord-.5)*2.;float a=exp(-dot(q,q)*9.)+max(0.,1.-length(q))*(exp(-abs(q.x)*16.)+exp(-abs(q.y)*16.))*.6;gl_FragColor=vec4(mix(IVORY,here(vec3(0.,.1,-1.),5.),.3)*1.6,a*b);}`,
 {transparent:true,depthWrite:false,vert:`attribute float k;uniform float t;uniform vec2 view;varying float b;void main(){vec4 p=viewMatrix*vec4(position+vec3(breeze().x,0.,breeze().y)*(2.+k*3.)+vec3(sin(t*.11+k*70.),.6*sin(t*.2+k*40.),cos(t*.09+k*50.)),1.);gl_Position=projectionMatrix*p;float s=(.03+.1*k*k)*projectionMatrix[1][1]*view.y/max(.6,-p.z);b=min(1.,s/3.)*pow(.5+.5*sin(t*(.5+k)+k*600.),6.)*smoothstep(1.,3.,-p.z);gl_PointSize=clamp(s*2.4,2.5,26.);}`})
 m.fragmentShader=m.fragmentShader.replace('varying vec3 W,N,P;','');const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o)}

// The pool keeps the night. It is photographed under the other hour.
const water=new Reflector(new T.PlaneGeometry(39,44),{textureWidth:768,textureHeight:512,clipBias:.003,multisample:0})
water.position.set(0,.036,-10.5);water.rotation.x=-pi/2;rooms[5].add(water)
Object.assign(water.material.uniforms,U)
water.material.vertexShader=`uniform mat4 textureMatrix;varying vec2 bed;varying vec4 ref;varying vec3 W;void main(){bed=position.xy;ref=textureMatrix*vec4(position,1.);W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
water.material.fragmentShader=COMMON+ENGRAVE+`varying vec2 bed;uniform sampler2D tDiffuse;varying vec4 ref;varying vec3 W;void main(){vec3 v=normalize(cameraPosition-W);float r=length(cameraPosition-W);
 float a=noise(vec3(W.xz*1.1,t*.34))-.5,b=noise(vec3(W.zx*2.3+7.,t*.5))-.5;vec2 g=vec2(a+.45*b,b*.6-a*.5);g+=.12*vec2(sin(W.z*5.+t*1.7+a*7.),cos(W.x*3.+t));
 vec2 uv=ref.xy/ref.w+g*vec2(.014,.03)/(1.+r*.03);vec3 m=shine(texture2D(tDiffuse,clamp(uv,.004,.996)).rgb);float f=pow(1.-clamp(v.y,0.,1.),2.5);
 vec3 c=mix(COBALT*.34,m,.66+.34*f);float d=distance(W.xz,hand.xz);c+=mix(IVORY,CORAL,.6)*exp(-sq((d-1.1-.5*sin(t*1.3))*5.))*.35;
 // The bowl narrows towards the lagoon. Smaller hollowed shells share its sky.
 vec2 q=abs(bed)-vec2(8.7,12.4);
 float lip=length(max(q,0.))+min(max(q.x,q.y),0.)-5.35-.067*bed.y;
 lip+=.44*sin(bed.x*1.17+bed.y*.53)+.21*cos(bed.y*1.42-bed.x*.36);
 vec2 ebb=vec2(abs(bed.x),bed.y+.9*sin(bed.x));
 float hollow=min(length((ebb-vec2(14.98,-8.))*vec2(1.,.67))-1.55,
  length((ebb-vec2(15.86,-3.3))*vec2(1.,.82))-.98);
 hollow=min(hollow,length((ebb-vec2(10.4,-16.))*vec2(.88,1.))-.94);
 float shore=min(lip,hollow),w=max(fwidth(shore),.005);
 float cut=isolines(shore,.12,6.,.08)*smoothstep(1.6,.24,abs(shore));
 float rim=max(hair(shore,.85),hair(shore-.29,.25));
 if(shore>1.82+.24*sin(bed.x+bed.y))discard;
 vec3 shell=mix(CREAM,FOAM,.55+.32*sin(shore*6.))*(.51+.16*sin(shore*12.));
 shell=mix(shell,ORBITAL,cut*.44);
 c=mix(c,shell,smoothstep(-w,w,shore));
 c+=shine(mix(CYAN,IVORY,rim))*(.34*rim+cut*.13);
 gl_FragColor=vec4(air(c,W),1.);}`
// Planar reflection, refracted shallow colour, depth-sensitive foam and a counted glitter.
const sea=new Reflector(new T.PlaneGeometry(1400,1400,280,280),{textureWidth:640,textureHeight:360,multisample:0,clipBias:.001})
{const p=sea.geometry.attributes.position;for(let j=0;j<p.count;j++){const w=v=>{const u=v/700;return 700*u*(.28+.72*u*u)};p.setX(j,w(p.getX(j)));p.setY(j,w(p.getY(j)))}sea.geometry.computeBoundingSphere()}
sea.rotation.x=-pi/2;sea.position.y=SEA;scene.add(sea)
isles(scene,SEA,cam,sea.camera)
const reflectSea=sea.onBeforeRender,reflectPool=water.onBeforeRender
sea.onBeforeRender=function(r,s,c){const was=water.visible;water.visible=false;underOther(()=>reflectSea.call(this,r,s,c));water.visible=was}
water.onBeforeRender=function(r,s,c){sea.visible=false;underOther(()=>reflectPool.call(this,r,s,c));sea.visible=true}
const waveCode=`
uniform sampler2D terrainH;
float bottomAt(vec2 x){return texture2D(terrainH,clamp((x/304.+.5)*(400./401.)+.5/401.,0.,1.)).r*15.-7.;}
void swell(inout vec3 d,inout vec2 grad,vec2 x,vec2 u,float k,float a,float speed){
 float p=dot(x,u)*k+t*speed;
 float c=cos(p),s=sin(p);
 d.xz+=u*a*.55*c;d.y+=s*a;grad+=u*k*a*c;
}
`
Object.assign(sea.material.uniforms,U,{terrainH:{value:heightTex}})
sea.material.vertexShader='uniform float t;'+waveCode+`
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
sea.material.fragmentShader=COMMON+waveCode+ENGRAVE+`
uniform sampler2D tDiffuse;varying vec4 ref;varying vec3 P;varying vec2 slope;
float noise(vec2 x){
 vec2 a=floor(x),b=fract(x);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),b.x),b.y);
}
void main(){
 vec2 x=P.xz;float dep=max(0.,P.y-bottomAt(x));vec3 eye=normalize(cameraPosition-P);float dist=length(cameraPosition-P);
 vec3 d=vec3(0.);vec2 g=slope;float wind=noise(x*.51+t*.25);
 float high=1.-.75*smoothstep(6.,26.,eye.y*dist); // from the air, regular waves would weave a check
 swell(d,g,x+wind*1.1,vec2(.224,.975),2.82,.044*high,3.7);
 swell(d,g,x+wind,vec2(.82,.572),5.73,.018*high,5.14);
 swell(d,g,x+wind*.37,vec2(-.39,.921),10.72,.009*high*high,6.32);
 swell(d,g,x+wind*.185,vec2(.667,.745),19.24,.0036*high*high,8.14);
 g*=mix(.80,.16,smoothstep(14.,80.,dist));
 vec3 N=normalize(vec3(-g.x,1.,-g.y));
 vec3 dir=reflect(-eye,N);
 float f=.048+.87*pow(1.-clamp(dot(N,eye),.0,1.),4.);
 vec2 uv=clamp(ref.xy/ref.w+vec2(dot(g,vec2(viewMatrix[0].x,viewMatrix[2].x))*.072,g.y*.071+g.x*.04)+vec2(0.,(P.y+2.25)*.023),.006,.994);
 vec3 reflected=vec3(0.);float wsum=0.;for(int j=-2;j<=2;j++)for(int i=-1;i<=1;i++){float q=exp(-float(i*i)*.6-float(j*j)*.35);reflected+=q*min(texture2D(tDiffuse,clamp(uv+vec2(float(i)*.0040,float(j)*.0062),.004,.996)).rgb,vec3(6.));wsum+=q;}reflected=shine(reflected/wsum);
 vec3 deep=other(vec3(eye.x,-.5,eye.z),4.);
 vec3 body=mix(mix(CYAN,ORBITAL,.35)*.95,mix(deep*.7,ORBITAL*.85,.6),1.-exp(-.62*dep));body+=CYAN*.16*(wind+d.y+P.y+2.19)*exp(-.25*dep);
 vec3 col=mix(body,reflected,clamp(f*.9+.12,0.,1.));
 // Light gathers under the other hour's sun. Every spark is one cell of water at one angle.
 vec3 sun=normalize(bs+vec3(0.,.06,0.));float lane=pow(max(dot(normalize(vec3(dir.x,0.,dir.z)),normalize(vec3(sun.x,0.,sun.z))),0.),26.);
 float cell=1.7+floor(dist/26.)*1.6;vec2 cp=x/cell*3.,ci=floor(cp);float h=hash(ci);vec2 cf=fract(cp)-.5-.6*(vec2(hash(ci+3.),hash(ci+9.))-.5);
 float spark=smoothstep(.17,.0,length(cf*vec2(1.,.55)))*step(.5,h)*pow(.5+.5*sin(t*(1.1+2.4*h)+h*90.+wind*8.),7.);
 vec3 warm=mix(BLUSH,CORAL,.35+.4*hash(ci+17.));col+=mix(warm,shine(mix(PEARL,CYAN,.3)),night)*spark*(lane*3.4+.10)*smoothstep(2.,14.,dist);col+=mix(bl,shine(bl)*1.3,night)*lane*pow(max(dot(dir,sun),0.),60.)*.5*smoothstep(-.4,.7,wind);
 float l=noise(x*1.71+wind*2.+t*.25)*.6+.4*noise(x*6.78-t*.44);
 float foam=(1.-smoothstep(.11,.89,dep+l*.31))*(.51+.49*sin(dep*19.-t*2.+wind*9.));
 foam+=smoothstep(.29,.46,P.y+2.25)*smoothstep(.51,.87,l)*.3;
 // A chart of the shallows. Each line is one depth.
 float soft=max(0.,P.y-.25*(bottomAt(x+vec2(.9,.3))+bottomAt(x+vec2(-.3,.9))+bottomAt(x-vec2(.9,.3))+bottomAt(x-vec2(-.3,.9))));
 float sound=isolines(soft+.35*noise(x*.16)+.10*d.y,.12,mix(20.,15.,night),.15)*smoothstep(5.5,.3,dep)*(1.-smoothstep(55.,120.,dist));
 col+=mix(IVORY*.20,shine(mix(CYAN,FOAM,.5))*(.16+.5*pow(.5+.5*sin(dep*2.6-t*.8+wind*5.),4.)),night)*sound;
 // At night every wave carries small lights. Crests are drawn with them.
 if(night>.0){
  for(int i=0;i<3;i++){float cs=(i==0?.55:i==1?1.5:4.2)*(1.+floor(dist/38.)*.7);vec2 q=x/cs+vec2(t*.05*float(i+1),0.),k=floor(q);float hh=hash(k+float(i)*17.);if(hh<.70)continue;
   vec2 o=fract(q)-.5-.55*(vec2(hash(k+3.),hash(k+9.))-.5);float tw=pow(.5+.5*sin(t*(.8+2.6*hh)+hh*300.+wind*6.),9.);
   vec3 tone=hh>.985?mix(CORAL,IVORY,.2):mix(CYAN,IVORY,hash(k+21.));
   col+=shine(tone)*tw*night*smoothstep(.16,.0,length(o*vec2(1.,.6)))*(i==2?3.2:1.7)*smoothstep(1.5,6.,dist);}
  float crest=hair(sin(dot(x,vec2(.88,.475))*.936+wind*4.+t*.9)+.25*sin(dot(x,vec2(-.24,.97))*1.5+t),.4)*smoothstep(.38,.75,wind)*(1.-smoothstep(30.,80.,dist));
  col+=shine(mix(ORBITAL,CYAN,.7))*crest*.30*night;
  col+=shine(CYAN)*night*.55*exp(-sq((distance(x,hand.xz)-1.4-.5*sin(t))*1.3))*smoothstep(4.,1.,abs(hand.y-P.y));
 }
 ${shallows}
 col=mix(col,mix(IVORY*(.25+.75*here(vec3(0.,.6,-.8),6.)),shine(mix(FOAM,CYAN,.35))*.55,night),clamp(foam*1.5*l,0.,.85));
 gl_FragColor=vec4(air(col,P),1.);
}`

const half=ren.extensions.has('EXT_color_buffer_float'),type=half?T.HalfFloatType:T.UnsignedByteType
const target=new T.WebGLRenderTarget(1,1,{type,samples:ren.capabilities.maxSamples>=4?4:0,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const plain=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type}),bloomA=plain(),bloomB=plain(),held=plain()
let lit=plain(),was=plain()
const screenVS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const screen=(uniforms,fragmentShader)=>new T.ShaderMaterial({uniforms,fragmentShader,vertexShader:screenVS,depthTest:false,depthWrite:false})
const blur=screen({tex:{value:null},dir:{value:new T.Vector2()},cut:{value:0}},`varying vec2 u;uniform vec2 dir;uniform float cut;uniform sampler2D tex;
void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){
 float f=float(i);float a=exp(-f*f*.045);vec3 v=min(texture2D(tex,u+dir*f*1.35).rgb,vec3(9.));
 if(cut>0.){float l=max(v.r,max(v.g,v.b));v*=smoothstep(cut*.7,cut*1.5,l);}
 c+=v*a;w+=a;}gl_FragColor=vec4(c/w,1.);}`)
// Touch. A coral front leaves the hand, crosses every surface it meets, and is pearl by the time it settles.
const steps6=Array.from({length:6},()=>new T.Vector4(0,-99,0,-99)),touched={value:new T.Vector4(0,-99,0,-99)}
let stepAt=0,stepLast=new V()
function touch(p){touched.value.set(p.x,p.y,p.z,time.value)}
const persist={value:.5}
const develop=screen({tex:{value:null},prev:{value:null},depth:{value:target.depthTexture},inv:{value:new T.Matrix4()},eye:{value:new V()},keep:{value:0},touched,foot:{value:steps6},night:U.night,t:time},TONES+`varying vec2 u;uniform sampler2D tex,prev,depth;uniform mat4 inv;uniform vec3 eye;uniform vec4 touched,foot[6];uniform float keep,t,night;
bool bad(vec3 c){return any(isnan(c))||any(isinf(c));}
void main(){vec3 c=texture2D(tex,u).rgb;float z=texture2D(depth,u).r;if(bad(c))c=texture2D(tex,u+vec2(.004,0.)).rgb;if(bad(c))c=vec3(0.);c=clamp(c,0.,64.);
 if(z<.99999){vec4 q=inv*vec4(vec3(u,z)*2.-1.,1.);vec3 p=q.xyz/q.w;
  float a=t-touched.w;if(a>=0.&&a<7.){float d=distance(p,touched.xyz),r=a*13.*(1.-a*.045),w=.16+a*.34,e=exp(-a*.62);
   float front=exp(-sq((d-r)/w)),wake=exp(-sq((d-r+w*3.2)/(w*.7)))*.42+exp(-sq((d-r+w*6.)/(w*.6)))*.2;
   vec3 ink=mix(CORAL*1.5,PEARL*1.35,smoothstep(.0,2.6,a));c=mix(c,c*.6+ink,front*e*.9);c+=PEARL*wake*e*.5;}
  for(int i=0;i<6;i++){float b=t-foot[i].w;if(b<0.||b>3.2)continue;float d=distance(p,foot[i].xyz);if(d>6.)continue;float r=b*2.1;c=mix(c,mix(CORAL*1.1,BLUSH,smoothstep(.2,1.6,b)),clamp((1.-.6*step(.5,night))*(exp(-sq((d-r)*9.))+.45*exp(-sq((d-r*.66)*11.)))*exp(-b*1.2),0.,1.)*.75);}
 }
 // Light leaves slowly. Darkness never smears.
 if(keep>.001){vec3 o=texture2D(prev,u).rgb;if(!bad(o))c=max(c,mix(c,o,keep));}
 gl_FragColor=vec4(c,1.);}`)
const exposure={value:1},film={value:.05},halation={value:.36},seam={value:new T.Vector3(1,.5,.5)}
const optics={value:new T.Vector2()}
const fx=screen({optics,night:U.night,tint:{value:new V(1,1,1)},exposure,film,halation,seam,blurred:{value:bloomB.texture},held:{value:held.texture},tex:{value:null},px:{value:new T.Vector2()},t:time},TONES+`varying vec2 u;uniform sampler2D tex,blurred,held;uniform vec2 optics;uniform vec3 tint,seam;uniform float exposure,film,halation,night;uniform vec2 px;uniform float t;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 frame(vec2 u){vec2 e=(u-.5)*.0005;vec3 c=vec3(texture2D(tex,u+e).r,texture2D(tex,u).g,texture2D(tex,u-e).b),b=texture2D(blurred,u).rgb;
 vec3 o=max(b-c*.55,0.);float l=dot(o,vec3(.4,.4,.2));return c+halation*(o*.5+l*vec3(.9,.34,.16)*.55);}
void main(){vec3 c;
 if(seam.x<1.){ // One horizon opens onto another.
  float e=seam.x,y=mix(seam.y,seam.z,e),w=.010*sin(u.x*9.+t*2.2)+.006*sin(u.x*31.-t*3.)+.003*sin(u.x*77.+t*4.),gap=e*1.12,s=u.y-y+w*(1.-e)*smoothstep(0.,.06,e),k=abs(s)-gap;
  if(k<0.)c=frame(vec2(u.x,u.y+sign(s)*.05*(1.-e)*(1.-e)*exp(k*7.)));
  else{float f=sign(s);vec2 q=vec2(u.x,clamp(y+f*(abs(s)-gap*(.62+.38*exp(-k*5.))),.002,.998));c=texture2D(held,q).rgb;}
  float line=exp(-abs(k)*(190.-90.*e));c+=mix(CORAL*2.4,PEARL*2.,smoothstep(.05,.6,e))*line*(1.-smoothstep(.55,1.,e))+CORAL*.35*exp(-abs(k)*22.)*(1.-smoothstep(.2,.9,e));
 }else if(optics.x>0.){
  vec2 q=u-.5;float r=dot(q,q);
  c=frame(.5+q*(1.+optics.x*(r*.86-.43)));
  c=mix(c,FOAM,optics.x*smoothstep(.22,.6,r)*.6);
 }else c=frame(u);
 if(optics.y>0.)c=mix(c,STEEL*.38,optics.y*smoothstep(.026,.11,abs(u.x-.5)-.5*(1.-optics.y)));
 // Blue and blush meet through pearl. No brand colour has green as its lowest channel, so violet is always an accident of mixing.
 c.g+=.8*max(min(c.r*1.14,c.b)-c.g,0.);
 c.r-=night*.55*max(min(c.r,c.b)-c.g*.92,0.); // a night blue leans to the sea, not to violet
 c*=tint*exposure;
 c=(c*(1.89*c+.205))/(c*(1.87*c+.765)+.275);c=pow(max(c,vec3(0.)),vec3(.4545));
 float d=length(u-.5);c*=1.-.2*d*d*d*2.;c=c*vec3(${GAIN})+vec3(${LIFT});
 // Grain is densest in the middle tones, as it is on film.
 float l=dot(c,vec3(.3,.5,.2)),g=h2(gl_FragCoord.xy+floor(t*12.)*17.3)-.5,g2=h2(floor(gl_FragCoord.xy*.5)+floor(t*12.)*9.1)-.5;
 c+=film*(g*.7+g2*.5)*(.35+1.3*l*(1.-l)*2.);gl_FragColor=vec4(c,1.);}`)
const quad=mesh(new T.PlaneGeometry(2,2),fx,post);quad.frustumCulled=false
const calm=matchMedia('(prefers-reduced-motion: reduce)')
let opening=0
// Hold the last frame, then part it along its own horizon.
const horizonY=()=>clamp(.5-.5*Math.tan(cam.rotation.x)/Math.tan(cam.fov*pi/360),.12,.88)
function part(){
 if(!clock||exporting)return
 sound.turn();hold();seam.value.x=0;opening=.0001
}
function hold(){quad.material=copy;copy.uniforms.tex.value=was.texture;ren.setRenderTarget(held);ren.render(post,flat);ren.setRenderTarget(null);seam.value.set(1,horizonY(),.5);fresh=true}
const copy=screen({tex:{value:null}},'varying vec2 u;uniform sampler2D tex;void main(){gl_FragColor=vec4(texture2D(tex,u).rgb,1.);}')
let fresh=true
let yaw=0,pitch=0,current=0,steps=0,clock=0,drag=null,locked=false,finished=false,last=0,zone=-1,prompt=false,keys={},stick=[0,0],timer,muted=false
const found=Array(8).fill(false)
addEventListener('pointerdown',audio)
addEventListener('keydown',audio)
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
 rooms.forEach((r,j)=>{r.visible=Math.min(Math.abs(j-i),8-Math.abs(j-i))<=2})
 refresh()
}
function resetKeys(){keys={};stick=[0,0];$('knob').style.transform='';drag=null}
function warp(i){
 sound.under(0); optics.value.set(0,0);under.reset();$('compass').style.visibility='';carrier=null;part();near=-1;studio=false;passage=-1;balcony=false;lift=false;jump=0;velocity=0;swim=false;sideQuest=false;prompt=false;
 const [x,z]=xyz(i,0,8.55);player.set(x,2.24,z);yaw=-i*arc;pitch=pitches[i];resetKeys();station(i);jumpHour=true;$('toast').hidden=true;clearTimeout(timer)
}
function advance(){
 if(!prompt||finished||direct)return
 audio()
 if(under.value||offer===under.enter){offer?.act();return}
 if(near>=0){activate();return}
 if(passage>=0){
 note(392);note(587.33,.19);warp(passage);return
 }
 if(lift){
 part();balcony=!balcony;if(balcony&&tuned.every(Boolean)){tuned.forEach((_,j)=>note(notes[j],j*.24,.19,7));toast('Walk through the six arches. Return to the center to descend.')}let a=Math.atan2(player.x,-player.z);yaw=-a;pitch=balcony?-.38:-.09
 player.set(4.43*sin(a),balcony?21.38:2.63,-4.43*cos(a));resetKeys();note(392);note(balcony?784:196,.23);return
 }
 if(sideQuest){touch(secrets[current].position);keeps[current]=true;note(notes[current]*1.5);note(notes[current]*2,.21);toast(discoveries[current]);chart();return}
 if(offer){offer.act();return}
 if(current===7&&found.every(Boolean)){
 finished=true;home=true;touch(beacons[7].getWorldPosition(new V()));unlock();resetKeys();$('end').showModal();let t=0;notes.forEach((n,j)=>{note(n,t);note(j<4?196:146.83,t,.095);t+=[.48,.48,.72,.9,.48,.48,.78,1][j]});return
 }
 touch(beacons[current].getWorldPosition(new V()));found[current]=true;note(notes[current]);refresh();toast(words[current]+(found.every(Boolean)?'   ✦   Play the lullaby at Gate 08.':''))
}
$('end').addEventListener('cancel',()=>{finished=false})
function unlock(){if(document.pointerLockElement)document.exitPointerLock()}
function closeMap(){$('atlas').close();resetKeys()}
function map(){if(finished||direct)return;if(under.value){warp(current);update(0)}document.body.classList.remove('hide');if($('atlas').open){closeMap();return}resetKeys();unlock();chart();$('atlas').showModal()}
$('map').onclick=map;$('close').onclick=closeMap;$('act').onclick=advance
// Day and night are two whole worlds on one coast. The night falls slowly, and the walk goes on.
let dawned=false
function showMode(){const n=nightfall.goal>.5;$('mode').textContent=n?'Day':'Night';document.body.classList.toggle('night',n);if($('hours'))$('hours').value=+n}
function setMode(n,now=false){
 if(exporting)return
 nightfall.goal=+n;if(now){nightfall.value=+n;jumpHour=true}showMode();announce()
 try{localStorage.setItem('after-sleep-night',+n)}catch{}
 if(!now)[0,.3,.6].forEach((d,j)=>note((n?[587.33,440,293.66]:[293.66,440,587.33])[j],d,.12,3))
}
$('mode').onclick=()=>{setMode(nightfall.goal<.5);$('mode').blur()}
$('hours').onchange=()=>{setMode(+$('hours').value===1,true);$('hours').blur()}
// A still of exactly what is on screen, without the words. It is shown on the page, so it can be saved or copied anywhere.
let stillShape=0
const shapes=[['Screen',0],['16:9',16/9],['21:9',21/9],['4:3',4/3],['1:1',1],['4:5',.8],['9:16',9/16]]
async function still(k=stillShape){
 if(exporting||finished)return
 stillShape=k;exporting=true;unlock();resetKeys();const a=cam.aspect,ratio=shapes[k][1]||a,max=4e6,w=2*Math.round(Math.sqrt(max*ratio)/2),h=2*Math.round(w/ratio/2)
 try{ren.setPixelRatio(1);ren.setSize(w,h,false);cam.aspect=ratio;cam.updateProjectionMatrix();buffers(w,h);beat=0;render()
  const url=$('view').toDataURL('image/jpeg',.94);$('frame').src=url;$('keepit').href=url;$('keepit').download='after-sleep-'+(nightfall.goal>.5?'night-':'day-')+shapes[k][0].replace(':','x').toLowerCase()+'-'+Math.round(clock)+'.jpg';$('size').textContent=w+' × '+h
  $('shapes').innerHTML='';shapes.forEach(([n],j)=>{const b=document.createElement('button');b.textContent=n;b.className=j===k?'selected':'';b.onclick=()=>still(j);$('shapes').append(b)})
  if(!$('still').open)$('still').showModal()
 }finally{exporting=false;cam.aspect=a;resize();last=performance.now()}
}
$('stillBtn').onclick=()=>still()
$('still').addEventListener('click',e=>{if(e.target===$('still')||e.target.id==='shut')$('still').close()})
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||$('atlas').open||$('end').open)return;if(e.code==='KeyN')setMode(nightfall.goal<.5);if(e.code==='KeyP'){if($('still').open)$('still').close();else still()}})
$('home').onclick=()=>{closeMap();studio?atelier():warp(current)}
$('again').onclick=()=>{finished=home=false;$('end').close();sound.close();tuned.fill(false);found.fill(false);keeps.fill(false);life.reset();beach.reset();shells.reset();atelier()}
$('stay').onclick=()=>{finished=false;$('end').close()}
$('sound').onclick=()=>{muted=!muted;sound.mute(muted);$('sound').textContent=muted?'Sound off':'Sound on';if(!muted)note(392,0,.12)}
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
 if(hypot(x,z)>146){
  const [a,b]=local(7,x,z)
  return life.lives[7].walkable(a,b)
 }
 if(hypot(x,z)<3.36)return false
 return true
}
function open(x,z){if(!valid(x,z))return false;if(under.value||hypot(x,z)<32||balcony)return true;const i=nearest(x,z),[a,b]=local(i,x,z);return !life.wall(i,a,b,player.y-2.24)}
const keeps=Array(8).fill(false)
let home=false,balcony=false,lift=false,jump=0,velocity=0,sideQuest=false,swim=false,passage=-1
function hop(){if(direct)return;const release=carrier?.jump||carrier?.release||carrier?.letGo;if(release){release.call(carrier);return}if(jump<.001&&!swim){velocity=6.3;jump=.012}}

function drawChart(c,s,large){
 c.fillStyle='#274471';c.fillRect(-300,-300,600,600);c.drawImage(mapBase,-extent,-extent,extent*2,extent*2)
 c.lineWidth=1.56;c.strokeStyle='#ffdcb6'
 for(let k=0;k<4;k++){c.beginPath();c.moveTo(...xyz(k*2,0,R-13));c.lineTo(...xyz(k*2,0,R-89));c.stroke()}
 c.beginPath();for(let j=0;j<=240;j++){let a=j*tau/240;c.lineTo(sin(a)*roadR(a),-cos(a)*roadR(a))}c.stroke()
 for(let i=0;i<8;i++){
  let [x,z]=xyz(i,0,0),a=secrets[i].position
  c.fillStyle=found[i]?'#ffdbaf':'#233d69';c.beginPath();c.arc(x,z,large?7.5:4.6,0,tau);c.fill()
  c.fillStyle=found[i]?'#233d69':'white';c.textAlign='center';c.textBaseline='middle';c.font='bold '+(large?9:6)+'px sans-serif';c.fillText(i+1,x,z+.35)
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
const hand=U.hand.value,pick={a:-1,b:-1}
let jumpHour=true
// When all six voices agree, or the lullaby is remembered, the reflection finally tells the truth.
const agreed=()=>+(finished||home||balcony&&tuned.every(Boolean))
function coastUpdate(i,x,z,dt){
 let y=underfoot(player.x,player.z),r=hypot(player.x,player.z)
 if(i===0&&abs(x)<15.1&&z<7.2&&z>-32.4)y=max(y,.49+max(0,abs(x)/1.59-4)*(.312+.18*sin((6.4-z)*.37/1.59+x/1.59)))
 if(i===7&&z<7&&z>-37&&abs(x-5*sin(max(0,(6-z)/2.34-12)*.12))<3.52)y=max(y,max(0,Math.round((6-z)/2.34)-12)*.58)
 if(i===5&&z<0&&z>-31&&abs(abs(x)-(5.8+2.2*sin(-z*.21/1.06)))<1.85)y=max(y,(-z/1.06-7)*.42+.14)
 else if(i===5&&abs(x)<16&&z>-29&&z<8)y=.04
 const feet=player.y-2.24;y=max(y,life.ground(i,x,z,feet))
 passage=i===7&&z< -31&&z> -37&&abs(x-3.3)<3.1?0:hypot(x-(i%2?20:-20),z+.48)<2.46?(i+1)%8:-1
 lift=r<6
 if(balcony)y=19.14
 swim=y<SEA-1.18
 const airborne=jump>0
 velocity-=17.8*dt;jump=max(0,jump+velocity*dt);if(!jump)velocity=0
 let floatY=SEA+1.04+.152*sin(clock*1.83+player.x*.41+player.z*.22)
 if(!carrier)player.y+=(max(2.24+y,floatY)-player.y)*(1-Math.exp(-dt*13))
 cam.position.copy(player);cam.position.y+=jump
 const inside=abs(x)<10&&z<11&&z>-backs[i]
 const surface=swim?'swim':y<SEA||i===5&&y===.04?'water':i===0&&(carrier||abs(x)<15.1&&z<7.2&&z>-32.4)?'keys':
  i%2===0&&abs(x)<2.272&&r>=31.18&&r<=88.62&&y===bridge(r)?'wood':inside||r<31.18||balcony||i===7&&y>0&&z<7&&abs(x)<4?'stone':'sand'
 sound.update(cam.position,yaw,i,inside,life.awake,height,SEA,undefined,U.night.value)
 sound.move(player,surface,jump,airborne&&!jump,jumpHour||carrier&&i!==0)
 water.visible=i===5&&Math.abs(z)<42
 let side=secrets[i]
 sideQuest=side.position.distanceTo(player)<3.09
 for(let j=0;j<8;j++){secrets[j].rotation.y=clock*.75;secrets[j].scale.setScalar(keeps[j]?.38:1);secrets[j].position.y=2.18+.13*sin(clock*2.2)}
 stage.visible=r<91
 studio=r<32
 near=studio&&!balcony?forms.findIndex(({p})=>hypot(player.x-p.position.x,player.z-p.position.z)<6.57):-1
 $('num').textContent=studio?'09':'0'+(i+1);const hh=life.lives[7].dawn===1?HOURS[7].clock:HOURS[studio?8:i].clock+(home?'':'  over  '+HOURS[studio?5:(i+4)%8].clock);if($('hour').textContent!==hh)$('hour').textContent=hh
 const title=balcony?(tuned.every(Boolean)?'The Choir':'Apogee'):r<6?'The Axis':studio?'The Atelier':swim?'Open Water':r<82?'The Lagoon':names[i]
 if($('title').textContent!==title){$('title').textContent=title;announce()}
 hand.set(player.x,player.y-2.24+jump+.35,player.z)
 if(!carrier&&!jump&&!swim&&stepLast.distanceTo(hand)>1.5){const q=hand.clone().sub(stepLast);q.y=0;q.setLength(q.length()<4?2.6:0).add(hand);stepLast.copy(hand);steps6[stepAt++%6].set(q.x,underfoot(q.x,q.z)+.03,q.z,clock)}
 {const d=life.lives[7].dawn>0;if(d&&!dawned&&nightfall.goal)setMode(false);dawned=d} // the last morning is everywhere
 hourAt(player.x,player.z,jumpHour?null:dt,agreed(),pick,life.lives[7].dawn);
 beach.tick(clock,jumpHour?null:dt,!carrier&&!jump&&!swim&&abs(y-height(player.x,player.z))<.04)
 path.tick(clock,jumpHour?null:dt,y,!carrier&&!jump&&!swim)
 motions.forEach(f=>f(clock,jumpHour?null:dt));life.tick(clock,jumpHour?null:dt,i,player.y-2.24+jump);jumpHour=false
}

const down=k=>keys[k]?1:0
function update(dt){
 turn((down('ArrowRight')-down('ArrowLeft'))*dt*550,(down('ArrowDown')-down('ArrowUp'))*dt*406)
 const side=down('KeyD')-down('KeyA')+stick[0],fwd=down('KeyW')-down('KeyS')+stick[1],len=Math.hypot(side,fwd),s=dt*(under.value?.69:swim?.66:1)*((keys.ShiftLeft||keys.ShiftRight)?11:5.65)/Math.max(1,len)
 const dx=s*(side*Math.cos(yaw)-fwd*Math.sin(yaw)),dz=s*(-fwd*Math.cos(yaw)-side*Math.sin(yaw))
 const ride=carrier&&carrier.move(dt,{side,fwd,run:!!(keys.ShiftLeft||keys.ShiftRight),yaw,pitch,jump:!!keys.Space})
 if(carrier&&!ride)carrier=null
 if(ride)player.copy(ride.eye)
 let n=ride?0:Math.ceil(Math.hypot(dx,dz)/.095)
 for(let j=0;j<n;j++){
 if(open(player.x+dx/n,player.z))player.x+=dx/n
 if(open(player.x,player.z+dz/n))player.z+=dz/n
 }
 if(len>.1)steps+=s*2.6
 const i=hypot(player.x,player.z)<32?current:nearest(player.x,player.z);if(i!==zone)station(i)
 const [x,z]=local(i,player.x,player.z),[u,v,w]=pos[i]
 if(under.value){
  velocity-=5.9*dt;jump=max(0,jump+velocity*dt);if(!jump)velocity=0
  player.y+=(height(player.x,player.z)*.46+2.24-player.y)*(1-Math.exp(-dt*9))
  cam.position.copy(player);cam.position.y+=jump;cam.rotation.set(pitch,yaw,0,'YXZ')
  hand.copy(player);hand.y-=1.8
  hourAt(player.x,player.z,jumpHour?null:dt,0,pick,0,true);jumpHour=false
  offer=under.prompt(x,z);prompt=!!offer;$('act').hidden=!prompt
  if(prompt)$('verb').textContent=offer.verb
  if($('title').textContent!=='The Other Side'){$('title').textContent='The Other Side';announce()}
  const hour=HOURS[hypot(player.x,player.z)<36?5:(i+4)%8].clock
  if($('hour').textContent!==hour)$('hour').textContent=hour
  return
 }
 coastUpdate(i,x,z,dt);
if(!ride)cam.position.y+=len*.025*Math.sin(steps)
 cam.rotation.set(pitch,yaw,0,'YXZ')
 if(ride?.frame)cam.quaternion.premultiply(ride.frame)
 if(ride?.tilt)cam.rotateX(ride.tilt)
 if(ride?.roll)cam.rotateZ(ride.roll)
 optics.value.set(ride?.bend||0,ride?.slit||0)
 if(ride?.hand)hand.copy(ride.hand)
 dome.position.copy(cam.position)
 beacons.forEach((o,k)=>{o.position.y=pos[k][1]+Math.sin(clock*1.68)*.104;o.lookAt(cam.position);o.scale.setScalar(found[k]?.46:1)})
 const note8=Math.hypot(x-u,z-w)<[3.8,3.6,2.82,3.24,3.09,3.06,3.47,3.04][i]&&!carrier
 // Most carriers name their own prompt. Some leave the shore's prompts within reach.
 const free=!carrier||carrier.allowPrompt
 offer=!free?carrier.offer?.():near>=0||passage>=0||lift||sideQuest||note8||hypot(player.x,player.z)<32?null:life.prompt(i,x,player.y-2.24,z)??swimmer.prompt(i,x,z)
 if(swim&&!carrier&&!note8&&!sideQuest&&passage<0&&!offer)offer=under.enter
 prompt=!!offer||free&&(near>=0||passage>=0||lift||sideQuest||note8)
 $('act').hidden=!prompt
 if(prompt)$('verb').textContent=!free?offer.verb:near>=0?(tuned[near]?'Release ':'Tune ')+formNames[near]:passage>=0?'Cross to '+names[passage]:lift?(balcony?'Descend':'Ascend'):sideQuest?(keeps[i]?'Recall keepsake':'Take keepsake'):offer?offer.verb:i===7&&found.every(Boolean)?'Play the lullaby':found[i]?'Replay note':verbs[i]
 const goal=found.every(Boolean)?7:found[i]?Array.from({length:8},(_,j)=>(j+i+1)%8).find(k=>!found[k]):i
 const [gx,gz]=xyz(goal,pos[goal][0],pos[goal][2]),a=Math.atan2(gx-player.x,player.z-gz)+yaw
 $('bearing').style.transform='rotate('+a+'rad)'
 $('dest').textContent=goal===i?(found.every(Boolean)?'Gate 08':verbs[i]):names[goal]
 $('distance').textContent=Math.round(Math.hypot(gx-player.x,gz-player.z))+' m'
}
let pixelBudget=1850000,average=0,frames=0
function buffers(w,h){for(const r of [target,lit,was,held])r.setSize(w,h);for(const r of [bloomA,bloomB])r.setSize(Math.ceil(w/3),Math.ceil(h/3));U.view.value.set(w,h);fresh=true}
function resize(){
 if(exporting)return
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5,Math.sqrt(pixelBudget/(w*h)))
 ren.setPixelRatio(d);ren.setSize(w,h);cam.aspect=w/h;cam.fov=direct?+$('lens').value:w<h?78:62;cam.updateProjectionMatrix()
 buffers(Math.floor(w*d),Math.floor(h*d))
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
 if(under.value){warp(current);update(0)}
 unlock();resetKeys();document.body.classList.remove('hide')
 optics.value.set(0,0);direct=!direct;document.body.classList.toggle('direct',direct);D.hidden=!direct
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
 stopPreview();if(+$('shots').value>=0)part();jumpHour=true;let i=+$('shots').value
 if(i<0)return
 if(i<8){let [x,z]=xyz(i,0,8.55);rig.set(x,2.51,z);yaw=-i*arc;pitch=pitches[i]}
 else if(i<14){let a=(i-8)*pi/3;rig.set(sin(a)*7.6,2.84,cos(a)*7.6);yaw=pi+a;pitch=.23}
 else if(i===14){rig.set(-23,30,31);yaw=-.64;pitch=-.51}
 else if(i===15){rig.set(0,3.75,-48);yaw=pi;pitch=.15}
 else{rig.set(72,2.4,-122);yaw=-.62;pitch=-.03}
 $('shots').blur()
}
$('down').onclick=()=>rig.y=max(-1.1,rig.y-1.5)
$('up').onclick=()=>rig.y=min(88,rig.y+1.5)
$('freeze').onclick=()=>{frozen=!frozen;$('freeze').textContent=frozen?'Resume':'Freeze'}
function grade(){
 cam.fov=+$('lens').value;$('deg').textContent=cam.fov+'°';cam.updateProjectionMatrix()
 let n=$('light').selectedIndex
 fx.uniforms.tint.value.set(...[[1,1,1],[1.15,1.02,.85],[.59,.78,1.11],[1.28,.78,.73]][n])
 U.haze.value=+$('fog').value*.2;exposure.value=2**+$('ev').value;film.value=+$('grain').value;halation.value=+$('glow').value;persist.value=calm.matches?0:+$('trail').value
 pick.a=+$('above').value;pick.b=+$('below').value;jumpHour=true
}
for(const s of ['above','below']){$(s).add(new Option(s==='above'?'The hour here':'The opposite shore',-1));HOURS.forEach((h,j)=>$(s).add(new Option(h.clock+' · '+(names[j]||'The Atelier'),j)))}
grade();allInputs()
function allInputs(){D.querySelectorAll('input,#light,#above,#below').forEach(e=>e.oninput=grade)}
$('resetLook').onclick=()=>{D.querySelectorAll('input').forEach(e=>e.value=e.defaultValue);$('light').selectedIndex=0;$('above').value=$('below').value=-1;grade()}
function viewFrom(pos,y,p,dt=null){
 forms.forEach(f=>f.tag.visible=false)
 cam.position.copy(pos);cam.rotation.set(p,y,0,'YXZ')
 dome.position.copy(pos);hand.set(pos.x,pos.y<7?pos.y-1.9:-99,pos.z)
 const r=hypot(pos.x,pos.z)
 stage.visible=r<95
 rooms.forEach((o,j)=>{let d=hypot(pos.x-o.position.x,pos.z-o.position.z);o.visible=d<121})
 water.visible=rooms[5].visible&&pos.distanceTo(rooms[5].position)<54
 beacons.forEach(o=>o.visible=false);secrets.forEach(o=>o.visible=false)
 hourAt(pos.x,pos.z,jumpHour?null:dt,+(canticle.visible&&pos.y>18||home),pick,life.lives[7].dawn)
 motions.forEach(f=>f(clock,jumpHour?null:dt));life.tick(clock,jumpHour?null:dt,-1,-99);jumpHour=false
}
function fly(dt){
 if(preview){preview.elapsed+=dt;loopFrame(preview,preview.elapsed/preview.sec%1);return}
 let s=dt*(keys.ShiftLeft||keys.ShiftRight?19:5)
 let a=down('KeyD')-down('KeyA')+stick[0],b=down('KeyW')-down('KeyS')+stick[1]
 turn((down('ArrowRight')-down('ArrowLeft'))*dt*470,(down('ArrowDown')-down('ArrowUp'))*dt*390)
 rig.x+=s*(a*cos(yaw)-b*sin(yaw)*cos(pitch));rig.z-=s*(b*cos(yaw)*cos(pitch)+a*sin(yaw))
 rig.y=clamp(rig.y+s*(down('KeyE')-down('KeyQ')+sin(pitch)*b),-1.12,88)
 let scale=min(1,161/hypot(rig.x,rig.z));rig.x*=scale;rig.z*=scale
 viewFrom(rig,yaw,pitch,dt)
}
// The night. Ten held images, each one move, joined only by horizons.
const local3=(i,x,y,z)=>{const [a,b]=xyz(i,x,z);return new V(a,y,b)}
const form3=(i,x,y,z)=>{const a=i*pi/3,r=21-z;return new V(sin(a)*r-cos(a)*x,y,cos(a)*r+sin(a)*x)}
const NIGHT=[ // place, from, to, yaw and pitch from, to, lens
 [new V(72,2.6,-122),new V(77,3.6,-129),[-.62,-.05],[-.52,.02],54],
 [local3(0,-2.5,1.7,7.5),local3(0,1.5,2.5,-3.5),[.06,.16],[-.10,.30],66],
 [local3(1,-7,1.3,6),local3(1,-2,4.2,1),[-.36-arc,.30],[-.22-arc,.42],60],
 [local3(2,-9,1.5,9),local3(2,-1,2.6,5),[-.30-2*arc,.17],[-.26-2*arc,.23],62,local3(2,0,1.79,0)],
 [local3(3,3.4,1.2,1.5),local3(3,-1.6,2.4,-2.5),[.36-3*arc,.30],[.20-3*arc,.36],58],
 [local3(4,-9,2.1,6),local3(4,-2,3.4,-5),[-.40-4*arc,.36],[-.30-4*arc,.42],64,local3(4,0,1.79,0)],
 [local3(5,2.5,1.0,7),local3(5,-1.5,1.7,-1),[.04-5*arc,.12],[-.04-5*arc,.26],60,local3(5,0,1.79,0)],
 [local3(6,-1.4,1.8,7),local3(6,.6,5.8,-9),[-.05-6*arc,.34],[.02-6*arc,.16],70],
 [local3(7,0,2.6,6),local3(7,.9,4.4,-8),[-.07-7*arc,.05],[-.075-7*arc,.03],56],
 [form3(5,-1.6,3.2,11.5),form3(5,.3,4.6,8.2),[pi+5*pi/3-.10,.10],[pi+5*pi/3,.10],58,form3(5,0,.8,4.42)]]
const NIGHTSHOT=4.6
function nightFrame(o,s){
 const n=min(NIGHT.length-1,floor(s/NIGHTSHOT)),q=s/NIGHTSHOT-n,[a,b,r0,r1,lens,gesture]=NIGHT[n],e=q+(smooth(0,1,q)-q)*.6
 if(o.cut!==undefined&&o.cut!==n&&n>0){hold();jumpHour=true}
 o.cut=n;const open=min(1,(s-n*NIGHTSHOT)/1.5);seam.value.x=n&&open<1?open*open*(3-2*open):1
 if(gesture)touched.value.set(gesture.x,gesture.y,gesture.z,o.start+n*NIGHTSHOT+1.5);else touched.value.w=-99
 clock=time.value=o.start+s;cam.fov=lens;cam.updateProjectionMatrix()
 // The last image joins its two skies.
 if(n===9)on[5]=smooth(.3,.75,q)
 viewFrom(a.clone().lerp(b,e),mix(r0[0],r1[0],e),mix(r0[1],r1[1],e));if(n===9)forms[5].s.children[0].material.uniforms.one.value=smooth(.3,.75,q)
 seam.value.z=horizonY()
}
function shot(){const w=+$('quality').value
 if($('move').selectedIndex===4)return {start:clock,elapsed:0,origin:rig.clone(),y:yaw,p:pitch,mode:4,w,sec:NIGHT.length*NIGHTSHOT,fps:w===640?12:24}
 return {start:clock,elapsed:0,origin:rig.clone(),y:yaw,p:pitch,mode:$('move').selectedIndex,w,sec:w===640?3:w===1280?6:8,fps:w===640?12:24}}
function loopFrame(o,u){
 if(o.mode===4)return nightFrame(o,u*o.sec)
 let a=tau*u,side=0,forward=0,up=0,y=o.y,p=o.p
 if(o.mode===0){side=sin(a)*2.1;forward=.43*(1-cos(a));y+=.165*sin(a)}
 if(o.mode===1)forward=1.64*(1-cos(a))
 if(o.mode===2){up=1.13*(1-cos(a));side=.63*sin(a);p-=up*.057}
 const v=o.origin.clone().add(new V(side*cos(o.y)-forward*sin(o.y),up,-side*sin(o.y)-forward*cos(o.y)))
 clock=time.value=o.start+(frozen?0:(1-cos(a))*o.sec*.23)
 viewFrom(v,y,p)
}
function stopPreview(){if(preview){clock=time.value=preview.start;preview=null;seam.value.x=1;touched.value.w=-99;grade()}$('preview').textContent='Preview loop'}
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
 let info=tag(0x1549a966,tag(0x2ad7b1,1000000),tag(0x4489,new Uint8Array(duration.buffer)),tag(0x4d80,'Phase III'),tag(0x5741,'Phase III'))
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
 exporting=true;stopRender=false;opening=0;seam.value.x=1;beat=movie?1/o.fps:0;fresh=true;$('cancel').hidden=false;$('settings').inert=true;$('saved').hidden=true
 try{
 ren.setPixelRatio(1);ren.setSize(w,h,false);buffers(w,h)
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
 }else download(await canvasBlob('image/png'),'Phase-III.png')
 }
 if(movie)download(packMovie(frames,w,h,o.fps),'Phase-III.webm')
 $('status').textContent=w+' × '+h+(movie?' · '+o.sec+'s · '+o.fps+' fps':' · PNG')
 }catch(e){$('status').textContent=e.message}
 finally{clock=time.value=o.start;exporting=false;seam.value.x=1;grade();$('cancel').hidden=true;$('settings').inert=false;resize();last=performance.now()}
}
$('snap').onclick=()=>capture(false);$('rec').onclick=()=>capture(true)

{let n=/night/.test(location.hash);try{n=n||!/day/.test(location.hash)&&localStorage.getItem('after-sleep-night')==='1'}catch{}setMode(n,true)}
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
 else if(!$('atlas').open&&!$('still').open&&!finished)update(dt)
 if(opening){opening=Math.min(1,opening+dt/(calm.matches?.35:1.55));const q=opening;seam.value.x=opening<1?q*q*(3-2*q):1;seam.value.z=horizonY();if(opening===1)opening=0}
 beat=dt;render()
 $('loader').hidden=true
 requestAnimationFrame(frame)
}
let beat=1/60
function render(){
 tend()
 bake(ren,exporting)
 ren.setRenderTarget(target);ren.render(under.value?under.scene:scene,cam)
 const d=develop.uniforms;d.tex.value=target.texture;d.prev.value=was.texture;d.keep.value=fresh||beat<=0?0:Math.pow(persist.value,beat*60);d.eye.value.copy(cam.position);d.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
 quad.material=develop;ren.setRenderTarget(lit);ren.render(post,flat);fresh=false
 quad.material=blur;blur.uniforms.tex.value=lit.texture;blur.uniforms.dir.value.set(1/bloomA.width,0);blur.uniforms.cut.value=half?1.9:.8;ren.setRenderTarget(bloomA);ren.render(post,flat)
 blur.uniforms.tex.value=bloomA.texture;blur.uniforms.dir.value.set(0,1/bloomA.height);blur.uniforms.cut.value=0;ren.setRenderTarget(bloomB);ren.render(post,flat)
 fx.uniforms.tex.value=lit.texture;quad.material=fx;ren.setRenderTarget(null);ren.render(post,flat);[lit,was]=[was,lit]
}
requestAnimationFrame(frame)
