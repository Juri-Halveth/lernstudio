"use strict";
const path=require("node:path");
const {execFileSync}=require("node:child_process");
require("./build-learning-api.cjs").generate();
execFileSync(process.execPath, ["--test", ...["arabic-archive.test.mjs","profile.test.mjs","wallet-directory.test.mjs","profile-card.test.mjs","heft.test.mjs","universe-station.test.mjs","room.test.mjs","python-desk.test.mjs","workbench-records.test.mjs",
  "campus-tools.test.mjs","plot-desk.test.mjs","science-desk.test.mjs","planet.test.mjs","rust-desk.test.mjs","catalog/catalog.test.mjs","catalog/course.test.mjs",
  "catalog/quests.test.mjs","linux-shell.test.mjs","keyboard-layout.test.mjs","quest-profile.test.mjs","quest-reader.test.mjs","reading-practice.test.mjs",
  "reading-models.test.mjs","reading-lab.test.mjs","game-experiment.test.mjs","discoveries.test.mjs","migration.test.mjs"]
  .map(file=>path.join(__dirname,"..","gratis-lernen",file))], {stdio:"inherit"});
execFileSync(process.execPath,[path.join(__dirname,"pruefe-lerninhalt.mjs")],{stdio:"inherit"});
execFileSync(process.execPath,[path.join(__dirname,"../tests/entry-routing.cjs")],{stdio:"inherit"});
execFileSync(process.execPath,["--test",path.join(__dirname,"../tests/kurspruefer.test.mjs")],{stdio:"inherit"});
execFileSync(process.execPath,["--test",path.join(__dirname,"../tests/elternmodus.test.cjs")],{stdio:"inherit"});
const checks=["test-free-site.js","test-learning-profile.js","test-account-auth.js","test-account-progress.js","test-wallet.js","test-expedition.cjs","test-learning-packets.cjs","test-learning-api.cjs","test-space-generation.cjs","test-agent-space.cjs","test-connections-ui.cjs","test-free-app.js","test-server-path.js","test-math-plots.js","test-payment-simulator.js","test-lesson-visuals.js","test-lesson-back-navigation.js","test-universal-task-help.js","../tests/hub-languages.test.cjs"];
for(const check of checks){console.log("Prüfe "+check);execFileSync(process.execPath,[path.join(__dirname,check)],{stdio:"inherit"});}
console.log("Alle "+checks.length+" aktuellen Prüfsuiten bestanden.");
