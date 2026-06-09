// content/fillers/wiki.js
// ILIAS Wiki-Seiten — TinyMCE läuft wie bei Kursseiten in einem iframe

const WikiFiller = (() => {

  function setStatus(msg) {
    if (window.ILIASFillerPanel && window.ILIASFillerPanel.setStatus) {
      window.ILIASFillerPanel.setStatus(msg);
    }
  }

  function fillViaTinyMCEGlobal(content) {
    try {
      if (typeof tinymce !== 'undefined' && tinymce.activeEditor) {
        tinymce.activeEditor.setContent(content, { format: 'raw' });
        tinymce.activeEditor.setDirty(true);
        tinymce.activeEditor.fire('change');
        return true;
      }
      if (typeof tinymce !== 'undefined' && tinymce.editors && tinymce.editors.length > 0) {
        tinymce.editors[0].setContent(content, { format: 'raw' });
        tinymce.editors[0].setDirty(true);
        tinymce.editors[0].fire('change');
        return true;
      }
    } catch(e) {}
    return false;
  }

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

        body.innerHTML = content;
        body.dispatchEvent(new Event('input', { bubbles: true }));

        const iframeWin = iframe.contentWindow;
        if (iframeWin && iframeWin.tinymce && iframeWin.tinymce.activeEditor) {
          iframeWin.tinymce.activeEditor.setContent(content);
          iframeWin.tinymce.activeEditor.setDirty(true);
          iframeWin.tinymce.activeEditor.fire('change');
        }
        if (typeof tinymce !== 'undefined') {
          const editors = tinymce.editors || [];
          if (editors.length > 0) {
            editors[0].setContent(content);
            editors[0].setDirty(true);
            editors[0].fire('change');
          }
        }
        return true;
      } catch(e) {
        continue;
      }
    }
    return false;
  }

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

  async function fill(content) {
    setStatus('⏳ Schreibe in Wiki-Editor…');

    if (fillViaTinyMCEGlobal(content)) {
      setStatus('✅ Wiki-Inhalt eingefügt! [[Begriff]]-Links prüfen, dann Speichern klicken.');
      return;
    }
    if (fillViaTinyMCEIframe(content)) {
      setStatus('✅ Wiki-Inhalt eingefügt! [[Begriff]]-Links prüfen, dann Speichern klicken.');
      return;
    }

    setStatus('⏳ Warte auf TinyMCE-iframe…');
    await new Promise(r => setTimeout(r, 1500));

    if (fillViaTinyMCEGlobal(content)) {
      setStatus('✅ Wiki-Inhalt eingefügt!');
      return;
    }
    if (fillViaTinyMCEIframe(content)) {
      setStatus('✅ Wiki-Inhalt eingefügt!');
      return;
    }
    if (fillViaIframeBody(content)) {
      setStatus('✅ Wiki-Inhalt eingefügt (iframe body). Bitte Speichern klicken.');
      return;
    }

    setStatus('⏳ Kopiere in Zwischenablage…');
    const copied = await copyToClipboard(content);
    if (copied) {
      setStatus('📋 In Zwischenablage kopiert! Bitte: 1. In den Editor klicken → 2. Strg+A → 3. Strg+V');
      return;
    }

    setStatus('❌ Editor nicht erreichbar. Bitte Wiki-Bearbeitungsmodus öffnen und erneut versuchen.');
  }

  return { fill };
})();

window.WikiFiller = WikiFiller;
