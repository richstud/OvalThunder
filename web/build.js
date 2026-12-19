const fs=require('fs');
let h=fs.readFileSync(__dirname+'/shell.html','utf8');
const three=fs.readFileSync(__dirname+'/../node_modules/three/build/three.min.js','utf8').replace(/<\/script/g,'<\\/script');
const game=fs.readFileSync(__dirname+'/game.js','utf8');
h=h.replace('<script>/*THREE*/</script>',()=>'<script>'+three+'</script>').replace('<script>/*GAME*/</script>',()=>'<script>'+game+'</script>');
fs.mkdirSync(__dirname+'/dist',{recursive:true}); fs.writeFileSync(__dirname+'/dist/index.html',h); console.log('built',h.length);
