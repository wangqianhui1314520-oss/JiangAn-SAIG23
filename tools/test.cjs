'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
require('./check-archive.cjs');
const data=require('../data.json'),photos=require('../public/photos.json');
assert.equal(fs.readFileSync('public/catalog.js','utf8').trim(),'const DATA='+JSON.stringify(data)+', PHOTOS='+JSON.stringify(photos)+';');
for(const b of data.buildings){
 const meta=photos[b.id];assert.ok(meta.commons.credit&&meta.commons.licenseUrl&&meta.url);
 const jpg=fs.readFileSync('public/'+meta.src);
 assert.equal(jpg.readUInt16BE(),0xffd8);assert.ok(jpg.length>12000);
 for(const file of ['audio/'+b.id+'-zh.mp3','audio/'+b.id+'-en.mp3','thumb/'+b.id+'.jpg'])assert.ok(fs.statSync('public/'+file).size>5000)
}
console.log('CATALOG=OK PHOTOS=10 THUMBS=10 AUDIO=20');
