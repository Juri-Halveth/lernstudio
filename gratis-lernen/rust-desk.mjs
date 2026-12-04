import { rustCase, rustVariants, rustCargoToml } from "./rust-cases.mjs";

import { mountRustInstrument } from "./rust-instrument.mjs";

const locales = ["de", "en", "ar", "ru"];
const copy = {
  secondEdit: ["Binde den Namen count in der zweiten Zeile neu. Tippe dort let count.","Give count a fresh binding in its second line. Type let count there.","أنشئ ربطًا جديدًا للاسم count في سطره الثاني. اكتب let count هناك.","Создай новую привязку имени count при втором присваивании. Набери там let count."],
  runEdit: ["Teste deine geänderte Datei. Tippe cargo run.","Test your edited file. Type cargo run.","اختبر الملف الذي عدّلته. اكتب cargo run.","Проверь изменённый файл. Набери cargo run."],
  predictLocked: ["Ein einfaches let bindet einen festen Wert. Ist die zweite Zuweisung erlaubt oder abgelehnt?","A plain let binds an immutable value. Is the second assignment allowed or rejected?","تربط let وحدها قيمة ثابتة. هل الإسناد الثاني مسموح أم مرفوض؟","Обычное let закрепляет неизменяемое значение. Второе присваивание разрешено или отклонено?"],
  commandName: ["Cargo-Befehl","Cargo command","أمر Cargo","Команда Cargo"],
  predictionName: ["Deine Vorhersage","Your prediction","توقّعك","Твой прогноз"],
  submit: ["Eingabe bestätigen","Submit input","أكّد الإدخال","Подтвердить ввод"],
  pattern: ["Eingabemuster","Input format","نمط الإدخال","Формат ввода"],
  unseen: ["Orientiere dich am Eingabemuster und versuche es noch einmal.","Use the input format shown and try again.","اتّبع نمط الإدخال الموضّح ثم حاول مرة أخرى.","Сверься с форматом ввода и попробуй ещё раз."],
  number: ["eine ganze Zahl","a whole number","عدد صحيح","целое число"],
  word: ["das Wort aus println!","the word inside println!","الكلمة داخل println!","слово из println!"],
  buildWords: ["Datei / Meldung","file / message","ملف / رسالة","файл / сообщение"],
  lockWords: ["erlaubt / abgelehnt","allowed / rejected","مسموح / مرفوض","разрешено / отклонено"],
  bindWords: ["dieselbe / neu","same / new","نفسه / جديد","прежняя / новая"],
  samplesWords: ["Zahl / Fehler","number / error","عدد / خطأ","число / ошибка"],
  workshop: ["Rust-Werkstatt", "Rust workshop", "ورشة رست", "Мастерская Rust"],
  model: ["Browsermodell · mit Cargo geprüft", "Browser model · checked with Cargo", "نموذج المتصفح · اختُبر باستخدام Cargo", "Модель в браузере · проверено Cargo"],
  terminal: ["Terminal · Simulation", "Terminal · simulation", "الطرفية · محاكاة", "Терминал · симуляция"],
  cargo: ["Cargo ausprobieren", "Try Cargo", "جرّب Cargo", "Попробовать Cargo"],
  bindings: ["Einen Zähler verändern", "Change a counter", "غيّر قيمة العدّاد", "Изменить счётчик"],
  ranges: ["Proben zählen", "Count samples", "عُدّ العينات", "Посчитать пробы"],
  greet: ["Du öffnest das Museum. Tippe cargo run und drücke Enter, um die Begrüßungsanzeige am Eingang zu starten.","You are opening the museum. Type cargo run and press Enter to start the welcome display at the entrance.","أنت تفتح المتحف. اكتب cargo run واضغط Enter لتشغيل لوحة الترحيب عند المدخل.","Ты открываешь музей. Набери cargo run и нажми Enter, чтобы включить приветствие у входа."],
  greeting: ["Die Eingangsanzeige begrüßt den ersten Gast.","The entrance display greets the first visitor.","ترحّب لوحة المدخل بالزائر الأول.","Табло у входа приветствует первого гостя."],
  investigate: ["Schau in das Programm", "Look inside the program", "انظر داخل البرنامج", "Заглянуть в программу"],
  checkAct: ["Zurück in der Werkstatt: Passt der Quelltext für die Museumsanzeige? Tippe cargo check.","Back in the workshop, check the program for the museum display. Type cargo check.","في الورشة، افحص شيفرة لوحة المتحف. اكتب cargo check.","В мастерской проверь текст программы табло. Набери cargo check."],
  buildAct: ["Das Museum braucht eine startbare Datei für die Anzeige. Baue sie mit cargo build.","The museum needs a file it can run on the display. Build it by typing cargo build.","يحتاج المتحف إلى ملف قابل للتشغيل على اللوحة. أنشئه بكتابة cargo build.","Музею нужен исполняемый файл для табло. Собери его командой cargo build."],
  runAct: ["Zeige den Gästen die Begrüßung. Tippe cargo run.","Show visitors the welcome message. Type cargo run.","اعرض رسالة الترحيب للزوّار. اكتب cargo run.","Покажи посетителям приветствие. Набери cargo run."],
  apply: ["Änderung übernehmen", "Apply the edit", "طبّق التعديل", "Применить изменение"],
  edit: ["Code bearbeiten", "Edit the code", "عدّل الشيفرة", "Изменить код"],
  editHint: ["Trage an dieser Stelle genau diesen Text ein", "Enter this exact text here", "اكتب هذا النص بالضبط هنا", "Введи в этом месте этот текст"],
  messageAct: ["Heute ist Mondabend im Museum. Ersetze HALLO im Anzeigetext durch MOND.","The museum is hosting a Moon Night. Replace HALLO with MOND (moon in German) in the display text.","يقيم المتحف أمسية عن القمر. استبدل HALLO في نص اللوحة بكلمة MOND، أي القمر بالألمانية.","Сегодня в музее вечер Луны. Замени приветствие HALLO на MOND — «луна» по-немецки."],
  immutableAct: ["Du zählst die Gäste am Museumseingang. Ein Gast ist da, der zweite kommt. Prüfe den Zähler mit cargo run.","You count visitors at the museum entrance. One is inside and another arrives. Test the counter with cargo run.","تعدّ زوّار المتحف عند المدخل. دخل شخص ووصل الثاني. اختبر العدّاد بكتابة cargo run.","Ты считаешь гостей музея. Один уже внутри, входит второй. Проверь счётчик командой cargo run."],
  mutAct: ["Die Zahl der Gäste soll sich ändern dürfen. Erweitere let im Zähler zu let mut.","The visitor count needs to change. Change let to let mut in the counter.","يجب السماح بتغيير عدد الزوّار. استبدل let في العدّاد بعبارة let mut.","Число гостей должно меняться. Замени let в счётчике на let mut."],
  shadowAct: ["Probiere für den zweiten Gast eine neue Bindung aus. Ersetze zuerst let mut durch let.","Try a new binding for the second visitor. First replace let mut with let.","جرّب ربطًا جديدًا للزائر الثاني. استبدل أولًا let mut بكلمة let.","Попробуй новую привязку для второго гостя. Сначала замени let mut на let."],
  smallAct: ["Im Museumslabor zählt ein Gerät Messproben. Starte seinen 8-Bit-Zähler mit cargo run.","A device in the museum lab counts samples. Start its 8-bit counter by typing cargo run.","يعدّ جهاز في مختبر المتحف عينات القياس. شغّل عدّاده ذي 8 بت بكتابة cargo run.","Прибор в лаборатории музея считает пробы. Запусти его 8-битный счётчик командой cargo run."],
  overflowAct: ["Eine weitere Messprobe ist angekommen. Erhöhe 255 auf 256.","One more sample has arrived. Change 255 to 256.","وصلت عيّنة قياس أخرى. ارفع العدد من 255 إلى 256.","Поступила ещё одна проба. Замени 255 на 256."],
  widenAct: ["Für alle 256 Proben braucht das Gerät mehr Platz. Ersetze u8 durch u16.","The device needs more room for 256 samples. Replace u8 with u16.","يحتاج الجهاز إلى سعة أكبر للعينات الـ256. استبدل u8 بالنوع u16.","Для 256 проб прибору нужен больший диапазон. Замени u8 на u16."],
  reducedAct: ["Nimm eine Probe zur Untersuchung heraus. Ändere 256 in 255 und behalte u16.","Remove a sample for examination. Change 256 to 255 and keep u16.","أخرج عيّنة للفحص. استبدل 256 بالعدد 255 وأبقِ على u16.","Извлеки одну пробу для исследования. Замени 256 на 255, сохранив тип u16."],
  predictCheck: ["Wie viele ausführbare Dateien erzeugt cargo check? Tippe eine Zahl.","How many executable files does cargo check produce? Type a number.","كم ملفًا تنفيذيًا يُنتج cargo check؟ اكتب عددًا.","Сколько исполняемых файлов создаёт cargo check? Введи число."],
  predictBuild: ["Was liefert cargo build hier: eine Datei oder eine Meldung an die Gäste? Tippe Datei oder Meldung.","What does cargo build produce here: a file or a message for visitors? Type file or message.","ماذا يُنتج cargo build هنا: ملفًا أم رسالة للزوّار؟ اكتب ملف أو رسالة.","Что создаст cargo build — файл или сообщение для гостей? Введи файл или сообщение."],
  predictRun: ["Welches Wort werden die Gäste lesen? Tippe den Anzeigetext.","Which word will the visitors see? Type the display text.","أي كلمة سيقرؤها الزوّار؟ اكتب نص اللوحة.","Какое слово увидят гости? Введи текст для табло."],
  predictBinding: ["Welche Bindung trägt die neue Gästezahl? Tippe dieselbe oder neu.","Which binding holds the updated visitor count? Type same or new.","أيّ ربط يحمل عدد الزوّار المحدّث؟ اكتب نفسه أو جديد.","Какая привязка будет хранить обновлённое число гостей? Введи прежняя или новая."],
  predictSamples: ["Welche Probenzahl erscheint? Tippe die Zahl oder Fehler, falls der Typ sie nicht fasst.","Which sample count will appear? Type the number, or error if it does not fit the type.","أي عدد من العينات سيظهر؟ اكتب العدد، أو خطأ إن تجاوز نطاق النوع.","Какое число проб появится? Введи число или слово ошибка, если тип его не вмещает."],
  checked: ["Nur prüfen · keine ausführbare Datei", "Check only · no executable", "فحص فقط · لا ملف تنفيذي", "Только проверка · без исполняемого файла"],
  built: ["Eine Datei bauen und dort stoppen", "Build an executable and stop", "بناء ملف تنفيذي ثم التوقّف", "Собрать исполняемый файл и остановиться"],
  out: ["Ausgabe", "Output", "الخرج", "Вывод"],
  reassigned: ["Dieselbe Bindung bekommt den Wert 2.", "The existing binding gets the value 2.", "تأخذ الرابطة القائمة القيمة 2.", "Прежняя привязка получит значение 2."],
  rebound: ["Ein neues let bindet count an 2.", "A new let binds count to 2.", "تربط let جديدة الاسم count بالقيمة 2.", "Новое let привяжет имя count к числу 2."],
  locked: ["Die Zuweisung scheitert mit E0384.", "The assignment fails with E0384.", "يفشل الإسناد بالخطأ E0384.", "Присваивание вызовет ошибку E0384."],
  overflow: ["Die Zahl passt nicht in den Typ.", "The number is outside the type’s range.", "العدد خارج نطاق النوع.", "Число вне диапазона типа."],
  observeCheck: ["Cargo hat den Code geprüft. Dabei entsteht keine ausführbare Datei.", "Cargo checked the code without producing an executable.", "فحص Cargo الشيفرة دون إنشاء ملف تنفيذي.", "Cargo проверил код без создания исполняемого файла."],
  observeBuild: ["Cargo hat die ausführbare Datei gebaut. Das Programm wartet auf seinen Start.", "Cargo built the executable. The program is ready to start.", "بنى Cargo الملف التنفيذي. أصبح البرنامج جاهزًا للتشغيل.", "Cargo собрал исполняемый файл. Программа готова к запуску."],
  observeRun: ["Das Programm läuft. println! gibt den Text zwischen den Anführungszeichen aus.", "The program runs. println! prints the text inside the quotation marks.", "يعمل البرنامج وتطبع println! النص الموجود بين علامتَي الاقتباس.", "Программа запустилась. Макрос println! вывел текст из кавычек."],
  observeLocked: ["count ist unveränderlich. Rust stoppt bei der zweiten Zuweisung.", "count is immutable. Rust stops at the second assignment.", "الربط count ثابت. يتوقّف رست عند الإسناد الثاني.", "Привязка count неизменяема. Rust останавливается на втором присваивании."],
  observeMut: ["Mit mut darf dieselbe Bindung den neuen Wert 2 annehmen.", "With mut, the same binding can take the new value 2.", "تسمح mut بتغيير قيمة الربط نفسه إلى 2.", "С mut той же переменной можно присвоить новое значение 2."],
  observeShadow: ["Das zweite let erzeugt eine neue Bindung. Ab dieser Zeile hat count den Wert 2.", "The second let creates a new binding. From that line on, count is 2.", "تنشئ let الثانية ربطًا جديدًا. بدءًا من هذا السطر، تصبح قيمة count هي 2.", "Второе let создаёт новую привязку. С этой строки count равен 2."],
  observeOverflow: ["u8 reicht von 0 bis 255. Rust meldet den zu großen Wert schon beim Übersetzen.", "A u8 ranges from 0 to 255. Rust catches the out-of-range value at compile time.", "يمتد u8 من 0 إلى 255. يكشف رست تجاوز النطاق أثناء الترجمة.", "Диапазон u8 — от 0 до 255. Rust обнаруживает слишком большое значение при компиляции."],
  observeU8: ["255 ist der höchste Wert, den ein u8 speichern kann.", "255 is the highest value a u8 can store.", "العدد 255 هو أكبر قيمة يمكن للنوع u8 تخزينها.", "255 — наибольшее число, которое вмещает u8."],
  observeU16: ["u16 kann Werte von 0 bis 65535 speichern. Die Probenzahl passt hinein.", "A u16 stores values from 0 to 65535. This sample count fits.", "يخزّن u16 القيم من 0 إلى 65535. عدد العينات ضمن النطاق.", "Тип u16 вмещает числа от 0 до 65535. Число проб входит в этот диапазон."],
  empty: ["Programmausgabe ist leer.", "Program output is empty.", "خرج البرنامج فارغ.", "Вывод программы пуст."],
  artifact: ["Ausführbare Datei im Windows-Prüflauf", "Executable in the Windows test", "الملف التنفيذي في اختبار ويندوز", "Исполняемый файл при проверке в Windows"],
  diagnostic: ["Compilerdiagnose", "Compiler diagnostic", "تشخيص المترجم", "Сообщение компилятора"],
  nextCase: ["Weiterarbeiten", "Continue working", "تابع العمل", "Продолжить работу"],
  retry: ["Vorhersage ändern", "Change prediction", "غيّر توقّعك", "Изменить прогноз"],
  right: ["Richtig vorhergesagt", "Correct prediction", "توقّع صحيح", "Прогноз верен"],
  wrong: ["Anders als vorhergesagt", "Different from your prediction", "النتيجة مختلفة عن توقّعك", "Результат отличается от прогноза"],
  next: ["Weiter zur nächsten Lektion", "Continue to the next lesson", "تابع إلى الدرس التالي", "Перейти к следующему уроку"],
  repeat: ["Noch einmal üben", "Practise again", "تدرّب مرة أخرى", "Повторить"],
  passed: ["Lektion abgeschlossen", "Lesson complete", "اكتمل الدرس", "Урок пройден"],
  finish: ["Du hast alle drei Rust-Lektionen abgeschlossen.", "You have completed all three Rust lessons.", "أكملت دروس رست الثلاثة.", "Ты прошёл все три урока Rust."],
  material: ["Beispiel mitnehmen oder wiederholen", "Take the example or practise again", "احفظ المثال أو أعد التدريب", "Забрать пример или повторить"],
  back: ["Zurück zum Abschluss", "Back to lesson completion", "عُد إلى نهاية الدرس", "Вернуться к итогам"],
  projectFolder: ["Öffne auf deinem Rechner ein Terminal mit installiertem Cargo. Lege darin einen Übungsordner an und wechsle hinein.", "Open a terminal on a computer with Cargo installed. Create the practice project and enter its folder.", "افتح طرفية على حاسوب مثبّت عليه Cargo. أنشئ مشروع التدريب وانتقل إلى مجلده.", "Открой терминал на компьютере с установленным Cargo. Создай учебный проект и перейди в его папку."],
  inFolder: ["Ich bin im Projektordner", "I’m in the project folder", "أنا في مجلد المشروع", "Я в папке проекта"],
  getSource: ["Lade dein Rust-Beispiel herunter. Ersetze damit die Datei src/main.rs im gerade angelegten Übungsordner.", "Download your Rust example. Use it to replace src/main.rs inside the practice folder you just created.", "نزّل مثال Rust. استبدل به الملف src/main.rs داخل مجلد التدريب الذي أنشأته للتو.", "Скачай свой пример Rust. Замени им файл src/main.rs в только что созданном учебном проекте."],
  savedFile: ["Datei liegt in src", "My file is in src", "ملفي موجود في src", "Файл лежит в src"],
  testLocally: ["Tippe den Befehl im Terminal deines eigenen Rechners. Vergleiche die Ausgabe mit der Werkstatt.", "Type the command in your computer’s terminal. Compare its output with the workshop.", "اكتب الأمر في طرفية حاسوبك. قارن الناتج بما شاهدته في الورشة.", "Введи команду в терминале своего компьютера. Сравни вывод с мастерской."],
  more: ["Beispiel wechseln, nachschlagen oder wiederholen", "Change example, look it up or practise again", "غيّر المثال أو راجع المصادر أو أعد التدريب", "Сменить пример, открыть справку или повторить"],
  create: ["Lege mit installiertem Rust und Cargo einmal den Projektordner an.", "With Rust and Cargo installed, create the project directory once.", "بعد تثبيت رست وCargo، أنشئ مجلد المشروع مرة واحدة.", "Установив Rust и Cargo, один раз создай каталог проекта."],
  replace: ["Speichere die Beispieldatei als src/main.rs. Starte Cargo im Projektordner.", "Save the example as src/main.rs. Run Cargo in the project directory.", "احفظ المثال باسم src/main.rs ثم شغّل Cargo في مجلد المشروع.", "Сохрани пример как src/main.rs. Запусти Cargo в каталоге проекта."],
  download: ["main.rs herunterladen", "Download main.rs", "نزّل main.rs", "Скачать main.rs"],
  book: ["Kapitel im Rust-Buch", "Chapter in the Rust Book", "الفصل في كتاب رست", "Глава книги Rust"],
  inventoryLab: ["Kristalle umverteilen", "Transfer crystals", "انقل البلورات", "Перенести кристаллы"],
  other: ["Nächstes Beispiel ansehen", "View the next example", "اعرض المثال التالي", "Открыть следующий пример"],
  picked: ["Deine Vorhersage", "Your prediction", "توقّعك", "Твой прогноз"]
};

const titles = ["cargo", "bindings", "ranges"];
const commands = ["check", "build", "run"];
const books = ["ch01-03-hello-cargo", "ch03-01-variables-and-mutability", "ch03-02-data-types"];
const bindingPredictions = { immutable: "E0384", mut: "reassigned", shadowing: "rebound" };
const casesFor = lesson => lesson === 1 ? ["check", "build", "run-HALLO", "run-MOND"] : rustVariants(lesson);
const caseKey = (lesson, answer) => {
  if (lesson !== 1) return answer.variant;
  return answer.command === "run" ? "run-" + answer.variant : answer.command;
};

function expected(lesson, command, variant) {
  if (lesson === 2) return bindingPredictions[variant];
  if (command === "check") return "checked";
  if (command === "build") return "built";
  const example = rustCase(lesson, variant);
  return example.diagnostic || example.stdout.trimEnd();
}

function exactKeys(value, keys) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

export function validRustReceipt(receipt) {
  if (!exactKeys(receipt, ["lesson", "answers"]) || ![1, 2, 3].includes(receipt.lesson)) return false;
  const { lesson, answers } = receipt, keys = casesFor(lesson);
  return Array.isArray(answers) && answers.length === keys.length && keys.every((key, index) => {
    const answer = answers[index];
    return exactKeys(answer, ["variant", "command", "prediction"]) &&
      rustVariants(lesson).includes(answer.variant) && commands.includes(answer.command) &&
      (lesson === 1 || answer.command === "run") &&
      key === caseKey(lesson, answer) && answer.prediction === expected(lesson, answer.command, answer.variant);
  });
}

// The last four tasks change one factor at a time: after the u8 error the
// learner keeps 256 and widens the type. Profile receipts keep their canonical order.
const tasks = [
  [
    { variant: "HALLO", command: "check", cue: "checkAct", question: "predictCheck", explanation: "observeCheck" },
    { variant: "HALLO", command: "build", cue: "buildAct", question: "predictBuild", explanation: "observeBuild" },
    { variant: "HALLO", command: "run", cue: "runAct", question: "predictRun", explanation: "observeRun" },
    { variant: "MOND", command: "run", cue: "messageAct", question: "predictRun", explanation: "observeRun", token: "HALLO", replacement: "MOND" }
  ], [
    { variant: "immutable", command: "run", cue: "immutableAct", question: "predictLocked", explanation: "observeLocked" },
    { variant: "mut", command: "run", cue: "mutAct", question: "predictBinding", explanation: "observeMut", token: "let", replacement: "let mut" },
    { variant: "shadowing", command: "run", cue: "shadowAct", question: "predictBinding", explanation: "observeShadow", token: "let mut", replacement: "let" }
  ], [
    { variant: "u8-255", command: "run", cue: "smallAct", question: "predictSamples", explanation: "observeU8" },
    { variant: "u8-256", command: "run", cue: "overflowAct", question: "predictSamples", explanation: "observeOverflow", token: "255", replacement: "256" },
    { variant: "u16-256", command: "run", cue: "widenAct", question: "predictSamples", explanation: "observeU16", token: "u8", replacement: "u16" },
    { variant: "u16-255", command: "run", cue: "reducedAct", question: "predictSamples", explanation: "observeU16", token: "256", replacement: "255" }
  ]
];
// Compare whole learner answers. Commands and Rust tokens retain case; natural
// language accepts case, harmless punctuation, common synonyms and local digits.
const answerWords = {
  file: ["datei", "ausführbare datei", "programm", "file", "executable", "ملف", "ملفا", "ملف تنفيذي", "файл", "исполняемый файл"],
  message: ["meldung", "ausgabe", "message", "output", "رسالة", "خرج", "сообщение", "вывод"],
  rejected: ["abgelehnt", "unzulässig", "verboten", "rejected", "denied", "مرفوض", "مرفوضة", "отклонено", "отклонена", "запрещено", "e0384"],
  allowed: ["erlaubt", "zulässig", "allowed", "permitted", "مسموح", "مسموح به", "разрешено", "разрешена"],
  same: ["dieselbe", "die gleiche", "gleich", "same", "the same", "existing", "نفسه", "نفسها", "نفس الربط", "прежняя", "та же", "старая"],
  fresh: ["neu", "neue", "new", "a new one", "جديد", "جديدة", "новая", "новую"],
  error: ["fehler", "compilerfehler", "error", "compile error", "خطأ", "خطا", "ошибка", "ошибка компиляции", "overflowing_literals"]
};
const formats = {
  predictCheck: "number", predictBuild: "buildWords", predictRun: "word",
  predictLocked: "lockWords", predictBinding: "bindWords", predictSamples: "samplesWords"
};
function answerText(raw) {
  return raw.normalize("NFKC").trim().toLowerCase().replace(/[.!?؟。]+$/u, "").trim()
    .replace(/[\u064B-\u065F\u0670\u0640]/gu, "").replace(/[٠-٩]/gu, c => String(c.codePointAt(0) - 0x660))
    .replace(/[۰-۹]/gu, c => String(c.codePointAt(0) - 0x6f0)).replace(/\s+/gu, " ");
}
function interpretAnswer(question, raw) {
  const value = answerText(raw);
  if (question === "predictCheck" && /^\d+$/u.test(value)) return /^0+$/u.test(value) ? "checked" : value;
  if (question === "predictBuild") {
    if (answerWords.file.includes(value)) return "built";
    if (answerWords.message.includes(value)) return "message";
  }
  if (question === "predictRun") return raw.trim();
  if (question === "predictLocked") {
    if (answerWords.rejected.includes(value)) return "E0384";
    if (answerWords.allowed.includes(value)) return "allowed";
  }
  if (question === "predictBinding") {
    if (answerWords.same.includes(value)) return "reassigned";
    if (answerWords.fresh.includes(value)) return "rebound";
  }
  if (question === "predictSamples") {
    if (answerWords.error.includes(value)) return "overflowing_literals";
    if (/^\d+$/u.test(value)) return value.replace(/^0+(?=\d)/u, "");
  }
  return null;
}
let deskNumber = 0;

export function mountRustDesk(host, { lang = "de", el, read, write, onCheckpoint } = {}) {
  const language = Math.max(0, locales.indexOf(lang));
  const t = key => copy[key][language];
  const completed = [];
  const saved = read?.()?.completed;
  for (const receipt of Array.isArray(saved) ? saved : []) {
    if (!validRustReceipt(receipt) || receipt.lesson !== completed.length + 1) break;
    completed.push(receipt);
  }
  let lesson = Math.min(3, completed.length + 1);
  let page = completed.length === 3 ? tasks[2].length - 1 : 0;
  let phase = completed.length === 3 ? "complete" : lesson === 1 ? "demo" : "act";
  let prediction = "";
  let typedPrediction = "";
  let typedCommand = "";
  let answers = new Map();
  let exampleIndex = 0;
  let transferStep = 0;
  const section = el("section", { class: "rust-desk", lang, dir: lang === "ar" ? "rtl" : "ltr", "aria-label": t("workshop") });
  const stage = el("div", { class: "rust-stage" });
  const promptId = "rust-impulse-" + (++deskNumber);
  const prompt = el("h1", { class: "rust-prompt", id: promptId, "data-rust": "prompt", tabindex: "-1" });
  const surface = el("div", { class: "rust-surface" });
  const scene = el("div", { class: "rust-instrument-host" });
  stage.append(prompt, scene, surface);
  section.append(stage);
  host.append(section);
  const instrument = mountRustInstrument(scene);
  const task = () => tasks[lesson - 1][page];
  const example = () => rustCase(lesson, task().variant);
  const previousSource = () => rustCase(lesson, tasks[lesson - 1][page - 1].variant).source;

  function button(content, role, click, className, attrs = {}) {
    const describes = role === "predict" ? undefined : promptId;
    return el("button", { type: "button", class: className, "data-rust": role, "aria-describedby": describes, click, ...attrs }, content);
  }
  function code(text, className = "rust-source", role = "source") {
    return el("pre", { class: className, "data-rust": role, dir: "ltr" }, el("code", {}, text));
  }
  function focus(selector) {
    surface.querySelector(selector)?.focus({ preventScroll: true });
  }
  function go(next) {
    phase = next;
    render();
  }
  function start(n) {
    lesson = n;
    page = 0;
    answers = new Map();
    prediction = "";
    typedPrediction = "";
    typedCommand = "";
    go(n === 1 ? "demo" : "act");
  }
  function choose(id) {
    const { variant, command } = task();
    prediction = id;
    if (id === expected(lesson, command, variant)) {
      const answer = { variant, command, prediction };
      answers.set(caseKey(lesson, answer), answer);
      const keys = casesFor(lesson);
      if (keys.length === answers.size && completed.length === lesson - 1) {
        const receipt = { lesson, answers: keys.map(key => answers.get(key)) };
        if (validRustReceipt(receipt)) {
          write?.({ completed: [...completed, receipt] });
          completed.push(receipt);
        }
      }
    }
    go("result");
  }
  function inputLine(role, { initial = "", cue, pattern, numeric = false, autoDirection = false, accept }) {
    const inline = role === "edit";
    const attrs = { type: "text", class: inline ? "rust-inline-input" : role === "command" ? "rust-command-input" : "rust-prediction-input",
      "data-rust": role, dir: autoDirection ? "auto" : "ltr", value: initial, maxlength: inline ? 32 : 80,
      "aria-label": t(cue), "aria-describedby": promptId, spellcheck: "false",
      autocapitalize: "off", autocomplete: "off", enterkeyhint: "done", inputmode: numeric ? "numeric" : "text" };
    if (inline) attrs.size = Math.max(initial.length, pattern.length) + 1;
    const input = el("input", attrs);
    const feedback = el("span", { class: "rust-entry-feedback", role: "status" });
    const submit = el("button", { type: inline ? "button" : "submit", class: "rust-apply", "data-rust": "submit",
      "aria-label": t("submit"), title: t("submit") }, "↵");
    const textLine = el(inline ? "span" : "form", { class: inline ? "rust-inline-edit" : "rust-input-line" });
    if (role === "command") textLine.append(el("span", { "aria-hidden": "true", dir: "ltr" }, "$ "));
    textLine.append(input, submit);
    function refresh() {
      submit.disabled = !input.value.trim() || input.value === initial;
      input.removeAttribute("aria-invalid");
      feedback.replaceChildren();
    }
    function send(event) {
      event.preventDefault();
      if (submit.disabled) return;
      if (accept(input.value)) return;
      input.setAttribute("aria-invalid", "true");
      feedback.replaceChildren(t("unseen") + " ", el("bdi", {}, pattern));
      input.focus();
    }
    input.addEventListener("input", refresh);
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.isComposing) send(event);
    });
    if (inline) submit.addEventListener("click", send);
    else textLine.addEventListener("submit", send);
    refresh();
    return { textLine, feedback, input };
  }
  function commandEntry(demoMode) {
    const target = "cargo " + (demoMode ? "run" : task().command);
    const controls = inputLine("command", { cue: "commandName", pattern: target, accept: raw => {
      if (raw.trim().replace(/[ \t]+/g, " ") !== target) return false;
      typedCommand = raw.trim();
      go(demoMode ? "demo-result" : "predict");
      return true;
    }});
    const terminal = el("div", { class: "rust-demo-terminal", dir: "ltr" }, controls.textLine);
    if (!demoMode) surface.append(el("small", {class: "rust-filename", dir: "ltr"}, "src/main.rs"), code(example().source));
    surface.append(el("small", { class: "rust-filename rust-terminal-title" }, t("terminal")), terminal, controls.feedback);
    controls.input.focus({preventScroll: true});
  }
  function editSpec() {
    if (phase === "edit-again") {
      const base = rustCase(2, "immutable").source;
      return { base, at: base.indexOf("count = count + 1;"), token: "count", replacement: "let count" };
    }
    const {token, replacement} = task();
    const base = previousSource();
    return { base, at: base.indexOf(token), token, replacement };
  }
  function edit() {
    const {base, at, token, replacement} = editSpec();
    const entry = inputLine("edit", { initial: token, cue: "edit", pattern: replacement, numeric: /^\d+$/.test(replacement), accept: raw => {
      if (raw !== replacement) return false;
      go(task().variant === "shadowing" && phase === "act" ? "edit-again" : "command");
      return true;
    }});
    const source = el("pre", { class: "rust-source", "data-rust": "source", dir: "ltr" },
      el("code", {}, base.slice(0, at), entry.textLine, base.slice(at + token.length)));
    surface.append(el("small", { class: "rust-filename", dir: "ltr" }, "src/main.rs"), source, entry.feedback);
    entry.input.focus({preventScroll: true});
    entry.input.select();
  }
  function act() {
    if (task().token) edit();
    else commandEntry(false);
  }
  function demoResult() {
    const terminal = surface.querySelector(".rust-demo-terminal");
    terminal.replaceChildren(el("code", { class: "rust-command rust-history", dir: "ltr", "data-rust": "history" }, "$ " + typedCommand),
      code(rustCase(1, "HALLO").stdout, "rust-output", "stdout"));
    surface.querySelector(".rust-entry-feedback")?.remove();
    surface.append(button(t("investigate"), "investigate", () => { typedCommand = ""; go("act"); }, "rust-advance"));
    focus('[data-rust="investigate"]');
  }
  function ask() {
    const q = task().question, pattern = t(formats[q]);
    const entry = inputLine("predict", { cue: "predictionName", pattern, autoDirection: true, numeric: q === "predictCheck", accept: raw => {
      const value = interpretAnswer(q, raw);
      if (value === null) return false;
      typedPrediction = raw.trim();
      choose(value);
      return true;
    }});
    surface.append(el("small", { class: "rust-filename", dir: "ltr" }, "src/main.rs"), code(example().source),
      el("div", { class: "rust-answer-pattern" }, t("pattern") + " · ", el("bdi", {}, pattern)),
      entry.textLine, entry.feedback);
    entry.input.focus({preventScroll: true});
  }
  function advance() {
    if (page === tasks[lesson - 1].length - 1) {
      go("complete");
      return;
    }
    page++;
    prediction = "";
    typedPrediction = "";
    typedCommand = "";
    go("act");
  }
  function result() {
    const { variant, command } = task();
    const { stdout, diagnostic } = example();
    const correct = prediction === expected(lesson, command, variant);
    const text = command === "run" ? stdout : "";
    const terminal = el("div", { class: "rust-result", tabindex: "-1", "data-rust": "result", "data-correct": correct,
      "aria-label": t(correct ? "right" : "wrong"), "aria-describedby": promptId });
    terminal.append(el("small", { class: "rust-filename" }, t(correct ? "right" : "wrong") + " · " + t("model")), el("code", { class: "rust-command-line", dir: "ltr" }, "$ " + typedCommand));
    if (diagnostic) terminal.append(el("p", { class: "rust-diagnostic" }, t("diagnostic") + " · ", el("bdi", { dir: "ltr" }, diagnostic)));
    terminal.append(code(text, "rust-output", "stdout"));
    if (!text) terminal.append(el("span", { class: "rust-empty" }, t("empty")));
    if (command === "build") terminal.append(el("p", { class: "rust-artifact" }, t("artifact"), " · ", el("bdi", { dir: "ltr" }, "target/debug/rust-werkstatt.exe")));
    surface.append(terminal, correct
      ? button(t("nextCase"), "continue", advance, "rust-advance")
      : button(t("retry"), "retry", () => go("predict"), "rust-advance"));
    focus('[data-rust="result"]');
  }
  function finish() {
    const end = el("div", { class: "rust-end" });
    if (lesson < 3) end.append(button(t("next"), "next", () => start(lesson + 1), "rust-advance"));
    end.append(button(t("material"), "material", () => {
      exampleIndex = rustVariants(lesson).indexOf(task().variant);
      transferStep = 0;
      go("transfer");
    }, lesson === 3 ? "rust-advance" : "rust-secondary"));
    surface.append(end);
    focus("button");
  }
  function transfer() {
    const variants = rustVariants(lesson);
    const e = rustCase(lesson, variants[exampleIndex]);
    const file = el("div", { class: "rust-transfer" });
    if (transferStep === 0) {
      file.append(code("cargo new --bin --vcs none --edition 2024 rust-werkstatt\ncd rust-werkstatt", "rust-shell", "setup"));
    } else if (transferStep === 1) {
      file.append(el("a", { download:"main.rs", href:"data:text/plain;charset=utf-8," + encodeURIComponent(e.source), "data-rust":"download" }, t("download")));
    } else {
      file.append(code("cargo run --offline", "rust-shell", "local-command"),
        el("small", {class:"rust-filename"}, t(e.diagnostic ? "diagnostic" : "out")),
        code(e.diagnostic ?? e.stdout.trimEnd(), "rust-output", "expected-local"));
    }
    if (transferStep < 2) {
      file.append(button(t(transferStep === 0 ? "inFolder" : "savedFile"), "transfer-next", () => {transferStep++;render();}, "rust-advance"));
    } else file.append(button(t("back"), "back", () => go("complete"), "rust-advance"));
    const menu = el("details", {}, el("summary", {"data-rust":"review-menu"}, t("more")));
    menu.append(button(t("other"), "other", () => {
      exampleIndex = (exampleIndex + 1) % variants.length;
      transferStep = 1;
      render();
    }, "rust-secondary"),el("small", {class:"rust-filename",dir:"ltr"}, "src/main.rs"),
      code(e.source),el("details", {}, el("summary", {dir:"ltr"}, "Cargo.toml"), code(rustCargoToml, "rust-shell", "manifest")));
    const links = el("div", { class: "rust-links" });
    if (lesson === 3) links.append(el("a", {href:"#lab/inventar"}, t("inventoryLab")));
    links.append(el("a", { href: "https://doc.rust-lang.org/book/" + books[lesson - 1] + ".html", target: "_blank", rel: "noopener noreferrer" }, t("book")));
    for (const cmd of lesson === 1 ? commands : ["run"]) {
      links.append(el("a", { href: "https://doc.rust-lang.org/cargo/commands/cargo-" + cmd + ".html", target: "_blank", rel: "noopener noreferrer", dir: "ltr" }, "cargo " + cmd));
    }
    menu.append(links);
    for (const r of completed) {
      menu.append(button(t("repeat") + " · " + t(titles[r.lesson - 1]), "repeat", () => start(r.lesson), "rust-secondary", { "data-lesson": r.lesson }));
    }
    if (transferStep < 2) menu.append(button(t("back"), "back", () => go("complete"), "rust-secondary"));
    file.append(menu);
    surface.append(file);
    focus(transferStep === 1 ? '[data-rust="download"]' : transferStep === 0 ? '[data-rust="transfer-next"]' : '[data-rust="back"]');
  }
  function render() {
    const item = task();
    section.dataset.lesson = lesson;
    section.dataset.case = phase.startsWith("demo") ? "hello" : caseKey(lesson, item);
    section.dataset.phase = phase;
    let cue = item.cue;
    if (phase === "demo") cue = "greet";
    if (phase === "demo-result") cue = "greeting";
    if (phase === "command") cue = "runEdit";
    if (phase === "edit-again") cue = "secondEdit";
    if (phase === "predict") cue = item.question;
    if (phase === "result") cue = item.explanation;
    if (phase === "complete") cue = lesson === 3 ? "finish" : "passed";
    if (phase === "transfer") cue = ["projectFolder","getSource","testLocally"][transferStep];
    prompt.textContent = t(cue);
    if (phase === "complete" && lesson < 3) prompt.textContent += " · " + t(titles[lesson - 1]);
    if (phase !== "demo-result") surface.replaceChildren();
    const renderers = {demo: () => commandEntry(true), "demo-result": demoResult, act, "edit-again": edit, command: () => commandEntry(false), predict: ask, result, complete: finish, transfer};
    renderers[phase]();
    const demoPhase = phase.startsWith("demo");
    const currentVariant = phase === "act" && item.token ? tasks[lesson - 1][page - 1].variant : phase === "edit-again" ? "immutable" : item.variant;
    instrument.update({lesson, variant: demoPhase ? "HALLO" : currentVariant, command: demoPhase ? "run" : item.command, phase});
    // Keep the new caret visible while the desktop and its instrument stay in place.
    const active = surface.ownerDocument.activeElement;
    if (surface.contains(active)) {
      const field = active.getBoundingClientRect();
      const bounds = surface.getBoundingClientRect();
      if (field.top < bounds.top + 6) surface.scrollTop -= bounds.top + 6 - field.top;
      else if (field.bottom > bounds.bottom - 6) surface.scrollTop += field.bottom - bounds.bottom + 6;
    }
    onCheckpoint?.(completed.length === 3 ? 3 : completed.length || answers.size || phase === "result" ? 2 : 1);
  }
  render();
  const getContext = () => {
    const shown = [];
    const input = surface.querySelector("input");
    if (input?.dataset.rust === "edit") {
      const {base, at, token} = editSpec();
      shown.push(base.slice(0, at) + input.value + base.slice(at + token.length));
    } else {
      const source = surface.querySelector('[data-rust="source"]');
      const output = surface.querySelector('[data-rust="stdout"]');
      if (source && !source.closest("details:not([open])")) shown.push(source.textContent);
      if (phase === "transfer") {
        for (const block of surface.querySelectorAll("pre")) {
          if (block !== source && !block.closest("details:not([open])")) shown.push(block.textContent);
        }
      }
      if (input?.dataset.rust === "command") shown.push("$ " + input.value);
      else if (typedCommand && ["predict", "result", "demo-result"].includes(phase)) shown.push("$ " + typedCommand);
      if (input?.dataset.rust === "predict" && input.value) shown.push(t("picked") + " · " + input.value);
      if (output) shown.push(output.textContent || t("empty"));
      const diagnostic = surface.querySelector(".rust-diagnostic");
      if (diagnostic) shown.push(diagnostic.textContent);
    }
    if (phase === "result") shown.push(t("picked") + " · " + typedPrediction);
    return {task: t(titles[lesson - 1]) + "\n" + prompt.textContent, attempt: [t("model"), ...shown].join("\n")};
  };
  getContext.dispose = () => { instrument.dispose(); section.remove(); };
  return getContext;
}
