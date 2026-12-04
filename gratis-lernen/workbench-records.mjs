import {passedParabolaOriginal, passedParabolaTransfer} from "./plot-desk.mjs";
import {normalizeScienceAttempt, passedBotanyAttempt, passedPassageAttempt, scienceAttemptSummary} from "./science-desk.mjs";
import {evaluatePythonExercise,recordablePythonSource} from "./python-desk.mjs";
import {library} from "./catalog/index.mjs";
import {validRustReceipt} from "./rust-desk.mjs";
import {validInventoryReceipt} from "./inventar-aufgaben.mjs";

const rustKeys = [1,2,3].map(lesson => "lab/rust-" + lesson + "-v1");
const skills = new Map([
  ["parabola-v1", {entry:"read/matheanfassen-1-2",
    keys:["plot/matheanfassen-1-2-plot-1-v1", "plot/matheanfassen-1-2-plot-1-transfer-v1"],
    passes:([original, transfer]) => passedParabolaOriginal(original.proof) && passedParabolaTransfer(transfer.proof)}],
  ["onion-v1", {entry:"lab/botany", keys:["lab/botany-v1"], passes:([attempt]) => passedBotanyAttempt(attempt)}],
  ["passage-v1", {entry:"lab/passage", keys:["lab/passage-v1"], passes:([attempt]) => passedPassageAttempt(attempt)}],
  ["rust-start-v1", {entry:"lab/rust", keys:rustKeys, passes:receipts => receipts.every((receipt,i) => receipt.lesson === i+1)}],
  ["inventar-v1", {entry:"lab/inventar", keys:["lab/inventar-v1"], passes:([receipt]) => validInventoryReceipt(receipt)}],
]);
const entrySkills = new Map([...skills].map(([id, skill]) => [skill.entry, id]));
const readings = new Set(library.map(entry => entry.id));
const plotKey = /^plot\/([\p{L}\p{M}\p{N}_-]+)-plot-([1-9]\d{0,2})(?:-transfer)?(?:-portal|-ar)?-v1$/u;
const quizKey = /^quiz\/([\p{L}\p{M}\p{N}_-]+)-(0|[1-9]\d{0,3})(?:-portal|-arabic)?-v1$/u;
const plain = value => Boolean(value && typeof value === "object" &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null));
const has = (obj, key) => Object.hasOwn(obj, key);
const boundedText = (value, limit) => typeof value === "string" && value.length <= limit &&
  !/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(value);
const shapes = ["", "up-wide", "up-narrow", "down-wide", "down-narrow"];

export function readingQuizKey(lesson, edition, block, index) {
  const suffix = edition === "standard" ? "" : "-" + edition;
  return "quiz/" + lesson + "-" + (block.quizSlot ?? index) + suffix + "-v1";
}

// Before the Python desk was inserted, slot 3 held the sum. Afterwards it
// held the string. Slots 2 (string) and 4 (sum) have always been unambiguous.
const arabicPrintAnswers = new Map([
  ["quiz/py-0-1-2-arabic-v1", 1],
  ["quiz/py-0-1-4-arabic-v1", 2]
]);
function fitsPrintQuestion(attempt, correct) {
  return attempt && (attempt.answer === null || attempt.answer === correct) &&
    attempt.wrong.every(i => i >= 0 && i < 3 && i !== correct);
}
export function readReadingAttempt(profile, key) {
  const stored = profile.getAttempt(key);
  if (!arabicPrintAnswers.has(key)) return stored;
  const correct = arabicPrintAnswers.get(key);
  const direct = fitsPrintQuestion(stored, correct) ? stored : null;
  const shared = profile.getAttempt("quiz/py-0-1-3-arabic-v1");
  if (!fitsPrintQuestion(shared, correct) || fitsPrintQuestion(shared, correct === 1 ? 2 : 1)) return direct;
  return {
    wrong:[...new Set([...(direct?.wrong ?? []), ...shared.wrong])],
    answer:direct?.answer ?? shared.answer
  };
}

function entryForAttempt(key) {
  if (typeof key !== "string" || key.length > 160) return null;
  if (key === "python/py-0-1-v1") return "read/py-0-1";
  if (rustKeys.includes(key)) return "lab/rust";
  if (["lab/botany-v1","lab/passage-v1","lab/questions-v1","lab/inventar-v1"].includes(key)) return key.slice(0, -3);
  const parsed = plotKey.exec(key) ?? quizKey.exec(key);
  return parsed && readings.has(parsed[1]) ? "read/" + parsed[1] : null;
}

function validParameters(values) {
  return plain(values) && Object.keys(values).length <= 16 &&
    Object.entries(values).every(([name, value]) => /^[a-zA-Z][a-zA-Z0-9_]{0,15}$/.test(name) &&
      !["constructor","prototype"].includes(name) && Number.isFinite(value) && Math.abs(value) <= 1e9);
}
function validPlot(value, proof = false) {
  const fields = proof ? ["values","answer","shape"] : ["values","zoom","pan","answer","shape","formula","proof","prediction","predictionTested"];
  return plain(value) && Object.keys(value).every(key => fields.includes(key)) && validParameters(value.values) &&
    (proof || (Number.isInteger(value.zoom) && value.zoom >= -4 && value.zoom <= 4)) &&
    (!has(value, "pan") || (plain(value.pan) && Object.keys(value.pan).sort().join() === "x,y" &&
      [value.pan.x,value.pan.y].every(n => Number.isFinite(n) && Math.abs(n) <= 20))) &&
    (!has(value, "answer") || boundedText(value.answer, 24)) && (!has(value, "shape") || shapes.includes(value.shape)) &&
    (!has(value, "formula") || boundedText(value.formula, 120)) &&
    (!has(value, "prediction") || (value.prediction === "skipped" || shapes.slice(1).includes(value.prediction))) &&
    (!has(value, "predictionTested") || (value.predictionTested === true && shapes.slice(1).includes(value.prediction))) &&
    (!has(value, "proof") || validPlot(value.proof, true));
}
// Compare against the model's bounded, canonical shape. Reject changes the model would otherwise normalize.
function matchesRecord(value, canonical) {
  if (canonical === null || typeof canonical !== "object") return value === canonical;
  if (Array.isArray(canonical) ? !Array.isArray(value) : !plain(value)) return false;
  const keys = Object.keys(canonical);
  return keys.length === Object.keys(value).length &&
    (!Array.isArray(value) || value.length === canonical.length) &&
    keys.every(key => has(value, key) && matchesRecord(value[key], canonical[key]));
}
const choice = value => Number.isSafeInteger(value) && value >= 0 && value <= 127;
function validAttempt(key, value) {
  const owner = entryForAttempt(key);
  if (!owner || !plain(value)) return false;
  if (owner === "lab/rust") return value.lesson === rustKeys.indexOf(key)+1 && validRustReceipt(value);
  if (owner === "lab/inventar") return validInventoryReceipt(value);
  if (key === "python/py-0-1-v1") return Object.keys(value).sort().join() === "passed,source" &&
    recordablePythonSource(value.source) && typeof value.passed === "boolean" &&
    (!value.passed || evaluatePythonExercise(value.source).passed);
  if (key === "lab/questions-v1") return Object.keys(value).sort().join() === "cap,chosen,tested" &&
    [1,2].includes(value.cap) && Array.isArray(value.chosen) && value.chosen.length <= value.cap &&
    Object.keys(value.chosen).length === value.chosen.length && value.chosen.every(id => ["A","B","C"].includes(id)) &&
    new Set(value.chosen).size === value.chosen.length &&
    typeof value.tested === "boolean" && (!value.tested || value.chosen.length === value.cap);
  if (key.startsWith("lab/")) return matchesRecord(value, normalizeScienceAttempt(owner.slice(4), value));
  if (key.startsWith("plot/")) return validPlot(value) &&
    (key === skills.get("parabola-v1").keys[0] || (!has(value,"prediction") && !has(value,"predictionTested")));
  return Object.keys(value).sort().join() === "answer,wrong" && Array.isArray(value.wrong) && value.wrong.length <= 128 &&
    Object.keys(value.wrong).length === value.wrong.length && value.wrong.every(choice) &&
    new Set(value.wrong).size === value.wrong.length && (value.answer === null || (choice(value.answer) && !value.wrong.includes(value.answer)));
}
function validEvidence(id, evidence) {
  const skill = skills.get(id);
  return Boolean(skill && Array.isArray(evidence) && evidence.length === skill.keys.length &&
    skill.keys.every((key, index) => validAttempt(key, evidence[index])) && skill.passes(evidence));
}
export const workbenchRecords = Object.freeze({entryForAttempt, validAttempt, validEvidence,
  describeScience: (entry, value, lang) => ["lab/botany","lab/passage"].includes(entry) && value ?
    scienceAttemptSummary(entry.slice(4), value, lang) : [],
  hasLab: id => ["lab/botany","lab/passage","lab/questions","lab/rust","lab/inventar"].includes(id),
  attemptsForSkill: id => skills.get(id)?.keys.slice(), skillForEntry: entry => entrySkills.get(entry)});
