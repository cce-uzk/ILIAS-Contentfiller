// content/fillers/aufgabe.js
// Befüllt ILIAS Übungsmodul-Aufgaben (ILIAS 8 + 9)

const AufgabeFiller = (() => {

  function setStatus(msg) {
    if (window.ILIASFillerPanel && window.ILIASFillerPanel.setStatus) {
      window.ILIASFillerPanel.setStatus(msg);
    }
  }

  function waitForElement(selector, timeout = 6000) {
    return new Promise((resolve, reject) => {
      const el = document.querySelector(selector);
      if (el) { resolve(el); return; }
      const start = Date.now();
      const obs = new MutationObserver(() => {
        const found = document.querySelector(selector);
        if (found) { obs.disconnect(); resolve(found); return; }
        if (Date.now() - start > timeout) { obs.disconnect(); reject(new Error(`Timeout: ${selector}`)); }
      });
      obs.observe(document.body, { subtree: true, childList: true });
    });
  }

  /**
   * Setzt den Titel der Aufgabe.
   */
  function setTitle(title) {
    if (!title) return false;
    const selectors = [
      'input[name="title"]',
      '#title',
      '.il-standard-form input[name="title"]',
      'input[id="title"]'
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        el.value = title;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }
    }
    return false;
  }

  /**
   * Setzt die Beschreibung via TinyMCE (ILIAS 8).
   */
  function fillViaTinyMCE(content) {
    if (typeof tinymce === 'undefined') return false;
    const editors = tinymce.editors;
    if (!editors || editors.length === 0) return false;
    const editor = tinymce.activeEditor || editors[0];
    editor.setContent(content);
    editor.fire('change');
    return true;
  }

  /**
   * Setzt die Beschreibung via Textarea/contenteditable (ILIAS 8+9 Fallback).
   */
  function fillViaTextarea(content) {
    const selectors = [
      '#ilias-wysiwyg-editor',
      'textarea[name="desc"]',
      'textarea[name="description"]',
      'textarea[name="instruction"]',
      '.il-standard-form textarea',
      '[contenteditable="true"]',
      'textarea'
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        if (el.getAttribute('contenteditable') === 'true') {
          el.innerHTML = content;
        } else {
          el.value = content;
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        setStatus(`✅ Aufgabenbeschreibung eingefügt (${sel}).`);
        return true;
      }
    }
    return false;
  }

  /**
   * ILIAS 9 Block-Editor Strategie.
   */
  function fillViaILIAS9(content) {
    const pageEditor = document.querySelector('.il-page-cont-editor');
    if (!pageEditor) return false;
    const editable = pageEditor.querySelector('[contenteditable="true"]');
    if (!editable) return false;
    editable.innerHTML = content;
    editable.dispatchEvent(new Event('input', { bubbles: true }));
    setStatus('✅ Aufgabenbeschreibung in ILIAS 9 Editor eingefügt.');
    return true;
  }

  /**
   * Hauptfunktion.
   * @param {string} content - HTML-Inhalt der Aufgabenbeschreibung
   */
  async function fill(content) {
    setStatus('⏳ Füge Aufgabenbeschreibung ein…');

    // Versuche Titel aus erstem <h2> zu extrahieren und ins Titelfeld zu setzen
    const titleMatch = content.match(/<h[12][^>]*>(.*?)<\/h[12]>/i);
    if (titleMatch) {
      const plainTitle = titleMatch[1].replace(/<[^>]+>/g, '').trim();
      if (setTitle(plainTitle)) {
        setStatus('⏳ Titel gesetzt, füge Beschreibung ein…');
      }
    }

    // Strategie 1: TinyMCE (ILIAS 8)
    if (fillViaTinyMCE(content)) {
      setStatus('✅ Aufgabenbeschreibung eingefügt (TinyMCE).');
      return;
    }

    // Strategie 2: ILIAS 9 Block-Editor
    if (fillViaILIAS9(content)) return;

    // Strategie 3: Warte auf TinyMCE
    setStatus('⏳ Warte auf Editor…');
    try {
      await waitForElement('.mce-container, .tox-editor-container', 5000);
      if (fillViaTinyMCE(content)) {
        setStatus('✅ Aufgabenbeschreibung eingefügt (TinyMCE, verzögert).');
        return;
      }
    } catch (_) {}

    // Strategie 4: Textarea Fallback
    if (fillViaTextarea(content)) return;

    setStatus('❌ Kein Aufgaben-Editor gefunden. Bitte den Bearbeitungsmodus öffnen.');
  }

  return { fill };
})();

window.AufgabeFiller = AufgabeFiller;
