(function (root) {
  'use strict';

  var engineSource = root.MagnetEngine;
  if (!engineSource && typeof require !== 'undefined') {
    engineSource = require('./engine.js');
  }

  var MIN_W = 5;
  var MAX_W = 10;
  var MIN_H = 5;
  var MAX_H = 8;
  var VALID_TILES = '.#=SNRGFCMXBDPKU12/\\\\AZIE';
  var DRAG_TOOLS = { '.': true, '#': true, '=': true, 'X': true, 'U': true, 'I': true, 'E': true };
  var COMPASS_DIRS = ['N', 'E', 'S', 'W'];
  var STORAGE_CUSTOM_LEVELS = 'magnetbot_custom_levels_v1';
  var MAX_CUSTOM_LEVELS = 30;

  var SIZE_PRESETS = [
    { w: 7, h: 5 },
    { w: 8, h: 6 },
    { w: 9, h: 6 },
    { w: 10, h: 7 }
  ];

  var TOOLS = [
    { ch: '.', badge: '·',  cls: 'badge-floor',  key: 'toolFloor' },
    { ch: '#', badge: '🧱', cls: 'badge-wall',   key: 'toolWall' },
    { ch: 'S', badge: 'S',  cls: 'badge-s',      key: 'toolS' },
    { ch: 'N', badge: 'N',  cls: 'badge-n',      key: 'toolN' },
    { ch: 'R', badge: '🤖', cls: 'badge-bot',    key: 'toolBot' },
    { ch: 'G', badge: '⭐', cls: 'badge-goal',   key: 'toolGoal' },
    { ch: 'F', badge: 'Fe', cls: 'badge-fe',     key: 'toolIron' },
    { ch: 'X', badge: '⚡', cls: 'badge-zap',    key: 'toolZap' },
    { ch: 'B', badge: '●',  cls: 'badge-btn',    key: 'toolBtn' },
    { ch: 'D', badge: '🚪', cls: 'badge-door',   key: 'toolDoor' },
    { ch: 'P', badge: '⇄',  cls: 'badge-p',      key: 'toolFlip' },
    { ch: '=', badge: '🪟', cls: 'badge-glass',  key: 'toolGlass' },
    { ch: 'U', badge: 'Cu', cls: 'badge-cu',     key: 'toolCopper' },
    { ch: 'K', badge: '🧭', cls: 'badge-k',      key: 'toolCompass' },
    { ch: 'C', badge: 'C',  cls: 'badge-c',      key: 'toolGraphite' },
    { ch: 'M', badge: 'S■', cls: 'badge-m',      key: 'toolMagS' },
    { ch: '1', badge: '🌀', cls: 'badge-portal', key: 'toolPortal1' },
    { ch: '2', badge: '🟣', cls: 'badge-p2',     key: 'toolPortal2' },
    { ch: '/', badge: '⟋',  cls: 'badge-bumper',  key: 'toolBumper' },
    { ch: 'A', badge: '⚡S', cls: 'badge-ac',      key: 'toolAC' },
    { ch: 'I', badge: '❄️', cls: 'badge-ice',     key: 'toolIce' },
    { ch: 'E', badge: '💎', cls: 'badge-crystal', key: 'toolCrystal' }
  ];

  function clampInt(n, min, max) {
    var v = Math.floor(Number(n) || 0);
    return Math.max(min, Math.min(max, v));
  }

  function cloneLevel(lvl) {
    return {
      id: lvl.id || null,
      name: typeof lvl.name === 'string' ? lvl.name : '',
      author: typeof lvl.author === 'string' ? lvl.author : '',
      rows: (lvl.rows || []).slice(),
      compasses: (lvl.compasses || []).map(function (c) {
        return { x: c.x, y: c.y, dir: c.dir, target: c.target };
      }),
      par: Number(lvl.par) || 0,
      verified: !!lvl.verified,
      updatedAt: Number(lvl.updatedAt) || 0
    };
  }

  function createBlankDraft(w, h, defaultName) {
    var width = clampInt(w || 8, MIN_W, MAX_W);
    var height = clampInt(h || 6, MIN_H, MAX_H);
    var grid = [];
    for (var y = 0; y < height; y++) {
      var row = [];
      for (var x = 0; x < width; x++) {
        var border = x === 0 || x === width - 1 || y === 0 || y === height - 1;
        row.push(border ? '#' : '.');
      }
      grid.push(row);
    }
    grid[1][1] = 'R';
    grid[height - 2][width - 2] = 'G';
    grid[1][width - 1] = 'S';
    grid[height - 1][width - 2] = 'S';

    return {
      id: null,
      name: defaultName || '',
      author: '',
      rows: grid.map(function (r) { return r.join(''); }),
      compasses: [],
      par: 0,
      verified: false
    };
  }

  function findFirstFreeInterior(grid) {
    var H = grid.length;
    var W = grid[0].length;
    for (var y = 1; y < H - 1; y++) {
      for (var x = 1; x < W - 1; x++) {
        if (grid[y][x] === '.') return { x: x, y: y };
      }
    }
    return { x: 1, y: 1 };
  }

  function isEdMagnet(ch) {
    return ch === 'S' || ch === 'N' || ch === 'A' || ch === 'Z';
  }

  function resizeDraft(draft, newW, newH) {
    var width = clampInt(newW, MIN_W, MAX_W);
    var height = clampInt(newH, MIN_H, MAX_H);
    var oldGrid = (draft.rows || []).map(function (r) { return r.split(''); });
    var oldH = oldGrid.length;
    var oldW = oldH > 0 ? oldGrid[0].length : 0;

    var grid = [];
    for (var y = 0; y < height; y++) {
      var row = [];
      for (var x = 0; x < width; x++) {
        var border = x === 0 || x === width - 1 || y === 0 || y === height - 1;
        row.push(border ? '#' : '.');
      }
      grid.push(row);
    }

    for (var iy = 1; iy < Math.min(oldH - 1, height - 1); iy++) {
      for (var ix = 1; ix < Math.min(oldW - 1, width - 1); ix++) {
        var ch = oldGrid[iy][ix];
        if (VALID_TILES.indexOf(ch) !== -1) {
          grid[iy][ix] = ch;
        }
      }
    }

    for (var bx = 1; bx < Math.min(oldW - 1, width - 1); bx++) {
      if (oldH > 0 && isEdMagnet(oldGrid[0][bx])) {
        grid[0][bx] = oldGrid[0][bx];
      }
      if (oldH > 1 && isEdMagnet(oldGrid[oldH - 1][bx])) {
        grid[height - 1][bx] = oldGrid[oldH - 1][bx];
      }
    }
    for (var by = 1; by < Math.min(oldH - 1, height - 1); by++) {
      if (oldW > 0 && isEdMagnet(oldGrid[by][0])) {
        grid[by][0] = oldGrid[by][0];
      }
      if (oldW > 1 && isEdMagnet(oldGrid[by][oldW - 1])) {
        grid[by][width - 1] = oldGrid[by][oldW - 1];
      }
    }

    var seenR = false;
    var seenG = false;
    var magnetCount = 0;
    for (var cy = 0; cy < height; cy++) {
      for (var cx = 0; cx < width; cx++) {
        if (grid[cy][cx] === 'R') {
          if (seenR) grid[cy][cx] = '.';
          seenR = true;
        } else if (grid[cy][cx] === 'G') {
          if (seenG) grid[cy][cx] = '.';
          seenG = true;
        } else if (isEdMagnet(grid[cy][cx])) {
          magnetCount++;
        }
      }
    }

    if (magnetCount === 0 && width >= 3 && height >= 3) {
      grid[1][width - 1] = 'S';
    }

    if (!seenR) {
      if (grid[1][1] !== 'G') grid[1][1] = 'R';
      else {
        var fr = findFirstFreeInterior(grid);
        grid[fr.y][fr.x] = 'R';
      }
    }
    if (!seenG) {
      if (grid[height - 2][width - 2] !== 'R') grid[height - 2][width - 2] = 'G';
      else {
        var fg = findFirstFreeInterior(grid);
        grid[fg.y][fg.x] = 'G';
      }
    }

    var nextCompasses = [];
    for (var ci = 0; ci < (draft.compasses || []).length; ci++) {
      var cp = draft.compasses[ci];
      if (cp.x > 0 && cp.x < width - 1 && cp.y > 0 && cp.y < height - 1 && grid[cp.y][cp.x] === 'K') {
        nextCompasses.push({ x: cp.x, y: cp.y, dir: cp.dir, target: cp.target });
      }
    }

    return {
      id: draft.id || null,
      name: draft.name || '',
      author: draft.author || '',
      rows: grid.map(function (r) { return r.join(''); }),
      compasses: nextCompasses,
      par: 0,
      verified: false
    };
  }

  function removeCompassAt(compasses, x, y) {
    return compasses.filter(function (c) {
      return c.x !== x || c.y !== y;
    });
  }

  function findCompassAt(compasses, x, y) {
    for (var i = 0; i < compasses.length; i++) {
      if (compasses[i].x === x && compasses[i].y === y) return compasses[i];
    }
    return null;
  }

  function applyToolToDraft(draft, x, y, tool, isDrag) {
    if (!draft || !draft.rows || !draft.rows.length) {
      return { changed: false, rotatedCompass: false, rotatedBumper: false, toggledAC: false, draft: draft };
    }
    var H = draft.rows.length;
    var W = draft.rows[0].length;
    if (x < 0 || x >= W || y < 0 || y >= H) {
      return { changed: false, rotatedCompass: false, rotatedBumper: false, toggledAC: false, draft: draft };
    }
    if (VALID_TILES.indexOf(tool) === -1) {
      return { changed: false, rotatedCompass: false, rotatedBumper: false, toggledAC: false, draft: draft };
    }

    var grid = draft.rows.map(function (r) { return r.split(''); });
    var compasses = (draft.compasses || []).map(function (c) {
      return { x: c.x, y: c.y, dir: c.dir, target: c.target };
    });

    var cur = grid[y][x];
    var changed = false;
    var rotatedCompass = false;
    var rotatedBumper = false;
    var toggledAC = false;

    if (tool === 'R') {
      if (cur !== 'R') {
        for (var ry = 0; ry < H; ry++) {
          for (var rx = 0; rx < W; rx++) {
            if (grid[ry][rx] === 'R') grid[ry][rx] = '.';
          }
        }
        compasses = removeCompassAt(compasses, x, y);
        grid[y][x] = 'R';
        changed = true;
      }
    } else if (tool === 'G') {
      if (cur !== 'G') {
        for (var gy = 0; gy < H; gy++) {
          for (var gx = 0; gx < W; gx++) {
            if (grid[gy][gx] === 'G') grid[gy][gx] = '.';
          }
        }
        compasses = removeCompassAt(compasses, x, y);
        grid[y][x] = 'G';
        changed = true;
      }
    } else if (tool === '1' || tool === '2') {
      if (cur === tool) {
        if (!isDrag) {
          grid[y][x] = '.';
          changed = true;
        }
      } else {
        var matches = [];
        for (var py = 0; py < H; py++) {
          for (var px = 0; px < W; px++) {
            if (grid[py][px] === tool) matches.push({ x: px, y: py });
          }
        }
        if (matches.length >= 2) {
          grid[matches[0].y][matches[0].x] = '.';
        }
        compasses = removeCompassAt(compasses, x, y);
        grid[y][x] = tool;
        changed = true;
      }
    } else if (tool === 'K') {
      if (cur === 'K') {
        if (!isDrag) {
          var cp = findCompassAt(compasses, x, y);
          if (!cp) {
            cp = { x: x, y: y, dir: 'W', target: 'N' };
            compasses.push(cp);
          }
          var idx = COMPASS_DIRS.indexOf(cp.target);
          cp.target = COMPASS_DIRS[(idx + 1) % COMPASS_DIRS.length];
          cp.dir = cp.target === 'W' ? 'E' : 'W';
          changed = true;
          rotatedCompass = true;
        }
      } else {
        grid[y][x] = 'K';
        compasses = removeCompassAt(compasses, x, y);
        compasses.push({ x: x, y: y, dir: 'W', target: 'N' });
        changed = true;
      }
    } else if (tool === '/') {
      if (cur === '/') {
        if (!isDrag) {
          grid[y][x] = '\\';
          changed = true;
          rotatedBumper = true;
        }
      } else if (cur === '\\') {
        if (!isDrag) {
          grid[y][x] = '.';
          changed = true;
        }
      } else {
        if (cur === 'K') {
          compasses = removeCompassAt(compasses, x, y);
        }
        grid[y][x] = '/';
        changed = true;
      }
    } else if (tool === 'A') {
      if (cur === 'A') {
        if (!isDrag) {
          grid[y][x] = 'Z';
          changed = true;
          toggledAC = true;
        }
      } else if (cur === 'Z') {
        if (!isDrag) {
          grid[y][x] = '.';
          changed = true;
        }
      } else {
        if (cur === 'K') {
          compasses = removeCompassAt(compasses, x, y);
        }
        grid[y][x] = 'A';
        changed = true;
      }
    } else {
      if (cur === tool) {
        if (!isDrag && tool !== '.') {
          grid[y][x] = '.';
          changed = true;
        }
      } else {
        if (cur === 'K') {
          compasses = removeCompassAt(compasses, x, y);
        }
        grid[y][x] = tool;
        changed = true;
      }
    }

    if (changed) {
      draft.rows = grid.map(function (r) { return r.join(''); });
      draft.compasses = compasses;
      draft.verified = false;
      draft.par = 0;
    }

    return {
      changed: changed,
      rotatedCompass: rotatedCompass,
      rotatedBumper: rotatedBumper,
      toggledAC: toggledAC,
      draft: draft
    };
  }

  function validateStructure(draft) {
    if (!draft || !Array.isArray(draft.rows) || draft.rows.length < MIN_H || draft.rows.length > MAX_H) {
      return { valid: false, errorKey: 'editorErrBadCode' };
    }
    var H = draft.rows.length;
    var W = draft.rows[0].length;
    if (W < MIN_W || W > MAX_W) {
      return { valid: false, errorKey: 'editorErrBadCode' };
    }

    var rCount = 0;
    var gCount = 0;
    var magnetCount = 0;
    var p1Count = 0;
    var p2Count = 0;

    for (var y = 0; y < H; y++) {
      var row = draft.rows[y];
      if (typeof row !== 'string' || row.length !== W) {
        return { valid: false, errorKey: 'editorErrBadCode' };
      }
      for (var x = 0; x < W; x++) {
        var ch = row.charAt(x);
        if (VALID_TILES.indexOf(ch) === -1) {
          return { valid: false, errorKey: 'editorErrBadCode' };
        }
        if (ch === 'R') rCount++;
        else if (ch === 'G') gCount++;
        else if (isEdMagnet(ch)) magnetCount++;
        else if (ch === '1') p1Count++;
        else if (ch === '2') p2Count++;
      }
    }

    if (rCount !== 1) return { valid: false, errorKey: 'editorErrNoBot' };
    if (gCount !== 1) return { valid: false, errorKey: 'editorErrNoGoal' };
    if (magnetCount < 1) return { valid: false, errorKey: 'editorErrNoMagnet' };
    if (p1Count !== 0 && p1Count !== 2) return { valid: false, errorKey: 'editorErrPortal1' };
    if (p2Count !== 0 && p2Count !== 2) return { valid: false, errorKey: 'editorErrPortal2' };

    return { valid: true };
  }

  function validateAndSolveLevel(draft, maxStates) {
    var struct = validateStructure(draft);
    if (!struct.valid) {
      return { valid: false, solvable: false, errorKey: struct.errorKey };
    }
    var parsed = engineSource.parseLevel(draft);
    var hint = engineSource.findBestNextMove(
      parsed.grid,
      parsed.startState,
      parsed.magnets,
      typeof maxStates === 'number' ? maxStates : 25000
    );
    if (hint.status === 'ok') {
      return {
        valid: true,
        solvable: true,
        par: hint.movesRemaining,
        firstHint: hint.magnet
      };
    }
    if (hint.status === 'already_won') {
      return { valid: false, solvable: false, errorKey: 'editorErrNoGoal' };
    }
    return { valid: true, solvable: false, errorKey: 'editorErrUnsolvable' };
  }

  function toBase64Url(str) {
    var b64;
    if (typeof Buffer !== 'undefined' && typeof btoa === 'undefined') {
      b64 = Buffer.from(str, 'utf8').toString('base64');
    } else if (typeof TextEncoder !== 'undefined' && typeof btoa === 'function') {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      b64 = btoa(bin);
    } else {
      b64 = btoa(unescape(encodeURIComponent(str)));
    }
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(code) {
    var b64 = String(code || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) b64 += '=';
    if (typeof Buffer !== 'undefined' && typeof atob === 'undefined') {
      return Buffer.from(b64, 'base64').toString('utf8');
    }
    var bin = atob(b64);
    if (typeof TextDecoder !== 'undefined') {
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return new TextDecoder('utf-8').decode(bytes);
    }
    return decodeURIComponent(escape(bin));
  }

  function encodeSharedLevel(level) {
    var H = level.rows.length;
    var W = H > 0 ? level.rows[0].length : 0;
    var payload = {
      v: 1,
      n: String(level.name || '').trim().slice(0, 36),
      a: String(level.author || '').trim().slice(0, 20),
      w: W,
      h: H,
      r: level.rows.join(''),
      c: (level.compasses || []).map(function (c) {
        return [c.x, c.y, c.dir, c.target];
      }),
      p: Number(level.par) || 0
    };
    return toBase64Url(JSON.stringify(payload));
  }

  function extractCodeFromInput(input) {
    var raw = String(input || '').trim();
    if (!raw) return '';
    var qIdx = raw.indexOf('lvl=');
    if (qIdx !== -1) {
      var after = raw.slice(qIdx + 4);
      var amp = after.indexOf('&');
      var hash = after.indexOf('#');
      var cut = after.length;
      if (amp !== -1 && amp < cut) cut = amp;
      if (hash !== -1 && hash < cut) cut = hash;
      raw = after.slice(0, cut);
      try {
        raw = decodeURIComponent(raw);
      } catch (e) {}
    }
    return raw.trim();
  }

  function decodeSharedLevel(input) {
    var code = extractCodeFromInput(input);
    if (!code) return { ok: false, errorKey: 'editorErrBadCode' };

    var obj;
    try {
      obj = JSON.parse(fromBase64Url(code));
    } catch (e) {
      return { ok: false, errorKey: 'editorErrBadCode' };
    }

    if (!obj || obj.v !== 1) return { ok: false, errorKey: 'editorErrBadCode' };
    var w = Number(obj.w);
    var h = Number(obj.h);
    if (
      !Number.isInteger(w) || !Number.isInteger(h) ||
      w < MIN_W || w > MAX_W || h < MIN_H || h > MAX_H ||
      typeof obj.r !== 'string' || obj.r.length !== w * h
    ) {
      return { ok: false, errorKey: 'editorErrBadCode' };
    }

    var rows = [];
    for (var y = 0; y < h; y++) {
      rows.push(obj.r.slice(y * w, (y + 1) * w));
    }

    var compasses = [];
    if (obj.c !== undefined) {
      if (!Array.isArray(obj.c)) return { ok: false, errorKey: 'editorErrBadCode' };
      for (var ci = 0; ci < obj.c.length; ci++) {
        var entry = obj.c[ci];
        if (!Array.isArray(entry) || entry.length !== 4) {
          return { ok: false, errorKey: 'editorErrBadCode' };
        }
        var cx = Number(entry[0]);
        var cy = Number(entry[1]);
        var dir = entry[2];
        var target = entry[3];
        if (
          !Number.isInteger(cx) || !Number.isInteger(cy) ||
          cx < 0 || cx >= w || cy < 0 || cy >= h ||
          rows[cy].charAt(cx) !== 'K' ||
          COMPASS_DIRS.indexOf(dir) === -1 ||
          COMPASS_DIRS.indexOf(target) === -1
        ) {
          return { ok: false, errorKey: 'editorErrBadCode' };
        }
        compasses.push({ x: cx, y: cy, dir: dir, target: target });
      }
    }

    var parVal = Number(obj.p) || 0;
    var candidate = {
      id: null,
      name: typeof obj.n === 'string' ? obj.n.trim().slice(0, 36) : '',
      author: typeof obj.a === 'string' ? obj.a.trim().slice(0, 20) : '',
      rows: rows,
      compasses: compasses,
      par: parVal > 0 ? Math.floor(parVal) : 0,
      verified: parVal > 0
    };

    var struct = validateStructure(candidate);
    if (!struct.valid) {
      return { ok: false, errorKey: 'editorErrBadCode' };
    }

    return { ok: true, level: candidate };
  }

  function buildShareUrl(level, baseUrl) {
    var base = baseUrl || 'https://gmgeor.github.io/magnet-bot/';
    var cleanBase = base.split('?')[0].split('#')[0];
    return cleanBase + '?lvl=' + encodeSharedLevel(level);
  }

  function loadCustomLevels(storage) {
    if (!storage || typeof storage.get !== 'function') return [];
    var list = storage.get(STORAGE_CUSTOM_LEVELS, []);
    if (!Array.isArray(list)) return [];
    var valid = [];
    for (var i = 0; i < list.length; i++) {
      var item = cloneLevel(list[i]);
      if (validateStructure(item).valid) {
        valid.push(item);
      }
    }
    return valid;
  }

  function saveCustomLevel(storage, level) {
    var list = loadCustomLevels(storage);
    var saved = cloneLevel(level);
    if (!saved.id) {
      saved.id = 'custom_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    }
    saved.updatedAt = Date.now();

    var replaced = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === saved.id) {
        list[i] = saved;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      list.unshift(saved);
      if (list.length > MAX_CUSTOM_LEVELS) {
        list = list.slice(0, MAX_CUSTOM_LEVELS);
      }
    }
    if (storage && typeof storage.set === 'function') {
      storage.set(STORAGE_CUSTOM_LEVELS, list);
    }
    return saved;
  }

  function deleteCustomLevel(storage, id) {
    var list = loadCustomLevels(storage).filter(function (item) {
      return item.id !== id;
    });
    if (storage && typeof storage.set === 'function') {
      storage.set(STORAGE_CUSTOM_LEVELS, list);
    }
    return list;
  }

  var api = {
    MIN_W: MIN_W,
    MAX_W: MAX_W,
    MIN_H: MIN_H,
    MAX_H: MAX_H,
    VALID_TILES: VALID_TILES,
    DRAG_TOOLS: DRAG_TOOLS,
    COMPASS_DIRS: COMPASS_DIRS,
    SIZE_PRESETS: SIZE_PRESETS,
    TOOLS: TOOLS,
    STORAGE_CUSTOM_LEVELS: STORAGE_CUSTOM_LEVELS,
    cloneLevel: cloneLevel,
    createBlankDraft: createBlankDraft,
    resizeDraft: resizeDraft,
    applyToolToDraft: applyToolToDraft,
    validateStructure: validateStructure,
    validateAndSolveLevel: validateAndSolveLevel,
    encodeSharedLevel: encodeSharedLevel,
    decodeSharedLevel: decodeSharedLevel,
    buildShareUrl: buildShareUrl,
    loadCustomLevels: loadCustomLevels,
    saveCustomLevel: saveCustomLevel,
    deleteCustomLevel: deleteCustomLevel
  };

  root.MagnetEditor = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
