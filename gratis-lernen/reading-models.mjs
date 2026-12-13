// Each model is bound to the named reading lessons. Entered quantities vary an example
// locally and scoring uses the underlying integers, before display rounding.
const models = [
  {
    key: "click-rate",
    lessons: ["seo-1-3","seo-1-4","seo-1-quiz"],
    prompt: [
      "Plane für deinen Aushang genau 4 Klicks je 100 Sichtkontakte. Wie müssen die beiden Zähler zusammenpassen?",
      "Plan for exactly 4 clicks per 100 impressions of your notice. Which two counts fit together?",
      "خطّط للحصول على 4 نقرات بالضبط لكل 100 ظهور لإعلانك. ما العدّادان المتوافقان؟",
      "Подбери для объявления ровно 4 клика на каждые 100 показов. Какие показания двух счётчиков подойдут?"
    ],
    parameters: [
      {id:"views", label:["Sichtkontakte","Impressions","مرات الظهور","Показы"], min:100, max:500, initial:200, step:50},
      {id:"clicks", label:["Klicks","Clicks","النقرات","Клики"], min:0, max:30, initial:3, step:1}
    ],
    output: ["Klickrate","Click-through rate","نسبة النقر إلى الظهور","Доля кликов"],
    explanation: [
      "Teile Klicks durch Sichtkontakte und multipliziere mit 100. Doppelt so viele Sichtkontakte bei denselben Klicks halbieren die Rate.",
      "Divide clicks by impressions and multiply by 100. Doubling impressions with unchanged clicks halves the rate.",
      "اقسم النقرات على مرات الظهور واضرب في 100. مضاعفة مرات الظهور مع ثبات النقرات تنصّف النسبة.",
      "Раздели клики на показы и умножь на 100. Если показы удвоятся при прежнем числе кликов, доля уменьшится вдвое."
    ],
    display: (v, {percent}) => percent(v.clicks / v.views),
    correct: v => 100 * v.clicks === 4 * v.views
  },
  {
    key: "contribution",
    lessons: ["mktg-9-1","mktg-9-quiz"],
    prompt: [
      "Eine Werkstatt verkauft ein Heft. Stelle Preis und Kosten so ein, dass nach Material und Werbung genau 5 € pro verkauftem Heft für die Fixkosten bleiben.",
      "A workshop sells a notebook. Set price and costs so exactly €5 per sale remains for fixed costs after materials and advertising.",
      "تبيع ورشة دفتراً. اضبط السعر والتكاليف ليبقى بالضبط 5 € لتغطية التكاليف الثابتة بعد المواد والإعلان لكل دفتر مباع.",
      "Мастерская продаёт блокнот. Подбери цену и затраты так, чтобы после материалов и рекламы с каждой продажи оставалось ровно 5 € на постоянные расходы."
    ],
    parameters: [
      {id:"price", label:["Verkaufspreis (€)","Sale price (€)","سعر البيع (€)","Цена продажи (€)"], min:6, max:18, initial:8, step:1},
      {id:"cost", label:["Stückkosten (€)","Unit cost (€)","تكلفة القطعة (€)","Затраты на единицу (€)"], min:2, max:7, initial:4, step:1},
      {id:"ad", label:["Werbekosten je Verkauf (€)","Ad cost per sale (€)","تكلفة الإعلان لكل بيع (€)","Реклама на продажу (€)"], min:0, max:6, initial:3, step:1}
    ],
    output: ["Beitrag je Heft","Contribution per notebook","المبلغ المتبقي لكل دفتر","Остаток с блокнота"],
    explanation: [
      "Vom Verkaufspreis gehen Material und Werbung je Heft ab. Der Rest kann feste Kosten decken.",
      "Subtract material and ad costs per notebook from the sale price. The remainder helps cover fixed costs.",
      "اطرح تكلفة المواد والإعلان لكل دفتر من سعر البيع. يساعد الباقي في تغطية التكاليف الثابتة.",
      "Вычти затраты на материалы и рекламу одного блокнота из цены. Остаток идёт на покрытие постоянных расходов."
    ],
    display: (v, {euro}) => euro(v.price - v.cost - v.ad),
    correct: v => v.price - v.cost - v.ad === 5
  },
  {
    key: "break-even",
    lessons: ["mktg-9-3"],
    prompt: [
      "Der Stand kostet 24 €, das Material je Heft 3 €. Finde eine Kombination aus Preis und verkauften Heften, die genau alle Kosten deckt.",
      "The stall costs €24 and each notebook uses €3 of materials. Find a price and number sold that cover these costs exactly.",
      "تكلف المنضدة 24 € وتكلف مواد كل دفتر 3 €. اختر سعراً وعدداً من الدفاتر يغطيان التكاليف تماماً.",
      "Место на ярмарке стоит 24 €, материалы одного блокнота — 3 €. Подбери цену и число продаж, при которых все расходы ровно покроются."
    ],
    parameters: [
      {id:"price", label:["Preis je Heft (€)","Price per notebook (€)","سعر الدفتر (€)","Цена блокнота (€)"], min:5, max:11, initial:7, step:1},
      {id:"units", label:["Verkaufte Hefte","Notebooks sold","الدفاتر المباعة","Продано блокнотов"], min:0, max:15, initial:2, step:1}
    ],
    output: ["Ergebnis nach Kosten","Result after costs","الحصيلة بعد التكاليف","Итог после затрат"],
    explanation: [
      "Für jedes Heft trägt der Preis minus 3 € zur Standgebühr bei. An der Gewinnschwelle bleibt nach der Standgebühr genau 0 €.",
      "Each notebook contributes its price minus €3 towards the stall fee. At break-even the balance after that fee is exactly €0.",
      "يساهم كل دفتر بسعره ناقص 3 € في أجرة المنضدة. عند نقطة التعادل يكون الرصيد بعد الأجرة 0 € بالضبط.",
      "Каждый блокнот покрывает часть аренды в размере цены минус 3 €. В точке безубыточности остаток после аренды равен 0 €."
    ],
    display: (v, {euro}) => euro(v.units * (v.price - 3) - 24),
    correct: v => v.units * (v.price - 3) === 24
  },
  {
    key: "ad-return",
    lessons: ["seo-6-4","seo-6-quiz"],
    prompt: [
      "Ziele im Modell auf 3 € zugeordneten Umsatz je 1 € Werbung. Wähle eine passende Ausgabe und einen Umsatz.",
      "Aim for €3 in attributed revenue for every €1 of ad spend in the model. Choose matching amounts.",
      "استهدف 3 € من الإيراد المنسوب لكل 1 € من الإنفاق الإعلاني في النموذج. اضبط القيمتين.",
      "Подбери в модели 3 € относимой к рекламе выручки на каждый 1 € расходов. Выставь обе суммы."
    ],
    parameters: [
      {id:"spend", label:["Werbeausgabe (€)","Ad spend (€)","الإنفاق الإعلاني (€)","Расходы на рекламу (€)"], min:10, max:50, initial:20, step:5},
      {id:"revenue", label:["Zugeordneter Umsatz (€)","Attributed revenue (€)","الإيراد المنسوب للإعلان (€)","Выручка от рекламы (€)"], min:0, max:200, initial:20, step:5}
    ],
    output: ["ROAS","ROAS","العائد على الإنفاق الإعلاني","ROAS"],
    explanation: [
      "Der ROAS teilt zugeordneten Umsatz durch Werbeausgaben. Für den Gewinn müssten auch die übrigen Kosten berücksichtigt werden.",
      "ROAS divides attributed revenue by ad spend. A profit calculation would also include the other costs.",
      "يقسم هذا المؤشر الإيراد المنسوب على الإنفاق الإعلاني. يتطلب حساب الربح إدخال التكاليف الأخرى أيضاً.",
      "ROAS — отношение выручки от рекламы к затратам на неё. При расчёте прибыли учитывают и остальные расходы."
    ],
    display: (v, {number}) => number(v.revenue / v.spend) + ' ×',
    correct: v => v.revenue === 3 * v.spend
  },
  {
    key: "funnel",
    lessons: ["mktg-5-1","mktg-5-2","mktg-5-4","mktg-5-quiz","mktg-10-4"],
    prompt: [
      "Von 100 Besuchen soll die Hälfte den Warenkorb erreichen. Genau ein Fünftel der Personen dort soll bestellen. Stelle beide Anzahlen ein.",
      "Half of 100 visitors should reach the cart. Exactly a fifth of those should order. Set the two counts.",
      "من بين 100 زائر ينبغي أن يصل النصف إلى السلة ثم يطلب خُمس من وصل إليها بالضبط. اضبط العددين.",
      "Из 100 посетителей половина должна дойти до корзины. Ровно пятая часть дошедших должна оформить заказ. Подбери оба числа."
    ],
    parameters: [
      {id:"basket", label:["Im Warenkorb","Reached cart","من وصل إلى السلة","Дошли до корзины"], min:20, max:80, initial:40, step:1},
      {id:"orders", label:["Bestellungen","Orders","الطلبات","Заказы"], min:0, max:20, initial:4, step:1}
    ],
    output: ["Anteil bis zum Warenkorb · Anteil vom Warenkorb bis zur Bestellung","Share reaching cart · share ordering from cart","نسبة الوصول للسلة · نسبة الطلب من السلة","Доля дошедших до корзины · доля заказавших из корзины"],
    explanation: [
      "Die erste Quote bezieht sich auf alle 100 Besuche. Die zweite bezieht sich nur auf die Personen im Warenkorb.",
      "The first rate is based on all 100 visits. The second uses only the people who reached the cart.",
      "مقام النسبة الأولى هو جميع الزيارات المئة. مقام الثانية هو عدد من وصلوا إلى السلة فقط.",
      "Первая доля считается от всех 100 посетителей. Вторая — только от посетителей, дошедших до корзины."
    ],
    display: (v, {percent}) => percent(v.basket / 100) + ' · ' + percent(v.orders / v.basket),
    correct: v => v.basket === 50 && 5 * v.orders === v.basket
  },
  {
    key: "bit-counter",
    lessons: ["machine-1-1","machine-1-2","machine-1-3","machine-1-quiz"],
    prompt: [
      "Schalte die drei Bits so, dass der Zähler sechs Plätze meldet. Bei 1 zählt das Gewicht eines Bits mit.",
      "Set the three bits so that the counter reports six places. A bit contributes its weight when set to 1.",
      "اضبط البتات الثلاثة ليعرض العدّاد ستة أماكن. يضاف وزن البت عندما تكون قيمته 1.",
      "Установи три бита так, чтобы счётчик показал шесть мест. Вес бита учитывается при значении 1."
    ],
    parameters: [
      {id:"four", label:["Bit mit Wert 4","Bit worth 4","بتّ وزنه 4","Бит с весом 4"], min:0, max:1, initial:0, step:1},
      {id:"two", label:["Bit mit Wert 2","Bit worth 2","بتّ وزنه 2","Бит с весом 2"], min:0, max:1, initial:0, step:1},
      {id:"one", label:["Bit mit Wert 1","Bit worth 1","بتّ وزنه 1","Бит с весом 1"], min:0, max:1, initial:0, step:1}
    ],
    output: ["Binäranzeige → Anzahl","Binary display → count","العرض الثنائي ← العدد","Двоичная запись → количество"],
    explanation: [
      "Die Stellen zählen von links nach rechts vier, zwei und eins. Addiert werden die Gewichte der eingeschalteten Stellen.",
      "The positions from left to right are worth four, two and one. Add the weights of the active bits.",
      "أوزان المواضع من اليسار إلى اليمين أربعة واثنان وواحد. اجمع أوزان البتات المفعّلة.",
      "Веса разрядов слева направо — четыре, два и один. Складываются веса включённых разрядов."
    ],
    display: (v, {number}) => [v.four,v.two,v.one].join('') + ' = ' + number(4 * v.four + 2 * v.two + v.one),
    correct: v => 4 * v.four + 2 * v.two + v.one === 6
  },
  {
    key: "memory-address",
    lessons: ["machine-2-1","machine-2-2","machine-2-quiz"],
    prompt: [
      "Im Speicher stehen die vier Werte [4, 7, 2, 9]. Ersetze in der Vorschau genau die 2 durch eine 6. Jede Einstellung beginnt beim ursprünglichen Speicher.",
      "Memory holds [4, 7, 2, 9]. In the preview replace just the 2 with a 6. Each setting starts from the original memory.",
      "توجد في الذاكرة القيم [4, 7, 2, 9]. استبدل العدد 2 وحده بـ 6 في المعاينة. يبدأ كل ضبط من الذاكرة الأصلية.",
      "В памяти стоят значения [4, 7, 2, 9]. Замени в предпросмотре только 2 на 6. Каждая настройка применяется к исходной памяти."
    ],
    parameters: [
      {id:"address", label:["Zelladresse (ab 0)","Cell address (from 0)","عنوان الخلية (من 0)","Адрес ячейки (от 0)"], min:0, max:3, initial:0, step:1},
      {id:"value", label:["Neuer Wert","New value","القيمة الجديدة","Новое значение"], min:0, max:9, initial:4, step:1}
    ],
    output: ["Zellen 0 bis 3","Cells 0 to 3","الخلايا من 0 إلى 3","Ячейки от 0 до 3"],
    explanation: [
      "Die Adresse wählt eine einzelne Zelle aus. Der neue Wert ersetzt ihren Inhalt. Die Adressen der übrigen Zellen bleiben gleich.",
      "An address selects one cell. The new value replaces its contents. All other cells keep their addresses.",
      "يحدد العنوان خلية واحدة. تحل القيمة الجديدة محل محتواها وتبقى عناوين الخلايا الأخرى كما هي.",
      "Адрес выбирает одну ячейку. Новое значение замещает её содержимое. Адреса остальных ячеек сохраняются."
    ],
    display: (v, {number}) => '[' + [4,7,2,9].map((x,i) => number(i === v.address ? v.value : x)).join(', ') + ']',
    correct: v => v.address === 2 && v.value === 6
  },
  {
    key: "binary-logic",
    lessons: ["math-9-1","math-9-2","math-9-quiz"],
    prompt: [
      "Schalte die Signale so, dass ODER wahr ist und UND falsch. Was passiert, wenn beide Signale leuchten?",
      "Set the signals so OR is true and AND is false. What happens when both signals light up?",
      "اضبط الإشارتين بحيث تكون «أو» صحيحة و«و» خاطئة. ماذا يحدث عند إضاءتهما معاً؟",
      "Выставь сигналы так, чтобы ИЛИ было истинно, а И ложно. Что произойдёт при двух включённых сигналах?"
    ],
    parameters: [
      {id:"left", label:["Signal A (0/1)","Signal A (0/1)","الإشارة A ‏(0/1)","Сигнал A (0/1)"], min:0, max:1, initial:0, step:1},
      {id:"right", label:["Signal B (0/1)","Signal B (0/1)","الإشارة B ‏(0/1)","Сигнал B (0/1)"], min:0, max:1, initial:0, step:1}
    ],
    output: ["ODER · UND (1 = wahr)","OR · AND (1 = true)","أو · و (1 = صحيح)","ИЛИ · И (1 = истина)"],
    explanation: [
      "Das inklusive ODER nimmt auch zwei eingeschaltete Signale an. Das UND verlangt beide gleichzeitig.",
      "Inclusive OR also accepts two active signals. AND requires both at once.",
      "تقبل «أو» الشاملة تفعيل الإشارتين أيضاً. أما «و» فتشترط تفعيلهما معاً.",
      "Включающее ИЛИ верно и при двух активных сигналах. Для И нужны оба сразу."
    ],
    display: (v, {number}) => number(Number(Boolean(v.left || v.right))) + ' · ' + number(Number(Boolean(v.left && v.right))),
    correct: v => v.left + v.right === 1
  },
  {
    key: "dice-pairs",
    lessons: ["math-8-1","math-8-2","math-8-quiz"],
    prompt: [
      "Wir werfen zwei unabhängige faire Würfel, rot und blau. Wähle die Summe 8. Wie viele der 36 geordneten Paare ergeben sie? Stelle deine Vorhersage ein.",
      "Roll two independent fair dice, one red and one blue. Select a total of 8. How many of the 36 ordered pairs give that total? Enter your prediction.",
      "نرمي نردين عادلين مستقلين، أحدهما أحمر والآخر أزرق. اختر المجموع 8. كم زوجاً من الأزواج المرتبة الـ36 يحققه؟ اضبط توقعك.",
      "Бросаем две независимые честные кости, красную и синюю. Выбери сумму 8. Сколько из 36 упорядоченных пар её дают? Введи свой прогноз."
    ],
    parameters: [
      {id:"sum", label:["Augensumme","Total on the dice","مجموع النقطتين على النردين","Сумма очков"], min:2, max:12, initial:6, step:1},
      {id:"guess", label:["Deine Anzahl passender Paare","Your count of matching pairs","توقعك لعدد الأزواج الموافقة","Твоё число подходящих пар"], min:0, max:6, initial:0, step:1}
    ],
    output: ["Passende Paare / alle Paare · Abstand deiner Schätzung","Matching pairs / all pairs · distance from your guess","الأزواج الموافقة / جميع الأزواج · الفرق عن توقعك","Подходящие пары / все пары · ошибка прогноза"],
    explanation: [
      "Die Farben unterscheiden die Würfel. Für jede rote Zahl von 1 bis 6 zählt genau dann ein Paar, wenn der nötige blaue Rest ebenfalls von 1 bis 6 reicht.",
      "The colours distinguish the dice. Each red value from 1 to 6 contributes one pair whenever the remaining blue value is also between 1 and 6.",
      "يميّز اللونان بين النردين. لكل قيمة حمراء من 1 إلى 6 نعدّ زوجاً واحداً إذا كانت القيمة الزرقاء اللازمة أيضاً بين 1 و6.",
      "Цвета различают кости. Каждое красное значение от 1 до 6 даёт одну пару, если нужное синее значение тоже от 1 до 6."
    ],
    display: (v, {number}) => {
      const pairs = 6 - Math.abs(7 - v.sum);
      return number(pairs) + " / " + number(36) + " · " + number(Math.abs(pairs - v.guess));
    },
    correct: v => v.sum === 8 && v.guess === 6 - Math.abs(7 - v.sum)
  },
  {
    key: "discount",
    lessons: ["matheanfassen-3-1","matheanfassen-3-4","matheanfassen-3-quiz"],
    prompt: [
      "Ein Preisschild soll nach dem Rabatt genau 48 € anzeigen. Verändere den Ausgangspreis oder den Prozentsatz und beobachte den Endpreis.",
      "A price tag should show exactly €48 after a discount. Adjust the starting price or discount and watch the final amount.",
      "ينبغي أن تعرض البطاقة 48 € تماماً بعد الخصم. غيّر السعر الأصلي أو النسبة وراقب السعر النهائي.",
      "После скидки ценник должен показывать ровно 48 €. Изменяй исходную цену или процент и следи за результатом."
    ],
    parameters: [
      {id:"base", label:["Ausgangspreis (€)","Original price (€)","السعر الأصلي (€)","Исходная цена (€)"], min:40, max:100, initial:60, step:5},
      {id:"off", label:["Rabatt (%)","Discount (%)","الخصم (%)","Скидка (%)"], min:0, max:50, initial:10, step:5}
    ],
    output: ["Endpreis","Final price","السعر النهائي","Цена со скидкой"],
    explanation: [
      "Vom Ausgangspreis bleiben bei p Prozent Rabatt noch (100 − p) Prozent übrig. Der Rabatt bezieht sich auf den ursprünglichen Preis.",
      "A discount of p percent leaves (100 − p) percent of the original price. The discount uses that original price as its base.",
      "بعد خصم نسبته p بالمئة يتبقى ‎(100 − p)‎ بالمئة من السعر الأصلي. السعر الأصلي هو أساس الحساب.",
      "После скидки в p процентов остаётся (100 − p) процентов исходной цены. Процент берут от первоначальной цены."
    ],
    display: (v, {euro}) => euro(v.base * (100 - v.off) / 100),
    correct: v => v.base * (100 - v.off) === 4800
  },
  {
    key: "task-board",
    lessons: ["proj-5-1","proj-5-2","proj-5-3"],
    prompt: [
      "Dein Heft enthält drei Aufgaben. Hake Gießen und Aufräumen ab. Der Einkauf soll die einzige offene Aufgabe bleiben.",
      "Your notebook has three tasks. Mark watering and tidying as done. Shopping should be the only task still open.",
      "في دفترك ثلاث مهام. علّم الريّ والترتيب كمكتملتين. ينبغي أن يبقى التسوق المهمة المفتوحة الوحيدة.",
      "В блокноте три задачи. Отметь полив и уборку выполненными. Покупки должны остаться единственной открытой задачей."
    ],
    parameters: [
      {id:"water", label:["Gießen (0 = offen, 1 = fertig)","Water plants (0 = open, 1 = done)","ريّ النباتات (0 = مفتوح، 1 = مكتمل)","Полить (0 = открыто, 1 = готово)"], min:0, max:1, initial:0, step:1},
      {id:"list", label:["Einkaufen (0/1)","Shop (0/1)","التسوق (0/1)","Купить продукты (0/1)"], min:0, max:1, initial:0, step:1},
      {id:"tidy", label:["Aufräumen (0/1)","Tidy up (0/1)","الترتيب (0/1)","Убраться (0/1)"], min:0, max:1, initial:0, step:1}
    ],
    output: ["Offen / gesamt","Open / total","المفتوح / الإجمالي","Открыто / всего"],
    explanation: [
      "Jeder Haken speichert den Zustand genau einer Aufgabe. Zum Zählen der offenen Aufgaben werden nur die Einträge mit Zustand 0 gezählt.",
      "Each tick stores one task’s state. The open count includes only entries whose state is 0.",
      "تحفظ كل علامة حالة مهمة واحدة. يُحسب ضمن المفتوح فقط ما كانت حالته 0.",
      "Каждая отметка хранит состояние одной задачи. В число открытых входят только записи со значением 0."
    ],
    display: (v, {number}) => number(3 - v.water - v.list - v.tidy) + ' / ' + number(3),
    correct: v => v.water === 1 && v.list === 0 && v.tidy === 1
  },
  {
    key: "number-line",
    lessons: ["math-4-1","math-4-4"],
    prompt: [
      "Starte oberhalb von 5 und gehe rückwärts genau auf Feld 5. Auf welchem Feld endest du bei deinen Einstellungen?",
      "Start above 5 and move backwards to land exactly on square 5. Where do your settings take you?",
      "ابدأ بخانة أكبر من 5 وتراجع حتى تصل إلى الخانة 5 بالضبط. أين تنتهي بإعداداتك؟",
      "Начни выше 5 и пройди назад, чтобы попасть ровно на клетку 5. Куда приводят твои настройки?"
    ],
    parameters: [
      {id:"start", label:["Startfeld","Starting square","خانة البداية","Стартовая клетка"], min:0, max:10, initial:2, step:1},
      {id:"move", label:["Schritte (Minus = zurück)","Steps (negative = backwards)","الخطوات (السالب = رجوع)","Шаги (минус = назад)"], min:-5, max:5, initial:0, step:1}
    ],
    output: ["Erreichtes Feld","Final square","خانة الوصول","Конечная клетка"],
    explanation: [
      "Das Ziel ist Start plus Schrittzahl. Ein negatives Vorzeichen kehrt die Bewegungsrichtung um.",
      "The destination is the start plus the signed step count. A negative sign reverses direction.",
      "الوجهة تساوي البداية زائد عدد الخطوات بإشارته. تغيّر الإشارة السالبة اتجاه الحركة.",
      "Конечная клетка равна стартовой плюс число шагов со знаком. Минус меняет направление."
    ],
    display: (v, {number}) => number(v.start + v.move),
    correct: v => v.start > 5 && v.move < 0 && v.start + v.move === 5
  },
  {
    key: "bundles",
    lessons: ["math-4-2","math-4-quiz"],
    prompt: [
      "Verpacke 24 Hefte in gleich volle Kisten. Jede Kiste enthält mindestens zwei Hefte. Welche Aufteilungen funktionieren?",
      "Pack 24 notebooks into equally full boxes with at least two in each. Which arrangements work?",
      "وزّع 24 دفتراً على صناديق متساوية الامتلاء، في كل واحد دفتران على الأقل. أي التوزيعات تصلح؟",
      "Разложи 24 блокнота поровну по коробкам, минимум по два в каждой. Какие способы подходят?"
    ],
    parameters: [
      {id:"boxes", label:["Anzahl Kisten","Number of boxes","عدد الصناديق","Количество коробок"], min:2, max:8, initial:2, step:1},
      {id:"each", label:["Hefte pro Kiste","Notebooks per box","دفاتر في كل صندوق","Блокнотов в коробке"], min:2, max:12, initial:3, step:1}
    ],
    output: ["Verpackte Hefte","Notebooks packed","الدفاتر المعبّأة","Упаковано блокнотов"],
    explanation: [
      "Die Kistenzahl multipliziert mit den Heften pro Kiste ergibt den Gesamtbestand. Auch ein anderes Faktorenpaar kann passen.",
      "The number of boxes times the notebooks per box gives the total. Another pair of factors can work too.",
      "يضرب عدد الصناديق في عدد الدفاتر في كل صندوق للحصول على المجموع. قد يناسب أيضاً زوج آخر من العوامل.",
      "Количество коробок, умноженное на число блокнотов в каждой, даёт общий запас. Может подойти и другая пара множителей."
    ],
    display: (v, {number}) => number(v.boxes * v.each),
    correct: v => v.boxes * v.each === 24
  },
  {
    key: "grid-index",
    lessons: ["proj-4-1","proj-4-4"],
    prompt: [
      "Die neun Felder eines Drei-gewinnt-Bretts sind zeilenweise von 0 bis 8 nummeriert. Platziere dein Zeichen auf Feld 7.",
      "A tic-tac-toe board is numbered from 0 to 8, row by row. Place your mark on square 7.",
      "خانات لعبة إكس-أو التسع مرقّمة صفاً بعد صف من 0 إلى 8. ضع علامتك في الخانة 7.",
      "Девять клеток поля для крестиков-ноликов пронумерованы построчно от 0 до 8. Поставь знак в клетку 7."
    ],
    parameters: [
      {id:"row", label:["Zeile von oben (1–3)","Row from top (1–3)","الصف من الأعلى (1–3)","Строка сверху (1–3)"], min:1, max:3, initial:1, step:1},
      {id:"col", label:["Spalte von links (1–3)","Column from left (1–3)","العمود من اليسار (1–3)","Столбец слева (1–3)"], min:1, max:3, initial:1, step:1}
    ],
    output: ["Feldnummer","Square index","رقم الخانة","Индекс клетки"],
    explanation: [
      "Jede vollständig übersprungene Zeile enthält drei Felder. Für die nullbasierte Nummer zählt man zuerst diese Felder, dann die links übersprungenen.",
      "Each full row skipped contains three squares. For a zero-based index, count those squares first and then the skipped squares to the left.",
      "كل صف تتجاوزه كاملاً يحوي ثلاث خانات. في الترقيم من الصفر اجمع هذه الخانات ثم الخانات التي تجاوزتها يساراً.",
      "Каждая пропущенная строка содержит три клетки. Чтобы получить индекс от нуля, прибавь к этим клеткам число пропущенных слева."
    ],
    display: (v, {number}) => number(3 * (v.row - 1) + v.col - 1),
    correct: v => 3 * (v.row - 1) + v.col - 1 === 7
  },
  {
    key: "quiz-score",
    lessons: ["proj-master-3"],
    prompt: [
      "Baue einen Quizstand mit genau 75 % richtigen Antworten. Jeder Versuch zählt gleich viel.",
      "Build a quiz score with exactly 75% correct answers. Each attempt counts equally.",
      "كوّن نتيجة اختبار فيها 75٪ من الإجابات صحيحة تماماً. لكل محاولة الوزن نفسه.",
      "Подбери результат викторины с ровно 75 % верных ответов. Все попытки весят одинаково."
    ],
    parameters: [
      {id:"right", label:["Richtige Antworten","Correct answers","الإجابات الصحيحة","Верные ответы"], min:0, max:12, initial:2, step:1},
      {id:"wrong", label:["Falsche Antworten","Wrong answers","الإجابات الخاطئة","Ошибочные ответы"], min:1, max:8, initial:4, step:1}
    ],
    output: ["Trefferquote","Score","نسبة النجاح","Доля верных ответов"],
    explanation: [
      "Die Trefferquote teilt die richtigen Antworten durch alle Versuche. Zur Gesamtzahl gehören auch die falschen Antworten.",
      "The score divides correct answers by all attempts. Wrong answers belong in the total too.",
      "تقسم نسبة النجاح عدد الإجابات الصحيحة على جميع المحاولات بما فيها الإجابات الخاطئة.",
      "Доля верных ответов — отношение их количества ко всем попыткам. Ошибочные ответы тоже входят в общее число."
    ],
    display: (v, {percent}) => percent(v.right / (v.right + v.wrong)),
    correct: v => 4 * v.right === 3 * (v.right + v.wrong)
  }
];

const byLesson = new Map(models.flatMap(model => model.lessons.map(id => [id,model])));
const languages = ["de","en","ar","ru"];
const invalid = ["Wertebereich prüfen","Check the input range","تحقق من نطاق القيم","Проверь диапазон значений"];

export function readingModel(entry, lang) {
  const position = languages.indexOf(lang);
  const model = byLesson.get(entry?.id);
  if (!model || position < 0) return null;
  const parameters = model.parameters.map(({id,label,min,max,initial,step}) => ({
    id, label:label[position], min, max, initial, step
  }));
  const commonFormat = {maximumFractionDigits:2};
  const format = {
    number:new Intl.NumberFormat(lang,commonFormat).format,
    euro:new Intl.NumberFormat(lang,{style:"currency",currency:"EUR",minimumFractionDigits:0,maximumFractionDigits:2}).format,
    percent:new Intl.NumberFormat(lang,{style:"percent",...commonFormat}).format
  };
  return {
    key:model.key, shared:model.lessons.length>1, prompt:model.prompt[position], parameters,
    outputLabel:model.output[position], explanation:model.explanation[position],
    evaluate(values) {
      const valid = parameters.every(({id,min,max,step}) => {
        const value = values?.[id];
        return Number.isInteger(value) && value >= min && value <= max && (value - min) % step === 0;
      });
      if (!valid) return {display:invalid[position],correct:false};
      return {display:model.display(values,format),correct:model.correct(values)};
    }
  };
}

// Challenge the learner with a single changed input in their own solved setup.
// Compare the same localized readouts that the instrument actually displays.
export function modelPrediction(model, values, round=0) {
  const baseline=model.evaluate(values).display;
  for (let i=0;i<model.parameters.length;i++) {
    const p=model.parameters[(round+i)%model.parameters.length];
    const from=values[p.id];
    const alternatives=[];
    for (const direction of [1,-1]) {
      for (let to=from+direction*p.step;to>=p.min && to<=p.max;to+=direction*p.step) {
        const after=model.evaluate({...values,[p.id]:to}).display;
        if (after!==baseline && !alternatives.some(item=>item.after===after)) alternatives.push({to,after});
        if (alternatives.length>=3) break;
      }
      if (alternatives.length>=3) break;
    }
    if (!alternatives.length) continue;
    const target=alternatives[round%alternatives.length];
    const choices=[baseline,...alternatives.map(item=>item.after).filter(value=>value!==target.after).slice(0,1)];
    choices.splice((round+model.key.length)% (choices.length+1),0,target.after);
    return {parameter:p,from,to:target.to,baseline,after:target.after,choices};
  }
}

const visualLabels = {
  visits:["Besuche","Visits","الزيارات","Посещения"], fixed:["Standgebühr","Stall fee","أجرة المنضدة","Аренда места"],
  total:["Umsatz","Revenue","الإيراد","Выручка"], materials:["Material","Materials","المواد","Материалы"],
  paper:["Kassenbon","Receipt","الإيصال","Чек"], price:["Preisschild","Price tag","بطاقة السعر","Ценник"],
  before:["Vorher","Before","قبل","До"], after:["Nachher","After","بعد","После"],
  hundred:["Klicks je 100 Sichtkontakte","Clicks per 100 impressions","النقرات لكل 100 ظهور","Клики на 100 показов"]
};

// The controls and result provide the accessible, textual equivalent. Each
// diagram is drawn from those same input values and never grades the learner.
export function mountModelView(el,host,model,lang) {
  const pos = languages.indexOf(lang);
  const word = key => visualLabels[key][pos];
  const format = new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format;
  const euro = new Intl.NumberFormat(lang,{style:"currency",currency:"EUR",minimumFractionDigits:0,maximumFractionDigits:2}).format;
  const labels = Object.fromEntries(model.parameters.map(p=>[p.id,p.label]));
  const box = (className,...children) => el("div",{class:className},children);
  const text = (className,value) => el("span",{class:className},value);
  const lit = on => on ? " is-active" : "";
  const rail = (label,value,max,readout) => box("rm-meter",
    text("rm-caption",label),el("bdi",{},readout??format(value)),
    el("i",{class:"rm-meter-bed"},el("i",{class:"rm-meter-fill",style:"width:"+100*value/max+"%"})));
  const line = (label,value,total=false) => box("rm-receipt-line"+(total?" rm-total":""),text("",label),el("bdi",{},euro(value)));
  const receipt = (...lines) => box("rm-receipt",text("rm-paper-label",word("paper")),lines);
  const signal = (tag,active) => box("rm-signal"+lit(active),el("i",{},active?"●":"○"),text("",tag));
  const price = (className,label,value) => box("rm-price "+className,text("rm-caption",label),el("bdi",{},euro(value)));
  const ticks = value => (value + 5) * 5 + "%";
  const views = {
    "click-rate": v => {
      const rate = 100 * v.clicks / v.views;
      const dots = Array.from({length:100},(_,i) => {
        const fill = Math.max(0,Math.min(1,rate-i));
        return el("i",{style:"--rm-fill:"+100*fill+"%"});
      });
      return box("rm-ctr",text("rm-caption",word("hundred")),box("rm-dots",dots),
        text("rm-caption",format(v.clicks)+" / "+format(v.views)));
    },
    "ad-return": v => box("rm-gauges",rail(labels.spend,v.spend,200,euro(v.spend)),rail(labels.revenue,v.revenue,200,euro(v.revenue))),
    funnel: v => box("rm-gauges rm-funnel",rail(word("visits"),100,100),rail(labels.basket,v.basket,100),rail(labels.orders,v.orders,100)),
    contribution: v => receipt(line(labels.price,v.price),line(labels.cost,-v.cost),line(labels.ad,-v.ad),line(model.outputLabel,v.price-v.cost-v.ad,true)),
    "break-even": v => receipt(line(word("total"),v.units*v.price),line(word("materials"),-3*v.units),line(word("fixed"),-24),line(model.outputLabel,v.units*(v.price-3)-24,true)),
    "bit-counter": v => el("div",{class:"rm-circuit",dir:"ltr"},[["four",4],["two",2],["one",1]].map(([slot,weight])=>signal(format(weight),v[slot]))),
    "memory-address": v => el("div",{class:"rm-memory",dir:"ltr"},[4,7,2,9].map((value,i)=>
      box("rm-cell"+lit(i===v.address),text("rm-address","["+format(i)+"]"),el("b",{},format(i===v.address?v.value:value))))),
    "binary-logic": v => el("div",{class:"rm-logic",dir:"ltr"},
      box("rm-gate-pair",signal("A",v.left),signal("B",v.right)),text("rm-bridge","→"),
      box("rm-gate-pair",signal("∨",v.left||v.right),signal("∧",v.left&&v.right))),
    "dice-pairs": v => {
      const tiles = [text("rm-die-axis","+")];
      for (let blue=1;blue<=6;blue++) tiles.push(text("rm-die-axis rm-blue",format(blue)));
      for (let red=1;red<=6;red++) {
        tiles.push(text("rm-die-axis rm-red",format(red)));
        for (let blue=1;blue<=6;blue++)
          tiles.push(text("rm-die"+lit(red+blue===v.sum),format(red+blue)));
      }
      return box("rm-dice-panel",el("div",{class:"rm-dice",dir:"ltr"},tiles),
        box("rm-guess",text("rm-caption",labels.guess),el("bdi",{},format(v.guess))));
    },
    discount: v => box("rm-tags",price("rm-old",word("before"),v.base),text("rm-price-change","−"+format(v.off)+"%"),price("rm-new",word("after"),v.base*(100-v.off)/100)),
    "task-board": v => box("rm-tasks",["water","list","tidy"].map(key=>box("rm-task"+lit(v[key]),
      text("rm-task-tick",v[key]?"✓":"▫"),text("",labels[key].split(" (")[0])))),
    "number-line": v => {
      const position = v.start+v.move;
      return el("div",{class:"rm-number-line",dir:"ltr"},
        box("rm-scale",[-5,0,5,10,15].map(value=>el("span",{style:"left:"+ticks(value)},format(value))),
          el("i",{class:"rm-start",style:"left:"+ticks(v.start)},"○"),
          el("i",{class:"rm-end",style:"left:"+ticks(position)},"▼")));
    },
    bundles: v => box("rm-crates",Array.from({length:v.boxes},()=>box("rm-crate",
      Array.from({length:v.each},()=>el("i",{}))))),
    "grid-index": v => el("div",{class:"rm-board",dir:"ltr"},Array.from({length:9},(_,i)=>{
      const selected=i===3*(v.row-1)+v.col-1;
      return box("rm-square"+lit(selected),text("rm-address",format(i)),el("b",{},selected?"×":""));
    })),
    "quiz-score": v => box("rm-score",Array.from({length:v.right+v.wrong},(_,i)=>text("rm-pip"+lit(i<v.right),i<v.right?"✓":"×")))
  };
  host.classList.add("rm-scene");
  host.setAttribute("aria-hidden","true");
  return values => host.replaceChildren(views[model.key](values));
}
