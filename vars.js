const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const DIFFICULTIES = {
    'training': { id: 0, cps: 0.16, startLevel:  0, minLevel: 0, consTime: 4.00, scorePow: 1.0 },
    'easy':     { id: 1, cps: 1.00, startLevel:  2, minLevel: 0, consTime: 1.50, scorePow: 1.1 },
    'normal':   { id: 2, cps: 1.80, startLevel:  5, minLevel: 0, consTime: 1.00, scorePow: 1.2 },
    'advanced': { id: 3, cps: 3.00, startLevel:  7, minLevel: 1, consTime: 0.85, scorePow: 1.4 },
    'hard':     { id: 4, cps: 4.50, startLevel:  9, minLevel: 1, consTime: 0.70, scorePow: 1.7 },
    'expert':   { id: 5, cps: 6.25, startLevel: 11, minLevel: 2, consTime: 0.55, scorePow: 2.1 },
    'insane':   { id: 6, cps: 9.00, startLevel: 13, minLevel: 3, consTime: 0.40, scorePow: 2.5 },
    'lunatic':  { id: 7, cps: 13.5, startLevel: 16, minLevel: 4, consTime: 0.30, scorePow: 3.0 },
};

const inputJapanese = {
    "、": [","], "。": ["."], "ー":["-", "~", "_"], "！":["!"], "？":["?"],
    "あ": ["a"], "い": ["i", "yi"], "う": ["u", "wu"], "え": ["e"], "お": ["o"],
    "か": ["ka", "ca"], "き": ["ki"], "く": ["ku", "cu", "qu"], "け": ["ke"], "こ": ["ko", "co"],
    "さ": ["sa"], "し": ["shi", "si", "ci"], "す": ["su"], "せ": ["se", "ce"], "そ": ["so"],
    "た": ["ta"], "ち": ["chi", "ti"], "つ": ["tsu", "tu"], "て": ["te"], "と": ["to"],
    "な": ["na"], "に": ["ni"], "ぬ": ["nu"], "ね": ["ne"], "の": ["no"],
    "は": ["ha"], "ひ": ["hi"], "ふ": ["fu", "hu"], "へ": ["he"], "ほ": ["ho"],
    "ま": ["ma"], "み": ["mi"], "む": ["mu"], "め": ["me"], "も": ["mo"],
    "や": ["ya"], "ゆ": ["yu"], "よ": ["yo"],
    "ら": ["ra"], "り": ["ri"], "る": ["ru"], "れ": ["re"], "ろ": ["ro"],
    "わ": ["wa"], "を": ["wo"], "ん": ["n", "nn", "n'", "xn"],
    "が": ["ga"], "ぎ": ["gi"], "ぐ": ["gu"], "げ": ["ge"], "ご": ["go"],
    "ざ": ["za"], "じ": ["ji", "zi"], "ず": ["zu"], "ぜ": ["ze"], "ぞ": ["zo"],
    "だ": ["da"], "ぢ": ["di"], "づ": ["du", "dzu"], "で": ["de"], "ど": ["do"],
    "ば": ["ba"], "び": ["bi"], "ぶ": ["bu"], "べ": ["be"], "ぼ": ["bo"],
    "ぱ": ["pa"], "ぴ": ["pi"], "ぷ": ["pu"], "ぺ": ["pe"], "ぽ": ["po"],
    "ゔ": ["vu"], "いぇ": ["ye"],
    "うぃ": ["wi", "whi", "wyi"], "うぇ": ["we", "whe", "wye"], "うぉ": ["who"],
    "ゔぁ": ["va"], "ゔぃ": ["vi", "vyi"], "ゔぇ": ["ve", "vye"], "ゔぉ": ["vo"],
    "ゔゃ": ["vya"], "ゔゅ": ["vyu"], "ゔょ": ["vyo"],
    "くぁ": ["qa", "qwa", "kwa"], "くぃ": ["qi", "qwi", "qyi"], "くぅ": ["qwu"], "くぇ": ["qe", "qwe", "qye"], "くぉ": ["qo", "qwo"],
    "ぐぁ": ["gwa"], "ぐぃ": ["gwi"], "ぐぅ": ["gwu"], "ぐぇ": ["gwe"], "ぐぉ": ["gwo"],
    "しぃ": ["syi"], "じぃ": ["zyi", "jyi"],
    "すぁ": ["swa"], "すぃ": ["swi"], "すぅ": ["swu"], "すぇ": ["swe"], "すぉ": ["swo"],
    "ずぁ": ["zwa"], "ずぃ": ["zwi"], "ずぅ": ["zwu"], "ずぇ": ["zwe"], "ずぉ": ["zwo"],
    "ちぃ": ["tyi", "cyi"], "ぢぃ": ["dyi"],
    "つぁ": ["tsa"], "つぃ": ["tsi"], "つぇ": ["tse"], "つぉ": ["tso"],
    "てぃ": ["thi"], "てぇ": ["the"], "てゅ": ["thu"], "とぅ": ["twu"],
    "でぃ": ["dhi"], "でぇ": ["dhe"], "でゅ": ["dhu"], "どぅ": ["dwu"],
    "ふぁ": ["fa", "fwa", "hwa"], "ふぃ": ["fi", "fwi", "fyi", "hwi"],
    "ふぇ": ["fe", "fwe", "fye", "hwe"], "ふぉ": ["fo", "fwo", "hwo"], "ふゅ": ["fyu", "hyu"],
    "きゃ": ["kya"], "きゅ": ["kyu"], "きょ": ["kyo"], "きぇ": ["kye"],
    "ぎゃ": ["gya"], "ぎゅ": ["gyu"], "ぎょ": ["gyo"], "ぎぇ": ["gye"],
    "しゃ": ["sha", "sya"], "しゅ": ["shu", "syu"], "しょ": ["sho", "syo"], "しぇ": ["she", "sye"],
    "じゃ": ["ja", "jya", "zya"], "じゅ": ["ju", "jyu", "zyu"], "じょ": ["jo", "jyo", "zyo"], "じぇ": ["je", "jye", "zye"],
    "ちゃ": ["cha", "tya", "cya"], "ちゅ": ["chu", "tyu", "cyu"], "ちょ": ["cho", "tyo", "cyo"], "ちぇ": ["che", "tye", "cye"],
    "ぢゃ": ["dya"], "ぢゅ": ["dyu"], "ぢょ": ["dyo"], "ぢぇ": ["dye"],
    "にゃ": ["nya"], "にゅ": ["nyu"], "にょ": ["nyo"], "にぇ": ["nye"],
    "ひゃ": ["hya"], "ひゅ": ["hyu"], "ひょ": ["hyo"], "ひぇ": ["hye"],
    "びゃ": ["bya"], "びゅ": ["byu"], "びょ": ["byo"], "びぇ": ["bye"],
    "ぴゃ": ["pya"], "ぴゅ": ["pyu"], "ぴょ": ["pyo"], "ぴぇ": ["pye"],
    "みゃ": ["mya"], "みゅ": ["myu"], "みょ": ["myo"], "みぇ": ["mye"],
    "りゃ": ["rya"], "りゅ": ["ryu"], "りょ": ["ryo"], "りぇ": ["rye"],
    "ぁ": ["xa", "la"], "ぃ": ["xi", "li"], "ぅ": ["xu", "lu"], "ぇ": ["xe", "le"], "ぉ": ["xo", "lo"],
    "ゃ": ["xya", "lya"], "ゅ": ["xyu", "lyu"], "ょ": ["xyo", "lyo"],
    "っ": ["xtu", "ltu", "xtsu", "ltsu"], "ゎ": ["xwa", "lwa"],
    "ゕ": ["xka", "lka"], "ゖ": ["xke", "lke"],
    "ゐ": ["wi"], "ゑ": ["we"],
};

const texts = {
    uiLanguage: ["UI language", "UI言語"],
    leaderboard: ["Leaderboard", "ランキング"],
    closeLeaderboard: ["Close leaderboard", "ランキングを閉じる"],
    language: ["Language", "言語"],
    difficulty: ["Difficulty", "難易度"],
    difficultyTitle: ["Difficulty:", "難易度："],
    training: ["Training", "練習"],
    easy: ["Easy", "簡単"],
    normal: ["Normal", "普通"],
    advanced: ["Advanced", "上級"],
    hard: ["Hard", "難しい"],
    expert: ["Expert", "熟練"],
    insane: ["Insane", "狂気"],
    lunatic: ["Lunatic", "やばい"],
    target: ["Target:", "目標："],
    highScore: ["High Score", "ハイスコア"],
    statistics: ["Statistics", "統計"],
    playTime: ["Play time", "プレイ時間"],
    totalQuestions: ["Total questions", "総問題数"],
    maxCps: ["Max CPS", "最大CPS"],
    averageCps: ["Average CPS", "平均CPS"],
    totalCharacters: ["Total Characters", "総入力文字数"],
    totalMistakes: ["Total Mistakes", "総ミス数"],
    maxCombo: ["Max Combo", "最大コンボ"],
    reset: ["RESET", "リセット"],
    bestRecords: ["Best Records", "最高記録"],
    accuracy: ["Accuracy", "正確性"],
    speed: ["Speed", "速度"],
    versionHistory: ["Version history", "バージョン履歴"],
    closeVersion: ["Close version history", "バージョン履歴を閉じる"],
    versions: ["Versions", "バージョン"],
    namePlaceholder: ["Enter your Name", "名前を入力"],
    randomName: ["Generate a random name", "ランダムな名前を生成"],
    difficultyNormal: ["Difficulty : Normal", "難易度：ノーマル"],
    difficultyAria: ["Difficulty", "難易度"],
    accuracyFocusOff: ["Accuracy Focus : Off", "正確性重視：オフ"],
    accuracyFocusOn: ["Accuracy Focus : On", "正確性重視：オン"],
    speedFocusOff: ["Speed Focus : Off", "速度重視：オフ"],
    speedFocusOn: ["Speed Focus : On", "速度重視：オン"],
    accuracyFocus: ["#Accuracy Focus", "#正確性重視"],
    speedFocus: ["#Speed Focus", "#速度重視"],
    typingLanguage: ["Typing language", "入力言語"],
    startGame: ["Start Game", "ゲーム開始"],
    youDied: ["You died!", "死んだンゴ"],
    score: ["Score:", "スコア："],
    level: ["Level:", "レベル："],
    levelShort: ["Lvl.", "レベル"],
    killedBy: ["Killed by:", "死因: "],
    sendScore: ["Send Score", "スコア送信"],
    retry: ["Retry", "リトライ"],
    menu: ["Menu", "メニュー"],
    levelLabel: ["Level:", "レベル："],
    target: ["Target:", "目標："],
    health: ["Health", "体力"],
    statsGrowth: [
        "XP is earned based on your score, and levels up when a certain amount is reached. Higher player level increases the combo multipliers & overall score power.",
        "XPはスコアに応じて獲得、一定量到達でレベルアップ。プレイヤーレベルが上がるとコンボ倍率とスコア全体が強化される。"
    ],
    unlockedCombos: ["",""],
    comboMultiplier: ["{comboLvl} Combo multiplier will be", "第{comboLvl}コンボ倍率は"],
    comboMultiplierDetail: ["Applies every {comboStep} combo after {comboThr}.", "{comboThr}コンボ以降、{comboStep}コンボごとに適用。"],
    overallScorePower: ["Overall score will be powered by", "スコア全体の倍率は"],
    totalChars: ["Total Chars", "総入力文字数"],
    avgCps: ["Avg CPS", "平均CPS"],
    mistakes: ["Mistakes", "ミス"],
    time: ["Time", "時間"],
    leaderboardDifficultyLabel: ["Difficulty", "難易度"],
    leaderboardRefresh: ["Refresh leaderboard", "ランキングを更新"],
    switchToLight: ["Switch to light mode", "ライトモードに切り替え"],
    switchToDark: ["Switch to dark mode", "ダークモードに切り替え"],
    noRecord: ["No record", "記録なし"],
    recordScore: ["Score:", "スコア: "],
    recordLevel: ["Lvl:", "レベル: "],
    recordTime: ["Time:", "時間: "],
    recordChars: ["Chars:", "文字数: "],
    recordMistakes: ["Mistakes:", "ミス数: "],
    recordAccuracy: ["Acc:", "正確性: "],
    loading: ["Loading", "読み込み中"],
    maxLevelReached: ["Max level reached!", "レベルが最大に到達"],
    confirmDelete: ["Are you sure you want to delete all records?", "すべての記録を削除する"],
    confirmReally: ["REALLY???", "正気ですか"],
    recordsDeleted: ["Records deleted.", "記録を削除しました"],
    standardRule: ["Standard typing rules apply.", "標準ルール"],
    accuracySpeedRule: ["You'll be killed immediately when something goes wrong.", "失敗は許されない。"],
    accuracyRule: ["You have long life but will fall if you make a mistake.", "あなたは長い命を持っているが、過ちを犯せば滅亡する。"],
    speedRule: ["To make the most of your short life, don't be afraid of failure.", "限られた人生を最大限に活かすために、失敗を恐れてはいけない。"],
    trainingDescription: ["For typing practice, very slow", "タイピング練習向けの超低速モード"],
    easyDescription: ["Casual pace for beginners", "初心者向けの速度"],
    normalDescription: ["Standard challenge for regular players", "標準的難易度"],
    advancedDescription: ["For expert typists who wants more challenge", "標準では物足りなくなった熟練者向け"],
    hardDescription: ["Intense pace for experienced typists", "達人向けのハイペースな難易度"],
    expertDescription: ["Extreme challenge for typing experts", "極限"],
    insaneDescription: ["Unforgiving speed for true masters", "真の猛者へ向ける容赦なき速度"],
    lunaticDescription: ["This is the hardest difficulty level; the sane ones are the first to die.", "これは最高難易度; 正気のやつから先に死ぬ。"],
    startingLevel: ["Starting Level:", "開始レベル: "],
    accuracyFocus: ["#Accuracy Focus", "#精度"],
    speedFocus: ["#Speed Focus", "#速度"],
    difficultyTitle: ["Difficulty:", "難易度: "],
    combo: ["COMBO:", "コンボ: "],
    scoreBonus: ["Score bonus", "スコアボーナス"],
    tooManyMistakes: ["Too many mistakes!", "うお"],
    timesUp: ["You're too slow!", "うお"],
    gameGo: ["GO!", "初め"],
    leaderboardUnavailable: [
        "There is no leaderboard for this difficulty. Play on Normal, Hard, or Insane!",
        "この難易度にはランキングがありません (普通/難しい/狂気の通常モードのみ)"
    ],
    randomNameLeaderboardUnavailable: [
        "Random names may contain inappropriate terms and this feature is now at risk of being doomed. Can't submit your score if you use their name. Please create your cool name!",
        "ランダム生成される名前に不適切な言葉が含まれる可能性があることで、これらが絶滅の危機に瀕しています。あなたの名前は絶滅危惧のため、スコアは送信できません。ぜひ、あなただけの素敵な名前を作成してください。"
    ],
    noRecordPeriod: ["No record.", "記録がありません。"],
    submitting: ["Submitting...", "送信中..."],
    submitAvailable: ["Submit available", "送信できます"],
    coolTime: ["Cool time:", "再送信まで："],
    failed: ["Failed", "失敗"],
    sent: ["Sent", "送信した"],
    rank: ["Rank", "順位"],
    top: ["Top", "上位"],
    totalPlayers: ["Total players", "総プレイヤー数"],
    chars: ["chars", "字"],
    empty: ["EMPTY", "データなし"],
    error: ["Error", "エラー"],
    anonymous: ["Anonymous", "不審者"],
};

function uiText(key, replacements = {}) {
    const value = texts[key];
    if (!value) {
        console.error(`Missing UI translation: ${key}`);
        return key;
    }
    return value[clang].replace(/\{([A-Za-z][A-Za-z0-9]*)\}/g, (match, name) =>
        Object.prototype.hasOwnProperty.call(replacements, name) ? replacements[name] : match
    );
}

let typingData = window.typingData || [];
let typingDataJa = window.typingDataJa || [];

let clang = 0;

//board
const LEADERBOARD_API_URL = 'https://typing.cb2104sub2.workers.dev/api/scores';
const LEADERBOARD_ALLOWED_DIFFS = ['normal', 'hard', 'insane'];

//ingame stats
let currentDifficulty = 'normal', currentWord = "", currentTyped = "", currentJapanesePartial = "", level = 0, timeLeft = 0, timeLimitBase = 0, timerInterval = null;
let sessionTypos = 0, sessionChars = 0, currentCps = 1, questionsSolved = 0, currentCombo = 0, sessionMaxCombo = 0;
let isPlaying = false, isInputLocked = true, isJaGame = false, isAccMode = false, isSpcMode = false, statsViewAcc = false, statsViewSpc = false, statsViewJa = false;
let totalCharsTyped = 0, gameStartTime = 0;
let playerIngameLevel = 1;

//Game mode settings
const accModeCpsMul = 0.70, spcModeCpsMul = 1.35, damageMistake = 12, damageMistakeAcc = 2**52, damageTimeupSpc = 2**52, damageMistakeSpc = 2, damageTimeup = 110, healSuccess = 4;
const japaneseTimeMul = 1.7;

// Combo base stats
const comboHeal = 1;

const COMBOINFOS = {
    1:  {threshold:  20, step:  1, mult: "(lvl>=2**43-1) ? 1e+15 : (Math.max(0, lvl- 0.0)** 1.621)/1e6 +1.010"},
    2:  {threshold:  32, step:  4, mult: "(lvl>=2**43-1) ? 1e+30 : (Math.max(0, lvl- 0.0)** 2.703)/1e5 +1.125"},
    3:  {threshold:  48, step:  8, mult: "(lvl>=2**43-1) ? 1e+45 : (Math.max(0, lvl- 1e3)** 3.861)/1e5 +2.000"},
    4:  {threshold:  80, step: 10, mult: "(lvl>=2**43-1) ? 1e+60 : (Math.max(0, lvl- 4e3)** 4.943)/1e4 +1.000"},
    5:  {threshold: 120, step: 15, mult: "(lvl>=2**43-1) ? 1e+75 : (Math.max(0, lvl- 1e5)** 6.102)/1e4 +1.000"},
    6:  {threshold: 160, step: 20, mult: "(lvl>=2**43-1) ? 1e+90 : (Math.max(0, lvl- 3e5)** 7.261)/1e4 +1.000"},
    7:  {threshold: 200, step: 25, mult: "(lvl>=2**43-1) ? 1e105 : (Math.max(0, lvl- 1e6)** 8.419)/1e4 +1.000"},
    8:  {threshold: 240, step: 30, mult: "(lvl>=2**43-1) ? 1e120 : (Math.max(0, lvl- 1e7)** 9.501)/1e3 +1.000"},
    9:  {threshold: 320, step: 40, mult: "(lvl>=2**43-1) ? 1e135 : (Math.max(0, lvl- 1e8)**10.660)/1e3 +1.000"},
    10: {threshold: 400, step: 50, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl- 1e9)**11.819)/1e3 +1.000"},
    11: {threshold: 480, step: 60, mult: "(lvl>=2**43-1) ? 1e165 : (Math.max(0, lvl- 2e9)**12.978)/1e3 +1.000"},
    12: {threshold: 600, step:100, mult: "(lvl>=2**43-1) ? 1e180 : (Math.max(0, lvl- 4e9)**14.060)/1e2 +1.000"},
    13: {threshold:  50, step: 50, mult: "(lvl>=2**43-1) ? 1e210 : (Math.max(0, lvl- 8e9)**16.378)/1e2 +1.000"},
    14: {threshold: 100, step: 50, mult: "(lvl>=2**43-1) ? 1e240 : (Math.max(0, lvl-16e9)**18.695)/1e2 +1.000"},
    15: {threshold: 150, step: 75, mult: "(lvl>=2**43-1) ? 1e270 : (Math.max(0, lvl-32e9)**21.015)/1e2 +1.000"},
    16: {threshold: 300, step:100, mult: "(lvl>=2**43-1) ? 1e300 : (Math.max(0, lvl-1e11)**23.339)/1e2 +1.000"},
    17: {threshold: 250, step:  1, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl-6e11)**11.770)/1e2 +1.000"},
    18: {threshold: 350, step:  1, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl-7e11)**11.774)/1e2 +1.000"},
    19: {threshold: 450, step:  1, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl-8e11)**11.702)/1e1 +1.000"},
    20: {threshold: 550, step:  1, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl-1e12)**11.711)/1e1 +1.000"},
    21: {threshold: 650, step:  1, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl-2e12)**11.766)/1e1 +1.000"},
    22: {threshold: 750, step:  1, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl-3e12)**11.830)/1e1 +1.000"},
    23: {threshold: 850, step:  1, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl-4e12)**11.906)/1e1 +1.000"},
    24: {threshold: 950, step:  1, mult: "(lvl>=2**43-1) ? 1e150 : (Math.max(0, lvl-5e12)**12.003)/1e1 +1.000"},
}

let highScore = new BigNum(0);
let maxLevel = 1;

// Global Player Stats
const maxHp = 160, MAX_PLAYER_LEVEL = 2**43-1;
let hp = maxHp;
let playerLevel = 0;
let playerXp = new BigNum(0), nextXp = new BigNum(0), statsMaxCps = 0, statsTotalChars = 0, statsTotalTypos = 0, statsTotalTime = 0, statsMaxCombo = 0, statsTotalSolved = 0;

let score = new BigNum(0);
let bestRecords = {
    'std':  { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
    'acc':  { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
    'spc':  { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
    'both': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
    'stdj': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
    'accj': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
    'spcj': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
    'botj': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
};

const LEADERBOARD_SIZE = 8;