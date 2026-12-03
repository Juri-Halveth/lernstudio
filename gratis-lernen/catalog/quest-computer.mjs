import { t, item, dial, stage, step, objects, sequence, dials, typing } from './quest-fields.mjs';

const desk = t('Schreibtisch', 'Desk', 'سطح المكتب', 'Рабочий стол');
const power = item('power', '⏻', t('Einschalttaste', 'Power button', 'زر التشغيل', 'Кнопка питания'));
const folder = item('folder', '📁', t('Mein Heft', 'My notebook', 'دفتري', 'Моя тетрадь'));
const note = item('note', '📄', 'notiz.txt');

export const computer = {
  id: 'computer',
  title: t('Computer bedienen', 'Using a computer', 'استخدام الحاسوب', 'Работа с компьютером'),
  outcome: t('Maus und Tastatur nutzen, Dateien öffnen und kopieren', 'Use a mouse and keyboard, open and copy files', 'استخدم الفأرة ولوحة المفاتيح وافتح الملفات وانسخها', 'Работать мышью и клавиатурой, открывать и копировать файлы'),
  stages: [
    stage('computer-power', t('Stromversorgung und Start', 'Power and startup', 'توصيل الطاقة وبدء التشغيل', 'Питание и запуск'),
      t('Du übst an einem Laptop im Bild. Ein Laptop ist ein tragbarer Computer. Sein Akku ist leer. Das Ladegerät steckt schon in der Steckdose an der Wand.', 'You’ll use the laptop in the picture. A laptop is a portable computer. Its battery is empty. The charger is already plugged into the wall socket.', 'ستتدرّب على الحاسوب المحمول في الصورة. يمكن حمل هذا الحاسوب من مكان إلى آخر. بطاريته فارغة والشاحن موصول بمقبس الحائط.', 'Ты работаешь с ноутбуком на рисунке. Ноутбук — это переносной компьютер. Его батарея разряжена. Зарядное устройство уже включено в розетку на стене.'),
      ['einstieg-0-1', 'einstieg-0-2', 'einstieg-0-3', 'einstieg-0-4'], [
        step('computer-boot', t('Einen Laptop anschließen und einschalten', 'Plug in and turn on a laptop', 'صِل الشاحن وشغّل الحاسوب المحمول', 'Подключить питание и включить ноутбук'),
          t('Computer einschalten', 'Turn on the computer', 'شغّل الحاسوب', 'Включить компьютер'),
          t('Der Akku ist leer. Tippe auf „Ladestecker“, damit der Laptop Strom bekommt.', 'The battery is empty. Tap “Charging plug” to give the laptop power.', 'البطارية فارغة. اضغط على «قابس الشحن» لتوصيل الحاسوب بالكهرباء.', 'Батарея разряжена. Нажми «Штекер питания», чтобы подключить ноутбук к розетке.'),
          t('🔋 0 %   ·   🖥 ■', '🔋 0%   ·   🖥 ■', '🔋 ٠٪   ·   🖥 ■', '🔋 0 %   ·   🖥 ■'),
          { ...sequence([power, item('sound', '♫', t('Lautstärketaste', 'Volume key', 'مفتاح الصوت', 'Клавиша громкости')), item('charger', '🔌', t('Ladestecker', 'Charging plug', 'قابس الشحن', 'Штекер питания'))], ['charger','power']),
            chargingCue:t('Der Akku lädt. Mit welcher Taste schaltest du den Laptop ein?', 'The battery is charging. Which button turns the laptop on?', 'بدأ شحن البطارية. أيّ زرّ يشغّل الحاسوب؟', 'Батарея заряжается. Какая кнопка включает ноутбук?') },
          t('Zuerst braucht der Laptop Energie. Suche das Steckerbild.', 'The laptop needs power first. Find the plug.', 'يحتاج الحاسوب إلى طاقة أولًا. ابحث عن القابس.', 'Сначала ноутбуку нужна энергия. Найди штекер.'),
          t('Der Akku lädt. Auf dem Bildschirm erscheint der Schreibtisch.', 'The battery is charging and the desktop appears.', 'بدأ شحن البطارية وظهر سطح المكتب.', 'Батарея заряжается. На экране появился рабочий стол.')),
      ]),
    stage('computer-pointer', t('Dateien mit der Maus bewegen', 'Move files with the mouse', 'نقل الملفات بالفأرة', 'Перемещение файлов мышью'),
      t('Die Arbeitsfläche auf dem Bildschirm heißt Desktop. Hier liegen eine Notiz und ein Ordner für deine Dateien.', 'The workspace on the screen is called the desktop. On it are a note and a folder for your files.', 'تسمى مساحة العمل على الشاشة سطح المكتب. تجد عليها ملاحظة ومجلدًا لملفاتك.', 'Рабочая область на экране называется рабочим столом. На нём лежат заметка и папка для файлов.'),
      ['einstieg-1-1', 'einstieg-1-2', 'einstieg-2-2'], [
        step('computer-move', t('Eine Datei in einen Ordner legen', 'Move a file into a folder', 'انقل ملفًا إلى مجلد', 'Переместить файл в папку'),
          t('Notiz in den Ordner legen', 'Put the note in its folder', 'ضع الملاحظة في المجلد', 'Положить заметку в папку'),
          t('Klicke einmal auf die Datei notiz.txt, um sie auszuwählen. Klicke dann auf „Mein Heft“, um die Notiz dort abzulegen.', 'Click the file notiz.txt once to select it. Then click My notebook to put the note there.', 'انقر مرة واحدة على الملف notiz.txt لتحديده. ثم انقر على «دفتري» لوضع الملاحظة فيه.', 'Щёлкни один раз по файлу notiz.txt, чтобы выбрать его. Затем щёлкни по папке «Моя тетрадь», чтобы положить в неё заметку.'),
          desk, { ...sequence([note,folder], ['note','folder']), gesture:'move' },
          t('Die Datei ist das Blatt. Das Ziel ist der Ordner.', 'The file is the sheet. The folder is its destination.', 'الورقة هي الملف. والمجلد هو وجهته.', 'Лист обозначает файл. Папка — его новое место.'),
          t('Jetzt liegt notiz.txt im Ordner „Mein Heft“. Der Inhalt ist beim Verschieben erhalten geblieben.', 'notiz.txt is now in My notebook. Moving it preserved its contents.', 'أصبح notiz.txt في مجلد «دفتري». وبقي محتواه كما كان.', 'Теперь notiz.txt лежит в папке «Моя тетрадь». Содержимое файла сохранилось.')),
      ]),
    stage('computer-keys', t('Text mit der Tastatur bearbeiten', 'Edit text with the keyboard', 'تحرير النص بلوحة المفاتيح', 'Редактирование текста с клавиатуры'),
      t('Die geöffnete Textdatei enthält einen kleinen Schreibfehler.', 'Your open text file contains a small typing mistake.', 'في الملف النصي المفتوح خطأ صغير.', 'В открытом текстовом файле опечатка.'),
      ['einstieg-1-3', 'einstieg-2-3', 'einstieg-2-4'], [
        step('computer-edit', t('Eine Ziffer im Text ersetzen', 'Replace a digit in a note', 'استبدل رقمًا في الملاحظة', 'Заменить цифру в заметке'),
          t('Zahl in der Notiz ändern', 'Change the number in the note', 'غيّر الرقم في الملاحظة', 'Исправить цифру в заметке'),
          t('Auf dem Foto steht der Name des Raumschiffs. Auf deiner Notiz ist die Ziffer falsch. Tippe hinter die 1, lösche sie und schreibe die Ziffer vom Foto. Speichere die Datei.', 'The photo shows the spacecraft’s name. The digit in your note is wrong. Tap after the 1, erase it and type the digit from the photo. Save the file.', 'تُظهر الصورة اسم المركبة. الرقم في ملاحظتك خطأ. اضغط بعد الرقم 1 وامسحه واكتب الرقم الظاهر في الصورة، ثم احفظ الملف.', 'На фото видно название корабля. В твоей заметке перепутали цифру. Нажми после единицы, сотри её и введи цифру с фотографии. Сохрани файл.'),
          'notiz.txt', typing('Luna 1', ['Luna 7'], 'notiz.txt'),
          t('Setze den Cursor hinter die 1, drücke Rücktaste und tippe 7.', 'Put the cursor after 1, press Backspace, then type 7.', 'ضع المؤشر بعد 1 واضغط مفتاح الحذف للخلف ثم اكتب 7.', 'Поставь курсор после 1, нажми Backspace и набери 7.'),
          t('Auf deinem Blatt steht jetzt Luna 7. Du kannst es als notiz.txt mitnehmen.', 'Your note now reads Luna 7. You can take it with you as notiz.txt.', 'أصبحت الملاحظة Luna 7. يمكنك حفظها باسم notiz.txt.', 'Теперь в заметке написано Luna 7. Её можно сохранить как notiz.txt.')),
      ]),
    stage('computer-find', t('Gespeicherte Dateien finden', 'Find saved files', 'العثور على الملفات المحفوظة', 'Поиск сохранённых файлов'),
      t('Das Fenster ist zu. Du kennst noch den Ordner und den Namen deiner Datei.', 'The window is closed. You remember the folder and the name of your file.', 'النافذة مغلقة. ما زلت تذكر المجلد واسم الملف.', 'Окно закрыто. Ты помнишь папку и имя файла.'),
      ['einstieg-1-4', 'einstieg-2-2', 'einstieg-2-3'], [
        step('computer-open', t('Eine Textdatei im Ordner öffnen', 'Open a text file in a folder', 'افتح ملفًا نصيًا داخل مجلّد', 'Открыть текстовый файл в папке'),
          t('Gespeicherte Notiz öffnen', 'Open the saved note', 'افتح الملاحظة المحفوظة', 'Открыть сохранённую заметку'),
          t('Du hast deine Notiz vorhin abgelegt. Finde sie wieder und öffne sie.', 'You put your note away earlier. Find it again and open it.', 'وضعت ملاحظتك في مكانها من قبل. اعثر عليها وافتحها.', 'Ты уже убрал заметку в папку. Найди её снова и открой.'),
          t('Schreibtisch / Mein Heft / notiz.txt', 'Desktop / My notebook / notiz.txt', 'سطح المكتب / دفتري / notiz.txt', 'Рабочий стол / Моя тетрадь / notiz.txt'),
          sequence([note, item('photo','🌄','foto.jpg'), folder], ['folder','note']),
          t('Lies den Pfad von außen nach innen. Der Ordner umschließt die Datei.', 'Read the path from the outside in. The folder contains the file.', 'اقرأ المسار من الخارج إلى الداخل. الملف موجود داخل المجلد.', 'Читай путь снаружи внутрь. Файл лежит в папке.'),
          t('Die Notiz ist wieder offen. Ihr Dateiname und ihr Ordner haben dich zu ihr geführt.', 'Your note is open again. Its filename and folder showed you where to find it.', 'فتحت الملاحظة مجددًا بفضل اسم الملف ومجلده.', 'Заметка снова открыта. Найти её помогли имя файла и папка.')),
      ]),
    stage('computer-access', t('Bildschirm einstellen und Dateien sichern', 'Adjust the display and back up a file', 'ضبط الشاشة ونسخ ملف احتياطيًا', 'Настройка экрана и копирование файлов'),
      t('Am nächsten Platz wünschen sich zwei Menschen unterschiedliche Einstellungen.', 'Two people at the next desk want different settings.', 'طلب شخصان في المقعد المجاور إعدادات مختلفة.', 'За соседним столом два человека попросили разные настройки.'),
      ['einstieg-1-2', 'einstieg-1-5', 'einstieg-8-4', 'einstieg-2-1', 'einstieg-2-5', 'einstieg-8-1'], [
        step('computer-scale', t('Zeigergröße und Helligkeit ändern', 'Adjust pointer size and brightness', 'غيّر حجم المؤشر وسطوع الشاشة', 'Изменить размер указателя и яркость'),
          t('Zeiger vergrößern', 'Make the pointer bigger', 'كبّر المؤشر', 'Увеличить указатель'),
          t('Stell den Zeiger auf 3 und die Helligkeit auf 2. Bewege den Pfeil über deine Notiz und vergleiche.', 'Set pointer size to 3 and brightness to 2. Move the pointer across your note and compare.', 'اضبط حجم المؤشر على 3 والسطوع على 2. حرّك المؤشر فوق ملاحظتك وقارن.', 'Установи размер указателя на 3, а яркость на 2. Проведи указателем над заметкой и сравни.'),
          t('🖱 1 / 4   ·   ☀ 4 / 4','🖱 1 / 4   ·   ☀ 4 / 4','🖱 ١ / ٤   ·   ☀ ٤ / ٤','🖱 1 / 4   ·   ☀ 4 / 4'),
          { ...dials([dial('pointer',t('Zeigergröße', 'Pointer size', 'حجم المؤشر', 'Размер указателя'),1,4,1), dial('light',t('Helligkeit', 'Brightness', 'السطوع', 'Яркость'),1,4,4)],{pointer:3,light:2}), instrument:'display' },
          t('Der erste Regler vergrößert den Zeiger. Der zweite regelt das Licht.', 'The first control resizes the pointer. The second adjusts the light.', 'الأول يغيّر حجم المؤشر، والثاني يضبط الضوء.', 'Первый регулятор меняет указатель. Второй отвечает за свет.'),
          t('Der Zeiger ist größer und die Helligkeit niedriger. Beide Werte lassen sich einzeln anpassen.', 'The pointer is larger and the screen dimmer. Each setting can be changed independently.', 'كبر المؤشر وخفّ السطوع. يمكن ضبط كل منهما على حدة.', 'Указатель стал крупнее, экран темнее. Эти настройки независимы.')),
        step('computer-backup', t('Eine Datei auf USB kopieren', 'Copy a file to a USB drive', 'انسخ ملفًا إلى ذاكرة USB', 'Скопировать файл на флешку'),
          t('Notiz auf USB kopieren', 'Copy the note to a USB drive', 'انسخ الملاحظة إلى ذاكرة USB', 'Скопировать заметку на флешку'),
          t('Lege eine zweite Notiz auf dem USB-Stick ab. Das Original soll in deinem Heft bleiben.', 'Put a second copy of the note on the USB drive. Keep the original in your notebook.', 'ضع نسخة ثانية من الملاحظة على ذاكرة USB. احتفظ بالأصل في دفترك.', 'Положи копию заметки на флешку. Оригинал должен остаться в тетради.'),
          '📄 notiz.txt   ·   USB',
          objects([item('paste','📋',t('Auf USB einfügen','Paste on USB','لصق على USB','Вставить на USB')),item('rename','✎',t('Umbenennen','Rename','تغيير الاسم','Переименовать')),item('copy','▣',t('Kopieren','Copy','نسخ','Копировать'))], ['copy','paste']),
          t('Eine Kopie kommt in die Zwischenablage. Einfügen legt sie am Ziel ab.', 'Copy places the item on the clipboard. Paste puts it at the destination.', 'يضع النسخ العنصر في الحافظة، ويضعه اللصق في الوجهة.', 'Копирование помещает файл в буфер, вставка создаёт копию в выбранном месте.'),
          t('Eine Ausgabe liegt im Heft und eine auf dem Stick.', 'One copy is in your notebook and one is on the USB drive.', 'أصبحت لديك نسخة في الدفتر وأخرى على ذاكرة USB.', 'Одна копия в тетради, другая на флешке.')),
      ]),
  ]
};
