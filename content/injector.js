// content/injector.js
// Injiziert das schwebende Panel in ILIAS-Seiten

(async () => {

  // ── Panel-Übersetzungen ───────────────────────────────────────────────────
  let _panelLang = 'de';
  const pt = key => (PANEL_TRANSLATIONS[_panelLang] || PANEL_TRANSLATIONS.de)[key] || key;

  const PANEL_TRANSLATIONS = {
    de: {
      tab_ki:'🤖 KI', tab_manuell:'✏️ Manuell', tab_datei:'📄 Datei',
      tab_pool:'📝 Pool', tab_pruefung:'🎓 Prüfung', tab_audit:'📋 Audit',
      btn_close_title:'Schließen',
      label_detected_type:'Erkannter Typ:',
      hint_ki_test:'💡 <strong>Test-Modus:</strong> Prompt eingeben → JSON wird generiert → Fragetext + Antworten automatisch eingetragen.',
      hint_ki_pruefung:'💡 <strong>Prüfungseinstellungen:</strong> Bitte den 🎓 Prüfung-Tab verwenden um die Einstellungen automatisch zu setzen.',
      hint_ki_lernmodul:'💡 <strong>Lernmodul:</strong> Erst einen Textblock im Seiten-Editor anklicken, dann hier generieren.',
      hint_ki_wiki:'💡 <strong>Wiki:</strong> Strukturierte Wiki-Seite mit [[Begriff]]-Links generieren.',
      hint_ki_default:'💡 <strong>ILIAS 9:</strong> Erst einen Textblock im Seiten-Editor anklicken, dann hier generieren.',
      lm_banner_html:'📝 <strong>Selbstüberprüfungsfrage bereit!</strong><br>Klicke auf „✨ Generieren" um sie in den aktuellen Frageblock einzufügen.',
      label_lm_thema:'Thema der Seite:', placeholder_lm_thema:'z.B. Einführung in die Neurobiologie',
      label_lm_typ:'Seitentyp:',
      lm_typ_einfuehrung:'Einführung', lm_typ_kerninhalt:'Kerninhalt',
      lm_typ_vertiefung:'Vertiefung', lm_typ_zusammenfassung:'Zusammenfassung',
      label_lm_lernziel:'Lernziel:', placeholder_lm_lernziel:'z.B. Studierende können Grundbegriffe der Neurobiologie benennen',
      label_lm_zielgruppe:'Zielgruppe', label_optional:'(optional)',
      placeholder_lm_zielgruppe:'z.B. Erstsemester',
      label_lm_woerter:'Wörter',
      lm_mit_frage:'Selbstüberprüfungsfrage am Ende einfügen',
      label_lm_fragetyp:'Fragetyp:',
      lm_fragetyp_sc:'Single Choice (eine richtige Antwort)',
      lm_fragetyp_mc:'Multiple Choice (mehrere richtige Antworten)',
      label_wiki_typ:'Wiki-Seitentyp:',
      wiki_typ_startseite:'Startseite (Hauptseite des Wikis)',
      wiki_typ_unterseite:'Unterseite',
      wiki_typ_glossar:'Glossarseite',
      label_wiki_thema:'Thema / Seitentitel:',
      placeholder_wiki_thema:'z.B. Medienpädagogik',
      label_wiki_beschreibung:'Kurzbeschreibung (optional):',
      placeholder_wiki_beschreibung:'z.B. Grundlagen und Schlüsselbegriffe',
      label_wiki_verlinkungen:'Unterseiten verlinken (optional):',
      placeholder_wiki_verlinkungen:'z.B. Medienkompetenz, Digitale Bildung, E-Learning',
      hint_wiki_verlinkungen:'Komma- oder Semikolon-getrennte Liste. Diese werden als Überschriften mit [[Seitenname]]-Links eingefügt.',
      label_wiki_nur_uebersicht:'Nur Übersicht ohne Fließtext (reine Seitenliste)',
      hint_wiki_links:'💡 Diese Begriffe werden als Überschriften mit [[Begriff]]-Links eingefügt.',
      label_prompt:'Prompt / Thema:', placeholder_prompt:'z.B. Erstelle eine strukturierte Einführungsseite zum Thema Datenschutz an der Hochschule. Zielgruppe: Studierende im 1. Semester.',
      label_woerter_hint:'ca. Umfang des generierten Textes',
      label_kontext:'📚 Kurskontext nutzen', label_udl:'♿ UDL-Prinzipien anwenden',
      btn_generate:'✨ Generieren',
      hint_manuell_html:'💡 <strong>ILIAS 9:</strong> Textblock anklicken, dann einfügen. Klappt nicht? Plugin kopiert automatisch in Zwischenablage → Strg+V im Block.',
      label_manuell_content:'Inhalt (Text oder HTML):', btn_insert:'Einfügen',
      placeholder_manuell:'Text oder HTML hier eingeben...\n\nBeispiel:\n<h2>Einleitung</h2>\n<p>In dieser Einheit...</p>',
      hint_pool_html:'📝 Erstelle mehrere Fragen auf einmal und lade sie als QTI-ZIP für den ILIAS-Import herunter.',
      label_modus:'Modus:', pool_modus_ki:'✨ KI generiert', pool_modus_datei:'📄 Aus Word/Text (1:1)',
      label_pool_thema:'Thema / Prompt:', placeholder_pool_thema:'z.B. Grundlagen der Neurobiologie — Aktionspotential und Synapsenübertragung. Schwierigkeitsgrad: mittel. Zielgruppe: Bachelorstudierende.',
      label_pool_anzahl:'Anzahl', pool_anzahl_max:'(max. 10)',
      pool_empfehlung:'💡 Empfehlung: max. 10 Fragen pro Anfrage für beste Qualität.',
      label_pool_fragetypen:'Fragetypen:',
      pool_luecke:'Lückentext', pool_freitext:'Freitext', pool_zuordnung:'Zuordnung',
      hint_pool_datei_html:'📄 Lade eine Word- oder Textdatei mit bereits formulierten Fragen hoch. Das Plugin überträgt sie ins GIFT-Format und erstellt die QTI-Datei.',
      label_pool_datei:'Datei (.docx, .txt oder .pdf):',
      pool_datei_nolimit_html:'💡 Kein Fragenlimit — alle Fragen aus der Datei werden übersetzt (auch 90+).',
      label_pool_datei_prompt:'Interpretationshinweise für die KI',
      placeholder_pool_datei_prompt:'z.B. "Ergänze bei Wahr/Falsch-Fragen automatisch das Gegenteil." oder "Behandle die Fragen als Lückentext."',
      btn_pool_generieren:'✨ Fragen generieren & QTI erstellen', btn_pool_download:'⬇️ QTI-ZIP herunterladen',
      pool_import_hint:'→ In ILIAS: Fragenpool → Importieren → ZIP auswählen',
      hint_pruefung_html:'🎓 Setzt automatisch alle Standard-Einstellungen für eine summative E-Klausur.',
      label_startzeit:'Startzeit (Zugang Anfang):', placeholder_datum:'TT.MM.JJJJ', placeholder_uhrzeit:'HH:MM',
      btn_startzeit:'⏱ Setzen',
      pruefung_startzeit_hint:'Frühestens 30 Min. nach Schlüsselübergabe. Endzeit bitte manuell eintragen (NTA beachten).',
      label_bearbeitungszeit:'Bearbeitungszeit (Minuten):',
      btn_pruefungssetup:'🎓 Prüfungseinstellungen setzen',
      btn_einleitungstext:'📝 Einleitungstext einfügen',
      pruefung_pflicht:'⚠️ Pflicht danach: Startzeit + Testpasswort prüfen → Speichern.',
      btn_zurueck:'↩ Ergebnis schließen',
      hint_audit_html:'📋 Liest den aktuellen Einstellungsstand aus ILIAS aus und erstellt die QS-Dokumentation.',
      btn_audit:'📋 Auslesen', btn_copy_tabelle:'📄 Kopieren',
      audit_th_einstellung:'Einstellung', audit_th_wert:'Wert', audit_th_status:'Status',
      audit_offen_label:'⚠️ Offene Punkte',
      audit_dialog_label:'💬 Einstellungen per KI ändern',
      placeholder_dialog:'z.B. "Setze den Kurs online und begrenzte Mitgliederzahl auf 25"',
      btn_dialog:'💬 Ausführen', btn_show_email:'✉️ E-Mail-Abschnitt anzeigen',
      audit_email_label:'E-Mail-Abschnitt (Manageapp)', btn_copy_email:'📋 kopieren',
      hint_datei_html:'📄 Dateien (.txt, .md, .html, .docx, .pdf) in den aktiven ILIAS-Editor einfügen.',
      datei_click:'Klicken zum Auswählen', btn_insert_file:'📄 Datei einfügen',
      status_bereit_prefix:'Bereit. Objekttyp: ',
      // Dynamische Strings
      err_no_thema:'⚠️ Bitte ein Thema eingeben.', err_no_prompt:'⚠️ Bitte einen Prompt eingeben.',
      err_no_content:'⚠️ Bitte Inhalt eingeben.', err_no_file:'⚠️ Bitte eine Datei auswählen.',
      err_no_fragetyp:'⚠️ Bitte mindestens einen Fragetyp auswählen.',
      err_no_instruction:'⚠️ Bitte eine Anweisung eingeben.',
      err_audit_first:'⚠️ Bitte zuerst Einstellungen auslesen.',
      err_no_apikey:'⚠️ Kein API Key — bitte im Popup eintragen.',
      err_audit_not_loaded:'❌ Audit-Modul nicht geladen.',
      err_generic:'❌ Fehler: ', err_mammoth:'❌ mammoth.js konnte nicht geladen werden. Internetverbindung prüfen.',
      err_copy_failed:'⚠️ Kopieren fehlgeschlagen — bitte manuell markieren.',
      err_copy_failed_short:'⚠️ Kopieren fehlgeschlagen.',
      generating:'⏳ Generiere…', generating_content:'⏳ Generiere Inhalt…',
      generating_page:'⏳ Generiere Seiteninhalt…', generating_frage:'⏳ Generiere Frage…',
      generating_frage_status:'⏳ Generiere Selbstüberprüfungsfrage…',
      inserting_word:'⏳ Füge Word-Inhalt ein…', loading_word:'⏳ Lade Word-Datei…',
      loading_file:'⏳ Lese Datei…', extracting_pdf:'⏳ Extrahiere PDF-Text…',
      pool_generating:'⏳ Generiere Fragen…', pool_status:'⏳ Fragenpool wird generiert…',
      pool_converting:'⏳ Konvertiere GIFT → QTI…', pool_creating_zip:'⏳ Erstelle QTI-ZIP…',
      btn_pruefung_running:'⏳ Setze Einstellungen…', status_pruefung_running:'⏳ Setze Prüfungseinstellungen…',
      btn_dialog_running:'⏳ KI interpretiert…', btn_einleitung_running:'⏳ Füge Text ein…',
      success_frage:'✅ Frage eingefügt! Bitte speichern.',
      success_word:'✅ Word-Datei eingefügt! Bitte Speichern klicken.',
      success_file:'✅ Datei eingefügt! Bitte Speichern klicken.',
      status_bereit_kurz:'Bereit.', btn_pruefung_retry:'🎓 Erneut ausführen',
      btn_audit_retry:'🔄 Erneut auslesen', status_dialog_done:'✅ KI-Dialog ausgeführt.',
      audit_ok:'✅ Alle Einstellungen in Ordnung.', audit_offen_suffix:' offene Punkt(e) gefunden.',
      audit_copy_ok:'✅ Kopiert!', email_copy_ok:'✅ kopiert!',
      show_email_show:'✉️ E-Mail-Abschnitt anzeigen', show_email_hide:'✉️ E-Mail-Abschnitt ausblenden',
      startzeit_set_prefix:'✅ Startzeit eingetragen: ', startzeit_set_suffix:'\nBitte Speichern klicken.',
      startzeit_not_found:'⚠️ Startzeit-Feld nicht gefunden — bitte manuell eintragen.',
      status_frageneditor:'📝 Frageneditor erkannt — Prompt anpassen und „✨ Generieren" klicken.',
      dialog_changes_suffix:' Einstellung(en) geändert:\n', dialog_not_found:'⚠️ Nicht gefunden: ',
      dialog_save:'\n\n💾 Bitte Speichern klicken!',
      hint_frage_modus:'💡 <strong>Fragen-Modus:</strong> Prompt eingeben → Frage wird automatisch eingetragen.',
      einleitung_ready:'📝 Prüfungsbedingungstext bereit! Bitte: 1. Textblock anklicken → 2. „Einfügen" klicken → 3. Speichern',
      success_page_inserted:'✅ Seiteninhalt eingefügt!\n\n📝 Nächster Schritt:\n1. Im Seiteneditor Plus → Frage anklicken\n2. Fragetyp wählen → Neue Frage\n3. Plugin erkennt Kontext → „✨ Generieren" klicken',
    },
    en: {
      tab_ki:'🤖 AI', tab_manuell:'✏️ Manual', tab_datei:'📄 File',
      tab_pool:'📝 Pool', tab_pruefung:'🎓 Exam', tab_audit:'📋 Audit',
      btn_close_title:'Close',
      label_detected_type:'Detected type:',
      hint_ki_test:'💡 <strong>Test mode:</strong> Enter prompt → JSON is generated → Question text + answers inserted automatically.',
      hint_ki_pruefung:'💡 <strong>Exam settings:</strong> Please use the 🎓 Exam tab to apply settings automatically.',
      hint_ki_lernmodul:'💡 <strong>Learning module:</strong> Click a text block in the page editor first, then generate here.',
      hint_ki_wiki:'💡 <strong>Wiki:</strong> Generate structured wiki page with [[concept]]-links.',
      hint_ki_default:'💡 <strong>ILIAS 9:</strong> Click a text block in the page editor first, then generate here.',
      lm_banner_html:'📝 <strong>Self-check question ready!</strong><br>Click "✨ Generate" to insert it into the current question block.',
      label_lm_thema:'Page topic:', placeholder_lm_thema:'e.g. Introduction to neurobiology',
      label_lm_typ:'Page type:',
      lm_typ_einfuehrung:'Introduction', lm_typ_kerninhalt:'Core content',
      lm_typ_vertiefung:'Deep dive', lm_typ_zusammenfassung:'Summary',
      label_lm_lernziel:'Learning objective:', placeholder_lm_lernziel:'e.g. Students can name key concepts of neurobiology',
      label_lm_zielgruppe:'Target group', label_optional:'(optional)',
      placeholder_lm_zielgruppe:'e.g. First-year students',
      label_lm_woerter:'Words',
      lm_mit_frage:'Add self-check question at the end',
      label_lm_fragetyp:'Question type:',
      lm_fragetyp_sc:'Single Choice (one correct answer)',
      lm_fragetyp_mc:'Multiple Choice (multiple correct answers)',
      label_wiki_typ:'Wiki page type:',
      wiki_typ_startseite:'Main page (start page of the wiki)',
      wiki_typ_unterseite:'Sub-page',
      wiki_typ_glossar:'Glossary page',
      label_wiki_thema:'Topic / Page title:',
      placeholder_wiki_thema:'e.g. Media pedagogy',
      label_wiki_beschreibung:'Brief description (optional):',
      placeholder_wiki_beschreibung:'e.g. Fundamentals and key concepts',
      label_wiki_verlinkungen:'Link sub-pages (optional):',
      placeholder_wiki_verlinkungen:'e.g. Media literacy, Digital learning, E-learning',
      hint_wiki_verlinkungen:'Comma- or semicolon-separated list. These will be inserted as headings with [[page name]]-links.',
      label_wiki_nur_uebersicht:'Overview only without flowing text (pure page list)',
      hint_wiki_links:'💡 These concepts will be inserted as headings with [[concept]]-links.',
      label_prompt:'Prompt / Topic:', placeholder_prompt:'e.g. Create a structured introduction page on data protection at the university. Target audience: 1st semester students.',
      label_woerter_hint:'approx. length of generated text',
      label_kontext:'📚 Use course context', label_udl:'♿ Apply UDL principles',
      btn_generate:'✨ Generate',
      hint_manuell_html:'💡 <strong>ILIAS 9:</strong> Click a text block, then insert. Not working? Plugin copies automatically to clipboard → Ctrl+V in the block.',
      label_manuell_content:'Content (text or HTML):', btn_insert:'Insert',
      placeholder_manuell:'Enter text or HTML here...\n\nExample:\n<h2>Introduction</h2>\n<p>In this unit...</p>',
      hint_pool_html:'📝 Create multiple questions at once and download them as a QTI-ZIP for ILIAS import.',
      label_modus:'Mode:', pool_modus_ki:'✨ AI generated', pool_modus_datei:'📄 From Word/Text (1:1)',
      label_pool_thema:'Topic / Prompt:', placeholder_pool_thema:'e.g. Fundamentals of neurobiology — action potential and synaptic transmission. Difficulty: medium. Audience: bachelor students.',
      label_pool_anzahl:'Number', pool_anzahl_max:'(max. 10)',
      pool_empfehlung:'💡 Recommendation: max. 10 questions per request for best quality.',
      label_pool_fragetypen:'Question types:',
      pool_luecke:'Fill-in-the-blank', pool_freitext:'Free text', pool_zuordnung:'Matching',
      hint_pool_datei_html:'📄 Upload a Word or text file with pre-written questions. The plugin converts them to GIFT format and creates the QTI file.',
      label_pool_datei:'File (.docx, .txt or .pdf):',
      pool_datei_nolimit_html:'💡 No question limit — all questions from the file will be converted (even 90+).',
      label_pool_datei_prompt:'Interpretation hints for AI',
      placeholder_pool_datei_prompt:'e.g. "Add the opposite for true/false questions automatically." or "Treat questions as fill-in-the-blank."',
      btn_pool_generieren:'✨ Generate questions & create QTI', btn_pool_download:'⬇️ Download QTI-ZIP',
      pool_import_hint:'→ In ILIAS: Question pool → Import → Select ZIP',
      hint_pruefung_html:'🎓 Automatically applies all standard settings for a summative e-exam.',
      label_startzeit:'Start time (access start):', placeholder_datum:'DD.MM.YYYY', placeholder_uhrzeit:'HH:MM',
      btn_startzeit:'⏱ Set',
      pruefung_startzeit_hint:'At least 30 min. after key handover. Please enter end time manually (consider NTA).',
      label_bearbeitungszeit:'Processing time (minutes):',
      btn_pruefungssetup:'🎓 Apply exam settings',
      btn_einleitungstext:'📝 Insert introduction text',
      pruefung_pflicht:'⚠️ Required after: check start time + test password → Save.',
      btn_zurueck:'↩ Close result',
      hint_audit_html:'📋 Reads the current settings from ILIAS and creates QA documentation.',
      btn_audit:'📋 Read', btn_copy_tabelle:'📄 Copy',
      audit_th_einstellung:'Setting', audit_th_wert:'Value', audit_th_status:'Status',
      audit_offen_label:'⚠️ Open items',
      audit_dialog_label:'💬 Change settings via AI',
      placeholder_dialog:'e.g. "Set the course online and limit members to 25"',
      btn_dialog:'💬 Execute', btn_show_email:'✉️ Show email section',
      audit_email_label:'Email section (Manageapp)', btn_copy_email:'📋 copy',
      hint_datei_html:'📄 Insert files (.txt, .md, .html, .docx, .pdf) into the active ILIAS editor.',
      datei_click:'Click to select', btn_insert_file:'📄 Insert file',
      status_bereit_prefix:'Ready. Object type: ',
      // Dynamic strings
      err_no_thema:'⚠️ Please enter a topic.', err_no_prompt:'⚠️ Please enter a prompt.',
      err_no_content:'⚠️ Please enter content.', err_no_file:'⚠️ Please select a file.',
      err_no_fragetyp:'⚠️ Please select at least one question type.',
      err_no_instruction:'⚠️ Please enter an instruction.',
      err_audit_first:'⚠️ Please read settings first.',
      err_no_apikey:'⚠️ No API key — please enter it in the popup.',
      err_audit_not_loaded:'❌ Audit module not loaded.',
      err_generic:'❌ Error: ', err_mammoth:'❌ mammoth.js could not be loaded. Check internet connection.',
      err_copy_failed:'⚠️ Copy failed — please select manually.',
      err_copy_failed_short:'⚠️ Copy failed.',
      generating:'⏳ Generating…', generating_content:'⏳ Generating content…',
      generating_page:'⏳ Generating page content…', generating_frage:'⏳ Generating question…',
      generating_frage_status:'⏳ Generating self-check question…',
      inserting_word:'⏳ Inserting Word content…', loading_word:'⏳ Loading Word file…',
      loading_file:'⏳ Reading file…', extracting_pdf:'⏳ Extracting PDF text…',
      pool_generating:'⏳ Generating questions…', pool_status:'⏳ Question pool being generated…',
      pool_converting:'⏳ Converting GIFT → QTI…', pool_creating_zip:'⏳ Creating QTI ZIP…',
      btn_pruefung_running:'⏳ Applying settings…', status_pruefung_running:'⏳ Applying exam settings…',
      btn_dialog_running:'⏳ AI processing…', btn_einleitung_running:'⏳ Inserting text…',
      success_frage:'✅ Question inserted! Please save.',
      success_word:'✅ Word file inserted! Please click Save.',
      success_file:'✅ File inserted! Please click Save.',
      status_bereit_kurz:'Ready.', btn_pruefung_retry:'🎓 Run again',
      btn_audit_retry:'🔄 Read again', status_dialog_done:'✅ AI dialog executed.',
      audit_ok:'✅ All settings are correct.', audit_offen_suffix:' open item(s) found.',
      audit_copy_ok:'✅ Copied!', email_copy_ok:'✅ copied!',
      show_email_show:'✉️ Show email section', show_email_hide:'✉️ Hide email section',
      startzeit_set_prefix:'✅ Start time set: ', startzeit_set_suffix:'\nPlease click Save.',
      startzeit_not_found:'⚠️ Start time field not found — please enter manually.',
      status_frageneditor:'📝 Question editor detected — adjust prompt and click "✨ Generate".',
      dialog_changes_suffix:' setting(s) changed:\n', dialog_not_found:'⚠️ Not found: ',
      dialog_save:'\n\n💾 Please click Save!',
      hint_frage_modus:'💡 <strong>Question mode:</strong> Enter prompt → Question will be inserted automatically.',
      einleitung_ready:'📝 Exam conditions text ready! Please: 1. Click text block → 2. Click "Insert" → 3. Save',
      success_page_inserted:'✅ Page content inserted!\n\n📝 Next step:\n1. In page editor Plus → click question\n2. Choose question type → New question\n3. Plugin detects context → click "✨ Generate"',
    }
  };

  function applyPanelTranslations(lang) {
    _panelLang = lang;
    const tr = PANEL_TRANSLATIONS[lang] || PANEL_TRANSLATIONS.de;
    const panel = document.getElementById('ilias-filler-panel');
    if (!panel) return;
    panel.querySelectorAll('[data-i18n]').forEach(el => {
      const v = tr[el.dataset.i18n]; if (v !== undefined) el.textContent = v;
    });
    panel.querySelectorAll('[data-i18n-html]').forEach(el => {
      const v = tr[el.dataset.i18nHtml]; if (v !== undefined) el.innerHTML = v;
    });
    panel.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const v = tr[el.dataset.i18nPlaceholder]; if (v !== undefined) el.placeholder = v;
    });
    panel.querySelectorAll('[data-i18n-title]').forEach(el => {
      const v = tr[el.dataset.i18nTitle]; if (v !== undefined) el.title = v;
    });
  }

  // Nur auf ILIAS-Seiten aktiv
  if (!window.ILIASDetector || !ILIASDetector.isILIAS()) return;
  if (!ILIASDetector.isLoggedIn()) return;

  const objectType = ILIASDetector.getObjectType();
  const version = ILIASDetector.getVersion();

  // Panel bereits vorhanden?
  if (document.getElementById('ilias-filler-panel')) return;

  // CSS laden
  const style = document.createElement('style');
  style.textContent = getPanelCSS();
  document.head.appendChild(style);

  // Panel HTML einfügen
  const panelContainer = document.createElement('div');
  panelContainer.innerHTML = getPanelHTML(objectType, version);
  document.body.appendChild(panelContainer);

  // Sprache laden und Panel übersetzen
  try {
    const _langResult = await ILIASFillerStorage.getMultiple(['language']);
    _panelLang = _langResult.language || 'de';
    applyPanelTranslations(_panelLang);
    const statusEl2 = document.getElementById('ilias-filler-status');
    if (statusEl2 && _panelLang !== 'de') {
      statusEl2.textContent = pt('status_bereit_prefix') + ILIASDetector.getObjectTypeLabel(objectType);
    }
  } catch(e) {}

  // ── Drag & Drop für Panel ────────────────────────────────────────────
  (function makeDraggable() {
    const panel  = document.getElementById('ilias-filler-panel');
    const header = document.getElementById('ilias-filler-header');
    if (!panel || !header) return;

    let isDragging = false;
    let startX, startY, startLeft, startTop;

    header.addEventListener('mousedown', (e) => {
      // Nicht draggen wenn auf Schließen-Button geklickt
      if (e.target.id === 'ilias-filler-close') return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = panel.getBoundingClientRect();
      startLeft = rect.left;
      startTop  = rect.top;
      panel.style.right = 'auto'; // right deaktivieren, left+top nutzen
      panel.style.left  = startLeft + 'px';
      panel.style.top   = startTop  + 'px';
      document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const newLeft = Math.max(0, Math.min(window.innerWidth - 100, startLeft + dx));
      const newTop  = Math.max(0, Math.min(window.innerHeight - 50,  startTop  + dy));
      panel.style.left = newLeft + 'px';
      panel.style.top  = newTop  + 'px';
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
      document.body.style.userSelect = '';
    });
  })();

  // Einleitungsseite: Manuell-Tab aktiv + Text vorausgefüllt
  if (objectType === 'einleitung') {
    setTimeout(() => {
      // Manuell-Tab aktivieren
      document.querySelectorAll('.ilias-filler-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.ilias-filler-tab-panel').forEach(p => p.classList.remove('active'));
      const manuellTab = document.querySelector('.ilias-filler-tab[data-tab="manuell"]');
      const manuellPanel = document.getElementById('ilias-tab-manuell');
      if (manuellTab)  manuellTab.classList.add('active');
      if (manuellPanel) manuellPanel.classList.add('active');

      // Prüfungsbedingungstext vorausfüllen
      const textarea = document.getElementById('ilias-manual-content');
      if (textarea && !textarea.value) {
        textarea.value = `<h2>Exam Conditions / Prüfungsbedingungen</h2>
<p>Nachfolgend finden Sie die relevanten Regelungen für die Teilnahme an der Klausur. Bitte lesen Sie die Ausführungen sorgfältig. Ihre Zustimmung ist die Voraussetzung, dass Sie die Klausur starten können.</p>
<ul>
<li>Ich bin mit der Durchführung als digitale Prüfung einverstanden.</li>
<li>Ich bin prüfungsfähig.</li>
<li>Ich bin mit der Speicherung meiner Daten einverstanden.</li>
<li>Ich werde keine unerlaubten Hilfsmittel benutzen.</li>
<li>Ich werde während der Klausur mit niemandem kommunizieren (außer notfalls mit der Aufsicht).</li>
<li>Ich werde von der Klausur keine irgendwie gearteten Kopien anfertigen und keine Klausurfragen weiterverbreiten.</li>
<li>Ich werde kein zweites digitales Endgerät nutzen.</li>
<li>Ich versichere, dass ich die vorliegende Arbeit selbstständig und ohne die Benutzung anderer als der angegebenen Hilfsmittel anfertige.</li>
</ul>`;
      }

      // Hilfreichen Hinweis setzen
      ILIASFillerPanel.setStatus(pt('einleitung_ready'));
    }, 200);
  }

  // Prüfungs-Tab automatisch aktivieren wenn auf Einstellungsseite
  if (objectType === 'pruefungssetup') {
    setTimeout(() => {
      const pruefungBtn = document.querySelector('.ilias-filler-tab[data-tab="pruefung"]');
      const pruefungPanel = document.getElementById('ilias-tab-pruefung');
      if (pruefungBtn && pruefungPanel) {
        document.querySelectorAll('.ilias-filler-tab').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.ilias-filler-tab-panel').forEach(p => p.classList.remove('active'));
        pruefungBtn.classList.add('active');
        pruefungPanel.classList.add('active');
      }
    }, 100);
  }

  // Audit-Tab automatisch aktivieren für Kurs, Buchungspool und Buchungsplan
  if (['kurs', 'buchungspool', 'buchungsplan'].includes(objectType)) {
    setTimeout(() => {
      const auditBtn = document.querySelector('.ilias-filler-tab[data-tab="audit"]');
      const auditPanel = document.getElementById('ilias-tab-audit');
      if (auditBtn && auditPanel) {
        document.querySelectorAll('.ilias-filler-tab').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.ilias-filler-tab-panel').forEach(p => p.classList.remove('active'));
        auditBtn.classList.add('active');
        auditPanel.classList.add('active');
      }
    }, 100);
  }

  // Toggle-Button
  const toggleBtn = document.createElement('button');
  toggleBtn.id = 'ilias-filler-toggle';
  toggleBtn.innerHTML = '✏️';
  toggleBtn.title = 'ILIAS Content Filler';
  document.body.appendChild(toggleBtn);

  // Panel-Referenz global setzen (für Filler-Module)
  window.ILIASFillerPanel = {
    setStatus(msg) {
      const el = document.getElementById('ilias-filler-status');
      if (el) {
        el.textContent = msg;
        el.className = 'ilias-filler-status ' +
          (msg.startsWith('✅') ? 'success' : msg.startsWith('❌') ? 'error' : 'info');
      }
    }
  };

  // ── State-Persistenz via sessionStorage ──────────────────────────────────
  // Speichert: Panel sichtbar, aktiver Tab, KI-Prompt, Manuell-Inhalt
  const STATE_KEY = 'ilias-filler-state';
  const LM_CTX_KEY = 'ilias-filler-lm-ctx'; // Separater Key — nur durch Nutzereingabe geschrieben
  const WIKI_CTX_KEY = 'ilias-filler-wiki-ctx';

  function saveLmContext() {
    try {
      const thema      = document.getElementById('ilias-lm-thema')?.value      || '';
      const typ        = document.getElementById('ilias-lm-typ')?.value         || '';
      const lernziel   = document.getElementById('ilias-lm-lernziel')?.value   || '';
      const zielgruppe = document.getElementById('ilias-lm-zielgruppe')?.value || '';
      const umfang     = document.getElementById('ilias-lm-umfang')?.value      || '300';
      const mitFrage   = document.getElementById('ilias-lm-mit-frage')?.checked || false;
      const frageTyp   = document.getElementById('ilias-lm-frage-typ')?.value  || 'single';
      // Nur speichern wenn Thema vorhanden — leere Werte nie überschreiben
      if (!thema) return;
      sessionStorage.setItem(LM_CTX_KEY, JSON.stringify({
        lmThema: thema, lmTyp: typ, lmLernziel: lernziel,
        lmZielgruppe: zielgruppe, lmUmfang: umfang,
        lmMitFrage: mitFrage, lmFrageTyp: frageTyp
      }));
    } catch(e) {}
  }

  function restoreLmContext() {
    try {
      const raw = sessionStorage.getItem(LM_CTX_KEY);
      if (!raw) return;
      const ctx = JSON.parse(raw);
      const lmThema = document.getElementById('ilias-lm-thema');
      const lmTyp = document.getElementById('ilias-lm-typ');
      const lmLernziel = document.getElementById('ilias-lm-lernziel');
      const lmZielgruppe = document.getElementById('ilias-lm-zielgruppe');
      const lmUmfang = document.getElementById('ilias-lm-umfang');
      const lmMitFrage = document.getElementById('ilias-lm-mit-frage');
      const lmFrageTyp = document.getElementById('ilias-lm-frage-typ');
      const frageOptionen = document.getElementById('ilias-lm-frage-optionen');
      if (lmThema) lmThema.value = ctx.lmThema || '';
      if (lmTyp) lmTyp.value = ctx.lmTyp || '';
      if (lmLernziel) lmLernziel.value = ctx.lmLernziel || '';
      if (lmZielgruppe) lmZielgruppe.value = ctx.lmZielgruppe || '';
      if (lmUmfang) lmUmfang.value = ctx.lmUmfang || '300';
      if (lmMitFrage && ctx.lmMitFrage) {
        lmMitFrage.checked = true;
        if (frageOptionen) frageOptionen.style.display = 'block';
      }
      if (lmFrageTyp && ctx.lmFrageTyp) lmFrageTyp.value = ctx.lmFrageTyp;
    } catch(e) {}
  }

  function saveWikiContext() {
    try {
      const thema = document.getElementById('ilias-wiki-thema')?.value || '';
      const typ = document.getElementById('ilias-wiki-typ')?.value || '';
      const beschreibung = document.getElementById('ilias-wiki-beschreibung')?.value || '';
      const verlinkungen = document.getElementById('ilias-wiki-verlinkungen')?.value || '';
      const umfang = document.getElementById('ilias-wiki-umfang')?.value || '400';
      const nurUebersicht = document.getElementById('ilias-wiki-nur-uebersicht')?.checked || false;
      if (!thema) return;
      sessionStorage.setItem(WIKI_CTX_KEY, JSON.stringify({
        wikiThema: thema, wikiTyp: typ, wikiBeschreibung: beschreibung,
        wikiVerlinkungen: verlinkungen, wikiUmfang: umfang, wikiNurUebersicht: nurUebersicht
      }));
    } catch(e) {}
  }

  function restoreWikiContext() {
    try {
      const raw = sessionStorage.getItem(WIKI_CTX_KEY);
      if (!raw) return;
      const ctx = JSON.parse(raw);
      const wikiThema = document.getElementById('ilias-wiki-thema');
      const wikiTyp = document.getElementById('ilias-wiki-typ');
      const wikiBeschreibung = document.getElementById('ilias-wiki-beschreibung');
      const wikiVerlinkungen = document.getElementById('ilias-wiki-verlinkungen');
      const wikiUmfang = document.getElementById('ilias-wiki-umfang');
      const wikiNurUebersicht = document.getElementById('ilias-wiki-nur-uebersicht');
      if (wikiThema) wikiThema.value = ctx.wikiThema || '';
      if (wikiTyp) wikiTyp.value = ctx.wikiTyp || 'unterseite';
      if (wikiBeschreibung) wikiBeschreibung.value = ctx.wikiBeschreibung || '';
      if (wikiVerlinkungen) wikiVerlinkungen.value = ctx.wikiVerlinkungen || '';
      if (wikiUmfang) wikiUmfang.value = ctx.wikiUmfang || '400';
      if (wikiNurUebersicht && ctx.wikiNurUebersicht) wikiNurUebersicht.checked = true;
    } catch(e) {}
  }

  function saveState() {
    try {
      const panel = document.getElementById('ilias-filler-panel');
      const activeTab = document.querySelector('#ilias-filler-tabs .ilias-filler-tab.active');
      sessionStorage.setItem(STATE_KEY, JSON.stringify({
        visible:       panel ? panel.style.display !== 'none' : false,
        activeTab:     activeTab ? activeTab.dataset.tab : 'ki',
        kiPrompt:      document.getElementById('ilias-ki-prompt')?.value || '',
        manualContent: document.getElementById('ilias-manual-content')?.value || '',
      }));
    } catch(e) {}
  }

  function restoreState() {
    try {
      const raw = sessionStorage.getItem(STATE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);
      const panel = document.getElementById('ilias-filler-panel');

      if (panel) panel.style.display = state.visible ? 'flex' : 'none';

      if (state.activeTab) {
        const tabBtn = document.querySelector(
          `#ilias-filler-tabs .ilias-filler-tab[data-tab="${state.activeTab}"]`
        );
        if (tabBtn) tabBtn.click();
      }

      setTimeout(() => {
        const kiPrompt = document.getElementById('ilias-ki-prompt');
        const manualContent = document.getElementById('ilias-manual-content');
        if (kiPrompt && state.kiPrompt) kiPrompt.value = state.kiPrompt;
        if (manualContent && state.manualContent) manualContent.value = state.manualContent;
        // Lernmodul-Kontext separat wiederherstellen
        restoreLmContext();
        // Wiki-Kontext separat wiederherstellen
        restoreWikiContext();
      }, 50);
    } catch(e) {}
  }

  // Event: Toggle-Button
  toggleBtn.addEventListener('click', () => {
    const panel = document.getElementById('ilias-filler-panel');
    if (panel) {
      const isHidden = panel.style.display === 'none' || panel.style.display === '';
      panel.style.display = isHidden ? 'flex' : 'none';
      saveState();
    }
  });

  // Event: Schließen-Button
  document.getElementById('ilias-filler-close').addEventListener('click', () => {
    document.getElementById('ilias-filler-panel').style.display = 'none';
    saveState();
  });

  // Event: Tab-Wechsel
  document.querySelectorAll('#ilias-filler-tabs .ilias-filler-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#ilias-filler-tabs .ilias-filler-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.ilias-filler-tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('ilias-tab-' + btn.dataset.tab).classList.add('active');
      saveState();
    });
  });

  // Lernmodul-Felder: Kontext bei Änderung separat speichern
  ['ilias-lm-thema','ilias-lm-typ','ilias-lm-lernziel','ilias-lm-zielgruppe','ilias-lm-umfang'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', saveLmContext);
    if (el) el.addEventListener('change', saveLmContext);
  });
  const lmMitFrageEl = document.getElementById('ilias-lm-mit-frage');
  if (lmMitFrageEl) lmMitFrageEl.addEventListener('change', saveLmContext);

  // Wiki-Felder: Kontext bei Änderung separat speichern
  ['ilias-wiki-thema','ilias-wiki-typ','ilias-wiki-beschreibung','ilias-wiki-verlinkungen','ilias-wiki-umfang'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', saveWikiContext);
    if (el) el.addEventListener('change', saveWikiContext);
  });
  const wikiNurUebersichtEl = document.getElementById('ilias-wiki-nur-uebersicht');
  if (wikiNurUebersichtEl) wikiNurUebersichtEl.addEventListener('change', saveWikiContext);

  // State bei Seitenentladung speichern
  window.addEventListener('beforeunload', saveState);

  // State wiederherstellen
  restoreState();

  // Event: KI-Generieren
  // Selbstüberprüfungsfrage-Checkbox Toggle
  const mitFrageCb = document.getElementById('ilias-lm-mit-frage');
  const frageOptionen = document.getElementById('ilias-lm-frage-optionen');
  if (mitFrageCb) {
    mitFrageCb.addEventListener('change', () => {
      if (frageOptionen) frageOptionen.style.display = mitFrageCb.checked ? 'block' : 'none';
    });
  }

  // Kontext-Checkbox: einblenden wenn Kontext hinterlegt ist
  (function initKontextCheckbox() {
    const row = document.getElementById('ilias-ki-kontext-row');
    const labelEl = document.getElementById('ilias-ki-kontext-label');
    const cb = document.getElementById('ilias-ki-kontext');
    if (!row || !cb) return;

    // Kontext-Info über Service Worker abrufen (chrome.storage nicht direkt im Content-Script)
    sendToBackground({ type: 'GET_KONTEXT_INFO' }).then(response => {
      if (!response || !response.success || !response.data) {
        return;
      }
      const { dokumenteCount, manuellLength, gesamtZeichen } = response.data;
      const dokCount = (dokumenteCount || 0) + (manuellLength > 0 ? 1 : 0);
      if (dokCount === 0) {
        return;
      }

      // Checkbox einblenden
      row.style.display = 'flex';
      if (labelEl) labelEl.textContent = `📚 Kurskontext nutzen (${dokCount} Eintrag${dokCount !== 1 ? 'e' : ''}, ${gesamtZeichen} Z.)`;

      // Default: aktiviert, außer User hat explizit deaktiviert
      const gespeichert = sessionStorage.getItem('ilias-filler-use-kontext');
      cb.checked = (gespeichert !== '0');

      cb.addEventListener('change', () => {
        sessionStorage.setItem('ilias-filler-use-kontext', cb.checked ? '1' : '0');
      });

    }).catch(err => {
    });
  })();

  // UDL-Toggle: nur für Objekttypen mit HTML-Inhalten einblenden
  (function initUDLToggle() {
    const udlRow = document.getElementById('ilias-ki-udl-row');
    if (!udlRow) return;
    const udlObjectTypes = ['kursseite', 'lernmodul', 'aufgabe', 'einleitung', 'wiki'];
    if (udlObjectTypes.includes(objectType)) {
      udlRow.style.display = 'flex';
    }
  })();

  document.getElementById('ilias-btn-generate').addEventListener('click', async () => {
    let prompt = '';

    if (objectType === 'lernmodul') {
      // Strukturiertes Formular auswerten
      const thema      = document.getElementById('ilias-lm-thema')?.value.trim()     || '';
      const typ        = document.getElementById('ilias-lm-typ')?.value               || 'kerninhalt';
      const lernziel   = document.getElementById('ilias-lm-lernziel')?.value.trim()  || '';
      const zielgruppe = document.getElementById('ilias-lm-zielgruppe')?.value.trim()|| '';
      const umfang     = document.getElementById('ilias-lm-umfang')?.value            || '300';
      const mitFrage   = document.getElementById('ilias-lm-mit-frage')?.checked      || false;
      const frageTyp   = document.getElementById('ilias-lm-frage-typ')?.value        || 'single';

      if (!thema) {
        ILIASFillerPanel.setStatus(pt('err_no_thema'));
        return;
      }

      const typLabels = {
        einfuehrung:    'Einführungsseite',
        kerninhalt:     'Kerninhalt-Seite',
        vertiefung:     'Vertiefungsseite',
        zusammenfassung:'Zusammenfassungsseite'
      };

      prompt = `Erstelle eine ${typLabels[typ]} für ein ILIAS-Lernmodul zum Thema: ${thema}.`;
      if (lernziel)   prompt += `\nLernziel: ${lernziel}`;
      if (zielgruppe) prompt += `\nZielgruppe: ${zielgruppe}`;
      prompt += `\nUmfang: ca. ${umfang} Wörter.`;

      if (typ === 'einfuehrung') {
        prompt += '\nStruktur: Kurze Hinführung zum Thema, Relevanz für die Zielgruppe, Überblick was auf dieser Seite behandelt wird.';
      } else if (typ === 'kerninhalt') {
        prompt += '\nStruktur: Lernziel benennen, Hauptinhalt strukturiert erklären, Beispiele einbauen.';
      } else if (typ === 'vertiefung') {
        prompt += '\nStruktur: Aufbauend auf dem Kerninhalt, weiterführende Aspekte, Querverbindungen, Praxisbezug.';
      } else if (typ === 'zusammenfassung') {
        prompt += '\nStruktur: Kernaussagen zusammenfassen, Lernziel reflektieren.';
      }

      // Mit Selbstüberprüfungsfrage: zweistufig
      if (mitFrage) {
        const btn = document.getElementById('ilias-btn-generate');
        btn.disabled = true;
        btn.textContent = pt('generating_content');
        ILIASFillerPanel.setStatus(pt('generating_page'));
        const settings = await ILIASFillerStorage.getMultiple(['apiKey', 'language', 'provider', 'customModel']);
        try {
          // Schritt 1: Seiteninhalt
          const useKontext = document.getElementById('ilias-ki-kontext')?.checked || false;
          const inhaltResp = await sendToBackground({
            type: 'CLAUDE_API_REQUEST',
            payload: { prompt, objectType: 'lernmodul', apiKey: settings.apiKey,
              language: settings.language || 'de', provider: settings.provider || 'kiconnect',
              customModel: settings.customModel || '', useKontext }
          });
          if (!inhaltResp.success) throw new Error(inhaltResp.error);
          await insertContent(inhaltResp.data, objectType);

          // Schritt 2: Hinweis — Frage wird im Frageneditor generiert
          ILIASFillerPanel.setStatus(pt('success_page_inserted'));
        } catch(err) {
          ILIASFillerPanel.setStatus(pt('err_generic') + err.message);
        } finally {
          btn.disabled = false;
          btn.textContent = pt('btn_generate');
        }
        return;
      }
    } else if (objectType === 'wiki') {
      // Wiki-Formularfeld auswerten
      const thema = document.getElementById('ilias-wiki-thema')?.value.trim() || '';
      const typ = document.getElementById('ilias-wiki-typ')?.value || 'unterseite';
      const beschreibung = document.getElementById('ilias-wiki-beschreibung')?.value.trim() || '';
      const verlinkungen = document.getElementById('ilias-wiki-verlinkungen')?.value.trim() || '';
      const umfang = document.getElementById('ilias-wiki-umfang')?.value || '400';
      const nurUebersicht = document.getElementById('ilias-wiki-nur-uebersicht')?.checked || false;

      if (!thema) {
        ILIASFillerPanel.setStatus(pt('err_no_thema'));
        return;
      }

      const typLabels = {
        startseite: 'Startseite',
        unterseite: 'Unterseite',
        glossar: 'Glossarseite'
      };

      prompt = `Erstelle die ${typLabels[typ]} für ein ILIAS-Wiki zum Thema: ${thema}.`;
      if (beschreibung) prompt += `\nFokus/Inhalt: ${beschreibung}`;

      if (typ === 'startseite') {
        if (nurUebersicht) {
          prompt += `\nStruktur: AUSSCHLIESSLICH eine Übersichtsliste ohne Fließtext. Jede Unterseite als separate Zeile mit <h3>[[Seitenname]]</h3>. Kein zusätzlicher Text.`;
          if (verlinkungen) {
            const seiten = verlinkungen.split(/[,;]/).map(s => s.trim()).filter(s => s);
            prompt += `\nUnterseiten: ${seiten.join(', ')}.`;
          }
        } else {
          prompt += `\nStruktur: 1. Kurze Einleitung (1-2 Absätze). 2. Für jede Unterseite: Überschrift als <h3>[[Seitenname]]</h3>, gefolgt von beschreibendem Text. Text GLEICHMÄSSIG über alle Abschnitte verteilen.`;
          if (verlinkungen) {
            const seiten = verlinkungen.split(/[,;]/).map(s => s.trim()).filter(s => s);
            prompt += `\nUnterseiten (als <h3>[[...]]-Überschriften):\n- ${seiten.join('\n- ')}\n\nGesamt-Umfang: ca. ${umfang} Wörter, GLEICHMÄSSIG verteilt.`;
          } else {
            prompt += `\nUmfang: ca. ${umfang} Wörter.`;
          }
        }
      } else if (typ === 'unterseite') {
        prompt += `\nStruktur: Kompakte Einleitung, Kerninhalt mit Unterabschnitten, Querverweise zu verwandten Themen.\nUmfang: ca. ${umfang} Wörter.`;
        if (verlinkungen) {
          const seiten = verlinkungen.split(/[,;]/).map(s => s.trim()).filter(s => s);
          prompt += `\nSetze diese Themen als [[Begriff]]-Links: ${seiten.join(', ')}.`;
        }
      } else if (typ === 'glossar') {
        prompt += `\nStruktur: Alphabetisch geordnete Begriffsdefinitionen. Jeder Begriff als <h3>Titel</h3> mit folgender Erklärung (1-2 Absätze pro Begriff).\nUmfang: ca. ${umfang} Wörter.`;
        if (verlinkungen) {
          const seiten = verlinkungen.split(/[,;]/).map(s => s.trim()).filter(s => s);
          prompt += `\nBegriffe für das Glossar:\n- ${seiten.join('\n- ')}`;
        }
      }
    } else {
      // Alle anderen Objekttypen: Prompt aus Textarea lesen
      const woerter = document.getElementById('ilias-ki-woerter')?.value || '300';
      prompt = document.getElementById('ilias-ki-prompt')?.value.trim() || '';
      if (prompt && woerter) prompt += `\nUmfang: ca. ${woerter} Wörter.`;
    }

    // Frageneditor offen + Lernmodul-Kontext vorhanden → Frage direkt generieren
    const FRAGE_SEL2 = 'input[name*="choice[answer]"], input[name*="answer_text"], #question_text, .tox-edit-area__iframe';
    const frageEditorOffen = document.querySelector(FRAGE_SEL2);
    if (objectType === 'lernmodul' && !prompt && frageEditorOffen) {
      const raw = sessionStorage.getItem(LM_CTX_KEY);
      let lmState;
      try { lmState = raw ? JSON.parse(raw) : null; } catch(e) { lmState = null; }
      const themaK      = lmState?.lmThema      || '';
      const lernzielK   = lmState?.lmLernziel   || '';
      const zielgruppeK = lmState?.lmZielgruppe || '';
      const frageTypK   = document.getElementById('ilias-lm-frage-typ')?.value || lmState?.lmFrageTyp || 'single';

      if (themaK) {
        const btn = document.getElementById('ilias-btn-generate');
        btn.disabled = true;
        btn.textContent = pt('generating_frage');
        ILIASFillerPanel.setStatus(pt('generating_frage_status'));
        const fragePrompt = `Erstelle eine ${frageTypK === 'multiple' ? 'Multiple Choice' : 'Single Choice'} Frage zur Selbstüberprüfung zum Thema: ${themaK}.${lernzielK ? ' Lernziel: ' + lernzielK : ''} Schwierigkeitsgrad: mittel. Zielgruppe: ${zielgruppeK || 'Studierende'}.`;
        try {
          const settings = await ILIASFillerStorage.getMultiple(['apiKey', 'language', 'provider', 'customModel']);
          const useKontext = document.getElementById('ilias-ki-kontext')?.checked || false;
          const resp = await sendToBackground({
            type: 'CLAUDE_API_REQUEST',
            payload: { prompt: fragePrompt, objectType: 'test', apiKey: settings.apiKey,
              language: settings.language || 'de', provider: settings.provider || 'kiconnect',
              customModel: settings.customModel || '', useKontext }
          });
          if (!resp.success) throw new Error(resp.error);
          await insertContent(resp.data, 'test');
          const banner = document.getElementById('ilias-lm-frage-banner');
          if (banner) banner.style.display = 'none';
          ILIASFillerPanel.setStatus(pt('success_frage'));
        } catch(e) {
          ILIASFillerPanel.setStatus(pt('err_generic') + e.message);
        } finally {
          btn.disabled = false;
          btn.textContent = pt('btn_generate');
        }
        return;
      }
    }

    if (!prompt) {
      ILIASFillerPanel.setStatus(pt('err_no_prompt'));
      return;
    }

    const btn = document.getElementById('ilias-btn-generate');
    btn.disabled = true;
    btn.textContent = pt('generating');
    ILIASFillerPanel.setStatus(pt('generating_content'));

    try {
      const settings = await ILIASFillerStorage.getMultiple(['apiKey', 'language', 'provider', 'customModel']);

      // API-Call über Background-Proxy
      // Robust: Checkbox prüfen, bei leerem State → sessionStorage
      const kontextCb = document.getElementById('ilias-ki-kontext');
      let useKontext = !!(kontextCb && kontextCb.checked);
      // Fallback: wenn Checkbox false aber sessionStorage sagt aktiv → true
      if (!useKontext && sessionStorage.getItem('ilias-filler-use-kontext') === '1') {
        useKontext = true;
      }
      // Fallback 2: wenn User explizit abgeschaltet → false
      if (sessionStorage.getItem('ilias-filler-use-kontext') === '0') {
        useKontext = false;
      }
      const useUDL = !!(document.getElementById('ilias-ki-udl')?.checked);
      const response = await sendToBackground({
        type: 'CLAUDE_API_REQUEST',
        payload: {
          prompt,
          objectType: objectType || 'kursseite',
          apiKey: settings.apiKey,
          language: settings.language || 'de',
          provider: settings.provider || 'groq',
          customModel: settings.customModel || '',
          useKontext,
          useUDL
        }
      });

      if (!response.success) throw new Error(response.error);

      await insertContent(response.data, objectType);

    } catch (err) {
      ILIASFillerPanel.setStatus(pt('err_generic') + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = pt('btn_generate');
    }
  });

  // Event: Manuell einfügen
  document.getElementById('ilias-btn-insert-manual').addEventListener('click', async () => {
    const content = document.getElementById('ilias-manual-content').value.trim();
    if (!content) {
      ILIASFillerPanel.setStatus(pt('err_no_content'));
      return;
    }
    // Wrap in HTML-Absatz wenn kein HTML-Tag vorhanden
    const htmlContent = content.startsWith('<') ? content : `<p>${content}</p>`;
    await insertContent(htmlContent, objectType);
  });

  // Event: Prüfungs-Setup
  const pruefungsBtn  = document.getElementById('ilias-btn-pruefungssetup');
  const zurueckBtn    = document.getElementById('ilias-btn-zurueck');
  const resultDiv     = document.getElementById('ilias-pruefung-result');
  const resultText    = document.getElementById('ilias-pruefung-result-text');
  const statusEl      = document.getElementById('ilias-filler-status');

  // Prüfungs-Setup nutzt eigenen Result-Bereich statt Status-Bar
  // Damit bleiben Buttons immer sichtbar
  window.ILIASFillerPruefungStatus = {
    setStatus(msg) {
      if (resultText) resultText.textContent = msg;
      if (resultDiv)  resultDiv.style.display = 'block';
      // Auch kleine Info in Status-Bar
      if (statusEl) {
        const firstLine = msg.split("\n")[0];
        statusEl.textContent = firstLine;
        statusEl.className = 'ilias-filler-status ' +
          (firstLine.startsWith('✅') ? 'success' :
           firstLine.startsWith('❌') ? 'error' : 'info');
      }
    }
  };

  if (pruefungsBtn) {
    pruefungsBtn.addEventListener('click', async () => {
      const minuten  = document.getElementById('ilias-pruefung-minuten').value || '60';
      const settings = await ILIASFillerStorage.getMultiple(['ipRange']);
      const ipRange  = settings.ipRange || '';
      pruefungsBtn.disabled = true;
      pruefungsBtn.textContent = pt('btn_pruefung_running');
      if (statusEl) { statusEl.textContent = pt('status_pruefung_running'); statusEl.className = 'ilias-filler-status info'; }
      // Temporär eigene setStatus verwenden
      const origSetStatus = window.ILIASFillerPanel.setStatus;
      window.ILIASFillerPanel.setStatus = window.ILIASFillerPruefungStatus.setStatus;
      await PruefungsSetupFiller.setupSummativePruefung({ minuten, ipRange });
      window.ILIASFillerPanel.setStatus = origSetStatus;
      pruefungsBtn.disabled = false;
      pruefungsBtn.textContent = pt('btn_pruefung_retry');
    });
  }

  // Zurück: Ergebnis ausblenden
  if (zurueckBtn) {
    zurueckBtn.addEventListener('click', () => {
      if (resultDiv) resultDiv.style.display = 'none';
      if (resultText) resultText.textContent = '';
      if (pruefungsBtn) pruefungsBtn.textContent = pt('btn_pruefungssetup');
      if (statusEl) { statusEl.textContent = pt('status_bereit_kurz'); statusEl.className = 'ilias-filler-status info'; }
    });
  }

  // Event: Audit — Einstellungen auslesen
  const auditBtn        = document.getElementById('ilias-btn-audit');
  const auditResult     = document.getElementById('ilias-audit-result');
  const auditTbody      = document.getElementById('ilias-audit-tbody');
  const auditOffenDiv   = document.getElementById('ilias-audit-offen');
  const auditOffenText  = document.getElementById('ilias-audit-offen-text');
  const auditEmailDiv   = document.getElementById('ilias-audit-email');
  const auditEmailWrap  = document.getElementById('ilias-audit-email-wrap');
  const copyTabelleBtn  = document.getElementById('ilias-btn-copy-tabelle');
  const copyEmailBtn    = document.getElementById('ilias-btn-copy-email');
  const showEmailBtn    = document.getElementById('ilias-btn-show-email');

  let _lastAuditResult = null;

  function renderAuditTable(result) {
    if (!auditTbody) return;
    auditTbody.innerHTML = '';
    const rows = result.doku.rows;
    rows.forEach(row => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid #3a3a3a';
      const statusIcon  = row.ok === true  ? '✔️' : row.ok === false ? '✖️' : '⚠️';
      const statusColor = row.ok === true  ? '#90c890' : row.ok === false ? '#e08080' : '#e0c060';
      if (row.ok === false) tr.style.background = '#2a2020';
      else if (row.ok === 'warn') tr.style.background = '#2a2a1a';
      tr.innerHTML =
        '<td style="padding:5px 6px;color:#bbb;vertical-align:top;">' + row.name + '</td>' +
        '<td style="padding:5px 6px;color:#ddd;vertical-align:top;word-break:break-all;">' + row.wert + '</td>' +
        '<td style="padding:5px 6px;text-align:center;vertical-align:top;color:' + statusColor + ';">' + statusIcon + '</td>';
      auditTbody.appendChild(tr);
    });
  }

  if (auditBtn) {
    auditBtn.addEventListener('click', () => {
      auditBtn.disabled = true;
      auditBtn.textContent = '⏳ Lese aus…';
      if (auditEmailWrap) auditEmailWrap.style.display = 'none';
      if (showEmailBtn)   showEmailBtn.textContent = '✉️ E-Mail-Abschnitt anzeigen';

      const result = window.PruefungsAudit ? window.PruefungsAudit.run(objectType) : null;
      if (!result) {
        ILIASFillerPanel.setStatus(pt('err_audit_not_loaded'));
        auditBtn.disabled = false;
        auditBtn.textContent = pt('btn_audit');
        return;
      }
      _lastAuditResult = result;

      renderAuditTable(result);

      if (result.doku.offenePunkte.length > 0) {
        if (auditOffenText) auditOffenText.textContent =
          result.doku.offenePunkte.map((p, i) => (i + 1) + '. ' + p).join('\n');
        if (auditOffenDiv) auditOffenDiv.style.display = 'block';
      } else {
        if (auditOffenDiv) auditOffenDiv.style.display = 'none';
      }

      if (auditEmailDiv) auditEmailDiv.textContent = result.email;
      if (auditResult)   auditResult.style.display = 'block';
      if (copyTabelleBtn) copyTabelleBtn.style.display = 'block';

      const hinweis = result.doku.offenePunkte.length > 0
        ? '⚠️ ' + result.doku.offenePunkte.length + pt('audit_offen_suffix')
        : pt('audit_ok');
      ILIASFillerPanel.setStatus(hinweis);

      auditBtn.disabled = false;
      auditBtn.textContent = pt('btn_audit_retry');
    });
  }

  if (showEmailBtn) {
    showEmailBtn.addEventListener('click', () => {
      const isVisible = auditEmailWrap && auditEmailWrap.style.display !== 'none';
      if (auditEmailWrap) auditEmailWrap.style.display = isVisible ? 'none' : 'block';
      showEmailBtn.textContent = isVisible ? pt('show_email_show') : pt('show_email_hide');
    });
  }

  if (copyTabelleBtn) {
    copyTabelleBtn.addEventListener('click', async () => {
      if (!_lastAuditResult) return;
      try {
        await navigator.clipboard.writeText(_lastAuditResult.doku.volltext);
        copyTabelleBtn.textContent = pt('audit_copy_ok');
        setTimeout(() => { copyTabelleBtn.textContent = pt('btn_copy_tabelle'); }, 2000);
      } catch(e) {
        ILIASFillerPanel.setStatus(pt('err_copy_failed'));
      }
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      if (!_lastAuditResult) return;
      try {
        await navigator.clipboard.writeText(_lastAuditResult.email);
        copyEmailBtn.textContent = pt('email_copy_ok');
        setTimeout(() => { copyEmailBtn.textContent = pt('btn_copy_email'); }, 2000);
      } catch(e) {
        ILIASFillerPanel.setStatus(pt('err_copy_failed_short'));
      }
    });
  }

  // Event: Startzeit in ILIAS-Felder eintragen
  const startzeitBtn  = document.getElementById('ilias-btn-startzeit');
  const datumInput    = document.getElementById('ilias-pruefung-datum');
  const uhrzeitInput  = document.getElementById('ilias-pruefung-uhrzeit');

  if (startzeitBtn) {
    startzeitBtn.addEventListener('click', () => {
      const datum   = datumInput  ? datumInput.value.trim()   : '';
      const uhrzeit = uhrzeitInput ? uhrzeitInput.value.trim() : '';

      if (!datum || !uhrzeit) {
        ILIASFillerPanel.setStatus(_panelLang === 'en' ? '⚠️ Please enter date and time.' : '⚠️ Bitte Datum und Uhrzeit eingeben.');
        return;
      }

      // ILIAS 9 Zugang-Start: datetime-local Input
      // Format für datetime-local: YYYY-MM-DDTHH:MM
      // Eingabe: TT.MM.JJJJ + HH:MM → umrechnen

      function toDatetimeLocal(datum, uhrzeit) {
        // TT.MM.JJJJ → YYYY-MM-DD
        const parts = datum.split('.');
        if (parts.length === 3) {
          const tag   = parts[0].padStart(2, '0');
          const monat = parts[1].padStart(2, '0');
          const jahr  = parts[2].length === 2 ? '20' + parts[2] : parts[2];
          return jahr + '-' + monat + '-' + tag + 'T' + uhrzeit;
        }
        // Falls bereits ISO-Format (YYYY-MM-DD)
        return datum + 'T' + uhrzeit;
      }

      const dtValue = toDatetimeLocal(datum, uhrzeit);

      // Strategie 1: Direkt per name-Fragment — bekanntes ILIAS 9 Muster
      // name="form/input_17/input_18/input_19" = Zugang Anfang
      // Wir nehmen den ERSTEN datetime-local der "input_18" oder "input_19" enthält
      let gesetzt = false;

      const alleDatetimeInputs = Array.from(document.querySelectorAll('input[type="datetime-local"]'));

      // Zugang-Anfang: input_18 oder input_19 im name
      const startInp = alleDatetimeInputs.find(inp =>
        inp.name.includes('input_18') || inp.name.includes('input_19')
      );

      if (startInp) {
        startInp.value = dtValue;
        startInp.dispatchEvent(new Event('input',  { bubbles: true }));
        startInp.dispatchEvent(new Event('change', { bubbles: true }));
        // Zusätzlich nativeInputValueSetter für React-ähnliche Frameworks
        const nativeInputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (nativeInputSetter) {
          nativeInputSetter.call(startInp, dtValue);
          startInp.dispatchEvent(new Event('input', { bubbles: true }));
        }
        gesetzt = true;
      }

      // Strategie 2: Label "Start" → Container → datetime-local
      if (!gesetzt) {
        for (const label of document.querySelectorAll('label')) {
          const t = label.textContent.trim();
          if (t !== 'Start' && !t.includes('Zugang Anfang') && !t.includes('Zugangsbeginn')) continue;
          const forId = label.getAttribute('for');
          const inp = forId ? document.getElementById(forId) : null;
          if (inp && inp.type === 'datetime-local') {
            inp.value = dtValue;
            inp.dispatchEvent(new Event('input',  { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
            gesetzt = true;
            break;
          }
          const container = label.closest('.form-group, tr, .il-section-input') || label.parentElement;
          if (container) {
            const dtInp = container.querySelector('input[type="datetime-local"]');
            if (dtInp) {
              dtInp.value = dtValue;
              dtInp.dispatchEvent(new Event('input',  { bubbles: true }));
              dtInp.dispatchEvent(new Event('change', { bubbles: true }));
              gesetzt = true;
              break;
            }
          }
        }
      }

      // Strategie 3: Erster datetime-local auf der Seite
      if (!gesetzt && alleDatetimeInputs.length > 0) {
        alleDatetimeInputs[0].value = dtValue;
        alleDatetimeInputs[0].dispatchEvent(new Event('input',  { bubbles: true }));
        alleDatetimeInputs[0].dispatchEvent(new Event('change', { bubbles: true }));
        gesetzt = true;
      }

      if (gesetzt) {
        ILIASFillerPanel.setStatus(pt('startzeit_set_prefix') + datum + ' ' + uhrzeit + pt('startzeit_set_suffix'));
      } else {
        ILIASFillerPanel.setStatus(pt('startzeit_not_found'));
      }
    });
  }

  // Event: KI-Dialog — Einstellungen per natürlicher Sprache ändern
  const dialogBtn    = document.getElementById('ilias-btn-dialog');
  const dialogPrompt = document.getElementById('ilias-dialog-prompt');
  const dialogResult = document.getElementById('ilias-dialog-result');

  const KURS_FELDER = `Verfügbare Felder für ILIAS-Kurs-Einstellungen:
- activation_online (checkbox): Kurs online/offline
- activation_visibility (checkbox): Immer sichtbar
- subscription_password (text): Einschreibepasswort
- reg_code_enabled (checkbox): Beitritt per Link
- subscription_membership_limitation (checkbox): Mitgliederzahl begrenzen
- subscription_max (text): Maximale Mitgliederzahl
- subscription_min (text): Minimale Mitgliederzahl
- show_members (checkbox): Mitgliedergalerie anzeigen
- auto_notification (checkbox): Begrüßungsmail`;

  const BUCHUNGSPOOL_FELDER = `Verfügbare Felder für ILIAS-Buchungspool-Einstellungen:
- online (checkbox): Buchungspool online/offline
- rmd (checkbox): Erinnerungsmail aktivieren
- rmd_day (text): Erinnerung X Tage vorher
- limit (text): Buchungslimit pro Benutzer
- public (checkbox): Alle Buchungen öffentlich
- messages (checkbox): Mitteilungen aktivieren`;

  function buildDialogSystem(felder, istZustand) {
    return `Du bist ein ILIAS-Konfigurationsassistent. Der Benutzer möchte Einstellungen ändern.

${felder}

Aktueller Ist-Zustand:
${istZustand}

Antworte AUSSCHLIESSLICH mit einem JSON-Array. Kein Text davor oder danach.
Format: [{"field":"feldname","type":"checkbox","value":true},{"field":"feldname","type":"text","value":"wert"}]
Nur Felder aus der Liste verwenden. Nur Felder die tatsächlich geändert werden sollen.`;
  }

  function applyDialogChanges(changes) {
    const erledigt = [], fehlgeschlagen = [];
    for (const change of changes) {
      const el = document.querySelector(`input[name="${change.field}"], textarea[name="${change.field}"]`);
      if (!el) { fehlgeschlagen.push(change.field); continue; }
      if (change.type === 'checkbox') {
        if (el.checked !== change.value) {
          el.checked = change.value;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          el.dispatchEvent(new Event('click',  { bubbles: true }));
        }
        erledigt.push((change.value ? '✔️' : '✖️') + ' ' + change.field);
      } else {
        el.value = String(change.value);
        el.dispatchEvent(new Event('input',  { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        erledigt.push('✏️ ' + change.field + ' = ' + change.value);
      }
    }
    return { erledigt, fehlgeschlagen };
  }

  if (dialogBtn) {
    dialogBtn.addEventListener('click', async () => {
      const prompt = dialogPrompt ? dialogPrompt.value.trim() : '';
      if (!prompt) { ILIASFillerPanel.setStatus(pt('err_no_instruction')); return; }
      if (!_lastAuditResult) { ILIASFillerPanel.setStatus(pt('err_audit_first')); return; }

      const settings = await ILIASFillerStorage.getMultiple(['apiKey', 'provider', 'customModel']);
      if (!settings.apiKey) { ILIASFillerPanel.setStatus(pt('err_no_apikey')); return; }

      dialogBtn.disabled = true;
      dialogBtn.textContent = pt('btn_dialog_running');

      const felder    = objectType === 'kurs' ? KURS_FELDER : BUCHUNGSPOOL_FELDER;
      const system    = buildDialogSystem(felder, _lastAuditResult.doku.volltext);

      try {
        const response = await sendToBackground({
          type: 'REVIEW_REQUEST',
          payload: {
            system,
            prompt,
            apiKey:       settings.apiKey,
            provider:     settings.provider    || 'kiconnect',
            customModel:  settings.customModel || ''
          }
        });

        if (!response.success) throw new Error(response.error);

        const clean = response.data.replace(/```json|```/g, '').trim();
        const changes = JSON.parse(clean);

        if (!Array.isArray(changes) || changes.length === 0)
          throw new Error('Keine Änderungen erkannt — bitte Anweisung präzisieren.');

        const { erledigt, fehlgeschlagen } = applyDialogChanges(changes);
        let msg = '✅ ' + erledigt.length + pt('dialog_changes_suffix') + erledigt.join('\n');
        if (fehlgeschlagen.length > 0) msg += '\n\n' + pt('dialog_not_found') + fehlgeschlagen.join(', ');
        msg += pt('dialog_save');

        if (dialogResult) { dialogResult.textContent = msg; dialogResult.style.display = 'block'; }
        ILIASFillerPanel.setStatus(pt('status_dialog_done'));

      } catch(err) {
        if (dialogResult) { dialogResult.textContent = '❌ ' + err.message; dialogResult.style.display = 'block'; }
        ILIASFillerPanel.setStatus('❌ ' + err.message);
      }

      dialogBtn.disabled = false;
      dialogBtn.textContent = pt('btn_dialog');
    });
  }

  const einleitungBtn = document.getElementById('ilias-btn-einleitungstext');
  if (einleitungBtn) {
    einleitungBtn.addEventListener('click', async () => {
      einleitungBtn.disabled = true;
      einleitungBtn.textContent = pt('btn_einleitung_running');
      await PruefungsSetupFiller.insertEinleitungstext();
      einleitungBtn.disabled = false;
      einleitungBtn.textContent = pt('btn_einleitungstext');
    });
  }

  // Event: Datei einfügen
  // Drop-Zone klickbar machen → öffnet Datei-Dialog
  const dropZone = document.getElementById('ilias-file-drop-zone');
  const fileInput = document.getElementById('ilias-file-upload');
  const fileNameEl = document.getElementById('ilias-file-name');
  const insertFileBtn = document.getElementById('ilias-btn-insert-file');

  if (dropZone) {
    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('mouseenter', () => {
      dropZone.style.borderColor = '#888';
      dropZone.style.color = '#ccc';
    });
    dropZone.addEventListener('mouseleave', () => {
      dropZone.style.borderColor = '#555';
      dropZone.style.color = '#aaa';
    });
  }

  fileInput.addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;
    if (fileNameEl) fileNameEl.textContent = '✅ ' + file.name;
    if (insertFileBtn) { insertFileBtn.disabled = false; insertFileBtn.style.opacity = '1'; }
    ILIASFillerPanel.setStatus(`📄 Datei ausgewählt: ${file.name}`);
  });

  document.getElementById('ilias-btn-insert-file').addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) {
      ILIASFillerPanel.setStatus(pt('err_no_file'));
      return;
    }

    // .docx: mammoth.js verwenden
    if (file.name.endsWith('.docx')) {
      ILIASFillerPanel.setStatus(pt('loading_word'));
      try {
        const mammoth = await loadMammoth();
        if (!mammoth) {
          ILIASFillerPanel.setStatus(pt('err_mammoth'));
          return;
        }
        const arrayBuffer = await file.arrayBuffer();
        // Bilder zählen aber NICHT als Base64 einbetten
        // ILIAS filtert Base64 beim Speichern heraus — Bilder müssen in Mediathek
        let imageCount = 0;
        const imageNames = [];

        const result = await mammoth.convertToHtml(
          { arrayBuffer },
          {
            styleMap: [
              "p[style-name='Heading 1'] => h1.Headline1:fresh",
              "p[style-name='Heading 2'] => h2.Headline2:fresh",
              "p[style-name='Heading 3'] => h3.Headline3:fresh",
              "p[style-name='Überschrift 1'] => h1.Headline1:fresh",
              "p[style-name='Überschrift 2'] => h2.Headline2:fresh",
              "p[style-name='Überschrift 3'] => h3.Headline3:fresh",
              "p[style-name='Title'] => h1.Headline1:fresh",
              "p[style-name='Titel'] => h1.Headline1:fresh",
              "p[style-name='Subtitle'] => h2.Headline2:fresh",
              "p[style-name='Untertitel'] => h2.Headline2:fresh",
              "r[style-name='Strong'] => strong",
              "r[style-name='Emphasis'] => em",
              "p[style-name='Normal'] => p:fresh",
              "p[style-name='Standard'] => p:fresh"
            ],
            convertImage: mammoth.images.imgElement(image => {
              imageCount++;
              imageNames.push(`Bild ${imageCount} (${image.contentType})`);
              // Platzhalter statt Base64
              return Promise.resolve({
                src: '#',
                alt: `[Bild ${imageCount} — bitte manuell in Mediathek hochladen]`,
                style: 'display:none;'
              });
            })
          }
        );

        // Platzhalter-Bilder aus HTML entfernen
        const cleanHtml = result.value
          .replace(/<img[^>]*src="#"[^>]*>/g, '')
          .replace(/<p>\s*<\/p>/g, '');

        ILIASFillerPanel.setStatus(pt('inserting_word'));
        await insertContent(cleanHtml, objectType);

        if (imageCount > 0) {
          ILIASFillerPanel.setStatus(
            (_panelLang === 'en'
              ? `✅ Text inserted! Please click Save.\n\n🖼️ ${imageCount} image(s) were not included — ILIAS filters Base64 images when saving.\nPlease insert images manually via Insert → Image → Media library.`
              : `✅ Text eingefügt! Bitte Speichern klicken.\n\n🖼️ ${imageCount} Bild(er) wurden nicht übernommen — ILIAS filtert Base64-Bilder beim Speichern.\nBitte die Bilder manuell über Einfügen → Bild → Mediathek einbinden.`)
          );
        } else {
          ILIASFillerPanel.setStatus(pt('success_word'));
        }
      } catch (err) {
        ILIASFillerPanel.setStatus(pt('err_generic') + err.message);
      }
      return;
    }

    ILIASFillerPanel.setStatus(pt('loading_file'));
    try {
      let fileContent, htmlContent;
      if (file.name.endsWith('.pdf')) {
        ILIASFillerPanel.setStatus(pt('extracting_pdf'));
        fileContent = await extrahierePdfText(file);
        htmlContent = fileToHTML(fileContent, file.name);
      } else {
        fileContent = await readFile(file);
        htmlContent = fileToHTML(fileContent, file.name);
      }
      await insertContent(htmlContent, objectType);
      ILIASFillerPanel.setStatus(pt('success_file'));
    } catch (err) {
      ILIASFillerPanel.setStatus(pt('err_generic') + err.message);
    }
  });

  // Frageneditor im Lernmodul-Kontext → Test-Modus
  if (objectType === 'lernmodul') {
    const FRAGE_SEL = 'input[name*="choice[answer]"], input[name*="answer_text"], #question_text, .tox-edit-area__iframe';

    function wechsleZuTestModus() {
      objectType = 'test';

      // Hint anpassen
      const hint = document.getElementById('ilias-filler-hint-ki');
      if (hint) hint.innerHTML = pt('hint_frage_modus');

      // Lernmodul-Formularfelder ausblenden
      ['ilias-lm-thema','ilias-lm-typ','ilias-lm-lernziel','ilias-lm-zielgruppe',
       'ilias-lm-umfang','ilias-lm-mit-frage','ilias-lm-frage-optionen','ilias-lm-frage-banner'
      ].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          // Element selbst und zugehöriges Label ausblenden
          el.style.display = 'none';
          const label = document.querySelector(`label[for="${id}"]`);
          if (label) label.style.display = 'none';
          // Elternelement wenn es ein Wrapper-div ist
          const parent = el.parentElement;
          if (parent && (parent.style.display === 'flex' || parent.tagName === 'DIV') && parent.id !== 'ilias-tab-ki') {
            parent.style.display = 'none';
          }
        }
      });

      // Textarea einblenden/erzeugen
      let ta = document.getElementById('ilias-ki-prompt');
      const btn = document.getElementById('ilias-btn-generate');
      if (!ta && btn) {
        const label = document.createElement('label');
        label.className = 'ilias-filler-label';
        label.setAttribute('for', 'ilias-ki-prompt');
        label.textContent = 'Prompt / Thema:';
        ta = document.createElement('textarea');
        ta.id = 'ilias-ki-prompt';
        ta.className = 'ilias-filler-textarea';
        ta.placeholder = 'z.B. Single Choice Frage zur Genese der Politikwissenschaft, mittel schwer';
        btn.parentElement.insertBefore(label, btn);
        btn.parentElement.insertBefore(ta, btn);
      } else if (ta) {
        ta.style.display = '';
        const lbl = document.querySelector('label[for="ilias-ki-prompt"]');
        if (lbl) lbl.style.display = '';
      }

      // Prompt aus sessionStorage vorausfüllen
      if (ta && !ta.value) {
        try {
          const st = JSON.parse(sessionStorage.getItem(STATE_KEY) || '{}');
          if (st.lmThema) ta.value = `Single Choice Frage zum Thema: ${st.lmThema}${st.lmLernziel ? ', Lernziel: ' + st.lmLernziel : ''}`;
        } catch(e) {}
      }

      ILIASFillerPanel.setStatus(pt('status_frageneditor'));
    }

    if (document.querySelector(FRAGE_SEL)) {
      setTimeout(wechsleZuTestModus, 400);
    } else {
      const obs = new MutationObserver(() => {
        if (document.querySelector(FRAGE_SEL)) {
          obs.disconnect();
          wechsleZuTestModus();
        }
      });
      obs.observe(document.body, { subtree: true, childList: true });
      setTimeout(() => obs.disconnect(), 10000);
    }
  }

  // ── FRAGENPOOL-TAB ────────────────────────────────────────────────────────

  // Modus-Umschaltung KI ↔ Datei
  document.querySelectorAll('input[name="pool-modus"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const kiModus = document.querySelector('input[name="pool-modus"]:checked')?.value === 'ki';
      document.getElementById('pool-ki-bereich').style.display = kiModus ? 'block' : 'none';
      document.getElementById('pool-datei-bereich').style.display = kiModus ? 'none' : 'block';
    });
  });

  // Kurskontext-Checkbox für Pool initialisieren
  (function initPoolKontextCheckbox() {
    const row = document.getElementById('pool-kontext-row');
    const labelEl = document.getElementById('pool-kontext-label');
    const cb = document.getElementById('pool-kontext');
    if (!row || !cb) return;
    sendToBackground({ type: 'GET_KONTEXT_INFO' }).then(response => {
      if (!response?.success || !response.data) return;
      const { dokumenteCount, manuellLength, gesamtZeichen } = response.data;
      const dokCount = (dokumenteCount || 0) + (manuellLength > 0 ? 1 : 0);
      if (dokCount > 0) {
        row.style.display = 'flex';
        if (labelEl) labelEl.textContent = `📚 Kurskontext nutzen (${dokCount} Eintrag${dokCount !== 1 ? 'e' : ''}, ${gesamtZeichen} Z.)`;
        cb.checked = true;
      }
    }).catch(() => {});
  })();

  // Fragenpool generieren
  document.getElementById('pool-btn-generieren')?.addEventListener('click', async () => {
    const modus = document.querySelector('input[name="pool-modus"]:checked')?.value || 'ki';
    const btn = document.getElementById('pool-btn-generieren');
    const ergebnisDiv = document.getElementById('pool-ergebnis');
    const zusammenfassung = document.getElementById('pool-zusammenfassung');
    ergebnisDiv.style.display = 'none';
    btn.disabled = true;
    btn.textContent = pt('pool_generating');
    ILIASFillerPanel.setStatus(pt('pool_status'));

    try {
      let giftText = '';
      const settings = await ILIASFillerStorage.getMultiple(['apiKey', 'language', 'provider', 'customModel']);

      if (modus === 'ki') {
        // KI-Modus
        const thema   = document.getElementById('pool-thema')?.value.trim() || '';
        const anzahl  = parseInt(document.getElementById('pool-anzahl')?.value || '5');
        const mitSC   = document.getElementById('pool-typ-sc')?.checked;
        const mitMC   = document.getElementById('pool-typ-mc')?.checked;
        const mitLuecke = document.getElementById('pool-typ-luecke')?.checked;
        const mitFreitext = document.getElementById('pool-typ-freitext')?.checked;
        const mitZuordnung = document.getElementById('pool-typ-zuordnung')?.checked;
        const useKontext = document.getElementById('pool-kontext')?.checked || false;

        if (!thema) { ILIASFillerPanel.setStatus(pt('err_no_thema')); btn.disabled = false; btn.textContent = pt('btn_pool_generieren'); return; }
        if (!mitSC && !mitMC && !mitLuecke && !mitFreitext && !mitZuordnung) { ILIASFillerPanel.setStatus(pt('err_no_fragetyp')); btn.disabled = false; btn.textContent = pt('btn_pool_generieren'); return; }

        const typen = [];
        if (mitSC) typen.push('Single Choice');
        if (mitMC) typen.push('Multiple Choice');
        if (mitLuecke) typen.push('Lückentext');
        if (mitFreitext) typen.push('Freitext');
        if (mitZuordnung) typen.push('Zuordnung');

        const nurLueckentext = mitLuecke && !mitSC && !mitMC && !mitFreitext && !mitZuordnung;
        const nurMC = mitMC && !mitSC && !mitLuecke && !mitFreitext && !mitZuordnung;
        const nurSC = mitSC && !mitMC && !mitLuecke && !mitFreitext && !mitZuordnung;
        const nurFreitext = mitFreitext && !mitSC && !mitMC && !mitLuecke && !mitZuordnung;
        const nurZuordnung = mitZuordnung && !mitSC && !mitMC && !mitLuecke && !mitFreitext;

        let frageTypAnweisung = '';
        if (nurLueckentext) {
          frageTypAnweisung = `PFLICHT: Erstelle AUSSCHLIESSLICH Lückentextfragen im GIFT-Format. KEIN Single Choice, KEIN Multiple Choice!\nFormat: ::Titel::Satz mit {=korrekte Antwort ~falsch1 ~falsch2} als Auswahllücke oder {=Antwort} als Texteingabe.\n`;
        } else if (nurMC) {
          frageTypAnweisung = `PFLICHT: Erstelle AUSSCHLIESSLICH Multiple Choice Fragen. KEIN Single Choice!\n`;
        } else if (nurSC) {
          frageTypAnweisung = `PFLICHT: Erstelle AUSSCHLIESSLICH Single Choice Fragen.\n`;
        } else if (nurFreitext) {
          frageTypAnweisung = `PFLICHT: Erstelle AUSSCHLIESSLICH Freitextfragen im GIFT-Format.\nFormat: ::Titel::Fragetext {}\nDie Fragen sollen hohe Taxonomiestufen ansprechen (Analysieren, Bewerten, Synthetisieren).\n`;
        } else if (nurZuordnung) {
          frageTypAnweisung = `PFLICHT: Erstelle AUSSCHLIESSLICH Zuordnungsfragen (Matching). Kein GIFT-Format!\nJede Frage als einzeiliger JSON-Block:\n{"type":"matching","title":"Titel","question":"Fragetext","points":4,"pairs":[{"left":"Begriff 1","right":"Definition 1"},{"left":"Begriff 2","right":"Definition 2"},{"left":"Begriff 3","right":"Definition 3"},{"left":"Begriff 4","right":"Definition 4"}]}\nMindestens 4 Paare pro Frage. Jede Frage durch eine Leerzeile trennen.\n`;
        } else {
          const giftTypen = typen.filter(t => t !== 'Zuordnung');
          frageTypAnweisung = `Fragetypen mischen: ${typen.join(', ')}.\n`;
          if (giftTypen.length > 0) frageTypAnweisung += `${giftTypen.join(', ')}: im GIFT-Format ausgeben.\n`;
          if (mitZuordnung) frageTypAnweisung += `Zuordnung: als einzeiligen JSON-Block (kein GIFT!) — {"type":"matching","title":"Titel","question":"Fragetext","points":4,"pairs":[{"left":"Begriff","right":"Definition"},...]}.\n`;
          frageTypAnweisung += `Von jedem Typ etwa gleich viele Fragen. Jeden Block durch eine Leerzeile trennen.\n`;
        }

        const prompt = `${frageTypAnweisung}Thema: ${thema}.\nAnzahl: ${anzahl} Fragen.\nSchwierigkeitsgrad: mittel. Qualitätsregeln: gleiche Antwortlängen, plausible Distraktoren, keine Längenhinweise auf korrekte Antwort.`;

        const response = await sendToBackground({
          type: 'CLAUDE_API_REQUEST',
          payload: { prompt, objectType: 'fragenpool', apiKey: settings.apiKey,
            language: settings.language || 'de', provider: settings.provider || 'kiconnect',
            customModel: settings.customModel || '', useKontext }
        });
        if (!response.success) throw new Error(response.error);
        giftText = response.data;

      } else {
        // Datei-Modus: Word/txt lesen und per KI in GIFT übersetzen
        const fileInput = document.getElementById('pool-datei-input');
        if (!fileInput?.files?.length) { ILIASFillerPanel.setStatus(pt('err_no_file')); btn.disabled = false; btn.textContent = pt('btn_pool_generieren'); return; }
        const file = fileInput.files[0];
        let rohText = '';
        ILIASFillerPanel.setStatus(pt('loading_file'));
        if (file.name.endsWith('.docx')) {
          const ab = await file.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer: ab });
          rohText = result.value;
        } else if (file.name.endsWith('.pdf')) {
          rohText = await extrahierePdfText(file);
        } else {
          rohText = await file.text();
        }
        const dateiPromptHinweis = document.getElementById('pool-datei-prompt')?.value.trim() || '';
        const prompt = `Übersetze die folgenden Fragen ins Moodle GIFT-Format. Erkenne den Fragetyp automatisch (SC, MC, Lückentext, Wahr/Falsch).${dateiPromptHinweis ? '\n\nWichtige Hinweise zur Interpretation:\n' + dateiPromptHinweis : ''}\n\nFragen:\n${rohText}`;
        const response = await sendToBackground({
          type: 'CLAUDE_API_REQUEST',
          payload: { prompt, objectType: 'fragenpool', apiKey: settings.apiKey,
            language: settings.language || 'de', provider: settings.provider || 'kiconnect',
            customModel: settings.customModel || '', useKontext: false }
        });
        if (!response.success) throw new Error(response.error);
        giftText = response.data;
      }

      // GIFT → QTI konvertieren
      ILIASFillerPanel.setStatus(pt('pool_converting'));
      btn.textContent = pt('pool_creating_zip');
      const { qtiXml, anzahlFragen, typenStat, qplXml, manifestXml } = giftZuQTI(giftText);

      // ZIP mit korrekter ILIAS-Struktur erstellen
      const ts = Date.now();
      const installId = '99999';
      const qplId = '1';
      const qtiDatei   = `${ts}__${installId}__qti_${qplId}.xml`;
      const qplDatei   = `${ts}__${installId}__qpl_${qplId}.xml`;
      const zipName    = `${ts}__${installId}__qpl_${qplId}.zip`;
      const ordner     = `${ts}__${installId}__qpl_${qplId}/`;

      const exportXml = `<?xml version="1.0" encoding="utf-8"?><!--Generated by ILIAS Content Filler-->` +
        `<exp:Export InstallationId="${installId}" InstallationUrl="https://ilias.example.org" Entity="qpl" SchemaVersion="4.1.0" ` +
        `xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ` +
        `xmlns:exp="http://www.ilias.de/Services/Export/exp/4_1" ` +
        `xsi:schemaLocation="http://www.ilias.de/Services/Export/exp/4_1 https://ilias.example.org/xml/ilias_export_4_1.xsd" ` +
        `xmlns="http://www.ilias.de/Modules/TestQuestionPool/htlm/4_1">` +
        `<exp:ExportItem Id="${qplId}"></exp:ExportItem></exp:Export>`;

      const zip = new JSZip();
      zip.file(ordner + qtiDatei, qtiXml);
      zip.file(ordner + qplDatei, qplXml);
      zip.file(ordner + 'manifest.xml', manifestXml(ts, installId, qplId));
      zip.file(ordner + 'Modules/TestQuestionPool/set_1/export.xml', exportXml);
      const zipBlob = await zip.generateAsync({ type: 'blob' });

      // Download-Link vorbereiten
      window._poolZipBlob = zipBlob;
      window._poolZipName = zipName;

      // Zusammenfassung anzeigen
      zusammenfassung.innerHTML = _panelLang === 'en'
        ? `✅ <strong>${anzahlFragen} questions</strong> generated<br>📊 ${typenStat}<br>📦 QTI-ZIP ready for download<br><span style="font-size:10px;color:#777;">→ In ILIAS: Question pool → Import → Select ZIP</span>`
        : `✅ <strong>${anzahlFragen} Fragen</strong> generiert<br>📊 ${typenStat}<br>📦 QTI-ZIP bereit zum Download<br><span style="font-size:10px;color:#777;">→ In ILIAS: Fragenpool → Importieren → ZIP auswählen</span>`;
      ergebnisDiv.style.display = 'block';
      ILIASFillerPanel.setStatus(_panelLang === 'en'
        ? `✅ ${anzahlFragen} questions created — QTI-ZIP ready!`
        : `✅ ${anzahlFragen} Fragen erstellt — QTI-ZIP bereit!`);

    } catch(err) {
      ILIASFillerPanel.setStatus(pt('err_generic') + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = pt('btn_pool_generieren');
    }
  });

  // Download-Button
  document.getElementById('pool-btn-download')?.addEventListener('click', () => {
    if (!window._poolZipBlob) return;
    const url = URL.createObjectURL(window._poolZipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = window._poolZipName || 'fragenpool.zip';
    a.click();
    URL.revokeObjectURL(url);
  });

  // ── GIFT → QTI Konverter ───────────────────────────────────────────────────
  function giftZuQTI(giftText) {
    // Kommentare entfernen
    const zeilen = giftText.split('\n').filter(z => !z.trim().startsWith('//'));
    const bereinigt = zeilen.join('\n');

    // Fragen trennen (durch Leerzeilen)
    const bloecke = bereinigt.split(/\n\s*\n/).map(b => b.trim()).filter(b => b.length > 10);

    const items = [];
    let scCount = 0, mcCount = 0, lueckeCount = 0, freitextCount = 0, matchingCount = 0;

    for (const block of bloecke) {
      const item = parseGiftBlock(block, items.length);
      if (item) {
        items.push(item);
        if (item.typ === 'SC') scCount++;
        else if (item.typ === 'MC') mcCount++;
        else if (item.typ === 'LUECKE') lueckeCount++;
        else if (item.typ === 'FREITEXT') freitextCount++;
        else if (item.typ === 'ZUORDNUNG') matchingCount++;
      }
    }

    const qtiXml = `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE questestinterop SYSTEM "ims_qtiasiv1p2p1.dtd">
<questestinterop>
${items.map(i => i.xml).join('\n')}
</questestinterop>`;

    const typenTeile = [];
    if (scCount > 0) typenTeile.push(`${scCount}× SC`);
    if (mcCount > 0) typenTeile.push(`${mcCount}× MC`);
    if (lueckeCount > 0) typenTeile.push(`${lueckeCount}× Lückentext`);
    if (freitextCount > 0) typenTeile.push(`${freitextCount}× Freitext`);
    if (matchingCount > 0) typenTeile.push(`${matchingCount}× Zuordnung`);
    const typenStat = typenTeile.join(', ');

    return { qtiXml, anzahlFragen: items.length, typenStat,
      qplXml: buildQplXml(items),
      manifestXml: (ts, inst, id) => buildManifestXml(ts, inst, id) };
  }

  function buildQplXml(items) {
    // Question-IDs müssen mit den item idents im QTI übereinstimmen
    // Format: il_{NIC}_qst_{ID} → NIC=99999, ID=Index+1000 (damit nie 0)
    const pageObjects = items.map((_, i) => {
      const qId = 1000 + i;
      return `<PageObject><PageContent><Question QRef="il_99999_qst_${qId}"/></PageContent></PageObject>`;
    }).join('');
    const skillAssignments = items.map((_, i) => {
      const qId = 1000 + i;
      return `<TriggerQuestion Id="${qId}"></TriggerQuestion>`;
    }).join('');
    return `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE Test SYSTEM "http://www.ilias.uni-koeln.de/download/dtd/ilias_co.dtd">` +
      `<!--Generated by ILIAS Content Filler-->` +
      `<ContentObject Type="Questionpool_Test">` +
      `<MetaData><General Structure="Hierarchical">` +
      `<Identifier Catalog="ILIAS" Entry="il_99999_qpl_1"/>` +
      `<Title Language="de">Generierter Fragenpool</Title>` +
      `<Language Language="de"/><Description Language="de"></Description><Keyword Language="de"></Keyword>` +
      `</General></MetaData>` +
      `<Settings><ShowTaxonomies>0</ShowTaxonomies><SkillService>0</SkillService></Settings>` +
      pageObjects +
      `<QuestionSkillAssignments>${skillAssignments}</QuestionSkillAssignments>` +
      `</ContentObject>`;
  }

  function buildManifestXml(ts, inst, id) {
    return `<?xml version="1.0" encoding="utf-8"?><!--Generated by ILIAS Content Filler-->` +
      `<Manifest MainEntity="qpl" Title="Generierter Fragenpool" InstallationId="99999" InstallationUrl="https://ilias.example.org">` +
      `<ExportFile Component="Modules/TestQuestionPool" Path="Modules/TestQuestionPool/set_1/export.xml"/>` +
      `</Manifest>`;
  }

  function escapeXml(str) {
    return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function parseGiftBlock(block, idx) {
    // Zuordnungsfrage: JSON-Block mit type:"matching"
    const trimmed = block.trim();
    if (trimmed.startsWith('{')) {
      try {
        const json = JSON.parse(trimmed);
        if (json.type === 'matching' && Array.isArray(json.pairs) && json.pairs.length > 0) {
          return buildMatchingItem(json, idx);
        }
      } catch(e) {}
    }

    // Titel extrahieren (::Titel::)
    let titel = 'Frage ' + (idx + 1);
    const titelMatch = block.match(/^::([^:]+)::/);
    if (titelMatch) titel = titelMatch[1].trim();

    // Fragetext und Antwortblock trennen
    const ohneKommentar = block.replace(/^::[^:]+::/, '').trim();
    const gWhere = ohneKommentar.indexOf('{');
    if (gWhere === -1) return null;

    const frageText = ohneKommentar.substring(0, gWhere).trim();
    const antwortBlock = ohneKommentar.substring(gWhere + 1, ohneKommentar.lastIndexOf('}')).trim();

    // Freitext erkennen: leere {} am Ende des Fragetexts
    if (antwortBlock.trim() === '') {
      return buildFreitextItem(frageText, titel, idx);
    }

    // Lückentext erkennen: {} kommt mitten im Satz vor (nicht am Ende als Antwortblock)
    // Lückentext hat KEINEN separaten Fragetext vor der ersten {
    // Erkennungsmerkmal: Text enthält {=...} oder {=... ~...} OHNE dass davor ein vollständiger Fragetext steht
    const lueckenMuster = /\{[=~][^}]+\}/;
    if (lueckenMuster.test(ohneKommentar)) {
      return parseLueckeQTI(ohneKommentar, titel, idx);
    }

    // Wahr/Falsch
    if (/^(TRUE|FALSE|T|F)$/i.test(antwortBlock.trim())) {
      return parseWahrFalschQTI(frageText, antwortBlock, titel, idx);
    }

    // Antwortzeilen parsen
    const antwortZeilen = antwortBlock.split('\n').map(z => z.trim()).filter(z => z.startsWith('=') || z.startsWith('~'));
    if (antwortZeilen.length === 0) return null;

    // MC erkennen: mehrere = oder Prozentangaben
    const korrekteAnzahl = antwortZeilen.filter(z => z.startsWith('=')).length;
    const istMC = korrekteAnzahl > 1 || antwortZeilen.some(z => z.match(/~%-?\d+%/));

    const antworten = antwortZeilen.map((z, i) => {
      // Prozentangabe extrahieren: ~%50%, ~%-100%, =%100% etc.
      const prozentMatch = z.match(/^[=~]%([-\d]+)%/);
      const prozent = prozentMatch ? parseFloat(prozentMatch[1]) : null;
      const korrekt = z.startsWith('=') || (prozent !== null && prozent > 0);
      // Text: Prefix + optionale Prozentangabe + optionales Feedback entfernen
      const text = z.replace(/^[=~]%([-\d]+)?%?/, '').replace(/^[=~]/, '').replace(/#.*$/, '').trim();
      return { text, korrekt, prozent, idx: i };
    });

    if (istMC) return buildMCItem(frageText, antworten, titel, idx);
    else return buildSCItem(frageText, antworten, titel, idx);
  }

  function buildMatchingItem(json, idx) {
    const ident  = `il_99999_qst_${1000 + idx}`;
    const titel  = escapeXml(json.title  || `Zuordnung ${idx + 1}`);
    const frage  = escapeXml(json.question || 'Ordnen Sie die Begriffe den Definitionen zu.');
    const paare  = json.pairs;
    const punktProPaar = (1 / paare.length).toFixed(2);

    // Zufällige 5-stellige Idents — exakt wie ILIAS sie generiert
    function randId(used) {
      let id;
      do { id = Math.floor(10000 + Math.random() * 89999); } while (used.has(id));
      used.add(id);
      return id;
    }
    const used = new Set();
    const termIds = paare.map(() => randId(used));  // Terme (left)
    const defIds  = paare.map(() => randId(used));  // Definitionen (right)

    // match_group = alle Def-Idents (kommagetrennt) — nur Terme bekommen match_group
    const matchGroup = defIds.join(',');

    const termLabels = paare.map((p, i) =>
      `<response_label ident="${termIds[i]}" match_max="1" match_group="${matchGroup}">` +
      `<material><mattext texttype="text/plain">${escapeXml(p.left)}</mattext></material>` +
      `</response_label>`
    ).join('');

    const defLabels = paare.map((p, i) =>
      `<response_label ident="${defIds[i]}">` +
      `<material><mattext texttype="text/plain">${escapeXml(p.right)}</mattext></material>` +
      `</response_label>`
    ).join('');

    // Scoring: varsubset mit "defId,termId" — Definition zuerst, dann Term (ILIAS-Konvention)
    const respconditions = paare.map((_, i) =>
      `<respcondition continue="Yes">` +
      `<conditionvar><varsubset respident="MQ">${defIds[i]},${termIds[i]}</varsubset></conditionvar>` +
      `<setvar action="Add">${punktProPaar}</setvar>` +
      `<displayfeedback feedbacktype="Response" linkrefid="correct_${defIds[i]}_${termIds[i]}"/>` +
      `</respcondition>`
    ).join('');

    const feedbacks = paare.map((_, i) =>
      `<itemfeedback ident="correct_${defIds[i]}_${termIds[i]}" view="All">` +
      `<flow_mat><material><mattext></mattext></material></flow_mat>` +
      `</itemfeedback>`
    ).join('');

    return {
      typ: 'ZUORDNUNG',
      xml: `<item ident="${ident}" title="${titel}" maxattempts="0">
<qticomment></qticomment>
<itemmetadata><qtimetadata>
<qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.19.0</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>MATCHING QUESTION</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>ILIAS Content Filler</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>shuffle</fieldlabel><fieldentry>0</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>thumb_geometry</fieldlabel><fieldentry>100</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>matching_mode</fieldlabel><fieldentry>1:1</fieldentry></qtimetadatafield>
</qtimetadata></itemmetadata>
<presentation label="${titel}"><flow>
<material><mattext texttype="text/xhtml">&lt;p&gt;${frage}&lt;/p&gt;</mattext></material>
<response_grp ident="MQ" rcardinality="Multiple">
<render_choice shuffle="No">
${termLabels}${defLabels}
</render_choice>
</response_grp>
</flow></presentation>
<resprocessing>
<outcomes><decvar></decvar></outcomes>
${respconditions}
</resprocessing>
${feedbacks}
</item>`
    };
  }

  function buildSCItem(frageText, antworten, titel, idx) {
    const ident = `il_99999_qst_${1000 + idx}`;
    const punkteKorrekt = 1;
    const respconditions = antworten.map((a, i) =>
      `<respcondition continue="Yes"><conditionvar><varequal respident="MCSR">${i}</varequal></conditionvar>` +
      `<setvar action="Add">${a.korrekt ? punkteKorrekt : 0}</setvar>` +
      `<displayfeedback feedbacktype="Response" linkrefid="response_${i}"/></respcondition>`
    ).join('');
    const feedbacks = antworten.map((_, i) =>
      `<itemfeedback ident="response_${i}" view="All"><flow_mat><material><mattext texttype="text/plain"></mattext></material></flow_mat></itemfeedback>`
    ).join('');
    const labels = antworten.map((a, i) =>
      `<response_label ident="${i}"><material><mattext texttype="text/plain">${escapeXml(a.text)}</mattext></material></response_label>`
    ).join('');

    return {
      typ: 'SC',
      xml: `<item ident="${ident}" title="${escapeXml(titel)}" maxattempts="0">
  <itemmetadata><qtimetadata>
    <qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.18.0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>SINGLE CHOICE QUESTION</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>ILIAS Content Filler</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>feedback_setting</fieldlabel><fieldentry>2</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>singleline</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
  </qtimetadata></itemmetadata>
  <presentation label="${escapeXml(titel)}"><flow>
    <material><mattext texttype="text/xhtml">&lt;p&gt;${escapeXml(frageText)}&lt;/p&gt;</mattext></material>
    <response_lid ident="MCSR" rcardinality="Single"><render_choice shuffle="Yes">${labels}</render_choice></response_lid>
  </flow></presentation>
  <resprocessing><outcomes><decvar></decvar></outcomes>${respconditions}</resprocessing>
  ${feedbacks}
</item>`
    };
  }

  function buildMCItem(frageText, antworten, titel, idx) {
    const ident = `il_99999_qst_${1000 + idx}`;
    const korrekteAnzahl = antworten.filter(a => a.korrekt).length;
    const gesamtPunkte = 1;
    const punktKorrektAusgewaehlt   = korrekteAnzahl > 0 ? (gesamtPunkte / korrekteAnzahl).toFixed(4) : '0';
    const punktFalschNichtAusgewaehlt = korrekteAnzahl > 0 ? (gesamtPunkte / (antworten.length - korrekteAnzahl || 1)).toFixed(4) : '0';

    const respconditions = antworten.map((a, i) => {
      // Ausgewählt: korrekte Antwort → positiv, falsche → negativ
      const pAusgewaehlt    = a.korrekt ? punktKorrektAusgewaehlt : `-${punktFalschNichtAusgewaehlt}`;
      // Nicht ausgewählt: falsche Antwort → positiv, korrekte → negativ  
      const pNichtAusgewaehlt = !a.korrekt ? punktFalschNichtAusgewaehlt : `-${punktKorrektAusgewaehlt}`;
      return `<respcondition continue="Yes"><conditionvar><varequal respident="MCMR">${i}</varequal></conditionvar>` +
        `<setvar action="Add">${pAusgewaehlt}</setvar><displayfeedback feedbacktype="Response" linkrefid="response_${i}"/></respcondition>` +
        `<respcondition continue="Yes"><conditionvar><not><varequal respident="MCMR">${i}</varequal></not></conditionvar>` +
        `<setvar action="Add">${pNichtAusgewaehlt}</setvar></respcondition>`;
    }).join('');
    const feedbacks = antworten.map((_, i) =>
      `<itemfeedback ident="response_${i}" view="All"><flow_mat><material><mattext texttype="text/plain"></mattext></material></flow_mat></itemfeedback>`
    ).join('');
    const labels = antworten.map((a, i) =>
      `<response_label ident="${i}"><material><mattext texttype="text/plain">${escapeXml(a.text)}</mattext></material></response_label>`
    ).join('');

    return {
      typ: 'MC',
      xml: `<item ident="${ident}" title="${escapeXml(titel)}" maxattempts="0">
  <itemmetadata><qtimetadata>
    <qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.18.0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>MULTIPLE CHOICE QUESTION</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>ILIAS Content Filler</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>feedback_setting</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>singleline</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
  </qtimetadata></itemmetadata>
  <presentation label="${escapeXml(titel)}"><flow>
    <material><mattext texttype="text/xhtml">&lt;p&gt;${escapeXml(frageText)}&lt;/p&gt;</mattext></material>
    <response_lid ident="MCMR" rcardinality="Multiple"><render_choice shuffle="Yes">${labels}</render_choice></response_lid>
  </flow></presentation>
  <resprocessing><outcomes><decvar></decvar></outcomes>${respconditions}</resprocessing>
  ${feedbacks}
</item>`
    };
  }

  function buildFreitextItem(frageText, titel, idx) {
    const ident = `il_99999_qst_${1000 + idx}`;
    return {
      typ: 'FREITEXT',
      xml: `<item ident="${ident}" title="${escapeXml(titel)}" maxattempts="0">
  <qticomment></qticomment>
  <itemmetadata><qtimetadata>
    <qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.19.0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>TEXT QUESTION</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>ILIAS Content Filler</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>additional_cont_edit_mode</fieldlabel><fieldentry>default</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>wordcounter</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>textrating</fieldlabel><fieldentry>ci</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>matchcondition</fieldlabel><fieldentry>0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>termscoring</fieldlabel><fieldentry>YTowOnt9</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>termrelation</fieldlabel><fieldentry>non</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>specificfeedback</fieldlabel><fieldentry>non</fieldentry></qtimetadatafield>
  </qtimetadata></itemmetadata>
  <presentation label="${escapeXml(titel)}"><flow>
    <material><mattext texttype="text/xhtml">&lt;p&gt;${escapeXml(frageText)}&lt;/p&gt;</mattext></material>
    <response_str ident="TEXT" rcardinality="Ordered">
      <render_fib fibtype="String" prompt="Box">
        <response_label ident="A"></response_label>
      </render_fib>
    </response_str>
  </flow></presentation>
  <resprocessing scoremodel="HumanRater">
    <outcomes>
      <decvar varname="WritingScore" vartype="Integer" minvalue="0" maxvalue="10"></decvar>
    </outcomes>
    <respcondition>
      <conditionvar><other>tutor_rated</other></conditionvar>
    </respcondition>
  </resprocessing>
</item>`
    };
  }

  function parseWahrFalschQTI(frageText, antwortBlock, titel, idx) {
    const korrektWahr = /^(TRUE|T)$/i.test(antwortBlock.trim());
    const antworten = [
      { text: 'Wahr', korrekt: korrektWahr },
      { text: 'Falsch', korrekt: !korrektWahr }
    ];
    return buildSCItem(frageText, antworten, titel, idx);
  }

  function parseLueckeQTI(ohneKommentar, titel, idx) {
    // Alle Lücken finden: {=korrekt ~falsch} oder {=korrekt1 =korrekt2}
    const lueckenRegex = /\{([^}]+)\}/g;
    const segmente = [];
    let letzterIndex = 0;
    let lueckenIdx = 0;
    const luecken = [];
    let match;

    while ((match = lueckenRegex.exec(ohneKommentar)) !== null) {
      // Text vor der Lücke
      const textVor = ohneKommentar.substring(letzterIndex, match.index).trim();
      if (textVor) segmente.push({ typ: 'text', inhalt: textVor });

      // Lücke parsen
      const lueckenInhalt = match[1].trim();
      const teile = lueckenInhalt.split(/\s+(?=[=~])/).map(t => t.trim()).filter(Boolean);
      const hatDistraktoren = teile.some(t => t.startsWith('~'));

      if (hatDistraktoren) {
        // Auswahllücke
        const antworten = teile.map((t, i) => ({
          text: t.replace(/^[=~]%([-\d]+)?%?/, '').replace(/^[=~]/, '').replace(/#.*$/, '').trim(),
          korrekt: t.startsWith('='),
          ident: String(i)
        }));
        segmente.push({ typ: 'auswahl', ident: `gap_${lueckenIdx}`, antworten });
        luecken.push({ typ: 'auswahl', ident: `gap_${lueckenIdx}`, antworten });
      } else {
        // Textlücke — mehrere korrekte Antworten möglich
        const korrekte = teile
          .filter(t => t.startsWith('='))
          .map(t => t.replace(/^=/, '').replace(/#.*$/, '').trim());
        segmente.push({ typ: 'text-luecke', ident: `gap_${lueckenIdx}`, korrekte });
        luecken.push({ typ: 'text-luecke', ident: `gap_${lueckenIdx}`, korrekte });
      }

      letzterIndex = match.index + match[0].length;
      lueckenIdx++;
    }

    // Text nach letzter Lücke
    const textNach = ohneKommentar.substring(letzterIndex).trim();
    if (textNach) segmente.push({ typ: 'text', inhalt: textNach });

    if (luecken.length === 0) return null;

    return buildClozeItem(segmente, luecken, titel, idx);
  }

  function buildClozeItem(segmente, luecken, titel, idx) {
    const ident = `il_99999_qst_${1000 + idx}`;

    // Presentation: Segmente zusammenbauen — exakt wie ILIAS Export
    const anzahlSegmente = segmente.length;
    const presentationTeile = segmente.map((seg, segIdx) => {
      if (seg.typ === 'text') {
        const istErster = segIdx === 0 || (segIdx === 1 && segmente[0].typ !== 'text');
        const istLetzter = segIdx === anzahlSegmente - 1 || 
          (segIdx === anzahlSegmente - 2 && segmente[anzahlSegmente-1].typ !== 'text');
        
        // Erstes Textsegment: xhtml mit öffnendem <p>
        if (segIdx === 0) {
          return `<material><mattext texttype="text/xhtml">&lt;p&gt;${escapeXml(seg.inhalt)}</mattext></material>`;
        }
        // Letztes Textsegment: xhtml mit schließendem </p>
        if (segIdx === anzahlSegmente - 1) {
          return `<material><mattext texttype="text/xhtml">${escapeXml(seg.inhalt)}&lt;/p&gt;</mattext></material>`;
        }
        // Mittlere Textsegmente: plain
        return `<material><mattext texttype="text/plain">${escapeXml(seg.inhalt)}</mattext></material>`;
      } else if (seg.typ === 'text-luecke') {
        const laenge = Math.max(...seg.korrekte.map(k => k.length), 10);
        return `<response_str ident="${seg.ident}" rcardinality="Single">` +
          `<render_fib fibtype="String" prompt="Box" columns="${laenge}" maxchars="0"></render_fib>` +
          `</response_str>`;
      } else if (seg.typ === 'auswahl') {
        const labels = seg.antworten.map((a, i) =>
          `<response_label ident="${i}"><material><mattext>${escapeXml(a.text)}</mattext></material></response_label>`
        ).join('');
        return `<response_str ident="${seg.ident}" rcardinality="Single">` +
          `<render_choice shuffle="No">${labels}</render_choice>` +
          `</response_str>`;
      }
      return '';
    }).join('');

    // Scoring: pro Lücke
    const respconditions = luecken.map((luecke, lueckeIdx) => {
      if (luecke.typ === 'text-luecke') {
        return luecke.korrekte.map((korrekt, i) =>
          `<respcondition continue="Yes">` +
          `<conditionvar><varequal respident="${luecke.ident}">${escapeXml(korrekt)}</varequal></conditionvar>` +
          `<setvar action="Add">1</setvar>` +
          `<displayfeedback feedbacktype="Response" linkrefid="${lueckeIdx}_Response_${i}"/>` +
          `</respcondition>`
        ).join('');
      } else {
        return luecke.antworten.map((a, i) =>
          `<respcondition continue="Yes">` +
          `<conditionvar><varequal respident="${luecke.ident}">${escapeXml(a.text)}</varequal></conditionvar>` +
          `<setvar action="Add">${a.korrekt ? 1 : 0}</setvar>` +
          `<displayfeedback feedbacktype="Response" linkrefid="${lueckeIdx}_Response_${i}"/>` +
          `</respcondition>`
        ).join('');
      }
    }).join('');

    return {
      typ: 'LUECKE',
      xml: `<item ident="${ident}" title="${escapeXml(titel)}" maxattempts="0">
  <qticomment></qticomment>
  <itemmetadata><qtimetadata>
    <qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.19.0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>CLOZE QUESTION</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>ILIAS Content Filler</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>additional_cont_edit_mode</fieldlabel><fieldentry>default</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>textgaprating</fieldlabel><fieldentry>l1</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>fixedTextLength</fieldlabel><fieldentry></fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>identicalScoring</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>feedback_mode</fieldlabel><fieldentry>gapQuestion</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>combinations</fieldlabel><fieldentry>W10=</fieldentry></qtimetadatafield>
  </qtimetadata></itemmetadata>
  <presentation label="${escapeXml(titel)}"><flow>
    <material><mattext texttype="text/xhtml">&lt;p&gt;Bitte fülle die Lücken im Text.&lt;/p&gt;</mattext></material>
    ${presentationTeile}
  </flow></presentation>
  <resprocessing><outcomes><decvar></decvar></outcomes>
    ${respconditions}
  </resprocessing>
</item>`
    };
  }

  // Erkannten Typ anzeigen
  const typeLabel = document.getElementById('ilias-detected-type');
  if (typeLabel) {
    typeLabel.textContent = ILIASDetector.getObjectTypeLabel(objectType) +
      ` (ILIAS ${version})`;
    typeLabel.style.color = objectType ? '#2e7d32' : '#c62828';
  }

  // Kein befüllbarer Typ erkannt — Hinweis zeigen
  if (!objectType) {
    ILIASFillerPanel.setStatus('ℹ️ Kein befüllbarer Objekttyp auf dieser Seite erkannt. Das Plugin funktioniert auf Seiten mit Lernmodul-, Kursseiten-, Test- oder Aufgaben-Editoren.');
  }

  // ---- Hilfsfunktionen ----

  async function insertContent(content, type) {
    const fillers = {
      lernmodul: window.LernmodulFiller,
      kursseite: window.KursseiteFiller,
      wiki:      window.WikiFiller,
      test:      window.TestFiller,
      aufgabe:   window.AufgabeFiller
    };

    const filler = fillers[type];
    if (!filler) {
      // Typ unbekannt — Kursseite als Default versuchen
      await KursseiteFiller.fill(content);
      return;
    }
    await filler.fill(content);
  }

  function sendToBackground(message) {
    return new Promise((resolve, reject) => {
      const runtime = typeof browser !== 'undefined' ? browser.runtime : chrome.runtime;
      runtime.sendMessage(message, (response) => {
        if (runtime.lastError) {
          reject(new Error(runtime.lastError.message));
        } else {
          resolve(response);
        }
      });
    });
  }

  // mammoth.js ist als content_script eingebunden — direkt verfügbar
  function loadMammoth() {
    return Promise.resolve(window.mammoth || null);
  }

  // PDF-Text extrahieren mit pdf.js (lokal gebündelt)
  async function extrahierePdfText(file) {
    try {
      const workerUrl = chrome.runtime.getURL('libs/pdf.worker.min.mjs');
      const pdfjsLib = await import(chrome.runtime.getURL('libs/pdf.min.mjs'));
      pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const teile = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const seitenText = content.items.map(item => item.str).join(' ');
        teile.push(seitenText);
      }

      const text = teile.join('\n').trim();
      if (!text) {
        throw new Error('Kein Text extrahierbar — möglicherweise eine gescannte PDF. Bitte als .docx oder .txt exportieren.');
      }
      return text;
    } catch(e) {
      throw new Error('PDF-Fehler: ' + e.message);
    }
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      // Erst als UTF-8 versuchen
      const readerUTF8 = new FileReader();
      readerUTF8.onload = (e) => {
        const text = e.target.result;
        // Prüfen ob Encoding-Fehler vorhanden (Ersetzungszeichen)
        if (text.includes('�')) {
          // Fallback: als Windows-1252 (Latin-1) lesen
          const readerLatin = new FileReader();
          readerLatin.onload = (e2) => {
            const bytes = new Uint8Array(e2.target.result);
            // Windows-1252 → UTF-8 manuell dekodieren
            const decoder = new TextDecoder('windows-1252');
            resolve(decoder.decode(bytes));
          };
          readerLatin.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
          readerLatin.readAsArrayBuffer(file);
        } else {
          resolve(text);
        }
      };
      readerUTF8.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
      readerUTF8.readAsText(file, 'UTF-8');
    });
  }

  function fileToHTML(content, filename) {
    if (filename.endsWith('.html') || filename.endsWith('.htm')) {
      return content;
    }
    if (filename.endsWith('.md')) {
      return markdownToHTML(content);
    }
    // Plain text: Absätze durch Leerzeilen trennen
    return content
      .split(/\n\n+/)
      .map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`)
      .join('\n');
  }

  function markdownToHTML(md) {
    return md
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h2>$1</h2>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
      .replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>')
      .split(/\n\n+/)
      .map(block => block.startsWith('<') ? block : `<p>${block}</p>`)
      .join('\n');
  }

  // ---- Panel HTML ----
  function getPanelHTML(objectType, version) {
    const typeLabel = ILIASDetector.getObjectTypeLabel(objectType);
    const kiHintKey = objectType === 'test' ? 'hint_ki_test'
      : objectType === 'pruefungssetup' ? 'hint_ki_pruefung'
      : objectType === 'lernmodul' ? 'hint_ki_lernmodul'
      : objectType === 'wiki' ? 'hint_ki_wiki'
      : 'hint_ki_default';
    return `
<div id="ilias-filler-panel">
  <div id="ilias-filler-header">
    <span class="ilias-filler-title">✏️ ILIAS Content Filler</span>
    <button id="ilias-filler-close" title="Schließen" data-i18n-title="btn_close_title">✕</button>
  </div>

  <div id="ilias-filler-tabs">
    <button class="ilias-filler-tab active" data-tab="ki" data-i18n="tab_ki">🤖 KI</button>
    <button class="ilias-filler-tab" data-tab="manuell" data-i18n="tab_manuell">✏️ Manuell</button>
    <button class="ilias-filler-tab" data-tab="datei" data-i18n="tab_datei">📄 Datei</button>
    <button class="ilias-filler-tab" data-tab="pool" data-i18n="tab_pool">📝 Pool</button>
    <button class="ilias-filler-tab" data-tab="pruefung" id="ilias-tab-btn-pruefung" style="display:${objectType === 'pruefungssetup' ? 'flex' : 'none'}" data-i18n="tab_pruefung">🎓 Prüfung</button>
    <button class="ilias-filler-tab" data-tab="audit" id="ilias-tab-btn-audit" style="display:${['pruefungssetup','kurs','buchungspool','buchungsplan'].includes(objectType) ? 'flex' : 'none'}" data-i18n="tab_audit">📋 Audit</button>
  </div>

  <div id="ilias-filler-body">

    <!-- KI Tab -->
    <div class="ilias-filler-tab-panel active" id="ilias-tab-ki">
      <label class="ilias-filler-label">
        <span data-i18n="label_detected_type">Erkannter Typ:</span>
        <span id="ilias-detected-type" class="ilias-filler-badge">${typeLabel}</span>
      </label>
      <div class="ilias-filler-hint" id="ilias-filler-hint-ki" data-i18n-html="${kiHintKey}">
        ${objectType === 'test'
          ? '💡 <strong>Test-Modus:</strong> Prompt eingeben → JSON wird generiert → Fragetext + Antworten automatisch eingetragen.'
          : objectType === 'pruefungssetup'
          ? '💡 <strong>Prüfungseinstellungen:</strong> Bitte den 🎓 Prüfung-Tab verwenden um die Einstellungen automatisch zu setzen.'
          : objectType === 'lernmodul'
          ? '💡 <strong>Lernmodul:</strong> Erst einen Textblock im Seiten-Editor anklicken, dann hier generieren.'
          : '💡 <strong>ILIAS 9:</strong> Erst einen Textblock im Seiten-Editor anklicken, dann hier generieren.'}
      </div>

      ${objectType === 'lernmodul' ? `
      <div id="ilias-lm-frage-banner" style="display:none;background:#1a2a1a;border-left:3px solid #6ee7a0;border-radius:4px;padding:8px 10px;margin-bottom:8px;font-size:11px;color:#90c890;line-height:1.5;" data-i18n-html="lm_banner_html">
        📝 <strong>Selbstüberprüfungsfrage bereit!</strong><br>
        Klicke auf „✨ Generieren" um sie in den aktuellen Frageblock einzufügen.
      </div>
      <label class="ilias-filler-label" for="ilias-lm-thema" data-i18n="label_lm_thema">Thema der Seite:</label>
      <input type="text" id="ilias-lm-thema" class="ilias-filler-textarea"
        style="min-height:unset;padding:7px 8px;resize:none;"
        placeholder="z.B. Einführung in die Neurobiologie" data-i18n-placeholder="placeholder_lm_thema">

      <label class="ilias-filler-label" for="ilias-lm-typ" style="margin-top:8px;" data-i18n="label_lm_typ">Seitentyp:</label>
      <select id="ilias-lm-typ" style="width:100%;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:12px;margin-bottom:6px;">
        <option value="einfuehrung" data-i18n="lm_typ_einfuehrung">Einführung</option>
        <option value="kerninhalt" data-i18n="lm_typ_kerninhalt">Kerninhalt</option>
        <option value="vertiefung" data-i18n="lm_typ_vertiefung">Vertiefung</option>
        <option value="zusammenfassung" data-i18n="lm_typ_zusammenfassung">Zusammenfassung</option>
      </select>

      <label class="ilias-filler-label" for="ilias-lm-lernziel" data-i18n="label_lm_lernziel">Lernziel:</label>
      <input type="text" id="ilias-lm-lernziel" class="ilias-filler-textarea"
        style="min-height:unset;padding:7px 8px;resize:none;"
        placeholder="z.B. Studierende können Grundbegriffe der Neurobiologie benennen" data-i18n-placeholder="placeholder_lm_lernziel">

      <div style="display:flex;gap:6px;margin-top:6px;">
        <div style="flex:1;">
          <label class="ilias-filler-label" for="ilias-lm-zielgruppe"><span data-i18n="label_lm_zielgruppe">Zielgruppe</span> <span style="font-weight:400;color:#777;" data-i18n="label_optional">(optional)</span></label>
          <input type="text" id="ilias-lm-zielgruppe" class="ilias-filler-textarea"
            style="min-height:unset;padding:7px 8px;resize:none;"
            placeholder="z.B. Erstsemester" data-i18n-placeholder="placeholder_lm_zielgruppe">
        </div>
        <div style="width:80px;">
          <label class="ilias-filler-label" for="ilias-lm-umfang" data-i18n="label_lm_woerter">Wörter</label>
          <input type="number" id="ilias-lm-umfang" value="300" min="100" max="800"
            style="width:100%;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:12px;box-sizing:border-box;">
        </div>
      </div>

      <label style="display:flex;align-items:center;gap:8px;margin-top:10px;cursor:pointer;">
        <input type="checkbox" id="ilias-lm-mit-frage" style="width:14px;height:14px;cursor:pointer;">
        <span style="font-size:12px;color:#ccc;" data-i18n="lm_mit_frage">Selbstüberprüfungsfrage am Ende einfügen</span>
      </label>
      <div id="ilias-lm-frage-optionen" style="display:none;margin-top:6px;padding:8px;background:#252525;border-radius:4px;border:1px solid #444;">
        <label class="ilias-filler-label" style="margin-top:0;" data-i18n="label_lm_fragetyp">Fragetyp:</label>
        <select id="ilias-lm-frage-typ" style="width:100%;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:12px;">
          <option value="single" data-i18n="lm_fragetyp_sc">Single Choice (eine richtige Antwort)</option>
          <option value="multiple" data-i18n="lm_fragetyp_mc">Multiple Choice (mehrere richtige Antworten)</option>
        </select>
      </div>
      ` : objectType === 'wiki' ? `
      <label class="ilias-filler-label" for="ilias-wiki-typ" data-i18n="label_wiki_typ">Wiki-Seitentyp:</label>
      <select id="ilias-wiki-typ" style="width:100%;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:12px;margin-bottom:6px;">
        <option value="startseite" data-i18n="wiki_typ_startseite">Startseite (Hauptseite des Wikis)</option>
        <option value="unterseite" data-i18n="wiki_typ_unterseite" selected>Unterseite</option>
        <option value="glossar" data-i18n="wiki_typ_glossar">Glossarseite</option>
      </select>

      <label class="ilias-filler-label" for="ilias-wiki-thema" data-i18n="label_wiki_thema">Thema / Seitentitel:</label>
      <input type="text" id="ilias-wiki-thema" class="ilias-filler-textarea"
        style="min-height:unset;padding:7px 8px;resize:none;"
        placeholder="z.B. Medienpädagogik" data-i18n-placeholder="placeholder_wiki_thema">

      <label class="ilias-filler-label" for="ilias-wiki-beschreibung" data-i18n="label_wiki_beschreibung">Kurzbeschreibung (optional):</label>
      <input type="text" id="ilias-wiki-beschreibung" class="ilias-filler-textarea"
        style="min-height:unset;padding:7px 8px;resize:none;"
        placeholder="z.B. Grundlagen und Schlüsselbegriffe" data-i18n-placeholder="placeholder_wiki_beschreibung">

      <label class="ilias-filler-label" for="ilias-wiki-verlinkungen" style="margin-top:8px;" data-i18n="label_wiki_verlinkungen">Unterseiten verlinken (optional):</label>
      <input type="text" id="ilias-wiki-verlinkungen" class="ilias-filler-textarea"
        style="min-height:unset;padding:7px 8px;resize:none;margin-bottom:4px;"
        placeholder="z.B. Medienkompetenz, Digitale Bildung, E-Learning" data-i18n-placeholder="placeholder_wiki_verlinkungen">
      <div class="ilias-filler-hint" style="font-size:10px;margin-bottom:8px;" data-i18n="hint_wiki_verlinkungen">Komma- oder Semikolon-getrennte Liste. Diese werden als Überschriften mit [[Seitenname]]-Links eingefügt.</div>

      <div style="width:80px;">
        <label class="ilias-filler-label" for="ilias-wiki-umfang" data-i18n="label_lm_woerter">Wörter</label>
        <input type="number" id="ilias-wiki-umfang" value="400" min="100" max="800"
          style="width:100%;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:12px;box-sizing:border-box;">
      </div>

      <label style="display:flex;align-items:center;gap:8px;margin-top:10px;cursor:pointer;">
        <input type="checkbox" id="ilias-wiki-nur-uebersicht" style="width:14px;height:14px;cursor:pointer;" checked>
        <span style="font-size:12px;color:#ccc;" data-i18n="label_wiki_nur_uebersicht">Nur Übersicht ohne Fließtext (reine Seitenliste)</span>
      </label>
      ` : `
      <label class="ilias-filler-label" for="ilias-ki-prompt" data-i18n="label_prompt">Prompt / Thema:</label>
      <textarea id="ilias-ki-prompt" class="ilias-filler-textarea"
        placeholder="z.B. Erstelle eine strukturierte Einführungsseite zum Thema Datenschutz an der Hochschule. Zielgruppe: Studierende im 1. Semester."
        data-i18n-placeholder="placeholder_prompt"></textarea>
      <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
        <label class="ilias-filler-label" style="margin:0;white-space:nowrap;" for="ilias-ki-woerter" data-i18n="label_lm_woerter">Wörter:</label>
        <input type="number" id="ilias-ki-woerter" value="300" min="100" max="1000" step="50"
          style="width:70px;padding:5px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:12px;">
        <span style="font-size:11px;color:#777;" data-i18n="label_woerter_hint">ca. Umfang des generierten Textes</span>
      </div>
      `}

      <label id="ilias-ki-kontext-row" style="display:none;align-items:center;gap:8px;margin:8px 0;cursor:pointer;font-size:11px;color:#aad;">
        <input type="checkbox" id="ilias-ki-kontext" style="width:13px;height:13px;cursor:pointer;">
        <span id="ilias-ki-kontext-label" data-i18n="label_kontext">📚 Kurskontext nutzen</span>
      </label>
      <label id="ilias-ki-udl-row" style="display:none;align-items:center;gap:8px;margin:4px 0 8px 0;cursor:pointer;font-size:11px;color:#ada;">
        <input type="checkbox" id="ilias-ki-udl" style="width:13px;height:13px;cursor:pointer;">
        <span title="Repräsentation · Handlung &amp; Ausdruck · Engagement" data-i18n="label_udl">♿ UDL-Prinzipien anwenden</span>
      </label>
      <button id="ilias-btn-generate" class="ilias-filler-btn ilias-filler-btn-primary" data-i18n="btn_generate">✨ Generieren</button>
    </div>

    <!-- Manuell Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-manuell">
      <div class="ilias-filler-hint" data-i18n-html="hint_manuell_html">
        💡 <strong>ILIAS 9:</strong> Textblock anklicken, dann einfügen. Klappt nicht? Plugin kopiert automatisch in Zwischenablage → Strg+V im Block.
      </div>
      <label class="ilias-filler-label" for="ilias-manual-content" data-i18n="label_manuell_content">Inhalt (Text oder HTML):</label>
      <textarea id="ilias-manual-content" class="ilias-filler-textarea"
        placeholder="Text oder HTML hier eingeben...&#10;&#10;Beispiel:&#10;&lt;h2&gt;Einleitung&lt;/h2&gt;&#10;&lt;p&gt;In dieser Einheit...&lt;/p&gt;"
        data-i18n-placeholder="placeholder_manuell"></textarea>
      <button id="ilias-btn-insert-manual" class="ilias-filler-btn ilias-filler-btn-secondary" data-i18n="btn_insert">Einfügen</button>
    </div>

    <!-- Fragenpool Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-pool">
      <div class="ilias-filler-hint" data-i18n-html="hint_pool_html">
        📝 Erstelle mehrere Fragen auf einmal und lade sie als QTI-ZIP für den ILIAS-Import herunter.
      </div>

      <div style="margin-bottom:10px;">
        <label class="ilias-filler-label" style="margin-bottom:4px;" data-i18n="label_modus">Modus:</label>
        <div style="display:flex;gap:6px;">
          <label style="flex:1;display:flex;align-items:center;gap:5px;font-size:11px;cursor:pointer;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#2a2a2a;">
            <input type="radio" name="pool-modus" value="ki" checked style="cursor:pointer;">
            <span data-i18n="pool_modus_ki">✨ KI generiert</span>
          </label>
          <label style="flex:1;display:flex;align-items:center;gap:5px;font-size:11px;cursor:pointer;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#2a2a2a;">
            <input type="radio" name="pool-modus" value="datei" style="cursor:pointer;">
            <span data-i18n="pool_modus_datei">📄 Aus Word/Text (1:1)</span>
          </label>
        </div>
      </div>

      <div id="pool-ki-bereich">
        <label class="ilias-filler-label" for="pool-thema" data-i18n="label_pool_thema">Thema / Prompt:</label>
        <textarea id="pool-thema" class="ilias-filler-textarea" style="min-height:60px;"
          placeholder="z.B. Grundlagen der Neurobiologie — Aktionspotential und Synapsenübertragung. Schwierigkeitsgrad: mittel. Zielgruppe: Bachelorstudierende."
          data-i18n-placeholder="placeholder_pool_thema"></textarea>

        <div style="display:flex;gap:6px;margin-top:6px;align-items:flex-end;">
          <div style="flex:1;">
            <label class="ilias-filler-label" for="pool-anzahl"><span data-i18n="label_pool_anzahl">Anzahl</span> <span style="color:#777;font-weight:400;" data-i18n="pool_anzahl_max">(max. 10)</span></label>
            <input type="number" id="pool-anzahl" value="5" min="1" max="10"
              style="width:100%;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:12px;box-sizing:border-box;">
          </div>
        </div>
        <span style="font-size:10px;color:#666;display:block;margin-top:2px;" data-i18n="pool_empfehlung">💡 Empfehlung: max. 10 Fragen pro Anfrage für beste Qualität.</span>

        <label class="ilias-filler-label" style="margin-top:8px;" data-i18n="label_pool_fragetypen">Fragetypen:</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <label style="display:flex;align-items:center;gap:4px;font-size:11px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-sc" checked style="cursor:pointer;"> Single Choice
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:11px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-mc" style="cursor:pointer;"> Multiple Choice
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:11px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-luecke" style="cursor:pointer;"> <span data-i18n="pool_luecke">Lückentext</span>
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:11px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-freitext" style="cursor:pointer;"> <span data-i18n="pool_freitext">Freitext</span>
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:11px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-zuordnung" style="cursor:pointer;"> <span data-i18n="pool_zuordnung">Zuordnung</span>
          </label>
        </div>

        <label id="pool-kontext-row" style="display:none;align-items:center;gap:8px;margin-top:8px;cursor:pointer;font-size:11px;color:#aad;">
          <input type="checkbox" id="pool-kontext" style="width:13px;height:13px;cursor:pointer;">
          <span id="pool-kontext-label" data-i18n="label_kontext">📚 Kurskontext nutzen</span>
        </label>
      </div>

      <div id="pool-datei-bereich" style="display:none;">
        <div class="ilias-filler-hint" style="margin-bottom:8px;" data-i18n-html="hint_pool_datei_html">
          📄 Lade eine Word- oder Textdatei mit bereits formulierten Fragen hoch. Das Plugin überträgt sie ins GIFT-Format und erstellt die QTI-Datei.
        </div>
        <label class="ilias-filler-label" for="pool-datei-input" data-i18n="label_pool_datei">Datei (.docx, .txt oder .pdf):</label>
        <input type="file" id="pool-datei-input" accept=".docx,.txt,.md,.pdf"
          style="width:100%;font-size:11px;color:#ccc;margin-bottom:6px;">
        <div style="margin-top:6px;font-size:10px;color:#6ee7a0;background:#1a2a1a;border-left:2px solid #6ee7a0;padding:5px 8px;border-radius:3px;margin-bottom:8px;" data-i18n-html="pool_datei_nolimit_html">
          💡 Kein Fragenlimit — alle Fragen aus der Datei werden übersetzt (auch 90+).
        </div>
        <label class="ilias-filler-label" for="pool-datei-prompt">
          <span data-i18n="label_pool_datei_prompt">Interpretationshinweise für die KI</span> <span style="font-weight:400;color:#777;" data-i18n="label_optional">(optional)</span>
        </label>
        <textarea id="pool-datei-prompt" class="ilias-filler-textarea" style="min-height:55px;"
          placeholder="z.B. &quot;Ergänze bei Wahr/Falsch-Fragen automatisch das Gegenteil.&quot; oder &quot;Behandle die Fragen als Lückentext.&quot; oder &quot;Behandle offene Fragen als Freitextfragen.&quot;"
          data-i18n-placeholder="placeholder_pool_datei_prompt"></textarea>
      </div>

      <button id="pool-btn-generieren" class="ilias-filler-btn ilias-filler-btn-primary" style="margin-top:10px;" data-i18n="btn_pool_generieren">
        ✨ Fragen generieren & QTI erstellen
      </button>

      <div id="pool-ergebnis" style="display:none;margin-top:10px;">
        <div id="pool-zusammenfassung" style="font-size:11px;color:#90c890;background:#1a2a1a;border-left:3px solid #6ee7a0;padding:8px 10px;border-radius:4px;margin-bottom:8px;line-height:1.6;"></div>
        <button id="pool-btn-download" class="ilias-filler-btn ilias-filler-btn-primary" style="width:100%;" data-i18n="btn_pool_download">
          ⬇️ QTI-ZIP herunterladen
        </button>
      </div>
    </div>

    <!-- Prüfungs-Setup Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-pruefung">
      <div class="ilias-filler-hint" data-i18n-html="hint_pruefung_html">
        🎓 Setzt automatisch alle Standard-Einstellungen für eine summative E-Klausur.
      </div>

      <label class="ilias-filler-label" data-i18n="label_startzeit">Startzeit (Zugang Anfang):</label>
      <div style="display:flex;gap:6px;margin-bottom:8px;">
        <input type="text" id="ilias-pruefung-datum" placeholder="TT.MM.JJJJ" data-i18n-placeholder="placeholder_datum"
          style="flex:1;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;box-sizing:border-box;">
        <input type="text" id="ilias-pruefung-uhrzeit" placeholder="HH:MM" data-i18n-placeholder="placeholder_uhrzeit"
          style="width:80px;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;box-sizing:border-box;">
        <button id="ilias-btn-startzeit" title="Startzeit in ILIAS eintragen" data-i18n="btn_startzeit"
          style="padding:0 10px;border:1px solid #555;border-radius:4px;background:#4a4a4a;color:#fff;font-size:13px;cursor:pointer;white-space:nowrap;">⏱ Setzen</button>
      </div>
      <div style="font-size:10px;color:#aaa;margin-bottom:10px;line-height:1.5;" data-i18n="pruefung_startzeit_hint">
        Frühestens 30 Min. nach Schlüsselübergabe. Endzeit bitte manuell eintragen (NTA beachten).
      </div>

      <label class="ilias-filler-label" for="ilias-pruefung-minuten" data-i18n="label_bearbeitungszeit">Bearbeitungszeit (Minuten):</label>
      <input type="number" id="ilias-pruefung-minuten" value="60" min="5" max="360"
        style="width:100%;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;box-sizing:border-box;margin-bottom:8px;">
      <button id="ilias-btn-pruefungssetup" class="ilias-filler-btn ilias-filler-btn-primary" data-i18n="btn_pruefungssetup">🎓 Prüfungseinstellungen setzen</button>
      <button id="ilias-btn-einleitungstext" class="ilias-filler-btn ilias-filler-btn-secondary" style="margin-top:6px;" data-i18n="btn_einleitungstext">📝 Einleitungstext einfügen</button>
      <div style="font-size:10px;color:#aaa;margin-top:8px;line-height:1.5;" data-i18n="pruefung_pflicht">
        ⚠️ Pflicht danach: Startzeit + Testpasswort prüfen → Speichern.
      </div>
      <div id="ilias-pruefung-result" style="display:none;margin-top:8px;">
        <div id="ilias-pruefung-result-text" style="font-size:11px;color:#ccc;background:#2a2a2a;border:1px solid #555;border-radius:4px;padding:8px;max-height:300px;overflow-y:auto;white-space:pre-wrap;line-height:1.5;"></div>
        <button id="ilias-btn-zurueck" class="ilias-filler-btn ilias-filler-btn-secondary" style="margin-top:6px;" data-i18n="btn_zurueck">↩ Ergebnis schließen</button>
      </div>
    </div>

    <!-- Audit Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-audit">
      <div class="ilias-filler-hint" data-i18n-html="hint_audit_html">
        📋 Liest den aktuellen Einstellungsstand aus ILIAS aus und erstellt die QS-Dokumentation.
      </div>
      <div style="display:flex;gap:6px;">
        <button id="ilias-btn-audit" class="ilias-filler-btn ilias-filler-btn-primary" style="flex:1;" data-i18n="btn_audit">📋 Auslesen</button>
        <button id="ilias-btn-copy-tabelle" class="ilias-filler-btn ilias-filler-btn-secondary" style="flex:1;display:none;" data-i18n="btn_copy_tabelle">📄 Kopieren</button>
      </div>

      <div id="ilias-audit-result" style="display:none;margin-top:10px;">
        <table id="ilias-audit-table" style="width:100%;border-collapse:collapse;font-size:11px;color:#ccc;">
          <thead>
            <tr style="color:#aaa;text-transform:uppercase;font-size:10px;letter-spacing:0.04em;border-bottom:1px solid #555;">
              <th style="text-align:left;padding:4px 6px;width:45%;" data-i18n="audit_th_einstellung">Einstellung</th>
              <th style="text-align:left;padding:4px 6px;width:35%;" data-i18n="audit_th_wert">Wert</th>
              <th style="text-align:center;padding:4px 6px;width:20%;" data-i18n="audit_th_status">Status</th>
            </tr>
          </thead>
          <tbody id="ilias-audit-tbody"></tbody>
        </table>

        <div id="ilias-audit-offen" style="display:none;margin-top:10px;">
          <div style="font-size:10px;color:#aaa;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;" data-i18n="audit_offen_label">⚠️ Offene Punkte</div>
          <div id="ilias-audit-offen-text" style="font-size:11px;color:#e08080;background:#2a2020;border:1px solid #664444;border-radius:4px;padding:8px;white-space:pre-wrap;line-height:1.6;"></div>
        </div>

        ${['kurs', 'buchungspool'].includes(objectType) ? `
        <div id="ilias-audit-dialog" style="margin-top:12px;border-top:1px solid #444;padding-top:10px;">
          <div style="font-size:10px;color:#aaa;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;" data-i18n="audit_dialog_label">💬 Einstellungen per KI ändern</div>
          <textarea id="ilias-dialog-prompt" style="width:100%;min-height:60px;padding:8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:12px;font-family:inherit;resize:vertical;box-sizing:border-box;"
            placeholder="z.B. &quot;Setze den Kurs online und begrenzte Mitgliederzahl auf 25&quot;"
            data-i18n-placeholder="placeholder_dialog"></textarea>
          <button id="ilias-btn-dialog" class="ilias-filler-btn ilias-filler-btn-primary" style="margin-top:6px;" data-i18n="btn_dialog">💬 Ausführen</button>
          <div id="ilias-dialog-result" style="display:none;margin-top:8px;font-size:11px;color:#ccc;background:#2a2a2a;border:1px solid #555;border-radius:4px;padding:8px;white-space:pre-wrap;line-height:1.6;"></div>
        </div>` : ''}

        <button id="ilias-btn-show-email" class="ilias-filler-btn ilias-filler-btn-secondary" style="margin-top:10px;${objectType === 'pruefungssetup' ? '' : 'display:none;'}" data-i18n="btn_show_email">✉️ E-Mail-Abschnitt anzeigen</button>
        <div id="ilias-audit-email-wrap" style="display:none;margin-top:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <div style="font-size:10px;color:#aaa;text-transform:uppercase;letter-spacing:0.04em;" data-i18n="audit_email_label">E-Mail-Abschnitt (Manageapp)</div>
            <button id="ilias-btn-copy-email" style="background:none;border:none;color:#aaa;font-size:11px;cursor:pointer;padding:0;" data-i18n="btn_copy_email">📋 kopieren</button>
          </div>
          <div id="ilias-audit-email" style="font-size:11px;color:#ccc;background:#2a2a2a;border:1px solid #555;border-radius:4px;padding:8px;max-height:220px;overflow-y:auto;white-space:pre-wrap;line-height:1.6;font-family:monospace;"></div>
        </div>
      </div>
    </div>

    <!-- Datei Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-datei">
      <div class="ilias-filler-hint" data-i18n-html="hint_datei_html">
        📄 Dateien (.txt, .md, .html, .docx, .pdf) in den aktiven ILIAS-Editor einfügen.
      </div>
      <input type="file" id="ilias-file-upload" accept=".txt,.md,.html,.htm,.docx,.pdf"
        style="position:absolute;left:-9999px;opacity:0;width:1px;height:1px;">
      <div id="ilias-file-drop-zone" style="
        border: 2px dashed #555;
        border-radius: 6px;
        padding: 20px 12px;
        text-align: center;
        cursor: pointer;
        color: #aaa;
        font-size: 12px;
        margin-bottom: 8px;
        transition: border-color 0.2s, color 0.2s;
      ">
        <div style="font-size:24px;margin-bottom:6px;">📂</div>
        <div data-i18n="datei_click">Klicken zum Auswählen</div>
        <div style="font-size:10px;margin-top:4px;color:#666;">.txt · .md · .html · .docx</div>
      </div>
      <div id="ilias-file-name" style="font-size:11px;color:#aaa;margin-bottom:8px;text-align:center;min-height:16px;"></div>
      <button id="ilias-btn-insert-file" class="ilias-filler-btn ilias-filler-btn-secondary" disabled
        style="opacity:0.5;" data-i18n="btn_insert_file">📄 Datei einfügen</button>
    </div>

  </div>

  <div id="ilias-filler-status" class="ilias-filler-status info">
    Bereit. Objekttyp: ${typeLabel}
  </div>
</div>`;
  }

  // ---- Panel CSS ----
  function getPanelCSS() {
    return `
/* ILIAS Content Filler Panel — Warm Dark Mode */

#ilias-filler-toggle {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 99998;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  background: #4a4a4a;
  color: #ffffff;
  font-size: 20px;
  cursor: pointer;
  box-shadow: 0 3px 12px rgba(0,0,0,0.4);
  transition: background 0.2s;
}
#ilias-filler-toggle:hover { background: #5a5a5a; }

#ilias-filler-panel {
  position: fixed;
  top: 80px;
  right: 16px;
  z-index: 99999;
  width: 340px;
  min-width: 280px;
  max-width: 600px;
  min-height: 200px;
  max-height: 90vh;
  background: #3a3a3a;
  border: 1px solid #555;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0,0,0,0.5);
  display: none;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
  font-size: 13px;
  color: #ffffff;
  overflow: hidden;
  resize: both;
  user-select: none;
}

#ilias-filler-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: #2e2e2e;
  border-bottom: 1px solid #555;
  border-radius: 7px 7px 0 0;
  flex-shrink: 0;
  cursor: grab;
}
#ilias-filler-header:active { cursor: grabbing; }
.ilias-filler-title { font-weight: 600; font-size: 13px; color: #ffffff; }
#ilias-filler-close {
  background: none;
  border: none;
  color: #aaa;
  cursor: pointer;
  font-size: 16px;
  padding: 0;
  line-height: 1;
  transition: color 0.15s;
}
#ilias-filler-close:hover { color: #ffffff; }

#ilias-filler-tabs {
  display: flex;
  border-bottom: 1px solid #555;
  background: #2e2e2e;
  flex-shrink: 0;
}
.ilias-filler-tab {
  flex: 1;
  padding: 8px 4px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 12px;
  color: #aaa;
  border-bottom: 2px solid transparent;
  transition: all 0.15s;
}
.ilias-filler-tab:hover { background: #3a3a3a; color: #fff; }
.ilias-filler-tab.active {
  color: #ffffff;
  border-bottom-color: #aaaaaa;
  font-weight: 600;
  background: #3a3a3a;
}

#ilias-filler-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px;
  scrollbar-width: thin;
  scrollbar-color: #555 #3a3a3a;
}
#ilias-filler-body::-webkit-scrollbar { width: 4px; }
#ilias-filler-body::-webkit-scrollbar-track { background: #3a3a3a; }
#ilias-filler-body::-webkit-scrollbar-thumb { background: #666; border-radius: 2px; }

.ilias-filler-tab-panel { display: none; }
.ilias-filler-tab-panel.active { display: block; }

.ilias-filler-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #bbb;
  margin-bottom: 4px;
  margin-top: 8px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.ilias-filler-label:first-child { margin-top: 0; }

.ilias-filler-badge {
  display: inline-block;
  background: #555;
  color: #fff;
  padding: 4px 10px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  margin-left: 4px;
  text-transform: none;
  letter-spacing: 0;
}

.ilias-filler-textarea {
  width: 100%;
  min-height: 100px;
  max-height: 200px;
  padding: 8px;
  border: 1px solid #555;
  border-radius: 4px;
  font-size: 12px;
  font-family: inherit;
  resize: vertical;
  box-sizing: border-box;
  color: #ffffff;
  background: #2e2e2e;
  margin-bottom: 8px;
  transition: border-color 0.15s;
}
.ilias-filler-textarea:focus {
  outline: none;
  border-color: #aaa;
  background: #272727;
}
.ilias-filler-textarea::placeholder { color: #777; }

.ilias-filler-file-input {
  display: block;
  width: 100%;
  margin-bottom: 8px;
  font-size: 12px;
  color: #ccc;
}

.ilias-filler-btn {
  display: block;
  width: 100%;
  padding: 9px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: background 0.15s;
  margin-top: 4px;
}
.ilias-filler-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.ilias-filler-btn-primary {
  background: #5a5a5a;
  color: #ffffff;
}
.ilias-filler-btn-primary:hover:not(:disabled) { background: #6a6a6a; }
.ilias-filler-btn-secondary {
  background: #4a4a4a;
  color: #dddddd;
}
.ilias-filler-btn-secondary:hover:not(:disabled) { background: #5a5a5a; }

#ilias-filler-status {
  padding: 8px 14px;
  font-size: 12px;
  border-top: 1px solid #555;
  min-height: 32px;
  flex-shrink: 0;
  line-height: 1.6;
  white-space: pre-line;
  word-break: break-word;
  color: #ccc;
  background: #2e2e2e;
}
.ilias-filler-status.success { color: #90c890; background: #2a332a; }
.ilias-filler-status.error   { color: #e08080; background: #332a2a; }
.ilias-filler-status.info    { color: #ccc;    background: #2e2e2e; }

.ilias-filler-hint {
  background: #333;
  border-left: 3px solid #888;
  border-radius: 3px;
  padding: 7px 10px;
  font-size: 12px;
  color: #bbb;
  margin-bottom: 8px;
  line-height: 1.6;
}
`;
  }

})();
