/* Name Atlas discovery helpers — pure logic, no DOM (UMD, unit-tested).
   Everything here derives only from fields already in the dataset:
   origin strings, gender, name length, forms/sounds presence.
   Counts are counts *in this atlas*, never popularity claims. */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.AtlasHelpers = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").trim();
  }

  /* "Arabic / Hebrew" -> ["Arabic","Hebrew"]; "French & English" ->
     ["French","English"]; "Akan (Ghana)" -> ["Akan"]. Parentheticals are
     place notes, not separate origins, so the family is the word before. */
  function originFamilies(origin) {
    return String(origin || "")
      .replace(/\([^)]*\)/g, " ") /* first: "(Botswana / South Africa)" holds a slash */
      .split(/[/&]/)
      .map(function (part) { return part.trim(); })
      .filter(Boolean);
  }

  /* [{family, count}] for every family in the dataset, biggest first.
     A name with two families counts once under each. */
  function familyCounts(names) {
    var counts = {};
    names.forEach(function (n) {
      var seen = {};
      originFamilies(n.origin).forEach(function (f) {
        if (seen[f]) return;
        seen[f] = true;
        counts[f] = (counts[f] || 0) + 1;
      });
    });
    return Object.keys(counts)
      .map(function (f) { return { family: f, count: counts[f] }; })
      .sort(function (a, b) { return b.count - a.count || a.family.localeCompare(b.family); });
  }

  var LENGTHS = {
    any: null,
    short: { min: 0, max: 4, label: "Short (4 letters or fewer)" },
    medium: { min: 5, max: 6, label: "Medium (5–6 letters)" },
    long: { min: 7, max: 99, label: "Long (7+ letters)" }
  };

  /* filters: {family, gender, length, letter, worldOnly, storyOnly}
     Empty/"any" values mean no constraint. */
  function filterNames(names, filters) {
    var f = filters || {};
    var len = LENGTHS[f.length] || null;
    var letter = (f.letter || "").toUpperCase();
    return names.filter(function (n) {
      if (f.family && f.family !== "any" && originFamilies(n.origin).indexOf(f.family) === -1) return false;
      if (f.gender && f.gender !== "any" && n.gender !== f.gender) return false;
      if (len && (n.name.length < len.min || n.name.length > len.max)) return false;
      if (letter && letter !== "ANY" && norm(n.name).charAt(0).toUpperCase() !== letter) return false;
      if (f.worldOnly && !(n.forms && Object.keys(n.forms).length)) return false;
      if (f.storyOnly && !n.sounds) return false;
      return true;
    });
  }

  var SORTS = ["az", "shortest", "longest", "world"];
  function sortNames(names, sort) {
    var out = names.slice();
    var forms = function (n) { return n.forms ? Object.keys(n.forms).length : 0; };
    if (sort === "shortest") out.sort(function (a, b) { return a.name.length - b.name.length || a.name.localeCompare(b.name); });
    else if (sort === "longest") out.sort(function (a, b) { return b.name.length - a.name.length || a.name.localeCompare(b.name); });
    else if (sort === "world") out.sort(function (a, b) { return forms(b) - forms(a) || a.name.localeCompare(b.name); });
    else out.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return out;
  }

  /* Favourites: ordered list of canonical names, no duplicates. */
  function toggleFavourite(favs, name) {
    var out = (favs || []).slice();
    var i = out.indexOf(name);
    if (i === -1) out.push(name); else out.splice(i, 1);
    return out;
  }

  /* Shortlist share link: ?shortlist=Ada,Ben,Cleo (names only, resolved
     against the dataset on load; unknown names are dropped, not invented). */
  function shortlistParam(favs) {
    return (favs || []).map(encodeURIComponent).join(",");
  }
  function parseShortlist(param, names) {
    if (!param) return [];
    var byNorm = {};
    names.forEach(function (n) { byNorm[norm(n.name)] = n.name; });
    var seen = {}, out = [];
    String(param).split(",").forEach(function (part) {
      var canonical = byNorm[norm(decodeURIComponent(part))];
      if (canonical && !seen[canonical]) { seen[canonical] = true; out.push(canonical); }
    });
    return out;
  }

  /* One-tap starting points. Each is just a filter set — the counts shown
     beside them come from filterNames, so they can never drift. */
  var PRESETS = [
    { id: "short", label: "Short & sweet", icon: "ruler", filters: { length: "short" } },
    { id: "yoruba", label: "Yoruba names", icon: "pin", filters: { family: "Yoruba" } },
    { id: "igbo", label: "Igbo names", icon: "pin", filters: { family: "Igbo" } },
    { id: "arabic", label: "Arabic classics", icon: "bookOpen", filters: { family: "Arabic" } },
    { id: "unisex", label: "Unisex", icon: "users", filters: { gender: "U" } },
    { id: "grand", label: "Long & grand", icon: "sparkles", filters: { length: "long" } },
    { id: "travellers", label: "World travellers", icon: "globe", filters: { worldOnly: true }, sort: "world" },
    { id: "stories", label: "With a world story", icon: "wave", filters: { storyOnly: true } }
  ];

  /* ---- Name-page depth (28 Dec): variants, linked forms, siblings ----
     All derived from dataset fields only — ALIASES keys, forms values,
     origin families, spelling and length. No invented meanings, no
     popularity, no pronunciation guessing. */

  /* Reverse ALIASES: every spelling / short form that resolves to this
     entry, display-capitalised, A–Z. Alias keys are stored normalised
     (lowercase, no accents), so the display form is a capitalised key —
     searching any of them lands on this entry. */
  function variantsFor(entry, aliases) {
    if (!entry || !aliases) return [];
    var out = [];
    Object.keys(aliases).forEach(function (key) {
      if (aliases[key] === entry.name && key !== norm(entry.name)) {
        out.push(key.charAt(0).toUpperCase() + key.slice(1));
      }
    });
    return out.sort(function (a, b) { return a.localeCompare(b); });
  }

  /* World forms that are themselves atlas entries (Yusuf → Joseph).
     A form may hold two shapes ("Hans / Johann"); each part is checked.
     Returns [{lang, form, target}] with target the canonical entry name. */
  function linkedForms(entry, names) {
    if (!entry || !entry.forms) return [];
    var byNorm = {};
    names.forEach(function (n) { byNorm[norm(n.name)] = n.name; });
    var out = [], seen = {};
    Object.keys(entry.forms).forEach(function (lang) {
      String(entry.forms[lang]).split("/").forEach(function (part) {
        var form = part.trim();
        var target = byNorm[norm(form)];
        if (target && target !== entry.name && !seen[lang + "|" + target]) {
          seen[lang + "|" + target] = true;
          out.push({ lang: lang, form: form, target: target });
        }
      });
    });
    return out;
  }

  var LENSES = [
    { id: "roots", label: "Same roots", icon: "branch" },
    { id: "starts", label: "Starts alike", icon: "type" },
    { id: "length", label: "Same length", icon: "ruler" },
    { id: "world", label: "World-linked", icon: "globe" }
  ];

  function genderWord(g) { return g === "M" ? "typically male" : g === "F" ? "typically female" : "unisex"; }

  /* Sibling suggestions under one lens: [{entry, reason}], deterministic
     (score, then A–Z), never the entry itself, dataset names only.
     - roots:  shares an origin family; more shared families first,
               then same typically, then closest length.
     - starts: same first two letters first, then same first letter.
     - length: same letter count; same typically first.
     - world:  shares a world-form shape, or one lists the other as a
               form. Often empty — that is the honest answer, the UI
               says so instead of padding with unrelated names. */
  function siblingSuggestions(entry, names, lens, limit) {
    limit = limit || 6;
    if (!entry) return [];
    var myFamilies = originFamilies(entry.origin);
    var myForms = {};
    Object.keys(entry.forms || {}).forEach(function (lang) {
      String(entry.forms[lang]).split("/").forEach(function (part) { myForms[norm(part.trim())] = part.trim(); });
    });
    var scored = [];
    names.forEach(function (n) {
      if (n.name === entry.name) return;
      var shared = originFamilies(n.origin).filter(function (f) { return myFamilies.indexOf(f) !== -1; });
      var lenDiff = Math.abs(n.name.length - entry.name.length);
      var sameGender = n.gender === entry.gender ? 0 : 1;
      if (lens === "starts") {
        var a = norm(entry.name), b = norm(n.name);
        if (b.charAt(0) !== a.charAt(0)) return;
        var two = a.length > 1 && b.slice(0, 2) === a.slice(0, 2);
        scored.push({ entry: n, score: [two ? 0 : 1, lenDiff, sameGender],
          reason: two ? "Starts \u201C" + entry.name.slice(0, 2) + "\u201D too" : "Starts with " + entry.name.charAt(0).toUpperCase() + " too" });
      } else if (lens === "length") {
        if (n.name.length !== entry.name.length) return;
        scored.push({ entry: n, score: [sameGender, shared.length ? 1 : 0],
          reason: n.name.length + " letters" + (sameGender === 0 ? ", " + genderWord(n.gender) + " too" : " too") });
      } else if (lens === "world") {
        var theirForms = {};
        Object.keys(n.forms || {}).forEach(function (lang) {
          String(n.forms[lang]).split("/").forEach(function (part) { theirForms[norm(part.trim())] = { form: part.trim(), lang: lang }; });
        });
        if (myForms[norm(n.name)]) {
          scored.push({ entry: n, score: [0], reason: "A world form of " + entry.name + ", with its own entry" });
        } else if (theirForms[norm(entry.name)]) {
          scored.push({ entry: n, score: [1], reason: "Lists " + entry.name + " as its " + theirForms[norm(entry.name)].lang + " form" });
        } else {
          var sharedForm = Object.keys(theirForms).filter(function (k) { return myForms[k]; })[0];
          if (sharedForm) scored.push({ entry: n, score: [2], reason: "Both become \u201C" + myForms[sharedForm] + "\u201D somewhere" });
        }
      } else { /* roots (default) */
        if (!shared.length) return;
        scored.push({ entry: n, score: [-shared.length, sameGender, lenDiff],
          reason: "Shares " + shared.join(" + ") + " roots" });
      }
    });
    scored.sort(function (x, y) {
      for (var i = 0; i < Math.max(x.score.length, y.score.length); i++) {
        var d = (x.score[i] || 0) - (y.score[i] || 0);
        if (d) return d;
      }
      /* Tie-break wraps alphabetically from the entry itself, so every
         name gets its own neighbourhood instead of the same A-names. */
      var xAfter = x.entry.name.localeCompare(entry.name) > 0 ? 0 : 1;
      var yAfter = y.entry.name.localeCompare(entry.name) > 0 ? 0 : 1;
      if (xAfter !== yAfter) return xAfter - yAfter;
      return x.entry.name.localeCompare(y.entry.name);
    });
    return scored.slice(0, limit).map(function (s) { return { entry: s.entry, reason: s.reason }; });
  }

  /* Alphabetical neighbours in the atlas (no wrap at either end). */
  function azNeighbours(entry, names) {
    var sorted = sortNames(names, "az");
    var i = -1;
    sorted.forEach(function (n, idx) { if (n.name === entry.name) i = idx; });
    if (i === -1) return { prev: null, next: null };
    return { prev: i > 0 ? sorted[i - 1] : null, next: i < sorted.length - 1 ? sorted[i + 1] : null };
  }

  /* Derived facts for the entry header — counts in this atlas only. */
  function nameFacts(entry, aliases) {
    return {
      letters: entry.name.length,
      families: originFamilies(entry.origin),
      worldForms: entry.forms ? Object.keys(entry.forms).length : 0,
      variants: variantsFor(entry, aliases).length
    };
  }

  return {
    norm: norm,
    variantsFor: variantsFor,
    linkedForms: linkedForms,
    LENSES: LENSES,
    siblingSuggestions: siblingSuggestions,
    azNeighbours: azNeighbours,
    nameFacts: nameFacts,
    originFamilies: originFamilies,
    familyCounts: familyCounts,
    LENGTHS: LENGTHS,
    filterNames: filterNames,
    SORTS: SORTS,
    sortNames: sortNames,
    toggleFavourite: toggleFavourite,
    shortlistParam: shortlistParam,
    parseShortlist: parseShortlist,
    PRESETS: PRESETS
  };
});
