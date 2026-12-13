# Wissensatlas und frühere Lernwege

Eine eigene Lektion braucht eine fachlich begründete neue Einsicht, Fähigkeit,
Beziehung oder Perspektive. Hält der Unterschied auch dann, wenn man Namen,
Zahlen, Farben und Sprachen austauscht? Können Lernende etwas erklären, das
mit der vorigen Einsicht allein offenblieb? Jede neue Station soll diese
Fragen an einem konkreten Gegenstand beantworten. Das langfristige Ziel von
über tausend Erkenntnissen ist keine Produktionsquote.

## Vom Beobachten zum Erklären

Die erste Ansicht zeigt einen kurzen Auftrag und genau einen Versuch.
Auf dem Kreis lässt sich der Punkt mit Finger oder Maus bewegen. Ein Tipp
auf den gestrichelten Ring genügt ebenfalls. Mit den Pfeiltasten bewegt
man sich um ein Grad, mit Bild auf und Bild ab um 15 Grad. Pos1 und Ende
springen zu den Grenzen des aktuellen Schritts. Bis zur Vierteldrehung
bleibt die Kurve verborgen. Erst „Höhe aufzeichnen“ öffnet die Spur.
Abspielen ist freiwillig und lässt sich jederzeit anhalten.

Bei Versuchen mit mehreren Größen wechselt „Weiter“ die aktive Größe.
Ein kurzer Hinweis im Bild hängt vom tatsächlichen Modellzustand ab.
„Warum?“ öffnet die Erklärung. „Genauer hinschauen“ zeigt anschließend
Formel und Quelle. Im Menü sind Fachwechsel, Vergleichswerte, eigene Frage,
Anschlussversuche, Archiv und die gewohnte Navigation jederzeit zugänglich.
Ein Themenwechsel verwirft den temporären Vergleich und die eigene Frage.
Dieser Versuch schreibt weder Abschlüsse noch Notizen in ein Profil.

Unter `#wissen/kreis` bleiben der Punkt und die Kurve durch dieselbe Höhe
verbunden. Nach 360° fällt die Position mit dem Anfang zusammen. Die Spur
behält trotzdem den Verlauf. Bei 30° und 150° reichen gleiche Höhen nicht,
um die Seite des Kreises zu bestimmen. In der Musik entsteht durch
Überlagerung eine neue Kurvenform. In der Informatik stellt sich die Frage,
welche Wellen eine Folge von Messungen überhaupt unterscheiden kann.

Für neue Stationen in `gratis-lernen/catalog/discoveries.mjs` einen Versuch,
eine prüfbare Erklärung, eine Vertiefung mit Voraussetzungen und Grenzen,
eine Fachquelle und passende Folgefragen in den vier Campussprachen angeben.
Beobachtung, Geschichte oder Anwendung gehören dorthin, wo sie den
Zusammenhang verständlicher machen. Wenn verschiedene Modelle dieselbe
Beobachtung erklären, eine Probe anbieten, an der sie sich unterscheiden.
Die Zeichnung und ihre Werte kommen aus `discovery-models.mjs`.
Für jede neue Rechenregel Vergleichswerte und Grenzfälle von Hand herleiten.
Mindestens eine Person sollte die Erklärung später auf einen unbekannten
Fall übertragen können. Bis es dafür Beobachtungen gibt, bleibt Lernerfolg offen.

## Wege und Lernstände

- Der Wissensatlas benötigt weder Anmeldung noch richtige Antwort. Der
  Vergleichsstand und die eigene Frage bleiben in der offenen Ansicht.
- Die 13 Werkstätten bieten einen direkten Anschluss an eine neue Frage.
  Die freiwillige Transferaufgabe ist weiter Voraussetzung für die Urkunde.
- `#read/<id>/frei` und `#read/<id>/portal-frei` erlauben die freie Auswahl
  der Abschnitte. Antworten lassen sich begründet aufklappen. Die normalen
  Übungswege behalten ihre Prüfungen. Freies Lesen vergibt keine Nachweise.
- `#archiv` führt zu früheren Stationsheften und Lesetexten. Die ursprüngliche
  ID bleibt Schlüssel für persönliche Notizen und Lernstände. Die Hauptkarte
  verwendet je gemeinsamer Ersatzfassung den ersten Eintrag des Katalogs.
  Eine Suche nach alter ID und die direkte Adresse bleiben gültig.
- Die historischen Portalvarianten bleiben als Ausgaben einer Station
  erreichbar. Auch eine wiederholte Quizfrage schafft kein neues Lernziel.

## Redaktionelle Prüfung

Mit Node 24 im Projekt ausführen. Die Ausgabeordner liegen außerhalb der Website.

```sh
node werkzeug/pruefe-lerninhalt.mjs ../lernstand-pruefung
node werkzeug/pruefe-lernszenen.mjs ../lernstand-pruefung
node --test gratis-lernen/discoveries.test.mjs
```

Der zweite Lauf benötigt die lokale Chromium-Testumgebung des Projekts.
Die Prüfungen verwenden Testprofile. Persönliche Lernstände werden weder
eingelesen noch übertragen.

| Ebene | Auswertung | Offene Grenze |
| --- | --- | --- |
| Funktion | Bedienung, Wiederaufnahme, Rückmeldung und Ablehnung von Falscheingaben | Browser und Testzustände begrenzen die Aussage |
| Fachlichkeit | Lösungen, Erklärungen und Optionen je Sprache, nachgerechnete Fälle, gesonderte Referenztests für Modelle und Transfer | Für jeden verbleibenden Sachclaim sind Fachprüfung und Quelle separat nötig |
| Eigenständigkeit | Gleiche Lesefassungen, wiederholte Werkzeuge, Fragen und Erklärungen, fachlicher Vergleich ähnlicher Einstiege | Eine Textabweichung beweist keinen neuen Gedanken |
| Lernerfolg | Neue Aufgabe, begründete Erklärung, spätere Anwendung | Bisher keine Untersuchung mit Lernenden |

`Katalog.json` enthält den deutschen Einstieg und eine Beispielerklärung pro
Eintrag sowie die Fundstellen der Fragen. Die Sprachansichten haben je einen
Digest. Fehlende Wörter einer Übersetzung können deutsche Abschnitte ergeben.
Die Kennzahl zählt fehlende Wortverweise. Der Browserbericht zählt stattdessen
die tatsächlich markierten deutschen Abschnitte je Lese-ID.

Für die Sichtung werden deutsche Titel, Aufgaben, Erläuterungen und verfügbare
Lesetexte paarweise verglichen. TF-IDF gewichtet seltene Wörter stärker,
Zahlen werden ausgeblendet. Ab Kosinusähnlichkeit 0,58 erscheint das Paar
in der Sichtungsliste. Das ist eine Suchhilfe. Sie kann Paraphrasen verfehlen
und verwandte, eigenständige Inhalte zusammenbringen. Für die Archivierung
sind eine gemeinsam zugewiesene Ersatzfassung und übereinstimmende Inhalte in
allen vier Sprachen maßgeblich. Eine Änderung in nur einer Sprache muss erneut
geprüft werden. Die Archivregel löscht keine Quelldatei.

Beim ersten Durchlauf blieben drei ähnliche Paare getrennt. Das Bit-Quiz
wiederholt das Zählen und bleibt eine Übung. Die Gestaltung von Karten und
Seitenfuß sowie die Darstellung von Handzeichen und die Gewinnregel haben
jeweils verschiedene Ziele. Für 24 bestehende Kapitel wurden die praktischen
Versuche überarbeitet. Bei 37 Leseeinstiegen ist ein mehrfach verwendetes
Recheninstrument gekennzeichnet. Die Zahl der IDs wird nicht als Zahl
eigenständiger Erkenntnisse ausgegeben.

## Versuche im Lernuniversum

Im Kurs „Daten und Ergebnisse prüfen“ beginnt jede der 24 Aufgaben mit einem
Gegenstand oder einer konkreten Beobachtung. Beim Wasser verteilt der Regler
eine feste Menge auf zwei Becher. Beim Dateivergleich lässt sich die Herkunft
getrennt vom Inhalt prüfen. Zurücksetzen verwirft den Versuch. Erst die
gesonderte Antwort kann den bisherigen Lernstand erweitern.

An jeder geprüften Probe bleibt erkennbar, ob sie den Grenzwert erreicht
oder ob die Messung fehlt. Dateikopien liegen bei ihrer ursprünglichen
Messung. Beim Neustart im letzten Versuch wählt man zwischen zwei Versionen.
Eine falsche Wahl zeigt einen Hinweis und lässt beide Versionen zum Vergleich
stehen. Die Rücknahme ist ein eigener Schritt.

In 108 vorhandenen Lesekapiteln öffnet sich ein kurzer Versuch. Der Regler
einer Tangente verändert etwa den Berührpunkt, der einer Sekante den zweiten
Punkt. Die weitere Übung und die Lesefassung sind getrennt erreichbar.
Manche Folgeübungen verwenden dasselbe Rechenmodell. Für Quizfragen bleiben
die Positionen der Antworten und die Schlüssel für gespeicherte Versuche
erhalten. Tags in der Frage erscheinen als Text.

Die 38 Übungsstationen mit Auswahlfragen verwenden 53 Vergleiche. Bei der
zweiten Spiegelung kommt der Punkt zum Start zurück. Der erste Weg bleibt
eingezeichnet. Die 13 anderen Stationen mit eigenen Werkstätten behalten ihre
Rechenziele.

Mit `node werkzeug/pruefe-lernszenen.mjs <Ausgabeordner>` prüft der
Browserlauf den sichtbaren Arbeitsauftrag, die Änderung im Versuch, die
bisherige Folgeaufgabe und das Wiederöffnen. Die Auswertung trennt aktuelle
Einstiege, frühere Kennungen und Portalvarianten. Unterschiedliche Einstiege
belegen allein weder unterschiedliche Lernziele noch Lernerfolg.
