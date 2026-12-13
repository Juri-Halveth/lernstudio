import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {lessons, sources, archive, inventory, researchLessons, replacementFor} from './index.mjs';

const langs = ['de','en','ar','ru'];
function checkText(t) {
  for (const l of langs) {
    assert.ok(typeof t[l]==='string' && t[l].trim(), l+' missing');
    assert.doesNotMatch(t[l],/undefined|\{\w+\}/);
  }
}
test('all tasks are distinct, fully localised, and have one answer',()=>{
  const ids=new Set(), sourceIds=new Set(sources.map(s=>s.id));
  assert.equal(sourceIds.size,sources.length);
  for(const s of sources) checkText(s.title);
  for (const lesson of lessons) {
    checkText(lesson.title); checkText(lesson.intro);
    for (const id of lesson.sourceIds) assert.ok(sourceIds.has(id),id);
    const prompts=Object.fromEntries(langs.map(l=>[l,new Set()]));
    const positions=new Set();
    for (const q of lesson.questions) {
      assert.ok(!ids.has(q.id));ids.add(q.id);
      checkText(q.prompt);checkText(q.explanation);
      if(lesson.workshop){
        assert.equal(lesson.questions.length,1);
        assert.equal(q.id,lesson.id+'-'+lesson.workshop);
        assert.doesNotMatch(q.id,/-\d{3}$/);
        assert.ok(Number.isInteger(q.answer));
        assert.ok(!('choices' in q));
        checkText(q.hint);checkText(lesson.task);checkText(lesson.insight);
        continue;
      }
      q.choices.forEach(checkText);
      assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length);
      for(const l of langs) {
        assert.ok(!prompts[l].has(q.prompt[l]),'Duplicate prompt '+lesson.id+' '+l);
        prompts[l].add(q.prompt[l]);
        assert.equal(new Set(q.choices.map(c=>c[l])).size,q.choices.length);
      }
      positions.add(q.correct);
    }
    if(lesson.questions.length>1) assert.ok(positions.size>1);
  }
  assert.equal(ids.size,13+33+4);
});
test('each workshop has its own goal and a separately computed transfer result',()=>{
  const workshops=lessons.filter(lesson=>lesson.workshop);
  const expected={
    area:8*(24/2-8), binary:0b10010, percent:(90-60)/60*100, interval:23-26,
    rotation:(1-28+36)%12, distance:(0b11001001^0b10101101).toString(2).replaceAll('0','').length,
    arrays:[6,4,9,13,2].filter((_,i)=>i!==1)[2], time:90/5+7, sets:12+9-2*5,
    paths:Math.min(2+8,6+2), bytes:120*100*(4-3), query:Math.ceil(Math.log2(17)),
    joker:[0,1,2,3,4,5,6,7].filter(n=>(n&3)&&(n&5)).length
  };
  assert.deepEqual(Object.fromEntries(workshops.map(w=>[w.id,w.questions[0].answer])),expected);
  assert.equal(new Set(workshops.map(w=>w.workshop)).size,13);
  for(const lang of langs){
    assert.equal(new Set(workshops.map(w=>w.task[lang])).size,13);
    assert.equal(new Set(workshops.map(w=>w.questions[0].prompt[lang])).size,13);
  }
});

test('all declared research paths and both portal experiments open a playable local exercise',()=>{
  assert.equal(researchLessons.length,inventory.researchPaths+2);
  const resolved=new Set();
  for(const source of sources.filter(s=>s.kind!=='curriculum')) {
    const lesson=researchLessons.find(l=>source.url==='#play/'+l.id);
    assert.ok(lesson,source.id);assert.ok(!resolved.has(lesson.id));resolved.add(lesson.id);
    assert.ok(lesson.sourceIds.includes(source.id));
    if(source.id.startsWith('security-')) assert.equal(source.sourceUrl,undefined);
  }
});
test('catalogue preserves all legacy identities, edition switches, and exact tool provenance',()=>{
  assert.equal(archive.length,inventory.studioLessons);
  assert.equal(new Set(archive.map(a=>a.id)).size,archive.length);
  assert.equal(archive.filter(a=>a.variant).length,inventory.sharedRevised);
  assert.equal(inventory.sharedIdentical+inventory.sharedRevised,inventory.portalLessons);
  assert.equal(inventory.onlyStudio+inventory.portalLessons,archive.length);
  for(const a of archive) {
    assert.equal(a.url,'#read/'+encodeURIComponent(a.id));
    if(a.variant) assert.equal(a.variant.url,'#read/'+encodeURIComponent(a.id)+'/portal');
    checkText(a.trackTitle);for(const l of langs) assert.ok(a.title[l]?.trim(), a.id+' '+l);
  }
  const kernel=readFileSync(new URL('./exact-percent.mjs',import.meta.url),'utf8').replace(/\r\n/g,'\n');
  assert.equal(createHash('sha256').update(kernel).digest('hex'),inventory.exactPercentSha256LF);
  for(const [name,sha] of Object.entries(inventory.endeckSha256LF)) {
    const bytes=readFileSync(new URL('./endeck/'+name,import.meta.url),'utf8').replace(/\r\n/g,'\n');
    assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
  }
  assert.ok(readFileSync(new URL('./LICENSE-APACHE-2.0.txt',import.meta.url),'utf8').includes('Apache License'));
});
test('adaptations are local, source-independent, and have distinct identities from aliases',()=>{
  const adapted=archive.filter(a=>a.replacement);
  assert.equal(adapted.length,82);
  assert.equal(new Set(adapted.map(a=>a.replacement)).size,15);
  for(const a of adapted) {
    const r=replacementFor(a.id);
    assert.equal(r.canonicalId,a.replacement);assert.equal(r.questions.length,1);
    checkText(r.intro);checkText(r.title);checkText(r.questions[0].prompt);
    checkText(r.questions[0].explanation);r.questions[0].choices.forEach(checkText);
    assert.equal(r.sourceIds.length,0);
    assert.ok(a.url.startsWith('#read/'));
  }
  for(const unaffected of ['sec-0-3','sec-0-5','sec-3-6','sec-8-4','html-0-magie']) assert.equal(replacementFor(unaffected),null);
});
