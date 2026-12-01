# GitHub Pages

Öffentliche Website: https://juri-halveth.github.io/lernstudio/
Quellcode: https://github.com/Juri-Halveth/lernstudio

Keine eigene Domain, kein CNAME und kein FTP-Upload sind erforderlich.
GitHub Pages veröffentlicht die statischen Dateien. Python läuft im Browser.

## Gratis lernen auf der eigenen Domain

Der Haupteinstieg des Lernstudios öffnet das viersprachige Lernspiel unter
`gratis-lernen/`. Bestehende Lesezeichen mit Lektion, Kontorückruf oder
weiteren Parametern behalten ihre alte Oberfläche. Diese ist auch direkt als
`studio.html` erreichbar.

Für den Dokumentenstamm von **gratis-lernen.de** erstellt der Pages-Workflow
das separate Artefakt **gratis-lernen-de** mit einer installierbaren ZIP.
Lokal genügen `npm ci --ignore-scripts`, `npm run build` und mit Python 3.11+
`python werkzeug/package-gratis-lernen.py`. Der optionale letzte Parameter
wählt eine neue Zieldatei. Der Export vergleicht jede ausgelieferte Datei mit
dem Build. Die Positivliste steht in `werkzeug/gratis-files.js`.

Die ZIP in ein neues, leeres Webspace-Verzeichnis auspacken. Im
ALL-INKL-Kundenkonto die bisherige Zielzuordnung der konkreten Domain
festhalten, dann gratis-lernen.de diesem Verzeichnis zuordnen. Der alte
Dokumentenstamm bleibt als Rückweg verfügbar. Die bisherige Website und das
DNS können bis zur Umschaltung wie zuvor betrieben werden. Die Installation
benötigt statische HTTPS-Auslieferung mit JavaScript-MIME-Typ für `.mjs`.

Nach der Umschaltung `/`, `/?lang=ar`, `/gratis-lernen/`, einen direkten
Lektionslink und beide Labore auf der Domain prüfen. Anschließend den
gespeicherten lokalen Fortschritt nach einem Neuladen öffnen. Profile gehören
zum Browser und zur konkreten Herkunft der Seite. Das Profilmenü ermöglicht
die Übertragung per Datei zwischen den Veröffentlichungsorten.

### Automatisch nach einer freigegebenen Hauptzweigänderung veröffentlichen

Der Job `domain` in `.github/workflows/pages.yml` übernimmt die ZIP aus
demselben erfolgreichen Pages-Lauf. Die Repository-Variable
`GRATIS_LERNEN_AUTODEPLOY=enabled` schaltet ihn ein. Dafür dient ein auf
den Webordner von gratis-lernen.de begrenzter ALL-INKL-FTP-Zugang.
Im GitHub-Environment `gratis-lernen.de` liegen die Secrets
`GRATIS_FTPS_LOGIN` und `GRATIS_FTPS_PASSWORD`. Seine Variablen sind
`GRATIS_FTPS_HOST`, `GRATIS_FTPS_DIRECTORY`,
`GRATIS_FTPS_ACCOUNT_SCOPE=gratis-lernen.de-only` sowie
`APACHE_BASELINE_SHA256` für die vom Betreiber geprüfte bestehende
Webkonfiguration. Der lesende Befehl `plan` gibt deren Digest aus.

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

## Ablauf

1. `npm ci --ignore-scripts` und `npm run build`.
2. Die fünfzehn Prüfsuiten müssen bestehen. Der Build nimmt nur
   `werkzeug/public-files.js` in `website/` und `dist/` auf.
3. Der Pages-Workflow erstellt einen öffentlichen Quellstand- und Dateibeleg
   in `build-info.json` mit Commit und SHA-256 pro Datei.
4. Ein freigegebener Push nach `main` startet den Workflow
   `.github/workflows/pages.yml`. GitHub Pages muss als GitHub Actions
   konfiguriert sein.
5. Erst nach erfolgreichem Deployment die Live-Adresse, die Hashes und die
   Browserfunktionen prüfen. Ein grüner Build ist noch keine Live-Bestätigung.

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

## Vorhandene E-Mail-Konten

Der Zugang zu Lektionen benötigt kein Konto. Bestehende Konten und deren
Fortschritte bleiben getrennt vom Gastprofil. Der vorhandene Supabase-Dienst
wurde nicht gelöscht oder umkonfiguriert.

Für Registrierung, Bestätigung und Passwortwiederherstellung muss der Betreiber
`https://juri-halveth.github.io/lernstudio/studio.html` in der Redirect-Allowlist
des Kontodienstes zulassen. Diese externe Konfiguration und echte
Mailzustellung sind getrennt zu prüfen. Lokale Konto-Testdoppel beweisen sie nicht.

Für einen Fork ein eigenes Supabase-Projekt verwenden. Keine Service-Role-,
SMTP- oder Datenbankgeheimnisse in Browserdateien eintragen. Die SQL-Vorlage und
die Funktion zur Kontolöschung sind keine automatisch installierten Backends.
Die Änderung der Website beendet keine bestehenden Domain- oder Hostingverträge.

## Erhaltener Altbestand

`all-inkl-paket.js` und `all-inkl.htaccess` bleiben als historische
Apache-Exportwerkzeuge erhalten, sind nicht Teil des Pages-Deployments und
tragen kein festes externes Ziel mehr. Git-Historie wird nicht umgeschrieben.
