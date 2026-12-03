# Signalpost · Signal post · بريد الإشارة · Сигнальная почта

[Deutsch](#deutsch) · [English](#english) · [العربية](#العربية) · [Русский](#русский)

## Deutsch

Dein Auftrag ist ein Paket mit dem Text `tztztz` auf Kanal `2`. Bash schreibt das Paket als JSON-Datei. Zwei kleine Programme öffnen dieselbe Datei und lesen unterschiedliche Felder.

Öffne Bash (unter Windows Git Bash) im Ordner deiner Downloads. Du brauchst [werkstatt.sh](werkstatt.sh), für den Film zusätzlich [animation.sh](animation.sh). Im vollständigen Projekt öffnest du stattdessen den Ordner `ath/quest`. Für die Dateiaufgabe brauchst du Python 3 und Node.js. Für die Wiedergabe nutzt Bash die Terminalwerkzeuge `stty` und `sleep`.

```bash
bash werkstatt.sh --lang de start mein-signal
```

Der Befehl erzeugt einen neuen Ordner mit `signal.json`, `lesen.py` und `kanal.mjs`. Wenn der Name schon vergeben ist, verwende in allen Befehlen einen neuen Namen. Lies das Paket mit `cat`. Sage die Ausgabe jedes Programms voraus, bevor du es startest. Heißt Python 3 bei dir `python` oder `py -3`, ersetze `python3` entsprechend.

```bash
cat mein-signal/signal.json
(cd mein-signal && python3 lesen.py)
(cd mein-signal && node kanal.mjs)
bash werkstatt.sh --lang de check mein-signal
cat mein-signal/ergebnis.txt
```

Python gibt `tztztz` aus, Node.js die Zahl `2`. Die Klammern lassen dich für den nächsten Befehl wieder im Ausgangsordner beginnen. `check` führt beide Programme aus, vergleicht ihre Ausgaben mit dem Auftrag und zeigt den vollständigen Pfad deiner Ergebnisdatei. Öffne sie dort im Texteditor. Schreibe als Nächstes [dein eigenes Paket](#variation).

Spiele die Übertragung einmal mit `bash animation.sh` ab. Beobachte das erste `t` im Kanal und im nächsten Bild beim Empfänger. `bash animation.sh --frames` druckt alle acht Bilder untereinander. Punkte stehen für freie Plätze, ein Minus für einen freien Kanal.

## English

Your packet carries the text `tztztz` on channel `2`. Bash writes the packet to a JSON file. Two short programs open the same file and read different fields.

Open Bash (Git Bash on Windows) in the folder containing your downloads. Get [werkstatt.sh](werkstatt.sh) for the exercise and [animation.sh](animation.sh) for the animation. In the full project, open the `ath/quest` folder. Reading the packet uses Python 3 and Node.js. For playback, Bash uses the terminal utilities `stty` and `sleep`.

```bash
bash werkstatt.sh --lang en start my-signal
```

You now have a new folder containing `signal.json`, `lesen.py` and `kanal.mjs`. If that folder exists, choose another name throughout. Read the packet with `cat` and predict each program's output before running it. If your Python 3 command is `python` or `py -3`, use that command in place of `python3`.

```bash
cat my-signal/signal.json
(cd my-signal && python3 lesen.py)
(cd my-signal && node kanal.mjs)
bash werkstatt.sh --lang en check my-signal
cat my-signal/ergebnis.txt
```

Python prints `tztztz`. Node.js prints the number `2`. The parentheses return you to the original folder for the next command. `check` runs both programs, compares their outputs with the task and shows the full path to your result file. Open it in your text editor, then [write your own packet](#variation).

Run `bash animation.sh` to play the transmission once. Watch the first `t` enter the channel and reach the receiver in the next frame. Run `bash animation.sh --frames` for all eight frames as separate lines. A dot marks an empty slot. A minus marks an empty channel.

## العربية

تحمل حزمتك النص `tztztz` على القناة رقم `2`. يكتب Bash الحزمة في ملف JSON. يفتح برنامجان صغيران الملف نفسه ويقرأ كل منهما حقلًا مختلفًا.

افتح Bash في مجلد التنزيلات، أو Git Bash على ويندوز. نزّل [werkstatt.sh](werkstatt.sh) للتمرين و[animation.sh](animation.sh) للرسوم المتحركة. إذا كان لديك المشروع كاملًا، افتح مجلد `ath/quest`. تحتاج لقراءة الحزمة إلى بايثون 3 وNode.js. يستخدم Bash أداتي الطرفية `stty` و`sleep` لعرض الرسوم.

```bash
bash werkstatt.sh --lang ar start my-signal
```

ستجد في المجلد الجديد الملفات `signal.json` و`lesen.py` و`kanal.mjs`. إذا كان المجلد موجودًا فاختر اسمًا جديدًا واستخدمه في كل الأوامر. اقرأ الحزمة بأمر `cat` وتوقّع ناتج كل برنامج قبل تشغيله. إذا كان أمر بايثون 3 لديك هو `python` أو `py -3`، فاستخدمه مكان `python3`.

```bash
cat my-signal/signal.json
(cd my-signal && python3 lesen.py)
(cd my-signal && node kanal.mjs)
bash werkstatt.sh --lang ar check my-signal
cat my-signal/ergebnis.txt
```

يطبع بايثون النص `tztztz` ويطبع Node.js العدد `2`. باستخدام القوسين تعود إلى مجلد البداية عند انتهاء الأمر. يشغّل `check` البرنامجين ويقارن الناتجين بالمطلوب ويعرض المسار الكامل لملف النتيجة. افتح الملف بمحرر نصوص، ثم [اكتب حزمتك الخاصة](#variation).

شغّل `bash animation.sh` لمشاهدة الإرسال مرة واحدة. راقب الحرف `t` في القناة ثم لدى المستقبل في الإطار التالي. يعرض `bash animation.sh --frames` الإطارات الثمانية في أسطر منفصلة. ترمز النقطة إلى موضع فارغ وعلامة الناقص إلى قناة فارغة.

## Русский

Твой пакет передаёт текст `tztztz` по каналу `2`. Bash записывает пакет в файл JSON. Две небольшие программы открывают один и тот же файл и читают разные поля.

Открой Bash (Git Bash в Windows) в папке загрузок. Скачай [werkstatt.sh](werkstatt.sh) для упражнения и [animation.sh](animation.sh) для анимации. Если у тебя весь проект, открой папку `ath/quest`. Для чтения пакета нужны Python 3 и Node.js. Для показа анимации Bash использует терминальные утилиты `stty` и `sleep`.

```bash
bash werkstatt.sh --lang ru start my-signal
```

В новой папке появятся `signal.json`, `lesen.py` и `kanal.mjs`. Если папка уже есть, выбери другое имя и используй его во всех командах. Прочитай пакет с помощью `cat` и предскажи вывод каждой программы перед запуском. Если Python 3 у тебя запускается командой `python` или `py -3`, используй её вместо `python3`.

```bash
cat my-signal/signal.json
(cd my-signal && python3 lesen.py)
(cd my-signal && node kanal.mjs)
bash werkstatt.sh --lang ru check my-signal
cat my-signal/ergebnis.txt
```

Python выведет `tztztz`, а Node.js — число `2`. После выполнения команды в скобках ты вернёшься в исходную папку. Команда `check` запускает обе программы, сверяет их вывод с заданием и показывает полный путь к файлу результата. Открой его в текстовом редакторе и затем [запиши свой пакет](#variation).

Запусти `bash animation.sh`, чтобы один раз просмотреть передачу. Проследи за первой `t` в канале и у получателя в следующем кадре. Команда `bash animation.sh --frames` напечатает все восемь кадров отдельными строками. Точка означает свободное место, минус — свободный канал.

## Variation

- **DE** Öffne Bash im gerade erstellten Übungsordner. Schreibe selbst in eine neue `signal.json`. Setze den Kanal auf 3. Welche der beiden Ausgaben ändert sich? `>` schreibt die Ausgabe von `printf` in die Datei.
- **EN** Open Bash in the exercise folder you created. Write a new `signal.json` yourself and set the channel to 3. Which output changes? `>` writes the output of `printf` to the file.
- **AR** افتح Bash في مجلد التمرين الذي أنشأته. اكتب ملف `signal.json` جديدًا بنفسك واضبط رقم القناة على 3. أي الناتجين يتغير؟ يكتب `>` ناتج `printf` في الملف.
- **RU** Открой Bash в созданной папке упражнения. Самостоятельно запиши новый `signal.json`, указав канал 3. Какой вывод изменится? Знак `>` записывает вывод `printf` в файл.

```bash
mkdir kanal-3 && (
  cd kanal-3 || exit
  printf '%s\n' '{"signal":"tztztz","kanal":3}' > signal.json
  cat signal.json
  python3 ../lesen.py
  node ../kanal.mjs
  pwd
)
```

## LEVIATHAN · ATH

- **DE** Im Projektordner führen diese Befehle zu den vorhandenen Bash-Übungen. Am Forschungstisch verschiebst du Plättchen. Im ATH-Beispiel wechseln drei von zehn Übungseinheiten den Besitzer. Prüfe, welche Summe erhalten bleibt.
- **EN** From the project root, run these existing Bash exercises. Move tiles at the research table. In the ATH example three of ten practice units change hands. Check which total stays the same.
- **AR** شغّل تمارين Bash التالية من مجلد المشروع الرئيسي. انقل قطعًا على طاولة البحث. في مثال ATH تنتقل ثلاث وحدات تدريبية من أصل عشر إلى الطرف الآخر. تحقق من المجموع الذي يبقى ثابتًا.
- **RU** Запускай эти упражнения Bash из корня проекта. На исследовательском столе ты перемещаешь фишки. В примере ATH три из десяти учебных единиц переходят к другому участнику. Проверь, какая сумма сохраняется.

```bash
bash ath/kursanfang/leviathan-klasse.sh --demo --no-animation
bash ath/lernkurs.sh --lang de --demo
bash ath/ATH_BASH_EXPERIMENT.sh demo
```

LEVIATHAN · Deutsch. Lernkurs · Node.js 24+ · `--lang de|en|ar|ru`. ATH · Bash, OpenSSL, sha256sum · [ATH Bash](../ATH_BASH_START.md).
