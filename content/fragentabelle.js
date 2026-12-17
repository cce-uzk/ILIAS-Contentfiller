// content/fragentabelle.js
// Gemeinsame Grundlage für alles, was mit der Fragentabelle zu tun hat — ohne Oberfläche,
// damit Panel (Import, Vorlage, KI → Tabelle) und ein späteres Bearbeitungsfenster dieselben
// Bausteine nutzen:
//
//   leseXlsx / leseCsv      Datei → Zeilen (Arrays von Zellen)
//   zeilenZuEintraegen      Zeilen → Einträge (eine Frage je Eintrag, noch ungeprüft)
//   pruefeEintrag           Eintrag → { frage } oder { probleme }
//   zeilenZuFragen          Zeilen → { fragen, warnungen } (Lesen + Prüfen in einem Schritt)
//   eintragAusKi            KI-Antwort (JSON je Frage) → Eintrag
//   schreibeXlsx            Einträge → .xlsx (auffällige Zeilen gelb, Grund in „Hinweis“;
//                           optional zweites Blatt „Beispiele“)
//   vorlageEintraege        Beispielzeilen für die Vorlage
//
// Spalten werden über ihre Überschrift erkannt (Reihenfolge egal):
//   Titel · Beschreibung · Autor*in · Fragetyp · Punkte · Frage · Instruktion · Antworten · Hinweis
//   (Quelle, Erzeugt u. Ä. werden ignoriert)
// Antworten: Spaltenpaare „✓ | Antwort 1 | ✓ | Antwort 2 …“ (ältere Tabellen: eine Überschrift
// „Antworten“ mit leeren Nachbarspalten). Ein „x“ markiert die Antwort DIREKT rechts daneben;
// steht es anders (vor einer leeren Zelle, in einer Antwortspalte …), wird die Zeile gemeldet.
// Punkte: leer → 1 Punkt (wird gemeldet). Zuordnung: „Begriff [passt zu] Definition“.
// Lückentext (Auswahllücke): „Text: richtiger Wert“ — Auswahl = alle Werte der Frage.
//   Steht der Text vor dem Doppelpunkt als Platzhalter im Fragetext („(1) ______“),
//   setzt der QTI-Export die Auswahl direkt an diese Stelle im Satz.
// Wahr/Falsch: genau zwei Antworten (Beschriftung frei, z. B. richtig/falsch), eine mit „x“.
// Freitext: keine Antworten, nur Frage und Punkte.
// Was nicht eindeutig ist, wird nicht geraten, sondern als Problem gemeldet.

const FragenTabelle = (() => {

  // ── Fragetypen ───────────────────────────────────────────────────────────
  // Anzeigename (Vorlage, Auswahlliste in Excel) und interne Kennung
  const TYPEN = [
    { name: 'Single Choice',   typ: 'SC' },
    { name: 'Multiple Choice', typ: 'MC' },
    { name: 'Wahr/Falsch',     typ: 'WAHRFALSCH' },
    { name: 'Zuordnung',       typ: 'ZUORDNUNG' },
    { name: 'Lückentext',      typ: 'LUECKE' },
    { name: 'Freitext',        typ: 'FREITEXT' }
  ];

  const norm = s => String(s ?? '').toLowerCase().replace(/[*:._\-\s]/g, '');

  function erkenneTyp(wert) {
    const t = norm(wert);
    if (/^(sc|singlechoice|single|einfachauswahl)/.test(t)) return 'SC';
    if (/^(mc|multiplechoice|multiple|mehrfachauswahl)/.test(t)) return 'MC';
    if (/^(wahr\/?falsch|richtig\/?falsch|true\/?false|wf$|tf$)/.test(t)) return 'WAHRFALSCH';
    if (/^(zuordnung|matching)/.test(t)) return 'ZUORDNUNG';
    if (/^(lückentext|lueckentext|lücke|luecke|cloze)/.test(t)) return 'LUECKE';
    if (/^(freitext|essay|offenefrage|text$)/.test(t)) return 'FREITEXT';
    return null;
  }
  const typName = typ => TYPEN.find(t => t.typ === typ)?.name || typ;

  // ── Spalten ──────────────────────────────────────────────────────────────
  // Erkennung über die Überschrift; „Hinweis“ wird beim Import ignoriert, begrenzt aber den
  // Antwortbereich (genau wie Quelle/Erzeugt, die einfach eine Überschrift haben)
  const SPALTEN = {
    titel:        h => /^titel$/.test(h),
    beschreibung: h => /^beschreibung$/.test(h),
    autor:        h => /^autor/.test(h),
    typ:          h => /^(fragetyp|typ|fragentyp)$/.test(h),
    punkte:       h => /^(punkte?|punktzahl)$/.test(h),
    frage:        h => /^(frage|fragetext)$/.test(h),
    instruktion:  h => /^(instruktion|anweisung|arbeitsanweisung)$/.test(h),
    antworten:    h => /^(antwort(en)?\d*|antwortoptionen)$/.test(h),
    hinweis:      h => /^(hinweis|prüfhinweis|pruefhinweis)$/.test(h)
  };

  // Aufbau der Vorlage / der von der KI erzeugten Tabelle
  const VORLAGE_KOPF = ['Titel', 'Beschreibung', 'Autor*in', 'Fragetyp', 'Punkte', 'Frage', 'Instruktion'];
  const VORLAGE_ANTWORTPAARE = 6; // „✓“-Spalte + Antwortspalte, bei Bedarf mehr
  const STANDARD_PUNKTE = 1;      // gilt, wenn die Zelle „Punkte“ leer ist

  // ── XLSX lesen (ZIP mit XML) ─────────────────────────────────────────────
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
  const indexZuSpalte = i => {
    let s = '';
    for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s;
    return s;
  };

  // Gibt das Blatt „Fragen“ (sonst das erste Blatt) als Zeilen (Array von Arrays mit Strings)
  // zurück. Das Blatt „Beispiele“ der Vorlage wird so nie mit importiert.
  async function leseXlsx(arrayBuffer, JSZipKlasse) {
    let zip;
    try { zip = await JSZipKlasse.loadAsync(arrayBuffer); }
    catch (e) { throw new Error('Die Datei ist keine gültige .xlsx-Datei.'); }
    const lies = async pfad => { const f = zip.file(pfad); return f ? f.async('string') : null; };

    // Blatt über workbook.xml + Beziehungen finden (Fallback: sheet1.xml)
    let blattPfad = 'xl/worksheets/sheet1.xml';
    const workbook = await lies('xl/workbook.xml');
    const rels = await lies('xl/_rels/workbook.xml.rels');
    const sheets = [...(workbook || '').matchAll(/<sheet\b[^>]*>/g)].map(m => m[0]);
    const gewaehlt = sheets.find(s => /\bname="Fragen"/i.test(s)) || sheets[0];
    const ersteRid = gewaehlt?.match(/\br:id="([^"]+)"/)?.[1];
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

  // ── CSV lesen ────────────────────────────────────────────────────────────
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

  // ── Zeilen → Einträge ────────────────────────────────────────────────────
  const einzeilig = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  const mehrzeilig = s => String(s ?? '').replace(/\r\n?/g, '\n').split('\n')
    .map(z => z.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const istMarkierung = s => /^[xX✓✔☒]$/.test(String(s ?? '').trim());

  // Eintrag = eine Tabellenzeile in Feldern, noch ungeprüft:
  // { zeile, titel, beschreibung, autor, typRoh, punkteRoh, frage, instruktion,
  //   antworten: [{ text, x }], hinweis }
  // punkteRoh === undefined heißt: Tabelle hat keine Spalte „Punkte“ (dann gilt der Standard).
  function zeilenZuEintraegen(zeilen) {
    const kopfIdx = zeilen.findIndex(z => {
      const h = (z || []).map(norm);
      return h.some(SPALTEN.frage) && h.some(SPALTEN.typ);
    });
    if (kopfIdx === -1) return { fehler: 'Keine Kopfzeile mit den Spalten „Frage“ und „Fragetyp“ gefunden.', eintraege: [] };
    const kopf = zeilen[kopfIdx].map(norm);
    const breite = Math.max(...zeilen.slice(kopfIdx).map(z => (z || []).length));
    const sp = {};
    for (const [name, test] of Object.entries(SPALTEN)) {
      const i = kopf.findIndex(h => h && test(h));
      if (i !== -1) sp[name] = i;
    }
    if (sp.antworten === undefined) return { fehler: 'Keine Spalte „Antworten“ gefunden.', eintraege: [] };

    // Antwortbereich: erste Antwortspalte plus angrenzende Spalten mit „✓“, „Antwort n“ oder
    // ohne Überschrift (ältere Tabellen: verbundene Überschrift „Antworten“)
    const istHaken = h => /^[✓✔x☒]$/.test(h);
    const gehoertZuAntworten = h => !h || istHaken(h) || SPALTEN.antworten(h);
    let von = sp.antworten, bis = sp.antworten;
    while (von > 0 && gehoertZuAntworten(kopf[von - 1])) von--;
    while (bis < breite - 1 && gehoertZuAntworten(kopf[bis + 1])) bis++;
    // Vorlage mit eigenen „✓“-Spalten: „x“ nur dort, Antworttext nur in den Antwortspalten
    const mitHakenSpalten = kopf.slice(von, bis + 1).some(istHaken);

    const eintraege = [];
    for (let z = kopfIdx + 1; z < zeilen.length; z++) {
      const zeile = zeilen[z] || [];
      if (!zeile.some(c => String(c ?? '').trim())) continue; // Leerzeile
      const zelle = name => sp[name] === undefined ? '' : String(zeile[sp[name]] ?? '');

      // Ein „x“ gilt nur für die Antwort direkt rechts daneben — nichts wird verschoben oder geraten
      const antworten = [];
      const xFehler = new Set();
      const wertIn = s => s <= bis ? String(zeile[s] ?? '').trim() : '';
      for (let s = von; s <= bis; s++) {
        const wert = wertIn(s);
        if (!wert) continue;
        if (istMarkierung(wert)) {
          if (mitHakenSpalten && !istHaken(kopf[s])) { xFehler.add('„x“ steht in einer Antwortspalte statt in der Spalte ✓'); continue; }
          const rechts = wertIn(s + 1);
          if (!rechts || istMarkierung(rechts)) xFehler.add('„x“ steht nicht direkt vor einer Antwort');
          continue;
        }
        if (mitHakenSpalten && istHaken(kopf[s])) { xFehler.add(`in der Spalte ✓ steht „${wert}“ – dort nur „x“ eintragen`); continue; }
        antworten.push({ text: wert, x: istMarkierung(wertIn(s - 1)) && s - 1 >= von });
      }
      const e = {
        zeile: z + 1,
        titel: einzeilig(zelle('titel')),
        beschreibung: einzeilig(zelle('beschreibung')),
        autor: einzeilig(zelle('autor')),
        typRoh: einzeilig(zelle('typ')),
        punkteRoh: sp.punkte === undefined ? undefined : einzeilig(zelle('punkte')),
        frage: mehrzeilig(zelle('frage')),
        instruktion: mehrzeilig(zelle('instruktion')),
        antworten,
        hinweis: einzeilig(zelle('hinweis'))
      };
      if (xFehler.size) e.xFehler = [...xFehler];
      if (!e.frage && !e.typRoh) continue; // Zeile ohne Frage (z. B. Notiz) still überspringen
      eintraege.push(e);
    }
    return { eintraege };
  }

  // ── Eintrag prüfen ───────────────────────────────────────────────────────
  // Gibt { frage } zurück, wenn der Eintrag eindeutig ist, sonst { probleme: [...] }.
  // frage = { typ, titel, frage, instruktion, autor, beschreibung, punkte, punkteGesetzt, zeile,
  //           antworten | paare | luecken + optionen }
  // punkteGesetzt = true: Zelle „Punkte“ war leer, es gilt STANDARD_PUNKTE.
  function pruefeEintrag(e) {
    const probleme = [...(e.xFehler || [])];
    const typ = erkenneTyp(e.typRoh);
    if (!e.frage) probleme.push('kein Fragetext');
    if (!typ) probleme.push(e.typRoh ? `unbekannter Fragetyp „${e.typRoh}“` : 'kein Fragetyp');

    let punkte, punkteGesetzt = false;
    if (e.punkteRoh !== undefined) {
      if (!String(e.punkteRoh).trim()) { punkte = STANDARD_PUNKTE; punkteGesetzt = true; }
      else {
        const p = parseFloat(String(e.punkteRoh).replace(',', '.'));
        if (!(p > 0) || !/^\s*\d+([.,]\d+)?\s*$/.test(String(e.punkteRoh))) probleme.push(`keine gültige Punktzahl „${e.punkteRoh}“`);
        else punkte = p;
      }
    }
    if (probleme.length && !typ) return { probleme };

    const f = {
      typ, titel: e.titel || '', frage: e.frage, instruktion: e.instruktion || '',
      autor: e.autor || '', beschreibung: e.beschreibung || '', punkte, punkteGesetzt, zeile: e.zeile
    };
    const antworten = e.antworten || [];
    const richtige = antworten.filter(a => a.x).length;

    if (typ === 'SC' || typ === 'MC' || typ === 'WAHRFALSCH') {
      if (typ === 'WAHRFALSCH' && antworten.length !== 2) probleme.push(`Wahr/Falsch braucht genau zwei Antworten (z. B. „richtig“ und „falsch“), gefunden: ${antworten.length}`);
      else if (antworten.length < 2) probleme.push('weniger als zwei Antworten');
      if (typ !== 'MC' && richtige !== 1) {
        probleme.push(richtige === 0 ? 'kein „x“ für die richtige Antwort gefunden'
          : `${richtige} Antworten mit „x“ markiert, erlaubt ist genau eine`);
      }
      if (typ === 'MC' && richtige === 0) probleme.push('kein „x“ für eine richtige Antwort gefunden');
      f.antworten = antworten.map(a => ({ text: einzeilig(a.text), korrekt: !!a.x }));
    } else if (typ === 'ZUORDNUNG') {
      const paare = antworten.map(a => {
        const teile = a.text.split(/\[\s*passt\s+zu\s*\]/i);
        return teile.length === 2 ? { links: einzeilig(teile[0]), rechts: einzeilig(teile[1]) } : null;
      });
      if (paare.some(p => !p || !p.links || !p.rechts)) probleme.push('nicht jede Antwort hat die Form „Begriff [passt zu] Definition“');
      else if (paare.length < 2) probleme.push('weniger als zwei Zuordnungspaare');
      f.paare = paare;
    } else if (typ === 'LUECKE') {
      const luecken = antworten.map(a => {
        const t = einzeilig(a.text);
        const i = t.lastIndexOf(':');
        return i > 0 && t.slice(i + 1).trim() ? { text: t.slice(0, i + 1), wert: t.slice(i + 1).trim() } : null;
      });
      if (!luecken.length) probleme.push('keine Lücken gefunden');
      else if (luecken.some(l => !l)) probleme.push('nicht jede Antwort hat die Form „Text: richtiger Wert“');
      else {
        f.luecken = luecken;
        f.optionen = [...new Set(luecken.map(l => l.wert))];
        if (f.optionen.length < 2) probleme.push('alle Lücken haben denselben Wert, daraus lässt sich keine Auswahl bilden');
      }
    } else if (typ === 'FREITEXT') {
      if (antworten.length) probleme.push('Freitext hat keine Antworten – Antwortzellen bitte leeren oder anderen Fragetyp wählen');
    }
    return probleme.length ? { probleme } : { frage: f };
  }

  // Lesen + Prüfen in einem Schritt (Excel-/CSV-Import)
  // warnungen = ausgelassene Zeilen mit Grund; punkteGesetzt = Zeilen ohne Punkte (→ 1 Punkt)
  function zeilenZuFragen(zeilen) {
    const { eintraege, fehler } = zeilenZuEintraegen(zeilen);
    if (fehler) return { fehler, fragen: [], warnungen: [], punkteGesetzt: [] };
    const fragen = [];
    const warnungen = [];
    const punkteGesetzt = [];
    for (const e of eintraege) {
      const { frage, probleme } = pruefeEintrag(e);
      const name = e.titel ? `„${e.titel}“` : `Zeile ${e.zeile}`;
      if (frage) {
        if (!frage.titel) frage.titel = `Frage ${fragen.length + 1}`;
        if (frage.punkteGesetzt) punkteGesetzt.push(name);
        fragen.push(frage);
      } else {
        warnungen.push(`${name}: ${probleme.join('; ')}`);
      }
    }
    return { fragen, warnungen, punkteGesetzt };
  }

  // ── KI-Antwort → Eintrag ─────────────────────────────────────────────────
  // Erwartet je Frage ein JSON-Objekt:
  // { titel, typ, punkte, frage, instruktion, antworten: [{ text, x }], hinweis }
  // Ohne Punktangabe wird STANDARD_PUNKTE eingetragen und punkteGesetzt markiert (Zelle gelb).
  function eintragAusKi(obj, nr) {
    const antworten = Array.isArray(obj?.antworten) ? obj.antworten : [];
    const ohnePunkte = obj?.punkte == null || !String(obj.punkte).trim();
    return {
      zeile: nr,
      titel: einzeilig(obj?.titel),
      beschreibung: '',
      autor: '',
      typRoh: einzeilig(obj?.typ),
      punkteRoh: ohnePunkte ? String(STANDARD_PUNKTE) : einzeilig(obj.punkte),
      punkteGesetzt: ohnePunkte,
      frage: mehrzeilig(obj?.frage),
      instruktion: mehrzeilig(obj?.instruktion),
      antworten: antworten
        .map(a => typeof a === 'string' ? { text: a, x: false } : { text: String(a?.text ?? '').trim(), x: !!(a?.x ?? a?.richtig) })
        .filter(a => a.text && !istMarkierung(a.text)),
      hinweis: einzeilig(obj?.hinweis)
    };
  }

  // ── XLSX schreiben ───────────────────────────────────────────────────────
  // Einträge → .xlsx (Uint8Array). markiert = Set der Indizes, deren Zeile gelb wird
  // (Grund in der Spalte „Hinweis“, e.hinweis); punkteFehlen = Set der Indizes, bei denen
  // nur die Zelle „Punkte“ gelb wird. beispiele = Einträge für ein zweites Blatt „Beispiele“
  // (wird beim Import nicht gelesen).
  async function schreibeXlsx(eintraege, JSZipKlasse, { markiert = new Set(), punkteFehlen = new Set(), blattName = 'Fragen', beispiele = null } = {}) {
    const esc = s => String(s ?? '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    // Ein Tabellenblatt: Kopfzeile „… | ✓ | Antwort 1 | ✓ | Antwort 2 | … | Hinweis“
    const blattXml = (liste, gelbZeilen, gelbPunkte) => {
      const paare = Math.max(VORLAGE_ANTWORTPAARE, ...liste.map(e => (e.antworten || []).length));
      const antwortKopf = [];
      for (let p = 1; p <= paare; p++) antwortKopf.push('✓', `Antwort ${p}`);
      const kopf = [...VORLAGE_KOPF, ...antwortKopf, 'Hinweis'];
      const antwortStart = VORLAGE_KOPF.length;
      const hinweisSpalte = antwortStart + paare * 2;

      // Stile: 1 = Kopf, 2 = Zelle, 3 = Zelle gelb, 4 = „x“ zentriert, 5 = „x“ gelb, 6 = Kopf zentriert
      const zelleXml = (r, c, wert, stil, zahl = false) => {
        if (wert === '' || wert == null) return stil === 3 || stil === 5 ? `<c r="${indexZuSpalte(c)}${r}" s="${stil}"/>` : '';
        const ref = `${indexZuSpalte(c)}${r}`;
        if (zahl && /^\d+([.,]\d+)?$/.test(String(wert))) return `<c r="${ref}" s="${stil}"><v>${String(wert).replace(',', '.')}</v></c>`;
        return `<c r="${ref}" s="${stil}" t="inlineStr"><is><t xml:space="preserve">${esc(wert)}</t></is></c>`;
      };

      let zeilenXml = `<row r="1">${kopf.map((h, c) => zelleXml(1, c, h, h === '✓' ? 6 : 1)).join('')}</row>`;
      liste.forEach((e, i) => {
        const r = i + 2;
        const gelb = gelbZeilen.has(i);
        const s = gelb ? 3 : 2, sx = gelb ? 5 : 4;
        const werte = [e.titel, e.beschreibung, e.autor, e.typRoh, e.punkteRoh ?? '', e.frage, e.instruktion];
        const sPunkte = gelb || gelbPunkte.has(i) ? 3 : 2;
        let zellen = werte.map((w, c) => zelleXml(r, c, w, c === 4 ? sPunkte : s, c === 4)).join('');
        for (let p = 0; p < paare; p++) {
          const a = (e.antworten || [])[p];
          zellen += zelleXml(r, antwortStart + p * 2, a?.x ? 'x' : '', sx);
          zellen += zelleXml(r, antwortStart + p * 2 + 1, a?.text ?? '', s);
        }
        zellen += zelleXml(r, hinweisSpalte, e.hinweis || '', s);
        zeilenXml += `<row r="${r}">${zellen}</row>`;
      });

      const breiten = [24, 22, 16, 16, 8, 50, 30];
      let colsXml = breiten.map((b, c) => `<col min="${c + 1}" max="${c + 1}" width="${b}" customWidth="1"/>`).join('');
      for (let p = 0; p < paare; p++) {
        colsXml += `<col min="${antwortStart + p * 2 + 1}" max="${antwortStart + p * 2 + 1}" width="4" customWidth="1"/>`;
        colsXml += `<col min="${antwortStart + p * 2 + 2}" max="${antwortStart + p * 2 + 2}" width="30" customWidth="1"/>`;
      }
      colsXml += `<col min="${hinweisSpalte + 1}" max="${hinweisSpalte + 1}" width="40" customWidth="1"/>`;

      const letzteZeile = Math.max(liste.length + 1, 500);
      const typSpalte = indexZuSpalte(3);
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols>${colsXml}</cols>
<sheetData>${zeilenXml}</sheetData>
<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="Fragetyp" error="Bitte einen Fragetyp aus der Liste wählen." sqref="${typSpalte}2:${typSpalte}${letzteZeile}"><formula1>"${TYPEN.map(t => t.name).join(',')}"</formula1></dataValidation></dataValidations>
<pageMargins left="0.5" right="0.5" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>
</worksheet>`;
    };

    // Blätter: zuerst das zu bearbeitende Blatt (wird importiert), optional „Beispiele“
    const blaetter = [{ name: blattName, xml: blattXml(eintraege, markiert, punkteFehlen) }];
    if (beispiele) blaetter.push({ name: 'Beispiele', xml: blattXml(beispiele, new Set(), new Set()) });

    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF005176"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2A8"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="7">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
<xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Standard" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

    const zip = new JSZipKlasse();
    const blattOverrides = blaetter.map((b, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('');
    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${blattOverrides}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    zip.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${blaetter.map((b, i) => `<sheet name="${esc(b.name).slice(0, 31)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
    zip.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${blaetter.map((b, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${blaetter.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    blaetter.forEach((b, i) => zip.file(`xl/worksheets/sheet${i + 1}.xml`, b.xml));
    zip.file('xl/styles.xml', styles);
    return zip.generateAsync({ type: 'uint8array' });
  }

  // ── Vorlage ──────────────────────────────────────────────────────────────
  function vorlageEintraege() {
    const a = (text, x = false) => ({ text, x });
    return [
      { titel: 'Beispiel Single Choice', beschreibung: 'Kurzbeschreibung (optional)', autor: 'Name', typRoh: 'Single Choice', punkteRoh: '2',
        frage: 'Welche Stadt ist die Hauptstadt von Nordrhein-Westfalen?', instruktion: 'Kreuzen Sie die richtige Antwort an.',
        antworten: [a('Köln'), a('Düsseldorf', true), a('Dortmund'), a('Bonn')], hinweis: '„x“ in die Spalte ✓ direkt links neben der richtigen Antwort' },
      { titel: 'Beispiel Multiple Choice', beschreibung: '', autor: 'Name', typRoh: 'Multiple Choice', punkteRoh: '4',
        frage: 'Welche der folgenden Städte liegen am Rhein?', instruktion: 'Kreuzen Sie alle richtigen Antworten an (1 Punkt pro korrektem Kreuz/Freilassen).',
        antworten: [a('Köln', true), a('Münster'), a('Bonn', true), a('Bielefeld')], hinweis: 'je richtige Antwort ein „x“ in der Spalte ✓; Punkte ÷ Anzahl Optionen pro richtiger Entscheidung' },
      { titel: 'Beispiel Wahr/Falsch', beschreibung: '', autor: 'Name', typRoh: 'Wahr/Falsch', punkteRoh: '1',
        frage: 'Der Rhein fließt durch Köln.', instruktion: '',
        antworten: [a('richtig', true), a('falsch')], hinweis: 'genau zwei Antworten, Beschriftung frei (z. B. wahr/falsch, true/false)' },
      { titel: 'Beispiel Zuordnung', beschreibung: '', autor: 'Name', typRoh: 'Zuordnung', punkteRoh: '3',
        frage: 'Ordnen Sie den Städten das richtige Bundesland zu.', instruktion: '',
        antworten: [a('Köln [passt zu] Nordrhein-Westfalen'), a('Mainz [passt zu] Rheinland-Pfalz'), a('Hannover [passt zu] Niedersachsen')],
        hinweis: 'je Antwort: Begriff [passt zu] Definition' },
      { titel: 'Beispiel Lückentext', beschreibung: '', autor: 'Name', typRoh: 'Lückentext', punkteRoh: '3',
        frage: 'Köln liegt in (1) ______, Mainz in (2) ______ und Bonn in (3) ______.', instruktion: '',
        antworten: [a('(1) ______: Nordrhein-Westfalen'), a('(2) ______: Rheinland-Pfalz'), a('(3) ______: Nordrhein-Westfalen')],
        hinweis: 'Lücke im Fragetext z. B. „(1) ______“, je Antwort: (1) ______: richtiger Wert – Auswahl = alle Werte der Frage' },
      { titel: 'Beispiel Freitext', beschreibung: '', autor: 'Name', typRoh: 'Freitext', punkteRoh: '5',
        frage: 'Erläutern Sie, warum Köln für den Handel im Mittelalter bedeutend war.', instruktion: '',
        antworten: [], hinweis: 'keine Antworten – wird manuell bewertet' }
    ];
  }

  return {
    TYPEN, typName, erkenneTyp,
    STANDARD_PUNKTE,
    leseXlsx, leseCsv, zeilenZuEintraegen, pruefeEintrag, zeilenZuFragen,
    eintragAusKi, schreibeXlsx, vorlageEintraege
  };
})();
