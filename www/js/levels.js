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
        bg: 'Рога, крилца и огнена следа (победи всички 4 Боса!)',
        en: 'Horns, wings & rising flame trail (beat all 4 Bosses!)'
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
      par: 6,
      isBoss: true,
      name: { bg: 'Изпитът на Медта', en: 'Copper Finale' },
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

    // LAB 3: COMPASS, GRAPHITE & S-BLOCKS (18-24)
    {
      id: 18,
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
      id: 19,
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
      id: 20,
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
      id: 21,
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
      id: 22,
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
      id: 23,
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
      id: 24,
      labId: 3,
      par: 6,
      isBoss: true,
      name: { bg: 'Големият Мастер-Тест!', en: 'Grand Master Test!' },
      tip: {
        bg: 'Последното изпитание на Лаб 3! Комбинирай графит, компас, мед, стъкло и смяна на полюса!',
        en: 'Lab 3 Boss Test! Combine Graphite, Compass, Copper, Glass, and Polarity Flip!'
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

    // LAB 4: MAGNETIC PORTALS & MEGA-BOSS (25-32)
    {
      id: 25,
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
      id: 26,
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
      id: 27,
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
      id: 28,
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
      id: 29,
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
      id: 30,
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
      id: 31,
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
      id: 32,
      labId: 4,
      par: 8,
      isBoss: true,
      name: { bg: 'МЕГА-БОС: Властелинът на Порталите!', en: 'MEGA-BOSS: Portal Master!' },
      tip: {
        bg: 'Големият Мега-Бос! Комбинирай два портала, компас, желязо, мед, стъкло и смяна на полюса за 8 хода!',
        en: 'The Grand Mega-Boss! Combine dual portals, compass, iron, copper, glass & polarity flip in 8 moves!'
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
