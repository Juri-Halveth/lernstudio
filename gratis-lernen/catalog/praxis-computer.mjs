import { t } from "./quest-fields.mjs";

const computer = {
  "computer-boot": {
    why: t("Ein dunkler Bildschirm kann einen leeren Akku bedeuten. Am Ladesymbol erkennst du, ob dein Gerät Strom bekommt.",
      "A dark screen can mean an empty battery. The charging symbol shows whether power is reaching your device.",
      "قد تكون البطارية فارغة عندما تكون الشاشة مظلمة. يخبرك رمز الشحن إن كان جهازك يتلقى الطاقة.",
      "Тёмный экран иногда означает, что батарея разряжена. Значок зарядки показывает, поступает ли питание."),
    desktop: [
      t("Schau auf das Batteriesymbol deines Laptops und merke dir, wie es aussieht.", "Look at the battery icon on your laptop. Remember its shape.", "انظر إلى رمز بطارية حاسوبك المحمول وتذكّر شكله.", "Посмотри на значок батареи ноутбука и запомни его вид."),
      t("Schließe dein passendes Ladegerät an. Suche am Symbol den Blitz oder den Hinweis „Wird geladen“. Ist der Laptop aus, betätige kurz die Einschalttaste.", "Connect your usual charger. Look for a lightning bolt or a charging message. If the laptop is off, press the power button briefly.", "صِل الشاحن المناسب وابحث عن علامة البرق أو عبارة تدل على الشحن. إذا كان الحاسوب مطفأ فاضغط زر التشغيل ضغطة قصيرة.", "Подключи обычное зарядное устройство. Найди молнию или надпись о зарядке. Если ноутбук выключен, коротко нажми кнопку питания.")
    ],
    phone: [
      t("Wecke dein Telefon und schau auf die Batterieanzeige.", "Wake your phone and look at the battery indicator.", "أيقظ هاتفك وانظر إلى مؤشر البطارية.", "Разбуди телефон и посмотри на индикатор батареи."),
      t("Schließe dein Ladegerät an. Vergleiche das Symbol mit vorher. Ein Blitz oder ein Hinweis auf dem Sperrbildschirm zeigt die Verbindung.", "Connect your charger. Compare the icon with the one you saw before. Look for a lightning bolt or a charging message on the lock screen.", "صِل شاحنك وقارن الرمز بما رأيت قبل قليل. ابحث عن برق أو إشعار بالشحن على شاشة القفل.", "Подключи зарядное устройство и сравни значок с прежним. Ищи молнию или сообщение на экране блокировки.")
    ]
  },
  "computer-move": {
    why: t("Eine Datei in einem eigenen Ordner findest du später über denselben Weg wieder.", "A folder gives your file a place you can return to.", "يسهّل وضع الملف في مجلد خاص العثور عليه من جديد.", "Если положить файл в папку, его можно снова найти по тому же пути."),
    desktop: [
      t("Öffne Dateien, Explorer oder Finder. Lege in „Dokumente“ einen Übungsordner an. Verwende eine Kopie einer kleinen Textdatei.", "Open Files, Explorer or Finder. Make a practice folder in Documents and take a copy of a small text file.", "افتح مدير الملفات أو Finder وأنشئ مجلد تدريب داخل المستندات. استخدم نسخة من ملف نصي صغير.", "Открой файловый менеджер, Проводник или Finder. Создай учебную папку в документах. Возьми копию небольшого текстового файла."),
      t("Ziehe die Kopie in den neuen Ordner. Öffne den Ordner und suche die Datei beim Namen.", "Drag the copy into the new folder. Open the folder and find the file by its name.", "اسحب النسخة إلى المجلد الجديد، ثم افتحه وابحث عن الملف باسمه.", "Перетащи копию в новую папку. Открой папку и найди файл по имени.")
    ],
    phone: [
      t("Öffne die Dateien-App. Lege einen Übungsordner im Gerätespeicher an und wähle eine eigene Übungsdatei.", "Open the Files app. Create a practice folder on your device and choose a practice file of your own.", "افتح تطبيق الملفات وأنشئ مجلد تدريب على الجهاز واختر ملفاً مخصصاً للتجربة.", "Открой приложение для файлов. Создай учебную папку в памяти устройства и выбери пробный файл."),
      t("Halte die Datei gedrückt. Wähle im Menü „Bewegen“ oder „Verschieben“, dann deinen Ordner. Öffne ihn zur Kontrolle.", "Touch and hold the file. Choose Move in its menu, then your folder. Open the folder to check.", "اضغط مطولاً على الملف واختر «نقل»، ثم اختر مجلدك وافتحه للتحقق.", "Нажми и удерживай файл. Выбери «Переместить» и свою папку. Открой её для проверки.")
    ]
  },
  "computer-edit": {
    why: t("Ein Zahlendreher im Treffpunkt kann dich zur falschen Hausnummer führen. Eine einzelne Ziffer lässt sich gezielt korrigieren.", "One wrong digit in an address can take you to the wrong door. You can fix just that digit.", "قد يقودك رقم خاطئ في العنوان إلى باب آخر. يمكنك تصحيح رقم واحد فقط.", "Одна неверная цифра в адресе ведёт к другому дому. Можно исправить только её."),
    desktop: [
      t("Öffne einen Texteditor und tippe „Haus 12“. Setze die Schreibmarke hinter die 2. Drücke die Rücktaste und tippe 8.", "Open a text editor and type “House 12”. Put the caret after the 2, press Backspace and type 8.", "افتح محرر نصوص واكتب «منزل 12». ضع مؤشر الكتابة بعد 2، وامسحها بزر الحذف للخلف واكتب 8.", "В текстовом редакторе набери «Дом 12». Поставь курсор после двойки, нажми Backspace и набери 8."),
      t("Speichere die Übungsdatei. Schließe sie und öffne sie wieder. Steht dort jetzt „Haus 18“?", "Save the practice file, close it and reopen it. Does it say “House 18”?", "احفظ ملف التدريب وأغلقه، ثم افتحه من جديد. هل يظهر «منزل 18»؟", "Сохрани файл, закрой его и снова открой. Видишь «Дом 18»?")
    ],
    phone: [
      t("Lege in deiner Notizen-App eine neue Notiz „Haus 12“ an. Tippe hinter die 2 und ändere sie in eine 8.", "In your notes app, make a note saying “House 12”. Tap after the 2 and replace it with an 8.", "أنشئ ملاحظة جديدة نصها «منزل 12». المس الموضع بعد 2 واستبدلها بـ 8.", "Создай заметку «Дом 12». Коснись места после двойки и замени её на восьмёрку."),
      t("Kehre zur Notizliste zurück und öffne dieselbe Notiz. Lies die Hausnummer noch einmal.", "Return to the list and reopen the same note. Read the house number again.", "عد إلى قائمة الملاحظات وافتح الملاحظة نفسها واقرأ رقم المنزل مرة أخرى.", "Вернись к списку и открой ту же заметку. Проверь номер дома.")
    ]
  },
  "computer-open": {
    why: t("Wenn die Notiz vom Schreibtisch verschwunden ist, führt ihr Ordner dich wieder zum Inhalt.", "Once a note leaves your desktop, its folder is the way back to its contents.", "يمكنك العودة إلى نص الملاحظة من مجلدها حتى بعد اختفائها عن سطح المكتب.", "Если заметка исчезла с рабочего стола, её можно найти и прочитать в папке."),
    desktop: [
      t("Öffne den Dateimanager und suche deinen Übungsordner. Öffne ihn und lies die Namen der Dateien.", "Open the file manager and find your practice folder. Open it and read the filenames.", "افتح مدير الملفات واعثر على مجلد التدريب، ثم افتحه واقرأ أسماء الملفات.", "Открой свой учебный каталог в файловом менеджере и прочти имена файлов."),
      t("Wähle deine Textdatei und öffne sie per Doppelklick oder über das Menü „Öffnen“. Lies die erste Zeile.", "Select your text file. Double-click it or use Open in the menu. Read the first line.", "اختر ملفك النصي وافتحه بنقرتين أو بخيار «فتح»، ثم اقرأ السطر الأول.", "Выбери текстовый файл и открой двойным щелчком или командой «Открыть». Прочитай первую строку.")
    ],
    phone: [
      t("Öffne die Dateien-App. Wechsle zum Speicherort deiner Übungsdatei und tippe auf ihren Ordner.", "In your files app, go to the place where you saved your practice file and tap its folder.", "في تطبيق الملفات انتقل إلى مكان حفظ ملف التدريب واضغط على مجلده.", "В приложении для файлов перейди туда, где лежит учебный файл, и коснись его папки."),
      t("Tippe auf die Datei und lies die erste Zeile. Gehe einmal zurück. In welchem Ordner bist du jetzt?", "Tap the file and read its first line. Go back once. Which folder are you in now?", "المس الملف واقرأ السطر الأول، ثم ارجع خطوة واحدة. في أي مجلد أنت الآن؟", "Коснись файла и прочитай первую строку. Вернись на шаг назад. В какой ты папке?")
    ]
  },
  "computer-backup": {
    why: t("Mit einer zweiten Kopie auf einem anderen Speicher kannst du deine Notiz auch dann lesen, wenn die erste fehlt.", "A second copy on another storage device lets you read your note even if the first copy goes missing.", "تتيح لك نسخة على وسيط تخزين آخر قراءة ملاحظتك حتى إذا فقدت النسخة الأولى.", "Копия на другом носителе пригодится, если первая пропадёт."),
    desktop: [
      t("Stecke deinen eigenen USB-Stick ein. Wähle nur die Übungsdatei, öffne ihr Menü und wähle „Kopieren“. Öffne den Stick im Dateimanager.", "Plug in your own USB stick. Open your practice file’s menu and choose Copy. Open the stick in the file manager.", "صِل وحدة USB الخاصة بك. افتح قائمة ملف التدريب واختر «نسخ»، ثم افتح وحدة USB في مدير الملفات.", "Подключи свою флешку. В меню учебного файла выбери «Копировать». Открой флешку в файловом менеджере."),
      t("Wähle „Einfügen“. Öffne die Kopie vom Stick und vergleiche ihren Text mit dem Original. Wirf den Stick über das System aus.", "Choose Paste. Open the copy from the stick and compare it with the original. Eject the stick using the system menu.", "اختر «لصق»، وافتح النسخة من وحدة USB وقارنها بالأصل. أخرج الوحدة من قائمة النظام.", "Выбери «Вставить». Открой копию с флешки и сравни её с оригиналом. Извлеки накопитель через меню системы.")
    ],
    phone: [
      t("Wenn dein Telefon einen angeschlossenen USB-Speicher in der Dateien-App zeigt, wähle ihn als Ziel. Sonst übe das Kopieren zunächst in einen zweiten Ordner auf dem Telefon.", "If a connected USB drive appears in your files app, use it as the destination. Otherwise practise copying to a second folder on the phone.", "إذا ظهرت وحدة USB موصولة في تطبيق الملفات، فاخترها وجهةً للنسخ. وإلا فتدرّب أولاً على النسخ إلى مجلد ثانٍ في الهاتف.", "Если приложение для файлов видит подключённый USB-накопитель, выбери его как место назначения. Иначе потренируйся со второй папкой на телефоне."),
      t("Halte die Übungsdatei gedrückt und wähle „Kopieren“. Füge sie am Ziel ein und öffne beide Versionen. Zwei Ordner im selben Telefon gehen bei einem Geräteverlust gemeinsam verloren.", "Touch and hold the practice file, choose Copy, and paste it at the destination. Open both copies. Two folders on one phone would both be lost with the phone.", "اضغط مطولاً على ملف التدريب وانسخه، ثم الصقه في الوجهة وافتح النسختين. تضيع نسختا المجلدين في الهاتف نفسه مع فقدانه.", "Удерживай учебный файл, скопируй и вставь в выбранное место. Открой обе копии. При потере телефона обе папки на нём тоже будут потеряны.")
    ]
  }
};

const scaling = {
  why: t("Abends blendet die helle Notiz. Ein größerer Zeiger ist leichter zu finden, ein dunklerer Bildschirm angenehmer zu lesen.",
    "In the evening the bright window dazzles you. Where did the tiny arrow go? A larger pointer is easier to find. Dimming the screen makes the note more comfortable to read in a dark room.",
    "في المساء يبهرك ضوء الشاشة. أين ذهب السهم الصغير؟ يسهل العثور على مؤشر أكبر، وتصبح قراءة الملاحظة أريح في غرفة مظلمة حين تخفّض السطوع.",
    "Вечером экран слепит, а маленькая стрелка теряется. Крупный указатель легче найти. При меньшей яркости в тёмной комнате удобнее читать заметку."),
  windows: [
    t("Öffne unter Windows 11 die Einstellungen mit Windows-Taste + I. Wähle Barrierefreiheit › Mauszeiger und Toucheingabe. Vergrößere den Zeiger etwas und bewege die Maus.", "In Windows 11 press Windows + I. Under Accessibility, open Mouse pointer and touch. Increase Size a little and move the mouse.", "في Windows 11 اضغط Windows + I. من إمكانية الوصول اختر مؤشر الماوس واللمس. كبّر الحجم قليلاً وحرّك الماوس.", "В Windows 11 нажми Windows + I. В разделе специальных возможностей открой параметры указателя мыши и касания. Немного увеличь размер и подвигай мышь."),
    t("Öffne System › Anzeige und verschiebe die Helligkeit ein kleines Stück. Fehlt der Regler bei einem externen Monitor, nutze dessen Bildschirmmenü. Lies eine Zeile und wähle den für dich angenehmen Wert.", "Open System › Display and move Brightness a little. For an external monitor without a slider, use the monitor’s own menu. Read a line and keep the level you prefer.", "افتح النظام ثم شاشة العرض وحرّك السطوع قليلاً. إذا لم يظهر شريط لشاشة خارجية فاستخدم قائمة الشاشة نفسها. اقرأ سطراً واختر المستوى المريح لك.", "Открой «Система» › «Дисплей» и немного измени яркость. Если у внешнего монитора нет ползунка в системе, используй меню самого монитора. Прочитай строку и выбери комфортный уровень.")
  ],
  mac: [
    t("Öffne im Apple-Menü die Systemeinstellungen. Unter Bedienungshilfen › Anzeige findest du den Zeiger. Ziehe den Größenregler und bewege die Maus zum Vergleich.", "From the Apple menu open System Settings. Choose Accessibility › Display and find Pointer. Adjust its size and move the mouse to compare.", "من قائمة Apple افتح إعدادات النظام. اختر تسهيلات الاستخدام ثم شاشة العرض وابحث عن المؤشر. عدّل حجمه وحرّك الماوس للمقارنة.", "В меню Apple открой системные настройки. Выбери «Универсальный доступ» › «Дисплей» и найди указатель. Измени размер и подвигай мышь."),
    t("Öffne in den Systemeinstellungen „Displays“. Verstelle die Helligkeit des eingebauten Displays leicht. Lies eine Zeile und stelle den für dich angenehmen Wert ein.", "Choose Displays in System Settings. Adjust the built-in display’s brightness slightly. Read a line and choose a comfortable setting.", "اختر شاشات العرض في إعدادات النظام. عدّل سطوع الشاشة المدمجة قليلاً، واقرأ سطراً واختر المستوى المريح.", "В системных настройках открой «Дисплеи». Слегка измени яркость встроенного экрана. Прочитай строку и выбери комфортный уровень.")
  ],
  linux: [
    t("Auf einem GNOME-Desktop öffnest du die Einstellungen. Unter Barrierefreiheit › Sehen findest du die Zeigergröße. Wähle eine Größe und suche den Pfeil auf dem Hintergrund.", "On a GNOME desktop open Settings. Under Accessibility › Seeing, find Cursor Size. Pick a size and find the arrow on the wallpaper.", "على سطح مكتب GNOME افتح الإعدادات ثم الإتاحة ثم الرؤية. غيّر حجم المؤشر وابحث عن السهم على الخلفية.", "В GNOME открой настройки специальных возможностей и раздел зрения. Измени размер указателя и найди стрелку на фоне."),
    t("Öffne oben rechts das Systemmenü. Bewege den Helligkeitsregler, sofern dein Bildschirm ihn unterstützt. Lies dieselbe Zeile vor und nach der Änderung.", "Open the system menu at the top right. Move the brightness slider if your display supports it. Read the same line before and after.", "افتح قائمة النظام أعلى الشاشة وحرّك شريط السطوع إذا كانت الشاشة تدعمه. اقرأ السطر نفسه قبل التغيير وبعده.", "Открой системное меню вверху справа. Сдвинь ползунок яркости, если экран это поддерживает. Прочитай одну и ту же строку до и после.")
  ],
  android: [
    t("Tippe auf das Zahnrad für die Einstellungen und suche nach „Helligkeit“. Auf einem Pixel findest du den Regler unter „Display & Touchbedienung“. Andere Hersteller benennen das Menü anders.", "Open Settings and search for brightness. On a Pixel, the slider is under Display & touch. Other Android phones may use a different name.", "افتح الإعدادات وابحث عن السطوع. في هواتف Pixel ستجده في إعدادات الشاشة واللمس. قد يختلف اسم القائمة على هاتفك.", "Открой настройки и введи в поиске «яркость». На Pixel регулятор находится в настройках экрана и касания. На других моделях название может отличаться."),
    t("Merke dir die Stellung des Reglers und bewege ihn mit dem Finger. Lies dieselbe Zeile bei beiden Helligkeiten. Bei reiner Touchbedienung übernimmt dein Finger das Zeigen.", "Notice the slider’s starting position and move it with your finger. Read the same line at both levels. With touch alone, your finger does the pointing.", "تذكّر موضع الشريط وحرّكه بإصبعك. اقرأ السطر نفسه عند المستويين. عند استخدام اللمس فقط يقوم إصبعك بالإشارة.", "Запомни положение ползунка и передвинь его пальцем. Прочитай строку при двух уровнях яркости. При сенсорном управлении ты указываешь пальцем.")
  ],
  iphone: [
    t("Öffne Einstellungen › Anzeige & Helligkeit. Merke dir die Stellung des Reglers und verändere sie leicht. Lies eine Zeile, bevor du den Wert anpasst.", "Open Settings › Display & Brightness. Notice the starting position, then move the slider a little. Read a line before choosing a setting.", "افتح الإعدادات ثم شاشة العرض والإضاءة. تذكّر الموضع الأول وحرّك الشريط قليلاً. اقرأ سطراً قبل اختيار المستوى.", "Открой «Настройки» › «Экран и яркость». Запомни исходное положение, слегка перемести ползунок и прочитай строку перед выбором яркости."),
    t("Mit dem Finger tippst du direkt auf den Text. Verwendest du eine Maus mit AssistiveTouch, findest du den Zeigerstil unter Bedienungshilfen › Tippen › AssistiveTouch. Vergleiche dort zwei Größen.", "With touch, tap the text directly. If you use a mouse with AssistiveTouch, find Pointer Style under Accessibility › Touch › AssistiveTouch. Compare two sizes there.", "المس النص مباشرة بإصبعك. إذا كنت تستخدم ماوس مع AssistiveTouch فافتح تسهيلات الاستخدام ثم اللمس ثم AssistiveTouch واختر نمط المؤشر وقارن بين حجمين.", "При сенсорном управлении коснись текста пальцем. Если используешь мышь с AssistiveTouch, открой «Универсальный доступ» › «Касание» › AssistiveTouch и сравни два размера в настройках указателя.")
  ]
};
const scaleSources = {
  windows: ["https://support.microsoft.com/en-us/accessibility/windows/magnifier/appendix-d-set-up-your-device-for-screen-comfort"],
  mac: ["https://support.apple.com/guide/mac-help/mchlp2920/mac","https://support.apple.com/guide/mac-help/mchlp2704/mac"],
  linux: ["https://help.gnome.org/gnome-help/display-brightness.html"],
  android: ["https://support.google.com/pixelphone/answer/6111557"],
  iphone: ["https://support.apple.com/guide/iphone/iph60ba71065/ios","https://support.apple.com/guide/iphone/iph96b21954/ios"]
};

export function computerPractice(id, lang, device) {
  const scale = id === "computer-scale";
  const entry = scale ? scaling : Object.hasOwn(computer, id) ? computer[id] : undefined;
  if (!entry || !Object.hasOwn(entry.why,lang)) return;
  const devices = scale ? ["windows","mac","linux","android","iphone"] : ["desktop","phone"];
  return {
    why:entry.why[lang], devices,
    steps:devices.includes(device) ? entry[device].map(line => line[lang]) : [],
    sources:scale && devices.includes(device) ? scaleSources[device] : [],
    sourceTopics:scale ? ({mac:["pointer","brightness"],iphone:["brightness","pointer"]}[device] ?? []) : []
  };
}
