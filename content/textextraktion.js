// content/textextraktion.js
// Gemeinsame Hilfsfunktionen zum Auslesen von Word- und PDF-Dateien.
// Wird im Panel (content script, Fragenpool-Datei-Modus) und im Popup (Kurskontext) genutzt.

const TextExtraktion = (() => {

  // Wandelt das HTML von mammoth.convertToHtml in Text mit Zeilen um.
  // - <br> (Umschalt+Enter in Word) und Absatzenden werden zu Zeilenumbrüchen
  // - Automatisch nummerierte Word-Listen bekommen ihre Nummern zurück: oberste Ebene
  //   fortlaufend „1. 2. 3.“ über das ganze Dokument (auch wenn die Liste durch normale
  //   Absätze unterbrochen ist, wie bei Fragen mit Antwortoptionen dazwischen),
  //   eingerückte Ebenen als „a) b) c)“; Aufzählungspunkte als „- “
  // - Tabellenzellen werden mit „ | “ getrennt, Bilder entfallen
  function docxHtmlZuText(html) {
    const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
    const decode = s => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
      return entities[e.toLowerCase()] ?? m;
    });
    const listen = [];        // Stapel offener Listen: { typ: 'ol'|'ul', n: Zähler }
    let obersteNummer = 0;    // fortlaufender Zähler der obersten nummerierten Ebene
    let text = '';
    const tokenRe = /<(\/?)([a-z0-9]+)[^>]*>|([^<]+)/gi;
    let m;
    while ((m = tokenRe.exec(html))) {
      if (m[3]) { text += decode(m[3]); continue; }
      const zu = m[1] === '/';
      const tag = m[2].toLowerCase();
      if (tag === 'br') text += '\n';
      else if (tag === 'ol' || tag === 'ul') {
        if (zu) listen.pop(); else listen.push({ typ: tag, n: 0 });
      } else if (tag === 'li' && !zu) {
        if (text && !text.endsWith('\n')) text += '\n'; // verschachtelte Liste beginnt in neuer Zeile
        const liste = listen[listen.length - 1];
        if (!liste || liste.typ === 'ul') text += '- ';
        else if (listen.length === 1) text += `${++obersteNummer}. `;
        else text += `${String.fromCharCode(97 + (liste.n++ % 26))}) `;
      } else if (zu && /^(p|li|tr|h[1-6]|div|blockquote)$/.test(tag)) text += '\n';
      else if (zu && (tag === 'td' || tag === 'th')) text += ' | ';
    }
    return text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // Setzt die Textstücke einer PDF-Seite anhand ihrer Position wieder zu Zeilen zusammen
  // (statt alles zu einer einzigen Zeile zu verkleben). Nötig, um Fragennummern am
  // Zeilenanfang zu erkennen; rechts stehende Lösungen landen am Ende der Zeile.
  function pdfItemsZuZeilen(items) {
    const zeilen = [];
    items.forEach(item => {
      if (!item.str || !item.str.trim() || !item.transform) return;
      const x = item.transform[4];
      const y = item.transform[5];
      let zeile = zeilen.find(z => Math.abs(z.y - y) <= 3);
      if (!zeile) { zeile = { y, teile: [] }; zeilen.push(zeile); }
      zeile.teile.push({ x, breite: item.width || 0, str: item.str });
    });
    zeilen.sort((a, b) => b.y - a.y); // PDF-Koordinaten: oben = großes y
    return zeilen.map(z => {
      z.teile.sort((a, b) => a.x - b.x);
      let text = '';
      let ende = null;
      z.teile.forEach(t => {
        if (ende !== null && t.x - ende > 1) text += ' ';
        text += t.str;
        ende = t.x + t.breite;
      });
      return text.replace(/\s+/g, ' ').trim();
    }).filter(Boolean).join('\n');
  }

  return { docxHtmlZuText, pdfItemsZuZeilen };
})();
