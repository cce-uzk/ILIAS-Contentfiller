// content/detector.js
// Detects whether the current page is ILIAS, which version, and which object type

const ILIASDetector = (() => {

  function isILIAS() {
    const meta = document.querySelector('meta[name="generator"]');
    if (meta && meta.content && meta.content.toUpperCase().includes('ILIAS')) return true;
    if (document.getElementById('ilMainMenu')) return true;
    if (document.getElementById('il_header')) return true;
    if (document.getElementById('ilTopBar')) return true;
    if (document.querySelector('.il-layout-page')) return true;
    if (document.querySelector('.il-maincontrols-metabar')) return true;
    const search = window.location.search;
    if (/[?&](baseClass|ref_id)=/.test(search)) return true;
    return false;
  }

  function isLoggedIn() {
    const rightNav = document.querySelector('#il_right_nav, #ilUserNavigation, .ilUserNavigation');
    if (rightNav) {
      const text = rightNav.textContent || '';
      if (text.includes('Abmelden') || text.includes('Logout')) return true;
    }
    if (document.querySelector('.il-maincontrols-metabar')) {
      const loginForm = document.querySelector('form[name="formlogin"]');
      if (!loginForm) return true;
    }
    const loginForm = document.querySelector('form[name="formlogin"], #il_center_col form[action*="login"]');
    return !loginForm;
  }

  function getVersion() {
    if (document.body && document.body.dataset.iliasVersion === '9') return 9;
    if (document.querySelector('.il-layout-page')) return 9;
    if (document.querySelector('.il-maincontrols-metabar')) return 9;
    return 8;
  }

  function getObjectType() {
    const params    = new URLSearchParams(window.location.search);
    const baseClass = (params.get('baseClass') || '').toLowerCase();
    const cmdClass  = (params.get('cmdClass')  || '').toLowerCase();
    const cmd       = (params.get('cmd')       || '').toLowerCase();

    // --- Prüfungseinstellungen ---
    // URL: cmdClass=ilObjTestSettingsMainGUI
    if (cmdClass.includes('ilobjtestsettingsmaingui') ||
        cmdClass.includes('testsettings') ||
        cmdClass.includes('testsetup')) return 'pruefungssetup';

    // --- Einleitungsseite (Test) ---
    // URL: cmdClass=ilTestPageGUI&cmd=edit + introductionpage
    if (cmdClass.includes('iltestpagegui') ||
        window.location.href.includes('introductionpage') ||
        window.location.href.includes('editIntroduction')) return 'einleitung';

    // --- Lernmodul ---
    if (baseClass.includes('lmeditor') ||
        baseClass.includes('ilobjlearningmodulegui') ||
        cmdClass.includes('lmeditor')) {
      // Frageneditor innerhalb des Lernmoduls → als Test behandeln
      if (document.querySelector('input[name*="choice[answer]"], input[name*="answer_text"], #question_text, td.ilValignTop input[type="text"]')) {
        return 'test';
      }
      return 'lernmodul';
    }

    // --- Test & Fragen ---
    if (baseClass.includes('ilobjtestgui') ||
        baseClass.includes('ilobjquestionpoolgui') ||
        baseClass.includes('iltestexpress') ||
        baseClass.includes('ilassquestion') ||
        cmdClass.includes('question') ||
        cmdClass.includes('singlechoice') ||
        cmdClass.includes('multiplechoice') ||
        cmdClass.includes('asssingle') ||
        cmdClass.includes('assmultiple') ||
        cmdClass.toLowerCase().includes('ass') ||
        baseClass.includes('testgui')) return 'test';

    // --- Aufgabe / Übungsmodul ---
    if (baseClass.includes('ilobjexercisegui') ||
        baseClass.includes('exercise') ||
        cmdClass.includes('exercise')) return 'aufgabe';

    // --- Kurs-Einstellungen (Audit) ---
    // URL: baseClass=ilrepositorygui&cmd=edit oder cmdClass=ilObjectPropertiesGUI
    if ((baseClass.includes('ilrepositorygui') || baseClass.includes('ilobjcoursegui')) &&
        (cmd === 'edit' || cmd === 'properties') &&
        document.querySelector('input[name="activation_online"]')) return 'kurs';

    // --- Buchungspool-Zeitplan (Audit) ---
    if (cmdClass.includes('ilbookingschedulegui') && cmd === 'edit') return 'buchungsplan';

    // --- Buchungspool-Einstellungen (Audit) ---
    if ((cmdClass.includes('ilobjbookingpoolgui') || cmdClass.includes('bookingpool')) &&
        cmd === 'edit') return 'buchungspool';

    // --- Wiki ---
    if (baseClass.includes('ilwikihandlergui') ||
        cmdClass.includes('ilwikipagegui') ||
        cmdClass.includes('wiki')) return 'wiki';

    // --- Kursseite / Seiten-Editor (URL-basiert) ---
    if (baseClass.includes('pageeditor') ||
        baseClass.includes('ilpageeditor') ||
        baseClass.includes('ilcospageobjectgui') ||
        baseClass.includes('ilobjcoursegui') ||
        baseClass.includes('ilrepositorygui') ||
        cmdClass.includes('pageeditor') ||
        cmdClass.includes('containerpagegui') ||
        cmdClass.includes('ilcontainerpagegui') ||
        (cmd === 'edit' && cmdClass.includes('page'))) return 'kursseite';

    // --- TinyMCE sichtbar = Seiten-Editor aktiv ---
    if (document.querySelector('.mce-container') ||
        document.querySelector('.tox-editor-container') ||
        (typeof tinymce !== 'undefined' && tinymce.editors && tinymce.editors.length > 0)) {
      return 'kursseite';
    }

    // --- ILIAS 9 Block-Editor / Kurs-Inhaltsseite ---
    if (document.querySelector('[data-copg-ed-type], .il-page-cont-editor')) return 'kursseite';

    // --- ILIAS 9: Kursseite ohne speziellen baseClass (normaler Kurs-Kontext) ---
    // Wenn wir auf einer ILIAS-Seite sind und ein ref_id haben, behandeln wir
    // es als Kursseite (sicherster Fallback für Content-Erstellung)
    const refId = params.get('ref_id');
    if (refId && (
      baseClass === '' ||
      baseClass.includes('ilrepositorygui') ||
      baseClass.includes('ilcourse') ||
      baseClass.includes('ilobj')
    )) return 'kursseite';

    return null;
  }

  function getObjectTypeLabel(type) {
    const labels = {
      lernmodul:      'Lernmodul',
      kursseite:      'Kursseite / Seiten-Editor',
      test:           'Test / Frage',
      aufgabe:        'Aufgabe (Übungsmodul)',
      pruefungssetup: 'Prüfungseinstellungen',
      einleitung:     'Einleitungsseite (Prüfung)',
      wiki:           'Wiki-Seite',
      kurs:           'Kurs-Einstellungen',
      buchungspool:   'Buchungspool-Einstellungen',
      buchungsplan:   'Buchungspool-Zeitplan',
    };
    return labels[type] || 'Nicht erkannt';
  }

  return { isILIAS, isLoggedIn, getVersion, getObjectType, getObjectTypeLabel };
})();

window.ILIASDetector = ILIASDetector;
