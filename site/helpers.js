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

  return {
    norm: norm,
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
