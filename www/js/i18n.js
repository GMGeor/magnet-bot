(function (root) {
  'use strict';

  var STRINGS = {
    bg: {
      appTitle: 'Магнит-Бот',
      levelSub: 'Ниво {id} / {total} — {name}',
      poleLabel: 'Полюс:',
      poleN: 'N (Червен)',
      poleS: 'S (Син)',
      moves: 'Ходове:',
      goalPar: 'Цел ★3 ≤ {par}',
      soundOn: 'Звук: Включен (M)',
      soundOff: 'Звук: Изключен (M)',
      notebookBtn: '📖 Бележник',
      skinsBtn: '🤖 Скинове',
      langToggleTitle: 'Смени език (BG / EN)',
      undo: '↩ Назад',
      undoTitle: 'Върни ход (Z)',
      restart: '↻ Отначало',
      restartTitle: 'Започни нивото отначало (R)',
      hint: '💡 Подсказка',
      hintTitle: 'Покажи следващия най-добър ход (H)',
      zapText: '⚡ Бзззт! Късо съединение! Опитай друг път.',
      zapTip: '⚡ Внимание! Маг-Бот попадна в електрическия капан!',
      zapUndo: '↩ Върни ход',
      zapRestart: '↻ Отначало',
      hintResult: '💡 Подсказка: Натисни {color} магнит! (остават ~{rem} хода)',
      hintColorS: 'синия (S)',
      hintColorN: 'червения (N)',
      hintStuck: '🤔 Оттук няма изход! Върни ход или започни отначало.',
      flippedToS: '⇄ Полюсът на Маг-Бот стана Син (S)!',
      flippedToN: '⇄ Полюсът на Маг-Бот стана Червен (N)!',
      copperBrakedTip: '🧲 Вихрови токове! Медната плочка (Cu) спря магнита точно на място.',
      compassAlignedTip: '🧭 Компасът щракна в зелената зона!',
      portalTip: '🌀 Телепорт! Премина през магнитния портал със същата инерция.',
      portalBlockedTip: '🛑 Порталът е запушен от друг обект — спря точно навреме!',
      touchHint: '👆 Докосни магнит за импулс · Задръж пръст за преглед на полето',
      desktopHint: '🖱️ Посочи магнит за преглед · Кликни за импулс',
      legendS: 'Син (привлича N / отблъсква S)',
      legendN: 'Червен (отблъсква N / привлича S)',
      legendFe: 'Желязо (винаги се привлича)',
      legendP: 'Смяна на полюса',
      legendGlass: 'Стъкло (пуска полето)',
      legendCopper: 'Мед (спира магнити)',
      legendCompass: 'Компас (следва S / бяга от N)',
      legendGraphite: 'Графит (винаги се отблъсква)',
      legendMagS: 'Постоянен S-куб',
      legendPortal: 'Портал (телепорт с инерция)',
      bossBadge: '🏆 БОС-НИВО',
      bossCounterTitle: 'Победени Бос-нива',
      bossWinTitle: '🏆 Бос-нивото е победено!',
      winPerfectTitle: 'Браво! Супер мислене!',
      winPerfectSub: 'Премина „{name}“ точно за {moves} хода (най-добър резултат)!',
      winGreatTitle: 'Страхотно!',
      winGreatSub: 'Стигна за {moves} хода. Опитай за {par} хода, за да вземеш 3 звезди!',
      winOkTitle: 'Успя!',
      winOkSub: 'Използва {moves} хода. Можеш ли да измислиш по-кратък път ({par} хода)?',
      winGameCompleteTitle: '🏆 Шампион на всички лаборатории!',
      winGameCompleteSub: 'Премина и Мега-Боса за {moves} хода! Общо звезди: {stars} / {maxStars} ⭐',
      skinUnlockedToast: '🎉 Отключен нов скин: {skin}!',
      replay: '↻ Повтори',
      nextLevel: 'Следващо ниво →',
      nextLab: 'Следваща лаборатория →',
      playFromStart: 'Играй от Ниво 1',
      notebookTitle: '📖 Бележникът на Професора',
      notebookIntro: 'Истинската наука зад всяка джаджа в лабораторията:',
      skinsTitle: '🤖 Скинове на Маг-Бот',
      skinsIntro: 'Събирай звезди и побеждавай Бос-нива, за да отключиш нови костюми:',
      skinSelected: '✓ Избран',
      skinSelect: 'Избери',
      skinLocked: '🔒 Нужни {req} ⭐ (имаш {cur})',
      skinLockedBoss: '🏆 Победи {req} Бос-нива (имаш {cur})',
      close: 'Затвори',
      ruleLabel: 'В играта:'
    },
    en: {
      appTitle: 'Magnet-Bot',
      levelSub: 'Level {id} / {total} — {name}',
      poleLabel: 'Pole:',
      poleN: 'N (Red)',
      poleS: 'S (Blue)',
      moves: 'Moves:',
      goalPar: 'Goal ★3 ≤ {par}',
      soundOn: 'Sound: On (M)',
      soundOff: 'Sound: Off (M)',
      notebookBtn: '📖 Lab Notes',
      skinsBtn: '🤖 Skins',
      langToggleTitle: 'Switch language (BG / EN)',
      undo: '↩ Undo',
      undoTitle: 'Undo move (Z)',
      restart: '↻ Restart',
      restartTitle: 'Restart level (R)',
      hint: '💡 Hint',
      hintTitle: 'Show best next move (H)',
      zapText: '⚡ Bzzzt! Short circuit! Try another path.',
      zapTip: '⚡ Zap! Magnet-Bot hit an electric hazard!',
      zapUndo: '↩ Undo Move',
      zapRestart: '↻ Restart',
      hintResult: '💡 Hint: Trigger the {color} magnet! (~{rem} moves left)',
      hintColorS: 'blue (S)',
      hintColorN: 'red (N)',
      hintStuck: '🤔 Dead end from here! Undo a move or restart.',
      flippedToS: '⇄ Magnet-Bot polarity flipped to Blue (S)!',
      flippedToN: '⇄ Magnet-Bot polarity flipped to Red (N)!',
      copperBrakedTip: '🧲 Eddy currents! The Copper pad (Cu) braked the magnet mid-air.',
      compassAlignedTip: '🧭 Compass snapped into the green target!',
      portalTip: '🌀 Warped! Slid through the magnetic portal keeping momentum.',
      portalBlockedTip: '🛑 Exit portal is occupied — stopped safely on top!',
      touchHint: '👆 Tap magnet to pulse · Hold finger to preview field',
      desktopHint: '🖱️ Hover magnet to preview · Click to pulse',
      legendS: 'Blue (pulls N / pushes S)',
      legendN: 'Red (pushes N / pulls S)',
      legendFe: 'Iron (always pulled)',
      legendP: 'Polarity Flip',
      legendGlass: 'Glass (passes field)',
      legendCopper: 'Copper (brakes magnets)',
      legendCompass: 'Compass (faces S / flees N)',
      legendGraphite: 'Graphite (always pushed)',
      legendMagS: 'Permanent S-Block',
      legendPortal: 'Portal (warp with momentum)',
      bossBadge: '🏆 BOSS LEVEL',
      bossCounterTitle: 'Boss Levels Cleared',
      bossWinTitle: '🏆 Boss Defeated!',
      winPerfectTitle: 'Awesome! Brilliant thinking!',
      winPerfectSub: 'Cleared "{name}" in {moves} moves (optimal score)!',
      winGreatTitle: 'Great job!',
      winGreatSub: 'Cleared in {moves} moves. Try {par} moves to earn 3 stars!',
      winOkTitle: 'Level Clear!',
      winOkSub: 'Took {moves} moves. Can you find a shorter path ({par} moves)?',
      winGameCompleteTitle: '🏆 Master of All Labs!',
      winGameCompleteSub: 'You defeated the Mega-Boss in {moves} moves! Total stars: {stars} / {maxStars} ⭐',
      skinUnlockedToast: '🎉 New skin unlocked: {skin}!',
      replay: '↻ Replay',
      nextLevel: 'Next Level →',
      nextLab: 'Next Lab →',
      playFromStart: 'Play from Level 1',
      notebookTitle: '📖 Professor\'s Lab Notes',
      notebookIntro: 'The real science behind every magnetic gadget in the lab:',
      skinsTitle: '🤖 Magnet-Bot Skins',
      skinsIntro: 'Collect stars and beat Boss levels to unlock new outfits:',
      skinSelected: '✓ Equipped',
      skinSelect: 'Equip',
      skinLocked: '🔒 Need {req} ⭐ (have {cur})',
      skinLockedBoss: '🏆 Beat {req} Boss level(s) (have {cur})',
      close: 'Close',
      ruleLabel: 'In game:'
    }
  };

  var NOTEBOOK_ENTRIES = [
    {
      id: 'poles',
      badge: 'N|S',
      color: '#3b82f6',
      title: { bg: 'Магнитни полюси (N и S)', en: 'Magnetic Poles (N & S)' },
      fact: {
        bg: 'Всеки магнит има два полюса. Противоположните полюси се привличат, а еднаквите се отблъскват!',
        en: 'Every magnet has two poles. Opposite poles attract, while identical poles push each other away!'
      },
      rule: {
        bg: 'Синият S привлича червения Маг-Бот (N), а червеният N го отблъсква.',
        en: 'Blue S pulls red Magnet-Bot (N), while red N pushes it away.'
      }
    },
    {
      id: 'iron',
      badge: 'Fe',
      color: '#64748b',
      title: { bg: 'Желязо (Fe) — Феромагнетик', en: 'Iron (Fe) — Ferromagnet' },
      fact: {
        bg: 'Желязото няма собствен полюс отвън, но вътрешните му атоми веднага се подреждат и се залепват за всеки магнит.',
        en: 'Iron has no fixed outside pole, yet its atoms align instantly so every magnet attracts it.'
      },
      rule: {
        bg: 'Железният куб (Fe) се ПРИВЛИЧА и от сини (S), и от червени (N) магнити. Не го удря ток!',
        en: 'Iron crates (Fe) are PULLED by both S and N magnets, and safely ignore electric traps!'
      }
    },
    {
      id: 'polarity',
      badge: '⇄',
      color: '#8b5cf6',
      title: { bg: 'Обръщане на полюса (⇄)', en: 'Polarity Flipper (⇄)' },
      fact: {
        bg: 'Електромагнитите могат да обръщат полюсите си, когато токът потече в обратната посока.',
        en: 'Electromagnets flip their North and South poles when electric current reverses.'
      },
      rule: {
        bg: 'Щом Маг-Бот спре върху плочката ⇄, се превключва между Червен (N) и Син (S).',
        en: 'Landing on ⇄ switches Magnet-Bot between Red (N) and Blue (S).'
      }
    },
    {
      id: 'glass',
      badge: '🧊',
      color: '#06b6d4',
      title: { bg: 'Стъклена стена', en: 'Glass Wall' },
      fact: {
        bg: 'Магнитното поле минава спокойно през немагнитни прегради като стъкло, хартия и пластмаса.',
        en: 'Magnetic fields pass freely through non-magnetic barriers like glass, paper, and plastic.'
      },
      rule: {
        bg: 'Стъклото спира движението на робота и кубовете, но пропуска магнитните лъчи нататък!',
        en: 'Glass blocks objects from sliding through, yet lets magnetic beams pass right across!'
      }
    },
    {
      id: 'copper',
      badge: 'Cu',
      color: '#d97706',
      title: { bg: 'Медна спирачка (Cu) — Закон на Ленц', en: 'Copper Brake (Cu) — Lenz\'s Law' },
      fact: {
        bg: 'Медта не се привлича от магнити! Но движещ се магнит създава в медта вихрови токове, които го спират плавно.',
        en: 'Copper is not magnetic, yet a moving magnet induces eddy currents inside copper that brake it!'
      },
      rule: {
        bg: 'Маг-Бот и S-кубът спират точно върху Cu. Желязото (Fe) и графитът (C) профучават без да спират!',
        en: 'Magnet-Bot and S-Blocks brake on Cu. Iron (Fe) and Graphite (C) zoom straight past!'
      }
    },
    {
      id: 'compass',
      badge: '🧭',
      color: '#10b981',
      title: { bg: 'Компас-ключалка', en: 'Compass Lock' },
      fact: {
        bg: 'Стрелката на компаса е лек северен (N) магнит — затова винаги се завърта към противоположен полюс.',
        en: 'A compass needle is a tiny North-seeking magnet, so it rotates to align with nearby magnetic poles.'
      },
      rule: {
        bg: 'Червеният връх на компаса сочи КЪМ син магнит (S) и БЯГА ОТ червен магнит (N). Насочи го в зелената зона!',
        en: 'The red tip points TOWARD blue (S) and AWAY from red (N). Point it at the green target!'
      }
    },
    {
      id: 'graphite',
      badge: 'C',
      color: '#6366f1',
      title: { bg: 'Графит (C) — Диамагнетик', en: 'Graphite (C) — Diamagnet' },
      fact: {
        bg: 'Някои материали като пиролитичния графит леко се отблъскват от ВСЕКИ магнит — затова могат да левитират!',
        en: 'Special diamagnetic materials like graphite are repelled by BOTH poles—strong enough to levitate!'
      },
      rule: {
        bg: 'Точно обратното на желязото: графитът (C) винаги се ОТБЛЪСКВА и от сини (S), и от червени (N) магнити!',
        en: 'Opposite of Iron: Graphite (C) is always PUSHED away by both S and N magnets!'
      }
    },
    {
      id: 'mag_S',
      badge: 'S',
      color: '#2563eb',
      title: { bg: 'Постоянен S-куб', en: 'Permanent S-Block' },
      fact: {
        bg: 'Постоянният магнит пази своя полюс и също реагира с вихрови токове върху медта.',
        en: 'A permanent magnet keeps its fixed pole and also experiences eddy-current braking on copper.'
      },
      rule: {
        bg: 'Има фиксиран син S полюс: отблъсква се от S, привлича се от N и спира върху мед (Cu)!',
        en: 'Fixed Blue S pole: pushed by S, pulled by N, and brakes on Copper (Cu)!'
      }
    },
    {
      id: 'portal',
      badge: '🌀',
      color: '#06b6d4',
      title: { bg: 'Магнитни портали (🌀)', en: 'Magnetic Portals (🌀)' },
      fact: {
        bg: 'Порталите в лабораторията са свързани по двойки (сини и лилави) и пренасят мигновено и робота, и кубовете!',
        en: 'Linked portal pairs (Cyan & Magenta) warp both Magnet-Bot and crates while keeping their direction!'
      },
      rule: {
        bg: 'Запазваш скоростта и посоката след излизане. Ако изходният портал е зает от куб, входът се запушва!',
        en: 'Momentum continues after exiting. If a crate sits on the exit portal, the portal gets plugged!'
      }
    }
  ];

  function t(lang, key, vars) {
    var dict = STRINGS[lang] || STRINGS.bg;
    var str = dict[key] !== undefined ? dict[key] : (STRINGS.bg[key] || key);
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          str = str.split('{' + k + '}').join(String(vars[k]));
        }
      }
    }
    return str;
  }

  var api = {
    STRINGS: STRINGS,
    NOTEBOOK_ENTRIES: NOTEBOOK_ENTRIES,
    t: t
  };

  root.MagnetI18n = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
