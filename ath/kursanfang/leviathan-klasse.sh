#!/usr/bin/env bash
# Deutsches Probekapitel fuer den bestehenden HALVETH-Lernstudio-Kurs.
# Lernertexte und Fortschrittsdaten werden niemals als Shellcode ausgefuehrt.
set -u
umask 077

state=${XDG_STATE_HOME:-"$HOME/.local/state"}/halveth/lernstudio/leviathan-probekapitel-v1.state
demo=0; save=1; animate=1; color=1; status_only=0; export_path=
completed=0; disk_done=0; temporary=; lock_owned=0; lock=; frame_inline=0
accent=; reset=
fail() { printf 'Fehler: %s\n' "$*" >&2; exit 2; }
usage() {
  cat <<'HELP'
LEVIATHAN-Klassenraum · Unser erster Forschungstisch
Aufruf: bash leviathan-klasse.sh [Optionen]
  --demo           Zeigt den Ablauf mit vorgegebenen Antworten; kein Fortschritt.
  --no-animation   Alle Zustandsbilder ohne Wartezeit untereinander anzeigen.
  --no-color       Keine ANSI-Farben; fuer einfache Terminals und Vorleseprogramme.
  --no-save        Frisch beginnen und nur fuer diesen Lauf lernen.
  --state PFAD     Eigene lokale Datei fuer den Probefortschritt.
  --status         Gespeicherten Probefortschritt anzeigen und beenden.
  --export DATEI   Fortschritt als lokale Lernnotiz exportieren; nicht spielen.
  --help           Diese Hilfe.
Im Unterricht: Hilfe oder ? fuer einen Hinweis; q zum Pausieren.
Es gibt keine Zeitwertung. Hinweise kosten keine Punkte.
Nur dieses deutsche Probekapitel ist enthalten. Die Fortschrittsdatei ist noch
nicht mit dem Web-Lernstudio verbunden. Es gibt keinen Netzwerkzugriff.
HELP
}
while (($#)); do
  case $1 in
    --demo) demo=1; save=0;;
    --no-save) save=0;;
    --no-animation) animate=0;;
    --no-color) color=0;;
    --status) status_only=1;;
    --export) (($# >= 2)) && [[ -n $2 ]] || fail '--export braucht einen Dateipfad.'; export_path=$2; shift;;
    --state) (($# >= 2)) || fail '--state braucht einen Pfad.'; state=$2; shift;;
    --help|-h) usage; exit 0;;
    *) fail 'Unbekannte Option. Nutze --help.';;
  esac
  shift
done
[[ -n $state && $state != */ ]] || fail 'Fortschrittsdatei angeben, keinen Ordner.'
[[ -t 1 && ${TERM:-dumb} != dumb ]] || { animate=0; color=0; }
[[ -z ${NO_COLOR:-} ]] || color=0
((color)) && { accent=$'\033[36m'; reset=$'\033[0m'; }
cleanup() {
  [[ -z $temporary ]] || rm -f -- "$temporary"
  ((lock_owned == 0)) || rmdir -- "$lock" 2>/dev/null || :
  [[ -z $reset ]] || printf '%s' "$reset"
}
trap cleanup EXIT
trap 'printf "\nUnterricht pausiert.\n"; exit 130' INT
trap 'exit 143' TERM

read_state() {
  disk_done=0
  [[ -e $state || -L $state ]] || return 0
  [[ -f $state && ! -L $state ]] || fail 'Die Fortschrittsdatei ist keine normale Datei.'
  local bytes first second extra
  bytes=$(wc -c < "$state") || fail 'Fortschritt konnte nicht gelesen werden.'
  ((bytes <= 100)) || fail 'Fortschrittsdatei ist zu gross; sie bleibt erhalten.'
  {
    IFS= read -r first || fail 'Fortschrittsdatei ist unvollstaendig.'
    IFS= read -r second || [[ -n $second ]] || fail 'Fortschrittsdatei ist unvollstaendig.'
    extra=
    if IFS= read -r extra || [[ -n $extra ]]; then fail 'Unerwartete Fortschrittsdaten.'; fi
  } < "$state"
  [[ $first == HALVETH_LEARN_PROBE_V1 && $second =~ ^completed=([0-5])$ ]] || fail 'Fremder oder beschaedigter Fortschritt; Datei bleibt erhalten.'
  disk_done=${BASH_REMATCH[1]}
}
export_note() {
  ((demo == 0 && save == 1)) || fail 'Export liest gespeicherten Fortschritt; nicht mit --demo oder --no-save kombinieren.'
  [[ -n $export_path && ! -e $export_path && ! -L $export_path ]] || fail 'Exportziel muss eine neue Datei sein.'
  local stamp ident lesson parent
  parent=$(dirname -- "$export_path") || fail 'Ungueltiger Exportpfad.'
  [[ -d $parent ]] || fail 'Der Zielordner fuer die Lernnotiz muss bereits existieren.'
  read_state
  stamp=$(date -u '+%Y-%m-%dT%H:%M:%SZ') || fail 'UTC-Zeit konnte nicht gelesen werden.'
  [[ $stamp =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$ ]] || fail 'Unerwartetes Zeitformat.'
  temporary=$(mktemp "$parent/.leviathan-note.XXXXXXXX") || fail 'Exportvorbereitung fehlgeschlagen.'
  ident=${temporary##*.}
  lesson=null; ((disk_done < 5)) || lesson='"math-2-3"'
  printf '{\n  "schema": "lernstudio.learning-packet.v1",\n  "id": "leviathan-probe-%s",\n  "title": "Forschungstisch: lokale Uebungsnotiz",\n  "lessonId": %s,\n  "observation": "Der lokale Probefortschritt meldet %s von 5 bearbeiteten Stationen. Diese Notiz ist kein signierter Leistungsnachweis und kein Zertifikat.",\n  "question": "Was muss ich unterscheiden, wenn dieselbe Datei an zwei Orten liegt?",\n  "source": {"kind": "LOCAL_EXERCISE", "ref": "urn:lernstudio:exercise:leviathan-klasse-v1"},\n  "recordedAt": "%s",\n  "publication": "LOCAL_DRAFT_ONLY"\n}\n' "$ident" "$lesson" "$disk_done" "$stamp" > "$temporary" || fail 'Lernnotiz konnte nicht vorbereitet werden.'
  # -T refuses an existing directory as well; no existing target is replaced.
  ln -T -- "$temporary" "$export_path" || fail 'Neue Lernnotiz konnte nicht angelegt werden; Ziel wird nicht ueberschrieben.'
  rm -f -- "$temporary"; temporary=
  printf 'Lokale Lernnotiz erstellt: '; printf '%q\n' "$export_path"
  printf 'Format: lernstudio.learning-packet.v1; nur Daten, keine Veroeffentlichung.\n'
}
save_stage() {
  completed=$1
  ((save)) || return 0
  local parent
  parent=$(dirname -- "$state") || fail 'Ungueltiger Speicherpfad.'
  mkdir -p -- "$parent" || fail 'Speicherordner konnte nicht angelegt werden.'
  lock=$state.lock
  mkdir -- "$lock" 2>/dev/null || fail 'Fortschritt wird bereits bearbeitet oder eine Sperre ist vorhanden.'
  lock_owned=1
  read_state
  ((disk_done <= completed)) || completed=$disk_done
  temporary=$(mktemp "$state.tmp.XXXXXXXX") || fail 'Temporäre Fortschrittsdatei fehlt.'
  printf 'HALVETH_LEARN_PROBE_V1\ncompleted=%s\n' "$completed" > "$temporary" || fail 'Fortschritt konnte nicht geschrieben werden.'
  mv -f -- "$temporary" "$state" || fail 'Fortschritt konnte nicht uebernommen werden.'
  temporary=
  rmdir -- "$lock" || fail 'Speichersperre konnte nicht entfernt werden.'
  lock_owned=0
}
if [[ -n $export_path ]]; then export_note; exit 0; fi
if ((status_only)); then
  read_state
  printf 'Probefortschritt: %s von 5 Stationen bearbeitet.\nDatei: ' "$disk_done"
  printf '%q\n' "$state"
  exit 0
fi
if ((save)); then read_state; completed=$disk_done; fi

say() { printf '%s\n' "$*"; }
heading() { printf '\n%s%s%s\n' "$accent" "$*" "$reset"; }
pause_course() { say 'Unterricht pausiert. Nur abgeschlossene Stationen zaehlen.'; exit 0; }
ask() {
  local question=$1 expected=$2 hint=$3 answer
  while :; do
    printf '\n%s\n> ' "$question"
    if ((demo)); then answer=$expected; printf '%s [Demoantwort]\n' "$answer"
    else IFS= read -r answer || { printf '\n'; pause_course; }; fi
    answer=${answer#"${answer%%[![:space:]]*}"}
    answer=${answer%"${answer##*[![:space:]]}"}
    case $answer in
      q|Q|quit) pause_course;;
      h|H|hilfe|Hilfe|'?') say "$hint"; continue;;
    esac
    [[ $answer == "$expected" ]] && break
    say 'Das passt noch nicht. Du kannst erneut versuchen oder Hilfe eingeben.'
  done
}
terminal_columns() {
  local measured
  # FD 3 is a scoped copy of the real output TTY, not the capture pipe.
  measured=$(stty size <&3 2>/dev/null) || return 1
  [[ $measured =~ ^[0-9]+[[:space:]]+([1-9][0-9]{0,3})$ ]] || return 1
  columns=${BASH_REMATCH[1]}
  ((columns >= 2 && columns <= 500))
}
frame() {
  local text=$* columns=0
  # Keep the last column unused: terminals may wrap immediately after it.
  # All moving labels are ASCII; text length is their display width here.
  if ((animate)) && terminal_columns 3<&1 && ((${#text} < columns)); then
    printf '\r%s%-*s%s' "$accent" "$((columns-1))" "$text" "$reset"
    frame_inline=1
    sleep 0.35 || animate=0
  else
    if ((frame_inline)); then printf '\n'; frame_inline=0; fi
    say "$text"
  fi
}
finish_frames() {
  if ((frame_inline)); then printf '\n'; frame_inline=0; fi
}
passed() {
  ((demo)) && say 'Demo: Diese Antworten wurden vorgegeben.'
  save_stage "$1"
  ((demo)) || say 'Station bearbeitet. Die naechste Frage baut darauf auf.'
}

heading 'LEVIATHAN · Unser erster Forschungstisch'
say 'Wir richten gemeinsam einen Tisch zum Beobachten und Pruefen ein.'
say 'Jede Station verbindet eine Handlung, ihre Rechnung und einen Bash-Befehl.'
say 'Hilfe oder ? gibt einen Hinweis. q pausiert. Keine Zeitwertung.'
((demo == 0)) || say 'Vorfuehrung: keine eigenen Antworten, kein gespeicherter Fortschritt.'
((completed < 5)) || { say 'Alle fuenf Stationen sind bearbeitet. --demo zeigt sie erneut.'; exit 0; }

if ((completed < 1)); then
  heading 'Station 0 · Eine Aussage sichtbar machen'
  say 'Das Terminal ist das Fenster fuer Eingabe und Ausgabe.'
  say 'Bash versteht Befehle. printf gibt Text aus; \n beginnt eine neue Zeile.'
  say 'Hier prueft die Uebung nur den gezeigten Befehl. Andere Texte werden nicht ausgefuehrt.'
  say 'In einem normalen Terminal kann davor ein $ stehen. Dieses $ tippst du nicht mit.'
  ask "Tippe genau: printf 'Hallo!\n'" "printf 'Hallo!\n'" "Kopiere printf 'Hallo!\n' ohne ein Dollarzeichen davor."
  printf 'Hallo!\n'
  say 'Du hast eine Ausgabe erzeugt. Eine sichtbare Behauptung kann man jetzt pruefen.'
  passed 1
fi
if ((completed < 2)); then
  heading 'Station 1 · Wie viel liegt auf dem Tisch?'
  say 'Auf Tisch A liegen drei Holzplaettchen. Zwei kommen dazu.'
  ask 'Erst vorhersagen: Wie viele liegen danach auf A? (Zahl)' 5 'Zaehle von 3 aus zwei Schritte weiter: 4, 5.'
  for n in 3 4 5; do frame "Tisch A: $n Plaettchen | Dazu gelegt: $((n-3))"; done
  finish_frames
  say 'Bash rechnet ganze Zahlen innerhalb von $(( ... )).'
  say 'Befehl: printf "%s\n" "$((3 + 2))"'
  printf 'Ausgabe: %s\n' "$((3 + 2))"
  say 'Addition beschreibt hier, wie eine Anzahl durch Hinzufuegen waechst.'
  passed 2
fi
if ((completed < 3)); then
  heading 'Station 2 · Verschieben ist nicht Vermehren'
  say 'Jetzt liegen auf A fuenf Plaettchen, auf B keines. Zwei wandern von A nach B.'
  ask 'Wie viele bleiben auf A?' 3 '5 minus 2 ergibt 3.'
  ask 'Wie viele liegen danach auf B?' 2 'B beginnt bei 0 und bekommt 2.'
  for moved in 0 1 2; do
    frame "Tisch A: $((5-moved)) | Tisch B: $moved | Zusammen: $((5-moved+moved))"
  done
  finish_frames
  ask 'Wie viele Plaettchen haben beide Tische zusammen?' 5 '3 + 2 = 5. Der Ort hat sich geaendert.'
  say 'Bash-Rechnung: A=$((5 - 2)); B=$((0 + 2)); Gesamt=$((A + B))'
  A=$((5 - 2)); B=$((0 + 2))
  printf 'Geprueft: A=%s, B=%s, Gesamt=%s\n' "$A" "$B" "$((A+B))"
  say 'Mathematik beschreibt die Bilanz. Beim Beobachten unterscheiden wir Ort und Menge.'
  passed 3
fi
if ((completed < 4)); then
  heading 'Station 3 · Teilen: Was darf geteilt werden?'
  say 'Neue Ausgangslage: Sechs ganze Plaettchen sollen auf zwei Tische verteilt werden.'
  ask 'Wie viele bekommt jeder Tisch bei gleicher Verteilung?' 3 '6 / 2 = 3; zusammen sind es wieder 6.'
  printf 'Bash: $((6 / 2)) gibt %s aus.\n' "$((6 / 2))"
  say 'Nun sind es fuenf Plaettchen. Sie sollen ganz bleiben.'
  ask 'Wie viele GANZE Plaettchen kann jeder der zwei Tische bekommen?' 2 'Jeder bekommt 2; damit sind 4 verteilt.'
  ask 'Wie viele Plaettchen bleiben uebrig?' 1 '5 - (2 mal 2) = 1.'
  printf 'Bash: $((5 / 2)) = %s; $((5 %% 2)) = %s Rest.\n' "$((5 / 2))" "$((5 % 2))"
  say 'Bei einer teilbaren Groesse gilt dagegen: 5 / 2 = 2,5.'
  say 'Bashs eingebaute Rechnung arbeitet hier mit ganzen Zahlen und gibt 2 aus.'
  say 'Die Frage entscheidet mit: ganze Gegenstaende verteilen oder eine Groesse halbieren?'
  passed 4
fi
if ((completed < 5)); then
  heading 'Station 4 · Dein Papierbild: Schichten erkennen'
  say 'Gedankenmodell: ein Blatt mit gleicher Flaeche und 8 Dickeneinheiten.'
  say 'Wir trennen es seitlich in zwei halb so dicke Schichten, ohne Materialverlust.'
  say 'Das ist ein ideales Modell, keine Behauptung unbegrenzt teilbaren echten Papiers.'
  layers=1; thickness=8
  for step in 0 1 2 3; do
    frame "Teilungen: $step | Schichten: $layers | Dicke je Schicht: $thickness | Summe: $((layers*thickness))"
    if ((step < 3)); then layers=$((layers * 2)); thickness=$((thickness / 2)); fi
  done
  finish_frames
  ask 'Nach zwei Teilungen: Wie viele Schichten gibt es?' 4 'Aus 1 wird 2, dann 4.'
  ask 'Wie dick ist dann jede Schicht, in unseren Einheiten?' 2 '8 / 2 = 4; 4 / 2 = 2.'
  ask 'Zusammen ergeben diese vier Schichten welche Dicke?' 8 'Vier Schichten mal 2 Einheiten = 8. Die Flaeche bleibt gleich.'
  say 'Mehr Teile bedeuten hier dieselbe Materialmenge in einer anderen Aufteilung.'
  say 'Spaeter fragen wir bei Dateien ebenso genau: mehr Kopien, mehr Speicher oder neue Information?'
  say 'Papier und Daten sind verschiedene Dinge. Uebertragen wird die Frage: Was zaehlen wir?'
  passed 5
fi
heading 'Dein erster Forschungstisch steht.'
say 'Du hast Aussagen ausgegeben, Mengen veraendert, eine Bilanz und Teilungen geprueft.'
say 'Transferfrage zum Weiterdenken: Zwei Tische zeigen je dieselbe Datei.'
say 'Welche Anzahl ist jetzt zwei: Orte, gespeicherte Kopien oder verschiedene Inhalte?'
say 'Der naechste Kursabschnitt kann daran mit Dateien und Herkunft anschliessen.'
if ((demo)); then say 'Vorfuehrung beendet. Kein Lernfortschritt gespeichert.'
elif ((save)); then say 'Fuenf Stationen als bearbeitet gespeichert. Das ist noch kein Abschlusszertifikat.'
else say 'Uebung beendet. Dieser Lauf hat keinen Fortschritt gespeichert.'; fi
