// content/injector.js
// Injiziert das schwebende Panel in ILIAS-Seiten

(async () => {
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
  FillerIcons.beobachte(document.getElementById('ilias-filler-panel')); // Emoji → Icons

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
        textarea.value = `<h2>Prüfungsbedingungen</h2>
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
      ILIASFillerPanel.setStatus('📝 Prüfungsbedingungstext bereit! Bitte: 1. Textblock anklicken → 2. "Einfügen" klicken → 3. Speichern');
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
  toggleBtn.innerHTML = FillerIcons.svg('stift');
  toggleBtn.title = 'ILIAS Content Filler';
  document.body.appendChild(toggleBtn);

  // Panel-Referenz global setzen (für Filler-Module)
  window.ILIASFillerPanel = {
    setStatus(msg) {
      const el = document.getElementById('ilias-filler-status');
      if (el) {
        el.textContent = msg;
        el.className = 'ilias-filler-status ' +
          (msg.startsWith('✅') ? 'success' : msg.startsWith('❌') ? 'error' : msg.startsWith('⚠') ? 'warn' : 'info');
      }
    }
  };

  // ── State-Persistenz via sessionStorage ──────────────────────────────────
  // Speichert: Panel sichtbar, aktiver Tab, KI-Prompt, Manuell-Inhalt
  const STATE_KEY = 'ilias-filler-state';
  const LM_CTX_KEY = 'ilias-filler-lm-ctx'; // Separater Key — nur durch Nutzereingabe geschrieben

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
    const udlObjectTypes = ['kursseite', 'lernmodul', 'aufgabe', 'einleitung'];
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

      if (!thema) {
        ILIASFillerPanel.setStatus('⚠️ Bitte ein Thema eingeben.');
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
        btn.textContent = '⏳ Generiere Inhalt…';
        ILIASFillerPanel.setStatus('⏳ Generiere Seiteninhalt…');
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
          ILIASFillerPanel.setStatus(
            '✅ Seiteninhalt eingefügt!\n\n' +
            '📝 Nächster Schritt:\n' +
            '1. Im Seiteneditor Plus → Frage anklicken\n' +
            '2. Fragetyp wählen → Neue Frage\n' +
            '3. Plugin erkennt Kontext → „✨ Generieren" klicken'
          );
        } catch(err) {
          ILIASFillerPanel.setStatus('❌ Fehler: ' + err.message);
        } finally {
          btn.disabled = false;
          btn.textContent = '✨ Generieren';
        }
        return;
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
        btn.textContent = '⏳ Generiere Frage…';
        ILIASFillerPanel.setStatus('⏳ Generiere Selbstüberprüfungsfrage…');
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
          ILIASFillerPanel.setStatus('✅ Frage eingefügt! Bitte speichern.');
        } catch(e) {
          ILIASFillerPanel.setStatus('❌ ' + e.message);
        } finally {
          btn.disabled = false;
          btn.textContent = '✨ Generieren';
        }
        return;
      }
    }

    if (!prompt) {
      ILIASFillerPanel.setStatus('⚠️ Bitte einen Prompt eingeben.');
      return;
    }

    const btn = document.getElementById('ilias-btn-generate');
    btn.disabled = true;
    btn.textContent = '⏳ Generiere…';
    ILIASFillerPanel.setStatus('⏳ Generiere Inhalt…');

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
          provider: settings.provider || 'kiconnect',
          customModel: settings.customModel || '',
          useKontext,
          useUDL
        }
      });

      if (!response.success) throw new Error(response.error);

      await insertContent(response.data, objectType);

    } catch (err) {
      ILIASFillerPanel.setStatus('❌ Fehler: ' + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ Generieren';
    }
  });

  // Event: Manuell einfügen
  document.getElementById('ilias-btn-insert-manual').addEventListener('click', async () => {
    const content = document.getElementById('ilias-manual-content').value.trim();
    if (!content) {
      ILIASFillerPanel.setStatus('⚠️ Bitte Inhalt eingeben.');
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
           firstLine.startsWith('❌') ? 'error' :
           firstLine.startsWith('⚠') ? 'warn' : 'info');
      }
    }
  };

  if (pruefungsBtn) {
    pruefungsBtn.addEventListener('click', async () => {
      const minuten  = document.getElementById('ilias-pruefung-minuten').value || '60';
      pruefungsBtn.disabled = true;
      pruefungsBtn.textContent = '⏳ Setze Einstellungen…';
      if (statusEl) { statusEl.textContent = '⏳ Setze Prüfungseinstellungen…'; statusEl.className = 'ilias-filler-status info'; }
      // Temporär eigene setStatus verwenden
      const origSetStatus = window.ILIASFillerPanel.setStatus;
      window.ILIASFillerPanel.setStatus = window.ILIASFillerPruefungStatus.setStatus;
      await PruefungsSetupFiller.setupSummativePruefung({ minuten });
      window.ILIASFillerPanel.setStatus = origSetStatus;
      pruefungsBtn.disabled = false;
      pruefungsBtn.textContent = '🎓 Erneut ausführen';
    });
  }

  // Zurück: Ergebnis ausblenden
  if (zurueckBtn) {
    zurueckBtn.addEventListener('click', () => {
      if (resultDiv) resultDiv.style.display = 'none';
      if (resultText) resultText.textContent = '';
      if (pruefungsBtn) pruefungsBtn.textContent = '🎓 Prüfungseinstellungen setzen';
      if (statusEl) { statusEl.textContent = 'Bereit.'; statusEl.className = 'ilias-filler-status info'; }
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
      const statusColor = row.ok === true  ? '#4fd1b5' : row.ok === false ? '#ff8f7a' : '#f4e66a';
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
        ILIASFillerPanel.setStatus('❌ Audit-Modul nicht geladen.');
        auditBtn.disabled = false;
        auditBtn.textContent = '📋 Auslesen';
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
        ? '⚠️ ' + result.doku.offenePunkte.length + ' offene Punkt(e) gefunden.'
        : '✅ Alle Einstellungen in Ordnung.';
      ILIASFillerPanel.setStatus(hinweis);

      auditBtn.disabled = false;
      auditBtn.textContent = '🔄 Erneut auslesen';
    });
  }

  if (showEmailBtn) {
    showEmailBtn.addEventListener('click', () => {
      const isVisible = auditEmailWrap && auditEmailWrap.style.display !== 'none';
      if (auditEmailWrap) auditEmailWrap.style.display = isVisible ? 'none' : 'block';
      showEmailBtn.textContent = isVisible
        ? '✉️ E-Mail-Abschnitt anzeigen'
        : '✉️ E-Mail-Abschnitt ausblenden';
    });
  }

  if (copyTabelleBtn) {
    copyTabelleBtn.addEventListener('click', async () => {
      if (!_lastAuditResult) return;
      try {
        await navigator.clipboard.writeText(_lastAuditResult.doku.volltext);
        copyTabelleBtn.textContent = '✅ Kopiert!';
        setTimeout(() => { copyTabelleBtn.textContent = '📄 Kopieren'; }, 2000);
      } catch(e) {
        ILIASFillerPanel.setStatus('⚠️ Kopieren fehlgeschlagen — bitte manuell markieren.');
      }
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      if (!_lastAuditResult) return;
      try {
        await navigator.clipboard.writeText(_lastAuditResult.email);
        copyEmailBtn.textContent = '✅ kopiert!';
        setTimeout(() => { copyEmailBtn.textContent = '📋 kopieren'; }, 2000);
      } catch(e) {
        ILIASFillerPanel.setStatus('⚠️ Kopieren fehlgeschlagen.');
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
        ILIASFillerPanel.setStatus('⚠️ Bitte Datum und Uhrzeit eingeben.');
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
        ILIASFillerPanel.setStatus('✅ Startzeit eingetragen: ' + datum + ' ' + uhrzeit + '\nBitte Speichern klicken.');
      } else {
        ILIASFillerPanel.setStatus('⚠️ Startzeit-Feld nicht gefunden — bitte manuell eintragen.');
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
      if (!prompt) { ILIASFillerPanel.setStatus('⚠️ Bitte eine Anweisung eingeben.'); return; }
      if (!_lastAuditResult) { ILIASFillerPanel.setStatus('⚠️ Bitte zuerst Einstellungen auslesen.'); return; }

      const settings = await ILIASFillerStorage.getMultiple(['apiKey', 'provider', 'customModel']);
      if (!settings.apiKey) { ILIASFillerPanel.setStatus('⚠️ Kein API Key — bitte im Popup eintragen.'); return; }

      dialogBtn.disabled = true;
      dialogBtn.textContent = '⏳ KI interpretiert…';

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
        let msg = '✅ ' + erledigt.length + ' Einstellung(en) geändert:\n' + erledigt.join('\n');
        if (fehlgeschlagen.length > 0) msg += '\n\n⚠️ Nicht gefunden: ' + fehlgeschlagen.join(', ');
        msg += '\n\n💾 Bitte Speichern klicken!';

        if (dialogResult) { dialogResult.textContent = msg; dialogResult.style.display = 'block'; }
        ILIASFillerPanel.setStatus('✅ KI-Dialog ausgeführt.');

      } catch(err) {
        if (dialogResult) { dialogResult.textContent = '❌ ' + err.message; dialogResult.style.display = 'block'; }
        ILIASFillerPanel.setStatus('❌ ' + err.message);
      }

      dialogBtn.disabled = false;
      dialogBtn.textContent = '💬 Ausführen';
    });
  }

  const einleitungBtn = document.getElementById('ilias-btn-einleitungstext');
  if (einleitungBtn) {
    einleitungBtn.addEventListener('click', async () => {
      einleitungBtn.disabled = true;
      einleitungBtn.textContent = '⏳ Füge Text ein…';
      await PruefungsSetupFiller.insertEinleitungstext();
      einleitungBtn.disabled = false;
      einleitungBtn.textContent = '📝 Einleitungstext einfügen';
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
      ILIASFillerPanel.setStatus('⚠️ Bitte eine Datei auswählen.');
      return;
    }

    // .docx: mammoth.js verwenden
    if (file.name.endsWith('.docx')) {
      ILIASFillerPanel.setStatus('⏳ Lade Word-Datei…');
      try {
        const mammoth = await loadMammoth();
        if (!mammoth) {
          ILIASFillerPanel.setStatus('❌ mammoth.js konnte nicht geladen werden. Internetverbindung prüfen.');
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

        ILIASFillerPanel.setStatus('⏳ Füge Word-Inhalt ein…');
        await insertContent(cleanHtml, objectType);

        // Zusammenfassung
        if (imageCount > 0) {
          ILIASFillerPanel.setStatus(
            '✅ Text eingefügt! Bitte Speichern klicken.\n\n' +
            '🖼️ ' + imageCount + ' Bild(er) wurden nicht übernommen — ILIAS filtert Base64-Bilder beim Speichern.\n' +
            'Bitte die Bilder manuell über Einfügen → Bild → Mediathek einbinden.'
          );
        } else {
          ILIASFillerPanel.setStatus('✅ Word-Datei eingefügt! Bitte Speichern klicken.');
        }
      } catch (err) {
        ILIASFillerPanel.setStatus('❌ Word-Fehler: ' + err.message);
      }
      return;
    }

    // Alle anderen Formate: normaler Textread
    ILIASFillerPanel.setStatus('⏳ Lese Datei…');
    try {
      let fileContent, htmlContent;
      if (file.name.endsWith('.pdf')) {
        ILIASFillerPanel.setStatus('⏳ Extrahiere PDF-Text…');
        fileContent = await extrahierePdfText(file);
        htmlContent = fileToHTML(fileContent, file.name);
      } else {
        fileContent = await readFile(file);
        htmlContent = fileToHTML(fileContent, file.name);
      }
      await insertContent(htmlContent, objectType);
      ILIASFillerPanel.setStatus('✅ Datei eingefügt! Bitte Speichern klicken.');
    } catch (err) {
      ILIASFillerPanel.setStatus('❌ Datei-Fehler: ' + err.message);
    }
  });

  // Frageneditor im Lernmodul-Kontext → Test-Modus
  if (objectType === 'lernmodul') {
    const FRAGE_SEL = 'input[name*="choice[answer]"], input[name*="answer_text"], #question_text, .tox-edit-area__iframe';

    function wechsleZuTestModus() {
      objectType = 'test';

      // Hint anpassen
      const hint = document.getElementById('ilias-filler-hint-ki');
      if (hint) hint.innerHTML = '💡 <strong>Fragen-Modus:</strong> Prompt eingeben → Frage wird automatisch eingetragen.';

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

      ILIASFillerPanel.setStatus('📝 Frageneditor erkannt — Prompt anpassen und „✨ Generieren" klicken.');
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

  // Beschriftung des Hauptknopfs passend zu Modus und Datei
  function poolKnopfText() {
    const kiModus = document.querySelector('input[name="pool-modus"]:checked')?.value !== 'datei';
    const name = document.getElementById('pool-datei-input')?.files?.[0]?.name || '';
    if (kiModus) return '✨ Fragen generieren & QTI erstellen';
    if (!name || /\.(xlsx|csv)$/i.test(name)) return '✨ QTI erstellen';
    return '✨ Tabelle zum Prüfen erstellen (empfohlen)';
  }

  // Modus und Datei bestimmen, was sichtbar ist: nur die Hinweise, die zur Datei passen;
  // bei Word/PDF/Text zusätzlich der kleine Knopf für den bisherigen direkten Weg zur QTI-Datei
  function poolAnsichtAktualisieren() {
    const kiModus = document.querySelector('input[name="pool-modus"]:checked')?.value === 'ki';
    const name = document.getElementById('pool-datei-input')?.files?.[0]?.name || '';
    const istTabelle = /\.(xlsx|csv)$/i.test(name);
    document.getElementById('pool-ki-bereich').style.display = kiModus ? 'block' : 'none';
    document.getElementById('pool-datei-bereich').style.display = kiModus ? 'none' : 'block';
    document.getElementById('pool-datei-tabelle').style.display = name && istTabelle ? 'block' : 'none';
    document.getElementById('pool-datei-ki').style.display = name && !istTabelle ? 'block' : 'none';
    document.getElementById('pool-datei-pdf-hinweis').style.display = /\.pdf$/i.test(name) ? 'inline' : 'none';
    document.getElementById('pool-btn-direkt-qti').style.display = !kiModus && name && !istTabelle ? 'block' : 'none';
    const btn = document.getElementById('pool-btn-generieren');
    if (btn && !btn.disabled) btn.textContent = poolKnopfText();
  }
  document.querySelectorAll('input[name="pool-modus"]').forEach(radio => radio.addEventListener('change', poolAnsichtAktualisieren));
  document.getElementById('pool-datei-input')?.addEventListener('change', () => {
    poolAnsichtAktualisieren();
    document.getElementById('pool-ergebnis').style.display = 'none';
    document.getElementById('pool-tabelle-weiter').style.display = 'none';
    const name = document.getElementById('pool-datei-input')?.files?.[0]?.name || '';
    if (/\.(xlsx|csv)$/i.test(name)) {
      ILIASFillerPanel.setStatus('📊 Tabelle gewählt – jetzt „QTI erstellen“ klicken.');
      document.getElementById('pool-btn-generieren')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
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

  // Fragenpool generieren — Hauptknopf; im Datei-Modus mit Word/PDF/Text erstellt er die
  // Fragentabelle (.xlsx), der kleine Knopf darunter den bisherigen direkten Weg zur QTI-Datei
  document.getElementById('pool-btn-generieren')?.addEventListener('click', () => poolGenerieren(false));
  document.getElementById('pool-btn-direkt-qti')?.addEventListener('click', () => poolGenerieren(true));

  async function poolGenerieren(direktQti) {
    const modus = document.querySelector('input[name="pool-modus"]:checked')?.value || 'ki';
    const btn = document.getElementById('pool-btn-generieren');
    const btnDirekt = document.getElementById('pool-btn-direkt-qti');
    const btnDownload = document.getElementById('pool-btn-download');
    const ergebnisDiv = document.getElementById('pool-ergebnis');
    const zusammenfassung = document.getElementById('pool-zusammenfassung');
    ergebnisDiv.style.display = 'none';
    document.getElementById('pool-tabelle-weiter').style.display = 'none';
    btn.disabled = true;
    if (btnDirekt) btnDirekt.disabled = true;
    btn.textContent = '⏳ Generiere Fragen…';
    ILIASFillerPanel.setStatus('⏳ Fragenpool wird generiert…');

    try {
      let giftText = '';
      let erwarteteFragen = null; // Anzahl erkannter Fragen in der Datei (nur Datei-Modus)
      let tabellenFragen = null;  // Excel/CSV: direkt umgesetzte Fragen (ohne KI)
      let tabellenWarnungen = [];
      let tabellenPunkteGesetzt = []; // Zeilen ohne Punkte → 1 Punkt gesetzt
      const settings = await ILIASFillerStorage.getMultiple(['apiKey', 'language', 'provider', 'customModel']);
      const tabellenDatei = modus !== 'ki' && /\.(xlsx|csv)$/i.test(document.getElementById('pool-datei-input')?.files?.[0]?.name || '')
        ? document.getElementById('pool-datei-input').files[0] : null;

      if (tabellenDatei) {
        // Datei-Modus mit Fragenraster (Excel/CSV): jede Zeile wird direkt zur Frage — keine KI
        ILIASFillerPanel.setStatus('⏳ Lese Tabelle…');
        const zeilen = /\.xlsx$/i.test(tabellenDatei.name)
          ? await FragenTabelle.leseXlsx(await tabellenDatei.arrayBuffer(), JSZip)
          : FragenTabelle.leseCsv(await tabellenDatei.text());
        const ergebnis = FragenTabelle.zeilenZuFragen(zeilen);
        if (ergebnis.fehler) throw new Error(ergebnis.fehler);
        tabellenFragen = ergebnis.fragen;
        tabellenWarnungen = ergebnis.warnungen;
        tabellenPunkteGesetzt = ergebnis.punkteGesetzt || [];
        if (!tabellenFragen.length) {
          throw new Error('Keine Frage übernommen.' + (tabellenWarnungen.length ? ' ' + tabellenWarnungen.join(' · ') : ''));
        }

      } else if (modus === 'ki') {
        // KI-Modus
        const thema   = document.getElementById('pool-thema')?.value.trim() || '';
        const anzahl  = parseInt(document.getElementById('pool-anzahl')?.value ?? '', 10); // leeres Feld → NaN → Hinweis
        const mitSC   = document.getElementById('pool-typ-sc')?.checked;
        const mitMC   = document.getElementById('pool-typ-mc')?.checked;
        const mitLuecke = document.getElementById('pool-typ-luecke')?.checked;
        const mitFreitext = document.getElementById('pool-typ-freitext')?.checked;
        const mitZuordnung = document.getElementById('pool-typ-zuordnung')?.checked;
        const useKontext = document.getElementById('pool-kontext')?.checked || false;

        if (!thema) { ILIASFillerPanel.setStatus('⚠️ Bitte ein Thema eingeben.'); btn.disabled = false; btn.textContent = poolKnopfText(); return; }
        if (!mitSC && !mitMC && !mitLuecke && !mitFreitext && !mitZuordnung) { ILIASFillerPanel.setStatus('⚠️ Bitte mindestens einen Fragetyp auswählen.'); btn.disabled = false; btn.textContent = poolKnopfText(); return; }
        if (anzahl > 10) { ILIASFillerPanel.setStatus('⚠️ Bitte maximal 10 Fragen pro Durchgang.'); btn.disabled = false; btn.textContent = poolKnopfText(); return; }
        if (!(anzahl >= 1)) { ILIASFillerPanel.setStatus('⚠️ Bitte eine Anzahl zwischen 1 und 10 eingeben.'); btn.disabled = false; btn.textContent = poolKnopfText(); return; }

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
        if (!fileInput?.files?.length) { ILIASFillerPanel.setStatus('⚠️ Bitte eine Datei auswählen.'); btn.disabled = false; btn.textContent = poolKnopfText(); return; }
        const file = fileInput.files[0];
        let rohText = '';
        ILIASFillerPanel.setStatus('⏳ Lese Datei…');
        if (file.name.endsWith('.docx')) {
          // Als HTML einlesen statt extractRawText: erhält weiche Zeilenumbrüche
          // (Umschalt+Enter) und automatische Nummerierung von Word-Listen
          const ab = await file.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer: ab });
          rohText = TextExtraktion.docxHtmlZuText(result.value);
        } else if (file.name.endsWith('.pdf')) {
          rohText = await extrahierePdfText(file);
        } else {
          rohText = await file.text();
        }
        const dateiPromptHinweis = document.getElementById('pool-datei-prompt')?.value.trim() || '';

        // Standardweg: KI überträgt das Dokument in die Fragentabelle (.xlsx) zum Prüfen in Excel
        if (!direktQti) {
          const erg = await kiZuFragentabelle(rohText, dateiPromptHinweis, settings, btn);
          const blob = new Blob([erg.xlsx], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          window._poolZipBlob = blob;
          window._poolZipName = file.name.replace(/\.[^.]+$/, '') + ' – Fragentabelle.xlsx';
          btnDownload.textContent = '⬇️ Tabelle (.xlsx) herunterladen';
          const mengenHinweis = erg.erwartet !== null && erg.erwartet !== erg.anzahl
            ? `<span style="color:#f4e66a;">⚠️ Im Dokument wurden ${erg.erwartet} Fragen erkannt, in der Tabelle sind ${erg.anzahl}. Bitte prüfen.</span><br>` : '';
          const unlesbar = erg.unlesbar
            ? `<span style="color:#f4e66a;">⚠️ ${erg.unlesbar} ${erg.unlesbar === 1 ? 'Teil' : 'Teile'} der KI-Antwort waren nicht lesbar und fehlen.</span><br>` : '';
          zusammenfassung.innerHTML = mengenHinweis + unlesbar +
            `✅ <strong>${erg.anzahl} Fragen</strong> in die Tabelle übertragen<br>` +
            (erg.markiert
              ? `<span style="color:#f4e66a;">⚠️ ${erg.markiert} ${erg.markiert === 1 ? 'Zeile' : 'Zeilen'} inhaltlich auffällig (gelb, Grund unter „Hinweis“)</span><br>`
              : '') +
            (erg.punkteFehlen
              ? `<span style="color:#f4e66a;">⚠️ In ${erg.punkteFehlen} ${erg.punkteFehlen === 1 ? 'Zeile' : 'Zeilen'} keine Punkte angegeben – 1 Punkt gesetzt (gelbe Zelle)</span><br>`
              : '') +
            `<span style="font-size:12px;color:#aaa;">Die KI kann sich irren – bitte auch unmarkierte Zeilen kontrollieren.</span>`;
          ergebnisDiv.style.display = 'block';
          ILIASFillerPanel.setStatus(`✅ Tabelle mit ${erg.anzahl} Fragen erstellt${erg.markiert ? `, ${erg.markiert} auffällig` : ''} — bitte in Excel prüfen.`);
          return;
        }

        const baueDateiPrompt = (fragenText) => `Übertrage die folgenden Fragen VOLLSTÄNDIG und VERLUSTFREI ins Moodle GIFT-Format (nur Formatumwandlung, keine Sprachübersetzung).

PFLICHT: Jede einzelne Frage im Dokument muss im Output erscheinen. Zähle die Fragen im Input und stelle sicher, dass die gleiche Anzahl im Output vorhanden ist. Überspringe keine Frage, auch wenn die Formatierung ungewöhnlich ist.

FRAGETYP: Standardmäßig Single-Choice (SC). Erkenne MC, Lückentext oder Wahr/Falsch nur wenn eindeutig angegeben.
WAHR/FALSCH: Steht bei einer Aussage als Lösung nur "richtig", "falsch", "wahr", "true" oder "false" (oft rechts neben der Aussage, nach dem Auslesen auch mitten in der Zeile), ist es eine Wahr/Falsch-Frage → ::Titel::Aussage {TRUE} bzw. {FALSE}. Das Lösungswort gehört NICHT in den Aussagetext.

FORMAT-ERKENNUNG (prüfe in dieser Reihenfolge):
1. Erste Antwortoption ist die richtige → markiere sie mit = (Gleichheitszeichen), alle anderen mit ~
2. Richtige Antwort ist mit * oder Sternchen markiert → markiere diese mit =, alle anderen mit ~
3. Unter den Antwortoptionen steht "Richtige Antwort: X", "Antwort: X", "Lösung: X", "Answer: X" oder "Correct answer: X" → markiere die genannte Option mit =, alle anderen mit ~ (die Lösungszeile selbst NICHT als Antwortoption übernehmen)
4. Vor einer Antwortoption steht ein einzelnes "x" (z. B. in einer Tabelle) → diese Option ist richtig (=), alle anderen ~
5. Antworten der Form "Begriff [passt zu] Definition" → Zuordnungsfrage als einzeiliger JSON-Block (siehe Systemanweisung), Paare wörtlich übernehmen

STRIKT: Fragetext, Titel und Antwortoptionen wörtlich und vollständig übernehmen. KEINE Antwortoptionen oder Distraktoren erfinden oder ergänzen, außer die zusätzlichen Hinweise unten verlangen es ausdrücklich.

SPRACHE: Fragen, Antworten und Titel in der Originalsprache des Dokuments lassen — NICHT übersetzen. Englische Fragen bleiben englisch.

GIFT-AUSGABE-REGELN:
- Jede Frage beginnt mit einer neuen Zeile ::Titel::
- VORRANG: Steht im Dokument zur Frage bereits ein Titel oder eine Kennung (z. B. eine eigene Zeile wie "ExamA_2A_Textbook_Q1" direkt vor dem Fragetext), diesen WÖRTLICH und unverändert als Titel übernehmen und NICHT in den Fragetext schreiben. Beispiel: Zeile "ExamA_2A_Textbook_Q1" → ::ExamA_2A_Textbook_Q1::
- Nur wenn kein Titel vorhanden ist: einen KURZEN UND PRÄGNANTEN Titel bilden — 2 bis 4 Wörter als Stichwort zum Thema der Frage (z. B. ::Gewaltenteilung::), NICHT der Anfang des Fragetexts, kein ganzer Satz, kein Doppelpunkt im Titel.
- STRIKT: Der Titel darf die richtige Antwort weder verraten noch andeuten — nur den Gegenstand neutral benennen, keine Aussage darüber treffen. Keine Wörter wie richtig, falsch, wahr, korrekt, nicht, kein, immer, nie, ≠ und keine Lösungsbegriffe im Titel. Beispiel für die Aussage „Das Odds Ratio ist ein Maß für die Prävalenz“ (falsch): ✗ ::Odds Ratio kein Prävalenzmaß:: ✓ ::Odds Ratio::
- Dann die Frage in geschweifte Klammern: { }
- Richtige Antwort: =Antworttext
- Falsche Antworten: ~Antworttext
- Zwischen Fragen: eine Leerzeile
- Keine Erklärungen, kein Kommentar, nur GIFT-Syntax

${dateiPromptHinweis ? 'ZUSÄTZLICHE HINWEISE:\n' + dateiPromptHinweis + '\n\n' : ''}Fragen:\n${fragenText}`;

        // Nummerierte Fragen erkennen und bei Bedarf in Portionen aufteilen
        const fragenListe = teileFragenNachNummer(rohText) || teileFragenNachLoesungszeile(rohText);
        if (fragenListe) erwarteteFragen = fragenListe.length;
        const portionen = [];
        if (fragenListe && fragenListe.length > POOL_PORTION) {
          for (let i = 0; i < fragenListe.length; i += POOL_PORTION) {
            portionen.push(fragenListe.slice(i, i + POOL_PORTION).join('\n'));
          }
        } else {
          portionen.push(rohText);
        }

        const giftTeile = [];
        for (let i = 0; i < portionen.length; i++) {
          const teilInfo = portionen.length > 1 ? `Teil ${i + 1} von ${portionen.length}` : '';
          if (teilInfo) {
            ILIASFillerPanel.setStatus(`⏳ ${erwarteteFragen} Fragen erkannt — übersetze ${teilInfo}…`);
            btn.textContent = `⏳ ${teilInfo}…`;
          }
          const response = await sendToBackground({
            type: 'CLAUDE_API_REQUEST',
            payload: { prompt: baueDateiPrompt(portionen[i]), objectType: 'fragenpool', apiKey: settings.apiKey,
              language: settings.language || 'de', provider: settings.provider || 'kiconnect',
              customModel: settings.customModel || '', useKontext: false, ausDatei: true }
          });
          if (!response.success) {
            throw new Error(teilInfo ? `${teilInfo}: ${response.error}` : response.error);
          }
          giftTeile.push(response.data.trim());
        }
        giftText = giftTeile.join('\n\n');
      }

      // GIFT → QTI konvertieren
      ILIASFillerPanel.setStatus(tabellenFragen ? '⏳ Erstelle QTI…' : '⏳ Konvertiere GIFT → QTI…');
      btn.textContent = '⏳ Erstelle QTI-ZIP…';
      const { qtiXml, anzahlFragen, typenStat, qplXml, manifestXml, warnungen: giftWarnungen = [] } =
        tabellenFragen ? fragenZuQTI(tabellenFragen) : giftZuQTI(giftText);
      const alleWarnungen = [...tabellenWarnungen, ...giftWarnungen];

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
      btnDownload.textContent = '⬇️ QTI-ZIP herunterladen';

      // Vollständigkeit prüfen (Datei-Modus mit erkannter Nummerierung)
      const abweichung = erwarteteFragen !== null && anzahlFragen !== erwarteteFragen;
      const abweichungText = abweichung
        ? `⚠️ In der Datei wurden ${erwarteteFragen} Fragen erkannt, übersetzt wurden ${anzahlFragen}. Bitte vor dem Import prüfen.`
        : '';

      // Tabellenimport: ausgelassene Zeilen mit Grund auflisten
      const warnListe = alleWarnungen.length
        ? `<span style="color:#f4e66a;">⚠️ ${alleWarnungen.length} ${tabellenFragen ? (alleWarnungen.length === 1 ? 'Zeile' : 'Zeilen') : (alleWarnungen.length === 1 ? 'Frage' : 'Fragen')} nicht übernommen:</span>` +
          `<ul style="margin:2px 0 6px 18px;padding:0;color:#f4e66a;">` +
          alleWarnungen.map(w => `<li>${escapeXml(w)}</li>`).join('') + `</ul>`
        : '';

      // Zusammenfassung anzeigen
      zusammenfassung.innerHTML =
        warnListe +
        (abweichung ? `<span style="color:#f4e66a;">${abweichungText}</span><br>` : '') +
        `✅ <strong>${anzahlFragen} Fragen</strong> ${tabellenFragen ? 'übernommen' : 'generiert'}<br>` +
        (tabellenPunkteGesetzt.length
          ? `<span style="color:#f4e66a;">ℹ️ In ${tabellenPunkteGesetzt.length} ${tabellenPunkteGesetzt.length === 1 ? 'Zeile' : 'Zeilen'} keine Punkte angegeben – 1 Punkt gesetzt</span><br>`
          : '') +
        `📊 ${typenStat}<br>` +
        `📦 QTI-ZIP bereit zum Download<br>` +
        `<span style="font-size:12px;color:#aaa;">→ In ILIAS: Fragenpool → Importieren → ZIP auswählen</span>`;
      ergebnisDiv.style.display = 'block';
      ILIASFillerPanel.setStatus(abweichung
        ? abweichungText
        : alleWarnungen.length
          ? `⚠️ ${anzahlFragen} Fragen erstellt, ${alleWarnungen.length} nicht übernommen — siehe Liste unten.`
          : `✅ ${anzahlFragen} Fragen erstellt — QTI-ZIP bereit!`);

    } catch(err) {
      ILIASFillerPanel.setStatus('❌ Fehler: ' + err.message);
    } finally {
      btn.disabled = false;
      if (btnDirekt) btnDirekt.disabled = false;
      btn.textContent = poolKnopfText();
    }
  }

  // ── KI → Fragentabelle ─────────────────────────────────────────────────────
  // Die KI liefert je Frage ein JSON-Objekt im Format der Vorlage; jede Zeile läuft durch
  // dieselbe Prüfung wie der Excel-Import. Auffällige Zeilen werden gelb markiert, der Grund
  // (Prüfung und/oder Unsicherheit der KI) steht in der Spalte „Hinweis“.
  const TABELLE_PORTION = 20; // JSON ist ausführlicher als GIFT → kleinere Portionen

  async function kiZuFragentabelle(rohText, zusatzHinweise, settings, btn) {
    const fragenListe = teileFragenNachNummer(rohText) || teileFragenNachLoesungszeile(rohText);
    const erwartet = fragenListe ? fragenListe.length : null;
    const portionen = [];
    if (fragenListe && fragenListe.length > TABELLE_PORTION) {
      for (let i = 0; i < fragenListe.length; i += TABELLE_PORTION) {
        portionen.push(fragenListe.slice(i, i + TABELLE_PORTION).join('\n'));
      }
    } else {
      portionen.push(rohText);
    }

    const eintraege = [];
    let unlesbar = 0;
    for (let i = 0; i < portionen.length; i++) {
      const teilInfo = portionen.length > 1 ? `Teil ${i + 1} von ${portionen.length}` : '';
      ILIASFillerPanel.setStatus(`⏳ ${erwartet ? erwartet + ' Fragen erkannt — ' : ''}übertrage in Tabelle${teilInfo ? ' ' + teilInfo : ''}…`);
      btn.textContent = `⏳ ${teilInfo || 'Erstelle Tabelle'}…`;
      const prompt = (zusatzHinweise ? 'ZUSÄTZLICHE HINWEISE DER LEHRPERSON:\n' + zusatzHinweise + '\n\n' : '') +
        'DOKUMENT:\n' + portionen[i];
      const response = await sendToBackground({
        type: 'CLAUDE_API_REQUEST',
        payload: { prompt, objectType: 'fragentabelle', apiKey: settings.apiKey,
          language: settings.language || 'de', provider: settings.provider || 'kiconnect',
          customModel: settings.customModel || '', useKontext: false }
      });
      if (!response.success) throw new Error(teilInfo ? `${teilInfo}: ${response.error}` : response.error);
      const { objekte, fehlerhaft } = leseKiJsonZeilen(response.data);
      unlesbar += fehlerhaft;
      objekte.forEach(o => eintraege.push(FragenTabelle.eintragAusKi(o, eintraege.length + 1)));
    }
    if (!eintraege.length) throw new Error('Die KI hat keine lesbaren Fragen geliefert. Bitte erneut versuchen oder den direkten Weg nutzen.');

    // Prüfen und markieren. Ohne Punktangabe steht 1 Punkt drin, nur die Zelle „Punkte“ wird gelb.
    // Inhaltliche Probleme (Prüfung + Unsicherheit der KI): ganze Zeile gelb, Grund unter „Hinweis“.
    const markiert = new Set(), punkteFehlen = new Set();
    eintraege.forEach((e, i) => {
      if (e.punkteGesetzt) punkteFehlen.add(i);
      const { probleme } = FragenTabelle.pruefeEintrag(e);
      const gruende = [...(probleme || []), ...(e.hinweis ? ['KI: ' + e.hinweis] : [])];
      e.hinweis = gruende.join('; ');
      if (gruende.length) markiert.add(i);
    });

    const xlsx = await FragenTabelle.schreibeXlsx(eintraege, JSZip, { markiert, punkteFehlen });
    return { xlsx, anzahl: eintraege.length, markiert: markiert.size, punkteFehlen: punkteFehlen.size, erwartet, unlesbar };
  }

  // Liest die KI-Antwort: ein JSON-Objekt je Zeile (oder ein JSON-Array), Code-Blöcke werden ignoriert
  function leseKiJsonZeilen(text) {
    const sauber = String(text || '').replace(/```(?:json)?/gi, '').trim();
    if (sauber.startsWith('[')) {
      try { const arr = JSON.parse(sauber); if (Array.isArray(arr)) return { objekte: arr.filter(o => o && typeof o === 'object'), fehlerhaft: 0 }; }
      catch (e) { /* zeilenweise weiter */ }
    }
    const objekte = [];
    let fehlerhaft = 0;
    sauber.split(/\r?\n/).map(z => z.trim().replace(/,$/, '')).filter(z => z.startsWith('{')).forEach(z => {
      try { objekte.push(JSON.parse(z)); } catch (e) { fehlerhaft++; }
    });
    return { objekte, fehlerhaft };
  }

  // Vorlage zum Herunterladen
  document.getElementById('pool-btn-vorlage')?.addEventListener('click', async () => {
    try {
      const xlsx = await FragenTabelle.schreibeXlsx([], JSZip, { blattName: 'Fragen', beispiele: FragenTabelle.vorlageEintraege() });
      const url = URL.createObjectURL(new Blob([xlsx], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Fragenvorlage ILIAS Content Filler.xlsx';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      ILIASFillerPanel.setStatus('❌ Vorlage konnte nicht erstellt werden: ' + err.message);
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
    if (/\.xlsx$/i.test(window._poolZipName || '')) {
      const weiter = document.getElementById('pool-tabelle-weiter');
      weiter.style.display = 'block';
      weiter.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  // „Geprüfte Tabelle hochladen“ öffnet die Dateiauswahl oben im Datei-Bereich
  document.getElementById('pool-btn-tabelle-hochladen')?.addEventListener('click', () => {
    document.getElementById('pool-datei-input')?.click();
  });

  // ── GIFT → QTI Konverter ───────────────────────────────────────────────────
  function giftZuQTI(giftText) {
    // Kommentare entfernen
    const zeilen = giftText.split('\n').filter(z => !z.trim().startsWith('//'));
    const bereinigt = zeilen.join('\n');

    // Fragen trennen (durch Leerzeilen)
    const bloecke = bereinigt.split(/\n\s*\n/).map(b => b.trim()).filter(b => b.length > 10);

    const items = [];
    const warnungen = [];
    for (const block of bloecke) {
      const vorher = warnungen.length;
      let item = null;
      try { item = parseGiftBlock(block, items.length, w => warnungen.push(w)); }
      catch (e) { /* unten als nicht lesbar gemeldet */ }
      if (item) { items.push(item); continue; }
      // Nie still verwerfen: jede nicht übernommene Frage erscheint in der Warnliste
      if (warnungen.length === vorher) {
        const titel = block.match(/^::(.+?)::/)?.[1]?.trim();
        const anfang = block.replace(/^::.+?::/, '').trim().replace(/\s+/g, ' ').slice(0, 60);
        warnungen.push(`${titel ? `„${titel}“` : `„${anfang}…“`}: von der KI nicht im lesbaren Format geliefert (keine Antwortoptionen erkannt) – nicht übernommen`);
      }
    }
    return { ...itemsZuQTI(items), warnungen };
  }

  // Fragen aus der Fragentabelle (FragenTabelle.zeilenZuFragen) → QTI.
  // Punkte, Autor*in, Beschreibung und Instruktion werden übernommen.
  function fragenZuQTI(fragen) {
    const items = fragen.map((f, idx) => {
      const meta = { frage: f.frage, punkte: f.punkte, autor: f.autor, beschreibung: f.beschreibung, instruktion: f.instruktion };
      if (f.typ === 'SC') return buildSCItem(f.frage, f.antworten, f.titel, idx, meta);
      if (f.typ === 'MC') return buildMCItem(f.frage, f.antworten, f.titel, idx, meta);
      if (f.typ === 'WAHRFALSCH') {
        // In ILIAS eine Single-Choice-Frage mit den zwei Beschriftungen aus der Tabelle
        const item = buildSCItem(f.frage, f.antworten, f.titel, idx, meta);
        item.typ = 'WAHRFALSCH';
        return item;
      }
      if (f.typ === 'FREITEXT') return buildFreitextItem(f.frage, f.titel, idx, meta);
      if (f.typ === 'ZUORDNUNG') {
        return buildMatchingItem({ title: f.titel, question: f.frage,
          pairs: f.paare.map(p => ({ left: p.links, right: p.rechts })) }, idx, meta);
      }
      // Lückentext: Stehen die Platzhalter der Antwortzellen („(1) ______“) im Fragetext,
      // kommt die Auswahl direkt an diese Stelle im Satz
      const imSatz = lueckenImSatz(f);
      if (imSatz) return buildClozeItem(imSatz.segmente, imSatz.luecken, f.titel, idx, { ...meta, frage: '' });
      // sonst: je Antwortzelle eine Zeile „Text: [Auswahllücke]“ unter dem Fragetext
      const segmente = [];
      const luecken = [];
      f.luecken.forEach((l, i) => {
        segmente.push({ typ: 'text', inhalt: l.text + ' ', umbruchDavor: i > 0 });
        const antworten = f.optionen.map(o => ({ text: o, korrekt: o === l.wert }));
        segmente.push({ typ: 'auswahl', ident: `gap_${i}`, antworten });
        luecken.push({ typ: 'auswahl', ident: `gap_${i}`, antworten });
      });
      segmente.push({ typ: 'text', inhalt: '' }); // schließt den Absatz
      return buildClozeItem(segmente, luecken, f.titel, idx, meta);
    });
    return itemsZuQTI(items);
  }

  // Platzhalter der Lücken im Fragetext suchen. Nur wenn jeder Platzhalter genau einmal und in
  // der Reihenfolge der Antwortzellen vorkommt, wird der Satz zerlegt — sonst null (bisherige Form).
  // Unterstriche zählen nicht genau: „(1) ___“ in der Antwort passt auch zu „(1) ______“ im Text.
  function lueckenImSatz(f) {
    const muster = f.luecken.map(l => {
      const platzhalter = l.text.replace(/:\s*$/, '').trim();
      if (!/_{2,}|\.{3,}|…/.test(platzhalter)) return null; // nur echte Platzhalter, kein „Köln:“
      const quelle = platzhalter.split(/(_{2,}|\.{3,}|…)/).map((teil, i) =>
        i % 2 ? '(?:_{2,}|\\.{3,}|…)' : teil.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*')).join('');
      return new RegExp(quelle, 'g');
    });
    if (muster.some(m => !m)) return null;
    const text = f.frage;
    const stellen = muster.map(m => [...text.matchAll(m)]);
    if (stellen.some(s => s.length !== 1)) return null;
    const treffer = stellen.map(s => s[0]);
    if (treffer.some((t, i) => i > 0 && t.index < treffer[i - 1].index + treffer[i - 1][0].length)) return null;

    const segmente = [], luecken = [];
    let pos = 0;
    treffer.forEach((t, i) => {
      segmente.push({ typ: 'text', inhalt: text.slice(pos, t.index) });
      const antworten = f.optionen.map(o => ({ text: o, korrekt: o === f.luecken[i].wert }));
      segmente.push({ typ: 'auswahl', ident: `gap_${i}`, antworten });
      luecken.push({ typ: 'auswahl', ident: `gap_${i}`, antworten });
      pos = t.index + t[0].length;
    });
    segmente.push({ typ: 'text', inhalt: text.slice(pos) });
    return { segmente, luecken };
  }

  function itemsZuQTI(items) {
    let scCount = 0, mcCount = 0, lueckeCount = 0, freitextCount = 0, matchingCount = 0, wfCount = 0;
    for (const item of items) {
      if (item.typ === 'SC') scCount++;
      else if (item.typ === 'MC') mcCount++;
      else if (item.typ === 'LUECKE') lueckeCount++;
      else if (item.typ === 'FREITEXT') freitextCount++;
      else if (item.typ === 'ZUORDNUNG') matchingCount++;
      else if (item.typ === 'WAHRFALSCH') wfCount++;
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
    if (wfCount > 0) typenTeile.push(`${wfCount}× Wahr/Falsch`);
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

  // ── Zusatzangaben aus dem Tabellenimport (meta) ──────────────────────────
  // meta = { punkte, autor, beschreibung, instruktion } — ohne meta (KI-Wege) bleibt alles wie bisher.
  const fmtPunkte = p => String(Math.round(p * 10000) / 10000);
  const autorXml = meta => escapeXml(meta?.autor || 'ILIAS Content Filler');
  const qtiKommentar = meta => `<qticomment>${escapeXml(meta?.beschreibung || '')}</qticomment>`;
  // Fragetext als escaptes XHTML: Zeilenumbrüche der Zelle bleiben erhalten,
  // eine Instruktion folgt als eigener Absatz (unverändert, wie in der Tabelle)
  function frageXhtml(frageText, meta) {
    if (!meta) return `&lt;p&gt;${escapeXml(frageText)}&lt;/p&gt;`;
    const absatz = t => `&lt;p&gt;${escapeXml(t).replace(/\n/g, '&lt;br /&gt;')}&lt;/p&gt;`;
    return absatz(frageText) + (meta.instruktion ? absatz(meta.instruktion) : '');
  }

  function parseGiftBlock(block, idx, warne) {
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
    const titelMatch = block.match(/^::(.+?)::/);
    if (titelMatch) titel = titelMatch[1].trim();

    // Fragetext und Antwortblock trennen
    const ohneKommentar = block.replace(/^::.+?::/, '').trim();
    const gWhere = ohneKommentar.indexOf('{');
    if (gWhere === -1) return null;

    const frageText = ohneKommentar.substring(0, gWhere).trim();
    const antwortBlock = ohneKommentar.substring(gWhere + 1, ohneKommentar.lastIndexOf('}')).trim();

    // Freitext erkennen: leere {} am Ende des Fragetexts
    if (antwortBlock.trim() === '') {
      return buildFreitextItem(frageText, titel, idx);
    }

    // Lückentext erkennen: {=...} kommt mitten im Satz vor (nicht als alleiniger Antwortblock am Ende)
    // Erkennungsmerkmal: frageText ist leer ODER ohneKommentar enthält mehrere {=...}-Blöcke
    const lueckenMuster = /\{[=~][^}]+\}/g;
    const lueckenTreffer = ohneKommentar.match(lueckenMuster) || [];
    if (lueckenTreffer.length > 1 || (lueckenTreffer.length === 1 && frageText === '')) {
      return parseLueckeQTI(ohneKommentar, titel, idx);
    }

    // Wahr/Falsch
    if (/^(TRUE|FALSE|T|F)$/i.test(antwortBlock.trim())) {
      return parseWahrFalschQTI(frageText, antwortBlock, titel, idx);
    }

    // Antwortzeilen parsen
    // GIFT erlaubt alle Antworten in einer Zeile ({=A ~B ~C}): vor jedem „=“/„~“, dem ein
    // Leerzeichen vorausgeht und direkt Text folgt, wird getrennt („a = b“ im Text bleibt ganz)
    const antwortZeilen = antwortBlock.split('\n')
      .flatMap(z => z.trim().split(/\s+(?=[=~](?!\s))/))
      .map(z => z.trim()).filter(z => z.startsWith('=') || z.startsWith('~'));
    if (antwortZeilen.length === 0) return null;

    // Nur eine Option: nie still als Auswahlfrage mit einem Punkt übernehmen.
    // Ist die Option ein Lösungswort (richtig/falsch …), wird es eine Wahr/Falsch-Frage,
    // sonst wird die Frage ausgelassen und gemeldet. (Übergangslösung bis zur Excel-Vorlage)
    if (antwortZeilen.length === 1) {
      const z = antwortZeilen[0];
      const wort = z.replace(/^[=~]%?[-\d]*%?/, '').replace(/#.*$/, '').trim().toLowerCase();
      const istWahrWort = /^(richtig|wahr|true|korrekt|stimmt)$/.test(wort);
      const istFalschWort = /^(falsch|unwahr|false|nicht korrekt|stimmt nicht)$/.test(wort);
      if (istWahrWort || istFalschWort) {
        const aussageWahr = istWahrWort === z.startsWith('='); // {=richtig} → wahr, {=falsch} → falsch
        return parseWahrFalschQTI(frageText, aussageWahr ? 'TRUE' : 'FALSE', titel, idx);
      }
      warne?.(`„${titel}“: nur eine Antwortoption („${wort}“) – nicht übernommen`);
      return null;
    }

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

  function buildMatchingItem(json, idx, meta) {
    const ident  = `il_99999_qst_${1000 + idx}`;
    const titel  = escapeXml(json.title  || `Zuordnung ${idx + 1}`);
    const frage  = frageXhtml(json.question || 'Ordnen Sie die Begriffe den Definitionen zu.', meta);
    const paare  = json.pairs;
    const punktProPaar = meta?.punkte ? fmtPunkte(meta.punkte / paare.length) : (1 / paare.length).toFixed(2);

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
${qtiKommentar(meta)}
<itemmetadata><qtimetadata>
<qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.19.0</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>MATCHING QUESTION</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>${autorXml(meta)}</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>shuffle</fieldlabel><fieldentry>0</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>thumb_geometry</fieldlabel><fieldentry>100</fieldentry></qtimetadatafield>
<qtimetadatafield><fieldlabel>matching_mode</fieldlabel><fieldentry>1:1</fieldentry></qtimetadatafield>
</qtimetadata></itemmetadata>
<presentation label="${titel}"><flow>
<material><mattext texttype="text/xhtml">${frage}</mattext></material>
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

  function buildSCItem(frageText, antworten, titel, idx, meta) {
    const ident = `il_99999_qst_${1000 + idx}`;
    const punkteKorrekt = meta?.punkte ? fmtPunkte(meta.punkte) : 1;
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
  ${qtiKommentar(meta)}
  <itemmetadata><qtimetadata>
    <qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.18.0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>SINGLE CHOICE QUESTION</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>${autorXml(meta)}</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>feedback_setting</fieldlabel><fieldentry>2</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>singleline</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
  </qtimetadata></itemmetadata>
  <presentation label="${escapeXml(titel)}"><flow>
    <material><mattext texttype="text/xhtml">${frageXhtml(frageText, meta)}</mattext></material>
    <response_lid ident="MCSR" rcardinality="Single"><render_choice shuffle="Yes">${labels}</render_choice></response_lid>
  </flow></presentation>
  <resprocessing><outcomes><decvar></decvar></outcomes>${respconditions}</resprocessing>
  ${feedbacks}
</item>`
    };
  }

  function buildMCItem(frageText, antworten, titel, idx, meta) {
    const ident = `il_99999_qst_${1000 + idx}`;
    const korrekteAnzahl = antworten.filter(a => a.korrekt).length;
    const gesamtPunkte = 1;
    const punktKorrektAusgewaehlt   = korrekteAnzahl > 0 ? (gesamtPunkte / korrekteAnzahl).toFixed(4) : '0';
    const punktFalschNichtAusgewaehlt = korrekteAnzahl > 0 ? (gesamtPunkte / (antworten.length - korrekteAnzahl || 1)).toFixed(4) : '0';

    // Punkte aus der Tabelle: Punktzahl ÷ Anzahl der Optionen pro richtiger Entscheidung
    // (richtige Option angekreuzt / falsche Option frei gelassen), falsche Entscheidungen 0,
    // keine Minuspunkte. Auf 0,01 abgerundet; der Rest bis zur vollen Punktzahl geht in
    // 0,01-Schritten zuerst an die richtigen Optionen (z. B. 1 P / 3 Optionen: 0,34 · 0,33 · 0,33).
    const optionsWert = [];
    if (meta?.punkte) {
      const cent = Math.round(meta.punkte * 100);
      const basis = Math.floor(cent / antworten.length);
      let rest = cent - basis * antworten.length;
      const reihenfolge = antworten.map((a, i) => i).sort((x, y) => antworten[y].korrekt - antworten[x].korrekt);
      reihenfolge.forEach(i => { optionsWert[i] = fmtPunkte((basis + (rest > 0 ? 1 : 0)) / 100); rest--; });
    }

    const respconditions = antworten.map((a, i) => {
      // Ausgewählt: korrekte Antwort → positiv, falsche → negativ
      let pAusgewaehlt    = a.korrekt ? punktKorrektAusgewaehlt : `-${punktFalschNichtAusgewaehlt}`;
      // Nicht ausgewählt: falsche Antwort → positiv, korrekte → negativ
      let pNichtAusgewaehlt = !a.korrekt ? punktFalschNichtAusgewaehlt : `-${punktKorrektAusgewaehlt}`;
      if (meta?.punkte) {
        pAusgewaehlt      = a.korrekt ? optionsWert[i] : '0';  // richtige Option angekreuzt
        pNichtAusgewaehlt = a.korrekt ? '0' : optionsWert[i];  // falsche Option frei gelassen
      }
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
  ${qtiKommentar(meta)}
  <itemmetadata><qtimetadata>
    <qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.18.0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>MULTIPLE CHOICE QUESTION</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>${autorXml(meta)}</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>feedback_setting</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>singleline</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
  </qtimetadata></itemmetadata>
  <presentation label="${escapeXml(titel)}"><flow>
    <material><mattext texttype="text/xhtml">${frageXhtml(frageText, meta)}</mattext></material>
    <response_lid ident="MCMR" rcardinality="Multiple"><render_choice shuffle="Yes">${labels}</render_choice></response_lid>
  </flow></presentation>
  <resprocessing><outcomes><decvar></decvar></outcomes>${respconditions}</resprocessing>
  ${feedbacks}
</item>`
    };
  }

  function buildFreitextItem(frageText, titel, idx, meta) {
    const ident = `il_99999_qst_${1000 + idx}`;
    // Höchstpunktzahl: ILIAS liest sie bei Freitextfragen aus maxvalue
    const maxPunkte = meta?.punkte ? fmtPunkte(meta.punkte) : '10';
    return {
      typ: 'FREITEXT',
      xml: `<item ident="${ident}" title="${escapeXml(titel)}" maxattempts="0">
  ${qtiKommentar(meta)}
  <itemmetadata><qtimetadata>
    <qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.19.0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>TEXT QUESTION</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>${autorXml(meta)}</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>additional_cont_edit_mode</fieldlabel><fieldentry>default</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>wordcounter</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>textrating</fieldlabel><fieldentry>ci</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>matchcondition</fieldlabel><fieldentry>0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>termscoring</fieldlabel><fieldentry>YTowOnt9</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>termrelation</fieldlabel><fieldentry>non</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>specificfeedback</fieldlabel><fieldentry>non</fieldentry></qtimetadatafield>
  </qtimetadata></itemmetadata>
  <presentation label="${escapeXml(titel)}"><flow>
    <material><mattext texttype="text/xhtml">${frageXhtml(frageText, meta)}</mattext></material>
    <response_str ident="TEXT" rcardinality="Ordered">
      <render_fib fibtype="String" prompt="Box">
        <response_label ident="A"></response_label>
      </render_fib>
    </response_str>
  </flow></presentation>
  <resprocessing scoremodel="HumanRater">
    <outcomes>
      <decvar varname="WritingScore" vartype="Integer" minvalue="0" maxvalue="${maxPunkte}"></decvar>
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
    const item = buildSCItem(frageText, antworten, titel, idx);
    item.typ = 'WAHRFALSCH'; // nur für die Statistik — in ILIAS bleibt es eine SC-Frage
    return item;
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

  function buildClozeItem(segmente, luecken, titel, idx, meta) {
    const ident = `il_99999_qst_${1000 + idx}`;
    const punkteProLuecke = meta?.punkte ? fmtPunkte(meta.punkte / luecken.length) : '1';

    // Presentation: Segmente zusammenbauen — exakt wie ILIAS Export
    const anzahlSegmente = segmente.length;
    const presentationTeile = segmente.map((seg, segIdx) => {
      if (seg.typ === 'text') {
        // Erstes Textsegment: xhtml mit öffnendem <p>
        if (segIdx === 0) {
          return `<material><mattext texttype="text/xhtml">&lt;p&gt;${escapeXml(seg.inhalt)}</mattext></material>`;
        }
        // Letztes Textsegment: xhtml mit schließendem </p>
        if (segIdx === anzahlSegmente - 1) {
          return `<material><mattext texttype="text/xhtml">${escapeXml(seg.inhalt)}&lt;/p&gt;</mattext></material>`;
        }
        // Mittleres Textsegment, das in einer neuen Zeile beginnt (Tabellenimport)
        if (seg.umbruchDavor) {
          return `<material><mattext texttype="text/xhtml">&lt;br /&gt;${escapeXml(seg.inhalt)}</mattext></material>`;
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
          `<setvar action="Add">${punkteProLuecke}</setvar>` +
          `<displayfeedback feedbacktype="Response" linkrefid="${lueckeIdx}_Response_${i}"/>` +
          `</respcondition>`
        ).join('');
      } else {
        return luecke.antworten.map((a, i) =>
          `<respcondition continue="Yes">` +
          `<conditionvar><varequal respident="${luecke.ident}">${escapeXml(a.text)}</varequal></conditionvar>` +
          `<setvar action="Add">${a.korrekt ? punkteProLuecke : 0}</setvar>` +
          `<displayfeedback feedbacktype="Response" linkrefid="${lueckeIdx}_Response_${i}"/>` +
          `</respcondition>`
        ).join('');
      }
    }).join('');

    return {
      typ: 'LUECKE',
      xml: `<item ident="${ident}" title="${escapeXml(titel)}" maxattempts="0">
  ${qtiKommentar(meta)}
  <itemmetadata><qtimetadata>
    <qtimetadatafield><fieldlabel>ILIAS_VERSION</fieldlabel><fieldentry>9.19.0</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>QUESTIONTYPE</fieldlabel><fieldentry>CLOZE QUESTION</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>AUTHOR</fieldlabel><fieldentry>${autorXml(meta)}</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>additional_cont_edit_mode</fieldlabel><fieldentry>default</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>textgaprating</fieldlabel><fieldentry>l1</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>fixedTextLength</fieldlabel><fieldentry></fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>identicalScoring</fieldlabel><fieldentry>1</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>feedback_mode</fieldlabel><fieldentry>gapQuestion</fieldentry></qtimetadatafield>
    <qtimetadatafield><fieldlabel>combinations</fieldlabel><fieldentry>W10=</fieldentry></qtimetadatafield>
  </qtimetadata></itemmetadata>
  <presentation label="${escapeXml(titel)}"><flow>
    <material><mattext texttype="text/xhtml">${meta ? frageXhtml(meta.frage, meta) : '&lt;p&gt;Bitte fülle die Lücken im Text.&lt;/p&gt;'}</mattext></material>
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
      wiki:      window.KursseiteFiller,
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
  // Datei-Übersetzung im Fragenpool: max. Fragen pro KI-Anfrage
  const POOL_PORTION = 30;

  // Erkennt fortlaufend nummerierte Fragen (1, 2, 3 … am Zeilenanfang, auch „1.“, „1)“,
  // „Frage 1“) und gibt sie als Liste zurück. Text vor Frage 1 (Deckblatt) wird verworfen.
  // Nur die jeweils nächste Nummer zählt, damit Zahlen im Fließtext (z. B. „100 Gesunden“
  // nach einem Zeilenumbruch) keine neue Frage auslösen. Gibt null zurück, wenn keine
  // Nummerierung erkannt wird.
  function teileFragenNachNummer(text) {
    const nummerRe = /^\s*(?:(?:Frage|Aufgabe|Nr\.?)[ \t]*)?(\d{1,3})(?:[.):](?!\d)[ \t]*|[ \t]+)(?=\S)/i;
    const fragen = [];
    let aktuell = null;
    text.split(/\r?\n/).forEach(zeile => {
      const m = zeile.match(nummerRe);
      if (m && parseInt(m[1], 10) === fragen.length + (aktuell ? 1 : 0) + 1) {
        if (aktuell) fragen.push(aktuell);
        aktuell = zeile.trim();
      } else if (aktuell && zeile.trim()) {
        aktuell += '\n' + zeile.trim();
      }
    });
    if (aktuell) fragen.push(aktuell);
    return fragen.length >= 2 ? fragen : null;
  }

  // Fallback für Dokumente ohne Nummerierung: Jede Frage endet mit einer Lösungszeile
  // („Answer: D“, „Antwort: B“, „Lösung: A“, „Correct answer: C“). Danach beginnt die nächste
  // Frage — inklusive einer evtl. Titelzeile davor. Gibt null zurück, wenn < 2 Lösungszeilen.
  function teileFragenNachLoesungszeile(text) {
    const loesungRe = /^\s*(?:richtige\s+antwort|correct\s+answer|antwort|answer|lösung|loesung|solution)\s*:/i;
    const fragen = [];
    let aktuell = [];
    text.split(/\r?\n/).forEach(zeile => {
      if (!zeile.trim()) return;
      aktuell.push(zeile.trim());
      if (loesungRe.test(zeile)) {
        fragen.push(aktuell.join('\n'));
        aktuell = [];
      }
    });
    // Rest nach der letzten Lösungszeile ohne eigene Lösung an die letzte Frage hängen
    if (aktuell.length && fragen.length) fragen[fragen.length - 1] += '\n' + aktuell.join('\n');
    return fragen.length >= 2 ? fragen : null;
  }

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
        teile.push(TextExtraktion.pdfItemsZuZeilen(content.items));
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
    return `
<div id="ilias-filler-panel">
  <div id="ilias-filler-header">
    <span class="ilias-filler-title">${FillerIcons.svg('pencil-square')} ILIAS Content Filler</span>
    <button id="ilias-filler-close" title="Schließen">✕</button>
  </div>

  <div id="ilias-filler-tabs">
    <button class="ilias-filler-tab active" data-tab="ki">${FillerIcons.svg('robot')}<span>KI</span></button>
    <button class="ilias-filler-tab" data-tab="manuell">${FillerIcons.svg('keyboard')}<span>Manuell</span></button>
    <button class="ilias-filler-tab" data-tab="datei">${FillerIcons.svg('file-earmark-arrow-up')}<span>Datei</span></button>
    <button class="ilias-filler-tab" data-tab="pool">${FillerIcons.svg('ilias-qpl')}<span>Pool</span></button>
    <button class="ilias-filler-tab" data-tab="pruefung" id="ilias-tab-btn-pruefung" style="display:${objectType === 'pruefungssetup' ? 'flex' : 'none'}">${FillerIcons.svg('mortarboard')}<span>Prüfung</span></button>
    <button class="ilias-filler-tab" data-tab="audit" id="ilias-tab-btn-audit" style="display:${['pruefungssetup','kurs','buchungspool','buchungsplan'].includes(objectType) ? 'flex' : 'none'}">${FillerIcons.svg('clipboard-check')}<span>Audit</span></button>
  </div>

  <div id="ilias-filler-body">

    <!-- KI Tab -->
    <div class="ilias-filler-tab-panel active" id="ilias-tab-ki">
      <label class="ilias-filler-label">
        Erkannter Typ:
        <span id="ilias-detected-type" class="ilias-filler-badge">${typeLabel}</span>
      </label>
      <div class="ilias-filler-hint" id="ilias-filler-hint-ki">
        ${objectType === 'test'
          ? '💡 <strong>Test-Modus:</strong> Prompt eingeben → JSON wird generiert → Fragetext + Antworten automatisch eingetragen.'
          : objectType === 'pruefungssetup'
          ? '💡 <strong>Prüfungseinstellungen:</strong> Bitte den 🎓 Prüfung-Tab verwenden um die Einstellungen automatisch zu setzen.'
          : objectType === 'lernmodul'
          ? '💡 <strong>Lernmodul:</strong> Erst einen Textblock im Seiten-Editor anklicken, dann hier generieren.'
          : '💡 <strong>ILIAS 9:</strong> Erst einen Textblock im Seiten-Editor anklicken, dann hier generieren.'}
      </div>

      ${objectType === 'lernmodul' ? `
      <!-- Banner: erscheint wenn Frage wartet -->
      <div id="ilias-lm-frage-banner" style="display:none;background:#1c2b29;border-left:3px solid #4fd1b5;border-radius:4px;padding:8px 10px;margin-bottom:8px;font-size:13px;color:#4fd1b5;line-height:1.5;">
        📝 <strong>Selbstüberprüfungsfrage bereit!</strong><br>
        Klicke auf „✨ Generieren" um sie in den aktuellen Frageblock einzufügen.
      </div>
      <!-- Lernmodul: strukturiertes Formular -->
      <label class="ilias-filler-label" for="ilias-lm-thema">Thema der Seite:</label>
      <input type="text" id="ilias-lm-thema" class="ilias-filler-textarea"
        style="min-height:unset;padding:7px 8px;resize:none;"
        placeholder="z.B. Einführung in die Neurobiologie">

      <label class="ilias-filler-label" for="ilias-lm-typ" style="margin-top:8px;">Seitentyp:</label>
      <select id="ilias-lm-typ" style="width:100%;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;margin-bottom:6px;">
        <option value="einfuehrung">Einführung</option>
        <option value="kerninhalt">Kerninhalt</option>
        <option value="vertiefung">Vertiefung</option>
        <option value="zusammenfassung">Zusammenfassung</option>
      </select>

      <label class="ilias-filler-label" for="ilias-lm-lernziel">Lernziel:</label>
      <input type="text" id="ilias-lm-lernziel" class="ilias-filler-textarea"
        style="min-height:unset;padding:7px 8px;resize:none;"
        placeholder="z.B. Studierende können Grundbegriffe der Neurobiologie benennen">

      <div style="display:flex;gap:6px;margin-top:6px;">
        <div style="flex:1;">
          <label class="ilias-filler-label" for="ilias-lm-zielgruppe">Zielgruppe <span style="font-weight:400;color:#aaa;">(optional)</span></label>
          <input type="text" id="ilias-lm-zielgruppe" class="ilias-filler-textarea"
            style="min-height:unset;padding:7px 8px;resize:none;"
            placeholder="z.B. Erstsemester">
        </div>
        <div style="width:80px;">
          <label class="ilias-filler-label" for="ilias-lm-umfang">Wörter</label>
          <input type="number" id="ilias-lm-umfang" value="300" min="100" max="800"
            style="width:100%;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;box-sizing:border-box;">
        </div>
      </div>

      <label style="display:flex;align-items:center;gap:8px;margin-top:10px;cursor:pointer;">
        <input type="checkbox" id="ilias-lm-mit-frage" style="width:14px;height:14px;cursor:pointer;">
        <span style="font-size:13px;color:#ccc;">Selbstüberprüfungsfrage am Ende einfügen</span>
      </label>
      <div id="ilias-lm-frage-optionen" style="display:none;margin-top:6px;padding:8px;background:#252525;border-radius:4px;border:1px solid #444;">
        <label class="ilias-filler-label" style="margin-top:0;">Fragetyp:</label>
        <select id="ilias-lm-frage-typ" style="width:100%;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;">
          <option value="single">Single Choice (eine richtige Antwort)</option>
          <option value="multiple">Multiple Choice (mehrere richtige Antworten)</option>
        </select>
      </div>
      ` : `
      <!-- Standard: einfache Textarea -->
      <label class="ilias-filler-label" for="ilias-ki-prompt">Prompt / Thema:</label>
      <textarea id="ilias-ki-prompt" class="ilias-filler-textarea"
        placeholder="z.B. Erstelle eine strukturierte Einführungsseite zum Thema Datenschutz an der Hochschule. Zielgruppe: Studierende im 1. Semester."></textarea>
      <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
        <label class="ilias-filler-label" style="margin:0;white-space:nowrap;" for="ilias-ki-woerter">Wörter:</label>
        <input type="number" id="ilias-ki-woerter" value="300" min="100" max="1000" step="50"
          style="width:70px;padding:5px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;">
        <span style="font-size:13px;color:#aaa;">ca. Umfang des generierten Textes</span>
      </div>
      `}

      <label id="ilias-ki-kontext-row" style="display:none;align-items:center;gap:8px;margin:8px 0;cursor:pointer;font-size:13px;color:#ddd;">
        <input type="checkbox" id="ilias-ki-kontext" style="width:13px;height:13px;cursor:pointer;">
        <span id="ilias-ki-kontext-label">📚 Kurskontext nutzen</span>
      </label>
      <label id="ilias-ki-udl-row" style="display:none;align-items:center;gap:8px;margin:4px 0 8px 0;cursor:pointer;font-size:13px;color:#ddd;">
        <input type="checkbox" id="ilias-ki-udl" style="width:13px;height:13px;cursor:pointer;">
        <span title="Repräsentation · Handlung &amp; Ausdruck · Engagement">♿ UDL-Prinzipien anwenden</span>
      </label>
      <button id="ilias-btn-generate" class="ilias-filler-btn ilias-filler-btn-primary">✨ Generieren</button>
    </div>

    <!-- Manuell Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-manuell">
      <div class="ilias-filler-hint">
        💡 <strong>ILIAS 9:</strong> Textblock anklicken, dann einfügen. Klappt nicht? Plugin kopiert automatisch in Zwischenablage → Strg+V im Block.
      </div>
      <label class="ilias-filler-label" for="ilias-manual-content">Inhalt (Text oder HTML):</label>
      <textarea id="ilias-manual-content" class="ilias-filler-textarea"
        placeholder="Text oder HTML hier eingeben...&#10;&#10;Beispiel:&#10;&lt;h2&gt;Einleitung&lt;/h2&gt;&#10;&lt;p&gt;In dieser Einheit...&lt;/p&gt;"></textarea>
      <button id="ilias-btn-insert-manual" class="ilias-filler-btn ilias-filler-btn-secondary">Einfügen</button>
    </div>

    <!-- Fragenpool Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-pool">
      <div class="ilias-filler-hint">
        📝 Erstelle mehrere Fragen auf einmal und lade sie als QTI-ZIP für den ILIAS-Import herunter.
      </div>

      <!-- Modus-Auswahl -->
      <div style="margin-bottom:10px;">
        <label class="ilias-filler-label" style="margin-bottom:4px;">Modus:</label>
        <div style="display:flex;gap:6px;">
          <label style="flex:1;display:flex;align-items:center;gap:5px;font-size:13px;cursor:pointer;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#2a2a2a;">
            <input type="radio" name="pool-modus" value="ki" checked style="cursor:pointer;">
            ✨ KI generiert
          </label>
          <label style="flex:1;display:flex;align-items:center;gap:5px;font-size:13px;cursor:pointer;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#2a2a2a;">
            <input type="radio" name="pool-modus" value="datei" style="cursor:pointer;">
            📄 Aus Datei (1:1)
          </label>
        </div>
      </div>

      <!-- KI-Modus -->
      <div id="pool-ki-bereich">
        <label class="ilias-filler-label" for="pool-thema">Thema / Prompt:</label>
        <textarea id="pool-thema" class="ilias-filler-textarea" style="min-height:60px;"
          placeholder="z.B. Grundlagen der Neurobiologie — Aktionspotential und Synapsenübertragung. Schwierigkeitsgrad: mittel. Zielgruppe: Bachelorstudierende."></textarea>

        <div style="display:flex;gap:6px;margin-top:6px;align-items:flex-end;">
          <div style="flex:1;">
            <label class="ilias-filler-label" for="pool-anzahl">Anzahl <span style="color:#aaa;font-weight:400;">(max. 10)</span></label>
            <input type="number" id="pool-anzahl" value="5" min="1" max="10"
              style="width:100%;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;box-sizing:border-box;">
          </div>
        </div>
        <span style="font-size:12px;color:#aaa;display:block;margin-top:2px;">💡 Empfehlung: max. 10 Fragen pro Anfrage für beste Qualität.</span>

        <label class="ilias-filler-label" style="margin-top:8px;">Fragetypen:</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <label style="display:flex;align-items:center;gap:4px;font-size:13px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-sc" checked style="cursor:pointer;"> Single Choice
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:13px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-mc" style="cursor:pointer;"> Multiple Choice
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:13px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-luecke" style="cursor:pointer;"> Lückentext
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:13px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-freitext" style="cursor:pointer;"> Freitext
          </label>
          <label style="display:flex;align-items:center;gap:4px;font-size:13px;cursor:pointer;">
            <input type="checkbox" id="pool-typ-zuordnung" style="cursor:pointer;"> Zuordnung
          </label>
        </div>

        <label id="pool-kontext-row" style="display:none;align-items:center;gap:8px;margin-top:8px;cursor:pointer;font-size:13px;color:#ddd;">
          <input type="checkbox" id="pool-kontext" style="width:13px;height:13px;cursor:pointer;">
          <span id="pool-kontext-label">📚 Kurskontext nutzen</span>
        </label>
      </div>

      <!-- Datei-Modus -->
      <div id="pool-datei-bereich" style="display:none;">
        <div class="ilias-filler-hint" style="margin-bottom:8px;">
          📄 Fertige Fragen aus Word, PDF, Text oder Excel übernehmen.
        </div>
        <button id="pool-btn-vorlage" class="ilias-filler-btn ilias-filler-btn-secondary" style="width:100%;margin-bottom:8px;font-size:13px;">
          ⬇️ Vorlage (.xlsx) herunterladen
        </button>
        <label class="ilias-filler-label" for="pool-datei-input">Datei:</label>
        <input type="file" id="pool-datei-input" accept=".docx,.txt,.md,.pdf,.xlsx,.csv"
          style="width:100%;font-size:13px;color:#ccc;margin-bottom:6px;">

        <!-- Nur bei Excel/CSV -->
        <div id="pool-datei-tabelle" class="ilias-filler-hint" style="display:none;margin-bottom:8px;">
          📊 Tabelle: wird ohne KI Zeile für Zeile übernommen.
          <details style="margin-top:4px;">
            <summary style="cursor:pointer;color:#7fd0ea;">ℹ️ Aufbau</summary>
            <div style="margin-top:4px;">
              Spalten: Titel, Fragetyp, Frage, Antworten, Punkte – optional Instruktion, Autor*in, Beschreibung.<br>
              Richtige Antwort: „x“ in der Spalte ✓ direkt links neben der Antwort. Leere Punkte → 1 Punkt. Wahr/Falsch: zwei Antworten, eine mit „x“. Zuordnung: „Begriff [passt zu] Definition“. Auswahllücke: „(1) ______“ im Fragetext, Antwort „(1) ______: richtiger Wert“. Freitext: keine Antworten.<br>
              Am einfachsten mit der Vorlage oben.
            </div>
          </details>
        </div>

        <!-- Nur bei Word/PDF/Text (KI-Übertragung) -->
        <div id="pool-datei-ki" style="display:none;">
          <div style="font-size:12px;color:#4fd1b5;background:#1c2b29;border-left:2px solid #4fd1b5;padding:5px 8px;border-radius:3px;margin-bottom:8px;">
            💡 Die KI überträgt die Fragen in eine Tabelle. Prüfe sie in Excel und lade sie dann hier hoch.
            <span id="pool-datei-pdf-hinweis" style="display:none;"><br>Tabellen bitte als .xlsx hochladen.</span>
          </div>
          <label class="ilias-filler-label" for="pool-datei-prompt">
            Interpretationshinweise für die KI <span style="font-weight:400;color:#aaa;">(optional)</span>
          </label>
          <textarea id="pool-datei-prompt" class="ilias-filler-textarea" style="min-height:55px;"
            placeholder="z.B. &quot;Ergänze bei Wahr/Falsch-Fragen automatisch das Gegenteil.&quot; oder &quot;Behandle die Fragen als Lückentext.&quot; oder &quot;Behandle offene Fragen als Freitextfragen.&quot;"></textarea>
        </div>
      </div>

      <!-- Generieren-Button -->
      <button id="pool-btn-generieren" class="ilias-filler-btn ilias-filler-btn-primary" style="margin-top:10px;">
        ✨ Fragen generieren & QTI erstellen
      </button>
      <!-- Bisheriger Weg (Word/PDF/Text direkt per KI zur QTI-Datei) — bleibt, bis sich die Tabelle bewährt hat -->
      <button id="pool-btn-direkt-qti" class="ilias-filler-btn ilias-filler-btn-secondary" style="display:none;width:100%;margin-top:6px;font-size:12px;">
        Direkt als QTI (ohne Prüfschritt)
      </button>

      <!-- Ergebnis -->
      <div id="pool-ergebnis" style="display:none;margin-top:10px;">
        <div id="pool-zusammenfassung" style="font-size:13px;color:#4fd1b5;background:#1c2b29;border-left:3px solid #4fd1b5;padding:8px 10px;border-radius:4px;margin-bottom:8px;line-height:1.6;"></div>
        <button id="pool-btn-download" class="ilias-filler-btn ilias-filler-btn-primary" style="width:100%;">
          ⬇️ QTI-ZIP herunterladen
        </button>
        <!-- Nach dem Herunterladen der Tabelle: Rückweg zum Import -->
        <div id="pool-tabelle-weiter" style="display:none;margin-top:10px;">
          <div class="ilias-filler-hint" style="margin-bottom:6px;">
            📊 Tabelle in Excel prüfen und speichern. Dann hier wieder hochladen, um die QTI-Datei zu erstellen.
          </div>
          <button id="pool-btn-tabelle-hochladen" class="ilias-filler-btn ilias-filler-btn-primary" style="width:100%;">
            📤 Geprüfte Tabelle hochladen
          </button>
        </div>
      </div>
    </div>

    <!-- Prüfungs-Setup Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-pruefung">
      <div class="ilias-filler-hint">
        🎓 Setzt automatisch alle Standard-Einstellungen für eine summative E-Klausur.
      </div>

      <label class="ilias-filler-label">Startzeit (Zugang Anfang):</label>
      <div style="display:flex;gap:6px;margin-bottom:8px;">
        <input type="text" id="ilias-pruefung-datum" placeholder="TT.MM.JJJJ"
          style="flex:1;min-width:0;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:14px;box-sizing:border-box;">
        <input type="text" id="ilias-pruefung-uhrzeit" placeholder="HH:MM"
          style="width:72px;flex-shrink:0;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:14px;box-sizing:border-box;">
        <button id="ilias-btn-startzeit" title="Startzeit in ILIAS eintragen"
          style="padding:0 10px;border:1px solid #555;border-radius:4px;background:#4a4a4a;color:#fff;font-size:14px;cursor:pointer;white-space:nowrap;flex-shrink:0;display:flex;align-items:center;gap:5px;">⏱ Setzen</button>
      </div>
      <div style="font-size:12px;color:#aaa;margin-bottom:10px;line-height:1.5;">
        Frühestens 30 Min. nach Schlüsselübergabe. Endzeit bitte manuell eintragen (NTA beachten).
      </div>

      <label class="ilias-filler-label" for="ilias-pruefung-minuten">Bearbeitungszeit (Minuten):</label>
      <input type="number" id="ilias-pruefung-minuten" value="60" min="5" max="360"
        style="width:100%;padding:7px 8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:14px;box-sizing:border-box;margin-bottom:8px;">
      <button id="ilias-btn-pruefungssetup" class="ilias-filler-btn ilias-filler-btn-primary">🎓 Prüfungseinstellungen setzen</button>
      <button id="ilias-btn-einleitungstext" class="ilias-filler-btn ilias-filler-btn-secondary" style="margin-top:6px;">📝 Einleitungstext einfügen</button>
      <div style="font-size:12px;color:#aaa;margin-top:8px;line-height:1.5;">
        ⚠️ Pflicht danach: Startzeit + Testpasswort prüfen → Speichern.
      </div>
      <!-- Ergebnis-Bereich: erscheint nach Ausführung -->
      <div id="ilias-pruefung-result" style="display:none;margin-top:8px;">
        <div id="ilias-pruefung-result-text" style="font-size:13px;color:#ccc;background:#2a2a2a;border:1px solid #555;border-radius:4px;padding:8px;max-height:300px;overflow-y:auto;white-space:pre-wrap;line-height:1.5;"></div>
        <button id="ilias-btn-zurueck" class="ilias-filler-btn ilias-filler-btn-secondary" style="margin-top:6px;">↩ Ergebnis schließen</button>
      </div>
    </div>

    <!-- Audit Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-audit">
      <div class="ilias-filler-hint">
        📋 Liest den aktuellen Einstellungsstand aus ILIAS aus und erstellt die QS-Dokumentation.
      </div>
      <div style="display:flex;gap:6px;">
        <button id="ilias-btn-audit" class="ilias-filler-btn ilias-filler-btn-primary" style="flex:1;">📋 Auslesen</button>
        <button id="ilias-btn-copy-tabelle" class="ilias-filler-btn ilias-filler-btn-secondary" style="flex:1;display:none;">📄 Kopieren</button>
      </div>

      <!-- Einstellungstabelle: erscheint nach Auslesen -->
      <div id="ilias-audit-result" style="display:none;margin-top:10px;">
        <table id="ilias-audit-table" style="width:100%;border-collapse:collapse;font-size:13px;color:#ccc;">
          <thead>
            <tr style="color:#aaa;text-transform:uppercase;font-size:12px;letter-spacing:0.04em;border-bottom:1px solid #555;">
              <th style="text-align:left;padding:4px 6px;width:45%;">Einstellung</th>
              <th style="text-align:left;padding:4px 6px;width:35%;">Wert</th>
              <th style="text-align:center;padding:4px 6px;width:20%;">Status</th>
            </tr>
          </thead>
          <tbody id="ilias-audit-tbody"></tbody>
        </table>

        <!-- Offene Punkte: nur wenn vorhanden -->
        <div id="ilias-audit-offen" style="display:none;margin-top:10px;">
          <div style="font-size:12px;color:#aaa;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;">⚠️ Offene Punkte</div>
          <div id="ilias-audit-offen-text" style="font-size:13px;color:#ff8f7a;background:#2a2020;border:1px solid #664444;border-radius:4px;padding:8px;white-space:pre-wrap;line-height:1.6;"></div>
        </div>

        <!-- KI-Dialog: nur für Kurs und Buchungspool -->
        ${['kurs', 'buchungspool'].includes(objectType) ? `
        <div id="ilias-audit-dialog" style="margin-top:12px;border-top:1px solid #444;padding-top:10px;">
          <div style="font-size:12px;color:#aaa;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">💬 Einstellungen per KI ändern</div>
          <textarea id="ilias-dialog-prompt" style="width:100%;min-height:60px;padding:8px;border:1px solid #555;border-radius:4px;background:#2e2e2e;color:#fff;font-size:13px;font-family:inherit;resize:vertical;box-sizing:border-box;" placeholder="z.B. &quot;Setze den Kurs online und begrenzte Mitgliederzahl auf 25&quot;"></textarea>
          <button id="ilias-btn-dialog" class="ilias-filler-btn ilias-filler-btn-primary" style="margin-top:6px;">💬 Ausführen</button>
          <div id="ilias-dialog-result" style="display:none;margin-top:8px;font-size:13px;color:#ccc;background:#2a2a2a;border:1px solid #555;border-radius:4px;padding:8px;white-space:pre-wrap;line-height:1.6;"></div>
        </div>` : ''}

        <!-- E-Mail: erst nach Klick sichtbar -->
        <button id="ilias-btn-show-email" class="ilias-filler-btn ilias-filler-btn-secondary" style="margin-top:10px;${objectType === 'pruefungssetup' ? '' : 'display:none;'}">✉️ E-Mail-Abschnitt anzeigen</button>
        <div id="ilias-audit-email-wrap" style="display:none;margin-top:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <div style="font-size:12px;color:#aaa;text-transform:uppercase;letter-spacing:0.04em;">E-Mail-Abschnitt (Manageapp)</div>
            <button id="ilias-btn-copy-email" style="background:none;border:none;color:#aaa;font-size:13px;cursor:pointer;padding:0;">📋 kopieren</button>
          </div>
          <div id="ilias-audit-email" data-cf-roh style="font-size:13px;color:#ccc;background:#2a2a2a;border:1px solid #555;border-radius:4px;padding:8px;max-height:220px;overflow-y:auto;white-space:pre-wrap;line-height:1.6;font-family:monospace;"></div>
        </div>
      </div>
    </div>

    <!-- Datei Tab -->
    <div class="ilias-filler-tab-panel" id="ilias-tab-datei">
      <div class="ilias-filler-hint">
        📄 Dateien (.txt, .md, .html, .docx, .pdf) in den aktiven ILIAS-Editor einfügen.
      </div>
      <!-- File input versteckt, wird per JS getriggert -->
      <input type="file" id="ilias-file-upload" accept=".txt,.md,.html,.htm,.docx,.pdf"
        style="position:absolute;left:-9999px;opacity:0;width:1px;height:1px;">
      <!-- Sichtbarer Upload-Button -->
      <div id="ilias-file-drop-zone" style="
        border: 2px dashed #555;
        border-radius: 6px;
        padding: 20px 12px;
        text-align: center;
        cursor: pointer;
        color: #aaa;
        font-size: 13px;
        margin-bottom: 8px;
        transition: border-color 0.2s, color 0.2s;
      ">
        <div style="font-size:24px;margin-bottom:6px;">📂</div>
        <div>Klicken zum Auswählen</div>
        <div style="font-size:12px;margin-top:4px;color:#aaa;">.txt · .md · .html · .docx</div>
      </div>
      <div id="ilias-file-name" style="font-size:13px;color:#aaa;margin-bottom:8px;text-align:center;min-height:16px;"></div>
      <button id="ilias-btn-insert-file" class="ilias-filler-btn ilias-filler-btn-secondary" disabled
        style="opacity:0.5;">📄 Datei einfügen</button>
    </div>

  </div>

  <div id="ilias-filler-status" class="ilias-filler-status info">Bereit. Objekttyp: ${typeLabel}</div>
</div>`;
  }

  // ---- Panel CSS ----
  function getPanelCSS() {
    return `
/* ILIAS Content Filler Panel — dunkler Grundton mit Farben der Uni Köln (#005176, #009dcc, #ea564f) */

#ilias-filler-toggle {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 99998;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  border: none;
  background: #005176;
  color: #ffffff;
  font-size: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  box-shadow: 0 3px 12px rgba(0,0,0,0.4);
  transition: background 0.2s;
}
#ilias-filler-toggle:hover { background: #00669a; }

#ilias-filler-panel {
  position: fixed;
  top: 80px;
  right: 16px;
  z-index: 99999;
  width: 370px;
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
  font-family: 'Albert Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
  font-size: 14px;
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
  background: #005176;
  border-bottom: 1px solid #005176;
  border-radius: 7px 7px 0 0;
  flex-shrink: 0;
  cursor: grab;
}
#ilias-filler-header:active { cursor: grabbing; }
.ilias-filler-title { font-weight: 600; font-size: 15px; color: #ffffff; display: flex; align-items: center; gap: 7px; }
#ilias-filler-close {
  background: none;
  border: none;
  color: #cfe9f5;
  cursor: pointer;
  font-size: 16px;
  display: flex;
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
  font-size: 13px;
  color: #aaa;
  border-bottom: 2px solid transparent;
  transition: all 0.15s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}
.ilias-filler-tab .cf-ic { font-size: 18px; transition: color 0.15s; }
.ilias-filler-tab:hover .cf-ic { color: #7fd0ea; }
.ilias-filler-tab.active .cf-ic { color: #009dcc; }
.ilias-filler-tab:hover { background: #3a3a3a; color: #fff; }
.ilias-filler-tab.active {
  color: #ffffff;
  border-bottom-color: #009dcc;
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
  font-size: 13px;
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
  font-size: 14px;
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
  font-size: 13px;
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
  border-color: #009dcc;
  background: #272727;
}
.ilias-filler-textarea::placeholder { color: #999; }

.ilias-filler-file-input {
  display: block;
  width: 100%;
  margin-bottom: 8px;
  font-size: 13px;
  color: #ccc;
}

.ilias-filler-btn {
  display: block;
  width: 100%;
  padding: 9px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: background 0.15s;
  margin-top: 4px;
}
.ilias-filler-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.ilias-filler-btn-primary {
  background: #005176;
  color: #ffffff;
}
.ilias-filler-btn-primary:hover:not(:disabled) { background: #00669a; }
.ilias-filler-btn-secondary {
  background: #4a4a4a;
  color: #ffffff;
  box-shadow: inset 0 0 0 1px #009dcc;
}
.ilias-filler-btn-secondary:hover:not(:disabled) { background: #5a5a5a; }

#ilias-filler-status {
  padding: 8px 14px;
  font-size: 13px;
  border-top: 1px solid #555;
  min-height: 32px;
  flex-shrink: 0;
  line-height: 1.6;
  white-space: pre-line;
  word-break: break-word;
  color: #ccc;
  background: #2e2e2e;
}
.ilias-filler-status.success { color: #4fd1b5; background: #243230; }
.ilias-filler-status.error   { color: #ff8f7a; background: #3a2a28; }
.ilias-filler-status.warn    { color: #f4e66a; background: #33321f; }
.ilias-filler-status.info    { color: #ccc;    background: #2e2e2e; }

.ilias-filler-hint {
  background: #333;
  border-left: 3px solid #888;
  border-radius: 3px;
  padding: 7px 10px;
  font-size: 13px;
  color: #bbb;
  margin-bottom: 8px;
  line-height: 1.6;
}

/* Schrift überall übernehmen (Knöpfe/Felder erben sie sonst nicht) */
#ilias-filler-panel button, #ilias-filler-panel input,
#ilias-filler-panel select, #ilias-filler-panel textarea { font-family: inherit; }

/* Icons (content/icons.js) */
.cf-ic { width: 1em; height: 1em; vertical-align: -0.125em; flex-shrink: 0; }
.ilias-filler-btn { display: flex; align-items: center; justify-content: center; gap: 7px; }
.cf-ic.ok     { color: #4fd1b5; }
.cf-ic.warn   { color: #f4e66a; }
.cf-ic.err    { color: #ff8f7a; }
.cf-ic.run, .cf-ic.akzent { color: #009dcc; }
`;
  }

})();
