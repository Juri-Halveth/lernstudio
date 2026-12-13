export const lessons = {
  orbit: [
    [
      "Wann geht der Satellit auf?",
      "When does the satellite rise?",
      "متى يظهر القمر الصناعي؟",
      "Когда взойдёт спутник?",
    ],
    [
      "Wie ein Schiff am Horizont verschwindet auch ein Satellit hinter der Erdkrümmung. Verschiebe die Zeit, bis der Strahl die Station erreicht.",
      "Like a ship on the horizon, a satellite disappears behind Earth's curve. Slide time until the beam reaches the station.",
      "يختفي القمر خلف انحناء الأرض مثل سفينة وراء الأفق. غيّر الوقت حتى تصل الحزمة إلى المحطة.",
      "Как корабль за горизонтом, спутник скрывается за кривизной Земли. Сдвинь время до появления луча.",
    ],
    [
      "Die Elevation ist der Winkel über dem lokalen Horizont. AOS und LOS markieren die Nulldurchgänge. Die Kurve zeigt einen Umlauf im momentanen Bezugssystem. Eine hohe Bahn kann unter dem Horizont liegen. Drehen der Kamera ändert daran nichts.",
      "Elevation measures the angle above the local horizon. AOS and LOS mark zero crossings. The curve shows one revolution in the current frame. Even a high orbit can be below the horizon. Rotating the camera cannot change that.",
      "الارتفاع الزاوي يقاس فوق الأفق المحلي. يحدّد AOS وLOS عبور الصفر. يمثّل المنحنى دورة في الإطار الحالي. قد يكون مدار مرتفع تحت الأفق مهما غيّرت الكاميرا.",
      "Угол места отсчитывается от местного горизонта. AOS и LOS отмечают пересечения нуля. Кривая показывает виток в текущей системе. Даже высокий спутник бывает под горизонтом при любом повороте камеры.",
    ],
    [
      "SGP4 prognostiziert aus mittleren Bahnelementen. Kepler benutzt dieselben Zahlen als Lehrnäherung. Der Abstand beider Lösungen ist kein gemessener Fehler. Erddrehung mit UTC ≈ UT1, ohne Polbewegung. Keine Telemetrie.",
      "SGP4 predicts from mean elements. Kepler reuses them in a teaching approximation. Their separation is not a measured error. Earth rotation assumes UTC ≈ UT1 and ignores polar motion. No telemetry.",
      "يعتمد SGP4 على عناصر متوسطة، ويستخدمها كبلر كتقريب للتعليم. الفرق بينهما ليس خطأ مقاسًا. نفترض UTC ≈ UT1 ونهمل حركة القطب. لا قياس عن بعد.",
      "SGP4 использует средние элементы, Кеплер трактует их приближённо. Расхождение не измеряет ошибку. UTC ≈ UT1, без движения полюса. Телеметрии нет.",
    ],
    ["Vallado · SGP4", "https://celestrak.org/publications/AIAA/2006-6753/"],
    ["CelesTrak · GP", "https://celestrak.org/NORAD/documentation/gp-data-formats.php"],
  ],
  radio: [
    ["Kommt das Signal durch?", "Will the signal get through?", "هل تصل الإشارة؟", "Дойдёт ли сигнал?"],
    [
      "Wie bei einer Taschenlampe zählt, wohin du zielst. Lass es bei 30 GHz regnen. Prüfe danach, ob der Satellit noch zu sehen ist.",
      "Like a torch, the antenna has to point the right way. Make it rain at 30 GHz. Can you still see the satellite?",
      "مثل المصباح، يحتاج الهوائي إلى توجيه دقيق. جرّب المطر عند 30 غيغاهرتز. هل ما زلت ترى القمر؟",
      "Как фонарик, антенну надо направить. Включи дождь при 30 ГГц. Спутник всё ещё виден?",
    ],
    [
      "Eine Sichtlinie kann trotz schlechter Funkreserve bestehen. Wasser absorbiert Mikrowellen. Freie Elektronen verzögern die Gruppe um 40,3 · STEC / (c f²). Verdopple f und vergleiche die Verzögerung. Sie sinkt auf ein Viertel. Die Dämpfung folgt anderen Gesetzen.",
      "The line of sight can persist after the radio fails. Water absorbs microwaves. Free electrons delay a group by 40.3 · STEC / (c f²). Double f to quarter this delay. Attenuation follows different laws.",
      "قد يبقى خط الرؤية عند فشل الاتصال. يمتص الماء الموجات الدقيقة. تؤخر الإلكترونات الحرة المجموعة بمقدار 40.3 · STEC / (c f²). مضاعفة التردد تخفّض التأخير إلى الربع، أما التوهين فيختلف.",
      "Видимость возможна и при потере связи. Вода поглощает микроволны. Задержка группы на электронах равна 40,3 · STEC / (c f²). Удвоение частоты уменьшает её вчетверо. Затухание зависит от других факторов.",
    ],
    [
      "Zwei getrennte Antriebe, angenommene QPSK-Schwelle 8 dB, je 10 Mbit/s, 20 MHz, 290 K. Regen bis 4 km, alte Gas- und Wolkennäherungen. VTEC über fünf Schalen bis zum Satelliten, gleicher Näherungswert für beide Stationen. Kein Wetterbericht.",
      "Two drives, assumed QPSK threshold 8 dB, each 10 Mbit/s, 20 MHz, 290 K. Rain to 4 km, legacy gas and cloud fits. Five VTEC shells truncated at the spacecraft, same proxy at both sites. Not a forecast.",
      "محركان مستقلان، عتبة QPSK مفترضة 8 dB، لكل وصلة 10 Mbit/s و20 MHz و290 K. مطر حتى 4 كم وتقريبات قديمة للغاز والسحب. خمس طبقات حتى القمر وقيمة VTEC تقريبية للموقعين. ليست نشرة طقس.",
      "Два привода, условный порог QPSK 8 дБ, по 10 Мбит/с, 20 МГц, 290 K. Дождь до 4 км, старые модели газов и облаков. Пять слоёв VTEC ограничены спутником, значение общее для двух станций. Это не прогноз погоды.",
    ],
    ["ESA · TEC", "https://gssc.esa.int/navipedia/index.php/Ionospheric_Delay"],
    ["NOAA · GloTEC", "https://www.swpc.noaa.gov/products/glotec"],
    ["ITU · P.838", "https://www.itu.int/rec/R-REC-P.838/en"],
  ],
  net: [
    [
      "Wo läuft das Paket entlang?",
      "Which way does a packet go?",
      "أي مسار تسلكه الحزمة؟",
      "Куда идёт пакет?",
    ],
    [
      "DNS ist wie ein Adressbuch. Der Brief geht danach zur Adresse und nicht durch das Adressbuch. Schalte den Cache ein und vergleiche den Weg der Daten.",
      "DNS is like an address book. The letter goes to the address, not through the book. Enable the cache and compare the data path.",
      "يشبه DNS دفتر العناوين. تذهب الرسالة إلى العنوان ولا تمر عبر الدفتر. فعّل التخزين المؤقت وقارن مسار البيانات.",
      "DNS похож на адресную книгу. Письмо идёт по адресу, а не через книгу. Включи кеш и сравни путь данных.",
    ],
    [
      "DE-CIX Frankfurt ist ein Austauschpunkt für Netze. Ein ISP stellt den Zugang bereit, ein Rechenzentrum beherbergt Systeme, ein Gateway verbindet Netze. Die 13 Root-Kennungen A–M haben verteilte Instanzen. Anycast verrät den Standort nicht. Ein RIS-Beobachter sieht einen BGP-Pfad für ein Präfix, keine Kabel.",
      "DE-CIX Frankfurt is an exchange for networks. An ISP provides access, a data centre hosts systems, a gateway connects networks. The 13 root identities A–M have distributed instances. Anycast does not identify a site. A RIS collector sees a BGP path for a prefix, not cables.",
      "DE-CIX فرانكفورت نقطة تبادل للشبكات. المزوّد يتيح الوصول، والمركز يستضيف الأنظمة، والبوابة تربط الشبكات. للهويات الجذرية A–M مثيلات موزّعة. لا يحدّد Anycast الموقع. يرى RIS مسار BGP لبادئة وليس الكابلات.",
      "DE-CIX Frankfurt — точка обмена трафиком. Провайдер даёт доступ, ЦОД размещает системы, шлюз связывает сети. У 13 имён A–M много экземпляров. Anycast не определяет место. RIS видит путь BGP для префикса, а не кабели.",
    ],
    [
      "Rheinland und Frankfurt sind Modellpunkte. Einfache Untergrenze für eine ideale Oberflächenfaser mit n = 1,47. Die Funkalternative über S1-01 transportiert nur simulierte 16 Byte zwischen Modell-Gateways mit festen Adressen. DNS-Ausfälle betreffen den separaten Namensversuch. Wartezeit und TTL bestimmen die Zustellung.",
      "Rhineland and Frankfurt are model points. One-way lower bound for ideal surface fibre at n = 1.47. The S1-01 radio alternative simulates 16 bytes between fixed-address gateways. DNS failures affect the separate name task. Waiting time and TTL determine delivery.",
      "الموقعان نموذجيان. حد أدنى لليف سطحي مثالي بمعامل 1.47 في اتجاه واحد. ينقل S1-01 افتراضيًا 16 بايت بين بوابتين ثابتتي العنوان. أعطال DNS تخص تجربة الاسم فقط. يحدّد الانتظار وTTL التسليم.",
      "Рейнская область и Франкфурт — модельные точки. Нижняя граница в одну сторону для идеального волокна по поверхности при n = 1,47. S1-01 моделирует передачу 16 байт между шлюзами по адресам. Сбой DNS касается только поиска имени. Доставку определяют ожидание и TTL.",
    ],
    ["DE-CIX", "https://www.de-cix.net/en/locations/frankfurt"],
    ["IANA · A–M", "https://www.iana.org/domains/root/servers"],
    ["RIPE · RIS", "https://stat.ripe.net/docs/data-api/api-endpoints/bgp-state"],
    ["IETF · DTN", "https://www.rfc-editor.org/info/rfc9171/"],
  ],
};
