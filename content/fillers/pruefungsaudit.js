// content/fillers/pruefungsaudit.js
// Liest ILIAS 9 Testeinstellungen aus und generiert Qualitätssicherungs-Dokumentation

const PruefungsAudit = (() => {

  function setStatus(msg) {
    if (window.ILIASFillerPanel && window.ILIASFillerPanel.setStatus) {
      window.ILIASFillerPanel.setStatus(msg);
    }
  }

  // ── DOM-Helfer ────────────────────────────────────────────────────────────

  function findCheckboxState(labelText) {
    const inputs = document.querySelectorAll('input[type="checkbox"]');
    for (const cb of inputs) {
      const label = document.querySelector(`label[for="${cb.id}"]`) ||
                    cb.closest('label') || cb.parentElement;
      if (label && label.textContent.trim().includes(labelText)) {
        return cb.checked;
      }
    }
    return null; // nicht gefunden
  }

  function findRadioSelected(labelTexts) {
    // Gibt den Label-Text des selektierten Radio zurück
    const radios = document.querySelectorAll('input[type="radio"]');
    for (const r of radios) {
      if (!r.checked) continue;
      const label = document.querySelector(`label[for="${r.id}"]`) ||
                    r.closest('label') || r.parentElement;
      if (!label) continue;
      const text = label.textContent.trim();
      for (const candidate of labelTexts) {
        if (text.includes(candidate)) return candidate;
      }
      return text; // Roh-Label falls kein Match
    }
    return null;
  }

  function findInputValue(labelText) {
    // Sucht ein Input/Select per Label-Text
    const labels = document.querySelectorAll('label');
    for (const label of labels) {
      if (!label.textContent.includes(labelText)) continue;
      const forId = label.getAttribute('for');
      const input = forId
        ? document.getElementById(forId)
        : label.parentElement?.querySelector('input, select');
      if (input && input.value !== undefined) return input.value.trim();
    }
    return null;
  }

  function findInputValueInSection(sectionLabelText, inputType) {
    // Sucht Input innerhalb einer .il-section-input die das Label enthält
    const sections = document.querySelectorAll('.il-section-input, .form-group');
    for (const section of sections) {
      const lbl = section.querySelector('label');
      if (!lbl || !lbl.textContent.includes(sectionLabelText)) continue;
      const inp = inputType
        ? section.querySelector(`input[type="${inputType}"], input`)
        : section.querySelector('input[type="text"], input[type="password"], input[type="number"], input');
      if (inp) return inp.value.trim();
    }
    return null;
  }

  // ── Einzelne Einstellungen auslesen ───────────────────────────────────────

  function readZugang() {
    // ILIAS speichert Datum und Uhrzeit in getrennten Inputs pro Feld.
    // Strategie: Label-Container finden, dann alle Inputs darin lesen.

    function readDateTimeFromSection(labelTexts) {
      const allLabels = document.querySelectorAll('label, .il-input-label, th, td, .form-group label, legend');
      for (const lbl of allLabels) {
        const t = lbl.textContent.trim();
        if (!labelTexts.some(lt => t === lt || t.startsWith(lt))) continue;

        // Container: nächstes Geschwister-Element oder Eltern-Container
        const containers = [
          lbl.closest('.form-group'),
          lbl.closest('tr'),
          lbl.closest('.il-section-input'),
          lbl.parentElement
        ].filter(Boolean);

        for (const container of containers) {
          const inputs = Array.from(container.querySelectorAll('input[type="text"], input[type="date"], input[type="time"], input[type="datetime-local"], input[type="number"]'))
            .filter(inp => inp.value && inp.value.trim() !== '');
          if (inputs.length >= 2) {
            // Datum + Uhrzeit zusammensetzen
            return inputs[0].value.trim() + ' ' + inputs[1].value.trim();
          }
          if (inputs.length === 1 && inputs[0].type === 'datetime-local') {
            return inputs[0].value.trim();
          }
        }
      }
      return null;
    }

    // Fallback: alle datetime-local inputs auf der Seite
    function readByDatetimeInputs() {
      const dtInputs = document.querySelectorAll('input[type="datetime-local"]');
      if (dtInputs.length >= 2) {
        return { von: dtInputs[0].value || null, bis: dtInputs[1].value || null };
      }
      if (dtInputs.length === 1) {
        return { von: dtInputs[0].value || null, bis: null };
      }
      return null;
    }

    // Fallback: Datum+Zeit-Inputs nach name-Fragment
    function readByName(nameFragment) {
      // ILIAS: name="form/input_X/input_Y/input_Z" — Datum und Zeit getrennt
      const inputs = Array.from(document.querySelectorAll('input[type="text"], input[type="date"], input[type="time"]'))
        .filter(inp => inp.name && inp.name.toLowerCase().includes(nameFragment) && inp.value);
      if (inputs.length >= 2) return inputs[0].value + ' ' + inputs[1].value;
      if (inputs.length === 1) return inputs[0].value;
      return null;
    }

    const vonLabels = ['Start', 'Zugang Anfang', 'Zugangsbeginn', 'Verfügbar ab', 'Startzeit'];
    const bisLabels = ['Ende', 'Zugang Ende', 'Zugangsende', 'Verfügbar bis', 'Endzeit'];

    let von = readDateTimeFromSection(vonLabels);
    let bis = readDateTimeFromSection(bisLabels);

    // Fallback datetime-local
    if (!von || !bis) {
      const dtFallback = readByDatetimeInputs();
      if (dtFallback) {
        von = von || dtFallback.von;
        bis = bis || dtFallback.bis;
      }
    }

    // Fallback per name
    if (!von) von = readByName('start');
    if (!bis) bis = readByName('end');

    return { von: von || null, bis: bis || null };
  }

  function readTestpasswort() {
    // ILIAS: Checkbox "Testpasswort" aktiviert → darunter Input "Passwort eingeben"
    // Strategie 1: Label "Passwort eingeben" direkt suchen
    const allLabels = document.querySelectorAll('label');
    for (const label of allLabels) {
      const t = label.textContent.trim();
      if (t.includes('Passwort eingeben') || t.includes('Testpasswort')) {
        const forId = label.getAttribute('for');
        const input = forId
          ? document.getElementById(forId)
          : label.closest('.form-group, .il-section-input, tr')
              ?.querySelector('input[type="text"], input[type="password"]');
        if (input && input.value) return input.value.trim();
      }
    }

    // Strategie 2: Sektion "Testpasswort" → Input darin
    const sections = document.querySelectorAll('.il-section-input, .form-group');
    for (const section of sections) {
      const lbl = section.querySelector('label');
      if (!lbl) continue;
      if (!lbl.textContent.includes('Testpasswort') && !lbl.textContent.includes('Passwort')) continue;
      const inp = section.querySelector('input[type="text"], input[type="password"]');
      if (inp && inp.value) return inp.value.trim();
    }

    // Strategie 3: Alle sichtbaren Text-Inputs deren value nicht leer ist
    // und die nach dem Testpasswort-Checkbox kommen
    const pwCheckbox = findCheckboxByLabel('Testpasswort');
    if (pwCheckbox) {
      const row = pwCheckbox.closest('tr, .form-group, .il-section-input');
      if (row) {
        // Nächstes sichtbares Geschwisterelement mit Input
        let sibling = row.nextElementSibling;
        while (sibling) {
          const inp = sibling.querySelector('input[type="text"], input[type="password"]');
          if (inp && inp.value) return inp.value.trim();
          sibling = sibling.nextElementSibling;
          if (sibling && sibling.querySelector('input[type="checkbox"]')) break; // nächste Einstellung
        }
      }
    }

    // Strategie 4: Fallback per name
    const pwInputs = document.querySelectorAll(
      'input[name*="passwd"], input[name*="password"], input[name*="input_22"]'
    );
    for (const inp of pwInputs) {
      if (inp.value) return inp.value.trim();
    }
    return null;
  }

  function findCheckboxByLabel(labelText) {
    const inputs = document.querySelectorAll('input[type="checkbox"]');
    for (const cb of inputs) {
      const label = document.querySelector(`label[for="${cb.id}"]`) ||
                    cb.closest('label') || cb.parentElement;
      if (label && label.textContent.trim().includes(labelText)) return cb;
    }
    return null;
  }

  function readBearbeitungsdauer() {
    // Checkbox "Bearbeitungsdauer begrenzen" → dann Stunden + Minuten
    const begrenzt = findCheckboxState('Bearbeitungsdauer begrenzen');
    if (begrenzt === false) return { begrenzt: false, stunden: null, minuten: null };
    if (begrenzt === null) return { begrenzt: null, stunden: null, minuten: null };

    let stunden = null, minuten = null;
    const groups = document.querySelectorAll('.form-group, .il-section-input');
    for (const group of groups) {
      const lbl = group.querySelector('label');
      if (!lbl) continue;
      const t = lbl.textContent.trim().toLowerCase();
      const inp = group.querySelector('input[type="number"], input[type="text"]');
      if (!inp) continue;
      if (t.includes('stunde') || t.includes('hour')) stunden = inp.value;
      if (t.includes('minute') && (t.includes('bearbeitungsdauer') || t.includes('processing'))) minuten = inp.value;
    }
    // Fallback per name
    if (!minuten) {
      const mInp = document.querySelector('input[name*="processing_time_minutes"], input[name*="time_minutes"]');
      if (mInp) minuten = mInp.value;
    }
    if (!stunden) {
      const hInp = document.querySelector('input[name*="processing_time_hours"], input[name*="time_hours"]');
      if (hInp) stunden = hInp.value;
    }
    return { begrenzt: true, stunden: stunden || '0', minuten: minuten || '?' };
  }

  function readFragenauswahl() {
    const selected = findRadioSelected(['Fest definierte Fragenauswahl', 'Zufällige Fragenauswahl', 'Zufällig']);
    if (!selected) return null;
    if (selected.includes('Fest')) return 'Fest definiert';
    if (selected.includes('Zuf')) return 'Zufällig';
    return selected;
  }

  function readDurchlaeufe() {
    const begrenzt = findCheckboxState('Anzahl von Testdurchläufen begrenzen');
    if (!begrenzt) return { begrenzt: false, max: null };

    let max = null;
    const groups = document.querySelectorAll('.form-group, .il-section-input');
    for (const group of groups) {
      const lbl = group.querySelector('label');
      if (!lbl) continue;
      const t = lbl.textContent.trim();
      if (t.includes('Maximale Anzahl von Testdurchläufen') || t.includes('Maximale Anzahl der Testdurchläufe')) {
        const inp = group.querySelector('input[type="number"], input[type="text"]');
        if (inp) { max = inp.value; break; }
      }
    }
    return { begrenzt: true, max: max || '?' };
  }

  function readPruefungsansicht() {
    const kiosk = findCheckboxState('Prüfungsansicht');
    return kiosk;
  }

  function readFragenMischen() {
    // "Fragen mischen" ist oft ein Checkbox oder Radio
    const mischen = findCheckboxState('Fragen mischen');
    if (mischen !== null) return mischen;
    // Manchmal als Radio
    const selected = findRadioSelected(['Fragen mischen', 'Reihenfolge mischen']);
    if (selected) return true;
    return null;
  }

  function readIPFilterung() {
    // IP-Filterung: Label suchen, Input-Wert lesen
    const labels = document.querySelectorAll('label');
    for (const label of labels) {
      if (!label.textContent.includes('IP-Filterung')) continue;
      const forId = label.getAttribute('for');
      const input = forId
        ? document.getElementById(forId)
        : label.parentElement?.querySelector('input[type="text"]');
      if (input) return input.value.trim() || null;
    }
    // Fallback per bekannter ID/Name
    const ipEl = document.querySelector(
      'input[name*="ip_range"], input[name*="ip_filter"], #il_ui_fw_69C671d085fd95_07332597'
    );
    if (ipEl) return ipEl.value.trim() || null;
    return null;
  }

  // ── Hauptfunktion: Alle Einstellungen lesen ───────────────────────────────

  function readAll() {
    return {
      zugang:          readZugang(),
      testpasswort:    readTestpasswort(),
      bearbeitungsdauer: readBearbeitungsdauer(),
      fragenauswahl:   readFragenauswahl(),
      durchlaeufe:     readDurchlaeufe(),
      pruefungsansicht: readPruefungsansicht(),
      fragenMischen:   readFragenMischen(),
      ipFilterung:     readIPFilterung()
    };
  }

  // ── Dokumentation generieren ───────────────────────────────────────────────

  function generateDokumentation(data) {
    const rows    = []; // { name, wert, ok }  → ok: true | false | null (= warn)
    const offen   = [];

    // ── Zugang Anfang ──
    if (data.zugang.von) {
      rows.push({ name: 'Zugang Anfang', wert: data.zugang.von, ok: true });
    } else {
      rows.push({ name: 'Zugang Anfang', wert: 'nicht eingetragen', ok: false });
      offen.push('Zugang Anfang: Bitte Startzeit eintragen (frühestens 30 Min. nach Schlüsselübergabe).');
    }

    // ── Zugang Ende ──
    if (data.zugang.bis) {
      rows.push({ name: 'Zugang Ende', wert: data.zugang.bis, ok: true });
    } else {
      rows.push({ name: 'Zugang Ende', wert: 'nicht eingetragen', ok: false });
      offen.push('Zugang Ende: Bitte Endzeit eintragen (= Teststart + Bearbeitungsdauer + 15 Min.).');
    }

    // ── Testpasswort ──
    if (data.testpasswort) {
      rows.push({ name: 'Testpasswort', wert: data.testpasswort, ok: true });
    } else {
      rows.push({ name: 'Testpasswort', wert: 'nicht gesetzt', ok: false });
      offen.push('Testpasswort: Bitte ein Testpasswort vergeben.');
    }

    // ── Bearbeitungsdauer ──
    const bd = data.bearbeitungsdauer;
    if (bd.begrenzt === true) {
      const h = parseInt(bd.stunden || '0');
      const m = parseInt(bd.minuten || '0');
      const gesamt = h * 60 + m;
      const zeitStr = h > 0 ? h + ' Std. ' + m + ' Min. (' + gesamt + ' Min.)' : m + ' Min.';
      rows.push({ name: 'Bearbeitungsdauer', wert: zeitStr, ok: true });
    } else if (bd.begrenzt === false) {
      rows.push({ name: 'Bearbeitungsdauer', wert: 'nicht begrenzt', ok: false });
      offen.push('Bearbeitungsdauer: Empfehlung — Bearbeitungsdauer begrenzen.');
    } else {
      rows.push({ name: 'Bearbeitungsdauer', wert: 'nicht ausgelesen', ok: null });
      offen.push('Bearbeitungsdauer: Bitte prüfen.');
    }

    // ── Fragenauswahl ──
    if (data.fragenauswahl) {
      rows.push({ name: 'Fragenauswahl', wert: data.fragenauswahl, ok: true });
    } else {
      rows.push({ name: 'Fragenauswahl', wert: 'nicht ausgelesen', ok: null });
      offen.push('Fragenauswahl: Bitte prüfen (Fest definiert oder Zufällig).');
    }

    // ── Testdurchläufe ──
    const dl = data.durchlaeufe;
    if (dl.begrenzt === true) {
      rows.push({ name: 'Testdurchläufe', wert: 'Max. ' + dl.max, ok: true });
    } else {
      rows.push({ name: 'Testdurchläufe', wert: 'nicht begrenzt', ok: false });
      offen.push('Testdurchläufe: Empfehlung — auf 1 Durchlauf begrenzen.');
    }

    // ── Prüfungsansicht (Kiosk) ──
    if (data.pruefungsansicht === true) {
      rows.push({ name: 'Prüfungsansicht (Kiosk)', wert: 'Aktiviert', ok: true });
    } else if (data.pruefungsansicht === false) {
      rows.push({ name: 'Prüfungsansicht (Kiosk)', wert: 'Nicht aktiviert', ok: false });
      offen.push('Prüfungsansicht: Empfehlung — Kiosk-Modus für summative Prüfungen aktivieren.');
    } else {
      rows.push({ name: 'Prüfungsansicht (Kiosk)', wert: 'nicht ausgelesen', ok: null });
    }

    // ── Fragen mischen ──
    if (data.fragenMischen === true) {
      rows.push({ name: 'Fragen mischen', wert: 'Aktiviert', ok: true });
    } else if (data.fragenMischen === false) {
      rows.push({ name: 'Fragen mischen', wert: 'Nicht aktiviert', ok: null });
    } else {
      rows.push({ name: 'Fragen mischen', wert: 'nicht ausgelesen', ok: null });
      offen.push('Fragen mischen: Bitte prüfen und ggf. aktivieren.');
    }

    // ── IP-Filterung ──
    if (data.ipFilterung) {
      rows.push({ name: 'IP-Filterung', wert: data.ipFilterung, ok: true });
    } else {
      rows.push({ name: 'IP-Filterung', wert: 'nicht eingetragen', ok: false });
      offen.push('IP-Filterung: Bitte EPC-IP-Range eintragen — Prüfung kann sonst von überall gestartet werden.');
    }

    // Volltext für Kopieren-Button (aus rows rekonstruieren)
    const volltext = rows.map(r => {
      const icon = r.ok === true ? '✔️' : r.ok === false ? '✖️' : '⚠️';
      return icon + '  ' + r.name + ': ' + r.wert;
    }).join('\n') +
    (offen.length > 0
      ? '\n\n⚠️ Offene Punkte:\n' + offen.map((p, i) => (i + 1) + '. ' + p).join('\n')
      : '');

    return { rows, volltext, offenePunkte: offen };
  }

  // ── E-Mail-Entwurf generieren ──────────────────────────────────────────────

  function generateEmailAbschnitt(data, doku) {
    const bd = data.bearbeitungsdauer;
    let dauerStr = '⚠️ nicht eingetragen';
    if (bd.begrenzt === true) {
      const h = parseInt(bd.stunden || '0');
      const m = parseInt(bd.minuten || '0');
      dauerStr = h > 0 ? `${h} Std. ${m} Min.` : `${m} Min.`;
    } else if (bd.begrenzt === false) {
      dauerStr = 'nicht begrenzt ⚠️';
    }

    const zeilen = [];

    zeilen.push('— Einstellungen des Objekts „Test" —');
    zeilen.push('');
    zeilen.push('Das Testobjekt ist online; zeitlich begrenzte Verfügbarkeit ist ausgeschaltet');
    zeilen.push('  ✔️');
    zeilen.push('  Setzen Sie den Test sofort offline, nachdem der/die letzte Studierende die Bearbeitung beendet hat.');
    zeilen.push('');
    zeilen.push('Zugang Anfang:');
    zeilen.push('  ' + (data.zugang.von || '[BITTE EINTRAGEN]'));
    zeilen.push('');
    zeilen.push('Zugang Ende:');
    zeilen.push('  ' + (data.zugang.bis || '[BITTE EINTRAGEN]'));
    zeilen.push('');
    zeilen.push('Testpasswort:');
    zeilen.push('  ' + (data.testpasswort || '[BITTE EINTRAGEN]'));
    zeilen.push('');
    zeilen.push('Bearbeitungsdauer:');
    zeilen.push('  ' + dauerStr);
    zeilen.push('');

    if (doku.offenePunkte.length > 0) {
      zeilen.push('Änderung / Empfehlung / Hinweis:');
      doku.offenePunkte.forEach(p => zeilen.push('  • ' + p));
    } else {
      zeilen.push('Änderung / Empfehlung / Hinweis:');
      zeilen.push('  Alle geprüften Einstellungen entsprechen unseren Empfehlungen. ✔️');
    }

    return zeilen.join('\n');
  }

  // ── Kurs-Einstellungen auslesen ───────────────────────────────────────────

  function readKursAll() {
    // Direkte name-basierte Abfragen — exakt aus DOM-Analyse
    function cb(name) {
      const el = document.querySelector(`input[name="${name}"]`);
      return el ? el.checked : null;
    }
    function val(name) {
      const el = document.querySelector(`input[name="${name}"], textarea[name="${name}"]`);
      return el ? (el.value || '').trim() : null;
    }

    return {
      online:              cb('activation_online'),
      immerSichtbar:       cb('activation_visibility'),
      zeitraumGesetzt:     val('access_period[start]'),
      einschreibePasswort: val('subscription_password'),
      beitrittPerLink:     cb('reg_code_enabled'),
      einschreibeZeitraum: val('subscription_period[start]'),
      mitgliederBegrenzt:  cb('subscription_membership_limitation'),
      maxMitglieder:       val('subscription_max'),
      mitgliederGalerie:   cb('show_members'),
      begruesungsmail:     cb('auto_notification'),
      titel:               val('title'),
    };
  }

  function generateKursDoku(data) {
    const rows = [];
    const offen = [];

    // Online-Status — häufigster Supportfall
    if (data.online === true) {
      rows.push({ name: 'Online-Status', wert: 'Online', ok: true });
    } else if (data.online === false) {
      rows.push({ name: 'Online-Status', wert: 'Offline', ok: false });
      offen.push('Kurs ist offline — Studierende haben keinen Zugriff.');
    } else {
      rows.push({ name: 'Online-Status', wert: 'nicht ausgelesen', ok: null });
    }

    // Sichtbarkeit
    if (data.immerSichtbar === true) {
      rows.push({ name: 'Immer sichtbar', wert: 'Ja', ok: true });
    } else if (data.immerSichtbar === false) {
      rows.push({ name: 'Immer sichtbar', wert: 'Nein', ok: null });
    } else {
      rows.push({ name: 'Immer sichtbar', wert: 'nicht ausgelesen', ok: null });
    }

    // Verfügbarkeitszeitraum
    if (data.zeitraumGesetzt && data.zeitraumGesetzt !== 'false') {
      rows.push({ name: 'Verfügbarkeitszeitraum', wert: data.zeitraumGesetzt, ok: true });
    } else {
      rows.push({ name: 'Verfügbarkeitszeitraum', wert: 'Nicht gesetzt', ok: null });
    }

    // Einschreibung
    if (data.einschreibePasswort && data.einschreibePasswort !== 'false') {
      rows.push({ name: 'Einschreibepasswort', wert: data.einschreibePasswort, ok: true });
    } else {
      rows.push({ name: 'Einschreibepasswort', wert: 'Keines gesetzt', ok: null });
    }

    if (data.beitrittPerLink === true) {
      rows.push({ name: 'Beitritt per Link', wert: 'Aktiviert', ok: true });
    } else {
      rows.push({ name: 'Beitritt per Link', wert: 'Deaktiviert', ok: null });
    }

    if (data.einschreibeZeitraum && data.einschreibeZeitraum !== 'false') {
      rows.push({ name: 'Zeitlich begrenzter Beitritt', wert: data.einschreibeZeitraum, ok: true });
    } else {
      rows.push({ name: 'Zeitlich begrenzter Beitritt', wert: 'Nicht gesetzt', ok: null });
    }

    // Mitglieder
    if (data.mitgliederBegrenzt === true) {
      rows.push({ name: 'Mitgliederbegrenzung', wert: 'Max. ' + (data.maxMitglieder || '?'), ok: true });
    } else {
      rows.push({ name: 'Mitgliederbegrenzung', wert: 'Keine', ok: null });
    }

    rows.push({ name: 'Mitgliedergalerie', wert: data.mitgliederGalerie ? 'Sichtbar' : 'Ausgeblendet', ok: data.mitgliederGalerie });
    rows.push({ name: 'Begrüßungsmail', wert: data.begruesungsmail ? 'Aktiv' : 'Inaktiv', ok: data.begruesungsmail });

    const volltext = rows.map(r => {
      const icon = r.ok === true ? '✔️' : r.ok === false ? '✖️' : '⚠️';
      return icon + '  ' + r.name + ': ' + r.wert;
    }).join('\n') +
    (offen.length > 0 ? '\n\nOffene Punkte:\n' + offen.map((p, i) => (i+1) + '. ' + p).join('\n') : '');

    return { rows, volltext, offenePunkte: offen };
  }

  // ── Buchungspool-Einstellungen auslesen ───────────────────────────────────

  function readBuchungspoolAll() {
    function cb(name) {
      const el = document.querySelector(`input[name="${name}"]`);
      return el ? el.checked : null;
    }
    function val(name) {
      const el = document.querySelector(`input[name="${name}"], textarea[name="${name}"]`);
      return el ? (el.value || '').trim() : null;
    }

    return {
      online:          cb('online'),
      erinnerungAktiv: cb('rmd'),
      erinnerungTage:  val('rmd_day'),
      buchungsLimit:   val('limit'),
      oeffentlich:     cb('public'),
      mitteilungen:    cb('messages'),
      titel:           val('title'),
    };
  }

  function generateBuchungspoolDoku(data) {
    const rows = [];
    const offen = [];

    // Online — häufigster Supportfall
    if (data.online === true) {
      rows.push({ name: 'Online-Status', wert: 'Online', ok: true });
    } else if (data.online === false) {
      rows.push({ name: 'Online-Status', wert: 'Offline', ok: false });
      offen.push('Buchungspool ist offline — Buchungen nicht möglich.');
    } else {
      rows.push({ name: 'Online-Status', wert: 'nicht ausgelesen', ok: null });
    }

    // Erinnerung
    if (data.erinnerungAktiv === true) {
      rows.push({ name: 'Erinnerungsmail', wert: data.erinnerungTage + ' Tag(e) vorher', ok: true });
    } else {
      rows.push({ name: 'Erinnerungsmail', wert: 'Deaktiviert', ok: null });
    }

    // Buchungslimit
    if (data.buchungsLimit && data.buchungsLimit !== 'false' && data.buchungsLimit !== '0') {
      rows.push({ name: 'Buchungslimit', wert: data.buchungsLimit + ' pro Benutzer', ok: true });
    } else {
      rows.push({ name: 'Buchungslimit', wert: 'Kein Limit', ok: null });
    }

    // Öffentlich
    if (data.oeffentlich === true) {
      rows.push({ name: 'Buchungen öffentlich', wert: 'Alle sehen alle Buchungen', ok: null });
    } else {
      rows.push({ name: 'Buchungen öffentlich', wert: 'Nur eigene Buchungen sichtbar', ok: true });
    }

    // Mitteilungen
    rows.push({ name: 'Mitteilungen', wert: data.mitteilungen ? 'Aktiv' : 'Inaktiv', ok: data.mitteilungen });

    const volltext = rows.map(r => {
      const icon = r.ok === true ? '✔️' : r.ok === false ? '✖️' : '–';
      return icon + '  ' + r.name + ': ' + r.wert;
    }).join('\n') +
    (offen.length > 0 ? '\n\nOffene Punkte:\n' + offen.map((p, i) => (i+1) + '. ' + p).join('\n') : '');

    return { rows, volltext, offenePunkte: offen };
  }

  // ── Buchungsplan-Einstellungen auslesen ───────────────────────────────────

  function readBuchungsplanAll() {
    function val(name) {
      const el = document.querySelector(`input[name="${name}"], textarea[name="${name}"]`);
      return el ? (el.value || '').trim() : null;
    }
    return {
      titel:    val('title'),
      deadline: val('deadline'),
      von:      val('from'),
      bis:      val('to'),
    };
  }

  function generateBuchungsplanDoku(data) {
    const rows = [];
    const offen = [];

    rows.push({ name: 'Titel', wert: data.titel || '–', ok: !!data.titel });

    if (data.von && data.von !== 'false') {
      rows.push({ name: 'Start', wert: data.von, ok: true });
    } else {
      rows.push({ name: 'Start', wert: 'Nicht gesetzt', ok: false });
      offen.push('Startdatum fehlt.');
    }

    if (data.bis && data.bis !== 'false') {
      rows.push({ name: 'Ende', wert: data.bis, ok: true });
    } else {
      rows.push({ name: 'Ende', wert: 'Nicht gesetzt', ok: false });
      offen.push('Enddatum fehlt.');
    }

    if (data.deadline) {
      rows.push({ name: 'Buchungsdeadline', wert: data.deadline + ' Std. vor Termin', ok: true });
    } else {
      rows.push({ name: 'Buchungsdeadline', wert: 'Nicht gesetzt', ok: null });
    }

    const volltext = rows.map(r => {
      const icon = r.ok === true ? '✔️' : r.ok === false ? '✖️' : '–';
      return icon + '  ' + r.name + ': ' + r.wert;
    }).join('\n') +
    (offen.length > 0 ? '\n\nOffene Punkte:\n' + offen.map((p, i) => (i+1) + '. ' + p).join('\n') : '');

    return { rows, volltext, offenePunkte: offen };
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  function run(objekttyp) {
    const typ = objekttyp || (window.ILIASDetector ? ILIASDetector.getObjectType() : null);

    if (typ === 'kurs') {
      setStatus('⏳ Lese Kurs-Einstellungen aus…');
      try {
        const data = readKursAll();
        const doku = generateKursDoku(data);
        setStatus('✅ Kurs-Einstellungen ausgelesen.');
        return { data, doku, email: null, typ: 'kurs' };
      } catch(e) {
        setStatus('❌ Fehler: ' + e.message);
        return null;
      }
    }

    if (typ === 'buchungsplan') {
      setStatus('⏳ Lese Zeitplan-Einstellungen aus…');
      try {
        const data = readBuchungsplanAll();
        const doku = generateBuchungsplanDoku(data);
        setStatus('✅ Zeitplan ausgelesen.');
        return { data, doku, email: null, typ: 'buchungsplan' };
      } catch(e) {
        setStatus('❌ Fehler: ' + e.message);
        return null;
      }
    }

    if (typ === 'buchungspool') {
      setStatus('⏳ Lese Buchungspool-Einstellungen aus…');
      try {
        const data = readBuchungspoolAll();
        const doku = generateBuchungspoolDoku(data);
        setStatus('✅ Buchungspool-Einstellungen ausgelesen.');
        return { data, doku, email: null, typ: 'buchungspool' };
      } catch(e) {
        setStatus('❌ Fehler: ' + e.message);
        return null;
      }
    }

    // Default: Prüfungssetup
    setStatus('⏳ Lese Prüfungseinstellungen aus…');
    try {
      const data = readAll();
      const doku = generateDokumentation(data);
      const email = generateEmailAbschnitt(data, doku);
      setStatus('✅ Einstellungen ausgelesen.');
      return { data, doku, email, typ: 'pruefungssetup' };
    } catch (e) {
      setStatus('❌ Fehler beim Auslesen: ' + e.message);
      return null;
    }
  }

  return { run };
})();

window.PruefungsAudit = PruefungsAudit;
