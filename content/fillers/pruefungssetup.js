// content/fillers/pruefungssetup.js
// Setzt ILIAS 9 Testeinstellungen für summative Prüfungen (E-Klausuren)

const PruefungsSetupFiller = (() => {

  function setStatus(msg) {
    if (window.ILIASFillerPanel && window.ILIASFillerPanel.setStatus) {
      window.ILIASFillerPanel.setStatus(msg);
    }
  }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function findCheckbox(labelText) {
    const inputs = document.querySelectorAll('input[type="checkbox"]');
    for (const cb of inputs) {
      const label = document.querySelector(`label[for="${cb.id}"]`) ||
                    cb.closest('label') || cb.parentElement;
      if (label && label.textContent.trim().includes(labelText)) return cb;
    }
    return null;
  }

  function setCheckbox(labelText, checked) {
    const cb = findCheckbox(labelText);
    if (!cb) return false;
    if (cb.checked !== checked) {
      cb.checked = checked;
      cb.dispatchEvent(new Event('change', { bubbles: true }));
      cb.dispatchEvent(new Event('click',  { bubbles: true }));
    }
    return true;
  }

  function setRadio(labelText) {
    const radios = document.querySelectorAll('input[type="radio"]');
    for (const r of radios) {
      const label = document.querySelector(`label[for="${r.id}"]`) ||
                    r.closest('label') || r.parentElement;
      if (label && label.textContent.trim().includes(labelText)) {
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }
    }
    return false;
  }

  function setInput(nameFragment, value) {
    const el = document.querySelector(
      `input[name*="${nameFragment}"], select[name*="${nameFragment}"]`
    );
    if (el) {
      el.value = value;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    return false;
  }

  async function setupSummativePruefung(config = {}) {
    setStatus('⏳ Setze Prüfungseinstellungen…');
    const ok   = [];
    const todo = [];

    // ── Fragenauswahl ─────────────────────────────────────────────────────
    if (setRadio('Fest definierte Fragenauswahl'))
      ok.push('Fragenauswahl: Fest definiert');
    todo.push('Fragenauswahl: Bei Bedarf auf "Zufällige Fragenauswahl" umstellen (individuelle Entscheidung)');

    // ── Ergebnisanzeige ───────────────────────────────────────────────────
    if (setRadio('Testergebnisse mit Namen'))
      ok.push('Ergebnisse: Mit Namen (Prüfungsstandard)');

    // ── Verfügbarkeit ─────────────────────────────────────────────────────
    // Online = Standard, zeitlich begrenzte Verfügbarkeit DEAKTIVIERT
    // (Zugang wird unter "Durchführung: Zugang" geregelt)
    if (setCheckbox('Online', true))
      ok.push('Verfügbarkeit: Online');
    if (setCheckbox('Zeitlich begrenzte Verfügbarkeit', false))
      ok.push('Zeitlich begrenzte Verfügbarkeit: Deaktiviert (Zugang via Durchführung)');

    // ── Einleitung aktivieren ─────────────────────────────────────────────
    if (setCheckbox('Einleitung', true))
      ok.push('Einleitung: Aktiviert');
    todo.push('Einleitung: Prüfungsbedingungstext über "📝 Einleitungstext einfügen" Button setzen');

    // Prüfungsbedingungen-Checkbox (separate Checkbox, nicht Einleitung)
    if (setCheckbox('Prüfungsbedingungen', true))
      ok.push('Prüfungsbedingungen: Aktiviert');

    // ── Durchführung: Zugang ──────────────────────────────────────────────
    // Zufälliges Testpasswort generieren
    const woerter = [
      'baum','boot','dach','feld','flur','gras','hain','holz',
      'kern','kies','laub','moos','pfad','rain','rohr','sand',
      'seed','seil','talg','teer','wald','wehr','wein','woge'
    ];
    const passwort = woerter[Math.floor(Math.random() * woerter.length)];

    // Testpasswort: Checkbox aktivieren, dann Passwort-Input befüllen
    await sleep(500);
    let passwortSet = false;

    // Schritt 1: Checkbox aktivieren
    const pwCheckbox = document.querySelector('input[name="form/input_17/input_21"]') ||
                       document.querySelector('input[name*="input_17"][name*="input_21"]');
    if (pwCheckbox && !pwCheckbox.checked) {
      pwCheckbox.checked = true;
      pwCheckbox.dispatchEvent(new Event('change', { bubbles: true }));
      pwCheckbox.dispatchEvent(new Event('click',  { bubbles: true }));
    }

    // Schritt 2: Warten bis Passwort-Input im DOM erscheint (MutationObserver)
    const pwInput = await new Promise((resolve) => {
      // Sofort prüfen ob schon vorhanden
      const existing = document.querySelector(
        'input[name*="input_17"][name*="input_22"], ' +
        'input[name*="passwd"], input[name*="password"]'
      );
      if (existing) { resolve(existing); return; }

      // Suche in Testpasswort-Section nach Text-Input
      const findInSection = () => {
        const sections = document.querySelectorAll('.il-section-input');
        for (const section of sections) {
          const lbl = section.querySelector('label');
          if (!lbl || !lbl.textContent.includes('Testpasswort')) continue;
          const inp = section.querySelector('input[type="text"], input[type="password"]');
          if (inp) return inp;
        }
        return null;
      };

      const found = findInSection();
      if (found) { resolve(found); return; }

      // MutationObserver: warten bis DOM sich ändert
      let elapsed = 0;
      const obs = new MutationObserver(() => {
        const inp = findInSection();
        if (inp) { obs.disconnect(); resolve(inp); }
      });
      obs.observe(document.body, { subtree: true, childList: true, attributes: true });

      // Timeout nach 4 Sekunden
      setTimeout(() => { obs.disconnect(); resolve(null); }, 4000);
    });

    if (pwInput) {
      pwInput.value = passwort;
      pwInput.dispatchEvent(new Event('input',  { bubbles: true }));
      pwInput.dispatchEvent(new Event('change', { bubbles: true }));
      pwInput.focus();
      passwortSet = true;
    }

    if (passwortSet) ok.push('Testpasswort: "' + passwort + '" eingetragen');
    else ok.push('Vorschlag Testpasswort: "' + passwort + '" — bitte manuell eintragen');

    todo.push('⚠️ PFLICHT: Startzeit eintragen — frühestens 30 Min. nach Schlüsselübergabe');
    todo.push('  Beispiel: Schlüsselübergabe 10:30 Uhr → Zugang ab 11:00 Uhr');
    todo.push('Endzeit: Leer lassen — Test nach Ende manuell offline stellen');

    // IP-Filterung setzen (aus Popup-Einstellungen)
    if (config.ipRange) {
      const ipSelectors = [
        'input[name*="ip_range"]',
        'input[name*="ip_filter"]',
        'input[name*="allowedUsers"]',
        '#il_ui_fw_69C671d085fd95_07332597'
      ];
      let ipSet = false;
      for (const sel of ipSelectors) {
        const el = document.querySelector(sel);
        if (el) {
          el.value = config.ipRange;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          ipSet = true;
          break;
        }
      }
      // Fallback: per Label suchen
      if (!ipSet) {
        const labels = document.querySelectorAll('label');
        for (const label of labels) {
          if (label.textContent.includes('IP-Filterung')) {
            const forId = label.getAttribute('for');
            const input = forId
              ? document.getElementById(forId)
              : label.parentElement?.querySelector('input[type="text"]');
            if (input) {
              input.value = config.ipRange;
              input.dispatchEvent(new Event('change', { bubbles: true }));
              ipSet = true;
              break;
            }
          }
        }
      }
      if (ipSet) ok.push(`IP-Filterung: ${config.ipRange}`);
      else todo.push('IP-Filterung: Bitte manuell eintragen');
    } else {
      todo.push('IP-Filterung: IP-Range im Popup eintragen, dann erneut ausführen');
    }

    // ── Steuerung Testdurchlauf ───────────────────────────────────────────
    if (setCheckbox('Anzahl von Testdurchläufen begrenzen', true)) {
      ok.push('Testdurchläufe: Begrenzt');
      await sleep(600);
      // Strategie: Alle form-group Zeilen durchsuchen
      // Das Feld "Maximale Anzahl von Testdurchläufen" hat ein Label mit genau diesem Text
      let durchlaeufeSet = false;
      const formGroups = document.querySelectorAll('.form-group, [class*="form-group"]');
      for (const group of formGroups) {
        const labelEl = group.querySelector('label');
        if (!labelEl) continue;
        const labelText = labelEl.textContent.trim();
        if (labelText.includes('Maximale Anzahl von Testdurchläufen') ||
            labelText.includes('Maximale Anzahl der Testdurchläufe')) {
          const inp = group.querySelector('input[type="number"], input[type="text"]');
          if (inp) {
            inp.value = '1';
            inp.dispatchEvent(new Event('input',  { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
            durchlaeufeSet = true;
            break;
          }
        }
      }
      if (durchlaeufeSet) ok.push('Maximale Durchläufe: 1');
      else todo.push('Maximale Durchläufe: Bitte manuell "1" eintragen');
    }
    if (setCheckbox('Wartezeit zwischen Durchläufen erzwingen', false))
      ok.push('Wartezeit: Deaktiviert');

    // Bearbeitungsdauer begrenzen
    if (setCheckbox('Bearbeitungsdauer begrenzen', true)) {
      ok.push('Bearbeitungsdauer: Begrenzt');
      await sleep(600); // Warten bis collapsed form aufklappt
      const zielMinuten = String(config.minuten || '60');
      let minutenSet = false;
      // Suche alle Zahlenfelder die nach der Checkbox erscheinen
      // Per form-group Label präzise suchen
      const formGroups2 = document.querySelectorAll('.form-group, [class*="form-group"]');
      for (const group of formGroups2) {
        const labelEl = group.querySelector('label');
        if (!labelEl) continue;
        const labelText = labelEl.textContent.trim().toLowerCase();
        const inp = group.querySelector('input[type="number"], input[type="text"]');
        if (!inp) continue;
        if (labelText.includes('stunde') || labelText.includes('hour')) {
          inp.value = '0';
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        } else if (labelText.includes('minute') && labelText.includes('bearbeitungsdauer')) {
          inp.value = zielMinuten;
          inp.dispatchEvent(new Event('input',  { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          minutenSet = true;
        }
      }
      // Fallback: per name-Fragment
      if (!minutenSet) {
        if (setInput('processing_time_minutes', zielMinuten)) minutenSet = true;
        setInput('processing_time_hours', '0');
      }
      ok.push(minutenSet
        ? 'Bearbeitungszeit: ' + zielMinuten + ' Minuten'
        : 'Bearbeitungsdauer aktiviert — Minuten bitte manuell prüfen');
    }

    // Prüfungsansicht (Kiosk) + Unteroptionen
    if (setCheckbox('Prüfungsansicht', true)) {
      ok.push('Prüfungsansicht (Kiosk-Modus): Aktiviert');
      await sleep(400);
      // Unteroptionen: Titel des Tests + Name des Teilnehmers
      if (setCheckbox('Titel des Tests', true))
        ok.push('Prüfungsansicht: Titel des Tests aktiviert');
      if (setCheckbox('Name des Teilnehmers', true))
        ok.push('Prüfungsansicht: Name des Teilnehmers aktiviert');
    }

    // Test ID anzeigen
    if (setCheckbox('Test ID anzeigen', true))
      ok.push('Test ID anzeigen: Aktiviert');

    // ── Verhalten der Fragen ──────────────────────────────────────────────
    if (setRadio('Nur Fragentitel'))
      ok.push('Frageninfo: Nur Titel');
    if (setCheckbox('Automatisches Speichern', true)) {
      ok.push('Automatisches Speichern: Aktiviert');
      await sleep(300);
      if (setInput('autosave_ival', '30') || setInput('autosave_interval', '30'))
        ok.push('Speicherintervall: 30 Sekunden');
    }

    // Fragen mischen → bewusst als Hinweis unten, nicht automatisch setzen
    todo.push('Fragen mischen: Bitte selbst entscheiden — aktivieren für zufällige Reihenfolge');

    if (setCheckbox('Lösungshinweise', false))
      ok.push('Lösungshinweise: Deaktiviert');
    if (setCheckbox('Direkte Rückmeldung', false))
      ok.push('Direkte Rückmeldung: Deaktiviert');
    if (setRadio('Antworten während des Testdurchlaufs nicht festschreiben'))
      ok.push('Antworten festschreiben: Deaktiviert');
    if (setCheckbox('Verpflichtende Fragen', false))
      ok.push('Verpflichtende Fragen: Deaktiviert');

    // ── Funktionen für Teilnehmer ─────────────────────────────────────────
    if (setCheckbox('Verwendung vorheriger Lösungen', false))
      ok.push('Vorherige Lösungen: Deaktiviert');
    if (setCheckbox('"Test unterbrechen" anzeigen', false))
      ok.push('Test unterbrechen: Deaktiviert');
    if (setCheckbox('Fragenliste', true))
      ok.push('Fragenliste: Aktiviert');

    // Übersicht Testdurchlauf + Radio "Noch vor der ersten Frage"
    if (setCheckbox('Übersicht Testdurchlauf', true)) {
      ok.push('Übersicht Testdurchlauf: Aktiviert');
      await sleep(400);
      await sleep(400);
      // Label-Text in ILIAS 9: "Noch vor der ersten Frage anzeigen"
      if (setRadio('Noch vor der ersten Frage anzeigen') ||
          setRadio('Noch vor der ersten Frage') ||
          setCheckbox('Noch vor der ersten Frage anzeigen', true)) {
        ok.push('Übersicht: Noch vor der ersten Frage');
      } else {
        todo.push('Übersicht Testdurchlauf: "Noch vor der ersten Frage anzeigen" manuell auswählen');
      }
    }
    if (setCheckbox('Fragen markieren', true))
      ok.push('Fragen markieren: Aktiviert');

    // ── Test abschließen ──────────────────────────────────────────────────
    if (setCheckbox('Übersicht gegebener Antworten', true))
      ok.push('Antwortübersicht vor Abgabe: Aktiviert');
    todo.push('Abschließende Bemerkung: Optional — bei Bedarf manuell aktivieren');

    // ── Zusätzliche Funktionen ────────────────────────────────────────────
    if (setCheckbox('Info-Tab ausblenden', true))
      ok.push('Info-Tab: Ausgeblendet');

    // ── Zusammenfassung ───────────────────────────────────────────────────
    setStatus(
      `✅ ${ok.length} Einstellungen gesetzt:\n` +
      ok.map(s => `• ${s}`).join('\n') +
      `\n\n⚠️ Bitte noch prüfen:\n` +
      todo.map(s => `• ${s}`).join('\n') +
      '\n\n💾 Dann Speichern klicken!'
    );
  }

  /**
   * Navigiert zum Einleitungs-Unterreiter und befüllt ihn mit dem Prüfungsbedingungstext
   */
  async function insertEinleitungstext() {
    setStatus('⏳ Suche Einleitungs-Tab…');

    const pruefungsText = `<h2>Prüfungsbedingungen</h2>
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

    // Prüfen ob wir bereits auf der Einleitungsseite sind (ilTestPageGUI)
    const currentUrl = window.location.href;
    const isOnIntroPage = currentUrl.includes('ilTestPageGUI') ||
                          currentUrl.includes('introductionpage') ||
                          currentUrl.includes('editIntroduction');

    if (!isOnIntroPage) {
      // Einleitungs-Tab suchen und anklicken
      setStatus('⏳ Navigiere zur Einleitungsseite…');
      const allLinks = document.querySelectorAll('a');
      let found = false;
      for (const link of allLinks) {
        const href = link.getAttribute('href') || '';
        const text = link.textContent.trim();
        if (text === 'Einleitung' ||
            href.includes('editIntroduction') ||
            href.includes('introductionpage') ||
            href.includes('ilTestPageGUI')) {
          link.click();
          found = true;
          setStatus('⏳ Einleitungsseite lädt — bitte warten…');
          // Text in Zwischenablage kopieren als Fallback
          try {
            await navigator.clipboard.writeText(pruefungsText);
          } catch(e) {}
          setStatus('⏳ Einleitungsseite wird geladen. Sobald sie offen ist, nochmal auf "📝 Einleitungstext einfügen" klicken!');
          return;
        }
      }
      if (!found) {
        // Zwischenablage-Fallback
        try {
          await navigator.clipboard.writeText(pruefungsText);
          setStatus('📋 Text in Zwischenablage! Bitte: 1. Unterreiter "Einleitung" öffnen → 2. Textblock anklicken → 3. Strg+V');
        } catch(e) {
          setStatus('⚠️ Bitte manuell auf Unterreiter "Einleitung" klicken, dann erneut versuchen.');
        }
        return;
      }
    }

    // Wir sind auf der Einleitungsseite — direkt befüllen
    setStatus('⏳ Füge Prüfungsbedingungstext ein…');
    await sleep(800);

    // TinyMCE global
    if (typeof tinymce !== 'undefined' && tinymce.editors.length > 0) {
      tinymce.editors[0].setContent(pruefungsText);
      tinymce.editors[0].fire('change');
      setStatus('✅ Prüfungsbedingungstext eingefügt! Bitte Speichern klicken.');
      return;
    }

    // TinyMCE iframe
    const iframe = document.querySelector('.tox-edit-area__iframe');
    if (iframe) {
      try {
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        if (doc.body) {
          doc.body.innerHTML = pruefungsText;
          doc.body.dispatchEvent(new Event('input', { bubbles: true }));
          if (typeof tinymce !== 'undefined' && tinymce.editors.length > 0) {
            tinymce.editors[0].setContent(pruefungsText);
            tinymce.editors[0].fire('change');
          }
          setStatus('✅ Prüfungsbedingungstext eingefügt! Bitte Speichern klicken.');
          return;
        }
      } catch(e) {}
    }

    // Zwischenablage-Fallback
    try {
      await navigator.clipboard.writeText(pruefungsText);
      setStatus('📋 Text in Zwischenablage! Bitte: Textblock anklicken → Strg+A → Strg+V → Speichern');
    } catch(e) {
      setStatus('⚠️ Editor nicht gefunden. Bitte Textblock anklicken und erneut versuchen.');
    }
  }

  return { setupSummativePruefung, insertEinleitungstext };
})();

window.PruefungsSetupFiller = PruefungsSetupFiller;
