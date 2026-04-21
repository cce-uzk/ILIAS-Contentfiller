# ILIAS Content Filler — Technische Architektur

Diese Datei erklärt wie das Plugin funktioniert — sowohl für Entwickler*innen als auch für technisch interessierte Nicht-Programmierer*innen.

---

## Wie funktioniert ein Browser-Plugin?

Ein Browser-Plugin ist ein kleines Programm das im Browser mitläuft und Webseiten verändern kann. Es besteht aus drei Schichten:

```
┌─────────────────────────────────────────────┐
│  ILIAS-Seite (im Browser-Tab)               │
│  ← Content Scripts laufen hier              │
│    Sie sehen und verändern die Seite        │
├─────────────────────────────────────────────┤
│  Service Worker (unsichtbar im Hintergrund) │
│  ← Einzige Schicht mit Internetzugang       │
│    Kommuniziert mit KI:connect.nrw          │
├─────────────────────────────────────────────┤
│  Popup (öffnet sich beim Klick aufs Icon)   │
│  ← Einstellungen, Kontext-Tab, Code Review  │
└─────────────────────────────────────────────┘
```

**Warum diese Trennung?** Browser erlauben aus Sicherheitsgründen nicht, dass Webseiten direkt mit fremden APIs sprechen. Der Service Worker ist der einzige vertrauenswürdige Mittelsmann — wie ein Postamt das Briefe nur weiterleitet wenn sie legitim sind.

---

## Der Weg eines KI-Calls

Wenn du auf „✨ Generieren" klickst passiert folgendes:

```
1. injector.js          → sammelt Prompt + Einstellungen
        ↓
2. chrome.runtime.sendMessage()
        ↓
3. service-worker.js    → lädt Kontext aus Storage
                        → baut Systemprompt zusammen
                        → schickt HTTPS-Request an KI:connect.nrw
        ↓
4. GPT-4o (KI:connect)  → generiert Antwort
        ↓
5. service-worker.js    → gibt Antwort zurück
        ↓
6. injector.js          → ruft passenden Filler auf
        ↓
7. lernmodul.js /       → schreibt Inhalt in ILIAS-Editor
   kursseite.js /         (TinyMCE iframe oder DOM direkt)
   test.js etc.
```

---

## Dateien und ihre Aufgaben

### `content/detector.js` — Der Türsteher
Analysiert beim Seitenaufruf die URL und den DOM. Entscheidet: Auf welcher ILIAS-Seite bin ich? Gibt einen Objekttyp zurück: `lernmodul`, `kursseite`, `test`, `pruefungssetup`, `wiki`, `kurs`, `buchungspool`, `buchungsplan` oder `null`.

```javascript
// Beispiel: ILIAS 9 Lernmodul-Erkennung
if (baseClass.includes('lmeditor')) return 'lernmodul';
```

### `content/injector.js` — Das Gehirn
Die größte Datei (~1.600 Zeilen). Verantwortlich für:
- Panel-HTML erzeugen und in die Seite einbetten
- Tab-Wechsel, Buttons, Formularfelder verwalten
- State über Seitenwechsel hinweg in `sessionStorage` speichern
- API-Calls an den Service Worker schicken
- Ergebnis an den passenden Filler weitergeben

### `content/fillers/*.js` — Die Spezialisten
Jeder Filler kennt die DOM-Struktur seines Objekttyps und schreibt Inhalte in die richtigen Felder. Alle versuchen mehrere Strategien (TinyMCE global → TinyMCE iframe → contenteditable → Textarea → Clipboard-Fallback).

### `background/service-worker.js` — Der Mittelsmann
- Empfängt Nachrichten vom injector.js
- Liest Kurskontext aus `chrome.storage.local`
- Baut den Systemprompt zusammen (objekttyp-spezifisch + Kontext)
- Schickt HTTPS-Requests an KI:connect.nrw oder andere Provider
- Gibt Antworten zurück

### `popup/popup.js` — Die Schaltzentrale
Verwaltet alle persistenten Einstellungen: API-Key, Sprache, Provider, Kurskontext-Dokumente. Nutzt `chrome.storage.local` direkt (Popup hat vollen Storage-Zugriff, Content Scripts nicht).

---

## Wichtige technische Eigenheiten von ILIAS

Diese Punkte haben wir in der Entwicklung gelernt — sie sind wichtig für alle die das Plugin anpassen:

**TinyMCE in einem iframe:** ILIAS 9 bettet den Texteditor in einen `<iframe>` ein. Um Inhalt einzufügen muss man das `contentDocument` des iframes ansprechen, nicht das Hauptdokument.

**Zwei separate Inputs für Datum/Uhrzeit:** ILIAS hat nie ein einzelnes `datetime-local` Feld. Datum und Uhrzeit sind immer zwei getrennte Inputs — das betrifft alle Audit- und Setup-Funktionen.

**AJAX-geladene Felder:** Viele Formularfelder in ILIAS erscheinen erst nach einem Klick (z.B. Checkbox aktivieren → neues Feld erscheint). Der Plugin nutzt `MutationObserver` um auf solche Änderungen zu warten.

**Content Security Policy:** ILIAS blockiert das Laden externer Bibliotheken per CDN. Alle externen Libraries (mammoth.js) müssen lokal gebündelt werden.

**Base64-Bilder werden gefiltert:** ILIAS entfernt Base64-kodierte Bilder beim Speichern. Bilder müssen über den ILIAS-Medienpool eingebunden werden.

---

## Der Kurskontext-Flow

```
Popup (Kontext-Tab)
    ↓ Upload .docx/.txt
mammoth.js extrahiert Text
    ↓
Normalisierung (Whitespace bereinigen)
    ↓
chrome.storage.local speichert Text (bis 40.000 Zeichen gesamt)
    
━━━ Seitenwechsel ━━━

injector.js initialisiert Panel
    ↓ GET_KONTEXT_INFO an Service Worker
Service Worker liest Storage → gibt Zeichenanzahl zurück
    ↓
Checkbox "📚 Kurskontext nutzen" erscheint (wenn Kontext vorhanden)
    
━━━ Klick auf Generieren ━━━

Service Worker lädt Kontext aus Storage
    ↓
Kontext wird als primäre Informationsquelle an Systemprompt angehängt
    ↓
KI:connect.nrw erhält: Systemprompt + Kontext + Nutzer-Prompt
```

---

## Projektgeschichte

Dieses Plugin wurde ohne vorherige Programmierkenntnisse entwickelt — durch iterative KI-Kollaboration (Claude, Anthropic). Kleandra Nausner (CCE) übernahm Testing, Feedback und alle didaktischen/inhaltlichen Entscheidungen; Claude schrieb den Code.

Dieser Entwicklungsansatz ist selbst Teil des Projekts: Er zeigt dass Lehrende und Bildungsexpert*innen mit KI-Unterstützung eigene digitale Werkzeuge entwickeln können — ohne auf externe Entwickler*innen angewiesen zu sein.

---

## Weiterentwicklung (Roadmap)

- [ ] Fragenpool-Export im GIFT-Format (für SimpleQuestion-Import in ILIAS)
- [ ] PDF-Support im Kontext-Tab (pdf.js)
- [ ] Wiki als vollständiger Objekttyp mit eigenem Formular
- [ ] Institutionelle Vorlagen (ILIAS-Styleelemente)
- [ ] Kursarchitektur-Feature (vollständige Kursstrukturen vorschlagen)
