// Each exercise has one action and one observation the learner can check in its simulation.
const cues = {
  "bash-location": [
    ["Mit pwd fragst du: „In welchem Ordner bin ich?“ Tippe pwd und drücke die Eingabetaste (Enter).", "Use pwd to ask “Which folder am I in?” Type pwd and press the Enter key.", "يسأل الأمر pwd: «في أي مجلد أنا؟» اكتب pwd ثم اضغط مفتاح Enter.", "Команда pwd спрашивает: «В какой я папке?» Напечатай pwd и нажми клавишу Enter."],
    ["Klicke im Fenster „Dateien“ auf denselben Ordnernamen wie im Terminal.", "In Files, click the same folder name you see in the terminal.", "في نافذة «الملفات»، انقر على اسم المجلد الذي تراه في الطرفية.", "В окне «Файлы» выбери имя папки, которое видишь в терминале."], "/werkstatt", "/werkstatt/projekt"
  ],
  "bash-list": [
    ["Tippe ls mit einem kleinen L und drücke Enter.", "Type ls with a lowercase L and press Enter.", "اكتب ls بحرف L صغير واضغط Enter.", "Введи ls со строчной L и нажми Enter."],
    ["Öffne im Dateifenster den Ordner projekt aus der Terminalausgabe.", "Open the folder called projekt from the terminal listing in Files.", "افتح في مدير الملفات المجلد projekt الذي ظهر في ناتج الطرفية.", "Открой в файловом менеджере папку projekt из вывода терминала."], "projekt", "eingang"
  ],
  "bash-mkdir": [
    ["Tippe mkdir signal, um den Ordner anzulegen.", "Type mkdir signal to create the folder.", "اكتب mkdir signal لإنشاء المجلد.", "Введи mkdir signal, чтобы создать папку."],
    ["Welcher Ordner ist dazugekommen?", "Which folder appeared?", "أي مجلد ظهر؟", "Какая папка появилась?"], "signal/", "projekt/"
  ],
  "bash-enter": [
    ["Wechsle mit cd signal in den neuen Ordner.", "Enter the new folder with cd signal.", "ادخل المجلد الجديد باستخدام cd signal.", "Перейди в новую папку командой cd signal."],
    ["Wo arbeitest du jetzt?", "Where are you working now?", "أين تعمل الآن؟", "Где ты сейчас работаешь?"], "/werkstatt/projekt/signal", "/werkstatt"
  ],
  "bash-json": [
    ["Setze signal auf den Text „tztztz“ und kanal auf die Zahl 2.", "Set signal to the text “tztztz” and kanal to the number 2.", "اجعل قيمة signal النص «tztztz» وقيمة kanal العدد 2.", "Запиши в signal текст «tztztz», а в kanal число 2."],
    ["Welche Zahl steht in der Signalkarte?", "Which number is on the signal card?", "أي عدد في بطاقة الإشارة؟", "Какое число в карточке сигнала?"], "2", "6"
  ],
  "bash-read": [
    ["Lies die Karte mit cat signal.json.", "Read the card with cat signal.json.", "اقرأ البطاقة باستخدام cat signal.json.", "Прочитай карточку командой cat signal.json."],
    ["Welchen Signaltext hat cat angezeigt?", "Which signal text did cat display?", "أي نص أظهره cat في الحقل signal؟", "Какой текст сигнала показала команда cat?"], "tztztz", "signal.json"
  ],
  "bash-python-file": [
    ["Setze statt des Fragezeichens den Schlüssel für den Signaltext ein.", "Replace the question mark with the key for the signal text.", "استبدل علامة الاستفهام بمفتاح نص الإشارة.", "Замени вопросительный знак ключом для текста сигнала."],
    ["Welchen Schlüssel liest dein Skript?", "Which key does your script read?", "أي مفتاح يقرأه سكربتك؟", "Какой ключ читает твой скрипт?"], "signal", "kanal"
  ],
  "bash-python-run": [
    ["Starte lesen.py mit dem Befehl python3 lesen.py.", "Run lesen.py with the command python3 lesen.py.", "شغّل lesen.py بالأمر python3 lesen.py.", "Запусти lesen.py командой python3 lesen.py."],
    ["Was hat Python ausgegeben?", "What did Python print?", "ماذا أظهر Python؟", "Что вывел Python?"], "tztztz", "2"
  ],
  "bash-node-file": [
    ["Setze hinter dem Punkt den Feldnamen für die Kanalnummer ein.", "After the dot, enter the field name for the channel number.", "اكتب بعد النقطة اسم حقل رقم القناة.", "После точки введи имя поля с номером канала."],
    ["Welchen Schlüssel liest dein Skript?", "Which key does your script read?", "أي مفتاح يقرأه سكربتك؟", "Какой ключ читает твой скрипт?"], "kanal", "signal"
  ],
  "bash-node-run": [
    ["Starte kanal.mjs mit dem Befehl node kanal.mjs.", "Run kanal.mjs with the command node kanal.mjs.", "شغّل kanal.mjs بالأمر node kanal.mjs.", "Запусти kanal.mjs командой node kanal.mjs."],
    ["Was hat Node ausgegeben?", "What did Node print?", "ماذا أظهر Node؟", "Что вывел Node?"], "2", "tztztz"
  ],
  "bash-frames": [
    ["Ersetze OPTION im Beispiel durch --frames und starte das Skript.", "Replace OPTION in the example with --frames and run the script.", "استبدل OPTION في المثال بـ --frames وشغّل السكربت.", "Замени OPTION в примере на --frames и запусти скрипт."],
    ["Welches Signal kommt bei B an?", "Which signal reaches B?", "أي إشارة تصل إلى B؟", "Какой сигнал дошёл до B?"], "tztztz", "zzzzzz"
  ],
  "computer-boot": [
    ["Der Akku ist leer. Schließe zuerst das Ladegerät an.", "The battery is empty. Plug in the charger first.", "البطارية فارغة. صِل الشاحن أولًا.", "Батарея разряжена. Сначала подключи зарядку."],
    ["Was siehst du nach dem Einschalten?", "What appears after startup?", "ماذا ترى بعد التشغيل؟", "Что появилось после включения?"],
    ["Den Schreibtisch","The desktop","سطح المكتب","Рабочий стол"],["Einen schwarzen Bildschirm","A black screen","شاشة سوداء","Чёрный экран"]
  ],
  "computer-move": [
    ["Lege die Notiz in den Ordner „Mein Heft“.", "Put the note in the My notebook folder.", "ضع الملاحظة في المجلد «دفتري».", "Положи заметку в папку «Моя тетрадь»."],
    ["Wo liegt die Notiz jetzt?", "Where is the note now?", "أين الملاحظة الآن؟", "Где теперь заметка?"],
    ["Im Heft","In the notebook","في الدفتر","В тетради"],["Auf dem USB-Stick","On the USB drive","على ذاكرة USB","На флешке"]
  ],
  "computer-edit": [
    ["Vergleiche die Notiz mit dem Foto. Ersetze die falsche Ziffer und speichere.", "Compare the note with the photo. Replace the wrong digit and save.", "قارن الملاحظة بالصورة. استبدل الرقم الخاطئ واحفظ.", "Сверь заметку с фото. Замени неверную цифру и сохрани."],
    ["Was steht in der gespeicherten Datei?", "What does the saved file say?", "ماذا كُتب في الملف المحفوظ؟", "Что написано в сохранённом файле?"], "Luna 7", "Luna 1"
  ],
  "computer-open": [
    ["Finde deine gespeicherte Notiz und öffne sie.", "Find your saved note and open it.", "اعثر على ملاحظتك المحفوظة وافتحها.", "Найди свою сохранённую заметку и открой её."],
    ["Welche Datei hast du geöffnet?", "Which file did you open?", "أي ملف فتحت؟", "Какой файл ты открыл?"], "notiz.txt", "signal.json"
  ],
  "computer-scale": [
    ["Stell die Zeigergröße auf 3 und die Helligkeit auf 2. Bewege den Zeiger über deine Notiz.", "Set pointer size to 3 and brightness to 2. Move the pointer across your note.", "اضبط حجم المؤشر على 3 والسطوع على 2. حرّك المؤشر فوق ملاحظتك.", "Установи размер указателя на 3, а яркость на 2. Проведи указателем по заметке."],
    ["Welche Einstellung hat jetzt den Wert 3?", "Which setting now has the value 3?", "أي إعداد قيمته الآن 3؟", "Какая настройка теперь равна 3?"],
    ["Zeigergröße","Pointer size","حجم المؤشر","Размер указателя"],["Helligkeit","Brightness","السطوع","Яркость"]
  ],
  "computer-backup": [
    ["Kopiere deine Notiz aus dem Heft und füge sie auf dem Stick ein.", "Copy your note from the notebook and paste it onto the USB drive.", "انسخ الملاحظة من الدفتر وألصقها على ذاكرة USB.", "Скопируй заметку из тетради и вставь её на флешку."],
    ["Wie viele Kopien der Notiz siehst du insgesamt?", "How many copies of the note are there altogether?", "كم نسخة من الملاحظة ترى إجمالًا؟", "Сколько всего экземпляров заметки ты видишь?"], "2", "1"
  ],
  "fusion-label": [
    ["Markiere jeden der drei Töpfe genau einmal.", "Mark each of the three pots once.", "ضع علامة على كل أصيص من الأصص الثلاثة مرة واحدة.", "Отметь каждый из трёх горшков ровно один раз."],
    ["Wie viele Töpfe tragen eine Marke?", "How many pots have a marker?", "كم أصيصًا يحمل علامة؟", "Сколько горшков отмечено?"],"3","4"
  ],
  "fusion-share": [
    ["Verteile mit + alle sechs Samen gleichmäßig auf die drei Töpfe.", "Use + to share all six seeds equally among the three pots.", "وزّع البذور الست بالتساوي على الأصص الثلاثة باستخدام +.", "С помощью + раздели шесть семян поровну между тремя горшками."],
    ["Wie viele Samen liegen in jedem Topf?", "How many seeds are in each pot?", "كم بذرة في كل أصيص؟", "Сколько семян в каждом горшке?"],"2","3"
  ],
  "fusion-control": [
    ["Gib B so viel Wasser wie A und doppelt so lange Licht. Benutze dafür Messbecher und Lampe.", "Give B as much water as A and twice as many hours of light. Use the measuring cup and lamp.", "أعطِ B نفس كمية ماء A وضعف ساعات الإضاءة مستخدمًا الكأس والمصباح.", "Дай B столько же воды, сколько A, и вдвое больше часов света. Используй мерный стакан и лампу."],
    ["Was unterscheidet die beiden Töpfe?", "What differs between the two pots?", "ما الذي يختلف بين الأصيصين؟", "Чем отличаются условия у двух горшков?"],
    ["Lichtdauer","Hours of light","مدة الإضاءة","Время освещения"],["Wassermenge","Amount of water","كمية الماء","Объём воды"]
  ],
  "fusion-measure": [
    ["Setze die Marken mit + oder − an die beiden Enden des Stängels. Ein Strich entspricht 1 mm.", "Use + or − to place a marker at each end of the stem. One division is 1 mm.", "استخدم + أو − لوضع علامتين عند طرفي الساق. المسافة بين خطين 1 مم.", "С помощью + или − поставь метки на концы стебля. Одно деление равно 1 мм."],
    ["Wie lang ist der Stängel?", "How long is the stem?", "كم يبلغ طول الساق؟", "Какова длина стебля?"],"6 mm","8 mm"
  ],
  "fusion-index": [
    ["Wähle den dritten Stängel und gib seinen Messwert aus.", "Select the third stem and print its measurement.", "اختر الساق الثالثة واعرض قياسها.", "Выбери третий стебель и выведи его длину."],
    ["Welcher Index liefert den dritten Messwert?", "Which index gives the third measurement?", "أي فهرس يعطي القياس الثالث؟", "Какой индекс возвращает третье измерение?"],"heights[2]","heights[3]"
  ],
  "fusion-function": [
    ["Stelle Anfangshöhe und Zuwachs so ein, dass dein Modell die drei Messmarken trifft.", "Set the starting height and daily growth so your model matches all three marks.", "اضبط ارتفاع البداية والزيادة اليومية حتى يطابق نموذجك العلامات الثلاث.", "Подбери начальную высоту и суточный прирост, чтобы модель совпала с тремя отметками."],
    ["Welche Höhe sagt dein Modell für Tag 3 voraus?", "Which height does your model predict for day 3?", "ما الارتفاع الذي يتنبأ به نموذجك لليوم 3؟", "Какую высоту предсказывает модель на день 3?"],"12 mm","10 mm"
  ],
  "fusion-layout": [
    ["Ordne die drei Sätze: zuerst die Frage, dann das Messergebnis, zuletzt die Einladung zum Mitmachen.", "Order the three lines: question first, measurement second and invitation last.", "رتّب الجمل الثلاث: السؤال أولًا ثم نتيجة القياس وأخيرًا الدعوة للمشاركة.", "Расставь фразы: сначала вопрос, затем результат измерения, в конце приглашение."],
    ["Was liest ein Besucher zuerst?", "What does a visitor read first?", "ماذا يقرأ الزائر أولًا؟", "Что посетитель прочтёт первым?"],
    ["Die Frage","The question","السؤال","Вопрос"],["Die Einladung","The invitation","الدعوة","Приглашение"]
  ],
  "fusion-rate": [
    ["5 von 20 Gästen machen mit. Stelle den Regler auf den entsprechenden Prozentwert.", "5 of 20 visitors take part. Move the dial to the matching percentage.", "يشارك 5 من كل 20 زائرًا. اضبط المؤشر على النسبة المئوية المطابقة.", "Участвуют 5 из 20 гостей. Установи соответствующий процент."],
    ["Wie viele von 100 wären das beim gleichen Anteil?", "With the same share, how many out of 100 would join?", "إذا بقيت النسبة نفسها، كم شخصًا من أصل 100 سيشارك؟", "Сколько из 100 участвовали бы при такой же доле?"],"25","5"
  ]
};
export function questCue(id,lang) {
  const language={de:0,en:1,ar:2,ru:3}[lang];
  const [instruction,question,correct,other]=cues[id].map(value=>typeof value==="string"?value:value[language]);
  return {instruction,question,correct,other};
}
