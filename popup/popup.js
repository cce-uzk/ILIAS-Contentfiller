// popup.js

const storageApi = typeof browser !== 'undefined' ? browser.storage.local : chrome.storage.local;
const get = keys => new Promise(r => storageApi.get(keys, r));
const set = obj  => new Promise(r => storageApi.set(obj, r));

// ── Übersetzungen / Translations ─────────────────────────────────────────────

const TRANSLATIONS = {
  de: {
    // Tabs
    tab_settings: '⚙️ Einstellungen',
    tab_context:  '📚 Kontext',
    // Einstellungen-Tab — Labels
    label_provider:          'KI-Anbieter',
    label_apikey:            'API Key',
    label_model:             'Modell',
    label_model_optional:    '(optional — leer = Standard)',
    label_language:          'Sprache der KI-Inhalte',
    lang_de:                 'Deutsch',
    lang_en:                 'English',
    label_autosave:          'Automatisch speichern nach Einfügen',
    toggle_key_title:        'Anzeigen/Verbergen',
    // Einstellungen-Tab — Buttons & Abschnitte
    btn_save:       '💾 Einstellungen speichern',
    section_backup: '🔑 Einstellungen sichern & wiederherstellen',
    btn_export:     '📋 Exportieren',
    btn_import:     '📥 Importieren',
    export_placeholder: 'Hier erscheint dein Export-Code — oder füge einen Import-Code ein…',
    // Status-Leiste
    status_apikey_label:   'API Key',
    status_provider_label: 'Anbieter',
    // Provider-Warnung
    provider_warning: '⚠️ <strong>Hinweis:</strong> Dieser Anbieter liegt außerhalb der institutionellen KI-Infrastruktur der UzK. Anfragen und Inhalte werden an externe Server übertragen. Für den produktiven Einsatz wird KI:connect NRW empfohlen.',
    // Kontext-Tab
    kontext_hint: '📚 <strong>Kurskontext für die KI:</strong> Lade Dokumente hoch oder gib Text ein, der als Hintergrundwissen bei jeder KI-Generierung mitgeschickt wird. So bleibt die KI fachlich und thematisch an deinem Material.',
    label_kontext_datei:          'Dokument hinzufügen',
    label_kontext_datei_optional: '(Word .docx oder Text .txt)',
    field_hint_kontext:  'Vollständiger Text wird gespeichert (Gesamtlimit: 40.000 Zeichen). Unterstützt: .docx, .txt, .md, .pdf (Text-PDFs)',
    field_hint_kontext2: 'Vollständiger Text wird gespeichert (Gesamtlimit: 40.000 Zeichen).',
    label_kontext_manuell:          'Freier Kontext',
    label_kontext_manuell_optional: '(optional)',
    kontext_manuell_placeholder: 'Zum Beispiel: Vorlesungsgliederung, Kernbegriffe, fachliche Schwerpunkte…',
    btn_kontext_save:    '💾 Kontext speichern',
    section_saved_docs:  '📂 Hinterlegte Dokumente',
    btn_kontext_delete:  '🗑 Gesamten Kontext löschen',
    // Dynamische Strings
    apikey_set:             '✅ Gesetzt',
    apikey_missing:         '❌ Fehlt',
    model_default_prefix:   'Standard: ',
    saved:                  '✅ Gespeichert!',
    no_export:              '⚠️ Keine Einstellungen zum Exportieren gefunden.',
    export_copied:          '✅ Export-Code kopiert! Sicher aufbewahren.',
    export_shown:           '✅ Export-Code angezeigt — bitte kopieren.',
    import_paste:           '⚠️ Bitte Export-Code ins Textfeld einfügen.',
    import_ok_prefix:       '✅ Wiederhergestellt! (Export vom ',
    import_ok_suffix:       ')',
    import_err:             '❌ Ungültiger Code: ',
    models_enter_key:       '⚠️ Bitte zuerst API Key eintragen.',
    models_fetch_err:       '❌ Abruf fehlgeschlagen: ',
    models_none:            'Keine Modelle gefunden',
    review_no_key:          '⚠️ Bitte zuerst im Tab "Einstellungen" einen API Key hinterlegen.',
    review_no_code:         '⚠️ Bitte Code einfügen.',
    review_author:          '⏳ Autor analysiert…',
    review_critic:          '⏳ Critic prüft…',
    review_start:           '▶ Review starten',
    verdict_ok:    '✔ Critic sieht keine kritischen Probleme. Code kann getestet werden.',
    verdict_error: '⚠ Wahrscheinliche Fehlerursache gefunden — bitte vor dem Testen an Claude weitergeben.',
    verdict_warn:  '~ Anmerkungen vorhanden, aber keine klare Fehlerursache — selbst entscheiden.',
    kontext_empty:          'Noch keine Dokumente hinterlegt.',
    kontext_loading_prefix: '⏳ Lese Datei ',
    kontext_loading_suffix: '…',
    kontext_saving:         '⏳ Speichere…',
    kontext_saved:          '✅ Kontext gespeichert!',
    kontext_limit:          '⚠️ Gesamt-Limit (40.000 Z.) überschritten — bitte ein Dokument entfernen.',
    kontext_deleted:        '🗑 Kontext gelöscht.',
    kontext_doc_removed:    '🗑 Dokument entfernt.',
    kontext_confirm_delete: 'Gesamten Kontext wirklich löschen?',
    kontext_total_prefix:   'Gesamt: ',
    kontext_total_suffix:   ' Zeichen',
  },
  en: {
    // Tabs
    tab_settings: '⚙️ Settings',
    tab_context:  '📚 Context',
    // Settings tab — Labels
    label_provider:          'AI Provider',
    label_apikey:            'API Key',
    label_model:             'Model',
    label_model_optional:    '(optional — empty = default)',
    label_language:          'Language of AI Content',
    lang_de:                 'German',
    lang_en:                 'English',
    label_autosave:          'Auto-save after inserting',
    toggle_key_title:        'Show/Hide',
    // Settings tab — Buttons & sections
    btn_save:       '💾 Save Settings',
    section_backup: '🔑 Backup & Restore Settings',
    btn_export:     '📋 Export',
    btn_import:     '📥 Import',
    export_placeholder: 'Your export code appears here — or paste an import code…',
    // Status bar
    status_apikey_label:   'API Key',
    status_provider_label: 'Provider',
    // Provider warning
    provider_warning: '⚠️ <strong>Note:</strong> This provider is outside the UzK institutional AI infrastructure. Requests and content are transmitted to external servers. KI:connect NRW is recommended for productive use.',
    // Context tab
    kontext_hint: '📚 <strong>Course Context for AI:</strong> Upload documents or enter text to be included as background knowledge with every AI generation. This keeps the AI focused on your specific subject matter.',
    label_kontext_datei:          'Add Document',
    label_kontext_datei_optional: '(Word .docx or Text .txt)',
    field_hint_kontext:  'Full text is saved (total limit: 40,000 characters). Supported: .docx, .txt, .md, .pdf (text-based PDFs)',
    field_hint_kontext2: 'Full text is saved (total limit: 40,000 characters).',
    label_kontext_manuell:          'Free Context',
    label_kontext_manuell_optional: '(optional)',
    kontext_manuell_placeholder: 'For example: course outline, key concepts, subject-specific focus areas…',
    btn_kontext_save:    '💾 Save Context',
    section_saved_docs:  '📂 Saved Documents',
    btn_kontext_delete:  '🗑 Delete All Context',
    // Dynamic strings
    apikey_set:             '✅ Set',
    apikey_missing:         '❌ Missing',
    model_default_prefix:   'Default: ',
    saved:                  '✅ Saved!',
    no_export:              '⚠️ No settings found to export.',
    export_copied:          '✅ Export code copied! Keep it safe.',
    export_shown:           '✅ Export code shown — please copy it.',
    import_paste:           '⚠️ Please paste an export code into the text field.',
    import_ok_prefix:       '✅ Restored! (Export from ',
    import_ok_suffix:       ')',
    import_err:             '❌ Invalid code: ',
    models_enter_key:       '⚠️ Please enter an API key first.',
    models_fetch_err:       '❌ Fetch failed: ',
    models_none:            'No models found',
    review_no_key:          '⚠️ Please set an API key first in the "Settings" tab.',
    review_no_code:         '⚠️ Please paste code.',
    review_author:          '⏳ Author analyzing…',
    review_critic:          '⏳ Critic reviewing…',
    review_start:           '▶ Start Review',
    verdict_ok:    '✔ Critic found no critical issues. Code can be tested.',
    verdict_error: '⚠ Probable root cause found — please share with Claude before testing.',
    verdict_warn:  '~ Notes available, but no clear root cause — use your own judgment.',
    kontext_empty:          'No documents saved yet.',
    kontext_loading_prefix: '⏳ Reading file ',
    kontext_loading_suffix: '…',
    kontext_saving:         '⏳ Saving…',
    kontext_saved:          '✅ Context saved!',
    kontext_limit:          '⚠️ Total limit (40,000 chars) exceeded — please remove a document.',
    kontext_deleted:        '🗑 Context deleted.',
    kontext_doc_removed:    '🗑 Document removed.',
    kontext_confirm_delete: 'Really delete all context?',
    kontext_total_prefix:   'Total: ',
    kontext_total_suffix:   ' characters',
  }
};

let currentLang = 'de';
const t = key => (TRANSLATIONS[currentLang] || TRANSLATIONS.de)[key] || key;

function applyTranslations(lang) {
  currentLang = lang;
  const tr = TRANSLATIONS[lang] || TRANSLATIONS.de;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const val = tr[el.dataset.i18n];
    if (val !== undefined) el.textContent = val;
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const val = tr[el.dataset.i18nHtml];
    if (val !== undefined) el.innerHTML = val;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const val = tr[el.dataset.i18nPlaceholder];
    if (val !== undefined) el.placeholder = val;
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const val = tr[el.dataset.i18nTitle];
    if (val !== undefined) el.title = val;
  });
}

// ── Provider-Metadaten ────────────────────────────────────────────────────────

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

// ── Elemente ──────────────────────────────────────────────────────────────────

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

  defaultModelHint.textContent = t('model_default_prefix') + meta.defaultModel;
  customModelInput.placeholder = meta.defaultModel;

  statusProvider.textContent = meta.label;

  if (providerWarning) providerWarning.style.display = meta.extern ? 'block' : 'none';
}

providerSelect.addEventListener('change', () => {
  updateProviderUI(providerSelect.value);
});

// Sprache sofort beim Umschalten anwenden (vor dem Speichern)
langRadios.forEach(r => {
  r.addEventListener('change', () => {
    if (r.checked) {
      applyTranslations(r.value);
      updateProviderUI(providerSelect.value); // Model-Hint neu rendern
    }
  });
});

async function loadSettings() {
  let result = {};
  try {
    result = await get(['apiKey', 'autoSave', 'language', 'provider', 'customModel']);
  } catch(e) {
    console.error('Storage Fehler:', e);
  }

  // Sprache zuerst setzen, damit t() für nachfolgende UI-Updates korrekt arbeitet
  const lang = result.language || 'de';
  currentLang = lang;
  langRadios.forEach(r => { if (r.value === lang) r.checked = true; });

  const provider = result.provider || 'kiconnect';
  providerSelect.value = provider;
  updateProviderUI(provider);

  if (result.apiKey && result.apiKey.length > 0) {
    apiKeyInput.value = result.apiKey;
    setApiKeyStatus(true);
  } else {
    apiKeyInput.value = '';
    setApiKeyStatus(false);
  }

  autoSaveCb.checked = !!result.autoSave;

  if (result.customModel) customModelInput.value = result.customModel;
  const ipRangeEl = document.getElementById('ip-range');
  if (ipRangeEl && result.ipRange) ipRangeEl.value = result.ipRange;

  // Alle statischen UI-Texte übersetzen
  applyTranslations(lang);
}

function setApiKeyStatus(hasKey) {
  statusApiKey.textContent = hasKey ? t('apikey_set') : t('apikey_missing');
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

  saveStatus.textContent = t('saved');
  setTimeout(() => { saveStatus.textContent = ''; }, 2000);
});

toggleKeyBtn.addEventListener('click', () => {
  apiKeyInput.type = apiKeyInput.type === 'password' ? 'text' : 'password';
  toggleKeyBtn.textContent = apiKeyInput.type === 'password' ? '👁' : '🙈';
});

apiKeyInput.addEventListener('keydown', e => { if (e.key === 'Enter') saveBtn.click(); });

// ── Modelle abrufen ───────────────────────────────────────────────────────────

const fetchModelsBtn = document.getElementById('btn-fetch-models');
const modelList      = document.getElementById('model-list');

if (fetchModelsBtn) {
  fetchModelsBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();
    if (!apiKey) { saveStatus.textContent = t('models_enter_key'); return; }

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
        : `<span style="color:#aaa;font-size:11px;">${t('models_none')}</span>`;

      modelList.querySelectorAll('.model-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          customModelInput.value = chip.dataset.model;
          modelList.querySelectorAll('.model-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
        });
      });
    } catch(e) {
      saveStatus.textContent = t('models_fetch_err') + e.message;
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


// ── Export / Import ───────────────────────────────────────────────────────────

document.getElementById('btn-export').addEventListener('click', async () => {
  const result = await get(['apiKey', 'autoSave', 'language', 'provider', 'customModel']);
  if (!result.apiKey) {
    saveStatus.textContent = t('no_export');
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
    saveStatus.textContent = t('export_copied');
  } catch(e) {
    saveStatus.textContent = t('export_shown');
  }
  setTimeout(() => { saveStatus.textContent = ''; }, 4000);
});

document.getElementById('btn-import').addEventListener('click', async () => {
  const field = document.getElementById('export-import-field');
  const code = field.value.trim();
  if (!code) {
    saveStatus.textContent = t('import_paste');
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
    saveStatus.textContent = t('import_ok_prefix') + (decoded.exported || '?') + t('import_ok_suffix');
    setTimeout(() => { saveStatus.textContent = ''; }, 4000);
  } catch(e) {
    saveStatus.textContent = t('import_err') + e.message;
  }
});

// ── IP-Range speichern ────────────────────────────────────────────────────────

const saveIpBtn    = document.getElementById('btn-save-ip');
const ipSaveStatus = document.getElementById('ip-save-status');

if (saveIpBtn) {
  saveIpBtn.addEventListener('click', async () => {
    const ipRange = document.getElementById('ip-range')?.value.trim() || '';
    await set({ ipRange });
    if (ipSaveStatus) {
      ipSaveStatus.textContent = t('saved');
      setTimeout(() => { ipSaveStatus.textContent = ''; }, 2000);
    }
  });
}

// ── Tab-Switching ─────────────────────────────────────────────────────────────

document.querySelectorAll('.popup-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.popup-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.popup-tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
  });
});

// ── Code Review ───────────────────────────────────────────────────────────────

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
    if (!code) { reviewStatus.textContent = t('review_no_code'); return; }

    const settings = await get(['apiKey', 'provider', 'customModel']);
    if (!settings.apiKey) {
      reviewStatus.textContent = t('review_no_key');
      return;
    }

    reviewBtn.disabled = true;
    reviewBtn.textContent = t('review_author');
    reviewResult.style.display = 'none';
    reviewVerdict.style.display = 'none';
    reviewStatus.textContent = '';
    textAutor.textContent = '';
    textCritic.textContent = '';

    const baseMsg = code + (context ? '\n\nFehlerbeschreibung:\n' + context : '');

    try {
      const autorText = await sendToBackgroundReview(AUTHOR_SYSTEM, baseMsg, settings);
      textAutor.textContent = autorText;

      reviewBtn.textContent = t('review_critic');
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
        reviewVerdict.textContent = t('verdict_ok');
      } else if (hasWarning) {
        reviewVerdict.className = 'review-verdict error';
        reviewVerdict.textContent = t('verdict_error');
      } else {
        reviewVerdict.className = 'review-verdict warn';
        reviewVerdict.textContent = t('verdict_warn');
      }

    } catch(err) {
      reviewVerdict.style.display = 'block';
      reviewVerdict.className = 'review-verdict error';
      reviewVerdict.textContent = '❌ ' + err.message;
      reviewResult.style.display = 'block';
    }

    reviewBtn.disabled = false;
    reviewBtn.textContent = t('review_start');
  });
}

loadSettings();

// ── Kontext-Tab ───────────────────────────────────────────────────────────────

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
        listeEl.textContent = t('kontext_empty');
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
        html += '<div style="padding:6px 0 0;color:#777;font-size:10px;">' +
          t('kontext_total_prefix') + gesamtZeichen + ' / ' + MAX_ZEICHEN_GESAMT + t('kontext_total_suffix') +
        '</div>';
        listeEl.innerHTML = html;

        listeEl.querySelectorAll('.kontext-remove-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.idx, 10);
            storageApi.get(['kontextDokumente'], (r) => {
              const docs = r.kontextDokumente || [];
              docs.splice(idx, 1);
              storageApi.set({ kontextDokumente: docs }, () => {
                setStatus(t('kontext_doc_removed'), '#f0a070');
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
    saveBtn.textContent = t('kontext_saving');
    try {
      const manuell = manuellInput.value.trim();
      let neuesDokument = null;
      if (fileInput.files.length > 0) {
        const file = fileInput.files[0];
        setStatus(t('kontext_loading_prefix') + file.name + t('kontext_loading_suffix'), '#aad');
        const text = await extrahiereText(file);
        const normalisiert = normalisiereText(text);
        neuesDokument = { name: file.name, text: normalisiert, uploaded: Date.now() };
      }
      storageApi.get(['kontextDokumente'], (result) => {
        const bestehende = result.kontextDokumente || [];
        const updated = neuesDokument ? bestehende.concat([neuesDokument]) : bestehende;
        const gesamt = updated.reduce((s, d) => s + d.text.length, 0) + manuell.length;
        if (gesamt > MAX_ZEICHEN_GESAMT) {
          setStatus(t('kontext_limit'), '#f77');
          saveBtn.disabled = false;
          saveBtn.textContent = t('btn_kontext_save');
          return;
        }
        storageApi.set({
          kontextDokumente: updated,
          kontextManuell:   manuell
        }, () => {
          setStatus(t('kontext_saved'), '#90c890');
          fileInput.value = '';
          ladeKontext();
          saveBtn.disabled = false;
          saveBtn.textContent = t('btn_kontext_save');
        });
      });
    } catch (err) {
      setStatus('❌ ' + err.message, '#f77');
      saveBtn.disabled = false;
      saveBtn.textContent = t('btn_kontext_save');
    }
  });

  deleteBtn.addEventListener('click', () => {
    if (!confirm(t('kontext_confirm_delete'))) return;
    storageApi.set({ kontextDokumente: [], kontextManuell: '' }, () => {
      if (manuellInput) manuellInput.value = '';
      setStatus(t('kontext_deleted'), '#f0a070');
      ladeKontext();
    });
  });

  ladeKontext();
})();
