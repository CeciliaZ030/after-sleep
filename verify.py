from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess
s=Path('main.js').read_text().replace('requestAnimationFrame(frame)\n}', '}').replace('requestAnimationFrame(frame)','window.test={frame,update,player,advance,warp,local,keeps,tuned,atelier,get(){return [current,prompt,found,finished]},aim(a,b){yaw=a;pitch=b}}')
Path('check.js').write_text(s)
subprocess.run(['node_modules/.bin/esbuild','check.js','--bundle','--minify','--outfile=bundle.js'],check=True)
html=Path('After-Sleep-Phase-II.html').read_text().replace(Path('game.js').read_text(),Path('bundle.js').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1200,'height':750})
 p.on('pageerror',lambda e:print('ERROR',e))
 p.set_content(html)
 result=p.evaluate("""()=>{let t=test;t.frame(1)
 const press=(code,d)=>{dispatchEvent(new KeyboardEvent("keydown",{code}));for(let i=0;i<d;i++)t.update(.02);dispatchEvent(new KeyboardEvent("keyup",{code}))}
 t.warp(0);let route=[];dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));for(let i=0;i<5800;i++){let a=Math.atan2(t.player.x,-t.player.z);t.aim(-a-Math.PI/2,0);t.update(.02);if(t.get()[0]!==route.at(-1))route.push(t.get()[0])}dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
 t.warp(7);press('KeyW',345);press('KeyD',26);press('KeyW',29);t.advance();let exit=t.get()[0]
 for(let j=0;j<6;j++){t.atelier(j);press('KeyW',74);t.advance()}t.atelier();press("KeyS",24);t.advance();press("KeyW",86);if(document.querySelector("#title").innerText!=="The Choir"||t.player.y<20)throw Error("choir");press("KeyS",85);t.advance();if(t.player.y>3)throw Error("descent");let gates=[]
 for(let i=0;i<8;i++){
 t.warp(i);press(i%2?'KeyD':'KeyA',177);press('KeyW',79);t.advance();gates.push(t.get()[0])
 t.warp(i);press(i%2?'KeyA':'KeyD',177);press('KeyW',79);t.advance()
 t.warp(i);press('KeyW',i===6?147:76);t.advance()
 }
 t.advance()
 return [t.tuned,route,exit,gates,t.keeps,t.get()]
 }""")
 tuned,route,exit,gates,keeps,state=result
 assert all(tuned) and all(keeps) and all(state[2]) and state[3]
 assert route[:9]==[0,1,2,3,4,5,6,7,0] and exit==0 and gates==[1,2,3,4,5,6,7,0]
 print('PASS',result)
