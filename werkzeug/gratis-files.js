"use strict";
const tracks = ["atelier","einstieg","html","ideenwerkstatt","js","ki","machine","math","matheanfassen","mktg","proj","python","sec","seo","srv"];
// Only vetted educational documents, browser data, rendering modules and applicable notices.
module.exports = Object.freeze([
  "expedition.js", "gratis-lernen/arrival.mjs",
  "gratis-lernen/index.html", "gratis-lernen/atlas.css", "gratis-lernen/ui.mjs", "gratis-lernen/copy.mjs",
  "gratis-lernen/reader.mjs", "gratis-lernen/reader-flow.css", "gratis-lernen/python-desk.mjs", "gratis-lernen/python-desk.css", "gratis-lernen/arabic-archive.mjs", "gratis-lernen/practical.mjs",
  "gratis-lernen/catalog/endeck/model.mjs", "gratis-lernen/catalog/endeck/learning.mjs", "gratis-lernen/catalog/endeck/LICENSE.txt",
  "gratis-lernen/catalog/protection.mjs", "gratis-lernen/catalog/research.mjs",
  "gratis-lernen/room.mjs", "gratis-lernen/room.css", "gratis-lernen/room-scenarios.mjs",
  "gratis-lernen/classroom.mjs", "gratis-lernen/classroom.css", "gratis-lernen/heft.mjs",
  "gratis-lernen/campus-tools.mjs", "gratis-lernen/question-desk.mjs", "gratis-lernen/workbench-records.mjs",
  "gratis-lernen/plot-desk.mjs", "gratis-lernen/plot-formula.mjs", "gratis-lernen/plot-copy.mjs", "gratis-lernen/plot-desk.css",
  "gratis-lernen/science-desk.mjs", "gratis-lernen/science-desk.css",
  "gratis-lernen/offline.mjs", "gratis-lernen/offline-worker.js",
  "gratis-lernen/profile-card.mjs", "gratis-lernen/profile-data.mjs", "gratis-lernen/orrery.mjs", "gratis-lernen/profile.mjs", "gratis-lernen/wallet-directory.mjs", "gratis-lernen/catalog/index.mjs",
  "gratis-lernen/catalog/missions.mjs", "gratis-lernen/catalog/heritage.mjs",
  "gratis-lernen/catalog/exact-percent.mjs", "gratis-lernen/catalog/LICENSE-APACHE-2.0.txt",
  "gratis-lernen/vendor/wallet-verifier.mjs", "gratis-lernen/vendor/wallet-verifier-LICENSE.txt",
  "ath/index.html", "ath/app.js", "ath/style.css", "ath/technical-receipt.json",
  "ath/ATH_BASH_EXPERIMENT.sh", "ath/ATH_BASH_START.md", "ath/ATH_EINFACH_ERKLAERT.pptx",
  "ath/LEVIATH_LICENSE_MIT.txt", "ath/LICENSE.txt", "ath/SOURCES.md",
  "big-bang/index.html", "big-bang/canonical.html", "big-bang/app.js", "big-bang/big-bang.css", "big-bang/catalog.json",
  "eltern/index.html", "eltern/style.css", "eltern/lessons.js", "eltern/progress.js", "eltern/app.js", "eltern/assets/together-room.png", "favicon.ico",
  ...tracks.map(id => "gratis-lernen/reading/" + id + ".json"),
  "LICENSES.md", "LICENSE-HALVETH-PIRL-2.0.md", "LICENSE.txt", "THIRD_PARTY_NOTICES.txt"
]);
