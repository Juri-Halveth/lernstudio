import { LESSONS as endeckOriginals, grade } from './endeck/learning.mjs';
// One authored concept check per source plus the original ENDECK quartet.
const T = (de,en,ar,ru) => ({de,en,ar,ru});
const items = {
  'system-essence-detector': [
    T('Dateien auf gleichen Inhalt prüfen', 'Check whether two files have the same contents', 'التحقق من تطابق محتوى ملفين', 'Проверить, совпадает ли содержимое файлов'),
    T('Zwei gleichnamige Dateien haben beide 200 Bytes. Was entscheidet, ob ihr Inhalt gleich ist?', 'Two identically named files are each 200 bytes long. What decides content equality?', 'ملفان لهما الاسم نفسه وطول كل منهما 200 بايت. كيف نقرّر تطابق المحتوى؟', 'Два одноимённых файла имеют длину 200 байт. Как установить совпадение содержимого?'),
    T('Ihre Bytes vergleichen','Compare their bytes','مقارنة البايتات','Сравнить байты'),
    T('Nur die Namen vergleichen','Compare the names alone','مقارنة الاسمين فقط','Сравнить только имена'),
    T('Gleiche Länge lässt verschiedene Bytefolgen zu. Beim direkten Vergleich muss jede Position übereinstimmen.', 'Equal length allows different byte sequences. Direct comparison checks every position.', 'قد تختلف سلاسل البايتات رغم تساوي الطول. تقارن الطريقة المباشرة كل موضع.', 'Равная длина допускает разные последовательности. При прямом сравнении проверяется каждая позиция.')
  ],
  'genesis-state-lab': [
    T('Den Ablauf zwischen Start und Ende prüfen', 'Check the steps between the start and the finish', 'فحص الخطوات بين البداية والنهاية', 'Проверить ход процесса между началом и концом'),
    T('Welcher Vergleich prüft die Rekonstruktion einer GENESIS-Folge?', 'Which comparison checks a reconstruction of a GENESIS sequence?', 'ما المقارنة التي تختبر إعادة بناء تسلسل GENESIS؟', 'Как проверить восстановление последовательности GENESIS?'),
    T('Rekonstruierte Zwischenzustände mit aufgezeichneten Zuständen vergleichen','Compare reconstructed intermediate states with recorded states','مقارنة الحالات الوسيطة المعاد بناؤها بالحالات المسجلة','Сверить восстановленные промежуточные состояния с записанными'),
    T('Nur die Farbe der Startansicht betrachten','Check only the start-screen colour','تفحّص لون شاشة البداية فقط','Посмотреть только на цвет начального экрана'),
    T('Zwei Abläufe können am selben Punkt enden und unterwegs verschiedene Zustände besucht haben.', 'Two sequences can reach the same endpoint through different intermediate states.', 'قد ينتهي تسلسلان عند النقطة نفسها بعد المرور بحالات مختلفة.', 'Две последовательности могут закончиться одинаково, пройдя через разные промежуточные состояния.')
  ],
  'lucinet-script-lab': [
    T('Unicode-Codepunkte in einem Schriftzeichen zählen', 'Count Unicode code points in a written character', 'عدّ نقاط ترميز يونيكود في حرف مكتوب', 'Посчитать кодовые точки Юникода в одном знаке'),
    T('Ein sichtbares é besteht aus e und einem kombinierenden Akzent. Wie viele Unicode-Codepunkte sind das?', 'A visible é is encoded as e plus a combining accent. How many Unicode code points is that?', 'يُمثَّل الحرف الظاهر é بالحرف e وعلامة نبر مركّبة. كم نقطة ترميز يونيكود فيه؟', 'Видимая é записана буквой e и комбинируемым ударением. Сколько это кодовых точек Unicode?'),
    T('2','2','2','2'),T('1','1','1','1'),
    T('Hier ergeben zwei Codepunkte zusammen ein Graphem. Ein sichtbares Zeichen kann aus mehreren Codepunkten bestehen.', 'Here two code points form one grapheme. One visible character can contain multiple code points.', 'تكوّن نقطتا الترميز هنا عنقودًا كتابيًا واحدًا. قد يتركّب الحرف المرئي من أكثر من نقطة ترميز.', 'Здесь две кодовые точки образуют одну графему. Один видимый знак может состоять из нескольких кодовых точек.')
  ],
  'lucinet-core-rust': [
    T('Was verrät „gerade“ über eine Zahl?', 'What does “even” tell you about a number?', 'ماذا نعرف عن عدد إذا كان زوجيًا؟', 'Что можно узнать о числе по его чётности?'),
    T('Ein Modell projiziert alle ganzen Zahlen auf „gerade“ oder „ungerade“. Lässt sich aus „gerade“ die ursprüngliche Zahl eindeutig bestimmen?', 'A model projects every integer to “even” or “odd”. Can “even” uniquely recover its original number?', 'يُسقط نموذج كل عدد صحيح على «زوجي» أو «فردي». هل يمكن من «زوجي» وحدها تحديد العدد الأصلي؟', 'Модель отображает целое число в «чётное» или «нечётное». Можно ли по «чётному» однозначно восстановить число?'),
    T('Nein, etwa 2 und 4 haben dasselbe Bild','No, for example 2 and 4 have the same image','لا، فمثلًا للعددين 2 و4 الصورة نفسها','Нет, например, у 2 и 4 один образ'),
    T('Ja, „gerade“ bezeichnet genau 2','Yes, “even” means precisely 2','نعم، «زوجي» تعني 2 فقط','Да, «чётное» означает ровно 2'),
    T('Eine Projektion kann Information verwerfen. Ein Verweis auf die Quelle kann den ursprünglichen Wert getrennt erhalten.', 'A projection can discard information. A separately retained source can preserve the original value.', 'قد يفقد الإسقاط جزءًا من المعلومات. يمكن الاحتفاظ بالقيمة الأصلية في مصدر مستقل.', 'Проекция может терять информацию. Отдельно сохранённый источник позволяет сохранить исходное значение.')
  ],
  'network-candidate': [
    T('Kreuzung oder Brücke – welche Ansicht hilft?', 'Junction or bridge – which view helps?', 'تقاطع أم جسر؟ أيّ منظر يساعد على التمييز؟', 'Перекрёсток или мост — какой вид поможет различить?'),
    T('Zwei Linien kreuzen sich in einer Draufsicht. Belegt das eine Verbindung im Raum?', 'Two lines cross in a top view. Does this establish a connection in space?', 'يتقاطع خطّان في المسقط العلوي. هل يثبت ذلك اتصالهما في الفضاء؟', 'На виде сверху две линии пересекаются. Доказывает ли это соединение в пространстве?'),
    T('Die Höhe am Kreuzungspunkt ist noch offen','Their heights at the crossing are still unknown','لا يزال الارتفاع عند التقاطع مجهولًا','Высоты линий в точке пересечения пока неизвестны'),
    T('Ja, eine Ansicht genügt immer','Yes, one view always suffices','نعم، يكفي منظور واحد دائمًا','Да, одного вида всегда достаточно'),
    T('Eine Brücke und eine Kreuzung auf gleicher Höhe können dieselbe Draufsicht haben. Eine Seitenansicht kann sie unterscheiden.', 'An overpass and an at-grade crossing can share a top view. A side view can distinguish them.', 'قد يعطي الجسر والتقاطع على الارتفاع نفسه المسقط العلوي ذاته. يميّز بينهما منظر جانبي.', 'Эстакада и пересечение на одном уровне могут выглядеть сверху одинаково. Их различит боковой вид.')
  ],
  'light-time-model': [
    T('Lichtintensitäten an zwei Ausgängen addieren', 'Add the light intensities at two outputs', 'جمع شدّتَي الضوء عند مخرجين', 'Сложить интенсивности света на двух выходах'),
    T('Ein verlustfreies Modell hat zwei Ausgänge. Ihre Intensitäten sind 0,25 und 0,75 bei Eingangsintensität 1. Wie groß ist die Gesamtintensität am Ausgang?', 'A lossless model has two outputs of intensity 0.25 and 0.75 for input intensity 1. What is the total output?', 'لنموذج عديم الفقد مخرجان شدّتاهما 0.25 و0.75 عند شدّة دخل 1. ما شدّة الخرج الكلية؟', 'В модели без потерь интенсивности двух выходов равны 0,25 и 0,75 при входе 1. Какова суммарная выходная интенсивность?'),
    T('1','1','1','1'),T('0,5','0.5','0.5','0,5'),
    T('Für die Bilanz addierst du beide Ausgangsintensitäten. Die Differenz beantwortet eine andere Frage.', 'Add both output intensities for the balance. Their difference answers a different question.', 'لحساب الحصيلة اجمع شدّتَي الخرج. أما الفرق فيجيب عن سؤال آخر.', 'Для баланса сложи интенсивности обоих выходов. Их разность отвечает на другой вопрос.')
  ],
  'exact-percent-kernel': [
    T('Den Rest bis 100 Prozent berechnen', 'Calculate the share left to reach 100%', 'حساب النسبة المتبقية للوصول إلى ١٠٠٪', 'Вычислить, сколько не хватает до 100 процентов'),
    T('Drei Gruppen erhalten genau 33,33 %. Welcher Anteil bleibt übrig?', 'Three groups get exactly 33.33% each. What share remains?', 'تحصل ثلاث مجموعات على 33.33 بالمئة لكل مجموعة بالضبط. ما النسبة المتبقية؟', 'Три группы получают ровно по 33,33 %. Какая доля остаётся?'),
    T('0,01 %','0.01%','0.01٪','0,01 %'),T('0 %','0%','0٪','0 %'),
    T('Drei endliche Dezimalwerte ergeben 99,99 %. Ein periodisches Drittel wäre ein anderer Zahlenwert.', 'The three finite decimals total 99.99%. A repeating one-third is a different number.', 'مجموع الأعداد العشرية المنتهية هو 99.99٪. أما الثلث الدوري فهو قيمة مختلفة.', 'Три конечные десятичные дроби дают 99,99 %. Периодическая треть — другое число.')
  ],
  '1001-doors': [
    T('Ganze Zahlen in einem Bereich zählen', 'Count the integers in a range', 'عدّ الأعداد الصحيحة في مجال', 'Посчитать целые числа в диапазоне'),
    T('Ein Modell bietet alle ganzen Zahlen von 0 bis 1000 einschließlich als Zustände. Wie viele sind das?', 'A model uses every integer from 0 to 1000 inclusive as a state. How many states are there?', 'يتخذ نموذج كل عدد صحيح من 0 إلى 1000 شاملًا الطرفين حالةً له. ما عدد الحالات؟', 'Все целые числа от 0 до 1000 включительно считаются состояниями. Сколько их?'),
    T('1001','1001','1001','1001'),T('1000','1000','1000','1000'),
    T('Bei beiden eingeschlossenen Endpunkten gilt Anzahl = Ende − Anfang + 1.', 'For an inclusive integer range, count = last − first + 1.', 'لمجال الأعداد الصحيحة الشامل للطرفين: العدد = النهاية − البداية + 1.', 'Для целочисленного диапазона с обоими концами число элементов равно конец − начало + 1.')
  ],
  'temporal-clock': [
    T('Zeitangaben mit verschiedenen Nullpunkten vergleichen', 'Compare times measured from different starting points', 'مقارنة أزمنة لها نقاط بداية مختلفة', 'Сравнить время при разных точках отсчёта'),
    T('Zwei Anzeigen verwenden Sekunden. Eine beginnt beim Programmstart, die andere um Mitternacht. Reicht die gleiche Einheit für einen direkten Zeitvergleich?', 'Two displays use seconds. One starts at program launch, the other at midnight. Is the shared unit sufficient for direct comparison?', 'تعرض ساعتان الثواني. تبدأ إحداهما عند تشغيل البرنامج والأخرى عند منتصف الليل. هل تكفي وحدة القياس المشتركة للمقارنة المباشرة؟', 'Оба счётчика показывают секунды. Один отсчитывает от запуска, другой от полуночи. Достаточно ли одной единицы измерения для сравнения?'),
    T('Die Bezugspunkte müssen ebenfalls bekannt sein','The reference points must also be known','يجب معرفة النقطتين المرجعيتين أيضًا','Нужно также знать точки отсчёта'),
    T('Ja, Sekunden haben immer denselben Nullpunkt','Yes, seconds always have the same origin','نعم، للثواني نقطة صفر واحدة دائمًا','Да, секунды всегда имеют общее начало'),
    T('Ein Zeitwert braucht eine Einheit und eine Zeitbasis. Bei getrennten Uhren kann zusätzlich ein Versatz auftreten.', 'A time value needs a unit and a time base. Independent clocks may also have an offset.', 'تحتاج القيمة الزمنية إلى وحدة ومرجع زمني. وقد يوجد فرق إضافي بين ساعتين مستقلتين.', 'Для времени нужны единица и база отсчёта. У независимых часов также может быть смещение.')
  ],
  'fold-resolution-lab': [
    T('Papierlagen nach dem Falten berechnen', 'Calculate how many layers a fold creates', 'حساب عدد طبقات الورق بعد الطي', 'Вычислить число слоёв после сгибания бумаги'),
    T('Ein ideales Modell verdoppelt beim Falten die Lagenzahl. Mit einer Lage gestartet, wie viele Lagen gibt es nach fünf Faltungen?', 'An ideal fold doubles the number of layers. Starting with one layer, how many are there after five folds?', 'يضاعف الطيّ المثالي عدد الطبقات. إذا بدأنا بطبقة واحدة، فكم طبقة بعد خمس طيّات؟', 'В идеальной модели каждый сгиб удваивает число слоёв. Сколько их после пяти сгибов из одного слоя?'),
    T('32','32','32','32'),T('10','10','10','10'),
    T('1 × 2⁵ = 32. Die Faltbarkeit eines realen Blattes hängt zusätzlich von Material und Abmessungen ab.', '1 × 2⁵ = 32. Real paper also has material and geometric constraints.', '1 × 2⁵ = 32. وتعتمد إمكانية الطي الفعلي أيضًا على مادة الورقة وأبعادها.', '1 × 2⁵ = 32. Для реального листа дополнительно важны материал и размеры.')
  ],
  'security-research-hub': [
    T('Eine Messung für zwei konkurrierende Erklärungen wählen', 'Choose a measurement that can tell two explanations apart', 'اختيار قياس يميّز بين تفسيرين', 'Выбрать измерение, различающее два объяснения'),
    T('Zwei Erklärungen passen zum ersten Messwert. Welche neue Messung lohnt sich besonders?', 'Two explanations fit the first measurement. Which follow-up is most informative?', 'يناسب تفسيران القياس الأول. أي قياس تالٍ يضيف معلومة تميّز بينهما؟', 'Два объяснения согласуются с первым измерением. Какое следующее измерение их лучше различит?'),
    T('Eine, für die beide Modelle Verschiedenes vorhersagen','One for which the models predict different outcomes','قياس يتنبأ له النموذجان بنتيجتين مختلفتين','То, для которого модели дают разные прогнозы'),
    T('Eine, deren Ergebnis für beide gleich sein muss','One with an identical required result in both','قياس يعطي النتيجة نفسها حتمًا في النموذجين','То, где результат у моделей заведомо одинаков'),
    T('Unterschiedliche Vorhersagen machen beobachtete Unterschiede aussagekräftig. Halte die anderen Bedingungen möglichst gleich.', 'Divergent predictions make the observed result informative. Keep other conditions comparable.', 'تجعل التنبؤات المختلفة النتيجة المرصودة مفيدة. أبقِ الشروط الأخرى متقاربة.', 'Разные прогнозы делают наблюдение информативным. Остальные условия должны быть сопоставимы.')
  ],
  'security-workbench': [
    T('Längengrenzen eines Textfelds testen', 'Test the length limits of a text field', 'اختبار حدود طول النص في حقل إدخال', 'Проверить границы длины текста в поле ввода'),
    T('Ein Formular akzeptiert genau 1 bis 20 Zeichen. Welche vier Eingabelängen prüfen beide Grenzen?', 'A form accepts exactly 1 through 20 characters. Which four lengths test both boundaries?', 'يقبل نموذج من 1 إلى 20 محرفًا شاملًا. ما الأطوال الأربعة التي تختبر الحدّين؟', 'Форма принимает от 1 до 20 символов включительно. Какие четыре длины проверят обе границы?'),
    T('0, 1, 20, 21','0, 1, 20, 21','0، 1، 20، 21','0, 1, 20, 21'),T('4, 5, 6, 7','4, 5, 6, 7','4، 5، 6، 7','4, 5, 6, 7'),
    T('Teste jeweils den erlaubten Rand und den direkt benachbarten abgelehnten Wert.', 'At each end, test the permitted boundary and its adjacent rejected value.', 'عند كل طرف اختبر القيمة المسموحة والقيمة المجاورة المرفوضة.', 'На каждом конце проверь допустимый край и соседнее недопустимое значение.')
  ],
  'endeck-observer': [
    T('Von flachen Bildern auf Orte und Wege schließen', 'Infer positions and paths from flat images', 'استنتاج المواقع والمسارات من صور ثنائية الأبعاد', 'Судить о положении и пути по плоским изображениям'),
    T('In Bild A sieht man eine Scheibe. Könnten eine Kugel und eine flache Platte von vorn denselben Umriss liefern?', 'Image A shows a disc outline. Could a sphere and a flat plate have that same front outline?', 'تُظهر الصورة A محيط قرص. هل يمكن لكرة ولوح مستدير مسطّح أن يعطيا المحيط الأمامي نفسه؟', 'На первом изображении виден круглый контур. Могут ли шар и плоский диск дать одинаковый вид спереди?'),
    T('Ja, bei geeigneter Größe und Blickrichtung','Yes, for suitable size and viewing direction','نعم، عند اختيار الحجم واتجاه الرؤية المناسبين','Да, при подходящих размере и направлении взгляда'),
    T('Nein, ein Umriss bestimmt das Volumen','No, an outline determines the volume','لا، يحدد المحيط الحجم حتمًا','Нет, контур однозначно задаёт объём'),
    T('Die Projektion verliert Tiefe. Eine zweite, seitliche Ansicht trennt diese beiden Fälle.', 'Projection loses depth. A second side view separates these two cases.', 'يفقد الإسقاط العمق. يميّز بين الحالتين منظور جانبي ثانٍ.', 'Проекция теряет глубину. Дополнительный вид сбоку различит эти два случая.')
  ],
  'encounter-systems': [
    T('Die gültige Spielregel für eine frühere Runde finden', 'Find the rule that applied in an earlier round', 'تحديد القاعدة التي كانت سارية في جولة سابقة', 'Найти правило, действовавшее в прошлом раунде'),
    T('Eine Regeländerung wird in Runde 3 wirksam. Welche Regel gehört in die Rekonstruktion von Runde 2?', 'A rule change takes effect in round 3. Which rule belongs in the replay of round 2?', 'يبدأ تطبيق تعديل قاعدة في الجولة الثالثة. أي قاعدة تُستخدم لإعادة بناء الجولة الثانية؟', 'Новая версия правила вступает в силу в раунде 3. Какую версию брать для повтора раунда 2?'),
    T('Die in Runde 2 geltende Version','The version in force in round 2','الإصدار الساري في الجولة الثانية','Действовавшую в раунде 2'),
    T('Immer die neueste Version','Always the newest version','أحدث إصدار دائمًا','Всегда самую новую'),
    T('Für einen historischen Vergleich müssen Eingaben und damals gültige Regeln zusammenpassen.', 'A historical comparison needs inputs matched to the rules in force at that time.', 'تتطلب المقارنة التاريخية مطابقة المدخلات مع القواعد التي كانت سارية آنذاك.', 'Для исторического сравнения исходные данные сопоставляют с правилами того периода.')
  ],
  'signal-coupling': [
    T('Mögliche Zahlen hinter einem Signal finden', 'Find possible input numbers for a signal', 'تحديد الأعداد التي يمكن أن تنتج إشارة معيّنة', 'Найти исходные числа, которые могли дать сигнал'),
    T('Ein Kanal meldet nur „gerade“ oder „ungerade“. Der Empfänger sieht „ungerade“. Welche Ursprungswerte passen?', 'A channel reports only parity. The receiver sees “odd”. Which source values fit?', 'لا تعرض القناة سوى «زوجي» أو «فردي». يرى المستقبِل «فردي». ما القيم الأصلية الممكنة؟', 'Канал передаёт только чётность. Получено «нечётное». Какие исходные значения подходят?'),
    T('Sowohl 1 als auch 3','Both 1 and 3','كلٌّ من 1 و3','И 1, и 3'),T('Nur 1','Only 1','1 فقط','Только 1'),
    T('Beide Zahlen besitzen dasselbe Kanalsignal. Ein Decoder benötigt Zusatzinformation für eine eindeutige Rückgewinnung.', 'Both numbers produce the same signal. A decoder needs additional information for unique reconstruction.', 'يولّد العددان الإشارة نفسها. يحتاج مفكّك الترميز إلى معلومات إضافية للاستعادة الفريدة.', 'Оба числа дают одинаковый сигнал. Для однозначного восстановления нужны дополнительные данные.')
  ],
  'lifecycle-echo': [
    T('Prüfen, ob eine Datei richtig gespeichert wurde', 'Check whether a file was saved correctly', 'التحقق من حفظ ملف بصورة صحيحة', 'Проверить, правильно ли сохранился файл'),
    T('Ein Programm endet erfolgreich. Ist damit bereits gezeigt, dass eine bestimmte Datei korrekt gespeichert wurde?', 'A process exits successfully. Does this by itself show that a particular file was saved correctly?', 'انتهى برنامج بنجاح. هل يكفي ذلك لإثبات أن ملفًا معينًا حُفظ بشكل صحيح؟', 'Процесс завершился успешно. Доказано ли только этим корректное сохранение конкретного файла?'),
    T('Zum Prüfen die erwartete Datei zurücklesen','Read back the expected file to check','يجب إعادة قراءة الملف المتوقع للتحقق','Для проверки надо прочитать ожидаемый файл'),
    T('Ja, der Exitcode ersetzt die Rücklesung','Yes, its exit code replaces readback','نعم، يغني رمز الخروج عن إعادة القراءة','Да, код выхода заменяет чтение'),
    T('Prozessende und gespeicherter Inhalt sind verschiedene Beobachtungen. Die Rücklesung prüft die gewünschte Wirkung.', 'Process exit and stored contents are different observations. Readback checks the desired effect.', 'انتهاء العملية والمحتوى المحفوظ ملاحظتان مختلفتان. تتحقق إعادة القراءة من النتيجة المطلوبة.', 'Завершение процесса и содержимое файла — разные наблюдения. Чтение проверяет нужный результат.')
  ],
  'codec-001': [
    T('Geplante und durchgeführte Messungen unterscheiden', 'Distinguish planned measurements from completed ones', 'التمييز بين القياسات المخططة والمنفّذة', 'Отличить запланированные измерения от проведённых'),
    T('Ein Dossier beschreibt fünf geplante Messungen. Wie viele davon sind allein durch diese Planung bereits durchgeführt?', 'A dossier describes five planned measurements. How many have been carried out merely by planning them?', 'يصف ملف بحث خمس قياسات مخططة. كم قياسًا أُجريَ بمجرد التخطيط له؟', 'В досье описаны пять запланированных измерений. Сколько проведено уже самим планированием?'),
    T('0','0','0','0'),T('5','5','5','5'),
    T('Ein Plan benennt zukünftige Arbeit. Zum Ergebnis gehören die ausgeführte Messung und ihre Daten.', 'A plan names future work. A result requires an executed measurement and its data.', 'تصف الخطة عملًا مستقبليًا. تحتاج النتيجة إلى قياس مُنفّذ وبياناته.', 'План описывает будущую работу. Для результата нужны выполненное измерение и его данные.')
  ],
  'focus-kernel': [
    T('Vorgeschlagene und beschlossene Ziele unterscheiden', 'Tell a proposed goal from an agreed one', 'التمييز بين هدف مقترح وهدف متفق عليه', 'Отличить предложенную цель от согласованной'),
    T('Eine Teilnehmerin schlägt ein neues Ziel vor. Welcher Zustand ist vor der gemeinsamen Entscheidung passend?', 'A participant suggests a new goal. Which status fits before the agreed decision?', 'تقترح مشاركة هدفًا جديدًا. ما الحالة المناسبة قبل اتخاذ القرار المتفق عليه؟', 'Участница предложила новую цель. Каков её статус до согласованного решения?'),
    T('Vorschlag','Proposal','مقترح','Предложение'),T('Bereits bestätigtes Ziel','Already confirmed goal','هدف مُعتمد بالفعل','Уже утверждённая цель'),
    T('Speichere den Vorschlag und seine Herkunft. Eine spätere Bestätigung ist ein eigenes Ereignis.', 'Retain the proposal and its origin. Later confirmation is a separate event.', 'احفظ المقترح ومصدره. ويُسجّل اعتماده لاحقًا كحدث منفصل.', 'Сохрани предложение и его источник. Последующее утверждение — отдельное событие.')
  ],
  'document-issue-reference-verifier': [
    T('Linkformat und Leserecht unterscheiden', 'Distinguish link format from permission to read', 'التمييز بين صيغة الرابط وإذن القراءة', 'Отличить формат ссылки от права на чтение'),
    T('Ein Dokumentverweis hat das richtige Format. Welche zusätzliche Frage bleibt vor der Freigabe offen?', 'A document reference has a valid format. What further question remains before access is granted?', 'صيغة مرجع الوثيقة صحيحة. ما السؤال الإضافي الواجب طرحه قبل منح الوصول؟', 'Ссылка на документ имеет верный формат. Что ещё надо проверить перед предоставлением доступа?'),
    T('Darf dieses Konto das bezeichnete Dokument lesen?','May this account read the referenced document?','هل يحق لهذا الحساب قراءة الوثيقة المشار إليها؟','Имеет ли этот аккаунт право читать указанный документ?'),
    T('Hat die Anzeige eine runde Schaltfläche?','Does the display use a round button?','هل زر العرض مستدير؟','Круглая ли кнопка на экране?'),
    T('Format und Berechtigung haben unterschiedliche Prüfbedingungen. Auch ein gültig geschriebener Verweis kann unzulässig sein.', 'Format and permission require different checks. A well-formed reference can still be unauthorised.', 'للصيغة والصلاحية فحصان مختلفان. قد يكون المرجع صحيح الصيغة مع عدم وجود إذن.', 'Для формата и права доступа нужны разные проверки. Корректная запись ссылки ещё не даёт прав.')
  ],
  'bounded-knowledge-reuse-inventory': [
    T('Freigabe zur Wiederverwendung einer Quelle prüfen', 'Check permission to reuse a source', 'التحقق من الإذن بإعادة استخدام مصدر', 'Проверить разрешение на повторное использование источника'),
    T('Ein Katalog nennt einen Baustein „Kandidat für Wiederverwendung“. Welcher Schritt folgt vor seiner Veröffentlichung?', 'A catalogue marks a component as a reuse candidate. What comes before publication?', 'يصنّف الفهرس مكوّنًا بأنه مرشّح لإعادة الاستخدام. ما الخطوة السابقة للنشر؟', 'Каталог помечает компонент как кандидат для повторного использования. Что проверить перед публикацией?'),
    T('Die konkrete Freigabe und Quellenbedingungen prüfen','Verify actual permission and source conditions','التحقق من الإذن الفعلي وشروط المصدر','Проверить реальное разрешение и условия источника'),
    T('Das Kandidatenlabel als Freigabe übernehmen','Treat the candidate label as permission','اعتبار وسم الترشيح إذنًا','Считать метку кандидата разрешением'),
    T('Die Vorauswahl aus Metadaten spart Sucharbeit. Eine Freigabe muss zu genau diesem Material und Zweck passen.', 'Metadata selection saves search effort. Permission must cover this material and intended use.', 'يوفّر الترشيح بالبيانات الوصفية جهد البحث. يجب أن يطابق الإذن المادة والغرض المحدَّدين.', 'Отбор по метаданным экономит поиск. Разрешение должно соответствовать этому материалу и цели.')
  ],
  'pixel-region-change-observer': [
    T('Was zeigt der Vergleich zweier Bildausschnitte?', 'What can a comparison of two image regions show?', 'ماذا تُظهر مقارنة منطقتين من صورتين؟', 'О чём говорит сравнение двух фрагментов изображений?'),
    T('Ein Vergleich untersucht nur die obere Hälfte zweier Bilder. Dort wurde kein Unterschied gefunden. Was kannst du schließen?', 'Only the top half of two images was compared and no difference was found there. What follows?', 'قورِن النصف العلوي فقط من صورتين ولم يظهر فرق فيه. ماذا نستنتج؟', 'Сравнили только верхние половины двух изображений и не нашли там различий. Какой вывод допустим?'),
    T('Die untersuchte Region stimmt nach diesem Vergleich überein','The tested region matches under this comparison','المنطقة المفحوصة متطابقة وفق هذه المقارنة','В проверенной области различий по этому сравнению нет'),
    T('Das gesamte Bild ist bytegleich','The entire image is byte-identical','الصورة كلها متطابقة بايتًا ببايت','Всё изображение совпадает побайтно'),
    T('Die Aussage ist auf die untersuchte Region und die gewählte Schwelle begrenzt.', 'The result covers the inspected region and the chosen threshold.', 'تقتصر النتيجة على المنطقة المختبرة والعتبة المختارة.', 'Вывод ограничен проверенной областью и выбранным порогом.')
  ],
  'binary-inquiry-loop': [
    T('Zustimmung bei einer fehlenden Antwort einordnen', 'Interpret consent when one reply is missing', 'تفسير حالة الموافقة عند غياب أحد الردود', 'Оценить согласие, когда один ответ ещё не получен'),
    T('Zwei Seiten sollen derselben Frage zustimmen. A sagt Ja, von B liegt keine Antwort vor. Welcher Zustand folgt?', 'Two sides should agree on the same question. A says yes and B has not answered. Which state follows?', 'يشترط اتفاق طرفين على السؤال نفسه. يوافق A ولم يُجب B. ما الحالة؟', 'Требуется согласие обеих сторон по одному вопросу. A согласилась, от B ответа нет. Каков статус?'),
    T('Die Zustimmung von B ist offen','Consent from B is still open','لا تزال موافقة B معلّقة','Согласие B остаётся открытым'),
    T('Beide haben zugestimmt','Both have agreed','وافق الطرفان','Обе стороны согласились'),
    T('Eine fehlende Antwort darf getrennt erhalten bleiben. Sie liefert weder ein Ja noch ein Nein der zweiten Seite.', 'A missing answer remains a separate state. It supplies neither yes nor no from the second side.', 'غياب الجواب حالة مستقلة؛ لا يعني موافقة الطرف الثاني ولا رفضه.', 'Отсутствие ответа — отдельное состояние. Оно не означает ни согласия, ни отказа второй стороны.')
  ],
  'eye-optics-and-prediction': [
    T('Eine Bewegungsvorhersage auf die Probe stellen', 'Put a motion prediction to the test', 'اختبار تنبؤ بحركة جسم', 'Проверить прогноз движения'),
    T('Ein Modell sagt die nächste Position aus konstanter Geschwindigkeit voraus. Was prüft seine Grenze besonders gut?', 'A model predicts the next position using constant velocity. What tests its limit well?', 'يتنبأ نموذج بالموضع التالي بافتراض سرعة متجهة ثابتة. أي حالة تختبر حدوده جيدًا؟', 'Модель предсказывает положение при постоянной скорости. Какой пример лучше проверит границу её применимости?'),
    T('Ein abrupter Richtungswechsel','An abrupt reversal of direction','انعكاس مفاجئ للاتجاه','Внезапная смена направления'),
    T('Ein weiterer unveränderter gerader Abschnitt','Another unchanged straight segment','مقطع مستقيم آخر بلا تغيير','Ещё один неизменный прямой участок'),
    T('Beim Richtungswechsel gilt die Annahme der konstanten Geschwindigkeit nicht mehr. Die Abweichung zeigt die Modellgrenze.', 'A reversal breaks the constant-velocity assumption. The deviation reveals the model boundary.', 'عند انعكاس الاتجاه يبطل افتراض ثبات السرعة المتجهة. يكشف الانحراف حدود النموذج.', 'При смене направления нарушается предположение модели. Отклонение показывает границу применимости.')
  ],
  'banana-transition-field': [
    T('Stoffmengen bei einer Übertragung bilanzieren', 'Track the total amount before and after a transfer', 'حساب مجموع كميات المادة قبل النقل وبعده', 'Подсчитать общее количество вещества до и после переноса'),
    T('Im vereinfachten Stoffmodell werden 3 Einheiten von A nach B übertragen. Was geschieht mit der Summe A + B?', 'In a simplified material model, 3 units move from A to B. What happens to A + B?', 'في نموذج مبسّط للمادة تُنقل 3 وحدات من A إلى B. ماذا يحدث للمجموع A + B؟', 'В упрощённой модели вещества 3 единицы переходят из A в B. Что происходит с суммой A + B?'),
    T('Sie bleibt gleich','It stays constant','يبقى ثابتًا','Она сохраняется'),T('Sie wächst um 3','It grows by 3','يزداد بمقدار 3','Она растёт на 3'),
    T('Die Änderung ist −3 + 3 = 0. Diese Bilanz ist eine Eigenschaft des definierten Modells.', 'The change is −3 + 3 = 0. This balance is a property of the defined model.', 'التغيّر هو −3 + 3 = 0. هذه الحصيلة خاصية للنموذج المحدّد.', 'Изменение равно −3 + 3 = 0. Этот баланс — свойство заданной модели.')
  ],
  'fegefeuer-provenance-transducer': [
    T('Eine aufgeschobene Entscheidung dokumentieren', 'Document a deferred decision', 'توثيق قرار مؤجّل', 'Записать историю отложенного решения'),
    T('Ein neuer Kandidat erhält den Zustand HOLD. Welche Historie macht eine spätere Entscheidung nachvollziehbar?', 'A new candidate receives HOLD. Which history supports a later review?', 'سُجّل مرشّح جديد بالحالة HOLD. أي سجل يتيح مراجعة القرار لاحقًا؟', 'Новому кандидату присвоен статус HOLD. Какая история поможет проверить последующее решение?'),
    T('Herkunft, bisheriger Zustand und späterer Übergang','Origin, previous state and later transition','المصدر والحالة السابقة والانتقال اللاحق','Происхождение, прежнее состояние и последующий переход'),
    T('Nur die letzte Bildschirmfarbe','Only the last screen colour','لون الشاشة الأخير فقط','Только последний цвет экрана'),
    T('Ein Aufschub behält den Kandidaten. Ein eigener Folgeeintrag kann die spätere Entscheidung mit dem früheren Zustand verbinden.', 'A hold retains the candidate. A follow-up record can tie the later decision to its earlier state.', 'التعليق يُبقي المرشّح. ويمكن لسجل لاحق ربط القرار الجديد بالحالة السابقة.', 'При отсрочке кандидат сохраняется. Отдельная запись связывает позднее решение с прежним состоянием.')
  ],
  'normenwerk-rule-universe': [
    T('Eine Regel bei fehlenden Angaben auswerten', 'Evaluate a rule when information is missing', 'تقييم قاعدة عند نقص المعلومات', 'Оценить правило при нехватке данных'),
    T('Ein Regelmodell kennt wahr, falsch und offen. Für eine Bedingung fehlen Daten. Welcher Wert hält diese Lücke sichtbar?', 'A rule model uses true, false and open. Data for a condition is missing. Which value preserves the gap?', 'يستخدم نموذج القواعد: صحيح وخاطئ ومفتوح. تنقص بيانات شرط ما. أي قيمة تُبقي النقص ظاهرًا؟', 'Модель использует истину, ложь и неопределённость. Для условия нет данных. Какое значение сохраняет этот пробел?'),
    T('Offen','Open','مفتوح','Неопределённость'),T('Automatisch falsch','Automatically false','خاطئ تلقائيًا','Автоматически ложь'),
    T('Unbekannte Voraussetzungen dürfen als offen fortbestehen. Eine explizite Regel kann spätere Entscheidungen festlegen.', 'Unknown premises may remain open. An explicit rule can govern later decisions.', 'قد تبقى الفرضيات المجهولة مفتوحة. ويمكن لقاعدة صريحة أن تنظّم قرارًا لاحقًا.', 'Неизвестная предпосылка может оставаться открытой. Позднейшее решение задаётся явным правилом.')
  ],
  'aster-source-lens': [
    T('Quellen mit gleichem Hashwert beurteilen', 'Assess sources that report the same hash', 'تقييم مصدرين يذكران قيمة التجزئة نفسها', 'Оценить источники с одинаковым значением хеша'),
    T('Zwei synthetische Quellrecords nennen denselben Digest. Welche Frage bleibt offen?', 'Two synthetic source records list the same digest. Which question remains open?', 'يشير سجلّان تجريبيان إلى البصمة نفسها. أي سؤال يبقى مفتوحًا؟', 'Две искусственные записи содержат один и тот же хеш. Какой вопрос остаётся открытым?'),
    T('Ob sie unabhängig voneinander beobachtet wurden','Whether they were observed independently','هل رُصدا باستقلال أحدهما عن الآخر؟','Были ли они получены независимо'),
    T('Ob die beiden angegebenen Digesttexte übereinstimmen','Whether the two stated digest strings match','هل نصّا البصمتين المذكورين متطابقان؟','Совпадают ли две указанные строки хеша'),
    T('Gleichheit eines Felds erklärt die Beziehung zwischen Erfassungen nicht. Dafür muss die Herkunftskette geprüft werden.', 'Equality of one field does not explain the relation between measurements. Check the provenance chain.', 'تطابق حقل واحد لا يفسّر العلاقة بين عمليتي الرصد. لذلك تُفحص سلسلة المنشأ.', 'Совпадение одного поля не объясняет связь наблюдений. Для этого проверяют происхождение.')
  ],
  'security-impact-learning': [
    T('Was belegt ein einzelner Softwaretest?', 'What does a single software test establish?', 'ماذا يثبت اختبار برمجي واحد؟', 'Что показывает отдельный тест программы?'),
    T('Ein lokaler Modelltest erkennt eine ungültige Eingabe. Welche Aussage passt zum Test?', 'A local model test detects an invalid input. Which statement fits that test?', 'اكتشف اختبار نموذج محلي مُدخلًا غير صالح. أي عبارة تطابق الاختبار؟', 'Локальная проверка модели распознала неверный ввод. Какой вывод соответствует опыту?'),
    T('Die geprüfte Modellfassung erkennt diesen Fall','The tested model version recognises this case','تكتشف نسخة النموذج المختبرة هذه الحالة','Проверенная версия модели распознаёт этот случай'),
    T('Jedes veröffentlichte System reagiert genauso','Every deployed system behaves identically','تتصرف جميع الأنظمة المنشورة بالطريقة نفسها','Все развернутые системы ведут себя так же'),
    T('Version, Eingabe und beobachtetes Ergebnis begrenzen den Befund. Ein anderes System benötigt eine eigene Beobachtung.', 'Version, input and observed result set the scope. A different system needs its own observation.', 'يحدّد الإصدار والمدخل والنتيجة المرصودة نطاق الاستنتاج. يتطلب النظام الآخر رصدًا مستقلًا.', 'Версия, вход и наблюдаемый результат задают границы вывода. Другая система требует своей проверки.')
  ],
  'documents-excavation': [
    T('Die Reichweite einer Ordnersuche bestimmen', 'Determine what a folder search covered', 'تحديد نطاق البحث في المجلدات', 'Определить охват поиска по папкам'),
    T('Ein Inventar hat zwei Ordner durchsucht. Ein Dokument kam darin nicht vor. Was bleibt über andere Ordner bekannt?', 'An inventory covered two folders. A document was absent there. What does that establish about other folders?', 'جردٌ بحث في مجلّدين ولم يجد وثيقة. ماذا يثبت ذلك عن المجلدات الأخرى؟', 'Инвентаризация охватила две папки и не нашла документ. Что установлено об остальных папках?'),
    T('Ihr Inhalt bleibt außerhalb dieser Prüfung','Their contents remain outside this check','يبقى محتواها خارج نطاق هذا الفحص','Их содержимое осталось вне этой проверки'),
    T('Sie sind sicher ebenfalls leer','They are certainly empty too','هي أيضًا فارغة حتمًا','Они точно тоже пусты'),
    T('Ein Inventar braucht eine benannte Abdeckung. Der Fundort oder das Fehlen gilt innerhalb dieser Grenzen.', 'An inventory needs a stated coverage area. Findings and absences apply inside that boundary.', 'يحتاج الجرد إلى نطاق معلوم. تنطبق نتائج العثور أو الغياب داخل ذلك النطاق.', 'У описи должен быть обозначен охват. Находки и пропуски относятся только к этим границам.')
  ],
  'three-actor-fork': [
    T('Einen dritten Vorschlag in eine Entscheidung einordnen', 'Assess a third proposal in a decision', 'تقييم اقتراح ثالث عند اتخاذ قرار', 'Оценить третье предложение при принятии решения'),
    T('A und B vergleichen zwei Optionen. C schlägt eine dritte vor. Was entsteht dadurch sofort?', 'A and B compare two options. C proposes a third. What arises immediately?', 'يقارن A وB خيارين. يقترح C خيارًا ثالثًا. ماذا ينشأ مباشرة؟', 'A и B сравнивают два варианта. C предлагает третий. Что появляется сразу?'),
    T('Eine weitere prüfbare Möglichkeit','Another option to evaluate','إمكانية إضافية قابلة للفحص','Ещё один вариант для проверки'),
    T('Der Beweis, dass alle zufrieden sind','Proof that all parties are satisfied','دليل على رضا جميع الأطراف','Доказательство, что все довольны'),
    T('Ein Vorschlag erweitert die Auswahl. Kosten, Folgen und Zustimmung müssen anschließend für jede Option geprüft werden.', 'A proposal expands the choice set. Costs, consequences and agreement still need review.', 'يوسّع المقترح مجموعة الخيارات. تبقى التكاليف والآثار والموافقة بحاجة إلى فحص.', 'Предложение расширяет выбор. Затраты, последствия и согласие сторон ещё надо оценить.')
  ],
  'next-action-navigator': [
    T('Zwischen zwei Möglichkeiten mit einer Frage entscheiden', 'Tell two possibilities apart with one question', 'التمييز بين احتمالين بسؤال واحد', 'Различить два варианта с помощью одного вопроса'),
    T('Du darfst noch genau eine Frage stellen. Welche hilft zwischen den Kandidaten X und Y zu entscheiden?', 'You have one question left. Which one helps distinguish candidates X and Y?', 'بقي لك سؤال واحد. أي سؤال يساعد في التمييز بين المرشحين X وY؟', 'Остался один вопрос. Какой из них поможет различить кандидатов X и Y?'),
    T('Eine Frage, die X und Y verschieden beantworten','One answered differently by X and Y','سؤال تختلف إجابته لدى X وY','Тот, на который X и Y отвечают по-разному'),
    T('Eine Frage mit identischer Antwort bei X und Y','One answered identically by X and Y','سؤال يعطي X وY الإجابة نفسها','Тот, на который X и Y отвечают одинаково'),
    T('Bei einer Frage und zwei fehlerfrei antwortenden Kandidaten reicht eine unterschiedliche Antwort zur Trennung.', 'With one question and two reliable candidates, different answers distinguish them.', 'عندما يكون هناك سؤال واحد ومرشّحان يجيبان دون خطأ، تكفي إجابتان مختلفتان للتمييز.', 'При одном вопросе и двух безошибочных кандидатах разные ответы различают их.')
  ],
  ath:[
    T('Was belegt eine Quittung in einer Simulation?', 'What does a receipt in a simulation establish?', 'ماذا يثبت إيصال داخل محاكاة؟', 'Что подтверждает квитанция в модели?'),
    T('Ein Modell schreibt eine Quittung über 3 Einheiten. Was ist allein damit belegt?', 'A model writes a receipt for 3 units. What does this alone establish?', 'يسجّل نموذج إيصالًا بمقدار 3 وحدات. ماذا يثبت هذا وحده؟', 'Модель записала квитанцию на 3 единицы. Что установлено этим одним фактом?'),
    T('Ein Eintrag über 3 Modelleinheiten wurde erzeugt','A record for 3 model units was created','أُنشئ سجلّ بقيمة 3 وحدات في النموذج','Создана запись о 3 модельных единицах'),
    T('Eine reale Zahlung ist erfolgt','A real payment occurred','تم دفع مبلغ حقيقي','Произведён реальный платёж'),
    T('Die Quittung beschreibt das Geschehen in diesem Modell. Ein tatsächlich ausgeführter Zahlungsvorgang bräuchte eigene Belege.', 'The receipt describes an event in this model. An actual payment needs its own evidence.', 'يصف الإيصال حدثًا في النموذج. يتطلب الدفع الحقيقي دليلًا مستقلًا.', 'Квитанция относится к событию модели. Для реального платежа нужны отдельные подтверждения.')
  ],
  'big-bang':[
    T('Prüfen, ob zwei Programme Daten austauschen können', 'Check whether one program can use another’s output', 'التحقق من قدرة برنامج على استخدام مخرجات برنامج آخر', 'Проверить, подходят ли выходные данные одной программы другой'),
    T('Die Ausgabe eines Programms ist die Eingabe des nächsten. Was musst du prüfen, damit die Übergabe sinnvoll ist?', 'One program’s output becomes the next program’s input. What makes this hand-off meaningful?', 'يصبح خرج برنامج دخلًا للبرنامج التالي. ما الذي ينبغي التحقق منه لتصحّ عملية النقل؟', 'Вывод одной программы подаётся на вход другой. Что нужно проверить для корректной передачи?'),
    T('Dass Format und Bedeutung zum erwarteten Eingang passen','The format and meaning match the expected input','تطابق التنسيق والمعنى مع الدخل المتوقع','Соответствие формата и смысла ожидаемому входу'),
    T('Dass beide Programme gleich lang heißen','Both program names have the same length','أن يتساوى طول اسمي البرنامجين','Равенство длины названий программ'),
    T('Eine Verbindung liefert Daten. Ihre korrekte Verarbeitung setzt einen passenden Ein- und Ausgabevertrag voraus.', 'A connection carries data. Correct processing requires compatible input and output contracts.', 'ينقل الاتصال البيانات. ولمعالجتها على النحو الصحيح يجب توافق شروط الدخل والخرج.', 'Соединение передаёт данные. Для правильной обработки нужно согласовать вход и выход.')
  ]
};

const counts = {
  zero:T('0','0','0','0'),one:T('1','1','1','1'),two:T('2','2','2','2'),four:T('4','4','4','4'),
  end:T('Noch ein Endbild','Another endpoint image','صورة نهائية إضافية','Ещё одно конечное изображение'),
  middle:T('Eine Aufnahme bei t = 0,5','An image at t = 0.5','صورة عند t = 0.5','Снимок при t = 0,5'),
  names:T('Nur die Punktnamen','Only the point names','أسماء النقاط فقط','Только имена точек')
};
const endeckPrompts={
  projection:T('A, B, C und D haben am Ende dieselben x/y-Koordinaten und vier verschiedene z-Werte. Wie viele Raumorte sind das?', 'At the end A, B, C and D share x and y but have four different z values. How many locations are there in space?', 'في النهاية تتساوى إحداثيات x وy للنقاط A وB وC وD، وتختلف قيم z الأربع. كم موقعًا في الفضاء؟', 'В конце у A, B, C и D одинаковые x и y, но четыре разных значения z. Сколько точек в пространстве?'),
  shrink:T('Vier benannte Punktdatensätze werden auf einen gemeinsamen Ort skaliert. Wie viele Datensätze bleiben?', 'Four named point records are scaled to the same location. How many records remain?', 'تُقلّص أربعة سجلات نقاط مسمّاة فتشغل الموضع نفسه. كم سجلًا يبقى؟', 'Четыре именованные записи точек сжали в одно место. Сколько записей осталось?'),
  merge:T('B und C erreichen A bei t = 2/3 spätestens, D steht noch am Ausgangsort. Wie viele Orte gibt es bei t = 2/3?', 'B and C have reached A by t = 2/3, while D is still at its own starting point. How many locations exist at t = 2/3?', 'عند t = 2/3 يكون B وC قد وصلا إلى A، بينما بقي D في موضع بدايته المنفصل. كم موضعًا يوجد حينها؟', 'К моменту t = 2/3 точки B и C уже пришли в A, а D ещё в своей начальной точке. Сколько разных мест занято при t = 2/3?'),
  history:T('Zwischen denselben Endpunkten verläuft ein Weg gerade, der andere im Bogen mit positiver Höhe in der Mitte. Welche Beobachtung trennt die Wege?', 'Two paths share their endpoints. One is straight; the other arcs upward at the midpoint. Which observation distinguishes them?', 'لمسارين نقطتا بداية ونهاية مشتركتان. أحدهما مستقيم والآخر ينحني إلى أعلى في المنتصف. أي رصد يميّز بينهما؟', 'У двух путей общие концы. Один прямой, другой в середине изгибается вверх. Какое наблюдение их различит?')
};
const endeckNotes={
  projection:T(endeckOriginals.projection.explanation,'The x/y projection discards depth. The four z coordinates still distinguish four spatial locations.','يحذف الإسقاط x/y العمق. وتظل قيم z الأربع مميزة لأربعة مواقع مختلفة.','Проекция x/y отбрасывает глубину. Четыре значения z различают четыре точки в пространстве.'),
  shrink:T(endeckOriginals.shrink.explanation,'Coordinates change while the four record identities survive.','تتغير الإحداثيات وتبقى الهويات الأربع للسجلات.','Координаты меняются, а четыре идентификатора записей сохраняются.'),
  merge:T(endeckOriginals.merge.explanation,'A, B and C occupy one location. D still occupies a different one.','تشغل A وB وC موقعًا واحدًا، ويشغل D موقعًا آخر.','A, B и C находятся в одном месте, D — ещё в другом.'),
  history:T(endeckOriginals.history.explanation,'At the midpoint the straight path and the arc differ, even though their endpoints match.','يختلف المسار المستقيم عن القوسي عند المنتصف رغم تطابق النهايتين.','В середине прямая и дуга различаются, хотя их концы совпадают.')
};
export function createResearchLessons(resources) {
  const selected=resources.filter(s=>s.kind==='research'||s.kind==='experiment');
  if(selected.length!==Object.keys(items).length) throw Error('Research curriculum and source catalogue differ');
  return selected.map((source,i)=>{
    const [title,prompt,correct,other,explanation]=items[source.id];
    const questions=[{id:'lab-'+source.id+'-01',prompt,explanation,choices:i%2?[other,correct]:[correct,other],correct:i%2}];
    if(source.id==='endeck-observer') for(const [mode, original] of Object.entries(endeckOriginals)){
      const options=original.options.map(([key])=>key);
      questions.push({id:'lab-endeck-'+mode,prompt:endeckPrompts[mode],explanation:endeckNotes[mode],
        choices:options.map(key=>counts[key]),correct:options.findIndex(key=>grade(mode,key).correct)});
    }
    return {
      id:'lab-'+source.id,topic:'research',level:'intermediate',title,intro:explanation,sourceIds:[source.id],
      questions
    };
  });
}
