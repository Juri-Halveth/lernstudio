import { researchRows, trackRows, lessonRows, revisions, inventory } from './heritage.mjs';
import {replacementFor} from './protection.mjs';
import {arabicLessonTitles} from '../arabic-archive.mjs';
import {lessons as calculationLessons} from './missions.mjs';
import {createResearchLessons} from './research.mjs';
export {replacementFor};
export { revisions, inventory };

const T = (de,en,ar,ru) => ({de,en,ar,ru});
const workshopTracks = {
  atelier:['Thinking and building workshop','Мастерская мышления и разработки'],
  ideenwerkstatt:['Ideas workshop: from idea to effect','Мастерская идей: от замысла до результата']
};
const tracks = new Map(trackRows.map(([id,de,en,ru,ar])=>[id,T(de,en||workshopTracks[id]?.[0],ar,ru||workshopTracks[id]?.[1])]));
const titleAdditions = {
  'html-3-1':['Embed an image with <img>, src and alt','إدراج صورة باستخدام <img> وsrc وalt','Вставляем изображение с <img>, src и alt'],
  'html-3-3':['Caption an image with <figure> and <figcaption>','إضافة شرح للصورة باستخدام <figure> و<figcaption>','Подписываем изображение с <figure> и <figcaption>'],
  'html-3-4':['Audio and video with playback controls','الصوت والفيديو مع عناصر التحكم في التشغيل','Аудио и видео с элементами управления'],
  'html-5-1':['Forms and inputs','النماذج وحقول الإدخال','Формы и поля ввода'],
  'html-5-2':['Associate a <label> with its input','ربط <label> بحقل الإدخال الصحيح','Связываем <label> с нужным полем'],
  'html-6-2':['The <style> block and selectors','كتلة <style> والمحدّدات','Блок <style> и селекторы'],
  'py-5-4':['Parameters, return and default values','المعاملات والإرجاع والقيم الافتراضية','Параметры, return и значения по умолчанию'],
  'atelier-0-denken':['What did I actually observe?','ما الذي لاحظته بالفعل؟','Что я действительно наблюдал?'],
  'atelier-0-software':['Input, processing and output','الإدخال والمعالجة والإخراج','Ввод, обработка и вывод'],
  'atelier-0-sprachen':['Values, names and types','القيم والأسماء والأنواع','Значения, имена и типы'],
  'atelier-0-sicherheit':['What is protected, and where is the boundary?','ما الذي نحميه وأين تقع الحدود؟','Что мы защищаем и где проходит граница?'],
  'atelier-0-marketing':['Who benefits from this?','مَن يستفيد من هذا؟','Кому это полезно?'],
  'atelier-1-denken':['Compare two models','مقارنة نموذجين','Сравниваем две модели'],
  'atelier-1-software':['State and version','الحالة والإصدار','Состояние и версия'],
  'atelier-1-sprachen':['Conditions and repetition','الشروط والتكرار','Условия и циклы'],
  'atelier-1-sicherheit':['Inputs at a boundary','المدخلات عند حدود النظام','Проверяем ввод на границе системы'],
  'atelier-1-marketing':['Make a promise that fits','صياغة وعد يمكن الوفاء به','Как дать выполнимое обещание'],
  'atelier-2-denken':['Make a claim testable','تحويل الادعاء إلى قول قابل للاختبار','Делаем утверждение проверяемым'],
  'atelier-2-software':['Tests that can reveal errors','اختبارات تكشف الأخطاء','Тесты, способные выявлять ошибки'],
  'atelier-2-sprachen':['Functions and data structures','الدوال وبنى البيانات','Функции и структуры данных'],
  'atelier-2-sicherheit':['Identity and permission','الهوية والصلاحيات','Идентификация и права доступа'],
  'atelier-2-marketing':['Build a useful page','بناء صفحة مفيدة','Создаём полезную страницу'],
  'atelier-3-denken':['Connect a chain of sources','ربط سلسلة من المصادر','Выстраиваем цепочку источников'],
  'atelier-3-software':['Interfaces and side effects','الواجهات والآثار الجانبية','Интерфейсы и побочные эффекты'],
  'atelier-3-sprachen':['Asynchronous code, errors and limits','البرمجة غير المتزامنة والأخطاء والحدود','Асинхронный код, ошибки и ограничения'],
  'atelier-3-sicherheit':['Link an observation to its effect','ربط الملاحظة بأثرها','Связываем наблюдение с результатом'],
  'atelier-3-marketing':['Measure reach honestly','قياس مدى الوصول بصدق','Честно измеряем охват'],
  'atelier-4-denken':['Reach a conclusion while keeping open questions visible','التوصّل إلى نتيجة مع إبقاء الأسئلة المفتوحة ظاهرة','Формулируем вывод и отмечаем открытые вопросы'],
  'atelier-4-software':['Hand over a reproducible build','تسليم نسخة قابلة لإعادة البناء','Передаём воспроизводимую сборку'],
  'atelier-4-sprachen':['Choose a programming language for the task','اختيار لغة برمجة تناسب المهمة','Выбираем язык программирования под задачу'],
  'atelier-4-sicherheit':['Repair and responsible handover','الإصلاح والتسليم المسؤول','Исправление и ответственная передача'],
  'atelier-4-marketing':['Plan honest growth','وضع خطة نمو صادقة','Планируем честный рост'],
  'ideenwerkstatt-0-1':['From a wish to an agreed task','من الرغبة إلى مهمة متفق عليها','От пожелания к согласованной задаче'],
  'ideenwerkstatt-0-2':['A memory with a source and a way back','ذاكرة لها مصدر وطريق للعودة إليه','Память с источником и обратным путём'],
  'ideenwerkstatt-0-3':['Continuity when a person is absent','استمرارية العمل عند غياب أحد المشاركين','Как продолжить работу в отсутствие участника'],
  'ideenwerkstatt-1-1':['From an idea to an experiment','من الفكرة إلى التجربة','От замысла к эксперименту'],
  'ideenwerkstatt-1-2':['Simulation and the limits of measurement','المحاكاة وحدود القياس','Моделирование и границы измерения'],
  'ideenwerkstatt-1-3':['Hand over an idea clearly','تسليم فكرة بوضوح','Передаём идею так, чтобы её поняли']
};
const route = (id,portal=false) => '#read/'+encodeURIComponent(id)+(portal?'/portal':'');
export const library = lessonRows.map(([id,track,de,en,ru,variant])=>{
  const adapted=replacementFor(id);
  return {
    id,track,trackId:track,trackTitle:tracks.get(track),
    title:adapted?.title||T(de,en||titleAdditions[id]?.[0],arabicLessonTitles[id]||titleAdditions[id]?.[1],ru||titleAdditions[id]?.[2]),
    url:route(id),revision:revisions.studio,
    ...(adapted?{replacement:adapted.canonicalId}:{}),
    ...(variant ? {variant:{url:route(id,true),revision:revisions.portal}} : {})
  };
});
export const archive = library;

const labels = {
  'system-essence-detector':['Compare two directory trees','مقارنة شجرتي ملفات','Сравнение двух деревьев файлов'],
  'genesis-state-lab':['GENESIS · States and events','GENESIS · الحالات والأحداث','GENESIS · Состояния и события'],
  'lucinet-script-lab':['LUCINET · Exploring Unicode','LUCINET · استكشاف يونيكود','LUCINET · Исследуем Unicode'],
  'lucinet-core-rust':['The LUCINET core in Rust','نواة LUCINET بلغة Rust','Ядро LUCINET на Rust'],
  'network-candidate':['Pixel bridges and graph crossings','جسور البكسلات وتقاطعات الشبكات','Пиксельные мосты и пересечения графов'],
  'light-time-model':['Light and time in two reference frames','الضوء والزمن في إطارين مرجعيين','Свет и время в двух системах отсчёта'],
  'exact-percent-kernel':['Exact percentage arithmetic','حساب النسب المئوية بدقة','Точные вычисления с процентами'],
  '1001-doors':['1001 Doors · Explore state spaces','ألف باب وباب · استكشاف فضاء الحالات','1001 дверь · Исследуем пространство состояний'],
  'temporal-clock':['Chronosphere · Four time channels','كرونوسفير · أربع قنوات زمنية','Хроносфера · Четыре канала времени'],
  'fold-resolution-lab':['Paper folds and compression','طي الورق وضغط البيانات','Сгибы бумаги и сжатие'],
  'security-research-hub':['Assessing evidence in a report','تقييم الأدلة في تقرير','Оценка доказательств в отчёте'],
  'security-workbench':['Software boundaries and input checks','حدود البرمجيات وفحص المدخلات','Границы программ и проверка ввода'],
  'endeck-observer':['ENDECK · Image, space and time','ENDECK · الصورة والمكان والزمان','ENDECK · Изображение, пространство и время'],
  'encounter-systems':['Model cooperation and changing boundaries','نمذجة التعاون وتغيّر الحدود','Моделируем сотрудничество и изменение границ'],
  'signal-coupling':['Signals, channels and receivers','الإشارات والقنوات والمستقبِلات','Сигналы, каналы и приёмники'],
  'lifecycle-echo':['Process exit and observed results','انتهاء العملية والنتائج المرصودة','Завершение процесса и наблюдаемый результат'],
  'codec-001':['CODEC-001 · A representation and its effect','CODEC-001 · التمثيل وأثره','CODEC-001 · Представление и его действие'],
  'focus-kernel':['Distinguish confirmed goals from suggestions','التمييز بين الأهداف المعتمدة والمقترحات','Отличаем принятые цели от предложений'],
  'document-issue-reference-verifier':['Check a document reference','فحص مرجع وثيقة','Проверяем ссылку на документ'],
  'bounded-knowledge-reuse-inventory':['Review metadata for reuse','مراجعة البيانات الوصفية قبل إعادة الاستخدام','Проверяем метаданные перед повторным использованием'],
  'pixel-region-change-observer':['Compare regions of an RGBA image','مقارنة مناطق صورتين بصيغة RGBA','Сравниваем области RGBA-изображений'],
  'binary-inquiry-loop':['Model agreement and open answers','نمذجة الاتفاق والإجابات المعلّقة','Моделируем согласие и открытые ответы'],
  'eye-optics-and-prediction':['Refraction and motion prediction','انكسار الضوء وتوقّع الحركة','Преломление и прогноз движения'],
  'banana-transition-field':['Model changes in material fractions','نمذجة تغيّر نسب المكوّنات','Моделируем изменение долей вещества'],
  'fegefeuer-provenance-transducer':['Events, origins and state changes','الأحداث والمصادر وتغيّر الحالات','События, происхождение и смена состояний'],
  'normenwerk-rule-universe':['Model priority and conflicting rules','نمذجة الأولوية وتعارض القواعد','Моделируем приоритет и конфликт правил'],
  'aster-source-lens':['ASTER · Check four source addresses','ASTER · التحقق من أربعة عناوين للمصادر','ASTER · Проверяем четыре адреса источников'],
  'security-impact-learning':['Distinguish observations from impact claims','التمييز بين الملاحظة والادعاء عن الأثر','Отличаем наблюдения от утверждений о последствиях'],
  'documents-excavation':['Reconnect older sources','إعادة ربط المصادر السابقة','Восстанавливаем связи со старыми источниками'],
  'three-actor-fork':['Three actors and another possible path','ثلاثة أطراف ومسار ممكن آخر','Три участника и ещё один возможный путь'],
  'next-action-navigator':['Choose the next distinguishing check','اختيار الفحص التالي الذي يميّز بين الاحتمالات','Выбираем следующую различающую проверку']
};
export const sources = [
  ...[...tracks].map(([id,title])=>({
    id:'curriculum-'+id, title, kind:'curriculum',language:'de',languages:['de','en','ru'],
    revision:revisions.studio,url:'#atlas/library/'+encodeURIComponent(id)
  })),
  {id:'ath',title:T('ATH · Wert und Quittungen','ATH · Value and receipts','ATH · القيم والإيصالات','ATH · Ценность и квитанции'),url:'#play/lab-ath',revision:revisions.portal,kind:'experiment',language:'de',languages:['de','en','ar','ru']},
  {id:'big-bang',title:T('Big Bang · Bash als Lernperspektive','Big Bang · Learn through Bash','Big Bang · تعلّم من منظور باش','Big Bang · Учимся через Bash'),url:'#play/lab-big-bang',revision:revisions.portal,kind:'experiment',language:'de',languages:['de','en','ar','ru']},
  ...researchRows.map(([id,de,docs])=>{
    const [en,ar,ru]=labels[id];
    return {id,title:T(de,en,ar,ru),kind:'research',language:'de',languages:['de','en','ar','ru'],revision:revisions.lab,
      url:'#play/lab-'+id,
      ...(!id.startsWith('security-')?{sourceUrl:'https://github.com/Juri-Halveth/halveth-forschungslabor/blob/'+revisions.lab+'/'+docs}:{})};
  })
];
export const researchLessons=createResearchLessons(sources);
export const lessons=[...calculationLessons,...researchLessons];
