import { parseDecimal, parsePercent, portion, formatDecimal } from './exact-percent.mjs';

// All four presentations share one question identity, dataset and answer key.
const T = (de, en, ar, ru) => ({ de, en, ar, ru });
const digits = value => String(value);
const scalar = value => T(...Array(4).fill(digits(value)));
const languages = ['de', 'en', 'ar', 'ru'];

// Keep formulas and code in reading order when embedded in an Arabic sentence.
function fill(template, fields) {
  return Object.fromEntries(languages.map(lang => [lang, template[lang].replace(/\{(\w+)\}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new Error('Undefined question field ' + key);
    const text = digits(fields[key]);
    return lang === 'ar' ? '\u2066' + text + '\u2069' : text;
  })]));
}

const specs = [
  {
    id: 'binary', level: 'beginner', sourceIds: ['curriculum-machine', 'curriculum-math'],
    title: T('Binärzahlen in Dezimalzahlen umrechnen', 'Convert binary numbers to decimal', 'تحويل الأعداد الثنائية إلى أعداد عشرية', 'Переводить двоичные числа в десятичные'),
    intro: T('Lies von rechts nach links. Die Stellen haben die Werte 1, 2, 4, 8 und so weiter. Zähle die eingeschalteten Stellen zusammen.', 'Start on the right. The places are worth 1, 2, 4, 8 and so on. Add the places with a 1.', 'ابدأ من اليمين. قيم الخانات هي 1 ثم 2 ثم 4 ثم 8 وهكذا. اجمع قيم الخانات التي تحمل الرقم 1.', 'Справа налево веса разрядов равны 1, 2, 4, 8 и так далее. Сложи веса разрядов, в которых стоит единица.'),
    prompt: T('Welchen Dezimalwert sendet das Byte {bits}?', 'What decimal value does the byte {bits} carry?', 'ما القيمة العشرية للبايت {bits}؟', 'Какое десятичное значение передаёт байт {bits}?'),
    explain: T('Die gesetzten Stellen ergeben {sum} = {value}.', 'The set bits give {sum} = {value}.', 'مجموع قيم الخانات المفعّلة هو {sum} = {value}.', 'Сумма весов единичных разрядов: {sum} = {value}.'),
    make(n) {
      const value = n + 5, bits = value.toString(2).padStart(8, '0');
      const sum = Array.from(bits, (bit, i) => bit === '1' ? 2 ** (7 - i) : 0).filter(Boolean).join(' + ');
      return numeric(value, { bits, sum, value }, [value + 1, value - 1, value + 8]);
    }
  },
  {
    id: 'percent', level: 'beginner', sourceIds: ['exact-percent-kernel'],
    title: T('Prozentanteile einer Menge berechnen', 'Calculate a percentage of a quantity', 'حساب نسبة مئوية من كمية', 'Вычислять процент от количества'),
    intro: T('Ein Prozent ist ein Hundertstel. Teile die Grundmenge durch 100 und multipliziere mit dem Prozentsatz.', 'One percent is one hundredth. Divide the total by 100 and multiply by the percentage.', 'الواحد في المئة هو جزء من مئة. اقسم العدد الكلي على 100 واضربه في النسبة المطلوبة.', 'Один процент — одна сотая. Раздели исходное количество на 100 и умножь на число процентов.'),
    prompt: T('Ein Lager enthält {base} Teile. Wie viele sind {rate} % davon?', 'A store holds {base} parts. How many parts are {rate}% of the total?', 'يوجد في المخزن {base} قطعة. كم قطعة تمثّل نسبة {rate} بالمئة منها؟', 'На складе {base} деталей. Сколько деталей составляют {rate} % от запаса?'),
    explain: T('{base} × {rate} ÷ 100 ergibt genau {value} Teile.', '{base} × {rate} ÷ 100 gives exactly {value} parts.', 'الحساب {base} × {rate} ÷ 100 يعطي {value} قطعة بالضبط.', 'Получаем ровно {value} деталей: {base} × {rate} ÷ 100.'),
    make(n) {
      const base = 100 + 20 * (n % 12), rate = 5 * (1 + Math.floor(n / 12));
      const value = Number(formatDecimal(portion(parseDecimal(String(base)), parsePercent(String(rate)))));
      return numeric(value, { base, rate, value }, [value + 5, value - 1, value * 2]);
    }
  },
  {
    id: 'area', level: 'beginner', sourceIds: ['curriculum-matheanfassen'],
    title: T('Plättchen in einem Rechteck zählen', 'Count the tiles in a rectangle', 'حساب عدد البلاطات في مستطيل', 'Посчитать плитки в прямоугольнике'),
    intro: T('In jeder Reihe liegen gleich viele Plättchen. Multipliziere Reihen und Spalten, um die ganze Fläche abzudecken.', 'Each row holds the same number of tiles. Multiply rows by columns to cover the rectangle.', 'في كل صف العدد نفسه من البلاطات. اضرب عدد الصفوف في عدد الأعمدة لتغطية المستطيل.', 'В каждом ряду одинаковое число плиток. Умножь число рядов на число столбцов, чтобы покрыть весь прямоугольник.'),
    prompt: T('Ein Rechteck hat {h} Reihen und {w} Spalten. Wie viele Plättchen brauchst du?', 'A rectangle has {h} rows and {w} columns. How many tiles do you need?', 'للمستطيل {h} صفوف و{w} أعمدة. كم بلاطة تحتاج؟', 'В прямоугольнике {h} рядов и {w} столбцов. Сколько плиток нужно?'),
    explain: T('Insgesamt {h} × {w} = {value} Plättchen.', 'There are {h} × {w} = {value} tiles altogether.', 'العدد الكلي للبلاطات هو {h} × {w} = {value}.', 'Всего {h} × {w} = {value} плиток.'),
    make(n) {
      const h = 2 + Math.floor(n / 12), w = h + 1 + n % 12, value = h * w;
      return numeric(value, { h, w, value }, [h + w, h * (w - 1), value + 1]);
    }
  },
  {
    id: 'interval', level: 'advanced', sourceIds: ['banana-transition-field', 'curriculum-math'],
    title: T('Messintervalle auf einen Anstieg prüfen', 'Use measurement intervals to check for an increase', 'استخدام مجالات القياس للتحقق من حدوث زيادة', 'Проверить по интервалам измерений, был ли рост'),
    intro: T('Ein Intervall enthält beide Endpunkte. Prüfe, ob bei jeder Wahl beider Werte ein Anstieg folgt, bei keiner Wahl oder nur bei manchen.', 'Both endpoints belong to each interval. Decide whether the later value is larger for every pair, for no pair, or only for some.', 'يشمل كل مجال طرفيه. هل القيمة اللاحقة أكبر في جميع أزواج القيم، أم في بعضها، أم لا في أي منها؟', 'Оба конца входят в интервал. Позднее значение может быть больше раннего во всех парах, ни в одной или только в некоторых.'),
    prompt: T('Früher {early}, später {late}. Was folgt für einen strikten Anstieg?', 'Earlier {early}, later {late}. What follows about a strict increase?', 'المجال السابق {early} واللاحق {late}. ماذا نستنتج عن الزيادة الصارمة؟', 'Сначала {early}, затем {late}. Что следует о строгом росте?'),
    explain: T('Vergleiche die Grenzen. {comparison}.', 'Compare the endpoints. {comparison}.', 'قارن الأطراف: {comparison}.', 'Сравни границы: {comparison}.'),
    make(n) {
      const a = n + 1, b = a + 2, offset = [[3,5],[-2,0],[1,3],[2,4],[0,2],[-3,-1]][n % 6];
      const c = a + offset[0], d = a + offset[1], ix = c > b ? 0 : d <= a ? 1 : 2;
      const comparison = ix === 0 ? c+' > '+b : ix === 1 ? d+' ≤ '+a : c+' ≤ '+b+', '+d+' > '+a;
      return { params: { early: '['+a+', '+b+']', late: '['+c+', '+d+']', comparison },
        answer: ix, choices: [T('Zwingend','Forced','حتمي','Обязателен'), T('Ausgeschlossen','Impossible','مستحيل','Исключён'), T('Möglich, aber offen','Possible, undecided','ممكن وغير محسوم','Возможен, но не гарантирован')] };
    }
  },
  {
    id: 'rotation', level: 'intermediate', sourceIds: ['1001-doors', 'curriculum-math'],
    title: T('Endposition nach Schritten im Kreis bestimmen', 'Find the final position after moving around a ring', 'تحديد الموضع النهائي بعد التحرك في حلقة', 'Найти конечную позицию после шагов по кругу'),
    intro: T('Zustände sind von 0 bis m − 1 nummeriert. Bei jedem Schritt vorwärts folgt auf den letzten Zustand wieder die 0.', 'States are numbered from 0 to m − 1. Each forward step after the last state returns to 0.', 'تُرقّم الحالات من 0 إلى m − 1. بعد آخر حالة تعود الخطوة التالية إلى 0.', 'Состояния пронумерованы от 0 до m − 1. Следующий шаг после последнего состояния возвращает в 0.'),
    prompt: T('Ring mit {m} Zuständen. Start {start}, dann {steps} Schritte vorwärts. Wo landest du?', 'A ring has {m} states. Start at {start} and move forward {steps} steps. Where do you land?', 'تضم الحلقة {m} حالات. ابدأ من {start} وتقدّم {steps} خطوة. ما الحالة الأخيرة؟', 'В кольце {m} состояний. Старт в {start}, затем {steps} шагов вперёд. В каком состоянии окажешься?'),
    explain: T('Der Rest von ({start} + {steps}) ÷ {m} ist {value}.', 'The remainder of ({start} + {steps}) divided by {m} is {value}.', 'باقي قسمة ({start} + {steps}) على {m} يساوي {value}.', 'Остаток от деления ({start} + {steps}) на {m} равен {value}.'),
    make(n) {
      const m = 5 + Math.floor(n / 12), start = n % m, steps = m + n % 12 + 1, value = (start + steps) % m;
      return numeric(value, { m, start, steps, value }, [1,2,3].map(d => (value+d)%m));
    }
  },
  {
    id: 'distance', level: 'intermediate', sourceIds: ['curriculum-math', 'network-candidate'],
    title: T('Unterschiede zwischen zwei Bitmustern zählen', 'Count differing bits in two bit patterns', 'عدّ البتّات المختلفة بين سلسلتين', 'Посчитать различающиеся биты в двух строках'),
    intro: T('Der Hamming-Abstand zählt Stellen, an denen sich zwei gleich lange Wörter unterscheiden. Vergleiche jede Spalte einzeln.', 'Hamming distance counts positions where two equal-length words differ. Compare one column at a time.', 'تعدّ مسافة هامينغ المواضع المختلفة بين سلسلتين متساويتي الطول. قارِن خانة بخانة.', 'Расстояние Хэмминга равно числу несовпадающих позиций двух строк одинаковой длины. Сравнивай по одному разряду.'),
    prompt: T('Wie viele Stellen unterscheiden sich in {left} und {right}?', 'How many positions differ between {left} and {right}?', 'في كم موضع تختلف {left} عن {right}؟', 'В скольких разрядах различаются {left} и {right}?'),
    explain: T('Die 1en in der Differenzmaske {mask} markieren genau {value} Stellen.', 'The 1s in the difference mask {mask} mark exactly {value} positions.', 'تشير الخانات ذات القيمة 1 في قناع الاختلاف {mask} إلى {value} مواضع.', 'Единицы в маске различий {mask} отмечают ровно {value} позиций.'),
    make(n) {
      const bits = x => x.toString(2).padStart(8,'0'), left = bits(n+16), mask = bits((n*73+18)%255+1), right = bits((n+16)^parseInt(mask,2));
      const value = [...mask].filter(c=>c==='1').length;
      return numeric(value, { left, right, mask, value }, [(value+1)%9,(value+3)%9,(value+6)%9]);
    }
  },
  {
    id: 'arrays', level: 'beginner', sourceIds: ['curriculum-js', 'curriculum-python'],
    title: T('Listeneinträge am Index ablesen', 'Look up a list item by its index', 'العثور على عنصر قائمة باستخدام فهرسه', 'Найти элемент списка по индексу'),
    intro: T('Python und JavaScript beginnen beim Index 0. Der Eintrag mit Index 1 steht deshalb an zweiter Stelle.', 'Python and JavaScript start indexing at 0, so index 1 selects the second item.', 'يبدأ ترقيم العناصر في بايثون وجافاسكربت من الصفر. لذا يشير الفهرس 1 إلى العنصر الثاني.', 'В Python и JavaScript индексы начинаются с нуля. Индекс 1 указывает на второй элемент.'),
    prompt: T('Die Liste ist {items}. Welchen Wert hat der Eintrag am Index {position}?', 'The list is {items}. Which value is stored at index {position}?', 'لدينا القائمة {items}. ما القيمة الموجودة عند الفهرس {position}؟', 'Дан список {items}. Какое значение находится по индексу {position}?'),
    explain: T('Vom Index 0 aus ist {value} der Eintrag an Position {ordinal} (von 1 gezählt).', 'Starting at index 0, value {value} is item number {ordinal} when counting from 1.', 'بدءًا من الفهرس 0، نجد القيمة {value} في الموضع رقم {ordinal} عند العدّ من 1.', 'При индексации с нуля значение {value} стоит на месте {ordinal}, если считать с единицы.'),
    make(n) {
      const values = [1,6,3,9].map(v=>n*3+v), position = n%4;
      return numeric(values[position], { items:'['+values.join(', ')+']', position, ordinal:position+1, value:values[position] }, values);
    }
  },
  {
    id: 'time', level: 'beginner', sourceIds: ['curriculum-math', 'temporal-clock'],
    title: T('Fahrzeit aus Strecke und Geschwindigkeit berechnen', 'Calculate travel time from distance and speed', 'حساب زمن الرحلة من المسافة والسرعة', 'Вычислить время пути по расстоянию и скорости'),
    intro: T('Bei konstanter Geschwindigkeit gilt Zeit = Strecke ÷ Geschwindigkeit. Meter geteilt durch Meter pro Sekunde ergeben Sekunden.', 'At constant speed, time equals distance divided by speed. Metres divided by metres per second give seconds.', 'عند ثبات السرعة، يساوي الزمن المسافة مقسومة على السرعة. قسمة الأمتار على أمتار لكل ثانية تعطي ثواني.', 'При постоянной скорости время равно расстоянию, делённому на скорость. Метры, делённые на метры в секунду, дают секунды.'),
    prompt: T('Ein Wagen fährt {distance} m gleichmäßig mit {speed} m/s. Wie viele Sekunden dauert das?', 'A cart travels {distance} m at a constant {speed} m/s. How many seconds does it take?', 'تقطع عربة {distance} مترًا بسرعة ثابتة قدرها {speed} م/ث. كم ثانية تستغرق؟', 'Тележка проходит {distance} м с постоянной скоростью {speed} м/с. Сколько секунд это занимает?'),
    explain: T('{distance} ÷ {speed} = {value} Sekunden.', '{distance} ÷ {speed} = {value} seconds.', '{distance} ÷ {speed} = {value} ثانية.', '{distance} ÷ {speed} = {value} с.'),
    make(n) {
      const speed = 2+n%12, value = 3+Math.floor(n/12), distance = speed*value;
      return numeric(value, { speed, value, distance }, [value+1,2*value,value-1]);
    }
  },
  {
    id: 'sets', level: 'intermediate', sourceIds: ['curriculum-math', 'bounded-knowledge-reuse-inventory'],
    title: T('Mitglieder zweier Gruppen ohne Doppelzählung zählen', 'Count members of two groups without counting anyone twice', 'عدّ أفراد مجموعتين من دون تكرار', 'Посчитать участников двух групп без повторов'),
    intro: T('Wenn zwei Gruppen Mitglieder teilen, zählt die Summe ihrer Größen diese Mitglieder doppelt. Ziehe die Größe der Schnittmenge einmal ab.', 'When two groups overlap, their size sum counts shared members twice. Subtract the size of the intersection once.', 'عند جمع حجمي مجموعتين تُحسب العناصر المشتركة مرتين. اطرح حجم التقاطع مرة واحدة.', 'При сложении размеров двух групп общие участники учитываются дважды. Один раз вычти размер пересечения.'),
    prompt: T('Im Leseklub sind {a} Personen, im Schachklub {b}. Genau {overlap} sind in beiden. Wie viele verschiedene Personen sind in mindestens einem Klub?', 'There are {a} readers and {b} chess players. Exactly {overlap} belong to both clubs. How many people belong to at least one?', 'في نادي القراءة {a} شخصًا وفي نادي الشطرنج {b}. يشترك {overlap} أشخاص في الناديين. كم شخصًا يشترك في نادٍ واحد على الأقل؟', 'В книжном клубе {a} человек, в шахматном {b}. Ровно {overlap} состоят в обоих. Сколько разных людей состоит хотя бы в одном клубе?'),
    explain: T('{a} + {b} − {overlap} = {value} Personen.', '{a} + {b} − {overlap} = {value} people.', 'عدد الأشخاص هو {a} + {b} − {overlap} = {value}.', '{a} + {b} − {overlap} = {value} человек.'),
    make(n) {
      const a=12+Math.floor(n/12), b=20+n%12, overlap=1+n%6, value=a+b-overlap;
      return numeric(value, {a,b,overlap,value}, [a+b,value-overlap,overlap]);
    }
  },
  {
    id: 'paths', level: 'intermediate', sourceIds: ['three-actor-fork', 'curriculum-math'],
    title: T('Die schnellste Fahrzeit für zwei Wege berechnen', 'Find the fastest travel time across two routes', 'حساب أقصر زمن للرحلة بين مسارين', 'Найти наименьшее время поездки по двум маршрутам'),
    intro: T('Die Zeit eines Weges ist die Summe seiner Teilstreckenzeiten. Berechne beide Summen, bevor du den schnelleren Weg wählst.', 'A route takes the sum of its leg times. Calculate both totals before choosing the faster route.', 'زمن المسار يساوي مجموع أزمنة مراحله. احسب المجموعين ثم اختر الزمن الأقصر.', 'Время маршрута равно сумме времён его участков. Вычисли обе суммы и выбери меньшее время.'),
    prompt: T('Weg A dauert {a} + {b} Minuten, Weg B dauert {c} + {d}. Wie viele Minuten braucht die schnellste Fahrt?', 'Route A takes {a} + {b} minutes and route B takes {c} + {d}. How many minutes does the fastest trip take?', 'يستغرق المسار A مدة {a} + {b} دقيقة والمسار B مدة {c} + {d}. كم دقيقة يستغرق المسار الأسرع؟', 'Маршрут A занимает {a} + {b} минут, маршрут B — {c} + {d}. Сколько минут занимает самый быстрый путь?'),
    explain: T('Die beiden Summen sind {u} und {v} Minuten. Das Minimum ist {value}.', 'The two totals are {u} and {v} minutes. The minimum is {value}.', 'المجموعان هما {u} و{v} دقيقة. أصغر قيمة هي {value}.', 'Суммы равны {u} и {v} минутам. Минимум равен {value}.'),
    make(n) {
      const a=3+Math.floor(n/12), b=2+n%12, c=2+n%5, d=3+(n*7)%13, u=a+b, v=c+d, value=Math.min(u,v);
      return numeric(value,{a,b,c,d,u,v,value},[Math.max(u,v),u+v,value-1,value+1]);
    }
  },
  {
    id: 'bytes', level: 'intermediate', sourceIds: ['pixel-region-change-observer', 'curriculum-machine'],
    title: T('Speicherbedarf eines Pixelbildes berechnen', 'Calculate the memory needed for a pixel image', 'حساب الذاكرة اللازمة لصورة مكوّنة من بكسلات', 'Вычислить объём памяти для растрового изображения'),
    intro: T('Jedes Pixel eines RGB8-Bilds braucht drei Bytes. Ein RGBA8-Bild reserviert ein viertes Byte für die Deckkraft. Hier zählen nur unkomprimierte Pixeldaten ohne Zusatzbytes.', 'An RGB8 pixel takes three bytes. RGBA8 adds one byte for opacity. Count only uncompressed pixel data with no overhead or padding.', 'يحتاج كل بكسل RGB8 إلى ثلاثة بايتات. يضيف RGBA8 بايتًا للعتامة. نعدّ فقط بيانات البكسلات غير المضغوطة من دون حشو أو بيانات إضافية.', 'Пиксель RGB8 занимает три байта. В RGBA8 добавляется байт непрозрачности. Считаем только несжатые пиксельные данные без заголовков и выравнивания.'),
    prompt: T('Ein dicht gepacktes Bild im Format {format} misst {w} × {h} Pixel. Wie viele Bytes belegen die Pixel?', 'A tightly packed {format} image is {w} × {h} pixels. How many bytes do its pixels occupy?', 'صورة متراصة بتنسيق {format} أبعادها {w} × {h} بكسل. كم بايتًا تشغل البكسلات؟', 'Изображение {format} размером {w} × {h} пикселей хранится без пропусков. Сколько байтов занимают пиксели?'),
    explain: T('{w} × {h} Pixel × {channels} Bytes pro Pixel = {value} Bytes.', '{w} × {h} pixels × {channels} bytes per pixel = {value} bytes.', '{w} × {h} بكسل × {channels} بايتات لكل بكسل = {value} بايت.', '{w} × {h} пикселей × {channels} байт на пиксель = {value} байт.'),
    make(n) {
      const w=5+n%12,h=8+Math.floor(n/12),channels=n%2===0?3:4,value=w*h*channels;
      return numeric(value,{w,h,channels,format:channels===3?'RGB8':'RGBA8',value},[w*h,(channels-1)*w*h,(channels+1)*w*h]);
    }
  },
  {
    id: 'query', level: 'advanced', sourceIds: ['1001-doors', 'curriculum-math'],
    title: T('Wie viele Ja/Nein-Fragen reichen aus?', 'How many yes-or-no questions are enough?', 'كم سؤالًا بإجابة نعم أو لا يكفي؟', 'Сколько вопросов с ответом «да» или «нет» достаточно?'),
    intro: T('Ein System verbirgt genau eine Möglichkeit. Du darfst jede beliebige Teilmenge in einer ehrlichen Ja/Nein-Frage testen. Mit k Antworten gibt es höchstens 2ᵏ verschiedene Antwortfolgen.', 'Exactly one possibility is hidden. You may ask a truthful yes/no question about any subset. With k answers there are at most 2ᵏ answer sequences.', 'يوجد احتمال خفي واحد بالضبط. يمكنك السؤال بصدق بنعم أو لا عن أي مجموعة جزئية. تعطي k إجابات على الأكثر 2ᵏ سلاسل مختلفة.', 'Скрыт ровно один вариант. Можно задавать вопрос о принадлежности любому подмножеству с правдивым ответом да или нет. После k ответов возможны не более 2ᵏ цепочек.'),
    prompt: T('Bei {count} Möglichkeiten, wie viele Ja/Nein-Fragen genügen im schlimmsten Fall mindestens?', 'With {count} possibilities, what is the smallest worst-case number of yes/no questions?', 'إذا كان عدد الاحتمالات {count}، فما أقل عدد من أسئلة نعم أو لا يكفي حتى في أسوأ حالة؟', 'При {count} вариантах каково минимальное число вопросов с ответом да или нет в худшем случае?'),
    explain: T('{lower} < {count} ≤ {upper}. Es reichen {value} Antworten durch möglichst gleich große Teilungen. Eine weniger bietet zu wenige Antwortfolgen.', '{lower} < {count} ≤ {upper}. Balanced splits need {value} answers. One fewer gives too few answer sequences.', '{lower} < {count} ≤ {upper}. يكفي {value} من الإجابات بتقسيم الاحتمالات بالتساوي قدر الإمكان. بإجابة أقل لا تكفي سلاسل الإجابات.', '{lower} < {count} ≤ {upper}. При равномерном делении достаточно {value} ответов. На один меньше — и цепочек ответов не хватит.'),
    make(n) {
      const count=3+n, value=Math.ceil(Math.log2(count));
      return numeric(value,{count,value,lower:2**(value-1),upper:2**value},[value-1,value+1,value+2]);
    }
  },
  {
    id: 'joker', level: 'expert', sourceIds: ['curriculum-math'],
    title: T('Gültige Schalterstellungen durch Fallunterscheidung zählen', 'Count valid switch settings by splitting into cases', 'عدّ أوضاع المفاتيح الصحيحة بتقسيم المسألة إلى حالات', 'Подсчитать допустимые комбинации переключателей разбором случаев'),
    intro: T('Für jedes Paar (i,j) gilt eine Klausel Aᵢ ∨ Bⱼ ∨ T. Die Schalter sind boolesch. Zerlege nach T. Ist T aus, müssen alle A oder alle B eingeschaltet sein. Zähle ihre Überschneidung nur einmal.', 'For every pair (i,j) impose Aᵢ ∨ Bⱼ ∨ T. All switches are Boolean. Split on T. When T is off, all A or all B must be on. Count the overlap only once.', 'لكل زوج (i,j) نطلب تحقق Aᵢ ∨ Bⱼ ∨ T. كل المتغيرات ثنائية. افصل حالتي T. إذا كانت T تساوي صفرًا فيجب أن تكون كل A أو كل B مفعّلة. احسب التقاطع مرة واحدة.', 'Для каждой пары (i,j) задано условие Aᵢ ∨ Bⱼ ∨ T. Все переключатели двоичные. Разбери два случая T. При T=0 все A или все B должны быть включены. Пересечение посчитай один раз.'),
    prompt: T('Die Formel umfasst {m} A-Schalter, {n} B-Schalter und T. Wie viele vollständige Belegungen erfüllen alle Klauseln?', 'The formula uses {m} A switches, {n} B switches and T. How many complete assignments satisfy every clause?', 'تضم الصيغة {m} متغيرات من المجموعة A و{n} من B إضافةً إلى T. كم تعيينًا كاملًا يحقق جميع الشروط؟', 'В формуле {m} переключателей A, {n} переключателей B и T. Сколько полных наборов значений удовлетворяют всем условиям?'),
    explain: T('Für T=1 gibt es {open} Möglichkeiten. Für T=0 bleiben {aa} + {bb} − 1. Zusammen sind das {value}.', 'T=1 allows {open} assignments. T=0 allows {aa} + {bb} − 1. Their sum is {value}.', 'عندما T=1 يوجد {open} تعيينًا. وعندما T=0 يوجد {aa} + {bb} − 1. المجموع {value}.', 'При T=1 возможны {open} наборов. При T=0 остаются {aa} + {bb} − 1. Всего {value}.'),
    make(index) {
      const m=1+Math.floor(index/12), n=m+index%12, open=2**(m+n), aa=2**m, bb=2**n, value=open+aa+bb-1;
      return numeric(value,{m,n,open,aa,bb,value},[open,open+aa+bb,aa+bb-1]);
    }
  }
];

function numeric(answer, params, distractors) {
  const values = [...new Set([answer,...distractors])].slice(0,4);
  while (values.length < 4) {
    let alternative = answer + 2;
    while (values.includes(alternative)) alternative++;
    values.push(alternative);
  }
  return { params, choices: values.map(scalar), answer: 0 };
}

export const lessons = specs.map(({make, prompt, explain, ...lesson}, family) => {
  const questions = Array.from({length:96}, (_,i) => {
    const {params, choices, answer} = make(i);
    const shift = (family*3 + i + Math.floor(i/4)) % choices.length;
    return {
      id:lesson.id+'-'+String(i+1).padStart(3,'0'), params,
      prompt:fill(prompt,params), explanation:fill(explain,params),
      choices:[...choices.slice(shift), ...choices.slice(0,shift)],
      correct:(answer-shift+choices.length)%choices.length
    };
  });
  return {...lesson, topic:lesson.id, questions};
});
