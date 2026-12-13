import { observationCues } from "../observation-cues.mjs";
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { COURSE_ID, COURSE_VERSION, COURSE_LANGUAGES, COURSE_STAGES, checkCourseAnswer } from './course.mjs';
import { courseText } from '../course-copy.mjs';

const repo = new URL('../../', import.meta.url);

test('the version used by progress and receipts identifies a fixed curriculum', () => {
  // Retain earlier entries when adding a revised edition.
  const editions = {
    '1.0.0': '0d99be1fe12902c7f30b649c91a3f9c9aed58270ee9a928498576198aff90e79'
  };
  const definition = [COURSE_ID, COURSE_VERSION, COURSE_LANGUAGES, COURSE_STAGES];
  const digest = createHash('sha256').update(JSON.stringify(definition), 'utf8').digest('hex');
  assert.equal(digest, editions[COURSE_VERSION], 'Use a new course version when revising the curriculum.');
});

test('all mandatory stages have stable ordered lessons and four complete language versions', () => {
  assert.deepEqual(COURSE_LANGUAGES, ['de', 'en', 'ar', 'ru']);
  assert.equal(COURSE_STAGES.length, 12);
  for (const [index, stage] of COURSE_STAGES.entries()) {
    const id = 'stage-' + String(index + 1).padStart(2, '0');
    assert.equal(stage.id, id);
    assert.deepEqual(stage.lessons.map(item => item.id), [id + '-a', id + '-b']);
    for (const {id: displayId} of [stage, ...stage.lessons]) {
      const names = COURSE_LANGUAGES.map(lang => courseText(displayId, lang));
      assert.equal(new Set(names).size, COURSE_LANGUAGES.length, displayId);
      assert.ok(names.every(name => name.trim()), displayId);
    }
    for (const item of stage.lessons) {
      const fields = [stage.title, item.title, item.situation, item.prediction, item.explanation,
        item.connection, item.transfer.prompt, item.transfer.hint];
      for (const field of fields) {
        assert.deepEqual(Object.keys(field).sort(), [...COURSE_LANGUAGES].sort(), item.id);
        for (const lang of COURSE_LANGUAGES) assert.ok(field[lang].trim(), item.id + '/' + lang);
        assert.match(field.ar, /\p{Script=Arabic}/u, item.id);
        assert.match(field.ru, /\p{Script=Cyrillic}/u, item.id);
      }
      assert.ok(['bash', 'model'].includes(item.operationKind), item.id);
      assert.ok(item.operation.trim() && item.output.trim(), item.id);
    }
  }
});

test('every stage cites content present in the checkout, down to its section or lesson', () => {
  for (const { id, sourceRefs } of COURSE_STAGES) {
    assert.ok(sourceRefs.length, id);
    for (const { path, anchor } of sourceRefs) {
      const contents = readFileSync(new URL(path, repo), 'utf8');
      if (path.startsWith('gratis-lernen/reading/')) {
        assert.ok(Object.hasOwn(JSON.parse(contents).entries, anchor), path + ' / ' + anchor);
      } else {
        assert.ok(contents.includes(anchor), path + ' / ' + anchor);
      }
    }
  }
});

test('transfer answers follow the stated cases and reject changed values', () => {
  const answers = [
    ["printf 'OK\\n'", '4 B'], ['6', '3 5 8'], ['3 2', '3500 mL'], ['8 3 24', '1250'],
    ['lab/Tisch B/r.txt', '05 red'], ['14 18', 'E 7'], ['NO UNKNOWN YES', 'NO C'], ['2', '9 BAD'],
    ['4 2', 'YES UNKNOWN'], ['INVALID VALID', 'VALID UNKNOWN DENY'], ['S YES NO', 'v4 v3'],
    ['24 1 FAIL', 'YES NO UNKNOWN UNKNOWN YES v7']
  ];
  for (const [index, stage] of COURSE_STAGES.entries()) {
    for (const [subindex, item] of stage.lessons.entries()) {
      assert.ok(checkCourseAnswer(item.id, answers[index][subindex]), item.id);
      for (const wrong of ['', null, {}, answers[index][subindex] + 'X']) {
        assert.equal(checkCourseAnswer(item.id, wrong), false, item.id);
      }
    }
  }
  assert.ok(checkCourseAnswer('stage-02-b', '٣  ٥  ٨'));
  assert.ok(checkCourseAnswer('stage-02-b', '۳ ۵ ۸'));
  assert.equal(checkCourseAnswer('stage-05-b', '5 red'), false);
  assert.equal(checkCourseAnswer('stage-05-b', '05  red'), false);
  assert.equal(checkCourseAnswer('stage-01-a', "printf 'ok\\n'"), false);
  assert.equal(checkCourseAnswer('stage-99-a', 'anything'), false);
});

test("Observation and transfer explain their own quantities in every language",()=>{
  for (const lang of ["de","en","ar","ru"]) {
    for(const step of COURSE_STAGES.flatMap(stage=>stage.lessons)) {
      const {solution,insight}=observationCues(step.id,lang);
      assert.ok(solution.trim() && solution!==insight);
    }
    const division=observationCues("stage-03-a",lang);
    const layers=observationCues("stage-04-b",lang);
    assert.ok(division.solution.includes("4 × 3 + 2 = 14"));
    assert.ok(layers.solution.includes("5000 ÷ 4 = 1250 µm"));
    assert.doesNotMatch(layers.solution,/1[.,]5\s*mm/);
    assert.equal(checkCourseAnswer("stage-03-a",[Math.floor(14/4),14%4].join(" ")),true);
    assert.equal(checkCourseAnswer("stage-04-b",String(5*1000/(2**2))),true);
    assert.equal(checkCourseAnswer("stage-04-b","1500"),false);
  }
});
