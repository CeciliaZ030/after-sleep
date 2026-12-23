// Look at the real game. node dev/look.mjs out.jpg "js" [w h]      npm i --no-save playwright-core first
// The js runs with: go(i) stand at shore i · at(i,x,y,z,yaw,pitch) put the person in room space · walk(seconds,{fwd,side,run,yaw,pitch}) · wait(seconds)
// act() presses E · fly(i,x,y,z,yaw,pitch,lens) free camera in room space · snap() take a frame. Several snaps make one sheet. test.* is the game.
// roll(seconds,k=>…) films at 24 frames a second, k runs 0 to 1. FPS=1 previews it. Many frames are saved apart, with no sheet.
// night() or night(0) changes the mode at once.
// Yaw is relative to the shore. 0 looks inland, away from the lagoon. SwiftShader is slow: keep to about ten snaps and use small sizes.
import {chromium} from 'playwright-core';import fs from 'fs';import os from 'os';import path from 'path';import {execSync} from 'child_process';import {fileURLToPath} from 'url'
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',[,,out,js,w='800',h='450']=process.argv
execSync('python3 build.py',{cwd:root,stdio:'pipe'})
const tag='check-'+process.pid,src=fs.readFileSync(root+'main.js','utf8').replace('requestAnimationFrame(frame)\n}','}').replace(/requestAnimationFrame\(frame\)\s*$/,`window.test={nightfall,T,frame,update,render,player,warp,atelier,cam,ren,scene,rooms,parts,life,tuned,found,keeps,forms,on,advance,touch,U,local,xyz,fly,rig,keys,toggleDirector,get prompt(){return prompt},get verb(){return $('verb').textContent},get carried(){return !!carrier},get clock(){return clock},set(k,v){({yaw:()=>yaw=v,pitch:()=>pitch=v,beat:()=>beat=v,fresh:()=>fresh=v,clock:()=>clock=time.value=v,seam:()=>{opening=0;seam.value.x=v},balcony:()=>balcony=v,jump:()=>jumpHour=true})[k]()},hold(k,d){keys[k]=d}}`)
if(!src.includes('window.test'))throw Error('hook')
const safe=f=>fs.readFileSync(root+f,'utf8').replaceAll('</script','<\\/script')
// Three cameras at a time on one machine. Others wait their turn.
const slots=[0,1,2].map(k=>path.join(os.tmpdir(),'after-sleep-look-'+k)),alive=p=>{try{process.kill(p,0);return true}catch{return false}};let slot
for(;;){slot=slots.find(f=>{try{fs.writeFileSync(f,String(process.pid),{flag:'wx'});return true}catch{const p=+(fs.existsSync(f)&&fs.readFileSync(f,'utf8'));if(p&&!alive(p))fs.rmSync(f,{force:true});return false}});if(slot)break;await new Promise(r=>setTimeout(r,700))}
let b;try{
 fs.writeFileSync(root+tag+'.js',src);execSync(`node_modules/.bin/esbuild ${tag}.js --bundle --minify --outfile=${tag}-b.js`,{cwd:root,stdio:'pipe'})
 fs.writeFileSync(root+tag+'.html',fs.readFileSync(root+'After-Sleep-Phase-III.html','utf8').split(safe('game.js')).join(safe(tag+'-b.js')))
 b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']})
 const p=await b.newPage({viewport:{width:+w,height:+h}});let n=0
 p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('console',m=>{if(m.type()==='error'||/ERROR/.test(m.text())){if(n++<4)console.log(m.text().split('\n').filter(l=>/ERROR|^>|rror/.test(l)).join('\n').slice(0,900))}})
 await p.goto('file://'+root+tag+'.html');await p.waitForFunction('window.test',null,{timeout:60000})
 const shots=await p.evaluate(async([js,fps])=>{
  const t=test,arc=Math.PI/4,shots=[];let c=4,cur=0,free=null;t.set('clock',c);t.frame(1);document.getElementById('loader').hidden=true;document.getElementById('hud').style.display='none'
  const step=d=>{c+=d;t.set('clock',c);t.update(d)}
  const wait=s=>{for(let k=0;k<Math.round(s/.05);k++)step(.05)}
  const go=i=>{free=null;cur=i;t.warp(i);t.set('seam',1);wait(1.2)}
  const at=(i,x,y,z,yaw=0,pitch=0)=>{free=null;cur=i;const q=t.rooms[i].localToWorld(new t.T.Vector3(x,y,z));t.warp(i);t.set('seam',1);t.player.copy(q);t.set('yaw',yaw-i*arc);t.set('pitch',pitch);wait(.6)}
  const walk=(s,o={})=>{const f=o.fwd??1,d=o.side??0;if(o.yaw!==undefined)t.set('yaw',o.yaw-cur*arc);if(o.pitch!==undefined)t.set('pitch',o.pitch);t.hold('KeyW',f>0);t.hold('KeyS',f<0);t.hold('KeyD',d>0);t.hold('KeyA',d<0);t.hold('ShiftLeft',!!o.run);wait(s);for(const k of ['KeyW','KeyS','KeyD','KeyA','ShiftLeft'])t.hold(k,false)}
  const act=()=>{t.advance();t.set('seam',1);step(.05)}
  const fly=(i,x,y,z,yaw=0,pitch=0,lens=62)=>{free=()=>{if(!document.body.classList.contains('direct'))t.toggleDirector();document.getElementById('director').style.display='none';t.rig.copy(t.rooms[i].localToWorld(new t.T.Vector3(x,y,z)));t.set('yaw',yaw-i*arc);t.set('pitch',pitch);t.cam.fov=lens;t.cam.updateProjectionMatrix();t.fly(0)};free()}
  const snap=(beat=0)=>{t.set('beat',beat);if(!beat)t.set('fresh',true);t.set('seam',1);if(free)free();t.render();const v=document.getElementById('view');shots.push(v.toDataURL('image/jpeg',.92));window.info=[t.ren.info.render.calls,t.ren.info.render.triangles]}
  const roll=(s,f)=>{const n=Math.round(s*24),skip=Math.round(24/fps);for(let k=0;k<n;k++){step(1/24);f?.(k/(n-1));if(k%skip===0)snap(k&&skip===1?1/24:0)}}
  const night=(v=1)=>{document.body.classList.toggle('night',!!v);t.nightfall.goal=t.nightfall.value=v;t.set('jump')}
  const log=[];await new (Object.getPrototypeOf(async()=>{}).constructor)('night','go','at','walk','wait','act','fly','snap','roll','test','log',js)(night,go,at,walk,wait,act,fly,snap,roll,t,(...a)=>log.push(a.join(' ')));if(!shots.length)snap();return {shots,log}
 },[js||'go(0);snap()',+process.env.FPS||24])
 shots.log.forEach(l=>console.log(l))
 const files=shots.shots.map((s,j)=>{const f=shots.shots.length>1?out.replace(/(\.\w+)$/,`-${j}$1`):out;fs.writeFileSync(f,Buffer.from(s.split(',')[1],'base64'));return f})
 if(files.length>1&&files.length<25){try{execSync(`montage ${files.join(' ')} -tile ${files.length>4?3:2}x -geometry +4+4 ${out}`)}catch{}}
 console.log('saved',out,files.length,'frames')
}finally{await b?.close();fs.rmSync(slot,{force:true});for(const e of ['.js','-b.js','.html'])fs.rmSync(root+tag+e,{force:true})}
