nextXp = playerLvlXp(playerLevel);

function setRandomPlayerName() {
    const playerNameInput = document.getElementById('globalPlayerName');
    const name = generateRandomName();
    playerNameInput.value = name;
    localStorage.setItem('typingPlayerName', name);
    localStorage.setItem('isRandName', 'true');
    updateLeaderboardSubmitUI();
}

function generateRandomWordFromData() {
    const data = isJaGame ? typingDataJa : typingData;
    if (!data || data.length === 0) {
        return { Text: "LOADING", Japanese: "", Reqs: "LOADING" };
    }
    const minLevel = DIFFICULTIES[currentDifficulty].minLevel;
    const currentMaxLvl = Math.min(level, 18);

    // Calculate weights for each eligible level
    let totalWeight = 0;
    let weights = [];
    for (let i = minLevel; i <= currentMaxLvl; i++) {
        let w = (i > 11 ? 2.4 : 1) * (i + 4) ** 2;
        weights.push(w);
        totalWeight += w;
    }

    // Determine the level randomly based on weights
    let r = Math.random() * totalWeight;
    let selectedLvl = 0;
    for (let i = 0; i < weights.length; i++) {
        r -= weights[i];
        if (r <= 0) {
            selectedLvl = i + minLevel;
            break;
        }
    }

    // Extract problems of the determined level
    let pool = data.filter(d => d.Lvl === selectedLvl && d.Lvl >= minLevel && d.Lvl <= currentMaxLvl);

    if (pool.length === 0) {
        // Fall back to other eligible levels if the selected level has no problems
        pool = data.filter(d => d.Lvl >= minLevel && d.Lvl <= currentMaxLvl);
        if (pool.length === 0) return { Text: "ERROR", Japanese: "", Reqs: "ERROR" };
    }

    const item = pool[Math.floor(Math.random() * pool.length)];
    return item;
}

function saveSettings() {
    localStorage.setItem('typingDark', document.body.classList.contains('dark-mode'));
}

function loadSettings() {
    const dark = localStorage.getItem('typingDark');
    if (dark === 'false') {
        document.body.classList.remove('dark-mode');
    } else {
        document.body.classList.add('dark-mode');
    }
    updateThemeToggle();
}

function updateThemeToggle() {
    const isDark = document.body.classList.contains('dark-mode');
    const themeToggle = document.getElementById('themeToggleBtn');
    themeToggle.setAttribute('aria-checked', String(isDark));
    themeToggle.setAttribute('aria-label', uiText(isDark ? 'switchToLight' : 'switchToDark'));
    themeToggle.querySelector('[data-theme-mode="light"]').classList.toggle('selected', !isDark);
    themeToggle.querySelector('[data-theme-mode="dark"]').classList.toggle('selected', isDark);
}

function applyUiLanguage() {
    document.documentElement.lang = clang === 1 ? 'ja' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(element => {
        element.textContent = uiText(element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
        element.setAttribute('placeholder', uiText(element.dataset.i18nPlaceholder));
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
        element.setAttribute('aria-label', uiText(element.dataset.i18nAriaLabel));
    });
    document.querySelectorAll('[data-i18n-title]').forEach(element => {
        element.setAttribute('title', uiText(element.dataset.i18nTitle));
    });
    updateComboInfoDescriptions();
}

function evalComboMultiplier(info, lvl) {
    return Function('lvl', `return (${info.mult});`)(lvl);
}

function comboLevelLabel(level) {
    if (clang === 1) return String(level);
    if (level === 1) return '1st';
    if (level === 2) return '2nd';
    if (level === 3) return '3rd';
    return `${level}th`;
}

function updateComboInfoDescriptions() {
    const container = document.getElementById('comboInfoList');
    if (!container) return;

    container.replaceChildren();
    const lvl = isPlaying ? playerIngameLevel : playerLevel;

    Object.entries(COMBOINFOS)
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .forEach(([comboLvl, info]) => {
            if (evalComboMultiplier(info, lvl) < 1.001) return;

            const br = document.createElement('br');
            const label = document.createElement('span');
            label.textContent = uiText('comboMultiplier', { comboLvl: comboLevelLabel(Number(comboLvl)) }) + ' ';

            const multiplier = document.createElement('b');
            multiplier.className = 'stats-growth-value color1';
            multiplier.textContent = `x${notatVal(evalComboMultiplier(info, lvl), 3)}`;

            const detail = document.createElement('span');
            detail.textContent = ', ' + uiText('comboMultiplierDetail', {
                comboThr: info.threshold,
                comboStep: info.step
            });

            container.append(br, label, multiplier, detail);
        });
}

function setModeButtonText(buttonId, key) {
    const label = document.getElementById(buttonId).querySelector('span');
    if (label) label.textContent = uiText(key);
}

function updateUiLanguageButtons() {
    const languageButton = document.getElementById('uiLanguageToggleBtn');
    const isJapanese = clang === 1;
    document.getElementById('uiLanguageEnLabel').classList.toggle('selected', !isJapanese);
    document.getElementById('uiLanguageJaLabel').classList.toggle('selected', isJapanese);
    languageButton.setAttribute('aria-checked', String(isJapanese));
}

function loadUiLanguage() {
    const language = localStorage.getItem('typingUiLanguage');
    clang = language === 'ja' ? 1 : 0;
    applyUiLanguage();
    updateUiLanguageButtons();
}

function loadRecords() {
    // 【修正】highScoreを文字列として読み込み、BigNumに変換
    const languageSuffix = isJaGame ? 'ja' : 'en';
    const savedHighScore = isJaGame
        ? localStorage.getItem(`typingHighScore_${languageSuffix}_${currentDifficulty}`)
        : (localStorage.getItem(`typingHighScore_${languageSuffix}_${currentDifficulty}`)
            || localStorage.getItem(`typingHighScore_${currentDifficulty}`));
    highScore = savedHighScore ? new BigNum(savedHighScore) : new BigNum(0);
    maxLevel = parseInt(
        isJaGame
            ? localStorage.getItem(`typingMaxLevel_${languageSuffix}_${currentDifficulty}`)
            : (localStorage.getItem(`typingMaxLevel_${languageSuffix}_${currentDifficulty}`)
                || localStorage.getItem(`typingMaxLevel_${currentDifficulty}`))
    ) || 1;
    document.getElementById('highScoreText').innerText = notatBn(highScore, true);

    playerLevel = parseInt(localStorage.getItem('typingPlayerLevel')) || 0;
    // 【修正】playerXpを文字列として読み込み、BigNumに変換
    const savedPlayerXp = localStorage.getItem('typingPlayerXp');
    playerXp = savedPlayerXp ? new BigNum(savedPlayerXp) : new BigNum(0);
    statsMaxCps = parseFloat(localStorage.getItem('typingStatsMaxCps')) || 0;
    statsTotalChars = parseInt(localStorage.getItem('typingStatsTotalChars')) || 0;
    statsTotalTypos = parseInt(localStorage.getItem('typingStatsTotalTypos')) || 0;
    statsTotalTime = parseFloat(localStorage.getItem('typingStatsTotalTime')) || 0;
    statsMaxCombo = parseInt(localStorage.getItem('typingStatsMaxCombo')) || 0;
    statsTotalSolved = parseInt(localStorage.getItem('typingStatsTotalSolved')) || 0;

    Object.keys(bestRecords).forEach(mode => {
        const saved = localStorage.getItem(`typingBestRoundV2_${mode}`);
        if (saved) {
            const parsed = JSON.parse(saved);
            // 【修正】保存されたbestRecordsの score を BigNum に変換
            Object.keys(parsed).forEach(diff => {
                if (parsed[diff] && parsed[diff].score) {
                    if (!(parsed[diff].score instanceof BigNum)) {
                        parsed[diff].score = new BigNum(parsed[diff].score);
                    }
                }
            });
            bestRecords[mode] = parsed;
        } else if (mode === 'std') {
            // Legacy support for the old format
            const oldSaved = localStorage.getItem('typingBestRound');
            const diffs = ['training', 'easy', 'normal', 'hard', 'insane'];
            diffs.forEach(d => {
                const legacy = localStorage.getItem(`typingBestRound_${d}`);
                if (legacy) {
                    const parsed = JSON.parse(legacy);
                    if (parsed.score && !(parsed.score instanceof BigNum)) {
                        parsed.score = new BigNum(parsed.score);
                    }
                    bestRecords['std'][d] = parsed;
                }
            });
        }
    });

    updatePlayerLevelUI();
}

function minmax(min, val, max) {
    if (val < min) return min;
    if (val > max) return max;
    return val;
}

function calcComboScoreMultiplier(combo, lvl, accMode) {
    const effectiveCombo = combo * (accMode ? 2 : 1);
    let result = new BigNum(1);

    Object.values(COMBOINFOS).forEach(info => {
        const steps = Math.max(0, Math.floor((effectiveCombo - info.threshold) / info.step) + 1);
        if (steps > 0) {
            const multiplier = evalComboMultiplier(info, lvl);
            result = result.mul(new BigNum(multiplier).pow(steps));
        }
    });

    return result;
}
function calcLvScorePow(lvl) {return (lvl>=2**43-1) ? 1e6 : (1 + (lvl**.618)/100);}

function updatePlayerLevelUI() {
    const nextXp = playerLvlXp(playerLevel);
    document.getElementById('displayPlayerLevel').innerText = playerLevel;
    document.getElementById('xpText').innerText = `${notatBn(playerXp)} / ${notatBn(nextXp)} XP`;
    updateComboInfoDescriptions();
    // 【修正】playerXpを BigNum.div() で割る
    const pct = (playerXp.div(nextXp)).toNumber() * 100;
    document.getElementById('xpGaugeBar').style.width = Math.min(100, pct) + '%';
    if (playerLevel>=MAX_PLAYER_LEVEL) {
        document.getElementById('xpGaugeBar').style.background = 'linear-gradient(90deg, #ff0000, #ff7f00, #ffff00, #00ff00, #00ffff, #0000ff, #4b0082, #8f00ff, #ff00ea, #ff0000)';
        document.getElementById('xpGaugeBar').style.backgroundSize = '200% auto';
        document.getElementById('xpGaugeBar').style.animation = 'rainbow 7s linear infinite';
        document.getElementById('xpText').innerText = uiText('maxLevelReached');
    }
}

function playerLvlXp(lvl) {
    const base = new BigNum(1.6e-5*(lvl**5) + 2.0e-2*(lvl**4) + 0.25*(lvl**3) + 4*(lvl**2) + 16*lvl + 128);
    const asc  = new BigNum(1.026).pow(lvl);
    if (lvl<=4e3) {
        const pow1 = minmax(1, (lvl- 100) * 0.002, 1.30);
        const pow2 = minmax(1, (lvl- 750) * 0.001, 1.50);
        const pow3 = minmax(1, (lvl-1750) * 0.001, 1.75);
        const pow4 = minmax(1, (lvl-4000) * 0.001, 2.00);
        return new BigNum((base.mul(asc)).pow(pow1*pow2*pow3*pow4)).round()
    } else if (lvl>=MAX_PLAYER_LEVEL) {
        return new BigNum(1);
    }

    return new BigNum(((base.mul(asc)).pow(6.825))).round();
}

function getTXM(startLv, n) {
    let xpm = new BigNum(0);
    const stLv = n>1e4 ? startLv+n-1e4 : startLv;
    const rept = n>1e4 ? 1e4 : n;
    for (let i = stLv; i <= stLv+rept; i++) {
        xpm = xpm.add(playerLvlXp(i).div(playerLvlXp(startLv)));
    }
    return xpm;
}

const dr = [
  [getTXM(4200, 1e2), getTXM(MAX_PLAYER_LEVEL-1e2, 1e2), (getTXM(4200, 1e2).sub(getTXM(MAX_PLAYER_LEVEL-1e2, 1e2))).div(MAX_PLAYER_LEVEL)],
  [getTXM(4200, 1e3), getTXM(MAX_PLAYER_LEVEL-1e3, 1e3), (getTXM(4200, 1e3).sub(getTXM(MAX_PLAYER_LEVEL-1e3, 1e3))).div(MAX_PLAYER_LEVEL)],
  [getTXM(4200, 1e4), getTXM(MAX_PLAYER_LEVEL-1e4, 1e4), (getTXM(4200, 1e4).sub(getTXM(MAX_PLAYER_LEVEL-1e4, 1e4))).div(MAX_PLAYER_LEVEL)],
  [getTXM(4200, 1e5), getTXM(MAX_PLAYER_LEVEL-1e5, 1e5), (getTXM(4200, 1e5).sub(getTXM(MAX_PLAYER_LEVEL-1e5, 1e5))).div(MAX_PLAYER_LEVEL)],
  [getTXM(4200, 1e6), getTXM(MAX_PLAYER_LEVEL-1e6, 1e6), (getTXM(4200, 1e6).sub(getTXM(MAX_PLAYER_LEVEL-1e6, 1e6))).div(MAX_PLAYER_LEVEL)],
  [getTXM(4200, 1e7), getTXM(MAX_PLAYER_LEVEL-1e7, 1e7), (getTXM(4200, 1e7).sub(getTXM(MAX_PLAYER_LEVEL-1e7, 1e7))).div(MAX_PLAYER_LEVEL)],
  [getTXM(4200, 1e8), getTXM(MAX_PLAYER_LEVEL-1e8, 1e8), (getTXM(4200, 1e8).sub(getTXM(MAX_PLAYER_LEVEL-1e8, 1e8))).div(MAX_PLAYER_LEVEL)],
  [getTXM(4200, 1e9), getTXM(MAX_PLAYER_LEVEL-1e9, 1e9), (getTXM(4200, 1e9).sub(getTXM(MAX_PLAYER_LEVEL-1e9, 1e9))).div(MAX_PLAYER_LEVEL)],
  [getTXM(4200, 1e10), getTXM(MAX_PLAYER_LEVEL-1e10, 1e10), (getTXM(4200, 1e10).sub(getTXM(MAX_PLAYER_LEVEL-1e10, 1e10))).div(MAX_PLAYER_LEVEL)]
];

function addXp(amount) {
    playerXp = playerXp.add(new BigNum(amount));
    if (playerLevel>=MAX_PLAYER_LEVEL) {onMaxLevelReached(); return;};

    let diffRate;
    for (let i=8; i>=0; i--) {
        diffRate = (dr[i][1].max(dr[i][0].sub(dr[i][2].mul(playerLevel-4200)))).min(dr[i][0]);
        while (playerLevel>4200 && playerXp.compareTo(nextXp.mul(diffRate)) >= 0) {
            playerXp = playerXp.sub(nextXp.mul(diffRate));
            playerLevel += (10**i);
            diffRate = (dr[i][1].max(dr[i][0].sub(dr[i][2].mul(playerLevel-4200)))).min(dr[i][0]);
            nextXp = playerLvlXp(playerLevel);
            if (playerLevel>=MAX_PLAYER_LEVEL) {onMaxLevelReached(); break;}
        }
    }
    while (playerXp.compareTo(nextXp) >= 0) {
        playerXp = playerXp.sub(nextXp);
        playerLevel++;
        nextXp = playerLvlXp(playerLevel);
        if (playerLevel>4200) {addXp(0); break;}
        if (playerLevel>=MAX_PLAYER_LEVEL) {onMaxLevelReached(); break;}
    }

    savePlayerStats();
    updatePlayerLevelUI();
}

function onMaxLevelReached() {
    playerLevel = MAX_PLAYER_LEVEL;
    savePlayerStats();
    updatePlayerLevelUI();
}

function savePlayerStats() {
    localStorage.setItem('typingPlayerLevel', playerLevel);
    // 【修正】playerXpを文字列として保存
    localStorage.setItem('typingPlayerXp', playerXp.toString());
    localStorage.setItem('typingStatsMaxCps', statsMaxCps);
    localStorage.setItem('typingStatsTotalChars', statsTotalChars);
    localStorage.setItem('typingStatsTotalTypos', statsTotalTypos);
    localStorage.setItem('typingStatsTotalTime', statsTotalTime);
    localStorage.setItem('typingStatsMaxCombo', statsMaxCombo);
    localStorage.setItem('typingStatsTotalSolved', statsTotalSolved);

    Object.keys(bestRecords).forEach(mode => {
        const toSave = {};
        Object.keys(bestRecords[mode]).forEach(diff => {
            const record = bestRecords[mode][diff];
            if (record && record.score) {
                // 【修正】score を文字列として保存
                toSave[diff] = {
                    ...record,
                    score: record.score.toString()
                };
            } else {
                toSave[diff] = record;
            }
        });
        localStorage.setItem(`typingBestRoundV2_${mode}`, JSON.stringify(toSave));
    });
}

function isMobileView() {
    return window.matchMedia('(max-width: 768px)').matches;
}

window.addEventListener('DOMContentLoaded', () => {
    // typingData is loaded from typingTxt.js
    if (!window.typingData) {
        console.error("typingData is missing!");
    }

    loadUiLanguage();
    loadSettings();
    loadRecords();
    syncDifficultySlider();

    const savedName = localStorage.getItem('typingPlayerName');
    if (savedName) {
        document.getElementById('globalPlayerName').value = savedName;
        localStorage.setItem('isRandName', String(isRandomName(savedName)));
    } else {
        setRandomPlayerName();
    }
    updateDifficultyDescription();
    updateModeButtons();
});

function setUiLanguage(language) {
    const nextLanguage = language === 'ja' ? 1 : 0;
    if (clang === nextLanguage) return;

    clang = nextLanguage;
    localStorage.setItem('typingUiLanguage', clang === 1 ? 'ja' : 'en');
    applyUiLanguage();
    updateUiLanguageButtons();
    updateThemeToggle();
    syncDifficultySlider();
    updateDifficultyDescription();
    updateModeButtons();
    updateHpUI();
    updateComboUI(false);
    updateLeaderboardSubmitUI();
    updateVersionModal();
    if (document.getElementById('statsModal').classList.contains('show')) updateStatsModal();
    if (document.getElementById('leaderboardModal').classList.contains('show')) refreshLeaderboard();
}

document.getElementById('uiLanguageToggleBtn').addEventListener('click', () => {
    setUiLanguage(clang === 1 ? 'en' : 'ja');
});

document.getElementById('randomPlayerNameBtn').addEventListener('click', setRandomPlayerName);
document.getElementById('globalPlayerName').addEventListener('input', event => {
    localStorage.setItem('isRandName', String(isRandomName(event.currentTarget.value)));
    updateLeaderboardSubmitUI();
});
document.getElementById('globalPlayerName').addEventListener('blur', event => {
    const playerNameInput = event.currentTarget;
    const name = playerNameInput.value.trim();
    if (name) {
        playerNameInput.value = name;
        localStorage.setItem('typingPlayerName', name);
        localStorage.setItem('isRandName', String(isRandomName(name)));
    } else {
        setRandomPlayerName();
    }
});

document.getElementById('themeToggleBtn').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    updateThemeToggle();
    saveSettings();
});

const versionList = document.getElementById('versionList');
const versionDetail = document.getElementById('versionDetail');
const versionKeys = Object.keys(verText).sort((a, b) =>
    b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' })
);
let selectedVersion = versionKeys[0];

document.getElementById('versionBtn').textContent = `v${version}`;
versionKeys.forEach(versionKey => {
    const versionButton = document.createElement('button');
    versionButton.className = 'version-option';
    versionButton.type = 'button';
    versionButton.textContent = versionKey;
    versionButton.addEventListener('click', () => {
        selectedVersion = versionKey;
        updateVersionModal();
    });
    versionList.appendChild(versionButton);
});

function updateVersionModal() {
    versionList.querySelectorAll('.version-option').forEach(button => {
        const isSelected = button.textContent === selectedVersion;
        button.classList.toggle('selected', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });
    versionDetail.textContent = verText[selectedVersion].trim().replace(/^[ \t]+/gm, '');
}

updateVersionModal();
document.getElementById('versionBtn').addEventListener('click', () => {
    updateVersionModal();
    document.getElementById('versionModal').classList.add('show');
});

document.getElementById('deleteRecordsBtn').addEventListener('click', () => {
    if (confirm(uiText('confirmDelete')) && confirm(uiText('confirmReally'))) {
        const keys = Object.keys(localStorage);
        keys.forEach(k => {
            if (k.startsWith('typingHighScore_') || k.startsWith('typingMaxLevel_') || k.startsWith('typingLeaderboard_') || k.startsWith('typingPlayer') || k.startsWith('typingStats') || k.startsWith('typingBestRound')) {
                localStorage.removeItem(k);
            }
        });
        bestRecords = {
            'std': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
            'acc': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
            'spc': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
            'both': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
            'stdj': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
            'accj': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
            'spcj': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) },
            'botj': { 'training': new BigNum(0), 'easy': new BigNum(0), 'normal': new BigNum(0), 'advanced': new BigNum(0), 'hard': new BigNum(0), 'expert': new BigNum(0), 'insane': new BigNum(0), 'lunatic': new BigNum(0) }
        };
        statsMaxCombo = 0;
        loadRecords();
        alert(uiText('recordsDeleted'));
        location.reload();
    }
});

document.getElementById('playerLevelContainer').addEventListener('click', () => {
    statsViewAcc = false;
    statsViewSpc = false;
    statsViewJa = false;
    updateStatsModal();
    document.getElementById('statsModal').classList.add('show');
});

document.getElementById('statsAccBtn').addEventListener('click', () => {
    statsViewAcc = !statsViewAcc;
    updateStatsModal();
});

document.getElementById('statsSpcBtn').addEventListener('click', () => {
    statsViewSpc = !statsViewSpc;
    updateStatsModal();
});

document.getElementById('statsEnBtn').addEventListener('click', () => {
    statsViewJa = false;
    updateStatsModal();
});

document.getElementById('statsJaBtn').addEventListener('click', () => {
    statsViewJa = true;
    updateStatsModal();
});

function updateStatsModal() {
    // Player Name
    const playerName = document.getElementById('globalPlayerName').value.trim() || uiText('statistics');
    document.getElementById('statsPlayerName').innerText = playerName;

    // Player Level and XP
    const nextXp = playerLvlXp(playerLevel);
    document.getElementById('statsPlayerLevel').innerText = playerLevel;
    // 【修正】playerXp を BigNum として扱う
    document.getElementById('statsXpText').innerText = (playerLevel>=MAX_PLAYER_LEVEL) ? uiText('maxLevelReached') : `${notatBn(playerXp)} / ${notatBn(nextXp)} XP`;
    const pct = (playerXp.div(nextXp)).toNumber() * 100;
    document.getElementById('statsXpGaugeBar').style.width = Math.min(100, pct) + '%';
    if (playerLevel>=MAX_PLAYER_LEVEL) {
        document.getElementById('statsXpGaugeBar').style.background = 'linear-gradient(90deg, #ff0000, #ff7f00, #ffff00, #00ff00, #00ffff, #0000ff, #4b0082, #8f00ff, #ff00ea, #ff0000)';
        document.getElementById('statsXpGaugeBar').style.backgroundSize = '200% auto';
        document.getElementById('statsXpGaugeBar').style.animation = 'rainbow 7s linear infinite';
    }

    document.getElementById('statsTotalTime').innerText = formatTime(statsTotalTime, false);
    document.getElementById('statsTotalSolved').innerText = notatBn(statsTotalSolved);
    document.getElementById('statsMaxCps').innerText = statsMaxCps.toFixed(2);
    const avgCps = statsTotalTime > 0 ? (statsTotalChars / statsTotalTime) : 0;
    document.getElementById('statsAvgCps').innerText = avgCps.toFixed(2);
    document.getElementById('statsTotalChars').innerText = notatBn(statsTotalChars);
    document.getElementById('statsTotalTypos').innerText = notatBn(statsTotalTypos);
    document.getElementById('statsMaxCombo').innerText = statsMaxCombo;

    const scorePow = calcLvScorePow(playerLevel).toFixed(3);
    document.getElementById('statsScorePower').innerText = `${scorePow}`;
    updateComboInfoDescriptions();

    // Determine mode key for display
    let modeKey = 'std';
    if (statsViewAcc && statsViewSpc) modeKey = 'both';
    else if (statsViewAcc) modeKey = 'acc';
    else if (statsViewSpc) modeKey = 'spc';
    if (statsViewJa) modeKey = ({
        'std': 'stdj',
        'acc': 'accj',
        'spc': 'spcj',
        'both': 'botj'
    })[modeKey];

    // UI Feedback for selected toggles
    const accBtn = document.getElementById('statsAccBtn');
    const spcBtn = document.getElementById('statsSpcBtn');
    const enBtn = document.getElementById('statsEnBtn');
    const jaBtn = document.getElementById('statsJaBtn');

    if (statsViewAcc) accBtn.classList.add('selected');
    else accBtn.classList.remove('selected');

    if (statsViewSpc) spcBtn.classList.add('selected');
    else spcBtn.classList.remove('selected');

    enBtn.classList.toggle('selected', !statsViewJa);
    jaBtn.classList.toggle('selected', statsViewJa);

    const bestList = document.getElementById('bestRecordsContainer');
    bestList.innerHTML = '';
    const recordsToDisplay = bestRecords[modeKey];
    Object.keys(recordsToDisplay).forEach(diff => {
        const record = recordsToDisplay[diff];
        const div = document.createElement('div');
        div.className = 'br-entry';

        // 【修正】record が存在し、かつ record.avgCps が undefined でないかチェックする
        if (record && typeof record.avgCps !== 'undefined') {
            div.innerHTML = `
                <div class="br-title">
                    <span>${diff.toUpperCase()}</span>
                    <span>${uiText('recordScore')} ${notatBn(record.score)}</span>
                </div>
                <div class="br-stats">
                    <span>${uiText('recordLevel')} <b>${record.level}</b></span>
                    <span>CPS: <b>${record.avgCps.toFixed(2)}</b></span>
                    <span>${uiText('recordTime')} <b>${record.time.toFixed(1)}s</b></span>
                    <span>${uiText('recordChars')} <b>${record.chars}</b></span>
                    <span>${uiText('recordMistakes')} <b>${record.mistakes}</b></span>
                    <span>${uiText('recordAccuracy')} <b>${record.accuracy.toFixed(1)}%</b></span>
                </div>
            `;
        } else {
            div.innerHTML = `<div class="br-title"><span>${diff.toUpperCase()}</span><span>${uiText('noRecord')}</span></div>`;
        }
        bestList.appendChild(div);
    });
}

function updateDifficultyDescription() {
    const descArea = document.getElementById('diffDescText');
    if (!descArea) return;

    const diffData = DIFFICULTIES[currentDifficulty];
    let effectiveCps = diffData.cps;

    if (isAccMode && isSpcMode) {
        effectiveCps *= spcModeCpsMul;
    } else if (isAccMode) {
        effectiveCps *= accModeCpsMul;
    } else if (isSpcMode) {
        effectiveCps *= spcModeCpsMul;
    }

    let rules = [];
    if (isAccMode) rules.push(uiText('accuracyFocus'));
    if (isSpcMode) rules.push(uiText('speedFocus'));

    let ruleStr = rules.length > 0 ? rules.join(" ") : "";

    let sp_detail = "";
    if (isAccMode && isSpcMode) {
        sp_detail = uiText('accuracySpeedRule');
    } else if (isAccMode) {
        sp_detail = uiText('accuracyRule');
    } else if (isSpcMode) {
        sp_detail = uiText('speedRule');
    } else {
        sp_detail = uiText('standardRule');
    }

    let detail = "";
    if (currentDifficulty === "training") {
        detail = uiText('trainingDescription');
    } else if (currentDifficulty === "easy") {
        detail = uiText('easyDescription');
    } else if (currentDifficulty === "normal") {
        detail = uiText('normalDescription');
    } else if (currentDifficulty === "advanced") {
        detail = uiText('advancedDescription');
    } else if (currentDifficulty === "hard") {
        detail = uiText('hardDescription');
    } else if (currentDifficulty === "expert") {
        detail = uiText('expertDescription');
    } else if (currentDifficulty === "insane") {
        detail = uiText('insaneDescription');
    } else if (currentDifficulty === "lunatic") {
        detail = uiText('lunaticDescription');
    }

    descArea.innerHTML = `
        <div class="desc-main">${uiText('difficultyTitle')} <span class="desc-highlight">${uiText(currentDifficulty).toUpperCase()}</span> <span class="desc-highlight">${ruleStr}</span></div>
        <div class="desc-sub">${uiText('startingLevel')} ${diffData.startLevel} | CPS: ${effectiveCps.toFixed(2)} (+ ${diffData.consTime.toFixed(2)}s)</div>
        <div class="desc-detail">${detail}</div>
        <div class="desc-sp-detail">${sp_detail}</div>
    `;
}

const difficultyNames = ['training', 'easy', 'normal', 'advanced', 'hard', 'expert', 'insane', 'lunatic'];
const difficultyKeys = ['training', 'easy', 'normal', 'advanced', 'hard', 'expert', 'insane', 'lunatic'];
const difficultyColors = ['#0ff', '#099', '#4a4', '#8c4', '#fe4', '#f90', '#e44', '#c2b'];
const difficultyShadowColors = ['0, 255, 255', '0, 153, 153', '68, 170, 68', '136, 204, 68', '255, 238, 68', '255, 153, 0', '238, 68, 68', '204, 34, 187'];

function syncDifficultySlider() {
    const slider = document.getElementById('difficultySlider');
    const title = document.getElementById('difficultyTitle');
    if (!slider || !title) return;

    const index = DIFFICULTIES[currentDifficulty].id;
    slider.value = index;
    slider.style.setProperty('--difficulty-color', difficultyColors[index]);
    slider.style.setProperty('--difficulty-shadow-rgb', difficultyShadowColors[index]);
    title.style.setProperty('--difficulty-title-color', difficultyColors[index]);
    slider.setAttribute('aria-valuetext', uiText(difficultyNames[index]));
    title.innerHTML = `${uiText('difficultyTitle')} <span>${uiText(difficultyNames[index])}</span>`;
}

document.querySelectorAll('.modal .close-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.remove('show');
    });
});

document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
});

const difficultySlider = document.getElementById('difficultySlider');
if (difficultySlider) {
    difficultySlider.addEventListener('input', (event) => {
        if (document.getElementById('startBtn').style.display === 'none') return;

        const index = Number(event.currentTarget.value);
        currentDifficulty = difficultyKeys[index];
        syncDifficultySlider();
        loadRecords();
        updateDifficultyDescription();
    });
    syncDifficultySlider();
}

document.getElementById('accModeBtn').addEventListener('click', () => {
    isAccMode = !isAccMode;
    const btn = document.getElementById('accModeBtn');
    btn.classList.toggle('selected', isAccMode);
    setModeButtonText('accModeBtn', isAccMode ? 'accuracyFocusOn' : 'accuracyFocusOff');
    updateDifficultyDescription();
});

document.getElementById('spcModeBtn').addEventListener('click', () => {
    isSpcMode = !isSpcMode;
    const btn = document.getElementById('spcModeBtn');
    btn.classList.toggle('selected', isSpcMode);
    setModeButtonText('spcModeBtn', isSpcMode ? 'speedFocusOn' : 'speedFocusOff');
    updateDifficultyDescription();
});

function updateModeButtons() {
    const accBtn = document.getElementById('accModeBtn');
    const spcBtn = document.getElementById('spcModeBtn');
    accBtn.classList.toggle('selected', isAccMode);
    spcBtn.classList.toggle('selected', isSpcMode);
    setModeButtonText('accModeBtn', isAccMode ? 'accuracyFocusOn' : 'accuracyFocusOff');
    setModeButtonText('spcModeBtn', isSpcMode ? 'speedFocusOn' : 'speedFocusOff');
}

document.querySelectorAll('#languageModeSelect .diff-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        if (document.getElementById('startBtn').style.display === 'none') return;

        const selectedButton = e.currentTarget;
        isJaGame = selectedButton.dataset.language === 'ja';
        document.querySelectorAll('#languageModeSelect .diff-btn').forEach(modeBtn => {
            modeBtn.classList.toggle('selected', modeBtn === selectedButton);
            modeBtn.setAttribute('aria-pressed', modeBtn === selectedButton ? 'true' : 'false');
        });
        loadRecords();
    });
});

function startGame() {
    playerIngameLevel = playerLevel;
    document.body.classList.remove('game-over-active');

    const diff = DIFFICULTIES[currentDifficulty];
    level = diff.startLevel;
    currentCps = diff.cps;
    questionsSolved = 0;

    currentCombo = 0;
    sessionMaxCombo = 0;
    updateComboUI();

    sessionTypos = 0;
    sessionChars = 0;

    // 【修正】score を BigNum で初期化
    score = new BigNum(0);
    totalCharsTyped = 0;
    hp = maxHp;
    updateHpUI();

    const rawName = document.getElementById('globalPlayerName').value.trim();
    const n = rawName || generateRandomName();
    document.getElementById('globalPlayerName').value = n;
    localStorage.setItem('typingPlayerName', n);
    localStorage.setItem('isRandName', String(isRandomName(n)));

    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('languageModeSelect').style.display = 'none';
    document.getElementById('difficultySelect').style.display = 'none';
    document.getElementById('accModeBtn').parentElement.style.display = 'none';
    document.getElementById('playerSetupArea').style.display = 'none';

    document.getElementById('recordDisplay').style.display = 'none';
    document.getElementById('difficultyDescriptionArea').style.display = 'none';

    let count = 3;
    const countdownText = document.getElementById('countdownText');
    countdownText.innerText = count;

    const interval = setInterval(() => {
        count--;
        if (count > 0) {
            countdownText.innerText = count;
        } else if (count === 0) {
            countdownText.innerText = uiText('gameGo');
        } else {
            clearInterval(interval);
            countdownText.innerText = "";
            document.getElementById('gameUI').style.display = 'block';
            gameStartTime = Date.now();
            isPlaying = true;

            if (isAccMode && isSpcMode) {
                currentCps *= spcModeCpsMul;
            } else if (isAccMode) {
                currentCps *= accModeCpsMul;
            } else if (isSpcMode) {
                currentCps *= spcModeCpsMul;
            }

            document.getElementById('userInput').focus();
            nextQuestion();
        }
    }, 1000);
}

function startTimer() {
    clearInterval(timerInterval);
    timeLeft = timeLimitBase;
    updateTimerUI();

    let lastTime = Date.now();
    timerInterval = setInterval(() => {
        const now = Date.now();
        const dt = (now - lastTime) / 1000;
        lastTime = now;
        timeLeft -= dt;

        if (timeLeft <= 0) {
            timeLeft = 0;
            clearInterval(timerInterval);
            updateTimerUI();

            // Time up penalty
            let dmg = damageTimeup;
            if (isSpcMode) dmg = damageTimeupSpc;
            hp -= dmg;
            updateHpUI();
            errSound();

            if (hp <= 0) {
                triggerGameOver(uiText('timesUp'));
            } else {
                // If still alive, move to next question
                nextQuestion();
            }
        } else {
            updateTimerUI();
        }
    }, 17);
}

function stopTimer() {
    clearInterval(timerInterval);
}

function updateTimerUI() {
    const bar = document.getElementById('timerBar');
    const text = document.getElementById('timerText');
    const pct = (timeLeft / timeLimitBase) * 100;
    bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
    text.innerText = timeLeft > 10 ? timeLeft.toFixed(2) + 's' : (timeLeft * 1000).toFixed(0) + 'ms';

    if (isInputLocked) {
        bar.style.backgroundColor = '#6c757d';
    } else {
        if (pct < 20) {
            bar.style.backgroundColor = '#d9534f';
        } else if (pct < 50) {
            bar.style.backgroundColor = '#f0ad4e';
        } else {
            bar.style.backgroundColor = '#28a745';
        }
    }
}

function triggerGameOver(reasonStr) {
    stopTimer();
    isPlaying = false;
    isInputLocked = true;

    document.body.classList.add('wrong-answer-bg');
    setTimeout(() => {
        document.body.classList.remove('wrong-answer-bg');

        document.getElementById('gameUI').style.display = 'none';
        document.getElementById('recordDisplay').style.display = 'none';

        const playerName = document.getElementById('globalPlayerName').value.trim() || uiText('anonymous');

        // 【修正】highScore と score を BigNum.compareTo() で比較
        if (score.compareTo(highScore) > 0) {
            highScore = score;
            // 【修正】highScore を文字列として保存
            const languageSuffix = isJaGame ? 'ja' : 'en';
            localStorage.setItem(`typingHighScore_${languageSuffix}_${currentDifficulty}`, highScore.toString());
            document.getElementById('highScoreText').innerText = notatBn(highScore);
        }
        if (level > maxLevel) {
            maxLevel = level;
            const languageSuffix = isJaGame ? 'ja' : 'en';
            localStorage.setItem(`typingMaxLevel_${languageSuffix}_${currentDifficulty}`, maxLevel);
        }

        const goMain = document.getElementById('gameOverMain');
        document.body.classList.add('game-over-active');
        goMain.style.display = 'block';
        goMain.classList.add('go-slide-in');
        document.getElementById('mainReasonText').innerText = reasonStr;

        document.getElementById('mainFinalScore').innerText = notatBn(score);
        document.getElementById('mainFinalLevel').innerText = level;

        let realTimeElapsed = (Date.now() - gameStartTime) / 1000;
        let averageCps = realTimeElapsed > 0 ? (totalCharsTyped / realTimeElapsed) : 0;
        let accuracy = (sessionChars + sessionTypos) > 0 ? (sessionChars / (sessionChars + sessionTypos)) * 100 : 0;

        // Update Global Stats
        statsTotalTime += realTimeElapsed;
        statsTotalChars += totalCharsTyped;
        if (averageCps > statsMaxCps) {
            statsMaxCps = averageCps;
        }

        // Check Best Round for Mode and Difficulty
        let modeKey = 'std';
        if (isAccMode && isSpcMode) modeKey = 'both';
        else if (isAccMode) modeKey = 'acc';
        else if (isSpcMode) modeKey = 'spc';
        if (isJaGame) modeKey = ({
            'std': 'stdj',
            'acc': 'accj',
            'spc': 'spcj',
            'both': 'botj'
        })[modeKey];

        // 【修正】bestRecords の score を BigNum として比較
        if (!bestRecords[modeKey][currentDifficulty] || score.compareTo(bestRecords[modeKey][currentDifficulty].score) > 0) {
            bestRecords[modeKey][currentDifficulty] = {
                score: score,  // BigNum のまま保持
                level: level,
                avgCps: averageCps,
                chars: sessionChars,
                mistakes: sessionTypos,
                accuracy: accuracy,
                time: realTimeElapsed
            };
        }

        savePlayerStats();

        document.getElementById('mainFinalScore').innerText = notatBn(score);
        document.getElementById('mainFinalLevel').innerText = level;
        document.getElementById('mainSessionMaxCombo').innerText = sessionMaxCombo;
        document.getElementById('mainCharsTyped').innerText = totalCharsTyped;
        document.getElementById('mainAvgCps').innerText = averageCps.toFixed(2);
        document.getElementById('mainMistakes').innerText = sessionTypos;
        document.getElementById('mainAccuracy').innerText = accuracy.toFixed(2) + "%";
        document.getElementById('mainTime').innerText = realTimeElapsed.toFixed(2) + "s";
        leaderboardSubmitMessage = '';
        updateLeaderboardSubmitUI();
        if (getLeaderboardCooldownRemaining() > 0) {
            startLeaderboardCooldownTimer();
        }

        const failedHTML = isJaGame
            ? `<span class="text-typed">${currentTyped}</span><span class="text-orange-important">${currentJapanesePartial ? currentWord[currentTyped.length] : ""}</span><span style="color:#d9534f">${currentWord.substring(currentTyped.length + (currentJapanesePartial ? 1 : 0))}</span>`
            : `<span class="text-typed">${currentTyped}</span><span style="color:#d9534f">${currentWord.substring(currentTyped.length)}</span>`;
        document.getElementById('mainFailedWord').innerHTML = failedHTML;
    }, 500);
}

function retryGame() {
    document.body.classList.remove('game-over-active');
    document.body.classList.remove('wrong-answer-bg');
    const goMain = document.getElementById('gameOverMain');
    goMain.style.display = 'none';
    goMain.classList.remove('go-slide-in');

    document.getElementById('recordDisplay').style.display = 'block';
    document.getElementById('playerSetupArea').style.display = 'block';
    document.getElementById('difficultySelect').style.display = 'flex';
    document.getElementById('accModeBtn').parentElement.style.display = 'flex';
    document.getElementById('difficultyDescriptionArea').style.display = 'block';

    document.getElementById('startBtn').style.display = 'inline-block';
    document.getElementById('languageModeSelect').style.display = 'flex';
}

function quickRetryGame() {
    document.body.classList.remove('game-over-active');
    document.body.classList.remove('wrong-answer-bg');
    const goMain = document.getElementById('gameOverMain');
    goMain.style.display = 'none';
    goMain.classList.remove('go-slide-in');

    startGame();
}

function nextQuestion() {
    document.getElementById('level').innerText = level;
    document.getElementById('cps').innerText = currentCps.toFixed(2);
    document.getElementById('score').innerText = notatBn(score);

    const item = generateRandomWordFromData();
    currentWord = isJaGame ? item.Reqs : item.Text;
    const jpTranslation = isJaGame ? item.Text : (item.Japanese || "");

    currentTyped = "";
    currentJapanesePartial = "";
    document.getElementById('wordTranslation').innerText = jpTranslation;
    updateWordDisplay();

    timeLimitBase = (currentWord.length / currentCps) * (isJaGame ? japaneseTimeMul : 1) + DIFFICULTIES[currentDifficulty].consTime;

    isInputLocked = false;
    startTimer();
}

function updateWordDisplay() {
    const display = document.getElementById('wordDisplay');
    if (isJaGame) {
        const activeKanaEnd = currentJapanesePartial ? currentTyped.length + 1 : currentTyped.length;
        const activeKana = currentJapanesePartial ? currentWord[currentTyped.length] : "";
        display.innerHTML = `<span class="text-typed">${currentTyped}</span><span class="text-orange-important">${activeKana}</span><span>${currentWord.substring(activeKanaEnd)}</span>`;
        return;
    }
    display.innerHTML = `<span class="text-typed">${currentTyped}</span><span>${currentWord.substring(currentTyped.length)}</span>`;
}

function updateHpUI() {
    const hpBar = document.getElementById('hpBar');
    const hpText = document.getElementById('hpText');
    if (!hpBar || !hpText) return;

    const pct = Math.max(0, (hp / maxHp) * 100);
    hpBar.style.width = pct + '%';
    hpText.innerText = `${uiText('health')}: ${Math.round(hp)} / ${maxHp}`;
}

function handleInputChar(inputChar) {
    if (isJaGame) {
        handleJapaneseInputChar(inputChar.toLowerCase());
        return;
    }

    const targetChar = currentWord[currentTyped.length].toUpperCase();

    //Treat space and underscore as the same character
    const isMatch = (inputChar === targetChar) ||
        (targetChar === " " && inputChar === "_") ||
        (targetChar === "_" && inputChar === " ");

    if (isMatch) {
        let actualChar = currentWord[currentTyped.length];
        // Space characters in the typed portion (currentTyped) are preserved as underscores
        recordCorrectInput((actualChar === " ") ? "_" : actualChar);
    } else {
        handleInputMistake();
    }
}

function isKanaInAOrNRow(kana) {
    return /^[ぁあいうえおなにぬねの]/.test(kana);
}

function getJapaneseInputOptions(index) {
    const kana = currentWord[index];
    const options = [];
    const addOption = (kanaCount, key) => {
        const nextKana = index + 1 < currentWord.length ? currentWord[index + 1] : "";
        const requiresDoubleN = key === "ん" &&
            (index === currentWord.length - 1 || isKanaInAOrNRow(nextKana));
        const inputs = requiresDoubleN
            ? inputJapanese[key].filter(input => input !== "n")
            : inputJapanese[key];
        if (inputs) options.push({ kanaCount, inputs });
    };

    addOption(1, kana);
    if (index + 1 < currentWord.length) {
        addOption(2, currentWord.substring(index, index + 2));
    }

    if (kana === "っ" && index + 1 < currentWord.length) {
        const nextKana = currentWord[index + 1];
        const nextInputs = [
            ...(inputJapanese[nextKana] || []),
            ...(inputJapanese[currentWord.substring(index + 1, index + 3)] || [])
        ];
        const doubledConsonants = [...new Set(nextInputs
            .map(input => input[0])
            .filter(char => /^[b-df-hj-np-tv-z]$/.test(char))
            .map(char => char + char))];
        if (doubledConsonants.length) options.push({ kanaCount: 1, inputs: doubledConsonants, repeatedConsonant: true });
    }

    return options;
}

function handleJapaneseInputChar(inputChar, countCombo = true) {
    const index = currentTyped.length;
    const options = getJapaneseInputOptions(index);
    const typed = currentJapanesePartial + inputChar;
    const completedOption = options.find(option => option.inputs.includes(typed));

    const deferSingleN = currentWord[index] === "ん" &&
        index + 1 < currentWord.length &&
        currentJapanesePartial === "" &&
        inputChar === "n";

    if (completedOption && !deferSingleN) {
        if (countCombo) incrementCombo();
        currentJapanesePartial = "";
        recordCorrectInput(currentWord.substring(index, index + completedOption.kanaCount));
        if (completedOption.repeatedConsonant) handleJapaneseInputChar(inputChar, false);
        return;
    }

    if (options.some(option => option.inputs.some(input => input.startsWith(typed)))) {
        if (countCombo) incrementCombo();
        currentJapanesePartial = typed;
        updateWordDisplay();
        return;
    }

    if (currentWord[index] === "ん" && currentJapanesePartial === "n") {
        if (index + 1 < currentWord.length &&
            isKanaInAOrNRow(currentWord[index + 1])) {
            currentJapanesePartial = "";
            updateWordDisplay();
            handleInputMistake();
            return;
        }
        currentJapanesePartial = "";
        recordCorrectInput("ん");
        handleJapaneseInputChar(inputChar);
        return;
    }

    currentJapanesePartial = "";
    updateWordDisplay();
    handleInputMistake();
}

function recordCorrectInput(typedText) {
    currentTyped += typedText;
    const completedChars = isJaGame ? typedText.length : 1;
    totalCharsTyped += completedChars;
    sessionChars += completedChars;
    if (!isJaGame) incrementCombo();
    updateWordDisplay();

    if (currentTyped.length === currentWord.length) {
        const cbMul = calcComboScoreMultiplier(sessionMaxCombo, playerIngameLevel, isAccMode);
        const lvMul = new BigNum(1.35).pow(level - DIFFICULTIES[currentDifficulty].startLevel);
        const lvPow = new BigNum(1 + (level/25))
        const cbPow = new BigNum(1 + (Math.floor(sessionMaxCombo/100)**1.25)/10)
        const sp = DIFFICULTIES[currentDifficulty].scorePow;
        const pp = calcLvScorePow(playerIngameLevel);
        const spdMul = new BigNum((5*currentCps) ** (isSpcMode ? 2 : 1));
        const addedScore = new BigNum((((spdMul.mul(currentWord.length).mul(cbMul).mul(lvMul)).pow(sp)).pow(lvPow)).pow(pp).pow(cbPow)).round();
        // 【修正】score に BigNum.add() で加算
        score = score.add(addedScore);
        if (score.isInfinity) score = new BigNum(9.99, 2**53-1);
        questionsSolved++;
        statsTotalSolved++;
        if (addedScore.isInfinity) {
            playerLevel=MAX_PLAYER_LEVEL; addXp(new BigNum(1));
        } else {
            addXp(addedScore);
        }
        nxtSound();

        // Success reward: +healSuccess HP
        hp = Math.min(maxHp, hp + healSuccess);
        updateHpUI();

        if (questionsSolved % 5 === 0) {
            level++;
            currentCps += 0.05;
            currentCps *= 1.06;
        }
        nextQuestion();
    }
}

function incrementCombo() {
    currentCombo++;
    if (currentCombo > sessionMaxCombo) sessionMaxCombo = currentCombo;
    if (currentCombo > statsMaxCombo) {
        statsMaxCombo = currentCombo;
        savePlayerStats();
    }
    updateComboUI();
}

function handleInputMistake() {
    // Mistake penalty
    const dmg = isAccMode ? damageMistakeAcc : isSpcMode ? damageMistakeSpc : damageMistake;
    hp -= dmg;
    statsTotalTypos++;
    sessionTypos++;
    currentCombo = 0;
    updateComboUI();
    savePlayerStats();
    updateHpUI();
    errSound();

    if (hp <= 0) {
        triggerGameOver(uiText('tooManyMistakes'));
    }
}

function errSound() {
    // Sound effect for mistake
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.13, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.13);

    document.body.classList.add('wrong-answer-bg');
    setTimeout(() => {
        if (isPlaying) document.body.classList.remove('wrong-answer-bg');
    }, 100);
}

function nxtSound() {
    // Sound effect for correct answer
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.07);
}

document.addEventListener('keydown', (e) => {
    if (!isPlaying || isInputLocked) return;

    // Prevent double firing: if the hidden input is focused, it will trigger the 'input' event instead
    if (document.activeElement === document.getElementById('userInput')) {
        if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
            return;
        }
    }

    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1) return;

    handleInputChar(e.key.toUpperCase());
});

document.getElementById('userInput').addEventListener('input', (e) => {
    if (!isPlaying || isInputLocked) return;
    const val = e.target.value;
    e.target.value = "";
    if (!val) return;

    handleInputChar(val[val.length - 1].toUpperCase());
});

// Always keep input focused when playing so mobile keyboard stays open
document.addEventListener('click', () => {
    if (isPlaying) {
        document.getElementById('userInput').focus();
    }
});

function updateComboUI(awardComboHeal = true) {
    const comboTxt = document.getElementById('comboText');
    const bonusMsg = document.getElementById('comboBonusMsg');

    const maxEffectiveCombo = sessionMaxCombo * (isAccMode ? 2 : 1);
    const currentEffectiveCombo = currentCombo * (isAccMode ? 2 : 1);
    const lowestInfo = Object.values(COMBOINFOS).sort((a, b) => a.threshold - b.threshold)[0];
    const firstThreshold = lowestInfo ? lowestInfo.threshold : 1;

    if (currentEffectiveCombo >= firstThreshold) {
        comboTxt.style.display = 'inline';
        comboTxt.innerText = `${uiText('combo')} ${currentCombo}`;
        if (awardComboHeal && currentCombo % firstThreshold === 0) {
            hp += comboHeal;
            updateHpUI();
        }
    } else {
        comboTxt.style.display = 'none';
    }

    if (maxEffectiveCombo >= firstThreshold) {
        const multiplier = calcComboScoreMultiplier(sessionMaxCombo, playerIngameLevel, isAccMode);
        const bonusPct = (multiplier.sub(1)).mul(100);
        bonusMsg.innerText = `${uiText('scoreBonus')} +${notatBn(bonusPct)}%`;
    } else {
        bonusMsg.innerText = '';
    }
}

//UUID & Leaderboard scores
const LEADERBOARD_SUBMIT_COOLDOWN_MS = 3 * 60 * 1000;
const LEADERBOARD_SUBMIT_TIMESTAMP_KEY = 'typingLeaderboardLastSubmitAt';
let leaderboardSubmitInProgress = false;
let leaderboardSubmitMessage = '';
let leaderboardCooldownTimer = null;

function getOrCreatePlayerId() {
    let id = localStorage.getItem('typingPlayerId');
    if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem('typingPlayerId', id);
    }
    return id;
}

async function submitLeaderboardScore({ playerName, chars, cps, mistakes, timeSec, level, solved, gameScore, playerLevel }) {
    // 通常モード（acc/spcなし）かつ Normal / Hard / Insane のみ送信
    if (!isLeaderboardSubmitAllowed() || chars <= 0 || leaderboardSubmitInProgress
        || getLeaderboardCooldownRemaining() > 0) {
        updateLeaderboardSubmitUI();
        return;
    }

    const payload = {
        playerId: getOrCreatePlayerId(),
        playerName: playerName.slice(0, 20),
        lang: isJaGame ? 'ja' : 'en',
        difficulty: currentDifficulty,
        score: Math.floor(chars),
        cps: Number(cps.toFixed(2)),
        mistakes: Math.floor(mistakes),
        timeSec: Number(timeSec.toFixed(2)),
        level: Math.floor(level),
        solved: Math.floor(solved),
        gameScoreMantissa: gameScore.mt,
        gameScoreExponent: gameScore.ex,
        playerLevel: Math.floor(playerLevel),
    };

    localStorage.setItem(LEADERBOARD_SUBMIT_TIMESTAMP_KEY, String(Date.now()));
    leaderboardSubmitInProgress = true;
    leaderboardSubmitMessage = '';
    updateLeaderboardSubmitUI();
    startLeaderboardCooldownTimer();

    try {
        const res = await fetch(LEADERBOARD_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            console.error('Leaderboard submit failed:', res.status, await res.text());
            leaderboardSubmitMessage = `${uiText('failed')} / `;
        } else {
            leaderboardSubmitMessage = `${uiText('sent')} / `;
        }
    } catch (err) {
        console.error('Leaderboard network error:', err);
        leaderboardSubmitMessage = `${uiText('failed')} / `;
    } finally {
        leaderboardSubmitInProgress = false;
        updateLeaderboardSubmitUI();
    }
}

function isLeaderboardSubmitAllowed() {
    return localStorage.getItem('isRandName') !== 'true'
        && !isAccMode && !isSpcMode && LEADERBOARD_ALLOWED_DIFFS.includes(currentDifficulty);
}

function getLeaderboardCooldownRemaining() {
    const lastSubmitAt = Number(localStorage.getItem(LEADERBOARD_SUBMIT_TIMESTAMP_KEY));
    if (!Number.isFinite(lastSubmitAt) || lastSubmitAt <= 0) return 0;
    const now = Date.now();
    return Math.max(0, LEADERBOARD_SUBMIT_COOLDOWN_MS - (now - Math.min(lastSubmitAt, now)));
}

function updateLeaderboardSubmitUI() {
    const button = document.getElementById('submitLeaderboardBtn');
    const status = document.getElementById('leaderboardSubmitStatus');
    if (!button || !status) return 0;

    if (localStorage.getItem('isRandName') === 'true') {
        button.disabled = true;
        status.textContent = uiText('randomNameLeaderboardUnavailable');
        return 0;
    }
    if (!isLeaderboardSubmitAllowed()) {
        button.disabled = true;
        status.textContent = uiText('leaderboardUnavailable');
        return 0;
    }
    if (totalCharsTyped <= 0) {
        button.disabled = true;
        status.textContent = uiText('noRecordPeriod');
        return 0;
    }
    const remaining = getLeaderboardCooldownRemaining();
    if (leaderboardSubmitInProgress) {
        button.disabled = true;
        status.textContent = uiText('submitting');
        return remaining;
    }

    button.disabled = remaining > 0;
    if (remaining > 0) {
        status.textContent = `${leaderboardSubmitMessage || ''} ${uiText('coolTime')} ${formatTime(remaining/1000)}`;
    } else {
        leaderboardSubmitMessage = '';
        status.textContent = uiText('submitAvailable');
    }
    return remaining;
}

function startLeaderboardCooldownTimer() {
    clearInterval(leaderboardCooldownTimer);
    leaderboardCooldownTimer = setInterval(() => {
        if (updateLeaderboardSubmitUI() <= 0) {
            clearInterval(leaderboardCooldownTimer);
            leaderboardCooldownTimer = null;
        }
    }, 10);
}

async function fetchLeaderboard(lang, difficulty) {
    const playerId = getOrCreatePlayerId();
    const params = new URLSearchParams({ lang, difficulty, playerId });
    const res = await fetch(`${LEADERBOARD_API_URL}?${params.toString()}`);
    if (!res.ok) {
        throw new Error(`Leaderboard request failed: ${res.status}`);
    }
    return await res.json();
}


async function renderLeaderboard(lang, difficulty) {
    const statusEl = document.getElementById('leaderboardStatus');
    const summaryEl = document.getElementById('leaderboardMySummary');
    const listEl = document.getElementById('leaderboardList');
    statusEl.textContent = uiText('loading');
    summaryEl.textContent = '';
    listEl.textContent = '';

    try {
        const data = await fetchLeaderboard(lang, difficulty);
        if (!Array.isArray(data.rankings) || !Number.isFinite(data.totalPlayers)) {
            throw new Error('Invalid leaderboard response');
        }

        if (data.myRecord) {
            summaryEl.textContent =
                `${uiText('rank')} #${data.myRecord.rank} (${uiText('top')} ${Number(data.myRecord.topPercent).toFixed(1)}%)`;
        } else {
            summaryEl.textContent = `${uiText('totalPlayers')}: ${data.totalPlayers} (${uiText('noRecord')})`;
        }

        data.rankings.forEach((row, idx) => {
            const entry = document.createElement('div');
            entry.className = 'lb-entry';
            const gameScore = row.gameScoreMantissa !== null && row.gameScoreExponent !== null
                ? notatBn(new BigNum(row.gameScoreMantissa, row.gameScoreExponent))
                : '-';
            const playPlayerLevel = row.playerLevel !== null ? row.playerLevel : '-';
            entry.textContent = `#${idx + 1} ${row.playerName} - ${row.score} ${uiText('chars')} - ${uiText('level')} ${playPlayerLevel} - ${uiText('score')} ${gameScore}`;
            listEl.appendChild(entry);
        });
        statusEl.textContent = data.rankings.length ? '' : uiText('empty');
    } catch (err) {
        console.error('Leaderboard fetch failed:', err);
        statusEl.textContent = uiText('error');
    }
}

const leaderboardLanguageSelect = document.getElementById('leaderboardLanguage');
const leaderboardDifficultySelect = document.getElementById('leaderboardDifficulty');
function refreshLeaderboard() {
    renderLeaderboard(leaderboardLanguageSelect.value, leaderboardDifficultySelect.value);
}

document.getElementById('leaderboardBtn').addEventListener('click', () => {
    leaderboardLanguageSelect.value = isJaGame ? 'ja' : 'en';
    leaderboardDifficultySelect.value = LEADERBOARD_ALLOWED_DIFFS.includes(currentDifficulty)
        ? currentDifficulty
        : 'normal';
    document.getElementById('leaderboardModal').classList.add('show');
    refreshLeaderboard();
});
document.getElementById('leaderboardRefreshBtn').addEventListener('click', refreshLeaderboard);
leaderboardLanguageSelect.addEventListener('change', refreshLeaderboard);
leaderboardDifficultySelect.addEventListener('change', refreshLeaderboard);
document.getElementById('submitLeaderboardBtn').addEventListener('click', () => {
    submitLeaderboardScore({
        playerName: document.getElementById('globalPlayerName').value.trim() || uiText('anonymous'),
        chars: totalCharsTyped,
        cps: Number(document.getElementById('mainAvgCps').textContent),
        mistakes: sessionTypos,
        timeSec: Number(document.getElementById('mainTime').textContent.replace(/s$/, '')),
        level,
        solved: questionsSolved,
        gameScore: score,
        playerLevel: playerIngameLevel,
    });
});