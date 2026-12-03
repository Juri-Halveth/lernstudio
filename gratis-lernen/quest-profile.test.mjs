import test from 'node:test';
import assert from 'node:assert/strict';
import { createProfile } from './profile.mjs';

function localProfile(storage = memoryStorage()) {
  return createProfile({ storage, events:new EventTarget(), crypto:globalThis.crypto });
}

function memoryStorage() {
  const data = new Map();
  return {
    get length() { return data.size; },
    key(i) { return [...data.keys()][i] ?? null; },
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { data.set(key, value); }
  };
}

test('landing persists separately from a solved task, even before the first answer', () => {
  const storage = memoryStorage();
  const first = localProfile(storage);
  first.markArrival('computer','computer-power');
  first.markArrival('computer','computer-power');
  assert.deepEqual(first.questProgress('computer').answers,[]);
  assert.equal(first.hasArrived('computer','computer-find'),false);
  assert.throws(() => first.markArrival('computer','bash-desk'));
  assert.equal(localProfile(storage).hasArrived('computer','computer-power'),true);
  const restored = localProfile();
  restored.importProgress(first.exportProgress());
  assert.equal(restored.hasArrived('computer','computer-power'),true);
  assert.deepEqual(restored.questProgress('computer').answers,[]);
});

const start = ['charger','power'];
const move = ['note','folder'];
const record = (stepId, answer, lang) => ({stepId,answer,lang});

test('only the next correct answer advances each quest, across languages and tabs', () => {
  const storage = memoryStorage();
  const first = localProfile(storage);
  const second = localProfile(storage);
  assert.equal(first.recordQuestStep('computer','computer-move',move,'de'),false);
  assert.equal(first.recordQuestStep('computer','computer-boot',[...start].reverse(),'de'),false);
  assert.deepEqual(first.questProgress('computer').answers,[]);
  assert.equal(first.recordQuestStep('computer','computer-boot',start,'ru'),true);
  assert.equal(second.recordQuestStep('computer','computer-boot',start,'ru'),false);
  assert.equal(second.recordQuestStep('computer','computer-move',move,'ar'),true);
  assert.equal(first.recordQuestStep('bash','bash-location','pwd','en'),true);
  const expected = [record('computer-boot',start,'ru'),record('computer-move',move,'ar')];
  assert.deepEqual(first.questProgress('computer').answers,expected);
  assert.deepEqual(second.questProgress('bash').answers,[record('bash-location','pwd','en')]);
  const reopened = localProfile(storage);
  assert.deepEqual(reopened.questProgress('computer').answers,expected);
  assert.deepEqual(reopened.questProgress('fusion').answers,[]);
});

test('profile backup restores checked work, original language and other profile marks on another device', () => {
  const source = localProfile();
  source.complete('other-lesson');
  source.recordQuestStep('fusion','fusion-label',['a','c','b'],'ar');
  source.recordQuestStep('fusion','fusion-share',{A:2,B:2,C:2},'en');
  const backup = JSON.parse(source.exportProgress());
  const destination = localProfile();
  // Storage iteration order can differ between browsers. Step IDs bind the sequence.
  backup.notebook.records.reverse();
  destination.importProgress(JSON.stringify(backup));
  assert.deepEqual(destination.questProgress('fusion'),source.questProgress('fusion'));
  assert.deepEqual(destination.snapshot().completed,['other-lesson']);
  assert.equal(destination.snapshot().identity.id,source.snapshot().identity.id);
  assert.equal(destination.recordQuestStep('fusion','fusion-control',{water:10,light:8},'de'),true);
  destination.importProgress(JSON.stringify(backup));
  assert.equal(destination.questProgress('fusion').answers.length,3);
});

test('gaps, wrong answers, invalid languages and wrong track membership reject the whole backup before changes', () => {
  const source = localProfile();
  source.recordQuestStep('computer','computer-boot',start,'ru');
  source.recordQuestStep('computer','computer-move',move,'ar');
  source.complete('source-mark');
  const raw = source.exportProgress();
  const destination = localProfile();
  destination.complete('preserved-mark');
  destination.recordQuestStep('bash','bash-location','pwd','en');
  const before = destination.exportProgress();
  for (const corrupt of [
    rows=>rows.splice(0,1),
    rows=>{ rows[1][1].answer = ['folder','note']; },
    rows=>{ rows[0][1].lang = 'xx'; },
    rows=>{ rows[1][0] = 'quest|v1/bash/computer-move'; },
    rows=>{ rows.push(structuredClone(rows[0])); }
  ]) {
    const packet=JSON.parse(raw);
    corrupt(packet.notebook.records);
    assert.throws(()=>destination.importProgress(JSON.stringify(packet)),{code:'INVALID_PROGRESS'});
    assert.equal(destination.exportProgress(),before);
  }
});

test('pre-quest v1 marks and a v2 notebook backup keep their historical content', () => {
  const options = { lessonRequirements:[{id:'read/einstieg-0-1', required:['einstieg-0-1']}] };
  const profile = createProfile({storage:memoryStorage(), events:new EventTarget(), ...options});
  profile.importProgress('{"schema":"gratis-lernen/progress/v1","completed":["old-lesson"]}');
  const legacyNotebook = {
    schema:'gratis-lernen/profile-backup/v2',
    identity:{id:'gl-1234567890abcdef',alias:'Archiv',avatar:'owl',color:'mint',image:null},
    completed:['einstieg-0-1'],legacy:[],
    notebook:{schema:'gratis-lernen/notebook/v1',records:[
      ['note|read/einstieg-0-1','Meine erste Notiz'],['earned|einstieg-0-1',true]
    ]}
  };
  profile.importProgress(JSON.stringify(legacyNotebook));
  assert.deepEqual(profile.snapshot().completed,['einstieg-0-1','old-lesson']);
  assert.deepEqual(profile.questProgress('computer').answers,[]);
  assert.equal(profile.recordQuestStep('computer','computer-boot',start,'de'),true);
  const updated=JSON.parse(profile.exportProgress());
  const preserved=new Map(updated.notebook.records);
  assert.equal(preserved.get('note|read/einstieg-0-1'),'Meine erste Notiz');
  assert.equal(preserved.get('earned|einstieg-0-1'),true);
  assert.deepEqual(updated.identity,legacyNotebook.identity);
});

test('a valid multiline signal file survives notebook serialization and a full round trip', () => {
  const profile = localProfile();
  for (const [id, input] of [['bash-location','pwd'], ['bash-list','ls'], ['bash-mkdir','mkdir signal'], ['bash-enter','cd signal']]) {
    assert.equal(profile.recordQuestStep('bash',id,input,'en'),true);
  }
  // Whitespace in a JSON file is preserved. Its escaped backup representation can be longer.
  const signalFile = '{' + '\n'.repeat(2080) + '"signal":"tztztz","kanal":2}';
  assert.equal(profile.recordQuestStep('bash','bash-json',signalFile,'en'),true);
  const restored = localProfile();
  restored.importProgress(profile.exportProgress());
  assert.equal(restored.questProgress('bash').answers.at(-1).answer,signalFile);
});
