// popup.js

const storageApi = typeof browser !== 'undefined' ? browser.storage.local : chrome.storage.local;
const get = keys => new Promise(r => storageApi.get(keys, r));
const set = obj  => new Promise(r => storageApi.set(obj, r));

const PROVIDER_META = {
  kiconnect: {
    label:       'KI:connect NRW',
    defaultModel:'',
    link:        'https://chat.kiconnect.nrw/app/api-docs/',
    linkText:    '🔵 KI:connect API Key generieren ↗',
    info:        '✅ DSGVO-konform für NRW-Hochschulen. Empfohlener Anbieter für den institutionellen Einsatz.',
    infoClass:   'info-teal',
    extern:      false
  },
  mistral: {
    label:       'Mistral AI',
    defaultModel:'mistral-small-latest',
    link:        'https://console.mistral.ai/api-keys/',
    linkText:    '⚪ Mistral API Key erstellen ↗',
    info:        'ℹ️ Europäischer Anbieter (Frankreich). Kostenfreies Kontingent verfügbar.',
    infoClass:   'info-blue',
    extern:      true
  },
  openrouter: {
    label:       'OpenRouter',
    defaultModel:'mistralai/mistral-7b-instruct',
    link:        'https://openrouter.ai/keys',
    linkText:    '🟣 OpenRouter API Key erstellen ↗',
    info:        'ℹ️ Zugang zu vielen Modellen. Anfragen werden über US-amerikanische Server geleitet.',
    infoClass:   'info-purple',
    extern:      true
  }
};

// Elemente
const providerSelect   = document.getElementById('provider');
const providerInfo     = document.getElementById('provider-info');
const providerWarning  = document.getElementById('provider-warning');
const providerLink     = document.getElementById('provider-link');
const apiKeyInput      = document.getElementById('api-key');
const toggleKeyBtn     = document.getElementById('toggle-key');
const customModelInput = document.getElementById('custom-model');
const defaultModelHint = document.getElementById('default-model-hint');
const autoSaveCb       = document.getElementById('auto-save');
const langRadios       = document.querySelectorAll('input[name="language"]');
const saveBtn          = document.getElementById('btn-save');
const saveStatus       = document.getElementById('save-status');
const statusApiKey     = document.getElementById('status-apikey');
const statusProvider   = document.getElementById('status-provider');

function updateProviderUI(provider) {
  const meta = PROVIDER_META[provider];
  if (!meta) return;

  providerInfo.textContent = meta.info;
  providerInfo.className   = 'provider-info ' + meta.infoClass;

  providerLink.href        = meta.link;
  providerLink.textContent = meta.linkText;

  defaultModelHint.textContent = 'Standard: ' + meta.defaultModel;
  customModelInput.placeholder = meta.defaultModel;

  statusProvider.textContent = meta.label;

  // Sicherheitswarnung bei externen Anbietern
  const warning = document.getElementById('provider-warning');
  if (warning) warning.style.display = meta.extern ? 'block' : 'none';
}

providerSelect.addEventListener('change', () => {
  updateProviderUI(providerSelect.value);
});

async function loadSettings() {
  // Robuster Storage-Aufruf mit Fehlerbehandlung
  let result = {};
  try {
    result = await get(['apiKey', 'autoSave', 'language', 'provider', 'customModel']);
  } catch(e) {
    console.error('Storage Fehler:', e);
  }

  const provider = result.provider || 'kiconnect';
  providerSelect.value = provider;
  updateProviderUI(provider);

  // API Key laden und anzeigen
  if (result.apiKey && result.apiKey.length > 0) {
    apiKeyInput.value = result.apiKey;
    setApiKeyStatus(true);
  } else {
    apiKeyInput.value = '';
    setApiKeyStatus(false);
  }

  autoSaveCb.checked = !!result.autoSave;

  const lang = result.language || 'de';
  langRadios.forEach(r => { if (r.value === lang) r.checked = true; });

  if (result.customModel) customModelInput.value = result.customModel;
  const ipRangeEl = document.getElementById('ip-range');
  if (ipRangeEl && result.ipRange) ipRangeEl.value = result.ipRange;
}

function setApiKeyStatus(hasKey) {
  statusApiKey.textContent = hasKey ? '✅ Gesetzt' : '❌ Fehlt';
  statusApiKey.className   = 'status-badge ' + (hasKey ? 'ok' : 'miss');
}

saveBtn.addEventListener('click', async () => {
  const apiKey      = apiKeyInput.value.trim();
  const autoSave    = autoSaveCb.checked;
  const language    = [...langRadios].find(r => r.checked)?.value || 'de';
  const provider    = providerSelect.value;
  const customModel = customModelInput.value.trim();
  const ipRange     = document.getElementById('ip-range')?.value.trim() || '';

  await set({ apiKey, autoSave, language, provider, customModel, ipRange });

  setApiKeyStatus(!!apiKey);
  statusProvider.textContent = PROVIDER_META[provider]?.label || provider;

  saveStatus.textContent = '✅ Gespeichert!';
  setTimeout(() => { saveStatus.textContent = ''; }, 2000);
});

toggleKeyBtn.addEventListener('click', () => {
  apiKeyInput.type = apiKeyInput.type === 'password' ? 'text' : 'password';
  toggleKeyBtn.textContent = apiKeyInput.type === 'password' ? '👁' : '🙈';
});

apiKeyInput.addEventListener('keydown', e => { if (e.key === 'Enter') saveBtn.click(); });

// Modelle abrufen (nur für KI:connect sichtbar)
const fetchModelsBtn = document.getElementById('btn-fetch-models');
const modelList      = document.getElementById('model-list');

if (fetchModelsBtn) {
  fetchModelsBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();
    if (!apiKey) { saveStatus.textContent = '⚠️ Bitte zuerst API Key eintragen.'; return; }

    fetchModelsBtn.textContent = '⏳';
    fetchModelsBtn.disabled = true;

    try {
      const res = await fetch('https://chat.kiconnect.nrw/api/v1/models', {
        headers: { 'Authorization': 'Bearer ' + apiKey }
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const models = (data.data || data.models || []).map(m => m.id || m).filter(Boolean);

      modelList.style.display = 'block';
      modelList.innerHTML = models.length > 0
        ? models.map(m => `<span class="model-chip" data-model="${m}">${m}</span>`).join('')
        : '<span style="color:#aaa;font-size:11px;">Keine Modelle gefunden</span>';

      modelList.querySelectorAll('.model-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          customModelInput.value = chip.dataset.model;
          modelList.querySelectorAll('.model-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
        });
      });
    } catch(e) {
      saveStatus.textContent = '❌ Abruf fehlgeschlagen: ' + e.message;
    } finally {
      fetchModelsBtn.textContent = '🔍';
      fetchModelsBtn.disabled = false;
    }
  });
}

// Fetch-Button nur bei KI:connect einblenden
providerSelect.addEventListener('change', () => {
  const isKI = providerSelect.value === 'kiconnect';
  if (fetchModelsBtn) fetchModelsBtn.style.display = isKI ? 'inline-block' : 'none';
  if (modelList) modelList.style.display = 'none';
  updateProviderUI(providerSelect.value);
});


// ── Export / Import ──────────────────────────────────────────────────────────

document.getElementById('btn-export').addEventListener('click', async () => {
  const result = await get(['apiKey', 'autoSave', 'language', 'provider', 'customModel']);
  if (!result.apiKey) {
    saveStatus.textContent = '⚠️ Keine Einstellungen zum Exportieren gefunden.';
    return;
  }
  const exportData = {
    v: 1,
    apiKey:      result.apiKey      || '',
    provider:    result.provider    || 'kiconnect',
    customModel: result.customModel || '',
    language:    result.language    || 'de',
    autoSave:    result.autoSave    || false,
    exported:    new Date().toLocaleDateString('de-DE')
  };
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(exportData))));
  const field = document.getElementById('export-import-field');
  field.value = encoded;
  field.select();
  try {
    await navigator.clipboard.writeText(encoded);
    saveStatus.textContent = '✅ Export-Code kopiert! Sicher aufbewahren.';
  } catch(e) {
    saveStatus.textContent = '✅ Export-Code angezeigt — bitte kopieren.';
  }
  setTimeout(() => { saveStatus.textContent = ''; }, 4000);
});

document.getElementById('btn-import').addEventListener('click', async () => {
  const field = document.getElementById('export-import-field');
  const code = field.value.trim();
  if (!code) {
    saveStatus.textContent = '⚠️ Bitte Export-Code ins Textfeld einfügen.';
    return;
  }
  try {
    const decoded = JSON.parse(decodeURIComponent(escape(atob(code))));
    if (!decoded.apiKey) throw new Error('Kein API Key im Code.');
    await set({
      apiKey:      decoded.apiKey,
      provider:    decoded.provider    || 'kiconnect',
      customModel: decoded.customModel || '',
      language:    decoded.language    || 'de',
      autoSave:    decoded.autoSave    || false
    });
    await loadSettings();
    field.value = '';
    saveStatus.textContent = `✅ Wiederhergestellt! (Export vom ${decoded.exported || '?'})`;
    setTimeout(() => { saveStatus.textContent = ''; }, 4000);
  } catch(e) {
    saveStatus.textContent = '❌ Ungültiger Code: ' + e.message;
  }
});

// ── IP-Range speichern (Audit-Tab) ───────────────────────────────────────────

const saveIpBtn    = document.getElementById('btn-save-ip');
const ipSaveStatus = document.getElementById('ip-save-status');

if (saveIpBtn) {
  saveIpBtn.addEventListener('click', async () => {
    const ipRange = document.getElementById('ip-range')?.value.trim() || '';
    await set({ ipRange });
    if (ipSaveStatus) {
      ipSaveStatus.textContent = '✅ Gespeichert!';
      setTimeout(() => { ipSaveStatus.textContent = ''; }, 2000);
    }
  });
}

// ── Tab-Switching ────────────────────────────────────────────────────────────

document.querySelectorAll('.popup-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.popup-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.popup-tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
  });
});

// ── Code Review ──────────────────────────────────────────────────────────────

const AUTHOR_SYSTEM = `Du bist der Autor eines Browser-Plugins für das ILIAS Lernmanagementsystem (Version 8 und 9) der Universität zu Köln. Das Plugin heißt "ILIAS Content Filler".

Erkläre auf Deutsch in 3-5 Sätzen was der folgende Code-Schnipsel tun soll — klar und auch für eine Nicht-Programmiererin verständlich. Erkläre die Absicht und welches Problem du damit lösen wolltest. Keine Zeile-für-Zeile-Erklärung.`;

const CRITIC_SYSTEM = `Du bist ein erfahrener Browser-Extension-Entwickler mit tiefer Kenntnis des ILIAS Lernmanagementsystems (Version 8 und 9).

Prüfe den folgenden JavaScript-Code auf konkrete Probleme. Antworte auf Deutsch, max. 4 Punkte. Pro Punkt: Problem — warum tritt es auf — Lösungsansatz.

Bekannte ILIAS 9 Eigenheiten:
- Datum/Uhrzeit-Felder sind IMMER zwei getrennte Inputs (Datum + Uhrzeit), kein datetime-local. Sie sitzen in .form-group oder tr-Containern.
- TinyMCE läuft in einem separaten iframe (.tox-edit-area__iframe), nicht direkt im DOM.
- Viele Felder werden per AJAX nachgeladen — ohne MutationObserver verpasst man sie.
- Checkbox-Labels sind meist in label[for="..."], nicht als Elternelement der Checkbox.
- input[name]-Attribute folgen dem Muster "form/input_X/input_Y".
- CSS-Klassen in ILIAS 9: .il-section-input, .form-group, .il-layout-page.

Wenn du die wahrscheinliche Ursache für den beschriebenen Fehler gefunden hast: markiere sie mit WAHRSCHEINLICHE URSACHE.
Wenn der Code grundsätzlich korrekt ist, sag das klar.`;

function sendToBackgroundReview(system, userMsg, settings) {
  return new Promise((resolve, reject) => {
    const runtime = typeof browser !== 'undefined' ? browser.runtime : chrome.runtime;
    runtime.sendMessage({
      type: 'REVIEW_REQUEST',
      payload: {
        system,
        prompt: userMsg,
        apiKey: settings.apiKey,
        provider: settings.provider || 'kiconnect',
        customModel: settings.customModel || ''
      }
    }, response => {
      if (runtime.lastError) reject(new Error(runtime.lastError.message));
      else if (!response || !response.success) reject(new Error(response ? response.error : 'Keine Antwort'));
      else resolve(response.data);
    });
  });
}

const reviewBtn     = document.getElementById('btn-review');
const reviewStatus  = document.getElementById('review-status');
const reviewResult  = document.getElementById('review-result');
const textAutor     = document.getElementById('text-autor');
const textCritic    = document.getElementById('text-critic');
const reviewVerdict = document.getElementById('review-verdict');

if (reviewBtn) {
  reviewBtn.addEventListener('click', async () => {
    const code    = document.getElementById('review-code').value.trim();
    const context = document.getElementById('review-context').value.trim();
    if (!code) { reviewStatus.textContent = '⚠️ Bitte Code einfügen.'; return; }

    const settings = await get(['apiKey', 'provider', 'customModel']);
    if (!settings.apiKey) {
      reviewStatus.textContent = '⚠️ Bitte zuerst im Tab "Einstellungen" einen API Key hinterlegen.';
      return;
    }

    reviewBtn.disabled = true;
    reviewBtn.textContent = '⏳ Autor analysiert…';
    reviewResult.style.display = 'none';
    reviewVerdict.style.display = 'none';
    reviewStatus.textContent = '';
    textAutor.textContent = '';
    textCritic.textContent = '';

    const baseMsg = code + (context ? '\n\nFehlerbeschreibung:\n' + context : '');

    try {
      // Schritt 1: Autor
      const autorText = await sendToBackgroundReview(AUTHOR_SYSTEM, baseMsg, settings);
      textAutor.textContent = autorText;

      // Schritt 2: Critic
      reviewBtn.textContent = '⏳ Critic prüft…';
      const criticMsg = baseMsg + '\n\n---\nDer Autor hat den Code so beschrieben:\n' + autorText;
      const criticText = await sendToBackgroundReview(CRITIC_SYSTEM, criticMsg, settings);
      textCritic.textContent = criticText;

      reviewResult.style.display = 'block';

      const hasWarning = criticText.includes('WAHRSCHEINLICHE URSACHE');
      const isOk = !hasWarning && (
        criticText.toLowerCase().includes('grundsätzlich korrekt') ||
        criticText.toLowerCase().includes('keine probleme') ||
        criticText.toLowerCase().includes('keine kritischen')
      );
      reviewVerdict.style.display = 'block';
      if (isOk) {
        reviewVerdict.className = 'review-verdict ok';
        reviewVerdict.textContent = '✔ Critic sieht keine kritischen Probleme. Code kann getestet werden.';
      } else if (hasWarning) {
        reviewVerdict.className = 'review-verdict error';
        reviewVerdict.textContent = '⚠ Wahrscheinliche Fehlerursache gefunden — bitte vor dem Testen an Claude weitergeben.';
      } else {
        reviewVerdict.className = 'review-verdict warn';
        reviewVerdict.textContent = '~ Anmerkungen vorhanden, aber keine klare Fehlerursache — selbst entscheiden.';
      }

    } catch(err) {
      reviewVerdict.style.display = 'block';
      reviewVerdict.className = 'review-verdict error';
      reviewVerdict.textContent = '❌ Fehler: ' + err.message;
      reviewResult.style.display = 'block';
    }

    reviewBtn.disabled = false;
    reviewBtn.textContent = '▶ Review starten';
  });
}

loadSettings();

// ==========================================================================
// KONTEXT-TAB: Dokumente hochladen, extrahieren, speichern
// ==========================================================================
(function initKontextTab() {
  const fileInput    = document.getElementById('kontext-datei');
  const manuellInput = document.getElementById('kontext-manuell');
  const saveBtn      = document.getElementById('btn-kontext-speichern');
  const deleteBtn    = document.getElementById('btn-kontext-loeschen');
  const statusEl     = document.getElementById('kontext-status');
  const listeEl      = document.getElementById('kontext-liste');

  if (!saveBtn) return;

  const MAX_ZEICHEN_GESAMT = 40000;
  const storageApi = typeof browser !== 'undefined' ? browser.storage.local : chrome.storage.local;

  function setStatus(msg, color) {
    statusEl.textContent = msg;
    statusEl.style.color = color || '#90c890';
    setTimeout(() => { statusEl.textContent = ''; }, 4000);
  }

  function ladeKontext() {
    storageApi.get(['kontextDokumente', 'kontextManuell'], (result) => {
      const dokumente = result.kontextDokumente || [];
      const manuell   = result.kontextManuell   || '';

      if (manuellInput && manuell) manuellInput.value = manuell;

      if (dokumente.length === 0 && !manuell) {
        listeEl.innerHTML = 'Noch keine Dokumente hinterlegt.';
      } else {
        let html = '';
        if (dokumente.length > 0) {
          html += dokumente.map((d, i) =>
            '<div style="padding:4px 0;border-bottom:1px solid #333;display:flex;justify-content:space-between;align-items:center;">' +
              '<span>📄 <strong>' + d.name + '</strong> <span style="color:#888;">(' + d.text.length + ' Z.)</span></span>' +
              '<button data-idx="' + i + '" class="kontext-remove-btn" style="background:none;border:none;color:#c66;cursor:pointer;font-size:14px;padding:0 4px;">✕</button>' +
            '</div>'
          ).join('');
        }
        if (manuell) {
          html += '<div style="padding:4px 0;color:#aaa;">✏️ Freier Text (' + manuell.length + ' Zeichen)</div>';
        }
        const gesamtZeichen = dokumente.reduce((s, d) => s + d.text.length, 0) + manuell.length;
        html += '<div style="padding:6px 0 0;color:#777;font-size:10px;">Gesamt: ' + gesamtZeichen + ' / ' + MAX_ZEICHEN_GESAMT + ' Zeichen</div>';
        listeEl.innerHTML = html;

        listeEl.querySelectorAll('.kontext-remove-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.idx, 10);
            storageApi.get(['kontextDokumente'], (r) => {
              const docs = r.kontextDokumente || [];
              docs.splice(idx, 1);
              storageApi.set({ kontextDokumente: docs }, () => {
                setStatus('🗑 Dokument entfernt.', '#f0a070');
                ladeKontext();
              });
            });
          });
        });
      }
    });
  }

  async function extrahiereText(file) {
    const name = file.name.toLowerCase();
    if (name.endsWith('.docx')) {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    }
    if (name.endsWith('.pdf')) {
      return await extrahierePdfText(file);
    }
    if (name.endsWith('.txt') || name.endsWith('.md')) {
      return await file.text();
    }
    throw new Error('Dateiformat nicht unterstützt. Bitte .docx, .pdf, .txt oder .md verwenden.');
  }

  async function extrahierePdfText(file) {
    const workerUrl = (typeof chrome !== 'undefined' && chrome.runtime)
      ? chrome.runtime.getURL('libs/pdf.worker.min.mjs')
      : '../libs/pdf.worker.min.mjs';

    const pdfjsLib = await import('../libs/pdf.min.mjs');
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const teile = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const seitenText = content.items.map(item => item.str).join(' ');
      teile.push(seitenText);
    }

    const text = teile.join('\n');
    if (!text.trim()) {
      throw new Error('Kein Text extrahierbar. Möglicherweise eine gescannte PDF — bitte als .docx oder .txt exportieren.');
    }
    return text;
  }

  function normalisiereText(text) {
    return text.replace(/\s+/g, ' ').trim();
  }

  saveBtn.addEventListener('click', async () => {
    saveBtn.disabled = true;
    saveBtn.textContent = '⏳ Speichere…';
    try {
      const manuell = manuellInput.value.trim();
      let neuesDokument = null;
      if (fileInput.files.length > 0) {
        const file = fileInput.files[0];
        setStatus('⏳ Lese Datei ' + file.name + '…', '#aad');
        const text = await extrahiereText(file);
        const normalisiert = normalisiereText(text);
        neuesDokument = { name: file.name, text: normalisiert, uploaded: Date.now() };
      }
      storageApi.get(['kontextDokumente'], (result) => {
        const bestehende = result.kontextDokumente || [];
        const updated = neuesDokument ? bestehende.concat([neuesDokument]) : bestehende;
        const gesamt = updated.reduce((s, d) => s + d.text.length, 0) + manuell.length;
        if (gesamt > MAX_ZEICHEN_GESAMT) {
          setStatus('⚠️ Gesamt-Limit (' + MAX_ZEICHEN_GESAMT + ' Z.) überschritten — bitte ein Dokument entfernen.', '#f77');
          saveBtn.disabled = false;
          saveBtn.textContent = '💾 Kontext speichern';
          return;
        }
        storageApi.set({
          kontextDokumente: updated,
          kontextManuell:   manuell
        }, () => {
          setStatus('✅ Kontext gespeichert!', '#90c890');
          fileInput.value = '';
          ladeKontext();
          saveBtn.disabled = false;
          saveBtn.textContent = '💾 Kontext speichern';
        });
      });
    } catch (err) {
      setStatus('❌ ' + err.message, '#f77');
      saveBtn.disabled = false;
      saveBtn.textContent = '💾 Kontext speichern';
    }
  });

  deleteBtn.addEventListener('click', () => {
    if (!confirm('Gesamten Kontext wirklich löschen?')) return;
    storageApi.set({ kontextDokumente: [], kontextManuell: '' }, () => {
      if (manuellInput) manuellInput.value = '';
      setStatus('🗑 Kontext gelöscht.', '#f0a070');
      ladeKontext();
    });
  });

  ladeKontext();
})();
