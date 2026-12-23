// npm i --no-save playwright-core && node dev/listen.mjs
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'

const dir=resolve(process.argv[2]||'/tmp/after-sleep-sound'),rate=44100
mkdirSync(dir,{recursive:true})
const source=readFileSync(new URL('../sound.js',import.meta.url),'utf8')
const names=['terminal','archive','observatory','garden','exchange','pool','cathedral','waiting','walk','keys','wake','under','lullaby']
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.evaluate(async code=>{
  const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
  window.make=(await import(url)).createSound
 },source)
 for(const [index,name] of names.entries()){
  const data=await page.evaluate(async({index,name,rate})=>{
   const seconds=name==='lullaby'?60:index<8?20:name==='walk'?28:name==='keys'?9:15
   const c=new OfflineAudioContext(2,rate*seconds,rate)
   let seed=71
   const s=make(c,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   const awake=Array(8).fill(name==='lullaby'),p={y:2.24}
   const height=(x,z)=>Math.hypot(x,z)<80?-4:0
   const scale=[196,220,246.94,293.66,329.63,392,440,493.88,587.33,659.25,783.99,880]
   for(let j=0;j<seconds*10;j++){
    const t=j/10,shore=index<8?index:name==='walk'?t/18:name==='keys'?0:name==='wake'?6:name==='lullaby'?2:5
    const a=shore*Math.PI/4,i=Math.round(shore),r=name==='walk'?97:name==='under'?64:108
    p.x=r*Math.sin(a);p.z=-r*Math.cos(a)
    s.update(p,-a,i,name!=='walk'&&name!=='under',awake,height,-2.25,t)
    if(name==='walk')s.move(p,Math.abs(shore-i)<.1?'stone':'sand',0,false,false)
    if(name==='keys'&&j%3===0&&j<36){s.note(scale[j/3],0,.085,1.9);s.step('keys')}
    if(name==='wake'&&j===15){s.wake(6);awake[6]=true}
    if(name==='under'){if(j===12)s.under(1);if(j%18===0)s.step('swim')}
   }
   const b=await c.startRendering(),l=b.getChannelData(0),r=b.getChannelData(1)
   const pcm=new Int16Array(b.length*2)
   for(let j=0;j<b.length;j++){
    if(!Number.isFinite(l[j]+r[j])||Math.max(Math.abs(l[j]),Math.abs(r[j]))>=1)throw Error('Invalid sample')
    pcm[2*j]=Math.round(l[j]*32767);pcm[2*j+1]=Math.round(r[j]*32767)
   }
   const bytes=new Uint8Array(pcm.buffer)
   let raw=''
   for(let j=0;j<bytes.length;j+=16384)raw+=String.fromCharCode(...bytes.subarray(j,j+16384))
   return btoa(raw)
  },{index,name,rate})
  const bytes=Buffer.from(data,'base64'),file=dir+'/'+name
  const head=Buffer.alloc(44)
  head.write('RIFF');head.writeUInt32LE(bytes.length+36,4);head.write('WAVEfmt ',8)
  head.writeUInt32LE(16,16);head.writeUInt16LE(1,20);head.writeUInt16LE(2,22)
  head.writeUInt32LE(rate,24);head.writeUInt32LE(4*rate,28);head.writeUInt16LE(4,32)
  head.writeUInt16LE(16,34);head.write('data',36);head.writeUInt32LE(bytes.length,40)
  writeFileSync(file+'.wav',Buffer.concat([head,bytes]))
  measure(name,new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2),index<8)
  if(['keys','wake'].includes(name))execFileSync('ffmpeg',['-loglevel','error','-y','-i',file+'.wav','-lavfi','showspectrumpic=s=900x400:legend=1:fscale=log:scale=log:color=viridis:drange=88','-threads','1',file+'.png'])
 }
 console.log(dir)
}finally{await browser.close()}

function measure(name,a,bed){
 const n=a.length/2,db=x=>10*Math.log10(x)
 let peak=0,l2=0,r2=0,lr=0,sl=0,sr=0,block=0,silent=0,clicks=0
 for(let j=0;j<n;j++){
  const l=a[2*j]/32768,r=a[2*j+1]/32768
  peak=Math.max(peak,Math.abs(l),Math.abs(r))
  l2+=l*l;r2+=r*r;lr+=l*r;sl+=l;sr+=r;block+=l*l+r*r
  if(j&&Math.max(Math.abs(l-a[2*j-2]/32768),Math.abs(r-a[2*j-1]/32768))>.15)clicks++
  if((j+1)%(rate/10)===0){if(db(block/(rate/5))<-45)silent++;block=0}
 }
 const rms=db((l2+r2)/(2*n)),dc=Math.max(Math.abs(sl),Math.abs(sr))/n,pk=db(peak*peak)
 const [hz,high]=spectrum(a)
 if(!(pk< -1&&(!bed||rms>=-26&&rms<=-18)&&!clicks&&high<.01&&dc<.001&&rms> -40))process.exitCode=1
 if(name==='terminal')console.log('scenario     peak    RMS    quiet%  Hz    DC       clicks corr  >6k%')
 console.log(name.padEnd(12),[pk.toFixed(2),rms.toFixed(2),(silent*10*rate/n).toFixed(1),hz.toFixed(),dc.toExponential(1),clicks,(lr/Math.sqrt(l2*r2)).toFixed(2),(100*high).toFixed(3)].join('  '))
}

// Hann windows on both channels. Centroid and upper band use power.
function spectrum(a){
 const N=2048,x=new Float64Array(N),y=new Float64Array(N)
 let total=0,weighted=0,high=0
 for(let start=0;start+2*N<=a.length;start+=2*N)for(let ch=0;ch<2;ch++){
  y.fill(0)
  for(let j=0,k=0;j<N;j++){
   x[k]=a[start+2*j+ch]*(1-Math.cos(2*Math.PI*j/N))
   let bit=N>>1
   while(k&bit){k^=bit;bit>>=1}
   k|=bit
  }
  for(let size=2;size<=N;size*=2)for(let j=0;j<size/2;j++){
   const u=Math.cos(-2*Math.PI*j/size),v=Math.sin(-2*Math.PI*j/size)
   for(let k=j;k<N;k+=size){
    const h=k+size/2,r=x[h]*u-y[h]*v,i=x[h]*v+y[h]*u
    x[h]=x[k]-r;y[h]=y[k]-i;x[k]+=r;y[k]+=i
   }
  }
  for(let j=1;j<=N/2;j++){
   const f=j*rate/N,p=x[j]**2+y[j]**2
   total+=p;weighted+=p*f;if(f>6000)high+=p
  }
 }
 return [weighted/total,high/total]
}
