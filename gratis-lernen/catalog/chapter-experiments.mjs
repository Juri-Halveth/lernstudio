// These are individual paper experiments in existing chapters. They do not add lesson IDs.
const experiments={
  "proj-0-2":{
    de:["Die ganze Form muss an ihren neuen Platz passen.","Markiere im Papiergitter ein Hindernis. Schiebe einen Streifen aus drei Feldern so, dass nur die Spitze es berührt.","Prüfe jedes Zielfeld. Warum kann der Mittelpunkt allein den Zug nicht beurteilen?"],
    en:["The whole shape must fit at its destination.","Mark a blocked square on graph paper. Move a strip of three cells so only its tip overlaps the block.","Check each target square. Why is the centre alone insufficient?"],
    ar:["يجب أن يتسع المكان للشكل كله.","ضع عائقًا على مربع في ورقة مربعات. حرّك شريطًا من ثلاث خانات حتى يتداخل طرفه فقط مع العائق.","افحص كل خانة مستهدفة. لماذا لا يكفي فحص الوسط؟"],
    ru:["Для фигуры нужно место целиком.","Отметь преграду на клетчатой бумаге. Наложи полоску из трёх клеток так, чтобы только край занял закрытую клетку.","Проверь каждую клетку назначения. Что пропустит проверка только по центру?"]
  },
  "proj-0-3":{
    de:["Eine Drehung verändert die Lage und erhält die Nachbarschaft.","Färbe in einem Raster mit zwei Zeilen und drei Spalten die obere Zeile und das Feld links unten. Drehe das Blatt um 90° nach rechts.","Zeichne das Ergebnis aufrecht ab. Wie viele Zeilen hat es jetzt und wo ist die erste Zeile?"],
    en:["Rotation changes orientation and preserves neighbours.","In a grid of two rows and three columns, shade the top row and bottom left cell. Turn the paper a quarter turn clockwise.","Copy the result upright. How many rows are there now and where is the first row?"],
    ar:["الدوران يغيّر الاتجاه ويحفظ التجاور.","في شبكة من صفين وثلاثة أعمدة لوّن الصف الأعلى والمربع السفلي الأيسر. أدر الورقة ربع دورة مع عقارب الساعة.","انسخ النتيجة. كم صفًا صار لديك وأين الصف الأول؟"],
    ru:["Поворот меняет направление, сохраняя соседство.","В сетке из двух строк и трёх столбцов закрась верхнюю строку и нижнюю левую клетку. Поверни лист на 90° по часовой стрелке.","Перерисуй результат. Сколько теперь строк и где прежняя верхняя строка?"]
  },
  "proj-0-4":{
    de:["Beim Entfernen ganzer Zeilen bleibt die Reihenfolge der übrigen erhalten.","Stapele von unten vier Papierstreifen A, B, C und D. Nimm die vollständigen Reihen B und C zugleich heraus.","Schiebe die Lücken zu. Wie weit wandert D im Vergleich zu A?"],
    en:["Removing entire rows preserves the order of those left.","Stack four strips A, B, C and D from bottom to top. Remove the two complete rows B and C together.","Close the gaps. How far does D move compared with A?"],
    ar:["يبقى ترتيب الصفوف الباقية بعد حذف صفوف كاملة.","رتب أربعة أشرطة من الأسفل إلى الأعلى A وB وC وD. احذف الصفين المكتملين B وC معًا.","أغلق الفراغات. كم تحرّك D مقارنةً مع A؟"],
    ru:["Оставшиеся строки сохраняют порядок.","Разложи снизу вверх четыре полоски A, B, C и D. Убери сразу две полные строки B и C.","Сдвинь ряды вниз. Насколько сместилась D по сравнению с A?"]
  },
  "proj-0-5":{
    de:["Die Reihenfolge zweier Ereignisse kann das Ergebnis ändern.","Lege eine Münze über ein Hindernis. Sie soll nach rechts rücken und einen Schritt fallen. Ein blockierter Fall beendet die Bewegung sofort.","Spiele beide Reihenfolgen durch. In welcher bleibt die Münze oben?"],
    en:["Event order can change the outcome.","Place a coin just above a block. It should move right once and fall one step. A blocked fall stops all movement immediately.","Try both orders. Which one leaves the coin up high?"],
    ar:["ترتيب حدثين قد يغيّر النتيجة.","ضع عملة فوق عائق مباشرة. المطلوب خطوة يمينًا وخطوة هبوط. إذا مُنع الهبوط توقفت الحركة فورًا.","جرّب الترتيبين. متى تبقى العملة في الأعلى؟"],
    ru:["Порядок событий может менять результат.","Положи монету над преградой. Нужен шаг вправо и шаг вниз. Если падение заблокировано, движение сразу прекращается.","Проверь оба порядка. Когда монета останется наверху?"]
  },
  "proj-1-2":{
    de:["Auch diagonal angrenzende Zellen sind Nachbarn.","Markiere in einem 3×3-Feld die Mitte und alle vier Ecken als lebendig. Zähle die lebenden Nachbarn der Mitte.","Schalte die Mitte aus. Warum ändert sich ihre Nachbarzahl dabei nicht?"],
    en:["Diagonal cells count as neighbours too.","In a 3×3 grid mark the centre and all four corners alive. Count the centre’s live neighbours.","Switch the centre off. Why is its neighbour count unchanged?"],
    ar:["الخانات القطرية المجاورة تُحسب أيضًا.","في شبكة 3×3 اجعل الوسط والزوايا الأربع حية. عُدّ الجيران الأحياء للوسط.","أطفئ الوسط. لماذا لم يتغير عدد جيرانه؟"],
    ru:["Соседи по диагонали тоже считаются.","В сетке 3×3 отметь живыми центр и четыре угла. Посчитай живых соседей центра.","Выключи центр. Почему число его соседей не изменилось?"]
  },
  "proj-1-3":{
    de:["Alle Zellen lesen denselben vorherigen Zustand.","Zeichne drei lebende Zellen nebeneinander mit freiem Rand. Eine lebende Zelle überlebt mit zwei oder drei Nachbarn, eine leere wird bei genau drei lebendig.","Trage die nächste Generation auf einem zweiten Blatt ein. Was ginge schief, wenn du links sofort die erste Zelle ausradierst?"],
    en:["All cells read the same old state.","Draw three live cells side by side with space around them. A live cell survives with two or three live neighbours. A dead one comes alive with exactly three.","Draw the next generation on a second sheet. What would change if you erased the left cell immediately?"],
    ar:["تقرأ كل الخلايا الحالة السابقة نفسها.","ارسم ثلاث خلايا حية متجاورة في صف وحولها فراغ. تبقى الحية مع جارَين أو ثلاثة أحياء، وتولد خلية عند ثلاثة بالضبط.","ارسم الجيل التالي على ورقة ثانية. ماذا يختل إن محوت الخلية اليسرى فورًا؟"],
    ru:["Все клетки читают одно исходное состояние.","Нарисуй три живые клетки подряд с пустым полем вокруг. Живая выживает при двух или трёх живых соседях, мёртвая оживает ровно при трёх.","Нарисуй новый шаг на другом листе. Что нарушится, если сразу стереть левую клетку?"]
  },
  "proj-1-4":{
    de:["Eine Bildfolge kann Veränderungen verbergen.","Zeichne als vier aufeinanderfolgende Bilder abwechselnd einen waagerechten und einen senkrechten Strich. Blättere durch alle Bilder.","Zeige jetzt nur Bild 1 und 3. Welchen falschen Eindruck erzeugt das?"],
    en:["A sequence of frames can hide motion.","Draw four successive frames alternating a horizontal and a vertical bar. Flip through all four.","Now show only frames 1 and 3. What misleading impression does this give?"],
    ar:["قد يخفي عرض الصور تغيّرًا.","ارسم أربع لقطات يتناوب فيها خط أفقي وآخر عمودي. اعرضها بالتتالي.","اعرض اللقطتين الأولى والثالثة فقط. ما الانطباع المضلل؟"],
    ru:["Ряд кадров может скрыть перемены.","Нарисуй четыре кадра, чередуя горизонтальную и вертикальную полоски. Пролистай все четыре.","Теперь покажи только кадры 1 и 3. Какое ложное впечатление возникает?"]
  },
  "proj-2-2":{
    de:["Das Ende einer Kette entscheidet mit über ihre Länge.","Lege drei Knöpfe in eine Reihe. Füge vorne einen hinzu und nimm den letzten weg.","Wiederhole den Schritt ohne Wegnehmen. Welcher Vorgang erzeugt Wachstum?"],
    en:["The end of a chain matters to its length.","Lay three buttons in a line. Add one at the front and remove the last.","Repeat without removing anything. Which operation produces growth?"],
    ar:["يؤثر ذيل السلسلة في طولها.","صفّ ثلاثة أزرار. أضف زرًا في المقدمة واحذف الأخير.","كرّر الخطوة من دون حذف. متى يزداد الطول؟"],
    ru:["Длина цепочки зависит и от её хвоста.","Выложи в ряд три пуговицы. Добавь одну спереди и убери последнюю.","Повтори без удаления. При каком действии цепочка растёт?"]
  },
  "proj-2-3":{
    de:["Ein Ziel kann innerhalb des Feldes und trotzdem belegt sein.","Zeichne in einem 4×4-Feld eine Kette in U-Form. Markiere für den Kopf ein freies, ein besetztes und ein außerhalb liegendes Ziel.","Prüfe die Grenze und die Belegung vor dem Zug getrennt. Bei welchem Ziel hilft nur die zweite Prüfung?"],
    en:["A destination can be inside the board yet occupied.","Draw a U-shaped chain on a 4×4 board. For the head, mark one free target, one occupied target and one outside.","Check bounds and occupancy separately before moving. Which target needs the second check?"],
    ar:["قد يكون الهدف داخل اللوحة لكنه مشغول.","ارسم سلسلة على شكل U في شبكة 4×4. حدّد للرأس هدفًا فارغًا وآخر مشغولًا وثالثًا خارج اللوحة.","افحص الحدود والإشغال كلًا على حدة قبل الحركة. أي هدف يحتاج الفحص الثاني؟"],
    ru:["Клетка может быть в пределах поля, но уже занятой.","Нарисуй цепочку буквой U на поле 4×4. Для головы отметь свободную цель, занятую цель и цель за краем.","Отдельно проверь границы и занятость до хода. Где нужна вторая проверка?"]
  },
  "proj-2-4":{
    de:["Ein Zufallsverfahren braucht eine Regel für den letzten freien Platz.","Belege in einem 2×2-Feld drei Plätze. Vergleiche blindes Ziehen mit einer Liste der freien Plätze.","Fülle das letzte Feld. Warum sollte das Programm jetzt keine neue freie Position mehr suchen?"],
    en:["A random placement needs a stopping rule.","Occupy three squares in a 2×2 grid. Compare drawing blindly with choosing from a list of free squares.","Fill the last square. Why must the search for a new free position stop?"],
    ar:["الاختيار العشوائي يحتاج قاعدة توقف.","اشغل ثلاث خانات في شبكة 2×2. قارن السحب دون نظر بالاختيار من قائمة الخانات الفارغة.","املأ الخانة الأخيرة. لماذا يجب إيقاف البحث الآن؟"],
    ru:["Для случайного размещения нужно условие остановки.","Займи три клетки поля 2×2. Сравни слепой выбор с выбором из списка свободных клеток.","Заполни последнюю клетку. Почему теперь надо остановить поиск места?"]
  },
  "proj-3-2":{
    de:["Die Brettkante schränkt die Zugmöglichkeiten ein.","Stelle einen Springer allein in die Ecke eines Schachbretts. Markiere jedes Ziel zwei Felder in einer Richtung und eines quer dazu.","Versetze ihn nach d4. Welche Ziele kommen dazu, weil Platz in alle Richtungen ist?"],
    en:["The edge limits available moves.","Put a lone knight in a corner. Mark destinations two squares along one axis and one across.","Move it to d4. Which destinations become possible with room in every direction?"],
    ar:["تحدّ حافة الرقعة من الحركات.","ضع حصانًا وحده في الزاوية. علّم أهدافه على بعد مربعين في اتجاه ومربع واحد عمودي عليه.","انقله إلى d4. ما الحركات الجديدة التي تسمح بها المساحة؟"],
    ru:["Край доски ограничивает ходы.","Поставь коня в угол пустой доски. Отметь цели в двух клетках по одной оси и одной по другой.","Переставь коня на d4. Какие направления открылись?"]
  },
  "proj-3-3":{
    de:["Eine Figur kann eine ganze Linie sperren.","Stelle einen Turm auf d4 und einen eigenen Bauern auf d6. Markiere erreichbare Felder der d-Linie.","Ersetze den Turm durch einen Läufer. Warum liegt der Bauer auf keiner seiner Diagonalen?"],
    en:["A piece can block a line.","Put a rook on d4 and a friendly pawn on d6. Mark reachable squares on the d-file.","Replace the rook with a bishop. Why is the pawn on neither diagonal?"],
    ar:["قد تسد قطعة مسارًا كاملًا.","ضع رخًا على d4 وبيدقًا من لونه على d6. علّم المربعات المتاحة في العمود d.","ضع فيلًا بدل الرخ. لماذا لا يقع البيدق على أي من قطريه؟"],
    ru:["Фигура может перекрыть линию.","Поставь ладью на d4 и свою пешку на d6. Отметь доступные поля вертикали d.","Замени ладью слоном. Почему пешка не стоит ни на одной его диагонали?"]
  },
  "proj-3-4":{
    de:["Die Bewegungsregel einer Figur genügt nicht immer für einen legalen Zug.","Setze den weißen König auf e1, einen weißen Turm auf e2, den schwarzen Turm auf e8 und den schwarzen König auf a8. Sonst bleibt das Brett leer.","Schiebe den weißen Turm probeweise nach d2. Welche Linie zum eigenen König wird frei und warum musst du den Zug zurücknehmen?"],
    en:["A piece’s movement rule alone cannot decide legality.","Place the white king on e1, a white rook on e2, a black rook on e8 and the black king on a8. Leave all else empty.","Try moving the white rook to d2. Which line to its own king opens and why must you undo that move?"],
    ar:["قاعدة حركة القطعة وحدها لا تكفي للحكم على النقلة.","ضع الملك الأبيض على e1 ورخًا أبيض على e2 ورخًا أسود على e8 والملك الأسود على a8. اترك الباقي فارغًا.","جرّب نقل الرخ الأبيض إلى d2. أي خط انفتح نحو ملكه ولماذا يجب التراجع؟"],
    ru:["Одного правила движения фигуры мало для проверки хода.","Поставь белого короля на e1, белую ладью на e2, чёрную ладью на e8 и чёрного короля на a8. Остальные поля пусты.","Попробуй сдвинуть белую ладью на d2. Какая линия к своему королю откроется и почему ход нужно отменить?"]
  },
  "proj-4-2":{
    de:["Ein Feld kann zu mehreren Gewinnlinien gehören.","Zeichne alle geraden Dreierreihen auf einem 3×3-Feld ein, auch die Diagonalen.","Vergleiche Ecke, Kante und Mitte. Welches Feld liegt auf den meisten Linien?"],
    en:["One square can belong to several winning lines.","Trace all straight lines of three on a 3×3 grid, including diagonals.","Compare a corner, an edge midpoint and the centre. Which lies on the most lines?"],
    ar:["قد تنتمي خانة إلى عدة خطوط فوز.","ارسم كل الخطوط المستقيمة من ثلاث خانات في شبكة 3×3 بما فيها الأقطار.","قارن الزاوية ومنتصف الحافة والمركز. أين تلتقي أكثر الخطوط؟"],
    ru:["Поле может принадлежать нескольким выигрышным линиям.","Отметь все прямые тройки в сетке 3×3, включая диагонали.","Сравни угол, середину края и центр. Где сходится больше линий?"]
  },
  "proj-4-3":{
    de:["Ein volles Feld kann einen Sieger haben.","Zeichne die drei Zeilen XX_, OOX und XOO. Trage ein X auf dem letzten freien Feld ein.","Prüfe zuerst die obere Reihe. Was übersieht eine Regel, die jedes volle Brett sofort als unentschieden wertet?"],
    en:["A full board can have a winner.","Draw rows XX_, OOX and XOO. Add X in the final empty cell.","Check the top row. What does a rule declaring every full board a draw miss?"],
    ar:["قد يكون للوحة الممتلئة فائز.","ارسم الصفوف XX_ وOOX وXOO. ضع X في آخر خانة فارغة.","افحص الصف الأعلى. ماذا تفوّت قاعدة تعتبر كل لوحة ممتلئة تعادلًا؟"],
    ru:["Даже на полном поле может быть победитель.","Нарисуй строки XX_, OOX и XOO. Впиши X в последнюю свободную клетку.","Проверь верхний ряд. Что упускает правило, считающее любое заполненное поле ничьей?"]
  },
  "proj-6-3":{
    de:["Wiederholte Einträge verändern die Wahrscheinlichkeit.","Beschrifte drei gleiche Karten mit A, A und B. Ziehe eine verdeckt aus dem gemischten Stapel.","Vergleiche die Chancen mit zwei Karten A und B. Was bleibt gleich, was verschiebt sich?"],
    en:["Repeated entries change probability.","Label three identical cards A, A and B. Shuffle and draw one face down.","Compare the odds with two cards A and B. What stays the same and what changes?"],
    ar:["التكرار يغيّر الاحتمالات.","اكتب A وA وB على ثلاث بطاقات متماثلة. اخلطها واسحب واحدة مقلوبة.","قارن الفرص ببطاقتين A وB. ما الثابت وما المتغيّر؟"],
    ru:["Повторы меняют вероятность.","Подпиши три одинаковые карточки A, A и B. Перемешай и вытяни одну вслепую.","Сравни шансы с двумя картами A и B. Что осталось прежним, что изменилось?"]
  },
  "proj-7-3":{
    de:["Ein fairer Würfel kann zwischen drei Gesten wählen.","Ordne jeder Geste zwei Seiten eines Würfels zu. Schreibe vor dem ersten Wurf deine Zuordnung auf.","Würfle sechsmal. Müssen alle Gesten genau zweimal auftreten? Begründe den Unterschied zwischen Chance und Ergebnis."],
    en:["A fair die can select between three gestures.","Assign two die faces to each gesture. Write down the mapping before rolling.","Roll six times. Must every gesture occur twice? Explain chance versus outcome."],
    ar:["يمكن لنرد عادل الاختيار بين ثلاث إشارات.","خصّص وجهين لكل إشارة واكتب التوزيع قبل الرمي.","ارمِ ست مرات. هل يلزم ظهور كل إشارة مرتين؟ ميّز الاحتمال عن النتيجة."],
    ru:["Честный кубик позволяет выбрать один из трёх жестов.","Сопоставь каждому жесту две грани и запиши соответствие заранее.","Брось кубик шесть раз. Должен ли каждый жест выпасть дважды? Сравни шанс и результат."]
  },
  "mktg-1-3":{
    de:["Eine Auswahl lässt sich an ihren Folgen prüfen.","Zeichne für eine erfundene Seite zwei Schaltflächen zum Erlauben und Ablehnen einer optionalen Statistik. Zeichne daneben, welche Daten jeweils entstehen sollen.","Verfolge die Ablehnung bis zum Ende. Woran würdest du erkennen, dass die Statistik ausgeschaltet bleibt?"],
    en:["You can test a choice by its effects.","Sketch buttons to allow or decline optional statistics on a fictional site. List the data each choice should produce.","Trace a refusal to the end. How would you tell that statistics stay off?"],
    ar:["يمكن اختبار الاختيار من خلال أثره.","ارسم زرين للسماح بإحصاءات اختيارية أو رفضها في موقع خيالي. اكتب البيانات المتوقعة لكل خيار.","تتبّع الرفض حتى النهاية. كيف تعرف أن الإحصاءات بقيت متوقفة؟"],
    ru:["Выбор можно проверить по последствиям.","Нарисуй кнопки согласия и отказа для необязательной статистики на вымышленном сайте. Перечисли ожидаемые данные для каждого выбора.","Проследи путь отказа до конца. Как убедиться, что статистика осталась выключенной?"]
  },
  "srv-7-4":{
    de:["Ein gespeicherter Vergleichswert hilft, Veränderungen zu bemerken.","Zeichne zwei erfundene Verbindungsprotokolle mit dem gleichen Servernamen, aber verschiedenen Kennungen. Lege eine getrennt erhaltene Referenzkarte dazu.","Markiere die Abweichung. Warum brauchst du eine Rückfrage, bevor du die Referenz änderst?"],
    en:["A saved reference helps detect changes.","Sketch two fictional connection records with the same server name and different identifiers. Add a reference card obtained separately.","Mark the mismatch. Why ask before changing the reference?"],
    ar:["تساعد القيمة المرجعية على ملاحظة التغير.","ارسم سجلّي اتصال خياليين لهما اسم خادم واحد ومعرّفان مختلفان. أضف بطاقة مرجعية من مصدر منفصل.","علّم الاختلاف. لماذا تحتاج إلى الاستفسار قبل تغيير المرجع؟"],
    ru:["Сохранённый образец помогает заметить изменения.","Нарисуй две вымышленные записи с одним именем сервера и разными идентификаторами. Добавь полученную отдельно карточку для сравнения.","Отметь расхождение. Почему нужно уточнение перед заменой образца?"]
  },
  "srv-8-4":{
    de:["Wiederholen kann eine Wirkung verdoppeln.","Spiele auf Papier zwei Anweisungen je zweimal durch. Die eine stellt den Zähler auf zehn, die andere erhöht ihn um zehn. Beginne jeweils bei null.","Vergleiche die Endstände. Welche Anweisung könntest du nach einer unklaren Rückmeldung folgenlos wiederholen?"],
    en:["Retrying can double an effect.","Try two instructions on paper twice each. One sets a counter to ten, the other adds ten. Start each trial at zero.","Compare the totals. Which instruction could you retry after an unclear result without changing it again?"],
    ar:["قد تضاعف الإعادة الأثر.","جرّب على الورق أمرين مرتين لكل منهما. الأول يضبط عدادًا على عشرة والثاني يضيف عشرة. ابدأ من الصفر في كل تجربة.","قارن النتيجتين. أي أمر يمكنك تكراره دون تغيير النتيجة مرة أخرى؟"],
    ru:["Повтор может удвоить эффект.","На бумаге дважды выполни каждую команду. Одна ставит счётчик на десять, другая добавляет десять. Для каждой начни с нуля.","Сравни итоги. Какую команду можно повторить после неясного ответа без нового изменения?"]
  },
  "math-6-4":{
    de:["Die Diagonale liefert für jede Zeile eine Stelle, an der sie verfehlt wird.","Schreibe drei Folgen aus Nullen und Einsen untereinander. Kehre das erste Bit der ersten Folge, das zweite der zweiten und das dritte der dritten um. Setze die drei neuen Bits nebeneinander.","Markiere für jede Zeile eine Abweichung. Wie geht dieselbe Vorschrift bei einer nummerierten Liste unendlicher Bitfolgen für Zeile n weiter?"],
    en:["The diagonal gives a place where each row is missed.","Write three strings of bits in rows. Flip the first bit of the first row, the second of the second, and the third of the third. Join the new bits.","Mark one difference per row. How would the same rule continue at row n in a numbered list of infinite bit sequences?"],
    ar:["يحدد القطر موضع اختلاف لكل صف.","اكتب ثلاثة صفوف من الأصفار والآحاد. اعكس أول بت من الأول والثاني من الثاني والثالث من الثالث. اجمع البتات الجديدة.","حدّد اختلافًا لكل صف. كيف تستمر القاعدة عند الصف n في قائمة مرقمة من متتاليات بتات لا نهائية؟"],
    ru:["Диагональ даёт место отличия для каждой строки.","Запиши три строки нулей и единиц. Смени первый бит первой строки, второй бит второй и третий бит третьей. Соедини новые биты.","Отметь по одному отличию от каждой строки. Как продолжить правило для строки n в нумерованном списке бесконечных битовых последовательностей?"]
  },
  "js-6-luege":{
    de:["Die letzte erlaubte Position hängt vom Startindex ab.","Schreibe drei Felder mit den Nummern 0, 1 und 2 auf. Gehe mit i ab null schrittweise weiter, solange i kleiner oder gleich 3 ist.","Wo fehlt ein Feld? Ändere nur den Vergleich so, dass alle drei Felder genau einmal besucht werden."],
    en:["The last valid position depends on the starting index.","Draw three cells numbered 0, 1 and 2. Start i at zero and step through while i is less than or equal to 3.","Which cell is missing? Change only the comparison so each cell is visited once."],
    ar:["يرتبط آخر موضع صحيح ببداية الترقيم.","ارسم ثلاث خانات مرقمة 0 و1 و2. ابدأ من الصفر وتقدم ما دام i أصغر من 3 أو يساويه.","أي خانة مفقودة؟ غيّر المقارنة فقط لزيارة كل خانة مرة واحدة."],
    ru:["Последний допустимый номер зависит от начала нумерации.","Нарисуй три клетки с номерами 0, 1 и 2. Начни с нуля и шагай, пока i меньше либо равно 3.","Какой клетки не хватает? Измени только сравнение, чтобы обойти все клетки по одному разу."]
  },
  "js-10-4":{
    de:["Klammern bestimmen, worauf eine Wiederholung wirkt.","Schreibe die Muster ab+ und (ab)+ untereinander. Unterstreiche jeweils den Teil, den das Plus wiederholt.","Teste auf Papier die ganzen Wörter abb und abab. Welches Muster deckt jeweils das ganze Wort ab?"],
    en:["Grouping decides what repeats.","Write the patterns ab+ and (ab)+. Underline the part repeated by each plus.","Try the words abb and abab on paper. Which pattern covers each whole word?"],
    ar:["تحدّد الأقواس ما يتكرر.","اكتب النمطين ab+ و(ab)+. ضع خطًا تحت الجزء الذي تكرره علامة الجمع في كل نمط.","اختبر على الورق الكلمتين abb وabab. أي نمط يطابق كل كلمة بأكملها؟"],
    ru:["Скобки определяют, что повторяется.","Запиши выражения ab+ и (ab)+. Подчеркни часть, которую повторяет плюс.","Проверь на бумаге слова abb и abab. Какое выражение покрывает каждое слово целиком?"]
  },
  "proj-5-4":{
    de:["Ein neuer Eintrag darf den Zustand alter Einträge nicht verlieren.","Notiere zwei Aufgaben und hake die erste ab. Füge eine dritte Aufgabe mit leerem Kästchen hinzu.","Zeichne die Liste vor und nach dem Einfügen. Welche Informationen müssen für die beiden alten Einträge gleich bleiben?"],
    en:["Adding an item should preserve the old items’ state.","Write two tasks and tick the first. Append a third with an empty box.","Sketch the list before and after. What information must stay the same for the first two tasks?"],
    ar:["يجب أن تحفظ الإضافة حالة العناصر القديمة.","اكتب مهمتين وعلّم الأولى كمكتملة. أضف ثالثة بمربع فارغ.","ارسم القائمة قبل الإضافة وبعدها. ما الذي يجب أن يبقى كما هو للمهمتين السابقتين؟"],
    ru:["Добавление элемента должно сохранять состояние прежних.","Запиши две задачи и отметь первую выполненной. Добавь третью с пустым квадратом.","Нарисуй список до и после. Какие данные первых двух задач должны остаться прежними?"]
  },
};

export function chapterExperiment(id,lang){
  if(!Object.hasOwn(experiments,id))return;
  const [why,...steps]=experiments[id][lang];
  return {why,steps};
}
