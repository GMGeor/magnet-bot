'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const i18n = require('../www/js/i18n.js');
const levelsMod = require('../www/js/levels.js');
const engine = require('../www/js/engine.js');

const EXPECTED_PARS = [
  2, 3, 4, 3, 4, 4, 4, 4, 5, 7,
  3, 4, 3, 4, 3, 4, 6,
  3, 4, 3, 4, 4, 4, 6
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
  for (const scriptName of ['js/i18n.js', 'js/platform.js', 'js/levels.js', 'js/engine.js', 'js/sound.js', 'js/game.js']) {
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
  assert.strictEqual(i18n.NOTEBOOK_ENTRIES.length, 8, 'Expected 8 notebook entries');
  for (const entry of i18n.NOTEBOOK_ENTRIES) {
    assert.ok(entry.title.bg && entry.title.en);
    assert.ok(entry.fact.bg && entry.fact.en);
    assert.ok(entry.rule.bg && entry.rule.en);
  }
  console.log('i18n & notebook key integrity: OK');
}

function testAll24Levels() {
  assert.strictEqual(levelsMod.LABS.length, 3, 'Expected 3 labs');
  assert.strictEqual(levelsMod.SKINS.length, 4, 'Expected 4 skins');
  assert.strictEqual(engine.LEVELS.length, 24, 'Expected exactly 24 levels');

  for (let i = 0; i < engine.LEVELS.length; i++) {
    const level = engine.LEVELS[i];
    assert.ok(level.name && level.name.bg && level.name.en, `Level ${level.id} missing bilingual name`);
    assert.ok(level.tip && level.tip.bg && level.tip.en, `Level ${level.id} missing bilingual tip`);

    const width = level.rows[0].length;
    let rCount = 0;
    let gCount = 0;
    let kCount = 0;

    for (let y = 0; y < level.rows.length; y++) {
      assert.strictEqual(level.rows[y].length, width, `Level ${level.id} row ${y} width mismatch`);
      for (const ch of level.rows[y]) {
        if (ch === 'R') rCount++;
        if (ch === 'G') gCount++;
        if (ch === 'K') kCount++;
      }
    }

    assert.strictEqual(rCount, 1, `Level ${level.id} must have 1 R`);
    assert.strictEqual(gCount, 1, `Level ${level.id} must have 1 G`);
    assert.strictEqual(kCount, (level.compasses || []).length, `Level ${level.id} compass count mismatch`);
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
      state = { bot: res.bot, blocks: res.blocks, compasses: res.compasses };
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

  // 5. Preview includes compassPreviews
  const prev18 = engine.getPreviewEffects(
    engine.parseLevel(engine.LEVELS[17]).grid,
    engine.parseLevel(engine.LEVELS[17]).startState,
    3,
    0
  );
  assert.strictEqual(prev18.compassPreviews.length, 1);
  assert.strictEqual(prev18.compassPreviews[0].willAlign, true);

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

testWebAssets();
testI18nIntegrity();
testAll24Levels();
testV2Physics();
testRenderResilience();
console.log('ALL 24 LEVELS AND V2 PHYSICS TESTS PASSED');
