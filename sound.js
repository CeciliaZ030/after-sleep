// One bar per shore, four slow beats. The first notes also belong to the beacons.
export const notes=[392,493.88,587.33,659.25,587.33,493.88,440,392]
const bars=[[392,440,493.88],[493.88,392],[587.33,493.88,440],[659.25,587.33],
 [587.33,493.88,392],[493.88,440],[440,369.99,293.66],[392,196]]
const colours=['felt','string','glass','glass','string','felt','glass','felt']
const {sin,cos,PI,min,max,hypot}=Math
const clip=x=>max(0,min(1,x))
export function createSound(context,random=Math.random){
 let star=0,c,now,master,bus,wet,veil,noise,sea,wind,beds,muted=false,depth=0
 let px=0,pz=0,rightX=1,rightZ=0,last=-1,played=-1,quiet=0
 let oldX,oldY,oldZ,distance=0,foot=1
 const gain=(v,out)=>{const g=c.createGain();g.gain.value=v;g.connect(out);return g}
 function filter(type,f,out,q=0){
  const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(out);return n
 }
 function buffer(channels,seconds,fill,rate=c.sampleRate){
  const b=c.createBuffer(channels,Math.round(rate*seconds),rate)
  for(let i=0;i<channels;i++)fill(b.getChannelData(i))
  return b
 }
 function loop(b,out,rate=1){
  const s=c.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;s.connect(out);s.start();return s
 }
 function weather(rate){
  const p=c.createStereoPanner(),g=gain(0,bus),f=filter('lowpass',800,p,-3)
  p.connect(g);loop(noise,f,rate)
  return {pan:p.pan,level:g.gain,hz:f.frequency}
 }
 function init(ctx){
  c=ctx;now=c.currentTime;quiet=depth=distance=0;played=last=-1;oldX=undefined
  master=gain(0,c.destination)
  const limit=c.createWaveShaper(),curve=new Float32Array(4097)
  for(let j=0;j<curve.length;j++)curve[j]=.87*Math.tanh((j/2048-1)*1.17)
  limit.curve=curve;limit.connect(master)
  veil=filter('lowpass',5200,limit,-3)
  bus=filter('highpass',42,veil,.71)
  const room=c.createConvolver()
  room.normalize=false
  room.buffer=buffer(2,4.4,a=>{
   let dark=0
   for(let j=0;j<a.length;j++){
    const t=j/c.sampleRate-.023
    if(t<0)continue
    dark+=(random()*2-1-dark)*(.08+.36*Math.exp(-t*3))
    a[j]=dark*min(1,t*55)*Math.exp(-1.55*t)*.016*Math.sqrt(48000/c.sampleRate)
   }
  })
  wet=gain(0,room);bus.connect(wet);room.connect(veil)
  noise=buffer(2,7,a=>{for(let j=0;j<a.length;j++)a[j]=random()*2-1})
  sea=weather(1);wind=weather(.763)
  // Integer cycles close the loop without an edit at the join.
  beds=bars.map((phrase,i)=>{
   const g=gain(0,bus),f=Math.round(phrase[0]*2),h=Math.round(phrase[1]*4)
   const upper=Math.round(f*(colours[i]==='glass'?2.71:colours[i]==='string'?3:2))
   const b=buffer(1,4,a=>{
    for(let j=0;j<a.length;j++){
     const x=2*PI*j/a.length
     const bloom=.5-.5*cos(x)
     a[j]=.58*sin(f*x)+.2*sin((f+1)*x)+.39*bloom*sin(h*x)+.13*(1-bloom)*sin(upper*x)
    }
   },12000)
   loop(b,g);return g.gain
  })
  master.gain.setTargetAtTime(1,c.currentTime,.2)
 }
 function audio(){
  if(muted||!window.AudioContext||document.hidden)return
  if(!c)init(new AudioContext())
  if(c.state!=='running')c.resume()
 }
 function close(){
  if(!c)return
  const old=c
  master.gain.setTargetAtTime(0,c.currentTime,.008)
  setTimeout(()=>old.close(),65)
  c=master=bus=wet=veil=noise=sea=wind=beds=null
 }
 function mute(value){
  muted=value
  if(c)master.gain.setTargetAtTime(+!value,c.currentTime,.013)
  if(!value)audio()
 }
 if(context)init(context)
 else document.addEventListener('visibilitychange',()=>{
  if(!c)return
  if(document.hidden)c.suspend()
  else c.resume()
 })
 const time=()=>context?now:c.currentTime
 const pan=(x,z)=>(x*rightX+z*rightZ)/max(1,hypot(x,z))
 function output(pos){
  if(!pos)return bus
  const p=c.createStereoPanner();p.pan.value=typeof pos==='number'?pos:.78*pan(pos.x-px,pos.z-pz);p.connect(bus);return p
 }
 function envelope(s,out,t,v,len,attack,offset=0){
  const g=gain(0,out),a=g.gain,end=t+len,peak=t+min(attack,len*.45)
  a.setValueAtTime(0,t);a.linearRampToValueAtTime(v,peak)
  a.exponentialRampToValueAtTime(max(.000001,v*.002),end-.01);a.linearRampToValueAtTime(0,end)
  s.connect(g);s.start(t,offset);s.stop(end)
 }
 function tone(out,f,t,v,len,attack){
  if(f>5500||v<=0)return
  const s=c.createOscillator();s.frequency.value=f;envelope(s,out,t,v,len,attack)
 }
 function air(out,hz,t,v,len,attack,q=.7){
  if(v<=0)return
  const s=c.createBufferSource();s.buffer=noise;s.loop=true
  envelope(s,filter('bandpass',hz,out,q),t,v,len,attack,random()*6)
 }
 function felt(f,d=0,v=.31,l=3.8,pos){
  if(!c||muted)return
  const t=time()+d+.009*random(),out=output(pos),p=f*(.9985+.003*random()),b=clip(v*3)
  tone(out,p,t,v*(1.15-.45*b),l,.014);tone(out,p*2.002,t,v*(.08+.16*b),l*.58,.009)
  tone(out,p*3.009,t,v*.09*b,l*.32,.006)
  air(out,860+1400*b,t,v*.45,.09,.005)
 }
 function glass(f,d=0,v=.15,l=5,pos){
  if(!c||muted)return
  const t=time()+d,out=output(pos)
  tone(out,f,t,v*.49,l,.087);tone(out,f+.46,t,v*.28,l*.91,.13)
  tone(out,2.71*f,t,v*.069,l*.4,.031)
 }
 function string(f,d=0,v=.16,l=3,pos){
  if(!c||muted)return
  const t=time()+d,out=output(pos)
  // Plucked modes lose their upper harmonics first.
  for(let k=1;k<=6;k++)tone(out,f*k*(1+.00013*k*k),t,v*.74*Math.abs(sin(k*1.14))/k**1.3,l/k**.91,.004)
  air(out,1650,t,v*.32,.065,.003)
 }
 function low(f=49,d=0,v=.09,l=5,pos){
  if(c&&!muted)tone(output(pos),f,time()+d,v,l,l*.31)
 }
 function breath(amount=1,d=0,v=.3,l=3,pos){
  if(c&&!muted)air(output(pos),370+amount*960,time()+d,v,l,l*.36)
 }
 const voices={felt,glass,string,low,breath}
 function wake(i){
  if(!c||muted)return
  const phrase=bars[i]
  quiet=time()+10
  low(49,0,.115,9);breath(.42,0,.34,9)
  phrase.forEach((f,j)=>voices[colours[i]](f/2,.08+j*1.18,.12+j*.026,5))
  glass(587.33,3.8,.11,5.2);felt(392,5.45,.14,3.55)
 }
 function turn(){breath(.88,0,.37,1.9,-.38);glass(293.66,.25,.082,2.9,.38)}
 function under(k){depth=clip(k)}
 function step(surface,landing=false){
  if(!c||muted)return
  const out=output((foot=-foot)*.14),t=time(),u=.88+.24*random(),v=u*(landing?1.8:1)
  if(landing)tone(out,77*u,t,.13,.42,.015)
  if(surface==='swim'){air(out,430*u,t,.56,1.6,.33);air(out,1150*u,t+.27,.22,.85,.17);return}
  if(surface==='water'){air(out,780*u,t,.55*v,.52,.025);air(out,1600*u,t+.07,.23*v,.33,.06);return}
  if(surface==='keys'){air(out,550*u,t,.18*v,.1,.006);return}
  const wood=surface==='wood',sand=surface==='sand'
  air(out,(sand?1250:wood?480:1750)*u,t,(sand?.32:.23)*v,sand?.31:.14,sand?.034:.006)
  tone(out,(wood?163:sand?90:121)*u,t,.055*v,wood?.22:.14,.009)
  if(wood)tone(out,348*u,t,.023*v,.16,.006)
 }
 function move(p,surface,jump,landing,reset){
  if(!c||muted)return
  if(reset||oldX===undefined)distance=0
  else if(landing){step(surface,true);distance=0}
  else if(!jump){
   distance+=hypot(p.x-oldX,p.z-oldZ,surface==='keys'?p.y-oldY:0)
   const stride=surface==='swim'?4.8:1.55
   if(distance>=stride){step(surface);distance%=stride}
  }
  oldX=p.x;oldY=p.y;oldZ=p.z
 }
 // Probe the same sea line the player can walk to, including the bays between shores.
 function update(p,yaw,i,inside,awake,height,seaY,at,night=0){
  if(!c||muted)return
  now=at??c.currentTime
  px=p.x;pz=p.z;rightX=cos(yaw);rightZ=-sin(yaw)
  if(now-last<.085)return
  last=now
  let nearest=40,dx=-px,dz=-pz
  if(height(px,pz)<seaY){nearest=0;dx=dz=0}
  else for(let j=0;j<12;j++){
   const x=cos(j*PI/6),z=sin(j*PI/6)
   for(let d=2;d<nearest;d+=3)if(height(px+x*d,pz+z*d)<seaY){nearest=d;dx=x;dz=z;break}
  }
  const swell=.5+.5*sin(now*.83+.63*sin(now*.39)),gust=.5+.5*sin(now*.37+sin(now*.19))
  const high=clip((p.y-3)/25),near=1-nearest/40,room=inside&&(i===6||i===1)
  sea.pan.setTargetAtTime(.48*pan(dx,dz),now,.75)
  sea.level.setTargetAtTime((1-.34*night)*(.299+.18*near)*(.77+.35*swell)*(1-.28*high),now,.38)
  sea.hz.setTargetAtTime((690+680*swell)*(1-.36*night),now,.45)
  wind.pan.setTargetAtTime(-.47*pan(.82,.572),now,1)
  wind.level.setTargetAtTime((1-.42*night)*(.23+.15*gust)*(room?.48:1)*(1+.63*high),now,.55)
  wind.hz.setTargetAtTime((inside&&i===1?1500:450)+380*gust,now,.7)
  const submerged=max(depth,clip((seaY-p.y)*2))
  veil.frequency.setTargetAtTime(5200*12**(-submerged),now,.16)
  wet.gain.setTargetAtTime((room?(i===6?.87:.065):.16+.26*night)+submerged*.55,now,.32)
  const a=Math.atan2(px,-pz),radius=clip((hypot(px,pz)-36)/54)
  // Leave the second half of each cycle entirely to weather.
  const gate=clip(min(now%60,29-now%60)/3)*radius
  for(let j=0;j<8;j++){
   const weight=max(0,cos(a-j*PI/4))**12
   beds[j].setTargetAtTime(.082*gate*weight*(.74+.26*sin(now*.52+j)),now,.54)
  }
  // At night the air is still enough to hear the stars. One small note at a time, never two the same distance apart.
  if(night>.6&&now>star){
   if(star&&now>=quiet){const f=[587.33,783.99,880,987.77,1174.66,1318.51][Math.floor(random()*6)];glass(f,0,.022+.03*random(),4.2,1.4*random()-.7);if(random()<.3)glass(f*1.5,.42,.018,3.6,1.4*random()-.7)}
   star=now+3.5+7*random()
  }
  const bar=Math.floor((now%60-3)/3.5),slot=Math.floor(now/60)*8+bar
  if(bar>=0&&bar<8&&slot!==played){
   played=slot
   if(awake[bar]&&now>=quiet){
    const phrase=bars[bar],voice=voices[colours[bar]],pace=1.09+.1*random()
    phrase.forEach((f,j)=>voice(f,j*pace*(phrase.length===2?1.6:1),.089+.034*random(),3.4))
   }
  }
 }
 return {...voices,note:felt,audio,close,mute,update,move,step,wake,turn,under}
}
