(() => {
  'use strict';

  // =========================================================================
  // Constants & Configuration
  // =========================================================================
  const LOGICAL_W = 160;
  const LOGICAL_H = 120;
  const WATER_Y = 76;
  const HORIZON_Y = 38;
  const BOBBER_X = 80;
  const ROD_TIP_X = 128;
  const ROD_TIP_Y = 0;

  const BITE_WINDOW_MS = 1500;
  const SHAKE_DURATION_MS = 200;
  const GOLDEN_SHAKE_DURATION_MS = 340;
  const CAST_DURATION_MS = 320;
  const FAKE_BITE_DURATION_MS = 460;
  const GOLDEN_BOBBER_CHANCE = 0.15;
  const ATTEMPTS_PER_PHASE = 5;
  const RAIN_CHANCE = 0.30;

  const STORAGE_KEY = 'pixel_fishing_save_v1';

  const TIME_ORDER = ['day', 'sunset', 'night'];
  const TIME_LABELS = { day: '낮', sunset: '노을', night: '밤' };
  const WEATHER_LABELS = { clear: '맑음', rain: '비' };
  const ENV_COMBOS = [
    { time: 'day', weather: 'clear' },
    { time: 'day', weather: 'rain' },
    { time: 'sunset', weather: 'clear' },
    { time: 'sunset', weather: 'rain' },
    { time: 'night', weather: 'clear' },
    { time: 'night', weather: 'rain' },
  ];

  const STATE = {
    IDLE: 'IDLE',
    CASTING: 'CASTING',
    WAITING: 'WAITING',
    FAKE_BITE: 'FAKE_BITE',
    BITE: 'BITE',
    CATCH_RESULT: 'CATCH_RESULT',
  };

  const RARITY_META = {
    common: { label: '일반', className: 'rarity-common', baseWeight: 64 },
    rare: { label: '희귀', className: 'rarity-rare', baseWeight: 24 },
    epic: { label: '영웅', className: 'rarity-epic', baseWeight: 9 },
    legendary: { label: '전설', className: 'rarity-legendary', baseWeight: 3 },
  };

  // =========================================================================
  // 20 Fish Species with 24x16 Pixel Art Data
  // =========================================================================
  const FISH_CATALOG = [
    {
      id: 'pirami',
      name: '피라미',
      rarity: 'common',
      minCm: 8,
      maxCm: 16,
      desc: '맑은 물가에서 떼 지어 헤엄치는 날렵한 은빛 물고기.',
      palette: {
        a: '#3e5c76',
        b: '#7aa4c9',
        c: '#d9ecf8',
        d: '#4f7ca6',
        e: '#111924',
        f: '#ffffff',
        g: '#f4a261',
      },
      sprite: [
        '........................',
        '........................',
        '........................',
        '...........aaaa.........',
        '..........abbbba........',
        '....aa...abbbbdba.......',
        '...abba.abbdbbbeba......',
        '...abbbabbbbbbbefba.....',
        '..abbccbbbbbbbbbcca.....',
        '..abccccccdbbdccca......',
        '...abccggccccccba.......',
        '...aa..acccccca.........',
        '........aa..aa..........',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'crucian',
      name: '붕어',
      rarity: 'common',
      minCm: 14,
      maxCm: 28,
      desc: '통통한 황갈색 몸매로 민물 낚시의 영원한 단골 손님.',
      palette: {
        a: '#4b3419',
        b: '#8e6734',
        c: '#c89b54',
        d: '#ebd299',
        e: '#11151c',
        f: '#ffffff',
        g: '#6d4c23',
      },
      sprite: [
        '........................',
        '........................',
        '.........aaaaa..........',
        '........abbbbba.........',
        '.......abccccccba.......',
        '...aa..acccbccceca......',
        '..abbaaccccccccefba.....',
        '..abbbacccbcccccba......',
        '..abbbacdddddddca.......',
        '...abbaacddddddba.......',
        '...aa...abdddba.........',
        '.........aaggaa.........',
        '..........aaaa..........',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'loach',
      name: '미꾸라지',
      rarity: 'common',
      minCm: 10,
      maxCm: 22,
      desc: '길쭉하고 매끈한 몸에 작은 수염이 달린 바닥의 달인.',
      palette: {
        a: '#2d261c',
        b: '#63533b',
        c: '#967d57',
        d: '#cab68e',
        e: '#101418',
        f: '#ffffff',
      },
      sprite: [
        '........................',
        '........................',
        '........................',
        '........................',
        '................aaaa....',
        '....aaaaaaaaaaaabbebaa..',
        '..aabbbcbcbcbcbcbcefba..',
        '.abbcbcbcbcbcbcbcbccba..',
        '.abddddddddddddddddaa...',
        '..aaaaaaaaaaaaaaaaa.a...',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'carp',
      name: '잉어',
      rarity: 'common',
      minCm: 30,
      maxCm: 65,
      desc: '굵은 비늘과 힘찬 꼬리로 묵직한 손맛을 주는 호수의 터줏대감.',
      palette: {
        a: '#382a1e',
        b: '#7b5536',
        c: '#b57b48',
        d: '#e5bc82',
        e: '#12151b',
        f: '#ffffff',
        g: '#c74d3a',
      },
      sprite: [
        '........................',
        '........aaaaaaa.........',
        '.......aggggggga........',
        '......abccccccccba......',
        '..aa.abccbccbccceba.....',
        '.abbabcccccccccefba.....',
        '.abbbacccbccbcccba......',
        '.abbbacdddddddddca......',
        '.abbabddddddddddba......',
        '..aa..abggbdddggba......',
        '.......aa.aaaa.aa.......',
        '..........aaaa..........',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'mandarin',
      name: '쏘가리',
      rarity: 'rare',
      minCm: 22,
      maxCm: 45,
      desc: '선명한 호피 무늬와 뾰족한 등지느러미를 지닌 계곡의 사냥꾼.',
      palette: {
        a: '#2c3018',
        b: '#5c6629',
        c: '#c9b449',
        d: '#f0e08a',
        e: '#111418',
        f: '#ffffff',
        g: '#3d3317',
      },
      sprite: [
        '........................',
        '.......a.a.a.a..........',
        '......ababababa.........',
        '.....abccgccgccba.......',
        '..aa.acgcccgccceba......',
        '.abbaaccgccgccefba......',
        '.abbbaccgccgccccba......',
        '.abbbaddgddgdddda.......',
        '..abbbaddddggdda........',
        '...aa..abbbbbba.........',
        '........aa..aa..........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'trout',
      name: '무지개송어',
      rarity: 'rare',
      minCm: 25,
      maxCm: 50,
      desc: '옆구리를 가로지르는 분홍빛 띠가 영롱하게 빛나는 맑은 물의 귀족.',
      palette: {
        a: '#1e3c47',
        b: '#437f8c',
        c: '#9bd0d9',
        d: '#e6f6f7',
        e: '#10151b',
        f: '#ffffff',
        g: '#f27298',
      },
      sprite: [
        '........................',
        '........................',
        '.........aaaa...........',
        '........abbbba..........',
        '....aa.abbbbbbbba.......',
        '..aabbaabccbcbcceba.....',
        '..abbbabggggggggefb.....',
        '.abbbbabgggggggggcba....',
        '..abbbabddddddddcca.....',
        '..aabbaaddddddddba......',
        '....aa..aaabbbbaa.......',
        '...........aaa..........',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'catfish',
      name: '메기',
      rarity: 'rare',
      minCm: 35,
      maxCm: 75,
      desc: '긴 수염을 흔들며 밤 물가를 유유히 헤엄치는 묵직한 포식자.',
      palette: {
        a: '#1d2228',
        b: '#3f4b56',
        c: '#637483',
        d: '#a8b7c4',
        e: '#0d1014',
        f: '#f8e16c',
      },
      sprite: [
        '........................',
        '........................',
        '........................',
        '.......aaaaaaa..........',
        '.....aabbbbbbbbaa.......',
        '..aaabcccccccccebaa.....',
        '.abbbaccccccccccefba....',
        '.abbbaacccccccccccba.a..',
        '.abbbabddddddddddba.a...',
        '..aa..abdddddddba..a....',
        '.......aaaaaaaaa........',
        '.........aaaa...........',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'golden_carp',
      name: '황금잉어',
      rarity: 'epic',
      minCm: 40,
      maxCm: 80,
      desc: '찬란한 순금빛 비늘이 물결에 반사되어 행운을 부른다는 영물.',
      palette: {
        a: '#694205',
        b: '#c48312',
        c: '#ffca28',
        d: '#fff59d',
        e: '#161108',
        f: '#ffffff',
        g: '#ff8f00',
      },
      sprite: [
        '........................',
        '........aaaaaaa.........',
        '.......agddddgga........',
        '......abccccccccba......',
        '..aa.abccdccdccceba.....',
        '.abbabcccccccccefba.....',
        '.abbbacccdccdccdcba.....',
        '.abbbagddddddddddca.....',
        '.abbabddddddddddgba.....',
        '..aa..aggbdddggga.......',
        '.......aa.aaaa.aa.......',
        '..........aaaa..........',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'snakehead',
      name: '가물치',
      rarity: 'epic',
      minCm: 45,
      maxCm: 95,
      desc: '거친 갈대밭을 호령하며 엄청난 힘으로 바늘을 당기는 물가의 제왕.',
      palette: {
        a: '#141e18',
        b: '#2d4739',
        c: '#527858',
        d: '#b8c9a9',
        e: '#111512',
        f: '#ff5252',
        g: '#1c2b22',
      },
      sprite: [
        '........................',
        '........................',
        '.....aaaaaaaaaaaa.......',
        '....abbbbbbbbbbbba......',
        '..aaabccgccgccgcceba....',
        '.abbbacgccgccgccefba....',
        '.abbbacgccgccgccccba....',
        '.abbbabddddddddddda.....',
        '..aaa.abddgddgddba......',
        '.......aaaaaaaaaa.......',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'dragon_fish',
      name: '천년 용왕어',
      rarity: 'legendary',
      minCm: 85,
      maxCm: 160,
      desc: '붉은 비늘과 황금빛 뿔을 지닌 채 천 년에 한 번 모습을 드러낸다는 전설의 신수.',
      palette: {
        a: '#4a0d16',
        b: '#a61c2b',
        c: '#ff4757',
        d: '#ffd32a',
        e: '#12080a',
        f: '#70f8ff',
        g: '#fff2a6',
      },
      sprite: [
        '..............dd..dd....',
        '.......aaaaaa.d.ad.a....',
        '......addddddaaabba.....',
        '..dd..abccccccbbceba....',
        '.adbaabccgccgcccefba....',
        '.abbabccccccccccccba.d..',
        '.adbbacccgccgccccba.d...',
        '.abbabgggggggggggba.d...',
        '..dd..abddbbbbddba......',
        '.......aa.aaaa.aa.......',
        '..........dddd..........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'sunflower_betta',
      name: '해바라기 베타',
      rarity: 'common',
      minCm: 8,
      maxCm: 15,
      condition: { time: ['day'], weather: ['clear'] },
      conditionLabel: '출현: 낮 + 맑음',
      desc: '햇살을 받아 꽃잎처럼 화려한 노란 지느러미를 펼치는 작은 투어.',
      palette: {
        a: '#59330a',
        b: '#e07a16',
        c: '#ffca28',
        d: '#fff59d',
        e: '#161108',
        f: '#ffffff',
        g: '#ff9800',
      },
      sprite: [
        '........................',
        '.......gg..ggg..........',
        '......gccggccca.........',
        '...gg.gcbccccbba........',
        '..gccggccbbbbcceba......',
        '.gcccccbbbbbbbcefba.....',
        '.gcccccbbbddddbcba......',
        '..gccggccddddccca.......',
        '...gg.gcbccccaa.........',
        '......gccggcccg.........',
        '.......gg..ggg..........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'rainbow_medaka',
      name: '무지개 송사리',
      rarity: 'rare',
      minCm: 5,
      maxCm: 11,
      condition: { time: ['day'], weather: ['clear'] },
      conditionLabel: '출현: 낮 + 맑음',
      desc: '맑은 낮 햇빛 아래서 일곱 빛깔로 반짝이는 작은 보석 같은 물고기.',
      palette: {
        a: '#384664',
        b: '#ff7eb6',
        c: '#ffd966',
        d: '#6be6ff',
        e: '#101520',
        f: '#ffffff',
        g: '#90f197',
      },
      sprite: [
        '........................',
        '........................',
        '........................',
        '..........aaaa..........',
        '.........abccda.........',
        '.....aa.abccdgeba.......',
        '....abbaabddggefba......',
        '....abbbacccddddca......',
        '.....abbaabbbbbba.......',
        '.....aa...aaaaaa........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'sunset_carp',
      name: '노을 황금잉어',
      rarity: 'rare',
      minCm: 35,
      maxCm: 68,
      condition: { time: ['sunset'], weather: ['clear'] },
      conditionLabel: '출현: 노을 + 맑음',
      desc: '저녁노을빛을 비늘에 그대로 머금은 채 수면을 가르는 우아한 잉어.',
      palette: {
        a: '#541b2e',
        b: '#d9483b',
        c: '#ff9642',
        d: '#ffe07d',
        e: '#190c14',
        f: '#ffffff',
        g: '#f76b8a',
      },
      sprite: [
        '........................',
        '........aaaaaaa.........',
        '.......aggggggga........',
        '......abccccccccba......',
        '..aa.abccbccdcceba......',
        '.abbabccccccccccefba....',
        '.abbbacccdccdccccba.....',
        '.abbbagddddddddddca.....',
        '.abbabddddddddddgba.....',
        '..aa..aggbdddggga.......',
        '.......aa.aaaa.aa.......',
        '..........aaaa..........',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'sunset_jellyfish',
      name: '노을 해파리',
      rarity: 'epic',
      minCm: 20,
      maxCm: 48,
      condition: { time: ['sunset'] },
      conditionLabel: '출현: 노을',
      desc: '황혼 무렵 보랏빛과 주홍빛으로 은은히 발광하며 떠다니는 신비한 해파리.',
      palette: {
        a: '#4a1c5c',
        b: '#9d4edd',
        c: '#ff6b8b',
        d: '#ffd180',
        e: '#ffe6f2',
        f: '#ff9e7d',
      },
      sprite: [
        '........................',
        '........aaaaaaaa........',
        '......aabccccccbaa......',
        '.....abccceeeccccba.....',
        '....abcceddddddeccba....',
        '....abccddddddddddba....',
        '....abbbffffffffbbba....',
        '.....aaaaaaaaaaaaaa.....',
        '......b..c...c...b......',
        '.....b...c..c....b......',
        '......c...b..c..b.......',
        '.....c....b...c.........',
        '......b..c....b.........',
        '.........b..............',
        '........................',
        '........................',
      ],
    },
    {
      id: 'firefly_fish',
      name: '반딧불 물고기',
      rarity: 'rare',
      minCm: 12,
      maxCm: 24,
      condition: { time: ['night'] },
      conditionLabel: '출현: 밤',
      desc: '어두운 밤 물속에서 연둣빛 반점들을 반짝이며 길을 밝히는 작은 어종.',
      palette: {
        a: '#0d182e',
        b: '#1e355e',
        c: '#355c99',
        d: '#c7ff4d',
        e: '#080e1a',
        f: '#f8ffb8',
      },
      sprite: [
        '........................',
        '........................',
        '.........aaaaa..........',
        '........abbbbba.........',
        '...aa..abbdccbba........',
        '..abbaabccbccceba.......',
        '..abbbabddbdfdefba......',
        '..abbbabcccbcccba.......',
        '...abbaabbdccbba........',
        '...aa...abbbbba.........',
        '.........aaaaa..........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'moonlight_ray',
      name: '달빛 가오리',
      rarity: 'epic',
      minCm: 55,
      maxCm: 110,
      condition: { time: ['night'], weather: ['clear'] },
      conditionLabel: '출현: 밤 + 맑음',
      desc: '달빛이 비치는 고요한 밤, 넓은 날개로 수면 아래를 미끄러지듯 유영한다.',
      palette: {
        a: '#1a2747',
        b: '#4868a8',
        c: '#99c4ff',
        d: '#eef7ff',
        e: '#0e1424',
        f: '#7ef9ff',
      },
      sprite: [
        '........................',
        '............aaa.........',
        '..........aabcca........',
        '........aabccddca.......',
        '......aabccddddccba.....',
        '..aaaaabccddfddfecba....',
        '.abbccccdddddddddcba....',
        '..aaaaabccddddccba......',
        '......aabccddccba.......',
        '........aabccba.........',
        '..........aaaa..........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'abyssal_angler',
      name: '심해 아귀',
      rarity: 'epic',
      minCm: 45,
      maxCm: 90,
      condition: { time: ['night'] },
      conditionLabel: '출현: 밤',
      desc: '밤에만 수면 가까이 올라와 이마의 발광 초롱으로 먹이를 유인한다.',
      palette: {
        a: '#120d24',
        b: '#322254',
        c: '#5a3d8c',
        d: '#fff066',
        e: '#0a0714',
        f: '#ffffff',
        g: '#ff4f79',
      },
      sprite: [
        '................aaaa....',
        '...............aa..aa...',
        '........aaaaa..a....dd..',
        '......aabbbbbbba....ff..',
        '..aa.abbbccccbbba.......',
        '.abbaabcccegcccbba......',
        '.abbbabcccfccccccba.....',
        '.abbbabbbbbbbbaafba.....',
        '..aa..abbbbbbaafaa......',
        '.......aaaaaaafba.......',
        '........aaaaaaa.........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'raincloud_puffer',
      name: '비구름 복어',
      rarity: 'rare',
      minCm: 18,
      maxCm: 34,
      condition: { weather: ['rain'] },
      conditionLabel: '출현: 비',
      desc: '빗방울이 떨어지면 몽실몽실한 구름처럼 배를 빵빵하게 부풀리는 복어.',
      palette: {
        a: '#2b3e54',
        b: '#6989ab',
        c: '#b8d4ed',
        d: '#f4faff',
        e: '#101824',
        f: '#ffffff',
      },
      sprite: [
        '........................',
        '..........a.a.a.........',
        '........aabbbbba........',
        '......aabcccccccba......',
        '.....abccbbbbbbceba.....',
        '...aaabccbbbbbbbefba....',
        '..abbabddddddddddcba....',
        '..abbbaddddddddddba.....',
        '...aaaabddddddddba......',
        '.......aabbbbbbaa.......',
        '.........a.a.a..........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'thunder_eel',
      name: '천둥 장어',
      rarity: 'epic',
      minCm: 60,
      maxCm: 125,
      condition: { weather: ['rain'] },
      conditionLabel: '출현: 비',
      desc: '빗줄기가 내리는 날 몸에 띤 전기로 수면을 번쩍이게 만드는 날렵한 장어.',
      palette: {
        a: '#122938',
        b: '#22526e',
        c: '#3988ad',
        d: '#ffe44d',
        e: '#0b1821',
        f: '#ffffff',
      },
      sprite: [
        '........................',
        '........................',
        '........................',
        '......aaaa........aaaa..',
        '....aabddbaa....aabebaa.',
        '..aabccddccbaaaabcccefba',
        '.abbccbccddccbbccddcccba',
        '..aaabbbccddccbbddccbaa.',
        '.....aaaabccddccbbaaa...',
        '.........aaaaaaaa.......',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
    {
      id: 'storm_dragon',
      name: '폭풍룡',
      rarity: 'legendary',
      minCm: 110,
      maxCm: 210,
      condition: { time: ['night'], weather: ['rain'] },
      conditionLabel: '출현: 밤 + 비',
      desc: '폭풍우 치는 밤에만 번개와 함께 모습을 드러내는 창공과 심해의 지배자.',
      palette: {
        a: '#0c1c3b',
        b: '#1e4a8a',
        c: '#3bb4ff',
        d: '#ffe44d',
        e: '#071024',
        f: '#e8ffff',
        g: '#98f5ff',
      },
      sprite: [
        '.............dd..dd.....',
        '......aaaaaa.d.ad.a.....',
        '.....addddddaabccba.....',
        '..dd.abccgccccbbceba....',
        '.adbaabccgccgcccefba....',
        '.abbabcccggggggggcba.d..',
        '.adbbacccgccgccccba.d...',
        '.abbabggbbbbbbbbgba.d...',
        '..dd..abggddddggba......',
        '......aa.aaaaaa.aa......',
        '.........dddddd.........',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
      ],
    },
  ];

  // =========================================================================
  // DOM Elements
  // =========================================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const gameStage = document.getElementById('game-stage');
  const statusBanner = document.getElementById('status-banner');
  const statusText = document.getElementById('status-text');
  const statusSubtext = document.getElementById('status-subtext');
  const feedbackToast = document.getElementById('feedback-toast');

  const totalCatchesEl = document.getElementById('total-catches-value');
  const collectionProgressEl = document.getElementById('collection-progress-value');
  const envBtn = document.getElementById('env-btn');
  const envIconCanvas = document.getElementById('env-icon-canvas');
  const envLabel = document.getElementById('env-label');

  const muteBtn = document.getElementById('mute-btn');
  const muteIcon = document.getElementById('mute-icon');
  const muteLabel = document.getElementById('mute-label');

  const encyclopediaBtn = document.getElementById('encyclopedia-btn');
  const encyclopediaModal = document.getElementById('encyclopedia-modal');
  const encyclopediaCloseBtn = document.getElementById('encyclopedia-close-btn');
  const encyclopediaSummary = document.getElementById('encyclopedia-summary');
  const encyclopediaGrid = document.getElementById('encyclopedia-grid');
  const resetRecordsBtn = document.getElementById('reset-records-btn');

  const resetConfirmModal = document.getElementById('reset-confirm-modal');
  const resetCancelBtn = document.getElementById('reset-cancel-btn');
  const resetConfirmBtn = document.getElementById('reset-confirm-btn');

  const catchModal = document.getElementById('catch-modal');
  const catchFishCanvas = document.getElementById('catch-fish-canvas');
  const catchRarityBadge = document.getElementById('catch-rarity-badge');
  const catchGoldenBadge = document.getElementById('catch-golden-badge');
  const catchNewBadge = document.getElementById('catch-new-badge');
  const catchRecordBadge = document.getElementById('catch-record-badge');
  const catchFishName = document.getElementById('catch-fish-name');
  const catchFishDesc = document.getElementById('catch-fish-desc');
  const catchFishSize = document.getElementById('catch-fish-size');
  const catchReactionTime = document.getElementById('catch-reaction-time');
  const catchBonusNote = document.getElementById('catch-bonus-note');
  const catchCloseBtn = document.getElementById('catch-close-btn');

  // =========================================================================
  // Persistent Save Data (localStorage)
  // =========================================================================
  function createDefaultSave() {
    return {
      totalCatches: 0,
      muted: false,
      timeOfDay: 'day',
      weather: 'clear',
      attemptCount: 0,
      caught: {},
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      const validTime = TIME_ORDER.includes(parsed.timeOfDay) ? parsed.timeOfDay : 'day';
      const validWeather = parsed.weather === 'rain' ? 'rain' : 'clear';
      return {
        totalCatches: Number(parsed.totalCatches) || 0,
        muted: Boolean(parsed.muted),
        timeOfDay: validTime,
        weather: validWeather,
        attemptCount: Math.max(0, Number(parsed.attemptCount) || 0),
        caught: parsed.caught && typeof parsed.caught === 'object' ? parsed.caught : {},
      };
    } catch {
      return createDefaultSave();
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch {
      // Ignore storage quota or private mode failures gracefully.
    }
  }

  const saveData = loadSave();

  // =========================================================================
  // Retro 8-Bit Sound Engine (Web Audio API)
  // =========================================================================
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.noiseBuffer = null;
      this.rainBuffer = null;
      this.rainSource = null;
      this.rainGain = null;
    }

    ensureContext() {
      if (saveData.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.noiseBuffer && this.ctx) {
        const sampleRate = this.ctx.sampleRate;
        const length = Math.floor(sampleRate * 0.45);
        const buffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buffer;
      }
      if (!this.rainBuffer && this.ctx) {
        const sampleRate = this.ctx.sampleRate;
        const length = Math.floor(sampleRate * 1.6);
        const buffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.08 * white) / 1.08;
          data[i] = lastOut * 2.2;
        }
        this.rainBuffer = buffer;
      }
      return this.ctx;
    }

    syncRainAmbience(isRaining) {
      if (saveData.muted || !isRaining) {
        if (this.rainSource) {
          try {
            this.rainSource.stop();
            this.rainSource.disconnect();
          } catch {
            // Ignore already-stopped nodes.
          }
          this.rainSource = null;
          this.rainGain = null;
        }
        return;
      }

      if (!this.ctx || this.rainSource) return;
      const ctxAudio = this.ensureContext();
      if (!ctxAudio || !this.rainBuffer) return;

      const src = ctxAudio.createBufferSource();
      src.buffer = this.rainBuffer;
      src.loop = true;

      const filter = ctxAudio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, ctxAudio.currentTime);
      filter.Q.setValueAtTime(0.6, ctxAudio.currentTime);

      const gain = ctxAudio.createGain();
      gain.gain.setValueAtTime(0.032, ctxAudio.currentTime);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctxAudio.destination);
      src.start();

      this.rainSource = src;
      this.rainGain = gain;
    }

    tone(type, startFreq, endFreq, duration, volume, delay = 0) {
      const ctxAudio = this.ensureContext();
      if (!ctxAudio) return;

      const t0 = ctxAudio.currentTime + delay;
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, t0);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
      }

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    splashNoise(duration, volume, filterFreq = 1100, delay = 0) {
      const ctxAudio = this.ensureContext();
      if (!ctxAudio || !this.noiseBuffer) return;

      const t0 = ctxAudio.currentTime + delay;
      const src = ctxAudio.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctxAudio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, t0);
      filter.Q.setValueAtTime(1.4, t0);

      const gain = ctxAudio.createGain();
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctxAudio.destination);
      src.start(t0);
      src.stop(t0 + duration + 0.02);
    }

    playCast() {
      // Whip whoosh + water plop when bobber lands
      this.tone('triangle', 260, 620, 0.14, 0.12, 0);
      this.tone('sine', 420, 170, 0.1, 0.14, 0.25);
      this.splashNoise(0.14, 0.11, 900, 0.26);
      this.syncRainAmbience(saveData.weather === 'rain');
    }

    playGoldenCast() {
      this.playCast();
      // Crystalline sparkle chime for golden bobber
      const chimeNotes = [1046.5, 1318.5, 1567.98, 2093.0];
      chimeNotes.forEach((freq, idx) => {
        this.tone('triangle', freq, freq * 1.02, 0.14, 0.1, 0.04 + idx * 0.06);
      });
    }

    playNibble() {
      // Soft percussive tap on the water
      this.tone('square', 540, 340, 0.045, 0.06, 0);
      this.tone('triangle', 220, 140, 0.05, 0.07, 0.02);
    }

    playBite() {
      // Deep plunge + bright alert chime
      this.tone('square', 784, 1175, 0.11, 0.14, 0);
      this.tone('square', 1175, 1568, 0.13, 0.13, 0.08);
      this.tone('sine', 240, 85, 0.22, 0.16, 0.02);
      this.splashNoise(0.28, 0.18, 1300, 0.02);
    }

    playCatch(rarity) {
      this.splashNoise(0.22, 0.14, 1500, 0);
      const baseNotes = [523.25, 659.25, 783.99, 1046.5];
      baseNotes.forEach((freq, idx) => {
        this.tone('square', freq, freq, 0.11, 0.11, 0.05 + idx * 0.08);
      });
      if (rarity === 'epic' || rarity === 'legendary') {
        this.tone('triangle', 1318.5, 1567.98, 0.22, 0.13, 0.38);
      }
    }

    playFail() {
      this.tone('sawtooth', 310, 210, 0.12, 0.1, 0);
      this.tone('sawtooth', 210, 125, 0.22, 0.11, 0.11);
    }
  }

  const audio = new RetroAudio();

  // =========================================================================
  // Game State & Particles
  // =========================================================================
  let gameState = STATE.IDLE;
  let stateEnteredAt = performance.now();
  let nextEventAt = 0;
  let fakeBitesRemaining = 0;
  let isGoldenBobber = false;
  let shakeUntil = 0;
  let shakeMagnitude = 3;
  let toastTimeout = null;

  const ripples = [];
  const splashes = [];
  const sparkles = [];
  const clouds = [
    { x: 18, y: 10, w: 22, speed: 1.6 },
    { x: 76, y: 16, w: 28, speed: 1.1 },
    { x: 132, y: 8, w: 18, speed: 1.9 },
  ];

  const raindrops = Array.from({ length: 30 }, () => ({
    x: Math.random() * LOGICAL_W,
    y: Math.random() * LOGICAL_H,
    speed: 95 + Math.random() * 35,
  }));

  const nightStars = Array.from({ length: 22 }, (_, idx) => ({
    x: (idx * 37 + 7) % LOGICAL_W,
    y: 2 + ((idx * 13) % (HORIZON_Y - 10)),
    phase: idx * 1.1,
  }));

  // Static scenic water shimmer seeds
  const shimmerSeeds = Array.from({ length: 24 }, (_, idx) => ({
    x: (idx * 29 + 11) % LOGICAL_W,
    y: HORIZON_Y + 4 + ((idx * 17) % (LOGICAL_H - HORIZON_Y - 8)),
    len: 3 + (idx % 5),
    phase: idx * 0.9,
    speed: 0.9 + (idx % 4) * 0.35,
  }));

  function spawnRipple(x, y, maxRadius, speed, color = '#bdeaff') {
    ripples.push({
      x,
      y,
      r: 2,
      maxR: maxRadius,
      speed,
      color,
    });
  }

  function spawnSplash(x, y, count, power = 1, colorMode = 'water') {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = (18 + Math.random() * 28) * power;
      const color = colorMode === 'golden'
        ? (i % 2 === 0 ? '#fff59d' : '#ffd32a')
        : (i % 3 === 0 ? '#ffffff' : '#9fe7ff');
      splashes.push({
        x: x + (Math.random() * 4 - 2),
        y: y - 1,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.38 + Math.random() * 0.25,
        maxLife: 0.62,
        color,
      });
    }
  }

  function spawnSparkle(cx, cy, spread = 11) {
    sparkles.push({
      x: cx + (Math.random() * 2 - 1) * spread,
      y: cy + (Math.random() * 2 - 1) * spread,
      vy: -6 - Math.random() * 8,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      kind: Math.random() < 0.45 ? 'cross' : 'dot',
      color: Math.random() < 0.5 ? '#fff8b8' : '#ffd32a',
    });
  }

  // =========================================================================
  // Gameplay Loop & Timing
  // =========================================================================
  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function showToast(message, isSuccess = false, duration = 1250) {
    clearTimeout(toastTimeout);
    feedbackToast.textContent = message;
    feedbackToast.classList.remove('hidden', 'success');
    if (isSuccess) {
      feedbackToast.classList.add('success');
    }
    toastTimeout = setTimeout(() => {
      feedbackToast.classList.add('hidden');
    }, duration);
  }

  function updateStatusBanner() {
    if (gameState === STATE.IDLE) {
      statusBanner.classList.remove('hidden', 'subtle');
      statusText.textContent = '클릭해서 낚시찌 던지기';
      statusSubtext.textContent = '마우스 클릭 또는 SPACE';
    } else if (gameState === STATE.CASTING) {
      statusBanner.classList.remove('hidden');
      statusBanner.classList.add('subtle');
      statusText.textContent = isGoldenBobber ? '✨ 황금 찌를 던지는 중!' : '찌를 던지는 중...';
    } else if (gameState === STATE.WAITING || gameState === STATE.FAKE_BITE) {
      statusBanner.classList.remove('hidden');
      statusBanner.classList.add('subtle');
      statusText.textContent = isGoldenBobber ? '✨ 황금 찌! 입질을 기다리는 중...' : '입질을 기다리는 중...';
    } else if (gameState === STATE.BITE) {
      statusBanner.classList.remove('hidden');
      statusBanner.classList.add('subtle');
      statusText.textContent = isGoldenBobber ? '✨ 대물 입질! 지금 당겨라!!' : '지금 당겨라!!';
    } else {
      statusBanner.classList.add('hidden');
    }
  }

  function advanceEnvironmentIfNeeded() {
    saveData.attemptCount += 1;
    if (saveData.attemptCount % ATTEMPTS_PER_PHASE === 0) {
      const curIdx = TIME_ORDER.indexOf(saveData.timeOfDay);
      saveData.timeOfDay = TIME_ORDER[(curIdx + 1) % TIME_ORDER.length];
      saveData.weather = Math.random() < RAIN_CHANCE ? 'rain' : 'clear';
      updateEnvUI();
      audio.syncRainAmbience(saveData.weather === 'rain');

      const timeLabel = TIME_LABELS[saveData.timeOfDay];
      const weatherText = saveData.weather === 'rain' ? '빗방울이 내린다...' : '하늘이 맑아졌다.';
      showToast(`${timeLabel} · ${weatherText}`, true, 1600);
    }
    persistSave();
  }

  function enterIdle() {
    gameState = STATE.IDLE;
    isGoldenBobber = false;
    stateEnteredAt = performance.now();
    updateStatusBanner();
  }

  function startCast() {
    const now = performance.now();
    advanceEnvironmentIfNeeded();

    isGoldenBobber = Math.random() < GOLDEN_BOBBER_CHANCE;
    gameState = STATE.CASTING;
    stateEnteredAt = now;
    nextEventAt = now + CAST_DURATION_MS;

    if (isGoldenBobber) {
      audio.playGoldenCast();
      for (let i = 0; i < 6; i++) {
        spawnSparkle(BOBBER_X, 58, 12);
      }
    } else {
      audio.playCast();
    }
    updateStatusBanner();
  }

  function beginWaiting() {
    const now = performance.now();
    gameState = STATE.WAITING;
    stateEnteredAt = now;
    fakeBitesRemaining = 1 + Math.floor(Math.random() * 3); // 1 to 3 fake nibbles
    nextEventAt = now + randRange(1050, 2100);
    spawnRipple(BOBBER_X, WATER_Y + 1, 16, 20, '#d7f4ff');
    spawnSplash(BOBBER_X, WATER_Y, 5, 0.55);
    updateStatusBanner();
  }

  function triggerFakeBite(now) {
    gameState = STATE.FAKE_BITE;
    stateEnteredAt = now;
    nextEventAt = now + FAKE_BITE_DURATION_MS;
    fakeBitesRemaining -= 1;
    audio.playNibble();
    spawnRipple(BOBBER_X, WATER_Y + 1, 11, 15, '#9ed9f6');
    updateStatusBanner();
  }

  function triggerRealBite(now) {
    gameState = STATE.BITE;
    stateEnteredAt = now;
    nextEventAt = now + BITE_WINDOW_MS;
    audio.playBite();
    spawnRipple(BOBBER_X, WATER_Y + 2, 28, 30, '#ffffff');
    spawnRipple(BOBBER_X, WATER_Y + 2, 18, 24, '#8ee8ff');
    spawnSplash(BOBBER_X, WATER_Y, 14, 1.15);
    updateStatusBanner();
  }

  function isFishEligible(fish, timeOfDay, weather) {
    if (!fish.condition) return true;
    if (fish.condition.time && !fish.condition.time.includes(timeOfDay)) return false;
    if (fish.condition.weather && !fish.condition.weather.includes(weather)) return false;
    return true;
  }

  function pickWeightedFish(candidates) {
    // Give conditional species higher weight when their environment matches.
    const weighted = candidates.map((f) => ({
      fish: f,
      w: f.condition ? 2.6 : 1,
    }));
    const total = weighted.reduce((sum, item) => sum + item.w, 0);
    let r = Math.random() * total;
    for (const item of weighted) {
      r -= item.w;
      if (r <= 0) return item.fish;
    }
    return candidates[candidates.length - 1];
  }

  function rollFishCatch(reactionMs, goldenActive) {
    // Faster reaction increases chance of rare+ fish & boosts size slightly.
    const speedRatio = Math.max(0, Math.min(1, 1 - (reactionMs - 180) / 1100));

    const weights = goldenActive
      ? {
          common: 0, // Golden bobber excludes common tier
          rare: 52 - 10 * speedRatio,
          epic: 34 + 5 * speedRatio,
          legendary: 14 + 5 * speedRatio,
        }
      : {
          common: RARITY_META.common.baseWeight - 22 * speedRatio,
          rare: RARITY_META.rare.baseWeight + 10 * speedRatio,
          epic: RARITY_META.epic.baseWeight + 7 * speedRatio,
          legendary: RARITY_META.legendary.baseWeight + 5 * speedRatio,
        };

    const eligible = FISH_CATALOG.filter((f) => isFishEligible(f, saveData.timeOfDay, saveData.weather));

    // Only keep rarity tiers that have at least one eligible fish in current env
    const activeTiers = ['common', 'rare', 'epic', 'legendary'].filter(
      (tier) => weights[tier] > 0 && eligible.some((f) => f.rarity === tier)
    );

    const totalWeight = activeTiers.reduce((sum, tier) => sum + weights[tier], 0);
    let roll = Math.random() * totalWeight;
    let chosenRarity = activeTiers[0] || 'common';

    for (const tier of activeTiers) {
      roll -= weights[tier];
      if (roll <= 0) {
        chosenRarity = tier;
        break;
      }
    }

    const candidates = eligible.filter((f) => f.rarity === chosenRarity);
    const fish = pickWeightedFish(candidates);

    const baseRatio = (Math.random() + Math.random()) / 2;
    const rawCm = fish.minCm + baseRatio * (fish.maxCm - fish.minCm);
    const sizeBonusMultiplier = 1 + speedRatio * 0.14 + (goldenActive ? 0.2 : 0);
    const finalCm = Number((rawCm * sizeBonusMultiplier).toFixed(1));

    return {
      fish,
      sizeCm: finalCm,
      reactionMs,
      hasSpeedBonus: speedRatio >= 0.45,
      isGoldenCatch: goldenActive,
    };
  }

  function handleSuccessCatch(now) {
    const reactionMs = Math.max(40, Math.round(now - stateEnteredAt));
    const goldenActive = isGoldenBobber;
    const result = rollFishCatch(reactionMs, goldenActive);
    const { fish, sizeCm, hasSpeedBonus, isGoldenCatch } = result;

    shakeMagnitude = goldenActive ? 4 : 3;
    shakeUntil = now + (goldenActive ? GOLDEN_SHAKE_DURATION_MS : SHAKE_DURATION_MS);

    if (goldenActive) {
      spawnRipple(BOBBER_X, WATER_Y + 2, 38, 38, '#ffd32a');
      spawnRipple(BOBBER_X, WATER_Y + 2, 26, 32, '#ffffff');
      spawnSplash(BOBBER_X, WATER_Y, 26, 1.55, 'golden');
      for (let i = 0; i < 10; i++) {
        spawnSparkle(BOBBER_X, WATER_Y - 6, 16);
      }
    } else {
      spawnRipple(BOBBER_X, WATER_Y + 2, 32, 34, '#ffffff');
      spawnSplash(BOBBER_X, WATER_Y, 18, 1.35);
    }

    audio.playCatch(goldenActive && fish.rarity === 'rare' ? 'epic' : fish.rarity);

    const prevRecord = saveData.caught[fish.id];
    const isNewSpecies = !prevRecord;
    const isNewSizeRecord = !prevRecord || sizeCm > prevRecord.maxSize;

    saveData.totalCatches += 1;
    saveData.caught[fish.id] = {
      count: (prevRecord ? prevRecord.count : 0) + 1,
      maxSize: prevRecord ? Math.max(prevRecord.maxSize, sizeCm) : sizeCm,
    };
    persistSave();
    updateHudStats();

    gameState = STATE.CATCH_RESULT;
    updateStatusBanner();
    showCatchModal({
      fish,
      sizeCm,
      reactionMs,
      hasSpeedBonus,
      isGoldenCatch,
      isNewSpecies,
      isNewSizeRecord,
    });
  }

  function handleEarlyMiss() {
    audio.playFail();
    spawnSplash(BOBBER_X, WATER_Y, 6, 0.7);
    showToast('놓쳤다!', false, 1200);
    enterIdle();
  }

  function handleEscapeMiss() {
    audio.playFail();
    spawnRipple(BOBBER_X, WATER_Y + 1, 20, 18, '#8ab4d8');
    showToast('물고기가 도망갔다!', false, 1400);
    enterIdle();
  }

  function handleAction() {
    if (!encyclopediaModal.classList.contains('hidden')) {
      return;
    }
    if (!catchModal.classList.contains('hidden')) {
      closeCatchModal();
      return;
    }

    const now = performance.now();

    if (gameState === STATE.IDLE) {
      startCast();
    } else if (gameState === STATE.WAITING || gameState === STATE.FAKE_BITE) {
      handleEarlyMiss();
    } else if (gameState === STATE.BITE) {
      handleSuccessCatch(now);
    }
  }

  // =========================================================================
  // Pixel Art Fish Sprite Renderer
  // =========================================================================
  function drawFishSprite(targetCtx, fish, options = {}) {
    const {
      offsetX = 0,
      offsetY = 0,
      scale = 1,
      silhouette = false,
      silhouetteColor = '#050910',
    } = options;

    const rows = fish.sprite;
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        targetCtx.fillStyle = silhouette ? silhouetteColor : (fish.palette[ch] || '#ffffff');
        targetCtx.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale);
      }
    }
  }

  // =========================================================================
  // UI Modals & HUD Updates
  // =========================================================================
  function updateHudStats() {
    const discoveredCount = Object.keys(saveData.caught).length;
    totalCatchesEl.textContent = String(saveData.totalCatches);
    collectionProgressEl.textContent = `${discoveredCount}/${FISH_CATALOG.length}`;
  }

  function drawEnvIcon() {
    const eCtx = envIconCanvas.getContext('2d');
    eCtx.imageSmoothingEnabled = false;
    eCtx.clearRect(0, 0, 16, 16);

    const isRain = saveData.weather === 'rain';
    const time = saveData.timeOfDay;

    if (time === 'day') {
      // Sun pixel icon
      eCtx.fillStyle = isRain ? '#d4b448' : '#ffd452';
      eCtx.fillRect(5, 3, 6, 6);
      eCtx.fillRect(4, 4, 8, 4);
      eCtx.fillStyle = '#fff5a8';
      eCtx.fillRect(6, 4, 3, 3);
      if (!isRain) {
        eCtx.fillStyle = '#ffd452';
        eCtx.fillRect(7, 1, 2, 1);
        eCtx.fillRect(7, 10, 2, 1);
        eCtx.fillRect(2, 5, 1, 2);
        eCtx.fillRect(13, 5, 1, 2);
      }
    } else if (time === 'sunset') {
      // Warm horizon + setting half sun
      eCtx.fillStyle = '#ff7b47';
      eCtx.fillRect(4, 4, 8, 4);
      eCtx.fillRect(5, 3, 6, 1);
      eCtx.fillStyle = '#ffd166';
      eCtx.fillRect(6, 5, 4, 3);
      eCtx.fillStyle = '#9d4edd';
      eCtx.fillRect(2, 8, 12, 2);
    } else {
      // Crescent moon + tiny star
      eCtx.fillStyle = '#ffe680';
      eCtx.fillRect(5, 2, 5, 8);
      eCtx.fillRect(4, 3, 7, 6);
      eCtx.fillStyle = '#131c36';
      eCtx.fillRect(7, 2, 4, 6);
      eCtx.fillRect(8, 3, 4, 4);
      eCtx.fillStyle = '#ffffff';
      eCtx.fillRect(12, 3, 1, 1);
      eCtx.fillRect(3, 9, 1, 1);
    }

    if (isRain) {
      // Cloud cap + falling cyan raindrops
      eCtx.fillStyle = '#9dbbd4';
      eCtx.fillRect(3, 7, 10, 3);
      eCtx.fillRect(5, 6, 6, 1);
      eCtx.fillStyle = '#5ee6eb';
      eCtx.fillRect(4, 11, 1, 3);
      eCtx.fillRect(8, 12, 1, 3);
      eCtx.fillRect(11, 11, 1, 2);
    }
  }

  function updateEnvUI() {
    envLabel.textContent = `${TIME_LABELS[saveData.timeOfDay]} · ${WEATHER_LABELS[saveData.weather]}`;
    envBtn.classList.toggle('is-sunset', saveData.timeOfDay === 'sunset');
    envBtn.classList.toggle('is-night', saveData.timeOfDay === 'night');
    envBtn.classList.toggle('is-rain', saveData.weather === 'rain');
    drawEnvIcon();
  }

  function cycleEnvironmentManual() {
    const idx = ENV_COMBOS.findIndex(
      (c) => c.time === saveData.timeOfDay && c.weather === saveData.weather
    );
    const next = ENV_COMBOS[(idx + 1) % ENV_COMBOS.length];
    saveData.timeOfDay = next.time;
    saveData.weather = next.weather;
    persistSave();
    updateEnvUI();
    audio.ensureContext();
    audio.syncRainAmbience(saveData.weather === 'rain');
    showToast(`${TIME_LABELS[saveData.timeOfDay]} · ${WEATHER_LABELS[saveData.weather]}`, true, 1100);
  }

  function updateMuteUI() {
    if (saveData.muted) {
      muteIcon.textContent = '🔇';
      muteLabel.textContent = '소리 끔';
      muteBtn.classList.add('is-muted');
    } else {
      muteIcon.textContent = '🔊';
      muteLabel.textContent = '소리 켬';
      muteBtn.classList.remove('is-muted');
    }
  }

  function showCatchModal({ fish, sizeCm, reactionMs, hasSpeedBonus, isGoldenCatch, isNewSpecies, isNewSizeRecord }) {
    const rarity = RARITY_META[fish.rarity];
    catchRarityBadge.textContent = rarity.label;
    catchRarityBadge.className = `rarity-badge ${rarity.className}`;

    catchGoldenBadge.classList.toggle('hidden', !isGoldenCatch);
    catchNewBadge.classList.toggle('hidden', !isNewSpecies);
    catchRecordBadge.classList.toggle('hidden', isNewSpecies || !isNewSizeRecord);

    catchFishName.textContent = fish.name;
    catchFishDesc.textContent = fish.desc;
    catchFishSize.textContent = `${sizeCm.toFixed(1)} cm`;
    catchReactionTime.textContent = `${(reactionMs / 1000).toFixed(2)}s`;
    catchBonusNote.classList.toggle('hidden', !hasSpeedBonus);

    const spriteCtx = catchFishCanvas.getContext('2d');
    spriteCtx.imageSmoothingEnabled = false;
    spriteCtx.clearRect(0, 0, catchFishCanvas.width, catchFishCanvas.height);
    drawFishSprite(spriteCtx, fish, { scale: 1 });

    catchModal.classList.remove('hidden');
  }

  function closeCatchModal() {
    catchModal.classList.add('hidden');
    enterIdle();
  }

  function renderEncyclopedia() {
    const discoveredCount = Object.keys(saveData.caught).length;
    encyclopediaSummary.textContent = `발견 ${discoveredCount} / ${FISH_CATALOG.length}종 · 총 ${saveData.totalCatches}마리 낚음`;

    encyclopediaGrid.innerHTML = '';

    for (const fish of FISH_CATALOG) {
      const record = saveData.caught[fish.id];
      const isCaught = Boolean(record);
      const rarity = RARITY_META[fish.rarity];

      const card = document.createElement('article');
      card.className = `fish-entry ${isCaught ? 'caught' : 'uncaught'}`;

      const visualCol = document.createElement('div');
      visualCol.className = 'entry-visual-col';

      const spriteBox = document.createElement('div');
      spriteBox.className = 'entry-sprite-box';
      if (!isCaught) {
        spriteBox.style.background = '#1a2c44';
      }

      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = 24;
      spriteCanvas.height = 16;
      spriteCanvas.className = 'entry-sprite-canvas';
      const sCtx = spriteCanvas.getContext('2d');
      sCtx.imageSmoothingEnabled = false;
      drawFishSprite(sCtx, fish, {
        silhouette: !isCaught,
        silhouetteColor: '#050910',
      });
      spriteBox.appendChild(spriteCanvas);
      visualCol.appendChild(spriteBox);

      if (!isCaught) {
        const condHint = document.createElement('span');
        condHint.className = 'entry-condition-hint';
        condHint.textContent = fish.conditionLabel || '출현: 상시';
        visualCol.appendChild(condHint);
      }

      const info = document.createElement('div');
      info.className = 'entry-info';

      const topRow = document.createElement('div');
      topRow.className = 'entry-top-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'entry-name';
      nameEl.textContent = isCaught ? fish.name : '???';

      const badge = document.createElement('span');
      badge.className = `rarity-badge ${rarity.className}`;
      badge.textContent = rarity.label;

      topRow.appendChild(nameEl);
      topRow.appendChild(badge);
      info.appendChild(topRow);

      if (isCaught) {
        const stats = document.createElement('div');
        stats.className = 'entry-stats';
        stats.innerHTML = `<span>최대 <strong>${record.maxSize.toFixed(1)} cm</strong></span><span>획득 <strong>${record.count}회</strong></span>`;
        info.appendChild(stats);

        const hoverTip = document.createElement('span');
        hoverTip.className = 'entry-hover-tip';
        hoverTip.textContent = fish.conditionLabel ? `${fish.conditionLabel} · 클릭/마우스로 설명 보기` : '클릭/마우스로 설명 보기';
        info.appendChild(hoverTip);

        const desc = document.createElement('p');
        desc.className = 'entry-desc';
        desc.textContent = fish.desc;
        info.appendChild(desc);

        card.addEventListener('click', () => {
          card.classList.toggle('is-desc-open');
        });
      } else {
        const hint = document.createElement('p');
        hint.className = 'entry-desc';
        hint.textContent = `미발견 · ${rarity.label} 등급 어종 (${fish.minCm}~${fish.maxCm}cm급)`;
        info.appendChild(hint);
      }

      card.appendChild(visualCol);
      card.appendChild(info);
      encyclopediaGrid.appendChild(card);
    }
  }

  function openEncyclopedia() {
    renderEncyclopedia();
    encyclopediaModal.classList.remove('hidden');
  }

  function closeEncyclopedia() {
    closeResetConfirmModal();
    encyclopediaModal.classList.add('hidden');
  }

  function openResetConfirmModal() {
    resetConfirmModal.classList.remove('hidden');
  }

  function closeResetConfirmModal() {
    resetConfirmModal.classList.add('hidden');
  }

  function resetAllRecords() {
    saveData.totalCatches = 0;
    saveData.attemptCount = 0;
    saveData.caught = {};
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
    if (saveData.muted || saveData.timeOfDay !== 'day' || saveData.weather !== 'clear') {
      persistSave();
    }
    updateHudStats();
    renderEncyclopedia();
    closeResetConfirmModal();
    showToast('기록과 도감을 초기화했습니다.', true, 1400);
  }

  // =========================================================================
  // Pixel Canvas Scene Rendering (160x120)
  // =========================================================================
  const ENV_THEMES = {
    day: {
      sky: [
        { y: 0, h: 10, color: '#1b3554' },
        { y: 10, h: 9, color: '#274d73' },
        { y: 19, h: 8, color: '#3b6d94' },
        { y: 27, h: 6, color: '#5890b0' },
        { y: 33, h: 5, color: '#87b7c9' },
      ],
      water: [
        { y: 38, h: 6, color: '#4583a3' },
        { y: 44, h: 10, color: '#2d688a' },
        { y: 54, h: 14, color: '#205173' },
        { y: 68, h: 18, color: '#173e5c' },
        { y: 86, h: 18, color: '#112f49' },
        { y: 104, h: 16, color: '#0c2338' },
      ],
      cloudTop: '#c9e0ea',
      cloudBot: '#9ac0d4',
      shore: '#20404d',
      horizonHi: '#a5d7e8',
      horizonLo: '#65a2bf',
      shimmerTop: '#65acc9',
      shimmerBot: '#3a799c',
    },
    sunset: {
      sky: [
        { y: 0, h: 10, color: '#2d1c4a' },
        { y: 10, h: 9, color: '#582969' },
        { y: 19, h: 8, color: '#9c3b5b' },
        { y: 27, h: 6, color: '#d96b43' },
        { y: 33, h: 5, color: '#f5b062' },
      ],
      water: [
        { y: 38, h: 6, color: '#9e5363' },
        { y: 44, h: 10, color: '#6b3b5e' },
        { y: 54, h: 14, color: '#472d54' },
        { y: 68, h: 18, color: '#2e2245' },
        { y: 86, h: 18, color: '#1f1836' },
        { y: 104, h: 16, color: '#141026' },
      ],
      cloudTop: '#f7b286',
      cloudBot: '#b85c6b',
      shore: '#2b192e',
      horizonHi: '#ffd085',
      horizonLo: '#c96f6b',
      shimmerTop: '#e0896b',
      shimmerBot: '#7a4970',
    },
    night: {
      sky: [
        { y: 0, h: 10, color: '#070c1c' },
        { y: 10, h: 9, color: '#0c152e' },
        { y: 19, h: 8, color: '#132145' },
        { y: 27, h: 6, color: '#1b2f59' },
        { y: 33, h: 5, color: '#263f6e' },
      ],
      water: [
        { y: 38, h: 6, color: '#1a3357' },
        { y: 44, h: 10, color: '#132645' },
        { y: 54, h: 14, color: '#0f1e38' },
        { y: 68, h: 18, color: '#0b172b' },
        { y: 86, h: 18, color: '#081121' },
        { y: 104, h: 16, color: '#050b17' },
      ],
      cloudTop: '#364d73',
      cloudBot: '#213352',
      shore: '#080e1a',
      horizonHi: '#789ed4',
      horizonLo: '#385785',
      shimmerTop: '#3b649c',
      shimmerBot: '#213e69',
    },
  };

  function drawDitherBand(y, colorTop, colorBottom) {
    for (let x = 0; x < LOGICAL_W; x++) {
      ctx.fillStyle = (x % 2 === 0) ? colorBottom : colorTop;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function drawPixelLine(x0, y0, x1, y1, color) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);

    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;

    ctx.fillStyle = color;
    while (true) {
      ctx.fillRect(ix0, iy0, 1, 1);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  function drawPixelEllipse(cx, cy, rx, ry, color) {
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const irx = Math.max(1, Math.round(rx));
    const iry = Math.max(1, Math.round(ry));
    const steps = Math.max(16, irx * 4);

    ctx.fillStyle = color;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = icx + Math.round(Math.cos(a) * irx);
      const py = icy + Math.round(Math.sin(a) * iry);
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function drawBackground(timeSec) {
    const theme = ENV_THEMES[saveData.timeOfDay] || ENV_THEMES.day;
    const isRain = saveData.weather === 'rain';

    // Sky bands
    for (let i = 0; i < theme.sky.length; i++) {
      const band = theme.sky[i];
      ctx.fillStyle = band.color;
      ctx.fillRect(0, band.y, LOGICAL_W, band.h);
      if (i > 0) {
        drawDitherBand(band.y, theme.sky[i - 1].color, band.color);
      }
    }

    // Night moon & twinkling stars
    if (saveData.timeOfDay === 'night') {
      for (const st of nightStars) {
        const twinkle = Math.sin(timeSec * 2.6 + st.phase);
        if (isRain && twinkle < 0.3) continue;
        ctx.fillStyle = twinkle > 0.4 ? '#fff9cc' : '#85a2d6';
        ctx.fillRect(st.x, st.y, 1, 1);
      }

      if (!isRain) {
        // Pixel crescent moon at top-left sky
        const mx = 26;
        const my = 10;
        ctx.fillStyle = '#fff0a6';
        ctx.fillRect(mx, my, 6, 8);
        ctx.fillRect(mx - 1, my + 1, 8, 6);
        ctx.fillStyle = theme.sky[1].color;
        ctx.fillRect(mx + 2, my, 5, 6);
        ctx.fillRect(mx + 3, my + 1, 5, 4);
      }
    }

    // Sunset warm sun disc near horizon
    if (saveData.timeOfDay === 'sunset' && !isRain) {
      ctx.fillStyle = '#ffdf85';
      ctx.fillRect(75, HORIZON_Y - 7, 10, 7);
      ctx.fillRect(74, HORIZON_Y - 5, 12, 5);
      ctx.fillStyle = '#fff5bd';
      ctx.fillRect(77, HORIZON_Y - 5, 6, 4);
    }

    // Soft pixel clouds (darker when raining)
    for (const c of clouds) {
      const cx = Math.floor(c.x);
      ctx.fillStyle = isRain ? '#49617a' : theme.cloudTop;
      ctx.fillRect(cx + 3, c.y, c.w - 6, 3);
      ctx.fillRect(cx, c.y + 2, c.w, 3);
      ctx.fillStyle = isRain ? '#334659' : theme.cloudBot;
      ctx.fillRect(cx + 1, c.y + 4, c.w - 2, 1);
    }

    // Subtle rain overcast haze over sky
    if (isRain) {
      ctx.fillStyle = 'rgba(18, 28, 42, 0.28)';
      ctx.fillRect(0, 0, LOGICAL_W, HORIZON_Y);
    }

    // Distant shoreline silhouette & reeds
    ctx.fillStyle = theme.shore;
    ctx.fillRect(0, HORIZON_Y - 3, 24, 3);
    ctx.fillRect(134, HORIZON_Y - 2, 26, 2);
    for (let x = 2; x < 22; x += 4) {
      const h = 4 + ((x * 3) % 4);
      ctx.fillRect(x, HORIZON_Y - h, 1, h);
    }
    for (let x = 138; x < 158; x += 4) {
      const h = 3 + ((x * 5) % 4);
      ctx.fillRect(x, HORIZON_Y - h, 1, h);
    }

    // Water gradient bands
    for (let i = 0; i < theme.water.length; i++) {
      const band = theme.water[i];
      ctx.fillStyle = band.color;
      ctx.fillRect(0, band.y, LOGICAL_W, band.h);
      if (i > 0) {
        drawDitherBand(band.y, theme.water[i - 1].color, band.color);
      }
    }

    if (isRain) {
      ctx.fillStyle = 'rgba(12, 22, 36, 0.18)';
      ctx.fillRect(0, HORIZON_Y, LOGICAL_W, LOGICAL_H - HORIZON_Y);
    }

    // Horizon reflection line
    for (let x = 0; x < LOGICAL_W; x += 2) {
      const wave = Math.sin(timeSec * 1.8 + x * 0.22);
      ctx.fillStyle = wave > 0.2 ? theme.horizonHi : theme.horizonLo;
      ctx.fillRect(x, HORIZON_Y, 1, 1);
    }

    // Animated water surface shimmers
    for (const s of shimmerSeeds) {
      const drift = Math.sin(timeSec * s.speed + s.phase) * 4;
      const pulse = Math.sin(timeSec * 2.2 + s.phase);
      if (pulse > -0.2) {
        const sx = Math.round(s.x + drift);
        const sy = s.y + (pulse > 0.55 ? 1 : 0);
        ctx.fillStyle = s.y < 60 ? theme.shimmerTop : theme.shimmerBot;
        ctx.fillRect(sx, sy, s.len, 1);
      }
    }
  }

  // Pixel bobber rendered with waterline submersion clipping (classic or golden)
  function drawBobber(bx, by, submergedWaterY, isInWater, golden = false) {
    const x = Math.round(bx);
    const y = Math.round(by);

    const drawPixel = (px, py, color) => {
      if (isInWater && py > submergedWaterY) {
        return;
      }
      ctx.fillStyle = color;
      ctx.fillRect(px, py, 1, 1);
    };

    // Antenna tip
    drawPixel(x, y - 10, golden ? '#ffffff' : '#ffd452');
    drawPixel(x, y - 9, golden ? '#fff59d' : '#ff9f43');
    drawPixel(x, y - 8, golden ? '#5e3c00' : '#1b2638');
    drawPixel(x, y - 7, golden ? '#5e3c00' : '#1b2638');
    drawPixel(x, y - 6, golden ? '#8c5a00' : '#394b66');

    const rows = golden
      ? [
          { dy: -5, spans: [[-2, 2, '#5e3c00']] },
          { dy: -4, spans: [[-3, -3, '#5e3c00'], [-2, 1, '#ffd32a'], [2, 2, '#d48806'], [3, 3, '#5e3c00']] },
          { dy: -3, spans: [[-4, -4, '#5e3c00'], [-3, -2, '#fff9c4'], [-1, 1, '#ffd32a'], [2, 3, '#d48806'], [4, 4, '#5e3c00']] },
          { dy: -2, spans: [[-4, -4, '#5e3c00'], [-3, -2, '#ffffff'], [-1, 2, '#ffd32a'], [3, 3, '#c47b00'], [4, 4, '#5e3c00']] },
          { dy: -1, spans: [[-4, -4, '#5e3c00'], [-3, 1, '#ffbe0b'], [2, 3, '#b86b00'], [4, 4, '#5e3c00']] },
          { dy: 0, spans: [[-4, -4, '#5e3c00'], [-3, 1, '#f59f00'], [2, 3, '#a65c00'], [4, 4, '#5e3c00']] },
          { dy: 1, spans: [[-4, -4, '#5e3c00'], [-3, -2, '#fff5b8'], [-1, 1, '#ffe066'], [2, 3, '#d48806'], [4, 4, '#5e3c00']] },
          { dy: 2, spans: [[-4, -4, '#5e3c00'], [-3, -2, '#fff5b8'], [-1, 1, '#ffd32a'], [2, 3, '#b86b00'], [4, 4, '#5e3c00']] },
          { dy: 3, spans: [[-3, -3, '#5e3c00'], [-2, 1, '#f59f00'], [2, 2, '#995400'], [3, 3, '#5e3c00']] },
          { dy: 4, spans: [[-2, -2, '#5e3c00'], [-1, 1, '#c47b00'], [2, 2, '#5e3c00']] },
          { dy: 5, spans: [[-1, 1, '#5e3c00']] },
        ]
      : [
          { dy: -5, spans: [[-2, 2, '#1b2638']] },
          { dy: -4, spans: [[-3, -3, '#1b2638'], [-2, 1, '#e63946'], [2, 2, '#a81d2a'], [3, 3, '#1b2638']] },
          { dy: -3, spans: [[-4, -4, '#1b2638'], [-3, -2, '#ff7582'], [-1, 1, '#e63946'], [2, 3, '#a81d2a'], [4, 4, '#1b2638']] },
          { dy: -2, spans: [[-4, -4, '#1b2638'], [-3, -2, '#ff9aa3'], [-1, 2, '#e63946'], [3, 3, '#a81d2a'], [4, 4, '#1b2638']] },
          { dy: -1, spans: [[-4, -4, '#1b2638'], [-3, 1, '#e63946'], [2, 3, '#9e1925'], [4, 4, '#1b2638']] },
          { dy: 0, spans: [[-4, -4, '#1b2638'], [-3, 1, '#d62839'], [2, 3, '#8f1722'], [4, 4, '#1b2638']] },
          { dy: 1, spans: [[-4, -4, '#1b2638'], [-3, -2, '#ffffff'], [-1, 1, '#e9f2fa'], [2, 3, '#b5c8db'], [4, 4, '#1b2638']] },
          { dy: 2, spans: [[-4, -4, '#1b2638'], [-3, -2, '#ffffff'], [-1, 1, '#dce8f5'], [2, 3, '#9fb6cc'], [4, 4, '#1b2638']] },
          { dy: 3, spans: [[-3, -3, '#1b2638'], [-2, 1, '#dce8f5'], [2, 2, '#94acc4'], [3, 3, '#1b2638']] },
          { dy: 4, spans: [[-2, -2, '#1b2638'], [-1, 1, '#b5c8db'], [2, 2, '#1b2638']] },
          { dy: 5, spans: [[-1, 1, '#1b2638']] },
        ];

    for (const row of rows) {
      const py = y + row.dy;
      for (const [dx0, dx1, col] of row.spans) {
        for (let dx = dx0; dx <= dx1; dx++) {
          drawPixel(x + dx, py, col);
        }
      }
    }

    if (isInWater) {
      const foamY = Math.round(submergedWaterY);
      const halfW = Math.abs(foamY - y) <= 2 ? 4 : 3;
      ctx.fillStyle = golden ? '#fff5b8' : '#d7f4ff';
      ctx.fillRect(x - halfW, foamY, halfW * 2 + 1, 1);

      if (foamY - y < 4) {
        ctx.fillStyle = 'rgba(13, 34, 56, 0.45)';
        ctx.fillRect(x - 3, foamY + 2, 7, 2);
      }
    }
  }

  function drawExclamationIcon(cx, cy, timeSec) {
    const bounce = Math.round(Math.sin(timeSec * 22) * 2);
    const x = Math.round(cx);
    const y = Math.round(cy + bounce);

    // Speech/alert badge background
    ctx.fillStyle = '#101926';
    ctx.fillRect(x - 5, y - 9, 10, 14);
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(x - 4, y - 8, 8, 12);
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(x - 4, y - 8, 8, 2);

    // Pixel '!' glyph
    ctx.fillStyle = '#d62839';
    ctx.fillRect(x - 1, y - 6, 2, 6);
    ctx.fillRect(x - 1, y + 1, 2, 2);
  }

  function updateSimulation(now, dt) {
    // Cloud drift
    for (const c of clouds) {
      c.x += c.speed * dt;
      if (c.x > LOGICAL_W + 6) {
        c.x = -c.w - 4;
      }
    }

    // Ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.r += r.speed * dt;
      if (r.r >= r.maxR) {
        ripples.splice(i, 1);
      }
    }

    // Splashes
    for (let i = splashes.length - 1; i >= 0; i--) {
      const p = splashes[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt; // pixel gravity
      p.life -= dt;
      if (p.life <= 0) {
        splashes.splice(i, 1);
      }
    }

    // Golden bobber sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) {
        sparkles.splice(i, 1);
      }
    }
    if (isGoldenBobber && (gameState === STATE.CASTING || gameState === STATE.WAITING || gameState === STATE.FAKE_BITE || gameState === STATE.BITE)) {
      if (Math.random() < 7.5 * dt) {
        spawnSparkle(BOBBER_X, WATER_Y - 4, 12);
      }
    }

    // Raindrops & frequent rain ripples
    if (saveData.weather === 'rain') {
      for (const drop of raindrops) {
        drop.x -= 18 * dt;
        drop.y += drop.speed * dt;
        if (drop.y > LOGICAL_H) {
          drop.y = -4;
          drop.x = Math.random() * (LOGICAL_W + 20);
        }
        if (drop.x < -2) {
          drop.x += LOGICAL_W + 16;
        }
      }
      if (Math.random() < 11 * dt) {
        const rx = 8 + Math.random() * (LOGICAL_W - 16);
        const ry = HORIZON_Y + 6 + Math.random() * (LOGICAL_H - HORIZON_Y - 12);
        spawnRipple(rx, ry, 7 + Math.random() * 5, 16, '#7cbbe0');
      }
    }

    // State timers
    if (gameState === STATE.CASTING && now >= nextEventAt) {
      beginWaiting();
    } else if (gameState === STATE.WAITING && now >= nextEventAt) {
      if (fakeBitesRemaining > 0) {
        triggerFakeBite(now);
      } else {
        triggerRealBite(now);
      }
    } else if (gameState === STATE.FAKE_BITE && now >= nextEventAt) {
      gameState = STATE.WAITING;
      stateEnteredAt = now;
      nextEventAt = now + (fakeBitesRemaining > 0 ? randRange(950, 1850) : randRange(900, 1950));
      updateStatusBanner();
    } else if (gameState === STATE.BITE) {
      if (now >= nextEventAt) {
        handleEscapeMiss();
      } else if (Math.random() < 0.25) {
        spawnSplash(BOBBER_X, WATER_Y + 1, 1, 0.7, isGoldenBobber ? 'golden' : 'water');
      }
    }
  }

  function renderFrame(now) {
    const timeSec = now / 1000;
    const theme = ENV_THEMES[saveData.timeOfDay] || ENV_THEMES.day;

    // Screen shake offset on successful hook
    let shakeX = 0;
    let shakeY = 0;
    if (now < shakeUntil) {
      shakeX = Math.round((Math.random() * 2 - 1) * shakeMagnitude);
      shakeY = Math.round((Math.random() * 2 - 1) * Math.max(2, shakeMagnitude - 1));
    }

    ctx.fillStyle = theme.sky[0].color;
    ctx.fillRect(0, 0, LOGICAL_W, HORIZON_Y);
    ctx.fillStyle = theme.water[theme.water.length - 1].color;
    ctx.fillRect(0, HORIZON_Y, LOGICAL_W, LOGICAL_H - HORIZON_Y);

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Background sky & animated water
    drawBackground(timeSec);

    // 2. Ripples on water surface
    for (const r of ripples) {
      const progress = r.r / r.maxR;
      if (progress > 0.75 && Math.floor(timeSec * 20) % 2 === 0) continue;
      drawPixelEllipse(r.x, r.y, r.r, r.r * 0.38, r.color);
    }

    // 3. Compute bobber position & state
    let bx = BOBBER_X;
    let by = WATER_Y;
    let isInWater = true;

    if (gameState === STATE.IDLE || gameState === STATE.CATCH_RESULT) {
      bx = BOBBER_X + Math.sin(timeSec * 1.9) * 2;
      by = 54 + Math.sin(timeSec * 2.6) * 1.5;
      isInWater = false;
    } else if (gameState === STATE.CASTING) {
      const t = Math.max(0, Math.min(1, (now - stateEnteredAt) / CAST_DURATION_MS));
      const ease = 1 - Math.pow(1 - t, 2);
      bx = BOBBER_X + (1 - ease) * 18;
      const startY = 44;
      by = startY + (WATER_Y - startY) * ease - Math.sin(t * Math.PI) * 16;
      isInWater = t > 0.92;
    } else if (gameState === STATE.WAITING) {
      by = WATER_Y + Math.sin(timeSec * 3.1) * 1.1;
      bx = BOBBER_X + Math.sin(timeSec * 1.3) * 0.6;
    } else if (gameState === STATE.FAKE_BITE) {
      const t = Math.max(0, Math.min(1, (now - stateEnteredAt) / FAKE_BITE_DURATION_MS));
      const dip = Math.sin(t * Math.PI) * 2.6;
      by = WATER_Y + dip;
      bx = BOBBER_X + Math.sin(t * Math.PI * 5) * 1.2;
    } else if (gameState === STATE.BITE) {
      const t = (now - stateEnteredAt) / 1000;
      by = WATER_Y + 8.5 + Math.sin(t * 28) * 1.6;
      bx = BOBBER_X + Math.sin(t * 22) * 1.4;
    }

    // 4. Fishing line from rod tip down to bobber top tip
    const lineEndX = bx;
    const lineEndY = by - 10;
    const lineColor = isGoldenBobber ? '#ffe885' : (gameState === STATE.BITE ? '#e9f4ff' : '#cbe3f7');
    if (gameState === STATE.BITE) {
      drawPixelLine(ROD_TIP_X, ROD_TIP_Y, lineEndX, lineEndY, lineColor);
    } else {
      const midX = (ROD_TIP_X + lineEndX) * 0.5 + 3;
      const midY = (ROD_TIP_Y + lineEndY) * 0.5 + 6;
      drawPixelLine(ROD_TIP_X, ROD_TIP_Y, midX, midY, lineColor);
      drawPixelLine(midX, midY, lineEndX, lineEndY, lineColor);
    }

    // 5. Bobber (clipped cleanly at WATER_Y when floating/submerged)
    drawBobber(bx, by, WATER_Y, isInWater, isGoldenBobber);

    // 6. Golden sparkles around bobber
    for (const sp of sparkles) {
      const sx = Math.round(sp.x);
      const sy = Math.round(sp.y);
      ctx.fillStyle = sp.color;
      if (sp.kind === 'cross' && sp.life > 0.16) {
        ctx.fillRect(sx - 1, sy, 3, 1);
        ctx.fillRect(sx, sy - 1, 1, 3);
      } else {
        ctx.fillRect(sx, sy, 1, 1);
      }
    }

    // 7. Splash particles
    for (const p of splashes) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }

    // 8. Raindrops layer
    if (saveData.weather === 'rain') {
      ctx.fillStyle = '#9dd9f3';
      for (const drop of raindrops) {
        const dx = Math.round(drop.x);
        const dy = Math.round(drop.y);
        ctx.fillRect(dx, dy, 1, 2);
        ctx.fillRect(dx - 1, dy + 2, 1, 1);
      }
    }

    // 9. Pixel '!' alert icon on real bite
    if (gameState === STATE.BITE) {
      drawExclamationIcon(BOBBER_X, WATER_Y - 22, timeSec);
    }

    ctx.restore();
  }

  let lastFrameTime = performance.now();
  function mainLoop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    updateSimulation(now, dt);
    renderFrame(now);
    requestAnimationFrame(mainLoop);
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================
  gameStage.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    handleAction();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) {
        handleAction();
      }
    } else if (e.code === 'Escape') {
      if (!resetConfirmModal.classList.contains('hidden')) {
        closeResetConfirmModal();
      } else if (!encyclopediaModal.classList.contains('hidden')) {
        closeEncyclopedia();
      } else if (!catchModal.classList.contains('hidden')) {
        closeCatchModal();
      }
    }
  });

  envBtn.addEventListener('click', () => {
    cycleEnvironmentManual();
    envBtn.blur();
  });

  muteBtn.addEventListener('click', () => {
    saveData.muted = !saveData.muted;
    persistSave();
    updateMuteUI();
    if (!saveData.muted) {
      audio.ensureContext();
    }
    audio.syncRainAmbience(saveData.weather === 'rain');
    muteBtn.blur();
  });

  encyclopediaBtn.addEventListener('click', () => {
    openEncyclopedia();
    encyclopediaBtn.blur();
  });

  encyclopediaCloseBtn.addEventListener('click', closeEncyclopedia);
  encyclopediaModal.addEventListener('click', (e) => {
    if (e.target === encyclopediaModal) {
      closeEncyclopedia();
    }
  });

  resetRecordsBtn.addEventListener('click', () => {
    openResetConfirmModal();
    resetRecordsBtn.blur();
  });

  resetCancelBtn.addEventListener('click', closeResetConfirmModal);
  resetConfirmBtn.addEventListener('click', resetAllRecords);
  resetConfirmModal.addEventListener('click', (e) => {
    if (e.target === resetConfirmModal) {
      closeResetConfirmModal();
    }
  });

  catchCloseBtn.addEventListener('click', closeCatchModal);
  catchModal.addEventListener('click', (e) => {
    if (e.target === catchModal) {
      closeCatchModal();
    }
  });

  // =========================================================================
  // Initialize
  // =========================================================================
  updateEnvUI();
  updateHudStats();
  updateMuteUI();
  updateStatusBanner();
  requestAnimationFrame(mainLoop);
})();
