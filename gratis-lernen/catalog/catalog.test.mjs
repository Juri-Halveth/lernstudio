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
test('all generated tasks are distinct, fully localised, and have one answer',()=>{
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
      checkText(q.prompt);checkText(q.explanation);q.choices.forEach(checkText);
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
  assert.equal(ids.size,1248+33+4);
});
test('a separate oracle solves every task, including endpoints, carries and shortest paths',()=>{
  // Exhaust both values for each A and B family as all-on or not-all-on and
  // weight each class by its multiplicity. For the smallest cases also
  // enumerate all concrete Boolean assignments.
  function joker(m,n) {
    let total=0;
    for(const aOn of [0,1]) for(const bOn of [0,1]) for(const t of [0,1]) {
      if(!(t||aOn||bOn)) continue;
      total+=(aOn?1:2**m-1)*(bOn?1:2**n-1);
    }
    if(m+n<=9) {
      let brute=0;
      for(let bits=0;bits<2**(m+n+1);bits++) {
        let ok=true;
        for(let i=0;i<m;i++) for(let j=0;j<n;j++)
          if(!((bits>>i&1)||(bits>>(m+j)&1)||(bits>>(m+n)&1))) ok=false;
        brute+=Number(ok);
      }
      assert.equal(total,brute);
    }
    return total;
  }
  for(const lesson of lessons.filter(l=>l.topic!=='research')) for(const q of lesson.questions) {
    const p=q.params;let expected;
    switch(lesson.id) {
      case 'binary': expected=parseInt(p.bits,2);break;
      case 'percent': expected=p.base*p.rate/100;break;
      case 'area': expected=Array.from({length:p.h},()=>p.w).reduce((a,b)=>a+b);break;
      case 'interval': {
        const [a,b]=JSON.parse(p.early), [c,d]=JSON.parse(p.late), signs=new Set();
        for(let x=a;x<=b;x++) for(let y=c;y<=d;y++) signs.add(y>x);
        expected=signs.size===2?'Possible, undecided':signs.has(true)?'Forced':'Impossible';
        break;
      }
      case 'rotation': {
        expected=p.start;
        for(let i=0;i<p.steps;i++) expected=expected+1===p.m?0:expected+1;
        break;
      }
      case 'distance': expected=[...p.left].filter((c,i)=>c!==p.right[i]).length;break;
      case 'arrays': expected=JSON.parse(p.items)[p.position];break;
      case 'time': {
        expected=0;
        while(expected*p.speed<p.distance) expected++;
        assert.equal(expected*p.speed,p.distance);
        break;
      }
      case 'sets': {
        const a=Array.from({length:p.a},(_,i)=>i);
        const b=Array.from({length:p.b},(_,i)=>i+p.a-p.overlap);
        expected=new Set([...a,...b]).size;break;
      }
      case 'paths': expected=[p.a+p.b,p.c+p.d].sort((a,b)=>a-b)[0];break;
      case 'bytes': expected=Buffer.alloc(p.w*p.h*(p.format==='RGB8'?3:4)).byteLength;break;
      case 'query': {
        expected=0;
        for(let size=p.count;size>1;size=Math.ceil(size/2)) expected++;
        break;
      }
      case 'joker': expected=joker(p.m,p.n);break;
      default: assert.fail('Missing answer oracle '+lesson.id);
    }
    assert.equal(q.choices[q.correct].en,String(expected),q.id);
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
