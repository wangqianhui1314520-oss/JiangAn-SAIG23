const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const data=require('../data.json'),photos=require('../public/photos.json');
process.chdir(path.join(__dirname,'..'));
const publicDir='./public';
fs.writeFileSync('public/catalog.js','const DATA='+JSON.stringify(data)+', PHOTOS='+JSON.stringify(photos)+';\n');
fs.copyFileSync('node_modules/three/LICENSE','public/three-license.txt');
esbuild.buildSync({entryPoints:['public/view.js'],outfile:'public/scene.js',format:'iife',globalName:'JiangAn',bundle:true,minify:true,target:'es2020',legalComments:'eof'});
if(process.argv.includes('--dev'))process.exit(0);
// A local checkout does not need a deployment-specific project ID.
if (fs.existsSync('.openai/hosting.json')) {
  fs.mkdirSync('dist/.openai',{recursive:true});
  fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
}
fs.mkdirSync('dist/client',{recursive:true});fs.mkdirSync('dist/server',{recursive:true});
for(let f of ['index.html','street.css','responsive.css','stops.css','stops.js','companion.css','companion.js','proximity.js','brand.svg','atlas.js','coords-sources.json','map.js','explore.js','iso','app.js','catalog.js','voice.js','guide.js','scene.js','three-license.txt','photos.json','audio','thumb','photos','qr.png']){
 if(fs.existsSync('public/'+f))fs.cpSync('public/'+f,'dist/client/'+f,{recursive:true})
}
esbuild.buildSync({entryPoints:['router.mjs'],outfile:'dist/server/index.js',format:'esm',bundle:true,minify:true,target:'es2022'});
console.log('Built worker and static assets.');
