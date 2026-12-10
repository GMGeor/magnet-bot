(function (root) {
  'use strict';

  var LABS = [
    {
      id: 1,
      name: { bg: 'Лаб 1: Основи', en: 'Lab 1: Basics' },
      subtitle: { bg: 'Полюси, желязо и искри', en: 'Poles, Iron & Sparks' }
    },
    {
      id: 2,
      name: { bg: 'Лаб 2: Стъкло и Мед', en: 'Lab 2: Glass & Copper' },
      subtitle: { bg: 'Прозрачни стени и вихрови токове', en: 'Magnetic rays & eddy brakes' }
    },
    {
      id: 3,
      name: { bg: 'Лаб 3: Компас и Графит', en: 'Lab 3: Compass & Graphite' },
      subtitle: { bg: 'Стрелки, диамагнетизъм и S-кубове', en: 'Needles, diamagnets & S-blocks' }
    },
    {
      id: 4,
      name: { bg: 'Лаб 4: Портали', en: 'Lab 4: Portals' },
      subtitle: { bg: 'Магнитни портали и Мега-Бос', en: 'Magnetic portals & Mega-Boss' }
    },
    {
      id: 5,
      name: { bg: 'Лаб 5: Рикошети и AC', en: 'Lab 5: Ricochet & AC' },
      subtitle: { bg: 'Отбивачи и променливи магнити', en: 'Diagonal bumpers & AC magnets' }
    },
    {
      id: 6,
      name: { bg: 'Лаб 6: Лед и Кристали', en: 'Lab 6: Cryo & Crystals' },
      subtitle: { bg: 'Крио-лед, кристали и Ултра-Бос', en: 'Cryo-ice, crystals & Ultra-Boss' }
    }
  ];

  var SKINS = [
    {
      id: 'classic',
      icon: '🤖',
      reqStars: 0,
      name: { bg: 'Класически Бот', en: 'Classic Bot' },
      desc: {
        bg: 'Надеждният лабораторен робот със синьо-сребърна искра',
        en: 'Reliable lab explorer with sky-blue sparks'
      }
    },
    {
      id: 'santa',
      icon: '🎅',
      reqStars: 0,
      holiday: true,
      name: { bg: 'Дядо Коледа', en: 'Santa-Bot' },
      desc: {
        bg: 'Коледна шапка, пухкава брада и падаща снежна следа ❄️',
        en: 'Festive hat, fluffy beard & falling snowflake trail ❄️'
      }
    },
    {
      id: 'gift',
      icon: '🎁',
      reqStars: 0,
      holiday: true,
      name: { bg: 'Коледен Подарък', en: 'Holiday Gift' },
      desc: {
        bg: 'Празнична панделка с панделкова следа от златни звездички ✨',
        en: 'Wrapped gift bow with festive golden star sparkles ✨'
      }
    },
    {
      id: 'cat',
      icon: '🐱',
      reqStars: 6,
      name: { bg: 'Магнит-Котка', en: 'Magnet-Cat' },
      desc: {
        bg: 'Котешки ушички, мустаци, опашка и следа от лапички 🐾',
        en: 'Cat ears, whiskers, swishing tail & paw print trail 🐾'
      }
    },
    {
      id: 'astro',
      icon: '🧑‍🚀',
      reqStars: 15,
      name: { bg: 'Космо-Бот', en: 'Astro-Bot' },
      desc: {
        bg: 'Космически шлем и звездна орбитална следа 🌠',
        en: 'Space helmet & floating stardust trail 🌠'
      }
    },
    {
      id: 'spider',
      icon: '🕷️',
      reqStars: 21,
      name: { bg: 'Паяк-Герой', en: 'Web-Hero' },
      desc: {
        bg: 'Паяжинна маска, бели очи и следа от паяжинки 🕸️',
        en: 'Hero web mask, sleek white eyes & silk web trail 🕸️'
      }
    },
    {
      id: 'knight',
      icon: '🛡️',
      reqStars: 0,
      reqBosses: 1,
      name: { bg: 'Рицар на Лабораторията', en: 'Lab Knight' },
      desc: {
        bg: 'Метален шлем и бойна искряща следа (победи 1 Бос)',
        en: 'Steel visor helmet & heroic sparks (beat 1 Boss)'
      }
    },
    {
      id: 'pixel',
      icon: '🟩',
      reqStars: 30,
      name: { bg: 'Пиксел-Куб', en: 'Pixel-Cube' },
      desc: {
        bg: 'Блокче с трева и диаманти, оставящо пикселна следа 🟩',
        en: 'Voxel grass & diamond cube with pixel-block trail 🟩'
      }
    },
    {
      id: 'ninja',
      icon: '🥷',
      reqStars: 36,
      name: { bg: 'Магнит-Нинджа', en: 'Magnet-Ninja' },
      desc: {
        bg: 'Бърза лента, остри очи и шурикен искри 🥷',
        en: 'Stealth headband, sharp eyes & shuriken sparks 🥷'
      }
    },
    {
      id: 'brick',
      icon: '🧱',
      reqStars: 0,
      reqBosses: 2,
      name: { bg: 'Блок-Човече', en: 'Brick-Bot' },
      desc: {
        bg: 'Усмихнато жълто блокче с цветни тухлички (победи 2 Боса)',
        en: 'Smiling block hero with colorful brick trail (beat 2 Bosses)'
      }
    },
    {
      id: 'golden',
      icon: '👑',
      reqStars: 54,
      name: { bg: 'Златен Професор', en: 'Golden Professor' },
      desc: {
        bg: 'Кралска корона и златна звездна следа 👑',
        en: 'Royal crown & shimmering golden stars 👑'
      }
    },
    {
      id: 'dragon',
      icon: '🐉',
      reqStars: 0,
      reqBosses: 4,
      name: { bg: 'Магнит-Дракон', en: 'Magnet-Dragon' },
      desc: {
        bg: 'Рога, крилца и огнена следа (победи 4 Боса!)',
        en: 'Horns, wings & rising flame trail (beat 4 Bosses!)'
      }
    }
  ];

  var LEVELS = [
    // LAB 1 (1-10)
    {
      id: 1,
      labId: 1,
      par: 2,
      newFeature: 'poles',
      name: { bg: 'Привличане!', en: 'Attraction!' },
      tip: {
        bg: 'Синият магнит (S) привлича Маг-Бот (N). Докосни магнита!',
        en: 'The blue magnet (S) pulls Magnet-Bot (N). Trigger the magnet!'
      },
      rows: [
        '#######',
        '#R...S#',
        '#.##..#',
        '#.##G.#',
        '####S##'
      ]
    },
    {
      id: 2,
      labId: 1,
      par: 3,
      name: { bg: 'Отблъскване!', en: 'Repulsion!' },
      tip: {
        bg: 'Червеният магнит (N) отблъсква Маг-Бот (N) напред!',
        en: 'The red magnet (N) pushes Magnet-Bot (N) away!'
      },
      rows: [
        '####N##',
        '#R...S#',
        '#.....#',
        '#.##..#',
        '#G....N',
        '#######'
      ]
    },
    {
      id: 3,
      labId: 1,
      par: 4,
      name: { bg: 'Опасни искри!', en: 'Electric Sparks!' },
      tip: {
        bg: 'Пази се от електрическите капани! Използвай стените, за да спреш навреме.',
        en: 'Avoid the electric traps! Use walls to stop safely.'
      },
      rows: [
        '####N##',
        '#R.X..S',
        '#..#..#',
        '#....S#',
        '#S#X..#',
        '#N...G#',
        '#######'
      ]
    },
    {
      id: 4,
      labId: 1,
      par: 3,
      newFeature: 'iron',
      name: { bg: 'Желязна спирачка', en: 'Iron Stopper' },
      tip: {
        bg: 'Железният куб (Fe) се привлича от всеки магнит. Сложи го като спирачка до портала!',
        en: 'The Iron crate (Fe) is pulled by every magnet. Park it as a bumper near the goal!'
      },
      rows: [
        '#######',
        '#F...S#',
        '#.....#',
        '#R.G.S#',
        '#...S.#',
        '#######'
      ]
    },
    {
      id: 5,
      labId: 1,
      par: 4,
      name: { bg: 'Двете сили!', en: 'Two Forces!' },
      tip: {
        bg: 'Червеният магнит (N) отблъсква Маг-Бот, но ПРИВЛИЧА желязото! Срещни ги по средата!',
        en: 'Red magnet (N) pushes Magnet-Bot yet PULLS Iron! Meet them in the middle!'
      },
      rows: [
        '########',
        '#R.#F..S',
        '#......#',
        'N..G...#',
        '#S....S#',
        '########'
      ]
    },
    {
      id: 6,
      labId: 1,
      par: 4,
      name: { bg: 'Лазерната врата', en: 'The Laser Gate' },
      tip: {
        bg: 'Докарай железния куб върху зеления бутон, за да отвориш лазерната врата!',
        en: 'Pull the Iron crate onto the floor button to open the laser door!'
      },
      rows: [
        '########',
        '#F...S##',
        '#R..B#.#',
        '#...S#.#',
        'N....DG#',
        '#S..#..#',
        '########'
      ]
    },
    {
      id: 7,
      labId: 1,
      par: 4,
      newFeature: 'polarity',
      name: { bg: 'Смяна на полюса!', en: 'Polarity Flip!' },
      tip: {
        bg: 'Спри върху плочката ⇄, за да смениш Маг-Бот от червен (N) на син (S)!',
        en: 'Land on the ⇄ tile to flip Magnet-Bot from Red (N) to Blue (S)!'
      },
      rows: [
        '##N#####',
        '#RG..PS#',
        '##.##..#',
        '##.#...#',
        '##....S#',
        '#####N##'
      ]
    },
    {
      id: 8,
      labId: 1,
      par: 4,
      name: { bg: 'Щит над искрите', en: 'Spark Shield' },
      tip: {
        bg: 'Железният куб не се бои от искрите — паркирай го върху капана като щит!',
        en: 'Iron ignores electric traps — park the crate onto the trap as a shield!'
      },
      rows: [
        '########',
        '#F.....#',
        '#.##.###',
        '#...GXS#',
        '#S.R...#',
        '##N#####'
      ]
    },
    {
      id: 9,
      labId: 1,
      par: 5,
      name: { bg: 'Двоен капан', en: 'Double Trap' },
      tip: {
        bg: 'Отвори вратата с куба и смени полюса на Маг-Бот, за да преминеш!',
        en: 'Open the door with the crate and flip your polarity to get through!'
      },
      rows: [
        '######N#',
        '#F...SG#',
        '#R..B#.#',
        '#...S#.#',
        'SP...D.#',
        '#S######'
      ]
    },
    {
      id: 10,
      labId: 1,
      par: 7,
      isBoss: true,
      name: { bg: 'Финалът на Професора!', en: 'Professor\'s Test!' },
      tip: {
        bg: 'Големият тест на Лаб 1! Комбинирай всички магнитни сили — мисли няколко хода напред!',
        en: 'Lab 1 Finale! Combine every magnetic trick — plan a few moves ahead!'
      },
      rows: [
        '######NN#',
        '#F.X.SP.S',
        '#R..B#..#',
        '#...N#..#',
        'SP...D..#',
        '#S####GX#',
        '#########'
      ]
    },

    // LAB 2: GLASS & COPPER (11-17)
    {
      id: 11,
      labId: 2,
      par: 3,
      newFeature: 'glass',
      name: { bg: 'През стъклото!', en: 'Through the Glass!' },
      tip: {
        bg: 'Магнитното поле минава свободно през стъклото, но Маг-Бот спира пред него!',
        en: 'Magnetic fields pass right through glass, while Magnet-Bot stops in front of it!'
      },
      rows: [
        '###N####',
        '#R..=.S#',
        '#...#..#',
        'N...G=.#',
        '#..=#..#',
        '########'
      ]
    },
    {
      id: 12,
      labId: 2,
      par: 4,
      name: { bg: 'Стъклен сейф', en: 'Glass Vault' },
      tip: {
        bg: 'Мести железния куб вътре в стъкления сейф с магнитите отвън!',
        en: 'Slide the Iron crate inside the glass vault using the magnets outside!'
      },
      rows: [
        '########',
        '#S=F..=S',
        '#===.B=#',
        '#R..==.#',
        'N....DG#',
        '#S###S##'
      ]
    },
    {
      id: 13,
      labId: 2,
      par: 3,
      newFeature: 'copper',
      name: { bg: 'Медна спирачка!', en: 'Copper Brake!' },
      tip: {
        bg: 'Медната плочка (Cu) спира Маг-Бот точно върху себе си благодарение на вихровите токове!',
        en: 'The Copper pad (Cu) stops Magnet-Bot right on top of it using eddy currents!'
      },
      rows: [
        '########',
        '#R..U..S',
        '#......#',
        '#G..U..N',
        '#......#',
        '####S###'
      ]
    },
    {
      id: 14,
      labId: 2,
      par: 4,
      name: { bg: 'Законът на Ленц', en: 'Lenz\'s Law' },
      tip: {
        bg: 'Желязото (Fe) прелита през медта (Cu), а магнитният Маг-Бот спира върху нея!',
        en: 'Iron (Fe) zooms right past Copper (Cu), while magnetic Magnet-Bot brakes on it!'
      },
      rows: [
        '#SS#####',
        '#...U.BS',
        '#..#...#',
        '#R..D..#',
        '#.F.G..#',
        '####S###'
      ]
    },
    {
      id: 15,
      labId: 2,
      par: 3,
      name: { bg: 'Стъкло и спирачка', en: 'Glass & Brake' },
      tip: {
        bg: 'Медната спирачка ще те спаси точно преди искрите!',
        en: 'The Copper brake will catch you right before the electric sparks!'
      },
      rows: [
        '####N###',
        '#R..UX=S',
        '#==#.==#',
        '#.=GU.XN',
        '#..X#..#',
        '####S###'
      ]
    },
    {
      id: 16,
      labId: 2,
      par: 4,
      name: { bg: 'Меден лабиринт', en: 'Copper Maze' },
      tip: {
        bg: 'Спри върху медта, обърни полюса си на ⇄ и премини през стъкленото поле!',
        en: 'Brake on Copper, flip your pole on ⇄, and use magnets shining through glass!'
      },
      rows: [
        '##N#####',
        '#R..U.=S',
        '##=#...#',
        '##G#...#',
        '#.U.P.=S',
        '####S###'
      ]
    },
    {
      id: 17,
      labId: 2,
      par: 5,
      name: { bg: 'Стъклена верига', en: 'Glass Chain' },
      tip: {
        bg: 'Обърни полюса си на ⇄, прекарай желязото през стъклото на бутона и отвори вратата!',
        en: 'Flip your pole on ⇄, pull Iron onto the button through glass, and unlock the gate!'
      },
      rows: [
        '###S#####',
        '#R.U.==.S',
        '##..#...#',
        '#..PF.B=N',
        '#..=.DG=N',
        '###S#N###'
      ]
    },
    {
      id: 18,
      labId: 2,
      par: 6,
      name: { bg: 'Огледално стъкло', en: 'Mirror Glass' },
      tip: {
        bg: 'Ползвай двете медни спирачки, за да заобиколиш искрите и да паркираш желязото!',
        en: 'Use both Copper pads to dodge sparks while sliding the Iron crate to the button!'
      },
      rows: [
        '###S###S#',
        '#R.U.X.GS',
        '##.U..D.S',
        '#F.X..=.S',
        '#....B###',
        '###S#S###'
      ]
    },
    {
      id: 19,
      labId: 2,
      par: 6,
      name: { bg: 'Медното изпитание', en: 'Copper Trial' },
      tip: {
        bg: 'Използвай заедно желязото, медта, стъклото и смяната на полюса!',
        en: 'Combine Iron, Copper braking, Glass walls, and a Polarity Flip!'
      },
      rows: [
        '#SS####N#',
        '#...U.B=S',
        '#..#.#.G#',
        '#RF...X.#',
        'S...PD.UX',
        '####S####'
      ]
    },
    {
      id: 20,
      labId: 2,
      par: 8,
      isBoss: true,
      name: { bg: 'БОС: Меденият шеф!', en: 'BOSS: Copper Commander!' },
      tip: {
        bg: 'Босът на Лаб 2! Маневрирай с червените (N) и сините (S) магнити през стъклото за 8 хода!',
        en: 'Lab 2 Boss! Thread Red (N) and Blue (S) magnets through Glass in 8 moves!'
      },
      rows: [
        '###S###N##',
        '#R.U.X=G=S',
        '#..P...D.N',
        'S..=..F..#',
        'N.X....U.N',
        '#...B.#.N#',
        '###SS#####'
      ]
    },

    // LAB 3: COMPASS, GRAPHITE & S-BLOCKS (21-30)
    {
      id: 21,
      labId: 3,
      par: 3,
      newFeature: 'compass',
      name: { bg: 'Стрелката на компаса!', en: 'The Compass Needle!' },
      tip: {
        bg: 'Синият магнит (S) привлича червената стрелка на компаса към себе си. Насочи я в зелената зона!',
        en: 'Blue magnet (S) pulls the red compass needle toward it. Aim it at the green target!'
      },
      compasses: [{ x: 3, y: 3, dir: 'W', target: 'N' }],
      rows: [
        '###S####',
        '#....#G#',
        '#....#D#',
        '#..K...#',
        '#R.....S',
        '######N#'
      ]
    },
    {
      id: 22,
      labId: 3,
      par: 4,
      name: { bg: 'Внимавай със стрелката!', en: 'Watch the Needle!' },
      tip: {
        bg: 'Внимавай в какъв ред кликаш магнитите, за да не завъртиш компаса накриво!',
        en: 'Mind the order you fire magnets so you do not spin the compass off target!'
      },
      compasses: [{ x: 3, y: 1, dir: 'E', target: 'W' }],
      rows: [
        '########',
        'S..K..##',
        '#R..S.##',
        '#.....##',
        'N....DG#',
        '###S####'
      ]
    },
    {
      id: 23,
      labId: 3,
      par: 3,
      newFeature: 'graphite',
      name: { bg: 'Графитът отблъсква!', en: 'Graphite Repels!' },
      tip: {
        bg: 'Графитният куб (C) е диамагнетик — отблъсква се от ВСЕКИ магнит, дори от синия (S)!',
        en: 'Graphite (C) is diamagnetic — it is PUSHED away by EVERY magnet, even Blue (S)!'
      },
      rows: [
        '########',
        'SC....B#',
        '###..###',
        'N....DG#',
        '#R...###',
        '#N######'
      ]
    },
    {
      id: 24,
      labId: 3,
      par: 4,
      name: { bg: 'Желязо срещу Графит', en: 'Iron vs. Graphite' },
      tip: {
        bg: 'Един и същ син магнит (S) привлича желязото (Fe), но отблъсква графита (C)!',
        en: 'The same Blue magnet (S) pulls Iron (Fe) while pushing Graphite (C) away!'
      },
      rows: [
        '######S##',
        '#GD.....N',
        '#F.BS.CB#',
        '#..#.#..#',
        '#R.....S#',
        '#########'
      ]
    },
    {
      id: 25,
      labId: 3,
      par: 4,
      newFeature: 'mag_S',
      name: { bg: 'Синият близнак', en: 'The Blue Twin' },
      tip: {
        bg: 'Синият S-куб е постоянен магнит — спира върху мед (Cu) и се привлича от червен (N) магнит!',
        en: 'The Blue S-Block is a permanent magnet — brakes on Copper (Cu) and pulls toward Red (N)!'
      },
      rows: [
        '########',
        'SM..U..#',
        '#R..B#.#',
        '#...N#.#',
        'N....DG#',
        '#S######'
      ]
    },
    {
      id: 26,
      labId: 3,
      par: 4,
      name: { bg: 'Двойният компас', en: 'Double Compass' },
      tip: {
        bg: 'Насочи и двата компаса в зелените зони! Помисли кой магнит влияе и на двата.',
        en: 'Align both compasses! Think carefully about which magnet turns both needles.'
      },
      compasses: [
        { x: 3, y: 1, dir: 'W', target: 'N' },
        { x: 3, y: 3, dir: 'S', target: 'E' }
      ],
      rows: [
        '###S####',
        '#..K..##',
        '#R..S.##',
        '#..K.=S#',
        'N....DG#',
        '#S######'
      ]
    },
    {
      id: 27,
      labId: 3,
      par: 6,
      name: { bg: 'Майсторският тест', en: 'Master Qualification' },
      tip: {
        bg: 'Комбинирай графит, компас, мед, стъкло и смяна на полюса за точния път!',
        en: 'Combine Graphite, Compass, Copper, Glass, and Polarity Flip cleanly!'
      },
      compasses: [{ x: 3, y: 2, dir: 'W', target: 'N' }],
      rows: [
        '###S###N#',
        'SC.X.B==#',
        '#..K.#.G#',
        '#R..S#X.#',
        'S..P.D.UX',
        '###S#####'
      ]
    },
    {
      id: 28,
      labId: 3,
      par: 6,
      name: { bg: 'Танцът на кубовете', en: 'Crate Choreography' },
      tip: {
        bg: 'В една зала са заедно графит (C) и постоянен S-куб! Раздели ги внимателно.',
        en: 'Graphite (C) and an S-Block share the hall — steer each cube to its target!'
      },
      rows: [
        '###S###S#',
        '#R.U=X.GS',
        '##..B##D#',
        'S.MCUB=.#',
        '#.......S',
        '###SS####'
      ]
    },
    {
      id: 29,
      labId: 3,
      par: 8,
      name: { bg: 'Синхронни стрелки', en: 'Synchronized Needles' },
      tip: {
        bg: 'Двата компаса и графитът се движат от същите импулси — изчисли реда!',
        en: 'Both compasses and Graphite share the magnetic rails — plan every turn!'
      },
      compasses: [
        { x: 3, y: 1, dir: 'E', target: 'W' },
        { x: 5, y: 3, dir: 'S', target: 'N' }
      ],
      rows: [
        '#####SSN#',
        'S..K.==GS',
        '#R.#..PDN',
        'S.C.BK..#',
        '#.....U.S',
        '#S#######'
      ]
    },
    {
      id: 30,
      labId: 3,
      par: 9,
      isBoss: true,
      name: { bg: 'БОС: Генералът на Полетата!', en: 'BOSS: Field General!' },
      tip: {
        bg: 'Босът на Лаб 3! Двойни компаси, графит, S-куб, мед и смяна на полюса в 9 хода!',
        en: 'Lab 3 Boss! Twin compasses, Graphite, S-Block, Copper & Polarity Flip in 9 moves!'
      },
      compasses: [
        { x: 3, y: 1, dir: 'E', target: 'N' },
        { x: 6, y: 3, dir: 'E', target: 'S' }
      ],
      rows: [
        '###S###N##',
        '#R.K=.XG=S',
        '##.#B##D.#',
        'S.MCUBK..#',
        '#.P.U..UXN',
        '##S#S#S###'
      ]
    },

    // LAB 4: MAGNETIC PORTALS & MEGA-BOSS (31-40)
    {
      id: 31,
      labId: 4,
      par: 3,
      newFeature: 'portal',
      name: { bg: 'Магнитен портал!', en: 'Magnetic Portal!' },
      tip: {
        bg: 'Сините магнитни портали (🌀) са свързани! Влез в единия и ще излезеш от другия със същата инерция!',
        en: 'Blue Magnetic Portals (🌀) are linked! Slide into one and zip right out of its twin with the same momentum!'
      },
      rows: [
        '########',
        '#R1S#1.#',
        '#...#..#',
        '#...#..#',
        '#...#G.N',
        '######S#'
      ]
    },
    {
      id: 32,
      labId: 4,
      par: 4,
      name: { bg: 'Инерция през портала!', en: 'Portal Momentum!' },
      tip: {
        bg: 'Посоката на движение се запазва след портала! Използвай медната спирачка (Cu), за да не паднеш в искрите.',
        en: 'Your travel direction carries right through the portal! Use Copper (Cu) to brake before the sparks.'
      },
      rows: [
        '######S#',
        '#R.1S#G#',
        '##.#.#.#',
        '#......S',
        '#1.UX#.#',
        '###N####'
      ]
    },
    {
      id: 33,
      labId: 4,
      par: 4,
      name: { bg: 'Телепорт на желязо', en: 'Iron Teleport' },
      tip: {
        bg: 'Не само Маг-Бот минава през портал! Изпрати железния куб (Fe) в затворената стая до бутона!',
        en: 'Not just Magnet-Bot warps! Send the Iron crate (Fe) through the portal into the sealed button room!'
      },
      rows: [
        '########',
        '#F.1S#1#',
        '######B#',
        '#R....=#',
        'N....DG#',
        '#S####S#'
      ]
    },
    {
      id: 34,
      labId: 4,
      par: 5,
      name: { bg: 'Двойни портали', en: 'Double Portals' },
      tip: {
        bg: 'Сините и лилавите портали работят отделно — можеш дори да прескочиш от синия право в лилавия!',
        en: 'Cyan and Magenta portals are separate pairs — you can chain straight from Cyan into Magenta!'
      },
      rows: [
        '#########',
        '#R.1S#12#',
        '#######.#',
        'S....#..#',
        '#2...#G.N',
        '#S##N####'
      ]
    },
    {
      id: 35,
      labId: 4,
      par: 5,
      name: { bg: 'Портал и Медна спирачка', en: 'Portal & Copper Brake' },
      tip: {
        bg: 'Магнитите действат и през стъклото (=). Комбинирай портала, медната спирачка и плочката ⇄!',
        en: 'Magnetic beams shine through glass (=). Combine the portal, Copper brake, and Polarity Flip!'
      },
      rows: [
        '#S######',
        '#R.1=S##',
        '#G######',
        'N=1U.X##',
        '###P####',
        '###S####'
      ]
    },
    {
      id: 36,
      labId: 4,
      par: 5,
      name: { bg: 'Графит през дупката', en: 'Graphite Wormhole' },
      tip: {
        bg: 'Изстреляй графитния куб (C) през портала към бутона, а после обърни полюса на Маг-Бот!',
        en: 'Blast the Graphite crate (C) through the portal onto the button, then flip Magnet-Bot\'s pole!'
      },
      rows: [
        '#######S#',
        'SC.1#1..#',
        '#####.#B#',
        '#R..P=S=#',
        'S....D.G#',
        '####N####'
      ]
    },
    {
      id: 37,
      labId: 4,
      par: 6,
      name: { bg: 'Запуши портала!', en: 'Plug the Portal!' },
      tip: {
        bg: 'Тайна хитрост: ако на изхода на портала стои куб, порталът се запушва и Маг-Бот спира безопасно отгоре!',
        en: 'Pro trick: park a crate on the exit portal to plug it, so Magnet-Bot stops safely on the entry portal!'
      },
      rows: [
        '#S#####S#',
        '#=F..S#G#',
        '#=##.##.#',
        '#...1...S',
        '#RX#.#1X#',
        '####S####'
      ]
    },
    {
      id: 38,
      labId: 4,
      par: 6,
      name: { bg: 'Компас през тунела', en: 'Tunnel Compass' },
      tip: {
        bg: 'Телепортирай графита (C), завърти компаса и смени полюса през двата портала!',
        en: 'Warp Graphite (C), align the compass, and flip your pole across dual portals!'
      },
      compasses: [{ x: 2, y: 2, dir: 'W', target: 'N' }],
      rows: [
        '##SS###N#',
        'SC.1.2=GS',
        '#.K.....#',
        '#2.RPD..N',
        '#....1=X#',
        '#########'
      ]
    },
    {
      id: 39,
      labId: 4,
      par: 7,
      name: { bg: 'Парадоксът на S-куба', en: 'S-Block Paradox' },
      tip: {
        bg: 'Запуши или премини през двата портала със синия S-куб и медните спирачки!',
        en: 'Thread both portal pairs with the Blue S-Block and Copper pads!'
      },
      rows: [
        '####S###S#',
        'SM.1=1U..N',
        '#R.#.#..B#',
        '#.##2PD.=N',
        '#..2...G=S',
        '#S#####N##'
      ]
    },
    {
      id: 40,
      labId: 4,
      par: 8,
      isBoss: true,
      name: { bg: 'МЕГА-БОС: Властелинът на Порталите!', en: 'MEGA-BOSS: Portal Master!' },
      tip: {
        bg: 'Босът на Лаб 4! Комбинирай два портала, компас, желязо, мед, стъкло и смяна на полюса за 8 хода!',
        en: 'Lab 4 Boss! Combine dual portals, compass, iron, copper, glass & polarity flip in 8 moves!'
      },
      compasses: [{ x: 4, y: 2, dir: 'W', target: 'N' }],
      rows: [
        '####S#####',
        '#F.1.N1DG#',
        '#R..K#B###',
        '#...##=###',
        '#U.2=S=###',
        'NX2.P#=###',
        '#S####S###'
      ]
    },

    // LAB 5: DIAGONAL BUMPERS & AC ELECTROMAGNETS (41-50)
    {
      id: 41,
      labId: 5,
      par: 3,
      newFeature: 'bumper',
      name: { bg: 'Магнитен рикошет!', en: 'Magnetic Ricochet!' },
      tip: {
        bg: 'Диагоналните отбивачи (/ и \\) завиват всеки плъзгащ се обект на 90 градуса!',
        en: 'Diagonal bumpers (/ and \\) deflect any sliding object by 90 degrees!'
      },
      rows: [
        '##S#####',
        '#R...\\.S',
        '#./....#',
        '#......#',
        '##.../G#',
        '######S#'
      ]
    },
    {
      id: 42,
      labId: 5,
      par: 4,
      name: { bg: 'Двоен зигзаг', en: 'Double Zigzag' },
      tip: {
        bg: 'Прелети през серия от отбивачи — проследи ъгъла преди да натиснеш магнита!',
        en: 'Bounce through a chain of bumpers — trace the 90° turns before pulsing!'
      },
      rows: [
        '##S#S####',
        '#R..G\\..S',
        '#./....##',
        '#..#../.#',
        '##.../.##',
        '######S##'
      ]
    },
    {
      id: 43,
      labId: 5,
      par: 4,
      name: { bg: 'Рикошет на желязо', en: 'Iron Ricochet' },
      tip: {
        bg: 'Не само Маг-Бот скача на отбивачите — завий железния куб (Fe) право към бутона!',
        en: 'Iron crates (Fe) bounce on bumpers too — bank the crate onto the button!'
      },
      rows: [
        '#S######',
        '#F..\\.GS',
        '#....#D#',
        '#...../S',
        '#R..B..#',
        '########'
      ]
    },
    {
      id: 44,
      labId: 5,
      par: 4,
      newFeature: 'ac_magnet',
      name: { bg: 'Променлив магнит (AC)!', en: 'AC Electromagnet!' },
      tip: {
        bg: 'AC магнитът (⚡) сменя полюса си между Син (S) и Червен (N) след всеки успешен ход!',
        en: 'The AC Electromagnet (⚡) flips polarity between Blue (S) and Red (N) after every successful move!'
      },
      rows: [
        '#####S##',
        '#/.R.FBA',
        '#..../G#',
        '#......#',
        '#...D.=S',
        '########'
      ]
    },
    {
      id: 45,
      labId: 5,
      par: 5,
      name: { bg: 'Превключвател край искрите', en: 'Flip Near Sparks' },
      tip: {
        bg: 'Използвай смяната на AC магнита от S на N, за да оттласнеш бота в другата посока!',
        en: 'Use the AC magnet flip from S to N to rebound Magnet-Bot back across the bumpers!'
      },
      rows: [
        '##S###S##',
        '#R.\\./..A',
        '#./....##',
        '#.....X.#',
        '##./...GS',
        '#########'
      ]
    },
    {
      id: 46,
      labId: 5,
      par: 5,
      name: { bg: 'Пинбол спирачка', en: 'Pinball Brake' },
      tip: {
        bg: 'AC магнитът ⚡N започва Червен и става Син след ход — внимавай кога обръщаш полюса си!',
        en: 'AC magnet ⚡N starts Red and flips to Blue after a move — time your polarity flip!'
      },
      rows: [
        '##S##N##',
        '#R..\\==S',
        '#X.../.#',
        'S./.U..#',
        '#.P..UGZ',
        '######N#'
      ]
    },
    {
      id: 47,
      labId: 5,
      par: 6,
      name: { bg: 'Бутонът на AC вълната', en: 'AC Wave Gate' },
      tip: {
        bg: 'Паркирай желязото на първия бутон и прекарай графита (C) по диагоналите до втория!',
        en: 'Park Iron on the first button and bank Graphite (C) down the bumpers to the second!'
      },
      rows: [
        '#####S###',
        '#/R.=FB=A',
        '#...B/..#',
        'S.C./..D#',
        '#....UXGS',
        '#######S#'
      ]
    },
    {
      id: 48,
      labId: 5,
      par: 7,
      name: { bg: 'Рикошет през портала', en: 'Portal Pinball' },
      tip: {
        bg: 'Телепортирай се с инерция към отбивача, обърни полюса и пресечи вратата с ⚡N!',
        en: 'Warp straight into a diagonal bumper, flip polarity, and cross the gate with ⚡N!'
      },
      rows: [
        '###S####N#',
        '#R.1=1\\.=S',
        '##.#F.B=GS',
        '#.2..U.D.Z',
        'SP.2....##',
        '#S########'
      ]
    },
    {
      id: 49,
      labId: 5,
      par: 7,
      name: { bg: 'Двойна фаза', en: 'Dual AC Phase' },
      tip: {
        bg: 'Два AC магнита (⚡) в една стая! Насочи компаса и обърни полюса преди финалния рикошет.',
        en: 'Two AC magnets share the lab! Align the compass and flip polarity before the final bounce.'
      },
      compasses: [{ x: 3, y: 2, dir: 'W', target: 'N' }],
      rows: [
        '###S#####',
        '#/.R.FB=A',
        '#..K#..##',
        '#...P.D.N',
        'N.../...A',
        '####G##N#'
      ]
    },
    {
      id: 50,
      labId: 5,
      par: 8,
      isBoss: true,
      name: { bg: 'БОС: Пинбол Маестро!', en: 'BOSS: Pinball Maestro!' },
      tip: {
        bg: 'Босът на Лаб 5! AC магнит, два портала, отбивачи, компас и желязо за 8 хода!',
        en: 'Lab 5 Boss! Chain AC pulses, dual portals, bumpers, compass & Iron in 8 moves!'
      },
      compasses: [{ x: 4, y: 2, dir: 'W', target: 'N' }],
      rows: [
        '####SS##N#',
        '#/R1=1FB=A',
        '#...K...\\#',
        '#.#G./.2.#',
        '#..2..PD.N',
        '#....UX..S',
        '##########'
      ]
    },

    // LAB 6: CRYO-ICE, CRYSTALS & ULTRA-BOSS (51-60)
    {
      id: 51,
      labId: 6,
      par: 3,
      newFeature: 'cryo_ice',
      name: { bg: 'Крио-леден щит!', en: 'Cryo-Ice Barrier!' },
      tip: {
        bg: 'Крио-ледът (❄️) пропуска магнитните лъчи и спира движението веднъж — след удар се чупи!',
        en: 'Cryo-Ice (❄️) passes magnetic rays and blocks you once — hitting it shatters it open!'
      },
      rows: [
        '#######',
        '#R.I.S#',
        '#.##..#',
        '#...G.#',
        '####S##'
      ]
    },
    {
      id: 52,
      labId: 6,
      par: 4,
      name: { bg: 'Ледоразбивач', en: 'Icebreaker Iron' },
      tip: {
        bg: 'Разбий леда с железния куб (Fe) по пътя към бутона — след това пътят му е свободен!',
        en: 'Smash the Cryo-Ice with the Iron crate (Fe) on the way to the button!'
      },
      rows: [
        '#####S##',
        '#F.IB=.S',
        '##.#.#.#',
        '#R...D.S',
        '#.....G#',
        '######S#'
      ]
    },
    {
      id: 53,
      labId: 6,
      par: 4,
      newFeature: 'crystal',
      name: { bg: 'Енергийни кристали!', en: 'Energy Crystals!' },
      tip: {
        bg: 'Финалният портал (⭐) се отключва, след като Маг-Бот събере всички кристали (💎)!',
        en: 'The Goal portal (⭐) stays locked until Magnet-Bot collects every crystal (💎)!'
      },
      rows: [
        '#S######',
        '#G######',
        '#R.E...S',
        '#.#.##.#',
        'S..E...#',
        '######S#'
      ]
    },
    {
      id: 54,
      labId: 6,
      par: 5,
      name: { bg: 'Кристален рикошет', en: 'Crystal Bankshot' },
      tip: {
        bg: 'Прелети през всички 3 кристала с помощта на отбивача и медната спирачка!',
        en: 'Sweep up all 3 crystals using the bumper turn and Copper brake pad!'
      },
      rows: [
        '#S#######',
        '#G#######',
        '#R.E.\\..S',
        '#....U..#',
        'S..E...ES',
        '#####S###'
      ]
    },
    {
      id: 55,
      labId: 6,
      par: 5,
      name: { bg: 'Леден телепорт', en: 'Frozen Warp' },
      tip: {
        bg: 'Излез от портала направо в крио-леда, за да го строшиш, а после събери двата кристала!',
        en: 'Burst out of the portal straight into Cryo-Ice to smash it, then grab both crystals!'
      },
      rows: [
        '###S###S#',
        '#R1=1IE.S',
        '###=.##.#',
        '#..G....#',
        'SX.U.E..S',
        '#######S#'
      ]
    },
    {
      id: 56,
      labId: 6,
      par: 6,
      name: { bg: 'Променлива слана', en: 'AC Frost' },
      tip: {
        bg: 'Счупи леда с ⚡S, преобърни посоката с ⚡N за левия кристал и събери трите за 6 хода!',
        en: 'Crack the ice on ⚡S, flip to ⚡N for the left crystal, and collect all 3 in 6 moves!'
      },
      rows: [
        '###S#####',
        '#E.R.I.EA',
        '##.#.#..#',
        '#....../#',
        '#E....G=S',
        '#S#####S#'
      ]
    },
    {
      id: 57,
      labId: 6,
      par: 7,
      name: { bg: 'Диамагнитен ледолом', en: 'Diamagnetic Icepick' },
      tip: {
        bg: 'Графитът (C) също може да разбива крио-лед! Разчисти горната стая и събери кристалите.',
        en: 'Graphite (C) smashes Cryo-Ice too! Clear the top lane to press the button safely.'
      },
      rows: [
        '##S######',
        'S.=CI.B=N',
        '#.G#.##.#',
        '#R..I.D.S',
        'S.U..E.E#',
        '#######S#'
      ]
    },
    {
      id: 58,
      labId: 6,
      par: 8,
      name: { bg: 'Кристалният пръстен', en: 'Crystal Circuit' },
      tip: {
        bg: 'Минаваш покрай заключената цел още по средата на пътя — отключи я, след като вземеш и двата кристала!',
        en: 'You pass the locked Goal early — loop through Copper and broken ice to unlock it!'
      },
      rows: [
        '####S#S##',
        '#R1.=1I.S',
        '##.#.#E.#',
        '#/2.#2./#',
        'SGE.I.U.S',
        '#######S#'
      ]
    },
    {
      id: 59,
      labId: 6,
      par: 8,
      name: { bg: 'Полярният сейф', en: 'Polar Vault' },
      tip: {
        bg: 'AC вълни, лед, кристали, отбивач, компас и смяна на полюса преди ледената врата!',
        en: 'Chain AC pulses, ice smash, bumper, polarity flip, and compass lock!'
      },
      compasses: [{ x: 2, y: 2, dir: 'W', target: 'N' }],
      rows: [
        '##S######',
        '#E.R.I.EA',
        '#.K#....#',
        '#..=P../N',
        '#...UIDGN',
        '####N##S#'
      ]
    },
    {
      id: 60,
      labId: 6,
      par: 10,
      isBoss: true,
      name: { bg: 'УЛТРА-БОС: Сърцето на Реактора!', en: 'ULTRA-BOSS: Reactor Core!' },
      tip: {
        bg: 'Върховният Ултра-Бос! Всички механики от 6-те лаборатории в 10 перфектни хода!',
        en: 'The Ultimate Ultra-Boss! Master every gadget across all 6 Labs in 10 optimal moves!'
      },
      compasses: [{ x: 4, y: 2, dir: 'W', target: 'N' }],
      rows: [
        '####SS##N#',
        '#/R1=1FB=A',
        '#E..K...\\#',
        '#.#G./.2E#',
        '#I.2.IPD.Z',
        '#E...UX..S',
        '#S########'
      ]
    }
  ];

  var api = {
    LABS: LABS,
    SKINS: SKINS,
    LEVELS: LEVELS
  };

  root.MagnetLevels = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
