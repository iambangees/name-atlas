const assert = require('assert'), fs = require('fs');
const H = require('./site/helpers.js');
eval(fs.readFileSync(__dirname + '/site/data.js', 'utf8').replace('const NAMES', 'global.NAMES').replace('const ALIASES', 'global.ALIASES'));
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

// origin families
assert.deepStrictEqual(H.originFamilies('Arabic / Hebrew'), ['Arabic', 'Hebrew']); n++;
assert.deepStrictEqual(H.originFamilies('French & English'), ['French', 'English']); n++;
assert.deepStrictEqual(H.originFamilies('Akan (Ghana)'), ['Akan']); n++;
assert.deepStrictEqual(H.originFamilies('Igbo (Nigeria)'), ['Igbo']); n++;
assert.deepStrictEqual(H.originFamilies(''), []); n++;

// family counts derive from dataset, sorted desc
const fc = H.familyCounts(NAMES);
ok(fc.length > 50, 'many families ' + fc.length);
ok(fc[0].count >= fc[1].count && fc[1].count >= fc[2].count, 'sorted desc');
const arabic = fc.find(f => f.family === 'Arabic');
ok(arabic && arabic.count === NAMES.filter(x => H.originFamilies(x.origin).includes('Arabic')).length, 'arabic count exact');
ok(!fc.some(f => /\(/.test(f.family)), 'no parenthetical families');

// filters
ok(H.filterNames(NAMES, {}).length === NAMES.length, 'no filters = all');
ok(H.filterNames(NAMES, { family: 'any', gender: 'any', length: 'any', letter: 'any' }).length === NAMES.length, 'any = all');
const yoruba = H.filterNames(NAMES, { family: 'Yoruba' });
ok(yoruba.length > 0 && yoruba.every(x => H.originFamilies(x.origin).includes('Yoruba')), 'yoruba only');
const shortF = H.filterNames(NAMES, { length: 'short', gender: 'F' });
ok(shortF.length > 0 && shortF.every(x => x.name.length <= 4 && x.gender === 'F'), 'short female');
const longU = H.filterNames(NAMES, { length: 'long', gender: 'U' });
ok(longU.every(x => x.name.length >= 7 && x.gender === 'U'), 'long unisex');
const letterA = H.filterNames(NAMES, { letter: 'A' });
ok(letterA.length > 0 && letterA.every(x => H.norm(x.name)[0] === 'a'), 'letter A');
const world = H.filterNames(NAMES, { worldOnly: true });
ok(world.length > 0 && world.every(x => x.forms && Object.keys(x.forms).length), 'world forms only');
const story = H.filterNames(NAMES, { storyOnly: true });
ok(story.length > 0 && story.every(x => x.sounds), 'story only');
ok(H.filterNames(NAMES, { family: 'Nope-not-a-place' }).length === 0, 'unknown family = empty, not invented');
const combo = H.filterNames(NAMES, { family: 'Arabic', gender: 'F', length: 'medium', letter: 'A' });
ok(combo.every(x => H.originFamilies(x.origin).includes('Arabic') && x.gender === 'F' && x.name.length >= 5 && x.name.length <= 6), 'combo constraints hold');

// sorts (non-mutating)
const sample = NAMES.slice(0, 80), before = sample.map(x => x.name).join(',');
const az = H.sortNames(sample, 'az');
ok(az.every((x, i) => i === 0 || az[i - 1].name.localeCompare(x.name) <= 0), 'az order');
const shortest = H.sortNames(sample, 'shortest');
ok(shortest.every((x, i) => i === 0 || shortest[i - 1].name.length <= x.name.length), 'shortest order');
const longest = H.sortNames(sample, 'longest');
ok(longest.every((x, i) => i === 0 || longest[i - 1].name.length >= x.name.length), 'longest order');
const byWorld = H.sortNames(NAMES, 'world');
const fcOf = x => x.forms ? Object.keys(x.forms).length : 0;
ok(byWorld.every((x, i) => i === 0 || fcOf(byWorld[i - 1]) >= fcOf(x)), 'world order');
ok(sample.map(x => x.name).join(',') === before, 'sort does not mutate input');
ok(H.sortNames(sample, 'bogus').length === sample.length, 'unknown sort falls back safely');

// favourites
let favs = [];
favs = H.toggleFavourite(favs, 'Ada'); favs = H.toggleFavourite(favs, 'Ben');
assert.deepStrictEqual(favs, ['Ada', 'Ben']); n++;
favs = H.toggleFavourite(favs, 'Ada');
assert.deepStrictEqual(favs, ['Ben']); n++;
ok(H.toggleFavourite([], 'Ada').length === 1, 'toggle from empty');

// shortlist share param round-trip; unknowns dropped, dupes removed
const real = [NAMES[0].name, NAMES[5].name];
const param = H.shortlistParam(real);
assert.deepStrictEqual(H.parseShortlist(param, NAMES), real); n++;
assert.deepStrictEqual(H.parseShortlist(real[0] + ',NotARealName,' + real[0], NAMES), [real[0]]); n++;
assert.deepStrictEqual(H.parseShortlist('', NAMES), []); n++;
assert.deepStrictEqual(H.parseShortlist(null, NAMES), []); n++;
ok(H.parseShortlist(real[0].toLowerCase(), NAMES)[0] === real[0], 'case-insensitive resolve');

// presets: every preset matches real names and icons are registered
const I = require('./site/icons.js');
for (const p of H.PRESETS) {
  ok(H.filterNames(NAMES, p.filters).length > 0, 'preset ' + p.id + ' non-empty');
  ok(I.ICONS[p.icon], 'preset icon ' + p.icon);
}

// name-page depth: variants, linked forms, sibling lenses, neighbours
const get = name => NAMES.find(x => x.name === name);
const muhammadVariants = H.variantsFor(get('Muhammad'), ALIASES);
ok(muhammadVariants.includes('Mohammed') && muhammadVariants.includes('Mamadou'), 'Muhammad variants from ALIASES: ' + muhammadVariants);
ok(muhammadVariants.every(v => ALIASES[v.toLowerCase()] === 'Muhammad'), 'every variant really resolves to Muhammad');
ok(H.variantsFor(get('Ngozi'), ALIASES).length === 0, 'no variants invented for Ngozi');
ok(H.variantsFor(get('John'), ALIASES).length >= 10, 'John has many variants');
const yusufLinked = H.linkedForms(get('Yusuf'), NAMES);
ok(yusufLinked.some(l => l.target === 'Joseph' && l.lang === 'English'), 'Yusuf links to Joseph entry');
ok(H.linkedForms(get('John'), NAMES).some(l => l.target === 'Hans'), 'slash form part Hans links');
ok(H.linkedForms(get('Ngozi'), NAMES).length === 0, 'no linked forms invented');
ok(H.linkedForms(get('Yusuf'), NAMES).every(l => NAMES.some(x => x.name === l.target)), 'linked targets are real entries');
for (const lens of H.LENSES) {
  ok(I.ICONS[lens.icon], 'lens icon ' + lens.icon);
  for (const probe of ['Abubakar', 'Ngozi', 'Yusuf', 'John', 'Ada']) {
    const sibs = H.siblingSuggestions(get(probe), NAMES, lens.id, 6);
    ok(sibs.length <= 6, lens.id + ' capped for ' + probe);
    ok(sibs.every(s => s.entry.name !== probe && s.reason.length > 3), lens.id + ' no self, reasons shown for ' + probe);
    ok(new Set(sibs.map(s => s.entry.name)).size === sibs.length, lens.id + ' no dupes for ' + probe);
  }
}
const ngoziRoots = H.siblingSuggestions(get('Ngozi'), NAMES, 'roots', 6);
ok(ngoziRoots.length === 6 && ngoziRoots.every(s => H.originFamilies(s.entry.origin).includes('Igbo') && /Igbo/.test(s.reason)), 'Ngozi roots are Igbo with reason');
const yusufRoots = H.siblingSuggestions(get('Yusuf'), NAMES, 'roots', 6);
ok(yusufRoots.every(s => /Arabic \+ Hebrew/.test(s.reason)), 'two shared families rank first for Yusuf');
const ngoziStarts = H.siblingSuggestions(get('Ngozi'), NAMES, 'starts', 6);
ok(ngoziStarts.slice(0, 2).every(s => H.norm(s.entry.name).startsWith('ng')), 'starts-alike puts Ng names first');
ok(ngoziStarts.every(s => H.norm(s.entry.name)[0] === 'n'), 'starts-alike all start with N');
const ngoziLength = H.siblingSuggestions(get('Ngozi'), NAMES, 'length', 6);
ok(ngoziLength.every(s => s.entry.name.length === 5), 'same-length lens holds');
const johnWorld = H.siblingSuggestions(get('John'), NAMES, 'world', 6);
ok(johnWorld.some(s => s.entry.name === 'Ivan') && johnWorld.some(s => s.entry.name === 'Sean'), 'John world-linked includes Ivan/Sean');
ok(H.siblingSuggestions(get('Ngozi'), NAMES, 'world', 6).length === 0, 'world lens honestly empty for Ngozi');
ok(H.siblingSuggestions(get('Yusuf'), NAMES, 'bogus-lens', 6).length > 0, 'unknown lens falls back to roots');
const nb = H.azNeighbours(get('Ngozi'), NAMES);
ok(nb.prev && nb.next && nb.prev.name.localeCompare('Ngozi') < 0 && nb.next.name.localeCompare('Ngozi') > 0, 'neighbours bracket Ngozi');
const azAll = H.sortNames(NAMES, 'az');
ok(H.azNeighbours(azAll[0], NAMES).prev === null, 'first name has no prev');
ok(H.azNeighbours(azAll[azAll.length - 1], NAMES).next === null, 'last name has no next');
const facts = H.nameFacts(get('Yusuf'), ALIASES);
ok(facts.letters === 5 && facts.worldForms === 5 && facts.variants === 3 && facts.families.join() === 'Arabic,Hebrew', 'Yusuf facts derived: ' + JSON.stringify(facts));

// share studio: card plan, reorder, text copy
for (const f of H.CARD_FORMATS) {
  ok(f.width > 0 && f.height > 0 && f.label && f.hint, 'card format ' + f.id);
  for (const d of H.CARD_DETAILS) {
    const p = H.planShortlistCard(100, f.id, d.id);
    ok(p.shown === p.capacity && p.hidden === 100 - p.capacity, f.id + '/' + d.id + ' overflow counted, not dropped');
    ok(p.columns >= 1 && p.rows === Math.ceil(p.shown / p.columns), f.id + '/' + d.id + ' grid math');
    ok(p.nameSize >= 26 && p.bodySize >= 20, f.id + '/' + d.id + ' legible sizes');
    const one = H.planShortlistCard(1, f.id, d.id);
    ok(one.shown === 1 && one.hidden === 0 && one.rows === 1, f.id + '/' + d.id + ' single name fits');
  }
}
for (const t of H.CARD_THEMES) ok(t.bg && t.text && t.accent && t.muted, 'card theme ' + t.id);
ok(H.CARD_THEMES.length === 4 && H.CARD_FORMATS.length === 4 && H.CARD_DETAILS.length === 3, 'studio options depth 4x4x3');
ok(H.planShortlistCard(3, 'bogus', 'bogus').format.id === 'square', 'unknown format falls back');
ok(H.planShortlistCard(3, 'square', 'bogus').detail === 'meanings', 'unknown detail falls back');
ok(H.planShortlistCard(0, 'square', 'names').shown === 0, 'empty shortlist plan');
ok(H.planShortlistCard(24, 'square', 'names').hidden === 0, '24 names fit square names-only');
ok(H.planShortlistCard(5, 'square', 'full').hidden === 1, '5th full-compare name counted as +1');
ok(H.planShortlistCard(8, 'story', 'full').hidden === 0, 'story fits 8 full');
assert.deepStrictEqual(H.moveFavourite(['Ada', 'Ben', 'Cleo'], 'Ben', -1), ['Ben', 'Ada', 'Cleo']); n++;
assert.deepStrictEqual(H.moveFavourite(['Ada', 'Ben', 'Cleo'], 'Ben', 1), ['Ada', 'Cleo', 'Ben']); n++;
assert.deepStrictEqual(H.moveFavourite(['Ada', 'Ben'], 'Ada', -1), ['Ada', 'Ben']); n++;
assert.deepStrictEqual(H.moveFavourite(['Ada', 'Ben'], 'Ben', 1), ['Ada', 'Ben']); n++;
assert.deepStrictEqual(H.moveFavourite(['Ada'], 'Nope', 1), ['Ada']); n++;
const txtEntries = [get('Ngozi'), get('Yusuf')];
const txt = H.shortlistText(txtEntries, 'https://example.test/?shortlist=Ngozi,Yusuf', 'Baby names');
ok(txt.startsWith('Baby names (2 names)'), 'text title + count');
ok(txt.includes('1. Ngozi (say it: ' + get('Ngozi').say + ') — ' + get('Ngozi').meaning), 'text carries sourced meaning verbatim');
ok(txt.includes('Origin: ' + get('Yusuf').origin) && txt.includes('https://example.test/?shortlist=Ngozi,Yusuf'), 'text origin + link');
ok(!H.shortlistText(txtEntries, null).includes('Open the shortlist'), 'no link line without url');

console.log(`Name Atlas helper tests passed (${n} assertions, ${NAMES.length} names, ${fc.length} origin families)`);
