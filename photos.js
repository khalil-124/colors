/* =====================================================================
   أكاديمية علم ألوان الشعر — الصور الفوتوغرافية ومصادرها
   map: وصف الصورة في الدروس ← ملف حقيقي. ما ليس هنا يُلوَّن على صورة حقيقية (photo-base.js) أو يُرسم.
   credits: المصوّر والرخصة. عدّلنا ملفات images بالقصّ والتصغير فقط، وفتّحنا إضاءة healthy.
   ===================================================================== */
(function () {
  "use strict";
  const U = (by, id) => ({ by: "@" + by, license: "Unsplash", url: "https://unsplash.com/photos/" + id });
  const credits = {
    "base-head": U("mattmoloney", "0GJ3M7jRCgw"),
    "base-strand": U("brice_cooper18", "J4R9LYfWJyI"),
    highlights: U("jessiedeexx", "W6cwaL7PMSw"),
    balayage: U("crystalclark252", "z50YODyJU4c"),
    ombre: U("acareimon", "netaAK35IUc"),
    rootmelt: U("newyork_creator", "CIrRI0ujiRo"),
    rootshadow: U("newyork_creator", "KBoUUqE97r8"),
    platinum: U("sharonmccutcheon", "ORCPTrkkezw"),
    moneypiece: U("erikagraziele", "t0Sm11M-JtA"),
    healthy: U("badun", "u_UoMaxX7RE"),
    dry: U("veloradio", "WBQk7aA5HAs"),
    flyaway: U("taylor_smith", "zz-UAKRabJs"),
    "grey-close": U("titouhwayne", "qtWGHpvdBLg"),
    "grey-wiry": U("renyj", "5L29ZIb5Scw"),
    "grey-full": U("ivan_aviles", "ut_5cMzh_rA"),
    "balayage-long": U("element5digital", "WCPg9ROZbM0"),
    "warm-brown": U("paul_siewert", "dnpa8k6TGRE"),
    copper: U("roscoadrian", "KGw1AOyBTQM"),
    vivid: U("jessiedeexx", "TETR8YLSqt4"),
    "foil-full": U("newyork_creator", "B1B-53ZBgng"),
    "foil-brush": U("ionelaaaaa", "lps3FolQ6Ro"),
    "foil-section": U("ionelaaaaa", "VJ1GXgakFOs"),
    "foil-3": U("ionelaaaaa", "qMjrFNDdjpw"),
    "foil-4": U("ionelaaaaa", "koWiggH8fmE"),
    apply: U("primipil", "PaEFID0r2yo"),
    bowls: U("jibarox", "VlGUKoJE3nE"),
    ring: U("courtsue", "I-RBO6p7Czw"),
    rinse: U("lindsayrc81", "Md_DhaFsnCQ"),
    "sem-hair-wool": { by: "CSIRO", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:CSIRO_ScienceImage_8115_Human_hair_and_Merino_wool_fibre.jpg" },
    "sem-cut": { by: "Wikimedia Commons: Hair SEM", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Hair_SEM.tif" },
    "sem-surface": { by: "Wikimedia Commons: Hair SEM2", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Hair_SEM2.tif" }
  };
  // أوصاف قديمة في الدروس والبطاقات تُعرض الآن بصورة حقيقية
  const map = {
    "head:hero": "highlights", "head:highlights": "highlights", "head:balayage": "balayage", "head:ombre": "ombre",
    "head:rootmelt": "rootmelt", "head:rootshadow": "rootshadow",
    "head:moneypiece": "moneypiece", "head:global": "platinum", "lock:healthy": "healthy", "lock:porous": "dry", "sem:healthy": "sem-hair-wool"
  };
  Object.keys(credits).forEach((k) => { if (!k.startsWith("base-")) map["photo:" + k] = k; });
  window.PHOTOS = { credits, map, src: (spec) => (map[spec] ? "images/" + map[spec] + ".jpg" : "") };
})();
