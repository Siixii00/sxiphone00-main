const personalitySelect = document.getElementById('personality-select');
const preferenceSelect = document.getElementById('preference-select');
const regionSelect = document.getElementById('region-select');
const timeSelect = document.getElementById('time-select');

const recommendBtn = document.getElementById('recommend-btn');
const randomBtn = document.getElementById('random-btn');
const worldbookCategorySelect = document.getElementById('worldbook-category-select');
const mountWorldbookBtn = document.getElementById('mount-worldbook-btn');
const mountStatusEl = document.getElementById('mount-status');

const dishNameEl = document.getElementById('dish-name');
const dishMetaEl = document.getElementById('dish-meta');
const dishTagEl = document.getElementById('dish-tag');
const dishDescEl = document.getElementById('dish-desc');
const tipsEl = document.getElementById('recipe-tips');

const recipes = [
  {
    name: '三杯杏鮑菇雞腿',
    region: 'taiwan',
    preference: 'meat',
    time: 'normal',
    personalities: ['balanced', 'comfort'],
    tag: '台式家常',
    desc: '香氣濃郁、鹹甜平衡，適合下班後想吃熱騰騰家常菜的你。',
    tips: ['九層塔最後下鍋', '雞腿先煎上色', '醬汁收乾更香']
  },
  {
    name: '韓式泡菜豆腐鍋',
    region: 'korea',
    preference: 'veggie',
    time: 'quick',
    personalities: ['efficient', 'adventurous'],
    tag: '韓式暖鍋',
    desc: '酸辣開胃又快速，平日忙碌也能快速完成一鍋飽足。',
    tips: ['泡菜先炒香', '加蛋提升濃郁度', '搭配白飯更下飯']
  },
  {
    name: '味噌鮭魚烤蔬盤',
    region: 'japan',
    preference: 'seafood',
    time: 'normal',
    personalities: ['balanced', 'efficient'],
    tag: '日式輕食',
    desc: '蛋白質與蔬菜一次補齊，口味清爽卻不失滿足感。',
    tips: ['鮭魚先醃 10 分鐘', '烤箱 200°C 約 12 分鐘', '擠檸檬提香']
  },
  {
    name: '香茅椰奶雞肉咖哩',
    region: 'south-east',
    preference: 'meat',
    time: 'slow',
    personalities: ['adventurous'],
    tag: '東南亞風味',
    desc: '香料層次豐富，適合喜歡異國香氣、願意慢慢燉煮的人。',
    tips: ['香茅拍碎入鍋', '小火燉煮更濃', '搭配香米更對味']
  },
  {
    name: '香煎菇菇奶油義大利麵',
    region: 'western',
    preference: 'veggie',
    time: 'quick',
    personalities: ['comfort', 'efficient'],
    tag: '西式快手餐',
    desc: '奶香柔和、步驟簡單，是忙碌日常的高成功率選擇。',
    tips: ['麵水留 2 匙乳化', '蘑菇先煎乾香氣更足', '起司最後拌入']
  },
  {
    name: '和風照燒雞腿丼',
    region: 'japan',
    preference: 'meat',
    time: 'quick',
    personalities: ['efficient', 'balanced'],
    tag: '丼飯系',
    desc: '甜鹹醬香配白飯非常療癒，快速又穩定好吃。',
    tips: ['雞皮面先煎脆', '醬汁最後 1 分鐘收濃', '可加溫泉蛋']
  }
];

let mountedRecipes = [];

const regionLabel = {
  taiwan: '台灣',
  korea: '韓式',
  japan: '日式',
  western: '西式',
  'south-east': '東南亞'
};

const defaultRegionOptions = [
  { value: 'taiwan', label: '台灣' },
  { value: 'korea', label: '韓式' },
  { value: 'japan', label: '日式' },
  { value: 'western', label: '西式' },
  { value: 'south-east', label: '東南亞' }
];

const preferenceLabel = {
  any: '都可以',
  meat: '肉食系',
  veggie: '蔬食系',
  seafood: '海鮮系'
};

const timeLabel = {
  quick: '15 分鐘內',
  normal: '30 分鐘內',
  slow: '45 分鐘以上'
};

function scoreRecipe(recipe, profile) {
  let score = 0;

  if (profile.region === recipe.region) score += 4;
  if (profile.preference === 'any' || profile.preference === recipe.preference) score += 3;
  if (profile.time === recipe.time) score += 3;
  if (recipe.personalities.includes(profile.personality)) score += 4;

  if (profile.personality === 'comfort' && recipe.time === 'slow') score += 1;
  if (profile.personality === 'efficient' && recipe.time === 'quick') score += 2;

  return score;
}

function getProfile() {
  return {
    personality: personalitySelect.value,
    preference: preferenceSelect.value,
    region: regionSelect.value,
    time: timeSelect.value
  };
}

function getAllRecipes() {
  return [...recipes, ...mountedRecipes];
}

function normalizeValue(input = '') {
  return String(input || '').trim().toLowerCase();
}

function detectRegion(text = '') {
  const t = normalizeValue(text);
  if (!t) return 'taiwan';
  if (/台灣|taiwan|台式/.test(t)) return 'taiwan';
  if (/韓|korea|korean/.test(t)) return 'korea';
  if (/日|japan|japanese|和風/.test(t)) return 'japan';
  if (/西式|義式|法式|美式|western|italian|french/.test(t)) return 'western';
  if (/東南亞|泰|越|南洋|south[-\s]?east|thai|vietnam/.test(t)) return 'south-east';
  const marker = t.match(/region\s*[:：]\s*([a-z\-]+)/i);
  return marker?.[1] || 'taiwan';
}

function detectPreference(text = '') {
  const t = normalizeValue(text);
  if (/海鮮|seafood|fish|shrimp|鮭魚|蝦/.test(t)) return 'seafood';
  if (/蔬|veggie|vegetarian|豆腐|素/.test(t)) return 'veggie';
  if (/雞|豬|牛|肉|meat/.test(t)) return 'meat';
  return 'any';
}

function detectTime(text = '') {
  const t = normalizeValue(text);
  if (/15|快手|快速|quick|短時間/.test(t)) return 'quick';
  if (/45|慢燉|久煮|slow/.test(t)) return 'slow';
  return 'normal';
}

function detectPersonalities(text = '') {
  const t = normalizeValue(text);
  const result = [];
  if (/冒險|嘗鮮|辛香|異國|adventurous/.test(t)) result.push('adventurous');
  if (/均衡|清爽|balanced|健康/.test(t)) result.push('balanced');
  if (/家常|療癒|comfort|暖胃/.test(t)) result.push('comfort');
  if (/快速|效率|easy|efficient|簡單/.test(t)) result.push('efficient');
  return result.length > 0 ? result : ['balanced'];
}

function parseTips(content = '') {
  const lines = String(content)
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const bulletTips = lines
    .filter(line => /^[-•·]/.test(line))
    .map(line => line.replace(/^[-•·]\s*/, '').trim())
    .filter(Boolean);

  if (bulletTips.length > 0) return bulletTips.slice(0, 3);

  return lines.join('、').split(/[、，,]/).map(v => v.trim()).filter(Boolean).slice(0, 3);
}

function worldbookEntryToRecipe(entry) {
  if (!entry || typeof entry !== 'object') return null;

  const title = String(entry.title || '').trim();
  const content = String(entry.content || '').trim();
  const triggerText = Array.isArray(entry.triggers) ? entry.triggers.join(' ') : String(entry.triggers || '');
  const fullText = `${title} ${triggerText} ${content}`;

  if (!title || (!content && !triggerText)) return null;

  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) {
      return parsed
        .map(item => ({
          name: item.name || title,
          region: item.region || detectRegion(fullText),
          preference: item.preference || detectPreference(fullText),
          time: item.time || detectTime(fullText),
          personalities: Array.isArray(item.personalities) && item.personalities.length ? item.personalities : detectPersonalities(fullText),
          tag: item.tag || '世界書掛載',
          desc: item.desc || content.slice(0, 80) || `來自世界書條目：${title}`,
          tips: Array.isArray(item.tips) && item.tips.length ? item.tips.slice(0, 3) : parseTips(item.desc || content)
        }))
        .filter(item => item.name);
    }

    if (parsed && typeof parsed === 'object') {
      return {
        name: parsed.name || title,
        region: parsed.region || detectRegion(fullText),
        preference: parsed.preference || detectPreference(fullText),
        time: parsed.time || detectTime(fullText),
        personalities: Array.isArray(parsed.personalities) && parsed.personalities.length ? parsed.personalities : detectPersonalities(fullText),
        tag: parsed.tag || '世界書掛載',
        desc: parsed.desc || content.slice(0, 80) || `來自世界書條目：${title}`,
        tips: Array.isArray(parsed.tips) && parsed.tips.length ? parsed.tips.slice(0, 3) : parseTips(parsed.desc || content)
      };
    }
  } catch (_) {
    // 非 JSON 內容時使用關鍵字推斷
  }

  return {
    name: title,
    region: detectRegion(fullText),
    preference: detectPreference(fullText),
    time: detectTime(fullText),
    personalities: detectPersonalities(fullText),
    tag: '世界書掛載',
    desc: content.slice(0, 80) || `來自世界書條目：${title}`,
    tips: parseTips(content).length > 0 ? parseTips(content) : ['可補充做法段落', '可加關鍵字改善匹配', '可用 JSON 提供完整結構']
  };
}

function rebuildRegionOptions() {
  const previous = regionSelect.value;
  const mountedRegions = [...new Set(mountedRecipes.map(item => item.region).filter(Boolean))]
    .filter(region => !defaultRegionOptions.some(opt => opt.value === region));

  const allOptions = [
    ...defaultRegionOptions,
    ...mountedRegions.map(region => ({
      value: region,
      label: regionLabel[region] || `世界書：${region}`
    }))
  ];

  regionSelect.innerHTML = allOptions
    .map(option => `<option value="${option.value}">${option.label}</option>`)
    .join('');

  const hasPrevious = allOptions.some(option => option.value === previous);
  regionSelect.value = hasPrevious ? previous : allOptions[0].value;
}

function mountWorldbookRecipes() {
  const category = worldbookCategorySelect?.value || 'keywords';
  const key = `sx_worldbook_${category}`;
  const raw = localStorage.getItem(key);

  if (!raw) {
    mountedRecipes = [];
    rebuildRegionOptions();
    if (mountStatusEl) mountStatusEl.textContent = `找不到 ${category} 分頁資料，請先到世界書保存內容。`;
    recommend(true);
    return;
  }

  let entries = [];
  try {
    entries = JSON.parse(raw);
  } catch (_) {
    entries = [];
  }

  const converted = entries.flatMap(entry => {
    const recipe = worldbookEntryToRecipe(entry);
    return Array.isArray(recipe) ? recipe : recipe ? [recipe] : [];
  });

  const uniqueByName = new Map();
  converted.forEach(recipe => {
    if (!recipe?.name) return;
    uniqueByName.set(recipe.name, recipe);
    if (!regionLabel[recipe.region]) {
      regionLabel[recipe.region] = `世界書：${recipe.region}`;
    }
  });

  mountedRecipes = [...uniqueByName.values()];
  rebuildRegionOptions();

  if (mountStatusEl) {
    mountStatusEl.textContent = mountedRecipes.length > 0
      ? `已掛載 ${mountedRecipes.length} 筆世界書食譜（來源：${category}）`
      : `已讀取 ${category} 分頁，但沒有可轉換的食譜資料。`;
  }

  recommend(true);
}

function pickRecipe(randomize = false, avoidName = '') {
  const profile = getProfile();
  const ranked = getAllRecipes()
    .map(recipe => ({ recipe, score: scoreRecipe(recipe, profile) }))
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) return null;

  if (randomize) {
    const topScore = ranked[0].score;
    const topCandidates = ranked.filter(item => item.score >= topScore - 1);
    const candidates = topCandidates.filter(item => item.recipe.name !== avoidName);
    const pool = candidates.length > 0 ? candidates : topCandidates;
    return pool[Math.floor(Math.random() * pool.length)].recipe;
  }

  if (ranked[0].recipe.name !== avoidName) return ranked[0].recipe;
  return ranked[1]?.recipe || ranked[0].recipe;
}

function renderRecipe(recipe) {
  if (!recipe) return;

  dishNameEl.textContent = recipe.name;
  dishMetaEl.textContent = `地區：${regionLabel[recipe.region] || recipe.region} · 偏好：${preferenceLabel[recipe.preference] || recipe.preference} · 時間：${timeLabel[recipe.time] || recipe.time}`;
  dishTagEl.textContent = recipe.tag;
  dishDescEl.textContent = recipe.desc;
  tipsEl.innerHTML = recipe.tips.map(tip => `<span class="tip">${tip}</span>`).join('');
}

function recommend(randomize = false) {
  const currentName = dishNameEl.textContent || '';
  const recipe = pickRecipe(randomize, currentName);
  renderRecipe(recipe);
}

recommendBtn?.addEventListener('click', () => {
  const originalLabel = recommendBtn.textContent;
  recommendBtn.textContent = '推薦中...';
  recommendBtn.disabled = true;

  setTimeout(() => {
    recommend(false);
    recommendBtn.textContent = '已更新推薦';

    setTimeout(() => {
      recommendBtn.textContent = originalLabel;
      recommendBtn.disabled = false;
    }, 700);
  }, 220);
});
randomBtn?.addEventListener('click', () => recommend(true));
mountWorldbookBtn?.addEventListener('click', () => {
  mountWorldbookBtn.disabled = true;
  const originalLabel = mountWorldbookBtn.textContent;
  mountWorldbookBtn.textContent = '掛載中...';

  setTimeout(() => {
    mountWorldbookRecipes();
    mountWorldbookBtn.textContent = '已掛載';
    setTimeout(() => {
      mountWorldbookBtn.textContent = originalLabel;
      mountWorldbookBtn.disabled = false;
    }, 600);
  }, 180);
});

function loadSxSettings() {
  if (typeof SxSettings === 'undefined') return null;
  const settings = SxSettings.getSettingsSnapshot();
  console.log('[daily-recipe] Loaded settings:', {
    characters: settings.characters.length,
    users: settings.users.length,
    worldbook: Object.keys(settings.worldbook).length
  });
  return settings;
}

loadSxSettings();
recommend(true);

console.log('Loaded app: daily-recipe');

