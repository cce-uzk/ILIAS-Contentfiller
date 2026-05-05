# Sicherheitsdokumentation — ILIAS Content Filler

Dieses Dokument richtet sich an ILIAS-Administrator*innen und IT-Verantwortliche die das Plugin an ihrer Hochschule einsetzen oder evaluieren.

---

## Wie funktioniert das Plugin technisch?

Der ILIAS Content Filler ist ein Browser-Plugin (Chrome Extension). Es läuft vollständig im Browser der Nutzenden und hat **keinen eigenen Server**.

Beim Betrieb laufen drei Schichten:

1. **Content Script** — läuft auf der ILIAS-Seite, liest und schreibt in ILIAS-Formularfelder
2. **Service Worker** — läuft im Hintergrund, kommuniziert mit der KI-API
3. **Popup** — Einstellungsoberfläche des Plugins

---

## Welche Daten verlassen den Browser?

Wenn die KI-Funktion genutzt wird, sendet der Service Worker folgende Daten an den gewählten KI-Anbieter:

- Den **Nutzer-Prompt** (z.B. Thema, Fragestellung)
- Den **Kurskontext** (falls vom Nutzenden hinterlegt)
- Den **Systemprompt** des Plugins (nicht editierbar, im Quellcode einsehbar)

Die KI-Antwort wird zurück an den Browser gesendet und dort in ILIAS-Formularfelder eingefügt. Sie wird nicht anderweitig gespeichert oder weitergeleitet.

**Was NICHT übertragen wird:**
- ILIAS-Session-Cookies oder Session-IDs
- Zugangsdaten (Benutzername, Passwort)
- Persönliche Daten von Studierenden
- ILIAS-interne Objekt-IDs oder Kursstrukturen
- Bestehende ILIAS-Inhalte (bereits gespeicherte Kursinhalte, Texte anderer Nutzender)

---

## Session-Sicherheit

Ein häufig gestelltes Sicherheitsbedenken: Kann die KI über die Browser-Session Aktionen in ILIAS ausführen?

**Nein** — aus folgenden Gründen:

- Der Service Worker hat **keinen Zugriff** auf ILIAS-Cookies oder die Session
- Die KI-Antwort ist reiner **Text/JSON** — kein ausführbarer Code
- Das Content Script fügt KI-Antworten nur in bereits geöffnete Formularfelder ein — keine automatische Navigation, kein automatisches Speichern ohne Nutzerinteraktion
- ILIAS sanitisiert eingehende Inhalte beim Speichern (XSS-Schutz)

---

## Empfohlene KI-Anbieter

| Anbieter | Empfehlung | Begründung |
|----------|-----------|------------|
| **KI:connect NRW** | ✅ Empfohlen | DSGVO-konform, institutionell abgesichert, Modelle teilweise on-premise UzK |
| **Mistral AI** | ⚠️ Eingeschränkt | Europäischer Anbieter (Frankreich), DSGVO-freundlich, aber externer Dienst |
| **OpenRouter** | ⚠️ Mit Vorbehalt | US-amerikanischer Dienst, Anfragen verlassen EU, nur für Testzwecke |

**Groq und Anthropic wurden aus der Anbieterliste entfernt** (Stand: Mai 2025) da sie keine institutionelle Absicherung für deutsche Hochschulen bieten.

---

## Empfehlungen für Admins

**1. Nutzung auf KI:connect NRW beschränken**
Kommunizieren Sie an Nutzende dass ausschließlich KI:connect NRW für den produktiven Einsatz vorgesehen ist. Andere Anbieter können für Testzwecke genutzt werden.

**2. Keine sensiblen Inhalte im Kurskontext**
Der Kurskontext (hinterlegte Dokumente) wird bei KI-Anfragen mitgesendet. Nutzende sollten darauf hingewiesen werden keine personenbezogenen Daten oder vertraulichen Informationen dort zu hinterlegen.

**3. Plugin nur auf vertrauenswürdigen Geräten**
Da das Plugin im Browser läuft und Formulare ausfüllen kann, sollte es nur auf dienstlichen Geräten installiert werden.

**4. API Keys sicher verwalten**
API Keys werden in `chrome.storage.local` gespeichert — lokal im Browser, nicht synchronisiert. Sie verlassen den Browser nicht außer bei API-Anfragen an den jeweiligen Anbieter.

**5. Quellcode-Transparenz**
Der vollständige Quellcode ist öffentlich einsehbar:
`github.com/cce-uzk/ILIAS-Contentfiller`

---

## Kontakt

Bei Sicherheitsfragen wenden Sie sich an:

**Competence Center E-Learning (CCE)**
Universität zu Köln
[https://elearning.uni-koeln.de](https://elearning.uni-koeln.de)

Sicherheitslücken bitte **nicht** als öffentliches GitHub Issue melden, sondern direkt per E-Mail an das CCE.
