const puppeteer=require('/home/hatch/workspace/demo-video/node_modules/puppeteer');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'site'),types={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/json'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,r));const port=server.address().port;const browser=await puppeteer.launch({args:['--no-sandbox']});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.setViewport({width:1280,height:900});await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'networkidle0'});
await page.type('#q','Ngozi');await page.click('#btnGo');await new Promise(r=>setTimeout(r,400));
let m=await page.evaluate(()=>({svgs:document.querySelectorAll('svg.ic').length,text:document.body.innerText,overflow:document.documentElement.scrollWidth-innerWidth,name:document.getElementById('nName').textContent,forms:document.querySelectorAll('#nForms div').length}));
assert(m.svgs>=24,'svg '+m.svgs);assert(m.name==='Ngozi','name '+m.name);assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(m.text),'emoji DOM');assert(m.overflow<=1,'overflow '+m.overflow);assert(m.forms===0,'Ngozi forms empty');await page.evaluate(()=>show('Abubakar'));await new Promise(r=>setTimeout(r,300));m=await page.evaluate(()=>({forms:document.querySelectorAll('#nForms div').length,svgs:document.querySelectorAll('svg.ic').length}));assert(m.forms>0,'Abubakar forms');assert(m.svgs>=24,'svg2 '+m.svgs);

// Discovery: presets, filters, favourites, shortlist compare, share link
await page.evaluate(()=>localStorage.clear());await page.reload({waitUntil:'networkidle0'});
m=await page.evaluate(()=>({presets:document.querySelectorAll('#presetRow [data-preset]').length,results:document.querySelectorAll('#results .result').length,count:document.getElementById('discoverCount').textContent,families:document.querySelectorAll('#fFamily option').length,shortlistVisible:document.getElementById('shortlist').style.display}));
assert(m.presets===8,'presets '+m.presets);assert(m.results===60,'first page 60, got '+m.results);assert(/1001 of 1001/.test(m.count),'count '+m.count);assert(m.families>100,'families '+m.families);assert(m.shortlistVisible==='none','shortlist hidden when empty');
await page.click('[data-preset="yoruba"]');await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>({count:document.getElementById('discoverCount').textContent,origins:[...document.querySelectorAll('#results .r-origin')].map(e=>e.textContent),pressed:document.querySelector('[data-preset="yoruba"]').getAttribute('aria-pressed')}));
assert(m.pressed==='true','preset pressed');assert(m.origins.length>0&&m.origins.every(o=>o.includes('Yoruba')),'yoruba results only: '+m.origins.slice(0,3));
await page.select('#fGender','F');await page.select('#fLength','short');await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>({names:[...document.querySelectorAll('#results .r-name')].map(e=>e.textContent),empty:document.getElementById('resultsEmpty').style.display}));
assert(m.names.every(x=>x.length<=4),'short filter holds'); // may be empty combo: empty state must show instead
if(!m.names.length)assert(m.empty==='block','empty state shown for no-match combo');
await page.click('#btnResetFilters');await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>document.getElementById('discoverCount').textContent);assert(/1001 of 1001/.test(m),'reset restores all: '+m);
// Favourite two names from results + one from the main card
const favNames=await page.evaluate(()=>[...document.querySelectorAll('#results [data-fav]')].slice(0,2).map(b=>b.dataset.fav));
for(const fn of favNames){await page.evaluate(n=>document.querySelector(`#results [data-fav="${n}"]`).click(),fn);await new Promise(r=>setTimeout(r,200));}
m=await page.evaluate(()=>({cols:document.querySelectorAll('#compare .col').length,stored:JSON.parse(localStorage.getItem('name-atlas-favourites')||'[]'),visible:document.getElementById('shortlist').style.display}));
assert(m.cols===2,'compare cols '+m.cols);assert(m.stored.length===2,'persisted '+m.stored);assert(m.visible==='block','shortlist visible');
// Persistence across reload + shared shortlist link replaces list
await page.reload({waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>document.querySelectorAll('#compare .col').length);assert(m===2,'shortlist survives reload '+m);
await page.goto(`http://127.0.0.1:${port}/?shortlist=Ngozi,Abubakar,NotARealName`,{waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>({heads:[...document.querySelectorAll('#compare h3')].map(e=>e.textContent),text:document.body.innerText}));
assert(m.heads.join(',')==='Ngozi,Abubakar','shared shortlist resolves, unknown dropped: '+m.heads);
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(m.text),'emoji DOM after discovery');
// Main-card favourite toggle reflects state
await page.evaluate(()=>show('Ngozi'));await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>({pressed:document.getElementById('btnFav').getAttribute('aria-pressed'),txt:document.getElementById('btnFavTxt').textContent}));
assert(m.pressed==='true'&&/shortlist/i.test(m.txt),'card fav state '+JSON.stringify(m));
// Name-page depth: variants, linked forms, sibling lenses, neighbours, family chips
await page.evaluate(()=>{localStorage.removeItem('name-atlas-lens');show('Yusuf')});await new Promise(r=>setTimeout(r,400));
m=await page.evaluate(()=>({name:document.getElementById('nName').textContent,variants:[...document.querySelectorAll('#nVariants .variant-chip')].map(e=>e.textContent),linked:[...document.querySelectorAll('#nForms [data-open-name]')].map(e=>e.dataset.openName),lenses:[...document.querySelectorAll('#lensRow [data-lens]')].map(e=>e.dataset.lens+':'+e.getAttribute('aria-pressed')),siblings:[...document.querySelectorAll('#siblings .sibling')].map(e=>e.dataset.open),reasons:[...document.querySelectorAll('#siblings .s-reason')].map(e=>e.textContent),meta:document.getElementById('nMeta').textContent}));
assert(m.name==='Yusuf'&&m.variants.includes('Yousef'),'Yusuf variants '+m.variants);
assert(m.linked.includes('Joseph'),'Yusuf linked form Joseph: '+m.linked);
assert(m.lenses.length===4&&m.lenses[0]==='roots:true','lens row '+m.lenses);
assert(m.siblings.length===6&&m.reasons.every(r=>/Arabic \+ Hebrew/.test(r)),'Yusuf roots siblings '+m.siblings+' / '+m.reasons);
assert(/5 letters/.test(m.meta)&&/3 spellings/.test(m.meta),'meta facts: '+m.meta);
// World lens + starts + length lenses
await page.click('[data-lens="world"]');await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>[...document.querySelectorAll('#siblings .sibling')].map(e=>e.dataset.open));
assert(m.join()=== 'Joseph','world lens Yusuf -> Joseph only: '+m);
await page.click('[data-lens="starts"]');await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>({names:[...document.querySelectorAll('#siblings .sibling')].map(e=>e.dataset.open),stored:localStorage.getItem('name-atlas-lens')}));
assert(m.names.length===6&&m.names.slice(0,4).every(x=>x.startsWith('Yu')),'starts lens '+m.names);assert(m.stored==='starts','lens remembered');
await page.click('[data-lens="length"]');await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>[...document.querySelectorAll('#siblings .sibling')].map(e=>e.dataset.open));
assert(m.length===6&&m.every(x=>x.length===5),'length lens '+m);
// Heart a sibling into the shortlist, then un-heart
const sibName=m[0];const colsBefore=await page.evaluate(()=>document.querySelectorAll('#compare .col').length);
await page.evaluate(n=>document.querySelector(`#siblings [data-sib-fav="${n}"]`).click(),sibName);await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(n=>({cols:document.querySelectorAll('#compare .col').length,pressed:document.querySelector(`#siblings [data-sib-fav="${n}"]`).getAttribute('aria-pressed')}),sibName);
assert(m.cols===colsBefore+1&&m.pressed==='true','sibling heart adds to shortlist '+JSON.stringify(m));
await page.evaluate(n=>document.querySelector(`#siblings [data-sib-fav="${n}"]`).click(),sibName);await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>document.querySelectorAll('#compare .col').length);assert(m===colsBefore,'sibling un-heart removes');
// Linked world form opens its own entry; alias search lands on canonical with variants shown
await page.evaluate(()=>show('Yusuf'));await new Promise(r=>setTimeout(r,300));
await page.evaluate(()=>document.querySelector('#nForms [data-open-name="Joseph"]').click());await new Promise(r=>setTimeout(r,400));
m=await page.evaluate(()=>document.getElementById('nName').textContent);assert(m==='Joseph','linked form opens Joseph, got '+m);
await page.evaluate(()=>show('Mohammed'));await new Promise(r=>setTimeout(r,400));
m=await page.evaluate(()=>({name:document.getElementById('nName').textContent,variants:[...document.querySelectorAll('#nVariants .variant-chip')].map(e=>e.textContent)}));
assert(m.name==='Muhammad'&&m.variants.includes('Mohammed'),'alias lands on Muhammad with variants '+JSON.stringify(m));
// Honest empty lens + roots reasons + A-Z neighbour
await page.evaluate(()=>show('Ngozi'));await new Promise(r=>setTimeout(r,300));
await page.click('[data-lens="world"]');await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>({empty:document.getElementById('siblingsEmpty').style.display,text:document.getElementById('siblingsEmpty').textContent,sibs:document.querySelectorAll('#siblings .sibling').length}));
assert(m.empty==='block'&&m.sibs===0&&/No names in the atlas match/.test(m.text),'honest empty world lens: '+m.text);
await page.click('[data-lens="roots"]');await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>[...document.querySelectorAll('#siblings .s-reason')].map(e=>e.textContent));
assert(m.length===6&&m.every(r=>/Igbo/.test(r)),'Ngozi roots reasons '+m);
await page.evaluate(()=>document.querySelectorAll('#neighbours [data-neighbour]')[1].click());await new Promise(r=>setTimeout(r,400));
m=await page.evaluate(()=>document.getElementById('nName').textContent);assert(m==='Ngozika','next neighbour Ngozika, got '+m);
// Origin-family chip jumps into filtered discovery
await page.evaluate(()=>show('Yusuf'));await new Promise(r=>setTimeout(r,300));
await page.evaluate(()=>document.querySelector('#nMeta [data-family="Hebrew"]').click());await new Promise(r=>setTimeout(r,500));
m=await page.evaluate(()=>({family:document.getElementById('fFamily').value,origins:[...document.querySelectorAll('#results .r-origin')].map(e=>e.textContent)}));
assert(m.family==='Hebrew'&&m.origins.length>0&&m.origins.every(o=>o.includes('Hebrew')),'family chip filters discovery: '+m.family+' '+m.origins.slice(0,3));
// Lens choice survives reload
await page.reload({waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,400));
m=await page.evaluate(()=>({pressed:document.querySelector('#lensRow [aria-pressed="true"]').dataset.lens,text:document.body.innerText}));
assert(m.pressed==='roots','lens persists across reload: '+m.pressed);
assert(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(m.text),'emoji DOM after name-page depth');
// Screenshot the deepened name page (Yusuf: variants + linked form + siblings)
await page.evaluate(()=>{show('Yusuf');document.getElementById('card').scrollIntoView()});await new Promise(r=>setTimeout(r,600));
await (await page.$('#card')).screenshot({path:path.join(__dirname,'namepage-screenshot.png')});
await page.evaluate(()=>document.getElementById('discover').scrollIntoView());
await new Promise(r=>setTimeout(r,400));
await page.screenshot({path:path.join(__dirname,'test-screenshot-desktop.png'),fullPage:true});
await page.setViewport({width:360,height:740});await new Promise(r=>setTimeout(r,300));
m=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth}));
assert(m.overflow<=1,'mobile overflow '+m.overflow);
await page.screenshot({path:path.join(__dirname,'test-screenshot-mobile.png'),fullPage:true});
assert(!errors.length,errors.join('; '));await browser.close();server.close();console.log('Name Atlas browser tests passed (zero-emoji DOM, search logic, responsive)');
})().catch(e=>{console.error(e);server.close();process.exit(1)});
