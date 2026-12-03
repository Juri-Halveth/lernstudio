// Each entry gives the reason, an action using the learner’s own materials, and a way to check it.
const practice = {
  "bash-location": {
    de: ["Der Pfad verrät dir, wo deine nächste Datei landen würde.", "Öffne unter Windows Git Bash oder am Mac oder Linux-PC ein Terminal. Zeige mit pwd deinen aktuellen Ordner an.", "Wechsle mit cd .. eine Ebene nach oben und lies den Pfad erneut. Welcher Teil ist weggefallen?"],
    en: ["The path tells you where your next file would be saved.", "Open Git Bash on Windows or Terminal on a Mac or Linux PC. Use pwd to see your current folder.", "Move up one level with cd .. and check the path again. Which part disappeared?"],
    ar: ["يخبرك المسار أين سيُحفظ ملفك التالي.", "افتح Git Bash في ويندوز أو الطرفية في ماك أو لينكس. اعرض المجلد الحالي بالأمر pwd.", "اصعد مجلدًا واحدًا بالأمر cd .. ثم اعرض المسار مرة أخرى. أي جزء اختفى؟"],
    ru: ["Путь подсказывает, куда попадёт новый файл.", "Открой Git Bash в Windows или терминал в macOS либо Linux. Посмотри текущую папку командой pwd.", "Поднимись на уровень выше командой cd .. и снова посмотри путь. Какая часть исчезла?"]
  },
  "bash-list": {
    de: ["Eine Ordnerliste hilft dir zu prüfen, ob eine Datei am erwarteten Ort liegt.", "Lege in deinem persönlichen Ordner über den Dateimanager einen neuen Übungsordner an. Erstelle darin die Datei hallo.txt.", "Öffne dort ein Terminal. Liste mit ls die Namen auf und vergleiche sie mit dem Dateifenster."],
    en: ["Listing a folder lets you check that a file arrived where you expected.", "In your home folder, use the file manager to create a fresh practice folder. Create hallo.txt inside it.", "Open a terminal there. List the names with ls and compare them with the file manager."],
    ar: ["تعرض قائمة المجلد ما إذا كان ملفك في المكان المتوقع.", "أنشئ بمدير الملفات مجلد تدريب جديدًا في مجلدك الشخصي. أنشئ داخله ملفًا باسم hallo.txt.", "افتح الطرفية في مجلد التدريب. اعرض الأسماء بالأمر ls وقارنها بما تراه في مدير الملفات."],
    ru: ["Список файлов помогает проверить, на месте ли сохранённая работа.", "Создай в домашней папке новую учебную папку через файловый менеджер. Создай в ней hallo.txt.", "Открой терминал в учебной папке. Выведи имена командой ls и сравни их с окном файлового менеджера."]
  },
  "bash-mkdir": {
    de: ["In einem eigenen Ordner findest du später alle Dateien eines Projekts wieder.", "Öffne Git Bash oder ein Terminal in deinem persönlichen Übungsordner. Suche mit ls einen noch freien Namen, etwa sternkarte.", "Lege den Ordner mit mkdir und deinem Namen an. Öffne den Dateimanager und suche den leeren Ordner."],
    en: ["A project folder keeps the pieces of your work together.", "Open Git Bash or a terminal in your own practice folder. Use ls to find an unused name, such as starmap.", "Create the folder with mkdir followed by the name you picked. Find the empty folder in the file manager."],
    ar: ["يجمع مجلد المشروع ملفات عملك في مكان واحد.", "افتح Git Bash أو الطرفية داخل مجلد تدريبك. اعرض الأسماء بالأمر ls واختر اسمًا غير مستخدم مثل stars.", "اكتب mkdir ثم مسافة ثم الاسم الذي اخترته. ابحث عن المجلد الفارغ في مدير الملفات."],
    ru: ["В отдельной папке проще найти все части проекта.", "Открой Git Bash или терминал в своей учебной папке. Посмотри список командой ls и выбери свободное имя, например stars.", "Введи mkdir, пробел и выбранное имя. Найди новую пустую папку в файловом менеджере."]
  },
  "bash-enter": {
    de: ["Eine neue Datei entsteht im Arbeitsordner des Programms.", "Erstelle in deinem Übungsordner im Dateimanager einen Unterordner namens fotos. Öffne im übergeordneten Ordner ein Terminal.", "Wechsle mit cd fotos hinein. Prüfe mit pwd die letzte Pfadkomponente. Mit cd .. kommst du zurück."],
    en: ["Your working folder determines where a program creates a new file by default.", "Use the file manager to make a subfolder called fotos in your practice folder. Open a terminal in the parent folder.", "Enter it with cd fotos. Check the last part of pwd’s output. Return with cd .."],
    ar: ["يحدد مجلد العمل مكان إنشاء الملف عندما تذكر اسمه فقط.", "أنشئ بمدير الملفات مجلدًا فرعيًا باسم fotos داخل مجلد التدريب. افتح الطرفية في المجلد الأب.", "ادخل المجلد بالأمر cd fotos. تحقّق من آخر جزء من ناتج pwd. للعودة اكتب cd .."],
    ru: ["От рабочей папки зависит, где появится файл, если указано только его имя.", "В учебной папке создай через файловый менеджер подпапку fotos. Открой терминал в родительской папке.", "Перейди в подпапку командой cd fotos. Сверь конец пути в выводе pwd. Вернись командой cd .."]
  },
  "bash-json": {
    de: ["In einer JSON-Datei können mehrere Programme dieselben Einstellungen lesen.", "Erstelle im Texteditor eine neue Datei lampe.json. Trage in eine Zeile {\"name\":\"Mond\",\"stufe\":1} ein und speichere sie als reinen Text.", "Öffne sie erneut. Ändere den Namen in Stern und die Stufe auf 3. Behalte die Anführungszeichen um den Namen bei."],
    en: ["A JSON file lets several programs read the same settings.", "Create a new plain-text file named lampe.json. Enter {\"name\":\"Moon\",\"level\":1} on one line and save it.", "Reopen it. Change the name to Star and the level to 3. Keep the quotation marks around the name."],
    ar: ["يسمح ملف JSON لعدة برامج بقراءة الإعدادات نفسها.", "أنشئ ملفًا نصيًا جديدًا باسم lampe.json. اكتب فيه {\"name\":\"Moon\",\"level\":1} في سطر واحد واحفظه.", "افتحه مرة أخرى. غيّر الاسم إلى Star والمستوى إلى 3. أبقِ علامتي الاقتباس حول الاسم."],
    ru: ["Разные программы могут читать одни и те же настройки из JSON-файла.", "Создай текстовый файл lampe.json. Введи в одну строку {\"name\":\"Moon\",\"level\":1} и сохрани как обычный текст.", "Открой его снова. Измени имя на Star, уровень на 3. Оставь кавычки вокруг имени."]
  },
  "bash-read": {
    de: ["Ein Blick in die gespeicherte Datei zeigt, ob die letzte Änderung angekommen ist.", "Schreibe im Texteditor einen kurzen Gruß in die neue Datei gruss.txt. Speichere sie in deinem Übungsordner.", "Öffne in diesem Ordner ein Terminal. Gib cat gruss.txt ein und vergleiche die Zeile mit deinem Text."],
    en: ["Reading the saved file tells you whether your latest edit reached it.", "Write a greeting in a new text file called gruss.txt. Save it in your practice folder.", "Open a terminal in that folder. Type cat gruss.txt and compare the printed line with your greeting."],
    ar: ["توضح قراءة الملف المحفوظ إن كان تعديلك الأخير قد وصل إليه.", "اكتب تحية قصيرة في ملف نصي جديد باسم gruss.txt. احفظه في مجلد التدريب.", "افتح الطرفية في ذلك المجلد واكتب cat gruss.txt. قارن السطر الظاهر بالتحية التي كتبتها."],
    ru: ["Прочитав сохранённый файл, можно увидеть, попала ли в него последняя правка.", "Напиши приветствие в новом текстовом файле gruss.txt и сохрани его в учебной папке.", "Открой там терминал и введи cat gruss.txt. Сравни появившуюся строку со своим текстом."]
  },
  "bash-python-file": {
    de: ["Ein Schlüssel hilft Python, aus mehreren Werten genau den gewünschten zu holen.", "Starte Python 3 auf deinem Rechner. Gib daten = {\"stadt\":\"Bern\",\"tage\":4} ein und drücke die Eingabetaste.", "Probiere nacheinander print(daten[\"stadt\"]) und print(daten[\"tage\"]). Welcher Schlüssel liefert Text, welcher eine Zahl?"],
    en: ["A key tells Python which of several stored values you want.", "Start Python 3 on your computer. Type daten = {\"stadt\":\"Bern\",\"tage\":4} and press Enter.", "Try print(daten[\"stadt\"]) and then print(daten[\"tage\"]). Which key returns text and which returns a number?"],
    ar: ["يحدد المفتاح لبايثون أي قيمة تريدها من بين القيم المخزنة.", "شغّل Python 3 على حاسوبك. أدخل daten = {\"stadt\":\"Bern\",\"tage\":4} واضغط مفتاح الإدخال.", "جرّب print(daten[\"stadt\"]) ثم print(daten[\"tage\"]). أي مفتاح يعرض نصًا وأيهما يعرض عددًا؟"],
    ru: ["Ключ указывает Python, какое значение достать из нескольких.", "Запусти Python 3. Введи daten = {\"stadt\":\"Bern\",\"tage\":4} и нажми Enter.", "Попробуй print(daten[\"stadt\"]), затем print(daten[\"tage\"]). По какому ключу выводится текст, а по какому число?"]
  },
  "bash-python-run": {
    de: ["Ein gespeichertes Skript lässt sich nach einer Änderung erneut ausführen.", "Speichere in deinem Übungsordner eine neue Textdatei gruss.py mit der Zeile print(\"Hallo!\").", "Öffne dort das Terminal. Starte die Datei mit python3 gruss.py (unter Windows auch py -3 gruss.py). Ändere den Gruß, speichere und starte erneut."],
    en: ["A saved script can be run again after an edit.", "In your practice folder, save a new text file gruss.py containing the line print(\"Hello!\").", "In that folder, run python3 gruss.py in the terminal (on Windows you can also use py -3 gruss.py). Change the greeting, save and run it again."],
    ar: ["يمكنك تشغيل السكربت المحفوظ مرة أخرى بعد تعديله.", "احفظ في مجلد التدريب ملفًا نصيًا جديدًا باسم gruss.py يحتوي على السطر print(\"مرحبا!\").", "افتح الطرفية هناك وشغّل python3 gruss.py (أو py -3 gruss.py في ويندوز). غيّر التحية واحفظ الملف وشغّله مجددًا."],
    ru: ["Сохранённый скрипт можно изменить и запустить снова.", "В учебной папке сохрани новый текстовый файл gruss.py с одной строкой print(\"Привет!\").", "Открой там терминал и выполни python3 gruss.py (в Windows также подойдёт py -3 gruss.py). Измени приветствие, сохрани и запусти снова."]
  },
  "bash-node-file": {
    de: ["Der Name hinter dem Punkt wählt eine Eigenschaft eines JavaScript-Objekts aus.", "Öffne auf einem Rechner mit Node.js ein Terminal und gib node ein. Tippe const lampe = {farbe:\"blau\",stufe:3} und drücke Enter.", "Gib erst lampe.farbe, dann lampe.stufe ein. Vergleiche die Ausgaben. Mit .exit verlässt du Node."],
    en: ["The name after a dot selects one property of a JavaScript object.", "On a computer with Node.js, type node in a terminal. Enter const lamp = {color:\"blue\",level:3} and press Enter.", "Type lamp.color and then lamp.level. Compare the outputs. Type .exit to leave Node."],
    ar: ["الاسم بعد النقطة يختار خاصية واحدة من كائن جافاسكربت.", "على حاسوب فيه Node.js اكتب node في الطرفية. أدخل const lamp = {color:\"blue\",level:3} واضغط مفتاح الإدخال.", "أدخل lamp.color ثم lamp.level وقارن الناتجين. اكتب .exit للخروج."],
    ru: ["Имя после точки выбирает одно свойство объекта JavaScript.", "На компьютере с Node.js введи в терминале node. Набери const lamp = {color:\"blue\",level:3} и нажми Enter.", "Введи lamp.color, затем lamp.level. Сравни ответы. Для выхода введи .exit."]
  },
  "bash-node-run": {
    de: ["Mit Node.js kann ein kleines Werkzeug direkt im Terminal rechnen.", "Speichere die Zeile console.log(4 * 3) als neue Textdatei plaetze.mjs in deinem Übungsordner.", "Öffne dort ein Terminal mit Node.js. Starte node plaetze.mjs. Ändere die Zahl der Reihen, speichere und vergleiche die neue Ausgabe."],
    en: ["Node.js can run a small calculator right in the terminal.", "Save console.log(4 * 3) in a new plain-text file called seats.mjs in your practice folder.", "With Node.js installed, run node seats.mjs in that folder. Change the number of rows, save and compare the new output."],
    ar: ["يستطيع Node.js تشغيل آلة حاسبة صغيرة في الطرفية.", "احفظ console.log(4 * 3) في ملف نصي جديد باسم seats.mjs داخل مجلد التدريب.", "مع توفر Node.js شغّل node seats.mjs من ذلك المجلد. غيّر عدد الصفوف واحفظ الملف ثم قارن الناتج الجديد."],
    ru: ["Node.js позволяет запустить маленький калькулятор прямо в терминале.", "Сохрани console.log(4 * 3) в новом текстовом файле seats.mjs в учебной папке.", "Если установлен Node.js, выполни там node seats.mjs. Измени число рядов, сохрани файл и сравни новый вывод."]
  },
  "bash-frames": {
    de: ["Einzelbilder zeigen, in welchem Moment ein Zeichen den Empfänger erreicht.", "Lade animation.sh aus dem Bash-Kurs herunter. Öffne Bash im Downloadordner und spiele die Folge mit bash animation.sh --play ab.", "Gib die Bilder mit der im Lernraum geübten Option einzeln aus. Suche zwei Nachbarzeilen, in denen dasselbe Zeichen erst unterwegs und dann rechts zu sehen ist."],
    en: ["Still frames reveal when a character reaches its destination.", "Download animation.sh from the Bash course. Open Bash in the download folder and play the sequence with bash animation.sh --play.", "Print the frames using the option you practised in the lesson. Find two adjacent lines where one character moves from the channel to the receiver."],
    ar: ["تبيّن اللقطات المفردة متى يصل الحرف إلى الطرف المستقبِل.", "نزّل animation.sh من درس Bash. افتح Bash في مجلد التنزيلات وشغّل الحركة بالأمر bash animation.sh --play.", "اعرض اللقطات بالخيار الذي جرّبته في الدرس. ابحث عن سطرين متجاورين يظهر فيهما الحرف أولًا في القناة ثم عند المستقبِل."],
    ru: ["Отдельные кадры показывают, в какой момент символ дошёл до получателя.", "Скачай animation.sh из курса Bash. Открой Bash в папке загрузок и запусти анимацию командой bash animation.sh --play.", "Выведи кадры с помощью параметра из урока. Найди две соседние строки, где один символ сначала в канале, а затем у получателя."]
  },
  "fusion-label": {
    de: ["Beim Packen siehst du an einer Marke, was du schon gezählt hast.", "Lege einige Stifte und einen Radiergummi auf den Tisch. Schiebe beim Zählen jeden Stift genau einmal auf die andere Seite.", "Zähle die verschobenen Stifte erneut. Wenn dein Ergebnis abweicht, suche nach einem übersprungenen oder doppelt gezählten Stück."],
    en: ["A marker helps you see what you have already counted while packing.", "Put some pencils and an eraser on the table. As you count, slide each pencil to the other side exactly once.", "Count the moved pencils again. If the totals differ, look for something skipped or counted twice."],
    ar: ["توضح لك العلامة ما سبق أن عددته عند تجهيز حقيبتك.", "ضع بضعة أقلام وممحاة على الطاولة. حرّك كل قلم إلى الجهة الأخرى مرة واحدة وأنت تعدّه.", "أعد عدّ الأقلام التي حرّكتها. إذا اختلف العدد، فابحث عن قلم تجاوزته أو عددته مرتين."],
    ru: ["Метка помогает при сборе вещей увидеть, что уже посчитано.", "Положи на стол несколько карандашей и ластик. При счёте передвигай каждый карандаш на другую сторону ровно один раз.", "Пересчитай передвинутые карандаши. Если ответы различаются, поищи пропущенный или посчитанный дважды предмет."]
  },
  "fusion-share": {
    de: ["So erkennst du beim Verteilen, wann alle gleich viel haben und etwas übrig bleibt.", "Stelle zwei Schalen auf und verteile acht Spielsteine abwechselnd auf beide. Vergleiche die Mengen.", "Nimm alles zurück und versuche es mit neun Steinen. Lege zur Seite, was du nicht mehr gleich verteilen kannst."],
    en: ["When sharing supplies, you can see when everyone has the same amount and what is left.", "Set out two bowls and deal eight counters into them, alternating bowls. Compare the amounts.", "Start again with nine counters. Set aside anything you cannot share evenly."],
    ar: ["عند توزيع الأدوات يمكنك معرفة متى تساوت الحصص وكم بقي.", "ضع وعاءين ووزّع ثماني قطع لعب عليهما بالتناوب. قارن عدد القطع في كل وعاء.", "أعد التجربة بتسع قطع. ضع جانبًا ما تعذّر توزيعه بالتساوي."],
    ru: ["При раздаче видно, когда порции равны и сколько осталось.", "Поставь две миски и разложи по очереди восемь фишек. Сравни количество в мисках.", "Начни заново с девятью фишками. Отложи то, что нельзя раздать поровну."]
  },
  "fusion-control": {
    de: ["Änderst du eine Bedingung allein, kannst du zwei Versuche sinnvoll vergleichen.", "Lege denselben Gegenstand vor eine Lampe und markiere seinen Platz und den Platz der Lampe. Zeichne den Schatten auf Papier nach.", "Rücke nur die Lampe näher heran und zeichne erneut. Notiere, was du geändert hast und was mit dem Schatten geschieht."],
    en: ["Changing one condition at a time makes two trials easier to compare.", "Put an object in front of a lamp. Mark the positions of both. Trace the shadow on paper.", "Move just the lamp closer and trace the shadow again. Record what you moved and what happened to the shadow."],
    ar: ["يسهّل تغيير عامل واحد في كل مرة المقارنة بين تجربتين.", "ضع جسمًا أمام مصباح وحدد موضعيهما. ارسم حدود الظل على ورقة.", "قرّب المصباح وحده وارسم الظل من جديد. اكتب ما الذي غيّرته وماذا حدث للظل."],
    ru: ["Два опыта проще сравнить, когда за один раз меняется одно условие.", "Поставь предмет перед лампой. Отметь места предмета и лампы. Обведи тень на бумаге.", "Передвинь ближе только лампу и снова обведи тень. Запиши, что ты изменил и что произошло с тенью."]
  },
  "fusion-measure": {
    de: ["Eine abgebrochene Linealkante stört kaum, wenn du Start und Ende abliest.", "Lege einen Buntstift an ein Lineal. Beginne bei der 2-cm-Marke und notiere beide Endpunkte in Millimetern.", "Ziehe den Startwert vom Endwert ab. Verschiebe den Stift zur Null und kontrolliere das Ergebnis."],
    en: ["You can still use a ruler with a chipped end if you read both endpoints.", "Place a pencil at the 2 cm mark on a ruler. Write down both endpoint readings in millimetres.", "Subtract the start reading from the end reading. Move the pencil to zero to check the result."],
    ar: ["يمكنك استخدام مسطرة متآكلة الحافة إذا قرأت موضعي البداية والنهاية.", "ضع بداية قلم عند علامة 2 سم على المسطرة. سجّل موضعي طرفيه بالمليمترات.", "اطرح قراءة البداية من قراءة النهاية. حرّك القلم إلى علامة الصفر للتحقق من النتيجة."],
    ru: ["Линейкой со сколотым краем можно пользоваться, если считать по двум отметкам.", "Положи начало карандаша у отметки 2 см. Запиши в миллиметрах обе отметки у его концов.", "Вычти начальное значение из конечного. Для проверки передвинь карандаш к нулевой отметке."]
  },
  "fusion-index": {
    de: ["Mit der richtigen Position findest du in einer Messliste einen bestimmten Gegenstand wieder.", "Lege vier Gegenstände in eine Reihe. Schreibe ihre Längen in derselben Reihenfolge auf vier Zettel.", "Beschrifte die Plätze wie in Python mit 0, 1, 2 und 3. Suche über einen Platz die passende Länge und miss am Gegenstand nach."],
    en: ["A position in a list lets you find the measurement for a specific object.", "Line up four objects. Write their lengths on four slips in the same order.", "Label their positions 0, 1, 2 and 3, as in Python. Pick a position, read its value and measure the matching object to check."],
    ar: ["يساعدك موضع العنصر في القائمة على إيجاد القياس الخاص به.", "رتّب أربعة أشياء في صف. اكتب أطوالها على أربع قصاصات بالترتيب نفسه.", "رقّم المواضع كما في بايثون بالأعداد 0 و1 و2 و3. اختر موضعًا واقرأ قيمته ثم قِس الجسم المقابل للتحقق."],
    ru: ["По позиции в списке можно найти измерение нужного предмета.", "Выложи в ряд четыре предмета. Запиши их длину на четырёх листочках в том же порядке.", "Пронумеруй места как в Python числами 0, 1, 2 и 3. Выбери место, прочитай длину и проверь её линейкой."]
  },
  "fusion-function": {
    de: ["Wer den Anfang und die Änderung pro Tag kennt, kann eine Vorhersage prüfen.", "Lege drei Münzen als Startvorrat hin. Spiele vier Tage durch und lege pro Tag eine Münze dazu. Schreibe den Stand jedes Tages auf.", "Verdecke den letzten Wert. Sage ihn mit Startvorrat und Tageszuwachs voraus, dann decke ihn auf."],
    en: ["Knowing a starting value and a daily change lets you test a prediction.", "Start with three coins. Act out four days, adding one coin each day. Write down the total for each day.", "Cover the last entry. Predict it using the starting amount and daily increase, then uncover it."],
    ar: ["تساعدك قيمة البداية والتغير اليومي على اختبار توقع.", "ابدأ بثلاث قطع نقدية. مثّل أربعة أيام وأضف قطعة في كل يوم. سجّل المجموع لكل يوم.", "غطِّ القيمة الأخيرة وتوقّعها من قيمة البداية والزيادة اليومية، ثم اكشفها وقارن."],
    ru: ["Начальное значение и прирост за день позволяют проверить прогноз.", "Начни с трёх монет. Разыграй четыре дня, добавляя по монете в день. Запиши итог каждого дня.", "Закрой последнюю запись. Предскажи её по начальному запасу и дневному приросту, затем проверь."]
  },
  "fusion-layout": {
    de: ["Auf einem Plakat sollen andere verstehen, was sie selbst ausprobieren können.", "Falte ein Blatt in drei Felder. Schreibe eine Frage hinein, zeichne darunter dein Messergebnis und ergänze eine Einladung zum Ausprobieren.", "Zeige das Blatt jemandem und frage, was der erste Handgriff wäre. Ändere die Einladung, wenn sie unklar ist."],
    en: ["A good poster helps someone work out what to try for themselves.", "Fold a sheet into three panels. Add a question, a sketch of your measurement and an invitation to try it.", "Show it to someone and ask what they would do first. Rewrite the invitation if that first action is unclear."],
    ar: ["يساعد الملصق القارئ على فهم ما يستطيع تجربته بنفسه.", "اطوِ ورقة إلى ثلاثة أقسام. اكتب سؤالًا وارسم نتيجة قياسك ثم أضف دعوة إلى التجربة.", "اعرض الورقة على شخص واسأله عن أول شيء سيفعله. عدّل الدعوة إذا كانت الخطوة الأولى غامضة."],
    ru: ["Плакат помогает читателю понять, что он может попробовать сам.", "Сложи лист на три части. Напиши вопрос, зарисуй результат измерения и пригласи читателя попробовать.", "Покажи лист другому человеку и спроси, что он сделал бы первым. Если это неясно, перепиши приглашение."]
  },
  "fusion-rate": {
    de: ["Prozent machen Anteile vergleichbar, wenn Gruppen unterschiedlich groß sind.", "Zeichne zehn Kreise und färbe vier davon. Schreibe den Anteil als Bruch auf.", "Zeichne zwanzig Kreise mit demselben Anteil. Überlege, wie viele von hundert Kreisen dann farbig wären."],
    en: ["Percentages let you compare shares in groups of different sizes.", "Draw ten circles and shade four. Write the shaded share as a fraction.", "Draw twenty circles with the same shaded share. Work out how many would be shaded out of a hundred."],
    ar: ["تسهّل النسبة المئوية مقارنة الحصص بين مجموعات مختلفة الحجم.", "ارسم عشر دوائر ولوّن أربعًا منها. اكتب الحصة الملوّنة على شكل كسر.", "ارسم عشرين دائرة ولوّن النسبة نفسها. فكّر كم دائرة ستلوّن من أصل مئة."],
    ru: ["Проценты помогают сравнить доли в группах разного размера.", "Нарисуй десять кружков, закрась четыре. Запиши закрашенную долю дробью.", "Нарисуй двадцать кружков с той же закрашенной долей. Сколько было бы закрашено из ста?"]
  },
  "stage-01-a": {
    de: ["Ein eindeutiges Etikett hilft dir, mehrere Kisten auseinanderzuhalten.", "Gib zwei Schachteln unterschiedliche Namen. Lege in beide gleich viele Gegenstände.", "Schreibe die beiden Namen auf einzelne Zeilen. Lässt sich aus einer Zeile allein schon der Inhalt ablesen?"],
    en: ["A clear label helps you tell similar boxes apart.", "Give two boxes different names and put the same number of things in each.", "Write each name on a separate line. Can you tell from the line alone what is inside?"],
    ar: ["يساعدك ملصق واضح على التمييز بين صندوقين متشابهين.", "سمِّ صندوقين باسمين مختلفين وضع في كل منهما العدد نفسه من الأشياء.", "اكتب كل اسم في سطر مستقل. هل يكشف السطر وحده عما في الصندوق؟"],
    ru: ["По этикетке удобно различать похожие коробки.", "Дай двум коробкам разные имена и положи в каждую одинаковое число вещей.", "Запиши каждое имя на отдельной строке. Можно ли по одной строке узнать содержимое?"]
  },
  "stage-01-b": {
    de: ["Mit Anzahl und Ort kannst du eine Sammlung später wieder überprüfen.", "Gib zwei Bücherstapeln Namen. Berühre beim Zählen jeden Buchrücken genau einmal.", "Notiere neben jedem Namen die Anzahl. Bitte jemanden, einen Stapel anhand deiner Notiz zu prüfen."],
    en: ["Recording a count and its location makes a collection easier to check later.", "Name two stacks of books. Touch each spine exactly once as you count.", "Write the count next to each stack name. Ask someone to check one stack against your note."],
    ar: ["تسجيل العدد والمكان يسهّل التحقق من المجموعة لاحقًا.", "سمِّ مجموعتين من الكتب. المس كعب كل كتاب مرة واحدة وأنت تعدّه.", "دوّن العدد بجوار اسم كل مجموعة. اطلب من شخص التحقق من إحداهما اعتمادًا على ملاحظتك."],
    ru: ["Если записать количество и место, коллекцию можно пересчитать позже.", "Дай имена двум стопкам книг. При счёте касайся каждого корешка один раз.", "Запиши количество рядом с именем стопки. Попроси кого-нибудь проверить одну стопку по записи."]
  },
  "stage-02-a": {
    de: ["Eine Vorratsliste kann nach einem Einkauf mit dem tatsächlichen Bestand verglichen werden.", "Zähle die Stifte in einem Becher. Schreibe den Startwert auf. Lege welche dazu und notiere die Änderung mit Pluszeichen.", "Nimm einen heraus und notiere die Änderung mit Minuszeichen. Berechne den Endwert und zähle zur Kontrolle."],
    en: ["You can check a stock list against what is really there after a delivery.", "Count the pencils in a cup and record the starting amount. Add some and record how many with a plus sign.", "Take one out and record the change with a minus sign. Calculate the new total and count to check."],
    ar: ["يمكنك مقارنة قائمة المخزون بالكمية الفعلية بعد وصول دفعة.", "عُدّ الأقلام في كوب واكتب العدد الأول. أضف بعضها وسجّل عددها مع علامة الجمع.", "أخرج قلمًا وسجّل التغيّر بعلامة الطرح. احسب العدد النهائي ثم عُدّ الأقلام للتحقق."],
    ru: ["Запись запасов после пополнения можно сверить с тем, что есть на самом деле.", "Посчитай карандаши в стакане и запиши начальное число. Добавь несколько и запиши прибавку со знаком плюс.", "Вынь один и запиши изменение со знаком минус. Вычисли остаток и пересчитай для проверки."]
  },
  "stage-02-b": {
    de: ["Beim Umräumen ändert sich der Inhalt jeder Kiste, obwohl der Gesamtvorrat gleich bleiben kann.", "Verteile Münzen auf zwei Schalen. Notiere die beiden Mengen und ihre Summe.", "Schiebe Münzen von einer Schale in die andere. Zähle beide neu und vergleiche die Summen."],
    en: ["Moving supplies changes each box’s contents even when the total stays the same.", "Divide some coins between two bowls. Record each count and their total.", "Move some coins from one bowl to the other. Count both bowls again and compare the totals."],
    ar: ["عند نقل الأشياء تتغيّر محتويات كل صندوق وقد يبقى المجموع كما هو.", "وزّع قطعًا نقدية بين وعاءين. سجّل العدد في كل منهما ثم المجموع.", "انقل بعض القطع من وعاء إلى الآخر. أعد العدّ وقارن المجموعين."],
    ru: ["При перекладывании меняется запас в каждой коробке, хотя общий запас может сохраниться.", "Разложи монеты по двум мискам. Запиши оба количества и их сумму.", "Переложи несколько монет из одной миски в другую. Снова пересчитай обе и сравни суммы."]
  },
  "stage-03-a": {
    de: ["Beim Packen voller Päckchen musst du den Rest mitführen.", "Lege elf Bauklötze bereit. Bilde Päckchen aus je drei Klötzen und lege die übrigen daneben.", "Schreibe auf, wie viele volle Päckchen und wie viele einzelne Klötze es gibt. Rechne daraus die Ausgangszahl zurück."],
    en: ["When packing full sets, you also need to track the leftovers.", "Take eleven blocks. Make packs of three and place any leftovers beside them.", "Record the number of full packs and loose blocks. Use both counts to reconstruct the starting amount."],
    ar: ["عند تجهيز رزم كاملة تحتاج أيضًا إلى تسجيل القطع الباقية.", "خذ أحد عشر مكعبًا واصنع رزمًا من ثلاثة مكعبات. ضع ما بقي جانبًا.", "اكتب عدد الرزم الكاملة والقطع المفردة. استخدم العددين لحساب الكمية الأصلية."],
    ru: ["При упаковке по наборам нужно учитывать остаток.", "Возьми одиннадцать кубиков. Собери наборы по три, остальные положи рядом.", "Запиши число полных наборов и отдельных кубиков. Восстанови по этим числам исходное количество."]
  },
  "stage-03-b": {
    de: ["Bei einem Rezept hilft eine kleinere Einheit, eine Menge genau zu halbieren.", "Miss 100 mL Wasser in einem Messbecher ab. Berechne die Hälfte und gieße diesen Wert in einen zweiten Messbecher.", "Lies beide Skalen auf Augenhöhe ab. Vergleiche die Mengen und rechne sie wieder zusammen."],
    en: ["A smaller unit helps you halve an amount when following a recipe.", "Measure 100 mL of water in a measuring cup. Work out half and pour that amount into a second measuring cup.", "Read both scales at eye level. Compare the amounts and add them back together."],
    ar: ["تساعدك الوحدة الأصغر على تقسيم كمية في وصفة إلى نصفين بدقة.", "قِس 100 مل من الماء بكوب قياس. احسب نصف الكمية وصبّه في كوب قياس ثانٍ.", "اقرأ التدريجين على مستوى العين. قارن الكميتين ثم اجمعهما."],
    ru: ["Меньшая единица измерения помогает точно поделить порцию в рецепте.", "Отмерь 100 мл воды в мерном стакане. Вычисли половину и перелей столько во второй мерный стакан.", "Посмотри на обе шкалы на уровне глаз. Сравни объёмы и сложи их."]
  },
  "stage-04-a": {
    de: ["Je nachdem, wie du einen Papierstapel teilst, ändern sich unterschiedliche Maße.", "Lege acht gleich große Blätter aufeinander. Teile den Stapel ohne Falten in zwei gleich hohe Stapel.", "Vergleiche Länge, Breite und Blattzahl pro Stapel. Wiederhole die Teilung und notiere, welches Maß sich jeweils halbiert."],
    en: ["How you divide a stack of paper determines which measurements change.", "Stack eight sheets of the same size. Without folding, divide them into two equally tall stacks.", "Compare the length, width and number of sheets per stack. Divide again and record which quantity halves each time."],
    ar: ["تتغيّر أبعاد مختلفة بحسب طريقة تقسيم رزمة الورق.", "ضع ثماني أوراق متساوية فوق بعضها. قسّمها دون طي إلى رزمتين متساويتي الارتفاع.", "قارن الطول والعرض وعدد الأوراق في كل رزمة. كرّر التقسيم وسجّل أي كمية تنخفض إلى النصف."],
    ru: ["От способа разделить стопку бумаги зависит, какие размеры изменятся.", "Сложи восемь одинаковых листов в стопку. Не сгибая, раздели её на две равные по высоте.", "Сравни длину, ширину и число листов в каждой. Раздели ещё раз и запиши, что уменьшается вдвое."]
  },
  "stage-04-b": {
    de: ["Die gewählte Einheit entscheidet, ob du eine halbe Strecke als ganze Zahl angeben kannst.", "Zeichne eine 7 cm lange Linie. Halbiere die Strecke und markiere den Mittelpunkt.", "Miss vom Anfang zur Mitte. Schreibe denselben Abstand einmal in Zentimetern und einmal in Millimetern auf."],
    en: ["Your unit determines whether half a length can be recorded as a whole number.", "Draw a 7 cm line. Divide the length in half and mark the midpoint.", "Measure from the start to the midpoint. Write the same distance once in centimetres and once in millimetres."],
    ar: ["تحدد وحدة القياس إن كان نصف المسافة يُكتب عددًا صحيحًا.", "ارسم خطًا بطول 7 سم. اقسم المسافة إلى نصفين وحدد نقطة المنتصف.", "قِس من البداية إلى المنتصف. اكتب المسافة نفسها مرة بالسنتيمترات ومرة بالمليمترات."],
    ru: ["От единицы измерения зависит, можно ли записать половину длины целым числом.", "Начерти отрезок длиной 7 см. Подели его поровну и отметь середину.", "Измерь расстояние от начала до середины. Запиши его в сантиметрах, затем в миллиметрах."]
  },
  "stage-05-a": {
    de: ["Ein Ordnername mit Leerzeichen muss im Terminal als ein Name ankommen.", "Erstelle im Dateimanager in deinem Übungsordner einen neuen Ordner namens Meine Bilder. Öffne im übergeordneten Ordner Git Bash oder ein Terminal.", "Gib cd \"Meine Bilder\" ein und prüfe den Pfad mit pwd. Vergleiche den letzten Teil mit dem Namen im Dateimanager."],
    en: ["A folder name that contains a space needs to reach the terminal as one name.", "In the file manager, create a folder called My Pictures inside your practice folder. Open a terminal in the practice folder.", "Enter cd \"My Pictures\" and check the path with pwd. Compare its last part with the folder name in the file manager."],
    ar: ["يجب أن يصل اسم المجلد الذي يحتوي على مسافة إلى الطرفية كاسم واحد.", "أنشئ بمدير الملفات مجلدًا باسم My Pictures داخل مجلد تدريبك. افتح الطرفية في مجلد التدريب.", "أدخل cd \"My Pictures\" وافحص المسار بالأمر pwd. قارن آخر جزء منه بالاسم في مدير الملفات."],
    ru: ["Имя папки с пробелом должно попасть в терминал как одно имя.", "В учебной папке создай через файловый менеджер папку с именем Мои фото. Открой терминал в учебной папке.", "Введи cd \"Мои фото\" и проверь путь командой pwd. Сравни конец пути с именем в файловом менеджере."]
  },
  "stage-05-b": {
    de: ["Bei Etiketten gehört eine führende Null manchmal zum Namen.", "Schreibe im Texteditor die Kennung 0042 in eine neue Datei etikett.txt. Speichere und schließe sie.", "Öffne sie erneut. Vergleiche Zeichen für Zeichen mit deiner ursprünglichen Kennung und prüfe die Zahl der Zeichen."],
    en: ["On some labels the leading zeros are part of the name.", "In a text editor, write the code 0042 in a new file called label.txt. Save it and close it.", "Reopen it. Compare each character with the original code and check the number of characters."],
    ar: ["في بعض الملصقات تُعد الأصفار في بداية الرمز جزءًا من الاسم.", "اكتب الرمز 0042 في ملف نصي جديد باسم label.txt. احفظه ثم أغلقه.", "افتحه من جديد. قارن كل محرف بالرمز الأصلي وتحقق من عدد المحارف."],
    ru: ["У номера на этикетке нули в начале могут быть частью обозначения.", "Введи код 0042 в новом текстовом файле label.txt. Сохрани и закрой его.", "Открой его снова. Сверь код посимвольно с исходным и проверь число символов."]
  },
  "stage-06-a": {
    de: ["Eine Messnotiz lässt sich später verstehen, wenn Gegenstand, Werkzeug und Einheit dabeistehen.", "Miss die Breite eines Hefts mit einem Lineal. Notiere Heft, Uhrzeit, Wert, Einheit und welches Lineal du benutzt hast.", "Ergänze den Abstand zwischen zwei Strichen. Miss noch einmal und prüfe, ob beide Ablesungen zusammenpassen."],
    en: ["A measurement makes sense later when you record the object, tool and unit.", "Measure a notebook’s width with a ruler. Record which notebook, the time, the value, the unit and the ruler you used.", "Add the distance between two adjacent marks. Measure again and compare the readings."],
    ar: ["يبقى القياس مفهومًا لاحقًا إذا دوّنت الشيء المقاس والأداة والوحدة.", "قِس عرض دفتر بمسطرة. اكتب أي دفتر قست والوقت والقيمة والوحدة والمسطرة المستخدمة.", "أضف المسافة بين علامتين متجاورتين. قِس ثانية وقارن القراءتين."],
    ru: ["Позже легче понять измерение, если записаны предмет, инструмент и единица.", "Измерь линейкой ширину тетради. Запиши, какую тетрадь ты измерял, время, значение, единицу и линейку.", "Добавь расстояние между соседними делениями. Измерь ещё раз и сравни показания."]
  },
  "stage-06-b": {
    de: ["Beim Größenvergleich müssen die Zahlen dieselbe Größe in derselben Einheit ausdrücken.", "Miss zwei Stifte. Notiere die erste Länge in Zentimetern, die zweite in Millimetern.", "Rechne beide Längen in dieselbe Einheit um. Lege die Stifte nebeneinander und prüfe deine Reihenfolge."],
    en: ["To compare sizes, the numbers need to measure the same thing in the same unit.", "Measure two pencils. Record one length in centimetres and the other in millimetres.", "Convert both to the same unit. Lay the pencils side by side to check your ordering."],
    ar: ["لمقارنة الأحجام ينبغي أن تعبّر الأعداد عن الكمية نفسها وبالوحدة نفسها.", "قِس قلمين. سجّل طول الأول بالسنتيمترات وطول الثاني بالمليمترات.", "حوّل الطولين إلى الوحدة نفسها. ضع القلمين جنبًا إلى جنب وتحقق من ترتيبك."],
    ru: ["Для сравнения чисел нужна одна и та же величина в одинаковых единицах.", "Измерь два карандаша. Запиши длину первого в сантиметрах, второго в миллиметрах.", "Переведи обе длины в одну единицу. Положи карандаши рядом и проверь свой порядок."]
  },
  "stage-07-a": {
    de: ["Bei einer Messreihe hat ein ausgelassener Eintrag eine andere Bedeutung als eine gemessene Null.", "Stelle zwei Becher auf. Sieh in den ersten, lasse den zweiten zugedeckt. Trage für jeden Becher ein, wie viele Steine du darin sehen konntest oder ob die Messung fehlt.", "Hebe den Deckel ab. Ersetze den fehlenden Wert durch das Zählergebnis. Welche Aussage kannst du erst jetzt treffen?"],
    en: ["In a series of measurements, a missing entry and a measured zero mean different things.", "Set out two cups. Look inside the first and keep the second covered. For each cup, record the number of counters you observed or mark the measurement as missing.", "Lift the cover and replace the missing entry with your count. What can you say now that you could not say before?"],
    ar: ["الخانة التي لم تُقَس تختلف في معناها عن قياس قيمته صفر.", "ضع كوبين. انظر داخل الأول واترك الثاني مغطّى. سجّل لكل كوب عدد القطع التي رأيتها فيه أو اكتب أن القياس مفقود.", "ارفع الغطاء واستبدل الخانة المفقودة بالعدد الذي أحصيته. ماذا يمكنك قوله الآن؟"],
    ru: ["Пропуск в ряду измерений и измеренный ноль означают разное.", "Поставь две чашки. Загляни в первую, вторую оставь закрытой. Для каждой запиши число увиденных фишек или отметь, что измерения нет.", "Сними крышку и впиши результат подсчёта вместо пропуска. Какой вывод теперь возможен?"]
  },
  "stage-07-b": {
    de: ["Ein Gegenbeispiel kann zeigen, dass eine Regel für eine ganze Sammlung zu weit geht.", "Lege mehrere Stifte verschiedener Länge hin. Behaupte probeweise, alle seien länger als dein Zeigefinger.", "Vergleiche jeden Stift mit dem Finger. Wenn einer die Bedingung verfehlt, formuliere eine Aussage, die zu deinen Beobachtungen passt."],
    en: ["A single counterexample can show that a rule for a whole collection is too broad.", "Lay out pencils of different lengths. As a trial claim, say that all of them are longer than your index finger.", "Compare each pencil with your finger. If one fails the rule, write a claim that fits your observations."],
    ar: ["قد يبيّن مثال مضاد واحد أن القاعدة التي عمّمتها على المجموعة أوسع مما ينبغي.", "ضع أمامك أقلامًا بأطوال مختلفة. افترض للتجربة أن جميعها أطول من سبابتك.", "قارن كل قلم بإصبعك. إذا وجدت قلمًا يخالف الشرط، فاكتب وصفًا يلائم ما لاحظته."],
    ru: ["Одного контрпримера достаточно, чтобы увидеть слишком широкое обобщение.", "Разложи карандаши разной длины. Для проверки предположи, что каждый длиннее указательного пальца.", "Сравни каждый карандаш с пальцем. Если найдёшь исключение, сформулируй утверждение, которое подходит к наблюдениям."]
  },
  "stage-08-a": {
    de: ["Ein Zeilenzähler kann eine Einkaufsliste zählen, wenn jeder Eintrag eine abgeschlossene Zeile bekommt.", "Gib in Bash den Befehl printf \"Brot\\nReis\\nTee\\n\" ein. Achte auf die drei Zeilen.", "Wiederhole den Befehl und hänge | wc -l an. Entferne danach nur das letzte \\n und vergleiche die Zählung."],
    en: ["A line counter can count a shopping list when each item ends with a newline.", "In Bash type printf \"Bread\\nRice\\nTea\\n\". Look at the three printed lines.", "Repeat the command with | wc -l added at the end. Then remove only the last \\n and compare the count."],
    ar: ["يستطيع عدّاد الأسطر عدّ قائمة مشتريات إذا انتهى كل بند بمحرف سطر جديد.", "اكتب في Bash الأمر printf \"Bread\\nRice\\nTea\\n\". لاحظ الأسطر الثلاثة الناتجة.", "كرّر الأمر وأضف | wc -l في نهايته. احذف بعد ذلك آخر \\n فقط وقارن العدد."],
    ru: ["Счётчик строк может посчитать покупки, если после каждой записан перевод строки.", "В Bash введи printf \"Bread\\nRice\\nTea\\n\". Посмотри на три выведенные строки.", "Повтори команду, добавив в конце | wc -l. Затем убери только последний \\n и сравни результат."]
  },
  "stage-08-b": {
    de: ["Ein Zähler kann null melden, wenn der Dateiöffner gar keine Daten bekommen hat.", "Öffne Bash in einem leeren Übungsordner. Gib cat fehlt.txt | wc -l ein. Suche die Zahl und die getrennte Fehlermeldung.", "Gib als nächsten Befehl direkt echo \"${PIPESTATUS[@]}\" ein. Der erste Wert gehört zu cat, der zweite zu wc. Vergleiche beide."],
    en: ["A count of zero can appear when the file reader never received any data.", "Open Bash in an empty practice folder. Enter cat missing.txt | wc -l. Look for both the number and the separate error message.", "Immediately enter echo \"${PIPESTATUS[@]}\" as your next command. The first status belongs to cat and the second to wc. Compare them."],
    ar: ["قد يعرض العدّاد صفرًا عندما يتعذّر على قارئ الملفات جلب أي بيانات.", "افتح Bash في مجلد تدريب فارغ. أدخل cat missing.txt | wc -l وابحث عن العدد وعن رسالة الخطأ المنفصلة.", "اكتب بعده مباشرة echo \"${PIPESTATUS[@]}\". القيمة الأولى تخص cat والثانية تخص wc. قارن بينهما."],
    ru: ["Счётчик может показать ноль, если первой команде вообще не удалось прочитать данные.", "Открой Bash в пустой учебной папке. Введи cat missing.txt | wc -l. Найди число и отдельное сообщение об ошибке.", "Сразу после этого введи echo \"${PIPESTATUS[@]}\". Первый код завершения относится к cat, второй к wc. Сравни их."]
  },
  "stage-09-a": {
    de: ["Wenn zwei Berichte dieselbe Quelle haben, kannst du den Ursprung einer Nachricht besser einschätzen.", "Miss die Länge eines Gegenstands einmal. Schreibe das Ergebnis auf und fertige zwei Abschriften an.", "Vermerke auf jeder Abschrift, woher der Wert stammt. Miss ein zweites Mal und kennzeichne diesen Wert als eigene Messung."],
    en: ["Knowing when reports share a source helps you trace where a number came from.", "Measure an object once. Record the length and make two copies of that entry.", "Mark the source on each copy. Measure again and label that result as a separate observation."],
    ar: ["معرفة أن تقريرين يشتركان في مصدر تساعدك على تتبّع أصل العدد.", "قِس طول جسم مرة واحدة وسجّل النتيجة. انسخ السجل مرتين.", "اكتب على كل نسخة مصدر القيمة. قِس ثانية وسجّل القراءة الجديدة بوصفها قياسًا مستقلًا عن النسخ."],
    ru: ["Если у записей общий источник, это полезно знать при проверке числа.", "Один раз измерь предмет. Запиши длину и сделай две копии этой записи.", "На каждой копии укажи источник. Измерь предмет ещё раз и пометь новый результат как отдельное измерение."]
  },
  "stage-09-b": {
    de: ["Ein Dateiabdruck hilft dir zu erkennen, ob eine gespeicherte Fassung verändert wurde.", "Schreibe einen Satz in die neue Datei probe.txt. Öffne Git Bash in ihrem Ordner und notiere die Ausgabe von sha256sum probe.txt.", "Füge im Texteditor ein Ausrufezeichen hinzu und speichere. Berechne den Abdruck erneut. Vergleiche die Werte bei gleich gebliebenem Dateinamen."],
    en: ["A file fingerprint helps you spot changes to a saved version.", "Write a sentence in a new file named probe.txt. Open Git Bash in that folder and record the output of sha256sum probe.txt.", "Add an exclamation mark in the editor and save. Compute the fingerprint again. Compare the values for the same file name."],
    ar: ["تساعدك بصمة الملف على رصد تغيير طرأ على نسخة محفوظة.", "اكتب جملة في ملف جديد باسم probe.txt. افتح Git Bash في مجلده وسجّل ناتج sha256sum probe.txt.", "أضف علامة تعجب في المحرر واحفظ الملف. احسب البصمة ثانية وقارن القيمتين مع بقاء اسم الملف نفسه."],
    ru: ["По отпечатку файла можно заметить изменение сохранённой версии.", "Запиши предложение в новый файл probe.txt. Открой Git Bash в его папке и запиши вывод sha256sum probe.txt.", "Добавь в редакторе восклицательный знак и сохрани файл. Ещё раз вычисли отпечаток и сравни значения для того же имени файла."]
  },
  "stage-10-a": {
    de: ["Bei einer Zustimmung ist wichtig, auf welchen genauen Wortlaut sie sich bezieht.", "Schreibe auf einen Zettel einen erfundenen Messwert und den Zusatz „für die Klasse“. Markiere den vollständigen Text, den du geprüft hast.", "Schreibe eine zweite Fassung mit „für das Plakat“. Vergleiche die markierten Wörter. Welche Fassung war Gegenstand deiner Prüfung?"],
    en: ["An approval refers to specific wording, so you need to know exactly which text was reviewed.", "Write a made-up measurement and the words “for the class” on paper. Mark the entire text you reviewed.", "Write a second version with “for the poster”. Compare the marked words. Which version did you actually review?"],
    ar: ["عند الموافقة يهم أن تعرف الصياغة الدقيقة التي شملتها الموافقة.", "اكتب قياسًا خياليًا وعبارة «للصف» على ورقة. حدّد النص الكامل الذي راجعته.", "اكتب نسخة ثانية فيها عبارة «للملصق». قارن الكلمات المحددة. أي نسخة راجعتها فعلًا؟"],
    ru: ["Когда кто-то одобряет текст, важно знать его точную формулировку.", "Напиши на бумаге выдуманный результат измерения и слова «для класса». Отметь весь проверенный текст.", "Сделай второй вариант со словами «для плаката». Сверь отмеченные слова. Какой вариант ты действительно проверял?"]
  },
  "stage-10-b": {
    de: ["Die Herkunft einer Nachricht und das Recht zur Freigabe sind zwei getrennte Fragen.", "Schreibe auf zwei Karten „Lektor kann lesen“ und „Redaktion darf veröffentlichen“. Lege die Nachricht „Bitte veröffentlichen“ zur ersten Karte.", "Nenne zuerst den erkennbaren Absender und dann die für die Entscheidung zuständige Rolle. Wechsle die Karte und prüfe beide Antworten erneut."],
    en: ["Who sent a message and who may approve publication are two separate questions.", "Write two role cards: “Reader can read” and “Editor may publish”. Place the message “Please publish” beside the reader’s card.", "Name the identified sender, then the role that may decide. Switch cards and check both answers again."],
    ar: ["تحديد مرسل الرسالة ومعرفة من يملك إذن النشر مسألتان منفصلتان.", "اكتب بطاقتين: «القارئ يستطيع القراءة» و«المحرر يملك إذن النشر». ضع رسالة «يرجى النشر» بجانب بطاقة القارئ.", "اذكر المرسل المحدد أولًا ثم الدور المخوّل باتخاذ القرار. بدّل البطاقة وافحص الإجابتين مجددًا."],
    ru: ["Кто отправил сообщение и кто вправе разрешить публикацию — два разных вопроса.", "Напиши на карточках «Читатель может читать» и «Редактор может публиковать». Положи сообщение «Прошу опубликовать» к карточке читателя.", "Назови отправителя, а затем роль, которая вправе решить. Замени карточку и проверь оба ответа ещё раз."]
  },
  "stage-11-a": {
    de: ["Wenn sich ein Preis ändert, müssen nur die Rechnungen mit diesem Preis neu berechnet werden.", "Male zwei Kassenbons. Setze auf einen nur Äpfel und auf den anderen nur Birnen. Notiere die Stückpreise und rechne die Summen aus.", "Korrigiere den Apfelpreis. Markiere zuerst den betroffenen Bon, rechne nach und prüfe, ob die zweite Summe gleich bleibt."],
    en: ["When a price changes, only calculations using that price need updating.", "Draw two receipts, one for apples and one for pears. Record unit prices and calculate each total.", "Correct the apple price. Mark the affected receipt first, recalculate and see whether the other total stays the same."],
    ar: ["عند تغيير سعر يلزم تحديث الحسابات التي تستخدم ذلك السعر.", "ارسم إيصالين، أحدهما للتفاح والآخر للإجاص. اكتب سعر الحبة واحسب المجموع لكل إيصال.", "صحّح سعر التفاح. حدّد الإيصال المتأثر أولًا، ثم أعد الحساب وتحقق مما يحدث لمجموع الإيصال الثاني."],
    ru: ["При изменении цены нужно обновить те расчёты, в которых она используется.", "Нарисуй два чека: один на яблоки, другой на груши. Запиши цену за штуку и вычисли суммы.", "Исправь цену яблок. Сначала отметь затронутый чек, пересчитай его и проверь, изменилась ли вторая сумма."]
  },
  "stage-11-b": {
    de: ["Eine vollständige alte Fassung hilft dir, wenn die nächste noch unfertig ist.", "Schreibe eine Einkaufsliste auf Karte 1 und lege eine Marke „aktuell“ daneben. Beginne die neue Liste auf Karte 2.", "Unterbrich dich mitten im Schreiben. Welche Karte gilt laut Marke? Vervollständige und prüfe Karte 2, bevor du die Marke umlegst."],
    en: ["Keeping a complete previous version helps when the next one is unfinished.", "Write a shopping list on card 1 and place a “current” marker beside it. Start a revised list on card 2.", "Pause halfway through. Which card does the marker still select? Finish and check card 2 before moving the marker."],
    ar: ["الاحتفاظ بنسخة سابقة مكتملة يفيدك إذا لم تكتمل النسخة التالية.", "اكتب قائمة مشتريات على البطاقة 1 وضع بجوارها علامة «الحالية». ابدأ قائمة معدّلة على البطاقة 2.", "توقّف في منتصف الكتابة. أي بطاقة تحددها العلامة؟ أكمل البطاقة 2 وراجعها قبل نقل العلامة."],
    ru: ["Завершённая предыдущая версия пригодится, пока следующая ещё не готова.", "Напиши список покупок на карточке 1 и положи рядом метку «текущая». Начни новый список на карточке 2.", "Остановись на середине. Какую карточку выбирает метка? Допиши и проверь карточку 2, затем переставь метку."]
  },
  "stage-12-a": {
    de: ["Ein Prüfplan verrät vorab, wie viele Lesevorgänge eine Aufgabe braucht.", "Schreibe eine Liste mit acht Artikeln. Lies jede Zeile genau einmal. Führe für dich einen laufenden Zähler.", "Gehe die gesamte Liste noch einmal durch. Vergleiche die Zahl der gelesenen Zeilen für einen und für zwei Durchgänge."],
    en: ["A checking plan lets you predict how many reads a task will take.", "Write an eight-item list. Read each line exactly once, keeping a running count.", "Go through the whole list again. Compare the number of lines read in one pass and in two passes."],
    ar: ["تساعدك خطة الفحص على توقع عدد مرات القراءة اللازمة للمهمة.", "اكتب قائمة من ثمانية بنود. اقرأ كل سطر مرة واحدة واحتفظ بعدّاد تحدّثه مع كل سطر.", "مرّ على القائمة كاملة مرة ثانية. قارن عدد قراءات الأسطر في مرور واحد وفي مرورين."],
    ru: ["План проверки позволяет заранее оценить число чтений.", "Составь список из восьми пунктов. Прочитай каждую строку по одному разу, ведя текущий счёт.", "Пройди весь список ещё раз. Сравни количество прочитанных строк за один и за два прохода."]
  },
  "stage-12-b": {
    de: ["Eine Regel lässt sich nach einer Pause zuverlässiger prüfen, wenn auch Grenzfälle und alte Versionen vorliegen.", "Schreibe zwei Regelkarten für einen Schirmständer: „voll ab 4“ und „voll ab 6“. Für einen leeren Messzettel gilt jeweils „unbekannt“. Gib Testzetteln Werte unter, auf und über der Grenze; lass einen leer.", "Markiere eine Karte als aktiv und notiere die erwarteten Antworten. Schließe das Heft, öffne es erneut und teste nach der Markierung. Wechsle zur anderen Karte und schließlich zurück."],
    en: ["A saved rule is easier to recheck after a break when you keep boundary cases and old versions.", "Make two rule cards for an umbrella stand: “full at 4 or more” and “full at 6 or more”. Both say “unknown” for a blank reading. Make test slips below, at and above the threshold, plus a blank.", "Mark one rule as active and note its expected answers. Close your notebook, reopen it and test the marked rule. Switch to the other card, then switch back."],
    ar: ["تسهل إعادة فحص قاعدة بعد انقطاع إذا احتفظت بحالات الحد والإصدارات السابقة.", "اكتب قاعدتين لحامل مظلات: «ممتلئ عند 4 أو أكثر» و«ممتلئ عند 6 أو أكثر». في القاعدتين تعني ورقة القياس الفارغة «غير معلوم». جهّز قيمًا دون الحد وعنده وفوقه وورقة فارغة.", "عيّن قاعدة نشطة وسجّل الإجابات المتوقعة. أغلق الدفتر وافتحه وافحص القاعدة المعلّمة. انتقل إلى البطاقة الأخرى ثم عُد إلى الأولى."],
    ru: ["Сохранённое правило проще проверить после перерыва, если есть пограничные случаи и старые версии.", "Сделай две карточки для подставки под зонты: «полна при 4 и более» и «полна при 6 и более». Пустое измерение на обеих означает «неизвестно». Подготовь значения ниже порога, на пороге, выше и пустую запись.", "Отметь действующее правило и запиши ожидаемые ответы. Закрой тетрадь, открой снова и проверь правило по метке. Переключись на другую карточку и затем вернись к первой."]
  },
};

export function otherPractice(id, lang) {
  const entry = Object.hasOwn(practice, id) ? practice[id] : undefined;
  if (!entry || !Object.hasOwn(entry, lang)) return undefined;
  const [why, ...steps] = entry[lang];
  return {why, steps};
}
