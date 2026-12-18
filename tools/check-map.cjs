'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
process.chdir(__dirname+'/..');require('./test.cjs');
const sdk=fs.readFileSync('public/map.js','utf8');
const ctx=vm.createContext({});
const A=vm.runInContext(fs.readFileSync('public/atlas.js','utf8')+';ATLAS',ctx);
const coords=vm.runInContext(sdk+';CENTRES',ctx);
for(const file of ['app.js','explore.js','guide.js','voice.js'])new vm.Script(fs.readFileSync('public/'+file,'utf8'));
const b=require('../data.json').buildings;
for (let s of b) {
 const [lon,lat]=coords[s.id];assert.ok(lon>114.267&&lon<114.327&&lat>30.565&&lat<30.625);
 const bytes=fs.readFileSync('public/iso/'+s.id+'.webp');
 assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.ok(bytes.length>1000)
}
assert.ok(A.blocks.length>2000&&A.roads.length>2000&&A.names.length>500);
console.log('MAP_POINTS='+Object.keys(coords).length+' CUTOUTS='+b.length+' ROADS='+A.roads.length+' AREAS='+A.blocks.length+' NAMES='+A.names.length);
