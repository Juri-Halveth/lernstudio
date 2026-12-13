import { researchRows, trackRows, lessonRows, revisions, inventory } from './heritage.mjs';
import {replacementFor} from './protection.mjs';
import {arabicLessonTitles} from '../arabic-archive.mjs';
import {lessons as calculationLessons} from './missions.mjs';
import {createResearchLessons} from './research.mjs';
export {replacementFor};
export { revisions, inventory };

const T = (de,en,ar,ru) => ({de,en,ar,ru});
// Learner-facing subjects in teaching order. The pinned source catalogue retains its original titles.
export const readingSubjects = [
  {title:T('Computer und Alltag','Computers and daily life','الحاسوب في الحياة اليومية','Компьютер в повседневной жизни'), tracks:[
    ['einstieg', T('Computer, Dateien und Internet bedienen','Use a computer, files and the web','استخدام الحاسوب والملفات والإنترنت','Работа с компьютером, файлами и интернетом')],
    ['machine', T('Bits, Speicher und Prozessor verstehen','Understand bits, memory and the CPU','فهم البتات والذاكرة والمعالج','Биты, память и работа процессора')],
    ['ki', T('KI nutzen und Antworten prüfen','Use AI and check its answers','استخدام الذكاء الاصطناعي والتحقق من إجاباته','Использование ИИ и проверка его ответов')]
  ]},
  {title:T('Mathematik','Mathematics','الرياضيات','Математика'), tracks:[
    ['math', T('Zahlen, Rechenregeln und Beweise verstehen','Understand numbers, arithmetic and proofs','فهم الأعداد وقواعد الحساب والبراهين','Числа, правила счёта и доказательства')],
    ['matheanfassen', T('Funktionen zeichnen und Messwerte auswerten','Plot functions and interpret measurements','رسم الدوال وتحليل القياسات','Графики функций и анализ измерений')]
  ]},
  {title:T('Programmieren und Systeme','Programming and systems','البرمجة والأنظمة','Программирование и системы'), tracks:[
    ['html', T('Webseiten mit HTML und CSS gestalten','Build web pages with HTML and CSS','بناء صفحات الويب باستخدام HTML وCSS','Создание веб-страниц на HTML и CSS')],
    ['python', T('Mit Python programmieren','Program in Python','البرمجة بلغة Python','Программирование на Python')],
    ['js', T('Mit JavaScript programmieren','Program in JavaScript','البرمجة بلغة JavaScript','Программирование на JavaScript')],
    ['srv', T('Linux und Server im Terminal bedienen','Use the terminal to work with Linux and servers','استخدام الطرفية لإدارة لينكس والخوادم','Работа с Linux и серверами в терминале')],
    ['sec', T('Daten, Konten und Anwendungen schützen','Protect data, accounts and applications','حماية البيانات والحسابات والتطبيقات','Защита данных, аккаунтов и приложений')],
    ['proj', T('Spiele und Programme selbst bauen','Build games and programs','بناء ألعاب وبرامج','Создание игр и программ')]
  ]},
  {title:T('Kommunikation und Marketing','Communication and marketing','التواصل والتسويق','Коммуникация и маркетинг'), tracks:[
    ['mktg', T('Zielgruppen erreichen und Resonanz messen','Reach an audience and measure the response','الوصول إلى الجمهور وقياس استجابته','Как найти аудиторию и измерить отклик')],
    ['seo', T('Webseiten in der Suche sichtbar machen','Help people find a website in search','تحسين ظهور المواقع في نتائج البحث','Видимость сайта в поисковых системах')]
  ]},
  {title:T('Projekte entwickeln und prüfen','Design and test projects','تصميم المشاريع واختبارها','Разработка и проверка проектов'), tracks:[
    ['ideenwerkstatt', T('Aus einer Idee ein Experiment entwickeln','Turn an idea into an experiment','تحويل فكرة إلى تجربة','От идеи к эксперименту')],
    ['atelier', T('Modelle, Software und Aussagen prüfen','Test models, software and claims','اختبار النماذج والبرمجيات والادعاءات','Проверка моделей, программ и утверждений')]
  ]}
];
const tracks = new Map(readingSubjects.flatMap(group => group.tracks));
const subjectByTrack = new Map(readingSubjects.flatMap(group => group.tracks.map(([id]) => [id,group.title])));
const originalTracks = new Map(trackRows.map(([id,de,en,ru,ar]) => [id,T(de,en,ar,ru)]));
const clearTitles = {
  'einstieg-3-1':T('Erste Schritte bei einem langsamen Computer','What to check when a computer slows down','ما الذي تفحصه عندما يصبح الحاسوب بطيئًا','Что проверить, если компьютер стал медленным'),
  'einstieg-3-3':T('Wann ein Neustart bei Computerproblemen hilft','When restarting a computer can help','متى تساعد إعادة تشغيل الحاسوب','При каких сбоях помогает перезагрузка'),
  'einstieg-5-1':T('Programme installieren und unerwünschte Zusätze abwählen','Install a program and skip unwanted extras','تثبيت برنامج وإلغاء اختيار الإضافات غير المرغوبة','Как установить программу без ненужных дополнений'),
  'einstieg-5-3':T('Warum Programme und Windows Updates brauchen','Why applications and Windows need updates','لماذا تحتاج البرامج وويندوز إلى تحديثات','Зачем обновлять программы и Windows'),
  'einstieg-7-1':T('Für jedes Konto ein eigenes Passwort verwenden','Use a different password for each account','استخدام كلمة مرور مختلفة لكل حساب','Зачем каждому аккаунту свой пароль'),
  'einstieg-8-5':T('Warnzeichen für Schadsoftware erkennen und reagieren','Recognize signs of malware and decide what to do','التعرّف على علامات البرمجيات الضارة والتعامل معها','Как распознать признаки вредоносной программы и что делать'),
  'ki-0-q':T('Quiz zu KI-Vorhersagen und festen Regeln','Quiz on AI predictions and fixed rules','اختبار في تنبؤات الذكاء الاصطناعي والقواعد الثابتة','Тест по прогнозам ИИ и фиксированным правилам'),
  'ki-1-q':T('Quiz zu überprüfbaren KI-Aufträgen und Promptvergleichen','Quiz on testable AI tasks and comparing prompts','اختبار في صياغة مهام قابلة للتحقق ومقارنة التعليمات','Тест по проверяемым заданиям для ИИ и сравнению запросов'),
  'ki-2-q':T('Quiz zur Prüfung von KI-Quellen und Antworten','Quiz on checking AI sources and answers','اختبار في التحقق من مصادر الذكاء الاصطناعي وإجاباته','Тест по проверке источников и ответов ИИ'),
  'ki-3-q':T('Quiz zu KI-Codevorschlägen und zur Dokumentensuche','Quiz on AI code suggestions and document retrieval','اختبار في مقترحات الشيفرة بالذكاء الاصطناعي والبحث في الوثائق','Тест по предложениям кода от ИИ и поиску по документам'),
  'machine-3-1':T('Wie der Takt die Arbeit des Prozessors steuert','How clock cycles coordinate a processor','كيف تنظم نبضات الساعة عمل المعالج','Как тактовые импульсы задают работу процессора'),
  'html-1-4':T('Eine HTML-Seite aufbauen und Kommentare einfügen','Build an HTML page and add comments','بناء صفحة HTML وإضافة التعليقات','Как собрать HTML-страницу и добавить комментарии'),
  'html-2-1':T('Wann section und div Inhalte sinnvoll gliedern','When to use section and div in HTML','متى تستخدم section وdiv لتنظيم محتوى HTML','Когда использовать section и div для разметки страницы'),
  'html-9-1':T('Das Grundgerüst einer Website planen und zentrieren','Plan a website layout and center its content','تخطيط بنية موقع وتوسيط محتواه','Как спланировать структуру сайта и выровнять содержимое по центру'),
  'math-1-2':T('Zirkelschluss, endlose Begründung und Grundbegriff unterscheiden','Distinguish circular definitions, infinite regress and basic concepts','التمييز بين التعريف الدائري والتسلسل اللانهائي والمفاهيم الأولية','Круг в определении, бесконечный регресс и исходные понятия'),
  'math-1-5':T('Was die Wahl von Grundbegriffen und Axiomen bewirkt','How the choice of basic concepts and axioms shapes a theory','كيف يؤثر اختيار المفاهيم الأولية والبديهيات في النظرية','Как выбор исходных понятий и аксиом влияет на теорию'),
  'math-1-quiz':T('Quiz zu Definitionen, Grundbegriffen und Axiomen','Quiz on definitions, basic concepts and axioms','اختبار في التعريفات والمفاهيم الأولية والبديهيات','Тест по определениям, исходным понятиям и аксиомам'),
  'math-2-4':T('Warum aus den Rechenregeln 1 + 1 = 2 folgt','Why the rules of arithmetic imply 1 + 1 = 2','لماذا ينتج عن قواعد الحساب أن 1 + 1 = 2','Почему из правил арифметики следует 1 + 1 = 2'),
  'math-3-2':T('Natürliche Zahlen aus Mengen ihrer Vorgänger bilden','Build natural numbers from sets of their predecessors','بناء الأعداد الطبيعية من مجموعات الأعداد السابقة','Как построить натуральное число из множества предшествующих чисел'),
  'math-3-3':T('Von der leeren Menge zur Folge der natürlichen Zahlen','From the empty set to the sequence of natural numbers','من المجموعة الخالية إلى متتالية الأعداد الطبيعية','От пустого множества к последовательности натуральных чисел'),
  'math-3-4':T('Was die Konstruktion von Zahlen aus Mengen erklärt','What constructing numbers from sets explains','ماذا يفسّر بناء الأعداد من المجموعات','Что объясняет построение чисел из множеств'),
  'math-3-quiz':T('Quiz zu natürlichen Zahlen als Mengen','Quiz on natural numbers as sets','اختبار في تمثيل الأعداد الطبيعية بمجموعات','Тест по представлению натуральных чисел множествами'),
  'math-4-quiz':T('Quiz zu Rechenoperationen und ihren Umkehrungen','Quiz on arithmetic operations and their inverses','اختبار في العمليات الحسابية وعملياتها العكسية','Тест по арифметическим операциям и обратным действиям'),
  'math-9-quiz':T('Quiz zu Aussagen und ihrer Verneinung','Quiz on statements and negation','اختبار في العبارات المنطقية ونفيها','Тест по высказываниям и их отрицаниям'),
  'math-10-4':T('Gödels zweiter Unvollständigkeitssatz und Widerspruchsfreiheit','Gödel’s second incompleteness theorem and consistency','مبرهنة غودل الثانية لعدم الاكتمال واتساق الأنظمة','Вторая теорема Гёделя о неполноте и непротиворечивость'),
  'math-10-quiz':T('Quiz zu formalen Systemen und Gödels Sätzen','Quiz on formal systems and Gödel’s theorems','اختبار في الأنظمة الصورية ومبرهنات غودل','Тест по формальным системам и теоремам Гёделя'),
  'math-realität-1':T('Wie aus Buchstaben, Wörtern und Sätzen Bedeutung entsteht','How letters, words and sentences convey meaning','كيف تتكوّن المعاني من الحروف والكلمات والجمل','Как буквы, слова и предложения передают смысл'),
  'math-realität-1-quiz':T('Quiz zur Bedeutung von Zeichen, Wörtern und Sätzen','Quiz on meaning in symbols, words and sentences','اختبار في دلالة الرموز والكلمات والجمل','Тест по смыслу знаков, слов и предложений'),
  'math-realität-2':T('Gegenstände nach Wert oder Identität vergleichen','Compare objects by value or identity','مقارنة الأشياء بحسب قيمتها أو هويتها','Как сравнивать предметы по стоимости и тождеству'),
  'math-realität-2-quiz':T('Quiz zu Gleichheit und Vergleichskriterien','Quiz on equality and comparison criteria','اختبار في المساواة ومعايير المقارنة','Тест по равенству и критериям сравнения'),
  'math-realität-3':T('Wie sich die Dimension der Kochkurve berechnen lässt','How to calculate the dimension of the Koch curve','كيفية حساب بُعد منحنى كوخ','Как вычислить размерность кривой Коха'),
  'math-realität-3-quiz':T('Quiz zur Länge und Dimension der Kochkurve','Quiz on the length and dimension of the Koch curve','اختبار في طول منحنى كوخ وبُعده','Тест по длине и размерности кривой Коха'),
  'math-realität-4':T('Zeit als Koordinate und 0,999… als Grenzwert','Time as a coordinate and 0.999… as a limit','الزمن كإحداثي و0.999… كنهاية لمتتالية','Время как координата и 0,999… как предел'),
  'math-realität-4-quiz':T('Quiz zu Zeitkoordinaten und Grenzwerten','Quiz on time coordinates and limits','اختبار في إحداثيات الزمن ونهايات المتتاليات','Тест по временным координатам и пределам'),
  'math-realität-5':T('Ein Gedankenmodell zum ersten unterscheidbaren Zustand','A thought experiment about the first distinguishable state','تجربة فكرية حول أول حالة يمكن تمييزها','Мысленная модель первого различимого состояния'),
  'math-realität-5-quiz':T('Quiz zu den Annahmen des Modells vom ersten Unterschied','Quiz on the assumptions of the first-distinction model','اختبار في فرضيات نموذج التمييز الأول','Тест по допущениям модели первого различия'),
  'math-realität-6':T('Zwischen zwei reellen Zahlen eine weitere finden','Find a real number between two distinct real numbers','إيجاد عدد حقيقي بين عددين حقيقيين مختلفين','Как найти число между двумя различными действительными числами'),
  'math-realität-6-quiz':T('Quiz zur Dichte reeller Zahlen und zur Grenze einer Analogie','Quiz on the density of real numbers and the limits of an analogy','اختبار في كثافة الأعداد الحقيقية وحدود القياس بالتشابه','Тест по плотности действительных чисел и границам аналогии'),
  'py-3-4':T('Zahlen mit einer Python-Schleife aufsummieren','Sum numbers with a Python loop','جمع الأعداد بحلقة تكرار في Python','Как суммировать числа в цикле Python'),
  'js-3-4':T('Zahlen mit einer JavaScript-Schleife aufsummieren','Sum numbers with a JavaScript loop','جمع الأعداد بحلقة تكرار في JavaScript','Как суммировать числа в цикле JavaScript'),
  'py-3-quiz':T('Quiz zu Python-Schleifen mit range','Quiz on Python loops using range','اختبار في حلقات Python باستخدام range','Тест по циклам Python с range'),
  'js-3-quiz':T('Quiz zu for-Schleifen in JavaScript','Quiz on for loops in JavaScript','اختبار في حلقات for بلغة JavaScript','Тест по циклам for в JavaScript'),
  'py-5-3':T('Mit return einen Wert aus einer Python-Funktion zurückgeben','Return a value from a Python function','إرجاع قيمة من دالة Python باستخدام return','Как вернуть значение из функции Python с помощью return'),
  'js-4-3':T('Mit return einen Wert aus einer JavaScript-Funktion zurückgeben','Return a value from a JavaScript function','إرجاع قيمة من دالة JavaScript باستخدام return','Как вернуть значение из функции JavaScript с помощью return'),
  'py-5-quiz':T('Quiz zu Python-Funktionen und Standardwerten','Quiz on Python functions and default arguments','اختبار في دوال Python والقيم الافتراضية','Тест по функциям Python и значениям аргументов по умолчанию'),
  'js-4-quiz':T('Quiz zu JavaScript-Funktionen und Rückgabewerten','Quiz on JavaScript functions and return values','اختبار في دوال JavaScript والقيم التي تعيدها','Тест по функциям JavaScript и возвращаемым значениям'),
  'js-6-luege':T('In KI-generiertem JavaScript einen Schleifenfehler finden','Find a loop error in AI-generated JavaScript','اكتشاف خطأ في حلقة JavaScript ولّدها الذكاء الاصطناعي','Как найти ошибку цикла в JavaScript-коде, предложенном ИИ'),
  'js-master-4':T('Eine Quiz-App mit Punktestand und lokalem Rekord bauen','Build a quiz app that saves a local high score','بناء تطبيق أسئلة يحسب النقاط ويحفظ أفضل نتيجة محليًا','Как создать викторину с подсчётом очков и сохранением рекорда'),
  'js-master-5':T('Welche Daten JavaScript im Browser lokal speichern kann','Which data JavaScript can store locally in a browser','ما البيانات التي يمكن أن يخزّنها JavaScript محليًا في المتصفح','Какие данные JavaScript может сохранить локально в браузере'),
  'js-master-quiz':T('Quiz zu Ausführungsreihenfolge und Datenspeicherung im Browser','Quiz on execution order and browser storage','اختبار في ترتيب التنفيذ وتخزين البيانات في المتصفح','Тест по порядку выполнения кода и хранению данных в браузере'),
  'py-master-1':T('Räume eines Python-Textspiels als Dictionaries modellieren','Model rooms in a Python text adventure with dictionaries','تمثيل غرف لعبة نصية بقواميس Python','Как описать комнаты текстовой игры словарями Python'),
  'py-master-roentgen':T('Die Rechenschritte hinter einer Python-Zeile verfolgen','Trace the operations behind a line of Python','تتبّع العمليات وراء سطر من شيفرة Python','Как проследить операции за одной строкой Python'),
  'mktg-0-quiz':T('Quiz zu Geschäftskonten und einheitlichen Kontaktdaten','Quiz on business accounts and consistent contact information','اختبار في الحسابات التجارية وتوحيد بيانات الاتصال','Тест по бизнес-аккаунтам и единообразию контактных данных'),
  'mktg-5-2':T('Im Bestellprozess erkennen, wo Kunden abspringen','Find where customers leave the ordering process','تحديد المرحلة التي يغادر فيها العملاء أثناء الطلب','Как определить, на каком этапе клиенты прерывают заказ'),
  'mktg-8-2':T('Eine Kennzahl passend zum Geschäftsziel wählen','Choose a metric that matches a business goal','اختيار مؤشر قياس يناسب هدف النشاط التجاري','Как подобрать показатель под цель бизнеса'),
  'mktg-8-4':T('Aus Messwerten eine Änderung ableiten und prüfen','Use measurements to choose and test a change','استخدام القياسات لاختيار تعديل واختباره','Как по данным выбрать изменение и проверить результат'),
  'mktg-9-quiz':T('Quiz zu Gewinnschwelle, Kundenkosten und Wiederkäufen','Quiz on break-even, customer acquisition costs and repeat purchases','اختبار في نقطة التعادل وتكلفة اكتساب العملاء وتكرار الشراء','Тест по точке безубыточности, затратам на привлечение и повторным покупкам'),
  'seo-4-1':T('Prüfen, warum eine Webseite in der Google-Suche fehlt','Check why a page is missing from Google Search','فحص أسباب غياب صفحة عن نتائج بحث Google','Как проверить, почему страница отсутствует в поиске Google'),
  'seo-5-quiz':T('Quiz zu mobiler Indexierung und kanonischen URLs','Quiz on mobile indexing and canonical URLs','اختبار في فهرسة صفحات الجوال وعناوين URL الأساسية','Тест по мобильной индексации и каноническим URL'),
  'seo-8-4':T('Versprechen zur Sichtbarkeit in KI-Antworten beurteilen','Assess claims about visibility in AI answers','تقييم الوعود المتعلقة بالظهور في إجابات الذكاء الاصطناعي','Как оценивать обещания видимости в ответах ИИ'),
  'seo-10-quiz':T('Quiz zu lokalen Suchergebnissen und Unternehmensprofilen','Quiz on local search results and business profiles','اختبار في نتائج البحث المحلي وملفات الأنشطة التجارية','Тест по местной поисковой выдаче и профилям компаний'),
  'srv-0-4':T('Im Terminal eine Startseite schreiben und wieder einlesen','Write and read back a home page in the terminal','كتابة صفحة رئيسية من الطرفية وقراءة محتواها','Как записать и прочитать главную страницу в терминале'),
  'srv-1-1':T('Wozu man ein Terminal bei der Serververwaltung braucht','Why server administrators use a terminal','لماذا تُستخدم الطرفية في إدارة الخوادم','Для чего нужен терминал при работе с сервером'),
  'srv-4-1':T('Warum dasselbe Programm auf Rechnern unterschiedlich läuft','Why the same program can behave differently on two machines','لماذا قد يختلف سلوك البرنامج نفسه بين حاسوبين','Почему одна программа может работать по-разному на двух компьютерах'),
  'srv-6-2':T('Öffentliche und geheime Stripe-Schlüssel unterscheiden','Distinguish publishable and secret Stripe keys','التمييز بين مفاتيح Stripe القابلة للنشر والمفاتيح السرية','Как различать публичные и секретные ключи Stripe'),
  'srv-6-4':T('Eine Zahlung serverseitig per Webhook bestätigen','Confirm payment on the server with a webhook','تأكيد الدفع على الخادم باستخدام Webhook','Как подтвердить платёж на сервере через вебхук'),
  'srv-6-13':T('Zahlung, Erstattung und Zugangsrechte im Shop simulieren','Simulate a shop payment, refund and access rights','محاكاة الدفع واسترداد المال وصلاحيات الوصول في متجر','Моделирование оплаты, возврата и прав доступа в магазине'),
  'srv-8-1':T('Befehle mit cron zu festen Zeiten starten','Run commands on a schedule with cron','جدولة تشغيل الأوامر باستخدام cron','Как запускать команды по расписанию с cron'),
  'proj-1-1':T('Die Zellregeln in Conways Spiel des Lebens anwenden','Apply the cell rules in Conway’s Game of Life','تطبيق قواعد الخلايا في لعبة الحياة لكونواي','Как применять правила клеток в «Жизни» Конвея'),
  'proj-1-2':T('Lebende Nachbarn einer Zelle im Gitter zählen','Count a cell’s live neighbors on the grid','عدّ الجيران الأحياء لخلية على الشبكة','Как посчитать живых соседей клетки на сетке'),
  'proj-1-3':T('Die nächste Generation in Conways Spiel des Lebens berechnen','Compute the next generation in Conway’s Game of Life','حساب الجيل التالي في لعبة الحياة لكونواي','Как вычислить следующее поколение в «Жизни» Конвея'),
  'proj-1-4':T('Conways Spiel des Lebens in Python animieren','Animate Conway’s Game of Life in Python','تحريك لعبة الحياة لكونواي باستخدام Python','Как анимировать «Жизнь» Конвея на Python'),
  'matheanfassen-5-2':T('Wie das Verschieben einer Parabel ihre Nullstellen verändert','How shifting a parabola changes its roots','كيف تغيّر إزاحة القطع المكافئ جذوره','Как сдвиг параболы меняет её нули'),
  'matheanfassen-master-quiz':T('Quiz zu Funktionstypen, Graphen und Nullstellen','Quiz on function types, graphs and roots','اختبار في أنواع الدوال ورسومها البيانية وجذورها','Тест по типам функций, графикам и нулям'),
  'proj-0-2':T('Im Tetris-Gitter prüfen, ob ein Stein anstößt','Detect collisions on a Tetris board','اكتشاف اصطدام القطع على لوحة تتريس','Как проверить столкновение фигуры на поле тетриса'),
  'proj-0-3':T('Einen Tetris-Stein durch Matrixrotation um 90° drehen','Rotate a Tetris piece by 90° using its matrix','تدوير قطعة تتريس بزاوية 90 درجة بتدوير مصفوفتها','Как повернуть фигуру тетриса на 90° с помощью матрицы'),
  'proj-2-2':T('In Snake den Kopf bewegen und die Schlange wachsen lassen','Move the head and grow the snake in Snake','تحريك الرأس وإطالة الثعبان في لعبة Snake','Как двигать голову и увеличивать длину змейки'),
  'proj-2-3':T('In Snake Zusammenstöße mit Wand und Körper erkennen','Detect wall and self-collisions in Snake','اكتشاف اصطدام الثعبان بالجدار أو بجسمه','Как проверять столкновения змейки со стеной и с собой'),
  'proj-4-1':T('Das Spielfeld für Drei gewinnt im Code darstellen','Represent a tic-tac-toe board in code','تمثيل لوحة لعبة إكس أو في الشيفرة','Как представить поле для крестиков-ноликов в коде'),
  'proj-4-2':T('Die acht Gewinnlinien bei Drei gewinnt prüfen','Check the eight winning lines in tic-tac-toe','فحص خطوط الفوز الثمانية في لعبة إكس أو','Как проверить восемь выигрышных линий в крестиках-ноликах'),
  'proj-4-3':T('Ein volles Spielfeld bei Drei gewinnt erkennen','Detect a full board in tic-tac-toe','اكتشاف امتلاء لوحة إكس أو','Как определить, что поле для крестиков-ноликов заполнено'),
  'proj-4-4':T('Einen gültigen Spielzug bei Drei gewinnt ausführen','Implement a legal move in tic-tac-toe','تنفيذ نقلة صحيحة في لعبة إكس أو','Как выполнить допустимый ход в крестиках-ноликах'),
  'proj-5-2':T('Offene Aufgaben in einer Aufgabenliste zählen','Count unfinished tasks in a to-do list','عدّ المهام غير المكتملة في قائمة المهام','Как посчитать незавершённые дела в списке задач'),
  'proj-5-3':T('Eine Aufgabe abhaken und wieder öffnen','Mark a task complete and reopen it','وضع علامة على اكتمال مهمة وإعادة فتحها','Как отметить задачу выполненной и снова её открыть'),
  'proj-5-4':T('Der Aufgabenliste einen neuen Eintrag hinzufügen','Add a new item to a to-do list','إضافة بند جديد إلى قائمة المهام','Как добавить новую задачу в список дел'),
  'proj-6-1':T('Länge und Zeichenvorrat für einen Passwortgenerator festlegen','Choose a length and character set for a password generator','تحديد الطول ومجموعة المحارف لمولّد كلمات مرور','Как задать длину и набор символов для генератора паролей'),
  'proj-6-3':T('Die Zeichenauswahl für einen Passwortgenerator programmieren','Program the character selection for a password generator','برمجة اختيار المحارف لمولّد كلمات المرور','Как запрограммировать выбор символов в генераторе паролей'),
  'proj-7-1':T('Schere, Stein und Papier als Zahlen darstellen','Represent rock, paper and scissors as numbers','تمثيل الحجر والورق والمقص بأعداد','Как представить камень, ножницы и бумагу числами'),
  'proj-7-2':T('Den Gewinner bei Schere, Stein, Papier berechnen','Calculate the winner in rock, paper, scissors','حساب الفائز في لعبة حجر ورقة مقص','Как определить победителя в игре «Камень, ножницы, бумага»'),
  'proj-7-3':T('Den Computer bei Schere, Stein, Papier zufällig wählen lassen','Generate the computer’s move in rock, paper, scissors','توليد اختيار عشوائي للحاسوب في لعبة حجر ورقة مقص','Как сделать случайный ход компьютера в игре «Камень, ножницы, бумага»'),
  'proj-master-1':T('Quizfragen mit Antwortmöglichkeiten als Daten speichern','Store quiz questions and answer options as data','تخزين أسئلة الاختبار وخيارات الإجابة في بنية بيانات','Как хранить вопросы и варианты ответов в структуре данных'),
  'proj-master-2':T('In einer Quiz-App die gewählte Antwort prüfen','Check the selected answer in a quiz app','فحص الإجابة المختارة في تطبيق أسئلة','Как проверить выбранный ответ в приложении-викторине'),
  'proj-master-3':T('In einer Quiz-App die Punktzahl in Prozent berechnen','Calculate a percentage score in a quiz app','حساب النتيجة المئوية في تطبيق أسئلة','Как вычислить процент правильных ответов в викторине'),
  'math-2-quiz':T('Quiz zu Nachfolgern und der Rechnung 1 + 1 = 2','Quiz on successors and why 1 + 1 = 2','اختبار في العدد التالي ولماذا 1 + 1 = 2','Тест по следующему числу и равенству 1 + 1 = 2'),
  'math-3-1':T('Warum die leere Menge für die Null stehen kann','Why the empty set can represent zero','لماذا يمكن أن تمثّل المجموعة الخالية الصفر','Почему пустое множество может обозначать ноль'),
  'math-8-quiz':T('Quiz zu Zufallsereignissen und dem Gesetz der großen Zahlen','Quiz on random events and the law of large numbers','اختبار في الأحداث العشوائية وقانون الأعداد الكبيرة','Тест по случайным событиям и закону больших чисел'),
  'atelier-4-denken':T('Eine Beobachtung anhand zweier Erklärungen beurteilen','Evaluate an observation using two explanations','تقييم ملاحظة بالاستعانة بتفسيرين','Как оценить наблюдение с помощью двух объяснений'),
  'ideenwerkstatt-0-2':T('Die Herkunft einer gespeicherten Nutzerpräferenz prüfen','Check the source of a saved user preference','التحقق من مصدر تفضيل محفوظ للمستخدم','Как проверить происхождение сохранённого предпочтения пользователя'),
  'ideenwerkstatt-0-3':T('Eine Projektübergabe bei vorübergehender Abwesenheit planen','Plan a project handover during someone’s absence','التخطيط لتسليم مشروع عند غياب أحد أفراده مؤقتًا','Как спланировать передачу проекта при временном отсутствии участника'),
  'einstieg-0-1':T('Was ein Computer mit Anweisungen macht','How a computer follows instructions','كيف ينفّذ الحاسوب التعليمات','Как компьютер выполняет инструкции'),
  'einstieg-0-2':T('Geräte und Anschlüsse erkennen','Identify devices and their connections','التعرّف على الأجهزة ومنافذها','Как различать устройства и разъёмы'),
  'einstieg-0-3':T('Den Computer starten und Startprobleme prüfen','Start a computer and check startup problems','تشغيل الحاسوب وفحص مشكلات بدء التشغيل','Как включить компьютер и проверить причину сбоя'),
  'einstieg-0-4':T('Programme auf dem Desktop und im Startmenü finden','Find apps on the desktop and in the Start menu','العثور على البرامج على سطح المكتب وفي قائمة ابدأ','Как найти программы на рабочем столе и в меню «Пуск»'),
  'einstieg-0-quiz':T('Computerteile und Bedienung erkennen','Identify computer parts and controls','التعرّف على أجزاء الحاسوب وأدوات التحكم','Как распознать части компьютера и элементы управления'),
  'html-0-magie':T('Wie der Browser geschriebene Anweisungen umsetzt','How a browser interprets written instructions','كيف يفسّر المتصفح التعليمات المكتوبة','Как браузер интерпретирует записанные инструкции'),
  'machine-0-fetch-decode-execute':T('Wie ein Prozessor Befehle liest und ausführt','How a CPU reads and executes instructions','كيف يقرأ المعالج التعليمات وينفذها','Как процессор читает и выполняет команды'),
  'machine-1-1':T('Die zwei Zustände eines Bits unterscheiden','Distinguish the two states of a bit','التمييز بين حالتي البت','Два состояния одного бита'),
  'machine-1-3':T('Warum Computer mit 0 und 1 rechnen','Why computers use zeros and ones','لماذا يستخدم الحاسوب الصفر والواحد','Почему компьютеры используют нули и единицы'),
  'machine-2-1':T('Wie Daten in Speicherzellen liegen','How memory cells hold data','كيف تخزّن خلايا الذاكرة البيانات','Как данные хранятся в ячейках памяти'),
  'math-0-1':T('Zahlen von ihren Schreibweisen unterscheiden','Distinguish numbers from their written forms','التمييز بين الأعداد وطرق كتابتها','Число и способы его записи'),
  'math-0-2':T('Ziffer, Zahlwort und Anzahl unterscheiden','Distinguish a numeral, a number word and a quantity','التمييز بين رمز العدد واسمه والكمية التي يمثلها','Цифра, числительное и количество'),
  'math-0-3':T('Gleiche Anzahlen in verschiedenen Gruppen erkennen','Recognize equal quantities in different groups','تمييز المجموعات المتساوية في العدد','Как распознать равные количества в разных группах'),
  'math-0-5':T('Wo mathematische Definitionen beginnen','Where mathematical definitions begin','من أين تبدأ التعريفات الرياضية','С чего начинаются математические определения'),
  'math-1-1':T('Die Voraussetzungen einer Definition finden','Find what a definition assumes','اكتشاف ما يفترضه التعريف','Как выявить предпосылки определения')
};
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
  const originalTitle = T(de,en||titleAdditions[id]?.[0],arabicLessonTitles[id]||titleAdditions[id]?.[1],ru||titleAdditions[id]?.[2]);
  return {
    id,track,trackId:track,trackTitle:tracks.get(track),
    title:adapted?.title || clearTitles[id] || originalTitle,
    searchNames: [subjectByTrack.get(track), originalTracks.get(track), ...(!adapted && clearTitles[id] ? [originalTitle] : [])],
    url:route(id),revision:revisions.studio,
    ...(adapted?{replacement:adapted.canonicalId}:{}),
    ...(variant ? {variant:{url:route(id,true),revision:revisions.portal}} : {})
  };
});
export const archive = library;

// Group only authored, identical replacements. Similar questions or shared
// tools alone are insufficient. Keep the first published ID as the entry point.
const replacements=new Map();
for(const entry of library){
  if(!entry.replacement)continue;
  if(!replacements.has(entry.replacement))replacements.set(entry.replacement,[]);
  replacements.get(entry.replacement).push(entry);
}
export const earlierStations=[...replacements.values()].filter(group=>group.length>1);
export const earlierIds=new Set(earlierStations.flatMap(group=>group.slice(1).map(entry=>entry.id)));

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
