// Is every frame good enough to keep? This drops a person at random places with random looks and takes what they would see.
// node dev/frames.mjs out.jpg [day|night] [count] [seed] [shore]   One contact sheet, numbered, plus a line of measurements for each frame.
// flat: share of the picture with no detail in it. dark, pale: share near black or near white. mauve: share of violet, which must stay near zero.
import {execFileSync} from 'child_process';import fs from 'fs';import path from 'path';import os from 'os';import {fileURLToPath} from 'url'
const here=path.dirname(fileURLToPath(import.meta.url)),[,,out='frames.jpg',mode='night',n='9',seed='1',shore='-1']=process.argv
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'after-sleep-frames-')),W=640,H=360
const js=`let s=${+seed}*7919+13;const r=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};night(${+(mode==='night')});
for(let k=0;k<${+n};k++){const i=${+shore}<0?Math.floor(r()*8):${+shore},x=(r()-.5)*44,z=12-r()*30,yaw=(r()-.5)*5.6,pitch=-.12+r()*.42;at(i,x,2.24,z,yaw,pitch);wait(.4);log('shore',i,'x',x.toFixed(1),'z',z.toFixed(1),'yaw',yaw.toFixed(2),'pitch',pitch.toFixed(2));snap()}`
try{
 const text=execFileSync('node',[here+'/look.mjs',dir+'/f.png'.replace('png','jpg'),js,W,H],{encoding:'utf8',maxBuffer:1e8}),where=text.split('\n').filter(l=>l.startsWith('shore'))
 for(const l of text.split('\n'))if(/ERROR/.test(l))console.log(l)
 const files=+n===1?[dir+'/f.jpg']:Array.from({length:+n},(_,k)=>`${dir}/f-${k}.jpg`)
 files.forEach((f,k)=>{const b=execFileSync('ffmpeg',['-v','error','-i',f,'-vf','gblur=1.2,scale=160:90:flags=area','-f','rawvideo','-pix_fmt','rgb24','-']),w=160,L=j=>(.3*b[j*3]+.5*b[j*3+1]+.2*b[j*3+2]);let flat=0,dark=0,pale=0,mauve=0,c=0
  for(let y=0;y<90;y+=6)for(let x=0;x<160;x+=8){let a=255,z=0;for(let v=0;v<6;v++)for(let u=0;u<8;u++){const q=L((y+v)*w+x+u);a=Math.min(a,q);z=Math.max(z,q)}c++;if(z-a<7)flat++}
  for(let j=0;j<w*90;j++){const [R,G,B]=[b[j*3],b[j*3+1],b[j*3+2]];if(L(j)<20)dark++;if(L(j)>236)pale++;if(Math.min(R,B)-G>9)mauve++}
  const p=v=>(100*v/(w*90)).toFixed(0).padStart(3)+'%';console.log(String(k).padStart(2),'flat',(100*flat/c).toFixed(0).padStart(3)+'%','dark',p(dark),'pale',p(pale),'mauve',p(mauve),' ',where[k])})
 execFileSync('montage',[...files.flatMap((f,k)=>['-label',String(k),f]),'-tile','3x','-geometry','+3+3',out])
}finally{fs.rmSync(dir,{recursive:true,force:true})}
