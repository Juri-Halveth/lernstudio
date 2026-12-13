// Screen copy may evolve independently of the exercises that verify imported progress.
// Each instrument first has a concrete action, then a short insight and a new challenge.
const cues = {
  "stage-01-a": [
    ["Tippe auf die Karte. Wo erscheint das A?","Tap the card. Where does A appear?","المس البطاقة. أين يظهر A؟","Нажми на карточку. Где появится A?"],
    ["printf schreibt A, und \\n beginnt eine neue Zeile.", "printf prints A and \\n starts a new line.", "يعرض printf الحرف A ويبدأ \\n سطرًا جديدًا.", "printf выводит A, а \\n начинает новую строку."],
    ["Gib den Befehl für OK mit Zeilenumbruch ein.", "Enter the command that prints OK followed by a newline.", "اكتب الأمر الذي يطبع OK ثم يبدأ سطرًا جديدًا.", "Введи команду, которая выводит OK с переводом строки."],
    ["printf schreibt OK. Das Zeichenpaar \\n setzt den Zeilenumbruch dahinter.", "printf writes OK. The pair \\n adds a newline after it.", "يكتب printf الحرفين OK ويضيف ‎\\n سطرًا جديدًا بعدهما.", "printf выводит OK. Пара \\n завершает строку."]
  ],
  "stage-01-b": [
    ["Markiere jedes Plättchen genau einmal.","Mark each token once.","علّم كل قطعة مرة واحدة.","Отметь каждую фишку один раз."],
    ["3 ist die gezählte Menge, A der Tisch.", "3 is the count and A is the table.", "3 هو العدد وA هو رمز الطاولة.", "3 — число фишек, A — метка стола."],
    ["Markiere auf Tisch B jedes Plättchen einmal.","Mark each token on table B once.","علّم كل قطعة على الطاولة B مرة واحدة.","Отметь каждую фишку на столе B один раз."],
    ["Vier Plättchen gehören zum Tisch B. Die 4 gibt die Menge an, B bezeichnet den Ort.", "Four counters are on table B. The 4 is a count and B is a location.", "على الطاولة B أربع قطع. العدد 4 يصف الكمية وB يشير إلى المكان.", "На столе B четыре фишки. 4 означает количество, B обозначает место."]
  ],
  "stage-02-a": [
    ["Wie werden aus drei Plättchen fünf?","How can three tokens become five?","كيف تجعل القطع الثلاث خمسًا؟","Как из трёх фишек получить пять?"],
    ["Jedes neue Plättchen erhöht den Bestand um eins.", "Each added counter raises the total by one.", "تزيد كل قطعة جديدة المجموع بمقدار واحد.", "Каждая новая фишка увеличивает запас на одну."],
    ["Nimm drei weg. Lege dann eines zurück.","Remove three. Put one back.","أزل ثلاث قطع ثم أعد واحدة.","Убери три фишки. Верни одну."],
    ["8 − 3 = 5. Mit einem weiteren Plättchen sind es 6.", "8 − 3 = 5. Adding one makes 6.", "8 − 3 = 5. بإضافة واحدة نحصل على 6.", "8 − 3 = 5. Ещё одна фишка даёт 6."]
  ],
  "stage-02-b": [
    ["Schieb zwei Plättchen von A nach B.","Slide two tokens from A to B.","انقل قطعتين من A إلى B.","Перенеси две фишки из A в B."],
    ["Beide Tischmengen ändern sich, ihre Summe bleibt fünf.", "The counts on the tables change and their total stays five.", "يتغير العدد على كل طاولة ويبقى المجموع خمسة.", "Число фишек на столах меняется, а всего их по-прежнему пять."],
    ["Verschiebe drei Plättchen von A nach B.","Move three tokens from A to B.","انقل ثلاث قطع من A إلى B.","Перенеси три фишки из A в B."],
    ["A hat 6 − 3 = 3, B hat 2 + 3 = 5. Der Vorrat bleibt bei 8.", "A has 6 − 3 = 3, B has 2 + 3 = 5. The total stays at 8.", "لدى A الآن 3 ولدى B خمس قطع. يبقى المجموع 8.", "На A осталось 6 − 3 = 3, на B стало 2 + 3 = 5. Всего по-прежнему 8."]
  ],
  "stage-03-a": [
    ["Teile fünf Plättchen möglichst gleich auf. Was bleibt übrig?","Share five tokens equally. What is left?","قسّم خمس قطع بالتساوي. ما الباقي؟","Раздели пять фишек поровну. Что останется?"],
    ["Zwei volle Runden lassen ein Plättchen übrig.", "Two full rounds leave one counter.", "تبقى قطعة واحدة بعد جولتين كاملتين.", "После двух полных кругов остаётся одна фишка."],
    ["Verteile 14 ganze Plättchen gleich auf vier Tische. Lass möglichst wenig übrig.","Share 14 whole tokens equally among four tables. Minimise leftovers.","وزّع 14 قطعة كاملة بالتساوي على أربع طاولات بأقل باقٍ.","Раздели 14 целых фишек поровну между четырьмя столами с наименьшим остатком."],
    ["Jeder der vier Tische erhält 3 Plättchen. 4 × 3 + 2 = 14. Die 2 übrigen reichen für keine weitere volle Runde.", "Each table gets 3 counters. 4 × 3 + 2 = 14. The 2 left cannot cover another round.", "تحصل كل طاولة على 3 قطع. ‎4 × 3 + 2 = 14‎. لا تكفي القطعتان الباقيتان لجولة كاملة.", "На каждом столе по 3 фишки. 4 × 3 + 2 = 14. Оставшихся 2 не хватит на полный круг."]
  ],
  "stage-03-b": [
    ["Bring das Wasser in beiden Bechern auf dieselbe Höhe.","Level the water in both cups.","اجعل الماء في الكأسين على نفس المستوى.","Выровняй уровень воды в стаканах."],
    ["Ein Liter sind 1000 mL, ein halber Liter sind 500 mL.", "One litre is 1,000 mL and half a litre is 500 mL.", "اللتر يساوي 1000 mL ونصفه 500 mL.", "В литре 1000 mL, а в половине литра 500 mL."],
    ["Teile sieben Liter genau zur Hälfte.","Split seven litres in half.","اقسم سبعة لترات بالتساوي.","Раздели семь литров пополам."],
    ["7 Liter sind 7000 mL. Jeder der beiden Becher erhält 3500 mL.", "7 litres are 7000 mL. Each of two cups gets 3500 mL.", "7 لترات تساوي 7000 mL. لكل كوب 3500 mL.", "7 литров — 7000 mL. В каждом стакане по 3500 mL."]
  ],
  "stage-04-a": [
    ["Halbiere den Stapel zweimal. Was bleibt gleich?","Halve each layer twice. What stays the same?","اقسم كل طبقة مرتين. ما الذي يبقى ثابتًا؟","Раздели каждый слой пополам дважды. Что не меняется?"],
    ["Jeder Schnitt verdoppelt die Schichtenzahl und halbiert die Dicke jeder Schicht.", "Each cut doubles the layer count and halves the thickness of each layer.", "يضاعف كل قطعٍ عدد الطبقات وينصّف سماكة كل طبقة.", "Каждый разрез удваивает число слоёв и вдвое уменьшает толщину каждого."],
    ["Halbiere die 24-mm-Schicht und ihre Teile dreimal.","Halve the 24 mm layer and its parts three times.","اقسم طبقة 24 mm وأجزاءها ثلاث مرات إلى نصفين.","Трижды раздели слой 24 мм и его части пополам."],
    ["Drei Halbierungen ergeben 2³ = 8 Schichten. Bei je 3 mm bleiben es zusammen 24 mm.", "Three halvings make 2³ = 8 layers. At 3 mm each the total stays 24 mm.", "ثلاث عمليات تنصيف تعطي 8 طبقات. سماكة كل منها 3 مم والمجموع 24 مم.", "После трёх делений пополам получаем 8 слоёв по 3 мм. Всего 24 мм."]
  ],
  "stage-04-b": [
    ["Halbiere die Schicht und wechsle zu µm. Wo steckt der halbe Millimeter?","Halve the layer. Switch to µm to find the missing half millimetre.","اقسم الطبقة نصفين. انتقل إلى µm لترى نصف المليمتر.","Раздели слой пополам. Найди половину миллиметра в µm."],
    ["Die ideale Hälfte ist 1,5 mm dick, die ganzzahlige Division in Bash liefert 1.", "The ideal half is 1.5 mm thick, while Bash integer division gives 1.", "السماكة المثالية 1.5 مم وتعطي القسمة الصحيحة في Bash العدد 1.", "Толщина половины равна 1,5 мм, а целочисленное деление в Bash даёт 1."],
    ["Halbiere zweimal. Lies die Dicke in µm ab.","Halve twice. Read the thickness in µm.","اقسم نصفين مرتين واقرأ السّمك بوحدة µm.","Раздели пополам дважды. Определи толщину в µm."],
    ["5 mm sind 5000 µm. Zweimal halbieren ergibt vier gleich dicke Schichten mit je 5000 ÷ 4 = 1250 µm.", "5 mm is 5000 µm. Two halvings give four equal layers of 5000 ÷ 4 = 1250 µm each.", "5 مم تساوي 5000 µm. التنصيف مرتين يعطي أربع طبقات متساوية، سماكة الواحدة ‎5000 ÷ 4 = 1250 µm‎.", "5 мм — это 5000 µm. Два деления пополам дают четыре слоя по 5000 ÷ 4 = 1250 µm каждый."]
  ],
  "stage-05-a": [
    ["Finde n.txt im Ordner „Tisch A“ unter lab.","Find n.txt in the Tisch A folder inside lab.","اعثر على n.txt في مجلد Tisch A داخل lab.","Найди n.txt в папке Tisch A внутри lab."],
    ["Anführungszeichen halten den Pfad mit Leerzeichen als ein Argument zusammen.", "Quotes keep the path with its space together as one argument.", "تجعل علامتا الاقتباس المسار المحتوي على مسافة وسيطًا واحدًا.", "Кавычки передают путь с пробелом как один аргумент."],
    ["Finde r.txt in „Tisch B“ unter lab.","Find r.txt in Tisch B under lab.","اعثر على r.txt في Tisch B داخل lab.","Найди r.txt в Tisch B внутри lab."],
    ["Tisch B ist ein Ordnername mit Leerzeichen. Die Schrägstriche trennen lab, Tisch B und r.txt.", "Tisch B is one folder name including its space. Slashes separate lab, Tisch B and r.txt.", "اسم المجلد Tisch B يتضمن مسافة. تفصل الشرطات المائلة بين lab وTisch B وr.txt.", "Пробел входит в имя папки Tisch B. Косые черты разделяют lab, Tisch B и r.txt."]
  ],
  "stage-05-b": [
    ["Speichere beide Farben. Welche liegt in A?","Save both colours. Which one is in A?","احفظ اللونين. أيهما في A؟","Сохрани оба цвета. Какой лежит в A?"],
    ["READ A zeigt genau den zuletzt in A gespeicherten Text.", "READ A returns the text last saved in A.", "يعرض READ A آخر نص حُفظ في A كما هو.", "READ A выводит последний текст, сохранённый в A."],
    ["Speichere beide Texte. Hol den Eintrag aus B zurück.","Save both texts. Retrieve the entry from B.","احفظ النصين واستعد المحتوى من B.","Сохрани оба текста. Прочти запись B."],
    ["B enthält den Text 05 red. Die führende Null gehört dazu.", "B stores the text 05 red, including its initial zero.", "يحتوي B على النص ‎05 red‎ بما في ذلك الصفر الأول.", "В B хранится текст 05 red вместе с начальным нулём."]
  ],
  "stage-06-a": [
    ["Finde beide Grenzen der Temperatur.","Find both temperature limits.","اعثر على حدّي الحرارة.","Найди обе границы температуры."],
    ["Für die Grenzen ziehst du die Unsicherheit ab und addierst sie zum Messwert.", "Subtract the uncertainty from the reading for the lower bound and add it for the upper bound.", "اطرح الارتياب من القراءة للحد الأدنى وأضفه للحد الأعلى.", "Вычти неопределённость из показания для нижней границы и прибавь для верхней."],
    ["Zeige beide Grenzen für 16 °C ± 2 °C.","Show both bounds for 16 °C ± 2 °C.","حدّد الحدّين عند 16 °C ± 2 °C.","Покажи обе границы для 16 °C ± 2 °C."],
    ["16 − 2 = 14 und 16 + 2 = 18. Beide Grenzen haben die Einheit °C.", "16 − 2 = 14 and 16 + 2 = 18. Both bounds are in °C.", "الحدان هما ‎16 − 2 = 14‎ و‎16 + 2 = 18‎ بوحدة °C.", "16 − 2 = 14 и 16 + 2 = 18. Обе границы в °C."]
  ],
  "stage-06-b": [
    ["Was kannst du mit dem Lineal messen?","What can you measure with the ruler?","ماذا يمكنك قياسه بالمسطرة؟","Что можно измерить линейкой?"],
    ["Zehn Millimeter entsprechen einem Zentimeter.", "Ten millimetres equal one centimetre.", "عشرة مليمترات تساوي سنتيمترًا واحدًا.", "В одном сантиметре десять миллиметров."],
    ["Welche Probe lässt sich in Zentimeter umrechnen?","Which sample can be converted to centimetres?","أي عيّنة يمكن تحويلها إلى سنتيمترات؟","Какую величину можно выразить в сантиметрах?"],
    ["D beschreibt Zeit. E beschreibt Länge und 70 mm entsprechen 7 cm.", "D measures time. E measures length and 70 mm equals 7 cm.", "يمثّل D زمنًا وE طولًا. 70 مم تساوي 7 سم.", "D обозначает время. E обозначает длину, 70 мм равны 7 см."]
  ],
  "stage-07-a": [
    ["Prüfe alle drei Proben. Ist eine Lücke dasselbe wie null?","Check all three samples. Is a gap the same as zero?","افحص العينات الثلاث. هل الفراغ مثل الصفر؟","Проверь три пробы. Пропуск равен нулю?"],
    ["Ab 20 mL gilt YES, darunter NO, für eine fehlende Messung UNKNOWN.", "A reading of 20 mL or more gives YES, one below gives NO, a missing reading gives UNKNOWN.", "تعطي القراءة من 20 mL فأكثر YES والأقل NO والقراءة المفقودة UNKNOWN.", "От 20 mL ответ YES, ниже NO, а пропущенное измерение даёт UNKNOWN."],
    ["Prüfe die Proben von 1 bis 3 in dieser Reihenfolge.","Test samples 1 through 3 in order.","افحص العينات من 1 إلى 3 بالترتيب.","Проверь пробы по порядку от 1 до 3."],
    ["19 liegt unter 20, der zweite Wert fehlt und 22 liegt darüber. Für den fehlenden Wert bleibt das Urteil offen.", "19 is below 20 and 22 is above. The missing second value leaves its verdict open.", "19 أقل من 20 و22 أكبر منه. القيمة الثانية مفقودة وحكمها مجهول.", "19 меньше 20, а 22 больше. Для пропуска ответ неизвестен."]
  ],
  "stage-07-b": [
    ["Wiegen alle Proben mindestens 5 g? Finde die Ausnahme.","Does every sample weigh at least 5 g? Find the exception.","هل تزن كل عينة 5 g على الأقل؟ جد الاستثناء.","Все пробы весят хотя бы 5 г? Найди исключение."],
    ["Eine einzige Probe unter 5 g widerlegt die Aussage »alle wiegen mindestens 5 g«.", "One sample below 5 g disproves “all weigh at least 5 g”.", "عيّنة واحدة دون 5 غ تدحض القول إنّ كل عينة تزن 5 غ على الأقل.", "Одна проба легче 5 г опровергает утверждение «все весят не меньше 5 г»."],
    ["Wiegen alle Proben höchstens 8 g? Zeig die entscheidende Probe.","Do all samples weigh at most 8 g? Pick the decisive sample.","هل تزن كل عيّنة 8 g على الأكثر؟ اختر العيّنة الحاسمة.","Все пробы весят не более 8 г? Выбери решающую пробу."],
    ["C wiegt 9 g und überschreitet die Grenze von 8 g. Ein Gegenbeispiel widerlegt die Aussage über alle Proben.", "C weighs 9 g, exceeding 8 g. One counterexample refutes the claim about every sample.", "وزن C هو 9 غ، أكبر من 8 غ. يكفي مثال مضاد لنقض القول عن جميع العينات.", "C весит 9 г, больше 8 г. Одного контрпримера достаточно для опровержения общего утверждения."]
  ],
  "stage-08-a": [
    ["Welche Zeichen zählt wc -l? Markiere sie.","Which characters does wc -l count? Highlight them.","ما الرموز التي يعدّها wc -l؟ حدّدها.","Какие знаки считает wc -l? Выдели их."],
    ["wc -l zählt die Zeilenumbrüche im Datenstrom.", "wc -l counts newline characters in the stream.", "يعدّ wc -l محارف نهاية السطر في الدفق.", "wc -l считает символы перевода строки в потоке."],
    ["Der letzte Umbruch fehlt. Was zählt wc -l jetzt?","The last newline is missing. What does wc -l count now?","لا يوجد فاصل في النهاية. ماذا يعدّ wc -l الآن؟","Последнего переноса нет. Что теперь считает wc -l?"],
    ["Hinter A und B steht je ein Zeilenumbruch. Das letzte C hat keinen. wc -l zählt daher 2.", "A and B each end with a newline. C has none, so wc -l counts 2.", "بعد A وB فاصل سطر لكل منهما، وبعد C لا يوجد فاصل. لذلك يعدّ wc -l اثنين.", "После A и B есть перевод строки, после C его нет. Поэтому wc -l выдаёт 2."]
  ],
  "stage-08-b": [
    ["Starte die Kette. Verbirgt der letzte Schritt einen Fehler?","Run the pipeline. Does the last step hide an error?","شغّل السلسلة. هل تخفي الخطوة الأخيرة خطأ؟","Запусти цепочку. Скрывает ли последний шаг ошибку?"],
    ["Mit pipefail gilt bei Fehlern der Exitcode des am weitesten rechts fehlgeschlagenen Befehls.", "With pipefail, a failed pipeline returns the exit code of its rightmost failing command.", "عند تفعيل pipefail يكون رمز الخروج رمز آخر أمر فاشل من جهة اليمين في السلسلة.", "С pipefail код ошибки конвейера задаёт крайняя правая неудавшаяся команда."],
    ["Starte die Kette. Wähle das Werkzeug, dessen Exitcode bei pipefail gilt.","Run the pipeline. Choose the tool whose exit code pipefail uses.","شغّل السلسلة ثم اختر الأداة التي يحدّد رمز خروجها نتيجة pipefail.","Запусти цепочку. Выбери инструмент, чей код возврата определяет результат с pipefail."],
    ["In 4, 9, 0 ist 9 von rechts der erste Fehlerstatus. Die Fehlermeldung BAD bleibt ein eigener Text.", "In 4, 9, 0 the rightmost failing status is 9. BAD is the separate error text.", "في ‎4, 9, 0‎ آخر رمز خطأ هو 9. نص الخطأ المستقل هو BAD.", "В ряду 4, 9, 0 последний ненулевой код равен 9. Текст ошибки — BAD."]
  ],
  "stage-09-a": [
    ["Kopiere P. Entsteht eine zweite Messung?","Copy P. Does it create a second measurement?","انسخ P. هل ينتج قياس آخر؟","Скопируй P. Появится ли второе измерение?"],
    ["Eine Dateikopie bewahrt die Kennung der ursprünglichen Messung.", "A file copy retains the original measurement ID.", "تحتفظ النسخة برمز القياس الأصلي.", "Копия файла сохраняет метку исходного измерения."],
    ["Erstelle eine Kopie und eine neue Messung. Vergleiche ihre Kennungen.","Make a copy and a fresh measurement. Compare their IDs.","أنشئ نسخة وقياسًا جديدًا وقارن المعرّفات.","Сделай копию и новый замер. Сравни обозначения."],
    ["P, Q und R gehen auf S1 zurück. U stammt von S2. Vier Dateien belegen hier zwei Messungen.", "P, Q and R come from S1. U comes from S2. Four files represent two measurements.", "تعود P وQ وR إلى S1 وU إلى S2. تمثل الملفات الأربعة قياسين.", "P, Q и R происходят из S1, а U из S2. Четыре файла описывают два измерения."]
  ],
  "stage-09-b": [
    ["Prüfe Inhalt und Herkunft der beiden Dateien getrennt.","Check the files’ contents and origin separately.","افحص محتوى الملفين ومصدرهما كلًا على حدة.","Отдельно проверь содержимое и происхождение файлов."],
    ["Unterschiedliche Prüfsummen derselben Hashfunktion zeigen unterschiedliche Eingaben.", "Different outputs of the same deterministic hash function imply different inputs.", "اختلاف بصمتين من دالة التجزئة الحتمية نفسها يعني اختلاف المُدخلين.", "Разные хеши одной детерминированной функции означают разные входные данные."],
    ["Vergleiche die Bytes. Prüfe danach, wer sie geschrieben hat.","Compare the bytes. Then check their authorship.","قارن البايتات ثم تحقّق من كاتبها.","Сравни байты. Затем проверь авторство."],
    ["Beide Dateien enthalten dieselben Bytes. Wer sie erstellt hat, bleibt offen.", "The files contain identical bytes. Their authors are unknown.", "البايتات متطابقة. هوية المؤلفين مجهولة.", "Байты совпадают. Кто создал файлы, неизвестно."]
  ],
  "stage-10-a": [
    ["Vergleiche beide Fassungen mit dem Siegel.","Check both versions against the seal.","قارن النسختين بالختم.","Сверь обе версии с печатью."],
    ["Die Signatur im Modell passt zu den ursprünglichen Paketbytes.", "The model signature matches the original packet bytes.", "يطابق التوقيع في النموذج بايتات الحزمة الأصلية.", "Подпись в модели соответствует исходным байтам пакета."],
    ["Prüfe zuerst PUBLIC, dann CLASS.","Check PUBLIC first, then CLASS.","افحص PUBLIC أولًا ثم CLASS.","Проверь сначала PUBLIC, затем CLASS."],
    ["Im Modell passt die Signatur nur zu 31|CLASS. Auch der Text nach dem Trennzeichen gehört zur Nachricht.", "In this model only 31|CLASS matches. Text after the separator belongs to the message too.", "في النموذج يطابق التوقيع ‎31|CLASS‎ فقط. ما بعد الفاصل جزء من الرسالة.", "В модели подходит только 31|CLASS. Текст после разделителя тоже входит в сообщение."]
  ],
  "stage-10-b": [
    ["Prüfe die Signatur. Darf K auch freigeben?","Verify the signature. Can K also approve?","تحقّق من التوقيع. هل يحق لـ K أيضًا الموافقة؟","Проверь подпись. Может ли K одобрить запись?"],
    ["Eine Freigabe erfordert hier die nachgewiesene Rolle REVIEW.", "Approval here requires a verified REVIEW role.", "تتطلب الموافقة هنا إثبات دور REVIEW.", "Для одобрения здесь требуется подтверждённая роль REVIEW."],
    ["Was weißt du über J? Prüfe Signatur, Name und Rolle.","What do you know about J? Check signature, name and role.","ماذا تعرف عن J؟ تحقّق من التوقيع والاسم والدور.","Что известно о J? Проверь подпись, имя и роль."],
    ["Im Modell ist die Signatur gültig. Die Zuordnung zu Mina bleibt offen. Die erforderliche Freigaberolle ist unbelegt.", "The model accepts the signature. The link to Mina is unknown and the required approval role is unproven.", "التوقيع صالح في النموذج. نسبته إلى مينا مجهولة، والدور المطلوب للموافقة غير مثبت.", "В модели подпись верна. Связь с Миной неизвестна, требуемые права не доказаны."]
  ],
  "stage-11-a": [
    ["Korrigiere A. Welche Anzeige ändert sich?","Correct A. Which reading changes?","صحّح A. أي قراءة تتغير؟","Исправь A. Какой результат поменяется?"],
    ["P hängt von A ab und benötigt nach dessen Änderung eine neue Prüfung.", "P depends on A and needs checking again when A changes.", "تعتمد P على A ويجب فحصها مجددًا عندما تتغير A.", "P зависит от A и требует повторной проверки после изменения A."],
    ["Ändere Y und prüfe nur die betroffene Anzeige.","Change Y and retest only the affected reading.","غيّر Y وأعد فحص القراءة المتأثرة فقط.","Измени Y и проверь только затронутый результат."],
    ["Nur S liest Y. Nach der Korrektur ist 3 kleiner als 5. R bleibt für X = 7 erfüllt.", "Only S reads Y. After correction 3 is below 5. R still holds for X = 7.", "يقرأ S وحده Y. بعد التصحيح 3 أقل من 5 ويبقى R محققًا عند X = 7.", "Только S читает Y. После исправления 3 меньше 5. R по-прежнему верно при X = 7."]
  ],
  "stage-11-b": [
    ["Beginne v2, brich ab und starte neu.","Begin writing v2, interrupt it and restart.","ابدأ كتابة v2 ثم اقطعها وأعد التشغيل.","Начни запись v2, прерви её и выполни перезапуск."],
    ["Beim Neustart liest das Modell die Version, auf die HEAD zeigt.", "On restart the model reads the version selected by HEAD.", "عند إعادة التشغيل يقرأ النموذج النسخة التي يشير إليها HEAD.", "При перезапуске модель читает версию, на которую указывает HEAD."],
    ["Aktiviere v4. Starte neu und hol v3 zurück.","Activate v4. Restart and bring back v3.","فعّل v4 ثم أعد التشغيل واسترجع v3.","Активируй v4. Перезапусти и верни v3."],
    ["Der Neustart liest v4. Erst die Rücknahme aktiviert wieder v3.", "Restart reads v4. Restoring the previous version activates v3.", "تقرأ إعادة التشغيل v4. تعيد الاستعادة تفعيل v3.", "После перезапуска активна v4. Откат возвращает v3."]
  ],
  "stage-12-a": [
    ["Vergleiche einen Durchlauf mit vier und mit acht Zeilen.","Compare one pass over four rows with one over eight.","قارن قراءة أربعة أسطر بقراءة ثمانية أسطر.","Сравни один проход по четырём и восьми строкам."],
    ["Ein Durchlauf braucht eine Lesung pro Zeile und hier genau einen Zähler.", "One pass needs one read per row and, here, a single counter.", "تحتاج كل دورة قراءةً واحدة لكل سطر وعدّادًا واحدًا في هذا النموذج.", "Один проход требует одного чтения каждой строки и в этой модели одного счётчика."],
    ["Lies zwölf Zeilen zweimal. Reichen 20 Lesungen?","Read twelve rows twice. Are 20 reads enough?","اقرأ اثني عشر سطرًا مرتين. هل تكفي 20 قراءة؟","Прочти двенадцать строк дважды. Хватит ли 20 чтений?"],
    ["12 Zeilen in zwei Durchläufen kosten 24 Lesungen. Ein einziger Zähler ändert am überschrittenen Budget von 20 nichts.", "Two passes over 12 lines take 24 reads. Using a single counter still exceeds the budget of 20.", "تتطلب قراءة 12 سطرًا مرتين 24 قراءة. حتى بعدّاد واحد نتجاوز الحد 20.", "Два прохода по 12 строкам требуют 24 чтений. Даже один счётчик не спасает от превышения лимита 20."]
  ],
  "stage-12-b": [
    ["Was übersteht einen Neustart? Prüfe die Änderung und nimm sie zurück.","What survives a restart? Test a change and roll it back.","ما الذي يبقى بعد إعادة التشغيل؟ اختبر التغيير ثم تراجع عنه.","Что сохранится при перезапуске? Проверь изменение и отмени его."],
    ["Ein Neustart liest die aktive Version, eine Rücknahme liest wieder ihren Vorgänger.", "Restart reads the active version, and restore returns to its predecessor.", "تقرأ إعادة التشغيل النسخة النشطة ويعيد الاسترجاع النسخة السابقة.", "При перезапуске читается активная версия, при возврате — предыдущая."],
    ["Verfolge die Messung von v7 bis zur Rücknahme. Die Grenze liegt bei 20 mL.","Follow the reading from v7 to rollback. The threshold is 20 mL.","تتبّع القياس من v7 إلى التراجع. الحدّ 20 mL.","Проследи замер от v7 до отката. Порог равен 20 мл."],
    ["20 erfüllt die Regel, 19 verfehlt sie. Der fehlende Wert bleibt auch nach Neustart unbekannt. Die Rücknahme bringt v7 mit 20 zurück.", "20 meets the rule and 19 falls short. The missing value remains unknown after restart. Restoring v7 brings back 20.", "20 يحقق القاعدة و19 أقل من الحد. يبقى المفقود مجهولًا بعد إعادة التشغيل. استعادة v7 تعيد القيمة 20.", "20 подходит, 19 меньше порога. Пропуск остаётся неизвестным после перезапуска. Возврат к v7 восстанавливает 20."]
  ]
};

export function observationCues(id, lang) {
  const language = {de:0,en:1,ar:2,ru:3}[lang];
  const [explore, insight, transfer, solution] = cues[id].map(row => row[language]);
  return {explore, insight, transfer, solution};
}
