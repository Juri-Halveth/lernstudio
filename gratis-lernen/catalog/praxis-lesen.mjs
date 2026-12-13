import { computerPractice } from "./praxis-computer.mjs";
import { otherPractice } from "./praxis-weitere.mjs";
import { chapterExperiment } from "./chapter-experiments.mjs";

// These short practicals can accompany several chapters on the same skill.
// The mapping below selects the subject, including the actual defensive edition.
const activities = {
  number: {
    de: ["Eine Einkaufsliste kann dieselbe Menge unterschiedlich zeigen.","Lege vier Knöpfe hin. Zeichne einen Strich für jeden Knopf und schreibe daneben das Zahlwort.","Ordne die Knöpfe neu. Prüfe durch Zuordnen, welche deiner beiden Notizen weiter passt."],
    en: ["A shopping list can show one quantity in several ways.","Put down four buttons. Draw a stroke for each and write the number in words beside it.","Rearrange the buttons. Match them up to check which notes still fit."],
    ar: ["يمكن تمثيل كمية واحدة بطرق مختلفة في قائمة التسوق.","ضع أربعة أزرار. ارسم خطاً لكل زر واكتب العدد بالحروف بجانبها.","غيّر ترتيب الأزرار وطابقها مع الخطوط. أي الوصفين ما زال صحيحاً؟"],
    ru: ["Одно количество в списке покупок можно записать по-разному.","Возьми четыре пуговицы. Поставь по чёрточке за каждую и запиши количество словом.","Переложи пуговицы и проверь обе записи попарным сопоставлением."],
  },
  definition: {
    de: ["Eine klare Spielregel entscheidet auch Grenzfälle.","Definiere auf Papier, welche Zeichnungen in deinem Spiel als Dreieck zählen.","Zeichne ein sehr flaches und ein offenes Dreieck. Prüfe beide anhand deiner Wörter und präzisiere sie."],
    en: ["A clear game rule settles borderline cases.","Write a rule for which drawings count as triangles in your game.","Draw a very flat triangle and a shape with a gap. Apply your wording and refine it."],
    ar: ["قاعدة اللعب الواضحة تحسم الحالات الحدّية.","اكتب قاعدة تحدد الرسوم التي تعدّ مثلثات في لعبتك.","ارسم مثلثاً مفلطحاً وشكلاً فيه فجوة. طبّق كلماتك عليهما ودقّقها."],
    ru: ["Точное правило игры помогает в пограничных случаях.","Напиши, какие рисунки в игре считаются треугольниками.","Нарисуй очень плоский треугольник и фигуру с разрывом. Примени своё правило и уточни формулировку."],
  },
  successor: {
    de: ["Mit Einzelschritten kannst du einen Zähler selbst prüfen.","Lege einen Stein auf die 3 eines selbst gezeichneten Zahlenstrahls. Rücke für jeden von drei Klatschern genau ein Feld weiter.","Gehe die Felder rückwärts ab und prüfe, ob du zum Start zurückkommst."],
    en: ["Single steps let you check a counter by hand.","Draw a number line and put a stone on 3. Move one place for each of three claps.","Walk the moves back and check whether you reach the starting place."],
    ar: ["تساعدك الخطوات المفردة على فحص العدّاد يدوياً.","ارسم خط أعداد وضع حجراً عند 3. حرّكه خانة واحدة لكل تصفيقة من ثلاث تصفيقات.","اعكس الحركات وتحقّق من عودتك إلى موضع البداية."],
    ru: ["По шагам можно проверить работу счётчика.","Нарисуй числовую прямую и положи камешек на 3. Трижды хлопни, передвигая его на одно деление за хлопок.","Пройди шаги обратно и проверь, вернулся ли камешек к началу."],
  },
  sets: {
    de: ["Eine Zeichnung zeigt, was eine Menge tatsächlich enthält.","Zeichne einen leeren Kreis auf Karte 0. Zeichne auf Karte 1 eine Menge, deren einziges Element der Inhalt von Karte 0 ist.","Bilde auf Karte 2 die Menge der beiden bisherigen Mengen. Zähle jeweils nur die unmittelbaren Elemente."],
    en: ["A drawing shows what a set contains.","On card 0 draw an empty set. On card 1 draw a set whose only element is the set on card 0.","On card 2 draw the set of both previous sets. Count only the immediate elements on each card."],
    ar: ["يبيّن الرسم ما تحتويه المجموعة.","ارسم مجموعة خالية على البطاقة 0. ارسم على البطاقة 1 مجموعة عنصرها الوحيد مجموعة البطاقة 0.","ارسم على البطاقة 2 مجموعة تضم المجموعتين السابقتين. عدّ العناصر المباشرة فقط في كل بطاقة."],
    ru: ["По рисунку видно, из чего состоит множество.","Изобрази пустое множество на карточке 0. На карточке 1 нарисуй множество, единственный элемент которого — множество с карточки 0.","На карточке 2 изобрази множество из обоих предыдущих. Сосчитай только непосредственные элементы."],
  },
  counterexample: {
    de: ["Ein Gegenbeispiel kann eine zu breite Regel aufdecken.","Schreibe die Vermutung „Jede ungerade Zahl ist eine Primzahl“ auf. Prüfe ungerade Zahlen größer als 1 mit Plättchen.","Suche ein Rechteck mit mehr als einer Reihe und Spalte. Welche Zahl widerlegt die Vermutung?"],
    en: ["A counterexample can expose an overbroad rule.","Write down “Every odd number is prime.” Test odd numbers greater than 1 using counters.","Try to make a rectangle with more than one row and column. Which number disproves the claim?"],
    ar: ["يكشف المثال المضاد قاعدةً أوسع مما ينبغي.","اكتب «كل عدد فردي أولي». اختبر أعداداً فردية أكبر من 1 بقطع صغيرة.","حاول تكوين مستطيل فيه أكثر من صف وعمود. أيّ عدد يدحض العبارة؟"],
    ru: ["Контрпример помогает заметить слишком широкое правило.","Запиши «Все нечётные числа простые». Проверь нечётные числа больше 1 с помощью фишек.","Попробуй сложить прямоугольник, где больше одного ряда и столбца. Какое число опровергает правило?"],
  },
  variable: {
    de: ["Eine Formel hilft dir, mehrere Einkaufsmengen durchzurechnen.","Erfinde einen Preis pro Heft. Schreibe den Gesamtpreis für n Hefte als Formel.","Setze drei Stückzahlen deiner Wahl ein und kontrolliere eine durch wiederholtes Addieren."],
    en: ["A formula lets you price different quantities.","Make up a price per notebook. Write a formula for the cost of n notebooks.","Try three quantities of your choice. Check one by repeated addition."],
    ar: ["تتيح لك الصيغة حساب سعر كميات مختلفة.","اختر سعراً لدفتر واحد واكتب صيغة ثمن n من الدفاتر.","جرّب ثلاث كميات وتحقق من إحداها بالجمع المتكرر."],
    ru: ["Формула позволяет сравнить стоимость разных покупок.","Придумай цену тетради и запиши формулу стоимости n тетрадей.","Подставь три количества и проверь одно повторным сложением."],
  },
  chance: {
    de: ["Eine Liste der Möglichkeiten hilft beim Vergleichen von Spielen.","Wirf eine Münze zweimal. Schreibe alle möglichen geordneten Paare der beiden Seiten auf.","Markiere Paare mit genau einmal Kopf. Vergleiche ihren Anteil mit zehn eigenen Doppelwürfen."],
    en: ["A list of outcomes helps compare games.","Toss a coin twice. List all possible ordered pairs of faces.","Mark pairs containing heads exactly once. Compare their share with ten pairs of actual tosses."],
    ar: ["تساعد قائمة النتائج الممكنة على مقارنة الألعاب.","اقذف قطعة نقد مرتين واكتب جميع الأزواج المرتبة الممكنة للوجهين.","علّم الأزواج التي فيها وجه الصورة مرة واحدة وقارن نسبتها بعشر محاولات فعلية مزدوجة."],
    ru: ["Список исходов помогает сравнивать игры.","Брось монету дважды. Запиши все возможные упорядоченные пары сторон.","Отметь пары ровно с одним орлом. Сравни их долю с десятью реальными парами бросков."],
  },
  logic: {
    de: ["Eine Verneinung lässt sich am selben Beispiel testen.","Lege drei verschiedenfarbige Gegenstände hin. Formuliere eine Aussage über alle drei und ihre genaue Verneinung.","Tausche einen Gegenstand aus. Entscheide für jede Aussage mit einem sichtbaren Beleg, ob sie jetzt gilt."],
    en: ["A statement and its negation can be tested on one example.","Lay out three objects of different colours. Write a statement about all three and its exact negation.","Swap one object. Decide which statement holds and point to the evidence."],
    ar: ["يمكن اختبار العبارة ونفيها على المثال نفسه.","ضع ثلاثة أشياء مختلفة الألوان واكتب عبارة عن الثلاثة ونفيها الدقيق.","بدّل أحد الأشياء وبيّن ما تراه ويبرر حكمك على كل عبارة."],
    ru: ["Утверждение и отрицание можно проверить на одном примере.","Положи три предмета разных цветов. Составь утверждение обо всех трёх и его точное отрицание.","Замени один предмет. Укажи видимое основание для оценки каждой фразы."],
  },
  graph: {
    de: ["Auf Papier kannst du die Anzeige eines Funktionsgraphen selbst überprüfen.","Wähle eine Formel aus der Lektion. Lege drei erlaubte x-Werte fest und berechne die zugehörigen y-Werte.","Zeichne Achsen mit Einheiten, trage deine drei Punkte ein und vergleiche mit dem Verlauf im Kurs."],
    en: ["You can check a graph display on paper.","Choose a formula from the lesson. Pick three valid x values and calculate the corresponding y values.","Draw labelled axes, plot the three points and compare the shape with the lesson."],
    ar: ["يمكنك فحص رسم الدالة على الورق.","اختر صيغة من الدرس وثلاث قيم مسموحة لـ x واحسب قيم y المقابلة.","ارسم محورين مدرّجين وضع النقاط الثلاث وقارن الشكل بما يظهر في الدرس."],
    ru: ["График можно проверить на бумаге.","Выбери формулу из урока и три допустимых значения x. Вычисли соответствующие значения y.","Начерти оси с делениями, нанеси три точки и сравни их с графиком урока."],
  },
  code: {
    de: ["Eine Handrechnung zeigt, welche Zeile das Ergebnis ändert.","Schreibe aus dem Beispiel dieser Lektion eine Anweisung in dein Heft. Trage daneben einen passenden Startwert und das erwartete Ergebnis ein.","Ändere einen Wert im Heft. Verfolge, welche Ausgabe oder welcher Zustand sich dadurch ändert."],
    en: ["A hand trace reveals which line changes the result.","Copy one instruction from the lesson example onto paper. Add a suitable starting value and the result you expect.","Change one value on paper. Trace the effect on the output or state."],
    ar: ["يكشف التتبّع اليدوي التعليمة التي تغيّر النتيجة.","انقل تعليمة من مثال الدرس إلى دفترك. اكتب بجانبها قيمة ابتدائية مناسبة والنتيجة المتوقعة.","غيّر قيمة على الورق وتتبّع أثرها في المخرجات أو الحالة."],
    ru: ["Ручная проверка помогает найти строку, влияющую на результат.","Выпиши одну команду из примера урока. Рядом запиши подходящее начальное значение и ожидаемый результат.","Измени одно значение на бумаге. Проследи, как изменится вывод или состояние."],
  },
  html: {
    de: ["Eine eigene kleine Datei macht eine HTML-Änderung sichtbar.","Speichere in einem neuen Übungsordner eine reine Textdatei namens probe.html mit <p>Wolke</p>. Öffne sie im Browser.","Baue ein Element oder eine CSS-Regel aus der Lektion ein. Speichere, lade die Ansicht neu und vergleiche vorher und nachher."],
    en: ["Your own little file makes an HTML change visible.","In a new practice folder save a plain-text file named probe.html containing <p>Cloud</p>. Open it in your browser.","Add an element or CSS rule from the lesson. Save, reload and compare the two versions."],
    ar: ["يُظهر لك ملف صغير تملكه أثر تغيير في HTML.","احفظ في مجلد تدريب جديد ملف نص عادي اسمه probe.html يحتوي على <p>سحابة</p>. افتحه في المتصفح.","أضف عنصراً أو قاعدة CSS من الدرس. احفظ الملف وأعد تحميله وقارن النسختين."],
    ru: ["В собственном файле виден результат изменения HTML.","В новой учебной папке сохрани обычный текстовый файл probe.html с содержимым <p>Облако</p>. Открой его в браузере.","Добавь элемент или правило CSS из урока. Сохрани, обнови страницу и сравни обе версии."],
  },
  bits: {
    de: ["Mit zwei Kartenwerten kannst du eine kleine Anzeige bauen.","Lege drei Münzen in eine Reihe. Gib den Stellen von links nach rechts die Werte 4, 2 und 1. Kopf zählt den Wert, Zahl zählt null.","Stelle zwei selbst gewählte Zahlen zwischen 0 und 7 dar und lies sie durch Addieren wieder zurück."],
    en: ["Two states per coin let you build a tiny display.","Line up three coins. Give the positions values of 4, 2 and 1 from left to right. Heads counts the value and tails counts zero.","Show two numbers between 0 and 7, then read each display back by addition."],
    ar: ["يمكنك صنع شاشة صغيرة من حالتين لكل قطعة.","صفّ ثلاث قطع نقدية. أعط المواضع من اليسار إلى اليمين أوزان 4 و2 و1. احسب الوزن للصورة وصفراً للكتابة.","مثّل عددين بين 0 و7 ثم اقرأ كل تمثيل بجمع الأوزان الظاهرة."],
    ru: ["Два состояния монеты позволяют собрать числовой индикатор.","Разложи три монеты. Дай позициям веса 4, 2 и 1 слева направо. Орёл означает вес позиции, решка — ноль.","Изобрази два числа от 0 до 7 и прочитай каждое обратно сложением."],
  },
  cpu: {
    de: ["Mit Papierkarten kannst du einen Befehlstakt sichtbar machen.","Beschrifte drei Zettel mit „lade 2“, „addiere 3“, „zeige Wert“. Nimm ein leeres Feld als Speicher.","Schiebe bei jedem Klopfen einen Zeiger genau eine Karte weiter und führe die Anweisung aus. Notiere den Speicher nach jedem Takt."],
    en: ["Paper cards let you see one instruction cycle at a time.","Label three slips “load 2”, “add 3”, “show value”. Draw an empty box for memory.","At each tap, move a pointer to the next card and carry it out. Record memory after each beat."],
    ar: ["تُظهر البطاقات الورقية عمل المعالج خطوة بخطوة.","اكتب على ثلاث بطاقات «حمّل 2» و«أضف 3» و«اعرض القيمة». ارسم خانة للذاكرة.","حرّك مؤشراً إلى البطاقة التالية مع كل طرقة ونفّذ التعليمة. سجّل محتوى الذاكرة بعد كل نبضة."],
    ru: ["Бумажные карточки показывают выполнение команд по тактам.","Напиши на трёх карточках «загрузи 2», «прибавь 3», «покажи значение». Начерти ячейку памяти.","На каждый стук перемещай указатель на следующую карточку и выполни команду. Запиши значение после каждого такта."],
  },
  grid: {
    de: ["Brettspiele lassen sich Zug für Zug auf Papier prüfen.","Zeichne ein kleines Spielfeld für das Spiel dieser Lektion. Lege den Ausgangszustand mit Münzen aus und notiere den nächsten Zug.","Wende die Regel aus der Lektion auf eine Kopie des Feldes an. Vergleiche Feld für Feld und markiere jede Änderung."],
    en: ["You can check a board game one move at a time on paper.","Draw a small board for this lesson’s game. Use coins for the starting position and record the next move.","Apply the lesson rule on a copy of the board. Compare square by square and mark every change."],
    ar: ["يمكنك فحص لعبة لوحية نقلةً بعد أخرى على الورق.","ارسم لوحة مصغرة للعبة الدرس ومثّل وضع البداية بقطع نقدية واكتب النقلة التالية.","طبّق قاعدة الدرس على نسخة من اللوحة. قارن الخانات وعلّم كل تغيير."],
    ru: ["Настольную игру можно проверить на бумаге ход за ходом.","Нарисуй поле для игры из урока. Выложи начальную позицию монетами и запиши следующий ход.","Примени правило урока на копии поля. Сравни клетки и отметь изменения."],
  },
  todo: {
    de: ["Eine Einkaufsliste macht gespeicherte Zustände sichtbar.","Zeichne drei Zeilen für Einkäufe mit je einem Kästchen. Markiere einen Einkauf als erledigt und zähle die offenen.","Füge eine vierte Zeile hinzu und nimm den Haken einer alten zurück. Prüfe, welche Zahlen sich ändern."],
    en: ["A shopping list makes saved states visible.","Draw three shopping items with one checkbox each. Tick one item and count what is left.","Add a fourth item and untick an old one. Check which counts change."],
    ar: ["توضح قائمة التسوق الحالات المحفوظة.","اكتب ثلاثة مشتريات وأمام كل منها مربع. علّم شراءً واحداً وعدّ الباقي.","أضف شراءً رابعاً وأزل علامة قديمة. تحقّق من الأعداد التي تتغير."],
    ru: ["Список покупок наглядно показывает состояния записей.","Нарисуй три строки с покупками и флажками. Отметь одну покупку и сосчитай оставшиеся.","Добавь четвёртую строку и сними прежний флажок. Проверь изменение счётчиков."],
  },
  quiz: {
    de: ["Eine selbst gebaute Quizkarte zeigt, wie Punkte entstehen.","Schreibe eine Frage mit drei Antworten auf eine Karte. Markiere auf der Rückseite die richtige Auswahl.","Spiele drei Antworten durch und notiere je einen Punkt für einen Treffer. Rechne den Anteil der Treffer aus."],
    en: ["A homemade quiz card shows how scores are earned.","Write a question and three choices on a card. Mark the correct choice on the back.","Try three answers in turn, awarding one point for each correct one. Calculate your hit rate."],
    ar: ["توضح بطاقة اختبار تصنعها كيف تُحسب النقاط.","اكتب سؤالاً وثلاثة اختيارات على بطاقة وعلّم الإجابة الصحيحة على ظهرها.","جرّب ثلاث إجابات تباعاً وسجّل نقطة لكل إجابة صحيحة. احسب نسبة النجاح."],
    ru: ["Своя карточка викторины показывает, как начисляются баллы.","Напиши вопрос и три варианта ответа. Отметь верный на обороте.","Разыграй три попытки, начисляя по баллу за попадание. Вычисли долю верных ответов."],
  },
  measure: {
    de: ["Ein Messblatt zeigt dir, was eine Änderung bewirkt.","Erfinde für einen Schulstand zwei Aushänge. Nimm als Beispiel 5 Besuche bei 25 Vorbeigehenden und 6 bei 40.","Berechne für jeden Aushang die Besuche je 100 Vorbeigehende. Schreibe auf, welche weitere Beobachtung für einen fairen Vergleich fehlt."],
    en: ["A tally sheet shows how to judge a change.","Imagine two posters for a school stall. Use 5 visits from 25 passers-by and 6 from 40.","Work out visits per 100 passers-by for each. What extra observation would make the comparison fairer?"],
    ar: ["يساعد جدول العدّ على تقييم أثر التغيير.","تخيّل ملصقين لكشك مدرسي. استخدم 5 زيارات من 25 ماراً و6 زيارات من 40 ماراً.","احسب عدد الزيارات لكل 100 مار لكل ملصق. ما الملاحظة الإضافية التي تجعل المقارنة أعدل؟"],
    ru: ["Таблица подсчётов помогает оценить изменение.","Придумай две афиши школьной ярмарки. Первую увидели 25 человек, зашли 5. Вторую увидели 40, зашли 6.","Посчитай число посещений на 100 прохожих. Какие ещё наблюдения сделают сравнение честнее?"],
  },
  poster: {
    de: ["Auf einem Aushang lässt sich prüfen, ob ein Angebot verständlich ist.","Skizziere für eine erfundene Fahrradwerkstatt einen Aushang. Notiere Zielgruppe, ein konkretes Angebot und den nächsten Schritt.","Lies ihn aus Sicht einer Person mit plattem Reifen. Ersetze eine vage Zusage durch eine nachprüfbare Angabe."],
    en: ["A poster lets you test whether an offer makes sense.","Sketch a notice for an imaginary bike shop. Add the audience, one specific service and the next step.","Read it as someone with a flat tyre. Replace one vague promise with something a customer could verify."],
    ar: ["يمكنك بملصق تجريبي اختبار وضوح العرض.","صمّم إعلاناً لورشة دراجات خيالية. اذكر الجمهور وخدمة محددة والخطوة التالية.","اقرأه كمن ثُقب إطار دراجته. استبدل وعداً غامضاً بمعلومة يمكن التحقق منها."],
    ru: ["Объявление помогает проверить, понятно ли предложение.","Набросай объявление для вымышленной веломастерской. Укажи аудиторию, одну услугу и следующий шаг.","Прочитай текст глазами человека с проколотой шиной. Замени туманное обещание проверяемой деталью."],
  },
  search: {
    de: ["Eine gute Überschrift hilft beim Finden einer passenden Seite.","Schreibe eine Suchanfrage für einen Fahrradladen und zwei mögliche Seitentitel auf Papier.","Ordne jeder Überschrift den Inhalt zu, den du dort erwartest. Verbessere den Titel, der die Frage schlechter trifft."],
    en: ["A good heading makes a useful page easier to find.","On paper, write a search query for a bike shop and two possible page titles.","List what you expect behind each title. Improve the title that answers the query less well."],
    ar: ["العنوان الواضح يسهّل العثور على الصفحة المناسبة.","اكتب عبارة بحث عن متجر دراجات وعنوانين محتملين لصفحتين.","دوّن المحتوى المتوقع لكل عنوان وحسّن العنوان الأبعد عن مقصود البحث."],
    ru: ["Понятный заголовок помогает найти нужную страницу.","Запиши поисковый запрос про веломагазин и два возможных заголовка страниц.","Для каждого назови ожидаемое содержимое. Улучши заголовок, который хуже отвечает на запрос."],
  },
  source: {
    de: ["Eine Quellenkarte hilft dir später, eine Behauptung erneut zu prüfen.","Nimm die Verpackung eines Alltagsprodukts. Schreibe eine sichtbare Angabe wörtlich ab und notiere, wo sie steht.","Formuliere eine weitergehende Vermutung. Markiere, was du zusätzlich sehen oder messen müsstest, um sie zu prüfen."],
    en: ["A source card helps you check a claim again later.","Take some product packaging. Copy one visible claim exactly and record where it appears.","Form a hypothesis that goes one step further. Identify what else you would have to see or measure to test it."],
    ar: ["تساعدك بطاقة المصدر على إعادة فحص ادّعاء لاحقاً.","خذ عبوة منتج وانقل منها عبارة كما هي وسجّل موضعها.","اكتب فرضية تتجاوز العبارة وحدّد ما يلزم رصده أو قياسه لاختبارها."],
    ru: ["Карточка источника помогает вернуться к проверке утверждения.","Возьми упаковку товара. Дословно выпиши одну надпись и укажи её место.","Сформулируй более широкое предположение. Запиши, что понадобится наблюдать или измерить для проверки."],
  },
  service: {
    de: ["Ein Testordner lässt sich nach einer Pause wiederfinden.","Lege in deinen Dokumenten über den Dateimanager einen neuen Übungsordner an. Speichere darin eine eigene Textdatei mit einer kurzen Zeile.","Öffne den Ordner erneut. Nenne seinen Pfad, finde die Datei und vergleiche die Zeile mit deiner Erinnerung."],
    en: ["A test folder makes it easy to find your work again after a break.","In your file manager, create a new practice folder in Documents. Save a text file containing one line of your own.","Reopen the folder. Identify its path, find the file and compare the line with what you remember."],
    ar: ["يسهّل مجلد التدريب العثور على عملك بعد فترة.","أنشئ بمدير الملفات مجلداً جديداً في مستنداتك واحفظ فيه ملف نص يحوي سطراً من عندك.","افتح المجلد مجدداً وحدد مساره واعثر على الملف وقارن سطره بما تتذكر."],
    ru: ["Учебную папку можно найти и после перерыва.","Создай в документах через файловый менеджер новую папку. Сохрани в ней текстовый файл с придуманной строкой.","Открой папку заново. Назови путь, найди файл и сравни строку с тем, что запомнил."],
  },
  fake: {
    de: ["Unabhängige Kontaktdaten helfen beim Prüfen verdächtiger Nachrichten.","Erfinde auf Papier eine Paketnachricht mit Zeitdruck. Markiere Forderung, Absenderbehauptung und behauptete Frist.","Lege die Nachricht weg und beschreibe, wie du den Lieferstatus über deine eigene Bestellübersicht prüfen würdest."],
    en: ["An independent contact route helps you check suspicious messages.","On paper, invent an urgent delivery notice. Mark the request, claimed sender and deadline.","Put it aside and describe how you would check the delivery in your own order history."],
    ar: ["تساعدك قناة مستقلة على فحص الرسائل المريبة.","اخترع على الورق رسالة شحن عاجلة. حدّد الطلب وهوية المرسل المزعومة والمهلة.","ضع الرسالة جانباً وصف كيف تتحقق من الشحنة عبر سجل طلباتك أنت."],
    ru: ["Независимый канал связи помогает проверять подозрительные сообщения.","Сочини на бумаге срочное сообщение о посылке. Отметь просьбу, заявленного отправителя и срок.","Отложи сообщение. Опиши, как бы ты проверил доставку через свою историю заказов."],
  },
  accounts: {
    de: ["Getrennte Zugänge begrenzen die Folgen eines verlorenen Schlüssels.","Zeichne zwei erfundene Konten. Gib jedem ein eigenes farbiges Schlüssel-Symbol und zeichne seine Wiederherstellung ein.","Streiche eines der Symbole durch. Verfolge, welches Konto noch erreichbar ist und warum."],
    en: ["Separate logins limit the effect of losing a key.","Draw two imaginary accounts. Give each a different coloured key symbol and sketch its recovery method.","Cross out one symbol. Trace which accounts you could still use and why."],
    ar: ["يحدّ فصل بيانات الدخول من أثر ضياع مفتاح واحد.","ارسم حسابين خياليين وخصّص لكل منهما رمز مفتاح بلون مختلف وارسم وسيلة الاسترداد.","اشطب أحد الرمزين وتتبع الحسابات التي لا يزال دخولها ممكناً واذكر السبب."],
    ru: ["Раздельные способы входа ограничивают последствия потери ключа.","Нарисуй два вымышленных аккаунта. Добавь к каждому свой цветной ключ и способ восстановления.","Зачеркни один символ. Проследи, к каким аккаунтам всё ещё есть доступ и почему."],
  },
  ownership: {
    de: ["Auf einer Skizze kannst du Zugriffsrechte klären, bevor Daten freigegeben werden.","Zeichne zwei erfundene Nutzer und je eine private Notiz. Trage in eine kleine Tabelle ein, wer welche Notiz lesen und ändern darf.","Spiele einen erlaubten und einen abgelehnten Wunsch mit Papierkarten durch. Vergleiche beide mit deiner Tabelle."],
    en: ["A sketch lets you check access rules before sharing data.","Draw two fictitious users with a private note each. Make a table of who may read and edit each note.","Play out one permitted request and one denied request with paper cards. Check both against your table."],
    ar: ["يتيح الرسم مراجعة صلاحيات الوصول قبل مشاركة البيانات.","ارسم مستخدمين خياليين لكل منهما ملاحظة خاصة. أنشئ جدولاً بمن يحق له قراءة كل ملاحظة وتعديلها.","مثّل ببطاقات طلباً مسموحاً وآخر مرفوضاً وقارنهما بالجدول."],
    ru: ["Схема помогает проверить права доступа до передачи данных.","Нарисуй двух вымышленных пользователей с личной заметкой у каждого. Составь таблицу прав чтения и изменения.","Разыграй на бумаге один разрешённый и один запрещённый запрос. Сверь оба с таблицей."],
  },
  privacy: {
    de: ["Vor dem Teilen eines Bildes kannst du den sichtbaren Ausschnitt selbst prüfen.","Zeichne eine Postkarte mit einer erfundenen Anschrift. Fotografiere sie und beschneide eine Kopie auf die Briefmarke.","Öffne die exportierte Kopie separat. Prüfe jede Ecke auf lesbare Reste der Anschrift."],
    en: ["You can inspect what remains visible in a picture before sharing it.","Draw a postcard with a fictitious address. Photograph it and crop a copy to the postage stamp.","Open the exported copy separately. Inspect all four corners for readable parts of the address."],
    ar: ["يمكنك مراجعة ما يبقى ظاهراً في صورة قبل مشاركتها.","ارسم بطاقة بريدية بعنوان خيالي وصوّرها ثم قصّ نسخة حول الطابع.","افتح النسخة المصدّرة وحدها وافحص زواياها الأربع بحثاً عن أجزاء مقروءة من العنوان."],
    ru: ["До отправки изображения можно проверить его видимую область.","Нарисуй открытку с вымышленным адресом, сфотографируй и обрежь копию до марки.","Отдельно открой сохранённую копию. Проверь все четыре угла на читаемые фрагменты адреса."],
  },
  schedule: {
    de: ["Ein Papierkalender macht Zeitregeln überprüfbar.","Zeichne einen Tag mit 24 Stunden. Erfinde eine Regel für ein regelmäßiges Erinnern und markiere alle passenden Stunden.","Beginne die Markierungen ein zweites Mal bei einer anderen Startzeit. Welche Termine ändern sich?"],
    en: ["A paper calendar lets you check a timing rule.","Draw a day with 24 hours. Invent a rule for a recurring reminder and mark all matching hours.","Start marking again with a different starting time. Which reminders change?"],
    ar: ["يمكن التحقق من القواعد الزمنية باستخدام تقويم ورقي.","ارسم يوماً من 24 ساعة واختر قاعدة لتذكير متكرر. علّم كل الساعات الموافقة.","أعد التعليم من وقت بداية مختلف. أي المواعيد يتغير؟"],
    ru: ["Бумажный календарь позволяет проверить правило расписания.","Начерти 24 часа суток. Придумай правило повторяющегося напоминания и отметь подходящие часы.","Начни разметку с другого времени. Какие напоминания изменятся?"],
  },
  cost: {
    de: ["Ein kleiner Kassenbon macht Kosten und Erlös vergleichbar.","Spiele einen Verkauf mit erfundenen Preisen durch. Notiere Verkaufspreis, Material und Werbung für einen Artikel.","Ziehe beide Kosten vom Erlös ab. Ändere einen Posten und berechne, ab welchem Preis gerade alle Kosten gedeckt wären."],
    en: ["A small receipt makes revenue and costs comparable.","Simulate a sale with invented prices. List the sale price, materials and promotion cost for one item.","Subtract both costs from revenue. Change one item and find the price that would just cover costs."],
    ar: ["يبيّن إيصال صغير الفرق بين الإيراد والتكاليف.","مثّل عملية بيع بأسعار افتراضية. دوّن ثمن البيع وتكلفة المواد والإعلان لقطعة واحدة.","اطرح التكلفتين من الإيراد. غيّر بنداً واحسب السعر الذي يغطي التكاليف تماماً."],
    ru: ["На маленьком чеке удобно сопоставить выручку и затраты.","Разыграй продажу с вымышленными ценами. Запиши цену, стоимость материалов и рекламы одной вещи.","Вычти обе затраты из выручки. Измени один пункт и вычисли цену безубыточности."],
  },
  flow: {
    de: ["Auf einem Tisch kannst du einen Ablauf untersuchen, bevor du ihn automatisierst.","Lege drei Zettel für Eingang, Bedingung und Ergebnis aus. Schreibe für einen erfundenen Buchwunsch einen passenden Wert auf jeden.","Spiele einen zweiten Wunsch durch, der die Bedingung verfehlt. Markiere, wo er liegen bleiben soll."],
    en: ["You can test a process on your desk before automating it.","Lay out three cards for input, condition and result. Fill them in for an imaginary book request.","Try a second request that fails the condition. Mark where it should stop."],
    ar: ["يمكن فحص سير العمل على الطاولة قبل أتمتته.","ضع ثلاث بطاقات للمدخل والشرط والنتيجة واملأها لطلب كتاب خيالي.","جرّب طلباً ثانياً لا يحقق الشرط وحدّد البطاقة التي ينبغي أن يتوقف عندها."],
    ru: ["Процесс можно проверить на столе до автоматизации.","Разложи карточки «вход», «условие» и «результат». Заполни их для вымышленной заявки на книгу.","Разыграй вторую заявку, которая не подходит под условие. Отметь место её остановки."],
  },
  handoff: {
    de: ["Eine zweite Person kann eine klare Arbeitsnotiz später übernehmen.","Baue aus drei Gegenständen eine kleine Anordnung. Schreibe eine Anleitung mit Ziel und sichtbarem Endzustand.","Räume ab und baue sie nach der Notiz wieder auf. Ergänze die erste Angabe, die dir dabei fehlt."],
    en: ["Someone else can pick up a clear work note later.","Arrange three objects. Write instructions with a goal and a visible end state.","Clear the arrangement and rebuild it from the note. Add the first detail you found missing."],
    ar: ["يمكن لشخص آخر متابعة العمل لاحقاً من ملاحظة واضحة.","رتّب ثلاثة أشياء واكتب تعليمات تبيّن الهدف والشكل النهائي المرئي.","فكّ الترتيب وأعد بناءه من الملاحظة ثم أضف أول تفصيل وجدته ناقصاً."],
    ru: ["Понятная записка позволяет передать работу другому.","Расставь три предмета. Запиши инструкцию с целью и видимым конечным состоянием.","Разбери конструкцию и восстанови её по записке. Добавь первую недостающую деталь."],
  },
  troubleshoot: {
    de: ["Eine kurze Beobachtung hilft beim Beschreiben eines Computerproblems.","Öffne ein eigenes leeres Dokument. Notiere, welches Fenster du gewählt hast und was du beim Tippen eines Buchstabens erwartest.","Führe diesen einen Schritt aus. Schreibe daneben, was tatsächlich auf dem Bildschirm erschien."],
    en: ["A short observation helps you describe a computer problem.","Open a blank document of your own. Record which window is active and what you expect when typing a letter.","Carry out that one step. Record what actually appeared on screen alongside the prediction."],
    ar: ["تساعد ملاحظة قصيرة على وصف مشكلة في الحاسوب.","افتح مستنداً فارغاً يخصك ودوّن النافذة النشطة وما تتوقعه عند كتابة حرف.","نفّذ الخطوة الواحدة وسجّل ما ظهر فعلاً بجانب توقعك."],
    ru: ["Короткое наблюдение помогает описать неполадку.","Открой новый пустой документ. Запиши, какое окно активно и чего ты ждёшь при вводе буквы.","Выполни один шаг. Рядом с прогнозом запиши, что появилось на экране."],
  },
  copies: {
    de: ["Mit getrennten Kopien lässt sich eine Änderung rückgängig machen.","Erstelle in einem neuen Übungsordner eine Textnotiz mit zwei Zeilen. Dupliziere sie und ändere eine Zeile in der Kopie.","Öffne beide nebeneinander und finde die Änderung. Stelle den ursprünglichen Wortlaut nur in der Kopie wieder her."],
    en: ["Separate copies let you undo a change.","In a new practice folder create a two-line note. Duplicate it and change one line in the copy.","Open both side by side and identify the change. Restore the original wording in the copy."],
    ar: ["تتيح لك النسخ المنفصلة التراجع عن تعديل.","أنشئ في مجلد تدريب جديد ملاحظة من سطرين وانسخها وعدّل سطراً في النسخة.","افتح الملفين جنباً إلى جنب وحدد التغيير ثم أعد الصياغة الأصلية في النسخة."],
    ru: ["Раздельные копии позволяют отменять правки.","В новой учебной папке создай заметку из двух строк. Сделай копию и измени в ней одну строку.","Открой оба файла рядом и найди изменение. Восстанови исходную строку в копии."],
  },
  form: {
    de: ["Ein Formular mit festen Feldern vermeidet Missverständnisse.","Zeichne einen Bestellzettel für Apfel oder Birne, Menge 1 bis 5. Schreibe neben jedes Feld seine erlaubten Werte.","Probiere einen gültigen Eintrag und einen Buchstaben im Mengenfeld auf dem Papier. Zeige, an welcher Stelle die Eingabe korrigiert wird."],
    en: ["A form with defined fields prevents mix-ups.","Draw an order slip for apples or pears, quantity 1 to 5. Write the allowed values beside each field.","Try one valid order and one with a letter as its quantity on paper. Identify the field to correct."],
    ar: ["تتفادى الاستمارة ذات الخانات المحددة الالتباس.","ارسم طلباً للتفاح أو الكمثرى بكمية من 1 إلى 5 واكتب القيم المسموحة لكل خانة.","جرّب طلباً صالحاً وآخر بحرف مكان الكمية وحدّد على الورق الخانة التي تحتاج إلى تصحيح."],
    ru: ["Форма с заданными полями помогает избежать путаницы.","Нарисуй бланк заказа яблок или груш в количестве от 1 до 5. Подпиши допустимые значения.","Заполни один верный бланк и один с буквой вместо количества. Укажи поле для исправления."],
  },
  encoding: {
    de: ["Eine andere Schreibweise kann denselben Inhalt lesbar erhalten.","Vereinbare auf einem Blatt A = 01, B = 02 und C = 03. Schreibe eine kurze Folge dieser Buchstaben und übersetze sie.","Gib die Zahlengruppen zusammen mit der Tabelle einer zweiten Person oder lies sie selbst zurück. Vergleiche mit dem Original."],
    en: ["A different notation can still reveal the same content.","On paper, agree on A = 01, B = 02 and C = 03. Write a short string of those letters and convert it.","Give the number pairs and table to someone else or decode them yourself. Compare with the original."],
    ar: ["قد يظل المحتوى نفسه قابلاً للقراءة بعد تغيير طريقة كتابته.","اتفق على الورق أن A = 01 وB = 02 وC = 03. اكتب سلسلة من هذه الحروف وحوّلها.","أعط الأعداد والجدول لشخص آخر أو فكّها بنفسك ثم قارن بالأصل."],
    ru: ["Другая запись может передавать тот же читаемый текст.","Запиши таблицу A = 01, B = 02 и C = 03. Придумай строку из этих букв и замени их числами.","Дай пары чисел и таблицу другому человеку или расшифруй сам. Сравни с исходной строкой."],
  },
  local: {
    de: ["Öffnungszeiten und Anschrift lassen sich auf Widersprüche prüfen.","Erfinde für eine Bücherei ein Türschild und eine Online-Karte mit Adresse und Öffnungszeiten. Baue einen Unterschied ein.","Spiele einen Besuch zur fraglichen Zeit durch. Markiere die Stelle, die du vor einem Besuch klären müsstest."],
    en: ["You can check opening hours and addresses for contradictions.","Invent a door notice and an online listing for a library. Include its address and hours, with one difference.","Plan a visit at the disputed time. Mark the detail you would need to check first."],
    ar: ["يمكنك مراجعة أوقات الدوام والعناوين بحثاً عن تعارض.","اخترع لافتة باب وبطاقة إلكترونية لمكتبة مع العنوان والدوام واكتب تفصيلاً مختلفاً.","خطط لزيارة في الوقت المختلف وحدّد المعلومة التي يلزم التحقق منها أولاً."],
    ru: ["Адреса и часы работы можно проверить на расхождения.","Придумай вывеску и сетевую карточку библиотеки. Укажи адрес и часы, допустив одно расхождение.","Спланируй посещение в спорное время. Отметь, что придётся уточнить."],
  },
  map: {
    de: ["Ein Seitenplan zeigt, welche Inhalte über Links erreichbar sind.","Zeichne Startseite, Öffnungszeiten und Kontakt einer fiktiven Bücherei als drei Kästen. Verbinde die vorgesehenen Links.","Folge nur deinen eingezeichneten Links ab der Startseite. Finde eine Sackgasse und ergänze den fehlenden Rückweg."],
    en: ["A site map shows which information can be reached through links.","Draw boxes for an imaginary library’s home page, opening hours and contact page. Connect them with the planned links.","Starting from home, follow only those links. Find a dead end and add a way back."],
    ar: ["تبيّن خريطة الموقع أيّ محتوى يمكن الوصول إليه عبر الروابط.","ارسم صناديق للصفحة الرئيسية وساعات الدوام والاتصال لمكتبة خيالية. صِل الروابط التي تخطط لها.","اتبع الروابط المرسومة فقط من الرئيسية. اعثر على نهاية مغلقة وأضف مساراً للعودة."],
    ru: ["Карта сайта показывает, куда можно попасть по ссылкам.","Нарисуй три блока для главной страницы, часов работы и контактов вымышленной библиотеки. Соедини их ссылками.","Начиная с главной, ходи только по нарисованным ссылкам. Найди тупик и добавь путь назад."],
  },
  newsletter: {
    de: ["Beim Entwurf einer Nachricht kannst du die Sicht der Empfänger prüfen.","Skizziere für einen erfundenen Bücherclub eine Anmeldung und eine Begrüßungsnachricht auf Papier.","Zeige mit dem Finger, wo Zweck, Häufigkeit und Abmeldung erkennbar sind. Ergänze einen fehlenden Punkt."],
    en: ["You can check a draft message from the recipient’s point of view.","Sketch a signup form and welcome message for an imaginary book club on paper.","Point to the purpose, frequency and way to unsubscribe. Add one missing detail."],
    ar: ["يمكن مراجعة مسودة الرسالة من منظور المتلقي.","ارسم على الورق نموذج اشتراك ورسالة ترحيب لنادي كتب خيالي.","حدّد الغرض وعدد مرات الإرسال وطريقة إلغاء الاشتراك وأكمل تفصيلاً ناقصاً."],
    ru: ["Черновик письма можно проверить глазами получателя.","Нарисуй форму подписки и приветственное письмо для вымышленного книжного клуба.","Покажи, где указаны цель, частота и способ отписки. Добавь недостающую деталь."],
  },
  payment: {
    de: ["Ein Durchgang mit Spielgeld macht einen Bezahlstatus verständlich.","Beschrifte drei Zettel mit „bestellt“, „bezahlt“ und „erstattet“. Benutze eine Münze als Spielguthaben.","Spiele eine Bestellung und eine Erstattung nach. Notiere nach jedem Schritt Guthaben und Bestellstatus getrennt."],
    en: ["Play money makes a payment status easier to understand.","Label three slips “ordered”, “paid” and “refunded”. Use a coin as a pretend balance.","Play through an order and a refund. Record balance and order status separately after each step."],
    ar: ["توضّح نقود اللعب معنى حالة الدفع.","اكتب على ثلاث بطاقات «طُلب» و«دُفع» و«رُدّ المبلغ». مثّل الرصيد بقطعة نقدية.","مثّل طلباً واسترداداً وسجّل الرصيد وحالة الطلب كلّاً على حدة بعد كل خطوة."],
    ru: ["Условная монета помогает понять статус оплаты.","Подпиши три карточки «заказано», «оплачено» и «возвращено». Возьми монетку как игровой остаток.","Разыграй заказ и возврат. Отдельно записывай остаток и статус заказа после каждого шага."],
  },
  rules: {
    de: ["Ein kleines Regelsystem lässt sich von Hand Schritt für Schritt prüfen.","Starte auf Papier mit A. Erlaube als einzige Regel, rechts jeweils ein B anzuhängen. Schreibe drei erreichbare Wörter auf.","Wähle ein Zielwort und untersuche, ob eine Reihe erlaubter Schritte es erzeugt. Begründe dein Urteil an der Regel."],
    en: ["A small formal system can be checked step by step by hand.","Start with A on paper. Allow one rule, appending one B to the right. Write three reachable words.","Choose a target word and investigate whether some permitted sequence produces it. Justify your answer from the rule."],
    ar: ["يمكن فحص نظام قواعد صغير يدوياً خطوة بخطوة.","ابدأ على الورق بالحرف A واسمح بقاعدة واحدة تضيف B إلى اليمين. اكتب ثلاث كلمات ممكنة.","اختر كلمة هدف وافحص هل تولّدها خطوات مسموحة. علّل رأيك بالقاعدة."],
    ru: ["Маленькую систему правил можно исследовать вручную.","Начни на бумаге с A. Разреши одно правило — приписывать B справа. Запиши три достижимых слова.","Выбери целевое слово и проверь, можно ли получить его допустимыми шагами. Обоснуй ответ правилом."],
  },
  gap: {
    de: ["Zwischenwerte helfen beim genauen Ablesen einer Skala.","Zeichne einen Zahlenstrahl von 2 bis 3 und markiere die Mitte. Beschrifte sie mit ihrem Wert.","Wiederhole die Halbierung auf einem der Teilstücke dreimal. Prüfe jede neue Zahl durch Verdoppeln ihres Abstands vom linken Ende des Teilstücks."],
    en: ["Intermediate values help you read a scale more precisely.","Draw a number line from 2 to 3. Mark its midpoint and label it.","Bisect one of the resulting intervals three more times. Check each new number by doubling its distance from the left end of its interval."],
    ar: ["تساعد القيم البينية على قراءة التدريج بدقة.","ارسم خط أعداد من 2 إلى 3 وضع قيمة المنتصف عند علامتها.","نصّف أحد المقاطع الناتجة ثلاث مرات أخرى. افحص كل قيمة بمضاعفة بُعدها عن الطرف الأيسر لمقطعها."],
    ru: ["Промежуточные значения помогают точнее читать шкалу.","Начерти отрезок от 2 до 3. Отметь середину и подпиши её значение.","Раздели один из полученных отрезков пополам ещё три раза. Для проверки удваивай расстояние от левого края каждого отрезка до его середины."],
  },
  koch: {
    de: ["Eine wiederholte Zeichenregel verändert die Länge einer Linie.","Zeichne ein 9 cm langes Segment. Ersetze das mittlere Drittel durch die zwei anderen Seiten eines gleichseitigen Dreiecks.","Zähle und miss die neuen Segmente. Sage die Länge nach einer weiteren Anwendung auf alle Segmente voraus."],
    en: ["A repeated drawing rule changes a line’s length.","Draw a 9 cm segment. Replace its middle third with the other two sides of an equilateral triangle.","Count and measure the new segments. Predict the length after applying the rule once more to every segment."],
    ar: ["تغيّر قاعدة رسم متكررة طول الخط.","ارسم قطعة طولها 9 سم واستبدل ثلثها الأوسط بالضلعين الآخرين لمثلث متساوي الأضلاع.","عدّ القطع الجديدة وقسها وتوقع الطول بعد تطبيق القاعدة مرة أخرى على كل قطعة."],
    ru: ["Повторение правила рисования меняет длину линии.","Начерти отрезок длиной 9 см. Замени среднюю треть двумя другими сторонами равностороннего треугольника.","Сосчитай и измерь новые отрезки. Предскажи длину после ещё одного применения правила к каждому."],
  },
  apps: {
    de: ["Die Versionsangabe hilft dir, zwei Installationen auseinanderzuhalten.","Öffne bei einer bereits installierten App den Bereich „Über“ oder „Info“. Notiere den Namen und die angezeigte Versionsnummer in deinem Heft.","Suche dieselbe Angabe nach dem Schließen noch einmal selbst. Vergleiche beide Notizen Zeichen für Zeichen."],
    en: ["A version number helps tell installations apart.","Open About or Info in an app you already use. Write down its name and displayed version number.","After closing it, find the same information again and compare both notes character by character."],
    ar: ["يساعد رقم الإصدار على التمييز بين نسختين مثبتتين.","افتح قسم «حول» أو «معلومات» في تطبيق تستعمله ودوّن اسمه ورقم إصداره.","أغلقه واعثر على المعلومة مرة أخرى وقارن الملاحظتين حرفاً بحرف."],
    ru: ["Номер версии помогает отличать установки.","Открой раздел «О программе» в установленном приложении. Запиши название и номер версии.","Закрой его, найди эти данные заново и сравни обе записи посимвольно."],
  },
  cards: {
    de: ["Mit einer Entscheidungsregel kannst du eigenes Material sortieren.","Schreibe sechs erfundene Buchpreise auf Karten. Sortiere sie nach einer selbst gewählten Preisgrenze.","Ergänze eine Karte genau am Grenzwert. Präzisiere die Regel so, dass jemand anderes sie gleich einsortieren kann."],
    en: ["A decision rule helps you sort your own material.","Write six imaginary book prices on cards. Sort them using a price threshold of your choice.","Add a card exactly at the threshold. Refine the rule so someone else would sort it the same way."],
    ar: ["تساعدك قاعدة القرار على فرز موادك.","اكتب ستة أسعار افتراضية لكتب على بطاقات وفرزها بحسب حد سعري تختاره.","أضف بطاقة بسعر يساوي الحد تماماً ودقّق القاعدة حتى يستطيع شخص آخر تصنيفها مثلك."],
    ru: ["Правило решения помогает сортировать свои материалы.","Напиши шесть вымышленных цен книг на карточках. Рассортируй их по выбранной ценовой границе.","Добавь карточку с граничной ценой. Уточни правило, чтобы другой человек положил её в ту же группу."],
  },
  wave: {
    de: ["Eine Papierwelle hilft beim Vergleichen wiederkehrender Signale.","Zeichne eine waagrechte Mittellinie und darüber zwei gleich lange Wellen mit jeweils zwei vollständigen Schwingungen.","Verdopple bei einer Zeichnung nur den Abstand der Gipfel von der Mitte. Vergleiche Wellenhöhe und Gipfelabstand."],
    en: ["A paper wave helps compare recurring signals.","Draw a horizontal midline and two equally long waves with two full cycles each.","Redraw one wave with twice the peak height above the midline. Compare height and spacing between peaks."],
    ar: ["تساعد موجة مرسومة على مقارنة الإشارات المتكررة.","ارسم خط وسط أفقياً وموجتين بالطول نفسه لكل منهما دورتان كاملتان.","أعد رسم إحداهما بضعف ارتفاع القمم فوق الوسط وقارن الارتفاع والمسافة بين القمم."],
    ru: ["Рисунок волны помогает сравнить повторяющиеся сигналы.","Проведи среднюю линию и нарисуй две волны равной длины с двумя полными колебаниями каждая.","Перерисуй одну, удвоив высоту вершин над средней линией. Сравни высоту и расстояние между вершинами."],
  },
  rps: {
    de: ["Eine Tabelle zeigt dir, ob du jeden Spielausgang bedacht hast.","Zeichne für Schere, Stein und Papier eine Tabelle mit drei Zeilen und drei Spalten. Trage beide Spielzüge an den Rändern ein.","Spiele einige Paare mit den Händen durch und markiere Gewinner oder Gleichstand im passenden Feld."],
    en: ["A table shows whether you covered every game outcome.","Make a three-by-three table for rock, paper and scissors. Label its margins with the two players’ moves.","Try several pairs with your hands. Mark the winner or draw in the matching cell."],
    ar: ["يُظهر الجدول إن كنت قد حسبت جميع نتائج اللعبة.","ارسم جدولاً من ثلاثة صفوف وثلاثة أعمدة للعب حجر ورق مقص واكتب اختيارات اللاعبين على الهوامش.","مثّل بعض الأزواج بيديك وسجّل الفائز أو التعادل في الخانة الموافقة."],
    ru: ["Таблица показывает, учтены ли все исходы игры.","Начерти таблицу три на три для игры «камень, ножницы, бумага». Подпиши края ходами обоих игроков.","Покажи руками несколько пар и запиши победителя или ничью в нужной ячейке."],
  },
  desk: {
    de: ["Ein Papiermodell macht die Wirkung einer Programmregel sichtbar.","Schreibe drei erfundene Einkaufspreise und eine Versandgrenze auf. Stelle die Regel „Versand frei ab dieser Summe“ auf.","Spiele den Vergleich direkt unter, genau auf und direkt über der Grenze durch. Notiere jeweils Eingabe und Ausgabe."],
    en: ["A paper model makes the effects of a program rule visible.","Write three invented shopping totals and a delivery threshold on paper. Set the rule “free delivery at or above this amount”.","Test just below, exactly on and just above the threshold. Record the input and result each time."],
    ar: ["يبيّن نموذج ورقي أثر قاعدة برمجية.","اكتب ثلاثة مبالغ شراء خيالية وحداً للشحن المجاني. اجعل الشحن مجانياً ابتداءً من هذا المبلغ.","جرّب مبلغاً أقل قليلاً من الحد وآخر مساوياً وثالثاً أعلى قليلاً. دوّن المدخل والنتيجة."],
    ru: ["Бумажная модель помогает увидеть действие программного правила.","Запиши три вымышленные суммы покупки и порог бесплатной доставки. Считай доставку бесплатной начиная с порога.","Проверь значение чуть ниже порога, сам порог и значение чуть выше. Запиши вход и результат."],
  },
  dictionary: {
    de: ["Ein kleiner Zeichenvorrat reicht für ein Modell eines Generators.","Schreibe A, B und C auf drei Karten. Ziehe mit Zurücklegen viermal und notiere die Buchstabenfolge als Spielcode.","Ändere Länge oder Zeichenvorrat. Berechne die Anzahl möglicher Spielcodes vor und nach der Änderung."],
    en: ["A small alphabet is enough to model a generator.","Write A, B and C on three cards. Draw four times with replacement and record a pretend code.","Change the length or alphabet. Calculate the number of possible play codes before and after the change."],
    ar: ["تكفي أبجدية صغيرة لنمذجة مولّد.","اكتب A وB وC على ثلاث بطاقات واسحب أربع مرات مع إعادة البطاقة كل مرة. سجّل رمز اللعبة.","غيّر الطول أو الأبجدية واحسب عدد رموز اللعبة الممكنة قبل التغيير وبعده."],
    ru: ["Небольшого алфавита хватает для модели генератора.","Напиши A, B и C на трёх карточках. Четыре раза вытяни карточку, каждый раз возвращая её. Запиши игровой код.","Измени длину или набор букв. Рассчитай число возможных игровых кодов до и после изменения."],
  },
  browser: {
    de: ["Die Adresse einer Seite hilft dir, sie später gezielt wiederzufinden.","Öffne eine dir bekannte Seite über ein eigenes Lesezeichen. Tippe auf die Adresszeile und lies den vollständigen Hostnamen.","Vergleiche ihn mit der Beschriftung des Lesezeichens. Markiere in deiner Notiz den Hostnamen und den Beginn des Pfads."],
    en: ["A page address helps you find the same place again.","Open a familiar page from your own bookmark. Select the address bar and read the complete host name.","Compare it with the bookmark label. Mark the host name and the start of the path in your note."],
    ar: ["يساعدك عنوان الصفحة على العودة إلى المكان نفسه.","افتح صفحة مألوفة من إحدى إشاراتك المرجعية واضغط شريط العنوان واقرأ اسم المضيف كاملاً.","قارنه بعنوان الإشارة وعلّم في ملاحظتك اسم المضيف وبداية المسار."],
    ru: ["Адрес страницы помогает вернуться на неё.","Открой знакомую страницу из своей закладки. Выдели адресную строку и прочитай полное имя узла.","Сравни его с названием закладки. Отметь в записи имя узла и начало пути."],
  },
  dom: {
    de: ["Ein Gästebuch soll den Text eines Namens lesbar erhalten.","Schreibe auf Papier den Anzeigenamen <Tee>. Zeichne ein Namensschild und übertrage jedes der fünf Zeichen aus der Eingabe.","Entwirf im Texteditor ein zweites Schild für <Kakao>. Prüfe an beiden, ob die spitzen Klammern sichtbar bleiben."],
    en: ["A guestbook should preserve the characters of a name.","On paper, write the display name <Tee>. Draw a name badge and copy all five input characters onto it.","Design a second badge for <Cocoa> in a text editor. Check that the angle brackets remain visible on both."],
    ar: ["ينبغي لدفتر الزوار أن يحفظ أحرف الاسم المقروءة.","اكتب على الورق الاسم <Tee> وارسم بطاقة اسم وانقل إليها الأحرف الخمسة جميعها.","صمّم بطاقة ثانية باسم <Cocoa> في محرر نص وافحص بقاء القوسين ظاهرين في البطاقتين."],
    ru: ["Гостевая книга должна сохранять введённые символы имени.","Запиши на бумаге имя <Tee>. Нарисуй бейдж и перенеси на него все пять символов.","Создай второй бейдж с именем <Какао> в текстовом редакторе. Проверь видимость угловых скобок в обоих."],
  },
  api: {
    de: ["Ein Bestellschein kann zeigen, welche Felder eine Schnittstelle braucht.","Zeichne für einen Buchkatalog die Felder „Anfrage: Buchnummer“ und „Antwort: Titel“. Fülle zwei erfundene Buchnummern und Titel ein.","Lass eine Person eine Nummer nennen oder ziehe eine Karte. Spiele die Antwort für einen Treffer und für eine unbekannte Nummer durch."],
    en: ["An order slip shows which fields an interface needs.","Make a paper book catalogue with a request field for the book number and a reply field for the title. Add two fictitious entries.","Pick a number or ask someone to call one out. Work through the reply for a match and an unknown number."],
    ar: ["يوضح نموذج طلب الخانات التي تحتاجها واجهة تبادل.","اصنع فهرس كتب ورقياً بخانة طلب لرقم الكتاب وخانة رد للعنوان وأضف كتابين خياليين.","اختر رقماً أو اطلب من شخص اقتراحه. مثّل الرد لرقم موجود ثم لرقم مجهول."],
    ru: ["Бланк заказа помогает увидеть поля интерфейса.","Сделай бумажный каталог с полем запроса для номера книги и полем ответа для названия. Добавь две вымышленные записи.","Выбери номер сам или попроси кого-то назвать его. Разыграй ответ при совпадении и при неизвестном номере."],
  },
  network: {
    de: ["Die eingestellte Reichweite entscheidet, wer einen Dienst überhaupt erreichen kann.","Zeichne einen Computer, ein Telefon und einen Dienst auf dem Computer. Gib dem Dienst auf dem Blatt zuerst nur einen Zugang vom selben Gerät.","Zeichne eine zweite Version mit einem lokalen Netzzugang. Vergleiche die eingezeichneten Wege, ohne eine Freigabe am Gerät zu ändern."],
    en: ["A service’s configured reach determines who can reach it.","Draw a computer, a phone and a service on the computer. Give the service a paper route from the same device only.","Draw another version with a local network route. Compare the drawn paths without changing any actual sharing settings."],
    ar: ["يحدّد نطاق الخدمة الأجهزة القادرة على الوصول إليها.","ارسم حاسوباً وهاتفاً وخدمة على الحاسوب وصل الخدمة على الورق بالجهاز نفسه فقط.","ارسم نسخة ثانية بمسار عبر الشبكة المحلية وقارن المسارات المرسومة دون تغيير أي إعداد مشاركة."],
    ru: ["Настроенная область доступности определяет, кто может обратиться к сервису.","Нарисуй компьютер, телефон и сервис на компьютере. На первой схеме проведи путь к нему только с того же устройства.","Во второй добавь путь из локальной сети. Сравни схемы без изменений настроек устройств."],
  },
  secret: {
    de: ["Eine private Notiz braucht einen klaren Speicherort.","Beschrifte zwei Papierumschläge mit „intern“ und „für alle“. Schreibe einen erfundenen Testcode auf einen Zettel und einen öffentlichen Projektnamen auf einen zweiten.","Sortiere beide Zettel ein. Prüfe, was du aus dem öffentlichen Umschlag gefahrlos als Muster weitergeben könntest."],
    en: ["A private note needs a deliberate storage location.","Label two envelopes “internal” and “public”. Put a pretend test code on one slip and a public project name on another.","Sort the slips. Check which contents of the public envelope you could safely use as an example."],
    ar: ["تحتاج الملاحظة الخاصة إلى موضع حفظ مقصود.","اكتب على ظرفين «داخلي» و«عام». اكتب رمز اختبار خيالياً على ورقة واسم مشروع علنياً على أخرى.","وزّع الورقتين وافحص ما يمكن استخدامه كمثال من الظرف العام."],
    ru: ["Для закрытой заметки нужен отдельный способ хранения.","Подпиши два бумажных конверта «внутреннее» и «публичное». Запиши вымышленный код и открытое название проекта на разных листках.","Разложи листки. Проверь, что из публичного конверта можно дать как образец."],
  },
  bound: {
    de: ["Ein Eingabefeld braucht eine vorher festgelegte Größe.","Zeichne acht Kästchen für ein Etikett. Probiere einen kurzen Namen, acht Zeichen und neun Zeichen aus.","Notiere eine verständliche Rückmeldung, wenn der Name zu lang ist. Prüfe alle drei Fälle anhand derselben Regel."],
    en: ["An input field needs a chosen capacity.","Draw eight boxes for a label. Try a short name, eight characters and nine characters.","Write helpful feedback for a name that is too long. Check all three cases against the same rule."],
    ar: ["تحتاج خانة الإدخال إلى سعة محددة.","ارسم ثمانية مربعات لملصق وجرّب اسماً قصيراً ثم ثمانية أحرف ثم تسعة.","اكتب رسالة واضحة للاسم الطويل وافحص الحالات الثلاث بالقاعدة نفسها."],
    ru: ["Полю ввода нужна заданная вместимость.","Нарисуй восемь клеток для ярлыка. Проверь короткое имя, восемь и девять символов.","Напиши понятное сообщение для слишком длинного имени. Проверь все три случая по одному правилу."],
  },
  event: {
    de: ["Du kannst einen Klick und seine sichtbare Folge getrennt beobachten.","Öffne eine neue leere Notiz. Tippe in die Textfläche und beobachte den Cursor. Drücke danach einen Buchstaben.","Notiere beide Ereignisse in Reihenfolge und schreibe daneben, welcher sichtbare Zustand sich jeweils geändert hat."],
    en: ["You can observe a click separately from its visible effect.","Open a new blank note. Click or tap the text area and look for the caret, then type a letter.","Record the two events in order. Write the visible state change beside each one."],
    ar: ["يمكنك ملاحظة النقرة وأثرها المرئي بشكل منفصل.","افتح ملاحظة فارغة واضغط موضع الكتابة ولاحظ مؤشر النص ثم اكتب حرفاً.","سجّل الحدثين بالترتيب واكتب بجانب كل حدث التغيّر المرئي."],
    ru: ["Можно отдельно наблюдать щелчок и его видимое следствие.","Открой новую пустую заметку. Нажми в текстовой области и найди курсор, затем введи букву.","Запиши оба события по порядку и укажи видимое изменение состояния для каждого."],
  },
};

// Chapter numbers refer to the immutable library entry IDs. A named edition
// takes precedence because some archived routes now teach a defensive topic.
const chapters = {
  einstieg: ["computer-boot","computer-move","service","troubleshoot","search","apps","fake","accounts","computer-backup"],
  ki: ["cards","handoff","source","handoff"],
  machine: ["cpu","bits","cpu","cpu"],
  math: ["number","definition","successor","sets","successor","counterexample","gap","variable","chance","logic","rules"],
  matheanfassen: ["graph","graph","graph","fusion-rate","wave","graph"],
  mktg: ["local","measure","poster","poster","poster","flow","poster","newsletter","measure","cost","flow","flow"],
  seo: ["search","measure","local","source","map","map","cost","source","source","map","local","map"],
  proj: ["grid","grid","grid","grid","grid","todo","dictionary","rps"],
  srv: ["service","service","ownership","troubleshoot","copies","api","payment","ownership","schedule","code"]
};

const specific = {
  "einstieg-0-4":"computer-open", "einstieg-1-2":"computer-scale", "einstieg-1-3":"computer-edit",
  "einstieg-1-4":"computer-open", "einstieg-1-5":"computer-scale", "einstieg-2-1":"computer-edit",
  "einstieg-2-4":"service", "einstieg-2-5":"computer-backup", "einstieg-4-1":"browser",
  "einstieg-4-2":"browser", "einstieg-4-4":"browser", "einstieg-4-5":"privacy",
  "einstieg-8-2":"network", "einstieg-8-3":"payment", "einstieg-8-4":"computer-scale", "einstieg-8-5":"copies",
  "einstieg-master-1":"cards", "einstieg-master-2":"handoff", "einstieg-master-3":"handoff",
  "einstieg-master-4":"source", "einstieg-master-5":"computer-backup", "einstieg-master-quiz":"source",
  "ki-0-4":"source", "ki-3-1":"desk", "js-6":"dom", "js-7":"event",
  "machine-master":"cpu", "matheanfassen-master":"graph",
  "math-realität-1":"encoding", "math-realität-2":"number", "math-realität-3":"koch",
  "math-realität-4":"gap", "math-realität-5":"bits", "math-realität-6":"gap",
  "mktg-organisch":"poster", "proj-master":"quiz",
  "srv-0-2":"bash-location", "srv-0-3":"bash-mkdir", "srv-0-4":"html", "srv-1-2":"bash-read",
  "srv-1-4":"bash-list", "srv-7-3":"accounts", "srv-9-2":"stage-05-a", "srv-9-4":"computer-backup",
  "sec-0-3":"encoding", "sec-0-5":"encoding", "sec-3-6":"accounts", "sec-8-4":"copies",
  "ideenwerkstatt-0-1":"stage-10-a", "ideenwerkstatt-0-2":"stage-09-a", "ideenwerkstatt-0-3":"handoff",
  "ideenwerkstatt-1-1":"fusion-control", "ideenwerkstatt-1-2":"stage-06-a", "ideenwerkstatt-1-3":"handoff"
};

const workshop = {denken:"source",software:"flow",sprachen:"handoff",sicherheit:"ownership",marketing:"poster"};
const defenses = {
  "protection-dom":"dom", "protection-bounded":"bound", "protection-encoding":"encoding",
  "protection-ownership":"ownership", "protection-secrets":"secret", "protection-privacy":"privacy",
  "protection-changes":"stage-09-b", "protection-password":"accounts", "protection-permission":"stage-10-a",
  "protection-isolation":"copies", "protection-network":"network", "protection-database":"form",
  "protection-files":"ownership", "protection-commands":"form", "protection-assistant":"stage-10-b"
};

// Short, local expressions also give quiz-only reading editions an example a
// learner can trace in a notebook. No source text is evaluated.
const traceExamples = {
  python: ["print('Wolke')","type(3.5)","7 >= 8","sum(range(4))","['A', 'B'][1]",
    "len('Wolke')","8 / 2","round(3.45, 1)","type([]).__name__","sum([3, 5, 2])"],
  js: ["console.log('Wolke')","typeof 3.5","7 >= 8","[2, 4, 6].length","Math.max(3, 5)",
    "['A', 'B'][1]","'Wolke'.length","['click', 'input'][0]","Promise.resolve(2)",
    "({done:false}).done","/ab/.test('abc')"]
};
const examplesForMaster = {python:"({'room':'hall'})['room']",js:"['start', 'end'].join(' → ')"};

function traceGuide(entry, lang, chapter, blocks) {
  const guide=activities.code[lang];
  // Read only short self-contained value or output expressions into the guide.
  // Multi-line programs, imports, and external services stay in their lesson.
  const source = blocks.map(block => block.sample).filter(sample => typeof sample === "string")
    .flatMap(sample => sample.split(/\r?\n/)).map(line => line.trim())
    .find(line => line.length <= 90 && /^(?:print|console\.log)\((?:["'][\p{L}\p{N} .!?-]{1,50}["']|-?\d+(?:\.\d+)?)\);?$/u.test(line));
  const example = source || traceExamples[entry.track]?.[chapter] || examplesForMaster[entry.track];
  const prompt = {
    de:"Nimm diese Zeile ins Heft und sage ihre Ausgabe oder ihren Wert voraus.",
    en:"Copy this line into your notebook and predict its output or value.",
    ar:"انقل هذا السطر إلى دفترك وتوقّع المخرجات أو القيمة.",
    ru:"Запиши строку в тетрадь. Предскажи её вывод или значение."
  };
  return {why:guide[0],steps:[prompt[lang]+" "+example,guide[2]]};
}

export function readingPractice(entry, lang, device, edition, blocks = []) {
  if (!Object.hasOwn(activities.number,lang)) return;
  const experiment=!edition && chapterExperiment(entry.id,lang);
  if(experiment)return experiment;
  const [subject,chapter,section] = entry.id.split("-");
  let key = edition ? defenses[edition.canonicalId] : undefined;
  key ??= specific[entry.id] || specific[entry.id.replace(/-quiz$/,"")] || specific[subject+"-"+chapter];
  if (!key && (subject === "py" || subject === "js")) return traceGuide(entry,lang,chapter,blocks);
  if (!key && subject === "html") key = "html";
  if (!key && subject === "atelier") key = workshop[section];
  key ??= chapters[subject]?.[chapter];
  if (!key) return;
  const text = activities[key]?.[lang];
  if (text) return {why:text[0],steps:text.slice(1)};
  return computerPractice(key,lang,device) ?? otherPractice(key,lang);
}
