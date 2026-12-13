// Screen copy may evolve independently of the exercises that verify imported progress.
// Each instrument first has a concrete action, then a short insight and a new challenge.
const cues = {
  "stage-01-a": [
    ["Drucke die Karte A und beobachte das Terminal.", "Print card A and watch the terminal.", "اطبع البطاقة A وراقب الطرفية.", "Напечатай карточку A и посмотри на терминал."],
    ["printf schreibt A, und \\n beginnt eine neue Zeile.", "printf prints A and \\n starts a new line.", "يعرض printf الحرف A ويبدأ \\n سطرًا جديدًا.", "printf выводит A, а \\n начинает новую строку."],
    ["Gib den Befehl für OK mit Zeilenumbruch ein.", "Enter the command that prints OK followed by a newline.", "اكتب الأمر الذي يطبع OK ثم يبدأ سطرًا جديدًا.", "Введи команду, которая выводит OK с переводом строки."],
    ["printf schreibt OK. Das Zeichenpaar \\n setzt den Zeilenumbruch dahinter.", "printf writes OK. The pair \\n adds a newline after it.", "يكتب printf الحرفين OK ويضيف ‎\\n سطرًا جديدًا بعدهما.", "printf выводит OK. Пара \\n завершает строку."]
  ],
  "stage-01-b": [
    ["Berühre jedes Plättchen auf Tisch A einmal.", "Touch each counter on table A once.", "المس كل قطعة على الطاولة A مرة واحدة.", "Коснись каждой фишки на столе A один раз."],
    ["3 ist die gezählte Menge, A der Tisch.", "3 is the count and A is the table.", "3 هو العدد وA هو رمز الطاولة.", "3 — число фишек, A — метка стола."],
    ["Zähle die Plättchen auf B und gib Anzahl und Tischkennung mit einem Leerzeichen ein.", "Count the counters on B and enter the count and table label separated by a space.", "عدّ القطع على B واكتب العدد ثم مسافة ثم رمز الطاولة.", "Сосчитай фишки на B и введи количество и метку стола через пробел."],
    ["Vier Plättchen gehören zum Tisch B. Die 4 gibt die Menge an, B bezeichnet den Ort.", "Four counters are on table B. The 4 is a count and B is a location.", "على الطاولة B أربع قطع. العدد 4 يصف الكمية وB يشير إلى المكان.", "На столе B четыре фишки. 4 означает количество, B обозначает место."]
  ],
  "stage-02-a": [
    ["Lege zwei Plättchen zu den drei auf Tisch A.", "Add two counters to the three on table A.", "أضف قطعتين إلى القطع الثلاث على A.", "Добавь две фишки к трём на столе A."],
    ["Jedes neue Plättchen erhöht den Bestand um eins.", "Each added counter raises the total by one.", "تزيد كل قطعة جديدة المجموع بمقدار واحد.", "Каждая новая фишка увеличивает запас на одну."],
    ["Nimm von acht Plättchen drei weg und lege eines dazu. Wie viele bleiben?", "Remove three of the eight counters and add one. How many remain?", "خذ ثلاث قطع من الثماني وأضف واحدة. كم بقي؟", "Убери три фишки из восьми и добавь одну. Сколько осталось?"],
    ["8 − 3 = 5. Mit einem weiteren Plättchen sind es 6.", "8 − 3 = 5. Adding one makes 6.", "8 − 3 = 5. بإضافة واحدة نحصل على 6.", "8 − 3 = 5. Ещё одна фишка даёт 6."]
  ],
  "stage-02-b": [
    ["Schiebe zwei der fünf Plättchen von A nach B.", "Move two of the five counters from A to B.", "انقل قطعتين من الخمس من A إلى B.", "Переложи две из пяти фишек с A на B."],
    ["Beide Tischmengen ändern sich, ihre Summe bleibt fünf.", "The counts on the tables change and their total stays five.", "يتغير العدد على كل طاولة ويبقى المجموع خمسة.", "Число фишек на столах меняется, а всего их по-прежнему пять."],
    ["Verschiebe drei Plättchen von A nach B. Gib die neuen Anzahlen für A, B und beide zusammen ein.", "Move three counters from A to B. Enter the new counts for A, B and both together.", "انقل ثلاث قطع من A إلى B. اكتب عدد A ثم B ثم المجموع.", "Переложи три фишки с A на B. Введи количество на A, на B и общее."],
    ["A hat 6 − 3 = 3, B hat 2 + 3 = 5. Der Vorrat bleibt bei 8.", "A has 6 − 3 = 3, B has 2 + 3 = 5. The total stays at 8.", "لدى A الآن 3 ولدى B خمس قطع. يبقى المجموع 8.", "На A осталось 6 − 3 = 3, на B стало 2 + 3 = 5. Всего по-прежнему 8."]
  ],
  "stage-03-a": [
    ["Verteile fünf ganze Plättchen in gleichen Runden auf zwei Tische.", "Deal five whole counters equally to two tables, one round at a time.", "وزّع خمس قطع كاملة بالتساوي على طاولتين جولةً بعد جولة.", "Раздай пять целых фишек поровну на два стола, по одной за круг."],
    ["Zwei volle Runden lassen ein Plättchen übrig.", "Two full rounds leave one counter.", "تبقى قطعة واحدة بعد جولتين كاملتين.", "После двух полных кругов остаётся одна фишка."],
    ["Verteile 14 Plättchen gleich auf vier Tische. Gib Menge je Tisch und Rest ein.", "Share 14 counters equally among four tables. Enter the share per table and the remainder.", "وزّع 14 قطعة بالتساوي على أربع طاولات. اكتب نصيب الطاولة ثم الباقي.", "Раздай 14 фишек поровну на четыре стола. Введи долю стола и остаток."],
    ["Jeder der vier Tische erhält 3 Plättchen. 4 × 3 + 2 = 14. Die 2 übrigen reichen für keine weitere volle Runde.", "Each table gets 3 counters. 4 × 3 + 2 = 14. The 2 left cannot cover another round.", "تحصل كل طاولة على 3 قطع. ‎4 × 3 + 2 = 14‎. لا تكفي القطعتان الباقيتان لجولة كاملة.", "На каждом столе по 3 фишки. 4 × 3 + 2 = 14. Оставшихся 2 не хватит на полный круг."]
  ],
  "stage-03-b": [
    ["Verteile die fünf Liter im Krug gleich auf beide Messbecher.", "Share the five litres in the jug equally between the beakers.", "وزّع لترات الإبريق الخمسة بالتساوي على الكأسين المدرّجين.", "Разлей пять литров из кувшина поровну в два мерных стакана."],
    ["Ein Liter sind 1000 mL, ein halber Liter sind 500 mL.", "One litre is 1,000 mL and half a litre is 500 mL.", "اللتر يساوي 1000 mL ونصفه 500 mL.", "В литре 1000 mL, а в половине литра 500 mL."],
    ["Verteile sieben Liter gleich auf beide Becher. Gib die Menge pro Becher mit der Einheit mL ein.", "Share seven litres equally between the beakers. Enter the amount per beaker with the unit mL.", "وزّع سبعة لترات بالتساوي على الكأسين. اكتب كمية الكأس الواحدة بوحدة mL.", "Разлей семь литров поровну. Введи объём одного стакана с единицей mL."],
    ["7 Liter sind 7000 mL. Jeder der beiden Becher erhält 3500 mL.", "7 litres are 7000 mL. Each of two cups gets 3500 mL.", "7 لترات تساوي 7000 mL. لكل كوب 3500 mL.", "7 литров — 7000 mL. В каждом стакане по 3500 mL."]
  ],
  "stage-04-a": [
    ["Halbiere alle Schichten zweimal parallel zur Blattfläche.", "Split every layer twice, parallel to the sheet.", "نصّف جميع الطبقات مرتين بموازاة سطح الورقة.", "Дважды раздели все слои пополам вдоль плоскости листа."],
    ["Jeder Schnitt verdoppelt die Schichtenzahl und halbiert die Dicke jeder Schicht.", "Each cut doubles the layer count and halves the thickness of each layer.", "يضاعف كل قطعٍ عدد الطبقات وينصّف سماكة كل طبقة.", "Каждый разрез удваивает число слоёв и вдвое уменьшает толщину каждого."],
    ["Halbiere die 24-mm-Schicht dreimal. Gib Schichtenzahl, Einzeldicke und Gesamtdicke in mm ein.", "Split the 24 mm sheet three times. Enter the layer count, individual thickness and total thickness in mm.", "نصّف الطبقة ذات السماكة 24 mm ثلاث مرات. اكتب العدد وسماكة الطبقة ثم السماكة الكلية بالمليمتر.", "Раздели слой толщиной 24 мм пополам трижды. Введи число слоёв, толщину одного и общую в мм."],
    ["Drei Halbierungen ergeben 2³ = 8 Schichten. Bei je 3 mm bleiben es zusammen 24 mm.", "Three halvings make 2³ = 8 layers. At 3 mm each the total stays 24 mm.", "ثلاث عمليات تنصيف تعطي 8 طبقات. سماكة كل منها 3 مم والمجموع 24 مم.", "После трёх делений пополам получаем 8 слоёв по 3 мм. Всего 24 мм."]
  ],
  "stage-04-b": [
    ["Halbiere drei Millimeter und wechsle zur Mikrometeranzeige.", "Halve three millimetres and switch to micrometres.", "نصّف ثلاثة مليمترات واعرض الناتج بالميكرومتر.", "Раздели три миллиметра пополам и переключись на микрометры."],
    ["Die ideale Hälfte ist 1,5 mm dick, die ganzzahlige Division in Bash liefert 1.", "The ideal half is 1.5 mm thick, while Bash integer division gives 1.", "السماكة المثالية 1.5 مم وتعطي القسمة الصحيحة في Bash العدد 1.", "Толщина половины равна 1,5 мм, а целочисленное деление в Bash даёт 1."],
    ["Halbiere fünf Millimeter zweimal. Wie dick ist eine Schicht in Mikrometern?", "Halve five millimetres twice. How thick is one layer in micrometres?", "نصّف خمسة مليمترات مرتين. ما سماكة كل طبقة بالميكرومتر؟", "Дважды раздели пять миллиметров пополам. Сколько микрометров в одном слое?"],
    ["5 mm sind 5000 µm. Zweimal halbieren ergibt vier gleich dicke Schichten mit je 5000 ÷ 4 = 1250 µm.", "5 mm is 5000 µm. Two halvings give four equal layers of 5000 ÷ 4 = 1250 µm each.", "5 مم تساوي 5000 µm. التنصيف مرتين يعطي أربع طبقات متساوية، سماكة الواحدة ‎5000 ÷ 4 = 1250 µm‎.", "5 мм — это 5000 µm. Два деления пополам дают четыре слоя по 5000 ÷ 4 = 1250 µm каждый."]
  ],
  "stage-05-a": [
    ["Öffne lab, dann »Tisch A« und schließlich n.txt.", "Open lab, then “Tisch A”, then n.txt.", "افتح lab ثم «Tisch A» ثم n.txt.", "Открой lab, затем «Tisch A» и файл n.txt."],
    ["Anführungszeichen halten den Pfad mit Leerzeichen als ein Argument zusammen.", "Quotes keep the path with its space together as one argument.", "تجعل علامتا الاقتباس المسار المحتوي على مسافة وسيطًا واحدًا.", "Кавычки передают путь с пробелом как один аргумент."],
    ["Öffne r.txt in »Tisch B«. Gib den Pfad ab lab/ ohne Anführungszeichen ein.", "Open r.txt in “Tisch B”. Enter the path starting at lab/ without quotes.", "افتح r.txt في «Tisch B». اكتب المسار بدءًا من lab/ بلا علامتي اقتباس.", "Открой r.txt в «Tisch B». Введи путь от lab/ без кавычек."],
    ["Tisch B ist ein Ordnername mit Leerzeichen. Die Schrägstriche trennen lab, Tisch B und r.txt.", "Tisch B is one folder name including its space. Slashes separate lab, Tisch B and r.txt.", "اسم المجلد Tisch B يتضمن مسافة. تفصل الشرطات المائلة بين lab وTisch B وr.txt.", "Пробел входит в имя папки Tisch B. Косые черты разделяют lab, Tisch B и r.txt."]
  ],
  "stage-05-b": [
    ["Speichere beide Texte und lies Fach A aus.", "Save both texts and read drawer A.", "احفظ النصّين واقرأ الدرج A.", "Сохрани оба текста и прочитай ячейку A."],
    ["READ A zeigt genau den zuletzt in A gespeicherten Text.", "READ A returns the text last saved in A.", "يعرض READ A آخر نص حُفظ في A كما هو.", "READ A выводит последний текст, сохранённый в A."],
    ["Speichere 03 blue in A und 05 red in B. Welchen Text liefert READ B?", "Save 03 blue in A and 05 red in B. What exact text does READ B return?", "احفظ 03 blue في A و05 red في B. ما النص الذي يعيده READ B حرفيًا؟", "Сохрани 03 blue в A и 05 red в B. Какой точный текст вернёт READ B?"],
    ["B enthält den Text 05 red. Die führende Null gehört dazu.", "B stores the text 05 red, including its initial zero.", "يحتوي B على النص ‎05 red‎ بما في ذلك الصفر الأول.", "В B хранится текст 05 red вместе с начальным нулём."]
  ],
  "stage-06-a": [
    ["Lies bei 20 °C ± 1 °C beide Grenzen am Thermometer ab.", "Read both limits on the thermometer at 20 °C ± 1 °C.", "اقرأ حدّي الترمومتر عند 20 °C ± 1 °C.", "Сними нижнюю и верхнюю границы при 20 °C ± 1 °C."],
    ["Für die Grenzen ziehst du die Unsicherheit ab und addierst sie zum Messwert.", "Subtract the uncertainty from the reading for the lower bound and add it for the upper bound.", "اطرح الارتياب من القراءة للحد الأدنى وأضفه للحد الأعلى.", "Вычти неопределённость из показания для нижней границы и прибавь для верхней."],
    ["T2 zeigt 16 °C ± 2 °C. Gib Unter- und Obergrenze als Zahlen ein.", "T2 reads 16 °C ± 2 °C. Enter the lower and upper bounds as numbers.", "قراءة T2 هي 16 °C ± 2 °C. اكتب الحدين الأدنى والأعلى عددين.", "T2 показывает 16 °C ± 2 °C. Введи нижнюю и верхнюю границы числами."],
    ["16 − 2 = 14 und 16 + 2 = 18. Beide Grenzen haben die Einheit °C.", "16 − 2 = 14 and 16 + 2 = 18. Both bounds are in °C.", "الحدان هما ‎16 − 2 = 14‎ و‎16 + 2 = 18‎ بوحدة °C.", "16 − 2 = 14 и 16 + 2 = 18. Обе границы в °C."]
  ],
  "stage-06-b": [
    ["Lege eine passende Größe auf das Zentimeterlineal.", "Pick a measurement that fits the centimetre ruler.", "اختر قياسًا يصلح للمسطرة السنتيمترية.", "Выбери величину, подходящую для сантиметровой линейки."],
    ["Zehn Millimeter entsprechen einem Zentimeter.", "Ten millimetres equal one centimetre.", "عشرة مليمترات تساوي سنتيمترًا واحدًا.", "В одном сантиметре десять миллиметров."],
    ["Wähle die Länge unter D und E. Gib Kennung und Länge in Zentimetern ein.", "Choose the length from D and E. Enter its label and length in centimetres.", "اختر الطول من D وE. اكتب رمزه وقيمته بالسنتيمتر.", "Выбери длину из D и E. Введи метку и длину в сантиметрах."],
    ["D beschreibt Zeit. E beschreibt Länge und 70 mm entsprechen 7 cm.", "D measures time. E measures length and 70 mm equals 7 cm.", "يمثّل D زمنًا وE طولًا. 70 مم تساوي 7 سم.", "D обозначает время. E обозначает длину, 70 мм равны 7 см."]
  ],
  "stage-07-a": [
    ["Prüfe eine leere Probe und die Probe mit 0 mL.", "Check a missing sample and the sample measuring 0 mL.", "افحص العيّنة المفقودة والعيّنة ذات 0 mL.", "Проверь пропущенную пробу и пробу объёмом 0 mL."],
    ["Ab 20 mL gilt YES, darunter NO, für eine fehlende Messung UNKNOWN.", "A reading of 20 mL or more gives YES, one below gives NO, a missing reading gives UNKNOWN.", "تعطي القراءة من 20 mL فأكثر YES والأقل NO والقراءة المفقودة UNKNOWN.", "От 20 mL ответ YES, ниже NO, а пропущенное измерение даёт UNKNOWN."],
    ["Prüfe 19 mL, das leere Feld und 22 mL in dieser Reihenfolge. Gib die drei Statuswörter ein.", "Check 19 mL, the blank field and 22 mL in that order. Enter the three status words.", "افحص 19 mL ثم الخانة الفارغة ثم 22 mL. اكتب كلمات الحالة الثلاث بالترتيب.", "Проверь 19 mL, пропуск и 22 mL по порядку. Введи три слова состояния."],
    ["19 liegt unter 20, der zweite Wert fehlt und 22 liegt darüber. Für den fehlenden Wert bleibt das Urteil offen.", "19 is below 20 and 22 is above. The missing second value leaves its verdict open.", "19 أقل من 20 و22 أكبر منه. القيمة الثانية مفقودة وحكمها مجهول.", "19 меньше 20, а 22 больше. Для пропуска ответ неизвестен."]
  ],
  "stage-07-b": [
    ["Suche auf der Waage eine Probe unter 5 g.", "Find a sample weighing less than 5 g.", "ابحث بالميزان عن عيّنة أقل من 5 غ.", "Найди на весах пробу легче 5 г."],
    ["Eine einzige Probe unter 5 g widerlegt die Aussage »alle wiegen mindestens 5 g«.", "One sample below 5 g disproves “all weigh at least 5 g”.", "عيّنة واحدة دون 5 غ تدحض القول إنّ كل عينة تزن 5 غ على الأقل.", "Одна проба легче 5 г опровергает утверждение «все весят не меньше 5 г»."],
    ["Wiegen alle Proben höchstens 8 g? Gib Urteil (YES/NO) und Kennung der entscheidenden Probe ein.", "Do all the samples weigh at most 8 g? Enter YES or NO and the decisive sample label.", "هل تزن كل عيّنة 8 غ كحدّ أقصى؟ اكتب YES أو NO ورمز العينة الحاسمة.", "Все пробы весят не более 8 г? Введи YES или NO и метку решающей пробы."],
    ["C wiegt 9 g und überschreitet die Grenze von 8 g. Ein Gegenbeispiel widerlegt die Aussage über alle Proben.", "C weighs 9 g, exceeding 8 g. One counterexample refutes the claim about every sample.", "وزن C هو 9 غ، أكبر من 8 غ. يكفي مثال مضاد لنقض القول عن جميع العينات.", "C весит 9 г, больше 8 г. Одного контрпримера достаточно для опровержения общего утверждения."]
  ],
  "stage-08-a": [
    ["Lies die Zeichen einzeln und beobachte, wann sich der Zähler erhöht.", "Read one character at a time and watch when the counter rises.", "اقرأ المحارف واحدًا تلو الآخر وراقب متى يزداد العدّاد.", "Читай по одному символу и следи, когда увеличивается счётчик."],
    ["wc -l zählt die Zeilenumbrüche im Datenstrom.", "wc -l counts newline characters in the stream.", "يعدّ wc -l محارف نهاية السطر في الدفق.", "wc -l считает символы перевода строки в потоке."],
    ["Lies den Streifen bis zum letzten C. Welche Zahl liefert wc -l?", "Read the strip through the final C. What does wc -l return?", "اقرأ الشريط حتى C الأخير. ما العدد الذي يعيده wc -l؟", "Прочитай ленту до последней C. Какое число вернёт wc -l?"],
    ["Hinter A und B steht je ein Zeilenumbruch. Das letzte C hat keinen. wc -l zählt daher 2.", "A and B each end with a newline. C has none, so wc -l counts 2.", "بعد A وB فاصل سطر لكل منهما، وبعد C لا يوجد فاصل. لذلك يعدّ wc -l اثنين.", "После A и B есть перевод строки, после C его нет. Поэтому wc -l выдаёт 2."]
  ],
  "stage-08-b": [
    ["Starte beide Werkzeuge und vergleiche ihre Exitcodes.", "Run both tools and compare their exit codes.", "شغّل الأداتين وقارن رمزي الخروج.", "Запусти оба инструмента и сравни их коды завершения."],
    ["Mit pipefail gilt bei Fehlern der Exitcode des am weitesten rechts fehlgeschlagenen Befehls.", "With pipefail, a failed pipeline returns the exit code of its rightmost failing command.", "عند تفعيل pipefail يكون رمز الخروج رمز آخر أمر فاشل من جهة اليمين في السلسلة.", "С pipefail код ошибки конвейера задаёт крайняя правая неудавшаяся команда."],
    ["Starte die drei Werkzeuge mit pipefail. Gib Gesamtstatus und Fehlertext ein.", "Run all three tools with pipefail. Enter the pipeline status and error text.", "شغّل الأدوات الثلاث مع pipefail. اكتب رمز خروج السلسلة ونص الخطأ.", "Запусти три инструмента с pipefail. Введи общий код и текст ошибки."],
    ["In 4, 9, 0 ist 9 von rechts der erste Fehlerstatus. Die Fehlermeldung BAD bleibt ein eigener Text.", "In 4, 9, 0 the rightmost failing status is 9. BAD is the separate error text.", "في ‎4, 9, 0‎ آخر رمز خطأ هو 9. نص الخطأ المستقل هو BAD.", "В ряду 4, 9, 0 последний ненулевой код равен 9. Текст ошибки — BAD."]
  ],
  "stage-09-a": [
    ["Kopiere P und vergleiche die Messkennung auf beiden Dateien.", "Copy P and compare the measurement IDs on both files.", "انسخ P وقارن رمز القياس في الملفّين.", "Скопируй P и сравни метки измерения в двух файлах."],
    ["Eine Dateikopie bewahrt die Kennung der ursprünglichen Messung.", "A file copy retains the original measurement ID.", "تحتفظ النسخة برمز القياس الأصلي.", "Копия файла сохраняет метку исходного измерения."],
    ["Erstelle eine Kopie R und eine neue Messung U. Gib die Anzahl der Dateien und die Anzahl der Messereignisse ein.", "Make copy R and take a new measurement U. Enter the number of files and the number of measurement events.", "أنشئ النسخة R وخذ قياسًا جديدًا في U. اكتب عدد الملفات ثم عدد أحداث القياس.", "Создай копию R и проведи новое измерение U. Введи число файлов и число измерений."],
    ["P, Q und R gehen auf S1 zurück. U stammt von S2. Vier Dateien belegen hier zwei Messungen.", "P, Q and R come from S1. U comes from S2. Four files represent two measurements.", "تعود P وQ وR إلى S1 وU إلى S2. تمثل الملفات الأربعة قياسين.", "P, Q и R происходят из S1, а U из S2. Четыре файла описывают два измерения."]
  ],
  "stage-09-b": [
    ["Vergleiche die Prüfsummen von P und Q und sieh ihre Herkunft nach.", "Compare the hashes of P and Q and inspect their origin.", "قارن بصمتي P وQ وتحقّق من مصدرهما.", "Сравни хеши P и Q и проверь их происхождение."],
    ["Unterschiedliche Prüfsummen derselben Hashfunktion zeigen unterschiedliche Eingaben.", "Different outputs of the same deterministic hash function imply different inputs.", "اختلاف بصمتين من دالة التجزئة الحتمية نفسها يعني اختلاف المُدخلين.", "Разные хеши одной детерминированной функции означают разные входные данные."],
    ["Vergleiche X und Y direkt: gleiche Bytes, gleicher Autor? Gib je YES, NO oder UNKNOWN ein.", "Compare X and Y directly: same bytes, same author? Enter YES, NO or UNKNOWN for each.", "قارن X وY مباشرة: هل البايتات متطابقة وهل المؤلف واحد؟ أجب بـYES أو NO أو UNKNOWN عن كل سؤال.", "Сравни X и Y напрямую: одинаковы ли байты и общий ли автор? Введи для каждого YES, NO или UNKNOWN."],
    ["Beide Dateien enthalten dieselben Bytes. Wer sie erstellt hat, bleibt offen.", "The files contain identical bytes. Their authors are unknown.", "البايتات متطابقة. هوية المؤلفين مجهولة.", "Байты совпадают. Кто создал файлы, неизвестно."]
  ],
  "stage-10-a": [
    ["Prüfe beide Paketfassungen mit derselben Signatur.", "Check both packet versions against the same signature.", "افحص نسختي الحزمة بالتوقيع نفسه.", "Проверь обе версии пакета одной и той же подписью."],
    ["Die Signatur im Modell passt zu den ursprünglichen Paketbytes.", "The model signature matches the original packet bytes.", "يطابق التوقيع في النموذج بايتات الحزمة الأصلية.", "Подпись в модели соответствует исходным байтам пакета."],
    ["Prüfe erst 31|PUBLIC, dann 31|CLASS mit der Signatur für 31|CLASS. Gib beide Ergebnisse als VALID oder INVALID ein.", "Check 31|PUBLIC and then 31|CLASS with the signature for 31|CLASS. Enter VALID or INVALID for each.", "افحص 31|PUBLIC ثم 31|CLASS بتوقيع 31|CLASS. اكتب VALID أو INVALID لكل منهما.", "Проверь 31|PUBLIC, затем 31|CLASS подписью для 31|CLASS. Введи оба результата как VALID или INVALID."],
    ["Im Modell passt die Signatur nur zu 31|CLASS. Auch der Text nach dem Trennzeichen gehört zur Nachricht.", "In this model only 31|CLASS matches. Text after the separator belongs to the message too.", "في النموذج يطابق التوقيع ‎31|CLASS‎ فقط. ما بعد الفاصل جزء من الرسالة.", "В модели подходит только 31|CLASS. Текст после разделителя тоже входит в сообщение."]
  ],
  "stage-10-b": [
    ["Prüfe für Schlüssel K zuerst die Signatur, dann die Freigabe.", "For key K, check the signature and then the permission.", "افحص للمفتاح K التوقيع أولًا ثم صلاحية الموافقة.", "Для ключа K проверь сначала подпись, затем право одобрения."],
    ["Eine Freigabe erfordert hier die nachgewiesene Rolle REVIEW.", "Approval here requires a verified REVIEW role.", "تتطلب الموافقة هنا إثبات دور REVIEW.", "Для одобрения здесь требуется подтверждённая роль REVIEW."],
    ["Prüfe J: Signatur, Zuordnung zu Mina, Recht zur Freigabe. Gib die drei Statuswörter ein.", "Check J: signature, link to Mina and permission to approve. Enter the three status words.", "افحص للمفتاح J التوقيع وصلته بمينا وصلاحية الموافقة. اكتب كلمات الحالة الثلاث.", "Проверь J: подпись, связь с Миной и право одобрения. Введи три слова состояния."],
    ["Im Modell ist die Signatur gültig. Die Zuordnung zu Mina bleibt offen. Die erforderliche Freigaberolle ist unbelegt.", "The model accepts the signature. The link to Mina is unknown and the required approval role is unproven.", "التوقيع صالح في النموذج. نسبته إلى مينا مجهولة، والدور المطلوب للموافقة غير مثبت.", "В модели подпись верна. Связь с Миной неизвестна, требуемые права не доказаны."]
  ],
  "stage-11-a": [
    ["Ändere A von 4 auf 6 und prüfe, welche Anzeige sich ändert.", "Change A from 4 to 6 and see which result changes.", "غيّر A من 4 إلى 6 وراقب أي نتيجة تتغير.", "Измени A с 4 на 6 и посмотри, какой результат изменится."],
    ["P hängt von A ab und benötigt nach dessen Änderung eine neue Prüfung.", "P depends on A and needs checking again when A changes.", "تعتمد P على A ويجب فحصها مجددًا عندما تتغير A.", "P зависит от A и требует повторной проверки после изменения A."],
    ["Korrigiere Y von 6 auf 3. Gib die betroffene Prüfung und danach die neuen Werte von R und S (YES/NO) ein.", "Correct Y from 6 to 3. Enter the affected check, then the new values of R and S (YES/NO).", "صحّح Y من 6 إلى 3. اكتب رمز الفحص المتأثر ثم قيمتَي R وS الجديدتين (YES/NO).", "Исправь Y с 6 на 3. Введи метку затронутой проверки, затем новые значения R и S (YES/NO)."],
    ["Nur S liest Y. Nach der Korrektur ist 3 kleiner als 5. R bleibt für X = 7 erfüllt.", "Only S reads Y. After correction 3 is below 5. R still holds for X = 7.", "يقرأ S وحده Y. بعد التصحيح 3 أقل من 5 ويبقى R محققًا عند X = 7.", "Только S читает Y. После исправления 3 меньше 5. R по-прежнему верно при X = 7."]
  ],
  "stage-11-b": [
    ["Brich das Schreiben von v2 ab und starte den Speicher neu.", "Interrupt the write of v2 and restart the store.", "اقطع كتابة v2 ثم أعد تشغيل المخزن.", "Прерви запись v2 и перезапусти хранилище."],
    ["Beim Neustart liest das Modell die Version, auf die HEAD zeigt.", "On restart the model reads the version selected by HEAD.", "عند إعادة التشغيل يقرأ النموذج النسخة التي يشير إليها HEAD.", "При перезапуске модель читает версию, на которую указывает HEAD."],
    ["Aktiviere v4, starte neu und stelle v3 wieder her. Gib die aktive Version nach dem Neustart und nach der Rücknahme ein.", "Activate v4, restart and restore v3. Enter the active versions after restart and after restore.", "فعّل v4 ثم أعد التشغيل واسترجع v3. اكتب النسخة النشطة بعد إعادة التشغيل ثم بعد الاسترجاع.", "Активируй v4, перезапусти и верни v3. Введи активные версии после перезапуска и после возврата."],
    ["Der Neustart liest v4. Erst die Rücknahme aktiviert wieder v3.", "Restart reads v4. Restoring the previous version activates v3.", "تقرأ إعادة التشغيل v4. تعيد الاستعادة تفعيل v3.", "После перезапуска активна v4. Откат возвращает v3."]
  ],
  "stage-12-a": [
    ["Lies die Zeilen einzeln und beobachte den laufenden Zähler.", "Read the rows one by one and watch the running counter.", "اقرأ الأسطر واحدًا تلو الآخر وراقب العدّاد الجاري.", "Читай строки по одной и следи за текущим счётчиком."],
    ["Ein Durchlauf braucht eine Lesung pro Zeile und hier genau einen Zähler.", "One pass needs one read per row and, here, a single counter.", "تحتاج كل دورة قراءةً واحدة لكل سطر وعدّادًا واحدًا في هذا النموذج.", "Один проход требует одного чтения каждой строки и в этой модели одного счётчика."],
    ["Lies zwölf Zeilen zweimal mit einem Zähler und einem Budget von 20 Lesungen. Gib Lesungen, Zählerzahl und PASS oder FAIL ein.", "Read twelve rows twice with one counter and a budget of 20 reads. Enter the read count, counter count and PASS or FAIL.", "اقرأ 12 سطرًا مرتين بعدّاد واحد وميزانية 20 قراءة. اكتب عدد القراءات والعدّادات ثم PASS أو FAIL.", "Прочитай 12 строк дважды с одним счётчиком при бюджете 20 чтений. Введи число чтений, число счётчиков и PASS или FAIL."],
    ["12 Zeilen in zwei Durchläufen kosten 24 Lesungen. Ein einziger Zähler ändert am überschrittenen Budget von 20 nichts.", "Two passes over 12 lines take 24 reads. Using a single counter still exceeds the budget of 20.", "تتطلب قراءة 12 سطرًا مرتين 24 قراءة. حتى بعدّاد واحد نتجاوز الحد 20.", "Два прохода по 12 строкам требуют 24 чтений. Даже один счётчик не спасает от превышения лимита 20."]
  ],
  "stage-12-b": [
    ["Prüfe v1, korrigiere den Wert und vergleiche Neustart und Rücknahme.", "Check v1, correct its value and compare restart with restore.", "افحص v1 وصحّح القيمة وقارن إعادة التشغيل بالاسترجاع.", "Проверь v1, исправь значение и сравни перезапуск с возвратом."],
    ["Ein Neustart liest die aktive Version, eine Rücknahme liest wieder ihren Vorgänger.", "Restart reads the active version, and restore returns to its predecessor.", "تقرأ إعادة التشغيل النسخة النشطة ويعيد الاسترجاع النسخة السابقة.", "При перезапуске читается активная версия, при возврате — предыдущая."],
    ["Prüfe nacheinander v7 (20 mL), die Gegenprobe (19 mL), die Korrektur auf fehlend, den Neustart und die Rücknahme. Gib die fünf Urteile (YES/NO/UNKNOWN) und die letzte Versionskennung ein.", "Check v7 (20 mL), the control (19 mL), the correction to missing, restart and restore in order. Enter the five verdicts (YES/NO/UNKNOWN) and the final version ID.", "افحص بالترتيب v7 ‏(20 mL) والعينة الضابطة (19 mL) والتصحيح إلى قياس مفقود ثم إعادة التشغيل والاسترجاع. اكتب الأحكام الخمسة (YES/NO/UNKNOWN) ورمز النسخة النهائي.", "Проверь по порядку v7 (20 mL), контроль (19 mL), исправление на пропуск, перезапуск и возврат. Введи пять ответов (YES/NO/UNKNOWN) и метку конечной версии."],
    ["20 erfüllt die Regel, 19 verfehlt sie. Der fehlende Wert bleibt auch nach Neustart unbekannt. Die Rücknahme bringt v7 mit 20 zurück.", "20 meets the rule and 19 falls short. The missing value remains unknown after restart. Restoring v7 brings back 20.", "20 يحقق القاعدة و19 أقل من الحد. يبقى المفقود مجهولًا بعد إعادة التشغيل. استعادة v7 تعيد القيمة 20.", "20 подходит, 19 меньше порога. Пропуск остаётся неизвестным после перезапуска. Возврат к v7 восстанавливает 20."]
  ]
};

export function observationCues(id, lang) {
  const language = {de:0,en:1,ar:2,ru:3}[lang];
  const [explore, insight, transfer, solution] = cues[id].map(row => row[language]);
  return {explore, insight, transfer, solution};
}
