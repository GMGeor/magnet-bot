'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const i18n = require('../www/js/i18n.js');
const levelsMod = require('../www/js/levels.js');
const engine = require('../www/js/engine.js');
const editor = require('../www/js/editor.js');

const EXPECTED_PARS = [
  2, 3, 4, 3, 4, 4, 4, 4, 5, 7,
  3, 4, 3, 4, 3, 4, 5, 6, 6, 8,
  3, 4, 3, 4, 4, 4, 6, 6, 8, 9,
  3, 4, 4, 5, 5, 5, 6, 6, 7, 8,
  3, 4, 4, 4, 5, 5, 6, 7, 7, 8,
  3, 4, 4, 5, 5, 6, 7, 8, 8, 10
];

function testWebAssets() {
  const wwwDir = path.join(__dirname, '..', 'www');
  const manifest = JSON.parse(fs.readFileSync(path.join(wwwDir, 'manifest.json'), 'utf8'));
  assert.strictEqual(manifest.display, 'standalone', 'Manifest must use standalone display');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'Manifest must define icons');
  const iconSrcs = manifest.icons.map(i => i.src);
  assert.ok(iconSrcs.includes('icon-192.png'), 'Manifest must define icon-192.png');
  assert.ok(iconSrcs.includes('icon-512.png'), 'Manifest must define icon-512.png');

  for (const pwaFile of ['sw.js', 'icon-192.png', 'icon-512.png', '.nojekyll']) {
    assert.ok(fs.existsSync(path.join(wwwDir, pwaFile)), `Missing PWA file www/${pwaFile}`);
  }

  const html = fs.readFileSync(path.join(wwwDir, 'index.html'), 'utf8');
  assert.ok(html.includes('apple-touch-icon'), 'index.html missing apple-touch-icon');
  assert.ok(html.includes('sw.js'), 'index.html missing sw.js registration');
  for (const scriptName of ['js/i18n.js', 'js/platform.js', 'js/levels.js', 'js/engine.js', 'js/sound.js', 'js/editor.js', 'js/game.js']) {
    assert.ok(html.includes(scriptName), `index.html missing ${scriptName}`);
    assert.ok(fs.existsSync(path.join(wwwDir, scriptName)), `Missing file www/${scriptName}`);
  }
  console.log('Web assets & manifest checks: OK');
}

function testI18nIntegrity() {
  const bgKeys = Object.keys(i18n.STRINGS.bg);
  const enKeys = Object.keys(i18n.STRINGS.en);
  for (const k of bgKeys) {
    assert.ok(i18n.STRINGS.en[k] !== undefined, `Missing EN key: ${k}`);
  }
  for (const k of enKeys) {
    assert.ok(i18n.STRINGS.bg[k] !== undefined, `Missing BG key: ${k}`);
  }
  assert.strictEqual(i18n.NOTEBOOK_ENTRIES.length, 13, 'Expected 13 notebook entries');
  for (const entry of i18n.NOTEBOOK_ENTRIES) {
    assert.ok(entry.title.bg && entry.title.en);
    assert.ok(entry.fact.bg && entry.fact.en);
    assert.ok(entry.rule.bg && entry.rule.en);
  }
  console.log('i18n & notebook key integrity: OK');
}

function testAllLevels() {
  assert.strictEqual(levelsMod.LABS.length, 6, 'Expected 6 labs');
  assert.strictEqual(levelsMod.SKINS.length, 12, 'Expected 12 skins');
  assert.strictEqual(engine.LEVELS.length, 60, 'Expected exactly 60 levels');

  for (let labId = 1; labId <= 6; labId++) {
    const count = engine.LEVELS.filter(l => l.labId === labId).length;
    assert.strictEqual(count, 10, `Expected 10 levels in Lab ${labId}, got ${count}`);
  }

  const bossIds = engine.LEVELS.filter(l => l.isBoss).map(l => l.id);
  assert.deepStrictEqual(bossIds, [10, 20, 30, 40, 50, 60], 'Expected 6 Boss levels at lab finales');

  for (let i = 0; i < engine.LEVELS.length; i++) {
    const level = engine.LEVELS[i];
    assert.ok(level.name && level.name.bg && level.name.en, `Level ${level.id} missing bilingual name`);
    assert.ok(level.tip && level.tip.bg && level.tip.en, `Level ${level.id} missing bilingual tip`);

    const width = level.rows[0].length;
    let rCount = 0;
    let gCount = 0;
    let kCount = 0;
    let p1Count = 0;
    let p2Count = 0;

    for (let y = 0; y < level.rows.length; y++) {
      assert.strictEqual(level.rows[y].length, width, `Level ${level.id} row ${y} width mismatch`);
      for (const ch of level.rows[y]) {
        if (ch === 'R') rCount++;
        if (ch === 'G') gCount++;
        if (ch === 'K') kCount++;
        if (ch === '1') p1Count++;
        if (ch === '2') p2Count++;
      }
    }

    assert.strictEqual(rCount, 1, `Level ${level.id} must have 1 R`);
    assert.strictEqual(gCount, 1, `Level ${level.id} must have 1 G`);
    assert.strictEqual(kCount, (level.compasses || []).length, `Level ${level.id} compass count mismatch`);
    assert.ok(p1Count === 0 || p1Count === 2, `Level ${level.id} portal 1 count must be 0 or 2`);
    assert.ok(p2Count === 0 || p2Count === 2, `Level ${level.id} portal 2 count must be 0 or 2`);
    assert.strictEqual(level.par, EXPECTED_PARS[i], `Level ${level.id} par mismatch`);

    const parsed = engine.parseLevel(level);
    let state = engine.cloneState(parsed.startState);
    const hint = engine.findBestNextMove(parsed.grid, state, parsed.magnets, 30000);
    assert.strictEqual(hint.status, 'ok', `Level ${level.id} must be solvable`);
    assert.strictEqual(
      hint.movesRemaining,
      level.par,
      `Level ${level.id} optimal length should be ${level.par}, got ${hint.movesRemaining}`
    );

    let stepsTaken = 0;
    while (stepsTaken < level.par) {
      const nextHint = engine.findBestNextMove(parsed.grid, state, parsed.magnets, 30000);
      assert.strictEqual(nextHint.status, 'ok', `Level ${level.id} step ${stepsTaken} hint missing`);
      const res = engine.simulatePulse(parsed.grid, state, nextHint.magnet.x, nextHint.magnet.y);
      assert.strictEqual(res.movedAny, true, 'Hint move must cause movement/rotation');
      assert.strictEqual(res.zapped, false, 'Hint move must not zap');
      state = {
        bot: res.bot,
        blocks: res.blocks,
        compasses: res.compasses,
        acPoles: res.acPoles,
        brokenIce: res.brokenIce,
        collectedCrystals: res.collectedCrystals
      };
      stepsTaken++;
      if (stepsTaken === level.par) {
        assert.strictEqual(res.won, true, `Level ${level.id} must win on move ${level.par}`);
      }
    }
    console.log(`Level ${level.id} (${level.name.bg}): OK (optimal ${level.par} moves)`);
  }
}

function testV2Physics() {
  // 1. Glass '=' blocks movement yet passes magnetic rays (Level 11)
  const l11 = engine.parseLevel(engine.LEVELS[10]);
  const r11 = engine.simulatePulse(l11.grid, l11.startState, 6, 1);
  assert.deepStrictEqual(r11.bot, { x: 3, y: 1, pol: 'N' }, 'Bot stops in front of Glass =');

  // 2. Copper 'U' eddy brake stops Bot & mag_S, does NOT stop iron or graphite, and allows leaving U
  const copperGrid = [
    '#######',
    '#R.U..S',
    '#F.U..S',
    '#M.U..N',
    '#.CU..S',
    '#######'
  ].map(r => r.split(''));

  const copperBot = engine.simulatePulse(
    copperGrid,
    { bot: { x: 1, y: 1, pol: 'N' }, blocks: [], compasses: [] },
    6,
    1
  );
  assert.strictEqual(copperBot.copperBraked, true, 'Bot should trigger copperBraked');
  assert.deepStrictEqual(copperBot.bot, { x: 3, y: 1, pol: 'N' }, 'Bot must brake on U(3,1)');

  const leaveCopperBot = engine.simulatePulse(
    copperGrid,
    { bot: copperBot.bot, blocks: [], compasses: [] },
    6,
    1
  );
  assert.deepStrictEqual(leaveCopperBot.bot, { x: 5, y: 1, pol: 'N' }, 'Bot on U can slide off U');

  const copperIron = engine.simulatePulse(
    copperGrid,
    { bot: { x: 1, y: 5, pol: 'N' }, blocks: [{ kind: 'iron', x: 1, y: 2 }], compasses: [] },
    6,
    2
  );
  assert.strictEqual(copperIron.copperBraked, false, 'Iron should NOT brake on copper');
  assert.deepStrictEqual(copperIron.blocks[0], { kind: 'iron', x: 5, y: 2 });

  const copperMagS = engine.simulatePulse(
    copperGrid,
    { bot: { x: 1, y: 5, pol: 'N' }, blocks: [{ kind: 'mag_S', x: 1, y: 3 }], compasses: [] },
    6,
    3
  );
  assert.strictEqual(copperMagS.copperBraked, true, 'Permanent S-Block brakes on copper');
  assert.deepStrictEqual(copperMagS.blocks[0], { kind: 'mag_S', x: 3, y: 3 });

  // 3. Compass rotation: S attracts needle, N repels needle, compass-only move sets movedAny=true, unlocks D
  const compGrid = [
    '###S###',
    '#..K.N#',
    '#R..DG#',
    '#######'
  ].map(r => r.split(''));
  const compStart = {
    bot: { x: 1, y: 2, pol: 'N' },
    blocks: [],
    compasses: [{ x: 3, y: 1, dir: 'S', target: 'N' }]
  };
  assert.strictEqual(engine.isDoorOpen(compGrid, compStart), false);
  const compRepel = engine.simulatePulse(compGrid, compStart, 5, 1);
  assert.strictEqual(compRepel.movedAny, true, 'Compass rotation alone counts as movedAny');
  assert.strictEqual(compRepel.compassRotated, true);
  assert.strictEqual(compRepel.compasses[0].dir, 'W');
  assert.strictEqual(compRepel.steps.length, 1, 'Compass-only move emits 1 animation frame');
  const compAttract = engine.simulatePulse(
    compGrid,
    { bot: compRepel.bot, blocks: [], compasses: compRepel.compasses },
    3,
    0
  );
  assert.strictEqual(compAttract.compassAligned, true);
  assert.strictEqual(compAttract.doorOpened, true);
  assert.strictEqual(compAttract.compasses[0].dir, 'N');
  assert.strictEqual(engine.isDoorOpen(compGrid, compAttract), true);

  // 4. Graphite 'C' is repelled by BOTH S and N!
  const graphGrid = [
    '#######',
    '#S.C.N#',
    '#R....#',
    '#######'
  ].map(r => r.split(''));
  const gFromS = engine.simulatePulse(
    graphGrid,
    { bot: { x: 1, y: 2, pol: 'N' }, blocks: [{ kind: 'graphite', x: 3, y: 1 }], compasses: [] },
    1,
    1
  );
  assert.deepStrictEqual(gFromS.blocks[0], { kind: 'graphite', x: 4, y: 1 }, 'S pushes graphite right');
  const gFromN = engine.simulatePulse(
    graphGrid,
    { bot: { x: 1, y: 2, pol: 'N' }, blocks: gFromS.blocks, compasses: [] },
    5,
    1
  );
  assert.deepStrictEqual(gFromN.blocks[0], { kind: 'graphite', x: 2, y: 1 }, 'N pushes graphite left');

  // 5. Preview includes compassPreviews (Level 21 at index 20)
  const prev21 = engine.getPreviewEffects(
    engine.parseLevel(engine.LEVELS[20]).grid,
    engine.parseLevel(engine.LEVELS[20]).startState,
    3,
    0
  );
  assert.strictEqual(prev21.compassPreviews.length, 1);
  assert.strictEqual(prev21.compassPreviews[0].willAlign, true);

  console.log('v2 physics unit tests: OK');
}

function testRenderResilience() {
  const wwwDir = path.join(__dirname, '..', 'www');
  const gameJs = fs.readFileSync(path.join(wwwDir, 'js', 'game.js'), 'utf8');
  const soundJs = fs.readFileSync(path.join(wwwDir, 'js', 'sound.js'), 'utf8');

  assert.ok(
    gameJs.includes('var elapsed = Math.max(0, ts - activeAnim.startTime);'),
    'game.js must clamp animation elapsed time to >= 0'
  );
  assert.ok(
    gameJs.includes('var seg = Math.max(0, Math.min(activeAnim.segCount - 1, Math.floor(progress)));'),
    'game.js must clamp animation segment index to >= 0'
  );
  assert.ok(
    /finally\s*\{\s*requestAnimationFrame\(renderFrame\);\s*\}/.test(gameJs),
    'game.js must schedule requestAnimationFrame(renderFrame) inside finally'
  );
  assert.ok(
    gameJs.includes('scaleX') && gameJs.includes('scaleY'),
    'game.js pxToTile must scale pointer coordinates'
  );
  assert.ok(
    /function tone\([^)]*\)\s*\{[\s\S]*?try\s*\{/.test(soundJs),
    'sound.js must wrap Web Audio tone playback in try/catch'
  );
  console.log('Render & sound resilience checks: OK');
}

function testPortalPhysics() {
  // 1. Portal momentum preservation + arrival and warp animation steps (Level 31)
  const l31 = engine.parseLevel(engine.LEVELS[30]);
  const r31 = engine.simulatePulse(l31.grid, l31.startState, 3, 1, { recordSteps: true });
  assert.strictEqual(r31.portalUsed, true, 'Level 31 move 1 must trigger portalUsed');
  assert.strictEqual(r31.portalBlocked, false);
  assert.deepStrictEqual(r31.bot, { x: 6, y: 1, pol: 'N' }, 'Bot warps across wall and keeps momentum right to (6,1)');
  assert.ok(r31.steps.some(s => s.isWarp && s.warpEvents.length === 1 && s.warpEvents[0].portalId === '1'), 'Warp step must record warpEvents');

  // 2. Dual-portal chaining (1 -> 2) and single-use-per-pulse anti-loop guard (Level 34)
  const l34 = engine.parseLevel(engine.LEVELS[33]);
  const r34 = engine.simulatePulse(l34.grid, l34.startState, 4, 1, { recordSteps: true });
  assert.strictEqual(r34.portalUsed, true);
  assert.deepStrictEqual(r34.bot, { x: 4, y: 4, pol: 'N' }, 'Bot chains 1 -> 2 and continues right to (4,4) without looping back');
  const warpSteps34 = r34.steps.filter(s => s.isWarp);
  assert.strictEqual(warpSteps34.length, 2, 'Chained portal move must emit 2 warp steps (portal 1 then portal 2)');

  // 3. Portal blocking when exit portal is occupied
  const blockGrid = [
    '#######',
    '#R.1.S#',
    '###.###',
    '#..1..#',
    '#######'
  ].map(r => r.split(''));
  const blockRes = engine.simulatePulse(
    blockGrid,
    { bot: { x: 1, y: 1, pol: 'N' }, blocks: [{ kind: 'iron', x: 3, y: 3 }], compasses: [] },
    5,
    1
  );
  assert.strictEqual(blockRes.portalBlocked, true, 'Occupied exit portal must trigger portalBlocked');
  assert.strictEqual(blockRes.portalUsed, false);
  assert.deepStrictEqual(blockRes.bot, { x: 3, y: 1, pol: 'N' }, 'Bot must stop safely on entry portal when exit is plugged');

  // 4. Level 40 Mega-Boss requires portals (unsolvable when portals removed)
  const l40NoPortal = JSON.parse(JSON.stringify(engine.LEVELS[39]));
  l40NoPortal.rows = l40NoPortal.rows.map(r => r.replace(/[12]/g, '.'));
  const parsedNoP = engine.parseLevel(l40NoPortal);
  const stuckRes = engine.findBestNextMove(parsedNoP.grid, parsedNoP.startState, parsedNoP.magnets, 10000);
  assert.strictEqual(stuckRes.status, 'stuck', 'Mega-Boss must be unsolvable without portals');

  console.log('Portal physics & Boss unit tests: OK');
}

function testLab5And6Physics() {
  // 1. Diagonal bumpers '/' and '\' reflect momentum 90 degrees and record bounceEvents
  const bumpGrid = [
    '#######',
    '#.....#',
    '#R./..S',
    '#.....#',
    '#..\\\\.#',
    '#######'
  ].map(r => r.split(''));
  const bUp = engine.simulatePulse(
    bumpGrid,
    { bot: { x: 1, y: 2, pol: 'N' }, blocks: [], compasses: [] },
    6,
    2,
    { recordSteps: true }
  );
  assert.strictEqual(bUp.bumperHit, true);
  assert.deepStrictEqual(bUp.bot, { x: 3, y: 1, pol: 'N' }, '/ bumper reflects RIGHT into UP');
  assert.ok(bUp.steps.some(s => s.bounceEvents && s.bounceEvents.length === 1), 'Must emit bounceEvents');

  // Closed 4-bumper loop terminates safely via visitedBumps guard
  const loopGrid = [
    '#######',
    '#./R\\S#',
    '#.....#',
    '#.\\./.#',
    '#######'
  ].map(r => r.split(''));
  const loopRes = engine.simulatePulse(
    loopGrid,
    { bot: { x: 3, y: 1, pol: 'N' }, blocks: [], compasses: [] },
    5,
    1,
    { recordSteps: false }
  );
  assert.strictEqual(loopRes.bumperHit, true);

  // 2. AC Electromagnet (A starts S, Z starts N) flips ONLY on movedAny && !zapped
  const acGrid = [
    '#######',
    '#R...A#',
    '#R....X',
    '###.###'
  ];
  const acParsed = engine.parseLevel({
    rows: ['#######', '#R...A#', '#...Z.#', '#######']
  });
  assert.strictEqual(engine.getMagnetType(acParsed.grid, acParsed.startState, 5, 1), 'S');
  assert.strictEqual(engine.getMagnetType(acParsed.grid, acParsed.startState, 4, 2), 'N');
  const acMove1 = engine.simulatePulse(acParsed.grid, acParsed.startState, 5, 1, { recordSteps: false });
  assert.strictEqual(acMove1.movedAny, true);
  assert.strictEqual(acMove1.acFlipped, true, 'Successful pulse must flip AC magnet polarity');
  assert.deepStrictEqual(acMove1.bot, { x: 4, y: 1, pol: 'N' });
  assert.strictEqual(engine.getMagnetType(acParsed.grid, acMove1, 5, 1), 'N', 'A(5,1) flipped S -> N');
  const acNoOp = engine.simulatePulse(acParsed.grid, acParsed.startState, 4, 2, { recordSteps: false });
  assert.strictEqual(acNoOp.movedAny, false);
  assert.strictEqual(acNoOp.acFlipped, false, 'Zero-move pulse must NOT flip AC magnet');

  // 3. Cryo-Ice 'I' blocks first hit, shatters, and passes magnetic rays
  const iceParsed = engine.parseLevel(engine.LEVELS[50]); // Level 51
  const iceHit = engine.simulatePulse(iceParsed.grid, iceParsed.startState, 5, 1, { recordSteps: true });
  assert.strictEqual(iceHit.iceBroken, true, 'Level 51 move 1 must smash Cryo-Ice');
  assert.deepStrictEqual(iceHit.brokenIce, [1]);
  assert.deepStrictEqual(iceHit.bot, { x: 2, y: 1, pol: 'N' }, 'Bot stops in front of smashed ice');
  assert.ok(iceHit.steps.some(s => s.iceEvents && s.iceEvents.length === 1), 'Must emit iceEvents');
  const icePass = engine.simulatePulse(iceParsed.grid, iceHit, 5, 1, { recordSteps: false });
  assert.strictEqual(icePass.iceBroken, false);
  assert.deepStrictEqual(icePass.bot, { x: 4, y: 1, pol: 'N' }, 'Bot slides past shattered Cryo-Ice');

  // 4. Energy Crystals 'E' gate Goal 'G' until all are collected
  const cryParsed = engine.parseLevel({
    rows: ['#######', '#R.G.S#', '#..E..#', '#######']
  });
  const reachEarly = engine.simulatePulse(cryParsed.grid, cryParsed.startState, 5, 1, { recordSteps: false });
  assert.deepStrictEqual(reachEarly.bot, { x: 4, y: 1, pol: 'N' });
  const crySimple = engine.parseLevel({
    rows: ['#######', '#RGS..#', '#E....#', '#######']
  });
  const stepGoalLocked = engine.simulatePulse(crySimple.grid, {
    bot: { x: 1, y: 1, pol: 'N' },
    blocks: [],
    compasses: [],
    acPoles: [],
    brokenIce: [],
    collectedCrystals: [0]
  }, 3, 1, { recordSteps: false });
  assert.strictEqual(stepGoalLocked.bot.x, 2);
  assert.strictEqual(stepGoalLocked.won, false, 'Goal G stays locked while crystal remains uncollected');

  const cryCollect = engine.parseLevel(engine.LEVELS[52]); // Level 53
  assert.strictEqual(engine.countRemainingCrystals(cryCollect.startState), 2);

  // 5. Level 60 Ultra-Boss requires diagonal bumpers (unsolvable without '/' and '\')
  const l60NoBump = JSON.parse(JSON.stringify(engine.LEVELS[59]));
  l60NoBump.rows = l60NoBump.rows.map(r => r.replace(/[/\\]/g, '.'));
  const parsedNoB = engine.parseLevel(l60NoBump);
  const stuck60 = engine.findBestNextMove(parsedNoB.grid, parsedNoB.startState, parsedNoB.magnets, 15000);
  assert.strictEqual(stuck60.status, 'stuck', 'Level 60 Ultra-Boss must be unsolvable without bumpers');

  console.log('Lab 5 & Lab 6 mechanics (Bumpers, AC Magnets, Cryo-Ice, Crystals) unit tests: OK');
}

function testEditorAndShare() {
  assert.strictEqual(editor.TOOLS.length, 22, 'Expected 22 editor tools');

  // 1. Blank draft & resize presets (7x5, 8x6, 9x6, 10x7)
  let draft = editor.createBlankDraft(8, 6, 'Тест на Марин');
  assert.strictEqual(draft.rows.length, 6);
  assert.strictEqual(draft.rows[0].length, 8);
  const blankCheck = editor.validateAndSolveLevel(draft, 5000);
  assert.strictEqual(blankCheck.valid, true);
  assert.strictEqual(blankCheck.solvable, true);
  assert.strictEqual(blankCheck.par, 2, 'Blank draft starts solvable in 2 moves');

  for (const preset of editor.SIZE_PRESETS) {
    const resized = editor.resizeDraft(draft, preset.w, preset.h);
    assert.strictEqual(resized.rows.length, preset.h);
    assert.strictEqual(resized.rows[0].length, preset.w);
    assert.strictEqual(editor.validateStructure(resized).valid, true);
  }

  // 2. Tool placement rules: single R/G, paired portals 1/2, compass target cycling
  editor.applyToolToDraft(draft, 2, 2, 'R', false);
  assert.strictEqual(draft.rows.join('').split('R').length - 1, 1, 'Only 1 R allowed');
  editor.applyToolToDraft(draft, 4, 3, 'G', false);
  assert.strictEqual(draft.rows.join('').split('G').length - 1, 1, 'Only 1 G allowed');

  editor.applyToolToDraft(draft, 2, 1, '1', false);
  editor.applyToolToDraft(draft, 5, 1, '1', false);
  editor.applyToolToDraft(draft, 5, 3, '1', false);
  assert.strictEqual(draft.rows.join('').split('1').length - 1, 2, 'Portal 1 keeps at most 2 ends');
  assert.strictEqual(draft.rows[1].charAt(2), '.', 'Oldest portal 1 end replaced when placing a 3rd');

  editor.applyToolToDraft(draft, 3, 2, 'K', false);
  assert.strictEqual(draft.compasses.length, 1);
  assert.strictEqual(draft.compasses[0].target, 'N');
  const rotRes = editor.applyToolToDraft(draft, 3, 2, 'K', false);
  assert.strictEqual(rotRes.rotatedCompass, true);
  assert.strictEqual(draft.compasses[0].target, 'E');

  // Cycling '/' -> '\' -> '.' and 'A' -> 'Z' -> '.' plus 'I' and 'E'
  editor.applyToolToDraft(draft, 2, 3, '/', false);
  assert.strictEqual(draft.rows[3].charAt(2), '/');
  const bRot = editor.applyToolToDraft(draft, 2, 3, '/', false);
  assert.strictEqual(bRot.rotatedBumper, true);
  assert.strictEqual(draft.rows[3].charAt(2), '\\');
  editor.applyToolToDraft(draft, 2, 3, '/', false);
  assert.strictEqual(draft.rows[3].charAt(2), '.');

  editor.applyToolToDraft(draft, 7, 2, 'A', false);
  assert.strictEqual(draft.rows[2].charAt(7), 'A');
  const acTog = editor.applyToolToDraft(draft, 7, 2, 'A', false);
  assert.strictEqual(acTog.toggledAC, true);
  assert.strictEqual(draft.rows[2].charAt(7), 'Z');
  editor.applyToolToDraft(draft, 7, 2, 'A', false);
  assert.strictEqual(draft.rows[2].charAt(7), '.');

  editor.applyToolToDraft(draft, 3, 3, 'I', false);
  assert.strictEqual(draft.rows[3].charAt(3), 'I');
  editor.applyToolToDraft(draft, 4, 2, 'E', false);
  assert.strictEqual(draft.rows[2].charAt(4), 'E');

  // 3. Validation checks for missing R, missing G, missing magnet, unpaired portal, unsolvable
  const noBot = editor.cloneLevel(draft);
  noBot.rows = noBot.rows.map(r => r.replace('R', '.'));
  assert.strictEqual(editor.validateAndSolveLevel(noBot, 2000).errorKey, 'editorErrNoBot');

  const noGoal = editor.cloneLevel(draft);
  noGoal.rows = noGoal.rows.map(r => r.replace('G', '.'));
  assert.strictEqual(editor.validateAndSolveLevel(noGoal, 2000).errorKey, 'editorErrNoGoal');

  const noMagnet = editor.cloneLevel(draft);
  noMagnet.rows = noMagnet.rows.map(r => r.replace(/[SNAZ]/g, '.'));
  assert.strictEqual(editor.validateAndSolveLevel(noMagnet, 2000).errorKey, 'editorErrNoMagnet');

  const unpairedPortal = editor.cloneLevel(draft);
  unpairedPortal.rows[3] = unpairedPortal.rows[3].slice(0, 5) + '.' + unpairedPortal.rows[3].slice(6);
  assert.strictEqual(editor.validateAndSolveLevel(unpairedPortal, 2000).errorKey, 'editorErrPortal1');

  const unsolvable = {
    name: 'Blocked',
    author: 'Марин',
    rows: [
      '#######',
      '#R.#.G#',
      '#..#..#',
      '#..#.S#',
      '#######'
    ],
    compasses: []
  };
  const unsolvRes = editor.validateAndSolveLevel(unsolvable, 5000);
  assert.strictEqual(unsolvRes.valid, true);
  assert.strictEqual(unsolvRes.solvable, false);
  assert.strictEqual(unsolvRes.errorKey, 'editorErrUnsolvable');

  // 4. Custom portal level solver + Cyrillic URL share round-trip + bad code rejection
  const customPortal = {
    name: 'Порталът на Марин',
    author: 'Марин',
    rows: [
      '###S####',
      '#R1S#1.#',
      '#...#..#',
      '#..K#G.N',
      '######S#'
    ],
    compasses: [{ x: 3, y: 3, dir: 'W', target: 'W' }],
    par: 0
  };
  const solvedCustom = editor.validateAndSolveLevel(customPortal, 10000);
  assert.strictEqual(solvedCustom.solvable, true, 'Custom portal level must solve');
  customPortal.par = solvedCustom.par;

  const shareUrl = editor.buildShareUrl(customPortal, 'https://gmgeor.github.io/magnet-bot/');
  assert.ok(shareUrl.startsWith('https://gmgeor.github.io/magnet-bot/?lvl='), 'Share URL format');
  const decoded = editor.decodeSharedLevel(shareUrl);
  assert.strictEqual(decoded.ok, true, 'Share URL must decode cleanly');
  assert.strictEqual(decoded.level.name, 'Порталът на Марин');
  assert.strictEqual(decoded.level.author, 'Марин');
  assert.deepStrictEqual(decoded.level.rows, customPortal.rows);
  assert.deepStrictEqual(decoded.level.compasses, customPortal.compasses);
  assert.strictEqual(decoded.level.par, customPortal.par);

  assert.strictEqual(editor.decodeSharedLevel('not-a-valid-code!!!').ok, false);
  assert.strictEqual(editor.decodeSharedLevel('https://example.com/?lvl=abc').ok, false);

  // 4b. Custom Lab 5-6 level with '/', '\', 'A', 'I', 'E' + share URL round-trip
  const customLab6 = {
    name: 'Леден Пинбол',
    author: 'Марин',
    rows: [
      '########',
      '#E.R.I.A',
      '#../../#',
      '#\\.G...#',
      '######S#'
    ],
    compasses: [],
    par: 0
  };
  const solvedLab6 = editor.validateAndSolveLevel(customLab6, 15000);
  assert.strictEqual(solvedLab6.solvable, true, 'Custom Lab 5-6 level must solve');
  customLab6.par = solvedLab6.par;
  const shareUrl6 = editor.buildShareUrl(customLab6, 'https://gmgeor.github.io/magnet-bot/');
  const decoded6 = editor.decodeSharedLevel(shareUrl6);
  assert.strictEqual(decoded6.ok, true);
  assert.deepStrictEqual(decoded6.level.rows, customLab6.rows);

  // 5. Mock storage save/update/delete round-trip
  const mem = {};
  const mockStorage = {
    get: (k, fb) => (Object.prototype.hasOwnProperty.call(mem, k) ? JSON.parse(mem[k]) : fb),
    set: (k, v) => { mem[k] = JSON.stringify(v); }
  };
  const saved1 = editor.saveCustomLevel(mockStorage, customPortal);
  assert.ok(saved1.id, 'Saved level gets generated ID');
  assert.strictEqual(editor.loadCustomLevels(mockStorage).length, 1);
  saved1.name = 'Обновено име';
  editor.saveCustomLevel(mockStorage, saved1);
  assert.strictEqual(editor.loadCustomLevels(mockStorage).length, 1, 'Updating existing level keeps count 1');
  assert.strictEqual(editor.loadCustomLevels(mockStorage)[0].name, 'Обновено име');
  editor.deleteCustomLevel(mockStorage, saved1.id);
  assert.strictEqual(editor.loadCustomLevels(mockStorage).length, 0);

  console.log('Level Editor, Solver & Share Link unit tests: OK');
}

function testSkinsCatalog() {
  const expectedIds = [
    'classic', 'santa', 'gift', 'cat', 'astro', 'spider',
    'knight', 'pixel', 'ninja', 'brick', 'golden', 'dragon'
  ];
  assert.strictEqual(levelsMod.SKINS.length, expectedIds.length, 'Expected 12 skins in catalog');
  const actualIds = levelsMod.SKINS.map(s => s.id);
  assert.deepStrictEqual(actualIds, expectedIds, 'Skin IDs must match expected catalog order');

  for (const skin of levelsMod.SKINS) {
    assert.ok(skin.icon && typeof skin.icon === 'string', `Skin ${skin.id} missing icon`);
    assert.ok(skin.name && skin.name.bg && skin.name.en, `Skin ${skin.id} missing bilingual name`);
    assert.ok(skin.desc && skin.desc.bg && skin.desc.en, `Skin ${skin.id} missing bilingual desc`);
  }

  for (const hId of ['santa', 'gift']) {
    const hSkin = levelsMod.SKINS.find(s => s.id === hId);
    assert.strictEqual(hSkin.holiday, true, `Skin ${hId} must be marked holiday: true`);
    assert.strictEqual(hSkin.reqStars, 0, `Holiday skin ${hId} must be unlocked at 0 stars`);
  }

  assert.ok(i18n.STRINGS.bg.skinHolidayBadge && i18n.STRINGS.en.skinHolidayBadge, 'Missing skinHolidayBadge translations');

  const wwwDir = path.join(__dirname, '..', 'www');
  const gameJs = fs.readFileSync(path.join(wwwDir, 'js', 'game.js'), 'utf8');
  assert.ok(gameJs.includes('var SKIN_TRAILS ='), 'game.js must define SKIN_TRAILS');
  assert.ok(gameJs.includes('function drawBotOnCtx('), 'game.js must define drawBotOnCtx');
  assert.ok(gameJs.includes('function spawnSkinTrail('), 'game.js must define spawnSkinTrail');
  for (const id of expectedIds) {
    assert.ok(gameJs.includes(`${id}:`), `SKIN_TRAILS missing ${id}`);
  }
  for (const newId of ['santa', 'gift', 'cat', 'spider', 'pixel', 'brick']) {
    assert.ok(gameJs.includes(`sid === '${newId}'`), `drawBotOnCtx missing custom art branch for ${newId}`);
  }

  console.log('Skins catalog, previews & trails checks: OK');
}

testWebAssets();
testI18nIntegrity();
testAllLevels();
testSkinsCatalog();
testV2Physics();
testPortalPhysics();
testLab5And6Physics();
testEditorAndShare();
testRenderResilience();
console.log('ALL 60 LEVELS, PORTAL, LAB 5-6 PHYSICS, EDITOR AND RESILIENCE TESTS PASSED');
