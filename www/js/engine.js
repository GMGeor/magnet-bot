(function (root) {
  'use strict';

  var levelsSource = root.MagnetLevels;
  if (!levelsSource && typeof require !== 'undefined') {
    levelsSource = require('./levels.js');
  }

  var LEVELS = levelsSource ? levelsSource.LEVELS : [];
  var LABS = levelsSource ? levelsSource.LABS : [];
  var SKINS = levelsSource ? levelsSource.SKINS : [];

  // Data-driven material traits: pure magnetic & physical behavior
  var MATERIALS = {
    bot_N:    { reactionTo: { S: -1, N:  1 }, brakesOnCopper: true,  sensitiveToZap: true },
    bot_S:    { reactionTo: { S:  1, N: -1 }, brakesOnCopper: true,  sensitiveToZap: true },
    iron:     { reactionTo: { S: -1, N: -1 }, brakesOnCopper: false, sensitiveToZap: false },
    graphite: { reactionTo: { S:  1, N:  1 }, brakesOnCopper: false, sensitiveToZap: false },
    mag_S:    { reactionTo: { S:  1, N: -1 }, brakesOnCopper: true,  sensitiveToZap: false }
  };

  var CARDINAL_DIRS = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0]
  ];

  function vecToDir(dx, dy) {
    if (dx === 0 && dy === -1) return 'N';
    if (dx === 0 && dy === 1) return 'S';
    if (dx === -1 && dy === 0) return 'W';
    return 'E';
  }

  function cloneState(state) {
    return {
      bot: state.bot ? { x: state.bot.x, y: state.bot.y, pol: state.bot.pol } : null,
      blocks: (state.blocks || []).map(function (b) {
        return { kind: b.kind, x: b.x, y: b.y };
      }),
      compasses: (state.compasses || []).map(function (c) {
        return { x: c.x, y: c.y, dir: c.dir, target: c.target };
      }),
      acPoles: (state.acPoles || []).slice(),
      brokenIce: (state.brokenIce || []).slice(),
      collectedCrystals: (state.collectedCrystals || []).slice()
    };
  }

  function isMagnetChar(ch) {
    return ch === 'S' || ch === 'N' || ch === 'A' || ch === 'Z';
  }

  function isBumperChar(ch) {
    return ch === '/' || ch === '\\';
  }

  function findTileIndex(grid, tx, ty, matcher) {
    var idx = 0;
    for (var y = 0; y < grid.length; y++) {
      for (var x = 0; x < grid[y].length; x++) {
        if (matcher(grid[y][x])) {
          if (x === tx && y === ty) return idx;
          idx++;
        }
      }
    }
    return -1;
  }

  function getMagnetType(grid, state, mx, my) {
    var ch = grid[my] && grid[my][mx];
    if (ch === 'S' || ch === 'N') return ch;
    if (ch === 'A' || ch === 'Z') {
      var acIdx = findTileIndex(grid, mx, my, function (c) {
        return c === 'A' || c === 'Z';
      });
      if (state && state.acPoles && acIdx !== -1 && (state.acPoles[acIdx] === 'S' || state.acPoles[acIdx] === 'N')) {
        return state.acPoles[acIdx];
      }
      return ch === 'A' ? 'S' : 'N';
    }
    return null;
  }

  function isIceIntact(grid, state, x, y) {
    if (!grid[y] || grid[y][x] !== 'I') return false;
    var iceIdx = findTileIndex(grid, x, y, function (c) { return c === 'I'; });
    if (iceIdx === -1) return false;
    return !(state && state.brokenIce && state.brokenIce[iceIdx] === 1);
  }

  function allCrystalsCollected(state) {
    var arr = (state && state.collectedCrystals) || [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] !== 1) return false;
    }
    return true;
  }

  function countRemainingCrystals(state) {
    var arr = (state && state.collectedCrystals) || [];
    var left = 0;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] !== 1) left++;
    }
    return left;
  }

  function buildSpecialMaps(grid, state) {
    var H = grid.length;
    var W = grid[0].length;
    var acMap = [];
    var iceMap = [];
    var crystalMap = [];
    var acDefaults = [];
    var iceCount = 0;
    var crystalCount = 0;

    for (var y = 0; y < H; y++) {
      var aRow = [];
      var iRow = [];
      var cRow = [];
      for (var x = 0; x < W; x++) {
        var ch = grid[y][x];
        if (ch === 'A' || ch === 'Z') {
          aRow.push(acDefaults.length);
          acDefaults.push(ch === 'A' ? 'S' : 'N');
        } else {
          aRow.push(-1);
        }
        if (ch === 'I') {
          iRow.push(iceCount++);
        } else {
          iRow.push(-1);
        }
        if (ch === 'E') {
          cRow.push(crystalCount++);
        } else {
          cRow.push(-1);
        }
      }
      acMap.push(aRow);
      iceMap.push(iRow);
      crystalMap.push(cRow);
    }

    var acPoles = [];
    for (var ai = 0; ai < acDefaults.length; ai++) {
      var curPol = state && state.acPoles && state.acPoles[ai];
      acPoles.push(curPol === 'S' || curPol === 'N' ? curPol : acDefaults[ai]);
    }

    var brokenIce = [];
    for (var ii = 0; ii < iceCount; ii++) {
      brokenIce.push(state && state.brokenIce && state.brokenIce[ii] === 1 ? 1 : 0);
    }

    var collectedCrystals = [];
    for (var ci = 0; ci < crystalCount; ci++) {
      collectedCrystals.push(state && state.collectedCrystals && state.collectedCrystals[ci] === 1 ? 1 : 0);
    }

    return {
      acMap: acMap,
      iceMap: iceMap,
      crystalMap: crystalMap,
      acPoles: acPoles,
      brokenIce: brokenIce,
      collectedCrystals: collectedCrystals
    };
  }

  function parseLevel(level) {
    var H = level.rows.length;
    var W = level.rows[0].length;
    var grid = level.rows.map(function (row) {
      return row.split('');
    });
    var bot = null;
    var blocks = [];
    var magnets = [];
    var goal = null;
    var acPoles = [];
    var brokenIce = [];
    var collectedCrystals = [];

    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var ch = grid[y][x];
        if (ch === 'R') {
          bot = { x: x, y: y, pol: 'N' };
          grid[y][x] = '.';
        } else if (ch === 'F') {
          blocks.push({ kind: 'iron', x: x, y: y });
          grid[y][x] = '.';
        } else if (ch === 'C') {
          blocks.push({ kind: 'graphite', x: x, y: y });
          grid[y][x] = '.';
        } else if (ch === 'M') {
          blocks.push({ kind: 'mag_S', x: x, y: y });
          grid[y][x] = '.';
        } else if (ch === 'S' || ch === 'N') {
          magnets.push({ x: x, y: y, type: ch, isAC: false });
        } else if (ch === 'A' || ch === 'Z') {
          var initPol = ch === 'A' ? 'S' : 'N';
          magnets.push({ x: x, y: y, type: initPol, isAC: true });
          acPoles.push(initPol);
        } else if (ch === 'I') {
          brokenIce.push(0);
        } else if (ch === 'E') {
          collectedCrystals.push(0);
        } else if (ch === 'G') {
          goal = { x: x, y: y };
        }
      }
    }

    var compasses = (level.compasses || []).map(function (c) {
      return { x: c.x, y: c.y, dir: c.dir, target: c.target };
    });

    return {
      grid: grid,
      W: W,
      H: H,
      startState: {
        bot: bot,
        blocks: blocks,
        compasses: compasses,
        acPoles: acPoles,
        brokenIce: brokenIce,
        collectedCrystals: collectedCrystals
      },
      magnets: magnets,
      goal: goal
    };
  }

  function isDoorOpen(grid, state) {
    var H = grid.length;
    var W = grid[0].length;

    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        if (grid[y][x] === 'B') {
          var onBot = state.bot.x === x && state.bot.y === y;
          var onBlock = false;
          for (var i = 0; i < state.blocks.length; i++) {
            if (state.blocks[i].x === x && state.blocks[i].y === y) {
              onBlock = true;
              break;
            }
          }
          if (!onBot && !onBlock) return false;
        }
      }
    }

    for (var ci = 0; ci < state.compasses.length; ci++) {
      if (state.compasses[ci].dir !== state.compasses[ci].target) {
        return false;
      }
    }

    return true;
  }

  function isPortalChar(ch) {
    return ch === '1' || ch === '2';
  }

  function findLinkedPortal(grid, px, py) {
    var ch = grid[py] && grid[py][px];
    if (!isPortalChar(ch)) return null;
    for (var y = 0; y < grid.length; y++) {
      for (var x = 0; x < grid[y].length; x++) {
        if ((x !== px || y !== py) && grid[y][x] === ch) {
          return { x: x, y: y };
        }
      }
    }
    return null;
  }

  function isStaticBlocked(grid, x, y, doorOpen) {
    var H = grid.length;
    var W = grid[0].length;
    if (x < 0 || x >= W || y < 0 || y >= H) return true;
    var ch = grid[y][x];
    if (ch === '#' || ch === '=' || isMagnetChar(ch) || ch === 'K') return true;
    if (ch === 'D' && !doorOpen) return true;
    return false;
  }

  function simulatePulse(grid, state, mx, my, options) {
    var recordSteps = !options || options.recordSteps !== false;
    var H = grid.length;
    var W = grid[0].length;
    var maps = buildSpecialMaps(grid, state);
    var acPoles = maps.acPoles;
    var brokenIce = maps.brokenIce;
    var collectedCrystals = maps.collectedCrystals;
    var acIdx = maps.acMap[my] !== undefined && maps.acMap[my][mx] !== undefined ? maps.acMap[my][mx] : -1;
    var rawCh = grid[my] && grid[my][mx];
    var mType = (rawCh === 'S' || rawCh === 'N')
      ? rawCh
      : (acIdx !== -1 ? acPoles[acIdx] : null);

    if (mType !== 'S' && mType !== 'N') {
      return {
        bot: { x: state.bot.x, y: state.bot.y, pol: state.bot.pol },
        blocks: state.blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
        compasses: state.compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
        acPoles: acPoles,
        brokenIce: brokenIce,
        collectedCrystals: collectedCrystals,
        movedAny: false,
        botMoved: false,
        zapped: false,
        flipped: false,
        acFlipped: false,
        bumperHit: false,
        iceBroken: false,
        crystalCollected: false,
        allCrystalsNowCollected: false,
        won: false,
        doorOpened: false,
        compassRotated: false,
        compassAligned: false,
        copperBraked: false,
        portalUsed: false,
        portalBlocked: false,
        steps: []
      };
    }

    var bot = { x: state.bot.x, y: state.bot.y, pol: state.bot.pol };
    var blocks = state.blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; });
    var compasses = state.compasses.map(function (c) {
      return { x: c.x, y: c.y, dir: c.dir, target: c.target };
    });

    var startDoorOpen = isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses });
    var hadAllCrystalsStart = allCrystalsCollected({ collectedCrystals: collectedCrystals });
    var steps = [];
    var movedAny = false;
    var botMoved = false;
    var zapped = false;
    var bumperHit = false;
    var iceBroken = false;
    var crystalCollected = false;
    var compassRotated = false;
    var compassAligned = false;
    var copperBraked = false;
    var portalUsed = false;
    var portalBlocked = false;

    var entities = [{
      kind: 'bot',
      idx: -1,
      mat: MATERIALS[bot.pol === 'N' ? 'bot_N' : 'bot_S'],
      active: false,
      vx: 0,
      vy: 0,
      rayDist: 0,
      usedPortals: {},
      visitedBumps: {}
    }];
    for (var bi0 = 0; bi0 < blocks.length; bi0++) {
      entities.push({
        kind: 'block',
        idx: bi0,
        mat: MATERIALS[blocks[bi0].kind],
        active: false,
        vx: 0,
        vy: 0,
        rayDist: 0,
        usedPortals: {},
        visitedBumps: {}
      });
    }

    function getPos(o) {
      return o.kind === 'bot' ? bot : blocks[o.idx];
    }

    // Collect objects along each cardinal ray (rays pass through '=', 'K', '1', '2', '/', '\', 'I', 'E')
    for (var dirIdx = 0; dirIdx < CARDINAL_DIRS.length; dirIdx++) {
      var dx = CARDINAL_DIRS[dirIdx][0];
      var dy = CARDINAL_DIRS[dirIdx][1];

      for (var d = 1; ; d++) {
        var x = mx + dx * d;
        var y = my + dy * d;
        if (x < 0 || x >= W || y < 0 || y >= H) break;
        var ch = grid[y][x];
        if (ch === '#' || isMagnetChar(ch)) break;

        if (ch === 'K') {
          for (var cpi = 0; cpi < compasses.length; cpi++) {
            var cp = compasses[cpi];
            if (cp.x === x && cp.y === y) {
              var newDir = mType === 'S' ? vecToDir(-dx, -dy) : vecToDir(dx, dy);
              if (cp.dir !== newDir) {
                cp.dir = newDir;
                movedAny = true;
                compassRotated = true;
                if (cp.dir === cp.target) {
                  compassAligned = true;
                }
              }
              break;
            }
          }
        }

        for (var ei0 = 0; ei0 < entities.length; ei0++) {
          var ent = entities[ei0];
          var ep0 = getPos(ent);
          if (ep0.x === x && ep0.y === y) {
            var mDir = ent.mat.reactionTo[mType];
            ent.active = true;
            ent.vx = dx * mDir;
            ent.vy = dy * mDir;
            ent.rayDist = d;
          }
        }
      }
    }

    var maxSteps = Math.max(40, W * H + 8);
    for (var step = 0; step < maxSteps; step++) {
      var doorOpen = isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses });
      var activeObjs = entities.filter(function (e) { return e.active; });
      if (activeObjs.length === 0) break;

      activeObjs.sort(function (a, b) { return a.rayDist - b.rayDist; });

      var want = new Map();
      var canMove = new Map();
      var targetClaim = new Map();
      var iceEvents = [];

      for (var i = 0; i < activeObjs.length; i++) {
        var o = activeObjs[i];
        var p = getPos(o);
        want.set(o, {
          nx: p.x + o.vx,
          ny: p.y + o.vy
        });
      }

      for (var i = 0; i < activeObjs.length; i++) {
        var o = activeObjs[i];
        var w = want.get(o);
        if (isStaticBlocked(grid, w.nx, w.ny, doorOpen)) {
          canMove.set(o, false);
          o.active = false;
        } else {
          var iceIdx = maps.iceMap[w.ny][w.nx];
          if (iceIdx !== -1 && brokenIce[iceIdx] === 0) {
            canMove.set(o, false);
            o.active = false;
            brokenIce[iceIdx] = 1;
            iceBroken = true;
            movedAny = true;
            iceEvents.push({ x: w.nx, y: w.ny });
          }
        }
      }

      for (var i = 0; i < activeObjs.length; i++) {
        var o = activeObjs[i];
        if (canMove.get(o) === false) continue;
        var w = want.get(o);
        var key = w.nx + ',' + w.ny;
        if (!targetClaim.has(key)) {
          targetClaim.set(key, o);
        } else {
          canMove.set(o, false);
          o.active = false;
        }
      }

      var changed = true;
      while (changed) {
        changed = false;
        for (var i = 0; i < activeObjs.length; i++) {
          var o = activeObjs[i];
          if (canMove.get(o) === false) continue;
          var w = want.get(o);

          var blocker = null;
          for (var j = 0; j < entities.length; j++) {
            var other = entities[j];
            if (other === o) continue;
            var op = getPos(other);
            if (op.x === w.nx && op.y === w.ny) {
              blocker = other;
              break;
            }
          }

          if (blocker) {
            if (
              canMove.get(blocker) === false ||
              !blocker.active ||
              blocker.vx !== o.vx ||
              blocker.vy !== o.vy
            ) {
              canMove.set(o, false);
              o.active = false;
              changed = true;
            }
          }
        }
      }

      var steppedThisTick = false;
      var arrivedPortal = [];
      var bounceEvents = [];
      var crystalEvents = [];

      for (var i = 0; i < activeObjs.length; i++) {
        var o = activeObjs[i];
        if (canMove.get(o) === false) continue;
        var w = want.get(o);
        var pos = getPos(o);
        pos.x = w.nx;
        pos.y = w.ny;
        steppedThisTick = true;
        movedAny = true;

        if (o.kind === 'bot') {
          botMoved = true;
        }
        if (o.mat.sensitiveToZap && grid[w.ny][w.nx] === 'X') {
          zapped = true;
          o.active = false;
        }
        if (o.kind === 'bot' && !zapped && grid[w.ny][w.nx] === 'E') {
          var cIdx = maps.crystalMap[w.ny][w.nx];
          if (cIdx !== -1 && collectedCrystals[cIdx] === 0) {
            collectedCrystals[cIdx] = 1;
            crystalCollected = true;
            crystalEvents.push({ x: w.nx, y: w.ny });
          }
        }
        if (o.mat.brakesOnCopper && grid[w.ny][w.nx] === 'U') {
          o.active = false;
          copperBraked = true;
        }
        var landedCh = grid[w.ny][w.nx];
        if (o.active && isBumperChar(landedCh)) {
          var nvx = landedCh === '/' ? -o.vy : o.vy;
          var nvy = landedCh === '/' ? -o.vx : o.vx;
          var bumpKey = w.nx + ',' + w.ny + ',' + nvx + ',' + nvy;
          bumperHit = true;
          bounceEvents.push({
            x: w.nx,
            y: w.ny,
            ch: landedCh,
            kind: o.kind,
            idx: o.idx
          });
          if (o.visitedBumps[bumpKey]) {
            o.active = false;
          } else {
            o.visitedBumps[bumpKey] = true;
            o.vx = nvx;
            o.vy = nvy;
          }
        }
        if (isPortalChar(landedCh) && !o.usedPortals[landedCh]) {
          arrivedPortal.push(o);
        }
      }

      if (recordSteps && (steppedThisTick || iceEvents.length > 0)) {
        steps.push({
          bot: { x: bot.x, y: bot.y, pol: bot.pol },
          blocks: blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
          compasses: compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
          acPoles: acPoles.slice(),
          brokenIce: brokenIce.slice(),
          collectedCrystals: collectedCrystals.slice(),
          doorOpen: isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses }),
          isWarp: false,
          warpEvents: [],
          bounceEvents: bounceEvents,
          iceEvents: iceEvents,
          crystalEvents: crystalEvents
        });
      }

      if (!steppedThisTick) break;

      var warpEvents = [];
      for (var api = 0; api < arrivedPortal.length; api++) {
        var po = arrivedPortal[api];
        var pp = getPos(po);
        var pch = grid[pp.y][pp.x];
        var dest = findLinkedPortal(grid, pp.x, pp.y);
        if (!dest) continue;

        var occupied = false;
        for (var ei = 0; ei < entities.length; ei++) {
          if (entities[ei] === po) continue;
          var ep = getPos(entities[ei]);
          if (ep.x === dest.x && ep.y === dest.y) {
            occupied = true;
            break;
          }
        }

        if (occupied) {
          po.active = false;
          portalBlocked = true;
        } else {
          var fromX = pp.x;
          var fromY = pp.y;
          pp.x = dest.x;
          pp.y = dest.y;
          po.usedPortals[pch] = true;
          portalUsed = true;
          warpEvents.push({
            kind: po.kind,
            idx: po.idx,
            fromX: fromX,
            fromY: fromY,
            toX: dest.x,
            toY: dest.y,
            portalId: pch
          });
        }
      }

      if (recordSteps && warpEvents.length > 0) {
        steps.push({
          bot: { x: bot.x, y: bot.y, pol: bot.pol },
          blocks: blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
          compasses: compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
          acPoles: acPoles.slice(),
          brokenIce: brokenIce.slice(),
          collectedCrystals: collectedCrystals.slice(),
          doorOpen: isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses }),
          isWarp: true,
          warpEvents: warpEvents,
          bounceEvents: [],
          iceEvents: [],
          crystalEvents: []
        });
      }

      if (zapped) break;
    }

    if (recordSteps && compassRotated && steps.length === 0) {
      steps.push({
        bot: { x: bot.x, y: bot.y, pol: bot.pol },
        blocks: blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
        compasses: compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
        acPoles: acPoles.slice(),
        brokenIce: brokenIce.slice(),
        collectedCrystals: collectedCrystals.slice(),
        doorOpen: isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses }),
        isWarp: false,
        warpEvents: [],
        bounceEvents: [],
        iceEvents: [],
        crystalEvents: []
      });
    }

    var flipped = false;
    if (!zapped && botMoved && grid[bot.y][bot.x] === 'P') {
      bot.pol = bot.pol === 'N' ? 'S' : 'N';
      flipped = true;
      if (recordSteps && steps.length > 0) {
        steps[steps.length - 1].bot.pol = bot.pol;
      }
    }

    var acFlipped = false;
    if (movedAny && !zapped && acIdx !== -1) {
      acPoles[acIdx] = acPoles[acIdx] === 'S' ? 'N' : 'S';
      acFlipped = true;
      if (recordSteps && steps.length > 0) {
        steps[steps.length - 1].acPoles = acPoles.slice();
      }
    }

    var endDoorOpen = isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses });
    var doorOpened = !startDoorOpen && endDoorOpen;
    var hasAllCrystalsEnd = allCrystalsCollected({ collectedCrystals: collectedCrystals });
    var allCrystalsNowCollected = !hadAllCrystalsStart && hasAllCrystalsEnd;
    var won = !zapped && grid[bot.y][bot.x] === 'G' && hasAllCrystalsEnd;

    return {
      bot: bot,
      blocks: blocks,
      compasses: compasses,
      acPoles: acPoles,
      brokenIce: brokenIce,
      collectedCrystals: collectedCrystals,
      movedAny: movedAny,
      botMoved: botMoved,
      zapped: zapped,
      flipped: flipped,
      acFlipped: acFlipped,
      bumperHit: bumperHit,
      iceBroken: iceBroken,
      crystalCollected: crystalCollected,
      allCrystalsNowCollected: allCrystalsNowCollected,
      won: won,
      doorOpened: doorOpened,
      compassRotated: compassRotated,
      compassAligned: compassAligned,
      copperBraked: copperBraked,
      portalUsed: portalUsed,
      portalBlocked: portalBlocked,
      steps: steps
    };
  }

  function getPreviewEffects(grid, state, mx, my) {
    var H = grid.length;
    var W = grid[0].length;
    var mType = getMagnetType(grid, state, mx, my);
    if (mType !== 'S' && mType !== 'N') {
      return { rays: [], affected: [], compassPreviews: [] };
    }

    var rays = [];
    var affected = [];
    var compassPreviews = [];

    for (var dirIdx = 0; dirIdx < CARDINAL_DIRS.length; dirIdx++) {
      var dx = CARDINAL_DIRS[dirIdx][0];
      var dy = CARDINAL_DIRS[dirIdx][1];
      var cells = [];

      for (var d = 1; ; d++) {
        var x = mx + dx * d;
        var y = my + dy * d;
        if (x < 0 || x >= W || y < 0 || y >= H) break;
        var ch = grid[y][x];
        if (ch === '#' || isMagnetChar(ch)) break;
        cells.push({ x: x, y: y });

        if (ch === 'K') {
          for (var cpi = 0; cpi < state.compasses.length; cpi++) {
            var cp = state.compasses[cpi];
            if (cp.x === x && cp.y === y) {
              var toDir = mType === 'S' ? vecToDir(-dx, -dy) : vecToDir(dx, dy);
              compassPreviews.push({
                x: x,
                y: y,
                fromDir: cp.dir,
                toDir: toDir,
                target: cp.target,
                willAlign: toDir === cp.target
              });
              break;
            }
          }
        }

        if (state.bot.x === x && state.bot.y === y) {
          var botMat = MATERIALS[state.bot.pol === 'N' ? 'bot_N' : 'bot_S'];
          var bDir = botMat.reactionTo[mType];
          affected.push({
            kind: 'bot',
            idx: -1,
            x: x,
            y: y,
            moveDx: dx * bDir,
            moveDy: dy * bDir,
            action: bDir === 1 ? 'push' : 'pull'
          });
        }

        for (var bi = 0; bi < state.blocks.length; bi++) {
          if (state.blocks[bi].x === x && state.blocks[bi].y === y) {
            var blMat = MATERIALS[state.blocks[bi].kind];
            var blDir = blMat.reactionTo[mType];
            affected.push({
              kind: 'block',
              blockKind: state.blocks[bi].kind,
              idx: bi,
              x: x,
              y: y,
              moveDx: dx * blDir,
              moveDy: dy * blDir,
              action: blDir === 1 ? 'push' : 'pull'
            });
          }
        }
      }

      if (cells.length > 0) {
        rays.push({ dx: dx, dy: dy, cells: cells });
      }
    }

    return { rays: rays, affected: affected, compassPreviews: compassPreviews };
  }

  function encodeState(state) {
    var blockKeys = state.blocks
      .map(function (b) { return b.kind + ':' + b.x + ',' + b.y; })
      .sort()
      .join(';');
    var cpKeys = state.compasses
      .map(function (c) { return c.dir; })
      .join('');
    var acKey = state.acPoles ? state.acPoles.join('') : '';
    var iceKey = state.brokenIce ? state.brokenIce.join('') : '';
    var cryKey = state.collectedCrystals ? state.collectedCrystals.join('') : '';
    return state.bot.x + ',' + state.bot.y + ',' + state.bot.pol + '|' + blockKeys + '|' + cpKeys + '|' + acKey + '|' + iceKey + '|' + cryKey;
  }

  function findBestNextMove(grid, state, magnets, maxStates) {
    var limit = typeof maxStates === 'number' ? maxStates : 4000;
    if (grid[state.bot.y][state.bot.x] === 'G' && allCrystalsCollected(state)) {
      return { status: 'already_won', movesRemaining: 0 };
    }

    var startKey = encodeState(state);
    var seen = new Set([startKey]);
    var queue = [{ state: cloneState(state), firstMagnet: null, depth: 0 }];
    var head = 0;

    while (head < queue.length && seen.size < limit) {
      var cur = queue[head++];
      for (var i = 0; i < magnets.length; i++) {
        var m = magnets[i];
        var res = simulatePulse(grid, cur.state, m.x, m.y, { recordSteps: false });
        if (!res.movedAny || res.zapped) continue;

        var firstMagnet = cur.firstMagnet || m;
        if (res.won) {
          return {
            status: 'ok',
            magnet: {
              x: firstMagnet.x,
              y: firstMagnet.y,
              type: getMagnetType(grid, state, firstMagnet.x, firstMagnet.y)
            },
            movesRemaining: cur.depth + 1
          };
        }

        var nextState = {
          bot: res.bot,
          blocks: res.blocks,
          compasses: res.compasses,
          acPoles: res.acPoles,
          brokenIce: res.brokenIce,
          collectedCrystals: res.collectedCrystals
        };
        var key = encodeState(nextState);
        if (!seen.has(key)) {
          seen.add(key);
          queue.push({
            state: nextState,
            firstMagnet: firstMagnet,
            depth: cur.depth + 1
          });
        }
      }
    }

    return { status: 'stuck' };
  }

  var api = {
    MATERIALS: MATERIALS,
    LABS: LABS,
    SKINS: SKINS,
    LEVELS: LEVELS,
    parseLevel: parseLevel,
    isPortalChar: isPortalChar,
    isMagnetChar: isMagnetChar,
    isBumperChar: isBumperChar,
    getMagnetType: getMagnetType,
    isIceIntact: isIceIntact,
    allCrystalsCollected: allCrystalsCollected,
    countRemainingCrystals: countRemainingCrystals,
    findLinkedPortal: findLinkedPortal,
    isDoorOpen: isDoorOpen,
    simulatePulse: simulatePulse,
    getPreviewEffects: getPreviewEffects,
    findBestNextMove: findBestNextMove,
    cloneState: cloneState
  };

  root.MagnetEngine = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
