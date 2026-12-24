<!-- HUB_LANGUAGES_V1 -->
[Original / Deutsch](README.md) · [English](README.en.md) · [Русский](README.ru.md)
<!-- /HUB_LANGUAGES_V1 -->

# Lernstudio · Kostenlose Übungen im Browser

Schreibe im Computerraum deine erste Notiz, übe im Bash-Kurs den Umgang mit Dateien oder untersuche im Planetenlabor eine Satellitenbahn. Du kannst direkt als Gast anfangen. Dein Fortschritt bleibt auf deinem Gerät. Ein persönliches Lernprofil per Wallet-Signatur ist optional.

[**Lernstudio öffnen**](https://gratis-lernen.de/) · [Planetenlabor ausprobieren](https://gratis-lernen.de/#planet/orbit) · [Lokal starten](#lokal-starten)

Die Übungen gibt es auf Deutsch, Englisch, Arabisch und Russisch. [Компьютер — без паники](https://gratis-lernen.de/eltern/) führt auf Russisch durch alltägliche Aufgaben am Computer.

Ein Projekt von Juri (HALVETH), entwickelt mit KI-Unterstützung. [info@halveth.de](mailto:info@halveth.de) · [Fragen im Forum](https://github.com/Juri-Halveth/lernstudio/discussions)

![Lernstudio mit einem Weg aus Lernstationen](HALVETH_NETZ_HERO.svg)

## Lokal starten

Node.js 24 verwenden. Im Projektverzeichnis:

```sh
npm ci --ignore-scripts
npm start
```

Die Konsole zeigt eine lokale Adresse. Der Server bindet nur die Loopback-Adresse und liefert ausschließlich die veröffentlichten Dateien aus.

```sh
npm test
npm run build
```

Der Build erzeugt `dist/` und `website/` aus einer expliziten Dateiliste. `curriculum.js` ist die Quelle für Inhalte und automatisch abgeleitete Mengenangaben. Neue Zahlenstellen gehören in `werkzeug/zahlen-aktualisieren.js`.

## Planetenlabor

![Eine prognostizierte ISS-Bahn über dem drehbaren Voxelglobus mit Höhe, Elevation und Bahngeschwindigkeit](docs/planet-lab.png)

Im [Wissensatlas](https://gratis-lernen.de/#wissen) führt **Planetenlabor** zu drei Versuchen. Drehe die Erde mit den Pfeiltasten oder per Finger. Der blaue Punkt am Satellitensymbol ist die berechnete Projektion. Das Symbol wird für bessere Sicht versetzt.

1. **Umlaufbahn** zeigt eine datierte SGP4-Prognose. Vergleiche Kepler, verschiebe die Zeit und verstelle den Scanner.
2. **Funk** benutzt einen eigenen Kreisbahnversuch. Starte mit 30 GHz und wähle Starkregen. Prüfe, wie sich beide Reserven verändern. Unter Antenne und Atmosphäre lässt sich ein regionaler NOAA-Zeitschnitt zuschalten.
3. **Internet** übernimmt die Funkeinstellungen. Setze sie zurück, simuliere das 16-Byte-Paket und verschiebe den Kontaktbeginn hinter die Lebensdauer. Wechsle separat die DNS- und BGP-Einstellungen. Frankfurt ist ein dokumentierter Austauschpunkt. Der tatsächliche Weg zur Website bleibt offen.

Im Checkout mit Node 24 und Git Bash genügen diese Befehle.

```bash
npm ci --ignore-scripts
node --test gratis-lernen/planet.test.mjs
npm start
```

Hänge an die ausgegebene lokale Adresse `/gratis-lernen/#planet/orbit` an. Das Labor lädt seine Rechenbibliothek und Beispieldaten lokal. Für die Offline-Ausgabe auf der Website zuerst im Profil die Offline-Kopie speichern und anschließend dieselbe Adresse offline öffnen. Das Exportjournal bleibt im aktuellen Browserprofil. Wer es aufbewahren will, lädt JSON oder NDJSON herunter. Der Hash schützt vor unbemerkten Abweichungen innerhalb einer erhaltenen Kette. Eine vollständige Neuschreibung oder Löschung erkennt er ohne externen Anker nicht.

[Modellgrenzen, Katalogimport, Quellen und Reproduktion](SOURCES.md)

## Frühere Lernstudio-Ausgabe und Werkzeuge im Quellbestand

Der Einstieg ist eine Sternenbucht mit drei kurzen, aufeinander folgenden
Spielmissionen. Es steht immer eine konkrete Aufgabe im Vordergrund; die
Lernkarte mit Suche bleibt freiwillig über das Menü erreichbar. Richtige und
falsche Antworten erhalten eigenes Feedback. Danach führt die Reise in die
vorhandenen Lektionen, bei Rückkehr zur ersten offenen Lektion im zuletzt
besuchten Pfad. Die Ankunftsmissionen ersetzen keine Lektionsabschlüsse.

Die 3D-Bucht verwendet lokal ausgeliefertes Three.js und originale prozedurale
Geometrie. Musik beginnt erst nach Betätigung des Lautsprechers. Ruhige Bewegung,
Systemeinstellungen für reduzierte Animation und eine Darstellung ohne WebGL
sind berücksichtigt. Ankunftsfortschritt liegt getrennt je Gast beziehungsweise
Konto im Browser; er ist nicht Teil der Kontosynchronisierung.

Browser, Node.js und PowerShell können denselben typisierten Lernnotiz-Vertrag
verwenden. Die [Wissensbrücke](AGENT_LEARNING.md)
öffnet eine ausdrücklich gewählte JSON-Datei als private Vorschau im Tab.
Der öffentliche Lektionskatalog ist eine lesbare, statische Schnittstelle,
kein Agentenserver. Beiträge zur öffentlichen Welt werden als geprüfte Pull
Requests übernommen. Einstieg: [AGENT_LEARNING.md](AGENT_LEARNING.md).
Gestaltungsvertrag und fachliche Quellen: [docs/LEARNING_DESIGN.md](docs/LEARNING_DESIGN.md).

### Direkte Verbindungen fuer Agenten

Die optionale [Verbindungskarte](docs/AGENT_SPACE.md)
zeigt alle Lernpfade um einen gemeinsamen Mittelpunkt. Der normale Lernstart
bleibt eine Aufgabe. Die maschinenlesbare [Raumuebersicht](api/space.json)
liefert alle Pfadadressen, Schnittstellen und einzelnen Dateihashes in einer
kleinen Antwort. Ein Agent liest danach nur die benoetigten Pfade.

`node werkzeug/agent-space.mjs overview` startet lokal ohne Dienst oder Token.
`context`, `search`, `verify` und `changes` liefern begrenzte JSON-Ausschnitte
und pruefbare Versionsunterschiede. `llms.txt` und `AGENTS.md` erleichtern den
Einstieg; sie verbinden einen fremden Agenten nicht von selbst.
Vertrag und Cache-Regeln: [docs/AGENT_SPACE.md](docs/AGENT_SPACE.md).

HTML, CSS und JavaScript. Der Gastzugang funktioniert unabhängig vom Kontodienst. Themenfilter und Volltextsuche erschließen alle Lektionen. Interaktive Denkmodelle, große Leseschrift und eine freie Code-Werkstatt ergänzen die bestehenden Übungen. Python und JavaScript laufen in einem Worker innerhalb eines getrennten, sandboxed Iframes mit Abbruch und Zeitlimit; kein Lernstudio-Server führt den eingegebenen Code aus. Python lädt Pyodide bei Bedarf von jsDelivr.

Optional bleibt der bestehende Supabase-Kontodienst angebunden. `account-auth.js` verbindet die E-Mail-Anmeldung, Registrierung, Passwortwiederherstellung und Abmeldung. `account-progress.js` synchronisiert Profil, Abschlüsse und Marketingübungen mit der eigenen Kontozelle. Die Oberfläche bestätigt erfolgreiche Speicherung; bei Verbindungsproblemen bleibt der nach Konto getrennte Gerätecache erhalten. Eine zusätzliche Sicherung lässt sich herunterladen und ausdrücklich mit dem Konto zusammenführen. Die Lerninhalte selbst werden vollständig aus `curriculum.js` ausgeliefert. Eine Kaufberechtigung ist dafür nicht erforderlich.

GitHub Discussions speichert Community-Beiträge außerhalb dieser Website; zum Schreiben gelten GitHubs Konto- und Datenschutzregeln. Die Website selbst hat kein Chat- oder Beitragsbackend. Ein Entwurf auf der Community-Seite wird erst durch die Person kopiert und extern veröffentlicht.

Die optionale Wallet-Anbindung zeigt ausschließlich freigegebene Adresse und Chain über einen injizierten EIP-1193-Provider. Sie fordert keine Signatur, Überweisung oder Netzwerkumschaltung an. Lernpunkte sind veränderbare Motivationseinheiten und keine Token. Das getrennte EVE-Vertragsprojekt ist ein lokal getesteter Forschungskandidat, ohne Live-Adresse und ohne Verbindung zu echtem Vermögen.

Python-Übungen laden Pyodide von jsDelivr erst bei Ausführung. Vollständiger Offlinebetrieb wird nicht zugesichert. Ein alter Service Worker wird nur für den eigenen bekannten Scope abgemeldet.

## Prüfung und Grenzen

Die aktuellen Prüfungen umfassen öffentliche Links und Metadaten, E-Mail-Kontoabläufe mit lokalen Testdoppeln, Kontowechsel, Fortschrittssynchronisierung, Profile und Sicherungen, Mehrtab-Verhalten, Wallet-Ereignisse, Lektionen-DOM, Navigation, Mathematikplots und lokale Simulatoren. jsdom prüft Funktionen; es ersetzt keine Prüfung der Darstellung in echten Browsern oder mit assistiven Technologien. EVE besitzt eine eigene Testsuite und eigene Abhängigkeiten.

Dies ist eine neu zusammengestellte öffentliche Quellfassung. Private Forschungsarchive, Altsysteme, persönliche Dokumente, Zugangsdaten und deren Git-Historie sind nicht enthalten.

## Veröffentlichung und eigenes Hosting

Für Lernende ist [gratis-lernen.de](https://gratis-lernen.de/) die gemeinsame Adresse. Dieses Repository enthält die Quellen und erzeugt das ALL-INKL-Paket. Die Veröffentlichung und der Umzug alter Lernstände sind in der [Hosting-Anleitung](deploy/README.md) beschrieben.

## Weitere Projekte und Quellen

- [Modelle und Quellen](SOURCES.md)
- [Starship Lab als optionaler HALVETH-Überblick](https://juri-halveth.github.io/universum/)
- [EVE-Forschung](contracts/README.md)
- [Öffentliche HALVETH-Forschungsbeispiele: Quellen und Entscheidungen](https://juri-halveth.github.io/halveth-forschungslabor/wissen/) — die früher verlinkte Archivnotiz wurde am 28.10.2026 als privat festgestellt; die öffentliche Übersicht ist keine Kopie davon.

## Mitmachen und Lizenz

[Projektleitung und Namenszuordnung](IDENTITY.md)

Siehe [CONTRIBUTING.md](CONTRIBUTING.md), [LICENSES.md](LICENSES.md), [HALVETH-RIGHTS.md](HALVETH-RIGHTS.md) und [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt). Der historische Stand bis `48db86421040d47cc066953df53b61a23be7342e` bleibt unter ISC. Unterscheidbare neue HALVETH-Beiträge stehen unter der [HALVETH Public-Interest Research License 2.0](LICENSE-HALVETH-PIRL-2.0.md); ihre kommerzielle Nutzung erfordert eine vorherige schriftliche Lizenz und Beteiligungsvereinbarung. Die Lerninhalte bleiben für Lernende ohne Kauf, Abo oder Zahlungsdaten frei zugänglich. EVE und Drittbestandteile behalten ihren eigenen Geltungsbereich.

**HALVETH authorship and participation:** Juri Janovski (Projekt HALVETH) claims the rights in original platform design, lesson selection and arrangement, original prose, models, diagrams and new code contributions. Evidence or teaching boundaries are not rights waivers. Historical ISC permissions remain effective; protected new HALVETH contributions require a written commercial license and participation agreement.
