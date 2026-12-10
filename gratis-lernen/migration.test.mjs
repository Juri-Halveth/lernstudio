import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { arrival } from "./arrival.mjs";
import { predictionAnswer } from "./prediction-answer.mjs";
import { library, replacementFor } from "./catalog/index.mjs";
const require=createRequire(import.meta.url);
const map=JSON.parse(readFileSync(new URL("./migration-map.json",import.meta.url),"utf8"));
test("All current lessons and alternate editions have the intended route",()=>{
  assert.equal(map.lessons.length,733);
  assert.equal(new Set(map.lessons.map(row=>row.id)).size,733);
  const packs=new Map();
  for(const entry of library){
    const row=map.lessons.find(item=>item.id===entry.id);
    assert.equal(row.route,"#read/"+encodeURIComponent(entry.id));
    if(replacementFor(entry.id))assert.equal(row.edition,"defensive");
    else{
      if(!packs.has(entry.track))packs.set(entry.track,JSON.parse(readFileSync(new URL("./reading/"+entry.track+".json",import.meta.url),"utf8")).entries);
      const contents=packs.get(entry.track);
      assert.ok(contents[entry.id]?.length);
      if(entry.variant)assert.ok(contents[entry.id+"/portal"]?.length);
    }
    assert.equal(Boolean(row.portalRoute),Boolean(entry.variant));
  }
  assert.equal(map.parents.length,18);
  assert.equal(map.recipes.length,75);
  assert.equal(map.research.length,31);
});
test("Arrival choices in four languages keep the outcomes of every original station",()=>{
  const model=require("../expedition.js");
  assert.equal(map.arrival.length,model.stations.length);
  model.stations.forEach((s,i)=>{
    const question=arrival.questions[i];
    for(const lang of ["de","en","ar","ru"])assert.ok(question.prompt[lang] && question.explanation[lang] && question.choices.every(c=>c[lang]));
    s.choices.forEach((choice,n)=>assert.equal(n===question.correct,model.evaluate(s.id,choice.id).correct));
  });
});

// Bound to mein-lernportal curriculum.js at e0c57497ecfc09a47fa78b8152a0b398157c653a.
// This fixed array retains all original German question/choices/answer/explanation bytes.
const historicalPortalPredictions = [
  {
    "id": "ki-0-1",
    "question": "Eine Tabelle soll jede Zahl mit zwei multiplizieren. Was passt am besten?",
    "choices": [
      "Eine einfache Rechenregel",
      "Zwingend ein Sprachmodell",
      "Eine zufällige Antwort"
    ],
    "correct": 0,
    "why": "Die Aufgabe ist vollständig definiert: y = 2 × x. Dafür genügt eine einfache, überprüfbare Regel."
  },
  {
    "id": "ki-0-2",
    "question": "Eine Antwort berücksichtigt den Satz, den du gerade geschrieben hast. Was ist damit gezeigt?",
    "choices": [
      "Das Modell wurde dauerhaft neu trainiert",
      "Die Antwort kann den aktuellen Kontext verwenden",
      "Alle anderen Nutzer sehen deinen Satz"
    ],
    "correct": 1,
    "why": "Die Verwendung des aktuellen Kontexts belegt weder dauerhaftes Training noch eine Veröffentlichung an andere Nutzer."
  },
  {
    "id": "ki-0-3",
    "question": "Die KI nennt ein Buch samt Seitenzahl. Was ist der nächste sinnvolle Schritt?",
    "choices": [
      "Die Seitenzahl ungeprüft übernehmen",
      "Die Antwort in Großbuchstaben bestätigen lassen",
      "Existenz des Buchs und Inhalt der Stelle überprüfen"
    ],
    "correct": 2,
    "why": "Die Originalquelle kann die Aussage prüfen. Ein zweiter selbstbewusster Satz desselben Modells ersetzt diese Prüfung nicht."
  },
  {
    "id": "ki-1-1",
    "question": "Welcher Teil des Beispiels begrenzt neu erfundene Inhalte ausdrücklich?",
    "choices": [
      "Die Zielgruppe",
      "Die Regel, keine Fakten zu erfinden",
      "Die eckigen Klammern"
    ],
    "correct": 1,
    "why": "Die Regel benennt die Anforderung. Ob sie eingehalten wird, prüfst du anschließend am Ergebnis."
  },
  {
    "id": "ki-1-2",
    "question": "Was ergänzt ein gutes Beispiel sinnvoll?",
    "choices": [
      "Eine Prüfung an verschiedenen neuen Eingaben",
      "Das Versprechen, dass jede Antwort stimmt",
      "Eine Aufforderung, unbekannte Fakten zu raten"
    ],
    "correct": 0,
    "why": "Neue Fälle zeigen, ob der gewünschte Stil auch außerhalb des Beispiels funktioniert."
  },
  {
    "id": "ki-1-3",
    "question": "Du willst wissen, ob deine neue Längenanweisung hilft. Was hältst du gleich?",
    "choices": [
      "Nichts, du änderst alles",
      "Ausgangstext und übrige Anforderungen",
      "Nur die Farbe des Fensters"
    ],
    "correct": 1,
    "why": "Gleicher Ausgangstext und gleiche übrige Anforderungen machen den Vergleich aussagekräftiger."
  },
  {
    "id": "ki-2-1",
    "question": "Die Quelle nennt einen offenen Sonntag beim Sommerfest. Was trägt sie?",
    "choices": [
      "Alle Sonntage im Jahr",
      "Den genannten Veranstaltungstag",
      "Auch die Öffnungszeit einer anderen Stadt"
    ],
    "correct": 1,
    "why": "Die Quelle trägt nur den beschriebenen Tag und den benannten Ort."
  },
  {
    "id": "ki-2-2",
    "question": "Welche Daten eignen sich für einen ersten Zusammenfassungsversuch?",
    "choices": [
      "Echte Passwörter",
      "Private Personalakten",
      "Eine selbst erfundene Tabelle ohne echte Personen"
    ],
    "correct": 2,
    "why": "Für den Ablauf reichen synthetische Daten. Dadurch werden keine echten vertraulichen Informationen benötigt."
  },
  {
    "id": "ki-2-3",
    "question": "Drei von drei Beispielen sind gelungen. Welche Aussage ist belastbar?",
    "choices": [
      "Die Anwendung ist immer fehlerfrei",
      "Die drei getesteten Beispiele erfüllten die Kriterien",
      "Alle möglichen Produktdaten wurden geprüft"
    ],
    "correct": 1,
    "why": "Die Aussage bleibt an den tatsächlich geprüften Beispielen und Kriterien gebunden."
  },
  {
    "id": "ki-2-4",
    "question": "Eine Karte zeigt mehrere wiederholte Weltflächen, und eine Markierung ist violett. Welche Aussage ist durch diese Darstellung allein getragen?",
    "choices": [
      "Es existieren mehrere physische Erden",
      "Die Karte wiederholt ihre Darstellung und verwendet Violett; ein äußerer Mechanismus ist damit nicht gemessen",
      "Ein Algorithmus steuert eine bestimmte Person"
    ],
    "correct": 1,
    "why": "Beobachtet sind Kartenwiederholung und Darstellungsfarbe. Eine physische oder personenbezogene Ursache benötigt eine eigene Messung und passende Evidenz."
  },
  {
    "id": "ki-3-1",
    "question": "Was ist für diesen Vorschlag zuerst festzulegen?",
    "choices": [
      "Welche Eingaben erlaubt und welche Ausgaben erwartet sind",
      "Wie teuer ein Abo ist",
      "Ob der Funktionsname beeindruckend klingt"
    ],
    "correct": 0,
    "why": "Ein klarer Funktionsvertrag macht konkrete Tests möglich."
  },
  {
    "id": "ki-3-2",
    "question": "Die Anwendung findet keine passende Textstelle. Welche Reaktion passt?",
    "choices": [
      "Eine Quelle erfinden",
      "Die Lücke benennen und gezielt nach weiterem Material fragen",
      "Eine beliebige Stelle zitieren"
    ],
    "correct": 1,
    "why": "Die offene Stelle bleibt sichtbar. So kannst du Material ergänzen oder die Frage enger fassen."
  },
  {
    "id": "ki-3-3",
    "question": "Was zeigt dein erster Versuch auf Papier?",
    "choices": [
      "Dass ein Produkt bereits live betrieben wird",
      "Dass die geplanten Eingaben, Ausgaben und Prüfregeln durchgespielt wurden",
      "Dass jeder externe Dienst kostenlos ist"
    ],
    "correct": 1,
    "why": "Ein durchgespielter Plan ist ein prüfbarer Anfang. Ein produktiver Dienst benötigt zusätzlich Umsetzung und Betrieb."
  },
  {
    "id": "mktg-organisch-1",
    "question": "Welcher Start ist konkret genug für einen ersten Beitrag?",
    "choices": [
      "Alle Menschen über alles informieren",
      "Anfängern eine bestimmte Backup-Frage beantworten",
      "Ungefragt viele fremde Postfächer anschreiben"
    ],
    "correct": 1,
    "why": "Zielgruppe, Situation und Frage geben dem Beitrag einen klaren Gegenstand."
  },
  {
    "id": "mktg-organisch-2",
    "question": "Welche Überschrift passt zu einer kurzen Erklärung von Browser-Tabs?",
    "choices": [
      "Browser-Tabs öffnen, wechseln und schließen",
      "In fünf Minuten garantiert zum Entwickler",
      "Alle anderen machen es falsch"
    ],
    "correct": 0,
    "why": "Die Überschrift benennt den tatsächlich vermittelten Handgriff."
  },
  {
    "id": "mktg-organisch-3",
    "question": "Wie wird eine Kurzfassung hilfreich?",
    "choices": [
      "Sie enthält nur einen Werbelink",
      "Sie beantwortet bereits die Kernfrage und verlinkt passende Details",
      "Sie wird ungefragt identisch überall gepostet"
    ],
    "correct": 1,
    "why": "Die Kurzfassung gibt direkt Nutzen. Der weiterführende Link bleibt eine freiwillige Vertiefung."
  },
  {
    "id": "mktg-organisch-4",
    "question": "Was bedeutet ein Plan ohne Werbebudget?",
    "choices": [
      "Es fällt keine Arbeit an",
      "Es gibt automatisch große Reichweite",
      "Es werden keine bezahlten Anzeigen eingeplant; Zeitaufwand bleibt sichtbar"
    ],
    "correct": 2,
    "why": "Geld für Anzeigen und eigene Arbeitszeit sind verschiedene Ressourcen."
  },
  {
    "id": "mktg-organisch-5",
    "question": "Welche Beobachtung passt zur Frage, ob der Übungslink verständlich ist?",
    "choices": [
      "Ob freiwillige Testleser die Übung finden",
      "Nur die Zahl aller Seitenaufrufe",
      "Der Preis eines Analyse-Abos"
    ],
    "correct": 0,
    "why": "Das beobachtete Finden der Übung passt direkt zur untersuchten Frage."
  }
];

test("Archived prediction aliases preserve index zero and reject contradictions", () => {
  assert.equal(predictionAnswer({ antwort: 0 }), 0);
  assert.equal(predictionAnswer({ answer: 0 }), 0);
  assert.equal(predictionAnswer({ answer: 0, antwort: 0 }), 0);
  assert.equal(predictionAnswer({ answer: 2 }), 2);
  assert.equal(predictionAnswer({}), undefined);
  assert.throws(() => predictionAnswer({ answer: 1, antwort: 0 }), /Conflicting predict answer fields/);
});

test("All 18 original portal quizzes preserve wording, choices, answers and explanations", () => {
  assert.equal(historicalPortalPredictions.length, 18);
  assert.equal(new Set(historicalPortalPredictions.map(item => item.id)).size, 18);
  const packs = new Map();
  const counts = { ki: 0, mktg: 0 };
  for (const original of historicalPortalPredictions) {
    const track = original.id.startsWith("ki-") ? "ki" : "mktg";
    if (!packs.has(track)) {
      packs.set(track, JSON.parse(readFileSync(new URL("./reading/" + track + ".json", import.meta.url), "utf8")));
    }
    const pack = packs.get(track);
    const originalEdition = pack.entries[original.id + "/portal"];
    assert.ok(Array.isArray(originalEdition), original.id);
    const quizzes = originalEdition.filter(item => Object.hasOwn(item, "question"));
    assert.equal(quizzes.length, 1, original.id);
    const actual = quizzes[0];
    const textOf = ids => ids.map(index => {
      assert.ok(Number.isInteger(index) && pack.words[index], original.id + " invalid word index");
      return pack.words[index][0];
    }).join("");
    assert.equal(textOf(actual.question), original.question, original.id + " question");
    assert.deepEqual(actual.choices.map(textOf), original.choices, original.id + " choices");
    assert.equal(actual.correct, original.correct, original.id + " correct");
    assert.equal(textOf(actual.explanation), original.why, original.id + " explanation");
    counts[track]++;
  }
  assert.deepEqual(counts, { ki: 13, mktg: 5 });
});
