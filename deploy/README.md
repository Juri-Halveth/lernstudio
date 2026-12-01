# Gratis lernen bei ALL-INKL

Die Lernplattform wird unter **https://gratis-lernen.de/** betrieben. Das
einzige Quellrepository ist **https://github.com/Juri-Halveth/lernstudio**.

## Domainpaket bauen

Mit Node 24, Python 3.11+ und Git:

```sh
npm ci --ignore-scripts
npm run build
python werkzeug/package-gratis-lernen.py
```

Das installierbare Archiv liegt unter `artifacts/gratis-lernen.de.zip`.
Die Dateien stammen aus der Positivliste in `werkzeug/gratis-files.js`.
Der Prüfer kontrolliert Lerninhalte, lokale Lesepfade, Original-Quellstand
und Offline-Inventar.

## Freigabe und Auslieferung

Ein Push nach main startet `.github/workflows/domain.yml` und stellt das
geprüfte Artefakt **gratis-lernen-de** bereit. **Run workflow → package**
erzeugt diese ZIP auch auf Anforderung. **Run workflow → publish** auf
main veröffentlicht nach bestandenen Prüfungen auf dem Webspace. Für
automatische Lieferungen nach jedem freigegebenen Hauptzweigstand die
Repository-Variable `GRATIS_LERNEN_AUTODEPLOY=enabled` setzen.

Im GitHub-Environment `gratis-lernen.de` liegen die Zugangsdaten des auf diese Domain
beschränkten FTP-Kontos als `GRATIS_FTPS_LOGIN` und `GRATIS_FTPS_PASSWORD`.
Die Variablen `GRATIS_FTPS_HOST`, `GRATIS_FTPS_DIRECTORY`,
`GRATIS_FTPS_ACCOUNT_SCOPE=gratis-lernen.de-only` und `APACHE_BASELINE_SHA256`
beschreiben Ziel und geprüften Anfangszustand. Der lesende Befehl `plan`
liefert den Digest der ursprünglichen Apache-Konfiguration.

Vor der ersten Publikation müssen die FTPS-Startdatei, die HTTPS-Startdatei von
gratis-lernen.de und die von www.gratis-lernen.de bytegleich sein. Anschließend
prüft der Publisher mit einer einmaligen temporären Datei die echte Zuordnung
beider Webadressen. Der Aufbau verwendet FTPS mit verifiziertem
Serverzertifikat und geschütztem Datenkanal. Jede Datei im versionsgebundenen
Release-Verzeichnis wird per HTTPS zurückgelesen. Für die Umschaltung fügt der
Publisher die eigenen HTTPS-Routen hinter der bestehenden Apache-Konfiguration
ein und ersetzt diese Datei per FTP-Rename. Beide Adressen liefern danach
den neuen Einstieg und den passenden Beleg unter `/gratis-lernen/release.json`.
Bei einer fehlgeschlagenen Live-Gegenprobe stellt er den unmittelbar vorherigen
Stand wieder her und prüft beide Einstiege erneut.

Frühere Release-Verzeichnisse und die ursprüngliche Startdatei bleiben erhalten.
Ein früheres geprüftes Archiv kann über den Publisher aus dem passenden Checkout
wieder aktiviert werden. Rückkehr zur ersten Startseite ist auch möglich, indem
der Betreiber ausschließlich den erzeugten Abschnitt am Dateiende zwischen
`# BEGIN HALVETH GRATIS-LERNEN 1` und `# END HALVETH GRATIS-LERNEN 1` entfernt.
Für die GitHub-Steuerung braucht kein Heimrechner zu laufen.

Der öffentliche Beleg nennt Quellcommit, Quellzustand (`COMMIT` oder
`BASE_WITH_LOCAL_CHANGES`), Ausgabeort (`domain` oder `pages`),
`indexSha256` für die jeweiligen Startseitenbytes sowie `editionSha256`.
Letzteres ist der SHA-256 der UTF-8-Kodierung einer kompakten JSON-Liste
aus nach Pfad sortierten Tripeln `[Pfad,SHA-256,Bytelänge]` aller
Lerneditions-Dateien einschließlich ihrer Startseite. Der Beleg selbst
bleibt als nachgelagerte Datei aus dieser Liste heraus.

## Umzug der früheren Webadressen

Der reguläre Build liefert das Lernspiel ausschließlich für ALL-INKL.
`.github/workflows/umzug.yml` wird separat von Hand gestartet.
Bei **preview** entstehen zwei kleine Überleitungspakete für die bestehenden
Projektadressen. Sie bieten den neuen Einstieg, eine lokale Profilrettung und
den Abbau alter Offline-Worker.

**replace-existing-pages** prüft die bereits bestehende Lernstudio-Adresse
und die Domain-ZIP zum aktuellen Git-Hauptzweig. Von gratis-lernen.de ruft
der Workflow jede öffentliche Paketdatei und für jede `index.html` auch die
Verzeichnisadresse per HTTPS ab. Dazu gehören die Startseite unter `/`,
der Versionsbeleg und alle JavaScript-Module. Jede Antwort muss innerhalb
der archivierten Dateigröße bytegenau passen. Die Apache-Konfiguration
`gratis-lernen/.htaccess` ist serverintern. Eine fehlende oder abweichende
öffentliche Datei stoppt die Umschaltung und die vorhandene Pages-Ausgabe bleibt erreichbar.
Beim bisherigen Portal kann das Artefakt **umzug-mein-lernportal** separat
dessen bisherige Veröffentlichung ablösen. Beide Umzugspakete stammen aus
diesem Quellrepository.

Direkt gespeicherte Lektionslinks behalten eine bekannte Ziellektion
und unterstützte Sprache. Liegen bereits lokale Lernstände vor, bleibt
die Exportauswahl auf der alten Herkunft sichtbar. Zugangscodes und
Sitzungstokens werden beim Wechsel verworfen. Vor der Abschaltung des
alten Kontozugangs die vorgesehenen persönlichen Exporte abschließen.

## Browserprüfung

`werkzeug/browser-expedition.cjs` prüft die geführte Sternenbucht auf sechs
Desktop-, Tablet-, Handy- und Querformatgrößen, echte Canvas-Pixel und Bewegung,
Antworten, Fortsetzen, Menü, Musik, reduzierte Animation und WebGL-Ersatzansicht.
Der Lernnotiz-Import wird mit synthetischen gültigen und ungültigen Dateien
geprüft. Anwendungsfremde, im Testbrowser beobachtete Antivirus-Injektion wird
nur in diesem Testkontext blockiert und separat gezählt; die Hostkonfiguration
bleibt unverändert. Ergebnisse liegen lokal unter
`research/2026-10-02-expedition/browser/`, Live-Tests unter `live/`.

`werkzeug/browser-learning-space.cjs` prüft fünf Bildschirmbreiten,
Gastzugang, Suche, Denkmodelle, JavaScript, Python, Abbruch und Zeitlimit.
Dazu wird das optionale Entwicklungspaket Playwright mit einem installierten
Chromium benötigt. `LERNSTUDIO_CHROME` kann den Pfad zu Chrome angeben.
`LERNSTUDIO_LIVE_BASE` wählt die Live-Adresse statt des temporären lokalen
Testservers. Screenshots und Ergebnisse landen ausschließlich lokal unter
`research/2026-10-02-learning-space/browser/`.
