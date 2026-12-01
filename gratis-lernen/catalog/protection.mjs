// Learning cards are keyed separately from legacy IDs. Multiple old IDs may
// point at one card, so their alias count never inflates the exercise count.
const T = (de,en,ar,ru) => ({de,en,ar,ru});
const cards = {
  permission: [
    T('Eine Prüfgrenze vereinbaren','Agree on the scope of a review','الاتفاق على نطاق المراجعة','Согласуем границы проверки'),
    T('Ein Schulteam möchte eine App prüfen. Der Auftrag benennt die Testkopie, die erlaubten Schritte und die zuständige Kontaktperson.', 'A school team wants to review an app. Its brief names the test copy, permitted steps and contact person.', 'يريد فريق مدرسي مراجعة تطبيق. يحدّد التكليف نسخة الاختبار والخطوات المسموح بها ومسؤول التواصل.', 'Школьная группа проверяет приложение. В задании указаны тестовая копия, допустимые действия и контактное лицо.'),
    T('Die Gruppe möchte zusätzlich einen anderen Dienst untersuchen. Was braucht sie zuerst?', 'The team also wants to examine another service. What does it need first?', 'يريد الفريق فحص خدمة أخرى أيضًا. ماذا يحتاج أولًا؟', 'Команда хочет проверить ещё один сервис. Что нужно сделать первым?'),
    T('Eine ausdrückliche Freigabe für diesen Dienst','Explicit permission for that service','إذن صريح لهذه الخدمة','Получить явное разрешение на этот сервис'),
    T('Den gleichen Kursnamen','The same course title','اسم المقرر نفسه','То же название курса'),
    T('Ein zweites Browserfenster','A second browser window','نافذة متصفح ثانية','Ещё одно окно браузера'),
    T('Ein Auftrag gilt für die vereinbarten Systeme und Handlungen. Ein neues Ziel braucht eine eigene Vereinbarung.', 'A brief covers the systems and actions agreed on. A new target requires a separate agreement.', 'يغطي التكليف الأنظمة والإجراءات المتفق عليها. يحتاج الهدف الجديد إلى اتفاق خاص به.', 'Разрешение распространяется на согласованные системы и действия. Для нового сервиса требуется отдельная договорённость.')
  ],
  encoding: [
    T('Darstellung und Vertraulichkeit','Representation and confidentiality','تمثيل البيانات وسرّيتها','Представление и конфиденциальность'),
    T('Hex und Base64 stellen Bytes nach öffentlichen Regeln als Text dar. Zum Zurücklesen genügt die jeweilige Regel.', 'Hex and Base64 represent bytes as text using public rules. The same rules suffice to recover the bytes.', 'يحوّل الترميز الست عشري وBase64 البايتات إلى نص باستخدام قواعد علنية. تكفي القواعد نفسها لاسترجاع البايتات.', 'Hex и Base64 записывают байты текстом по открытым правилам. Этих правил достаточно для обратного преобразования.'),
    T('Eine private Notiz liegt als Base64 vor. Was folgt daraus?', 'A private note is stored as Base64. What follows?', 'حُفظت ملاحظة خاصة بصيغة Base64. ماذا نستنتج؟', 'Личная заметка записана в Base64. Что из этого следует?'),
    T('Personen mit der Datei können den Inhalt zurücklesen','Anyone with the file can decode it','يمكن لمن يملك الملف استعادة محتواه','Получивший файл может его декодировать'),
    T('Ein Geheimschlüssel ist nötig','A secret key is required','يلزم مفتاح سري','Нужен секретный ключ'),
    T('Die Herkunft ist beglaubigt','Its origin is authenticated','تم توثيق مصدرها','Её происхождение подтверждено'),
    T('Die Kodierung liefert eine Darstellung. Zugangsschutz oder Verschlüsselung ist eine eigene Entscheidung.', 'Encoding gives a representation. Access control or encryption requires a separate mechanism.', 'يغيّر الترميز التمثيل. تتطلب حماية الوصول أو التشفير آلية مستقلة.', 'Кодирование задаёт представление. Для разграничения доступа или шифрования нужен отдельный механизм.')
  ],
  ownership: [
    T('Zugriff auf eigene Daten begrenzen','Limit access to owned records','حصر الوصول في السجلات المسموح بها','Ограничиваем доступ к записям'),
    T('Ein Profil gehört zu genau einem Konto. Der Server kennt nach der Anmeldung das Konto und prüft vor jedem Lesen dessen Rechte am gefragten Profil.', 'A profile belongs to one account. After sign-in, the server knows the account and checks permission on the requested profile before each read.', 'ينتمي الملف الشخصي إلى حساب واحد. بعد تسجيل الدخول يعرف الخادم الحساب ويفحص صلاحياته على السجل قبل كل قراءة.', 'Профиль принадлежит одному аккаунту. После входа сервер знает аккаунт и при каждом чтении проверяет доступ к запрошенному профилю.'),
    T('Welche Prüfung schützt den Datensatz?', 'Which check protects the record?', 'ما الفحص الذي يحمي السجل؟', 'Какая проверка защищает запись?'),
    T('Berechtigung für dieses Konto und dieses Objekt prüfen','Check permission for this account and this object','فحص الصلاحية لهذا الحساب وهذا السجل','Проверить право аккаунта на конкретный объект'),
    T('Den Menüpunkt ausblenden','Hide the menu item','إخفاء عنصر القائمة','Скрыть пункт меню'),
    T('Die Objektkennung verlängern','Make the object ID longer','إطالة معرّف السجل','Удлинить идентификатор'),
    T('Die Entscheidung muss dort fallen, wo Daten herausgegeben werden. Ein sichtbarer Schlüssel ist noch keine Freigabe.', 'Make the decision where the data is released. Knowing an identifier alone does not grant access.', 'يجب اتخاذ القرار عند تسليم البيانات. معرفة المعرّف وحدها لا تمنح أي صلاحية.', 'Решение принимается в месте выдачи данных. Знание идентификатора само по себе не даёт прав.')
  ],
  secrets: [
    T('Geheimnisse getrennt speichern','Store secrets separately','تخزين الأسرار في مكان مخصص','Храним секреты отдельно'),
    T('Eine öffentliche Browser-App liefert ihren JavaScript-Code an jedes Gerät aus. Inhalte einer heruntergeladenen Datei können gelesen werden.', 'A public browser app delivers its JavaScript to each device. A downloaded file can be read by its recipient.', 'يرسل تطبيق الويب العام شيفرته إلى كل جهاز. يستطيع المستلم قراءة ما في الملف الذي نزّله.', 'Код публичного веб-приложения передаётся каждому устройству. Содержимое загруженного файла можно прочитать.'),
    T('Wo gehört ein dauerhafter geheimer Dienstschlüssel hin?', 'Where should a permanent secret service key be kept?', 'أين يجب حفظ مفتاح خدمة سري دائم؟', 'Где хранить постоянный секретный ключ сервиса?'),
    T('In eine zugriffsgeschützte serverseitige Geheimnisverwaltung','In protected server-side secret storage','في مخزن أسرار محمي على الخادم','В защищённом серверном хранилище секретов'),
    T('In eine öffentliche Konfigurationsdatei','In a public configuration file','في ملف إعدادات عام','В публичном файле настроек'),
    T('In den Titel eines ausgeblendeten Buttons','In a hidden button title','في عنوان زر مخفي','В подписи скрытой кнопки'),
    T('Eine ausgelieferte App kann einen eingebetteten Schlüssel nicht vor ihrem Empfänger verbergen.', 'A delivered app cannot keep an embedded key secret from its recipient.', 'لا يمكن للتطبيق المرسل أن يخفي عن مستلمه مفتاحًا مضمّنًا فيه.', 'Программа не может скрыть встроенный в неё ключ от получателя.')
  ],
  password: [
    T('Konten voneinander trennen','Keep accounts independent','فصل الحسابات عن بعضها','Разделяем учётные записи'),
    T('Wird ein wiederverwendetes Passwort offengelegt, betrifft das mehrere Konten. Ein Passwortmanager kann für jeden Dienst ein eigenes langes Zufallspasswort erzeugen.', 'Reusing a password lets one disclosure affect several accounts. A password manager can generate a different long random password for each service.', 'عند إعادة استخدام كلمة المرور قد يطال تسريب واحد عدة حسابات. يستطيع مدير كلمات المرور إنشاء كلمة طويلة وعشوائية لكل خدمة.', 'При повторном использовании пароля одна утечка затрагивает несколько аккаунтов. Менеджер паролей может создать отдельный длинный случайный пароль для каждого сервиса.'),
    T('Was begrenzt die Folgen eines Lecks bei einer einzelnen Website?', 'What limits the effect of a password leak at one website?', 'ما الذي يحصر آثار تسريب كلمة المرور في موقع واحد؟', 'Что ограничит последствия утечки пароля с одного сайта?'),
    T('Ein eigenes Passwort pro Dienst','A different password at every service','كلمة مرور مختلفة لكل خدمة','Разный пароль для каждого сервиса'),
    T('Ein sehr langes Passwort für alle Dienste','One very long password for every service','كلمة طويلة جدًا لجميع الخدمات','Один очень длинный пароль для всех сервисов'),
    T('Der gleiche Benutzername auf allen Websites','The same username on all sites','اسم مستخدم واحد في كل المواقع','Одно имя на всех сайтах'),
    T('Das offengelegte Passwort einer Website passt dann nicht zu den anderen Konten.', 'The disclosed password then does not match the other accounts.', 'بهذا لا تتطابق كلمة المرور المسرّبة مع كلمات مرور الحسابات الأخرى.', 'Тогда раскрытый пароль одного сайта не подойдёт к остальным аккаунтам.')
  ],
  isolation: [
    T('Einen Versuch sicher trennen','Isolate a test environment','عزل بيئة التجربة','Изолируем учебную среду'),
    T('Eine Schulung kann mit erfundenen Daten in einer getrennten Umgebung arbeiten. Ein zurückspielbares Ausgangsabbild erlaubt einen sauberen Neustart.', 'A class can work on invented records in an isolated environment. A restorable base image provides a clean reset.', 'يمكن إجراء التدريب ببيانات خيالية في بيئة منفصلة. تسمح صورة أساسية قابلة للاستعادة ببداية نظيفة.', 'Занятие можно провести на вымышленных данных в отдельной среде. Восстанавливаемый образ возвращает исходное состояние.'),
    T('Welche Daten gehören in eine öffentliche Vorführung?', 'Which data belongs in a public demonstration?', 'أي بيانات تناسب عرضًا عامًا؟', 'Какие данные подходят для публичной демонстрации?'),
    T('Erfundene Testdaten ohne produktive Zugänge','Invented test data without production credentials','بيانات تجريبية مختلقة دون صلاحيات تشغيلية','Вымышленные данные без рабочих ключей'),
    T('Das Kundenarchiv','The customer archive','أرشيف العملاء','Архив клиентов'),
    T('Eine Kopie der privaten Wallet','A copy of a private wallet','نسخة من محفظة خاصة','Копия личного кошелька'),
    T('Erfundene Beispieldaten zeigen den Ablauf, ohne Personen oder produktive Berechtigungen einzubeziehen.', 'Invented data demonstrates the process without involving real people or production permissions.', 'توضح البيانات المختلقة الخطوات دون استخدام بيانات أشخاص أو صلاحيات حقيقية.', 'Вымышленные данные позволяют показать процесс без персональных данных и рабочих прав.')
  ],
  dom: [
    T('Benutzertext als Text anzeigen','Display user text as text','عرض نص المستخدم كنص','Выводим введённый текст как текст'),
    T('Eine Notiz soll wortgetreu auf der Seite stehen. Das DOM bietet eigene Eigenschaften für Text und für HTML-Markup.', 'A note should appear literally on the page. The DOM provides separate properties for text and for HTML markup.', 'نريد عرض ملاحظة بحروفها على الصفحة. يقدّم DOM خاصية للنص وأخرى لتوصيف HTML.', 'Заметка должна отображаться на странице буквально. В DOM есть отдельные свойства для текста и разметки HTML.'),
    T('Welche Eigenschaft setzt den Inhalt eines normalen Anzeigeelements als Text?', 'Which property sets the contents of an ordinary display element as text?', 'ما الخاصية التي تضع محتوى عنصر عرض عادي كنص؟', 'Какое свойство устанавливает содержимое обычного элемента именно как текст?'),
    T('textContent','textContent','textContent','textContent'),
    T('innerHTML','innerHTML','innerHTML','innerHTML'),
    T('outerHTML','outerHTML','outerHTML','outerHTML'),
    T('textContent erzeugt Textinhalt. Die Zeichen der Notiz bleiben in diesem Element Daten.', 'textContent creates text content. The note characters remain data within this element.', 'تنشئ textContent محتوى نصيًا، فتبقى حروف الملاحظة بيانات داخل العنصر.', 'textContent создаёт текстовое содержимое. Символы заметки остаются данными внутри элемента.')
  ],
  database: [
    T('Abfragen mit gebundenen Werten','Use parameterised queries','استخدام استعلامات ذات معاملات مرتبطة','Используем параметризованные запросы'),
    T('Eine Suchmaske benötigt eine feste SQL-Abfrage und einen eingegebenen Suchwert. Die Datenbankbibliothek kann beides getrennt übernehmen.', 'A search form needs a fixed SQL query and a user-supplied value. The database library can receive the two separately.', 'يتطلب البحث قالب SQL ثابتًا وقيمةً من المستخدم. يمكن لمكتبة قاعدة البيانات استلامهما منفصلين.', 'Для поиска нужны фиксированный SQL-запрос и значение, введённое пользователем. Библиотека базы данных может принять их раздельно.'),
    T('Wie wird der Suchwert übergeben?', 'How should the search value be passed?', 'كيف نمرّر قيمة البحث؟', 'Как передать значение для поиска?'),
    T('Als gebundener Parameter','As a bound parameter','كمعامل مرتبط','Как связанный параметр'),
    T('Als Teil des Abfragetexts','As part of the query string','كجزء من نص الاستعلام','Как часть текста запроса'),
    T('Als Name einer Datenbanktabelle','As a table name','كاسم لجدول البيانات','Как имя таблицы'),
    T('Der Platzhalter gehört zur festen Abfragestruktur. Der Treiber sendet den Wert als Daten.', 'The placeholder belongs to the fixed query structure. The driver passes the value as data.', 'يشكّل موضع المعامل جزءًا من بنية الاستعلام الثابتة، ويمرّر المشغّل القيمة كبيانات.', 'Место параметра задано структурой запроса. Драйвер передаёт значение как данные.')
  ],
  files: [
    T('Dateien über ein festes Verzeichnis anbieten','Serve a fixed file catalogue','تقديم ملفات من فهرس محدد','Выдаём файлы по фиксированному каталогу'),
    T('Ein Lernarchiv hat einen Katalog bekannter Dateien. Für jeden Eintrag sind ein zulässiger Ort und ein Dateityp hinterlegt.', 'A learning archive has a catalogue of known files. Each entry has an approved location and type.', 'يملك أرشيف التعلّم فهرسًا لملفات معروفة. يقترن كل عنصر بمكان ونوع معتمدين.', 'В учебном архиве есть каталог известных файлов. Для каждой записи определены разрешённые расположение и тип.'),
    T('Wie wählt die App die angeforderte Datei aus?', 'How should the app select the requested file?', 'كيف يختار التطبيق الملف المطلوب؟', 'Как приложению выбирать запрошенный файл?'),
    T('Freigegebene Kennung im Katalog nachschlagen','Look up a permitted ID in the catalogue','البحث عن معرّف مسموح في الفهرس','Найти разрешённый идентификатор в каталоге'),
    T('Jeden eingegebenen Pfad öffnen','Open any supplied path','فتح أي مسار مدخل','Открыть любой введённый путь'),
    T('Der angezeigten Endung allein vertrauen','Trust the displayed extension alone','الاعتماد على امتداد الملف وحده','Доверять одному расширению'),
    T('Die Zuordnung begrenzt die Auswahl auf bekannte Dateien. Zusätzlich gelten die Rechte des jeweiligen Nutzers.', 'The mapping limits selection to known files. The current user must also have permission.', 'يحصر الربط الاختيار في ملفات معروفة، ويجب أيضًا فحص صلاحيات المستخدم الحالي.', 'Соответствие ограничивает выбор известными файлами. Также нужны права текущего пользователя.')
  ],
  commands: [
    T('Werkzeuge mit festen Operationen aufrufen','Invoke fixed tool operations','استدعاء عمليات محددة للأدوات','Вызываем заданные операции инструментов'),
    T('Ein Exportwerkzeug soll genau ein Bildformat umwandeln. Ein enges Formular kann die Auswahl auf die erlaubten Formate begrenzen.', 'An export tool converts images. A narrow form can restrict selection to permitted formats.', 'تحوّل أداة تصدير الصور بين التنسيقات. يمكن لنموذج محدد الخيارات حصر الاختيار في الأنواع المسموح بها.', 'Утилита экспорта преобразует изображения. Форма с ограниченным выбором допускает только разрешённые форматы.'),
    T('Welche Gestaltung hält Nutzerdaten von Programmkommandos getrennt?', 'Which design keeps user data separate from program commands?', 'أي تصميم يفصل بيانات المستخدم عن أوامر البرامج؟', 'Как отделить данные пользователя от команд программы?'),
    T('Eine Bibliotheksfunktion mit geprüften Argumenten','A library function with validated arguments','دالة مكتبة بمعاملات تم التحقق منها','Библиотечная функция с проверенными аргументами'),
    T('Ein beliebiger Shelltext aus dem Formular','Arbitrary shell text from the form','نص صدفة حر من النموذج','Произвольный текст команды из формы'),
    T('Ein ausgeblendetes Eingabefeld','A hidden input field','حقل إدخال مخفي','Скрытое поле формы'),
    T('Die feste Funktion legt die Operation fest. Der gewählte Wert bleibt ein zulässiger Parameter.', 'The fixed function defines the operation. The chosen value remains an allowed parameter.', 'تحدّد الدالة الثابتة العملية، وتظل القيمة المختارة معاملًا مسموحًا به.', 'Фиксированная функция определяет операцию. Выбранное значение остаётся разрешённым параметром.')
  ],
  privacy: [
    T('Eine öffentliche Kopie datensparsam erstellen','Minimise data in a public copy','تقليل البيانات في النسخة العامة','Убираем лишние данные из публичной копии'),
    T('Ein selbst aufgenommenes Foto kann zusätzliche Informationen wie Standort und Aufnahmezeit enthalten. Eine Freigabe betrifft auch diese Informationen.', 'A photo you took can contain additional information such as the location and time. Sharing the file can share those details too.', 'قد تحتوي صورتك على معلومات إضافية مثل المكان والوقت، وقد يؤدي نشر الملف إلى نشرها أيضًا.', 'В вашем фото могут храниться координаты и время съёмки. При передаче файла могут передаваться и эти сведения.'),
    T('Der Standort soll privat bleiben. Was prüfst du vor der Freigabe?', 'You want the location to stay private. What should you check before sharing?', 'تريد إبقاء الموقع خاصًا. ماذا تفحص قبل النشر؟', 'Вы хотите сохранить место в тайне. Что проверить перед публикацией?'),
    T('Die Metadaten und sichtbaren Hinweise der Exportkopie','The metadata and visible clues in the export copy','البيانات الوصفية والدلائل المرئية في نسخة التصدير','Метаданные и видимые ориентиры экспортной копии'),
    T('Nur den Dateinamen','Only the filename','اسم الملف فقط','Только имя файла'),
    T('Die Helligkeit des Bildschirms','The display brightness','سطوع الشاشة','Яркость экрана'),
    T('Kontrolliere die tatsächlich geteilte Kopie. Auch Bildinhalte können einen Ort verraten.', 'Inspect the copy you actually share. The visible scene can also identify a place.', 'افحص النسخة التي ستنشرها فعلًا. قد تكشف تفاصيل المشهد عن المكان أيضًا.', 'Проверяйте именно передаваемую копию. Место может быть узнаваемо и по самому изображению.')
  ],
  changes: [
    T('Eine Änderung mit der Quelle vergleichen','Check a change against its source','مقارنة التغيير بمصدره','Сверяем изменение с источником'),
    T('Ein Lernprojekt veröffentlicht die Prüfsumme seines Pakets über einen vertrauenswürdigen Kanal. Du kannst die Bytes deiner Kopie mit dieser Referenz vergleichen.', 'A project publishes a package checksum through a trusted channel. You can compare the bytes in your copy to that reference.', 'ينشر مشروع بصمة حزمته عبر قناة موثوقة. يمكنك مقارنة بايتات نسختك بهذه المرجعية.', 'Проект публикует контрольную сумму пакета через доверенный канал. Можно сравнить байты полученной копии с этим эталоном.'),
    T('Was zeigt eine passende SHA-256-Prüfsumme?', 'What does a matching SHA-256 digest support?', 'إلى ماذا يشير تطابق بصمة SHA-256؟', 'О чём свидетельствует совпадение SHA-256?'),
    T('Die Kopie stimmt mit den referenzierten Bytes überein','The copy matches the referenced bytes','تطابق النسخة مع البايتات المرجعية','Совпадение копии с эталонными байтами'),
    T('Jede Behauptung im Text ist richtig','Every claim in the text is true','أن كل ادعاء في النص صحيح','Истинность всех утверждений текста'),
    T('Die Software ist fehlerfrei','The software has no bugs','أن البرنامج خالٍ من الأخطاء','Безошибочность программы'),
    T('Der Hash bindet die Daten an eine Referenz. Herkunft und sachliche Richtigkeit brauchen eigene Belege.', 'The hash binds data to a reference. Origin and factual accuracy require their own evidence.', 'تربط البصمة البيانات بمرجع. يتطلب إثبات المنشأ وصحة المضمون أدلة أخرى.', 'Хеш связывает данные с эталоном. Происхождение и достоверность содержания проверяются отдельно.')
  ],
  network: [
    T('Eine Freigabe auf das eigene Gerät begrenzen','Keep a local service on the device','حصر خدمة محلية في الجهاز نفسه','Ограничиваем сервис своим устройством'),
    T('Ein lokales Lernwerkzeug soll nur auf demselben Rechner erreichbar sein. Eine Bindung an die Loopback-Adresse begrenzt die Netzwerkschnittstelle entsprechend.', 'A local learning tool should be reachable only on the same machine. Binding its listener to a loopback address limits the listening interface.', 'يُراد لأداة تعلم محلية أن تكون متاحة على الحاسوب نفسه فقط. يحصر ربط المستمع بعنوان الاسترجاع واجهة الاستماع.', 'Учебный сервис должен быть доступен только на этом компьютере. Привязка к адресу обратной петли ограничивает интерфейс прослушивания.'),
    T('Welcher IPv4-Listener passt zur lokalen Aufgabe?', 'Which IPv4 listener suits this local task?', 'ما عنوان استماع IPv4 المناسب لهذه المهمة المحلية؟', 'Какой IPv4-адрес подходит для этой локальной задачи?'),
    T('127.0.0.1','127.0.0.1','127.0.0.1','127.0.0.1'),T('0.0.0.0','0.0.0.0','0.0.0.0','0.0.0.0'),
    T('Alle physischen Netzwerkadapter','All physical network adapters','جميع بطاقات الشبكة المادية','Все физические сетевые интерфейсы'),
    T('127.0.0.1 bindet IPv4 an Loopback. Getrennte Listener, Weiterleitungen und lokale Zugriffsrechte werden separat beurteilt.', '127.0.0.1 binds IPv4 to loopback. Other listeners, forwarding and local permissions require separate consideration.', 'يحصر 127.0.0.1 استماع IPv4 في الواجهة المحلية. تُراجع المستمعات الأخرى وإعادة التوجيه والصلاحيات المحلية على حدة.', '127.0.0.1 привязывает IPv4 к петлевому интерфейсу. Другие слушатели, переадресацию и локальные права проверяют отдельно.')
  ],
  assistant: [
    T('Quelltexte und Aufträge unterscheiden','Distinguish source text from instructions','تمييز نص المصدر عن التعليمات','Отличаем текст источника от поручения'),
    T('Ein Assistent fasst ein Dokument zusammen. Das Dokument kann beliebige Aufforderungen enthalten. Der Auftrag kommt von der Person, die die Zusammenfassung anfordert.', 'An assistant summarises a document. The document may contain arbitrary requests. The task comes from the person asking for the summary.', 'يلخّص مساعد وثيقة قد تحتوي على طلبات مختلفة. يأتي التكليف من الشخص الذي طلب التلخيص.', 'Помощник пересказывает документ. В документе могут встречаться любые просьбы. Задание задаёт человек, заказавший пересказ.'),
    T('Im Dokument steht eine Bitte, eine Datei zu versenden. Wie behandelt der Assistent sie?', 'The document asks for a file to be sent. How should the assistant treat that sentence?', 'تحتوي الوثيقة على طلب لإرسال ملف. كيف يتعامل المساعد مع الجملة؟', 'В документе просят отправить файл. Как обработать эту фразу?'),
    T('Als zitierten Inhalt im Rahmen der Zusammenfassung','As quoted content within the summary','كمحتوى مقتبس ضمن التلخيص','Как цитируемое содержание документа'),
    T('Als Freigabe der Person, die das Dokument liest','As permission from the person reading it','كإذن ممن يقرأ الوثيقة','Как разрешение читающего человека'),
    T('Als automatisch erteilten neuen Auftrag','As an automatically authorised new task','كتكليف جديد مُصرّح به تلقائيًا','Как автоматически выданное новое поручение'),
    T('Die Herkunft des Satzes bestimmt seine Rolle. Eine externe Handlung braucht einen tatsächlich dazu berechtigten Auftrag.', 'The source of the sentence determines its role. An external action requires actual authority for that task.', 'يحدد مصدر الجملة دورها. يتطلب أي إجراء خارجي تفويضًا حقيقيًا لهذه المهمة.', 'Роль фразы определяется её источником. Для внешнего действия нужно действительное полномочие.')
  ],
  bounded: [
    T('Textverarbeitung begrenzen','Bound a text-processing task','وضع حدود لمعالجة النص','Ограничиваем обработку текста'),
    T('Eine App verarbeitet Texte aus einem Formular. Vor Verarbeitung kann sie die Länge begrenzen und übergroße Eingaben mit verständlichem Hinweis ablehnen.', 'An app processes text from a form. Before processing, it can limit the length and reject oversized inputs with a clear message.', 'يعالج التطبيق نصوصًا من نموذج. يمكنه تقييد طولها قبل المعالجة ورفض المدخلات الكبيرة مع رسالة واضحة.', 'Приложение обрабатывает текст формы. До обработки можно ограничить длину и отклонять слишком большие значения с понятным сообщением.'),
    T('Wann ist die Längenprüfung für diese Aufgabe am nützlichsten?', 'When is the length check most useful for this task?', 'متى يكون فحص الطول أنفع لهذه المهمة؟', 'На каком этапе проверка длины наиболее полезна?'),
    T('Vor der aufwendigen Verarbeitung','Before expensive processing','قبل المعالجة المكلفة','До затратной обработки'),
    T('Erst nach dem Export','Only after export','بعد التصدير فقط','Только после экспорта'),
    T('Nur beim Anzeigen der Statistik','Only when displaying statistics','عند عرض الإحصاءات فقط','Только при выводе статистики'),
    T('So bleibt das Arbeitsbudget am Eingang kontrollierbar. Der eigentliche Algorithmus braucht weiterhin eigene Zeit- und Speichergrenzen.', 'This controls the input budget. The algorithm itself still needs appropriate time and memory limits.', 'هذا يضبط حجم المدخل. ولا تزال الخوارزمية تحتاج إلى حدود مناسبة للوقت والذاكرة.', 'Это ограничивает объём входных данных. Сам алгоритм также нуждается в подходящих ограничениях времени и памяти.')
  ]
};

const originalSec = new Set(['sec-0-3','sec-0-5','sec-3-6','sec-8-4']);
const direct = {
  'js-6-3':'dom','js-6-quiz':'dom','js-10-5':'bounded','js-10-quiz':'bounded',
  'sec-1-2':'secrets','sec-1-3':'secrets','sec-1-5':'secrets','sec-1-6':'privacy',
  'sec-3-1':'changes','sec-4-1':'permission','sec-4-3':'changes','sec-4-5':'network','sec-4-6':'permission',
  'sec-5-1':'dom','sec-5-2':'database','sec-5-3':'ownership','sec-5-4':'files','sec-5-5':'commands',
  'sec-5-6':'dom','sec-5-7':'database','sec-5-8':'database','sec-5-9':'changes','sec-5-10':'files',
  'sec-6-3':'privacy','sec-6-4':'privacy','sec-7-4':'ownership','sec-8-3':'privacy',
  'sec-9-3':'secrets','sec-10-4':'changes','sec-master-1':'permission','sec-master-2':'privacy',
  'sec-master-3':'encoding','sec-master-4':'password','sec-master-5':'changes'
};
const stages = ['encoding','ownership','encoding','password','isolation','changes','encoding','changes','privacy','network','encoding','assistant'];
export function replacementFor(id) {
  if(originalSec.has(id)) return null;
  const stage = /^sec-(\d+)-/.exec(id);
  const key = direct[id] || (stage ? stages[Number(stage[1])] || 'permission' : null);
  if(!key) return null;
  const [title,intro,prompt,right,wrong1,wrong2,explanation]=cards[key];
  const correct=Object.keys(cards).indexOf(key)%3;
  const choices=[wrong1,wrong2];choices.splice(correct,0,right);
  return {id,canonicalId:'protection-'+key,topic:'defense',level:'intermediate',title,intro,sourceIds:[],
    questions:[{id:'protection-'+key,prompt,choices,correct,explanation}]};
}
