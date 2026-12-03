import { createHash } from "node:crypto";

// Each variant keeps the operation, permitted answers and numerical range fixed.
// The issuer recomputes the rubric. Only id and prompt leave with a challenge.
function item(id, expected, de, en, ar, ru) {
  return { id, expected: String(expected), prompt: { de, en, ar, ru } };
}

export function examItems(stageId, nonce) {
  const seed = createHash("sha256").update(nonce, "ascii").digest();
  const a = 3 + seed[0] % 7;
  const b = 1 + seed[1] % 3;
  const c = 1 + seed[2] % 3;
  const n = 2 * a + 1;
  const container = "box-" + a;
  const tag = "r-" + (100 + seed[3]);
  const file = "lab " + a + "/" + tag + ".txt";
  switch (stageId) {
    case "stage-01":
      return [
        item("count", a + b, `Auf A liegen ${a} Steine, auf B ${b}. Wie viele Steine sind es zusammen?`,
          `A holds ${a} stones and B holds ${b}. How many stones altogether?`, `في A عدد ${a} من الأحجار وفي B عدد ${b}. كم حجرًا في المجموع؟`,
          `На A лежит ${a} камней, на B ещё ${b}. Сколько камней всего?`),
        item("output", container, `Was gibt printf 'box-%s' ${a} genau aus?`, `What exactly does printf 'box-%s' ${a} print?`,
          `ما النص الذي يطبعه الأمر printf 'box-%s' ${a} بالضبط؟`, `Что именно напечатает printf 'box-%s' ${a}?`),
      ];
    case "stage-02":
      return [
        item("balance", `${a-b}/${c+b}`, `A=${a}, B=${c}. Verschiebe ${b} von A nach B. Gib die neuen Bestände als A/B an.`,
          `A=${a}, B=${c}. Move ${b} from A to B. Give the new counts as A/B.`, `لدينا A=${a} وB=${c}. انقل ${b} من A إلى B. اكتب العددين الجديدين بصيغة A/B.`,
          `A=${a}, B=${c}. Переложи ${b} из A в B. Запиши новые количества как A/B.`),
        item("total", a+c, "Wie groß ist jetzt der Gesamtbestand?", "What is the new combined total?", "ما العدد الإجمالي الآن؟", "Какова теперь общая сумма?"),
      ];
    case "stage-03":
      return [
        item("division", `${a}/1`, `Verteile ${n} ganze Steine gleichmäßig auf zwei Beutel. Schreibe Anzahl je Beutel/Rest.`,
          `Divide ${n} whole stones between two bags equally. Write stones per bag/remainder.`, `وزّع ${n} حجرًا صحيحًا بالتساوي على كيسين. اكتب عدد الأحجار في كل كيس/الباقي.`,
          `Разложи ${n} целых камней поровну в два мешка. Запиши количество в одном мешке/остаток.`),
        item("millilitres", n * 500, `Teile dagegen ${n} Liter Wasser exakt in zwei Hälften. Wie viele Milliliter hat eine Hälfte?`,
          `Now halve ${n} litres of water exactly. How many millilitres are in one half?`, `اقسم ${n} لترًا من الماء إلى نصفين متساويين. كم ملليلترًا في النصف؟`,
          `Раздели ${n} л воды ровно пополам. Сколько миллилитров в половине?`),
      ];
    case "stage-04": {
      const depth = b + 1;
      const layerThickness = c + 1;
      const thickness = (2 ** depth) * layerThickness;
      return [
        item("layers", `${2 ** depth}/${layerThickness}`, `Anfangsdicke ${thickness} mm. Teile jede Schicht parallel zur Fläche in jedem Schritt in zwei gleich dicke Teile. Nach ${depth} Schritten: Anzahl/Dicke je Schicht in mm?`,
          `Start at ${thickness} mm. At each step split every layer parallel to its face into two equal layers. After ${depth} steps give count/thickness per layer in mm.`,
          `السماكة أولًا ${thickness} مم. في كل خطوة اقسم كل طبقة موازيًا لسطحها إلى طبقتين متساويتين. بعد ${depth} خطوات اكتب العدد/سماكة الطبقة بالمليمتر.`,
          `Начальная толщина ${thickness} мм. На каждом шаге раздели каждый слой параллельно поверхности на два равных слоя. После ${depth} шагов запиши число слоёв/толщину слоя в мм.`),
        item("volume", thickness * a, `Fläche je Schicht ${a} mm². Wie groß ist das Gesamtvolumen ohne Materialverlust in mm³?`,
          `Each face has area ${a} mm². Give the total volume in mm³ with no material loss.`, `مساحة سطح كل طبقة ${a} مم². ما الحجم الكلي بالمليمتر المكعب دون فقد للمادة؟`,
          `Площадь слоя ${a} мм². Каков общий объём в мм³ без потерь материала?`),
      ];
    }
    case "stage-05": {
      const command = `p='${file}'; printf '%s' '${container}' > "$p"; cat "$p"`;
      return [
        item("path", file, `Der Ordner existiert. Welchen relativen Dateipfad verwendet dieses Skript (ohne Anführungszeichen)? ${command}`,
          `The directory exists. Which relative file path does this script use (omit quotes)? ${command}`, `المجلد موجود. ما مسار الملف النسبي الذي يستعمله النص (دون علامتي الاقتباس)؟ ${command}`,
          `Каталог существует. Какой относительный путь к файлу использует скрипт (без кавычек)? ${command}`),
        item("readback", container, "Welchen Inhalt liest cat zurück?", "Which content does cat read back?", "ما المحتوى الذي يقرؤه cat؟", "Какое содержимое прочитает cat?"),
      ];
    }
    case "stage-06":
      return [
        item("interval", `${a+b-c}/${a+b+c}`, `Sensor ${tag} meldet ${a+b} °C ± ${c} °C. Gib Untergrenze/Obergrenze in °C an.`,
          `Sensor ${tag} reports ${a+b} °C ± ${c} °C. Give lower/upper limit in °C.`, `سجّل المستشعر ${tag} حرارة ${a+b} °C ± ${c} °C. اكتب الحد الأدنى/الحد الأعلى بالدرجة المئوية.`,
          `Датчик ${tag} показал ${a+b} °C ± ${c} °C. Запиши нижнюю/верхнюю границу в °C.`),
        item("unit", "NO", `Ein zweiter Eintrag lautet ${n} s. Kann dieser Wert unmittelbar als zweite Temperatur in den Mittelwert eingehen? YES/NO.`,
          `A second entry reads ${n} s. Can it directly serve as a second temperature in the mean? YES/NO.`, `القيمة الثانية هي ${n} s. هل يمكن إدخالها مباشرة في المتوسط كدرجة حرارة ثانية؟ YES/NO.`,
          `Вторая запись равна ${n} с. Можно ли использовать её напрямую как вторую температуру при усреднении? YES/NO.`),
      ];
    case "stage-07": {
      const firstReading = a + seed[6] % 2;
      const observations = [firstReading, a+1, a+2].join(", ");
      return [
        item("condition", firstReading > a ? "YES" : "NO", `Die vollständige Messreihe lautet [${observations}]. Ist jeder Wert größer als ${a}? YES/NO/UNKNOWN.`,
          `The complete sample is [${observations}]. Is every reading greater than ${a}? YES/NO/UNKNOWN.`, `هذه هي القياسات كاملة: [${observations}]. هل كل قيمة أكبر من ${a}؟ YES/NO/UNKNOWN.`,
          `Полный ряд измерений: [${observations}]. Все ли значения больше ${a}? YES/NO/UNKNOWN.`),
        item("missing", "UNKNOWN", `Für die neue Probe ${tag} fehlt der Wert. Ist sie größer als ${a}? YES/NO/UNKNOWN.`,
          `The value for new sample ${tag} is missing. Does it exceed ${a}? YES/NO/UNKNOWN.`, `قيمة العينة الجديدة ${tag} مفقودة. هل هي أكبر من ${a}؟ YES/NO/UNKNOWN.`,
          `Значение нового образца ${tag} отсутствует. Больше ли оно ${a}? YES/NO/UNKNOWN.`),
      ];
    }
    case "stage-08":
      return [
        item("pipe", a, `printf '%s x' ${a} | cut -d ' ' -f1: Welches Feld gibt die Pipeline aus?`,
          `What field does this pipeline output? printf '%s x' ${a} | cut -d ' ' -f1`, `ما الحقل الناتج عن خط الأنابيب؟ printf '%s x' ${a} | cut -d ' ' -f1`,
          `Какое поле выведет конвейер? printf '%s x' ${a} | cut -d ' ' -f1`),
        item("exit", `0/${a}`, `Eine Bash-Pipeline liefert die beiden Einzelstatus ${a},0. Gib den Pipelinestatus ohne/mit pipefail an.`,
          `A Bash pipeline's two commands exit with ${a},0. Give the pipeline status without/with pipefail.`,
          `رمزا خروج أمري خط أنابيب Bash هما ${a},0. اكتب حالة الخط دون pipefail/معه.`, `Коды завершения двух команд конвейера Bash равны ${a},0. Запиши код конвейера без pipefail/с ним.`),
      ];
    case "stage-09":
      return [
        item("copies", `${a+b}/1`, `Eine Aufnahme wird einschließlich Original an ${a} Orten gespeichert, danach kommen ${b} identische Kopien hinzu. Gib Dateien/unabhängige Aufnahmen an.`,
          `One recording occupies ${a} locations including the original. Add ${b} identical copies. Give files/independent recordings.`,
          `تسجيل واحد محفوظ في ${a} مواضع تشمل الأصل. أضف ${b} نسخ مطابقة. اكتب عدد الملفات/عدد التسجيلات المستقلة.`,
          `Одна запись хранится в ${a} местах вместе с оригиналом. Добавлено ещё ${b} одинаковых копий. Запиши число файлов/независимых записей.`),
        item("provenance", "UNKNOWN", `Datei ${tag} hat denselben SHA-256-Digest. Lässt sich allein daraus ihr ursprünglicher Aufnahmeort bestimmen? Antworte mit dem Ort oder UNKNOWN.`,
          `File ${tag} has the same SHA-256 digest. Give its original recording location if the hash determines it, else UNKNOWN.`,
          `للملف ${tag} نفس تجزئة SHA-256. اكتب مكان التسجيل الأصلي إن أمكن تحديده من التجزئة وحدها، وإلا فاكتب UNKNOWN.`,
          `У файла ${tag} тот же SHA-256. Назови место исходной записи, если оно следует из хеша, иначе UNKNOWN.`),
      ];
    case "stage-10": {
      const key = "K" + a;
      return [
        item("accepted", seed[4]%2 ? "NO" : "YES", `Zugelassener Schlüssel: ${key}. Paket ${tag} trägt eine gültige Signatur von K${a + seed[4]%2}. Sind Signatur und Ausstellerzulassung erfüllt? YES/NO.`,
          `Authorized key: ${key}. Packet ${tag} has a valid signature from K${a + seed[4]%2}. Are both signature and issuer authorization satisfied? YES/NO.`,
          `المفتاح المعتمد ${key}. للحزمة ${tag} توقيع صالح من K${a + seed[4]%2}. هل تحقق شرطان: صحة التوقيع واعتماد المصدر؟ YES/NO.`,
          `Допущен ключ ${key}. У пакета ${tag} действительная подпись K${a + seed[4]%2}. Выполнены ли оба условия: подпись и полномочия? YES/NO.`),
        item("changed", "NO", "Ein Byte im signierten Inhalt wird geändert. Passt die ursprüngliche Signatur noch? YES/NO.",
          "One signed byte changes. Does the original signature still validate? YES/NO.", "تغيّر بايت واحد من المحتوى الموقّع. هل يبقى التوقيع الأصلي صالحًا؟ YES/NO.", "Один подписанный байт изменён. Пройдёт ли проверку прежняя подпись? YES/NO."),
      ];
    }
    case "stage-11":
      return [
        item("dependent", `D${a}`, `D${a} verwendet Quelle ${tag}, E${b} nur Quelle x. ${tag} wird korrigiert. Welcher Schluss muss erneut geprüft werden? Gib seine ID an.`,
          `D${a} uses source ${tag}; E${b} uses only source x. Source ${tag} is corrected. Give the ID of the conclusion requiring review.`,
          `يستخدم D${a} المصدر ${tag} ويستخدم E${b} المصدر x وحده. صُحّح ${tag}. اكتب معرّف الاستنتاج الواجب فحصه مجددًا.`,
          `D${a} использует источник ${tag}, E${b} только x. Источник ${tag} исправлен. Укажи ID вывода, который надо перепроверить.`),
        item("restore", `${a}/${b}`, `Sicherung A/B=${a}/${b}. Nach einer Änderung steht A/B=${b}/${a+c}. Welche Werte liefert die vollständige Rückkehr zur Sicherung?`,
          `Snapshot A/B=${a}/${b}. An edit leaves A/B=${b}/${a+c}. Give A/B after a full restore of that snapshot.`,
          `النسخة المحفوظة A/B=${a}/${b}. بعد تعديل أصبحت A/B=${b}/${a+c}. اكتب A/B بعد استعادة النسخة المحفوظة بالكامل.`,
          `Снимок A/B=${a}/${b}. После изменения A/B=${b}/${a+c}. Запиши A/B после полного восстановления снимка.`),
      ];
    case "stage-12": {
      const limit = a + b;
      const budget = seed[7] % 2 ? a : n + b;
      return [
        item("newCase", limit, `Der Knoten zählt jeden Ereignisschlüssel einmal. Start ${a}, dann ${b} neue Schlüssel. Welcher Zähler wird gespeichert?`,
          `The node counts each event key once. Start at ${a}, then receive ${b} new keys. What count is saved?`,
          `تعدّ العقدة كل معرّف حدث مرة واحدة. العداد ${a} ثم تصل ${b} معرّفات جديدة. ما القيمة المحفوظة؟`, `Узел учитывает каждый ключ события один раз. Счётчик ${a}, затем пришло ${b} новых ключей. Что сохранится?`),
        item("restart", limit, "Neustart lädt Zähler und Schlüsselmenge. Ein eben gezählter Schlüssel trifft erneut ein. Welcher Stand ergibt sich?",
          "Restart restores both counter and key set. A counted key arrives again. What is the resulting count?", "تستعيد العقدة العداد ومجموعة المعرّفات بعد إعادة التشغيل. يصل معرّف محسوب مرة أخرى. ما القيمة؟", "После перезапуска восстановлены счётчик и множество ключей. Пришёл уже учтённый ключ. Укажи счётчик."),
        item("rollback", a, `Eine atomare Rücknahme stellt Zähler und Schlüsselmenge von vor den ${b} neuen Schlüsseln wieder her. Wie groß ist der Zähler?`,
          `An atomic rollback restores the counter and key set from before the ${b} new keys. What is the count?`,
          `يستعيد التراجع الذري العداد والمعرّفات كما كانت قبل وصول ${b} معرّفات جديدة. ما العداد؟`, `Атомарный откат восстановил счётчик и множество ключей до поступления ${b} новых ключей. Укажи счётчик.`),
        item("budget", budget >= n ? "RUN" : "STOP", `Budget ${budget}, ein linearer Prüflauf benötigt ${n} Vergleiche. Darf der gesamte Lauf innerhalb des Budgets beginnen? RUN/STOP.`,
          `Budget ${budget}; a linear check needs ${n} comparisons. Can the complete check run within budget? RUN/STOP.`,
          `الميزانية ${budget} مقارنات ويحتاج الفحص الخطي إلى ${n}. هل تكفي الميزانية للفحص الكامل؟ RUN/STOP.`,
          `Бюджет ${budget}, линейная проверка требует ${n} сравнений. Укладывается ли вся проверка в бюджет? RUN/STOP.`),
      ];
    }
    default: throw new Error("Unbekannte Prüfungsstufe.");
  }
}

export function acceptedAnswers(items, answers) {
  if (!answers || typeof answers !== "object" || Array.isArray(answers) ||
      Object.keys(answers).length !== items.length) return false;
  return items.every(({ id, expected }) => {
    const raw = answers[id];
    if (typeof raw !== "string" || raw.length > 256) return false;
    const value = raw.trim()
      .replace(/[٠-٩]/gu, digit => String(digit.charCodeAt(0) - 0x660))
      .replace(/[۰-۹]/gu, digit => String(digit.charCodeAt(0) - 0x6f0));
    return value === expected;
  });
}
