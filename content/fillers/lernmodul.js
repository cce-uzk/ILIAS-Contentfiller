// content/fillers/lernmodul.js
// Befüllt ILIAS-Lernmodul-Seiten (ILIAS 8 + 9)

const LernmodulFiller = (() => {

  function setStatus(msg) {
    if (window.ILIASFillerPanel && window.ILIASFillerPanel.setStatus) {
      window.ILIASFillerPanel.setStatus(msg);
    }
  }

  /**
   * Wartet auf ein DOM-Element mit MutationObserver.
   */
  function waitForElement(selector, timeout = 8000) {
    return new Promise((resolve, reject) => {
      const el = document.querySelector(selector);
      if (el) { resolve(el); return; }

      const start = Date.now();
      const obs = new MutationObserver(() => {
        const found = document.querySelector(selector);
        if (found) { obs.disconnect(); resolve(found); return; }
        if (Date.now() - start > timeout) {
          obs.disconnect();
          reject(new Error(`Element nicht gefunden: ${selector}`));
        }
      });
      obs.observe(document.body, { subtree: true, childList: true });
    });
  }

  /**
   * Setzt Inhalt in TinyMCE (ILIAS 8).
   */
  function fillViaTinyMCE(content) {
    if (typeof tinymce === 'undefined') return false;
    const editors = tinymce.editors;
    if (!editors || editors.length === 0) return false;

    const editor = tinymce.activeEditor || editors[0];
    editor.setContent(content, { format: 'raw' });
    editor.fire('change');
    setStatus('✅ Inhalt in TinyMCE-Editor eingefügt.');
    return true;
  }

  /**
   * Setzt Inhalt via TinyMCE-iframe (ILIAS 9 Standard).
   * Identisch zur KursseiteFiller-Strategie.
   */
  function fillViaTinyMCEIframe(content) {
    const selectors = [
      '.tox-edit-area__iframe',
      'iframe[id*="tinymce"]',
      'iframe[src*="tinymce"]',
      '.mce-edit-area iframe'
    ];
    for (const sel of selectors) {
      const iframes = document.querySelectorAll(sel);
      for (const iframe of iframes) {
        try {
          const doc = iframe.contentDocument || iframe.contentWindow?.document;
          if (!doc) continue;
          const body = doc.querySelector('body#tinymce, body[contenteditable="true"], body');
          if (!body) continue;
          body.innerHTML = content;
          body.dispatchEvent(new Event('input', { bubbles: true }));
          // TinyMCE-Instanz im iframe ansprechen
          const iframeWin = iframe.contentWindow;
          if (iframeWin?.tinymce?.activeEditor) {
            iframeWin.tinymce.activeEditor.setContent(content);
            iframeWin.tinymce.activeEditor.fire('change');
          } else if (typeof tinymce !== 'undefined' && tinymce.editors.length > 0) {
            tinymce.editors[0].setContent(content);
            tinymce.editors[0].fire('change');
          }
          setStatus('✅ Inhalt in TinyMCE-iframe eingefügt! Bitte Speichern klicken.');
          return true;
        } catch(e) {}
      }
    }
    return false;
  }

  /**
   * Setzt Inhalt in ILIAS 9 Page Editor (Block-Editor).
   */
  function fillViaILIAS9Editor(content) {
    // ILIAS 9: contenteditable blocks
    const editableBlocks = document.querySelectorAll(
      '.il-page-cont-editor [contenteditable="true"], [data-copg-ed-type] [contenteditable="true"]'
    );
    if (editableBlocks.length > 0) {
      editableBlocks[0].innerHTML = content;
      editableBlocks[0].dispatchEvent(new Event('input', { bubbles: true }));
      setStatus('✅ Inhalt in ILIAS 9 Block-Editor eingefügt.');
      return true;
    }
    return false;
  }

  /**
   * Fallback: Textarea direkt befüllen.
   */
  function fillViaTextarea(content) {
    const selectors = [
      '#ilias-wysiwyg-editor',
      'textarea[name="content"]',
      'textarea[id*="content"]',
      '.il-standard-form textarea',
      'textarea'
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        el.value = content;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        setStatus(`✅ Inhalt in Textarea eingefügt (${sel}).`);
        return true;
      }
    }
    return false;
  }

  /**
   * Hauptfunktion: Inhalt in Lernmodul einfügen.
   * @param {string} content - HTML-Inhalt
   */
  async function fill(content) {
    setStatus('⏳ Füge Inhalt in Lernmodul ein…');

    // Strategie 1: TinyMCE global (ILIAS 8)
    if (fillViaTinyMCE(content)) return;

    // Strategie 2: TinyMCE iframe (ILIAS 9 Standard)
    if (fillViaTinyMCEIframe(content)) return;

    // Kurz warten und nochmal versuchen (lazy load)
    setStatus('⏳ Warte auf TinyMCE…');
    await new Promise(r => setTimeout(r, 1500));
    if (fillViaTinyMCE(content)) return;
    if (fillViaTinyMCEIframe(content)) return;

    // Strategie 3: ILIAS 9 Block-Editor
    if (fillViaILIAS9Editor(content)) return;

    // Strategie 3: Warte auf TinyMCE (lazy loaded)
    try {
      setStatus('⏳ Warte auf Editor…');
      await waitForElement('.mce-container, .tox-editor-container', 5000);
      if (fillViaTinyMCE(content)) return;
    } catch (_) {
      // Editor nicht gefunden — weiter mit Fallback
    }

    // Strategie 4: Textarea Fallback
    if (fillViaTextarea(content)) return;

    setStatus('❌ Kein Editor gefunden. Bitte den Bearbeitungsmodus in ILIAS aktivieren und erneut versuchen.');
  }

  return { fill };
})();

window.LernmodulFiller = LernmodulFiller;
