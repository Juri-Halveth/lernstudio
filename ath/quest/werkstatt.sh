#!/usr/bin/env bash
# A standalone workshop download. Run from a directory where you keep exercises.
set -eu
umask 077
unset CDPATH

language=de
if [[ ${1:-} == --lang ]]; then
  language=${2:-}
  case "$language" in de|en|ar|ru) shift 2 ;; *) printf '%s\n' '--lang de|en|ar|ru' >&2; exit 2 ;; esac
fi

say() {
  case "$language" in
    de) printf '%s\n' "$1" ;;
    en) printf '%s\n' "$2" ;;
    ar) printf '%s\n' "$3" ;;
    ru) printf '%s\n' "$4" ;;
  esac
}

usage() {
  printf '%s\n' 'bash werkstatt.sh [--lang de|en|ar|ru] start DIR' \
                'bash werkstatt.sh [--lang de|en|ar|ru] check DIR'
  say 'start legt einen neuen Ordner an. check führt darin lesen.py und kanal.mjs aus, prüft die Ausgaben und speichert ergebnis.txt.' \
      'start creates a new folder. check runs lesen.py and kanal.mjs inside it, checks their outputs and saves ergebnis.txt.' \
      'ينشئ start مجلدًا جديدًا. يشغّل check الملفين lesen.py وkanal.mjs فيه، ويتحقق من ناتجهما ويحفظ ergebnis.txt.' \
      'start создаёт новую папку. check запускает в ней lesen.py и kanal.mjs, проверяет их вывод и сохраняет ergebnis.txt.'
}

show_path() {
  if command -v cygpath >/dev/null 2>&1; then cygpath -aw "$1"; else printf '%s/%s\n' "$(pwd -P)" "$1"; fi
}

start() {
  if ! mkdir -- "$1"; then
    say 'Wähle einen neuen Ordner in einem vorhandenen Verzeichnis.' 'Choose a new folder in an existing directory.' \
        'اختر اسم مجلد جديد داخل مسار موجود.' 'Выбери новое имя папки внутри существующего каталога.' >&2
    return 1
  fi
  cd -- "$1"
  printf '%s\n' '{"signal":"tztztz","kanal":2}' > signal.json
  cat > lesen.py <<'PYTHON'
import json

with open("signal.json", encoding="utf-8") as datei:
    print(json.load(datei)["signal"])
PYTHON
  cat > kanal.mjs <<'JAVASCRIPT'
import { readFileSync } from "node:fs";

const daten = JSON.parse(readFileSync("signal.json", "utf8"));
if (!Number.isInteger(daten.kanal)) throw new TypeError("kanal: integer");
console.log(daten.kanal);
JAVASCRIPT
  say 'Öffne diese Datei. Welchen Text liest Python? Welche Zahl liest JavaScript?' \
      'Open this file. What text will Python read? What number will JavaScript read?' \
      'افتح هذا الملف. ما النص الذي سيقرؤه بايثون؟ وما العدد الذي ستقرؤه جافاسكربت؟' \
      'Открой этот файл. Какой текст прочитает Python? Какое число прочитает JavaScript?'
  show_path signal.json
}

check() {
  cd -- "$1"
  local python=() signal channel summary
  if python3 -c 'import sys; sys.exit(sys.version_info.major != 3)' >/dev/null 2>&1; then python=(python3)
  elif python -c 'import sys; sys.exit(sys.version_info.major != 3)' >/dev/null 2>&1; then python=(python)
  elif py -3 -c 'import sys' >/dev/null 2>&1; then python=(py -3)
  else
    say 'Für lesen.py brauchst du Python 3.' 'lesen.py needs Python 3.' 'يحتاج lesen.py إلى بايثون 3.' 'Для lesen.py нужен Python 3.' >&2
    return 1
  fi
  if ! command -v node >/dev/null 2>&1; then
    say 'Für kanal.mjs brauchst du Node.js.' 'kanal.mjs needs Node.js.' 'يحتاج kanal.mjs إلى Node.js.' 'Для kanal.mjs нужен Node.js.' >&2
    return 1
  fi
  signal=$("${python[@]}" lesen.py)
  channel=$(node kanal.mjs)
  if [[ $signal != tztztz || $channel != 2 ]]; then
    say 'Vergleiche signal.json mit dem Auftrag. Erwartet werden tztztz und 2.' \
        'Compare signal.json with the task. Expected outputs are tztztz and 2.' \
        'قارن signal.json بالمهمة. الناتجان المتوقعان هما tztztz و2.' \
        'Сравни signal.json с заданием. Ожидаемые результаты — tztztz и 2.' >&2
    return 1
  fi
  summary=$(printf 'Python: %s\nNode.js: %s' "$signal" "$channel")
  # Create once. A repeated check can reuse the same result byte for byte.
  if [[ -e ergebnis.txt || -L ergebnis.txt ]] || ! (set -C; printf '%s\n' "$summary" > ergebnis.txt) 2>/dev/null; then
    if [[ -L ergebnis.txt || ! -f ergebnis.txt ]] || ! printf '%s\n' "$summary" | cmp -s - ergebnis.txt; then
      say 'Verwende einen neuen Übungsordner oder sichere deine vorhandene ergebnis.txt unter einem anderen Namen.' \
          'Use a new exercise folder or move your existing ergebnis.txt to another name.' \
          'استخدم مجلد تدريب جديدًا أو احفظ ملف ergebnis.txt الموجود باسم آخر.' \
          'Выбери новую папку для упражнения или сохрани имеющийся ergebnis.txt под другим именем.' >&2
      return 1
    fi
  fi
  printf '%s\n' "$summary"
  say 'Hier liegt deine geprüfte Ausgabe' 'Find your checked output here' 'تجد الناتج الذي تحققت منه هنا' 'Проверенный вывод сохранён здесь'
  show_path ergebnis.txt
}

case "${1:-}" in
  ''|--help|-h) usage ;;
  start|check)
    if (($# != 2)) || [[ -z $2 ]]; then usage >&2; exit 2; fi
    "$1" "$2" ;;
  *) usage >&2; exit 2 ;;
esac
