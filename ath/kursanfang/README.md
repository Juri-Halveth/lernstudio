# Am Forschungstisch mit Bash beginnen

Öffne im Projektordner ein Terminal mit Bash. Unter Windows funktioniert Git Bash. Das deutsche Probekapitel führt durch fünf Stationen zwischen Textausgabe, Zählen und dem Teilen eines Blattes.

```bash
bash ath/kursanfang/leviathan-klasse.sh
```

Mit `?` bekommst du einen Hinweis. Mit `q` pausierst du. Derselbe Startbefehl setzt das Kapitel nach der zuletzt gelösten Station fort. Für eine Vorführung verwende `--demo`.

## Meine Notiz im Browser lesen

Exportiere eine lokale Notiz in eine neue Datei.

```bash
bash ath/kursanfang/leviathan-klasse.sh --export meine-lernnotiz.json
```

Wähle die Datei im Kurs unter dem Dateiimport aus. Die Notiz dokumentiert den gemeldeten Stand im Probekapitel. Die Aufgaben im gemeinsamen Kurs haben eigene Kennungen und Antwortprüfungen. Ihr Übungsstand beginnt bei der ersten Aufgabe.

## Der gemeinsame Kurs in Bash

Mit Bash und Node.js ab Version 24 kannst du die gemeinsame Kursfassung aus demselben Projektordner öffnen. Wähle als Sprache `de`, `en`, `ar` oder `ru`. Für eine Unterbrechung tippe `/pause`. Beim nächsten Start lädt das Programm deinen gespeicherten Stand, auch bei einem Sprachwechsel.

```bash
bash ath/lernkurs.sh --lang de
bash ath/lernkurs.sh --export-practice uebungen.json
bash ath/lernkurs.sh --export-note meine-kursnotiz.json
```

Die Datei `uebungen.json` enthält die Antworten der gelösten Aufgaben in Kursreihenfolge. Browser und Terminal prüfen jede Antwort beim Import erneut. Um einen aus dem Browser exportierten Übungsstand im Terminal weiterzuführen, verwende `bash ath/lernkurs.sh --import-practice uebungen-aus-dem-browser.json`. Eine Lernnotiz lässt sich separat lesen.

## Herkunft und Wiederholung der Originalprüfung

Das Skript und der Python-Test stammen bytegleich aus dem Paket `HALVETH-LEVIATHAN-Kursanfang-20261202.zip`, Verzeichnis `LEVIATHAN-Klassenraum-20261202`. Seine acht Manifesteinträge lassen sich über Länge und SHA-256 gegen die Paketdateien prüfen.

| Datei | SHA-256 |
|---|---|
| Kursanfang-ZIP | `415f10cbe1f56f483d01379dd2e1b5f9e6b96eb9178df593229ef9fa848e39a2` |
| `leviathan-klasse.sh` | `c2c1752e1f27bcf711c04b83deb41d3c8a420791420400deb7705ba0419bed90` |
| `pruefen_bash.py` | `a0e7f5c0f58131f35059e0703a25c8c0f61416f0c2930632f82f1777424eedcb` |

Der mitgelieferte Python-Test nutzt Linux-Pseudoterminals. Starte ihn unter Linux oder in WSL aus dem Projektordner.

```bash
python3 -B ath/kursanfang/pruefen_bash.py
```

Das Quellpaket enthält für diese beiden Dateien keine eigene Lizenzangabe. Die Lizenzzuordnung des Projekts steht in [LICENSES.md](../../LICENSES.md).
