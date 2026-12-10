(function () {
  'use strict';

  var I18n = window.MagnetI18n;
  var Platform = window.MagnetPlatform;
  var Engine = window.MagnetEngine;
  var Sound = window.MagnetSound;
  var Editor = window.MagnetEditor;

  var STORAGE_STARS = 'magnetbot_stars_v2';
  var STORAGE_STARS_V1 = 'magnetbot_stars_v1';
  var STORAGE_STARS_SCHEMA = 'magnetbot_stars_schema_v3';
  var STORAGE_LANG = 'magnetbot_lang_v2';
  var STORAGE_SKIN = 'magnetbot_skin_v2';
  var STORAGE_SEEN_NOTES = 'magnetbot_notes_v2';
  var STORAGE_ERROR_LOG = 'magnetbot_error_log_v2';
  var STEP_MS = 85;
  var COMPASS_MS = 170;

  var runtimeErrorLog = [];
  window.__magnetBotErrorLog = runtimeErrorLog;

  function logRuntimeError(source, err) {
    var msg = err && err.message ? String(err.message) : String(err || 'Unknown error');
    runtimeErrorLog.push({
      time: new Date().toISOString(),
      source: source,
      message: msg
    });
    if (runtimeErrorLog.length > 20) {
      runtimeErrorLog.shift();
    }
    Platform.storage.set(STORAGE_ERROR_LOG, runtimeErrorLog);
    if (typeof console !== 'undefined' && console.error) {
      console.error('[Magnet-Bot]', source, err);
    }
  }

  window.addEventListener('error', function (e) {
    logRuntimeError('window.error', (e && (e.error || e.message)) || 'Script error');
  });

  window.addEventListener('unhandledrejection', function (e) {
    logRuntimeError('unhandledrejection', e ? e.reason : 'Promise rejected');
  });

  var DIR_ANGLES = {
    E: 0,
    S: Math.PI / 2,
    W: Math.PI,
    N: -Math.PI / 2
  };

  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var boardWrap = canvas.parentElement;

  var appTitleEl = document.getElementById('app-title');
  var levelLabelEl = document.getElementById('level-label');
  var polePrefixEl = document.getElementById('pole-prefix');
  var botPolBadgeEl = document.getElementById('bot-pol-badge');
  var botPolTextEl = document.getElementById('bot-pol-text');
  var movesLabelEl = document.getElementById('moves-label');
  var movesCountEl = document.getElementById('moves-count');
  var parLabelEl = document.getElementById('par-label');
  var totalStarsEl = document.getElementById('total-stars');
  var maxStarsEl = document.getElementById('max-stars');
  var bossPillEl = document.getElementById('boss-pill');
  var bossCountEl = document.getElementById('boss-count');
  var maxBossesEl = document.getElementById('max-bosses');
  var bossBadgeEl = document.getElementById('boss-badge');
  var notebookBtn = document.getElementById('notebook-btn');
  var notebookBtnText = document.getElementById('notebook-btn-text');
  var notebookDotEl = document.getElementById('notebook-dot');
  var skinsBtn = document.getElementById('skins-btn');
  var editorBtn = document.getElementById('editor-btn');
  var langBtn = document.getElementById('lang-btn');
  var soundBtn = document.getElementById('sound-btn');

  var labTabsEl = document.getElementById('lab-tabs');
  var tipBannerEl = document.getElementById('tip-banner');
  var tipTextEl = document.getElementById('tip-text');
  var zapBannerEl = document.getElementById('zap-banner');
  var zapTextEl = document.getElementById('zap-text');
  var zapUndoBtn = document.getElementById('zap-undo-btn');
  var zapRestartBtn = document.getElementById('zap-restart-btn');
  var editorPanelEl = document.getElementById('editor-panel');
  var editorNameInput = document.getElementById('editor-name-input');
  var editorAuthorInput = document.getElementById('editor-author-input');
  var editorSizeLabelEl = document.getElementById('editor-size-label');
  var editorSizeGroupEl = document.getElementById('editor-size-group');
  var editorPaletteEl = document.getElementById('editor-palette');
  var editorCheckBtn = document.getElementById('editor-check-btn');
  var editorTestBtn = document.getElementById('editor-test-btn');
  var editorSaveBtn = document.getElementById('editor-save-btn');
  var editorShareBtn = document.getElementById('editor-share-btn');
  var editorMyLevelsBtn = document.getElementById('editor-mylevels-btn');
  var editorClearBtn = document.getElementById('editor-clear-btn');
  var editorExitBtn = document.getElementById('editor-exit-btn');
  var controlsRowEl = document.getElementById('controls-row');
  var undoBtn = document.getElementById('undo-btn');
  var restartBtn = document.getElementById('restart-btn');
  var hintBtn = document.getElementById('hint-btn');
  var customPlayBarEl = document.getElementById('custom-play-bar');
  var backToEditorBtn = document.getElementById('back-to-editor-btn');
  var saveSharedBtn = document.getElementById('save-shared-btn');
  var backToCampaignBtn = document.getElementById('back-to-campaign-btn');
  var levelPillsEl = document.getElementById('level-pills');
  var legendWrapEl = document.getElementById('legend-wrap');
  var legendBarEl = document.getElementById('legend-bar');
  var touchGuideEl = document.getElementById('touch-guide');

  var winModalEl = document.getElementById('win-modal');
  var modalStarsEl = document.getElementById('modal-stars');
  var modalTitleEl = document.getElementById('modal-title');
  var modalSubtitleEl = document.getElementById('modal-subtitle');
  var skinToastEl = document.getElementById('skin-toast');
  var modalReplayBtn = document.getElementById('modal-replay-btn');
  var modalEditorBtn = document.getElementById('modal-editor-btn');
  var modalShareBtn = document.getElementById('modal-share-btn');
  var modalNextBtn = document.getElementById('modal-next-btn');

  var mylevelsModalEl = document.getElementById('mylevels-modal');
  var mylevelsTitleEl = document.getElementById('mylevels-title');
  var mylevelsCloseBtn = document.getElementById('mylevels-close-btn');
  var importCodeInput = document.getElementById('import-code-input');
  var importCodeBtn = document.getElementById('import-code-btn');
  var mylevelsListEl = document.getElementById('mylevels-list');

  var shareModalEl = document.getElementById('share-modal');
  var shareTitleEl = document.getElementById('share-title');
  var shareCloseBtn = document.getElementById('share-close-btn');
  var shareSubtitleEl = document.getElementById('share-subtitle');
  var shareUrlInput = document.getElementById('share-url-input');
  var shareCopyBtn = document.getElementById('share-copy-btn');
  var shareNativeBtn = document.getElementById('share-native-btn');
  var shareStatusEl = document.getElementById('share-status');

  var notebookModalEl = document.getElementById('notebook-modal');
  var notebookTitleEl = document.getElementById('notebook-title');
  var notebookIntroEl = document.getElementById('notebook-intro');
  var notebookGridEl = document.getElementById('notebook-grid');
  var notebookCloseBtn = document.getElementById('notebook-close-btn');

  var skinsModalEl = document.getElementById('skins-modal');
  var skinsTitleEl = document.getElementById('skins-title');
  var skinsIntroEl = document.getElementById('skins-intro');
  var skinsGridEl = document.getElementById('skins-grid');
  var skinsCloseBtn = document.getElementById('skins-close-btn');

  var lang = Platform.storage.get(STORAGE_LANG, 'bg');
  if (lang !== 'bg' && lang !== 'en') lang = 'bg';

  var SKIN_TRAILS = {
    classic: { colors: ['#38bdf8', '#94a3b8'], shape: 'circle', gravity: 0, size: 3.4, life: 420, landingCount: 6 },
    santa: { colors: ['#ffffff', '#e0f2fe', '#bae6fd'], shape: 'snow', gravity: 48, size: 4.2, life: 620, landingCount: 11 },
    gift: { colors: ['#ef4444', '#22c55e', '#facc15', '#ffffff'], shape: 'star', gravity: 25, size: 4.4, life: 560, landingCount: 11 },
    cat: { colors: ['#f472b6', '#fbcfe8', '#fde047'], shape: 'paw', gravity: 0, size: 4.3, life: 540, landingCount: 10 },
    astro: { colors: ['#38bdf8', '#a78bfa', '#f8fafc'], shape: 'star', gravity: -15, size: 4.0, life: 540, landingCount: 9 },
    spider: { colors: ['#f8fafc', '#cbd5e1', '#ef4444', '#60a5fa'], shape: 'web', gravity: 0, size: 4.4, life: 520, landingCount: 10 },
    knight: { colors: ['#93c5fd', '#e2e8f0', '#facc15'], shape: 'spark', gravity: 0, size: 4.0, life: 480, landingCount: 10 },
    pixel: { colors: ['#4ade80', '#22c55e', '#22d3ee', '#a16207'], shape: 'square', gravity: 20, size: 4.5, life: 500, landingCount: 10 },
    ninja: { colors: ['#334155', '#facc15', '#f8fafc'], shape: 'spark', gravity: 0, size: 4.0, life: 460, landingCount: 9 },
    brick: { colors: ['#facc15', '#ef4444', '#3b82f6', '#22c55e'], shape: 'circle', gravity: 35, size: 4.5, life: 520, landingCount: 10 },
    golden: { colors: ['#facc15', '#fef08a', '#f59e0b'], shape: 'star', gravity: -20, size: 4.3, life: 560, landingCount: 11 },
    dragon: { colors: ['#f97316', '#facc15', '#ef4444'], shape: 'circle', gravity: -55, size: 4.5, life: 540, landingCount: 11 }
  };

  function isValidSkinId(skinId) {
    for (var i = 0; i < Engine.SKINS.length; i++) {
      if (Engine.SKINS[i].id === skinId) return true;
    }
    return false;
  }

  var bestStars = loadStars();
  var activeSkin = Platform.storage.get(STORAGE_SKIN, 'classic');
  if (!isValidSkinId(activeSkin)) {
    activeSkin = 'classic';
  }
  var seenNotes = Platform.storage.get(STORAGE_SEEN_NOTES, {});

  var levelIndex = 0;
  var activeLabId = 1;
  var levelData = null;
  var currentState = null;
  var history = [];
  var moves = 0;
  var isZapped = false;
  var isWon = false;
  var activeAnim = null;
  var hoveredMagnet = null;
  var hintMagnet = null;
  var pulseRings = [];
  var particles = [];
  var noMoveFlash = null;
  var shakeTime = 0;
  var winModalTimer = null;
  var tipOverride = null;
  var activePointer = null;

  var appMode = 'campaign';
  var activeCustomLevel = null;
  var editorDraft = null;
  var selectedTool = '#';
  var editorPainting = false;
  var editorLastKey = null;
  var editorHoverTile = null;
  var activeShareLevel = null;

  var tileSize = 60;
  var boardPad = 12;
  var cssW = 480;
  var cssH = 340;

  function migrateStarsIfNeeded(starsObj) {
    var schema = Platform.storage.get(STORAGE_STARS_SCHEMA, null);
    if (schema === '60_v1') return starsObj;
    var hasAny = false;
    for (var k in starsObj) {
      if (Object.prototype.hasOwnProperty.call(starsObj, k) && starsObj[k] > 0) {
        hasAny = true;
        break;
      }
    }
    if (!hasAny) {
      Platform.storage.set(STORAGE_STARS_SCHEMA, '60_v1');
      return starsObj;
    }
    var remapped = {};
    for (var key in starsObj) {
      if (!Object.prototype.hasOwnProperty.call(starsObj, key)) continue;
      var id = Number(key);
      var val = starsObj[key];
      if (!id || !val) continue;
      var nextId = id;
      if (id === 17) nextId = 19;
      else if (id >= 18 && id <= 23) nextId = id + 3;
      else if (id === 24) nextId = 27;
      else if (id >= 25 && id <= 31) nextId = id + 6;
      else if (id === 32) nextId = 40;
      remapped[nextId] = Math.max(remapped[nextId] || 0, val);
    }
    Platform.storage.set(STORAGE_STARS, remapped);
    Platform.storage.set(STORAGE_STARS_SCHEMA, '60_v1');
    return remapped;
  }

  function loadStars() {
    var v2 = Platform.storage.get(STORAGE_STARS, null);
    if (v2 && typeof v2 === 'object') return migrateStarsIfNeeded(v2);
    var v1 = Platform.storage.get(STORAGE_STARS_V1, null);
    if (v1 && typeof v1 === 'object') {
      var migrated = migrateStarsIfNeeded(v1);
      Platform.storage.set(STORAGE_STARS, migrated);
      return migrated;
    }
    Platform.storage.set(STORAGE_STARS_SCHEMA, '60_v1');
    return {};
  }

  function saveStars() {
    Platform.storage.set(STORAGE_STARS, bestStars);
  }

  function getTotalStars() {
    var sum = 0;
    for (var i = 0; i < Engine.LEVELS.length; i++) {
      sum += bestStars[Engine.LEVELS[i].id] || 0;
    }
    return sum;
  }

  function getTotalBossCount() {
    var count = 0;
    for (var i = 0; i < Engine.LEVELS.length; i++) {
      if (Engine.LEVELS[i].isBoss) count++;
    }
    return count;
  }

  function getBeatenBossCount() {
    var count = 0;
    for (var i = 0; i < Engine.LEVELS.length; i++) {
      var lvl = Engine.LEVELS[i];
      if (lvl.isBoss && (bestStars[lvl.id] || 0) > 0) {
        count++;
      }
    }
    return count;
  }

  function getLabStars(labId) {
    var sum = 0;
    var count = 0;
    for (var i = 0; i < Engine.LEVELS.length; i++) {
      if (Engine.LEVELS[i].labId === labId) {
        sum += bestStars[Engine.LEVELS[i].id] || 0;
        count += 3;
      }
    }
    return { earned: sum, max: count };
  }

  function tr(key, vars) {
    return I18n.t(lang, key, vars);
  }

  function getThemePalette() {
    var isLight = document.documentElement.classList.contains('light');
    if (isLight) {
      return {
        boardBg: '#dbe4f0',
        floorA: '#f8fafc',
        floorB: '#eef2f7',
        floorGrid: '#cbd5e1',
        floorBolt: '#94a3b8',
        wallBase: '#475569',
        wallTop: '#64748b',
        wallBevel: '#334155',
        wallSeam: 'rgba(15, 23, 42, 0.25)',
        hazardBg: '#272022',
        btnBg: '#334155'
      };
    }
    return {
      boardBg: '#0b1220',
      floorA: '#131f36',
      floorB: '#16243e',
      floorGrid: '#223456',
      floorBolt: '#2c426b',
      wallBase: '#24324d',
      wallTop: '#334669',
      wallBevel: '#182238',
      wallSeam: 'rgba(148, 163, 184, 0.16)',
      hazardBg: '#1f1618',
      btnBg: '#1e293b'
    };
  }

  function setTip(text, mode, isOverride) {
    tipOverride = isOverride ? { text: text, mode: mode } : null;
    tipTextEl.textContent = text;
    tipBannerEl.classList.remove('is-warn', 'is-hint', 'is-flip', 'is-good');
    if (mode === 'warn') tipBannerEl.classList.add('is-warn');
    else if (mode === 'hint') tipBannerEl.classList.add('is-hint');
    else if (mode === 'flip') tipBannerEl.classList.add('is-flip');
    else if (mode === 'good') tipBannerEl.classList.add('is-good');
  }

  function updateSoundButton() {
    var muted = Sound.isMuted();
    soundBtn.textContent = muted ? '🔇' : '🔊';
    soundBtn.title = muted ? tr('soundOff') : tr('soundOn');
  }

  function renderLabTabs() {
    labTabsEl.innerHTML = '';
    for (var i = 0; i < Engine.LABS.length; i++) {
      (function (lab) {
        var st = getLabStars(lab.id);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lab-tab' + (lab.id === activeLabId ? ' active' : '');

        var left = document.createElement('div');
        var t = document.createElement('div');
        t.className = 'lab-tab-title';
        t.textContent = lab.name[lang];
        left.appendChild(t);

        var right = document.createElement('div');
        right.className = 'lab-tab-stars';
        right.textContent = '⭐ ' + st.earned + '/' + st.max;

        btn.appendChild(left);
        btn.appendChild(right);
        btn.addEventListener('click', function () {
          activeLabId = lab.id;
          for (var j = 0; j < Engine.LEVELS.length; j++) {
            if (Engine.LEVELS[j].labId === lab.id) {
              loadLevel(j);
              break;
            }
          }
        });
        labTabsEl.appendChild(btn);
      })(Engine.LABS[i]);
    }
  }

  function renderLevelPills() {
    levelPillsEl.innerHTML = '';
    for (var i = 0; i < Engine.LEVELS.length; i++) {
      (function (idx) {
        var lvl = Engine.LEVELS[idx];
        if (lvl.labId !== activeLabId) return;
        var stars = bestStars[lvl.id] || 0;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lvl-pill' + (idx === levelIndex ? ' active' : '') + (lvl.isBoss ? ' is-boss' : '');
        btn.title = (lvl.isBoss ? '🏆 ' : '') + lvl.name[lang];

        var numSpan = document.createElement('span');
        numSpan.textContent = (lvl.isBoss ? '🏆 ' : '') + String(lvl.id);

        var starSpan = document.createElement('span');
        starSpan.className = 'pill-stars' + (stars === 0 ? ' empty' : '');
        starSpan.textContent = stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';

        btn.appendChild(numSpan);
        btn.appendChild(starSpan);
        btn.addEventListener('click', function () {
          loadLevel(idx);
        });
        levelPillsEl.appendChild(btn);
      })(i);
    }
  }

  function renderLegend() {
    var items = [
      { cls: 'badge-s', label: 'S', key: 'legendS', labs: [1, 2, 3, 4, 5, 6] },
      { cls: 'badge-n', label: 'N', key: 'legendN', labs: [1, 2, 3, 4, 5, 6] },
      { cls: 'badge-fe', label: 'Fe', key: 'legendFe', labs: [1, 2, 3, 4, 5, 6] },
      { cls: 'badge-p', label: '⇄', key: 'legendP', labs: [1, 2, 3, 4, 5, 6] },
      { cls: 'badge-glass', label: '🪟', key: 'legendGlass', labs: [2, 3, 4, 5, 6] },
      { cls: 'badge-cu', label: 'Cu', key: 'legendCopper', labs: [2, 3, 4, 5, 6] },
      { cls: 'badge-k', label: '🧭', key: 'legendCompass', labs: [3, 4, 5, 6] },
      { cls: 'badge-c', label: 'C', key: 'legendGraphite', labs: [3, 4, 5, 6] },
      { cls: 'badge-m', label: 'S', key: 'legendMagS', labs: [3, 4] },
      { cls: 'badge-portal', label: '🌀', key: 'legendPortal', labs: [4, 5, 6] },
      { cls: 'badge-bumper', label: '⟋', key: 'legendBumper', labs: [5, 6] },
      { cls: 'badge-ac', label: '⚡', key: 'legendAC', labs: [5, 6] },
      { cls: 'badge-ice', label: '❄️', key: 'legendIce', labs: [6] },
      { cls: 'badge-crystal', label: '💎', key: 'legendCrystal', labs: [6] }
    ];

    legendBarEl.innerHTML = '';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.labs.indexOf(activeLabId) === -1) continue;
      var div = document.createElement('div');
      div.className = 'legend-item';
      var b = document.createElement('span');
      b.className = 'badge ' + it.cls;
      b.textContent = it.label;
      var txt = document.createElement('span');
      txt.textContent = tr(it.key);
      div.appendChild(b);
      div.appendChild(txt);
      legendBarEl.appendChild(div);
    }
    touchGuideEl.textContent = Platform.isTouchCapable() ? tr('touchHint') : tr('desktopHint');
  }

  function updateAllLabels() {
    appTitleEl.textContent = tr('appTitle');
    polePrefixEl.textContent = tr('poleLabel');
    movesLabelEl.textContent = tr('moves');
    notebookBtnText.textContent = tr('notebookBtn');
    skinsBtn.textContent = tr('skinsBtn');
    if (editorBtn) editorBtn.textContent = tr('editorBtn');
    langBtn.textContent = lang.toUpperCase();
    langBtn.title = tr('langToggleTitle');

    undoBtn.textContent = tr('undo');
    undoBtn.title = tr('undoTitle');
    restartBtn.textContent = tr('restart');
    restartBtn.title = tr('restartTitle');
    hintBtn.textContent = tr('hint');
    hintBtn.title = tr('hintTitle');

    zapTextEl.textContent = tr('zapText');
    zapUndoBtn.textContent = tr('zapUndo');
    zapRestartBtn.textContent = tr('zapRestart');

    modalReplayBtn.textContent = tr('replay');
    if (modalEditorBtn) modalEditorBtn.textContent = tr('backToEditor');
    if (modalShareBtn) modalShareBtn.textContent = tr('editorShareBtn');
    if (backToEditorBtn) backToEditorBtn.textContent = tr('backToEditor');
    if (saveSharedBtn) saveSharedBtn.textContent = tr('saveToMyLevels');
    if (backToCampaignBtn) backToCampaignBtn.textContent = tr('backToGame');

    if (editorNameInput) editorNameInput.placeholder = tr('editorNamePlaceholder');
    if (editorAuthorInput) editorAuthorInput.placeholder = tr('editorAuthorPlaceholder');
    if (editorSizeLabelEl) editorSizeLabelEl.textContent = tr('editorSizeLabel');
    if (editorCheckBtn) editorCheckBtn.textContent = tr('editorCheckBtn');
    if (editorTestBtn) editorTestBtn.textContent = tr('editorTestBtn');
    if (editorSaveBtn) editorSaveBtn.textContent = tr('editorSaveBtn');
    if (editorShareBtn) editorShareBtn.textContent = tr('editorShareBtn');
    if (editorMyLevelsBtn) editorMyLevelsBtn.textContent = tr('editorMyLevelsBtn');
    if (editorClearBtn) editorClearBtn.textContent = tr('editorClearBtn');
    if (editorExitBtn) editorExitBtn.textContent = tr('editorExitBtn');

    if (mylevelsTitleEl) mylevelsTitleEl.textContent = tr('myLevelsTitle');
    if (importCodeInput) importCodeInput.placeholder = tr('myLevelsImportPlaceholder');
    if (importCodeBtn) importCodeBtn.textContent = tr('myLevelsImportBtn');
    if (shareTitleEl) shareTitleEl.textContent = tr('shareTitle');
    if (shareSubtitleEl) shareSubtitleEl.textContent = tr('shareSubtitle');
    if (shareCopyBtn) shareCopyBtn.textContent = tr('shareCopyBtn');
    if (shareNativeBtn) shareNativeBtn.textContent = tr('shareNativeBtn');

    notebookTitleEl.textContent = tr('notebookTitle');
    notebookIntroEl.textContent = tr('notebookIntro');
    skinsTitleEl.textContent = tr('skinsTitle');
    skinsIntroEl.textContent = tr('skinsIntro');

    updateSoundButton();
    renderLabTabs();
    renderLevelPills();
    renderLegend();
    if (appMode === 'editor') {
      renderEditorPalette();
      renderEditorSizePills();
    }
    updateHUD();

    if (levelData && !tipOverride) {
      if (appMode === 'campaign') {
        setTip(Engine.LEVELS[levelIndex].tip[lang]);
      } else if (appMode === 'editor') {
        setTip(tr('editorBanner'));
      } else {
        setCustomPlayDefaultTip();
      }
    }
  }

  function syncModeLayout() {
    var isCampaign = appMode === 'campaign';
    var isEditor = appMode === 'editor';
    var isCustomPlay = !isCampaign && !isEditor;

    labTabsEl.classList.toggle('hidden', !isCampaign);
    if (editorPanelEl) editorPanelEl.classList.toggle('hidden', !isEditor);
    if (controlsRowEl) controlsRowEl.classList.toggle('hidden', isEditor);
    if (legendWrapEl) legendWrapEl.classList.toggle('hidden', isEditor);
    levelPillsEl.classList.toggle('hidden', !isCampaign);
    if (customPlayBarEl) customPlayBarEl.classList.toggle('hidden', !isCustomPlay);
    if (backToEditorBtn) backToEditorBtn.classList.toggle('hidden', appMode !== 'play_editor_test');
    if (saveSharedBtn) saveSharedBtn.classList.toggle('hidden', appMode !== 'play_shared');
    if (backToCampaignBtn) backToCampaignBtn.classList.toggle('hidden', isEditor);
  }

  function setCustomPlayDefaultTip() {
    if (appMode === 'play_editor_test') {
      setTip(tr('editorTestBanner'));
    } else if (activeCustomLevel) {
      if (activeCustomLevel.par > 0) {
        setTip(tr('sharedBanner', { par: activeCustomLevel.par }));
      } else if (activeCustomLevel.author) {
        setTip(tr('sharedBy', { author: activeCustomLevel.author }));
      } else {
        setTip(tr('editorTestBanner'));
      }
    }
  }

  function updateHUD() {
    if (!levelData || !currentState) return;
    if (appMode === 'editor') {
      levelLabelEl.textContent = tr('editorTitle');
      movesCountEl.textContent = '0';
      parLabelEl.textContent = editorDraft && editorDraft.verified
        ? '· ' + tr('goalPar', { par: editorDraft.par })
        : '';
      if (bossBadgeEl) bossBadgeEl.classList.add('hidden');
      boardWrap.classList.remove('is-boss');
      botPolBadgeEl.classList.remove('pol-s');
      botPolBadgeEl.classList.add('pol-n');
      botPolTextEl.textContent = tr('poleN');
      notebookDotEl.classList.add('hidden');
      undoBtn.disabled = true;
      hintBtn.disabled = true;
      zapBannerEl.classList.add('hidden');
      return;
    }

    if (appMode !== 'campaign' && activeCustomLevel) {
      var titleName = activeCustomLevel.name || tr('editorDefaultName');
      var authorSuffix = activeCustomLevel.author
        ? ' · ' + tr('sharedBy', { author: activeCustomLevel.author })
        : '';
      levelLabelEl.textContent = (appMode === 'play_shared'
        ? tr('sharedTitle', { name: titleName })
        : titleName) + authorSuffix;
      movesCountEl.textContent = String(moves);
      parLabelEl.textContent = activeCustomLevel.par > 0
        ? '· ' + tr('goalPar', { par: activeCustomLevel.par })
        : '';
      if (bossBadgeEl) bossBadgeEl.classList.add('hidden');
      boardWrap.classList.remove('is-boss');
    } else {
      var lvl = Engine.LEVELS[levelIndex];
      levelLabelEl.textContent = tr('levelSub', {
        id: lvl.id,
        total: Engine.LEVELS.length,
        name: lvl.name[lang]
      });
      movesCountEl.textContent = String(moves);
      parLabelEl.textContent = '· ' + tr('goalPar', { par: lvl.par });
      if (bossBadgeEl) {
        bossBadgeEl.textContent = tr('bossBadge');
        bossBadgeEl.classList.toggle('hidden', !lvl.isBoss);
      }
      boardWrap.classList.toggle('is-boss', !!lvl.isBoss);
      var hasNewNote = lvl.newFeature && !seenNotes[lvl.newFeature];
      notebookDotEl.classList.toggle('hidden', !hasNewNote);
    }

    totalStarsEl.textContent = String(getTotalStars());
    maxStarsEl.textContent = String(Engine.LEVELS.length * 3);
    if (bossCountEl) bossCountEl.textContent = String(getBeatenBossCount());
    if (maxBossesEl) maxBossesEl.textContent = String(getTotalBossCount());
    if (bossPillEl) bossPillEl.title = tr('bossCounterTitle');

    var pol = currentState.bot ? currentState.bot.pol : 'N';
    botPolBadgeEl.classList.remove('pol-n', 'pol-s');
    botPolBadgeEl.classList.add(pol === 'N' ? 'pol-n' : 'pol-s');
    botPolTextEl.textContent = pol === 'N' ? tr('poleN') : tr('poleS');

    if (appMode !== 'campaign') {
      notebookDotEl.classList.add('hidden');
    }

    undoBtn.disabled = history.length === 0 || !!activeAnim;
    hintBtn.disabled = isWon || isZapped || !!activeAnim;
    zapBannerEl.classList.toggle('hidden', !isZapped);
  }

  function resizeCanvas() {
    if (!levelData) return;
    boardPad = window.innerWidth <= 480 ? 6 : 12;
    var wrapPad = window.innerWidth <= 480 ? 12 : 20;
    var availW = Math.max(220, (boardWrap.clientWidth || (window.innerWidth - 24)) - wrapPad);
    var maxH = window.innerWidth <= 640
      ? Math.min(460, Math.max(220, Math.floor(window.innerHeight * 0.48)))
      : Math.min(440, Math.max(240, window.innerHeight - 380));
    var tW = Math.floor((availW - boardPad * 2) / levelData.W);
    var tH = Math.floor((maxH - boardPad * 2) / levelData.H);
    tileSize = Math.max(28, Math.min(72, Math.min(tW, tH)));

    cssW = levelData.W * tileSize + boardPad * 2;
    cssH = levelData.H * tileSize + boardPad * 2;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function loadLevel(idx) {
    if (winModalTimer) {
      clearTimeout(winModalTimer);
      winModalTimer = null;
    }
    appMode = 'campaign';
    activeCustomLevel = null;
    syncModeLayout();
    levelIndex = Math.max(0, Math.min(Engine.LEVELS.length - 1, idx));
    var lvl = Engine.LEVELS[levelIndex];
    activeLabId = lvl.labId;
    levelData = Engine.parseLevel(lvl);
    currentState = Engine.cloneState(levelData.startState);
    history = [];
    moves = 0;
    isZapped = false;
    isWon = false;
    activeAnim = null;
    hoveredMagnet = null;
    hintMagnet = null;
    pulseRings = [];
    particles = [];
    noMoveFlash = null;
    activePointer = null;
    winModalEl.classList.add('hidden');

    setTip(lvl.tip[lang]);
    resizeCanvas();
    renderLabTabs();
    renderLevelPills();
    renderLegend();
    updateHUD();
  }

  function restartLevel() {
    if (appMode === 'editor') return;
    if (appMode !== 'campaign' && activeCustomLevel) {
      startCustomPlay(activeCustomLevel, appMode);
      return;
    }
    loadLevel(levelIndex);
  }

  function undoMove() {
    if (appMode === 'editor' || history.length === 0 || activeAnim) return;
    if (winModalTimer) {
      clearTimeout(winModalTimer);
      winModalTimer = null;
    }
    var prev = history.pop();
    currentState = Engine.cloneState(prev.state);
    moves = prev.moves;
    isZapped = false;
    isWon = false;
    hintMagnet = null;
    winModalEl.classList.add('hidden');
    if (appMode === 'campaign') {
      setTip(Engine.LEVELS[levelIndex].tip[lang]);
    } else {
      setCustomPlayDefaultTip();
    }
    updateHUD();
  }

  function showHint() {
    if (isWon || isZapped || activeAnim) return;
    var hint = Engine.findBestNextMove(
      levelData.grid,
      currentState,
      levelData.magnets,
      25000
    );
    if (hint.status === 'ok') {
      hintMagnet = hint.magnet;
      Sound.playHint();
      var colName = hint.magnet.type === 'S' ? tr('hintColorS') : tr('hintColorN');
      setTip(
        tr('hintResult', { color: colName, rem: hint.movesRemaining }),
        'hint',
        true
      );
    } else {
      Sound.playNoMove();
      setTip(tr('hintStuck'), 'warn', true);
    }
  }

  function openNotebookModal() {
    var lvl = Engine.LEVELS[levelIndex];
    if (lvl.newFeature && !seenNotes[lvl.newFeature]) {
      seenNotes[lvl.newFeature] = true;
      Platform.storage.set(STORAGE_SEEN_NOTES, seenNotes);
      updateHUD();
    }

    notebookGridEl.innerHTML = '';
    for (var i = 0; i < I18n.NOTEBOOK_ENTRIES.length; i++) {
      var entry = I18n.NOTEBOOK_ENTRIES[i];
      var card = document.createElement('article');
      card.className = 'note-card' + (lvl.newFeature === entry.id ? ' is-highlight' : '');

      var head = document.createElement('div');
      head.className = 'note-head';

      var badge = document.createElement('span');
      badge.className = 'note-badge';
      badge.style.background = entry.color;
      badge.textContent = entry.badge;

      var title = document.createElement('span');
      title.textContent = entry.title[lang];

      head.appendChild(badge);
      head.appendChild(title);

      var fact = document.createElement('p');
      fact.className = 'note-fact';
      fact.textContent = entry.fact[lang];

      var rule = document.createElement('p');
      rule.className = 'note-rule';
      rule.textContent = tr('ruleLabel') + ' ' + entry.rule[lang];

      card.appendChild(head);
      card.appendChild(fact);
      card.appendChild(rule);
      notebookGridEl.appendChild(card);
    }
    notebookModalEl.classList.remove('hidden');
  }

  function openSkinsModal() {
    var total = getTotalStars();
    var beatenBosses = getBeatenBossCount();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var now = performance.now();
    skinsGridEl.innerHTML = '';
    for (var i = 0; i < Engine.SKINS.length; i++) {
      (function (skin) {
        var unlocked = skin.reqBosses
          ? beatenBosses >= skin.reqBosses
          : total >= skin.reqStars;
        var equipped = activeSkin === skin.id;

        var card = document.createElement('div');
        card.className = 'skin-card' + (equipped ? ' equipped' : '') + (skin.holiday ? ' holiday' : '');

        var topRow = document.createElement('div');
        topRow.className = 'skin-card-top';

        var preview = document.createElement('canvas');
        preview.className = 'skin-preview';
        preview.width = Math.round(56 * dpr);
        preview.height = Math.round(56 * dpr);
        var pCtx = preview.getContext('2d');
        if (pCtx) {
          pCtx.save();
          pCtx.scale(dpr, dpr);
          drawBotOnCtx(pCtx, 4, 6, 48, 'N', skin.id, now, 0, 0, 1, false, false);
          pCtx.restore();
        }
        topRow.appendChild(preview);

        var info = document.createElement('div');
        info.className = 'skin-card-info';

        var head = document.createElement('div');
        head.className = 'note-head';
        var icon = document.createElement('span');
        icon.textContent = skin.icon || '🤖';
        var title = document.createElement('span');
        title.textContent = skin.name[lang];
        head.appendChild(icon);
        head.appendChild(title);
        info.appendChild(head);

        if (skin.holiday) {
          var badge = document.createElement('span');
          badge.className = 'skin-badge-holiday';
          badge.textContent = tr('skinHolidayBadge');
          info.appendChild(badge);
        }

        var desc = document.createElement('p');
        desc.className = 'note-fact';
        desc.textContent = skin.desc[lang];
        info.appendChild(desc);

        topRow.appendChild(info);

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm ' + (equipped ? 'btn-primary' : (unlocked ? 'btn-restart' : 'btn-secondary'));
        btn.disabled = !unlocked || equipped;
        btn.textContent = equipped
          ? tr('skinSelected')
          : (unlocked
            ? tr('skinSelect')
            : (skin.reqBosses
              ? tr('skinLockedBoss', { req: skin.reqBosses, cur: beatenBosses })
              : tr('skinLocked', { req: skin.reqStars, cur: total })));

        btn.addEventListener('click', function () {
          if (!unlocked) return;
          activeSkin = skin.id;
          Platform.storage.set(STORAGE_SKIN, activeSkin);
          Sound.playSkinSelect();
          openSkinsModal();
        });

        card.appendChild(topRow);
        card.appendChild(btn);
        skinsGridEl.appendChild(card);
      })(Engine.SKINS[i]);
    }
    skinsModalEl.classList.remove('hidden');
  }

  function spawnParticles(gx, gy, color, count, speed) {
    var cx = boardPad + (gx + 0.5) * tileSize;
    var cy = boardPad + (gy + 0.5) * tileSize;
    var now = performance.now();
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = (0.35 + Math.random() * 0.85) * (speed || 110);
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 4,
        color: color,
        start: now,
        life: 450 + Math.random() * 400
      });
    }
  }

  function spawnSkinTrail(gx, gy, count, speed, nowTs, spread) {
    if (particles.length >= 140) return;
    var cfg = SKIN_TRAILS[activeSkin] || SKIN_TRAILS.classic;
    var sp = typeof spread === 'number' ? spread : 0.15;
    var baseX = boardPad + (gx + 0.5) * tileSize;
    var baseY = boardPad + (gy + 0.5) * tileSize;
    var now = typeof nowTs === 'number' ? nowTs : performance.now();
    var limit = Math.min(count, 140 - particles.length);
    for (var i = 0; i < limit; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = (0.3 + Math.random() * 0.75) * (speed || 65);
      var ox = (Math.random() - 0.5) * tileSize * sp;
      var oy = (Math.random() - 0.5) * tileSize * sp;
      var col = cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
      particles.push({
        x: baseX + ox,
        y: baseY + oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.max(2.5, (cfg.size || 4) * (0.75 + Math.random() * 0.5) * Math.min(1.15, tileSize / 48)),
        color: col,
        shape: cfg.shape || 'circle',
        gravity: cfg.gravity || 0,
        start: now,
        life: (cfg.life || 480) * (0.8 + Math.random() * 0.4)
      });
    }
  }

  function spawnConfetti(gx, gy) {
    var palette = ['#facc15', '#34d399', '#60a5fa', '#f472b6', '#fb7185', '#a78bfa'];
    var cx = boardPad + (gx + 0.5) * tileSize;
    var cy = boardPad + (gy + 0.5) * tileSize;
    var now = performance.now();
    for (var i = 0; i < 42; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 70 + Math.random() * 210;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        gravity: 260,
        size: 4 + Math.random() * 5,
        color: palette[i % palette.length],
        start: now,
        life: 900 + Math.random() * 500
      });
    }
  }

  function showWinModal(stars, unlockedSkin) {
    modalStarsEl.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

    if (modalEditorBtn) {
      modalEditorBtn.classList.toggle('hidden', appMode !== 'play_editor_test');
    }
    if (modalShareBtn) {
      modalShareBtn.classList.toggle('hidden', appMode !== 'play_editor_test' && appMode !== 'play_custom');
    }

    if (appMode !== 'campaign') {
      var customPar = activeCustomLevel && activeCustomLevel.par > 0 ? activeCustomLevel.par : moves;
      modalTitleEl.textContent = tr('sharedWinTitle');
      modalSubtitleEl.textContent = tr('sharedWinSub', { moves: moves, par: customPar });
      modalNextBtn.textContent = tr('backToGame');
      skinToastEl.classList.add('hidden');
      winModalEl.classList.remove('hidden');
      return;
    }

    var lvl = Engine.LEVELS[levelIndex];
    if (levelIndex === Engine.LEVELS.length - 1) {
      modalTitleEl.textContent = tr('winGameCompleteTitle');
      modalSubtitleEl.textContent = tr('winGameCompleteSub', {
        moves: moves,
        stars: getTotalStars(),
        maxStars: Engine.LEVELS.length * 3
      });
      modalNextBtn.textContent = tr('playFromStart');
    } else {
      var nextLvl = Engine.LEVELS[levelIndex + 1];
      if (lvl.isBoss) {
        modalTitleEl.textContent = tr('bossWinTitle');
        modalSubtitleEl.textContent = stars === 3
          ? tr('winPerfectSub', { name: lvl.name[lang], moves: moves })
          : (stars === 2
            ? tr('winGreatSub', { moves: moves, par: lvl.par })
            : tr('winOkSub', { moves: moves, par: lvl.par }));
      } else if (stars === 3) {
        modalTitleEl.textContent = tr('winPerfectTitle');
        modalSubtitleEl.textContent = tr('winPerfectSub', { name: lvl.name[lang], moves: moves });
      } else if (stars === 2) {
        modalTitleEl.textContent = tr('winGreatTitle');
        modalSubtitleEl.textContent = tr('winGreatSub', { moves: moves, par: lvl.par });
      } else {
        modalTitleEl.textContent = tr('winOkTitle');
        modalSubtitleEl.textContent = tr('winOkSub', { moves: moves, par: lvl.par });
      }
      modalNextBtn.textContent = nextLvl.labId !== lvl.labId ? tr('nextLab') : tr('nextLevel');
    }

    if (unlockedSkin) {
      skinToastEl.textContent = tr('skinUnlockedToast', { skin: unlockedSkin.name[lang] });
      skinToastEl.classList.remove('hidden');
    } else {
      skinToastEl.classList.add('hidden');
    }

    winModalEl.classList.remove('hidden');
  }

  function triggerMagnet(mx, my) {
    if (activeAnim || isWon || isZapped) return;
    var ch = levelData.grid[my] && levelData.grid[my][mx];
    if (!Engine.isMagnetChar(ch)) return;
    var liveType = Engine.getMagnetType(levelData.grid, currentState, mx, my);

    var preview = Engine.getPreviewEffects(levelData.grid, currentState, mx, my);
    var res = Engine.simulatePulse(levelData.grid, currentState, mx, my, { recordSteps: true });
    var now = performance.now();

    if (!res.movedAny) {
      Sound.playNoMove();
      noMoveFlash = { x: mx, y: my, start: now };
      return;
    }

    history.push({
      state: Engine.cloneState(currentState),
      moves: moves
    });
    moves += 1;
    hintMagnet = null;
    Platform.haptics.pulse();

    var botAction = null;
    for (var i = 0; i < preview.affected.length; i++) {
      if (preview.affected[i].kind === 'bot') {
        botAction = preview.affected[i].action;
        break;
      }
    }
    if (botAction === 'push') Sound.playPush();
    else Sound.playPull();

    if (res.compassRotated) {
      Sound.playCompassTick();
      Platform.haptics.compass();
    }

    pulseRings.push({
      x: mx,
      y: my,
      color: liveType === 'S' ? '#60a5fa' : '#f87171',
      start: now
    });

    var startDoor = Engine.isDoorOpen(levelData.grid, currentState);
    var startFrame = {
      bot: { x: currentState.bot.x, y: currentState.bot.y, pol: currentState.bot.pol },
      blocks: currentState.blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
      compasses: currentState.compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
      acPoles: (currentState.acPoles || []).slice(),
      brokenIce: (currentState.brokenIce || []).slice(),
      collectedCrystals: (currentState.collectedCrystals || []).slice(),
      doorOpen: startDoor
    };

    var frames = [startFrame].concat(res.steps);
    var segCount = Math.max(1, frames.length - 1);

    activeAnim = {
      mx: mx,
      my: my,
      mType: liveType,
      frames: frames,
      startCompasses: startFrame.compasses,
      targetCompasses: res.compasses,
      segCount: segCount,
      totalDuration: Math.max(res.compassRotated ? COMPASS_MS : STEP_MS, segCount * STEP_MS),
      startTime: null,
      lastTrailTs: 0,
      playedDoorSound: false,
      playedWarps: {},
      playedBounces: {},
      playedIce: {},
      playedCrystals: {},
      res: res
    };

    updateHUD();
  }

  function finalizeAnimation(anim, now) {
    var res = anim.res;
    currentState = {
      bot: { x: res.bot.x, y: res.bot.y, pol: res.bot.pol },
      blocks: res.blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
      compasses: res.compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
      acPoles: (res.acPoles || []).slice(),
      brokenIce: (res.brokenIce || []).slice(),
      collectedCrystals: (res.collectedCrystals || []).slice()
    };
    activeAnim = null;

    if (res.portalBlocked && !res.zapped && !res.won) {
      Sound.playPortalBlocked();
    }
    if (res.acFlipped && !res.zapped) {
      Sound.playACFlip();
      pulseRings.push({ x: anim.mx, y: anim.my, color: '#facc15', start: now });
    }

    var remCrystals = Engine.countRemainingCrystals(currentState);
    if (!res.won && !res.zapped && levelData.grid[currentState.bot.y][currentState.bot.x] === 'G' && remCrystals > 0) {
      setTip(tr('crystalsLeftTip', { n: remCrystals }), 'warn', true);
    } else if (res.flipped) {
      Sound.playFlip();
      Platform.haptics.flip();
      pulseRings.push({
        x: currentState.bot.x,
        y: currentState.bot.y,
        color: '#c084fc',
        start: now
      });
      setTip(currentState.bot.pol === 'S' ? tr('flippedToS') : tr('flippedToN'), 'flip', true);
    } else if (res.portalBlocked && !res.zapped && !res.won) {
      setTip(tr('portalBlockedTip'), 'warn', true);
    } else if (res.allCrystalsNowCollected && !res.zapped && !res.won) {
      setTip(tr('allCrystalsTip'), 'good', true);
    } else if (res.crystalCollected && !res.zapped && !res.won) {
      setTip(tr('crystalCollectedTip'), 'good', true);
    } else if (res.iceBroken && !res.zapped && !res.won) {
      setTip(tr('iceBrokenTip'), 'good', true);
    } else if (res.acFlipped && !res.zapped && !res.won) {
      setTip(tr('acFlippedTip'), 'flip', true);
    } else if (res.copperBraked && !res.zapped && !res.won) {
      Sound.playCopperBrake();
      Platform.haptics.copper();
      spawnParticles(currentState.bot.x, currentState.bot.y, '#fbbf24', 12, 85);
      setTip(tr('copperBrakedTip'), 'good', true);
    } else if (res.compassAligned && !res.zapped && !res.won) {
      setTip(tr('compassAlignedTip'), 'good', true);
    } else if (res.portalUsed && !res.zapped && !res.won) {
      setTip(tr('portalTip'), 'good', true);
    } else if (res.bumperHit && !res.zapped && !res.won) {
      setTip(tr('bumperTip'), 'good', true);
    } else if (!res.zapped && !res.won) {
      if (appMode === 'campaign') {
        setTip(Engine.LEVELS[levelIndex].tip[lang]);
      } else {
        setCustomPlayDefaultTip();
      }
    }

    if (res.zapped) {
      isZapped = true;
      Sound.playZap();
      Platform.haptics.zap();
      shakeTime = now;
      spawnParticles(currentState.bot.x, currentState.bot.y, '#facc15', 22, 160);
      setTip(tr('zapTip'), 'warn', true);
    } else if (res.won) {
      isWon = true;
      if (appMode !== 'campaign') {
        Sound.playWin();
        Platform.haptics.win();
        spawnConfetti(currentState.bot.x, currentState.bot.y);
        var cPar = activeCustomLevel && activeCustomLevel.par > 0 ? activeCustomLevel.par : moves;
        var cStars = moves <= cPar ? 3 : (moves <= cPar + 2 ? 2 : 1);
        winModalTimer = setTimeout(function () {
          showWinModal(cStars, null);
        }, 420);
        updateHUD();
        return;
      }

      var lvl = Engine.LEVELS[levelIndex];
      if (lvl.isBoss) {
        Sound.playBossWin();
        spawnConfetti(currentState.bot.x, currentState.bot.y);
      } else {
        Sound.playWin();
      }
      Platform.haptics.win();
      spawnConfetti(currentState.bot.x, currentState.bot.y);

      var prevTotal = getTotalStars();
      var prevBosses = getBeatenBossCount();
      var stars = moves <= lvl.par ? 3 : (moves <= lvl.par + 2 ? 2 : 1);
      if ((bestStars[lvl.id] || 0) < stars) {
        bestStars[lvl.id] = stars;
        saveStars();
      }
      var newTotal = getTotalStars();
      var newBosses = getBeatenBossCount();
      var newlyUnlocked = null;
      for (var si = 0; si < Engine.SKINS.length; si++) {
        var sk = Engine.SKINS[si];
        var hitStars = sk.reqStars > 0 && prevTotal < sk.reqStars && newTotal >= sk.reqStars;
        var hitBoss = sk.reqBosses > 0 && prevBosses < sk.reqBosses && newBosses >= sk.reqBosses;
        if (hitStars || hitBoss) {
          newlyUnlocked = sk;
        }
      }

      renderLabTabs();
      renderLevelPills();
      winModalTimer = setTimeout(function () {
        showWinModal(stars, newlyUnlocked);
      }, 420);
    } else if (!res.copperBraked) {
      Sound.playBounce();
      Platform.haptics.bounce();
      var trailCfg = SKIN_TRAILS[activeSkin] || SKIN_TRAILS.classic;
      spawnSkinTrail(currentState.bot.x, currentState.bot.y, trailCfg.landingCount || 8, 78, now, 0.12);
    }

    updateHUD();
  }

  // Canvas Drawing
  function roundRectPath(x, y, w, h, r, targetCtx) {
    var c = targetCtx || ctx;
    var rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function tileToPx(gx, gy) {
    return { x: boardPad + gx * tileSize, y: boardPad + gy * tileSize };
  }

  function pxToTile(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    var scaleX = cssW / rect.width;
    var scaleY = cssH / rect.height;
    var x = (clientX - rect.left) * scaleX - boardPad;
    var y = (clientY - rect.top) * scaleY - boardPad;
    var gx = Math.floor(x / tileSize);
    var gy = Math.floor(y / tileSize);
    if (gx < 0 || gx >= levelData.W || gy < 0 || gy >= levelData.H) return null;
    return { x: gx, y: gy };
  }

  function drawWall(px, py, s, pal) {
    roundRectPath(px + 2, py + 2, s - 4, s - 4, 8);
    ctx.fillStyle = pal.wallBevel;
    ctx.fill();
    roundRectPath(px + 3, py + 3, s - 6, s - 9, 7);
    ctx.fillStyle = pal.wallBase;
    ctx.fill();
    roundRectPath(px + 6, py + 6, s - 12, s - 16, 4);
    ctx.fillStyle = pal.wallTop;
    ctx.fill();
    ctx.strokeStyle = pal.wallSeam;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px + 9, py + s * 0.45);
    ctx.lineTo(px + s - 9, py + s * 0.45);
    ctx.stroke();
  }

  function drawGlassWall(px, py, s) {
    var pad = 4;
    roundRectPath(px + pad, py + pad, s - pad * 2, s - pad * 2, 7);
    ctx.fillStyle = 'rgba(103, 232, 249, 0.22)';
    ctx.fill();
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px + s * 0.22, py + s * 0.72);
    ctx.lineTo(px + s * 0.56, py + s * 0.22);
    ctx.moveTo(px + s * 0.5, py + s * 0.76);
    ctx.lineTo(px + s * 0.76, py + s * 0.4);
    ctx.stroke();
    ctx.restore();
  }

  function drawCopperPad(px, py, s, now) {
    var cx = px + s / 2;
    var cy = py + s / 2;
    var pad = s * 0.1;
    roundRectPath(px + pad, py + pad, s - pad * 2, s - pad * 2, 9);
    var grad = ctx.createLinearGradient(px, py, px + s, py + s);
    grad.addColorStop(0, '#f59e0b');
    grad.addColorStop(0.5, '#b45309');
    grad.addColorStop(1, '#78350f');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(now * 0.0012);
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([s * 0.12, s * 0.08]);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.fillStyle = '#fef3c7';
    ctx.font = '900 ' + Math.round(s * 0.24) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Cu', cx, cy + 1);
  }

  function drawCompass(px, py, s, angle, targetDir, aligned, previewDir) {
    var cx = px + s / 2;
    var cy = py + s / 2;
    var r = s * 0.39;

    ctx.save();
    if (aligned) {
      var halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.3);
      halo.addColorStop(0, 'rgba(16, 185, 129, 0.45)');
      halo.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = aligned ? '#34d399' : '#d97706';
    ctx.lineWidth = 3;
    ctx.stroke();

    var targetAng = DIR_ANGLES[targetDir];
    ctx.beginPath();
    ctx.arc(cx, cy, r - 3, targetAng - 0.52, targetAng + 0.52);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(targetAng) * (r + 1), cy + Math.sin(targetAng) * (r + 1), 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (previewDir) {
      var pAng = DIR_ANGLES[previewDir];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(pAng);
      ctx.strokeStyle = previewDir === targetDir ? '#34d399' : '#facc15';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r * 0.78, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.translate(cx, cy);
    ctx.rotate(angle);
    var nLen = r * 0.72;
    var nW = s * 0.09;

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(nLen, 0);
    ctx.lineTo(0, -nW);
    ctx.lineTo(0, nW);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(-nLen * 0.85, 0);
    ctx.lineTo(0, -nW);
    ctx.lineTo(0, nW);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fde047';
    ctx.fill();

    ctx.restore();
  }

  function drawBumper(px, py, s, ch, now) {
    var inset = s * 0.2;
    var x1 = px + inset;
    var x2 = px + s - inset;
    var y1 = ch === '/' ? (py + s - inset) : (py + inset);
    var y2 = ch === '/' ? (py + inset) : (py + s - inset);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(56, 189, 248, ' + (0.28 + 0.14 * Math.sin(now * 0.005)) + ')';
    ctx.lineWidth = s * 0.22;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = s * 0.13;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = Math.max(2, s * 0.05);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(x1, y1, s * 0.065, 0, Math.PI * 2);
    ctx.arc(x2, y2, s * 0.065, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawIceBlock(px, py, s, intact, now) {
    ctx.save();
    if (!intact) {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.48)';
      ctx.lineWidth = 1.5;
      var shards = [
        [0.24, 0.26, 0.12, 0.09],
        [0.64, 0.30, 0.11, 0.08],
        [0.34, 0.68, 0.13, 0.08],
        [0.68, 0.66, 0.10, 0.11]
      ];
      for (var i = 0; i < shards.length; i++) {
        var sh = shards[i];
        roundRectPath(px + s * sh[0], py + s * sh[1], s * sh[2], s * sh[3], 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    var pad = s * 0.09;
    roundRectPath(px + pad, py + pad, s - pad * 2, s - pad * 2, 8);
    var grad = ctx.createLinearGradient(px, py, px + s, py + s);
    grad.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
    grad.addColorStop(0.5, 'rgba(125, 211, 252, 0.85)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.85)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.65 + 0.2 * Math.sin(now * 0.004)) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + s * 0.26, py + s * 0.34);
    ctx.lineTo(px + s * 0.48, py + s * 0.50);
    ctx.lineTo(px + s * 0.36, py + s * 0.72);
    ctx.moveTo(px + s * 0.48, py + s * 0.50);
    ctx.lineTo(px + s * 0.72, py + s * 0.44);
    ctx.stroke();
    ctx.restore();
  }

  function drawCrystal(px, py, s, now) {
    var cx = px + s / 2;
    var cy = py + s / 2 + Math.sin(now * 0.005 + px) * (s * 0.045);
    var rx = s * 0.23;
    var ry = s * 0.31;

    ctx.save();
    var halo = ctx.createRadialGradient(cx, cy, rx * 0.2, cx, cy, ry * 1.45);
    halo.addColorStop(0, 'rgba(34, 211, 238, 0.45)');
    halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, ry * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    var g = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    g.addColorStop(0, '#ecfeff');
    g.addColorStop(0.45, '#22d3ee');
    g.addColorStop(1, '#7c3aed');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#cffafe';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry + 2);
    ctx.lineTo(cx + rx * 0.45, cy - ry * 0.1);
    ctx.lineTo(cx, cy + ry * 0.25);
    ctx.lineTo(cx - rx * 0.45, cy - ry * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGoal(px, py, s, now, remainingCrystals) {
    var cx = px + s / 2;
    var cy = py + s / 2;
    var r = s * 0.34;
    var locked = (remainingCrystals || 0) > 0;

    ctx.save();
    var grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.25);
    grad.addColorStop(0, locked ? 'rgba(139, 92, 246, 0.36)' : 'rgba(16, 185, 129, 0.45)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    ctx.rotate(now * (locked ? 0.0008 : 0.002));
    ctx.strokeStyle = locked ? '#a78bfa' : '#34d399';
    ctx.lineWidth = 3;
    ctx.setLineDash([s * 0.14, s * 0.08]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-now * (locked ? 0.0016 : 0.0045));
    ctx.strokeStyle = locked ? '#c4b5fd' : '#fde047';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([s * 0.1, s * 0.08]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (locked) {
      ctx.rotate(now * 0.0008);
      ctx.fillStyle = '#ddd6fe';
      ctx.font = '800 ' + Math.round(s * 0.25) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔒' + remainingCrystals, 0, 1);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      for (var i = 0; i < 8; i++) {
        var ang = (i * Math.PI) / 4;
        var rad = i % 2 === 0 ? s * 0.15 : s * 0.06;
        var sx = Math.cos(ang) * rad;
        var sy = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHazard(px, py, s, now, pal) {
    var pad = s * 0.12;
    roundRectPath(px + pad, py + pad, s - pad * 2, s - pad * 2, 7);
    ctx.fillStyle = pal.hazardBg;
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
    ctx.lineWidth = 1.5;
    for (var k = 1; k <= 3; k++) {
      var lx = px + pad + ((s - pad * 2) * k) / 4;
      ctx.beginPath();
      ctx.moveTo(lx, py + pad + 3);
      ctx.lineTo(lx, py + s - pad - 3);
      ctx.stroke();
    }

    var jitter = Math.sin(now * 0.018 + px) * 3;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(px + s * 0.24, py + s * 0.55);
    ctx.lineTo(px + s * 0.43, py + s * 0.34 + jitter);
    ctx.lineTo(px + s * 0.57, py + s * 0.64 - jitter);
    ctx.lineTo(px + s * 0.76, py + s * 0.42);
    ctx.stroke();
  }

  function drawButtonTile(px, py, s, pressed, pal) {
    var cx = px + s / 2;
    var cy = py + s / 2;
    roundRectPath(px + s * 0.16, py + s * 0.16, s * 0.68, s * 0.68, 8);
    ctx.fillStyle = pal.btnBg;
    ctx.fill();
    ctx.strokeStyle = pressed ? '#34d399' : '#f59e0b';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = pressed ? '#10b981' : '#f59e0b';
    ctx.fill();

    ctx.fillStyle = pressed ? '#ecfdf5' : '#fef3c7';
    ctx.font = '800 ' + Math.round(s * 0.19) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('●', cx, cy + 0.5);
  }

  function drawDoorTile(px, py, s, doorOpen, now) {
    ctx.fillStyle = '#475569';
    roundRectPath(px + s * 0.22, py + 3, s * 0.56, s * 0.14, 3);
    ctx.fill();
    roundRectPath(px + s * 0.22, py + s - s * 0.17, s * 0.56, s * 0.14, 3);
    ctx.fill();

    if (doorOpen) {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(px + s * 0.5, py + s * 0.19);
      ctx.lineTo(px + s * 0.5, py + s * 0.81);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      var pulse = 0.75 + 0.25 * Math.sin(now * 0.012);
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, ' + (0.45 * pulse) + ')';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(px + s * 0.5, py + s * 0.15);
      ctx.lineTo(px + s * 0.5, py + s * 0.85);
      ctx.stroke();

      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + s * 0.5, py + s * 0.15);
      ctx.lineTo(px + s * 0.5, py + s * 0.85);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPolarityPad(px, py, s, now) {
    var cx = px + s / 2;
    var cy = py + s / 2;
    var r = s * 0.36;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(now * 0.0014);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI);
    ctx.stroke();
    ctx.strokeStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-now * 0.0014);

    ctx.fillStyle = 'rgba(139, 92, 246, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f3e8ff';
    ctx.font = '900 ' + Math.round(s * 0.34) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⇄', 0, 1);
    ctx.restore();
  }

  function drawMagnet(px, py, s, type, isHovered, isHint, isNoMove, now, isAC) {
    var isS = type === 'S';
    var primary = isS ? '#2563eb' : '#dc2626';
    var glow = isS ? '#60a5fa' : '#f87171';
    var dark = isS ? '#1e3a8a' : '#7f1d1d';
    var cx = px + s / 2;
    var cy = py + s / 2;

    var shakeX = isNoMove ? Math.sin(Math.max(0, now - isNoMove.start) * 0.06) * 4 : 0;

    ctx.save();
    ctx.translate(shakeX, 0);

    roundRectPath(px + 3, py + 3, s - 6, s - 6, 11);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.strokeStyle = isHovered ? '#fde047' : (isAC ? '#f59e0b' : '#64748b');
    ctx.lineWidth = isHovered ? 2.8 : (isAC ? 2.2 : 1.6);
    ctx.stroke();

    ctx.fillStyle = '#d97706';
    var cw = s * 0.28;
    var ch = 4;
    ctx.fillRect(cx - cw / 2, py + 3, cw, ch);
    ctx.fillRect(cx - cw / 2, py + s - 7, cw, ch);
    ctx.fillRect(px + 3, cy - cw / 2, ch, cw);
    ctx.fillRect(px + s - 7, cy - cw / 2, ch, cw);

    var pad = s * 0.14;
    roundRectPath(px + pad, py + pad, s - pad * 2, s - pad * 2, 9);
    var grad = ctx.createLinearGradient(px, py, px + s, py + s);
    grad.addColorStop(0, glow);
    grad.addColorStop(0.55, primary);
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.fill();

    if (isAC) {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.lineDashOffset = -(now * 0.02);
      roundRectPath(px + pad - 1, py + pad - 1, s - pad * 2 + 2, s - pad * 2 + 2, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (isHovered) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
      ctx.lineWidth = 2.5;
      roundRectPath(px + 1, py + 1, s - 2, s - 2, 12);
      ctx.stroke();
    }

    if (isHint) {
      var hp = 0.55 + 0.45 * Math.sin(now * 0.008);
      ctx.strokeStyle = 'rgba(250, 204, 21, ' + hp + ')';
      ctx.lineWidth = 3.5;
      roundRectPath(px - 2, py - 2, s + 4, s + 4, 14);
      ctx.stroke();

      var bob = Math.sin(now * 0.009) * 4;
      ctx.fillStyle = '#facc15';
      ctx.font = '900 ' + Math.round(s * 0.28) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▼', cx, py - 4 + bob);
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 ' + Math.round(s * (isAC ? 0.38 : 0.42)) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(type, cx - (isAC ? s * 0.05 : 0), cy + 1);

    if (isAC) {
      ctx.fillStyle = '#fde047';
      ctx.font = '900 ' + Math.round(s * 0.22) + 'px system-ui, sans-serif';
      ctx.fillText('⚡', px + s * 0.74, py + s * 0.29);
    }

    ctx.restore();
  }

  function drawPortal(px, py, s, portalId, now) {
    var cx = px + s / 2;
    var cy = py + s / 2;
    var r = s * 0.39;
    var isSecond = portalId === '2';
    var haloCol = isSecond ? 'rgba(217, 70, 239, 0.48)' : 'rgba(6, 182, 212, 0.48)';
    var outerCol = isSecond ? '#e879f9' : '#22d3ee';
    var innerCol = isSecond ? '#f5d0fe' : '#a5f3fc';
    var coreCol = isSecond ? '#701a75' : '#164e63';

    ctx.save();
    var grad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 1.28);
    grad.addColorStop(0, haloCol);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.28, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
    ctx.fillStyle = coreCol;
    ctx.fill();
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.translate(cx, cy);
    ctx.rotate(now * (isSecond ? -0.0028 : 0.0028));
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = 3;
    ctx.setLineDash([s * 0.14, s * 0.09]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(now * (isSecond ? 0.006 : -0.006));
    ctx.strokeStyle = innerCol;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([s * 0.1, s * 0.08]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    if (isSecond) {
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.lineTo(r * 0.12, -r * 0.78);
      ctx.lineTo(0, -r * 0.64);
      ctx.lineTo(-r * 0.12, -r * 0.78);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBlock(block, s, scale) {
    var pos = tileToPx(block.x, block.y);
    var cx = pos.x + s / 2;
    var cy = pos.y + s / 2;
    var pad = s * 0.1;
    var x = pos.x + pad;
    var y = pos.y + pad;
    var w = s - pad * 2;

    ctx.save();
    if (typeof scale === 'number' && scale !== 1) {
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);
    }

    if (block.kind === 'graphite') {
      roundRectPath(x, y, w, w, 9);
      var gGrad = ctx.createLinearGradient(x, y, x + w, y + w);
      gGrad.addColorStop(0, '#6366f1');
      gGrad.addColorStop(0.45, '#312e81');
      gGrad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = gGrad;
      ctx.fill();
      ctx.strokeStyle = '#a5b4fc';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(199, 210, 254, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + 5);
      ctx.lineTo(x + w - 5, y + w / 2);
      ctx.lineTo(x + w / 2, y + w - 5);
      ctx.lineTo(x + 5, y + w / 2);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#eef2ff';
      ctx.font = '900 ' + Math.round(s * 0.34) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('C', x + w / 2, y + w / 2 + 1);
    } else if (block.kind === 'mag_S') {
      roundRectPath(x, y, w, w, 7);
      var mGrad = ctx.createLinearGradient(x, y, x + w, y + w);
      mGrad.addColorStop(0, '#60a5fa');
      mGrad.addColorStop(0.45, '#1d4ed8');
      mGrad.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = mGrad;
      ctx.fill();
      ctx.strokeStyle = '#bfdbfe';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      roundRectPath(x + 5, y + 5, w - 10, w - 10, 4);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 ' + Math.round(s * 0.34) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('S', x + w / 2, y + w / 2 + 1);
    } else {
      roundRectPath(x, y, w, w, 9);
      var grad = ctx.createLinearGradient(x, y, x + w, y + w);
      grad.addColorStop(0, '#94a3b8');
      grad.addColorStop(0.5, '#64748b');
      grad.addColorStop(1, '#475569');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();

      roundRectPath(x + 5, y + 5, w - 10, w - 10, 5);
      ctx.fillStyle = '#475569';
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      var rOff = 7;
      var pts = [
        [x + rOff, y + rOff],
        [x + w - rOff, y + rOff],
        [x + rOff, y + w - rOff],
        [x + w - rOff, y + w - rOff]
      ];
      for (var i = 0; i < pts.length; i++) {
        ctx.beginPath();
        ctx.arc(pts[i][0], pts[i][1], 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = '900 ' + Math.round(s * 0.3) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Fe', x + w / 2, y + w / 2 + 1);
    }

    ctx.restore();
  }

  function drawBotOnCtx(c, posX, posY, s, pol, skinId, now, lookDx, lookDy, scale, zappedFlag, wonFlag) {
    var sid = isValidSkinId(skinId) ? skinId : 'classic';
    var cx = posX + s / 2;
    var cy = posY + s / 2;
    var isS = pol === 'S';
    var mainCol = isS ? '#2563eb' : '#ef4444';
    var lightCol = isS ? '#60a5fa' : '#fca5a5';
    var darkCol = isS ? '#1e40af' : '#991b1b';

    var pad = s * 0.11;
    var x = posX + pad;
    var y = posY + pad + 2;
    var w = s - pad * 2;
    var h = s - pad * 2 - 2;

    c.save();
    if (typeof scale === 'number' && scale !== 1) {
      c.translate(cx, cy);
      c.scale(scale, scale);
      c.translate(-cx, -cy);
    }
    var aura = c.createRadialGradient(cx, cy, s * 0.1, cx, cy, s * 0.56);
    aura.addColorStop(0, isS ? 'rgba(59, 130, 246, 0.35)' : 'rgba(239, 68, 68, 0.35)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = aura;
    c.beginPath();
    c.arc(cx, cy, s * 0.56, 0, Math.PI * 2);
    c.fill();

    if (sid === 'dragon') {
      var wingFlap = Math.sin(now * 0.008) * s * 0.03;
      c.fillStyle = '#ea580c';
      c.strokeStyle = '#fde047';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x + 2, y + h * 0.35);
      c.lineTo(x - s * 0.11, y + h * 0.08 + wingFlap);
      c.lineTo(x - s * 0.06, y + h * 0.52);
      c.lineTo(x + 2, y + h * 0.68);
      c.closePath();
      c.fill();
      c.stroke();

      c.beginPath();
      c.moveTo(x + w - 2, y + h * 0.35);
      c.lineTo(x + w + s * 0.11, y + h * 0.08 + wingFlap);
      c.lineTo(x + w + s * 0.06, y + h * 0.52);
      c.lineTo(x + w - 2, y + h * 0.68);
      c.closePath();
      c.fill();
      c.stroke();
    }

    if (sid === 'cat') {
      var tailWag = Math.sin(now * 0.007) * s * 0.06;
      c.save();
      c.strokeStyle = mainCol;
      c.lineWidth = Math.max(3, s * 0.085);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + w - 2, y + h * 0.78);
      c.quadraticCurveTo(x + w + s * 0.13, y + h * 0.65 + tailWag, x + w + s * 0.07, y + h * 0.32 + tailWag);
      c.stroke();
      c.strokeStyle = lightCol;
      c.lineWidth = Math.max(1.2, s * 0.03);
      c.stroke();
      c.restore();
    }

    if (sid === 'classic' || sid === 'astro' || sid === 'ninja') {
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(cx, y + 2);
      c.lineTo(cx, y - s * 0.08);
      c.stroke();
      c.beginPath();
      c.arc(cx, y - s * 0.09, s * 0.06, 0, Math.PI * 2);
      c.fillStyle = zappedFlag ? '#facc15' : lightCol;
      c.fill();
    }

    var bodyRad = sid === 'pixel' ? 2 : (sid === 'gift' ? 7 : 12);
    roundRectPath(x, y, w, h, bodyRad, c);
    var bGrad = c.createLinearGradient(x, y, x, y + h);
    bGrad.addColorStop(0, lightCol);
    bGrad.addColorStop(0.25, mainCol);
    bGrad.addColorStop(1, darkCol);
    c.fillStyle = bGrad;
    c.fill();

    if (sid === 'pixel' || sid === 'spider' || sid === 'gift' || sid === 'brick') {
      c.save();
      roundRectPath(x, y, w, h, bodyRad, c);
      c.clip();

      if (sid === 'pixel') {
        var stepW = w / 5;
        c.fillStyle = '#22c55e';
        c.fillRect(x, y, w, h * 0.18);
        c.fillStyle = '#4ade80';
        c.fillRect(x, y, w, h * 0.06);
        c.fillStyle = '#16a34a';
        c.fillRect(x, y + h * 0.17, stepW, h * 0.07);
        c.fillRect(x + stepW * 2, y + h * 0.17, stepW, h * 0.08);
        c.fillRect(x + stepW * 4, y + h * 0.17, stepW, h * 0.06);
        c.fillStyle = '#22d3ee';
        var ore = Math.max(2.5, w * 0.1);
        c.fillRect(x + w * 0.1, y + h * 0.64, ore, ore);
        c.fillRect(x + w * 0.78, y + h * 0.72, ore, ore);
        c.fillRect(x + w * 0.16, y + h * 0.82, ore * 0.85, ore * 0.85);
      } else if (sid === 'spider') {
        var webCx = cx;
        var webCy = y + h * 0.34;
        c.strokeStyle = 'rgba(15, 23, 42, 0.42)';
        c.lineWidth = 1.15;
        for (var wi = 0; wi < 8; wi++) {
          var wAng = (wi * Math.PI) / 4;
          c.beginPath();
          c.moveTo(webCx, webCy);
          c.lineTo(webCx + Math.cos(wAng) * w, webCy + Math.sin(wAng) * h);
          c.stroke();
        }
        c.beginPath();
        c.arc(webCx, webCy, w * 0.27, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(webCx, webCy, w * 0.47, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = isS ? 'rgba(239, 68, 68, 0.78)' : 'rgba(59, 130, 246, 0.78)';
        c.fillRect(x, y + h * 0.54, w, h * 0.07);
      } else if (sid === 'gift') {
        var ribOuter = '#facc15';
        var ribInner = isS ? '#ef4444' : '#16a34a';
        c.fillStyle = ribOuter;
        c.fillRect(cx - w * 0.08, y, w * 0.16, h);
        c.fillRect(x, y + h * 0.51, w, h * 0.13);
        c.fillStyle = ribInner;
        c.fillRect(cx - w * 0.04, y, w * 0.08, h);
        c.fillRect(x, y + h * 0.54, w, h * 0.07);
      } else if (sid === 'brick') {
        var faceGrad = c.createLinearGradient(x, y, x, y + h * 0.56);
        faceGrad.addColorStop(0, '#fef08a');
        faceGrad.addColorStop(0.55, '#facc15');
        faceGrad.addColorStop(1, '#eab308');
        c.fillStyle = faceGrad;
        c.fillRect(x, y, w, h * 0.56);
        c.strokeStyle = '#1e293b';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(x, y + h * 0.56);
        c.lineTo(x + w, y + h * 0.56);
        c.stroke();
      }
      c.restore();
    }

    roundRectPath(x, y, w, h, bodyRad, c);
    c.strokeStyle = (sid === 'golden' || sid === 'dragon' || sid === 'gift')
      ? '#facc15'
      : (sid === 'santa'
        ? '#fde68a'
        : (sid === 'knight'
          ? '#cbd5e1'
          : (sid === 'pixel'
            ? '#dcfce7'
            : (sid === 'brick' ? '#fef08a' : '#ffffff'))));
    c.lineWidth = (sid === 'golden' || sid === 'knight' || sid === 'dragon' || sid === 'gift' || sid === 'santa') ? 2.5 : 2;
    c.stroke();

    if (sid === 'astro') {
      c.strokeStyle = 'rgba(186, 230, 253, 0.85)';
      c.fillStyle = 'rgba(186, 230, 253, 0.14)';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(cx, cy + 1, w * 0.58, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }

    if (sid === 'knight') {
      c.fillStyle = '#94a3b8';
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 1.6;
      roundRectPath(x - 1, y - 2, w + 2, h * 0.22, 6, c);
      c.fill();
      c.stroke();

      c.fillStyle = '#ef4444';
      c.strokeStyle = '#facc15';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(cx - w * 0.09, y - 2);
      c.lineTo(cx - w * 0.05, y - s * 0.16);
      c.lineTo(cx + w * 0.09, y - s * 0.12);
      c.lineTo(cx + w * 0.06, y - 2);
      c.closePath();
      c.fill();
      c.stroke();
    }

    if (sid === 'dragon') {
      c.fillStyle = '#facc15';
      c.strokeStyle = '#ea580c';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(cx - w * 0.3, y + 1);
      c.lineTo(cx - w * 0.36, y - s * 0.16);
      c.lineTo(cx - w * 0.12, y + 1);
      c.closePath();
      c.fill();
      c.stroke();

      c.beginPath();
      c.moveTo(cx + w * 0.3, y + 1);
      c.lineTo(cx + w * 0.36, y - s * 0.16);
      c.lineTo(cx + w * 0.12, y + 1);
      c.closePath();
      c.fill();
      c.stroke();
    }

    if (sid === 'ninja') {
      c.fillStyle = '#0f172a';
      c.fillRect(x - 1, y + 2, w + 2, h * 0.16);
      c.strokeStyle = '#facc15';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + w, y + 5);
      c.lineTo(x + w + 7, y + 1);
      c.moveTo(x + w, y + 7);
      c.lineTo(x + w + 8, y + 8);
      c.stroke();
    }

    if (sid === 'golden') {
      c.fillStyle = '#facc15';
      c.strokeStyle = '#ca8a04';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(cx - w * 0.28, y + 1);
      c.lineTo(cx - w * 0.3, y - s * 0.14);
      c.lineTo(cx - w * 0.12, y - s * 0.05);
      c.lineTo(cx, y - s * 0.18);
      c.lineTo(cx + w * 0.12, y - s * 0.05);
      c.lineTo(cx + w * 0.3, y - s * 0.14);
      c.lineTo(cx + w * 0.28, y + 1);
      c.closePath();
      c.fill();
      c.stroke();
    }

    if (sid === 'cat') {
      var ears = [-1, 1];
      for (var ei = 0; ei < ears.length; ei++) {
        var dirE = ears[ei];
        var exBase = cx + dirE * w * 0.24;
        c.fillStyle = mainCol;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(exBase - dirE * w * 0.15, y + 2);
        c.lineTo(exBase + dirE * w * 0.07, y - s * 0.15);
        c.lineTo(exBase + dirE * w * 0.16, y + 4);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = '#f9a8d4';
        c.beginPath();
        c.moveTo(exBase - dirE * w * 0.07, y + 2);
        c.lineTo(exBase + dirE * w * 0.05, y - s * 0.09);
        c.lineTo(exBase + dirE * w * 0.1, y + 2);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      c.lineWidth = 1.25;
      var wSide = [-1, 1];
      for (var wsi = 0; wsi < wSide.length; wsi++) {
        var wd = wSide[wsi];
        var wx0 = cx + wd * w * 0.32;
        var wx1 = cx + wd * (w * 0.56);
        var wy0 = y + h * 0.54;
        c.beginPath();
        c.moveTo(wx0, wy0 - 2);
        c.lineTo(wx1, wy0 - 4);
        c.moveTo(wx0, wy0);
        c.lineTo(wx1 + wd * 1.5, wy0);
        c.moveTo(wx0, wy0 + 2);
        c.lineTo(wx1, wy0 + 4);
        c.stroke();
      }
    }

    if (sid === 'santa') {
      // Beard puffs along lower half
      c.fillStyle = '#f8fafc';
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.1;
      var beardPuffs = [
        [cx - w * 0.26, y + h * 0.67, w * 0.17],
        [cx + w * 0.26, y + h * 0.67, w * 0.17],
        [cx - w * 0.13, y + h * 0.82, w * 0.18],
        [cx + w * 0.13, y + h * 0.82, w * 0.18],
        [cx, y + h * 0.86, w * 0.2]
      ];
      for (var bp = 0; bp < beardPuffs.length; bp++) {
        c.beginPath();
        c.arc(beardPuffs[bp][0], beardPuffs[bp][1], beardPuffs[bp][2], 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }

      // Crimson Santa hat curving right
      c.fillStyle = '#dc2626';
      c.strokeStyle = '#991b1b';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x + w * 0.08, y + 1);
      c.quadraticCurveTo(cx, y - s * 0.21, cx + w * 0.34, y - s * 0.12);
      c.quadraticCurveTo(cx + w * 0.28, y - s * 0.02, x + w * 0.86, y + 1);
      c.closePath();
      c.fill();
      c.stroke();

      // Fluffy white fur hat brim
      c.fillStyle = '#f8fafc';
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.2;
      roundRectPath(x, y - s * 0.04, w, s * 0.095, 5, c);
      c.fill();
      c.stroke();

      // Bobbing pom-pom
      var pomBob = Math.sin(now * 0.007) * s * 0.014;
      c.beginPath();
      c.arc(cx + w * 0.35, y - s * 0.11 + pomBob, s * 0.068, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }

    if (sid === 'gift') {
      var bowCol = isS ? '#ef4444' : '#22c55e';
      c.fillStyle = bowCol;
      c.strokeStyle = '#facc15';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(cx, y + 1);
      c.bezierCurveTo(cx - w * 0.36, y - s * 0.16, cx - w * 0.38, y + 2, cx, y + 1);
      c.fill();
      c.stroke();

      c.beginPath();
      c.moveTo(cx, y + 1);
      c.bezierCurveTo(cx + w * 0.36, y - s * 0.16, cx + w * 0.38, y + 2, cx, y + 1);
      c.fill();
      c.stroke();

      c.fillStyle = '#facc15';
      c.beginPath();
      c.arc(cx, y, s * 0.055, 0, Math.PI * 2);
      c.fill();
    }

    if (sid === 'brick') {
      var studW = w * 0.34;
      var studH = s * 0.105;
      var studX = cx - studW / 2;
      var studY = y - studH + 1;
      var stGrad = c.createLinearGradient(studX, studY, studX + studW, studY);
      stGrad.addColorStop(0, '#fef08a');
      stGrad.addColorStop(0.45, '#facc15');
      stGrad.addColorStop(1, '#ca8a04');
      roundRectPath(studX, studY, studW, studH, 3, c);
      c.fillStyle = stGrad;
      c.fill();
      c.strokeStyle = '#fef9c3';
      c.lineWidth = 1.3;
      c.stroke();
    }

    var vx = x + w * 0.14;
    var vy = y + h * 0.16;
    var vw = w * 0.72;
    var vh = h * 0.36;
    var eyeL = vx + vw * 0.3 + lookDx * 2.5;
    var eyeR = vx + vw * 0.7 + lookDx * 2.5;
    var eyeY = vy + vh * 0.52 + lookDy * 2;
    var blink = (now % 3800) > 3660;

    if (sid === 'spider') {
      roundRectPath(x + w * 0.1, vy, w * 0.8, vh, 8, c);
      c.fillStyle = 'rgba(15, 23, 42, 0.35)';
      c.fill();

      if (zappedFlag) {
        c.strokeStyle = '#facc15';
        c.lineWidth = 2.2;
        var sr = s * 0.05;
        [eyeL, eyeR].forEach(function (ex) {
          c.beginPath();
          c.moveTo(ex - sr, eyeY - sr);
          c.lineTo(ex + sr, eyeY + sr);
          c.moveTo(ex + sr, eyeY - sr);
          c.lineTo(ex - sr, eyeY + sr);
          c.stroke();
        });
      } else if (wonFlag) {
        c.strokeStyle = '#34d399';
        c.lineWidth = 2.5;
        [eyeL, eyeR].forEach(function (ex) {
          c.beginPath();
          c.arc(ex, eyeY + 2, s * 0.055, Math.PI * 1.15, Math.PI * 1.85);
          c.stroke();
        });
      } else if (blink) {
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(eyeL - s * 0.06, eyeY);
        c.lineTo(eyeL + s * 0.06, eyeY + 2);
        c.moveTo(eyeR + s * 0.06, eyeY);
        c.lineTo(eyeR - s * 0.06, eyeY + 2);
        c.stroke();
      } else {
        c.fillStyle = '#ffffff';
        c.strokeStyle = '#0f172a';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(eyeL - s * 0.08, eyeY - s * 0.06);
        c.quadraticCurveTo(eyeL + s * 0.06, eyeY - s * 0.02, eyeL + s * 0.04, eyeY + s * 0.06);
        c.quadraticCurveTo(eyeL - s * 0.07, eyeY + s * 0.05, eyeL - s * 0.08, eyeY - s * 0.06);
        c.closePath();
        c.fill();
        c.stroke();

        c.beginPath();
        c.moveTo(eyeR + s * 0.08, eyeY - s * 0.06);
        c.quadraticCurveTo(eyeR - s * 0.06, eyeY - s * 0.02, eyeR - s * 0.04, eyeY + s * 0.06);
        c.quadraticCurveTo(eyeR + s * 0.07, eyeY + s * 0.05, eyeR + s * 0.08, eyeY - s * 0.06);
        c.closePath();
        c.fill();
        c.stroke();
      }
    } else if (sid === 'pixel') {
      c.fillStyle = '#0f172a';
      c.fillRect(x + w * 0.13, y + h * 0.22, w * 0.74, h * 0.30);
      var pxEyeY = y + h * 0.37 + lookDy * 1.5;
      var pxBox = Math.max(4, s * 0.11);
      if (zappedFlag) {
        c.strokeStyle = '#facc15';
        c.lineWidth = 2.2;
        var pr = s * 0.048;
        [eyeL, eyeR].forEach(function (ex) {
          c.beginPath();
          c.moveTo(ex - pr, pxEyeY - pr);
          c.lineTo(ex + pr, pxEyeY + pr);
          c.moveTo(ex + pr, pxEyeY - pr);
          c.lineTo(ex - pr, pxEyeY + pr);
          c.stroke();
        });
      } else if (wonFlag) {
        c.strokeStyle = '#4ade80';
        c.lineWidth = 2.4;
        [eyeL, eyeR].forEach(function (ex) {
          c.beginPath();
          c.arc(ex, pxEyeY + 2, s * 0.05, Math.PI * 1.15, Math.PI * 1.85);
          c.stroke();
        });
      } else if (blink) {
        c.fillStyle = '#4ade80';
        c.fillRect(eyeL - pxBox / 2, pxEyeY - 1, pxBox, 2);
        c.fillRect(eyeR - pxBox / 2, pxEyeY - 1, pxBox, 2);
      } else {
        c.fillStyle = '#f8fafc';
        c.fillRect(eyeL - pxBox / 2, pxEyeY - pxBox / 2, pxBox, pxBox);
        c.fillRect(eyeR - pxBox / 2, pxEyeY - pxBox / 2, pxBox, pxBox);
        var pup = pxBox * 0.55;
        c.fillStyle = '#06b6d4';
        c.fillRect(eyeL - pup / 2 + lookDx * 1.1, pxEyeY - pup / 2 + lookDy * 1.1, pup, pup);
        c.fillRect(eyeR - pup / 2 + lookDx * 1.1, pxEyeY - pup / 2 + lookDy * 1.1, pup, pup);
      }
    } else if (sid === 'brick') {
      var bEyeY = y + h * 0.25 + lookDy * 1.8;
      var bEyeL = cx - w * 0.16 + lookDx * 2;
      var bEyeR = cx + w * 0.16 + lookDx * 2;
      if (zappedFlag) {
        c.strokeStyle = '#991b1b';
        c.lineWidth = 2.2;
        var br = s * 0.046;
        [bEyeL, bEyeR].forEach(function (ex) {
          c.beginPath();
          c.moveTo(ex - br, bEyeY - br);
          c.lineTo(ex + br, bEyeY + br);
          c.moveTo(ex + br, bEyeY - br);
          c.lineTo(ex - br, bEyeY + br);
          c.stroke();
        });
      } else if (wonFlag) {
        c.strokeStyle = '#0f172a';
        c.lineWidth = 2.2;
        [bEyeL, bEyeR].forEach(function (ex) {
          c.beginPath();
          c.arc(ex, bEyeY + 2, s * 0.05, Math.PI * 1.15, Math.PI * 1.85);
          c.stroke();
        });
      } else if (blink) {
        c.strokeStyle = '#0f172a';
        c.lineWidth = 2;
        [bEyeL, bEyeR].forEach(function (ex) {
          c.beginPath();
          c.moveTo(ex - s * 0.045, bEyeY);
          c.lineTo(ex + s * 0.045, bEyeY);
          c.stroke();
        });
      } else {
        c.fillStyle = '#0f172a';
        [bEyeL, bEyeR].forEach(function (ex) {
          c.beginPath();
          c.arc(ex, bEyeY, s * 0.048, 0, Math.PI * 2);
          c.fill();
        });
        c.fillStyle = '#ffffff';
        [bEyeL, bEyeR].forEach(function (ex) {
          c.beginPath();
          c.arc(ex - s * 0.014, bEyeY - s * 0.015, s * 0.016, 0, Math.PI * 2);
          c.fill();
        });
      }
      c.strokeStyle = '#0f172a';
      c.lineWidth = 2;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(cx + lookDx * 1.2, y + h * 0.34, w * 0.16, 0.16 * Math.PI, 0.84 * Math.PI);
      c.stroke();
    } else {
      roundRectPath(vx, vy, vw, vh, 6, c);
      c.fillStyle = '#0f172a';
      c.fill();

      if (zappedFlag) {
        c.strokeStyle = '#facc15';
        c.lineWidth = 2.2;
        var er = s * 0.05;
        [eyeL, eyeR].forEach(function (ex) {
          c.beginPath();
          c.moveTo(ex - er, eyeY - er);
          c.lineTo(ex + er, eyeY + er);
          c.moveTo(ex + er, eyeY - er);
          c.lineTo(ex - er, eyeY + er);
          c.stroke();
        });
      } else if (wonFlag) {
        c.strokeStyle = '#34d399';
        c.lineWidth = 2.5;
        [eyeL, eyeR].forEach(function (ex) {
          c.beginPath();
          c.arc(ex, eyeY + 2, s * 0.055, Math.PI * 1.15, Math.PI * 1.85);
          c.stroke();
        });
      } else if (blink) {
        c.strokeStyle = sid === 'dragon'
          ? '#fde047'
          : (sid === 'santa' ? '#fef08a' : (sid === 'cat' ? '#4ade80' : '#38bdf8'));
        c.lineWidth = 2;
        [eyeL, eyeR].forEach(function (ex) {
          c.beginPath();
          c.moveTo(ex - s * 0.05, eyeY);
          c.lineTo(ex + s * 0.05, eyeY);
          c.stroke();
        });
      } else {
        c.fillStyle = sid === 'dragon'
          ? '#fb923c'
          : (sid === 'ninja'
            ? '#facc15'
            : (sid === 'knight'
              ? '#e2e8f0'
              : (sid === 'cat'
                ? '#4ade80'
                : (sid === 'santa' || sid === 'gift' ? '#fef08a' : '#38bdf8'))));
        [eyeL, eyeR].forEach(function (ex) {
          c.beginPath();
          c.arc(ex, eyeY, s * 0.055, 0, Math.PI * 2);
          c.fill();
        });

        if (sid === 'cat') {
          c.fillStyle = '#0f172a';
          c.fillRect(eyeL - 1, eyeY - s * 0.04, 2, s * 0.08);
          c.fillRect(eyeR - 1, eyeY - s * 0.04, 2, s * 0.08);
        }
      }

      if (sid === 'cat') {
        c.fillStyle = '#f472b6';
        c.beginPath();
        c.moveTo(cx - s * 0.04, y + h * 0.52);
        c.lineTo(cx + s * 0.04, y + h * 0.52);
        c.lineTo(cx, y + h * 0.58);
        c.closePath();
        c.fill();
      }
    }

    if (sid === 'santa' || sid === 'gift') {
      roundRectPath(cx - w * 0.19, y + h * 0.64, w * 0.38, h * 0.25, 6, c);
      c.fillStyle = 'rgba(15, 23, 42, 0.84)';
      c.fill();
      c.strokeStyle = '#fde68a';
      c.lineWidth = 1.2;
      c.stroke();
    }

    c.fillStyle = '#ffffff';
    c.font = '900 ' + Math.round(s * 0.25) + 'px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(pol, cx, sid === 'brick' ? (y + h * 0.79) : (y + h * 0.76));

    c.restore();
  }

  function drawBot(gx, gy, pol, s, now, lookDx, lookDy, scale) {
    var pos = tileToPx(gx, gy);
    drawBotOnCtx(ctx, pos.x, pos.y, s, pol, activeSkin, now, lookDx, lookDy, scale, isZapped, isWon);
  }

  function drawPreviewOverlay(now, previewData) {
    if (!hoveredMagnet || activeAnim || isWon || isZapped || !previewData) return;
    var mType = Engine.getMagnetType(levelData.grid, currentState, hoveredMagnet.x, hoveredMagnet.y) || hoveredMagnet.type;
    var beamColor = mType === 'S' ? 'rgba(59, 130, 246, 0.22)' : 'rgba(239, 68, 68, 0.22)';
    var lineColor = mType === 'S' ? 'rgba(147, 197, 253, 0.7)' : 'rgba(252, 165, 165, 0.7)';

    ctx.save();
    for (var ri = 0; ri < previewData.rays.length; ri++) {
      var ray = previewData.rays[ri];
      for (var ci = 0; ci < ray.cells.length; ci++) {
        var cell = ray.cells[ci];
        var pos = tileToPx(cell.x, cell.y);
        ctx.fillStyle = beamColor;
        ctx.fillRect(pos.x + 4, pos.y + 4, tileSize - 8, tileSize - 8);
      }
      if (ray.cells.length > 0) {
        var mPos = tileToPx(hoveredMagnet.x, hoveredMagnet.y);
        var last = tileToPx(ray.cells[ray.cells.length - 1].x, ray.cells[ray.cells.length - 1].y);
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -(now * 0.03);
        ctx.beginPath();
        ctx.moveTo(mPos.x + tileSize / 2, mPos.y + tileSize / 2);
        ctx.lineTo(last.x + tileSize / 2, last.y + tileSize / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    var pulse = Math.sin(now * 0.01) * 3;
    for (var ai = 0; ai < previewData.affected.length; ai++) {
      var obj = previewData.affected[ai];
      var oPos = tileToPx(obj.x, obj.y);
      var ox = oPos.x + tileSize / 2 + obj.moveDx * (tileSize * 0.34 + pulse);
      var oy = oPos.y + tileSize / 2 + obj.moveDy * (tileSize * 0.34 + pulse);
      var arrow = obj.moveDx > 0 ? '▶' : (obj.moveDx < 0 ? '◀' : (obj.moveDy > 0 ? '▼' : '▲'));
      ctx.fillStyle = obj.action === 'push' ? '#fca5a5' : '#86efac';
      ctx.font = '900 ' + Math.round(tileSize * 0.28) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(arrow, ox, oy);
    }
    ctx.restore();
  }

  function interpAngle(dirA, dirB, t) {
    var a = DIR_ANGLES[dirA];
    var b = DIR_ANGLES[dirB];
    var diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    var eased = 1 - Math.pow(1 - t, 2);
    return a + diff * eased;
  }

  function renderFrame(now) {
    var ctxSaved = false;
    try {
      if (!levelData) return;

      var ts = typeof now === 'number' ? now : performance.now();
      var pal = getThemePalette();

      var drawState = currentState;
      var lookDx = 0;
      var lookDy = 0;
      var compassAngles = [];
      var botScale = 1;
      var blockScales = [];

      if (activeAnim) {
        if (activeAnim.startTime === null) {
          activeAnim.startTime = ts;
        }
        var elapsed = Math.max(0, ts - activeAnim.startTime);
        if (elapsed >= activeAnim.totalDuration) {
          finalizeAnimation(activeAnim, ts);
          drawState = currentState;
        } else {
          var progress = elapsed / STEP_MS;
          var seg = Math.max(0, Math.min(activeAnim.segCount - 1, Math.floor(progress)));
          var t = Math.max(0, Math.min(1, progress - seg));
          var fA = activeAnim.frames[seg];
          var fB = activeAnim.frames[seg + 1];

          if (!fA || !fB) {
            finalizeAnimation(activeAnim, ts);
            drawState = currentState;
          } else {
            if (fB.doorOpen && !fA.doorOpen && !activeAnim.playedDoorSound) {
              activeAnim.playedDoorSound = true;
              Sound.playDoorOpen();
            }

            if (fB.bounceEvents && fB.bounceEvents.length > 0 && !activeAnim.playedBounces[seg]) {
              activeAnim.playedBounces[seg] = true;
              Sound.playBumper();
              Platform.haptics.bumper();
              for (var bvi = 0; bvi < fB.bounceEvents.length; bvi++) {
                var bev = fB.bounceEvents[bvi];
                spawnParticles(bev.x, bev.y, '#38bdf8', 9, 105);
              }
            }

            if (fB.iceEvents && fB.iceEvents.length > 0 && !activeAnim.playedIce[seg]) {
              activeAnim.playedIce[seg] = true;
              Sound.playIceBreak();
              Platform.haptics.ice();
              for (var ivi = 0; ivi < fB.iceEvents.length; ivi++) {
                var iev = fB.iceEvents[ivi];
                spawnParticles(iev.x, iev.y, '#e0f2fe', 16, 130);
              }
            }

            if (fB.crystalEvents && fB.crystalEvents.length > 0 && !activeAnim.playedCrystals[seg]) {
              activeAnim.playedCrystals[seg] = true;
              Sound.playCrystal();
              Platform.haptics.crystal();
              for (var cvi = 0; cvi < fB.crystalEvents.length; cvi++) {
                var cev = fB.crystalEvents[cvi];
                spawnParticles(cev.x, cev.y, '#22d3ee', 14, 120);
              }
            }

            var bx;
            var by;
            var interpBlocks = [];

            if (fB.isWarp && fB.warpEvents && fB.warpEvents.length > 0) {
              if (!activeAnim.playedWarps) activeAnim.playedWarps = {};
              if (!activeAnim.playedWarps[seg]) {
                activeAnim.playedWarps[seg] = true;
                Sound.playPortal();
                Platform.haptics.portal();
                for (var wi0 = 0; wi0 < fB.warpEvents.length; wi0++) {
                  var wev0 = fB.warpEvents[wi0];
                  var pCol = wev0.portalId === '2' ? '#e879f9' : '#22d3ee';
                  spawnParticles(wev0.fromX, wev0.fromY, pCol, 10, 95);
                  spawnParticles(wev0.toX, wev0.toY, pCol, 12, 110);
                }
              }

              bx = fB.bot.x;
              by = fB.bot.y;
              for (var biW = 0; biW < fB.blocks.length; biW++) {
                interpBlocks.push({
                  kind: fB.blocks[biW].kind,
                  x: fB.blocks[biW].x,
                  y: fB.blocks[biW].y
                });
                blockScales.push(1);
              }

              var inFirstHalf = t < 0.5;
              var wScale = inFirstHalf ? Math.max(0.15, 1 - t * 1.7) : Math.max(0.15, (t - 0.5) * 2);
              for (var wi = 0; wi < fB.warpEvents.length; wi++) {
                var ev = fB.warpEvents[wi];
                if (ev.kind === 'bot') {
                  bx = inFirstHalf ? ev.fromX : ev.toX;
                  by = inFirstHalf ? ev.fromY : ev.toY;
                  botScale = wScale;
                } else if (ev.kind === 'block' && interpBlocks[ev.idx]) {
                  interpBlocks[ev.idx].x = inFirstHalf ? ev.fromX : ev.toX;
                  interpBlocks[ev.idx].y = inFirstHalf ? ev.fromY : ev.toY;
                  blockScales[ev.idx] = wScale;
                }
              }
            } else {
              bx = fA.bot.x + (fB.bot.x - fA.bot.x) * t;
              by = fA.bot.y + (fB.bot.y - fA.bot.y) * t;
              lookDx = Math.sign(fB.bot.x - fA.bot.x);
              lookDy = Math.sign(fB.bot.y - fA.bot.y);

              if (
                Math.abs(fB.bot.x - fA.bot.x) + Math.abs(fB.bot.y - fA.bot.y) > 0.01 &&
                (!activeAnim.lastTrailTs || ts - activeAnim.lastTrailTs >= 32)
              ) {
                activeAnim.lastTrailTs = ts;
                spawnSkinTrail(bx, by, 2, 34, ts, 0.2);
              }

              for (var bi = 0; bi < fA.blocks.length; bi++) {
                interpBlocks.push({
                  kind: fA.blocks[bi].kind,
                  x: fA.blocks[bi].x + (fB.blocks[bi].x - fA.blocks[bi].x) * t,
                  y: fA.blocks[bi].y + (fB.blocks[bi].y - fA.blocks[bi].y) * t
                });
              }
            }

            var ct = Math.max(0, Math.min(1, elapsed / COMPASS_MS));
            for (var ci = 0; ci < activeAnim.startCompasses.length; ci++) {
              compassAngles.push(
                interpAngle(activeAnim.startCompasses[ci].dir, activeAnim.targetCompasses[ci].dir, ct)
              );
            }

            drawState = {
              bot: { x: bx, y: by, pol: fA.bot.pol },
              blocks: interpBlocks,
              compasses: activeAnim.targetCompasses,
              acPoles: fA.acPoles || currentState.acPoles,
              brokenIce: fB.brokenIce || fA.brokenIce || currentState.brokenIce,
              collectedCrystals: fB.collectedCrystals || fA.collectedCrystals || currentState.collectedCrystals,
              doorOpen: fA.doorOpen || fB.doorOpen
            };
          }
        }
      }

      if (compassAngles.length === 0) {
        for (var cIdx = 0; cIdx < drawState.compasses.length; cIdx++) {
          compassAngles.push(DIR_ANGLES[drawState.compasses[cIdx].dir]);
        }
      }

      var doorOpen = typeof drawState.doorOpen === 'boolean'
        ? drawState.doorOpen
        : (currentState.bot ? Engine.isDoorOpen(levelData.grid, currentState) : false);
      var remCrystalsDraw = Engine.countRemainingCrystals(drawState);

      var previewData = (appMode !== 'editor' && currentState.bot && hoveredMagnet && !activeAnim && !isWon && !isZapped)
        ? Engine.getPreviewEffects(levelData.grid, currentState, hoveredMagnet.x, hoveredMagnet.y)
        : null;

      ctx.clearRect(0, 0, cssW, cssH);
      ctx.save();
      ctxSaved = true;

      var shakeAge = shakeTime ? (ts - shakeTime) : -1;
      if (shakeTime && shakeAge >= 0 && shakeAge < 350) {
        var mag = (1 - shakeAge / 350) * 6;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      roundRectPath(0, 0, cssW, cssH, 12);
      ctx.fillStyle = pal.boardBg;
      ctx.fill();

      var iceIdxDraw = 0;
      var cryIdxDraw = 0;
      for (var y = 0; y < levelData.H; y++) {
        for (var x = 0; x < levelData.W; x++) {
          var ch = levelData.grid[y][x];
          var pos = tileToPx(x, y);

          if (ch === '#') {
            drawWall(pos.x, pos.y, tileSize, pal);
            continue;
          }

          ctx.fillStyle = (x + y) % 2 === 0 ? pal.floorA : pal.floorB;
          ctx.fillRect(pos.x, pos.y, tileSize, tileSize);
          ctx.strokeStyle = pal.floorGrid;
          ctx.lineWidth = 1;
          ctx.strokeRect(pos.x + 0.5, pos.y + 0.5, tileSize - 1, tileSize - 1);

          ctx.fillStyle = pal.floorBolt;
          ctx.fillRect(pos.x + 4, pos.y + 4, 2, 2);
          ctx.fillRect(pos.x + tileSize - 6, pos.y + tileSize - 6, 2, 2);

          if (ch === '=') {
            drawGlassWall(pos.x, pos.y, tileSize);
          } else if (ch === 'U') {
            drawCopperPad(pos.x, pos.y, tileSize, ts);
          } else if (ch === 'G') {
            drawGoal(pos.x, pos.y, tileSize, ts, remCrystalsDraw);
          } else if (ch === 'X') {
            drawHazard(pos.x, pos.y, tileSize, ts, pal);
          } else if (ch === 'B') {
            var pressed =
              (drawState.bot && Math.round(drawState.bot.x) === x && Math.round(drawState.bot.y) === y) ||
              drawState.blocks.some(function (b) {
                return Math.round(b.x) === x && Math.round(b.y) === y;
              });
            drawButtonTile(pos.x, pos.y, tileSize, pressed, pal);
          } else if (ch === 'D') {
            drawDoorTile(pos.x, pos.y, tileSize, doorOpen, ts);
          } else if (ch === 'P') {
            drawPolarityPad(pos.x, pos.y, tileSize, ts);
          } else if (ch === '1' || ch === '2') {
            drawPortal(pos.x, pos.y, tileSize, ch, ts);
          } else if (ch === '/' || ch === '\\') {
            drawBumper(pos.x, pos.y, tileSize, ch, ts);
          } else if (ch === 'I') {
            var iceIntactDraw = !(drawState.brokenIce && drawState.brokenIce[iceIdxDraw] === 1);
            iceIdxDraw++;
            drawIceBlock(pos.x, pos.y, tileSize, iceIntactDraw, ts);
          } else if (ch === 'E') {
            var cryTakenDraw = !!(drawState.collectedCrystals && drawState.collectedCrystals[cryIdxDraw] === 1);
            cryIdxDraw++;
            if (!cryTakenDraw) {
              drawCrystal(pos.x, pos.y, tileSize, ts);
            }
          }
        }
      }

      drawPreviewOverlay(ts, previewData);

      for (var kIdx = 0; kIdx < drawState.compasses.length; kIdx++) {
        var cp = drawState.compasses[kIdx];
        var kPos = tileToPx(cp.x, cp.y);
        var pDir = null;
        if (previewData) {
          for (var pi = 0; pi < previewData.compassPreviews.length; pi++) {
            if (previewData.compassPreviews[pi].x === cp.x && previewData.compassPreviews[pi].y === cp.y) {
              pDir = previewData.compassPreviews[pi].toDir;
              break;
            }
          }
        }
        drawCompass(kPos.x, kPos.y, tileSize, compassAngles[kIdx], cp.target, cp.dir === cp.target, pDir);
      }

      for (var mi = 0; mi < levelData.magnets.length; mi++) {
        var m = levelData.magnets[mi];
        var mPos = tileToPx(m.x, m.y);
        var isHov = hoveredMagnet && hoveredMagnet.x === m.x && hoveredMagnet.y === m.y;
        var isHint = hintMagnet && hintMagnet.x === m.x && hintMagnet.y === m.y;
        var flash = noMoveFlash && noMoveFlash.x === m.x && noMoveFlash.y === m.y && (ts - noMoveFlash.start < 280)
          ? noMoveFlash
          : null;
        var liveMType = Engine.getMagnetType(levelData.grid, drawState, m.x, m.y) || m.type;
        drawMagnet(mPos.x, mPos.y, tileSize, liveMType, isHov, isHint, flash, ts, !!m.isAC);
      }

      for (var pri = pulseRings.length - 1; pri >= 0; pri--) {
        var ring = pulseRings[pri];
        var age = Math.max(0, ts - ring.start);
        if (age > 450) {
          pulseRings.splice(pri, 1);
          continue;
        }
        var prog = age / 450;
        var rp = tileToPx(ring.x, ring.y);
        ctx.save();
        ctx.strokeStyle = ring.color;
        ctx.globalAlpha = 1 - prog;
        ctx.lineWidth = 4 * (1 - prog) + 1;
        ctx.beginPath();
        ctx.arc(rp.x + tileSize / 2, rp.y + tileSize / 2, tileSize * (0.4 + prog * 1.4), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (var bi2 = 0; bi2 < drawState.blocks.length; bi2++) {
        drawBlock(drawState.blocks[bi2], tileSize, blockScales[bi2]);
      }

      if (drawState.bot) {
        drawBot(drawState.bot.x, drawState.bot.y, drawState.bot.pol, tileSize, ts, lookDx, lookDy, botScale);
      }

      if (appMode === 'editor' && editorHoverTile) {
        var hPos = tileToPx(editorHoverTile.x, editorHoverTile.y);
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 3]);
        roundRectPath(hPos.x + 2, hPos.y + 2, tileSize - 4, tileSize - 4, 7);
        ctx.stroke();
        ctx.restore();
      }

      for (var pti = particles.length - 1; pti >= 0; pti--) {
        var pt = particles[pti];
        var pAge = Math.max(0, (ts - pt.start) / 1000);
        if (pAge * 1000 > pt.life) {
          particles.splice(pti, 1);
          continue;
        }
        var alpha = 1 - (pAge * 1000) / pt.life;
        var ppx = pt.x + pt.vx * pAge;
        var ppy = pt.y + pt.vy * pAge + 0.5 * (pt.gravity || 0) * pAge * pAge;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = pt.color;

        if (pt.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(ppx, ppy, pt.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.shape === 'snow') {
          var sr = pt.size * 0.9;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(ppx - sr, ppy);
          ctx.lineTo(ppx + sr, ppy);
          ctx.moveTo(ppx - sr * 0.5, ppy - sr * 0.86);
          ctx.lineTo(ppx + sr * 0.5, ppy + sr * 0.86);
          ctx.moveTo(ppx + sr * 0.5, ppy - sr * 0.86);
          ctx.lineTo(ppx - sr * 0.5, ppy + sr * 0.86);
          ctx.stroke();
        } else if (pt.shape === 'star') {
          var stR = pt.size * 0.95;
          var stIn = stR * 0.34;
          ctx.beginPath();
          ctx.moveTo(ppx, ppy - stR);
          ctx.lineTo(ppx + stIn, ppy - stIn);
          ctx.lineTo(ppx + stR, ppy);
          ctx.lineTo(ppx + stIn, ppy + stIn);
          ctx.lineTo(ppx, ppy + stR);
          ctx.lineTo(ppx - stIn, ppy + stIn);
          ctx.lineTo(ppx - stR, ppy);
          ctx.lineTo(ppx - stIn, ppy - stIn);
          ctx.closePath();
          ctx.fill();
        } else if (pt.shape === 'spark') {
          var spR = pt.size * 0.85;
          ctx.beginPath();
          ctx.moveTo(ppx, ppy - spR);
          ctx.lineTo(ppx + spR * 0.5, ppy);
          ctx.lineTo(ppx, ppy + spR);
          ctx.lineTo(ppx - spR * 0.5, ppy);
          ctx.closePath();
          ctx.fill();
        } else if (pt.shape === 'web') {
          var wr = pt.size * 0.85;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(ppx - wr, ppy - wr);
          ctx.lineTo(ppx + wr, ppy + wr);
          ctx.moveTo(ppx + wr, ppy - wr);
          ctx.lineTo(ppx - wr, ppy + wr);
          ctx.moveTo(ppx, ppy - wr);
          ctx.lineTo(ppx + wr, ppy);
          ctx.lineTo(ppx, ppy + wr);
          ctx.lineTo(ppx - wr, ppy);
          ctx.closePath();
          ctx.stroke();
        } else if (pt.shape === 'paw') {
          var pr = pt.size * 0.44;
          var pawCircles = [
            [ppx, ppy + pr * 0.45, pr * 0.9],
            [ppx - pr * 1.15, ppy - pr * 0.75, pr * 0.42],
            [ppx, ppy - pr * 1.1, pr * 0.44],
            [ppx + pr * 1.15, ppy - pr * 0.75, pr * 0.42]
          ];
          for (var pc = 0; pc < pawCircles.length; pc++) {
            ctx.beginPath();
            ctx.arc(pawCircles[pc][0], pawCircles[pc][1], pawCircles[pc][2], 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillRect(ppx - pt.size / 2, ppy - pt.size / 2, pt.size, pt.size);
        }
        ctx.restore();
      }

      ctx.restore();
      ctxSaved = false;
    } catch (err) {
      if (ctxSaved) {
        try { ctx.restore(); } catch (e) {}
      }
      logRuntimeError('renderFrame', err);
      if (activeAnim) {
        activeAnim = null;
        updateHUD();
      }
    } finally {
      requestAnimationFrame(renderFrame);
    }
  }

  function clearActivePointer() {
    if (activePointer && activePointer.holdTimer) {
      clearTimeout(activePointer.holdTimer);
    }
    activePointer = null;
  }

  function renderEditorSizePills() {
    if (!editorSizeGroupEl || !editorDraft) return;
    var curH = editorDraft.rows.length;
    var curW = curH > 0 ? editorDraft.rows[0].length : 8;
    editorSizeGroupEl.innerHTML = '';
    for (var i = 0; i < Editor.SIZE_PRESETS.length; i++) {
      (function (preset) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'size-pill' + (preset.w === curW && preset.h === curH ? ' active' : '');
        btn.textContent = preset.w + '×' + preset.h;
        btn.addEventListener('click', function () {
          syncDraftMetaFromInputs();
          editorDraft = Editor.resizeDraft(editorDraft, preset.w, preset.h);
          applyDraftToBoard();
          renderEditorSizePills();
          resizeCanvas();
          setTip(tr('editorBanner'));
        });
        editorSizeGroupEl.appendChild(btn);
      })(Editor.SIZE_PRESETS[i]);
    }
  }

  function renderEditorPalette() {
    if (!editorPaletteEl) return;
    editorPaletteEl.innerHTML = '';
    for (var i = 0; i < Editor.TOOLS.length; i++) {
      (function (tool) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-btn' + (selectedTool === tool.ch ? ' active' : '');

        var badge = document.createElement('span');
        badge.className = 'badge ' + tool.cls;
        badge.textContent = tool.badge;

        var lbl = document.createElement('span');
        lbl.className = 'tool-label';
        lbl.textContent = tr(tool.key);

        btn.appendChild(badge);
        btn.appendChild(lbl);
        btn.addEventListener('click', function () {
          selectedTool = tool.ch;
          renderEditorPalette();
        });
        editorPaletteEl.appendChild(btn);
      })(Editor.TOOLS[i]);
    }
  }

  function syncDraftMetaFromInputs() {
    if (!editorDraft) return;
    if (editorNameInput) editorDraft.name = editorNameInput.value.trim().slice(0, 36);
    if (editorAuthorInput) editorDraft.author = editorAuthorInput.value.trim().slice(0, 20);
  }

  function applyDraftToBoard() {
    if (!editorDraft) return;
    levelData = Engine.parseLevel(editorDraft);
    currentState = Engine.cloneState({
      bot: levelData.startState.bot ? { x: levelData.startState.bot.x, y: levelData.startState.bot.y, pol: levelData.startState.bot.pol } : null,
      blocks: levelData.startState.blocks,
      compasses: levelData.startState.compasses,
      acPoles: levelData.startState.acPoles,
      brokenIce: levelData.startState.brokenIce,
      collectedCrystals: levelData.startState.collectedCrystals
    });
    history = [];
    moves = 0;
    isZapped = false;
    isWon = false;
    activeAnim = null;
    hoveredMagnet = null;
    hintMagnet = null;
    pulseRings = [];
    particles = [];
    noMoveFlash = null;
    updateHUD();
  }

  function openEditor(customLvl) {
    if (winModalTimer) {
      clearTimeout(winModalTimer);
      winModalTimer = null;
    }
    winModalEl.classList.add('hidden');
    if (customLvl) {
      editorDraft = Editor.cloneLevel(customLvl);
    } else if (!editorDraft) {
      editorDraft = Editor.createBlankDraft(8, 6, tr('editorDefaultName'));
    }
    appMode = 'editor';
    activeCustomLevel = null;
    syncModeLayout();
    if (editorNameInput) editorNameInput.value = editorDraft.name || '';
    if (editorAuthorInput) editorAuthorInput.value = editorDraft.author || '';
    renderEditorPalette();
    renderEditorSizePills();
    applyDraftToBoard();
    resizeCanvas();
    setTip(tr('editorBanner'));
  }

  function exitToCampaign() {
    if (window.history && window.history.replaceState && window.location.search.indexOf('lvl=') !== -1) {
      try {
        window.history.replaceState(null, '', window.location.pathname);
      } catch (e) {}
    }
    loadLevel(levelIndex);
  }

  function startCustomPlay(lvlObj, mode) {
    if (winModalTimer) {
      clearTimeout(winModalTimer);
      winModalTimer = null;
    }
    winModalEl.classList.add('hidden');
    activeCustomLevel = Editor.cloneLevel(lvlObj);
    appMode = mode || 'play_custom';
    syncModeLayout();

    levelData = Engine.parseLevel(activeCustomLevel);
    currentState = Engine.cloneState(levelData.startState);
    history = [];
    moves = 0;
    isZapped = false;
    isWon = false;
    activeAnim = null;
    hoveredMagnet = null;
    hintMagnet = null;
    pulseRings = [];
    particles = [];
    noMoveFlash = null;
    activePointer = null;

    setCustomPlayDefaultTip();
    resizeCanvas();
    updateHUD();
  }

  function runEditorCheck() {
    if (!editorDraft) return;
    syncDraftMetaFromInputs();
    var res = Editor.validateAndSolveLevel(editorDraft, 15000);
    if (res.solvable) {
      editorDraft.verified = true;
      editorDraft.par = res.par;
      Sound.playHint();
      setTip(tr('editorSolvedOk', { par: res.par }), 'good', true);
    } else {
      editorDraft.verified = false;
      editorDraft.par = 0;
      Sound.playNoMove();
      setTip(tr(res.errorKey || 'editorErrUnsolvable'), 'warn', true);
    }
    updateHUD();
  }

  function runEditorTest() {
    if (!editorDraft) return;
    syncDraftMetaFromInputs();
    var struct = Editor.validateStructure(editorDraft);
    if (!struct.valid) {
      Sound.playNoMove();
      setTip(tr(struct.errorKey), 'warn', true);
      return;
    }
    if (!editorDraft.verified) {
      var res = Editor.validateAndSolveLevel(editorDraft, 12000);
      if (res.solvable) {
        editorDraft.verified = true;
        editorDraft.par = res.par;
      }
    }
    startCustomPlay(editorDraft, 'play_editor_test');
  }

  function runEditorSave() {
    if (!editorDraft) return;
    syncDraftMetaFromInputs();
    var struct = Editor.validateStructure(editorDraft);
    if (!struct.valid) {
      Sound.playNoMove();
      setTip(tr(struct.errorKey), 'warn', true);
      return;
    }
    if (!editorDraft.verified) {
      var res = Editor.validateAndSolveLevel(editorDraft, 12000);
      if (res.solvable) {
        editorDraft.verified = true;
        editorDraft.par = res.par;
      }
    }
    if (!editorDraft.name) {
      editorDraft.name = tr('editorDefaultName');
      if (editorNameInput) editorNameInput.value = editorDraft.name;
    }
    var saved = Editor.saveCustomLevel(Platform.storage, editorDraft);
    editorDraft = Editor.cloneLevel(saved);
    Sound.playSkinSelect();
    setTip(tr('editorSavedToast', { name: saved.name }), 'good', true);
    updateHUD();
  }

  function openShareForLevel(lvlObj) {
    if (!lvlObj) return;
    if (lvlObj === editorDraft) syncDraftMetaFromInputs();
    var res = Editor.validateAndSolveLevel(lvlObj, 15000);
    if (!res.solvable) {
      Sound.playNoMove();
      setTip(tr(res.errorKey || 'editorErrUnsolvable'), 'warn', true);
      return;
    }
    lvlObj.verified = true;
    lvlObj.par = res.par;
    if (!lvlObj.name) {
      lvlObj.name = tr('editorDefaultName');
      if (lvlObj === editorDraft && editorNameInput) editorNameInput.value = lvlObj.name;
    }
    activeShareLevel = Editor.cloneLevel(lvlObj);

    var baseUrl = (window.location.protocol === 'http:' || window.location.protocol === 'https:')
      ? (window.location.origin + window.location.pathname)
      : 'https://gmgeor.github.io/magnet-bot/';
    var url = Editor.buildShareUrl(activeShareLevel, baseUrl);
    if (shareUrlInput) shareUrlInput.value = url;
    if (shareStatusEl) shareStatusEl.textContent = '';
    if (shareNativeBtn) {
      shareNativeBtn.classList.toggle('hidden', typeof navigator.share !== 'function');
    }
    winModalEl.classList.add('hidden');
    mylevelsModalEl.classList.add('hidden');
    shareModalEl.classList.remove('hidden');
  }

  function openMyLevelsModal() {
    if (!mylevelsListEl) return;
    var list = Editor.loadCustomLevels(Platform.storage);
    mylevelsListEl.innerHTML = '';

    if (list.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'note-fact';
      empty.textContent = tr('myLevelsEmpty');
      mylevelsListEl.appendChild(empty);
    } else {
      for (var i = 0; i < list.length; i++) {
        (function (item) {
          var row = document.createElement('div');
          row.className = 'mylevel-row';

          var info = document.createElement('div');
          info.className = 'mylevel-info';

          var title = document.createElement('div');
          title.className = 'mylevel-title';
          title.textContent = item.name || tr('editorDefaultName');

          var meta = document.createElement('div');
          meta.className = 'mylevel-meta';
          var dim = (item.rows[0] ? item.rows[0].length : 0) + '×' + item.rows.length;
          var statusTxt = item.verified && item.par > 0
            ? tr('myLevelsVerified', { par: item.par })
            : tr('myLevelsDraft');
          meta.textContent = dim + ' · ' + statusTxt + (item.author ? (' · ' + item.author) : '');

          info.appendChild(title);
          info.appendChild(meta);

          var btns = document.createElement('div');
          btns.className = 'mylevel-btns';

          var playBtn = document.createElement('button');
          playBtn.type = 'button';
          playBtn.className = 'btn btn-primary btn-sm';
          playBtn.textContent = tr('myLevelsPlay');
          playBtn.addEventListener('click', function () {
            mylevelsModalEl.classList.add('hidden');
            startCustomPlay(item, 'play_custom');
          });

          var editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'btn btn-restart btn-sm';
          editBtn.textContent = tr('myLevelsEdit');
          editBtn.addEventListener('click', function () {
            mylevelsModalEl.classList.add('hidden');
            openEditor(item);
          });

          var shareBtn = document.createElement('button');
          shareBtn.type = 'button';
          shareBtn.className = 'btn btn-hint btn-sm';
          shareBtn.textContent = tr('myLevelsShare');
          shareBtn.addEventListener('click', function () {
            openShareForLevel(item);
          });

          var delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn-secondary btn-sm';
          delBtn.textContent = tr('myLevelsDelete');
          delBtn.addEventListener('click', function () {
            Editor.deleteCustomLevel(Platform.storage, item.id);
            openMyLevelsModal();
          });

          btns.appendChild(playBtn);
          btns.appendChild(editBtn);
          btns.appendChild(shareBtn);
          btns.appendChild(delBtn);

          row.appendChild(info);
          row.appendChild(btns);
          mylevelsListEl.appendChild(row);
        })(list[i]);
      }
    }
    mylevelsModalEl.classList.remove('hidden');
  }

  function applyEditorToolAt(tile, isDrag) {
    if (!editorDraft || !tile) return;
    var res = Editor.applyToolToDraft(editorDraft, tile.x, tile.y, selectedTool, isDrag);
    if (!res.changed) return;
    applyDraftToBoard();
    Platform.haptics.preview();
    if (res.rotatedCompass) {
      for (var ci = 0; ci < editorDraft.compasses.length; ci++) {
        var cp = editorDraft.compasses[ci];
        if (cp.x === tile.x && cp.y === tile.y) {
          Sound.playCompassTick();
          setTip(tr('editorCompassRotated', { dir: cp.target }), 'good', true);
          break;
        }
      }
    } else if (res.rotatedBumper) {
      Sound.playBumper();
      setTip(tr('editorBumperRotated', { dir: levelData.grid[tile.y][tile.x] }), 'good', true);
    } else if (res.toggledAC) {
      Sound.playACFlip();
      setTip(tr('editorACToggled', { pole: Engine.getMagnetType(levelData.grid, currentState, tile.x, tile.y) }), 'flip', true);
    }
  }

  canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  canvas.addEventListener('pointerdown', function (e) {
    if (!levelData) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    var tile = pxToTile(e.clientX, e.clientY);
    if (!tile) return;

    if (appMode === 'editor') {
      applyEditorToolAt(tile, false);
      if (Editor.DRAG_TOOLS[selectedTool]) {
        editorPainting = true;
        editorLastKey = tile.x + ',' + tile.y;
      }
      return;
    }

    var ch = levelData.grid[tile.y][tile.x];
    if (!Engine.isMagnetChar(ch)) return;

    if (e.pointerType === 'mouse') {
      triggerMagnet(tile.x, tile.y);
      return;
    }

    clearActivePointer();
    var ptrId = e.pointerId;
    var holdTimer = setTimeout(function () {
      if (!activePointer || activePointer.id !== ptrId) return;
      activePointer.touchPreviewActive = true;
      hoveredMagnet = {
        x: tile.x,
        y: tile.y,
        type: Engine.getMagnetType(levelData.grid, currentState, tile.x, tile.y)
      };
      Platform.haptics.preview();
    }, 220);

    activePointer = {
      id: ptrId,
      startTile: tile,
      holdTimer: holdTimer,
      touchPreviewActive: false
    };
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!levelData) return;
    var tile = pxToTile(e.clientX, e.clientY);

    if (appMode === 'editor') {
      editorHoverTile = e.pointerType === 'mouse' ? tile : null;
      canvas.style.cursor = tile ? 'crosshair' : 'default';
      if (editorPainting && tile) {
        var k = tile.x + ',' + tile.y;
        if (k !== editorLastKey) {
          editorLastKey = k;
          applyEditorToolAt(tile, true);
        }
      }
      return;
    }

    if (e.pointerType === 'mouse') {
      if (tile) {
        var ch = levelData.grid[tile.y][tile.x];
        if (Engine.isMagnetChar(ch)) {
          hoveredMagnet = {
            x: tile.x,
            y: tile.y,
            type: Engine.getMagnetType(levelData.grid, currentState, tile.x, tile.y)
          };
          canvas.style.cursor = 'pointer';
          return;
        }
      }
      hoveredMagnet = null;
      canvas.style.cursor = 'default';
      return;
    }

    if (activePointer && activePointer.id === e.pointerId) {
      if (!tile || tile.x !== activePointer.startTile.x || tile.y !== activePointer.startTile.y) {
        clearActivePointer();
        hoveredMagnet = null;
      }
    }
  });

  function handlePointerRelease(e) {
    editorPainting = false;
    editorLastKey = null;
    if (e.pointerType === 'mouse') return;
    if (!activePointer || activePointer.id !== e.pointerId) return;

    var wasPreview = activePointer.touchPreviewActive;
    var startTile = activePointer.startTile;
    clearActivePointer();
    hoveredMagnet = null;

    if (appMode !== 'editor' && e.type === 'pointerup' && !wasPreview) {
      var tile = pxToTile(e.clientX, e.clientY);
      if (tile && tile.x === startTile.x && tile.y === startTile.y) {
        triggerMagnet(tile.x, tile.y);
      }
    }
  }

  canvas.addEventListener('pointerup', handlePointerRelease);
  canvas.addEventListener('pointercancel', handlePointerRelease);
  window.addEventListener('pointerup', function () {
    editorPainting = false;
    editorLastKey = null;
  });
  canvas.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse') {
      hoveredMagnet = null;
      editorHoverTile = null;
      canvas.style.cursor = 'default';
    }
  });

  undoBtn.addEventListener('click', undoMove);
  zapUndoBtn.addEventListener('click', undoMove);
  restartBtn.addEventListener('click', restartLevel);
  zapRestartBtn.addEventListener('click', restartLevel);
  hintBtn.addEventListener('click', showHint);

  notebookBtn.addEventListener('click', openNotebookModal);
  notebookCloseBtn.addEventListener('click', function () {
    notebookModalEl.classList.add('hidden');
  });
  notebookModalEl.addEventListener('click', function (e) {
    if (e.target === notebookModalEl) notebookModalEl.classList.add('hidden');
  });

  skinsBtn.addEventListener('click', openSkinsModal);
  skinsCloseBtn.addEventListener('click', function () {
    skinsModalEl.classList.add('hidden');
  });
  skinsModalEl.addEventListener('click', function (e) {
    if (e.target === skinsModalEl) skinsModalEl.classList.add('hidden');
  });

  if (editorBtn) {
    editorBtn.addEventListener('click', function () {
      if (appMode === 'editor') {
        exitToCampaign();
      } else {
        openEditor(null);
      }
    });
  }
  if (editorCheckBtn) editorCheckBtn.addEventListener('click', runEditorCheck);
  if (editorTestBtn) editorTestBtn.addEventListener('click', runEditorTest);
  if (editorSaveBtn) editorSaveBtn.addEventListener('click', runEditorSave);
  if (editorShareBtn) {
    editorShareBtn.addEventListener('click', function () {
      openShareForLevel(editorDraft);
    });
  }
  if (editorMyLevelsBtn) editorMyLevelsBtn.addEventListener('click', openMyLevelsModal);
  if (editorClearBtn) {
    editorClearBtn.addEventListener('click', function () {
      var curH = editorDraft ? editorDraft.rows.length : 6;
      var curW = editorDraft && editorDraft.rows[0] ? editorDraft.rows[0].length : 8;
      editorDraft = Editor.createBlankDraft(curW, curH, tr('editorDefaultName'));
      openEditor(editorDraft);
    });
  }
  if (editorExitBtn) editorExitBtn.addEventListener('click', exitToCampaign);

  if (backToEditorBtn) {
    backToEditorBtn.addEventListener('click', function () {
      openEditor(editorDraft);
    });
  }
  if (saveSharedBtn) {
    saveSharedBtn.addEventListener('click', function () {
      if (!activeCustomLevel) return;
      var saved = Editor.saveCustomLevel(Platform.storage, activeCustomLevel);
      activeCustomLevel.id = saved.id;
      Sound.playSkinSelect();
      setTip(tr('myLevelsSavedFromShare'), 'good', true);
    });
  }
  if (backToCampaignBtn) backToCampaignBtn.addEventListener('click', exitToCampaign);

  if (mylevelsCloseBtn) {
    mylevelsCloseBtn.addEventListener('click', function () {
      mylevelsModalEl.classList.add('hidden');
    });
  }
  if (mylevelsModalEl) {
    mylevelsModalEl.addEventListener('click', function (e) {
      if (e.target === mylevelsModalEl) mylevelsModalEl.classList.add('hidden');
    });
  }
  if (importCodeBtn) {
    importCodeBtn.addEventListener('click', function () {
      if (!importCodeInput) return;
      var dec = Editor.decodeSharedLevel(importCodeInput.value);
      if (!dec.ok) {
        Sound.playNoMove();
        setTip(tr(dec.errorKey), 'warn', true);
        return;
      }
      var saved = Editor.saveCustomLevel(Platform.storage, dec.level);
      importCodeInput.value = '';
      Sound.playSkinSelect();
      openMyLevelsModal();
      setTip(tr('editorSavedToast', { name: saved.name || tr('editorDefaultName') }), 'good', true);
    });
  }

  if (shareCloseBtn) {
    shareCloseBtn.addEventListener('click', function () {
      shareModalEl.classList.add('hidden');
    });
  }
  if (shareModalEl) {
    shareModalEl.addEventListener('click', function (e) {
      if (e.target === shareModalEl) shareModalEl.classList.add('hidden');
    });
  }
  if (shareCopyBtn) {
    shareCopyBtn.addEventListener('click', function () {
      if (!shareUrlInput) return;
      var url = shareUrlInput.value;
      var done = function () {
        Sound.playHint();
        if (shareStatusEl) shareStatusEl.textContent = tr('shareCopied');
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(url).then(done).catch(function () {
          shareUrlInput.select();
          try { document.execCommand('copy'); } catch (e) {}
          done();
        });
      } else {
        shareUrlInput.select();
        try { document.execCommand('copy'); } catch (e) {}
        done();
      }
    });
  }
  if (shareNativeBtn) {
    shareNativeBtn.addEventListener('click', function () {
      if (typeof navigator.share !== 'function' || !shareUrlInput || !activeShareLevel) return;
      navigator.share({
        title: tr('appTitle'),
        text: tr('shareInviteText', {
          name: activeShareLevel.name || tr('editorDefaultName'),
          par: activeShareLevel.par || '?'
        }),
        url: shareUrlInput.value
      }).catch(function () {});
    });
  }

  langBtn.addEventListener('click', function () {
    lang = lang === 'bg' ? 'en' : 'bg';
    Platform.storage.set(STORAGE_LANG, lang);
    updateAllLabels();
  });

  soundBtn.addEventListener('click', function () {
    Sound.toggleMuted();
    updateSoundButton();
  });

  modalReplayBtn.addEventListener('click', restartLevel);
  if (modalEditorBtn) {
    modalEditorBtn.addEventListener('click', function () {
      winModalEl.classList.add('hidden');
      openEditor(editorDraft);
    });
  }
  if (modalShareBtn) {
    modalShareBtn.addEventListener('click', function () {
      openShareForLevel(appMode === 'play_editor_test' ? editorDraft : activeCustomLevel);
    });
  }
  modalNextBtn.addEventListener('click', function () {
    if (appMode !== 'campaign') {
      winModalEl.classList.add('hidden');
      exitToCampaign();
      return;
    }
    if (levelIndex === Engine.LEVELS.length - 1) {
      loadLevel(0);
    } else {
      loadLevel(levelIndex + 1);
    }
  });

  function handleBackAction() {
    if (shareModalEl && !shareModalEl.classList.contains('hidden')) {
      shareModalEl.classList.add('hidden');
      return true;
    }
    if (mylevelsModalEl && !mylevelsModalEl.classList.contains('hidden')) {
      mylevelsModalEl.classList.add('hidden');
      return true;
    }
    if (!notebookModalEl.classList.contains('hidden')) {
      notebookModalEl.classList.add('hidden');
      return true;
    }
    if (!skinsModalEl.classList.contains('hidden')) {
      skinsModalEl.classList.add('hidden');
      return true;
    }
    if (!winModalEl.classList.contains('hidden')) {
      winModalEl.classList.add('hidden');
      return true;
    }
    if (appMode === 'play_editor_test') {
      openEditor(editorDraft);
      return true;
    }
    if (appMode === 'editor' || appMode === 'play_custom' || appMode === 'play_shared') {
      exitToCampaign();
      return true;
    }
    if (history.length > 0 && !activeAnim) {
      undoMove();
      return true;
    }
    return false;
  }

  Platform.registerBackHandler(handleBackAction);

  window.addEventListener('keydown', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'Escape') {
      if (Platform.handleEscape()) e.preventDefault();
      return;
    }
    var key = e.key.toLowerCase();
    if (key === 'm') {
      e.preventDefault();
      Sound.toggleMuted();
      updateSoundButton();
      return;
    }
    if (appMode === 'editor') return;

    if (key === 'z' || e.key === 'Backspace') {
      e.preventDefault();
      undoMove();
    } else if (key === 'r') {
      e.preventDefault();
      restartLevel();
    } else if (key === 'h') {
      e.preventDefault();
      showHint();
    } else if ((e.key === 'Enter' || e.key === ' ') && !winModalEl.classList.contains('hidden')) {
      e.preventDefault();
      modalNextBtn.click();
    }
  });

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', function () {
    setTimeout(resizeCanvas, 120);
  });
  window.addEventListener('themechange', function () {});

  updateAllLabels();
  loadLevel(0);

  if (Editor && (window.location.search.indexOf('lvl=') !== -1 || window.location.hash.indexOf('lvl=') !== -1)) {
    var sharedRes = Editor.decodeSharedLevel(window.location.search || window.location.hash);
    if (sharedRes.ok) {
      startCustomPlay(sharedRes.level, 'play_shared');
    } else {
      setTip(tr('editorErrBadCode'), 'warn', true);
    }
  }

  requestAnimationFrame(renderFrame);
})();
