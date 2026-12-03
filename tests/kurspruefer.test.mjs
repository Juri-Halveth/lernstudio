import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import test from "node:test";
import { acceptedAnswers, examItems } from "../werkzeug/kurspruefung-aufgaben.mjs";
import { gradeSubmission, initIssuer, nextChallenge, receiptChain, verifyChain } from "../werkzeug/kurspruefer.mjs";

const cli = fileURLToPath(new URL("../werkzeug/kurspruefer.mjs", import.meta.url));
const alice = "enrol:" + "01".repeat(16);
const bob = "0x" + "02".repeat(20);

function setup(t) {
  const base = mkdtempSync(join(tmpdir(), "halveth-exam-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const directory = join(base, "private");
  return { base, directory, ...initIssuer(directory) };
}

function submission(challenge) {
  const items = examItems(challenge.stageId, challenge.nonce);
  return { schema: "halveth.exam.submission.v1", challenge,
    answers: Object.fromEntries(items.map(({ id, expected }) => [id, expected])) };
}

test("Scores the twelve worked variants in four languages, including quotient, units, errors and recovery", () => {
  // This fixture corresponds to A=6, B=1, C=1, source r-181 and an unauthorized signing key K7.
  const answers = [
    { count: "٧", output: "box-6" }, { balance: "5/2", total: "7" }, { division: "6/1", millilitres: "6500" },
    { layers: "4/2", volume: "48" }, { path: "lab 6/r-181.txt", readback: "box-6" }, { interval: "6/8", unit: "NO" },
    { condition: "NO", missing: "UNKNOWN" }, { pipe: "6", exit: "0/6" }, { copies: "7/1", provenance: "UNKNOWN" },
    { accepted: "NO", changed: "NO" }, { dependent: "D6", restore: "6/1" },
    { newCase: "7", restart: "7", rollback: "6", budget: "STOP" },
  ];
  for (const [index, response] of answers.entries()) {
    const items = examItems("stage-" + String(index + 1).padStart(2, "0"), "ab".repeat(24));
    for (const { prompt } of items) {
      assert.deepEqual(Object.keys(prompt).sort(), ["ar", "de", "en", "ru"]);
      assert.ok(Object.values(prompt).every(text => text.length > 10));
    }
    assert.ok(acceptedAnswers(items, response));
    assert.equal(acceptedAnswers(items, { ...response, [items[0].id]: "incorrect" }), false);
    assert.equal(acceptedAnswers(items, { ...response, note: "done" }), false);
  }
});

test("Empty notes, incomplete answers, foreign nonces and changed tasks cannot advance the issuer's state", t => {
  const { directory, publicPem, base } = setup(t);
  assert.throws(() => initIssuer(fileURLToPath(new URL("../werkzeug/", import.meta.url))), /außerhalb/);
  const other = join(base, "other");
  initIssuer(other);
  const task = nextChallenge(directory, alice);
  const input = submission(task);
  assert.equal(task.step, 1);
  assert.equal(task.previousReceipt, null);
  assert.deepEqual(nextChallenge(directory, alice), task);
  assert.deepEqual(Object.keys(task.questions[0]).sort(), ["id", "prompt"]);
  assert.throws(() => gradeSubmission(directory, { schema: "lernstudio.learning-packet.v1", note: "12/12" }));
  assert.throws(() => gradeSubmission(directory, { ...input, answers: {} }));
  assert.throws(() => gradeSubmission(directory, { ...input, answers: { ...input.answers, count: "999" } }));
  assert.throws(() => gradeSubmission(other, input));
  for (const changed of [{ account: bob }, { step: 12 }, { nonce: "00".repeat(24) }, { previousReceipt: "00".repeat(32) },
    { courseVersion: "2.0.0" }, { courseRevision: "other" }, { assessmentPolicy: "other" }, { questions: [] }]) {
    assert.throws(() => gradeSubmission(directory, { ...input, challenge: { ...task, ...changed } }));
  }
  assert.throws(() => verifyChain(receiptChain(directory, alice), publicPem, alice));
  assert.deepEqual(receiptChain(directory, alice).receipts, []);
  assert.equal(nextChallenge(directory, alice).nonce, task.nonce);
  assert.notEqual(nextChallenge(directory, bob).nonce, task.nonce);
});

test("Verifies a full ordered chain under an independently selected key and bound account", t => {
  const { directory, publicPem, base } = setup(t);
  const first = submission(nextChallenge(directory, alice));
  const firstReceipt = gradeSubmission(directory, first);
  assert.deepEqual(gradeSubmission(directory, first), firstReceipt);
  assert.equal(verifyChain(receiptChain(directory, alice), publicPem, alice).result, "PARTIAL");
  for (let step = 2; step <= 12; step++) {
    const task = nextChallenge(directory, alice);
    assert.equal(task.step, step);
    assert.equal(task.stageId, "stage-" + String(step).padStart(2, "0"));
    gradeSubmission(directory, submission(task));
  }
  assert.throws(() => nextChallenge(directory, alice), /bereits/);
  assert.deepEqual(gradeSubmission(directory, first), firstReceipt);
  const bundle = receiptChain(directory, alice);
  const result = verifyChain(bundle, publicPem, alice);
  assert.equal(result.result, "COURSE_ASSESSMENTS_ACCEPTED");
  assert.equal(result.accepted, 12);
  assert.throws(() => verifyChain(bundle, publicPem, bob));
  assert.throws(() => verifyChain(bundle, initIssuer(join(base, "untrusted")).publicPem, alice));
  assert.throws(() => verifyChain({ ...bundle, receipts: bundle.receipts.slice(1) }, publicPem, alice));
  assert.throws(() => verifyChain({ ...bundle, receipts: [firstReceipt, firstReceipt] }, publicPem, alice));
  for (const mutate of [
    r => { r.signature = r.signature.replace(/^./, c => c === "A" ? "B" : "A"); },
    r => { r.payload.previousReceipt = null; }, r => { r.payload.challengeDigest = "0".repeat(64); },
    r => { r.payload.assessmentPolicy = "0".repeat(64); }, r => { r.payload.courseRevision = "0".repeat(64); },
    r => { r.payload.result = "SELF_DECLARED"; },
  ]) {
    const tampered = structuredClone(bundle);
    mutate(tampered.receipts.at(-1));
    assert.throws(() => verifyChain(tampered, publicPem, alice));
  }
  const publicJson = JSON.stringify(bundle);
  for (const hidden of ["answers", "prompt", "questions", "privatePem"]) assert.ok(!publicJson.includes(hidden));
});

test("File CLI accepts a learner submission, handles competing retries and verifies with only the public key", async t => {
  const { directory, publicPem, base } = setup(t);
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { encoding: "utf8", stdio: "pipe" });
  const parallelRun = (...args) => promisify(execFile)(process.execPath, [cli, ...args], { encoding: "utf8" });
  const taskPath = join(base, "task.json"), answerPath = join(base, "answer.json"), resultPath = join(base, "receipt.json");
  const chainPath = join(base, "chain.json"), trustPath = join(base, "trusted.pem");
  run("challenge", directory, alice, taskPath);
  run("challenge", directory, alice, taskPath);
  run("answer", taskPath, answerPath);
  const answer = JSON.parse(readFileSync(answerPath));
  assert.deepEqual(answer.answers, { count: "", output: "" });
  assert.throws(() => run("grade", directory, answerPath, resultPath));
  assert.equal(existsSync(resultPath), false);
  writeFileSync(answerPath, "\uFEFF" + JSON.stringify(submission(answer.challenge)));
  const attempts = await Promise.all([parallelRun("grade", directory, answerPath), parallelRun("grade", directory, answerPath)]);
  assert.equal(attempts[0].stdout, attempts[1].stdout);
  run("grade", directory, answerPath, resultPath);
  run("grade", directory, answerPath, resultPath);
  run("public", directory, trustPath);
  assert.equal(readFileSync(trustPath, "utf8"), publicPem);
  run("chain", directory, alice, chainPath);
  const checked = JSON.parse(run("verify", trustPath, alice, chainPath));
  assert.equal(checked.accepted, 1);
  assert.equal(checked.result, "PARTIAL");
  assert.throws(() => run("verify", trustPath, bob, chainPath));
  assert.throws(() => run("init", directory), /exist|vorhanden/i);
});
