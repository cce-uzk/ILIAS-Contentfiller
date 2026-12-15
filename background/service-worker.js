// background/service-worker.js
// KI-API Proxy — KI:connect NRW, Mistral, OpenRouter

const PROVIDERS = {
  kiconnect: {
    url: 'https://chat.kiconnect.nrw/api/v1/chat/completions',
    label: 'KI:connect NRW (DSGVO-konform)'
  },
  mistral: {
    url: 'https://api.mistral.ai/v1/chat/completions',
    label: 'Mistral AI'
  },
  openrouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    label: 'OpenRouter'
  }
};

const DEFAULT_MODELS = {
  kiconnect:  'gpt-4o',
  mistral:    'mistral-small-latest',
  openrouter: 'mistralai/mistral-7b-instruct'
};

const storageApi = typeof browser !== 'undefined' ? browser.storage.local : chrome.storage.local;
const runtime    = typeof browser !== 'undefined' ? browser.runtime    : chrome.runtime;

runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CLAUDE_API_REQUEST') {
    handleRequest(message.payload)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(err  => sendResponse({ success: false, error: err.message }));
    return true;
  }
  if (message.type === 'REVIEW_REQUEST') {
    handleReviewRequest(message.payload)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(err  => sendResponse({ success: false, error: err.message }));
    return true;
  }
  if (message.type === 'GET_KONTEXT_INFO') {
    storageApi.get(['kontextDokumente', 'kontextManuell'], (result) => {
      const dokumente = result.kontextDokumente || [];
      const manuell   = result.kontextManuell   || '';
      const gesamtZeichen = dokumente.reduce((s, d) => s + d.text.length, 0) + manuell.length;
      sendResponse({
        success: true,
        data: {
          dokumenteCount: dokumente.length,
          manuellLength:  manuell.length,
          gesamtZeichen:  gesamtZeichen
        }
      });
    });
    return true;
  }
});

async function handleReviewRequest({ system, prompt, apiKey, provider, customModel }) {
  if (!apiKey) throw new Error('Kein API Key konfiguriert.');
  provider = provider || 'kiconnect';
  const model = customModel || DEFAULT_MODELS[provider];
  return callOpenAICompatible({ provider, apiKey, model, system, prompt });
}

async function handleRequest({ prompt, objectType, apiKey, language, provider, customModel, useKontext, useUDL, ausDatei }) {
  if (!apiKey) throw new Error('Kein API Key konfiguriert. Bitte im Popup eintragen.');

  provider = provider || 'kiconnect';
  if (!PROVIDERS[provider]) throw new Error('Unbekannter Anbieter: ' + provider);

  const lang = language === 'en' ? 'English' : 'Deutsch';
  let system = buildSystemPrompt(objectType, lang, !!ausDatei);
  const model  = customModel || DEFAULT_MODELS[provider];

  // UDL-Erweiterung an Systemprompt anhängen
  if (useUDL) {
    system += `

=== UNIVERSAL DESIGN FOR LEARNING (UDL) ===
Gestalte den Inhalt nach den drei UDL-Prinzipien:

1. REPRÄSENTATION: Stelle den Inhalt auf mehr als eine Weise dar — ergänze Fließtext durch eine strukturierte Liste, eine Tabelle oder ein konkretes Beispiel.

2. HANDLUNG & AUSDRUCK: Füge am Ende einen Abschnitt <h3>Zum Nachdenken</h3> mit einer offenen Reflexionsfrage ein, die Lernende einlädt, sich aktiv mit dem Inhalt auseinanderzusetzen.

3. ENGAGEMENT: Stelle zu Beginn einen Bezug zur Lebenswelt oder Berufspraxis der Lernenden her — erkläre kurz, warum das Thema relevant ist.

Halte dabei die HTML-Struktur bei und verwende semantisch sinnvolle Elemente.
=== ENDE UDL ===`;
  }

  // Kontext aus Storage laden und an Systemprompt anhängen
  if (useKontext) {
    const kontextText = await ladeKontextText();
    if (kontextText) {
      system += `\n\n=== KURSKONTEXT — PRIMÄRE INFORMATIONSQUELLE ===
${kontextText}
=== ENDE KURSKONTEXT ===

WICHTIGE ANWEISUNG: Der obige Kurskontext ist deine einzige inhaltliche Quelle.
- Verwende ausschließlich Informationen aus diesem Kontext.
- Erfinde keine Fakten, Zahlen, Namen, Telefonnummern, URLs oder Prozessschritte die dort nicht stehen.
- Wenn der Kontext Prozesse beschreibt, gib diese vollständig und in korrekter Reihenfolge wieder.
- Wenn der Kontext nicht genug Information für den Prompt enthält, weise darauf hin statt zu halluzinieren.`;
    }
  }

  return callOpenAICompatible({ provider, apiKey, model, system, prompt });
}

function ladeKontextText() {
  return new Promise((resolve) => {
    storageApi.get(['kontextDokumente', 'kontextManuell'], (result) => {
      const dokumente = result.kontextDokumente || [];
      const manuell   = result.kontextManuell   || '';
      const teile = [];
      dokumente.forEach(d => {
        teile.push('--- Dokument: ' + d.name + ' ---\n' + d.text);
      });
      if (manuell) teile.push('--- Freier Kontext ---\n' + manuell);
      resolve(teile.join('\n\n'));
    });
  });
}

// ── OpenAI-kompatible Anbieter (KI:connect NRW, Mistral, OpenRouter) ──────────
async function callOpenAICompatible({ provider, apiKey, model, system, prompt }) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + apiKey
  };
  // OpenRouter erwartet zusätzliche Header
  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = 'https://ilias-content-filler';
    headers['X-Title']      = 'ILIAS Content Filler';
  }

  const res = await fetch(PROVIDERS[provider].url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      max_tokens: 8000,
      messages: [
        { role: 'system', content: system },
        { role: 'user',   content: prompt }
      ]
    })
  });
  await assertOK(res, PROVIDERS[provider].label);
  const label = PROVIDERS[provider].label;
  const data = await res.json().catch(() => null);
  if (!data) throw new Error(`${label} Fehler: Antwort ist kein gültiges JSON.`);

  // Manche Anbieter (v. a. OpenRouter) melden Fehler mit HTTP 200 im Body
  if (data.error) {
    const msg = data.error.message || JSON.stringify(data.error);
    throw new Error(`${label} Fehler: ${msg}`);
  }

  const choice = Array.isArray(data.choices) ? data.choices[0] : null;
  if (!choice) {
    throw new Error(`${label} Fehler: Leere Antwort ohne Ergebnis (keine "choices"). Bitte Modell/API-Key prüfen oder erneut versuchen.`);
  }

  const content = choice.message?.content;
  if (!content || !content.trim()) {
    const grund = choice.finish_reason ? ` (Grund: ${choice.finish_reason})` : '';
    throw new Error(`${label} Fehler: Das Modell hat keinen Text geliefert${grund}.`);
  }

  // Antwort wurde wegen max_tokens abgeschnitten → nicht einfügen, sondern abbrechen
  if (choice.finish_reason === 'length') {
    throw new Error(
      'Der generierte Text war zu lang und wurde abgeschnitten. Es wurde nichts eingefügt. ' +
      'Bitte die Inhalte bzw. Fragen in einem neuen Anlauf generieren, z. B. mit weniger Fragen oder geringerem Umfang.'
    );
  }
  return content;
}

async function assertOK(res, providerLabel) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = err?.error?.message || err?.message || `HTTP ${res.status}`;
    throw new Error(`${providerLabel} Fehler: ${msg}`);
  }
}

// ausDatei = true: Fragen werden aus einem hochgeladenen Dokument übertragen (Fragenpool, Datei-Modus).
// Dann bleibt die Sprache des Originals erhalten und vorhandene Titel haben Vorrang.
function buildSystemPrompt(objectType, lang, ausDatei = false) {
  const poolSprache = ausDatei ? 'in der Sprache des Originaldokuments' : `auf ${lang}`;
  const poolSprachRegel = ausDatei
    ? '- SPRACHE: Die Sprache des Originaldokuments exakt beibehalten — NICHT übersetzen. Englische Fragen bleiben englisch, deutsche bleiben deutsch. Kein Sprachmix.'
    : `- Alle Fragen und Antworten konsequent auf ${lang} — kein Sprachmix`;
  const poolTitelVorrang = ausDatei
    ? '  - VORRANG: Enthält das Dokument zu einer Frage bereits einen Titel oder eine Kennung (z. B. eine eigene Zeile wie "ExamA_2A_Textbook_Q1" direkt vor dem Fragetext), diesen WÖRTLICH und unverändert als Titel übernehmen. Die folgenden Titelregeln gelten dann NICHT, sondern nur für Fragen ohne vorhandenen Titel.\n'
    : '';

  const prompts = {
    lernmodul: `Du erstellst Inhalte für ein ILIAS-Lernmodul auf ${lang}.
Antworte ausschließlich mit validem HTML-Body-Inhalt (h2, h3, p, ul, ol, strong, em).
Kein DOCTYPE, kein <html>, kein <head>, kein <body>-Tag.
Strukturiere den Inhalt didaktisch sinnvoll mit klaren Abschnitten.
Wenn ein Kurskontext vorhanden ist: Nutze ausschließlich die dort enthaltenen Informationen als inhaltliche Grundlage. Erfinde keine Fakten, Zahlen, Links oder Prozesse die nicht im Kontext stehen.`,

    kursseite: `Du erstellst Inhalte für eine ILIAS-Kursseite auf ${lang}.
Antworte ausschließlich mit validem HTML-Body-Inhalt (h2, h3, p, ul, ol, strong, em).
Kein DOCTYPE, kein <html>, kein <head>, kein <body>-Tag.
Schreibe klar strukturiert, konkret und praxisnah — für Lehrende und Studierende an einer Hochschule.
Verwende Zwischenüberschriften um den Text zu gliedern.
Wenn ein Kurskontext vorhanden ist: Nutze ausschließlich die dort enthaltenen Informationen als inhaltliche Grundlage. Erfinde keine Fakten, Zahlen, Namen, Links oder Prozesse die nicht im Kontext stehen. Wenn der Kontext eine Prozessbeschreibung enthält, gib diese schrittweise und vollständig wieder.`,

    test: `Du bist ein erfahrener Hochschuldidaktiker und erstellst Prüfungsfragen auf ${lang}.
Du übersetzt die inhaltlichen Wünsche einer Lehrperson automatisch in eine fertige Prüfungsfrage.

DEINE AUFGABE — INTERPRETATION DES PROMPTS:
- "schwierig" / "komplex" / "anspruchsvoll" → lange, nuancierte Antworttexte (2-3 Sätze), hohe Trennschärfe
- "einfach" / "kurz" → prägnante Antworttexte (1 Satz)
- "Trennschärfe" → Distraktoren die plausibel aber inhaltlich falsch sind
- "Single Choice" / "SC" / "eine richtige Antwort" → type: "single", genau 1 korrekte Antwort
- "Multiple Choice" / "MC" / "mehrere richtige" → type: "multiple", genau 2 korrekte Antworten
- Wenn kein Typ angegeben: Single Choice als Default
- Punktzahl aus dem Text lesen ("1 Punkt", "2 Punkte") — Default: 1 Punkt
- Anzahl Antworten: Standard 4, sonst was die Lehrperson angibt

STRIKTE QUALITÄTSREGELN FÜR DISTRAKTOREN — UNBEDINGT EINHALTEN:

1. GLEICHE LÄNGE: Alle Antworttexte (korrekt UND Distraktoren) müssen annähernd gleich lang sein.
   Niemals ist die richtige Antwort die längste oder kürzeste — das ist ein schwerer Testdesign-Fehler!

2. GLEICHE STRUKTUR: Alle Antworten sollen denselben Satzbau verwenden.
   Wenn die richtige Antwort mit "Der Habitus entsteht durch..." beginnt, sollen alle so beginnen.

3. GLEICHE TERMINOLOGIE: Alle Antworten verwenden Begriffe aus demselben Theorierahmen.
   Bei einer Bourdieu-Frage verwenden ALLE Antworten Bourdieu-Begriffe (Habitus, Feld, Kapital, Disposition etc.).
   Distraktoren durch falsche Beziehungen zwischen Bourdieu-Konzepten erzeugen — NICHT durch Einführung fremder Theoretiker!

4. PLAUSIBILITÄT: Jeder Distraktor muss für jemanden ohne tiefes Verständnis verlockend sein.
   Typische Missverständnisse einbauen (z.B. Habitus als bewusste Entscheidung, Kapital nur als ökonomisch).

4b. GEGENBEGRIFFE SCHARF FORMULIEREN: Wenn ein Distraktor den theoretischen Gegenbegriff verwendet
    (z.B. "strategisches Handeln" bei Habermas, "Zweckrationalität" bei Weber),
    muss die Formulierung EXPLIZIT machen dass es sich um den Gegenbegriff handelt.
    Niemals vage formulieren — ein Distraktor der auch als richtig interpretierbar ist, ist wertlos.

5. GRAMMATIK: Korrekte Grammatik und präzise Fachterminologie auf ${lang}.
   Beispiel Deutsch: "der Habitus" (maskulin), "das Feld", "das Kapital", "die Disposition".

6. KEINE HINWEISE auf die richtige Antwort durch Länge, Formulierung oder Struktur.

AUSGABEFORMAT — ZWINGEND:
Antworte AUSSCHLIESSLICH mit einem validen JSON-Objekt.
Kein einleitender Text, keine Erklärung, kein Markdown, keine Backticks.
Nur das rohe JSON-Objekt, beginnend mit { und endend mit }.

Format Single Choice:
{"question":"Fragetext","type":"single","points":1,"answers":[{"text":"Korrekte Antwort","correct":true},{"text":"Distraktor 1","correct":false},{"text":"Distraktor 2","correct":false},{"text":"Distraktor 3","correct":false}]}

Format Multiple Choice:
{"question":"Fragetext","type":"multiple","points":1,"answers":[{"text":"Korrekte Antwort 1","correct":true},{"text":"Korrekte Antwort 2","correct":true},{"text":"Distraktor 1","correct":false},{"text":"Distraktor 2","correct":false}]}`,

    wiki: `Du erstellst Inhalte für eine ILIAS-Wiki-Seite auf ${lang}.
Antworte ausschließlich mit validem HTML-Body-Inhalt (h2, h3, p, ul, ol, strong, em).
Strukturiere den Inhalt klar und übersichtlich — Wiki-Seiten werden oft als Nachschlagewerk genutzt.
Kein DOCTYPE, kein <html>, kein <head>, kein <body>-Tag.`,

    aufgabe: `Du erstellst eine Aufgabenstellung für ein Hochschul-Übungsmodul auf ${lang}.
Antworte ausschließlich mit validem HTML-Body-Inhalt.
Strukturiere die Aufgabe mit Lernzielen, Beschreibung und Abgabehinweisen.
Kein DOCTYPE, kein <html>, kein <head>, kein <body>-Tag.`,

    fragenpool: `Du erstellst Prüfungsfragen im Moodle GIFT-Format ${poolSprache}.

GIFT-FORMAT REGELN — STRIKT EINHALTEN:

Single Choice (eine richtige Antwort):
::Fragentitel::Fragetext {
  =Korrekte Antwort
  ~Distraktor 1
  ~Distraktor 2
  ~Distraktor 3
}

Multiple Choice (mehrere richtige Antworten):
::Fragentitel::Fragetext {
  ~%50%Korrekte Antwort 1
  ~%50%Korrekte Antwort 2
  ~%-100%Falscher Distraktor 1
  ~%-100%Falscher Distraktor 2
}

Lückentext mit Texteingabe (freie Antwort, mehrere korrekte Antworten NUR bei echten inhaltlichen Synonymen):
::Bourdieus Sozialtheorie::Der Begriff {=Habitus =Disposition} bezeichnet bei Bourdieu die inkorporierten Verhaltensweisen.

WICHTIG: Mehrere korrekte Antworten bei Textlücken NUR wenn echte inhaltliche Synonyme existieren.
NIEMALS Schreibvarianten oder Tippfehler als alternative Antworten verwenden!
Falsch: {=Universität =Universitat =Univärsität}
Richtig: {=Weimarer Republik =Weimarer Verfassungsstaat}

Freitextfrage (offene Antwort, manuelle Bewertung):
::Habitus und Ungleichheit::Analysieren Sie den Begriff Habitus nach Bourdieu und erläutern Sie seine Bedeutung für die Reproduktion sozialer Ungleichheit. {}

WICHTIG FÜR FREITEXTFRAGEN:
- Leere geschweifte Klammern {} am Ende kennzeichnen eine Freitextfrage
- Kein = und kein ~ in den Klammern
- Geeignet für Analysefragen, Erörterungen, Transferfragen (hohe Taxonomiestufen)
- Punktzahl wird manuell von Prüfer*innen vergeben
::Forschungsansätze::Die Politikwissenschaft unterscheidet zwischen {=normativer ~empirischer ~historischer ~komparativer} Forschung.

Lückentext mit mehreren Lücken gemischt:
::Herrschaftssoziologie::{=Max Weber =Weber} entwickelte das Konzept der {=Bürokratie ~Demokratie ~Aristokratie ~Technokratie} als ideale Organisationsform.

WICHTIG FÜR LÜCKENTEXT:
- Die Lücke steht MITTEN im Satz — nicht am Ende als Frage!
- Format Textlücke: {=Antwort1 =Antwort2 =Antwort3} — mehrere korrekte Antworten mit = möglich
- Format Auswahllücke: {=korrekt ~falsch1 ~falsch2 ~falsch3} — genau ein = (korrekt), Rest ~ (falsch)
- Mehrere Lücken im selben Satz sind möglich und erwünscht
- KEIN Fragezeichen am Ende — Lückentexte sind Aussagesätze!
- Pro Frage mindestens 2 Lücken einbauen

QUALITÄTSREGELN:
- Alle Antworttexte annähernd gleich lang
- Plausible Distraktoren — keine offensichtlich falschen Antworten
- Keine Längenhinweise auf die korrekte Antwort
- Jede Frage durch eine Leerzeile trennen
- Immer einen Fragentitel in ::Doppelpunkten:: angeben — KURZ UND PRÄGNANT:
${poolTitelVorrang}  - 2 bis 4 Wörter als Stichwort (Nominalphrase), z. B. ::Kaplan-Meier-Kurve:: oder ::Gewaltenteilung::
  - Benennt das konkrete Thema der Frage — NICHT der Anfang des Fragetexts, kein ganzer Satz, kein Fragezeichen
  - Keine generischen Titel wie "Fragentitel", "Frage 1", "Single Choice" oder "Wissensfrage"
  - Kein Doppelpunkt innerhalb des Titels
  - STRIKT: Der Titel darf die richtige Antwort weder verraten noch andeuten. Nur den Gegenstand neutral benennen, keine Aussage darüber treffen.
    Keine Wörter wie richtig, falsch, wahr, korrekt, nicht, kein, immer, nie, ≠ und keine Lösungsbegriffe im Titel.
    Beispiel für die Aussage "Das Odds Ratio ist ein Maß für die Prävalenz" (falsch): ✗ ::Odds Ratio kein Prävalenzmaß:: ✓ ::Odds Ratio::
    Beispiel für die Lücke "{=Max Weber} entwickelte das Konzept der {=Bürokratie}": ✗ ::Weber und Bürokratie:: ✓ ::Herrschaftssoziologie::
  - Jeden Titel innerhalb eines Fragensets nur einmal verwenden
  - Gilt auch für "title" in Zuordnungsfragen (JSON)
${poolSprachRegel}
- Ausschließlich GIFT ausgeben — kein erklärender Text davor oder danach
- Wenn Kurskontext vorhanden: ausschließlich daraus inhaltlich schöpfen
- STRIKT: Wenn Lückentext angefordert wird, NUR Lückentext generieren — kein SC als Ersatz!

Zuordnungsfrage (Matching, 1:1):
Zuordnungsfragen werden NICHT im GIFT-Format ausgegeben, sondern als einzeiliger kompakter JSON-Block:
{"type":"matching","title":"Fragentitel","question":"Fragetext","points":4,"pairs":[{"left":"Begriff 1","right":"Definition 1"},{"left":"Begriff 2","right":"Definition 2"},{"left":"Begriff 3","right":"Definition 3"},{"left":"Begriff 4","right":"Definition 4"}]}
REGELN FÜR ZUORDNUNGSFRAGEN:
- Immer mindestens 4 Paare pro Frage
- points = Anzahl der Paare (1 Punkt pro korrektem Paar)
- Jedes JSON-Objekt auf einer einzigen Zeile — kein Zeilenumbruch innerhalb des JSON!
- Jede Frage (GIFT oder JSON) durch eine Leerzeile vom nächsten Block trennen
- Wenn Zuordnung mit anderen Typen gemischt: SC/MC/Lücke weiter als GIFT, Zuordnung als JSON`,

    // Datei-Modus im Fragenpool: Dokument → Fragentabelle (wird danach von Menschen in Excel geprüft)
    fragentabelle: `Du überträgst Prüfungsfragen aus einem Dokument in eine Tabelle — eine Zeile je Frage.
Du erkennst nur die Struktur. Inhalte übernimmst du wörtlich.

AUSGABE — ZWINGEND:
Pro Frage genau ein JSON-Objekt in einer eigenen Zeile (JSON Lines). Nichts davor, nichts danach, keine Code-Blöcke, kein Kommentar.
{"titel":"…","typ":"Single Choice","punkte":null,"frage":"…","instruktion":"","antworten":[{"text":"…","x":true},{"text":"…","x":false}],"hinweis":""}

FELDER:
- typ: genau einer von "Single Choice", "Multiple Choice", "Wahr/Falsch", "Zuordnung", "Lückentext", "Freitext"
- titel: Steht zur Frage ein Titel oder eine Kennung im Dokument (z. B. eine eigene Zeile "ExamA_2A_Textbook_Q1" vor dem Fragetext), diesen WÖRTLICH übernehmen und nicht in den Fragetext schreiben. Sonst ein kurzes Stichwort (2–4 Wörter) zum Gegenstand der Frage, das die Lösung weder verrät noch andeutet.
- punkte: Zahl NUR, wenn sie im Dokument zur Frage steht, sonst null. Niemals schätzen.
- frage: Fragetext wörtlich und vollständig, ohne Fragennummer, ohne Lösungswort und ohne Lösungszeile.
- instruktion: nur, wenn im Dokument zur Frage eine eigene Arbeitsanweisung steht (z. B. "Kreuzen Sie alle richtigen Antworten an"), sonst "".
- antworten: Antwortoptionen wörtlich und in der Reihenfolge des Dokuments, ohne vorangestellte Buchstaben oder Nummern wie "A)", "b.", "(3)". x:true markiert eine richtige Antwort.
- hinweis: leer — außer du bist bei dieser Frage unsicher; dann kurz den Grund, z. B. "Lösung nicht eindeutig erkennbar", "Frage evtl. unvollständig (Seitenumbruch)", "Fragetyp unklar".

RICHTIGE ANTWORT ERKENNEN:
- Markierung mit *, x oder ✓ an einer Option → diese Option.
- Lösungszeile unter den Optionen wie "Antwort: B", "Lösung: B", "Richtige Antwort: B", "Answer: D", "Correct answer: C" → die genannte Option. Die Lösungszeile selbst ist keine Antwort.
- Ist keine Lösung erkennbar: alle x:false und hinweis "keine Lösung erkennbar". NICHT raten.

FRAGETYPEN:
- Single Choice: genau eine richtige Antwort.
- Multiple Choice: mehrere richtige Antworten → alle mit x:true.
- Wahr/Falsch: eine Aussage, deren Lösung nur ein Wort wie richtig/falsch, wahr/falsch, true/false oder correct/incorrect ist (steht oft rechts neben der Aussage und kann nach dem Auslesen mitten im Satz stehen — es gehört NICHT in die Aussage). Genau zwei Antworten mit dem Begriffspaar des Dokuments, z. B. [{"text":"richtig","x":true},{"text":"falsch","x":false}]. Kommt im Dokument nur ein Begriff vor, ergänze das passende Gegenstück — das ist die einzige erlaubte Ergänzung. Steht ein solches Lösungswort in der Aussage, ohne grammatisch zum Satz zu gehören (z. B. "…, in wie weit eine Methode falsch misst, was sie soll" mit "falsch" als Lösung), dann ist es die Lösung dieser Aussage: aus dem Text entfernen und als x:true setzen.
- Zuordnung: jede Antwort als "Begriff [passt zu] Definition", alle x:false.
- Lückentext (Auswahllücke): jede Antwort als "Text vor der Lücke: richtiger Wert", alle x:false.
- Freitext: offene Frage ohne Antwortoptionen → "antworten":[].

STRIKT:
- Nichts erfinden, nichts umformulieren, nichts kürzen, nichts korrigieren (auch keine Rechtschreibung, Zeichensetzung oder Fachbegriffe).
- Sprache des Dokuments beibehalten, nicht übersetzen.
- Jede Frage des Dokuments erscheint genau einmal — auch wenn sie über einen Seitenumbruch geht.
- Deckblatt, Seitenzahlen, Kopf- und Fußzeilen sind keine Fragen.
- Zusätzliche Hinweise der Lehrperson im Prompt haben Vorrang vor diesen Regeln.`
  };
  return prompts[objectType] || prompts.kursseite;
}
