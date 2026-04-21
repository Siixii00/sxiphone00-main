(function() {
  const STORAGE_KEY = 'sx_theater_content';
  const WATCH_PROGRESS_KEY = 'sx_theater_progress';
  const MY_LIST_KEY = 'sx_theater_mylist';
  const CHAT_HISTORY_KEY = 'sx_chat_history';

  let contentData = [];
  let watchProgress = {};
  let myList = [];
  let currentContentId = null;
  let isPlaying = false;
  let playProgress = 0;
  let playInterval = null;
  let selectedParticipants = [];
  let currentParticipantTab = 'chars';
  let worldbookData = [];
  let charactersData = [];
  let usersData = [];
  let npcsData = [];
  let chatHistory = [];

  const defaultContent = [
    {
      id: 'demo1',
      title: '星際迷航',
      desc: '一段跨越星系的冒險故事，探索未知的宇宙奧秘。',
      category: 'movie',
      year: 2024,
      cover: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=400',
      html: `<div class="scene-box" style="background: linear-gradient(135deg, #0a0a1a, #1a1a3a);">
        <h2 style="color: #e50914; margin-bottom: 16px;">序幕：啟航</h2>
        <p style="color: #b3b3b3; line-height: 1.8;">在無垠的宇宙深處，一艘星艦緩緩駛離了太空站...</p>
        <div class="dialogue-box">
          <span class="speaker">艦長</span>
          <p class="line">全體船員注意，我們即將進入超空間跳躍。</p>
        </div>
        <div class="choice-box">
          <button class="choice-btn" onclick="this.parentElement.innerHTML='<p style=\\'color:#4ade80\\'>你選擇了前進，星艦進入超空間...</p>'">啟動超空間引擎</button>
          <button class="choice-btn" onclick="this.parentElement.innerHTML='<p style=\\'color:#f87171\\'>你選擇等待，觀察周圍的星象...</p>'">先觀察周圍環境</button>
        </div>
      </div>`,
      rating: 4.8,
      duration: '120 分鐘',
      orientation: 'general',
      contentRating: 'pg12',
      tags: ['科幻', '冒險'],
      world: '未來宇宙時代，人類已掌握超空間航行技術。'
    },
    {
      id: 'demo2',
      title: '校園戀曲',
      desc: '青春校園裡的浪漫故事，關於友情與愛情的成長。',
      category: 'series',
      year: 2024,
      cover: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400',
      html: `<div class="scene-box" style="background: linear-gradient(135deg, #fce4ec, #f8bbd9);">
        <h2 style="color: #c2185b; margin-bottom: 16px;">第一章：相遇</h2>
        <div class="char-card">
          <div class="avatar" style="background: linear-gradient(135deg, #ec407a, #f48fb1);"></div>
          <div class="info">
            <h4 style="color: #880e4f;">櫻井美雪</h4>
            <p style="color: #ad1457;">高二學生，個性開朗活潑</p>
          </div>
        </div>
        <div class="dialogue-box" style="border-left-color: #ec407a;">
          <span class="speaker" style="color: #c2185b;">美雪</span>
          <p class="line">那個...請問這個位置有人嗎？</p>
        </div>
        <div class="choice-box">
          <button class="choice-btn" onclick="this.parentElement.innerHTML='<p style=\\'color:#ec407a\\'>「沒有哦，請坐。」你微笑著說。</p>'">微笑點頭</button>
          <button class="choice-btn" onclick="this.parentElement.innerHTML='<p style=\\'color:#ab47bc\\'>「...」你假裝沒聽到。</p>'">假裝沒聽到</button>
        </div>
      </div>`,
      rating: 4.5,
      duration: '45 分鐘/集',
      orientation: 'bg',
      contentRating: 'pg6',
      tags: ['愛情', '校園', '青春'],
      world: '現代日本高中，櫻花盛開的春季學期。'
    }
  ];

  const htmlTemplates = {
    scene: `<div class="scene-box" style="background: linear-gradient(135deg, #1a1a2e, #16213e);">
  <h2 style="color: #e50914;">場景標題</h2>
  <p style="color: #b3b3b3; line-height: 1.8;">場景描述文字...</p>
</div>`,
    dialogue: `<div class="dialogue-box">
  <span class="speaker">角色名</span>
  <p class="line">對話內容...</p>
</div>`,
    choice: `<div class="choice-box">
  <button class="choice-btn" onclick="alert('選項1')">選項 1</button>
  <button class="choice-btn" onclick="alert('選項2')">選項 2</button>
</div>`,
    character: `<div class="char-card">
  <div class="avatar"></div>
  <div class="info">
    <h4>角色名稱</h4>
    <p>角色描述...</p>
  </div>
</div>`,
    interactive: `<div class="interactive-area">
  <p>互動區域 - 可以添加按鈕、輸入框等</p>
  <button class="choice-btn" onclick="this.textContent='已點擊!'">點擊互動</button>
</div>`
  };

  const ratingLabels = {
    general: '普遍級',
    pg6: '保護級',
    pg12: '輔12級',
    pg15: '輔15級',
    r18: '限制級'
  };

  const orientationLabels = {
    general: '一般',
    bl: 'BL',
    gl: 'GL',
    bg: 'BG',
    harem: '後宮',
    'reverse-harem': '逆後宮'
  };

  const loadData = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      contentData = raw ? JSON.parse(raw) : [...defaultContent];
    } catch {
      contentData = [...defaultContent];
    }

    try {
      const progressRaw = localStorage.getItem(WATCH_PROGRESS_KEY);
      watchProgress = progressRaw ? JSON.parse(progressRaw) : {};
    } catch {
      watchProgress = {};
    }

    try {
      const listRaw = localStorage.getItem(MY_LIST_KEY);
      myList = listRaw ? JSON.parse(listRaw) : [];
    } catch {
      myList = [];
    }

    loadExternalData();
  };

  const loadExternalData = () => {
    try {
      const wbRaw = localStorage.getItem('sx_worldbook_global');
      worldbookData = wbRaw ? JSON.parse(wbRaw) : [];
    } catch {
      worldbookData = [];
    }

    try {
      const charRaw = localStorage.getItem('sx_characters');
      charactersData = charRaw ? JSON.parse(charRaw) : [];
    } catch {
      charactersData = [];
    }

    try {
      const userRaw = localStorage.getItem('sx_users');
      usersData = userRaw ? JSON.parse(userRaw) : [];
    } catch {
      usersData = [];
    }

    try {
      const npcRaw = localStorage.getItem('sx_npcs');
      npcsData = npcRaw ? JSON.parse(npcRaw) : [];
    } catch {
      npcsData = [];
    }

    try {
      const chatRaw = localStorage.getItem(CHAT_HISTORY_KEY);
      chatHistory = chatRaw ? JSON.parse(chatRaw) : [];
    } catch {
      chatHistory = [];
    }
  };

  const saveData = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contentData));
    localStorage.setItem(WATCH_PROGRESS_KEY, JSON.stringify(watchProgress));
    localStorage.setItem(MY_LIST_KEY, JSON.stringify(myList));
  };

  const generateId = () => `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const showToast = (message) => {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    if (toast && toastMsg) {
      toastMsg.textContent = message;
      toast.hidden = false;
      setTimeout(() => {
        toast.hidden = true;
      }, 2500);
    }
  };

  const renderCard = (content, showProgress = false) => {
    const card = document.createElement('div');
    card.className = 'theater-card';
    card.dataset.id = content.id;

    const progress = watchProgress[content.id] || 0;
    const ratingBadge = content.contentRating === 'r18' ? '<span class="card-rating-badge r18">18+</span>' : '';

    card.innerHTML = `
      <div class="theater-card-poster">
        ${content.cover 
          ? `<img src="${content.cover}" alt="${content.title}" loading="lazy">`
          : `<div class="placeholder-icon"><span class="material-symbols-rounded">theater_comedy</span></div>`
        }
        ${ratingBadge}
        ${showProgress && progress > 0 ? `
          <div class="theater-card-progress">
            <div class="theater-card-progress-bar" style="width: ${progress}%"></div>
          </div>
        ` : ''}
      </div>
      <div class="theater-card-title">${content.title}</div>
    `;

    card.addEventListener('click', () => openDetail(content.id));

    return card;
  };

  const renderRow = (containerId, contents, showProgress = false) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    if (contents.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-film"></i>
          <p>尚無內容</p>
        </div>
      `;
      return;
    }

    contents.forEach(content => {
      container.appendChild(renderCard(content, showProgress));
    });
  };

  const renderContinueWatching = () => {
    const continueIds = Object.keys(watchProgress).filter(id => watchProgress[id] > 0 && watchProgress[id] < 95);
    const continueContent = continueIds
      .map(id => contentData.find(c => c.id === id))
      .filter(Boolean)
      .slice(0, 10);

    renderRow('continue-row', continueContent, true);
  };

  const renderMyList = () => {
    const listContent = myList
      .map(id => contentData.find(c => c.id === id))
      .filter(Boolean);

    renderRow('my-list-row', listContent);
  };

  const renderTrending = () => {
    const trending = [...contentData].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 10);
    renderRow('trending-row', trending);
  };

  const renderNewReleases = () => {
    const newReleases = [...contentData].sort((a, b) => (b.year || 0) - (a.year || 0)).slice(0, 10);
    renderRow('new-releases-row', newReleases);
  };

  const updateHero = () => {
    const featured = contentData[Math.floor(Math.random() * contentData.length)] || defaultContent[0];
    const heroBg = document.getElementById('hero-bg');
    const heroTitle = document.getElementById('hero-title');
    const heroDesc = document.getElementById('hero-desc');

    if (heroBg && featured.cover) {
      heroBg.style.backgroundImage = `url('${featured.cover}')`;
    }
    if (heroTitle) heroTitle.textContent = featured.title;
    if (heroDesc) heroDesc.textContent = featured.desc;

    const playBtn = document.getElementById('hero-play-btn');
    const infoBtn = document.getElementById('hero-info-btn');

    if (playBtn) {
      playBtn.onclick = () => openPlaySettings(featured.id);
    }
    if (infoBtn) {
      infoBtn.onclick = () => openDetail(featured.id);
    }
  };

  const renderAll = () => {
    updateHero();
    renderContinueWatching();
    renderMyList();
    renderTrending();
    renderNewReleases();
  };

  const openDetail = (contentId) => {
    const content = contentData.find(c => c.id === contentId);
    if (!content) return;

    currentContentId = contentId;

    const detailSection = document.getElementById('detail-section');
    const detailBackdrop = document.getElementById('detail-backdrop');
    const detailPoster = document.getElementById('detail-poster');
    const detailTitle = document.getElementById('detail-title');
    const detailYear = document.getElementById('detail-year');
    const detailRating = document.getElementById('detail-rating');
    const detailDuration = document.getElementById('detail-duration');
    const detailRatingBadge = document.getElementById('detail-rating-badge');
    const detailTags = document.getElementById('detail-tags');
    const detailDesc = document.getElementById('detail-desc');
    const detailWorldDesc = document.getElementById('detail-world-desc');
    const participantList = document.getElementById('participant-list');
    const previewContainer = document.getElementById('preview-container');

    if (detailBackdrop && content.cover) {
      detailBackdrop.style.backgroundImage = `url('${content.cover}')`;
    }

    if (detailPoster) {
      detailPoster.innerHTML = content.cover
        ? `<img src="${content.cover}" alt="${content.title}">`
        : `<div class="placeholder-icon"><span class="material-symbols-rounded">theater_comedy</span></div>`;
    }

    if (detailTitle) detailTitle.textContent = content.title;
    if (detailYear) detailYear.textContent = content.year || '-';
    if (detailRating) detailRating.innerHTML = `<i class="fas fa-star"></i> ${content.rating || '-'}`;
    if (detailDuration) detailDuration.textContent = content.duration || '-';

    if (detailRatingBadge) {
      detailRatingBadge.textContent = ratingLabels[content.contentRating] || '普遍級';
      detailRatingBadge.className = 'detail-rating-badge' + (content.contentRating === 'r18' ? ' r18' : '');
    }

    if (detailTags) {
      const tags = [...(content.tags || [])];
      if (content.orientation && content.orientation !== 'general') {
        tags.unshift(orientationLabels[content.orientation]);
      }
      detailTags.innerHTML = tags.map(tag => `<span class="detail-tag">${tag}</span>`).join('');
    }

    if (detailDesc) detailDesc.textContent = content.desc;
    if (detailWorldDesc) detailWorldDesc.textContent = content.world || '未設定';

    if (participantList) {
      const participants = content.participants || [];
      if (participants.length > 0) {
        participantList.innerHTML = participants.map(p => `
          <div class="participant-tag">
            <div class="avatar"></div>
            <span>${p.name}</span>
          </div>
        `).join('');
      } else {
        participantList.innerHTML = '<span style="color: var(--theater-text-secondary); font-size: 12px;">未設定參與者</span>';
      }
    }

    if (previewContainer && content.html) {
      previewContainer.innerHTML = content.html;
    } else if (previewContainer) {
      previewContainer.innerHTML = '<p style="color: #888;">無預覽內容</p>';
    }

    if (detailSection) detailSection.hidden = false;
  };

  const closeDetail = () => {
    const detailSection = document.getElementById('detail-section');
    if (detailSection) detailSection.hidden = true;
    currentContentId = null;
  };

  const openPlaySettings = (contentId) => {
    const content = contentData.find(c => c.id === contentId);
    if (!content) return;

    currentContentId = contentId;
    selectedParticipants = content.participants || [];
    loadExternalData();

    const modal = document.getElementById('play-settings-modal');
    const previewCard = document.getElementById('settings-preview-card');
    const settingsTitle = document.getElementById('settings-title');
    const settingsDesc = document.getElementById('settings-desc');
    const worldbookSelect = document.getElementById('play-worldbook-select');
    const customWorld = document.getElementById('play-custom-world');
    const ratingSelect = document.getElementById('play-rating');
    const ageConfirmGroup = document.getElementById('age-confirm-group');

    if (previewCard && content.cover) {
      previewCard.innerHTML = `<img src="${content.cover}" alt="${content.title}">`;
    }
    if (settingsTitle) settingsTitle.textContent = content.title;
    if (settingsDesc) settingsDesc.textContent = content.desc;
    if (customWorld) customWorld.value = content.world || '';

    if (worldbookSelect) {
      worldbookSelect.innerHTML = '<option value="">選擇世界書條目</option>';
      worldbookData.forEach((entry, index) => {
        worldbookSelect.innerHTML += `<option value="${index}">${entry.title || `條目 ${index + 1}`}</option>`;
      });
    }

    if (ratingSelect) {
      ratingSelect.value = content.contentRating || 'general';
      if (ageConfirmGroup) {
        ageConfirmGroup.hidden = content.contentRating !== 'r18';
      }
    }

    renderParticipantSelect();
    renderSelectedParticipants();

    if (modal) modal.hidden = false;
    closeDetail();
  };

  const closePlaySettings = () => {
    const modal = document.getElementById('play-settings-modal');
    if (modal) modal.hidden = true;
  };

  const renderParticipantSelect = () => {
    const container = document.getElementById('participant-select-list');
    if (!container) return;

    let data = [];
    if (currentParticipantTab === 'chars') {
      data = charactersData;
    } else if (currentParticipantTab === 'users') {
      data = usersData;
    } else if (currentParticipantTab === 'npcs') {
      data = npcsData;
    }

    if (data.length === 0) {
      container.innerHTML = '<span style="color: var(--theater-text-secondary); font-size: 12px; padding: 8px;">無可用資料</span>';
      return;
    }

    container.innerHTML = data.map((item, index) => {
      const isSelected = selectedParticipants.some(p => p.id === item.name && p.type === currentParticipantTab);
      return `
        <div class="participant-item ${isSelected ? 'selected' : ''}" 
             data-id="${item.name}" 
             data-type="${currentParticipantTab}"
             data-name="${item.name}">
          <div class="participant-avatar"></div>
          <span>${item.name}</span>
        </div>
      `;
    }).join('');
  };

  const renderSelectedParticipants = () => {
    const container = document.getElementById('selected-participants');
    if (!container) return;

    if (selectedParticipants.length === 0) {
      container.innerHTML = '<span class="hint">點擊上方角色加入演出</span>';
      return;
    }

    container.innerHTML = selectedParticipants.map((p, index) => `
      <div class="selected-participant-tag">
        <span>${p.name}</span>
        <button onclick="window.removeParticipant(${index})">×</button>
      </div>
    `).join('');
  };

  window.removeParticipant = (index) => {
    selectedParticipants.splice(index, 1);
    renderSelectedParticipants();
    renderParticipantSelect();
  };

  const startPlay = () => {
    const content = contentData.find(c => c.id === currentContentId);
    if (!content) return;

    const rating = document.getElementById('play-rating')?.value;
    if (rating === 'r18') {
      const confirmed = document.getElementById('age-confirm-checkbox')?.checked;
      if (!confirmed) {
        showToast('請確認您已年滿 18 歲');
        return;
      }
    }

    const worldSource = document.getElementById('play-world-source')?.value;
    let worldDesc = '';

    if (worldSource === 'worldbook') {
      const wbIndex = document.getElementById('play-worldbook-select')?.value;
      if (wbIndex !== '' && worldbookData[wbIndex]) {
        worldDesc = worldbookData[wbIndex].content || '';
      }
    } else if (worldSource === 'chat') {
      const chatOption = document.getElementById('play-chat-select')?.value;
      if (chatOption === 'recent' && chatHistory.length > 0) {
        const recent = chatHistory.slice(-10);
        worldDesc = recent.map(m => {
          const role = m.role === 'user' ? '用戶' : m.role === 'assistant' ? '角色' : m.role;
          return `${role}: ${m.content || ''}`;
        }).join('\n');
      } else if (chatOption === 'all' && chatHistory.length > 0) {
        worldDesc = chatHistory.map(m => {
          const role = m.role === 'user' ? '用戶' : m.role === 'assistant' ? '角色' : m.role;
          return `${role}: ${m.content || ''}`;
        }).join('\n');
      }
    } else {
      worldDesc = document.getElementById('play-custom-world')?.value || content.world || '';
    }

    const orientation = document.getElementById('play-orientation')?.value || content.orientation || 'general';

    closePlaySettings();
    openPlayer(content.id, { world: worldDesc, participants: selectedParticipants, orientation, rating });
  };

  const openPlayer = (contentId, settings = {}) => {
    const content = contentData.find(c => c.id === contentId);
    if (!content) return;

    currentContentId = contentId;
    isPlaying = false;
    playProgress = watchProgress[contentId] || 0;

    const playerSection = document.getElementById('player-section');
    const playerTitle = document.getElementById('player-title');
    const playerContentTitle = document.getElementById('player-content-title');
    const playerContentDesc = document.getElementById('player-content-desc');
    const playerContent = document.getElementById('player-content');
    const progressFill = document.getElementById('progress-fill');

    if (playerTitle) playerTitle.textContent = content.title;
    if (playerContentTitle) playerContentTitle.textContent = content.title;
    if (playerContentDesc) playerContentDesc.textContent = content.desc;

    if (playerContent && content.html) {
      let html = content.html;

      const styleBlock = `
        <style>
          .player-world-info {
            padding: 12px;
            margin-bottom: 16px;
            background: rgba(229, 9, 20, 0.1);
            border-radius: 8px;
            border-left: 3px solid #e50914;
          }
          .player-world-info h4 {
            font-size: 12px;
            color: #e50914;
            margin-bottom: 6px;
          }
          .player-world-info p {
            font-size: 13px;
            color: #b3b3b3;
            line-height: 1.5;
          }
          .player-participants {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-bottom: 16px;
          }
          .player-participant-badge {
            padding: 4px 10px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 16px;
            font-size: 12px;
          }
        </style>
      `;

      let infoHtml = '';
      if (settings.world) {
        infoHtml += `<div class="player-world-info"><h4>世界設定</h4><p>${settings.world}</p></div>`;
      }
      if (settings.participants && settings.participants.length > 0) {
        infoHtml += `<div class="player-participants">
          <span style="font-size: 12px; color: #888;">參與者：</span>
          ${settings.participants.map(p => `<span class="player-participant-badge">${p.name}</span>`).join('')}
        </div>`;
      }

      playerContent.innerHTML = styleBlock + infoHtml + html;
    } else if (playerContent) {
      playerContent.innerHTML = `
        <div class="player-placeholder">
          <span class="material-symbols-rounded">play_circle</span>
          <p>無播放內容</p>
        </div>
      `;
    }

    if (progressFill) progressFill.style.width = `${playProgress}%`;
    updatePlayButton();

    if (playerSection) playerSection.hidden = false;
  };

  const closePlayer = () => {
    const playerSection = document.getElementById('player-section');
    if (playerSection) playerSection.hidden = true;

    if (playInterval) {
      clearInterval(playInterval);
      playInterval = null;
    }

    if (currentContentId && playProgress > 0) {
      watchProgress[currentContentId] = playProgress;
      saveData();
    }

    isPlaying = false;
    renderAll();
  };

  const updatePlayButton = () => {
    const btn = document.getElementById('play-pause-btn');
    if (btn) {
      btn.innerHTML = isPlaying 
        ? '<i class="fas fa-pause"></i>' 
        : '<i class="fas fa-play"></i>';
    }
  };

  const togglePlay = () => {
    isPlaying = !isPlaying;
    updatePlayButton();

    if (isPlaying) {
      playInterval = setInterval(() => {
        playProgress = Math.min(100, playProgress + 0.5);
        const progressFill = document.getElementById('progress-fill');
        if (progressFill) progressFill.style.width = `${playProgress}%`;

        if (playProgress >= 100) {
          isPlaying = false;
          updatePlayButton();
          clearInterval(playInterval);
          playInterval = null;
          watchProgress[currentContentId] = 0;
          saveData();
        }
      }, 100);
    } else {
      if (playInterval) {
        clearInterval(playInterval);
        playInterval = null;
      }
    }
  };

  const openAddModal = () => {
    const modal = document.getElementById('add-modal');
    if (modal) modal.hidden = false;

    document.getElementById('content-title').value = '';
    document.getElementById('content-desc').value = '';
    document.getElementById('content-category').value = 'movie';
    document.getElementById('content-year').value = new Date().getFullYear();
    document.getElementById('content-cover').value = '';
    document.getElementById('content-html').value = '';
    document.getElementById('content-orientation').value = 'general';
    document.getElementById('content-rating').value = 'general';
    document.getElementById('add-preview-box').innerHTML = '';
  };

  const closeAddModal = () => {
    const modal = document.getElementById('add-modal');
    if (modal) modal.hidden = true;
  };

  const saveContent = () => {
    const title = document.getElementById('content-title').value.trim();
    const desc = document.getElementById('content-desc').value.trim();
    const category = document.getElementById('content-category').value;
    const year = parseInt(document.getElementById('content-year').value) || new Date().getFullYear();
    const cover = document.getElementById('content-cover').value.trim();
    const html = document.getElementById('content-html').value;
    const orientation = document.getElementById('content-orientation').value;
    const contentRating = document.getElementById('content-rating').value;

    if (!title) {
      showToast('請輸入標題');
      return;
    }

    const newContent = {
      id: generateId(),
      title,
      desc,
      category,
      year,
      cover,
      html,
      rating: 4.0,
      duration: '-',
      orientation,
      contentRating,
      tags: [getCategoryName(category)],
      participants: [],
      world: ''
    };

    contentData.unshift(newContent);
    saveData();
    closeAddModal();
    renderAll();
    showToast('已新增劇目');
  };

  const openEditModal = (contentId) => {
    const content = contentData.find(c => c.id === contentId);
    if (!content) return;

    const modal = document.getElementById('edit-modal');
    if (modal) modal.hidden = false;

    document.getElementById('edit-content-id').value = contentId;
    document.getElementById('edit-title').value = content.title;
    document.getElementById('edit-desc').value = content.desc || '';
    document.getElementById('edit-category').value = content.category || 'movie';
    document.getElementById('edit-year').value = content.year || new Date().getFullYear();
    document.getElementById('edit-cover').value = content.cover || '';
    document.getElementById('edit-html').value = content.html || '';
    document.getElementById('edit-orientation').value = content.orientation || 'general';
    document.getElementById('edit-rating').value = content.contentRating || 'general';

    updateEditPreview();
  };

  const closeEditModal = () => {
    const modal = document.getElementById('edit-modal');
    if (modal) modal.hidden = true;
  };

  const updateContent = () => {
    const contentId = document.getElementById('edit-content-id').value;
    const content = contentData.find(c => c.id === contentId);
    if (!content) return;

    content.title = document.getElementById('edit-title').value.trim();
    content.desc = document.getElementById('edit-desc').value.trim();
    content.category = document.getElementById('edit-category').value;
    content.year = parseInt(document.getElementById('edit-year').value) || new Date().getFullYear();
    content.cover = document.getElementById('edit-cover').value.trim();
    content.html = document.getElementById('edit-html').value;
    content.orientation = document.getElementById('edit-orientation').value;
    content.contentRating = document.getElementById('edit-rating').value;
    content.tags = [getCategoryName(content.category)];

    saveData();
    closeEditModal();
    closeDetail();
    renderAll();
    showToast('已更新劇目');
  };

  const deleteContent = (contentId) => {
    const index = contentData.findIndex(c => c.id === contentId);
    if (index > -1) {
      contentData.splice(index, 1);
      delete watchProgress[contentId];
      myList = myList.filter(id => id !== contentId);
      saveData();
      closeDetail();
      renderAll();
      showToast('已刪除劇目');
    }
  };

  const addToList = (contentId) => {
    if (!myList.includes(contentId)) {
      myList.push(contentId);
      saveData();
      showToast('已加入片單');
      renderMyList();
    } else {
      showToast('已在片單中');
    }
  };

  const getCategoryName = (category) => {
    const names = {
      movie: '電影',
      series: '影集',
      anime: '動漫',
      documentary: '紀錄片',
      variety: '綜藝'
    };
    return names[category] || '電影';
  };

  const filterByCategory = (category) => {
    if (category === 'all') {
      renderRow('trending-row', contentData.slice(0, 10));
    } else {
      const filtered = contentData.filter(c => c.category === category);
      renderRow('trending-row', filtered);
    }

    document.getElementById('trending').scrollIntoView({ behavior: 'smooth' });
  };

  const searchContent = (query) => {
    const q = query.toLowerCase().trim();
    if (!q) {
      renderAll();
      return;
    }

    const results = contentData.filter(c => 
      c.title.toLowerCase().includes(q) || 
      (c.desc && c.desc.toLowerCase().includes(q))
    );

    renderRow('trending-row', results);
    document.getElementById('trending').scrollIntoView({ behavior: 'smooth' });
  };

  const updateAddPreview = () => {
    const html = document.getElementById('content-html').value;
    const previewBox = document.getElementById('add-preview-box');
    if (previewBox) {
      previewBox.innerHTML = html || '<p style="color: #888;">輸入 HTML 預覽</p>';
    }
  };

  const updateEditPreview = () => {
    const html = document.getElementById('edit-html').value;
    const previewBox = document.getElementById('edit-preview-box');
    if (previewBox) {
      previewBox.innerHTML = html || '<p style="color: #888;">輸入 HTML 預覽</p>';
    }
  };

  const initEventListeners = () => {
    document.addEventListener('click', (e) => {
      const action = e.target.closest('[data-action]')?.dataset.action;
      const category = e.target.closest('[data-category]')?.dataset.category;
      const template = e.target.closest('[data-template]')?.dataset.template;
      const tab = e.target.closest('[data-tab]')?.dataset.tab;
      const participantItem = e.target.closest('.participant-item');

      if (category) {
        filterByCategory(category);
      }

      if (template && htmlTemplates[template]) {
        const textarea = document.querySelector('.html-editor textarea');
        if (textarea) {
          textarea.value += htmlTemplates[template];
          textarea.dispatchEvent(new Event('input'));
        }
      }

      if (tab) {
        currentParticipantTab = tab;
        document.querySelectorAll('.participant-tab').forEach(t => t.classList.remove('active'));
        e.target.closest('.participant-tab').classList.add('active');
        renderParticipantSelect();
      }

      if (participantItem) {
        const id = participantItem.dataset.id;
        const type = participantItem.dataset.type;
        const name = participantItem.dataset.name;

        const existingIndex = selectedParticipants.findIndex(p => p.id === id && p.type === type);
        if (existingIndex > -1) {
          selectedParticipants.splice(existingIndex, 1);
        } else {
          selectedParticipants.push({ id, type, name });
        }
        renderParticipantSelect();
        renderSelectedParticipants();
      }

      switch (action) {
        case 'close-player':
          closePlayer();
          break;
        case 'close-detail':
          closeDetail();
          break;
        case 'toggle-play':
          togglePlay();
          break;
        case 'open-play-settings':
          if (currentContentId) openPlaySettings(currentContentId);
          break;
        case 'close-play-settings':
          closePlaySettings();
          break;
        case 'add-to-list':
          if (currentContentId) addToList(currentContentId);
          break;
        case 'edit-content':
          if (currentContentId) openEditModal(currentContentId);
          break;
        case 'delete-content':
          if (currentContentId) {
            const modal = document.getElementById('confirm-modal');
            if (modal) modal.hidden = false;
          }
          break;
        case 'close-add-modal':
          closeAddModal();
          break;
        case 'save-content':
          saveContent();
          break;
        case 'close-edit-modal':
          closeEditModal();
          break;
        case 'update-content':
          updateContent();
          break;
        case 'close-confirm-modal':
          document.getElementById('confirm-modal').hidden = true;
          break;
      }
    });

    const startPlayBtn = document.getElementById('start-play-btn');
    if (startPlayBtn) {
      startPlayBtn.addEventListener('click', startPlay);
    }

    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener('click', () => {
        if (currentContentId) {
          deleteContent(currentContentId);
          document.getElementById('confirm-modal').hidden = true;
        }
      });
    }

    const addContentBtn = document.getElementById('add-content-btn');
    if (addContentBtn) {
      addContentBtn.addEventListener('click', openAddModal);
    }

    const searchBtn = document.getElementById('search-btn');
    const searchBar = document.getElementById('search-bar');
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');

    if (searchBtn && searchBar) {
      searchBtn.addEventListener('click', () => {
        searchBar.hidden = !searchBar.hidden;
        if (!searchBar.hidden && searchInput) {
          searchInput.focus();
        }
      });
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener('click', () => {
        searchInput.value = '';
        searchContent('');
      });
    }

    if (searchInput) {
      let searchTimeout;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
          searchContent(e.target.value);
        }, 300);
      });
    }

    const contentHtml = document.getElementById('content-html');
    if (contentHtml) {
      contentHtml.addEventListener('input', updateAddPreview);
    }

    const editHtml = document.getElementById('edit-html');
    if (editHtml) {
      editHtml.addEventListener('input', updateEditPreview);
    }

    const worldSource = document.getElementById('play-world-source');
    if (worldSource) {
      worldSource.addEventListener('change', (e) => {
        const worldbookWrap = document.getElementById('worldbook-select-wrap');
        const customWrap = document.getElementById('custom-world-wrap');
        const chatWrap = document.getElementById('chat-select-wrap');
        
        if (worldbookWrap) worldbookWrap.hidden = e.target.value !== 'worldbook';
        if (customWrap) customWrap.hidden = e.target.value !== 'custom';
        if (chatWrap) chatWrap.hidden = e.target.value !== 'chat';
      });
    }

    const playRating = document.getElementById('play-rating');
    if (playRating) {
      playRating.addEventListener('change', (e) => {
        const ageConfirmGroup = document.getElementById('age-confirm-group');
        if (ageConfirmGroup) {
          ageConfirmGroup.hidden = e.target.value !== 'r18';
        }
      });
    }

    document.querySelectorAll('.html-tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const insert = btn.dataset.insert;
        const textarea = btn.closest('.html-editor').querySelector('textarea');
        if (textarea) {
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          const text = textarea.value;
          textarea.value = text.substring(0, start) + insert + text.substring(end);
          textarea.focus();
          textarea.dispatchEvent(new Event('input'));
        }
      });
    });

    const main = document.getElementById('theater-main');
    const header = document.querySelector('.theater-header');
    if (main && header) {
      main.addEventListener('scroll', () => {
        if (main.scrollTop > 50) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      });
    }

    const progressBars = document.querySelectorAll('.progress-bar');
    progressBars.forEach(bar => {
      bar.addEventListener('click', (e) => {
        const rect = bar.getBoundingClientRect();
        const percent = ((e.clientX - rect.left) / rect.width) * 100;
        playProgress = Math.max(0, Math.min(100, percent));
        const fill = bar.querySelector('.progress-fill');
        if (fill) fill.style.width = `${playProgress}%`;
      });
    });
  };

  const init = () => {
    loadData();
    renderAll();
    initEventListeners();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
