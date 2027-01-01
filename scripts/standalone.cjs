const fs=require('fs'),path='dist/assets/';
let files=fs.readdirSync(path), read=ext=>fs.readFileSync(path+files.find(f=>f.endsWith(ext)),'utf8');
let js=read('.js'),css=read('.css');
const atlas=Object.fromEntries(fs.readdirSync(path+'sprites').filter(x=>x.endsWith('.png')).map(f=>[f.slice(0,-4),'data:image/png;base64,'+fs.readFileSync(path+'sprites/'+f).toString('base64')]));
js=js.replace(/"\.\/assets\/sprites\/"\+([\w$]+)\+"\.png"/g,'window.gridSprites[$1]').replace(/\.\/assets\/sprites\/\$\{([^}]+)\}\.png/g,'${window.gridSprites[$1]}');
if(js.includes('./assets/sprites/'))throw Error('missing image');
const html=fs.readFileSync('dist/index.html','utf8').replace(/<script type="module".*<\/script>/,'').replace(/<link rel="stylesheet".*>/,()=>'<style>'+css+'</style>').replace('</body>',()=>'<script type="module">window.gridSprites='+JSON.stringify(atlas)+';'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>');
fs.writeFileSync('Gridlock-0.1.4.html',html)
