# Offline-Prüfung der HALVETH-Kursfolge

Eine Prüfstelle kann jede der zwölf Stufen einzeln freigeben. Sie verwendet Node.js 24 und diese Kursfassung auf ihrem eigenen Rechner. Jede Freigabe erfordert alle Antworten auf einen neu zugeordneten Prüfauftrag. Die Zahlen- und Fallvarianten sind für alle vier Unterrichtssprachen an dieselbe Regel gebunden. Die abschließende Aussage betrifft die akzeptierten Antworten für eine Kurskennung und Kursfassung. Die Aufgaben prüfen unter anderem berechnete Ergebnisse, vorhergesagte Ausgaben, Herkunft, Fehlerstatus und Wiederherstellung an vorgegebenen Fällen.

## Einmal bei der Prüfstelle

Die folgenden Befehle laufen vom Lernstudio-Projektverzeichnis aus. Unter PowerShell legt die Prüfstelle in ihrem privaten, zugriffsbeschränkten Benutzerverzeichnis einen neuen Ordner an. Für einen Test kann sie einen eigenen temporären Ordner verwenden. Der private Ed25519-Schlüssel steckt zusammen mit dem maßgeblichen Stufenstand in `kurspruefer.sqlite`. Besitz einer Kopie dieser Datenbank erlaubt das Ausstellen neuer Quittungen unter demselben Schlüssel. Das gesamte Verzeichnis gehört ausschließlich auf den Prüferrechner und in dessen geschützte Sicherung.

```powershell
$pruefstelle = Join-Path $env:LOCALAPPDATA 'HALVETH-Kurspruefung'
$austausch = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ('kurs-' + [guid]::NewGuid()))
node werkzeug/kurspruefer.mjs init $pruefstelle "$austausch/pruefstelle.pem"
$konto = 'enrol:' + [guid]::NewGuid().ToString('N')
$konto
node werkzeug/kurspruefer.mjs challenge $pruefstelle $konto "$austausch/auftrag-01.json"
```

Die Prüfstelle ordnet die zufällige Kurskennung der Anmeldung zu und bewahrt diese Zuordnung selbst auf. Alternativ kann sie eine kleingeschriebene EVM-Empfängeradresse vorgeben, wenn deren Zuordnung im eigenen Verfahren bereits geklärt wurde. Der Offline-Prüfer überprüft bei diesem Schritt keinen Walletbesitz. Die Prüfstelle teilt ihren öffentlichen Schlüssel auf einem bereits vertrauenswürdigen Weg mit. Wer eine Quittung prüft, verwendet seine so bezogene Kopie. Ein mit einer fremden Quittung neu mitgelieferter Schlüssel begründet kein Ausstellervertrauen.

## Eine Stufe bearbeiten und freigeben

1. Die Lernperson erhält ausschließlich `auftrag-01.json`. Der Auftrag enthält dieselben Fragen auf Deutsch, Englisch, Arabisch und Russisch. Sie kann die Antworten im Campus-Prüfformular eingeben und exportieren. Alternativ erzeugt sie eine JSON-Vorlage über die untenstehende erste Befehlszeile.
2. In der Vorlage trägt sie jede Antwort unter `answers` als Text ein. Bei der Frage nach zwei Werten im Format `A/B` steht ein einzelner Schrägstrich zwischen beiden. Sie gibt nur diese Antwortdatei ausdrücklich an die Prüfstelle weiter. Die Prüfstelle benötigt weder das Lernheft noch frühere Fehlversuche.
3. Die Prüfstelle ruft `grade` auf. Sie akzeptiert alle fachlich richtigen Antworten des aktuell gebundenen Auftrags gemeinsam. Fehler geben denselben Auftrag für einen neuen Versuch frei. Eine erneut eingereichte richtige Antwort auf einen schon freigegebenen Auftrag liefert dieselbe Quittung. Danach erzeugt `challenge` den nächsten Auftrag.

```powershell
node werkzeug/kurspruefer.mjs answer "$austausch/auftrag-01.json" "$austausch/antwort-01.json"
# Lernperson füllt answers aus. Auf dem Prüferrechner nach Übergabe:
node werkzeug/kurspruefer.mjs grade $pruefstelle "$austausch/antwort-01.json" "$austausch/quittung-01.json"
node werkzeug/kurspruefer.mjs challenge $pruefstelle $konto "$austausch/auftrag-02.json"
```

Der Prüfer gleicht den eingereichten Auftrag mit dem ausgegebenen Auftrag ab und berechnet die erwarteten Antworten aus den Regeln der Stufe. Die SQLite-Transaktion bindet die Quittung an die Stufe und verbraucht den Auftrag gemeinsam mit der Freigabe. Ein paralleler Wiederholungsversuch findet dieselbe Quittung. Rohantworten und Fehlversuche werden nicht in der Prüferdatenbank gespeichert. Für den Austausch gewählte Antwortdateien stehen unter der Kontrolle ihrer jeweiligen Besitzer.

## Mit dem öffentlichen Schlüssel prüfen

```powershell
node werkzeug/kurspruefer.mjs chain $pruefstelle $konto "$austausch/kette.json"
node werkzeug/kurspruefer.mjs verify "$austausch/pruefstelle.pem" $konto "$austausch/kette.json"
```

`verify` läuft auf jedem Rechner mit derselben Werkzeug- und Kursfassung und benötigt ausschließlich den bekannten öffentlichen Schlüssel, die erwartete Kennung und die Kettendatei. Jede Quittung bindet Kurs-ID, Kursfassung, den Hash der Kursquelle und der Prüfregeln, Konto, Stufenposition, Auftrag und Vorgänger. Unvollständige gültige Ketten ergeben `PARTIAL`. Alle zwölf geprüften Quittungen ergeben `COURSE_ASSESSMENTS_ACCEPTED`. Die Prüfstelle sollte die Kurs- und Werkzeugfassung für spätere Nachprüfungen archivieren. Eine geänderte Fassung wird separat geführt.

Die Reihenfolge gilt für die Freigaben des Prüfers. Sie trifft keine Aussage darüber, wer eine Antwort persönlich eingegeben hat, welche Hilfen genutzt wurden oder wann jemand den Stoff zuerst gelernt hat. Die Rückkehr zu einer alten Sicherung auf dem **Prüferrechner** kann spätere Freigaben aus dessen Datenbestand entfernen. Ein Rücksetzen des Lernclients hat diesen Effekt nicht. Dieses Werkzeug erzeugt einen privaten Leistungsbeleg. Öffentliche Ausgabe, Walletbesitzprüfung und Wiederherstellung einer Kontozuordnung benötigen jeweils einen eigenen Ablauf.
