# Name Atlas

**What your name means — and how the world says it.**

A small, hand-curated atlas of names. Type a name and get:

- its meaning and origin (traditional etymologies),
- a plain pronunciation guide ("say it"),
- the shapes the name takes in other languages ("Around the world, this name becomes"),
- what the name sounds like / also means elsewhere ("What the world hears"),
- a shareable link and a downloadable name-card image.

Each name page goes deeper: the other spellings and short forms that resolve to it (Mohammed, Liz, Femi…), world forms that have their own atlas entry as tappable links (Yusuf → Joseph), origin-family chips that jump into discovery, sibling-name suggestions under four lenses — same roots, starts alike, same length, world-linked — each with its matching reason shown, and previous/next browsing through the atlas A–Z. Suggestions come only from names already in the atlas; a lens with no match says so instead of padding.

Or discover instead of searching: filter by origin family, typically male/female/unisex, length and starting letter (or tap a preset like "Yoruba names" / "Short & sweet"), heart favourites into a shortlist, compare them side by side, and share the shortlist as a link (`?shortlist=Ada,Ben`). Counts shown are names in this atlas, never popularity rankings.

The shortlist has a share studio: reorder the names, give the list a title, and turn it into a downloadable card image — four styles (Midnight, Sunrise, Forest, Paper), four shapes (square, portrait, story, wide) and three detail levels (names only, with meanings, full compare with say-it and world forms), with a live preview of the exact PNG. Names that don't fit a card are counted on it ("+2 more in the link"), never silently dropped, and long meanings are trimmed on the image only — the full text stays in the link, the copy-as-text version and the print / save-PDF view.

## How it works

One static page (`site/index.html`) plus a curated dataset (`site/data.js`, 1001 names and growing: Nigerian — Yoruba, Igbo, Hausa and more — Arabic, European classics, the full Akan day-name week, and names from Asia, Africa and beyond). No backend, no tracking, no accounts. Search runs entirely in the visitor's browser — and it's forgiving: 285 spelling variants and pet forms (Mohammed, Liz, Femi…) resolve to their canonical entry, foreign forms find their home name (Yakubu → Jacob), and near-miss typos get closest-match suggestions instead of a dead end.

## Limits

Names not in the atlas yet get an honest "not here yet" with close matches — the atlas grows name by name, and entries are added only when the etymology is solid. Meanings are traditional etymologies; some names carry more than one story.

## Run locally

```bash
git clone https://github.com/iambangees/name-atlas.git
cd name-atlas
python3 -m http.server 8000 --directory site
```

Then open <http://localhost:8000>. No build step or dependencies. The live site is published with GitHub Pages from the `gh-pages` branch (the `site/` folder).

## Growing it

To add a name, append an entry to `site/data.js` with: `name`, `meaning`, `origin`, `gender` (M/F/U), `say`, `forms` (language → form), and `sounds` (only where the cross-language note is genuinely solid — no invented meanings).

Built by Bangees.
