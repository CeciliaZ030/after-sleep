import base64,subprocess,json,io,pathlib

P=pathlib.Path
def data(x):return base64.b64encode(x).decode()
def thumb(i):return 'data:image/webp;base64,'+data(P(str(i)+'.webp').read_bytes())
c='const THUMBS='+json.dumps([thumb(i) for i in range(8)])+', DATA='+json.dumps([data(P(f'{i}.gz').read_bytes()) for i in range(8)])+';\n'
subprocess.run(['node_modules/.bin/esbuild'+('.cmd' if __import__('os').name=='nt' else ''),'main.js','--bundle','--minify','--legal-comments=inline','--outfile=game.js'],check=True)
js=c+P('game.js').read_text().replace('</script','<\\/script')
P('After-Sleep-Tidelands.html').write_text(P('ui.html').read_text().replace(' SCRIPT',js))
