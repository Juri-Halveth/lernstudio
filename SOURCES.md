# Planetenlabor · planet-1.0.0

## Datenwege und Rechte

Der Wissensatlas lädt die lokalen ES-Module in `gratis-lernen/planet/`. Browser, Tests und die optionale lokale Abfrage verwenden denselben Kern. Die Oberfläche führt keine automatische Fremdabfrage aus. Quelllinks verlassen die Lernseite erst beim Anklicken. Die bestehende [Lizenzaufteilung](LICENSES.md) bleibt bestehen. Für neue eigene Beiträge gilt die dort genannte Forschungs­lizenz mit kommerziellen Einschränkungen. Der Voxelstil, die Symbole und die Illustration entstehen aus eigenem Canvas-Code.

| Bestand | Herkunft, Nutzung und Grenze |
| --- | --- |
| Bahnen | [USSPACECOM](https://www.space-track.org/documentation) über [CelesTrak GP](https://celestrak.org/NORAD/documentation/gp-data-formats.php). Einzelne Basiselemente für die Lehre mit Quellenangabe. Keine Lizenzübertragung für den Katalog. Zeit der ISS-Elemente 2026-12-13 10:50:56.490144 UTC. JavaScript rechnet hier mit Millisekunden. |
| Archiv | 4 ältere TLE-Paare aus der bereitgestellten V3 vom 1. und 2. November 2025. Dort als Brahe/CelesTrak ausgewiesen. Die damaligen Originalabrufe sind nicht unabhängig belegt. V3-HTML SHA-256 `05a887ae78f4858c3b9c99bec6c0634c5cd305528d0b1fc3f1fd1e3d3bc8fe08`. Die vier Objekte werden einzeln betrachtet. |
| Ausbreitungsmodell | [satellite.js 6.0.2](https://github.com/shashwatak/satellite-js), [MIT](gratis-lernen/vendor/satellite-LICENSE.txt). Unveränderte ES-Datei, SHA-256 `34f95ebd07f6ae947e73b441ad23e0c93693f1d610530a8bcf18fabb9c8e189f`. Versions- und Integritätsbindung in package-lock.json. |
| Referenz | [Vallado et al., AIAA 2006-6753](https://celestrak.org/publications/AIAA/2006-6753/). 5 TLE-Paare und 20 numerische Kontrollvektoren aus SGP4-VER.TLE und tcppver.out über [sgp4 2.25](https://pypi.org/project/sgp4/2.25/). Die beiden vollständigen Dateihashes stehen im Testdatensatz `gratis-lernen/planet-vectors.json`. Nur numerischer Auszug für Tests. |
| Erde | [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/), Public Domain. Landpolygone v5.1.2 als Pixelmittelpunkte im 2°-Raster, 180 × 90, von Nordwest. Farben, Relief, Beleuchtung und Wolkensymbole sind grafisch. Keine Höhen- oder Wetterkarte. |
| Elektronen | [NOAA/NWS SWPC GloTEC](https://www.swpc.noaa.gov/products/glotec), [NWS-Nutzungshinweis](https://www.weather.gov/disclaimer). Zwölf Zahlenpaare aus zwei Karten des assimilierenden Modells, bearbeiteter Auszug mit Quellenangabe. Keine behördliche Empfehlung. |
| Internet | [DE-CIX Frankfurt](https://www.de-cix.net/en/locations/frankfurt), [IANA Root Servers](https://www.iana.org/domains/root/servers), [Anycast](https://www.rfc-editor.org/rfc/rfc4786), [BGP](https://www.rfc-editor.org/rfc/rfc4271), [private ASNs](https://www.rfc-editor.org/rfc/rfc6996), [Dokumentationspräfix](https://www.rfc-editor.org/rfc/rfc5737). Eigene schematische Darstellung, keine übernommenen Betreiberkarten. |
| Beobachtungen | [RIPE Atlas](https://atlas.ripe.net/docs/apis/rest-api-reference/measurements/) und [RIPEstat](https://stat.ripe.net/docs/data-api/api-endpoints/bgp-state) ausschließlich per lokalem Import. [Atlas-Bedingungen](https://www.ripe.net/about-us/legal/ripe-atlas-service-terms-and-conditions/) und [RIPEstat-Bedingungen](https://www.ripe.net/about-us/legal/ripestat-service-terms-and-conditions/) beachten. Keine Kopie von RIPE-Daten im Release. Angezeigte eigene Messwerte stammen von einem Testplatz zur Projektwebsite, gerundet und ohne Adressen. |

### Gebundene Abrufe

Die SHA-256-Werte binden die jeweiligen Rohbytes am 13. Dezember 2026 UTC. Ein späterer Abruf einer dynamischen URL kann abweichen. Die Lernwelt hält den Ausschnitt in [earth.mjs](gratis-lernen/planet/earth.mjs) fest.

| Ressource | Abruf UTC | SHA-256 |
| --- | --- | --- |
| [ISS](https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=JSON) | 18:19:11 | `c887adf330a5df57347d11175448b6d83c15bdbd7324f6258bb423f1f9053467` |
| [GloTEC 17:35](https://services.swpc.noaa.gov/products/glotec/geojson_2d_urt/glotec_icao_20261213T173500Z.geojson) | 18:19:33 | `4ad4ffe6e82cc797d0587d28dee8b9eaa116434879102dd23dff701f985401c7` |
| [GloTEC 17:45](https://services.swpc.noaa.gov/products/glotec/geojson_2d_urt/glotec_icao_20261213T174500Z.geojson) | 18:19:33 | `9b3c9654fb0f5c59c23c4decfffa57d1f0f81d61ae054be0bd6fb9f2bfaeb080` |
| [Land](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson) | 18:19:08 | `9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9` |

## Rechenvertrag

**Bahn und Zeit.** Position in km, Geschwindigkeit in km/s, externe Winkel in Grad, UTC in Unix-ms, Kontrollwelt in ms ab Modellstart. GP wird mit SGP4 samt Deep-Space-Zweig und WGS72 propagiert. TEME rotiert um GMST in eine angenäherte erdfeste Darstellung. Für die Geschwindigkeit wird zusätzlich ω × r abgezogen. UTC ersetzt UT1. Polbewegung, EOP-Korrekturen und Schaltsekunden fehlen. WGS84-Stationen mit geodätischen Ost-, Nord- und Hochachsen. Die Höhe folgt dem Ellipsoid, die angezeigten mittleren Apsiden dagegen dem Zwei-Körper-Radius mit 6371 km Bezugsradius. Die Kamera quantisiert nur die Ansicht. Himmelskugel, Satellitensymbol, Strahl und Relief sind Illustrationen. Der Satellitenpunkt, die Sicht und der 3°-Schnittkegel werden berechnet. Der Scanner ist eine frei gerichtete Modellkomponente.

Das GP-Fenster ±7 Tage ist eine Anwendungsgrenze. Der erste Tag hat eine Ereignissuche mit 60-s-Stützstellen, lokaler Extremwertsuche und Bisektion bis 10 ms Intervallbreite. Ein numerisches Intervall sagt nichts über den tatsächlichen Bahnfehler. Beliebig kurze Kontakte sind damit nicht garantiert. Kepler deutet dieselben mittleren Elemente als Anfangsbedingung. Die Abweichung zur SGP4-Lösung misst Modellunterschiede. Kreisbahnen sind eine separate Kontrolle. Es gibt keine automatische Ersatzbahn.

**Funk.** S1-01 gehört zum künstlichen V3-Schwarm. Zwei Antennen regeln separat mit 20 s Vorlauf in 0,1-s-Schritten, Geschwindigkeits- und Beschleunigungsgrenze, Anschlag, Totzone und Verzögerung. Die Raumseite setzt zwei unabhängige ideal ausgerichtete Feeds voraus. Verlustmodell 12(Δθ/HPBW)² dB und ein zusätzlicher parametrierbarer Polarisationsverlust. Kein reales Gerät. EIRP und Empfangsgewinn, Leitungsverlust, 290 K und die Boltzmann-Konstante ergeben C/N₀. Davon wird 10 log₁₀(Bit/s) abgezogen. 8 dB Eb/N₀ ist die gewählte QPSK-Schwelle. Shannon ist eine theoretische Obergrenze. Freiraumverlust 20 log₁₀(4πdf/c), d in Metern, f in Hz. Doppler −f · ρ̇/c, ρ̇ aus dem radialen Relativgeschwindigkeitsanteil. Die Schätzung extrapoliert aus zwei Geschwindigkeiten im Abstand einer Sekunde mit 0,25 s Regelverzug, 0,1 ppm Oszillatorfehler und festem Störterm von 70 Hz. ISL ist eine getrennte Mikrowellenkontrolle mit Mindestabstand zum Erdzentrum über 7379 km.

**Atmosphäre.** [P.838-3](https://www.itu.int/rec/R-REC-P.838/en) liefert k und α für den vereinfachten zirkularen Regenpfad kR^α mal Schalenlänge. Die Kopplung von Wasser, Wolke und Regen ist eine frei gewählte Wetterszene. V3-Fits in Anlehnung an ältere P.676-11 und P.840-6, nur 1–40 GHz, feste äquivalente Höhen. Die aktuellen Ausgaben [P.676-13](https://www.itu.int/rec/R-REC-P.676/en), [P.840-9](https://www.itu.int/rec/R-REC-P.840/en), [P.618-14](https://www.itu.int/rec/R-REC-P.618/en) und [P.531-16](https://www.itu.int/rec/R-REC-P.531/en) sind fachliche Vergleichsquellen. Weder vollständige Implementierung noch Verfügbarkeitsstatistik oder DWD-Messung.

GloTEC liefert VTEC in TECU. Längengrad 2,5 / 7,5 / 12,5° Ost, Breitengrad 48,75 / 51,25° Nord. Bilinear im Feld, linear über 10 min. Kein Extrapolieren und keine Lückenfüllung. Die ausgewählten Qualitätscodes sind 5. Der Code ist keine Fehlergrenze. Ein Wert am Modellpunkt Rheinland wird für beide Stationen als Näherung verwendet. Fünf homogene Schalen von 100 bis 1000 km mit Anteilen 8/25/32/25/10 Prozent werden am Raumfahrzeug gekappt. [Gruppenweg](https://gssc.esa.int/navipedia/index.php/Ionospheric_Delay) 40,3 · STEC / f² in m mit 10¹⁶ Elektronen pro m² je TECU. Gruppenlaufzeit positiv, Phasenvorschub negativ. Kein Verlust in dB. Es fehlt ein gemessenes dreidimensionales Dichteprofil.

**Internet.** Modellpunkte 50,8° N, 6,9° E und 50,11° N, 8,68° E. Großkreis auf R = 6371 km und n = 1,47 dienen als Vergleich für eine idealisierte Oberflächenfaser. Position, Glasfaser, Peerings und Teilnehmer eines konkreten IP-Pfads bleiben unbekannt. Das DNS-Beispiel trennt Cache, Resolver, Root, TLD und autoritative Antwort. Der private BGP-Versuch vergleicht LOCAL_PREF und Pfadlänge. Die gemessene Sicht eines Collectors für K-Root ist unabhängig davon. Die Website-Messung vom 13. Dezember umfasst eine A-/AAAA-Abfrage, Zeit bis zum HTTPS-Header einschließlich Verbindungsaufbau und zwei ICMP-Antworten. RTT ist weder einfache Laufzeit noch pro Hop addierbar.

Die gerichtete Funkalternative nutzt eine feste Geometrie im Kontaktplan, je ein einsekündiges Gültigkeitsfenster und 16 Byte. Kosten in ms enthalten Laufzeit, FIFO und Serialisierung. Ein früherer Start kann bei zeitabhängigem Dijkstra bis zum nächsten Kontakt warten. Speicher, Verlust, Wiederholung und Ablauf werden separat behandelt. [BPv7](https://www.rfc-editor.org/info/rfc9171/) ist eine Referenz. Es gibt kein BPv7-Drahtformat. Handover mit Hysterese, Haltezeit und Unterbrechung sowie der ISL-Budgettest sind isolierte Kernversuche. Die Oberfläche transportiert kein Paket über einen realen Satelliten und plant keine vollständige Konstellation.

## Reproduktion und Datenschutz

```bash
npm ci --ignore-scripts
node --test gratis-lernen/planet.test.mjs
npm test
npm run build
node werkzeug/agent-space.mjs verify
```

Optional holt `node werkzeug/planet-snapshot.mjs gp` genau eine zugelassene Quelle. Alternativen sind `atlas`, `atlas6`, `ris`. Diese Einzelabfrage ist außerhalb der Browserausgabe. Für den Import im Labor die gemeldete Rohdatei im persönlichen Cache unter `~/.cache/learning-planet` wählen. Große Rohantworten und Adressen bleiben lokal und gehören nicht in Git. GP-Abstand mindestens zwei Stunden, übrige Abrufe 15 Minuten, 12 Sekunden Timeout, 256 KiB Grenze, ETag, atomare Ablage und exponentielle Wartezeit bis zur nächsten manuellen Abfrage. Kein Dienst und kein Hintergrundauftrag. Der Einzelimport nimmt ein GP-JSON-Objekt oder ein TLE-Paar an. Für Atlas sind die öffentlichen Messungen 1001 und 2001 von Probe 1 vorgesehen, für RIS ein passender Beobachter von 193.0.14.0/24.

CATALOG bezeichnet Elemente, PREDICTED ihre Fortrechnung, MEASURED den Beobachterstand, INFERRED die Interpolation, SIMULATED den Versuch und UNKNOWN fehlende Kenntnis. FRESH gilt für GP bis 24 h und für die übrigen datierten Beobachtungen bis eine Stunde nach Datenzeit. Danach STALE. Fehlende Zeit oder Zukunft ergeben UNAVAILABLE. Diese lokale Regel ist keine Genauigkeitsgarantie. Modellkanten prüfen ihr eigenes Zeitfenster.

Ein gespeicherter Bahnzustand enthält 61 Stützstellen in 20-s-Abständen und eine separate Ereignisliste. Die Zeitwahl ist eine Abfrage, kein lückenloser Mitschnitt. JSON mit lexikographisch sortierten Objektschlüsseln, Array-Reihenfolge und endlichen JS-Zahlen wird in UTF-8 mit SHA-256 verkettet. Der lokale Export enthält Quelldaten, Eingaben, Uhrzeit und Modellannahmen. Das Verfahren erkennt Änderungen innerhalb einer erhaltenen Kette. Es belegt keine Urheberschaft und schützt nicht vor Austausch der gesamten Historie. Kein Upload und keine Kontobindung.
