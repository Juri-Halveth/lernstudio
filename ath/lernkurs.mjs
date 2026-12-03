import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID, createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import Packets from "../learning-packets.js";
import { COURSE_ID, COURSE_VERSION, COURSE_STAGES, COURSE_LANGUAGES, checkCourseAnswer } from "../gratis-lernen/catalog/course.mjs";
import { coursePractice, validateCoursePractice, MAX_PRACTICE_BYTES } from "../gratis-lernen/course-practice.mjs";

import { courseText } from "../gratis-lernen/course-copy.mjs";

const lessons = COURSE_STAGES.flatMap(stage => stage.lessons.map(lesson => ({ stage, lesson })));
const words = {
  de: {
    progress: "Gelöste Aufgaben", stage: "Stufe", prediction: "Vorhersage",
    reveal: "Überlege oder tippe deine Vermutung. Enter zeigt das Beispiel.", bash: "Bash-Beispiel", model: "Modell",
    observed: "Ausgabe aus Bash", example: "Beispielausgabe", transfer: "Jetzt du", saved: "Richtig.", hint: "Hinweis",
    retry: "Versuche es noch einmal.", commands: "/hint zeigt einen Hinweis. /pause unterbricht.",
    pause: "Pausiert.", finished: "Alle Transferaufgaben dieser Kursfassung gelöst.", written: "Exportiert",
    read: "Import geprüft.", note: "Lernnotiz", question: "Was ändert sich, wenn ich das Beispiel mit anderen Daten wiederhole?",
    bookmark: "Lesemarke", savedAt: "Standdatei", temporary: "Übung ohne Speicherung.",
    demo: "Vorschau der ersten Aufgabe.", invalid: "Datei, Eingabe oder Option ungültig.",
    exists: "Zieldatei existiert bereits.", busy: "Der Stand wird gerade geschrieben. Bitte erneut versuchen.",
    runtime: "Für diesen Kurs wird Node.js ab Version 24 benötigt."
  },
  en: {
    progress: "Exercises solved", stage: "Stage", prediction: "Predict",
    reveal: "Think about it or type your prediction. Press Enter to reveal the example.", bash: "Bash example", model: "Model",
    observed: "Output from Bash", example: "Example output", transfer: "Your turn", saved: "Correct.", hint: "Hint",
    retry: "Try again.", commands: "/hint gives a hint. /pause pauses the course.",
    pause: "Paused.", finished: "You solved all transfer exercises in this version.", written: "Exported",
    read: "Import checked.", note: "Learning note", question: "What changes if I repeat this example with different data?",
    bookmark: "Bookmark", savedAt: "Progress file", temporary: "Practice without saving.",
    demo: "Preview of the first exercise.", invalid: "Invalid file, input or option.",
    exists: "The destination file already exists.", busy: "Another session is saving. Please try again.",
    runtime: "This course requires Node.js 24 or later."
  },
  ar: {
    progress: "التمارين المحلولة", stage: "المرحلة", prediction: "توقّع",
    reveal: "فكّر أو اكتب توقّعك. اضغط Enter لعرض المثال.", bash: "مثال Bash", model: "النموذج",
    observed: "مخرجات Bash", example: "مخرجات المثال", transfer: "دورك الآن", saved: "صحيح.", hint: "تلميح",
    retry: "حاول مرة أخرى.", commands: "اكتب ‎/hint لعرض تلميح، أو ‎/pause للتوقف مؤقتًا.",
    pause: "توقفت الجلسة مؤقتًا.", finished: "أنهيت جميع تمارين التطبيق في هذا الإصدار.", written: "تم التصدير",
    read: "تم التحقق من الملف المستورد.", note: "ملاحظة تعلم", question: "ماذا يتغيّر إذا أعدت المثال ببيانات مختلفة؟",
    bookmark: "علامة القراءة", savedAt: "ملف التقدم", temporary: "تمرين دون حفظ.",
    demo: "معاينة التمرين الأول.", invalid: "الملف أو الإدخال أو الخيار غير صالح.",
    exists: "ملف الوجهة موجود بالفعل.", busy: "تجري جلسة أخرى عملية حفظ. حاول مرة أخرى.",
    runtime: "تتطلب هذه الدورة الإصدار 24 أو أحدث من Node.js."
  },
  ru: {
    progress: "Решено заданий", stage: "Этап", prediction: "Предскажи результат",
    reveal: "Подумай или введи свой прогноз. Нажми Enter, чтобы увидеть пример.", bash: "Пример Bash", model: "Модель",
    observed: "Вывод Bash", example: "Вывод в примере", transfer: "Теперь твоя очередь", saved: "Верно.", hint: "Подсказка",
    retry: "Попробуй ещё раз.", commands: "/hint покажет подсказку. /pause приостановит занятие.",
    pause: "Занятие приостановлено.", finished: "Все практические задания этой версии решены.", written: "Файл сохранён",
    read: "Импорт проверен.", note: "Учебная заметка", question: "Что изменится, если повторить пример с другими данными?",
    bookmark: "Закладка", savedAt: "Файл прогресса", temporary: "Тренировка без сохранения.",
    demo: "Предпросмотр первого задания.", invalid: "Недопустимый файл, ввод или параметр.",
    exists: "Файл с таким именем уже есть.", busy: "Другая сессия сохраняет прогресс. Попробуй ещё раз.",
    runtime: "Для этого курса требуется Node.js версии 24 или новее."
  }
};

const width = Math.max(12, Math.min(Number(process.stdout.columns || process.env.COLUMNS) || 78, 88));
function line(text = "") { process.stdout.write(text + "\n"); }
function prose(text) {
  for (const paragraph of text.split("\n")) {
    let row = "";
    for (const word of paragraph.split(/\s+/u)) {
      if (row && Array.from(row).length + 1 + Array.from(word).length > width) { line(row); row = ""; }
      row += (row ? " " : "") + word;
    }
    line(row);
  }
}

function readPractice(file) {
  if (!fs.lstatSync(file).isFile()) throw new Error("INVALID_FILE");
  const fd = fs.openSync(file, "r");
  try {
    if (fs.fstatSync(fd).size > MAX_PRACTICE_BYTES) throw new Error("INVALID_FILE");
    const bytes = Buffer.alloc(MAX_PRACTICE_BYTES + 1);
    let length = 0;
    while (length < bytes.length) {
      const count = fs.readSync(fd, bytes, length, bytes.length - length);
      if (!count) break;
      length += count;
    }
    if (length > MAX_PRACTICE_BYTES) throw new Error("INVALID_FILE");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, length));
    return { answers: validateCoursePractice(JSON.parse(text)), time: fs.fstatSync(fd).mtime };
  } finally { fs.closeSync(fd); }
}

function loadState(file) {
  try { return readPractice(file); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    return { answers: [], time: new Date() };
  }
}

function encode(answers) { return JSON.stringify(coursePractice(answers), null, 2) + "\n"; }

function writeNewFile(file, content) {
  const fd = fs.openSync(file, "wx", 0o600);
  try {
    fs.writeFileSync(fd, content);
    fs.fsyncSync(fd);
  } catch (error) {
    fs.closeSync(fd);
    fs.unlinkSync(file);
    throw error;
  }
  fs.closeSync(fd);
}

// Two open terminals can solve the same lesson. Preserve the existing prefix and
// append only new correct answers, with a lock held just for the short write.
function savePrefix(file, incoming) {
  validateCoursePractice(coursePractice(incoming));
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const lock = file + ".lock";
  let fd;
  try { fd = fs.openSync(lock, "wx", 0o600); }
  catch (error) { if (error.code === "EEXIST") throw new Error("BUSY"); throw error; }
  const temp = file + "." + randomUUID() + ".tmp";
  try {
    const existing = loadState(file);
    if (incoming.length <= existing.answers.length) return existing.answers;
    const merged = existing.answers.concat(incoming.slice(existing.answers.length));
    writeNewFile(temp, encode(merged));
    fs.renameSync(temp, file);
    return merged;
  } finally {
    fs.rmSync(temp, { force: true });
    fs.closeSync(fd);
    fs.unlinkSync(lock);
  }
}

function describe({ lesson }, lang) {
  const w = words[lang];
  const realBash = lesson.id === "stage-01-a" && lesson.operation === "printf 'A\\n'" && process.env.HALVETH_BASH_FIRST_OUTPUT === "A";
  line(realBash ? w.observed : w.example);
  line(realBash ? process.env.HALVETH_BASH_FIRST_OUTPUT : lesson.output);
  prose(lesson.explanation[lang]);
  prose(lesson.connection[lang]);
}

function present({ stage, lesson }, lang) {
  const w = words[lang];
  line();
  prose(w.stage + " " + (COURSE_STAGES.indexOf(stage) + 1) + " · " + courseText(stage.id, lang));
  prose(lesson.id + " · " + courseText(lesson.id, lang));
  prose(lesson.situation[lang]);
  prose(w.prediction + " · " + lesson.prediction[lang]);
  line(lesson.operationKind === "bash" ? w.bash : w.model);
  line(lesson.operation);
}

async function play(lang, file, answers, temporary) {
  const w = words[lang];
  if (temporary) prose(w.temporary);
  if (answers.length === lessons.length) { prose(w.finished); return; }
  prose(w.commands);
  const reader = createInterface({ input: process.stdin, crlfDelay: Infinity, terminal: false });
  const lines = reader[Symbol.asyncIterator]();
  async function prompt(message) {
    prose(message);
    const item = await lines.next();
    return item.done || item.value === "/pause" ? null : item.value;
  }
  try {
    while (answers.length < lessons.length) {
      const entry = lessons[answers.length];
      present(entry, lang);
      if (await prompt(w.reveal) === null) { prose(w.pause); return; }
      describe(entry, lang);
      const { lesson } = entry;
      for (;;) {
        const answer = await prompt(w.transfer + " · " + lesson.transfer.prompt[lang]);
        if (answer === null) { prose(w.pause); return; }
        if (answer !== "/hint" && answer.length <= 512 && !/[\u0000-\u001f\u007f-\u009f]/u.test(answer) && checkCourseAnswer(lesson.id, answer)) {
          const next = answers.concat({ lessonId: lesson.id, answer });
          answers = temporary ? next : savePrefix(file, next);
          prose(w.saved + " " + answers.length + "/" + lessons.length);
          break;
        }
        prose(w.hint + " · " + lesson.transfer.hint[lang]);
        if (answer !== "/hint") prose(w.retry);
      }
    }
    prose(w.finished);
  } finally { reader.close(); }
}

function learningNote(state, lang, options) {
  const w = words[lang];
  const index = Math.max(0, state.answers.length - 1);
  const { lesson } = lessons[index];
  const place = `urn:halveth:course:${COURSE_ID}:${COURSE_VERSION}:${lesson.id}`;
  const observation = options.observation ?? `${w.progress}: ${state.answers.length}/${lessons.length}. ${w.bookmark}: ${lesson.id} · ${courseText(lesson.id, lang)}`;
  const question = options.question ?? w.question;
  const personalNote = options.observation !== undefined || options.question !== undefined;
  const recordedAt = (personalNote ? new Date() : state.time).toISOString();
  const digest = createHash("sha256").update(JSON.stringify([place, observation, question, recordedAt])).digest("hex");
  return Packets.stringify({
    schema: Packets.SCHEMA, id: "course-" + digest.slice(0, 24), title: w.note + " · " + courseText(lesson.id, lang),
    lessonId: null, observation, question, source: { kind: "LOCAL_EXERCISE", ref: place },
    recordedAt, publication: "LOCAL_DRAFT_ONLY"
  });
}

const actions = ["help", "status", "demo", "practice", "export-note", "export-practice", "import-practice"];
const stringOptions = ["lang", "state", "export-note", "export-practice", "import-practice", "observation", "question"];
const options = Object.fromEntries([...new Set([...actions, ...stringOptions])].map(key => [key, { type: stringOptions.includes(key) ? "string" : "boolean" }]));
let activeLanguage = "de";

async function main() {
  const { values, tokens } = parseArgs({ options, tokens: true });
  const names = tokens.map(token => token.name);
  if (new Set(names).size !== names.length || actions.filter(key => values[key] !== undefined).length > 1) throw new Error("INVALID_OPTIONS");
  const lang = values.lang ?? "de";
  if (!COURSE_LANGUAGES.includes(lang)) throw new Error("INVALID_LANGUAGE");
  activeLanguage = lang;
  const w = words[lang];
  if ((values.observation !== undefined || values.question !== undefined) && !values["export-note"]) throw new Error("INVALID_OPTIONS");
  if (names.some(key => stringOptions.includes(key) && !values[key].length)) throw new Error("INVALID_OPTIONS");
  if (Number(process.versions.node.split(".")[0]) < 24) throw new Error("NODE_24_REQUIRED");
  if (values.help) {
    line("bash ath/lernkurs.sh [--lang de|en|ar|ru] [--state FILE]");
    line("  --status | --demo | --practice");
    line("  --export-note FILE [--observation TEXT] [--question TEXT]");
    line("  --export-practice FILE | --import-practice FILE");
    prose(w.commands);
    return;
  }
  line(courseText("title", lang) + " · " + COURSE_VERSION);
  if (values.demo) {
    prose(w.demo);
    present(lessons[0], lang);
    describe(lessons[0], lang);
    prose(w.transfer + " · " + lessons[0].lesson.transfer.prompt[lang]);
    return;
  }
  const file = path.resolve(values.state ?? path.join(os.homedir(), ".halveth", "lernkurs", COURSE_ID + "-" + COURSE_VERSION + ".json"));
  if (values.practice) { await play(lang, file, [], true); return; }
  const state = loadState(file);
  if (values["import-practice"]) {
    const incoming = readPractice(values["import-practice"]).answers;
    const merged = incoming.length ? savePrefix(file, incoming) : state.answers;
    prose(w.read + " " + w.progress + " · " + merged.length + "/" + lessons.length);
    return;
  }
  if (values["export-practice"] || values["export-note"]) {
    const note = values["export-note"];
    const target = note || values["export-practice"];
    const relative = path.relative(file, path.resolve(target));
    if (relative === "") throw new Error("INVALID_FILE");
    writeNewFile(target, note ? learningNote(state, lang, values) : encode(state.answers));
    prose(w.written + " · " + target);
    return;
  }
  prose(w.progress + " · " + state.answers.length + "/" + lessons.length);
  line(w.savedAt);
  line(file);
  if (values.status) {
    const next = lessons[state.answers.length];
    prose(next ? next.lesson.id + " · " + courseText(next.lesson.id, lang) : w.finished);
    return;
  }
  await play(lang, file, state.answers, false);
}

try { await main(); }
catch (error) {
  const w = words[activeLanguage];
  const known = { BUSY: w.busy, EEXIST: w.exists, NODE_24_REQUIRED: w.runtime };
  const message = known[error.code || error.message] || w.invalid;
  const reason = error.code || (/^[A-Z_0-9]+$/.test(error.message) ? error.message : "INVALID_DATA");
  process.stderr.write(message + " (" + reason + ")\n");
  process.exitCode = 1;
}
