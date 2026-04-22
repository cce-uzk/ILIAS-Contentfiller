// content/fillers/kursseite.js
// ILIAS 9 Kursseite — TinyMCE 6 läuft in einem iframe (tox-edit-area__iframe)

const KursseiteFiller = (() => {

  function setStatus(msg) {
    if (window.ILIASFillerPanel && window.ILIASFillerPanel.setStatus) {
      window.ILIASFillerPanel.setStatus(msg);
    }
  }

  function waitForElement(selector, root, timeout = 8000) {
    root = root || document;
    return new Promise((resolve, reject) => {
      const el = root.querySelector(selector);
      if (el) { resolve(el); return; }
      const start = Date.now();
      const obs = new MutationObserver(() => {
        const found = root.querySelector(selector);
        if (found) { obs.disconnect(); resolve(found); return; }
        if (Date.now() - start > timeout) { obs.disconnect(); reject(new Error('Timeout: ' + selector)); }
      });
      obs.observe(root.body || root.documentElement || root, { subtree: true, childList: true });
    });
  }

  /**
   * Strategie 1: TinyMCE global API (falls im selben window-Kontext)
   */
  function fillViaTinyMCEGlobal(content) {
    try {
      if (typeof tinymce !== 'undefined' && tinymce.activeEditor) {
        tinymce.activeEditor.setContent(content, { format: 'raw' });
        tinymce.activeEditor.fire('change');
        return true;
      }
      if (typeof tinymce !== 'undefined' && tinymce.editors && tinymce.editors.length > 0) {
        tinymce.editors[0].setContent(content, { format: 'raw' });
        tinymce.editors[0].fire('change');
        return true;
      }
    } catch(e) {}
    return false;
  }

  /**
   * Strategie 2: TinyMCE iframe direkt beschreiben.
   * ILIAS 9 bettet TinyMCE in: .tox-edit-area__iframe
   * Der iframe hat ein eigenes document mit body#tinymce (contenteditable).
   */
  function fillViaTinyMCEIframe(content) {
    const iframeSelectors = [
      '.tox-edit-area__iframe',
      '.mce-edit-area iframe',
      'iframe[id*="mce"]',
      'iframe[title*="Rich"]',
      'iframe[title*="Editor"]',
      'iframe[title*="Text"]'
    ];

    for (const sel of iframeSelectors) {
      const iframe = document.querySelector(sel);
      if (!iframe) continue;

      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        if (!iframeDoc) continue;

        const body = iframeDoc.body;
        if (!body) continue;

        // TinyMCE body direkt beschreiben
        body.innerHTML = content;
        body.dispatchEvent(new Event('input', { bubbles: true }));

        // Auch TinyMCE über iframe-window ansprechen
        const iframeWin = iframe.contentWindow;
        if (iframeWin && iframeWin.tinymce && iframeWin.tinymce.activeEditor) {
          iframeWin.tinymce.activeEditor.setContent(content);
          iframeWin.tinymce.activeEditor.fire('change');
        }

        // Parent-window TinyMCE mit iframe-ID synchronisieren
        if (typeof tinymce !== 'undefined') {
          const editors = tinymce.editors || [];
          if (editors.length > 0) {
            editors[0].setContent(content);
            editors[0].fire('change');
          }
        }

        return true;
      } catch(e) {
        // Cross-origin oder anderer Fehler — nächsten Selektor versuchen
        continue;
      }
    }
    return false;
  }

  /**
   * Strategie 3: Contenteditable body#tinymce direkt im iframe
   */
  function fillViaIframeBody(content) {
    const iframes = document.querySelectorAll('iframe');
    for (const iframe of iframes) {
      try {
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        const body = doc.querySelector('body#tinymce, body[contenteditable="true"], body');
        if (!body) continue;

        body.innerHTML = content;
        body.dispatchEvent(new Event('input', { bubbles: true }));
        body.dispatchEvent(new Event('change', { bubbles: true }));

        // Trigger TinyMCE dirty state im parent
        if (typeof tinymce !== 'undefined' && tinymce.editors.length > 0) {
          tinymce.editors[0].setContent(content);
          tinymce.editors[0].fire('change');
          tinymce.editors[0].setDirty(true);
        }
        return true;
      } catch(e) {
        continue;
      }
    }
    return false;
  }

  /**
   * Strategie 4: Clipboard-Fallback (Plain Text)
   */
  async function copyToClipboard(content) {
    try {
      const plain = content
        .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi, '\n$1\n')
        .replace(/<li[^>]*>(.*?)<\/li>/gi, '• $1\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/\n{3,}/g, '\n\n').trim();

      await navigator.clipboard.writeText(plain);
      return true;
    } catch(e) { return false; }
  }

  /**
   * Hauptfunktion
   */
  async function fill(content) {
    setStatus('⏳ Schreibe in TinyMCE-Editor…');

    // Strategie 1: TinyMCE global
    if (fillViaTinyMCEGlobal(content)) {
      setStatus('✅ Inhalt eingefügt! Bitte auf "Speichern" klicken.');
      return;
    }

    // Strategie 2: TinyMCE iframe (ILIAS 9 Standard)
    if (fillViaTinyMCEIframe(content)) {
      setStatus('✅ Inhalt in TinyMCE-iframe eingefügt! Bitte auf "Speichern" klicken.');
      return;
    }

    // Kurz warten und nochmal versuchen (lazy load)
    setStatus('⏳ Warte auf TinyMCE-iframe…');
    await new Promise(r => setTimeout(r, 1500));

    if (fillViaTinyMCEGlobal(content)) {
      setStatus('✅ Inhalt eingefügt!');
      return;
    }
    if (fillViaTinyMCEIframe(content)) {
      setStatus('✅ Inhalt in TinyMCE-iframe eingefügt!');
      return;
    }

    // Strategie 3: iframe body direkt
    if (fillViaIframeBody(content)) {
      setStatus('✅ Inhalt eingefügt (iframe body). Bitte auf "Speichern" klicken.');
      return;
    }

    // Strategie 4: Clipboard
    setStatus('⏳ Kopiere in Zwischenablage…');
    const copied = await copyToClipboard(content);
    if (copied) {
      setStatus('📋 In Zwischenablage kopiert! Bitte: 1. In den Textblock klicken → 2. Strg+A → 3. Strg+V');
      return;
    }

    setStatus('❌ Editor nicht erreichbar. Bitte den Textblock im Seiten-Editor anklicken und erneut versuchen.');
  }

  return { fill };
})();

window.KursseiteFiller = KursseiteFiller;
