// Regression for the playable circuit. Every part runs in its own browser, side by side.
// npm i --no-save playwright-core && python3 build.py && node verify.mjs   (CHROME=/path/to/chrome)
import {chromium,devices} from 'playwright-core';import fs from 'fs';import {execSync,spawn} from 'child_process'
import {fileURLToPath} from 'url';import path from 'path'
const root=path.dirname(fileURLToPath(import.meta.url))+'/',game='After-Sleep-Phase-III.html',proof=process.env.PROOF
const assert=(v,m)=>{if(!v)throw Error(m)}
const parts={
 // Walk the whole coast on foot.
 async coast(p){const route=await p.evaluate(()=>{const t=test;t.warp(0);let route=[];dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));for(let i=0;i<5800;i++){let a=Math.atan2(t.player.x,-t.player.z);t.aim(-a-Math.PI/2,0);t.update(.02);if(t.get()[0]!==route.at(-1))route.push(t.get()[0])}dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));return route})
  assert(route.slice(0,9).join()==='0,1,2,3,4,5,6,7,0','route '+route);return 'route '+route.join(' ')},
 // Tune six forms, climb, walk through the Choir, come back down.
 async choir(p){return p.evaluate(()=>{const t=test,press=(code,d)=>{dispatchEvent(new KeyboardEvent('keydown',{code}));for(let i=0;i<d;i++)t.update(.02);dispatchEvent(new KeyboardEvent('keyup',{code}))}
  for(let j=0;j<6;j++){t.atelier(j);press('KeyW',74);t.advance()}if(!t.tuned.every(Boolean))throw Error('tuned '+t.tuned)
  t.atelier();press('KeyS',24);t.advance();press('KeyW',86);if(document.querySelector('#title').innerText!=='The Choir'||t.player.y<20)throw Error('choir')
  const agreed=t.agree();press('KeyS',85);t.advance();if(t.player.y>3)throw Error('descent');if(agreed<.5)throw Error('skies never agreed '+agreed);return 'six tuned, Choir walked, skies agreed '+agreed.toFixed(2)+', descended'})},
 // Every curtain, keepsake and note, then the original ending.
 async circuit(p){const [exit,gates,keeps,state,open]=await p.evaluate(()=>{const t=test,press=(code,d)=>{dispatchEvent(new KeyboardEvent('keydown',{code}));for(let i=0;i<d;i++)t.update(.02);dispatchEvent(new KeyboardEvent('keyup',{code}))}
  t.warp(7);press('KeyW',345);press('KeyD',26);press('KeyW',29);t.advance();let exit=t.get()[0],gates=[]
  for(let i=0;i<8;i++){t.warp(i);press(i%2?'KeyD':'KeyA',177);press('KeyW',79);t.advance();gates.push(t.get()[0]);t.warp(i);press(i%2?'KeyA':'KeyD',177);press('KeyW',79);t.advance();t.warp(i);press('KeyW',i===6?147:76);t.advance()}
  t.advance();return [exit,gates,t.keeps,t.get(),document.querySelector('#end').open]})
  assert(exit===0,'sea door');assert(gates.join()==='1,2,3,4,5,6,7,0','gates '+gates);assert(keeps.every(Boolean),'keeps');assert(state[2].every(Boolean)&&state[3]&&open,'ending');return '8 thresholds, 8 keepsakes, 8 notes, ending'},
 // The shipped file, real input, real clock.
 async entry(p){await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:40000});await p.waitForTimeout(800);assert(await p.locator('#title').innerText()==='The Atelier','title')
  await p.keyboard.down('KeyW');await p.waitForFunction(()=>!document.querySelector('#act').hidden&&/Tune/.test(document.querySelector('#verb').textContent),null,{timeout:40000});await p.keyboard.up('KeyW');await p.keyboard.press('KeyE')
  await p.waitForFunction(()=>/Pearl tuned/.test(document.querySelector('#toast').textContent),null,{timeout:9000})
  await p.keyboard.press('KeyM');assert(await p.locator('#atlas').evaluate(e=>e.open),'map');assert(await p.locator('#grid button').count()===8,'eight thumbnails');await p.locator('#grid button').nth(5).click()
  await p.waitForFunction(()=>document.querySelector('#title').textContent==='The Pool',null,{timeout:20000});if(proof)await p.screenshot({path:proof+'/entry.png'});return 'walk, tune, map, travel by real keys and clicks'},
 // Director: presets, sky selects, still and silent loop, exit pose.
 async director(p){await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:40000});await p.keyboard.press('KeyC');assert(await p.locator('#shots option').count()>=18,'17 views');assert(await p.locator('#light option').count()===4,'light')
  for(const v of ['5','14','16']){await p.selectOption('#shots',v);await p.waitForTimeout(150)}
  await p.selectOption('#shots','1');await p.selectOption('#above','6');await p.selectOption('#below','3')
  await p.evaluate(()=>{const o=document.querySelector('#resolution option');o.textContent='960';o.value='960'});await p.selectOption('#resolution','960')
  let d=p.waitForEvent('download',{timeout:50000});await p.click('#snap');d=await d;const png=fs.readFileSync(await d.path());assert(png.subarray(1,4).toString()==='PNG','png')
  await p.click('#resetLook');await p.waitForSelector('#cancel[hidden]',{state:'attached'});await p.keyboard.press('KeyC');assert(await p.locator('#director').isHidden(),'exit');assert(await p.locator('#title').innerText()==='The Atelier','pose kept');return 'presets, two skies, PNG '+png.readUInt32BE(16)+'×'+png.readUInt32BE(20)+', exit keeps pose'},
 async movie(p){await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:40000});await p.keyboard.press('KeyC');await p.selectOption('#shots','5')
  let d=p.waitForEvent('download',{timeout:170000});await p.click('#rec');d=await d;const f=(proof||'/tmp')+'/after-sleep-loop.webm';await d.saveAs(f);const o=execSync(`ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,nb_read_frames -of csv=p=0 ${f}`).toString().trim();assert(/vp8,640,\d+.*,36/.test(o),o);return 'silent loop '+o},
 async mobile(p){await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:40000});await p.waitForTimeout(500);assert(await p.locator('#pad').isVisible(),'stick');const b=await p.locator('#pad').boundingBox()
  const over=await p.evaluate(()=>['.nav','footer','#pad','#jump'].filter(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1}));assert(!over.length,'overflow '+over)
  const s=await p.context().newCDPSession(p),at=(type,y)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:b.x+b.width/2,y:b.y+b.height/2-y}]});await at('touchStart',0);await at('touchMove',44)
  await p.waitForSelector('#act:not([hidden])',{timeout:45000});await at('touchEnd');if(proof)await p.screenshot({path:proof+'/mobile.png'});await p.locator('#act').tap();await p.waitForFunction(()=>/Pearl tuned/.test(document.querySelector('#toast').textContent),null,{timeout:15000});return 'stick walk, tap to tune, no overflow'},
}
const real=['entry','director','movie','mobile'],one=process.argv[2]
if(!one){
 let s=fs.readFileSync(root+'main.js','utf8').replace('requestAnimationFrame(frame)\n}','}').replace(/requestAnimationFrame\(frame\)\s*$/,'window.test={frame,update,player,advance,warp,local,keeps,tuned,atelier,agree:()=>U.agree.value,get(){return [current,prompt,found,finished]},aim(a,b){yaw=a;pitch=b}}')
 fs.writeFileSync(root+'check.js',s);execSync('node_modules/.bin/esbuild check.js --bundle --minify --outfile=bundle.js',{cwd:root,stdio:'pipe'})
 const safe=f=>fs.readFileSync(root+f,'utf8').replaceAll('</script','<\\/script');fs.writeFileSync(root+'verify.html',fs.readFileSync(root+game,'utf8').split(safe('game.js')).join(safe('bundle.js')))
 // Logic parts barely draw, so the long render shares their wave.
 let bad=0;const run=k=>new Promise(r=>{const t=Date.now();spawn('node',[fileURLToPath(import.meta.url),k],{stdio:'inherit',env:process.env}).on('exit',c=>{bad+=c?1:0;console.log(`${c?'FAIL':'PASS'} ${k} ${((Date.now()-t)/1000).toFixed(1)}s`);r()})})
 await Promise.all(['coast','choir','circuit','movie'].map(run));await Promise.all(['entry','mobile','director'].map(run));process.exit(bad?1:0)
}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']})
const c=await b.newContext(one==='mobile'?{viewport:{width:390,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:one==='entry'?800:640,height:one==='entry'?450:360}}),p=await c.newPage(),errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text().slice(0,300)))
try{await p.goto('file://'+root+(real.includes(one)?game:'verify.html'));if(!real.includes(one)){await p.waitForFunction('window.test');await p.evaluate(()=>test.frame(1))}
 const r=await parts[one](p);assert(!errors.length,errors.join(' | '));console.log('  '+one+': '+r)}catch(e){console.log('  '+one+': '+e.message,errors.join(' | '));process.exitCode=1}
await b.close()
