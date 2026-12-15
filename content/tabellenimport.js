// content/tabellenimport.js
// Liest Fragenraster aus Excel (.xlsx) oder CSV und setzt jede Tabellenzeile direkt in eine
// Frage um — ohne KI, damit nichts erfunden oder umformuliert wird.
// Spalten werden über ihre Überschrift erkannt (Reihenfolge egal):
//   Titel · Beschreibung · Autor*in · Fragetyp · Punkte · Frage · Instruktion · Antworten
//   (Quelle, Erzeugt u. Ä. werden ignoriert)
// Antworten: alle Zellen im Bereich „Antworten“; eine Zelle mit nur „x“ markiert die Antwort
// rechts daneben als richtig. Zuordnung: „Begriff [passt zu] Definition“.
// Lückentext (Auswahllücke): „Text: richtiger Wert“ — Auswahl = alle Werte der Frage.
// Was nicht eindeutig ist, wird ausgelassen und als Warnung gemeldet.

const TabellenImport = (() => {

  // ── XLSX (ZIP mit XML) ────────────────────────────────────────────────────
  const xmlDecode = s => s
    .replace(/_x([0-9A-Fa-f]{4})_/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (m, e) => {
      if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
      return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e.toLowerCase()];
    });

  // Text eines <si>/<is>-Elements: alle <t> außer phonetischen Hilfstexten (<rPh>)
  const textAus = xml => {
    const ohnePh = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '');
    let text = '';
    const re = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let m;
    while ((m = re.exec(ohnePh))) text += xmlDecode(m[1]);
    return text;
  };

  const spalteZuIndex = buchstaben => {
    let n = 0;
    for (const c of buchstaben.toUpperCase()) n = n * 26 + (c.charCodeAt(0) - 64);
    return n - 1;
  };

  // Gibt das erste Tabellenblatt als Zeilen (Array von Arrays mit Strings) zurück
  async function leseXlsx(arrayBuffer, JSZipKlasse) {
    let zip;
    try { zip = await JSZipKlasse.loadAsync(arrayBuffer); }
    catch (e) { throw new Error('Die Datei ist keine gültige .xlsx-Datei.'); }
    const lies = async pfad => { const f = zip.file(pfad); return f ? f.async('string') : null; };

    // Erstes Blatt über workbook.xml + Beziehungen finden (Fallback: sheet1.xml)
    let blattPfad = 'xl/worksheets/sheet1.xml';
    const workbook = await lies('xl/workbook.xml');
    const rels = await lies('xl/_rels/workbook.xml.rels');
    const ersteRid = workbook?.match(/<sheet\b[^>]*\br:id="([^"]+)"/)?.[1];
    if (ersteRid && rels) {
      const rel = [...rels.matchAll(/<Relationship\b[^>]*>/g)].map(m => m[0])
        .find(r => r.includes(`Id="${ersteRid}"`));
      const ziel = rel?.match(/Target="([^"]+)"/)?.[1];
      if (ziel) blattPfad = ziel.startsWith('/') ? ziel.slice(1) : 'xl/' + ziel.replace(/^\.\//, '');
    }
    const blatt = await lies(blattPfad);
    if (!blatt) throw new Error('In der .xlsx-Datei wurde kein Tabellenblatt gefunden.');

    const sstXml = await lies('xl/sharedStrings.xml');
    const shared = sstXml ? [...sstXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map(m => textAus(m[1])) : [];

    const zeilen = [];
    let zeilenNr = 0;
    for (const rm of blatt.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const rAttr = rm[1].match(/\br="(\d+)"/);
      zeilenNr = rAttr ? parseInt(rAttr[1], 10) - 1 : zeilenNr + 1;
      const zeile = [];
      let spalte = -1;
      for (const cm of (rm[2] || '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attr = cm[1];
        const ref = attr.match(/\br="([A-Z]+)\d+"/);
        spalte = ref ? spalteZuIndex(ref[1]) : spalte + 1;
        const typ = attr.match(/\bt="([^"]+)"/)?.[1] || 'n';
        const inhalt = cm[2] || '';
        const v = inhalt.match(/<v\b[^>]*>([\s\S]*?)<\/v>/)?.[1];
        let wert = '';
        if (typ === 's') wert = v != null ? (shared[parseInt(v, 10)] ?? '') : '';
        else if (typ === 'inlineStr') wert = textAus(inhalt);
        else if (v != null) wert = xmlDecode(v);
        zeile[spalte] = wert;
      }
      zeilen[zeilenNr] = Array.from(zeile, z => z ?? '');
    }
    return Array.from(zeilen, z => z ?? []);
  }

  // ── CSV ───────────────────────────────────────────────────────────────────
  // Trennzeichen (; , Tab) wird anhand der ersten Zeile erkannt; Zellen in "…" dürfen
  // Trennzeichen, Zeilenumbrüche und verdoppelte Anführungszeichen enthalten.
  function leseCsv(text) {
    text = text.replace(/^﻿/, '');
    const ersteZeile = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, '');
    const kandidaten = [';', ',', '\t'];
    const trenner = kandidaten.reduce((best, t) =>
      ersteZeile.split(t).length > ersteZeile.split(best).length ? t : best, ';');

    const zeilen = [];
    let zeile = [], zelle = '', inQuote = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuote) {
        if (c === '"' && text[i + 1] === '"') { zelle += '"'; i++; }
        else if (c === '"') inQuote = false;
        else zelle += c;
      } else if (c === '"') inQuote = true;
      else if (c === trenner) { zeile.push(zelle); zelle = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        zeile.push(zelle); zeilen.push(zeile); zeile = []; zelle = '';
      } else zelle += c;
    }
    if (zelle || zeile.length) { zeile.push(zelle); zeilen.push(zeile); }
    return zeilen;
  }

  // ── Zeilen → Fragen ──────────────────────────────────────────────────────
  const norm = s => String(s ?? '').toLowerCase().replace(/[*:._\-\s]/g, '');

  const SPALTEN = {
    titel:        h => /^titel$/.test(h),
    beschreibung: h => /^beschreibung$/.test(h),
    autor:        h => /^autor/.test(h),
    typ:          h => /^(fragetyp|typ|fragentyp)$/.test(h),
    punkte:       h => /^(punkte?|punktzahl)$/.test(h),
    frage:        h => /^(frage|fragetext)$/.test(h),
    instruktion:  h => /^(instruktion|anweisung|arbeitsanweisung)$/.test(h),
    antworten:    h => /^(antwort|antworten|antwortoptionen)$/.test(h)
  };

  function erkenneTyp(wert) {
    const t = norm(wert);
    if (/^(sc|singlechoice|single|einfachauswahl)/.test(t)) return 'SC';
    if (/^(mc|multiplechoice|multiple|mehrfachauswahl)/.test(t)) return 'MC';
    if (/^(zuordnung|matching)/.test(t)) return 'ZUORDNUNG';
    if (/^(lückentext|lueckentext|lücke|luecke|cloze)/.test(t)) return 'LUECKE';
    return null;
  }

  const einzeilig = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  const mehrzeilig = s => String(s ?? '').replace(/\r\n?/g, '\n').split('\n')
    .map(z => z.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();

  function zeilenZuFragen(zeilen) {
    // Kopfzeile: erste Zeile mit „Frage“ und „Fragetyp“
    const kopfIdx = zeilen.findIndex(z => {
      const h = (z || []).map(norm);
      return h.some(SPALTEN.frage) && h.some(SPALTEN.typ);
    });
    if (kopfIdx === -1) {
      return { fehler: 'Keine Kopfzeile mit den Spalten „Frage“ und „Fragetyp“ gefunden.', fragen: [], warnungen: [] };
    }
    const kopf = zeilen[kopfIdx].map(norm);
    const breite = Math.max(...zeilen.slice(kopfIdx).map(z => (z || []).length));
    const sp = {};
    for (const [name, test] of Object.entries(SPALTEN)) {
      const i = kopf.findIndex(h => h && test(h));
      if (i !== -1) sp[name] = i;
    }
    if (sp.antworten === undefined) {
      return { fehler: 'Keine Spalte „Antworten“ gefunden.', fragen: [], warnungen: [] };
    }
    // Antwortbereich: Spalte „Antworten“ plus angrenzende Spalten ohne Überschrift
    // (verbundene Überschrift über mehrere Spalten, schmale Spalten für das „x“)
    let von = sp.antworten, bis = sp.antworten;
    while (von > 0 && !kopf[von - 1]) von--;
    while (bis < breite - 1 && !kopf[bis + 1]) bis++;

    const fragen = [];
    const warnungen = [];
    for (let z = kopfIdx + 1; z < zeilen.length; z++) {
      const zeile = zeilen[z] || [];
      if (!zeile.some(c => String(c ?? '').trim())) continue; // Leerzeile
      const zelle = name => sp[name] === undefined ? '' : String(zeile[sp[name]] ?? '');
      const titel = einzeilig(zelle('titel'));
      const name = titel ? `„${titel}“` : `Zeile ${z + 1}`;
      const warne = grund => warnungen.push(`${name}: ${grund}`);

      const frage = mehrzeilig(zelle('frage'));
      const typRoh = einzeilig(zelle('typ'));
      if (!frage && !typRoh) continue; // Zeile ohne Frage (z. B. Notiz) still überspringen
      if (!frage) { warne('kein Fragetext'); continue; }
      const typ = erkenneTyp(typRoh);
      if (!typ) { warne(typRoh ? `unbekannter Fragetyp „${typRoh}“` : 'kein Fragetyp'); continue; }

      let punkte;
      if (sp.punkte !== undefined) {
        const p = parseFloat(einzeilig(zelle('punkte')).replace(',', '.'));
        if (!(p > 0)) { warne('keine gültige Punktzahl'); continue; }
        punkte = p;
      }

      // Antwortzellen einsammeln; „x“ markiert die Antwort rechts daneben
      const antworten = [];
      let markiert = false;
      for (let s = von; s <= bis; s++) {
        const wert = String(zeile[s] ?? '').trim();
        if (!wert) continue;
        if (/^[xX✓✔☒]$/.test(wert)) { markiert = true; continue; }
        antworten.push({ text: wert, korrekt: markiert });
        markiert = false;
      }

      const f = {
        typ, titel: titel || `Frage ${fragen.length + 1}`, frage,
        instruktion: mehrzeilig(zelle('instruktion')),
        autor: einzeilig(zelle('autor')), beschreibung: einzeilig(zelle('beschreibung')),
        punkte, zeile: z + 1
      };

      if (typ === 'SC' || typ === 'MC') {
        if (antworten.length < 2) { warne('weniger als zwei Antworten'); continue; }
        const richtige = antworten.filter(a => a.korrekt).length;
        if (typ === 'SC' && richtige !== 1) {
          warne(richtige === 0 ? 'kein „x“ für die richtige Antwort gefunden' : `${richtige} Antworten mit „x“ markiert, bei Single Choice ist genau eine erlaubt`);
          continue;
        }
        if (typ === 'MC' && richtige === 0) { warne('kein „x“ für eine richtige Antwort gefunden'); continue; }
        f.antworten = antworten.map(a => ({ text: einzeilig(a.text), korrekt: a.korrekt }));
      } else if (typ === 'ZUORDNUNG') {
        const paare = antworten.map(a => {
          const teile = a.text.split(/\[\s*passt\s+zu\s*\]/i);
          return teile.length === 2 ? { links: einzeilig(teile[0]), rechts: einzeilig(teile[1]) } : null;
        });
        if (paare.some(p => !p || !p.links || !p.rechts)) { warne('nicht jede Antwort hat die Form „Begriff [passt zu] Definition“'); continue; }
        if (paare.length < 2) { warne('weniger als zwei Zuordnungspaare'); continue; }
        f.paare = paare;
      } else if (typ === 'LUECKE') {
        const luecken = antworten.map(a => {
          const t = einzeilig(a.text);
          const i = t.lastIndexOf(':');
          return i > 0 && t.slice(i + 1).trim() ? { text: t.slice(0, i + 1), wert: t.slice(i + 1).trim() } : null;
        });
        if (!luecken.length) { warne('keine Lücken gefunden'); continue; }
        if (luecken.some(l => !l)) { warne('nicht jede Antwort hat die Form „Text: richtiger Wert“'); continue; }
        const optionen = [...new Set(luecken.map(l => l.wert))];
        if (optionen.length < 2) { warne('alle Lücken haben denselben Wert, daraus lässt sich keine Auswahl bilden'); continue; }
        f.luecken = luecken;
        f.optionen = optionen;
      }
      fragen.push(f);
    }
    return { fragen, warnungen };
  }

  return { leseXlsx, leseCsv, zeilenZuFragen };
})();
