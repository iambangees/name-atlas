const assert=require('assert'),fs=require('fs'),path=require('path');
const I=require('./site/icons.js');assert(Object.keys(I.ICONS).length>=20);
for(const n of ['bookA','globe','search','dice','compass','pin','wave','link','image','sparkles','arrow','heart','heartFill','sliders','columns','ruler','trash','branch','type','route','arrowLeft'])assert(I.ICONS[n],n);
const src=['index.html','icons.js','helpers.js','sw.js'].map(f=>fs.readFileSync(path.join(__dirname,'site',f),'utf8')).join('\n');
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(src),'emoji left');
assert(src.includes('name-atlas-pwa-v11')&&src.includes('./icons.js')&&src.includes('./data.js'));
for(const m of src.matchAll(/data-icon="([A-Za-z]+)"/g))assert(I.ICONS[m[1]],'unregistered '+m[1]);
for(const m of src.matchAll(/IC\.icon\("([A-Za-z]+)"/g))assert(I.ICONS[m[1]],'unregistered '+m[1]);
console.log(`Name Atlas icon tests passed (${Object.keys(I.ICONS).length} icons)`);
