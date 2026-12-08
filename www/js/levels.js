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
    }
  ];

  var SKINS = [
    {
      id: 'classic',
      reqStars: 0,
      name: { bg: 'Класически Бот', en: 'Classic Bot' },
      desc: { bg: 'Надеждният лабораторен робот', en: 'Reliable lab explorer' }
    },
    {
      id: 'astro',
      reqStars: 15,
      name: { bg: 'Космо-Бот', en: 'Astro-Bot' },
      desc: { bg: 'Космически шлем и звезден визьор', en: 'Space helmet & star visor' }
    },
    {
      id: 'ninja',
      reqStars: 36,
      name: { bg: 'Магнит-Нинджа', en: 'Magnet-Ninja' },
      desc: { bg: 'Бърза лента и остри очи', en: 'Stealth headband & sharp eyes' }
    },
    {
      id: 'golden',
      reqStars: 54,
      name: { bg: 'Златен Професор', en: 'Golden Professor' },
      desc: { bg: 'Кралска корона на майсторите', en: 'Golden crown of lab masters' }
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
      name: { bg: 'Големият Мастер-Тест!', en: 'Grand Master Test!' },
      tip: {
        bg: 'Последното изпитание! Комбинирай графит, компас, мед, стъкло и смяна на полюса!',
        en: 'The final challenge! Combine Graphite, Compass, Copper, Glass, and Polarity Flip!'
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
