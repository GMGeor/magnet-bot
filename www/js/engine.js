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
      bot: { x: state.bot.x, y: state.bot.y, pol: state.bot.pol },
      blocks: state.blocks.map(function (b) {
        return { kind: b.kind, x: b.x, y: b.y };
      }),
      compasses: state.compasses.map(function (c) {
        return { x: c.x, y: c.y, dir: c.dir, target: c.target };
      })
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
          magnets.push({ x: x, y: y, type: ch });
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
      startState: { bot: bot, blocks: blocks, compasses: compasses },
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

  function isStaticBlocked(grid, x, y, doorOpen) {
    var H = grid.length;
    var W = grid[0].length;
    if (x < 0 || x >= W || y < 0 || y >= H) return true;
    var ch = grid[y][x];
    if (ch === '#' || ch === '=' || ch === 'S' || ch === 'N' || ch === 'K') return true;
    if (ch === 'D' && !doorOpen) return true;
    return false;
  }

  function simulatePulse(grid, state, mx, my, options) {
    var recordSteps = !options || options.recordSteps !== false;
    var H = grid.length;
    var W = grid[0].length;
    var mType = grid[my] && grid[my][mx];

    if (mType !== 'S' && mType !== 'N') {
      return {
        bot: { x: state.bot.x, y: state.bot.y, pol: state.bot.pol },
        blocks: state.blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
        compasses: state.compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
        movedAny: false,
        botMoved: false,
        zapped: false,
        flipped: false,
        won: false,
        doorOpened: false,
        compassRotated: false,
        compassAligned: false,
        copperBraked: false,
        steps: []
      };
    }

    var bot = { x: state.bot.x, y: state.bot.y, pol: state.bot.pol };
    var blocks = state.blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; });
    var compasses = state.compasses.map(function (c) {
      return { x: c.x, y: c.y, dir: c.dir, target: c.target };
    });

    var startDoorOpen = isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses });
    var steps = [];
    var movedAny = false;
    var botMoved = false;
    var zapped = false;
    var compassRotated = false;
    var compassAligned = false;
    var copperBraked = false;

    // Collect objects along each cardinal ray (rays pass through '=' and 'K')
    var rayGroups = [];
    for (var dirIdx = 0; dirIdx < CARDINAL_DIRS.length; dirIdx++) {
      var dx = CARDINAL_DIRS[dirIdx][0];
      var dy = CARDINAL_DIRS[dirIdx][1];
      var rayObjs = [];

      for (var d = 1; ; d++) {
        var x = mx + dx * d;
        var y = my + dy * d;
        if (x < 0 || x >= W || y < 0 || y >= H) break;
        var ch = grid[y][x];
        if (ch === '#' || ch === 'S' || ch === 'N') break;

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

        if (bot.x === x && bot.y === y) {
          var botMat = MATERIALS[bot.pol === 'N' ? 'bot_N' : 'bot_S'];
          rayObjs.push({
            kind: 'bot',
            idx: -1,
            mat: botMat,
            dx: dx,
            dy: dy,
            dist: d,
            moveDir: botMat.reactionTo[mType],
            active: true
          });
        }

        for (var bi = 0; bi < blocks.length; bi++) {
          if (blocks[bi].x === x && blocks[bi].y === y) {
            var bMat = MATERIALS[blocks[bi].kind];
            rayObjs.push({
              kind: 'block',
              idx: bi,
              mat: bMat,
              dx: dx,
              dy: dy,
              dist: d,
              moveDir: bMat.reactionTo[mType],
              active: true
            });
          }
        }
      }

      if (rayObjs.length > 0) {
        rayGroups.push({ dx: dx, dy: dy, objs: rayObjs });
      }
    }

    function getPos(o) {
      return o.kind === 'bot' ? bot : blocks[o.idx];
    }

    var maxSteps = Math.max(W, H);
    for (var step = 0; step < maxSteps; step++) {
      var doorOpen = isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses });
      var steppedThisTick = false;

      for (var gi = 0; gi < rayGroups.length; gi++) {
        var group = rayGroups[gi];
        var rdx = group.dx;
        var rdy = group.dy;
        var objs = group.objs;

        objs.sort(function (a, b) { return a.dist - b.dist; });
        var activeObjs = objs.filter(function (o) { return o.active; });
        if (activeObjs.length === 0) continue;

        var want = new Map();
        for (var i = 0; i < activeObjs.length; i++) {
          var o = activeObjs[i];
          var p = getPos(o);
          want.set(o, {
            nx: p.x + rdx * o.moveDir,
            ny: p.y + rdy * o.moveDir
          });
        }

        var canMove = new Map();
        var targetClaim = new Map();

        for (var i = 0; i < activeObjs.length; i++) {
          var o = activeObjs[i];
          var w = want.get(o);
          if (isStaticBlocked(grid, w.nx, w.ny, doorOpen)) {
            canMove.set(o, false);
            o.active = false;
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
            for (var j = 0; j < objs.length; j++) {
              var other = objs[j];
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
                blocker.moveDir !== o.moveDir
              ) {
                canMove.set(o, false);
                o.active = false;
                changed = true;
              }
            }
          }
        }

        for (var i = 0; i < activeObjs.length; i++) {
          var o = activeObjs[i];
          if (canMove.get(o) === false) continue;
          var w = want.get(o);
          var pos = getPos(o);
          pos.x = w.nx;
          pos.y = w.ny;
          o.dist += o.moveDir;
          steppedThisTick = true;
          movedAny = true;

          if (o.kind === 'bot') {
            botMoved = true;
          }
          if (o.mat.sensitiveToZap && grid[w.ny][w.nx] === 'X') {
            zapped = true;
            o.active = false;
          }
          if (o.mat.brakesOnCopper && grid[w.ny][w.nx] === 'U') {
            o.active = false;
            copperBraked = true;
          }
        }
      }

      if (!steppedThisTick) break;

      if (recordSteps) {
        steps.push({
          bot: { x: bot.x, y: bot.y, pol: bot.pol },
          blocks: blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
          compasses: compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
          doorOpen: isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses })
        });
      }

      if (zapped) break;
    }

    if (recordSteps && compassRotated && steps.length === 0) {
      steps.push({
        bot: { x: bot.x, y: bot.y, pol: bot.pol },
        blocks: blocks.map(function (b) { return { kind: b.kind, x: b.x, y: b.y }; }),
        compasses: compasses.map(function (c) { return { x: c.x, y: c.y, dir: c.dir, target: c.target }; }),
        doorOpen: isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses })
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

    var endDoorOpen = isDoorOpen(grid, { bot: bot, blocks: blocks, compasses: compasses });
    var doorOpened = !startDoorOpen && endDoorOpen;
    var won = !zapped && grid[bot.y][bot.x] === 'G';

    return {
      bot: bot,
      blocks: blocks,
      compasses: compasses,
      movedAny: movedAny,
      botMoved: botMoved,
      zapped: zapped,
      flipped: flipped,
      won: won,
      doorOpened: doorOpened,
      compassRotated: compassRotated,
      compassAligned: compassAligned,
      copperBraked: copperBraked,
      steps: steps
    };
  }

  function getPreviewEffects(grid, state, mx, my) {
    var H = grid.length;
    var W = grid[0].length;
    var mType = grid[my] && grid[my][mx];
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
        if (ch === '#' || ch === 'S' || ch === 'N') break;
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
    return state.bot.x + ',' + state.bot.y + ',' + state.bot.pol + '|' + blockKeys + '|' + cpKeys;
  }

  function findBestNextMove(grid, state, magnets, maxStates) {
    var limit = typeof maxStates === 'number' ? maxStates : 4000;
    if (grid[state.bot.y][state.bot.x] === 'G') {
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
            magnet: { x: firstMagnet.x, y: firstMagnet.y, type: firstMagnet.type },
            movesRemaining: cur.depth + 1
          };
        }

        var nextState = { bot: res.bot, blocks: res.blocks, compasses: res.compasses };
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
