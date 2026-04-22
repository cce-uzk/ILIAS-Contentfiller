// content/fillers/test.js
// Befüllt ILIAS Test-Frageneditor (Single/Multiple Choice, ILIAS 8 + 9)

const TestFiller = (() => {

  function setStatus(msg) {
    if (window.ILIASFillerPanel && window.ILIASFillerPanel.setStatus) {
      window.ILIASFillerPanel.setStatus(msg);
    }
  }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function waitForElement(selector, timeout = 6000) {
    return new Promise((resolve, reject) => {
      const el = document.querySelector(selector);
      if (el) { resolve(el); return; }
      const start = Date.now();
      const obs = new MutationObserver(() => {
        const found = document.querySelector(selector);
        if (found) { obs.disconnect(); resolve(found); return; }
        if (Date.now() - start > timeout) { obs.disconnect(); reject(new Error('Timeout: ' + selector)); }
      });
      obs.observe(document.body, { subtree: true, childList: true });
    });
  }

  // ── JSON-Parser ──────────────────────────────────────────────────────────
  // Sucht aggressiv nach JSON — auch wenn die KI Text davor/dahinter schreibt

  function parseQuestionJSON(content) {
    if (!content) return null;
    const text = content.trim();

    // Strategie 1: Gesamter Text ist JSON
    try {
      const parsed = JSON.parse(text);
      if (parsed.question && parsed.answers) return parsed;
    } catch (_) {}

    // Strategie 2: JSON in ```json ... ``` Block
    const mdMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (mdMatch) {
      try {
        const parsed = JSON.parse(mdMatch[1].trim());
        if (parsed.question && parsed.answers) return parsed;
      } catch (_) {}
    }

    // Strategie 3: Erstes vollständiges { ... } im Text
    // Findet auch JSON das von Erklärungs-Text umgeben ist
    let depth = 0, start = -1;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '{') {
        if (depth === 0) start = i;
        depth++;
      } else if (text[i] === '}') {
        depth--;
        if (depth === 0 && start !== -1) {
          try {
            const candidate = text.slice(start, i + 1);
            const parsed = JSON.parse(candidate);
            if (parsed.question && parsed.answers) return parsed;
          } catch (_) {}
          start = -1;
        }
      }
    }

    return null;
  }

  // ── Fragetext setzen ─────────────────────────────────────────────────────
  // WICHTIG: Immer nur questionData.question übergeben, NIE den Roh-Content!

  function setQuestionTextViaTinyMCE(text) {
    try {
      if (typeof tinymce !== 'undefined' && tinymce.editors.length > 0) {
        tinymce.editors[0].setContent(`<p>${text}</p>`);
        tinymce.editors[0].fire('change');
        return true;
      }
    } catch(e) {}
    return false;
  }

  function setQuestionTextViaIframe(text) {
    const selectors = ['.tox-edit-area__iframe', 'iframe[id*="question"]', 'iframe[id*="mce"]'];
    for (const sel of selectors) {
      const iframe = document.querySelector(sel);
      if (!iframe) continue;
      try {
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        if (!doc.body) continue;
        doc.body.innerHTML = `<p>${text}</p>`;
        doc.body.dispatchEvent(new Event('input', { bubbles: true }));
        if (typeof tinymce !== 'undefined' && tinymce.editors.length > 0) {
          tinymce.editors[0].setContent(`<p>${text}</p>`);
          tinymce.editors[0].fire('change');
        }
        return true;
      } catch(e) { continue; }
    }
    return false;
  }

  function setQuestionTextViaDom(text) {
    const selectors = ['textarea[name="question"]', '#question_text', 'textarea[id*="question"]'];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        el.value = text;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      }
    }
    return false;
  }

  // ── Antwortfelder befüllen ───────────────────────────────────────────────

  function findAddButton() {
    const selectors = [
      '.multiplechoice_add',
      '.singlechoice_add',
      '[id^="add_choice"]',
      'a[aria-label="Hinzufügen"]',
      '.btn-link[aria-label*="fügen"]',
      'input[name="cmd[addchoice]"]',
      'input[name="cmd[addChoice]"]',
      'input[value*="Antwort"]',
    ];
    for (const sel of selectors) {
      const btn = document.querySelector(sel);
      if (btn) return btn;
    }
    return null;
  }

  function findAnswerInputs() {
    // ILIAS 9: Antwortfelder haben name="choice[answer][N]"
    // Punktefelder haben name="choice[points][N]" — ausschließen!
    // Mehrzeilige Antworten: textarea statt input

    // Strategie 1: Direkt per name-Attribut — einzeilig (input)
    const byNameInput = document.querySelectorAll(
      'input[name*="choice[answer]"], input[name*="answer_text"], input[name*="answers[text]"]'
    );
    if (byNameInput.length > 0) return Array.from(byNameInput);

    // Strategie 2: Direkt per name-Attribut — mehrzeilig (textarea)
    const byNameTextarea = document.querySelectorAll(
      'textarea[name*="choice[answer]"], textarea[name*="answer_text"], textarea[name*="answers[text]"]'
    );
    if (byNameTextarea.length > 0) return Array.from(byNameTextarea);

    // Strategie 3: td.ilValignTop — einzeilig, ohne Punktefelder
    const allInputs = document.querySelectorAll('td.ilValignTop input[type="text"]');
    const filteredInputs = Array.from(allInputs).filter(el =>
      !el.name.includes('points') &&
      !el.name.includes('point') &&
      !el.classList.contains('text-right') &&
      !el.name.includes('correct')
    );
    if (filteredInputs.length > 0) return filteredInputs;

    // Strategie 4: td.ilValignTop — mehrzeilig (textarea), ohne Punktefelder
    const allTextareas = document.querySelectorAll('td.ilValignTop textarea');
    const filteredTextareas = Array.from(allTextareas).filter(el =>
      !el.name.includes('points') &&
      !el.name.includes('point') &&
      !el.name.includes('correct')
    );
    if (filteredTextareas.length > 0) return filteredTextareas;

    // Strategie 5: Alle Textareas in der Antworttabelle (scwzd)
    const inTable = document.querySelectorAll(
      'tbody.scwzd textarea:not([name*="point"]):not([name*="correct"]), ' +
      'tbody.scwzd input[type="text"]:not([name*="point"]):not([name*="correct"])'
    );
    if (inTable.length > 0) return Array.from(inTable);

    // Strategie 6: TinyMCE iframes als Antwortfelder (ILIAS 9 mehrzeilig)
    // Jedes Antwortfeld hat seinen eigenen TinyMCE-Editor
    const answerIframes = document.querySelectorAll(
      'td.ilValignTop .tox-edit-area__iframe, ' +
      'td.ilValignTop .tox-tinymce iframe, ' +
      '.scwzd td .tox-edit-area__iframe'
    );
    if (answerIframes.length > 0) return Array.from(answerIframes);

    // Strategie 7: Alle TinyMCE-Instanzen ab Index 1
    // (Index 0 = Fragetext-Editor, ab 1 = Antwort-Editoren)
    if (typeof tinymce !== 'undefined' && tinymce.editors.length > 1) {
      return tinymce.editors.slice(1).map(ed => ({ _tinymceEditor: ed }));
    }

    return [];
  }

  // Hilfsfunktion: Wert in ein Feld setzen — input, textarea, iframe oder TinyMCE-Instanz
  function setFieldValue(field, value) {
    // TinyMCE-Instanz direkt (aus tinymce.editors[N])
    if (field && field._tinymceEditor) {
      try {
        field._tinymceEditor.setContent(`<p>${value}</p>`);
        field._tinymceEditor.fire('change');
      } catch(e) {}
      return;
    }

    if (!field || !field.tagName) return;

    if (field.tagName === 'IFRAME') {
      // TinyMCE iframe — body direkt beschreiben
      try {
        const doc = field.contentDocument || field.contentWindow.document;
        if (doc && doc.body) {
          doc.body.innerHTML = `<p>${value}</p>`;
          doc.body.dispatchEvent(new Event('input', { bubbles: true }));
        }
        // Auch TinyMCE-Instanz über iframe-window ansprechen
        const iframeWin = field.contentWindow;
        if (iframeWin && iframeWin.tinymce && iframeWin.tinymce.activeEditor) {
          iframeWin.tinymce.activeEditor.setContent(`<p>${value}</p>`);
          iframeWin.tinymce.activeEditor.fire('change');
        }
      } catch(e) {}
    } else {
      // input oder textarea
      field.value = value;
      field.dispatchEvent(new Event('input',  { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  async function ensureAnswerFields(needed) {
    let inputs = findAnswerInputs();
    while (inputs.length < needed) {
      const btn = findAddButton();
      if (!btn) {
        setStatus(`⚠️ Nur ${inputs.length} Antwortfelder gefunden — "+ Antwort" bitte manuell klicken.`);
        break;
      }
      const currentCount = inputs.length;
      btn.click();
      await sleep(700);
      const newInputs = findAnswerInputs();
      if (newInputs.length <= currentCount) break;
      inputs = newInputs;
    }
    return inputs;
  }

  function findCorrectnessControls(type) {
    if (type === 'multiple') {
      const selectors = [
        'input[type="checkbox"][name*="correct"]',
        'input[type="checkbox"][name*="choice"]',
        'input[type="checkbox"]'
      ];
      for (const sel of selectors) {
        const found = document.querySelectorAll(sel);
        if (found.length > 0) return Array.from(found);
      }
    } else {
      const selectors = [
        'input[type="radio"][name*="correct"]',
        'input[type="radio"][name*="choice"]',
        'input[type="radio"]'
      ];
      for (const sel of selectors) {
        const found = document.querySelectorAll(sel);
        if (found.length > 0) return Array.from(found);
      }
    }
    return [];
  }

  // ── Hauptfunktion ────────────────────────────────────────────────────────

  async function fill(rawContent) {
    setStatus('⏳ Verarbeite Antwort der KI…');

    // SCHRITT 1: JSON aus KI-Antwort extrahieren
    // rawContent kann Erklärungstext + JSON enthalten — wir suchen nur das JSON
    const questionData = parseQuestionJSON(rawContent);

    if (!questionData) {
      // Kein JSON gefunden
      if (rawContent.trim().startsWith('{') || rawContent.includes('"question"')) {
        setStatus('❌ Die KI hat kein gültiges JSON geliefert. Bitte Prompt nochmal absenden.');
      } else {
        // Echter Plain-Text — als Fragetext einfügen
        setStatus('⏳ Kein JSON erkannt — füge als Fragetext ein…');
        const ok = setQuestionTextViaTinyMCE(rawContent) ||
                   setQuestionTextViaIframe(rawContent) ||
                   setQuestionTextViaDom(rawContent);
        setStatus(ok ? '✅ Text eingefügt. Antworten bitte manuell ergänzen.'
                     : '❌ Kein Fragetext-Feld gefunden.');
      }
      return;
    }

    // SCHRITT 2: Nur questionData.question in den Editor — NICHT rawContent!
    setStatus('⏳ Setze Fragetext…');
    const questionText = questionData.question;
    const textOk = setQuestionTextViaTinyMCE(questionText) ||
                   setQuestionTextViaIframe(questionText) ||
                   setQuestionTextViaDom(questionText);

    if (!textOk) {
      setStatus('⏳ Warte auf Frageneditor…');
      try {
        await waitForElement('.tox-edit-area__iframe', 5000);
        setQuestionTextViaIframe(questionText);
      } catch(_) {
        setStatus('⚠️ Fragetext-Editor nicht gefunden.');
      }
    }

    if (!questionData.answers || questionData.answers.length === 0) {
      setStatus('✅ Fragetext eingefügt. Antworten bitte manuell ergänzen.');
      return;
    }

    // SCHRITT 3: Antwortfelder erzeugen und befüllen
    setStatus(`⏳ Erzeuge ${questionData.answers.length} Antwortfelder…`);
    await sleep(300);
    await ensureAnswerFields(questionData.answers.length);
    await sleep(900); // länger warten — ILIAS rendert Punktefelder verzögert nach DOM-Änderung

    const inputs = findAnswerInputs();
    if (inputs.length === 0) {
      setStatus('⚠️ Keine Antwortfelder gefunden. Bitte manuell befüllen.');
      return;
    }

    questionData.answers.forEach((answer, i) => {
      if (i < inputs.length) {
        setFieldValue(inputs[i], answer.text);
      }
    });

    // SCHRITT 4: Korrekte Antworten markieren
    setStatus('⏳ Markiere korrekte Antworten…');
    await sleep(300);

    const type = questionData.type === 'multiple' ? 'multiple' : 'single';
    const controls = findCorrectnessControls(type);
    if (controls.length > 0) {
      questionData.answers.forEach((answer, i) => {
        if (!answer.correct || i >= controls.length) return;
        controls[i].checked = true;
        controls[i].dispatchEvent(new Event('change', { bubbles: true }));
        controls[i].dispatchEvent(new Event('click',  { bubbles: true }));
      });
    }

    // SCHRITT 5: Partielles Scoring (MC) / Vollpunkte (SC)
    const totalPoints = questionData.points || 1;
    const correctCount = questionData.answers.filter(a => a.correct).length || 1;
    const partialPoint = (totalPoints / correctCount).toFixed(2);
    // Negativpunkte für falsch ausgewählte Antworten (Standard ILIAS MC-Scoring)
    const wrongPoint = (-(totalPoints / (questionData.answers.length - correctCount || 1))).toFixed(2);

    // Punktefelder nochmal frisch suchen — ILIAS rendert sie nach DOM-Änderung verzögert
    await sleep(300);
    const pointInputs = Array.from(document.querySelectorAll(
      'input[name*="choice[points]"], input[name*="points"][class*="text-right"], ' +
      'input[name*="points"].form-control'
    ));

    if (pointInputs.length > 0 && type === 'multiple') {
      // Partielles Scoring: alle Felder setzen — korrekte bekommen Pluspunkte, falsche 0
      questionData.answers.forEach((answer, i) => {
        if (pointInputs[i]) {
          pointInputs[i].value = answer.correct ? partialPoint : '0';
          pointInputs[i].dispatchEvent(new Event('input',  { bubbles: true }));
          pointInputs[i].dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    } else if (pointInputs.length > 0 && type === 'single') {
      // Single Choice: korrekte Antwort bekommt alle Punkte, Rest 0
      questionData.answers.forEach((answer, i) => {
        if (pointInputs[i]) {
          pointInputs[i].value = answer.correct ? String(totalPoints) : '0';
          pointInputs[i].dispatchEvent(new Event('input',  { bubbles: true }));
          pointInputs[i].dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    }

    // SCHRITT 6: Vorschau anzeigen
    const filledCount  = Math.min(inputs.length, questionData.answers.length);
    const preview      = questionData.answers.map(a => `${a.correct ? '✅' : '❌'} ${a.text}`).join('\n');
    const scoringInfo  = type === 'multiple'
      ? `Partielles Scoring: je ${partialPoint} Pkt. pro korrekte Auswahl`
      : `Single Choice: ${totalPoints} Pkt. für korrekte Antwort`;

    setStatus(
      `✅ Frage eingefügt:\n${preview}\n\n📊 ${scoringInfo}\nBitte speichern!`
    );
  }

  return { fill };
})();

window.TestFiller = TestFiller;
