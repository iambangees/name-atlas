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

console.log(`Name Atlas helper tests passed (${n} assertions, ${NAMES.length} names, ${fc.length} origin families)`);
