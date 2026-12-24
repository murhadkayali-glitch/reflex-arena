// Run with Node. Derive the game data from the Kotlin generator output.
const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8');
const cards=read('ReflexCards.txt').trim().split(/\s+/);
if(cards.length!==64||new Set(cards).size!==64)throw Error('Expected 64 unique cards');
for(const c of cards){
 if(!/^[DFJKdfjk]{20}$/.test(c)||/(.)\1/.test(c.toUpperCase())||[...c].filter(k=>k===k.toLowerCase()).sort().join('')!=='dfjk')throw Error(c);
 for(const w of c.match(/...../g))if(w.replace(/[a-z]/g,'').split('').sort().join('')!=='DFJK'||/^[a-z]|[a-z]$/.test(w))throw Error(w);
}
fs.writeFileSync('circuits.js','const circuits = '+JSON.stringify(cards,null,2)+';\n');
const css=read('style.css').replace(/url\(([^)]+)\)/g,(_,p)=>'url(data:'+(p.endsWith('png')?'image/png':'font/ttf')+';base64,'+fs.readFileSync(p).toString('base64')+')');
const licenses=fs.readdirSync('.').filter(p=>p.endsWith('.txt')&&p!=='ReflexCards.txt').map(p=>read(p)).join('\n');
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace(/<script src="(\w+.js)"><\/script>/g,(_,p)=>'<script>'+read(p)+'</script>');
fs.writeFileSync('Reflex-Arena.html', html+'\n<!--\n'+licenses+'\n-->');
