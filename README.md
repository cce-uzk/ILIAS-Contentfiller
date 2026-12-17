# ILIAS Content Filler — Browser Plugin

> ⚠️ **Experimental — Internal Development Project**  
> This plugin is currently in active development at the CCE of the University of Cologne.  
> It is shared for transparency and potential reuse — **not yet recommended for production use without testing**.  
> Feedback and contributions welcome.

> **A browser plugin for AI-assisted and datenschutzkonforme content creation in ILIAS**  
> Developed at the Competence Center E-Learning (CCE) · Universität zu Köln

**Compatible with:** ILIAS 8 & 9 | Chrome/Chromium | Brave  
**KI-Anbindung:** [KI:connect.nrw](https://ki.nrw) (GPT-4o, DSGVO-konform, kein eigener API-Key erforderlich)

---

## Was ist der ILIAS Content Filler?

Der ILIAS Content Filler ist ein Browser-Plugin, das sich direkt in die ILIAS-Oberfläche einbettet und wiederkehrende Arbeitsschritte bei der Inhaltserstellung automatisiert — ohne technische Vorkenntnisse.

Das Plugin erkennt automatisch den vorliegenden ILIAS-Objekttyp und bietet drei Eingabewege:

- ✍️ **Manuelle Eingabe** — Text oder HTML direkt ins Plugin eingeben
- 📂 **Datei-Import** — Word (.docx), Textdateien und Markdown importieren
- ✨ **KI-gestützte Generierung** — Inhalte per Prompt erzeugen, optional mit eigenem Kurskontext

---

## Unterstützte ILIAS-Objekttypen

| Objekttyp | Unterstützung |
|-----------|--------------|
| Lernmodule | ✅ Strukturiertes Formular mit Seitentypen, Lernziel, Zielgruppe |
| Kursseiten | ✅ Freier Prompt mit Wortanzahl-Steuerung — Einfügen direkt aus Word/Textdokumenten |
| Wikis | ✅ Freier Prompt mit Wortanzahl-Steuerung — Einfügen direkt aus Word/Textdokumenten |
| Tests & Fragen | ✅ Single und Multiple Choice direkt im Frageneditor (inkl. Antworten und Punkten) — Lückentext, Freitext, Zuordnung und Wahr/Falsch über den Pool-Tab als QTI-Datei |
| Aufgaben (Übungsmodul) | ✅ |
| Prüfungseinstellungen | ✅ ~30 Parameter für summative E-Klausuren — Ausgabe eines Audits zur QS der Einstellungen |

---

## Features im Überblick

### ♿ UDL-Prinzipien
Optionaler Toggle im KI-Tab für Kursseiten, Lernmodule und Aufgaben. Mit aktiviertem Toggle generiert die KI Inhalte nach den drei Prinzipien des Universal Design for Learning: Repräsentation (mehrere Darstellungsformen), Handlung & Ausdruck (Reflexionsfrage) und Engagement (Lebensweltbezug).

### 🎓 Prüfungssetup
Setzt automatisch alle relevanten Prüfungseinstellungen für summative E-Klausuren: Testpasswort, Kiosk-Modus, Bearbeitungsdauer, Einleitungstext und mehr. Die IP-Filterung wird nicht vom Plugin gesetzt, sondern vom CCE händisch in ILIAS eingetragen.

### 📋 Audit-Tab
Liest aktuelle Einstellungen aus ILIAS aus und zeigt offene Punkte als strukturierte Checkliste. Unterstützt Prüfungssetup, Kurs, Buchungspool und Buchungsplan.

### 📝 Fragenpool-Generator
Erstelle mehrere Prüfungsfragen auf einmal und exportiere sie direkt als QTI-ZIP für den ILIAS-Import:

- **KI-Modus:** Thema eingeben, Anzahl (max. 10) und Fragetypen wählen (SC, MC, Lückentext, Freitext, Zuordnung) — optional mit Kurskontext als Grundlage
- **Fragentabelle (Excel/CSV) — der Standardweg:** Tabellen als .xlsx oder .csv werden **ohne KI** Zeile für Zeile übernommen — Titel, Fragetyp (Single Choice, Multiple Choice, Wahr/Falsch, Zuordnung, Lückentext, Freitext), Frage, Antworten, Punkte sowie optional Instruktion, Autor*in und Beschreibung. Die richtige Antwort ist mit „x“ in der Spalte ✓ direkt links neben der Antwort markiert (ein „x“ an anderer Stelle wird gemeldet), leere Punkte zählen als 1 Punkt, Wahr/Falsch hat genau zwei Antworten (Beschriftung frei), Zuordnungen haben die Form „Begriff [passt zu] Definition“, Auswahllücken „Text: richtiger Wert“ (steht der Text vor dem Doppelpunkt als Platzhalter im Fragetext, z. B. „(1) ______“, erscheint die Auswahl direkt an dieser Stelle im Satz), Freitext hat keine Antworten. Zeilen, die nicht eindeutig sind, werden nicht geraten, sondern mit Grund gemeldet. Eine **Vorlage (.xlsx)** gibt es direkt im Panel: Blatt „Fragen“ zum Ausfüllen, Blatt „Beispiele“ mit je einem Beispiel pro Fragetyp (wird nicht importiert). Knopf: „QTI erstellen“. Tabellen bitte nicht als PDF hochladen — dort werden die Zellen zerrissen.
- **Word, PDF oder Text → Tabelle:** Die KI überträgt bereits formulierte Fragen in die Fragentabelle (.xlsx). Knopf: „Tabelle zum Prüfen erstellen (empfohlen)“. Inhaltlich auffällige Zeilen (z. B. keine erkennbare Lösung, Unsicherheit der KI) sind gelb markiert, der Grund steht in der Spalte „Hinweis“. Fehlen Punkte, steht 1 Punkt in der gelb markierten Zelle „Punkte“. Die Tabelle wird in Excel geprüft und ergänzt und dann über den Excel-Import hochgeladen. Der direkte Weg (KI → QTI) bleibt vorerst als zweiter Knopf „Direkt als QTI (ohne Prüfschritt)“ erhalten.
- Download als QTI-ZIP → direkt in ILIAS-Fragenpool importierbar — kein Zwischentool nötig

### 📚 Kurskontext
Word-Dokumente oder Texte als Hintergrundwissen hinterlegen (bis zu 40.000 Zeichen). Die KI nutzt diesen Kontext als primäre Informationsquelle.

### 🔍 Code Review
Zwei-Agenten-System (Autor + Critic) zur Qualitätsprüfung von Plugin-Code über KI:connect.nrw.

---

## Installation

### Chrome / Chromium / Brave

1. ZIP herunterladen und entpacken
2. `chrome://extensions` öffnen (in Brave: `brave://extensions`)
3. **Entwicklermodus** aktivieren (oben rechts)
4. **Entpackte Erweiterung laden** → Ordner `ilias-content-filler/` auswählen
5. Plugin-Icon in der Toolbar anpinnen
6. Im Popup: KI-Anbieter wählen und API Key eintragen

> 💡 **Das Panel öffnen:** Das schwebende Panel erscheint automatisch auf befüllbaren Seiten. Falls es nicht sichtbar ist — den kleinen **✏️-Button unten rechts** auf der Seite anklicken.

> 🦁 **Brave-Nutzer:** Brave ist Chromium-basiert und unterstützt das Plugin vollständig — inklusive aller KI-Funktionen über KI:connect.nrw. Die Kombination aus datenschutzorientiertem Browser und DSGVO-konformer KI-Anbindung unterstreicht den Ansatz digitaler Souveränität besonders gut.

### Firefox

Firefox-Support ist experimentell. Für eine temporäre Installation:

1. `about:debugging#/runtime/this-firefox` öffnen
2. **Temporäres Add-on laden** → `manifest.firefox.json` auswählen

---

## KI-Anbindung: KI:connect.nrw

Die KI-Generierung läuft über **KI:connect.nrw** — die vom Land NRW geförderte Plattform, deren Modelle teilweise an der Universität zu Köln betrieben werden.

- ✅ DSGVO-konform und institutionell abgesichert
- ✅ Für alle Beschäftigten an NRW-Hochschulen ohne eigene API-Schlüssel nutzbar
- ✅ Auf der KI-Whitelist der Universität zu Köln

Alternativ unterstützt das Plugin: Mistral AI, OpenRouter und weitere OpenAI-kompatible Anbieter.

---

## Nutzung

1. In ILIAS einloggen
2. Eine Seite mit befüllbarem Objekt im Bearbeitungsmodus öffnen
3. Das Panel öffnet sich automatisch — oder über den **✏️-Button** unten rechts
4. Tab wählen: **KI**, **Manuell** oder **Datei**
5. Generieren / Einfügen klicken
6. Speichern in ILIAS nicht vergessen!

---

## Dateistruktur

```
ilias-content-filler/
├── manifest.json              Chrome MV3 / Brave
├── manifest.firefox.json      Firefox MV2
├── background/
│   └── service-worker.js      API-Proxy, KI-Kommunikation, Kontext-Verwaltung
├── content/
│   ├── detector.js            ILIAS-Objekttyp-Erkennung
│   ├── injector.js            Panel-UI, Event-Handler, State-Persistenz
│   ├── textextraktion.js      Word-/PDF-Text auslesen (Panel und Popup)
│   ├── fragentabelle.js       Fragentabelle (Excel/CSV): lesen, prüfen, schreiben – ohne KI
│   ├── icons.js               Icons (Bootstrap Icons, ILIAS) für das Panel
│   └── fillers/
│       ├── lernmodul.js
│       ├── kursseite.js
│       ├── test.js
│       ├── aufgabe.js
│       ├── pruefungssetup.js
│       └── pruefungsaudit.js
├── popup/
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── libs/
│   ├── mammoth.min.js         Word-Import  (alle Bibliotheken lokal gebündelt,
│   ├── jszip.min.js           QTI-ZIP-Export  kein CDN wegen ILIAS CSP)
│   ├── pdf.min.mjs            PDF-Import
│   ├── pdf.worker.min.mjs     PDF-Import (Worker)
│   ├── THIRD-PARTY-LICENSES.md  Lizenzen der Fremd-Bibliotheken
│   └── LICENSE-pdfjs-Apache-2.0.txt
└── utils/
    └── storage.js
```

---

## Projektkontext

Dieses Plugin entstand im Rahmen der Arbeit des **Competence Centers E-Learning (CCE)** der Universität zu Köln. Es ist ein bewusstes Beispiel dafür, dass Nicht-Programmierer*innen mit KI-Unterstützung nützliche digitale Werkzeuge entwickeln können — und senkt damit die Hürde für andere Hochschulen zur Nachnutzung und Adaption.

---

## Lizenz

GNU General Public License v3.0 — siehe `LICENSE`

Copyright (C) 2025 Competence Center E-Learning, Universität zu Köln

Dieses Programm ist freie Software: Sie können es unter den Bedingungen der GNU General Public License, Version 3, wie von der Free Software Foundation veröffentlicht, weitergeben und/oder verändern. Die Veröffentlichung erfolgt in der Hoffnung, dass es nützlich ist, aber **ohne jede Gewährleistung** — sogar ohne die implizite Gewährleistung der Marktfähigkeit oder der Eignung für einen bestimmten Zweck. Details stehen in der GNU General Public License.

Mitgelieferte Fremd-Bibliotheken (mammoth.js: BSD-2-Clause, JSZip: MIT, PDF.js: Apache 2.0) stehen unter ihren eigenen Lizenzen — siehe [`libs/THIRD-PARTY-LICENSES.md`](libs/THIRD-PARTY-LICENSES.md).

---

## Kontakt

Competence Center E-Learning · Universität zu Köln  
[https://elearning.uni-koeln.de](https://elearning.uni-koeln.de)
