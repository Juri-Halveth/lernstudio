import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomBytes, sign, verify } from "node:crypto";
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, readSync, realpathSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { COURSE_ID, COURSE_STAGES, COURSE_VERSION } from "../gratis-lernen/catalog/course.mjs";
import { acceptedAnswers, examItems } from "./kurspruefung-aufgaben.mjs";

const ROOT = realpathSync(fileURLToPath(new URL("../", import.meta.url)));
const DB_NAME = "kurspruefer.sqlite";
const INPUT_LIMIT = 256 * 1024;
const SCHEMA = "halveth.exam.";
const noncePattern = /^[0-9a-f]{48}$/;
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const source = name => readFileSync(new URL(name, import.meta.url), "utf8").replace(/\r\n/g, "\n");

function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value !== null && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}

function hasKeys(object, keys) {
  return Boolean(object && typeof object === "object" && !Array.isArray(object) &&
    Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key)));
}

const courseRevision = sha(source("../gratis-lernen/catalog/course.mjs"));
const assessmentPolicy = sha(canonical([
  source("./kurspruefung-aufgaben.mjs"), source("./kurspruefer.mjs"),
]));
const course = { courseId: COURSE_ID, courseVersion: COURSE_VERSION, courseRevision, assessmentPolicy };

function accountId(account) {
  requireThat(typeof account === "string" && (/^enrol:[0-9a-f]{32}$/.test(account) ||
    (/^0x[0-9a-f]{40}$/.test(account) && !/^0x0{40}$/.test(account))),
  "Konto: enrol: gefolgt von 32 kleinen Hexzeichen oder eine kleingeschriebene 0x-Adresse angeben.");
  return account;
}

function outsideCampus(path) {
  const rel = relative(ROOT, path);
  requireThat(isAbsolute(rel) || rel === ".." || rel.startsWith(".." + sep),
    "Prüferdaten gehören in ein privates Verzeichnis außerhalb des Campus.");
}

function publicKey(pem) {
  requireThat(typeof pem === "string" && pem.trimStart().startsWith("-----BEGIN PUBLIC KEY-----"), "Öffentlichen Ed25519-Prüfschlüssel angeben.");
  const key = createPublicKey(pem);
  requireThat(key.asymmetricKeyType === "ed25519", "Ausstellerschlüssel muss Ed25519 verwenden.");
  return key;
}

function keyId(key) {
  return "ed25519:" + sha(key.export({ type: "spki", format: "der" }));
}

export function initIssuer(directory) {
  const path = resolve(directory);
  outsideCampus(join(realpathSync(dirname(path)), basename(path)));
  // mkdir without recursive mode reserves one new issuer directory exclusively.
  mkdirSync(path, { mode: 0o700 });
  const file = join(realpathSync(path), DB_NAME);
  closeSync(openSync(file, "wx", 0o600));
  const db = new DatabaseSync(file);
  try {
    const keys = generateKeyPairSync("ed25519");
    const publicPem = keys.publicKey.export({ type: "spki", format: "pem" });
    const privatePem = keys.privateKey.export({ type: "pkcs8", format: "pem" });
    db.exec(`BEGIN IMMEDIATE;
      CREATE TABLE issuer (slot INTEGER PRIMARY KEY CHECK (slot=1), privatePem TEXT NOT NULL, publicPem TEXT NOT NULL);
      CREATE TABLE tasks (nonce TEXT PRIMARY KEY, account TEXT NOT NULL, revision TEXT NOT NULL, policy TEXT NOT NULL,
        step INTEGER NOT NULL, challenge TEXT NOT NULL, receipt TEXT, UNIQUE(account, revision, policy, step));`);
    db.prepare("INSERT INTO issuer VALUES(1,?,?)").run(privatePem, publicPem);
    db.exec("COMMIT");
    return { issuer: keyId(keys.publicKey), publicPem };
  } finally { db.close(); }
}

function withIssuer(directory, callback, write = false) {
  const file = realpathSync(join(directory, DB_NAME));
  outsideCampus(file);
  const db = new DatabaseSync(file, { readOnly: !write });
  try {
    db.exec("PRAGMA busy_timeout=5000");
    if (write) db.exec("BEGIN IMMEDIATE");
    const result = callback(db);
    if (write) db.exec("COMMIT");
    return result;
  } finally {
    // Closing also rolls back any transaction interrupted by a validation error.
    db.close();
  }
}

function rowsFor(db, account) {
  return db.prepare("SELECT step, challenge, receipt FROM tasks WHERE account=? AND revision=? AND policy=? ORDER BY step")
    .all(account, courseRevision, assessmentPolicy);
}

function buildTask(account, step, previousReceipt, nonce) {
  const stageId = COURSE_STAGES[step - 1]?.id;
  requireThat(stageId, "Alle Pflichtstufen dieser Fassung haben bereits eine Quittung.");
  const questions = examItems(stageId, nonce).map(({ id, prompt }) => ({ id, prompt }));
  return { schema: SCHEMA + "challenge.v1", ...course, account, step, stageId, previousReceipt, nonce, questions };
}

export function nextChallenge(directory, account) {
  accountId(account);
  return withIssuer(directory, db => {
    const rows = rowsFor(db, account);
    const last = rows.at(-1);
    if (last && last.receipt === null) return JSON.parse(last.challenge);
    const previous = last ? sha(last.receipt) : null;
    const task = buildTask(account, rows.length + 1, previous, randomBytes(24).toString("hex"));
    db.prepare("INSERT INTO tasks (nonce,account,revision,policy,step,challenge) VALUES(?,?,?,?,?,?)")
      .run(task.nonce, account, courseRevision, assessmentPolicy, task.step, canonical(task));
    return task;
  }, true);
}

export function gradeSubmission(directory, submission) {
  requireThat(hasKeys(submission, ["schema", "challenge", "answers"]) && submission.schema === SCHEMA + "submission.v1",
    "Eine ausgefüllte Prüfantwort der gebundenen Aufgabe ist erforderlich.");
  const task = submission.challenge;
  requireThat(task && typeof task.nonce === "string" && noncePattern.test(task.nonce), "Ungültige Aufgabenkennung.");
  return withIssuer(directory, db => {
    const stored = db.prepare("SELECT challenge,receipt FROM tasks WHERE nonce=?").get(task.nonce);
    requireThat(stored && stored.challenge === canonical(task), "Auftrag unbekannt oder nach Ausstellung verändert.");
    requireThat(task.courseRevision === courseRevision && task.assessmentPolicy === assessmentPolicy, "Dieser Auftrag gehört zu einer anderen Kurs- oder Prüferfassung.");
    requireThat(acceptedAnswers(examItems(task.stageId, task.nonce), submission.answers), "Aufgaben noch offen. Antworten für diese Stufe erneut prüfen.");
    if (stored.receipt) return JSON.parse(stored.receipt);
    const rows = rowsFor(db, task.account);
    const previous = rows.at(-2);
    requireThat(rows.length === task.step && rows.at(-1).receipt === null &&
      task.previousReceipt === (previous?.receipt ? sha(previous.receipt) : null), "Vorgänger oder Stufenfolge weicht vom Prüferstand ab.");
    const keys = db.prepare("SELECT privatePem,publicPem FROM issuer WHERE slot=1").get();
    const payload = {
      schema: SCHEMA + "receipt.v1", ...course, account: task.account, step: task.step,
      stageId: task.stageId, previousReceipt: task.previousReceipt, nonce: task.nonce,
      challengeDigest: sha(stored.challenge), result: "ACCEPTED", issuer: keyId(publicKey(keys.publicPem)),
    };
    const signature = sign(null, Buffer.from(canonical(payload)), createPrivateKey(keys.privatePem)).toString("base64");
    const receipt = { payload, signature };
    db.prepare("UPDATE tasks SET receipt=? WHERE nonce=?").run(canonical(receipt), task.nonce);
    return receipt;
  }, true);
}

export function receiptChain(directory, account) {
  accountId(account);
  return withIssuer(directory, db => ({
    schema: SCHEMA + "chain.v1",
    receipts: rowsFor(db, account).filter(row => row.receipt !== null).map(row => JSON.parse(row.receipt)),
  }));
}

export function verifyChain(bundle, trustedPublicPem, expectedAccount) {
  accountId(expectedAccount);
  const key = publicKey(trustedPublicPem);
  requireThat(hasKeys(bundle, ["schema", "receipts"]) && bundle.schema === SCHEMA + "chain.v1" &&
    Array.isArray(bundle.receipts) && bundle.receipts.length > 0 && bundle.receipts.length <= COURSE_STAGES.length,
  "Eine Kette aus einer bis zwölf Ausstellerquittungen ist erforderlich.");
  let previous = null;
  const seen = new Set();
  for (const [index, receipt] of bundle.receipts.entries()) {
    requireThat(hasKeys(receipt, ["payload", "signature"]), "Ungültige Quittung.");
    const p = receipt.payload;
    requireThat(hasKeys(p, ["schema", ...Object.keys(course), "account", "step", "stageId", "previousReceipt", "nonce", "challengeDigest", "result", "issuer"]) &&
      p.schema === SCHEMA + "receipt.v1" && Object.entries(course).every(([name, value]) => p[name] === value) &&
      p.account === expectedAccount && p.issuer === keyId(key) && p.result === "ACCEPTED", "Konto, Kurs, Prüferfassung oder Aussteller stimmen nicht.");
    requireThat(p.step === index + 1 && p.stageId === COURSE_STAGES[index].id && p.previousReceipt === previous &&
      typeof p.nonce === "string" && noncePattern.test(p.nonce) && !seen.has(p.nonce), "Stufenfolge oder Aufgabenkennung ungültig.");
    const expectedTask = buildTask(expectedAccount, index + 1, previous, p.nonce);
    requireThat(p.challengeDigest === sha(canonical(expectedTask)), "Aufgabenvariante stimmt nicht.");
    requireThat(typeof receipt.signature === "string" && /^[A-Za-z0-9+/]{86}==$/.test(receipt.signature), "Ungültiges Signaturformat.");
    const signature = Buffer.from(receipt.signature, "base64");
    requireThat(signature.toString("base64") === receipt.signature && verify(null, Buffer.from(canonical(p)), key, signature), "Signaturprüfung fehlgeschlagen.");
    seen.add(p.nonce);
    previous = sha(canonical(receipt));
  }
  return { schema: SCHEMA + "verification.v1", ...course, account: expectedAccount, issuer: keyId(key),
    accepted: bundle.receipts.length, required: COURSE_STAGES.length, lastReceipt: previous,
    result: bundle.receipts.length === COURSE_STAGES.length ? "COURSE_ASSESSMENTS_ACCEPTED" : "PARTIAL" };
}

// Bound the read before allocating or decoding. A BOM supports common Windows text editors.
function readInput(file) {
  const fd = openSync(file, "r");
  try {
    const stat = fstatSync(fd);
    requireThat(stat.isFile() && stat.size <= INPUT_LIMIT, "Eingabe muss eine reguläre Datei mit höchstens 256 KiB sein.");
    const data = Buffer.alloc(stat.size + 1);
    let used = 0;
    while (used < data.length) {
      const count = readSync(fd, data, used, data.length-used, null);
      if (!count) break;
      used += count;
    }
    requireThat(used === stat.size, "Während des Lesens geänderte Datei.");
    return new TextDecoder("utf-8", { fatal: true }).decode(data.subarray(0, used));
  } finally { closeSync(fd); }
}

function output(value, filename) {
  const data = typeof value === "string" ? value : JSON.stringify(JSON.parse(canonical(value)), null, 2) + "\n";
  if (!filename) return process.stdout.write(data);
  if (existsSync(filename) && readInput(filename) === data) return;
  writeFileSync(filename, data, { encoding: "utf8", mode: 0o600, flag: "wx" });
}

const help = `HALVETH · Offline-Kursprüfung (Node 24)
  init      NEUES_PRIVATVERZEICHNIS [ÖFFENTLICHER_SCHLÜSSEL.pem]
  public    PRIVATVERZEICHNIS [ÖFFENTLICHER_SCHLÜSSEL.pem]
  challenge PRIVATVERZEICHNIS KONTO [AUFTRAG.json]
  answer    AUFTRAG.json [ANTWORTVORLAGE.json]
  grade     PRIVATVERZEICHNIS ANTWORT.json [QUITTUNG.json]
  chain     PRIVATVERZEICHNIS KONTO [KETTE.json]
  verify    BEKANNTER_SCHLÜSSEL.pem KONTO KETTE.json [PRÜFBERICHT.json]

Ohne Ausgabedatei erscheint das Ergebnis auf stdout. Die Lernperson füllt in
der Antwortvorlage nur answers aus. Private Prüferdaten bleiben beim Aussteller.
KONTO ist eine von der Prüfstelle festgelegte enrol:-Kennung (32 Hexzeichen)
oder eine kleingeschriebene EVM-Adresse. Erneute Abgabe ist möglich.
`;

function cli(args) {
  const [command, ...argv] = args;
  if (!command || command === "--help" || command === "help") return process.stdout.write(help);
  const required = { init: 1, public: 1, challenge: 2, answer: 1, grade: 2, chain: 2, verify: 3 };
  requireThat(Object.hasOwn(required, command) && argv.length >= required[command] && argv.length <= required[command]+1, help);
  const [first, second, third] = argv;
  const target = argv[required[command]];
  let result;
  switch (command) {
    case "init": result = initIssuer(first).publicPem; break;
    case "public": result = withIssuer(first, db => db.prepare("SELECT publicPem FROM issuer WHERE slot=1").get().publicPem); break;
    case "challenge": result = nextChallenge(first, second); break;
    case "answer": {
      const task = JSON.parse(readInput(first));
      requireThat(task?.schema === SCHEMA + "challenge.v1" && typeof task.nonce === "string" && noncePattern.test(task.nonce) &&
        Array.isArray(task.questions) && task.questions.length >= 1 && task.questions.length <= 8 &&
        task.questions.every(item => /^[A-Za-z][A-Za-z0-9]{0,31}$/.test(item?.id)), "Ungültiger Prüfauftrag.");
      result = { schema: SCHEMA + "submission.v1", challenge: task, answers: Object.fromEntries(task.questions.map(q => [q.id, ""])) };
      break;
    }
    case "grade": result = gradeSubmission(first, JSON.parse(readInput(second))); break;
    case "chain": result = receiptChain(first, second); break;
    case "verify": result = verifyChain(JSON.parse(readInput(third)), readInput(first), second); break;
  }
  output(result, target);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { cli(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
