# Alten Lernstand zu gratis-lernen.de mitnehmen

## Vom bisherigen Lernstudio auf die neue Domain

1. Öffne das bisherige Lernstudio in dem Browser und Profil, mit dem du gelernt hast. Wenn du noch einen Python- oder JavaScript-Entwurf offen hast, benutze denselben Tab. Bei einem E-Mail-Konto öffnest du dort zunächst dein eigenes Profil.
2. Wähle im alten Lernprofil **Umzugsdatei herunterladen**. Die Datei enthält deine ausgewählten Profildaten und die Arbeit dieses Gasts oder Kontos. Eigene Entwürfe und Marketingtexte stehen darin im Klartext.
3. Öffne das **lokale Profil** auf gratis-lernen.de. Entscheide dort, ob der Stand zum Gastprofil oder zum ausdrücklich mit der Wallet geöffneten Profil gehören soll. Wähle die JSON-Datei über die Funktion zum Wiederherstellen aus.
4. Bekannte Lektionsabschlüsse erscheinen im Fortschritt. Unter **Zusatzdaten aus dem früheren Lernstudio** kannst du archivierte Einträge einzeln wieder herunterladen. Unter **Verschlüsselte Sicherung** kannst du anschließend eine passwortgeschützte Kopie des gesamten neuen Profils speichern.

Die bisherige Schaltfläche **Sicherung herunterladen** funktioniert weiterhin. Eine damit früher gespeicherte Datei lässt sich direkt in das neue Profil einlesen. Für Daten, die das alte Format ausgelassen hat, benötigst du den Umzugsdownload aus dem ursprünglichen Tab oder eine separat gespeicherte Datei.

## Was wird übernommen?

| Quelle | Ergebnis |
| --- | --- |
| Altes Lernstudio oder früheres Lernportal, gespeicherte Profil-JSON | Bekannte abgeschlossene Lektions-IDs werden zusammengeführt. Frühere Bestnoten, die letzte Lektion und lesbare inzwischen unbekannte Abschluss-IDs bleiben im Archiv. Alte Profilgestaltung einschließlich Tierchen und Zubehör bildet, soweit vollständig enthalten, einen gesonderten Archiveintrag. |
| Ankunft in der Sternenbucht | Die gespeicherten Stations-IDs des gewählten Gasts oder Kontos bleiben als Expeditionsdatensatz erhalten. |
| Früheres Code-Labor | Der neue Umzugsdownload übernimmt die im aktuellen Tab gespeicherten Python- und JavaScript-Texte. Je Sprache gelten bis zu 50.000 UTF-16-Codeeinheiten. Das Archiv gibt den Text als lokale Daten zurück. |
| Marketingwerkstatt | Produktbrief mit seinen sechs Eingabefeldern, Titel und Beschreibung der Suchvorschau sowie die einzelnen Checklisten bleiben erhalten. |
| Wissensbrücke | Eine vorhandene Lernnotiz im Format `lernstudio.learning-packet.v1` kannst du separat wiederherstellen. Titel, Beobachtung, Frage und Quellenhinweis bleiben zusammen. Die frühere Wissensbrücke zeigte die geöffnete Datei im Tab. |
| Russischer Elternkurs | Unter **Помощь → Сохранить файл прогресса** wird eine eigene JSON-Datei erstellt. Das neue Profil archiviert Kursabschlüsse, Leseposition mit Schritt, Textgröße und Thema. Bei derselben Herkunft ist auch eine gültige frühere Sicherung mit Endung `.previous` einzeln übernehmbar. |

Auf derselben Webherkunft findet **Lokale Zusatzdaten übernehmen** die vorgesehenen alten Gästedaten, darunter aktive generationengebundene Abschluss- und Bestnotenmarken. Für den Umzug von einer anderen Domain ist die Datei erforderlich. Die neue Website greift dazu weder auf Sitzungen noch auf Konten des alten Portals zu.

Ein Entwurf, der nur im inzwischen geschlossenen Tab stand, braucht eine bereits gesicherte Kopie. Das betrifft auch flüchtige Texte im Hypothesen-Arbeitsblatt und im früheren Community-Formular. Das alte E-Mail-Konto bleibt ein eigener Zugang. Wallet-Adresse, Zugangsschlüssel und Sitzungstoken gehören nicht zur Umzugsdatei. Marketingdaten aus der alten Portalversion mit dem Schlüssel `ls_mktg` lassen sich auf derselben Webherkunft übernehmen. Der ursprüngliche Standarddownload dieser Portalversion enthielt sie nicht.

## Prüfstand

Ein lokaler Chrome-Test verwendete zwei getrennte Webherkünfte. Im alten Studio löste der Profilknopf einen echten Dateidownload aus. Im neuen Profil wurden daraus ein Lektionsabschluss, ein Python-Entwurf, ein Marketingbrief und die Expeditionsstation wiederhergestellt. Die Profiltests prüfen zusätzlich zwei gleichzeitig vorhandene Generationen, einen separaten Kontofremd-Datensatz, eine Unicode-Lektionskennung, Einmalübernahme bei Wiederholung und Abweisung einer beschädigten Datei. Lokal ausführbar mit `node --test gratis-lernen/profile.test.mjs`.
## Wenn du bereits das neue Lernspiel auf GitHub Pages genutzt hast

Öffne im selben Browser die [Rettungsseite auf der bisherigen Adresse](https://juri-halveth.github.io/lernstudio/gratis-lernen/umzug.html). Die beiden früheren GitHub-Projektpfade teilen sich denselben Webursprung. **„Gastprofil öffnen“** zeigt deinen dort gespeicherten Stand. **„Wallet-Profil öffnen“** fordert eine frische lokale Signatur der ausgewählten Wallet an. Auch bei derselben Wallet hat die neue Domain einen eigenen Browserspeicher.

Wähle die Klartextkopie oder gib für die verschlüsselte Kopie eine neue Passphrase ein. Öffne anschließend auf [gratis-lernen.de](https://gratis-lernen.de/#profile) das gewünschte Zielprofil. Bei einer verschlüsselten Kopie öffnest du **Verschlüsselte Sicherung**, gibst die Passphrase ein und wählst **Verschlüsselte Datei wiederherstellen**. Für ein Wallet-Ziel bestätigst du dort erneut die Anmeldung. Abschlussmarken werden zusammengeführt. Als veraltet erkannte Lektionskennungen bleiben im Archiv. Name, Erscheinungsbild und private Profil-ID stammen nach der Wiederherstellung aus deiner gewählten Kopie.

**Ältere Gästedaten ansehen** bietet auf der Rettungsseite die vorhandenen und lesbaren Altdateien einzeln zum Download an. Ein Codeentwurf in `sessionStorage` ist tabgebunden. Öffne die Rettungsseite dazu im betreffenden alten Tab. Bei einem E-Mail-Konto mit ausschließlich serverseitigem Stand brauchst du weiterhin dessen bisherigen authentifizierten Export oder eine vorhandene Sicherung. Der Pages-Retter öffnet weder E-Mail-Sitzungen noch fremde Kontocaches. Eine reine Weiterleitung bietet für solche Konten keinen Ersatz.

Die Rettungsseite sendet die Dateien nicht an die neue Domain. Sie liest Daten erst nach deiner Auswahl und schreibt nicht in den alten Profilspeicher. Wenn du bereits eine passende Datei hast, kannst du sie auch ohne die Rettungsseite direkt am Ziel wiederherstellen.

## Wann darf die alte Studio-Adresse umziehen?

Das ursprüngliche `studio.html` bietet Inhabern eines alten E-Mail-Kontos den angemeldeten Zugriff auf ihren serverseitigen Lernstand. Deshalb stoppt der manuelle Pages-Auftrag `replace-existing-pages` vor dem Ersetzen der Website. Seine Vorschau, die Dateien zur lokalen Profilrettung und die Auslieferung der neuen Domain lassen sich unabhängig davon prüfen.

Für eine spätere Freigabe muss ein berechtigter Kontoinhaber am vorgesehenen Ersatzweg einen zuvor ausschließlich serverseitig gespeicherten Lernstand mit regulärer Anmeldung exportieren und im neuen lokalen Profil vollständig wiederfinden. Die Prüfung umfasst die Kontozuordnung und eine erneute Anmeldung bei abgelaufener Sitzung. Der geprüfte Weg und sein Ergebnis gehören in die Änderung, die die Sperre ablöst. Persönliche Lerninhalte, E-Mail-Adressen und Sitzungsdaten bleiben beim Kontoinhaber.

Der lokale Browsertest `werkzeug/browser-pages-umzug.py` verwendet zwei getrennte Loopback-Webursprünge und ein ausschließlich für diesen Test erzeugtes Wallet. Er prüft richtige Antworten im Lernspiel, Änderungen im Profileditor, Downloads, Import, Neuladen und die erneute Signatur. Vor und nach dem Vorgang vergleicht er den gesamten Ausgangsspeicher. Die separate Prüfung der tatsächlich veröffentlichten Einstiegspfade gehört zum Hostingwechsel.
