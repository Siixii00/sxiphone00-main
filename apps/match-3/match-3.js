const boardEl = document.getElementById('board');
const worldsScreen = document.getElementById('worlds-screen');
const worldsGrid = document.getElementById('worlds-grid');
const enterLatestBtn = document.getElementById('enter-latest');
const gameStatus = document.getElementById('game-status');
const gameControls = document.getElementById('game-controls');
const gameBoard = document.getElementById('game-board');
const gameFooter = document.getElementById('game-footer');
const levelSelect = document.getElementById('level-select');
const difficultySelect = document.getElementById('difficulty-select');
const generateBtn = document.getElementById('generate-level');
const genDifficultySelect = document.getElementById('gen-difficulty');
const genThemeSelect = document.getElementById('gen-theme');
const genCountInput = document.getElementById('gen-count');
const restartBtn = document.getElementById('restart-level');
const levelLabel = document.getElementById('level-label');
const targetLabel = document.getElementById('target-label');
const scoreLabel = document.getElementById('score-label');
const movesLabel = document.getElementById('moves-label');
const levelStatus = document.getElementById('level-status');

const LEVEL_COUNT = 100;
const BOARD_SIZE = 7;
const SHAPES = [
  [
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1]
  ],
  [
    [0,1,1,1,1,1,0],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [0,1,1,1,1,1,0]
  ],
  [
    [0,0,1,1,1,0,0],
    [0,1,1,1,1,1,0],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [0,1,1,1,1,1,0],
    [0,0,1,1,1,0,0]
  ]
];
const FRUITS = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐'];
const LEVEL_STORAGE_KEY = 'sx_match3_levels';
const LAST_LEVEL_KEY = 'sx_match3_last_level';
const LEVEL_SCORE_KEY = 'sx_match3_level_scores';

let board = [];
let activeShape = SHAPES[0];
let selectedIndex = null;
let currentLevel = 1;
let score = 0;
let moves = 0;
let target = 0;

const difficultyConfig = {
  easy: { moves: 26, target: 650, fruitCount: 4 },
  normal: { moves: 22, target: 820, fruitCount: 5 },
  hard: { moves: 18, target: 980, fruitCount: 6 }
};

const WORLDS = [
  { id: 1, title: '世界 1', theme: '水果果盤', icon: '🍓', levels: 1 },
  { id: 2, title: '世界 2', theme: '蔬菜樂園', icon: '🥦', levels: 1 },
  { id: 3, title: '世界 3', theme: '熱帶海島', icon: '🍍', levels: 1 },
  { id: 4, title: '世界 4', theme: '甜點工坊', icon: '🧁', levels: 1 }
];

function getRandomFruit(fruitCount) {
  return FRUITS[Math.floor(Math.random() * fruitCount)];
}

function generateEmptyBoard() {
  return Array.from({ length: BOARD_SIZE * BOARD_SIZE }, () => null);
}

function getShapeValue(index) {
  const row = Math.floor(index / BOARD_SIZE);
  const col = index % BOARD_SIZE;
  return activeShape?.[row]?.[col] === 1;
}

function hasMatchAt(index, tempBoard = board) {
  const row = Math.floor(index / BOARD_SIZE);
  const col = index % BOARD_SIZE;
  const fruit = tempBoard[index];
  if (!fruit) return false;

  let count = 1;
  let left = col - 1;
  while (left >= 0 && tempBoard[row * BOARD_SIZE + left] === fruit) {
    count += 1;
    left -= 1;
  }
  let right = col + 1;
  while (right < BOARD_SIZE && tempBoard[row * BOARD_SIZE + right] === fruit) {
    count += 1;
    right += 1;
  }
  if (count >= 3) return true;

  count = 1;
  let up = row - 1;
  while (up >= 0 && tempBoard[up * BOARD_SIZE + col] === fruit) {
    count += 1;
    up -= 1;
  }
  let down = row + 1;
  while (down < BOARD_SIZE && tempBoard[down * BOARD_SIZE + col] === fruit) {
    count += 1;
    down += 1;
  }
  return count >= 3;
}

function createBoard(config) {
  const tempBoard = generateEmptyBoard();
  for (let i = 0; i < tempBoard.length; i += 1) {
    if (!getShapeValue(i)) {
      tempBoard[i] = null;
      continue;
    }
    let fruit = getRandomFruit(config.fruitCount);
    tempBoard[i] = fruit;
    let safety = 0;
    while (hasMatchAt(i, tempBoard) && safety < 10) {
      fruit = getRandomFruit(config.fruitCount);
      tempBoard[i] = fruit;
      safety += 1;
    }
  }
  return tempBoard;
}

function renderBoard() {
  if (!boardEl) return;
  boardEl.innerHTML = '';
  board.forEach((fruit, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.textContent = fruit || '';
    tile.dataset.index = index;
    if (!getShapeValue(index)) {
      tile.classList.add('blocked');
      tile.disabled = true;
    }
    if (selectedIndex === index) tile.classList.add('selected');
    tile.addEventListener('click', () => handleTileClick(index));
    boardEl.appendChild(tile);
  });
}

function loadScoreMap() {
  const raw = localStorage.getItem(LEVEL_SCORE_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

function saveScoreMap(map) {
  localStorage.setItem(LEVEL_SCORE_KEY, JSON.stringify(map));
}

function calcStars(scoreValue, targetValue) {
  if (scoreValue >= targetValue) return 3;
  if (scoreValue >= targetValue * 0.7) return 2;
  if (scoreValue >= targetValue * 0.4) return 1;
  return 0;
}

function buildWorlds() {
  if (!worldsGrid) return;
  const scoreMap = loadScoreMap();
  const levelsPerWorld = Math.ceil(LEVEL_COUNT / WORLDS.length);
  worldsGrid.innerHTML = WORLDS.map((world, idx) => {
    const startLevel = idx * levelsPerWorld + 1;
    const endLevel = Math.min(LEVEL_COUNT, startLevel + levelsPerWorld - 1);
    const levelButtons = [];
    for (let level = startLevel; level <= endLevel; level += 1) {
      const subIndex = level - startLevel + 1;
      const bestScore = scoreMap[level]?.score || 0;
      const levelTarget = scoreMap[level]?.target || (difficultyConfig.normal.target + level * 5);
      const stars = calcStars(bestScore, levelTarget);
      const starText = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      levelButtons.push(`
        <button class="world-level-btn" type="button" data-level="${level}" data-stars="${stars}">
          <div class="level-label">${world.id}-${subIndex}</div>
          <div class="stars">${starText}</div>
        </button>
      `);
    }
    return `
      <div class="world-card">
        <div class="world-header">
          <div>
            <div class="world-title">${world.icon} ${world.title}</div>
            <div class="world-theme">主題：${world.theme}</div>
          </div>
          <span class="world-theme">${startLevel}-${endLevel}</span>
        </div>
        <div class="world-levels">${levelButtons.join('')}</div>
      </div>
    `;
  }).join('');

  worldsGrid.querySelectorAll('[data-level]').forEach(btn => {
    btn.addEventListener('click', () => {
      const level = Number(btn.dataset.level);
      startLevel(level);
    });
  });
}

function toggleGameView(showGame) {
  const hide = !showGame;
  worldsScreen?.classList.toggle('hidden', showGame);
  gameStatus?.classList.toggle('hidden', hide);
  gameControls?.classList.toggle('hidden', hide);
  gameBoard?.classList.toggle('hidden', hide);
  gameFooter?.classList.toggle('hidden', hide);
}

function updateStatus() {
  levelLabel.textContent = String(currentLevel);
  targetLabel.textContent = String(target);
  scoreLabel.textContent = String(score);
  movesLabel.textContent = String(moves);
  levelStatus.textContent = score >= target ? '🎉 達成目標！可以挑戰下一關' : '';
}

function loadLevels() {
  const raw = localStorage.getItem(LEVEL_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= LEVEL_COUNT) return parsed;
    } catch {
      return null;
    }
  }
  return null;
}

function generateLevels() {
  const levels = [];
  for (let i = 1; i <= LEVEL_COUNT; i += 1) {
    const tier = i <= 30 ? 'easy' : i <= 70 ? 'normal' : 'hard';
    const config = difficultyConfig[tier];
    levels.push({
      level: i,
      difficulty: tier,
      moves: config.moves,
      target: config.target + i * 5
    });
  }
  localStorage.setItem(LEVEL_STORAGE_KEY, JSON.stringify(levels));
  return levels;
}

const levelData = loadLevels() || generateLevels();

function populateLevelSelect() {
  if (!levelSelect) return;
  levelSelect.innerHTML = levelData.map(data => `<option value="${data.level}">第 ${data.level} 關</option>`).join('');
}

function setupLevel(level) {
  const data = levelData.find(item => item.level === level) || levelData[0];
  const difficulty = difficultySelect?.value || data.difficulty;
  const config = difficultyConfig[difficulty];
  activeShape = SHAPES[(level - 1) % SHAPES.length];
  currentLevel = data.level;
  score = 0;
  moves = config.moves;
  target = config.target + data.level * 5;
  board = createBoard(config);
  selectedIndex = null;
  updateStatus();
  renderBoard();
  localStorage.setItem(LAST_LEVEL_KEY, String(currentLevel));
}

function getMatches(tempBoard = board) {
  const matches = new Set();
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    let run = 1;
    for (let col = 1; col <= BOARD_SIZE; col += 1) {
      const current = tempBoard[row * BOARD_SIZE + col];
      const prev = tempBoard[row * BOARD_SIZE + col - 1];
      if (current && current === prev) {
        run += 1;
      } else {
        if (run >= 3) {
          for (let k = 0; k < run; k += 1) {
            matches.add(row * BOARD_SIZE + col - 1 - k);
          }
        }
        run = 1;
      }
    }
  }

  for (let col = 0; col < BOARD_SIZE; col += 1) {
    let run = 1;
    for (let row = 1; row <= BOARD_SIZE; row += 1) {
      const current = tempBoard[row * BOARD_SIZE + col];
      const prev = tempBoard[(row - 1) * BOARD_SIZE + col];
      if (current && current === prev) {
        run += 1;
      } else {
        if (run >= 3) {
          for (let k = 0; k < run; k += 1) {
            matches.add((row - 1 - k) * BOARD_SIZE + col);
          }
        }
        run = 1;
      }
    }
  }
  return Array.from(matches);
}

function collapseBoard(config) {
  for (let col = 0; col < BOARD_SIZE; col += 1) {
    const column = [];
    for (let row = BOARD_SIZE - 1; row >= 0; row -= 1) {
      const idx = row * BOARD_SIZE + col;
      if (board[idx]) column.push(board[idx]);
    }
    for (let row = BOARD_SIZE - 1; row >= 0; row -= 1) {
      const idx = row * BOARD_SIZE + col;
      if (!getShapeValue(idx)) {
        board[idx] = null;
      } else {
        board[idx] = column[BOARD_SIZE - 1 - row] || getRandomFruit(config.fruitCount);
      }
    }
  }
}

function resolveMatches(config) {
  let matches = getMatches();
  while (matches.length > 0) {
    matches.forEach(idx => {
      board[idx] = null;
    });
    score += matches.length * 30;
    collapseBoard(config);
    matches = getMatches();
  }
  if (score >= target) {
    const scoreMap = loadScoreMap();
    const prevBest = scoreMap[currentLevel]?.score || 0;
    if (score > prevBest) {
      scoreMap[currentLevel] = { score, target };
      saveScoreMap(scoreMap);
      buildWorlds();
    }
  }
}

function areAdjacent(a, b) {
  const rowA = Math.floor(a / BOARD_SIZE);
  const colA = a % BOARD_SIZE;
  const rowB = Math.floor(b / BOARD_SIZE);
  const colB = b % BOARD_SIZE;
  const rowDiff = Math.abs(rowA - rowB);
  const colDiff = Math.abs(colA - colB);
  return rowDiff + colDiff === 1;
}

function handleTileClick(index) {
  if (moves <= 0) return;
  if (selectedIndex === null) {
    selectedIndex = index;
    renderBoard();
    return;
  }

  if (selectedIndex === index) {
    selectedIndex = null;
    renderBoard();
    return;
  }

  if (!areAdjacent(selectedIndex, index)) {
    selectedIndex = index;
    renderBoard();
    return;
  }

  const temp = board[selectedIndex];
  board[selectedIndex] = board[index];
  board[index] = temp;

  const config = difficultyConfig[difficultySelect.value];
  if (getMatches().length === 0) {
    board[index] = board[selectedIndex];
    board[selectedIndex] = temp;
    selectedIndex = null;
    renderBoard();
    return;
  }

  moves -= 1;
  resolveMatches(config);
  selectedIndex = null;
  updateStatus();
  renderBoard();
}

function startLevel(level) {
  if (levelSelect) levelSelect.value = String(level);
  toggleGameView(true);
  setupLevel(level);
}

generateBtn?.addEventListener('click', () => {
  const difficulty = genDifficultySelect?.value || 'normal';
  const config = difficultyConfig[difficulty] || difficultyConfig.normal;
  const count = Math.max(1, Math.min(30, Number(genCountInput?.value || 1)));
  const theme = genThemeSelect?.value || 'fruit';
  const themeMap = {
    fruit: { theme: '水果果盤', icon: '🍓' },
    veggie: { theme: '蔬菜樂園', icon: '🥦' },
    tropical: { theme: '熱帶海島', icon: '🍍' },
    dessert: { theme: '甜點工坊', icon: '🧁' }
  };
  const targetWorld = WORLDS.find(world => world.theme === themeMap[theme]?.theme);
  const startLevel = currentLevel;

  for (let i = 0; i < count; i += 1) {
    const levelNumber = Math.min(LEVEL_COUNT, startLevel + i);
    const existing = levelData.find(item => item.level === levelNumber);
    if (existing) {
      existing.difficulty = difficulty;
      existing.moves = config.moves;
      existing.target = config.target + levelNumber * 5;
    }
  }
  localStorage.setItem(LEVEL_STORAGE_KEY, JSON.stringify(levelData));

  if (targetWorld) {
    targetWorld.theme = themeMap[theme].theme;
    targetWorld.icon = themeMap[theme].icon;
  }

  score = 0;
  moves = config.moves;
  target = config.target + currentLevel * 5;
  activeShape = SHAPES[(currentLevel - 1) % SHAPES.length];
  board = createBoard(config);
  updateStatus();
  renderBoard();
  buildWorlds();
  toggleGameView(true);
});

restartBtn?.addEventListener('click', () => {
  setupLevel(currentLevel);
});

difficultySelect?.addEventListener('change', () => {
  setupLevel(currentLevel);
});

levelSelect?.addEventListener('change', () => {
  const level = Number(levelSelect.value || 1);
  setupLevel(level);
});

enterLatestBtn?.addEventListener('click', () => {
  const last = Number(localStorage.getItem(LAST_LEVEL_KEY) || '1');
  startLevel(last);
});

function loadSxSettings() {
  if (typeof SxSettings === 'undefined') return null;
  const settings = SxSettings.getSettingsSnapshot();
  console.log('[match-3] Loaded settings:', {
    characters: settings.characters.length,
    users: settings.users.length
  });
  return settings;
}

loadSxSettings();
populateLevelSelect();
buildWorlds();
toggleGameView(false);

