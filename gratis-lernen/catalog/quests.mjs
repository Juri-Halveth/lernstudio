import { fusion } from './quest-fusion.mjs';
import { bash } from './quest-bash.mjs';
import { computer } from './quest-computer.mjs';

import { t } from './quest-fields.mjs';

const campaigns = new Map([computer, fusion, bash].map(track => [track.id, track]));

const journey = (chapters, title) => ({chapters, title});
const journeys = {
  computer: [
    journey(['computer-power','computer-pointer','computer-keys'], t('Den Laptop mit Maus und Tastatur bedienen','Use a laptop with a mouse and keyboard','استخدم الحاسوب المحمول بالفأرة ولوحة المفاتيح','Освоить мышь и клавиатуру ноутбука')),
    journey(['computer-find','computer-access'], t('Dateien wiederfinden und sichern','Find your files and make a backup','اعثر على ملفاتك وأنشئ نسخة احتياطية','Найти файлы и сделать резервную копию'))
  ],
  fusion: [
    journey(['fusion-table','fusion-trial'], t('Einen Pflanzenversuch vorbereiten','Set up a plant experiment','جهّز تجربة على النباتات','Подготовить опыт с растениями')),
    journey(['fusion-ruler','fusion-code','fusion-model'], t('Pflanzenwachstum messen und berechnen','Measure and calculate plant growth','قِس نمو النباتات واحسبه','Измерить и рассчитать рост растений')),
    journey(['fusion-poster','fusion-feedback'], t('Ergebnisse zeigen und Rückmeldungen auswerten','Present results and interpret feedback','اعرض النتائج وحلّل ردود الفعل','Представить результаты и разобрать отклики'))
  ],
  bash: [
    journey(['bash-desk','bash-shelf'], t('Ordner im Terminal finden und anlegen','Find and create folders in the terminal','اعثر على المجلدات وأنشئها في الطرفية','Найти и создать папки в терминале')),
    journey(['bash-data','bash-python'], t('Eine JSON-Datei schreiben und mit Python lesen','Write a JSON file and read it with Python','اكتب ملف JSON واقرأه باستخدام Python','Записать файл JSON и прочитать его в Python')),
    journey(['bash-node','bash-film'], t('Signaldaten mit JavaScript lesen und in Bash abspielen','Read signal data with JavaScript and play it in Bash','اقرأ بيانات الإشارة باستخدام JavaScript واعرض حركتها في Bash','Прочитать сигнал в JavaScript и воспроизвести его в Bash'))
  ],
  beobachtung: [
    journey(['stage-01','stage-02','stage-03'], t('Mengen zählen, verändern und verteilen','Count, change and share quantities','عُدّ الكميات وغيّرها ووزّعها','Считать, изменять и распределять количества')),
    journey(['stage-04','stage-05','stage-06'], t('Schichten berechnen und Messungen festhalten','Calculate layers and record measurements','احسب الطبقات وسجّل القياسات','Рассчитать слои и записать измерения')),
    journey(['stage-07','stage-08','stage-09'], t('Aussagen, Ausgaben und Quellen prüfen','Check claims, outputs and sources','تحقّق من الادعاءات والمخرجات والمصادر','Проверить утверждения, вывод и источники')),
    journey(['stage-10','stage-11','stage-12'], t('Einen Beitrag austauschen, korrigieren und prüfen','Exchange, correct and verify a contribution','تبادل مساهمة وصحّحها وتحقّق منها','Обменяться записью, исправить и проверить её'))
  ]
};

export function getJourneyStages(track, lang = 'de') {
  if (!Object.hasOwn(journeys, track) || !languages.has(lang)) throw new RangeError('Unknown journey');
  return journeys[track].map(({chapters,title}) => ({id:chapters[0], title:title[lang], chapters:[...chapters]}));
}

// Each chapter keeps its teaching material and answer IDs. Only the trip between rooms is grouped.
export function makeJourneySchedule(stages, chapters, tasksOf) {
  const chaptersById = new Map(chapters.map(chapter => [chapter.id, chapter]));
  return stages.flatMap((journey, stageIndex) => {
    const tasks = journey.chapters.flatMap(id => {
      const stage = chaptersById.get(id);
      return tasksOf(stage).map(step => ({stage, step}));
    });
    return tasks.map((task, withinStage) => ({...task, journey, stageIndex, withinStage, stageSize:tasks.length}));
  });
}
export const QUEST_TRACK_IDS = Object.freeze([...campaigns.keys()]);
const languages = new Set(['de','en','ar','ru']);
const stepsById = new Map([...campaigns.values()].flatMap(track =>
  track.stages.flatMap(stage => stage.steps.map(step => [step.id, step]))));

function local(value, lang) {
  return typeof value === 'string' ? value : value[lang];
}

function localizedStep(source, lang) {
  const { answer, output, ...result } = source;
  for (const key of ['title','startLabel','instruction','scene','hint','success']) result[key] = local(source[key], lang);
  if (source.chargingCue) result.chargingCue = local(source.chargingCue, lang);
  if (source.items) result.items = source.items.map(item => ({ ...item, label: local(item.label, lang) }));
  if (source.dials) result.dials = source.dials.map(dial => ({ ...dial, label: local(dial.label, lang) }));
  return { ...result, lang };
}

export function getQuestCampaign(trackId, lang = 'de') {
  if (!languages.has(lang)) throw new RangeError('Unknown quest language: ' + lang);
  const track = campaigns.get(trackId);
  if (!track) throw new RangeError('Unknown quest track: ' + trackId);
  return {
    id:track.id, title:local(track.title, lang), outcome:local(track.outcome, lang),
    stages: track.stages.map(stage => ({
      id:stage.id, title:local(stage.title, lang), brief:local(stage.brief, lang),
      lessonIds:[...stage.lessonIds], steps:stage.steps.map(step => localizedStep(step, lang))
    }))
  };
}

function signalCard(input) {
  try {
    const data = JSON.parse(input);
    return data !== null && typeof data === 'object' && !Array.isArray(data) &&
      Object.keys(data).length === 2 && data.signal === 'tztztz' && data.kanal === 2;
  } catch {
    return false;
  }
}

function matches(source, input) {
  const expected = source.answer;
  switch (source.kind) {
    case 'objects':
      return Array.isArray(input) && input.length === expected.length &&
        expected.every(id => input.includes(id));
    case 'sequence':
      return Array.isArray(input) && input.length === expected.length &&
        expected.every((id, i) => input[i] === id);
    case 'dials':
      return input !== null && typeof input === 'object' && !Array.isArray(input) &&
        Object.keys(input).length === source.dials.length &&
        source.dials.every(({id}) => Object.hasOwn(input,id) && input[id] === expected[id]);
    case 'typing': {
      if (typeof input !== 'string' || input.length > 4096) return false;
      if (source.format === 'signal-json') return signalCard(input);
      // Entering a final newline with a text editor does not change the lesson.
      const text = input.replace(/\r\n/g, '\n').replace(/\n$/, '');
      return expected.includes(text);
    }
    case 'terminal': {
      if (typeof input !== 'string' || input.length > 512 || /[\r\n]/.test(input)) return false;
      // These command forms contain unquoted words only. No shell is invoked.
      const command = input.replace(/[ \t]+/g, ' ').replace(/^ | $/g, '');
      return expected.includes(command);
    }
    default: return false;
  }
}

export function checkQuestStep(step, input) {
  const source = stepsById.get(step?.id);
  if (!source || !languages.has(step.lang)) throw new RangeError('Unknown quest step or language');
  const ok = matches(source,input);
  const result = { ok, feedback:local(ok ? source.success : source.hint, step.lang) };
  if (ok && typeof source.output === 'string') result.output = source.output;
  return result;
}
