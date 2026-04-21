const app = document.querySelector('.chrome-mobile');
const viewToggle = document.getElementById('view-toggle');
const modeBtn = document.getElementById('mode-btn');
const panels = document.querySelectorAll('.panel');
const statusText = document.getElementById('status-text');
const homeBack = document.getElementById('home-back');
const bottomBack = document.getElementById('bottom-back');
const historyList = document.getElementById('history-list');
const historyRefresh = document.getElementById('history-refresh');
const charSelect = document.getElementById('char-select');
const historyDetail = document.getElementById('history-detail');
const historyBack = document.getElementById('history-back');
const detailTitle = document.getElementById('detail-title');
const detailContent = document.getElementById('detail-content');
const quickTiles = Array.from(document.querySelectorAll('.quick-tile'));
const incognitoQuickGrid = document.getElementById('incognito-quick-grid');
const newTabBtn = document.getElementById('new-tab-btn');
const historyModal = document.getElementById('history-modal');
const historyModalClose = document.getElementById('history-modal-close');
const historyModalBackdrop = document.querySelector('.history-modal-backdrop');
const historyGenerateBtn = document.getElementById('history-generate-btn');
const historyManualBtn = document.getElementById('history-manual-btn');
const historyManual = document.getElementById('history-manual');
const historyManualQuery = document.getElementById('history-manual-query');
const historyManualSummary = document.getElementById('history-manual-summary');
const historyManualSave = document.getElementById('history-manual-save');
const profileTrigger = document.getElementById('profile-trigger');
const profileDrawer = document.getElementById('profile-drawer');
const profileClose = document.getElementById('profile-close');
const profileBackdrop = document.getElementById('profile-backdrop');
const chromeUserSelect = document.getElementById('chrome-user-select');
const chromeWorldbookList = document.getElementById('chrome-worldbook-list');
const profileApply = document.getElementById('profile-apply');

let charProfiles = [];
let historyEntries = [];
let chromeUserProfiles = [];
let chromeWorldbookMounts = [];

const saveChromeData = () => {
  try {
    localStorage.setItem('sx_chrome_user_profile', JSON.stringify(chromeUserProfiles));
    localStorage.setItem('sx_chrome_worldbooks', JSON.stringify(chromeWorldbookMounts));
    console.log("Chrome數據已保存至 localStorage");
  } catch (e) {
    console.error("保存Chrome數據失敗:", e);
  }
};

const saveToPersistentStorage = async () => {
  saveChromeData();
  if (typeof localforage !== 'undefined') {
    try {
      const existingData = await localforage.getItem('sx_app_persisted_data') || {};
      await localforage.setItem('sx_app_persisted_data', {
        ...existingData,
        sx_chrome_user_profile: chromeUserProfiles,
        sx_chrome_worldbooks: chromeWorldbookMounts
      });
      console.log("Chrome數據已保存至 IndexedDB");
    } catch (e) {
      console.error("IndexedDB 保存失敗:", e);
    }
  }
};

window.addEventListener('pagehide', () => {
  saveChromeData();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    saveChromeData();
  }
});

window.addEventListener('message', (event) => {
  if (event.data?.type === 'APP_WILL_CLOSE') {
    saveChromeData();
  }
});

const INCOGNITO_SITES = [
  { label: 'nhentai', icon: 'NH' },
  { label: 'av.com', icon: 'AV' },
  { label: 'dreams', icon: 'DR' }
];

const storeQuickDefaults = () => {
  quickTiles.forEach(tile => {
    if (!tile.dataset.defaultTitle) {
      tile.dataset.defaultTitle = tile.querySelector('.tile-title')?.textContent || '';
    }
    if (!tile.dataset.defaultIcon) {
      tile.dataset.defaultIcon = tile.querySelector('.tile-icon')?.textContent || '';
    }
  });
};

const applyQuickTiles = (mode) => {
  if (incognitoQuickGrid) {
    incognitoQuickGrid.hidden = mode !== 'incognito';
  }
};

const ADULT_EXPLICIT_KEYWORDS = ['成年', '中年', '大叔', '姐姐', '人妻', '成熟', '情慾', '成人', '18+', 'AV', '情色', '尺度', '慾望', '放縱', '激情'];

const NORMAL_TOPICS = ['推薦歌單', '旅遊景點', '料理食譜', '心理測驗', '穿搭靈感', '電影評價', '咖啡廳', '日劇片單', '筆記整理', '學習方法'];
const ADULT_SUGGESTIVE_TOPICS = ['成人小說推薦', '情慾漫畫', '戀愛劇名單', '深夜私密話題', '情感關係界線', '情趣用品入門', '曖昧聊天技巧', '性感穿搭', '成人向劇情片', '隱私保護', '春夢解析'];
const ADULT_EXPLICIT_TOPICS = ['AV 推薦', '人體藝術寫真', '強烈情慾小說', '成人短片', '色情漫畫', '尺度較大劇情片', '成人直播', '激情故事合集', '禁忌情節整理', '深夜成人影片', '春夢 色情'];

const isIncognito = () => app?.dataset.mode === 'incognito';

const getAdultLevel = (char) => {
  if (!isIncognito()) return 'none';
  const persona = `${char?.name || ''} ${char?.personality || ''} ${char?.background || ''}`.toLowerCase();
  const explicit = ADULT_EXPLICIT_KEYWORDS.some(key => persona.includes(key.toLowerCase()));
  return explicit ? 'explicit' : 'suggestive';
};

function switchView(view) {
  app.dataset.view = view;
  panels.forEach(panel => {
    const match = panel.dataset.panel === view;
    panel.toggleAttribute('hidden', !match);
    if (match) panel.style.display = 'block'; else panel.style.display = 'none';
  });
  viewToggle.querySelectorAll('button').forEach(btn => btn.classList.toggle('active', btn.dataset.view === view));
}

function toggleMode() {
  const next = app.dataset.mode === 'normal' ? 'incognito' : 'normal';
  app.dataset.mode = next;
  modeBtn.textContent = next === 'incognito' ? '一般' : '無痕';
  if (statusText) {
    statusText.textContent = next === 'incognito' ? '' : '一般模式 • 已連線';
    statusText.toggleAttribute('hidden', next === 'incognito');
  }
  const hero = document.getElementById('incognito-hero');
  if (hero) hero.hidden = next !== 'incognito';
  applyQuickTiles(next);
  const active = charSelect?.value || '';
  if (active) generateHistoryForChar(active);
}

function bindEvents() {
  viewToggle?.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  modeBtn?.addEventListener('click', toggleMode);

  homeBack?.addEventListener('click', () => {
    window.parent?.postMessage({ type: 'closeApp' }, '*');
  });

  bottomBack?.addEventListener('click', () => {
    window.parent?.postMessage({ type: 'closeApp' }, '*');
  });

  historyRefresh?.addEventListener('click', () => {
    const active = charSelect?.value || '';
    if (active) generateHistoryForChar(active);
  });

  charSelect?.addEventListener('change', () => {
    generateHistoryForChar(charSelect.value);
  });

  historyBack?.addEventListener('click', () => {
    historyDetail.hidden = true;
  });

  newTabBtn?.addEventListener('click', () => {
    if (isIncognito()) return;
    if (historyModal) {
      historyModal.hidden = false;
      historyManual.hidden = true;
    }
  });

  historyModalClose?.addEventListener('click', () => {
    if (historyModal) historyModal.hidden = true;
  });

  historyModalBackdrop?.addEventListener('click', () => {
    if (historyModal) historyModal.hidden = true;
  });

  historyGenerateBtn?.addEventListener('click', () => {
    const active = charSelect?.value || '';
    if (active) generateHistoryForChar(active);
    if (historyModal) historyModal.hidden = true;
  });

  historyManualBtn?.addEventListener('click', () => {
    if (historyManual) historyManual.hidden = false;
  });

  historyManualSave?.addEventListener('click', () => {
    const query = historyManualQuery?.value.trim();
    if (!query) return;
    const summary = historyManualSummary?.value.trim() || `搜尋了「${query}」相關資訊。`;
    const entry = {
      id: `history_${Date.now()}_${historyEntries.length}`,
      title: `${query} 是什麼？`,
      query,
      time: '剛剛',
      summary,
      incognito: false,
      adultLevel: 'none'
    };
    historyEntries.unshift(entry);
    renderHistoryList();
    pushHistoryToMemory([entry], charProfiles[Number(charSelect?.value || 0)]);
    if (historyModal) historyModal.hidden = true;
    if (historyManualQuery) historyManualQuery.value = '';
    if (historyManualSummary) historyManualSummary.value = '';
  });

  profileTrigger?.addEventListener('click', () => {
    if (!profileDrawer || !profileBackdrop) return;
    profileDrawer.classList.add('open');
    profileBackdrop.hidden = false;
  });

  profileClose?.addEventListener('click', () => {
    profileDrawer?.classList.remove('open');
    if (profileBackdrop) profileBackdrop.hidden = true;
  });

  profileBackdrop?.addEventListener('click', () => {
    profileDrawer?.classList.remove('open');
    profileBackdrop.hidden = true;
  });

  profileApply?.addEventListener('click', () => {
    if (chromeUserSelect) {
      localStorage.setItem('sx_chrome_user_profile', chromeUserSelect.value || '');
    }
    const selectedWorldbooks = Array.from(chromeWorldbookList?.querySelectorAll('input[type="checkbox"]:checked') || [])
      .map(input => input.value);
    localStorage.setItem('sx_chrome_worldbooks', JSON.stringify(selectedWorldbooks));
    profileDrawer?.classList.remove('open');
    if (profileBackdrop) profileBackdrop.hidden = true;
  });
}

function loadUserProfiles() {
  const raw = localStorage.getItem('sx_users') || '[]';
  try {
    const list = JSON.parse(raw) || [];
    chromeUserProfiles = Array.isArray(list) ? list : [];
  } catch {
    chromeUserProfiles = [];
  }
  if (chromeUserSelect) {
    const stored = localStorage.getItem('sx_chrome_user_profile') || '';
    chromeUserSelect.innerHTML = chromeUserProfiles.map((user, index) => {
      const name = user?.name || `User ${index + 1}`;
      const selected = stored === name ? 'selected' : '';
      return `<option value="${name}" ${selected}>${name}</option>`;
    }).join('');
  }
}

function loadWorldbookMounts() {
  const raw = localStorage.getItem('sx_worldbook_mounts') || '[]';
  try {
    const list = JSON.parse(raw) || [];
    chromeWorldbookMounts = Array.isArray(list) ? list : [];
  } catch {
    chromeWorldbookMounts = [];
  }
  if (chromeWorldbookList) {
    const stored = JSON.parse(localStorage.getItem('sx_chrome_worldbooks') || '[]');
    chromeWorldbookList.innerHTML = chromeWorldbookMounts.map((mount, index) => {
      const name = mount?.name || `世界書 ${index + 1}`;
      const checked = stored.includes(name) ? 'checked' : '';
      return `<label><input type="checkbox" value="${name}" ${checked}>${name}</label>`;
    }).join('');
  }
}

function loadCharProfiles() {
  const raw = localStorage.getItem('sx_characters') || '[]';
  try {
    const list = JSON.parse(raw) || [];
    charProfiles = Array.isArray(list) ? list : [];
  } catch {
    charProfiles = [];
  }
  if (charSelect) {
    charSelect.innerHTML = charProfiles.map((char, index) => `
      <option value="${index}">${char.name || `角色 ${index + 1}`}</option>
    `).join('');
  }
  if (charProfiles.length === 0 && charSelect) {
    charSelect.innerHTML = '<option value="">尚未建立角色</option>';
  }
}

function generateHistoryForChar(index) {
  const char = charProfiles[Number(index)];
  if (!char || !historyList) {
    if (historyList) historyList.innerHTML = '<div class="status">尚無角色資料</div>';
    return;
  }
  const userProfileName = localStorage.getItem('sx_chrome_user_profile') || '';
  const userProfile = chromeUserProfiles.find(u => u?.name === userProfileName) || {};
  const seed = `${char.name || '角色'} ${char.personality || ''} ${char.background || ''} ${userProfile.name || ''} ${userProfile.personality || ''} ${userProfile.background || ''}`.trim();
  const adultLevel = getAdultLevel(char);
  const baseQueries = isIncognito()
    ? (adultLevel === 'explicit' ? ADULT_EXPLICIT_TOPICS : ADULT_SUGGESTIVE_TOPICS)
    : NORMAL_TOPICS;
  const extra = seed ? seed.split(/\s|,|，|。/).filter(Boolean).slice(0, 5) : [];
  const combined = [...extra, ...baseQueries];
  historyEntries = combined.slice(0, 8).map((topic, i) => ({
    id: `history_${Date.now()}_${i}`,
    title: isIncognito() ? `${topic} 推薦` : `${topic} 是什麼？`,
    query: topic,
    time: `${i + 1} 小時前`,
    summary: isIncognito() ? `搜尋了「${topic}」相關成人內容。` : `搜尋了「${topic}」相關資訊。`,
    incognito: isIncognito(),
    adultLevel
  }));
  renderHistoryList();
  pushHistoryToMemory(historyEntries, char);
}

function renderHistoryList() {
  if (!historyList) return;
  if (historyEntries.length === 0) {
    historyList.innerHTML = '<div class="status">尚無搜尋紀錄</div>';
    return;
  }
  historyList.innerHTML = historyEntries.map(entry => `
    <div class="history-item" data-id="${entry.id}">
      <div class="title">${entry.title}</div>
      <div class="meta">${entry.time} · ${entry.summary}</div>
    </div>
  `).join('');

  historyList.querySelectorAll('.history-item').forEach(item => {
    item.addEventListener('click', () => {
      const entry = historyEntries.find(e => e.id === item.dataset.id);
      if (entry) fetchDetail(entry);
    });
  });
}

async function fetchDetail(entry) {
  if (!detailTitle || !detailContent) return;
  detailTitle.textContent = entry.title;
  detailContent.textContent = '正在產生內容...';
  historyDetail.hidden = false;

  const apis = JSON.parse(localStorage.getItem('api_configs') || '[]');
  const activeIndex = Number(localStorage.getItem('sx_active_api') || 0);
  const config = apis[activeIndex] || apis[0];
  if (!config || !config.url) {
    detailContent.textContent = '未偵測到 API 配置，請先在控制中心設定。';
    return;
  }
  const url = config.url.endsWith('/chat/completions') ? config.url : config.url.replace(/\/$/, '') + '/chat/completions';
  const isAdult = entry?.incognito;
  const adultLevel = entry?.adultLevel || 'suggestive';
  const systemPrompt = isAdult
    ? '你是一個模擬成人內容頁面生成器，請用繁體中文輸出條理分明的內容。'
    : '你是一個模擬網頁內容生成器，請用繁體中文輸出條理分明的內容。';
  const userPrompt = isAdult
    ? `以「${entry.query}」為主題，生成一段成人向頁面內容摘要（200 字內）。${adultLevel === 'explicit' ? '可使用露骨描述。' : '可以帶情慾氛圍但避免過度露骨。'}`
    : `以「${entry.query}」為主題，生成一段簡短的頁面內容摘要（200 字內）。`;
  const payload = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ];
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': config.key ? `Bearer ${config.key}` : undefined
      },
      body: JSON.stringify({ model: config.model || 'gpt-3.5-turbo', messages: payload, temperature: 0.7 })
    });
    const data = await response.json();
    detailContent.textContent = data?.choices?.[0]?.message?.content || '生成內容失敗。';
  } catch (err) {
    detailContent.textContent = `連線失敗：${err.message}`;
  }
}

bindEvents();
switchView('home');
statusText.textContent = '一般模式 • 已連線';
storeQuickDefaults();
applyQuickTiles(app?.dataset.mode || 'normal');
const hero = document.getElementById('incognito-hero');
if (hero) hero.hidden = app?.dataset.mode !== 'incognito';
loadCharProfiles();
loadUserProfiles();
loadWorldbookMounts();
if (charProfiles.length > 0 && charSelect) {
  charSelect.value = '0';
  generateHistoryForChar('0');
}
console.log('Loaded app: chrome');
const pushHistoryToMemory = (entries, char) => {
  if (!entries || entries.length === 0) return;
  const name = char?.name || '角色';
  const topics = entries.map(item => item.query).join('、');
  const content = `Chrome 搜尋紀錄：${name} 的瀏覽包含 ${topics}。`;
  window.parent?.postMessage({
    type: 'MEMORY_REQUEST_SUMMARY',
    payload: {
      source: 'chrome-history',
      messages: [{ role: 'user', content }],
      extra: { topics: entries.map(item => item.query), incognito: isIncognito() }
    }
  }, '*');
};
