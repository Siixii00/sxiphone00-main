const feedEl = document.getElementById('lofter-feed');
const tagRowEl = document.getElementById('tag-row');
const tabButtons = document.querySelectorAll('.tab-btn');
const viewToggleBtn = document.getElementById('view-toggle');
const pageSections = document.querySelectorAll('.page');
const navItems = document.querySelectorAll('.bottom-nav .nav-item');
const worldbookListEl = document.getElementById('lofter-worldbook-list');
const ideaGridEl = document.getElementById('idea-grid');
const ideaSelectAllBtn = document.getElementById('idea-select-all');
const ideaClearBtn = document.getElementById('idea-clear');
const ideaGenerateBtn = document.getElementById('idea-generate');
const cpTopSelect = document.getElementById('lofter-cp-top');
const cpBottomSelect = document.getElementById('lofter-cp-bottom');
const cpAddBtn = document.getElementById('lofter-cp-add');
const cpListEl = document.getElementById('lofter-cp-list');
const likesFeedEl = document.getElementById('likes-feed');
const likesIdeaGridEl = document.getElementById('likes-idea-grid');
const likesCpSelect = document.getElementById('lofter-likes-cp');
const likesSelectAllBtn = document.getElementById('likes-select-all');
const likesClearBtn = document.getElementById('likes-clear');
const likesGenerateBtn = document.getElementById('likes-generate');
const likesCountSelect = document.getElementById('lofter-likes-count');
const likesStyleSelect = document.getElementById('lofter-style-tone');
const likesStyleRef = document.getElementById('lofter-style-ref');
const followFeedEl = document.getElementById('follow-feed');

const postData = {
  recommend: [],
  follow: [],
  latest: []
};

const hotTags = ['#同人文', '#原作補完', '#連載更新', '#角色獨白', '#世界觀考據', '#AU創作', '#接龍活動'];
let currentTab = 'recommend';
let currentTag = hotTags[0];
let currentView = 'list';
let currentPage = 'home';
const CP_FOLLOW_KEY = 'sx_lofter_cp_follow';
const FOLLOW_POST_KEY = 'sx_lofter_follow_posts';
const IDEA_SELECTION_KEY = 'sx_lofter_idea_selection';

const ideaData = [
  {
    title: '重逢',
    desc: '多年後再次相遇，彼此都變了卻又沒變。',
    tags: ['#重逢', '#情感']
  },
  {
    title: '誤會解開',
    desc: '一直以來的誤會終於解開，但似乎太遲了。',
    tags: ['#誤會', '#虐心']
  },
  {
    title: '雨中',
    desc: '下雨天的偶遇，改變了兩個人的命運。',
    tags: ['#雨', '#浪漫']
  },
  {
    title: '告白',
    desc: '終於鼓起勇氣說出心意。',
    tags: ['#告白', '#甜']
  },
  {
    title: '分離',
    desc: '不得不分開，但約定會再見。',
    tags: ['#分離', '#約定']
  },
  {
    title: '守護',
    desc: '默默守護在身邊，不求回報。',
    tags: ['#守護', '#暗戀']
  },
  {
    title: '競爭',
    desc: '兩人同時喜歡上一個人。',
    tags: ['#三角', '#競爭']
  },
  {
    title: '回憶',
    desc: '回憶起過去的點點滴滴。',
    tags: ['#回憶', '#過去']
  }
];

const escapeHTML = (str = '') => str
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function renderFeed() {
  if (!feedEl || currentPage !== 'home') return;

  const list = postData[currentTab] || [];
  feedEl.classList.toggle('waterfall', currentView === 'waterfall');

  if (list.length === 0) {
    feedEl.innerHTML = '<div class="post-card"><div class="post-title">尚無內容</div><p class="post-text">請到「喜歡」頁面選擇 CP 與梗題，生成同人文。</p></div>';
    return;
  }

  feedEl.innerHTML = list.map((post, index) => `
    <article class="post-card" data-index="${index}">
      <header class="post-head">
        <div class="avatar" aria-hidden="true"></div>
        <div>
          <div class="author">${escapeHTML(post.author)}</div>
          <div class="meta">${escapeHTML(post.category)} · ${escapeHTML(post.time)}</div>
        </div>
        <button class="more-btn" type="button" aria-label="更多選項"><i class="fas fa-ellipsis"></i></button>
      </header>

      <h2 class="post-title">${escapeHTML(post.title)}</h2>
      <p class="post-text">${escapeHTML(post.text)}</p>
      <blockquote class="post-excerpt">${escapeHTML(post.excerpt)}</blockquote>
      <div class="post-tags">${post.tags.map(tag => `<span class="post-tag">${escapeHTML(tag)}</span>`).join('')}</div>

      <footer class="post-actions">
        <button class="action like-action" type="button">
          <i class="far fa-heart"></i><span>${post.likes}</span>
        </button>
        <button class="action" type="button"><i class="far fa-comment"></i><span>${post.comments}</span></button>
        <button class="action" type="button"><i class="far fa-bookmark"></i></button>
        <button class="action" type="button"><i class="fas fa-share-nodes"></i><span>${post.shares}</span></button>
      </footer>
    </article>
  `).join('');
}

function buildPostHTML(post, index) {
  const followLabel = post.isFollowed ? '已追蹤' : '追蹤';
  return `
    <article class="post-card" data-index="${index}">
      <header class="post-head">
        <div class="avatar" aria-hidden="true"></div>
        <div>
          <div class="author">${escapeHTML(post.author)}</div>
          <div class="meta">${escapeHTML(post.category)} · ${escapeHTML(post.time)}</div>
        </div>
        <button class="more-btn" type="button" aria-label="更多選項"><i class="fas fa-ellipsis"></i></button>
      </header>

      <h2 class="post-title">${escapeHTML(post.title)}</h2>
      <p class="post-text">${escapeHTML(post.text)}</p>
      <blockquote class="post-excerpt">${escapeHTML(post.excerpt)}</blockquote>
      <div class="post-tags">${post.tags.map(tag => `<span class="post-tag">${escapeHTML(tag)}</span>`).join('')}</div>

      <footer class="post-actions">
        <button class="action like-action" type="button">
          <i class="far fa-heart"></i><span>${post.likes}</span>
        </button>
        <button class="action" type="button"><i class="far fa-comment"></i><span>${post.comments}</span></button>
        <button class="action follow-action" type="button"><i class="far fa-star"></i><span>${followLabel}</span></button>
        <button class="action" type="button"><i class="fas fa-share-nodes"></i><span>${post.shares}</span></button>
      </footer>
    </article>
  `;
}

function renderRandomCpFeed() {
  if (!feedEl) return;
  const cpList = loadListFromStorage(CP_FOLLOW_KEY);
  if (cpList.length === 0) {
    feedEl.innerHTML = '<div class="post-card"><div class="post-title">尚未設定關注 CP</div><p class="post-text">請先到發現頁設定關注 CP，首頁會隨機推薦。</p></div>';
    return;
  }
  feedEl.innerHTML = '<div class="post-card"><div class="post-title">已設定關注 CP</div><p class="post-text">請到「喜歡」頁面選擇 CP 與梗題，生成同人文。</p></div>';
}

function updatePageView() {
  pageSections.forEach(section => {
    section.classList.toggle('is-active', section.dataset.page === currentPage);
  });

  navItems.forEach(item => {
    const active = item.dataset.page === currentPage;
    item.classList.toggle('active', active);
  });

  const showFeed = currentPage === 'home';
  document.querySelector('.tab-strip')?.classList.toggle('is-hidden', !showFeed);
  viewToggleBtn?.classList.toggle('is-hidden', !showFeed);
}

function updateViewToggleUI() {
  if (!viewToggleBtn) return;

  if (currentView === 'waterfall') {
    viewToggleBtn.dataset.view = 'waterfall';
    viewToggleBtn.classList.add('is-waterfall');
    viewToggleBtn.setAttribute('aria-pressed', 'true');
    viewToggleBtn.innerHTML = '<i class="fas fa-list"></i><span>列表流</span>';
  } else {
    viewToggleBtn.dataset.view = 'list';
    viewToggleBtn.classList.remove('is-waterfall');
    viewToggleBtn.setAttribute('aria-pressed', 'false');
    viewToggleBtn.innerHTML = '<i class="fas fa-grip"></i><span>瀑布流</span>';
  }
}

function bindTabs() {
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (currentPage !== 'home') return;
      currentTab = btn.dataset.tab || 'recommend';
      tabButtons.forEach(node => {
        const active = node === btn;
        node.classList.toggle('active', active);
        node.setAttribute('aria-selected', String(active));
      });
      renderFeed();
    });
  });
}

function bindViewToggle() {
  viewToggleBtn?.addEventListener('click', () => {
    if (currentPage !== 'home') return;
    currentView = currentView === 'list' ? 'waterfall' : 'list';
    updateViewToggleUI();
    feedEl?.classList.toggle('waterfall', currentView === 'waterfall');
  });
}

function bindFeedEvents() {
  feedEl?.addEventListener('click', (event) => {
    if (currentPage !== 'home') return;
    const likeBtn = event.target.closest('.like-action');
    if (!likeBtn) return;

    const countEl = likeBtn.querySelector('span');
    const iconEl = likeBtn.querySelector('i');
    const liked = likeBtn.classList.toggle('liked');
    const count = Number.parseInt(countEl?.textContent || '0', 10);

    if (countEl) countEl.textContent = String(liked ? count + 1 : Math.max(0, count - 1));
    if (iconEl) {
      iconEl.classList.toggle('far', !liked);
      iconEl.classList.toggle('fas', liked);
    }
  });
}

function bindFollowEvents(container) {
  container?.addEventListener('click', (event) => {
    const followBtn = event.target.closest('.follow-action');
    if (!followBtn) return;
    const card = event.target.closest('.post-card');
    if (!card) return;
    const title = card.querySelector('.post-title')?.textContent || '未命名文章';
    const author = card.querySelector('.author')?.textContent || '匿名作者';
    const list = loadListFromStorage(FOLLOW_POST_KEY);
    const exists = list.find(item => item.title === title && item.author === author);
    if (exists) return;
    list.unshift({ title, author, time: '剛剛', status: '連載中' });
    localStorage.setItem(FOLLOW_POST_KEY, JSON.stringify(list));
    renderFollowFeed();
    followBtn.classList.add('is-followed');
    followBtn.querySelector('span').textContent = '已追蹤';
  });
}

async function callAIAPI(payload) {
  const apis = JSON.parse(localStorage.getItem('api_configs') || '[]');
  const config = apis[0];
  if (!config || !config.url) {
    throw new Error('未設定 API，請至設定頁面配置');
  }
  
  let targetUrl = config.url.endsWith('/chat/completions') ? config.url : config.url.replace(/\/$/, '') + '/chat/completions';
  
  console.log('[Lofter] 調用 API:', targetUrl);
  
  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': config.key ? `Bearer ${config.key}` : undefined
      },
      body: JSON.stringify({ model: config.model || 'gpt-3.5-turbo', messages: payload, temperature: 0.85 })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API 請求失敗 (${response.status}): ${errorText}`);
    }
    
    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('API 回應格式錯誤');
    }
    return data.choices[0].message.content;
  } catch (err) {
    console.error('[Lofter] API 調用失敗:', err);
    throw err;
  }
}

function getWorldbookData() {
  const categories = ['cot', 'style', 'global', 'keywords', 'backend'];
  const result = {};
  categories.forEach(cat => {
    const key = `sx_worldbook_${cat}`;
    const raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        result[cat] = list;
      }
    } catch (e) {}
  });
  return result;
}

function getCharacterData(name) {
  const raw = localStorage.getItem('sx_characters');
  if (!raw) {
    const charName = localStorage.getItem('sx_char_name');
    if (name === charName || !name) {
      return {
        name: charName || 'AI 助理',
        personality: localStorage.getItem('sx_char_personality') || '',
        background: localStorage.getItem('sx_char_background') || '',
        avatar: localStorage.getItem('sx_char_avatar') || ''
      };
    }
    return null;
  }
  try {
    const list = JSON.parse(raw);
    const found = list.find(c => c.name === name);
    if (found) return found;
    
    const charName = localStorage.getItem('sx_char_name');
    if (name === charName || !name) {
      return {
        name: charName || 'AI 助理',
        personality: localStorage.getItem('sx_char_personality') || '',
        background: localStorage.getItem('sx_char_background') || '',
        avatar: localStorage.getItem('sx_char_avatar') || ''
      };
    }
    return null;
  } catch {
    return null;
  }
}

function getUserData() {
  return {
    name: localStorage.getItem('sx_user_name') || 'User',
    personality: localStorage.getItem('sx_user_personality') || '',
    background: localStorage.getItem('sx_user_background') || ''
  };
}

function getChatHistory(limit = 20) {
  const raw = localStorage.getItem('sx_chat_history');
  if (!raw) return [];
  try {
    const history = JSON.parse(raw);
    return history.slice(-limit);
  } catch {
    return [];
  }
}

function buildFanficPrompt(cp, ideas, style, styleRef) {
  const [topName, bottomName] = cp.split(' × ');
  const topChar = getCharacterData(topName);
  const bottomChar = getCharacterData(bottomName);
  const user = getUserData();
  const worldbook = getWorldbookData();
  const chatHistory = getChatHistory(20);
  
  const memoryRaw = localStorage.getItem('sx_memory_tables') || localStorage.getItem('sx_chat_memory');
  let memoryContext = '';
  if (memoryRaw) {
    try {
      const memory = JSON.parse(memoryRaw);
      if (Array.isArray(memory) && memory.length > 0) {
        memoryContext = '\n# 記憶摘要\n';
        memory.slice(0, 5).forEach(m => {
          if (m.summary || m.content) {
            memoryContext += `- ${m.summary || m.content}\n`;
          }
        });
      }
    } catch (e) {}
  }

  let worldbookContext = '';
  if (Object.keys(worldbook).length > 0) {
    worldbookContext = '\n# 世界書設定\n';
    for (const [cat, entries] of Object.entries(worldbook)) {
      if (entries && entries.length > 0) {
        worldbookContext += `\n## ${cat}\n`;
        entries.slice(0, 8).forEach(e => {
          if (e.title && e.content) {
            worldbookContext += `- ${e.title}: ${e.content.slice(0, 300)}\n`;
          }
        });
      }
    }
  }

  let characterContext = '\n# 角色設定\n';
  if (topChar) {
    characterContext += `\n## ${topName}（攻方）\n- 性格: ${topChar.personality || '未知'}\n- 背景: ${topChar.background || '未知'}\n`;
    if (topChar.worldBook) {
      characterContext += `- 世界書參考: ${topChar.worldBook}\n`;
    }
  } else {
    characterContext += `\n## ${topName}（攻方）\n- 請根據角色名稱推測性格與背景\n`;
  }
  if (bottomChar) {
    characterContext += `\n## ${bottomName}（受方）\n- 性格: ${bottomChar.personality || '未知'}\n- 背景: ${bottomChar.background || '未知'}\n`;
    if (bottomChar.worldBook) {
      characterContext += `- 世界書參考: ${bottomChar.worldBook}\n`;
    }
  } else {
    characterContext += `\n## ${bottomName}（受方）\n- 請根據角色名稱推測性格與背景\n`;
  }

  let historyContext = '';
  if (chatHistory.length > 0) {
    historyContext = '\n# 近期對話紀錄（可作為互動參考）\n';
    chatHistory.forEach(msg => {
      const role = msg.role === 'user' ? user.name : (msg.role === 'assistant' ? '角色' : msg.role);
      historyContext += `${role}: ${msg.content.slice(0, 150)}\n`;
    });
  }

  const ideaList = ideas.map(i => `- ${i.title}: ${i.desc}`).join('\n');

  const lang = localStorage.getItem('sxiphone_lang') || 'zh-TW';

  return `你是一位專業的同人文作家，擅長根據角色設定和世界觀創作符合人物性格的同人文。請根據以下設定創作一篇同人文。
${characterContext}
${worldbookContext}
${memoryContext}
${historyContext}

# 使用者
- 名稱: ${user.name}
- 性格: ${user.personality || '未知'}
- 背景: ${user.background || '未知'}

# CP 配對
${topName} × ${bottomName}

# 創作要求
- 融合以下梗題: 
${ideaList}
- 文風: ${style}
${styleRef ? `- 參考文風: ${styleRef}` : ''}

# 輸出規範（非常重要）
1. 使用 ${lang} 撰寫
2. 保持角色性格一致，嚴格符合角色設定
3. 自然融入世界書設定，讓世界觀細節豐富故事
4. **字數必須至少 500 字以上，建議 800-1500 字**
5. 包含標題、正文
6. 需要有完整的場景描寫、對話、心理活動
7. 情節要有起承轉合，不能只是片段
8. 角色互動要自然，符合 CP 關係

請直接輸出同人文內容，格式如下：
【標題】...
【正文】...（至少 500 字）`;
}

async function generateFanfic(cp, ideas, style, styleRef) {
  const prompt = buildFanficPrompt(cp, ideas, style, styleRef);
  const payload = [
    { role: 'system', content: '你是一位專業的同人文作家，擅長根據角色設定和世界觀創作符合人物性格的同人文。' },
    { role: 'user', content: prompt }
  ];
  return await callAIAPI(payload);
}

function parseGeneratedContent(text) {
  const titleMatch = text.match(/【標題】([^\n]+)/);
  const contentMatch = text.match(/【正文】([\s\S]*)/);
  const title = titleMatch ? titleMatch[1].trim() : '無標題';
  const content = contentMatch ? contentMatch[1].trim() : text;
  
  const wordCount = content.replace(/\s/g, '').length;
  if (wordCount < 500) {
    console.warn(`生成的同人文字數不足 500 字（目前 ${wordCount} 字）`);
  }
  
  return {
    title,
    content,
    wordCount
  };
}

let isGenerating = false;

async function handleGenerateFanfic() {
  if (isGenerating) {
    alert('正在生成中，請稍候...');
    return;
  }

  const cpList = loadListFromStorage(CP_FOLLOW_KEY);
  let cp = likesCpSelect?.value || '';
  
  if (!cp && cpList.length > 0) {
    cp = `${cpList[0].top} × ${cpList[0].bottom}`;
  }
  
  if (!cp) {
    alert('請先到「發現」頁面設定關注 CP');
    return;
  }

  const selected = Array.from(likesIdeaGridEl?.querySelectorAll('.idea-card.selected') || []);
  if (selected.length === 0) {
    alert('請先到「喜歡」頁面選擇至少一個梗題');
    return;
  }

  if (selected.length > 5) {
    alert('一次最多選擇 5 個梗');
    return;
  }

  const ideas = selected.map(card => ({
    title: card.querySelector('h3')?.textContent || '',
    desc: card.querySelector('p')?.textContent || ''
  }));

  const style = likesStyleSelect?.value || '細膩';
  let styleRef = likesStyleRef?.value.trim();

  if (style === '從世界書導入') {
    const wbStyle = getWorldbookStyleSample();
    if (wbStyle) {
      styleRef = wbStyle.content || styleRef;
    }
  }

  isGenerating = true;
  if (likesGenerateBtn) {
    likesGenerateBtn.disabled = true;
    likesGenerateBtn.textContent = '生成中...';
  }
  
  const publishBtn = document.querySelector('.publish-btn');
  if (publishBtn) {
    publishBtn.disabled = true;
    publishBtn.classList.add('generating');
    publishBtn.innerHTML = '<i class="fas fa-pen-nib"></i><span>生成中...</span>';
  }

  try {
    const result = await generateFanfic(cp, ideas, style, styleRef);
    const parsed = parseGeneratedContent(result);

    const post = {
      author: 'AI 創作',
      category: `同人文 · ${cp} · ${style}`,
      title: parsed.title,
      text: parsed.content.slice(0, 200) + '...',
      excerpt: parsed.content.slice(0, 300),
      tags: [`#${cp}`, '#AI生成', ...ideas.slice(0, 2).map(i => `#${i.title}`)],
      time: '剛剛',
      likes: 0,
      comments: 0,
      shares: 0,
      isFollowed: false
    };

    postData.recommend.unshift(post);
    
    if (likesFeedEl) {
      likesFeedEl.innerHTML = buildPostHTML(post, 0);
    }
    
    currentPage = 'home';
    updatePageView();
    renderFeed();
    
    alert(`✅ 已生成同人文「${parsed.title}」（${parsed.wordCount} 字）`);
  } catch (err) {
    alert(`生成失敗: ${err.message}`);
  } finally {
    isGenerating = false;
    if (likesGenerateBtn) {
      likesGenerateBtn.disabled = false;
      likesGenerateBtn.textContent = '生成同人文';
    }
    if (publishBtn) {
      publishBtn.disabled = false;
      publishBtn.classList.remove('generating');
      publishBtn.innerHTML = '<i class="fas fa-pen-nib"></i><span>發佈</span>';
    }
  }
}

const originalLikesGenerateHandler = likesGenerateBtn?.onclick;
likesGenerateBtn?.removeEventListener('click', originalLikesGenerateHandler);
likesGenerateBtn?.addEventListener('click', handleGenerateFanfic);

function renderFollowFeed() {
  if (!followFeedEl) return;
  const list = loadListFromStorage(FOLLOW_POST_KEY);
  if (list.length === 0) {
    followFeedEl.innerHTML = '<div class="post-card"><div class="post-title">尚無追蹤</div><p class="post-text">在喜歡或首頁點擊追蹤，即可收錄並生成續篇。</p></div>';
    return;
  }
  const generated = list.map((item, index) => ({
    author: item.author,
    category: `追蹤中 · ${item.status}`,
    title: item.title,
    text: 'AI 續寫已準備，點擊可生成下一篇章。',
    excerpt: '追蹤此作品後，系統會依據文筆與設定自動延伸續集。',
    tags: ['#連載', '#追蹤中'],
    time: item.time,
    likes: 0,
    comments: 0,
    shares: 0,
    isFollowed: true
  }));
  followFeedEl.innerHTML = generated.map((post, index) => buildPostHTML(post, index)).join('');
}

function renderIdeas() {
  if (!ideaGridEl) return;
  ideaGridEl.innerHTML = ideaData.map((idea, index) => `
    <article class="idea-card" data-index="${index}" tabindex="0" role="button" aria-pressed="false">
      <h3>${escapeHTML(idea.title)}</h3>
      <p>${escapeHTML(idea.desc)}</p>
      <div class="idea-tags">${idea.tags.map(tag => `<span class="idea-tag">${escapeHTML(tag)}</span>`).join('')}</div>
    </article>
  `).join('');
  applyIdeaSelection();
}

function renderLikesIdeas() {
  if (!likesIdeaGridEl) return;
  likesIdeaGridEl.innerHTML = ideaData.map((idea, index) => `
    <article class="idea-card" data-index="${index}" tabindex="0" role="button" aria-pressed="false">
      <h3>${escapeHTML(idea.title)}</h3>
      <p>${escapeHTML(idea.desc)}</p>
      <div class="idea-tags">${idea.tags.map(tag => `<span class="idea-tag">${escapeHTML(tag)}</span>`).join('')}</div>
    </article>
  `).join('');
  applyIdeaSelection();
}

function updateIdeaSelection(targetCard, selected) {
  targetCard.classList.toggle('selected', selected);
  targetCard.setAttribute('aria-pressed', String(selected));
}

function getStoredIdeaSelection() {
  const list = loadListFromStorage(IDEA_SELECTION_KEY);
  return Array.isArray(list) ? list.map(item => Number(item)).filter(Number.isFinite) : [];
}

function setStoredIdeaSelection(selection) {
  const normalized = Array.from(new Set(selection))
    .map(item => Number(item))
    .filter(index => Number.isFinite(index) && index >= 0 && index < ideaData.length);
  localStorage.setItem(IDEA_SELECTION_KEY, JSON.stringify(normalized));
}

function applyIdeaSelection() {
  const selectedSet = new Set(getStoredIdeaSelection());
  [ideaGridEl, likesIdeaGridEl].forEach((grid) => {
    if (!grid) return;
    grid.querySelectorAll('.idea-card').forEach(card => {
      const index = Number(card.dataset.index);
      updateIdeaSelection(card, selectedSet.has(index));
    });
  });
}

function syncIdeaSelectionFromGrid(grid) {
  if (!grid) return;
  const selected = Array.from(grid.querySelectorAll('.idea-card.selected'))
    .map(card => Number(card.dataset.index))
    .filter(Number.isFinite);
  setStoredIdeaSelection(selected);
  applyIdeaSelection();
}

function setAllIdeaSelection(selected) {
  if (selected) {
    setStoredIdeaSelection(ideaData.map((_, index) => index));
  } else {
    setStoredIdeaSelection([]);
  }
  applyIdeaSelection();
}

function bindIdeaEvents() {
  ideaGridEl?.addEventListener('click', (event) => {
    const card = event.target.closest('.idea-card');
    if (!card) return;
    const isSelected = card.classList.contains('selected');
    updateIdeaSelection(card, !isSelected);
    syncIdeaSelectionFromGrid(ideaGridEl);
  });

  ideaGridEl?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest('.idea-card');
    if (!card) return;
    event.preventDefault();
    const isSelected = card.classList.contains('selected');
    updateIdeaSelection(card, !isSelected);
    syncIdeaSelectionFromGrid(ideaGridEl);
  });

  ideaSelectAllBtn?.addEventListener('click', () => {
    setAllIdeaSelection(true);
  });

  ideaClearBtn?.addEventListener('click', () => {
    setAllIdeaSelection(false);
  });

  ideaGenerateBtn?.addEventListener('click', () => {
    const selected = Array.from(ideaGridEl?.querySelectorAll('.idea-card.selected') || []);
    if (selected.length === 0) {
      alert('請先選擇至少一個梗再生成同人文');
      return;
    }
    alert(`已選擇 ${selected.length} 個梗，可用於生成同人文草稿。`);
  });
}

function bindLikesIdeaEvents() {
  likesIdeaGridEl?.addEventListener('click', (event) => {
    const card = event.target.closest('.idea-card');
    if (!card) return;
    const isSelected = card.classList.contains('selected');
    updateIdeaSelection(card, !isSelected);
    syncIdeaSelectionFromGrid(likesIdeaGridEl);
  });

  likesIdeaGridEl?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest('.idea-card');
    if (!card) return;
    event.preventDefault();
    const isSelected = card.classList.contains('selected');
    updateIdeaSelection(card, !isSelected);
    syncIdeaSelectionFromGrid(likesIdeaGridEl);
  });

  likesSelectAllBtn?.addEventListener('click', () => {
    setAllIdeaSelection(true);
  });

  likesClearBtn?.addEventListener('click', () => {
    setAllIdeaSelection(false);
  });
}

function loadWorldbookEntries() {
  const categories = ['cot', 'style', 'global', 'keywords', 'backend'];
  const entries = [];

  categories.forEach(cat => {
    const key = `sx_worldbook_${cat}`;
    const raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        list.forEach(item => {
          if (!item || !item.title) return;
          entries.push({
            title: item.title,
            triggers: Array.isArray(item.triggers) ? item.triggers : [],
            category: cat
          });
        });
      }
    } catch (e) {
      console.warn('worldbook parse failed', key, e);
    }
  });

  if (!worldbookListEl) return;
  if (entries.length === 0) {
    worldbookListEl.innerHTML = '<div class="worldbook-item"><div class="worldbook-title">尚未建立世界書條目</div><div class="worldbook-meta">請先到設定頁建立世界書內容</div></div>';
    return;
  }

  worldbookListEl.innerHTML = entries.slice(0, 4).map(entry => `
    <div class="worldbook-item">
      <div class="worldbook-title">${escapeHTML(entry.title)}</div>
      <div class="worldbook-meta">${escapeHTML(entry.triggers.join('、') || '尚未設定關鍵字')}</div>
    </div>
  `).join('');
}

function loadListFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getWorldbookStyleSample() {
  const entries = loadListFromStorage('sx_worldbook_style');
  if (!entries.length) return null;
  const pick = entries[Math.floor(Math.random() * entries.length)];
  const title = pick?.title || '世界書文風';
  const content = pick?.content || '';
  return {
    title,
    content: content.trim()
  };
}

function renderSelectOptions(selectEl, list, placeholder) {
  if (!selectEl) return;
  const options = [`<option value="">${placeholder}</option>`];
  list.forEach((item, index) => {
    const label = item?.name || item?.title || item?.id || `項目 ${index + 1}`;
    options.push(`<option value="${escapeHTML(String(label))}">${escapeHTML(String(label))}</option>`);
  });
  selectEl.innerHTML = options.join('');
}

function renderCpList() {
  if (!cpListEl) return;
  const list = loadListFromStorage(CP_FOLLOW_KEY);
  if (list.length === 0) {
    cpListEl.innerHTML = '<div class="cp-item">尚未設定關注 CP</div>';
    return;
  }
  cpListEl.innerHTML = list.map((item, index) => `
    <div class="cp-item">
      <span>${escapeHTML(item.top)} × ${escapeHTML(item.bottom)}</span>
      <button type="button" data-remove-index="${index}">移除</button>
    </div>
  `).join('');
}

function bindCpEvents() {
  cpAddBtn?.addEventListener('click', () => {
    const topName = cpTopSelect?.value || '';
    const bottomName = cpBottomSelect?.value || '';
    if (!topName || !bottomName) {
      alert('請先選擇攻方與受方角色');
      return;
    }
    const list = loadListFromStorage(CP_FOLLOW_KEY);
    list.unshift({ top: topName, bottom: bottomName });
    localStorage.setItem(CP_FOLLOW_KEY, JSON.stringify(list));
    renderCpList();
    renderSelectOptions(likesCpSelect, list.map(item => ({ name: `${item.top} × ${item.bottom}` })), '選擇 CP');
  });

  cpListEl?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-remove-index]');
    if (!btn) return;
    const index = Number(btn.dataset.removeIndex);
    const list = loadListFromStorage(CP_FOLLOW_KEY);
    if (Number.isNaN(index)) return;
    list.splice(index, 1);
    localStorage.setItem(CP_FOLLOW_KEY, JSON.stringify(list));
    renderCpList();
    renderSelectOptions(likesCpSelect, list.map(item => ({ name: `${item.top} × ${item.bottom}` })), '選擇 CP');
  });
}

function bindNavEvents() {
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      currentPage = item.dataset.page || 'home';
      updatePageView();
      updateViewToggleUI();
      renderFeed();
      if (currentPage === 'home') {
        renderRandomCpFeed();
      }
    });
  });
}

updateViewToggleUI();
updatePageView();
renderFeed();
renderRandomCpFeed();
loadWorldbookEntries();
renderIdeas();
renderLikesIdeas();
const cpPool = [
  ...loadListFromStorage('sx_users'),
  ...loadListFromStorage('sx_characters'),
  ...loadListFromStorage('sx_npcs')
];
renderSelectOptions(cpTopSelect, cpPool, '選擇攻方角色');
renderSelectOptions(cpBottomSelect, cpPool, '選擇受方角色');
renderSelectOptions(likesCpSelect, loadListFromStorage(CP_FOLLOW_KEY).map(item => ({ name: `${item.top} × ${item.bottom}` })), '選擇 CP');
renderCpList();
bindTabs();
bindViewToggle();
bindFeedEvents();
bindNavEvents();
bindIdeaEvents();
bindLikesIdeaEvents();
bindCpEvents();
bindFollowEvents(feedEl);
bindFollowEvents(likesFeedEl);
bindFollowEvents(followFeedEl);
console.log('Loaded app: lofter');

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'WORLD_BOOK_UPDATED' || data.type === 'WORLD_BOOK_SYNC_READY') {
    loadWorldbookEntries();
  }
});

if (window.parent && window.parent !== window) {
  window.parent.postMessage({ type: 'REQUEST_WORLD_BOOK_SYNC' }, '*');
}

renderFollowFeed();

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-page-target]');
  if (!target) return;
  const page = target.dataset.pageTarget;
  if (!page) return;
  currentPage = page;
  updatePageView();
});

const publishBtn = document.querySelector('.publish-btn');
publishBtn?.addEventListener('click', async () => {
  const cpList = loadListFromStorage(CP_FOLLOW_KEY);
  if (cpList.length === 0) {
    alert('請先到「發現」頁面設定關注 CP');
    currentPage = 'discover';
    updatePageView();
    return;
  }
  
  let selectedIdeas = Array.from(likesIdeaGridEl?.querySelectorAll('.idea-card.selected') || []);
  
  if (selectedIdeas.length === 0) {
    const randomIndices = [];
    while (randomIndices.length < 2) {
      const idx = Math.floor(Math.random() * ideaData.length);
      if (!randomIndices.includes(idx)) {
        randomIndices.push(idx);
      }
    }
    
    randomIndices.forEach(idx => {
      const card = likesIdeaGridEl?.querySelector(`.idea-card[data-index="${idx}"]`);
      if (card) {
        card.classList.add('selected');
        card.setAttribute('aria-pressed', 'true');
      }
    });
    
    selectedIdeas = Array.from(likesIdeaGridEl?.querySelectorAll('.idea-card.selected') || []);
  }
  
  if (selectedIdeas.length === 0) {
    alert('無法選擇梗題，請到「喜歡」頁面手動選擇');
    currentPage = 'likes';
    updatePageView();
    return;
  }
  
  await handleGenerateFanfic();
});

const worldbookOpenBtn = document.querySelector('.discover-card .discover-action');
worldbookOpenBtn?.addEventListener('click', () => {
  window.parent?.postMessage({ type: 'launchApp', app: 'worldbook' }, '*');
});

const profileSaveBtn = document.querySelector('.page-profile .idea-primary');
const profileNicknameInput = document.querySelector('.page-profile input[type="text"]');
const profileAuthorEl = document.querySelector('.page-profile .author');

profileSaveBtn?.addEventListener('click', () => {
  const nickname = profileNicknameInput?.value.trim();
  if (nickname) {
    localStorage.setItem('sx_lofter_nickname', nickname);
    if (profileAuthorEl) {
      profileAuthorEl.textContent = nickname;
    }
    alert('已儲存暱稱');
  }
});

const savedNickname = localStorage.getItem('sx_lofter_nickname');
if (savedNickname && profileAuthorEl) {
  profileAuthorEl.textContent = savedNickname;
}
if (savedNickname && profileNicknameInput) {
  profileNicknameInput.value = savedNickname;
}

// 監聽資料還原事件
window.addEventListener('sxiphone-data-restored', (event) => {
  console.log('[Lofter] 收到資料還原通知，刷新 UI...');
  
  const cpPool = [
    ...loadListFromStorage('sx_users'),
    ...loadListFromStorage('sx_characters'),
    ...loadListFromStorage('sx_npcs')
  ];
  renderSelectOptions(cpTopSelect, cpPool, '選擇攻方角色');
  renderSelectOptions(cpBottomSelect, cpPool, '選擇受方角色');
  renderSelectOptions(likesCpSelect, loadListFromStorage(CP_FOLLOW_KEY).map(item => ({ name: `${item.top} × ${item.bottom}` })), '選擇 CP');
  renderCpList();
  loadWorldbookEntries();
  renderFollowFeed();
  
  const nickname = localStorage.getItem('sx_lofter_nickname');
  if (nickname && profileAuthorEl) {
    profileAuthorEl.textContent = nickname;
  }
  if (nickname && profileNicknameInput) {
    profileNicknameInput.value = nickname;
  }
});

