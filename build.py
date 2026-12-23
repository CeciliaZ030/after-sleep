import base64,subprocess,json,io,pathlib

P=pathlib.Path
def data(x):return base64.b64encode(x).decode()
def thumb(i):return 'data:image/webp;base64,'+data(P(str(i)+'.webp').read_bytes())
c='const THUMBS='+json.dumps([thumb(i) for i in range(8)])+';\n'
subprocess.run(['node_modules/.bin/esbuild'+('.cmd' if __import__('os').name=='nt' else ''),'main.js','--bundle','--minify','--legal-comments=inline','--outfile=game.js'],check=True)
js=c+P('game.js').read_text().replace('</script','<\\/script')
fonts=''
for name,f in [('Body','geist'),('Data','geist-mono'),('Book','pt-serif-regular'),('Italic','pt-serif-italic')]:
 fonts+='@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+data(P(f+'-latin.woff2').read_bytes())+')}'
licenses=''.join(x.read_text() for x in sorted(P('.').glob('*LICENSE.txt')))
P('After-Sleep-Phase-III.html').write_text(P('ui.html').read_text().replace(' SCRIPT',js).replace('/*fonts*/',fonts)+'<!--'+licenses+'-->')
