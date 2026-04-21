const COINS_KEY = 'sx_arcade_coins';
const SCORES_KEY = 'sx_arcade_scores';
const ANIMATION_KEY = 'sx_arcade_animation';

let coins = 0;
let highScores = {};
let currentGame = null;
let animationEnabled = true;

const coinsDisplay = document.getElementById('coins-count');
const scoresList = document.getElementById('scores-list');
const gameModal = document.getElementById('game-modal');
const gameModalContent = document.getElementById('game-modal-content');
const gamesGrid = document.getElementById('games-grid');

function loadCoins() {
  const saved = localStorage.getItem(COINS_KEY);
  return saved ? parseInt(saved, 10) : 100;
}

function saveCoins() {
  localStorage.setItem(COINS_KEY, String(coins));
}

function loadScores() {
  const saved = localStorage.getItem(SCORES_KEY);
  return saved ? JSON.parse(saved) : {};
}

function saveScores() {
  localStorage.setItem(SCORES_KEY, JSON.stringify(highScores));
}

function loadAnimationSetting() {
  const saved = localStorage.getItem(ANIMATION_KEY);
  return saved !== null ? saved === 'true' : true;
}

function saveAnimationSetting() {
  localStorage.setItem(ANIMATION_KEY, String(animationEnabled));
}

function updateAnimationToggle() {
  const toggle = document.getElementById('animation-toggle');
  if (toggle) {
    toggle.classList.toggle('active', animationEnabled);
  }
}

function toggleAnimationSetting() {
  animationEnabled = !animationEnabled;
  saveAnimationSetting();
  updateAnimationToggle();
}

function playNeonIntro() {
  const intro = document.getElementById('neon-intro');
  const neonText = document.getElementById('neon-text');
  
  if (!intro || !animationEnabled) {
    if (intro) intro.classList.add('hidden');
    return;
  }
  
  setTimeout(() => {
    if (neonText) {
      neonText.classList.add('flicker');
    }
  }, 1000);
  
  setTimeout(() => {
    intro.classList.add('fade-out');
    setTimeout(() => {
      intro.classList.add('hidden');
    }, 500);
  }, 2000);
}

function skipIntro() {
  const intro = document.getElementById('neon-intro');
  if (intro) {
    intro.classList.add('hidden');
  }
}

function updateCoinsDisplay() {
  coinsDisplay.textContent = coins;
}

function updateScoresDisplay() {
  const games = {
    snake: '貪吃蛇',
    slot: '吃角子老虎'
  };
  
  scoresList.innerHTML = Object.entries(highScores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([game, score]) => `
      <div class="score-item">
        <span class="game-name">${games[game] || game}</span>
        <span class="score-value">${score}</span>
      </div>
    `).join('') || '<div class="score-item" style="justify-content: center; color: var(--muted);">尚無記錄</div>';
}

function openGame(game) {
  currentGame = game;
  gameModal.classList.remove('hidden');
  
  const gameConfigs = {
    snake: { title: '貪吃蛇', cost: 10, render: renderSnakeGame },
    gacha: { title: '抽卡模擬器', cost: 0, render: renderGachaGame },
    slot: { title: '吃角子老虎', cost: 5, render: renderSlotGame }
  };
  
  const config = gameConfigs[game];
  if (!config) return;
  
  if (coins < config.cost) {
    alert(`金幣不足！需要 ${config.cost} 金幣`);
    closeGame();
    return;
  }
  
  coins -= config.cost;
  saveCoins();
  updateCoinsDisplay();
  
  gameModalContent.innerHTML = `
    <div class="game-header">
      <div class="game-title">${config.title}</div>
      <button class="game-close" onclick="closeGame()"><i class="fas fa-times"></i></button>
    </div>
    <div class="game-area" id="game-area"></div>
  `;
  
  config.render();
}

function closeGame() {
  gameModal.classList.add('hidden');
  currentGame = null;
  if (snakeInterval) clearInterval(snakeInterval);
}

function updateHighScore(game, score) {
  if (!highScores[game] || score > highScores[game]) {
    highScores[game] = score;
    saveScores();
    updateScoresDisplay();
  }
}

// ============ 貪吃蛇遊戲 ============
let snakeInterval = null;
let snake = [];
let snakeFood = { x: 0, y: 0 };
let snakeDirection = 'right';
let snakeScore = 0;
const snakeSize = 15;

function renderSnakeGame() {
  const area = document.getElementById('game-area');
  area.innerHTML = `
    <div class="game-score">分數: <span id="snake-score">0</span></div>
    <div class="snake-grid" id="snake-grid" style="grid-template-columns: repeat(${snakeSize}, 1fr);"></div>
    <div class="game-controls">
      <button class="game-btn secondary" onclick="changeSnakeDirection('up')"><i class="fas fa-arrow-up"></i></button>
    </div>
    <div class="game-controls">
      <button class="game-btn secondary" onclick="changeSnakeDirection('left')"><i class="fas fa-arrow-left"></i></button>
      <button class="game-btn secondary" onclick="changeSnakeDirection('down')"><i class="fas fa-arrow-down"></i></button>
      <button class="game-btn secondary" onclick="changeSnakeDirection('right')"><i class="fas fa-arrow-right"></i></button>
    </div>
    <div class="game-message">使用按鈕或鍵盤方向鍵控制</div>
  `;
  
  initSnake();
}

function initSnake() {
  snake = [{ x: 7, y: 7 }];
  snakeDirection = 'right';
  snakeScore = 0;
  document.getElementById('snake-score').textContent = '0';
  spawnSnakeFood();
  renderSnakeGrid();
  
  if (snakeInterval) clearInterval(snakeInterval);
  snakeInterval = setInterval(moveSnake, 150);
}

function spawnSnakeFood() {
  do {
    snakeFood = {
      x: Math.floor(Math.random() * snakeSize),
      y: Math.floor(Math.random() * snakeSize)
    };
  } while (snake.some(s => s.x === snakeFood.x && s.y === snakeFood.y));
}

function renderSnakeGrid() {
  const grid = document.getElementById('snake-grid');
  if (!grid) return;
  
  let html = '';
  for (let y = 0; y < snakeSize; y++) {
    for (let x = 0; x < snakeSize; x++) {
      const isSnake = snake.some(s => s.x === x && s.y === y);
      const isFood = snakeFood.x === x && snakeFood.y === y;
      html += `<div class="snake-cell ${isSnake ? 'snake' : ''} ${isFood ? 'food' : ''}"></div>`;
    }
  }
  grid.innerHTML = html;
}

function moveSnake() {
  const head = { ...snake[0] };
  
  switch (snakeDirection) {
    case 'up': head.y--; break;
    case 'down': head.y++; break;
    case 'left': head.x--; break;
    case 'right': head.x++; break;
  }
  
  if (head.x < 0 || head.x >= snakeSize || head.y < 0 || head.y >= snakeSize ||
      snake.some(s => s.x === head.x && s.y === head.y)) {
    clearInterval(snakeInterval);
    updateHighScore('snake', snakeScore);
    alert(`遊戲結束！得分: ${snakeScore}`);
    return;
  }
  
  snake.unshift(head);
  
  if (head.x === snakeFood.x && head.y === snakeFood.y) {
    snakeScore += 10;
    document.getElementById('snake-score').textContent = snakeScore;
    spawnSnakeFood();
  } else {
    snake.pop();
  }
  
  renderSnakeGrid();
}

function changeSnakeDirection(dir) {
  const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
  if (opposites[dir] !== snakeDirection) {
    snakeDirection = dir;
  }
}

// ============ 抽卡模擬器 ============
const GACHA_CONFIGS = {
  genshin: {
    name: '原神',
    currency: '原石',
    pullCost: 160,
    pity: 90,
    softPity: 74,
    rates: { rarity5: 0.006, rarity4: 0.051, rarity3: 0.943 },
    guarantee4: 10,
    rarityNames: { 5: '5星', 4: '4星', 3: '3星' },
    poolTypes: {
      character: {
        name: '角色祈願',
        hasOffRate: true,
        pool: {
          rarity5: ['刻晴', '莫娜', '七七', '迪盧克', '琴', '提納里', '迪希雅', '優菈', '可莉', '鍾離', '溫迪', '魈', '甘雨', '胡桃', '神里綾華', '雷電將軍', '納西妲', '芙寧娜', '那維萊特'],
          rarity4: ['芭芭拉', '菲謝爾', '香菱', '行秋', '諾艾爾', '凝光', '雷澤', '班尼特', '砂糖', '迪奧娜', '重雲', '北斗', '羅莎莉亞', '煙緋', '辛焱', '雲堇', '五郎', '九條裟羅', '早柚', '托馬'],
          rarity3: ['冷刃', '黎明神劍', '鴉羽弓', '神射手之誓', '黑纓槍', '討龍英傑譚', '魔導緒論', '流放者', '教官', '戰狂', '幸運兒', '遊醫']
        }
      },
      weapon: {
        name: '武器祈願',
        hasOffRate: true,
        pool: {
          rarity5: ['天空之刃', '天空之傲', '天空之翼', '天空之卷', '天空之脊', '阿莫斯之弓', '四風原典', '和璞鳶', '狼的末路', '風鷹劍', '塵世之鎖', '無工之劍', '息壤', '若水', '霧切之回光', '葦海標尺'],
          rarity4: ['笛劍', '西風劍', '西風大劍', '西風長弓', '西風獵弓', '西風秘典', '西風長槍', '祭禮劍', '祭禮大劍', '祭禮殘章', '祭禮弓', '流浪樂章', '弓藏', '絕弦', '匣里滅辰', '雨裁'],
          rarity3: ['冷刃', '黎明神劍', '鴉羽弓', '神射手之誓', '黑纓槍', '討龍英傑譚', '魔導緒論', '流放者', '教官', '戰狂', '幸運兒', '遊醫']
        }
      }
    }
  },
  starrail: {
    name: '崩壞：星穹鐵道',
    currency: '星瓊',
    pullCost: 160,
    pity: 90,
    softPity: 74,
    rates: { rarity5: 0.006, rarity4: 0.051, rarity3: 0.943 },
    guarantee4: 10,
    rarityNames: { 5: '5星', 4: '4星', 3: '3星' },
    poolTypes: {
      character: {
        name: '角色躍遷',
        hasOffRate: true,
        pool: {
          rarity5: ['姬子', '瓦爾特', '布洛妮婭', '傑帕德', '彈卿', '白露', '克拉拉', '符玄', '銀狼', '羅剎', '景元', '刃', '鏡流', '黃泉', '砂金', '知更鳥', '波提歐'],
          rarity4: ['艾絲妲', '黑塔', '丹恆', '希兒', '娜塔莎', '佩拉', '素裳', '虎克', '青雀', '停雲', '桑博', '三月七', '艾絲妲', '黑塔', '娜塔莎', '佩拉', '素裳'],
          rarity3: ['琥珀', '鋒鏑', '天傾', '樂團', '蕃息', '嘉果', '物穰', '同一種心情', '餘生的第一天', '記憶中的模樣', '獵物的視線']
        }
      },
      weapon: {
        name: '光錐躍遷',
        hasOffRate: true,
        pool: {
          rarity5: ['星海輝煌', '銀河鐵道之夜', '春水初生', '但戰鬥還未結束', '制勝的瞬間', '如泥酣眠', '棺材的迴響', '無名客的榮光', '鏡中行者', '拂曉之前', '此時恰好', '漫遊指引'],
          rarity4: ['別讓世界停下來', '決心如汗珠般閃耀', '獵物的視線', '餘生的第一天', '記憶中的模樣', '舞！舞！舞！', '此時恰好', '銀河淪陷', '點個關注', '無處可逃', '我們終將重逢', '星火璀璨'],
          rarity3: ['琥珀', '鋒鏑', '天傾', '樂團', '蕃息', '嘉果', '物穰', '同一種心情', '餘生的第一天', '記憶中的模樣', '獵物的視線']
        }
      }
    }
  },
  zzz: {
    name: '絕區零',
    currency: '菲林',
    pullCost: 160,
    pity: 90,
    softPity: 74,
    rates: { rarity5: 0.006, rarity4: 0.051, rarity3: 0.943 },
    guarantee4: 10,
    rarityNames: { 5: 'S級', 4: 'A級', 3: 'B級' },
    poolTypes: {
      character: {
        name: '代理人祈願',
        hasOffRate: true,
        pool: {
          rarity5: ['艾蓮', '萊卡恩', '格莉絲', '貓又', '珂蕾妲', '麗娜', '11號', '朱鳶', '安比', '萊特', '雅', '星見雅'],
          rarity4: ['妮可', '安比', '比利', '珂蕾妲', '萊卡恩', '蒼角', '本', '格莉絲', '麗娜', '貓又', '11號', '安東', '索倫'],
          rarity3: ['都市街頭球', '新手刀', '基礎音擎', '入門電鑽', '普通球拍', '訓練手套']
        }
      },
      weapon: {
        name: '音擎祈願',
        hasOffRate: true,
        pool: {
          rarity5: ['深海訪客', '鋼鐵肉墊', '硫磺石', '燃獄驅動', '嵌合編譯器', '自由落體', '雷鳴音擎', '加農轉軸', '轟鳴座艙', '時光切片', '殘心十三式', '潰散電震'],
          rarity4: ['大保底', '旋轉球棒', '燃燒瓶', '彈簧緩衝', '發射器', '光陰碎片', '情緒儀', '寶藏刀', '充能音擎', '鐳射音擎', '彈射音擎', '聚爆音擎'],
          rarity3: ['都市街頭球', '新手刀', '基礎音擎', '入門電鑽', '普通球拍', '訓練手套']
        }
      }
    }
  },
  fgo: {
    name: 'FGO',
    currency: '聖晶石',
    pullCost: 3,
    pity: 330,
    softPity: 300,
    rates: { rarity5: 0.01, rarity4: 0.03, rarity3: 0.40, rarity2: 0.03, rarity1: 0.53 },
    guarantee4: 10,
    rarityNames: { 5: 'SSR', 4: 'SR', 3: 'R', 2: 'HC', 1: 'C' },
    poolTypes: {
      character: {
        name: '從者召喚',
        hasOffRate: false,
        pool: {
          rarity5: ['阿爾托莉雅', '吉爾伽美什', '庫夫林', '斯卡哈', '沖田總司', '阿周那', '迦爾納', '奧德修斯', '太公望', '徐福', '紫式部', '清少納言', '卑彌呼', '女王梅芙'],
          rarity4: ['阿斯托爾福', '蘭斯洛特', '高文', '特里斯坦', '莫德雷德', '尼祿', '阿爾托利亞', '伊麗莎白', '瑪爾達', '卡米拉', '切斯特頓'],
          rarity3: ['庫夫林', '羅賓漢', '尤瑞艾莉', '荊軻', '呂布', '清姬', '美杜莎', '亞歷山大', '凱撒', '伊麗莎白'],
          rarity2: ['齊格飛', '菲爾吉斯', 'Leonidas', '安徒生', '莎士比亞', '莫札特'],
          rarity1: ['阿拉什', '斯巴達克斯', '荊軻', '陳宮', '小次郎', '瑪塔哈麗']
        }
      }
    }
  },
  wuwa: {
    name: '鳴潮',
    currency: '星聲',
    pullCost: 160,
    pity: 80,
    softPity: 66,
    rates: { rarity5: 0.008, rarity4: 0.06, rarity3: 0.932 },
    guarantee4: 10,
    rarityNames: { 5: '5星', 4: '4星', 3: '3星' },
    poolTypes: {
      character: {
        name: '角色祈願',
        hasOffRate: true,
        pool: {
          rarity5: ['忌炎', '吟霖', '維里奈', '安可', '凌陽', '卡卡羅', '鑒心', '淵武', '白芷', '秧秧', '桃祈', '散華', '熾霞', '丹瑾'],
          rarity4: ['白芷', '秧秧', '桃祈', '散華', '熾霞', '丹瑾', '淵武', '卡卡羅', '凌陽', '安可', '維里奈', '吟霖', '忌炎'],
          rarity3: ['行板', '永夜', '虎嘯', '紫晶', '隕星', '寒霜', '烈焰', '颶風', '雷霆']
        }
      },
      weapon: {
        name: '武器祈願',
        hasOffRate: true,
        pool: {
          rarity5: ['浩境粼光', '擎天', '時光之翼', '飛逝', '驚雷', '永夜之聲', '嘯動長天', '不滅之航', '星輝共鳴', '蒼鱗碎珠', '瞬息殘響', '淵靜長鳴'],
          rarity4: ['飛振', '今州長刀', '暗夜獵手', '永夜長夜', '喚聲的回響', '行進序曲', '鎮壓者', '重破刃', '淵夜寂靜', '遠古稜光', '穿擊槍', '千古洑流'],
          rarity3: ['行板', '永夜', '虎嘯', '紫晶', '隕星', '寒霜', '烈焰', '颶風', '雷霆']
        }
      }
    }
  },
  es: {
    name: '偶像夢幻祭',
    currency: '鑽石',
    pullCost: 250,
    pity: 250,
    softPity: 200,
    rates: { rarity5: 0.015, rarity4: 0.10, rarity3: 0.885 },
    guarantee4: 10,
    rarityNames: { 5: '5星', 4: '4星', 3: '3星' },
    poolTypes: {
      character: {
        name: '招募',
        hasOffRate: false,
        pool: {
          rarity5: ['明星昂輝', '蓮巳敬人', '月永雷歐', '朔間凜月', '鳴上嵐', '衣木更', '朱櫻司', '天祥院英智', '日日樹涉', '姬宮桃李', '伏見弓弦', '逆先夏目', '春川宙', '南雲鐵虎', '高峯翠'],
          rarity4: ['冰鷹誠矢', '明星昂輝', '遊木真', '衣木更', '天祥院英智', '日日樹涉', '姬宮桃李', '伏見弓弦', '朔間零', '月永雷歐', '瀨名泉', '朱櫻司'],
          rarity3: ['明星昂輝', '遊木真', '衣木更', '冰鷹誠矢', '真白友也', '紫之創', '葵日向', '葵裕太', '天滿光', '朱櫻司', '春川宙', '南雲鐵虎']
        }
      },
      costume: {
        name: '服裝招募',
        hasOffRate: false,
        pool: {
          rarity5: ['夢之咲制服', 'ES制服', '騎士禮服', '哥特風格', '和風浴衣', '運動套裝', '舞台服', '偶像西裝', '休閒穿搭', '冬季大衣', '夏日泳裝', '萬聖節裝', '聖誕裝', '新年和服'],
          rarity4: ['練習服', '日常便服', '學校制服', '舞台便服', '活動服裝', '限定服裝', '合作服裝', '特別紀念'],
          rarity3: ['基本服裝', '普通穿搭', '日常風格', '簡約設計', '經典款式', '休閒風格']
        }
      }
    }
  },
  pjsk: {
    name: '世界計畫',
    currency: '水晶',
    pullCost: 300,
    pity: 300,
    softPity: 250,
    rates: { rarity5: 0.0254, rarity4: 0.1146, rarity3: 0.86 },
    guarantee4: 10,
    rarityNames: { 5: '4星', 4: '3星', 3: '2星' },
    poolTypes: {
      character: {
        name: '招募',
        hasOffRate: false,
        pool: {
          rarity5: ['星乃一歌', '天馬咲希', '望月穗波', '日野森志步', '宵崎奏', '朝比奈真冬', '東雲繪名', '曉山瑞希', '鳳笑夢', '草薙寧寧', '神代類', '天馬司', '小豆澤心羽', '白石杏', '青柳冬彌', '東雲彰人'],
          rarity4: ['星乃一歌', '天馬咲希', '望月穗波', '日野森志步', '宵崎奏', '朝比奈真冬', '東雲繪名', '曉山瑞希', '鳳笑夢', '草薙寧寧', '神代類', '天馬司'],
          rarity3: ['初音未來', '鏡音連', '鏡音鈴', '巡音流歌', 'KAITO', 'MEIKO', '星乃一歌', '天馬咲希', '望月穗波', '日野森志步']
        }
      },
      costume: {
        name: '服裝招募',
        hasOffRate: false,
        pool: {
          rarity5: ['虛擬歌手', '原創服裝', '活動限定', '合作服裝', '週年紀念', '聖誕限定', '新年和服', '夏日泳裝', '萬聖節', '情人節'],
          rarity4: ['日常服裝', '舞台服裝', '活動服裝', '限定服裝', '特別款式', '紀念服裝'],
          rarity3: ['基本服裝', '普通款式', '日常風格', '簡約設計', '經典款式', '休閒穿搭']
        }
      }
    }
  }
};

let gachaState = {
  currentGame: 'genshin',
  currentPoolType: 'character',
  pity5: 0,
  pity4: 0,
  guarantee: false,
  currency: 16000,
  stats: { total: 0, rarity5: 0, rarity4: 0, rarity3: 0 },
  history: [],
  customUp: [],
  customUp4: []
};

function loadGachaState() {
  const saved = localStorage.getItem('sx_arcade_gacha');
  if (saved) {
    try {
      const state = JSON.parse(saved);
      gachaState = { ...gachaState, ...state };
    } catch (e) {
      console.warn('載入抽卡狀態失敗', e);
    }
  }
}

function saveGachaState() {
  localStorage.setItem('sx_arcade_gacha', JSON.stringify({
    ...gachaState,
    history: gachaState.history.slice(0, 50)
  }));
}

function renderGachaGame() {
  loadGachaState();
  
  const area = document.getElementById('game-area');
  area.className = 'game-area gacha-area';
  
  const config = GACHA_CONFIGS[gachaState.currentGame];
  const poolTypes = config.poolTypes;
  const availablePoolTypes = Object.keys(poolTypes);
  
  if (!availablePoolTypes.includes(gachaState.currentPoolType)) {
    gachaState.currentPoolType = availablePoolTypes[0];
  }
  
  const currentPool = poolTypes[gachaState.currentPoolType];
  
  area.innerHTML = `
    <div class="gacha-container">
      <div class="game-selector">
        <div class="selector-label">選擇遊戲</div>
        <div class="game-tabs" id="game-tabs">
          ${Object.entries(GACHA_CONFIGS).map(([key, cfg]) => `
            <button class="game-tab ${key === gachaState.currentGame ? 'active' : ''}" data-game="${key}">${cfg.name}</button>
          `).join('')}
        </div>
      </div>

      <div class="pool-selector">
        <div class="selector-label">選擇池類型</div>
        <div class="pool-tabs" id="pool-tabs">
          ${Object.entries(poolTypes).map(([key, pool]) => `
            <button class="pool-tab ${key === gachaState.currentPoolType ? 'active' : ''}" data-pool="${key}">${pool.name}</button>
          `).join('')}
        </div>
      </div>

      <div class="config-section">
        <div class="config-header">
          <h3><i class="fas fa-cog"></i> 卡池設定</h3>
          <button class="config-toggle-btn" onclick="toggleConfigPanel()">
            <i class="fas fa-chevron-down" id="config-toggle-icon"></i>
          </button>
        </div>
        <div class="config-panel" id="config-panel">
          <div class="config-row">
            <div class="config-label">當期UP (5星)</div>
            <div class="char-select-area">
              <div class="char-tags" id="up-char-tags">
                ${gachaState.customUp.map(char => `
                  <span class="char-tag up-tag" onclick="removeUpChar('${char}')">${char} <i class="fas fa-times"></i></span>
                `).join('')}
              </div>
              <div class="char-input-row">
                <input type="text" id="up-char-input" class="char-input" placeholder="輸入UP名稱">
                <button class="add-char-btn" onclick="addUpChar()">新增</button>
              </div>
            </div>
          </div>
          
          <div class="config-row">
            <div class="config-label">陪跑 (4星UP)</div>
            <div class="char-select-area">
              <div class="char-tags" id="up4-char-tags">
                ${gachaState.customUp4.map(char => `
                  <span class="char-tag up4-tag" onclick="removeUp4Char('${char}')">${char} <i class="fas fa-times"></i></span>
                `).join('')}
              </div>
              <div class="char-input-row">
                <input type="text" id="up4-char-input" class="char-input" placeholder="輸入4星陪跑">
                <button class="add-char-btn" onclick="addUp4Char()">新增</button>
              </div>
            </div>
          </div>
          
          <div class="config-info">
            <i class="fas fa-info-circle"></i>
            <span>${currentPool.hasOffRate ? '此池有歪池機制：50%機率抽到UP，歪了則進入大保底' : '此池無歪池機制'}</span>
          </div>
        </div>
      </div>

      <div class="banner-section">
        <div class="banner-card">
          <div class="banner-image">
            <div class="banner-placeholder">
              <i class="fas fa-star"></i>
              <span id="banner-title">${getBannerTitle()}</span>
            </div>
          </div>
          <div class="banner-info">
            <div class="currency-info">
              <i class="fas fa-gem"></i>
              <span id="gacha-currency">${gachaState.currency}</span>
            </div>
            <div class="pity-info">
              <span>保底: <strong id="pity-count">${gachaState.pity5}</strong>/${config.pity}</span>
              <span class="guarantee-status" id="guarantee-status">${gachaState.guarantee ? '大保底' : ''}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="gacha-buttons">
        <button class="gacha-btn single" onclick="doGacha(1)">
          <span class="btn-label">單抽</span>
          <span class="btn-cost"><i class="fas fa-gem"></i> ${config.pullCost}</span>
        </button>
        <button class="gacha-btn ten" onclick="doGacha(10)">
          <span class="btn-label">十連</span>
          <span class="btn-cost"><i class="fas fa-gem"></i> ${config.pullCost * 10}</span>
        </button>
      </div>

      <div class="stats-section">
        <div class="stats-header">
          <h3><i class="fas fa-chart-pie"></i> 統計</h3>
          <button class="reset-btn" onclick="resetGachaStats()"><i class="fas fa-rotate-right"></i> 重置</button>
        </div>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value" id="total-pulls">${gachaState.stats.total}</div>
            <div class="stat-label">總抽數</div>
          </div>
          <div class="stat-card rarity-5">
            <div class="stat-value" id="count-5">${gachaState.stats.rarity5}</div>
            <div class="stat-label">${config.rarityNames[5]}</div>
          </div>
          <div class="stat-card rarity-4">
            <div class="stat-value" id="count-4">${gachaState.stats.rarity4}</div>
            <div class="stat-label">${config.rarityNames[4]}</div>
          </div>
          <div class="stat-card rarity-3">
            <div class="stat-value" id="count-3">${gachaState.stats.rarity3}</div>
            <div class="stat-label">${config.rarityNames[3]}</div>
          </div>
        </div>
        <div class="rate-info">
          <span>5星: <strong id="rate-5">${gachaState.stats.total > 0 ? ((gachaState.stats.rarity5 / gachaState.stats.total) * 100).toFixed(2) : '0.00'}%</strong></span>
          <span>4星: <strong id="rate-4">${gachaState.stats.total > 0 ? ((gachaState.stats.rarity4 / gachaState.stats.total) * 100).toFixed(2) : '0.00'}%</strong></span>
        </div>
      </div>

      <div class="history-section">
        <h3><i class="fas fa-history"></i> 最近</h3>
        <div class="history-list" id="history-list">
          ${gachaState.history.length === 0 ? '<div class="history-empty">尚無記錄</div>' : 
            gachaState.history.slice(0, 10).map(item => `
              <div class="history-item rarity-${item.rarity}">
                <div class="history-icon"><i class="fas fa-star"></i></div>
                <div class="history-info">
                  <div class="history-name">${item.name}${item.isUp ? ' UP' : ''}${item.isOffRate ? ' 歪' : ''}</div>
                  <div class="history-meta">${item.rarityName}</div>
                </div>
              </div>
            `).join('')}
        </div>
      </div>
    </div>

    <div class="result-modal hidden" id="gacha-result-modal">
      <div class="result-content">
        <div class="result-header">
          <h2 id="result-title">抽卡結果</h2>
          <button class="close-btn" onclick="closeGachaResult()"><i class="fas fa-times"></i></button>
        </div>
        <div class="result-items" id="result-items"></div>
        <button class="continue-btn" onclick="closeGachaResult()">繼續</button>
      </div>
    </div>
  `;
  
  document.getElementById('game-tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.game-tab');
    if (tab) {
      selectGachaGame(tab.dataset.game);
    }
  });
  
  document.getElementById('pool-tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.pool-tab');
    if (tab) {
      selectPoolType(tab.dataset.pool);
    }
  });
  
  document.getElementById('up-char-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addUpChar();
  });
  
  document.getElementById('up4-char-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addUp4Char();
  });
}

function getBannerTitle() {
  const config = GACHA_CONFIGS[gachaState.currentGame];
  const poolTypes = config.poolTypes;
  const currentPool = poolTypes[gachaState.currentPoolType] || Object.values(poolTypes)[0];
  
  if (gachaState.customUp.length > 0) {
    return gachaState.customUp.join(' / ') + ' UP';
  }
  return currentPool.name;
}

function selectPoolType(poolType) {
  gachaState.currentPoolType = poolType;
  gachaState.pity5 = 0;
  gachaState.pity4 = 0;
  gachaState.guarantee = false;
  gachaState.customUp = [];
  gachaState.customUp4 = [];
  
  document.querySelectorAll('.pool-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.pool === poolType);
  });
  
  const config = GACHA_CONFIGS[gachaState.currentGame];
  const currentPool = config.poolTypes[poolType];
  
  document.getElementById('banner-title').textContent = currentPool.name;
  document.getElementById('pity-count').textContent = `0/${config.pity}`;
  document.getElementById('guarantee-status').textContent = '';
  
  const configInfo = document.querySelector('.config-info span');
  if (configInfo) {
    configInfo.textContent = currentPool.hasOffRate ? '此池有歪池機制：50%機率抽到UP，歪了則進入大保底' : '此池無歪池機制';
  }
  
  updateCharTags();
  saveGachaState();
}

function toggleConfigPanel() {
  const panel = document.getElementById('config-panel');
  const icon = document.getElementById('config-toggle-icon');
  panel.classList.toggle('collapsed');
  icon.classList.toggle('fa-chevron-down');
  icon.classList.toggle('fa-chevron-up');
}

function addUpChar() {
  const input = document.getElementById('up-char-input');
  const char = input.value.trim();
  if (char && !gachaState.customUp.includes(char)) {
    gachaState.customUp.push(char);
    input.value = '';
    updateCharTags();
    saveGachaState();
  }
}

function removeUpChar(char) {
  gachaState.customUp = gachaState.customUp.filter(c => c !== char);
  updateCharTags();
  saveGachaState();
}

function addUp4Char() {
  const input = document.getElementById('up4-char-input');
  const char = input.value.trim();
  if (char && !gachaState.customUp4.includes(char)) {
    gachaState.customUp4.push(char);
    input.value = '';
    updateCharTags();
    saveGachaState();
  }
}

function removeUp4Char(char) {
  gachaState.customUp4 = gachaState.customUp4.filter(c => c !== char);
  updateCharTags();
  saveGachaState();
}

function updateCharTags() {
  const upTags = document.getElementById('up-char-tags');
  if (upTags) {
    upTags.innerHTML = gachaState.customUp.map(char => `
      <span class="char-tag up-tag" onclick="removeUpChar('${char}')">${char} <i class="fas fa-times"></i></span>
    `).join('');
  }
  
  const up4Tags = document.getElementById('up4-char-tags');
  if (up4Tags) {
    up4Tags.innerHTML = gachaState.customUp4.map(char => `
      <span class="char-tag up4-tag" onclick="removeUp4Char('${char}')">${char} <i class="fas fa-times"></i></span>
    `).join('');
  }
  
  document.getElementById('banner-title').textContent = getBannerTitle();
}

function selectGachaGame(game) {
  gachaState.currentGame = game;
  gachaState.currentPoolType = Object.keys(GACHA_CONFIGS[game].poolTypes)[0];
  gachaState.pity5 = 0;
  gachaState.pity4 = 0;
  gachaState.guarantee = false;
  gachaState.customUp = [];
  gachaState.customUp4 = [];
  
  document.querySelectorAll('.game-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.game === game);
  });
  
  const config = GACHA_CONFIGS[game];
  const poolTypes = config.poolTypes;
  const firstPoolType = Object.keys(poolTypes)[0];
  const firstPool = poolTypes[firstPoolType];
  
  const poolTabsContainer = document.getElementById('pool-tabs');
  if (poolTabsContainer) {
    poolTabsContainer.innerHTML = Object.entries(poolTypes).map(([key, pool]) => `
      <button class="pool-tab ${key === gachaState.currentPoolType ? 'active' : ''}" data-pool="${key}">${pool.name}</button>
    `).join('');
  }
  
  document.getElementById('banner-title').textContent = firstPool.name;
  document.getElementById('pity-count').textContent = `0/${config.pity}`;
  document.getElementById('guarantee-status').textContent = '';
  
  document.querySelectorAll('.stat-card.rarity-5 .stat-label').forEach(el => el.textContent = config.rarityNames[5]);
  document.querySelectorAll('.stat-card.rarity-4 .stat-label').forEach(el => el.textContent = config.rarityNames[4]);
  document.querySelectorAll('.stat-card.rarity-3 .stat-label').forEach(el => el.textContent = config.rarityNames[3]);
  
  document.querySelector('.gacha-btn.single .btn-cost').innerHTML = `<i class="fas fa-gem"></i> ${config.pullCost}`;
  document.querySelector('.gacha-btn.ten .btn-cost').innerHTML = `<i class="fas fa-gem"></i> ${config.pullCost * 10}`;
  
  const configInfo = document.querySelector('.config-info span');
  if (configInfo) {
    configInfo.textContent = firstPool.hasOffRate ? '此池有歪池機制：50%機率抽到UP，歪了則進入大保底' : '此池無歪池機制';
  }
  
  updateCharTags();
  saveGachaState();
}

function calculateRarity(config) {
  gachaState.pity5++;
  gachaState.pity4++;
  
  let adjusted5Rate = config.rates.rarity5;
  if (gachaState.pity5 >= config.softPity) {
    const extraRate = (gachaState.pity5 - config.softPity + 1) * 0.06;
    adjusted5Rate = Math.min(adjusted5Rate + extraRate, 1);
  }
  
  if (gachaState.pity5 >= config.pity) {
    return 5;
  }
  
  if (Math.random() < adjusted5Rate) {
    return 5;
  }
  
  if (gachaState.pity4 >= config.guarantee4) {
    return 4;
  }
  
  let adjusted4Rate = config.rates.rarity4;
  if (gachaState.pity4 > 1) {
    adjusted4Rate += (gachaState.pity4 - 1) * 0.02;
  }
  
  if (Math.random() < adjusted4Rate) {
    return 4;
  }
  
  return 3;
}

function pullGacha() {
  const config = GACHA_CONFIGS[gachaState.currentGame];
  const currentPool = config.poolTypes[gachaState.currentPoolType] || Object.values(config.poolTypes)[0];
  const rarity = calculateRarity(config);
  
  let pool;
  let rarityName;
  let isUp = false;
  let isOffRate = false;
  
  if (rarity === 5) {
    rarityName = config.rarityNames[5];
    gachaState.stats.rarity5++;
    gachaState.pity5 = 0;
    
    const hasCustomUp = gachaState.customUp.length > 0;
    const hasOffRate = currentPool.hasOffRate;
    
    if (hasCustomUp) {
      if (hasOffRate) {
        if (gachaState.guarantee) {
          pool = gachaState.customUp;
          isUp = true;
          gachaState.guarantee = false;
        } else {
          if (Math.random() < 0.5) {
            pool = gachaState.customUp;
            isUp = true;
          } else {
            pool = currentPool.pool.rarity5;
            isOffRate = true;
            gachaState.guarantee = true;
          }
        }
      } else {
        pool = gachaState.customUp;
        isUp = true;
      }
    } else {
      pool = currentPool.pool.rarity5;
      if (hasOffRate) {
        if (gachaState.guarantee) {
          gachaState.guarantee = false;
        } else if (Math.random() < 0.5) {
          gachaState.guarantee = true;
        }
      }
    }
  } else if (rarity === 4) {
    rarityName = config.rarityNames[4];
    gachaState.stats.rarity4++;
    gachaState.pity4 = 0;
    
    if (gachaState.customUp4.length > 0 && Math.random() < 0.5) {
      pool = gachaState.customUp4;
      isUp = true;
    } else {
      pool = currentPool.pool.rarity4;
    }
  } else {
    pool = currentPool.pool.rarity3;
    rarityName = config.rarityNames[3];
    gachaState.stats.rarity3++;
  }
  
  const name = pool[Math.floor(Math.random() * pool.length)];
  gachaState.stats.total++;
  
  const item = { name, rarity, rarityName, isUp, isOffRate };
  gachaState.history.unshift(item);
  
  return item;
}

function doGacha(count) {
  const config = GACHA_CONFIGS[gachaState.currentGame];
  const cost = config.pullCost * count;
  
  if (gachaState.currency < cost) {
    alert('貨幣不足！');
    return;
  }
  
  gachaState.currency -= cost;
  
  const results = [];
  for (let i = 0; i < count; i++) {
    results.push(pullGacha());
  }
  
  updateGachaDisplay();
  showGachaResult(results);
  saveGachaState();
}

function updateGachaDisplay() {
  const config = GACHA_CONFIGS[gachaState.currentGame];
  
  document.getElementById('gacha-currency').textContent = gachaState.currency;
  document.getElementById('pity-count').textContent = `${gachaState.pity5}/${config.pity}`;
  document.getElementById('guarantee-status').textContent = gachaState.guarantee ? '大保底' : '';
  
  document.getElementById('total-pulls').textContent = gachaState.stats.total;
  document.getElementById('count-5').textContent = gachaState.stats.rarity5;
  document.getElementById('count-4').textContent = gachaState.stats.rarity4;
  document.getElementById('count-3').textContent = gachaState.stats.rarity3;
  
  const rate5 = gachaState.stats.total > 0 ? ((gachaState.stats.rarity5 / gachaState.stats.total) * 100).toFixed(2) : '0.00';
  const rate4 = gachaState.stats.total > 0 ? ((gachaState.stats.rarity4 / gachaState.stats.total) * 100).toFixed(2) : '0.00';
  document.getElementById('rate-5').textContent = `${rate5}%`;
  document.getElementById('rate-4').textContent = `${rate4}%`;
  
  const historyList = document.getElementById('history-list');
  historyList.innerHTML = gachaState.history.slice(0, 10).map(item => `
    <div class="history-item rarity-${item.rarity}">
      <div class="history-icon"><i class="fas fa-star"></i></div>
      <div class="history-info">
        <div class="history-name">${item.name}${item.isUp ? ' UP' : ''}${item.isOffRate ? ' 歪' : ''}</div>
        <div class="history-meta">${item.rarityName}</div>
      </div>
    </div>
  `).join('') || '<div class="history-empty">尚無記錄</div>';
}

function showGachaResult(results) {
  results.sort((a, b) => b.rarity - a.rarity);
  
  const resultItems = document.getElementById('result-items');
  resultItems.innerHTML = results.map(item => `
    <div class="result-item rarity-${item.rarity}">
      <div class="result-item-icon"><i class="fas fa-star"></i></div>
      <div class="result-item-name">${item.name}${item.isUp ? ' UP' : ''}${item.isOffRate ? ' 歪' : ''}</div>
    </div>
  `).join('');
  
  const hasUp = results.some(r => r.isUp && r.rarity === 5);
  const has5Star = results.some(r => r.rarity === 5);
  const hasOffRate = results.some(r => r.isOffRate);
  
  let title = '抽卡結果';
  if (hasUp) title = '★ 獲得 UP！';
  else if (hasOffRate) title = '★ 歪了...';
  else if (has5Star) title = '★ 獲得 5星！';
  
  document.getElementById('result-title').textContent = title;
  
  document.getElementById('gacha-result-modal').classList.remove('hidden');
}

function closeGachaResult() {
  document.getElementById('gacha-result-modal').classList.add('hidden');
}

function resetGachaStats() {
  if (!confirm('確定要重置所有統計嗎？')) return;
  
  gachaState = {
    currentGame: gachaState.currentGame,
    pity5: 0,
    pity4: 0,
    guarantee: false,
    currency: 16000,
    stats: { total: 0, rarity5: 0, rarity4: 0, rarity3: 0 },
    history: [],
    customUp: gachaState.customUp,
    customUp4: gachaState.customUp4
  };
  
  updateGachaDisplay();
  saveGachaState();
}

// ============ 吃角子老虎機 ============
const SLOT_ICONS = [
  'apple', 'apricot', 'banana', 'big_win', 'cherry', 'grapes', 
  'lemon', 'lucky_seven', 'orange', 'pear', 'strawberry', 'watermelon'
];

const SLOT_PAYOUTS = {
  'lucky_seven': { three: 100, two: 10 },
  'big_win': { three: 50, two: 5 },
  'cherry': { three: 30, two: 3 },
  'grapes': { three: 20, two: 2 },
  'watermelon': { three: 15, two: 2 },
  'strawberry': { three: 12, two: 1 },
  'banana': { three: 10, two: 1 },
  'orange': { three: 8, two: 1 },
  'apple': { three: 6, two: 0 },
  'pear': { three: 5, two: 0 },
  'lemon': { three: 4, two: 0 },
  'apricot': { three: 3, two: 0 }
};

let slotState = {
  cols: null,
  spinning: false,
  bet: 10,
  totalWin: 0,
  totalSpins: 0,
  lastWin: 0
};

function loadSlotState() {
  const saved = localStorage.getItem('sx_arcade_slot');
  if (saved) {
    try {
      const state = JSON.parse(saved);
      slotState = { ...slotState, ...state, spinning: false };
    } catch (e) {
      console.warn('載入老虎機狀態失敗', e);
    }
  }
}

function saveSlotState() {
  localStorage.setItem('sx_arcade_slot', JSON.stringify({
    bet: slotState.bet,
    totalWin: slotState.totalWin,
    totalSpins: slotState.totalSpins
  }));
}

function renderSlotGame() {
  loadSlotState();
  
  const area = document.getElementById('game-area');
  area.className = 'game-area slot-area';
  
  area.innerHTML = `
    <div class="slot-container">
      <div class="slot-stats">
        <div class="slot-stat">
          <span class="stat-label">總轉動</span>
          <span class="stat-value" id="slot-total-spins">${slotState.totalSpins}</span>
        </div>
        <div class="slot-stat">
          <span class="stat-label">總贏得</span>
          <span class="stat-value" id="slot-total-win">${slotState.totalWin}</span>
        </div>
      </div>
      
      <div class="slot-machine" id="slot-machine">
        <div class="slot-window">
          <div class="slot-border">
            <div class="slot-reels">
              <div class="reel-spacer"></div>
              <div class="reel-outer"><div class="reel"></div></div>
              <div class="reel-spacer"></div>
              <div class="reel-outer"><div class="reel"></div></div>
              <div class="reel-spacer"></div>
              <div class="reel-outer"><div class="reel"></div></div>
              <div class="reel-spacer"></div>
              <div class="reel-outer"><div class="reel"></div></div>
              <div class="reel-spacer"></div>
              <div class="reel-outer"><div class="reel"></div></div>
              <div class="reel-spacer"></div>
            </div>
          </div>
        </div>
        
        <div class="slot-win-display" id="slot-win-display">
          <span class="win-label">贏得</span>
          <span class="win-value" id="slot-last-win">0</span>
        </div>
      </div>
      
      <div class="slot-controls">
        <div class="bet-control">
          <button class="bet-btn" onclick="changeSlotBet(-5)">-5</button>
          <div class="bet-display">
            <span class="bet-label">下注</span>
            <span class="bet-value" id="slot-bet">${slotState.bet}</span>
          </div>
          <button class="bet-btn" onclick="changeSlotBet(5)">+5</button>
        </div>
        
        <button class="spin-btn" id="spin-btn" onclick="spinSlot()">
          <i class="fas fa-sync-alt"></i>
          <span>轉動</span>
        </button>
      </div>
      
      <div class="slot-paytable">
        <h4><i class="fas fa-list"></i> 賠率表</h4>
        <div class="paytable-grid">
          <div class="paytable-item top">
            <div class="pay-icon">7</div>
            <div class="pay-multi">x100</div>
          </div>
          <div class="paytable-item">
            <div class="pay-icon">★</div>
            <div class="pay-multi">x50</div>
          </div>
          <div class="paytable-item">
            <div class="pay-icon">🍒</div>
            <div class="pay-multi">x30</div>
          </div>
          <div class="paytable-item">
            <div class="pay-icon">🍇</div>
            <div class="pay-multi">x20</div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  initSlotReels();
}

function initSlotReels() {
  slotState.cols = document.querySelectorAll('.slot-reels .reel');
  const baseItemAmount = 40;
  
  for (let i = 0; i < slotState.cols.length; ++i) {
    let col = slotState.cols[i];
    let amountOfItems = baseItemAmount + (i * 3);
    let elms = '';
    let firstThreeElms = '';
    
    for (let x = 0; x < amountOfItems; x++) {
      let icon = getRandomSlotIcon();
      let item = `<div class="slot-icon" data-item="${icon}"><img src="slot-items/${icon}.png"></div>`;
      elms += item;
      if (x < 3) firstThreeElms += item;
    }
    col.innerHTML = elms + firstThreeElms;
  }
}

function getRandomSlotIcon() {
  return SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
}

function changeSlotBet(delta) {
  const newBet = slotState.bet + delta;
  if (newBet >= 5 && newBet <= 100) {
    slotState.bet = newBet;
    document.getElementById('slot-bet').textContent = slotState.bet;
    saveSlotState();
  }
}

function spinSlot() {
  if (slotState.spinning) return;
  
  const spinBtn = document.getElementById('spin-btn');
  const machine = document.getElementById('slot-machine');
  
  if (coins < slotState.bet) {
    alert('金幣不足！');
    return;
  }
  
  coins -= slotState.bet;
  saveCoins();
  updateCoinsDisplay();
  
  slotState.spinning = true;
  spinBtn.disabled = true;
  machine.classList.add('spinning');
  
  const BASE_DURATION = 2.7;
  const COLUMN_DURATION = 0.3;
  let duration = BASE_DURATION + (Math.floor(Math.random() * 10) / 100);
  
  for (let col of slotState.cols) {
    duration += COLUMN_DURATION + (Math.floor(Math.random() * 10) / 100);
    col.style.animationDuration = duration + 's';
  }
  
  setTimeout(setSlotResult, BASE_DURATION * 1000 / 2);
  
  setTimeout(() => {
    machine.classList.remove('spinning');
    spinBtn.disabled = false;
    slotState.spinning = false;
    
    const win = calculateSlotWin();
    if (win > 0) {
      coins += win;
      slotState.totalWin += win;
      saveCoins();
      updateCoinsDisplay();
    }
    
    slotState.totalSpins++;
    slotState.lastWin = win;
    saveSlotState();
    
    document.getElementById('slot-last-win').textContent = win;
    document.getElementById('slot-total-spins').textContent = slotState.totalSpins;
    document.getElementById('slot-total-win').textContent = slotState.totalWin;
    
    if (win > 0) {
      const winDisplay = document.getElementById('slot-win-display');
      winDisplay.classList.add('winning');
      setTimeout(() => winDisplay.classList.remove('winning'), 1000);
    }
  }, duration * 1000);
}

function setSlotResult() {
  for (let col of slotState.cols) {
    let results = [
      getRandomSlotIcon(),
      getRandomSlotIcon(),
      getRandomSlotIcon()
    ];
    
    let icons = col.querySelectorAll('.slot-icon img');
    for (let x = 0; x < 3; x++) {
      icons[x].setAttribute('src', `slot-items/${results[x]}.png`);
      icons[(icons.length - 3) + x].setAttribute('src', `slot-items/${results[x]}.png`);
    }
  }
}

function calculateSlotWin() {
  const results = [];
  
  for (let col of slotState.cols) {
    const icons = col.querySelectorAll('.slot-icon');
    const middleIcon = icons[icons.length - 2];
    results.push(middleIcon.dataset.item);
  }
  
  const counts = {};
  for (let icon of results) {
    counts[icon] = (counts[icon] || 0) + 1;
  }
  
  let totalWin = 0;
  
  for (let [icon, count] of Object.entries(counts)) {
    const payout = SLOT_PAYOUTS[icon];
    if (payout) {
      if (count >= 3) {
        totalWin += payout.three * slotState.bet;
      } else if (count === 2) {
        totalWin += payout.two * slotState.bet;
      }
    }
  }
  
  return totalWin;
}

// ============ 事件綁定 ============
gamesGrid.addEventListener('click', (e) => {
  const card = e.target.closest('.game-card');
  if (card) {
    openGame(card.dataset.game);
  }
});

document.addEventListener('keydown', (e) => {
  if (currentGame === 'snake') {
    const keyMap = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right'
    };
    if (keyMap[e.key]) {
      e.preventDefault();
      changeSnakeDirection(keyMap[e.key]);
    }
  }
});

// ============ 初始化 ============
animationEnabled = loadAnimationSetting();
updateAnimationToggle();
playNeonIntro();

coins = loadCoins();
highScores = loadScores();
updateCoinsDisplay();
updateScoresDisplay();
