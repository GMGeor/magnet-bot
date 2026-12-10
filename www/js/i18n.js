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
      bumperTip: '⟋ Рикошет! Диагоналният отбивач зави посоката на 90°!',
      acFlippedTip: '⚡ AC магнитът обърна полюса си след импулса!',
      iceBrokenTip: '❄️ Тряс! Крио-ледът се натроши и вече е проходим!',
      crystalCollectedTip: '💎 Енергиен кристал взет!',
      allCrystalsTip: '✨ Всички кристали са събрани — финалният портал (⭐) се отключи!',
      crystalsLeftTip: '🔒 Порталът е заключен — събери още {n} кристал(а) 💎!',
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
      legendBumper: 'Отбивач (завива на 90°)',
      legendAC: 'AC Магнит (сменя S ⇄ N)',
      legendIce: 'Крио-лед (чупи се при удар)',
      legendCrystal: 'Кристал (отключва целта)',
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
      winGameCompleteSub: 'Премина всички 6 лаборатории и Ултра-Боса за {moves} хода! Общо звезди: {stars} / {maxStars} ⭐',
      skinUnlockedToast: '🎉 Отключен нов скин: {skin}!',
      replay: '↻ Повтори',
      nextLevel: 'Следващо ниво →',
      nextLab: 'Следваща лаборатория →',
      playFromStart: 'Играй от Ниво 1',
      notebookTitle: '📖 Бележникът на Професора',
      notebookIntro: 'Истинската наука зад всяка джаджа в лабораторията:',
      skinsTitle: '🤖 Скинове на Маг-Бот',
      skinsIntro: 'Събирай звезди и побеждавай Бос-нива за нови костюми с уникални следи (плюс 2 безплатни Коледни подаръка!):',
      skinHolidayBadge: '🎄 Коледен подарък',
      skinSelected: '✓ Избран',
      skinSelect: 'Избери',
      skinLocked: '🔒 Нужни {req} ⭐ (имаш {cur})',
      skinLockedBoss: '🏆 Победи {req} Бос-нива (имаш {cur})',
      close: 'Затвори',
      ruleLabel: 'В играта:',
      editorBtn: '🛠️ Редактор',
      backToGame: '🏠 Към кампанията',
      backToEditor: '✏️ В редактора',
      saveToMyLevels: '💾 Запази в Моите нива',
      openInEditor: '✏️ Редактирай копие',
      editorTitle: '🛠️ Редактор на нива',
      editorBanner: 'Избери инструмент отдолу и докосни полето, за да строиш свое ниво!',
      editorNamePlaceholder: 'Име на нивото (напр. Лабиринтът на Марин)',
      editorAuthorPlaceholder: 'Твоето име (напр. Марин)',
      editorSizeLabel: 'Размер:',
      editorCheckBtn: '✅ Провери',
      editorTestBtn: '▶ Тествай',
      editorSaveBtn: '💾 Запази',
      editorShareBtn: '🔗 Сподели',
      editorMyLevelsBtn: '📂 Моите нива',
      editorClearBtn: '🧹 Ново',
      editorExitBtn: '✕ Към играта',
      editorCompassRotated: '🧭 Целта на компаса е завъртяна на {dir}!',
      editorBumperRotated: '⟋ Отбивачът е завъртян на {dir}!',
      editorACToggled: '⚡ Началният полюс на AC магнита е {pole}!',
      editorSolvedOk: '✅ Супер! Нивото е решимо — най-добър резултат: {par} хода!',
      editorErrNoBot: '⚠️ Трябва да сложиш Маг-Бот (🤖) на полето!',
      editorErrNoGoal: '⚠️ Трябва да сложиш Цел (⭐) на полето!',
      editorErrNoMagnet: '⚠️ Сложи поне 1 син (S), червен (N) или AC (⚡) магнит!',
      editorErrPortal1: '⚠️ Синият портал (🌀) трябва да има точно 2 края!',
      editorErrPortal2: '⚠️ Лилавият портал (🟣) трябва да има точно 2 края!',
      editorErrUnsolvable: '🤔 Все още не може да се реши — добави магнит или премести стена!',
      editorErrBadCode: '⚠️ Този код или линк за ниво е невалиден!',
      editorSavedToast: '💾 Нивото „{name}“ е запазено в Моите нива!',
      editorTestBanner: '▶ Тест на твоето ниво — изиграй го, за да го изпробваш!',
      editorDefaultName: 'Моето ниво',
      toolFloor: 'Празно',
      toolWall: 'Стена',
      toolS: 'Син (S)',
      toolN: 'Червен (N)',
      toolBot: 'Маг-Бот',
      toolGoal: 'Цел',
      toolIron: 'Желязо',
      toolZap: 'Искри',
      toolBtn: 'Бутон',
      toolDoor: 'Лазер',
      toolFlip: 'Полюс ⇄',
      toolGlass: 'Стъкло',
      toolCopper: 'Мед (Cu)',
      toolCompass: 'Компас',
      toolGraphite: 'Графит',
      toolMagS: 'S-куб',
      toolPortal1: 'Портал 1',
      toolPortal2: 'Портал 2',
      toolBumper: 'Отбивач / \\',
      toolAC: 'AC Магнит',
      toolIce: 'Крио-лед',
      toolCrystal: 'Кристал',
      myLevelsTitle: '📂 Моите нива',
      myLevelsEmpty: 'Все още нямаш запазени нива. Създай свое в Редактора!',
      myLevelsVerified: '✅ Решимо · Цел {par} хода',
      myLevelsDraft: '📝 Чернова',
      myLevelsPlay: '▶ Играй',
      myLevelsEdit: '✏️',
      myLevelsShare: '🔗',
      myLevelsDelete: '🗑️',
      myLevelsImportPlaceholder: 'Постави споделен линк или код...',
      myLevelsImportBtn: 'Внеси',
      myLevelsSavedFromShare: '💾 Нивото беше запазено в Моите нива!',
      shareTitle: '🔗 Предизвикай приятел!',
      shareSubtitle: 'Прати този линк на приятел или родител — ще го отвори и играе веднага на своя телефон!',
      shareCopyBtn: '📋 Копирай линка',
      shareCopied: '✅ Линкът е копиран! Прати го на приятел!',
      shareNativeBtn: '📤 Изпрати',
      shareInviteText: 'Предизвиквам те да минеш моето ниво „{name}“ в Магнит-Бот (цел {par} хода)!',
      sharedTitle: 'Предизвикателство: {name}',
      sharedBy: 'Създадено от {author}',
      sharedBanner: '🎯 Предизвикателство! Опитай да го минеш за {par} хода!',
      sharedWinTitle: '🎉 Предизвикателството е преминато!',
      sharedWinSub: 'Мина нивото за {moves} хода (най-добър път: {par})!'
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
      bumperTip: '⟋ Ricochet! The diagonal bumper deflected motion by 90°!',
      acFlippedTip: '⚡ The AC Electromagnet flipped its polarity after the pulse!',
      iceBrokenTip: '❄️ Crack! Cryo-Ice shattered and cleared the path!',
      crystalCollectedTip: '💎 Energy Crystal collected!',
      allCrystalsTip: '✨ All crystals collected — the Goal portal (⭐) unlocked!',
      crystalsLeftTip: '🔒 Portal locked — collect {n} more crystal(s) 💎 first!',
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
      legendBumper: 'Bumper (90° turn)',
      legendAC: 'AC Magnet (flips S ⇄ N)',
      legendIce: 'Cryo-Ice (shatters on hit)',
      legendCrystal: 'Crystal (unlocks goal)',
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
      winGameCompleteSub: 'You conquered all 6 Labs and the Ultra-Boss in {moves} moves! Total stars: {stars} / {maxStars} ⭐',
      skinUnlockedToast: '🎉 New skin unlocked: {skin}!',
      replay: '↻ Replay',
      nextLevel: 'Next Level →',
      nextLab: 'Next Lab →',
      playFromStart: 'Play from Level 1',
      notebookTitle: '📖 Professor\'s Lab Notes',
      notebookIntro: 'The real science behind every magnetic gadget in the lab:',
      skinsTitle: '🤖 Magnet-Bot Skins',
      skinsIntro: 'Collect stars and beat Boss levels for costumes with unique trails (plus 2 free Holiday gifts!):',
      skinHolidayBadge: '🎄 Holiday Gift',
      skinSelected: '✓ Equipped',
      skinSelect: 'Equip',
      skinLocked: '🔒 Need {req} ⭐ (have {cur})',
      skinLockedBoss: '🏆 Beat {req} Boss level(s) (have {cur})',
      close: 'Close',
      ruleLabel: 'In game:',
      editorBtn: '🛠️ Editor',
      backToGame: '🏠 Back to Campaign',
      backToEditor: '✏️ Back to Editor',
      saveToMyLevels: '💾 Save to My Levels',
      openInEditor: '✏️ Remix in Editor',
      editorTitle: '🛠️ Level Editor',
      editorBanner: 'Pick a tool below and tap the board to design your own puzzle!',
      editorNamePlaceholder: 'Level name (e.g. Marin\'s Maze)',
      editorAuthorPlaceholder: 'Your name (e.g. Marin)',
      editorSizeLabel: 'Size:',
      editorCheckBtn: '✅ Check',
      editorTestBtn: '▶ Test',
      editorSaveBtn: '💾 Save',
      editorShareBtn: '🔗 Share',
      editorMyLevelsBtn: '📂 My Levels',
      editorClearBtn: '🧹 New',
      editorExitBtn: '✕ Back to Game',
      editorCompassRotated: '🧭 Compass target rotated to {dir}!',
      editorBumperRotated: '⟋ Bumper angled to {dir}!',
      editorACToggled: '⚡ AC Magnet initial pole set to {pole}!',
      editorSolvedOk: '✅ Awesome! Level is solvable — optimal moves: {par}!',
      editorErrNoBot: '⚠️ Place Magnet-Bot (🤖) on the board!',
      editorErrNoGoal: '⚠️ Place the Goal (⭐) on the board!',
      editorErrNoMagnet: '⚠️ Place at least 1 Blue (S), Red (N), or AC (⚡) magnet!',
      editorErrPortal1: '⚠️ Cyan Portal (🌀) must have exactly 2 ends!',
      editorErrPortal2: '⚠️ Magenta Portal (🟣) must have exactly 2 ends!',
      editorErrUnsolvable: '🤔 Not solvable yet — add a magnet or move a wall!',
      editorErrBadCode: '⚠️ That level code or link is invalid!',
      editorSavedToast: '💾 Saved "{name}" to My Levels!',
      editorTestBanner: '▶ Testing your level — try solving it!',
      editorDefaultName: 'My Level',
      toolFloor: 'Floor',
      toolWall: 'Wall',
      toolS: 'Blue (S)',
      toolN: 'Red (N)',
      toolBot: 'Bot',
      toolGoal: 'Goal',
      toolIron: 'Iron',
      toolZap: 'Sparks',
      toolBtn: 'Button',
      toolDoor: 'Laser',
      toolFlip: 'Flip ⇄',
      toolGlass: 'Glass',
      toolCopper: 'Copper',
      toolCompass: 'Compass',
      toolGraphite: 'Graphite',
      toolMagS: 'S-Block',
      toolPortal1: 'Portal 1',
      toolPortal2: 'Portal 2',
      toolBumper: 'Bumper / \\',
      toolAC: 'AC Magnet',
      toolIce: 'Cryo-Ice',
      toolCrystal: 'Crystal',
      myLevelsTitle: '📂 My Levels',
      myLevelsEmpty: 'No saved levels yet. Build your own in the Editor!',
      myLevelsVerified: '✅ Solvable · Par {par}',
      myLevelsDraft: '📝 Draft',
      myLevelsPlay: '▶ Play',
      myLevelsEdit: '✏️',
      myLevelsShare: '🔗',
      myLevelsDelete: '🗑️',
      myLevelsImportPlaceholder: 'Paste a shared level link or code...',
      myLevelsImportBtn: 'Import',
      myLevelsSavedFromShare: '💾 Level saved to My Levels!',
      shareTitle: '🔗 Challenge a Friend!',
      shareSubtitle: 'Send this link to a friend or parent — they can open and play it right on their phone!',
      shareCopyBtn: '📋 Copy Link',
      shareCopied: '✅ Link copied! Send it to a friend!',
      shareNativeBtn: '📤 Share',
      shareInviteText: 'I challenge you to beat my Magnet-Bot level "{name}" (par {par} moves)!',
      sharedTitle: 'Challenge: {name}',
      sharedBy: 'Created by {author}',
      sharedBanner: '🎯 Friend Challenge! Can you clear it in {par} moves?',
      sharedWinTitle: '🎉 Challenge Cleared!',
      sharedWinSub: 'Cleared in {moves} moves (optimal: {par})!'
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
      badge: '🪟',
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
    },
    {
      id: 'bumper',
      badge: '⟋',
      color: '#38bdf8',
      title: { bg: 'Диагонални отбивачи (/ и \\)', en: 'Diagonal Bumpers (/ & \\)' },
      fact: {
        bg: 'Гладката наклонена повърхност действа като огледало за движението и променя посоката под прав ъгъл (90°).',
        en: 'An angled deflector acts like a mirror for motion, bouncing sliding objects at a crisp 90-degree angle.'
      },
      rule: {
        bg: 'Магнитните лъчи минават свободно през отбивача, а Маг-Бот и кубовете рикошират на 90°!',
        en: 'Magnetic rays pass through bumpers, while Magnet-Bot and crates ricochet 90°!'
      }
    },
    {
      id: 'ac_magnet',
      badge: '⚡',
      color: '#f59e0b',
      title: { bg: 'Променливи магнити (AC)', en: 'AC Electromagnets' },
      fact: {
        bg: 'Електромагнит с променлив ток (AC) непрекъснато разменя северния (N) и южния (S) си полюс.',
        en: 'An alternating-current (AC) electromagnet swaps its North (N) and South (S) poles back and forth.'
      },
      rule: {
        bg: 'Всеки успешен импулс на AC магнита ⚡ превключва полюса му между Син (S) и Червен (N)!',
        en: 'Every successful pulse from an AC magnet ⚡ flips its pole between Blue (S) and Red (N)!'
      }
    },
    {
      id: 'cryo_ice',
      badge: '❄️',
      color: '#7dd3fc',
      title: { bg: 'Крио-леден щит (❄️)', en: 'Cryo-Ice Barrier (❄️)' },
      fact: {
        bg: 'Водата и ледът са прозрачни за магнитното поле, но замръзналата стена спира механичен удар веднъж.',
        en: 'Ice lets magnetic forces shine right through, yet a frozen block absorbs one physical collision before shattering.'
      },
      rule: {
        bg: 'Магнитният лъч минава през леда. Първият удар на Маг-Бот или куб го строшава и отваря пътя!',
        en: 'Rays pass through Cryo-Ice. Hitting it once with Magnet-Bot or a crate shatters it open!'
      }
    },
    {
      id: 'crystal',
      badge: '💎',
      color: '#22d3ee',
      title: { bg: 'Енергийни кристали (💎)', en: 'Energy Crystals (💎)' },
      fact: {
        bg: 'Кристалите събират фокусирана магнитна енергия, нужна за захранване на изходния портал.',
        en: 'Power crystals store the magnetic charge required to unlock the exit portal.'
      },
      rule: {
        bg: 'Кубовете минават през кристалите, а Маг-Бот ги събира. Вземи всички, за да отключиш ⭐!',
        en: 'Crates slide past crystals, while Magnet-Bot collects them. Grab every crystal to unlock ⭐!'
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
