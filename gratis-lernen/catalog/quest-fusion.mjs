import { t, item, dial, stage, step, objects, sequence, dials, typing } from './quest-fields.mjs';

const pot = (id, letter) => item(id, '🪴', letter);
const mm = 'mm';
const measuredHeights = [6, 8, 10];
const code = 'const heights = [6, 8, 10];\nconsole.log(heights[2]);';

export const fusion = {
  id:'fusion',
  title: t('Mathe und Code im Schulgarten', 'Maths and code in the school garden', 'الرياضيات والبرمجة في حديقة المدرسة', 'Математика и код в школьном саду'),
  outcome: t('Längen messen, Messwerte auslesen und Besucheranteile berechnen', 'Measure lengths, read data and calculate visitor participation', 'قِس الأطوال واقرأ القياسات واحسب نسبة مشاركة الزوّار', 'Измерять длину, читать данные и считать долю участников'),
  stages:[
    stage('fusion-table', t('Zählen und gleichmäßig verteilen', 'Count and share equally', 'العدّ والتوزيع بالتساوي', 'Счёт и деление поровну'),
      t('Auf dem Gartentisch stehen drei Blumentöpfe und ein Schild. Du kannst einen Topf antippen, um ihn beim Zählen zu markieren.', 'There are three flowerpots and a sign on the garden table. You can tap a pot to mark it as you count.', 'على طاولة الحديقة ثلاثة أصص زهور ولافتة. يمكنك لمس الأصيص لتضع عليه علامة أثناء العد.', 'На садовом столе стоят три цветочных горшка и табличка. Можно нажимать на горшки и отмечать их при счёте.'),
      ['math-0-1','math-0-3','math-0-4','atelier-0-denken'], [
        step('fusion-label',t('Jedem Topf eine Marke zuordnen', 'Match one marker to each pot', 'ضع علامة واحدة لكل أصيص', 'Поставить по метке в каждый горшок'),
          t('Ersten Topf markieren', 'Mark the first pot', 'ضع علامة على أول أصيص', 'Отметить первый горшок'),
          t('Tippe auf einen Blumentopf. Das Häkchen zeigt dir, welchen Topf du schon gezählt hast. Markiere so alle drei Töpfe.', 'Tap a flowerpot. The tick shows which pot you’ve counted. Mark all three pots this way.', 'اضغط على أصيص زهور. تخبرك علامة الصح بأنك عددت هذا الأصيص. علّم الأصص الثلاثة بهذه الطريقة.', 'Нажми на цветочный горшок. Галочка покажет, что ты его уже посчитал. Отметь так все три горшка.'),
          '🏷 🏷 🏷', objects([pot('a','A'),pot('b','B'),item('sign','🪧',t('Tischschild','Table sign','لافتة الطاولة','Табличка стола')),pot('c','C')],['a','b','c']),
          t('Suche A, B und C. Jede Marke gehört genau einem Topf.', 'Find A, B and C. Each marker belongs to exactly one pot.', 'ابحث عن A وB وC. لكل أصيص علامة واحدة.', 'Найди A, B и C. Каждому горшку нужна одна метка.'),
          t('Drei Marken liegen in drei Töpfen. So lässt sich eine Anzahl durch Zuordnen prüfen.', 'Three markers sit in three pots. Pairing things up lets you check a count.', 'ثلاث علامات في ثلاثة أصص. بالمطابقة تستطيع التحقق من العدد.', 'Три метки лежат в трёх горшках. Такое сопоставление помогает проверить счёт.')),
        step('fusion-share',t('Samen gleichmäßig verteilen', 'Share seeds equally', 'وزّع البذور بالتساوي', 'Разделить семена поровну'),
          t('Samen in die Töpfe legen', 'Put seeds in the pots', 'ضع البذور في الأصص', 'Разложить семена по горшкам'),
          t('Tippe bei einem Topf auf +. Ein Samen wandert aus dem Vorrat in den Topf. Verteile alle sechs Samen so, dass in jedem Topf gleich viele liegen.', 'Tap + beside a pot. One seed moves from the supply into that pot. Share all six seeds so each pot holds the same number.', 'اضغط على + عند أحد الأصص. تنتقل بذرة من المخزون إليه. وزّع البذور الست كلها بحيث يكون في كل أصيص العدد نفسه.', 'Нажми + у любого горшка. Одно семя перейдёт из запаса в горшок. Разложи все шесть семян поровну.'),
          '● ● ● ● ● ●', { ...dials(['A','B','C'].map(letter=>dial(letter,letter,0,6,0)),{A:2,B:2,C:2}), instrument:'seeds', capacity:6 },
          t('Lege gedanklich reihum einen Samen in A, B und C. Wiederhole die Runde.', 'Imagine placing one seed in each of A, B and C. Repeat the round.', 'تخيّل وضع بذرة في كل من A وB وC ثم أعد الجولة.', 'Представь, что кладёшь по семени в A, B и C. Повтори круг.'),
          t('Zwei Samen in jedem Topf ergeben zusammen sechs.', 'Two seeds in each pot make six in all.', 'بذرتان في كل أصيص تساويان ست بذور إجمالًا.', 'По два семени в каждом горшке — всего шесть.')),
      ]),
    stage('fusion-trial',t('Einen Lichtversuch planen', 'Plan a light experiment', 'تخطيط تجربة عن الضوء', 'Планирование опыта с освещением'),
      t('Für einen Modellversuch stellst du zwei Töpfe gegenüber. Du willst den Einfluss der Lichtdauer untersuchen.', 'Set up two pots for a model experiment. You want to investigate the effect of lighting duration.', 'جهّز أصيصين في تجربة نموذجية لدراسة أثر مدة الإضاءة.', 'Подготовь два горшка для модельного опыта. Нас интересует длительность освещения.'),
      ['ideenwerkstatt-1-1','ideenwerkstatt-1-2','atelier-2-denken','mktg-8-3'], [
        step('fusion-control',t('Die Lichtdauer gezielt verändern', 'Vary the hours of light', 'غيّر مدة الإضاءة في التجربة', 'Изменить длительность освещения'),
          t('Topf B für den Versuch einstellen', 'Set up pot B for the experiment', 'اضبط ظروف التجربة للأصيص B', 'Задать условия для горшка B'),
          t('Tippe bei B auf den Messbecher, um 1 mL einzugießen, und auf die Lampe für eine Stunde mehr Licht. B soll genauso viel Wasser wie A bekommen und doppelt so lange Licht.', 'Tap the measuring cup at B to pour in 1 mL. Tap its lamp for one more hour of light. Give B the same water as A and twice as many hours of light.', 'اضغط على كأس القياس عند B لإضافة 1 مل، وعلى مصباحه لإضافة ساعة إضاءة. أعطِ B نفس كمية ماء A وضعف ساعات الضوء.', 'Нажимай на мерный стакан у B, чтобы добавить 1 мл, и на лампу, чтобы добавить час света. Дай B столько же воды, сколько A, и вдвое больше часов света.'),
          'A  💧 10 mL   ☀ 4 h\nB  💧 ?       ☀ ?',
          dials([dial('water',t('Wasser für B','Water for B','ماء B','Вода для B'),0,20,5,'mL'),dial('light',t('Licht für B','Light for B','إضاءة B','Свет для B'),0,12,4,'h')],{water:10,light:8}),
          t('Ändere gegenüber A nur die Lichtdauer. Zweimal vier Stunden sind acht Stunden.', 'Change only the lighting duration relative to A. Twice four hours is eight hours.', 'غيّر مدة الإضاءة فقط مقارنةً بـ A. ضعف أربع ساعات هو ثماني ساعات.', 'По сравнению с A меняется только свет. Дважды четыре часа — восемь часов.'),
          t('Beide Töpfe erhalten 10 mL. Du hast einen Vergleich mit einer gezielt veränderten Größe aufgebaut.', 'Both pots receive 10 mL. You have set up a comparison with one deliberately changed variable.', 'يحصل الأصيصان على 10 مل. أعددت مقارنة غيّرت فيها عاملًا واحدًا عمدًا.', 'Оба горшка получают по 10 мл. В сравнении намеренно изменена одна величина.')),
      ]),
    stage('fusion-ruler',t('Längen in Millimetern messen', 'Measure length in millimetres', 'قياس الأطوال بالملليمتر', 'Измерение длины в миллиметрах'),
      t('In der Modellzeichnung steht der Stängel neben einem Lineal. Der untere Rand sitzt oberhalb der Null.', 'In the model drawing a stem lies beside a ruler. Its lower edge sits above zero.', 'في الرسم النموذجي ساق بجانب مسطرة. تقع حافتها السفلية فوق الصفر.', 'На рисунке стебель лежит рядом с линейкой. Нижний край расположен выше нуля.'),
      ['math-4-1','math-4-4','atelier-0-denken','ideenwerkstatt-1-2'], [
        step('fusion-measure',t('Die Länge am Lineal ablesen', 'Read a length on a ruler', 'اقرأ الطول على المسطرة', 'Измерить длину по линейке'),
          t('Stängel mit dem Lineal messen', 'Measure the stem with the ruler', 'قِس الساق بالمسطرة', 'Измерить стебель линейкой'),
          t('Lege die linke Marke an den Anfang des grünen Stängels und die rechte an sein Ende. Verschiebe sie mit + oder −. Zwei benachbarte Striche liegen 1 mm auseinander.', 'Put the left marker at the start of the green stem and the right marker at its tip. Move them with + or −. Adjacent ticks are 1 mm apart.', 'ضع العلامة اليسرى عند بداية الساق الخضراء واليمنى عند طرفها. حرّكهما باستخدام + أو −. المسافة بين تدريجين متجاورين 1 مم.', 'Поставь левую метку у начала зелёного стебля, а правую — у его конца. Передвигай их кнопками + и −. Между соседними делениями 1 мм.'),
          '0 1 2 3 4 5 6 7 8 9\n│ │ │ │ │ │ │ │ │ │\n    ├───────────┤',
          { ...dials([dial('left',t('Linke Marke','Left mark','العلامة اليسرى','Левая метка'),0,9,0,mm),dial('right',t('Rechte Marke','Right mark','العلامة اليمنى','Правая метка'),0,9,9,mm)],{left:2,right:8}), sceneDir:'ltr', instrument:'ruler' },
          t('Lies die Zahlen direkt über den beiden senkrechten Balkenenden.', 'Read the numbers directly above the two vertical ends.', 'اقرأ العدد فوق كل طرف عمودي للشريط.', 'Прочитай числа прямо над двумя вертикальными краями полосы.'),
          t('Von 2 mm bis 8 mm sind es 6 mm. Für die Länge zählt der Abstand der Enden.', 'From 2 mm to 8 mm is a length of 6 mm. Length is the distance between the ends.', 'من 2 مم إلى 8 مم مسافة 6 مم. الطول هو المسافة بين الطرفين.', 'Между 2 мм и 8 мм — 6 мм. Длина равна расстоянию между концами.')),
      ]),
    stage('fusion-code',t('Messwerte mit JavaScript auslesen', 'Read measurements with JavaScript', 'قراءة القياسات باستخدام JavaScript', 'Чтение измерений в JavaScript'),
      t('Drei Tage, drei Messwerte. Für das Ausstellungsschild brauchst du den neuesten.', 'Three days, three readings. Your exhibit label needs the latest one.', 'ثلاثة أيام وثلاثة قياسات. تحتاج إلى آخر قياس للافتة المعرض.', 'Три дня — три измерения. На табличку выставки нужно последнее.'),
      ['js-0-1','js-0-2','js-5-1','js-5-4','py-4-1'], [
        step('fusion-index',t('Einen Listenwert per Index ausgeben', 'Print a list value by its index', 'اعرض قيمة من القائمة باستخدام فهرسها', 'Вывести значение списка по индексу'),
          t('Dritten Messwert anzeigen', 'Show the third measurement', 'اعرض القياس الثالث', 'Вывести третье измерение'),
          t('Tippe auf den dritten Stängel und beobachte die Zahl in den eckigen Klammern im Code. Du kannst diese Zahl auch direkt eintippen. Gib den dritten Messwert aus.', 'Tap the third stem and watch the number inside the square brackets in the code. You can also type the number yourself. Print the third measurement.', 'اضغط على الساق الثالثة وراقب الرقم بين القوسين المربعين في الشيفرة. يمكنك أيضًا كتابة الرقم بنفسك. اطبع القياس الثالث.', 'Нажми на третий стебель и посмотри, как изменится число в квадратных скобках в коде. Его можно ввести и с клавиатуры. Выведи третье измерение.'),
          '0 → 6 mm    1 → 8 mm    2 → 10 mm', { ...typing(code.replace('[2]', '[0]'),[code],'hoehen.mjs'), output:'10' },
          t('Die erste Stelle trägt die Nummer 0. Zähle 0, 1, 2.', 'The first position is numbered 0. Count 0, 1, 2.', 'يحمل الموضع الأول الفهرس 0. عُدّ 0 ثم 1 ثم 2.', 'Нумерация начинается с нуля. Считай 0, 1, 2.'),
          t('Mit heights[2] landet der dritte Wert im Ausgabefeld.', 'heights[2] sends the third reading to the output.', 'يُرسل heights[2] القيمة الثالثة إلى المخرجات.', 'Выражение heights[2] выводит третье измерение.')),
      ]),
    stage('fusion-model',t('Wachstum mit einer Geraden beschreiben', 'Model growth with a straight line', 'تمثيل النمو بخط مستقيم', 'Описание роста линейной моделью'),
      t('Du möchtest die drei Modellwerte mit einer Geraden beschreiben.', 'You want a straight line that describes the three model readings.', 'تريد تمثيل القياسات النموذجية الثلاثة بخط مستقيم.', 'Ты хочешь описать три модельных измерения прямой.'),
      ['matheanfassen-0-1','matheanfassen-0-2','matheanfassen-0-3','matheanfassen-0-4','math-7-1'], [
        step('fusion-function',t('Startwert und täglichen Zuwachs bestimmen', 'Find the initial height and daily growth', 'حدّد الطول الأولي والزيادة اليومية', 'Определить начальную высоту и суточный прирост'),
          t('Anfangshöhe einstellen', 'Set the starting height', 'اضبط الطول عند البداية', 'Задать начальную высоту'),
          t('An Tag 0, 1 und 2 war der Stängel 6, 8 und 10 mm hoch. Stelle bei „Start“ die Höhe an Tag 0 ein. Wie viele Millimeter kommen pro Tag dazu? Stelle auch diesen Wert ein.', 'On days 0, 1 and 2 the stem was 6, 8 and 10 mm tall. Set “Start” to its height on day 0. How many millimetres does it grow each day? Set that value too.', 'كان طول الساق في الأيام 0 و1 و2 يساوي 6 و8 و10 مم على الترتيب. اضبط «البداية» على طوله في اليوم 0. كم ملليمترًا يزداد كل يوم؟ اضبط هذه القيمة أيضًا.', 'В дни 0, 1 и 2 высота стебля была 6, 8 и 10 мм. В поле «Начало» выставь высоту в день 0. На сколько миллиметров стебель вырастает за день? Укажи и эту величину.'),
          '0 → 6 mm\n1 → 8 mm\n2 → 10 mm', {
            ...dials([dial('start',t('Start','Start','البداية','Начало'),0,10,0,mm),dial('gain',t('Zuwachs pro Tag','Gain per day','الزيادة اليومية','Прирост за день'),0,5,0,mm)],
              {start:measuredHeights[0],gain:measuredHeights[1]-measuredHeights[0]}),
            measuredHeights
          },
          t('Der Start gehört zu Tag 0. Ziehe für den Zuwachs zwei aufeinanderfolgende Werte voneinander ab.', 'Start is the value on day 0. Subtract two consecutive heights to find the increment.', 'البداية هي قيمة اليوم 0. اطرح قيمتين متتاليتين لإيجاد الزيادة.', 'Начало — показание в день 0. Для прироста вычти одно показание из следующего.'),
          t('Der zweite Keimling war 9 und dann 11 mm hoch. Das Modell sagt mit weiteren 2 mm als Nächstes 13 mm voraus.', 'The second seedling measured 9 mm and then 11 mm. Another 2 mm gives a model prediction of 13 mm.', 'كان طول البادرة الثانية 9 مم ثم 11 مم. بإضافة 2 مم أخرى يتوقع النموذج 13 مم في اليوم التالي.', 'Высота второго ростка была 9 мм, затем 11 мм. Прибавив ещё 2 мм, модель предсказывает 13 мм.')),
      ]),
    stage('fusion-poster',t('Versuchsergebnisse präsentieren', 'Present experimental results', 'عرض نتائج التجربة', 'Представление результатов опыта'),
      t('Ein Kind fragt, wie man das Wachstum messen kann. Dein Schild soll genau diese Frage beantworten.', 'A child asks how to measure growth. Make a label that answers that question.', 'يسأل طفل كيف نقيس النمو. صمّم لافتة تجيب عن سؤاله.', 'Ребёнок спросил, как измерить рост. Сделай табличку, которая ему ответит.'),
      ['mktg-organisch-1','mktg-organisch-2','mktg-2-1','mktg-4-2','mktg-4-3','atelier-1-marketing'], [
        step('fusion-layout',t('Ein Plakat für Besucher gliedern', 'Organise a poster for visitors', 'رتّب عناصر ملصق للزوّار', 'Расположить элементы плаката для посетителей'),
          t('Überschrift fürs Plakat wählen', 'Choose a poster heading', 'اختر عنوانًا للملصق', 'Выбрать заголовок плаката'),
          t('Tippe auf den Satz, der als Frage oben aufs Plakat passt. Darunter soll ein Kind lesen, was du gemessen hast und wie es selbst mitmachen kann. Wähle die Sätze in Lesereihenfolge.', 'Tap the sentence that could be a question at the top of your poster. A child reading on should find out what you measured and how to try it. Select the sentences in reading order.', 'اضغط على الجملة التي تصلح سؤالًا في أعلى الملصق. سيقرأ الطفل تحتها ما قسته وكيف يمكنه التجربة بنفسه. اختر الجمل بترتيب قراءتها.', 'Нажми на предложение, которое подойдёт как вопрос вверху плаката. Ниже ребёнок должен узнать, что ты измерил и как попробовать самому. Выбирай предложения в порядке чтения.'),
          '┌──────────────┐\n│  1 · 2 · 3   │\n└──────────────┘',
          sequence([
            item('try','✋',t('Lege selbst das Lineal an.','Try the ruler yourself.','جرّب المسطرة بنفسك.','Приложи линейку сам.')),
            item('promise','★',t('Jede Pflanze wächst so schnell!','Every plant grows this fast!','كل نبتة تنمو بهذه السرعة!','Все растения растут так быстро!')),
            item('measure','📏',t('Heute messen wir 10 mm.','Today we measure 10 mm.','نقيس اليوم 10 مم.','Сегодня намерили 10 мм.')),
            item('question','?',t('Wie groß ist der Keimling?','How tall is the seedling?','ما طول البادرة؟','Какой высоты росток?'))
          ],['question','measure','try']),
          t('Beginne mit dem Satz mit Fragezeichen. Ein einzelner Keimling trägt eine Aussage über seine eigene Höhe.', 'Start with the sentence ending in a question mark. One seedling gives evidence about its own height.', 'ابدأ بالجملة التي تنتهي بعلامة استفهام. تتيح البادرة الواحدة وصف طولها هي.', 'Начни со строки с вопросительным знаком. Один росток даёт сведения о своей высоте.'),
          t('Das Schild nennt eine Frage, einen Messwert und eine konkrete Handlung für das Kind.', 'The label gives the child a question, a measurement and something to do.', 'تعرض اللافتة للطفل سؤالًا وقياسًا وفعلًا يمكنه تجربته.', 'На табличке есть вопрос, измерение и занятие для ребёнка.')),
      ]),
    stage('fusion-feedback',t('Beteiligung in Prozent berechnen', 'Calculate participation as a percentage', 'حساب نسبة المشاركة المئوية', 'Расчёт доли участников в процентах'),
      t('20 Personen gehen ans Schild. Fünf probieren das Lineal aus. Eine zweite Gruppe hast du noch nicht beobachtet.', '20 people visit the sign. Five try the ruler. You have yet to observe another group.', 'زار اللافتة عشرون شخصًا وجرّب خمسة منهم المسطرة. لم تراقب مجموعة ثانية بعد.', 'К табличке подошли 20 человек. Пятеро попробовали линейку. Другой группы ты пока не наблюдал.'),
      ['matheanfassen-3-1','mktg-1-1','mktg-8-1','mktg-8-2','mktg-organisch-5','atelier-3-marketing'], [
        step('fusion-rate',t('Die Teilnahmequote berechnen', 'Calculate the participation rate', 'احسب نسبة المشاركة', 'Рассчитать долю посетителей, принявших участие'),
          t('Anteil am Regler einstellen', 'Set the percentage on the slider', 'اضبط النسبة بالمؤشر المنزلق', 'Выставить процент на шкале'),
          t('Von 20 Gästen probieren 5 das Lineal aus. Stell dir 100 Gäste mit demselben Anteil vor. Wie viele würden es ausprobieren? Stelle diesen Prozentwert mit dem Regler ein.', '5 of 20 visitors try the ruler. Imagine 100 visitors with the same share taking part. How many would try it? Set the slider to that percentage.', 'جرّب المسطرة 5 من بين 20 زائرًا. تخيّل 100 زائر يشارك منهم الجزء نفسه. كم واحدًا سيجرّبها؟ اضبط المؤشر على هذه النسبة المئوية.', 'Из 20 гостей линейку попробовали 5. Представь 100 гостей с такой же долей участников. Сколько человек взяли бы линейку? Выставь этот процент на шкале.'),
          '✋ 5    👥 20', dials([{...dial('rate',t('Anteil','Share','النسبة','Доля'),0,100,0,'%'),step:5}],{rate:25}),
          t('5 von 20 ist ein Viertel. Wie viele von 100 wären das?', '5 out of 20 is one quarter. How many out of 100 would that be?', '5 من 20 تساوي الربع. كم يساوي ذلك من 100؟', '5 из 20 — четверть. Сколько это из ста?'),
          t('5 von 20 sind 25 %. Bei 12 Gästen entspräche derselbe Anteil 3 Personen. Wie viele mitmachen, erfährst du durch Zählen.', '5 out of 20 is 25%. In a group of 12 that share would be 3 people. Count the participants to see what actually happens.', '5 من 20 تساوي 25٪. عند 12 زائرًا تعادل النسبة نفسها 3 أشخاص. لمعرفة العدد الفعلي عُدّ المشاركين.', '5 из 20 — это 25 %. В группе из 12 такая доля составила бы 3 человека. Узнать, сколько на деле примут участие, можно подсчётом.')),
      ]),
  ]
};
