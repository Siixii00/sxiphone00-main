const feedEl = document.getElementById('feed');
const postInput = document.getElementById('post-input');
const postBtn = document.getElementById('post-btn');
const composeModal = document.getElementById('compose-modal');
const composeInput = document.getElementById('compose-input');
const composeCloseBtn = document.getElementById('compose-close');

const FB_PROFILE_KEY = 'sx_fb_profile';
const FB_WB_MOUNTS_KEY = 'sx_fb_worldbook_mounts';
const FB_GENERATED_POSTS_KEY = 'sx_fb_generated_posts';
const FB_USER_POSTS_KEY = 'sx_fb_user_posts';
const FB_FRIENDS_KEY = 'sx_fb_friends';
const FB_NPC_FRIENDS_KEY = 'sx_fb_npc_friends';
const FB_POST_SETTINGS_KEY = 'sx_fb_post_settings';
const FB_COMMUNITY_TONE_KEY = 'sx_fb_community_tone';
const FB_COMMUNITY_FLAGS_KEY = 'sx_fb_community_flags';
const FB_NPC_PERSONALITY_KEY = 'sx_fb_npc_personality';
const FB_HATER_PROFILES_KEY = 'sx_fb_hater_profiles';
const FB_ENABLE_HATERS_KEY = 'sx_fb_enable_haters';
const FB_SAVED_POSTS_KEY = 'sx_fb_saved_posts';
const FB_POST_MEMORIES_KEY = 'sx_fb_post_memories';
const IG_STORIES_KEY = 'sx_instagram_stories';
const CHAR_LIST_KEY = 'sx_characters';
const USER_LIST_KEY = 'sx_users';
const NPC_LIST_KEY = 'sx_npc_list';
const ACTIVE_CHAR_KEY = 'sx_char_name';
const ACTIVE_USER_KEY = 'sx_user_name';

const state = {
  profile: {
    userName: localStorage.getItem('sx_user_name') || '你',
    avatar: localStorage.getItem('sx_user_avatar') || ''
  },
  charProfile: null,
  userProfile: null,
  mountedWorldbooks: [],
  generatedPosts: [],
  userPosts: [],
  savedPosts: [],
  postMemories: [],
  friends: [],
  npcFriends: [],
  postSettings: {
    generateUserPosts: true,
    generateFriendPosts: true,
    generateNpcPosts: false
  },
  communitySettings: {
    tone: 'neutral',
    flags: { criticism: true, sarcasm: true, arguments: false, trolling: false },
    npcPersonality: '',
    haterProfiles: '',
    enableHaters: false
  },
  currentAccount: 'user',
  isCharView: window.isCharView || false,
  charViewName: window.charViewName || ''
};

const saveFacebookData = () => {
  try {
    localStorage.setItem(FB_PROFILE_KEY, JSON.stringify(state.profile));
    localStorage.setItem(FB_GENERATED_POSTS_KEY, JSON.stringify(state.generatedPosts));
    localStorage.setItem(FB_USER_POSTS_KEY, JSON.stringify(state.userPosts));
    localStorage.setItem(FB_SAVED_POSTS_KEY, JSON.stringify(state.savedPosts));
    localStorage.setItem(FB_POST_MEMORIES_KEY, JSON.stringify(state.postMemories));
    localStorage.setItem(FB_FRIENDS_KEY, JSON.stringify(state.friends));
    localStorage.setItem(FB_NPC_FRIENDS_KEY, JSON.stringify(state.npcFriends));
    localStorage.setItem(FB_POST_SETTINGS_KEY, JSON.stringify(state.postSettings));
    localStorage.setItem(FB_COMMUNITY_TONE_KEY, state.communitySettings.tone);
    localStorage.setItem(FB_COMMUNITY_FLAGS_KEY, JSON.stringify(state.communitySettings.flags));
    localStorage.setItem(FB_NPC_PERSONALITY_KEY, state.communitySettings.npcPersonality);
    localStorage.setItem(FB_HATER_PROFILES_KEY, state.communitySettings.haterProfiles);
    localStorage.setItem(FB_ENABLE_HATERS_KEY, String(state.communitySettings.enableHaters));
  } catch (e) {
    console.error('保存 Facebook 數據失敗:', e);
  }
};

window.addEventListener('pagehide', saveFacebookData);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveFacebookData();
});
window.addEventListener('message', (event) => {
  if (event.data?.type === 'APP_WILL_CLOSE') saveFacebookData();
});

function loadJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

const escapeHTML = (str = '') => String(str)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

function normalizePost(post) {
  return {
    id: post?.id || `post_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    author: post?.author || '匿名',
    authorType: post?.authorType || 'user',
    time: post?.time || '剛剛',
    text: post?.text || '',
    visibility: post?.visibility || 'public',
    stats: {
      like: Number(post?.stats?.like || 0),
      comment: Number(post?.stats?.comment || 0),
      share: Number(post?.stats?.share || 0)
    }
  };
}

function getCharacterList() {
  return loadJSON(CHAR_LIST_KEY, []);
}

function getNpcList() {
  return loadJSON(NPC_LIST_KEY, []);
}

function getActiveCharacter() {
  const activeName = localStorage.getItem(ACTIVE_CHAR_KEY);
  const charList = getCharacterList();
  return charList.find(c => c.name === activeName) || null;
}

function getUserData() {
  return {
    name: localStorage.getItem('sx_user_name') || 'User',
    personality: localStorage.getItem('sx_user_personality') || '',
    background: localStorage.getItem('sx_user_background') || '',
    avatar: localStorage.getItem('sx_user_avatar') || ''
  };
}

function getCommunityTone() {
  return localStorage.getItem(FB_COMMUNITY_TONE_KEY) || 'neutral';
}

function getCommunityFlags() {
  const raw = localStorage.getItem(FB_COMMUNITY_FLAGS_KEY);
  if (!raw) {
    return { criticism: true, sarcasm: true, arguments: false, trolling: false };
  }
  try {
    return JSON.parse(raw);
  } catch {
    return { criticism: true, sarcasm: true, arguments: false, trolling: false };
  }
}

function getNpcPersonality() {
  return localStorage.getItem(FB_NPC_PERSONALITY_KEY) || '';
}

function getHaterProfiles() {
  return localStorage.getItem(FB_HATER_PROFILES_KEY) || '';
}

function isHatersEnabled() {
  return localStorage.getItem(FB_ENABLE_HATERS_KEY) === 'true';
}

function getCommunityContext() {
  const tone = getCommunityTone();
  const flags = getCommunityFlags();
  const npcPersonality = getNpcPersonality();
  const hatersEnabled = isHatersEnabled();
  const haterProfiles = getHaterProfiles();
  
  const toneMap = {
    friendly: '社群氛圍友善溫和，大多數用戶禮貌互動',
    neutral: '社群氛圍中立正常，混合各種態度',
    hostile: '社群氛圍充滿爭議，容易引發筆戰和攻擊',
    toxic: '社群氛圍惡意，會有罵人、攻擊性言論'
  };
  
  let context = `# 社群氛圍\n${toneMap[tone] || toneMap.neutral}\n`;
  
  const allowedTypes = [];
  if (flags.criticism) allowedTypes.push('批評言論');
  if (flags.sarcasm) allowedTypes.push('諷刺嘲諷');
  if (flags.arguments) allowedTypes.push('筆戰爭吵');
  if (flags.trolling) allowedTypes.push('釣魚引戰');
  
  if (allowedTypes.length > 0) {
    context += `允許的內容類型: ${allowedTypes.join('、')}\n`;
  }
  
  if (npcPersonality) {
    context += `\n# NPC 回應者個性\n${npcPersonality}\n`;
  }
  
  if (hatersEnabled && haterProfiles) {
    context += `\n# 負面回應者設定\n${haterProfiles}\n`;
  } else if (!hatersEnabled) {
    context += `\n# 負面回應者設定\n已關閉，不會出現罵人或攻擊性用戶\n`;
  }
  
  return context;
}

function loadProfile() {
  const rawProfile = loadJSON(FB_PROFILE_KEY, null);
  if (rawProfile && typeof rawProfile === 'object') {
    state.profile.userName = rawProfile.userName || state.profile.userName;
    state.profile.avatar = rawProfile.avatar || state.profile.avatar;
  }

  state.generatedPosts = (loadJSON(FB_GENERATED_POSTS_KEY, []) || []).map(normalizePost);
  state.userPosts = (loadJSON(FB_USER_POSTS_KEY, []) || []).map(normalizePost);
  state.savedPosts = loadJSON(FB_SAVED_POSTS_KEY, []) || [];
  state.postMemories = loadJSON(FB_POST_MEMORIES_KEY, []) || [];
  state.friends = loadJSON(FB_FRIENDS_KEY, []);
  state.npcFriends = loadJSON(FB_NPC_FRIENDS_KEY, []);
  state.postSettings = { ...state.postSettings, ...loadJSON(FB_POST_SETTINGS_KEY, {}) };
  
  state.communitySettings.tone = getCommunityTone();
  state.communitySettings.flags = getCommunityFlags();
  state.communitySettings.npcPersonality = getNpcPersonality();
  state.communitySettings.haterProfiles = getHaterProfiles();
  state.communitySettings.enableHaters = isHatersEnabled();

  const activeCharName = localStorage.getItem(ACTIVE_CHAR_KEY) || '';
  const activeUserName = localStorage.getItem(ACTIVE_USER_KEY) || '';
  const charList = loadJSON(CHAR_LIST_KEY, []);
  const userList = loadJSON(USER_LIST_KEY, []);

  state.charProfile = (Array.isArray(charList) ? charList : []).find((item) => item?.name === activeCharName) || null;
  state.userProfile = (Array.isArray(userList) ? userList : []).find((item) => item?.name === activeUserName) || null;

  if (state.userProfile?.name) {
    state.profile.userName = state.userProfile.name;
    if (state.userProfile.avatar) state.profile.avatar = state.userProfile.avatar;
  }

  const mounts = loadJSON(FB_WB_MOUNTS_KEY, []);
  state.mountedWorldbooks = (Array.isArray(mounts) ? mounts : []).filter((item) => item?.enabled !== false);
  
  if (state.isCharView && state.charViewName) {
    const charList = getCharacterList();
    const charData = charList.find(c => c.name === state.charViewName);
    if (charData) {
      state.currentAccount = state.charViewName;
    }
  }
}

function getCharacterData(name) {
  const charList = getCharacterList();
  return charList.find(c => c.name === name) || null;
}

function updateAccountSelectors() {
  const user = getUserData();
  state.currentAccount = 'user';
  
  if (state.isCharView && state.charViewName) {
    state.currentAccount = 'user';
  }
}

function getCurrentPostingAccount() {
  const accountSelect = document.getElementById('account-select');
  return accountSelect?.value || state.currentAccount;
}

function getAccountInfo(accountValue) {
  if (accountValue === 'user') {
    const user = getUserData();
    return {
      name: user.name || '你',
      avatar: user.avatar || '',
      type: 'user'
    };
  }
  
  const charData = getCharacterData(accountValue);
  if (charData) {
    return {
      name: charData.name,
      avatar: charData.avatar || '',
      type: 'friend'
    };
  }
  
  return {
    name: accountValue,
    avatar: '',
    type: 'friend'
  };
}

function updateComposerAvatar() {
  const accountValue = getCurrentPostingAccount();
  const accountInfo = getAccountInfo(accountValue);
  
  const composerAvatar = document.getElementById('composer-avatar');
  const composeAvatar = document.getElementById('compose-avatar');
  const drawerProfileAvatar = document.querySelector('.drawer-profile .avatar');
  
  [composerAvatar, composeAvatar, drawerProfileAvatar].forEach(avatar => {
    if (avatar) {
      if (accountInfo.avatar) {
        avatar.style.backgroundImage = `url(${accountInfo.avatar})`;
        avatar.style.backgroundSize = 'cover';
        avatar.style.backgroundPosition = 'center';
      } else {
        avatar.style.backgroundImage = '';
      }
    }
  });
  
  if (postInput) {
    postInput.placeholder = `${accountInfo.name}，想說些什麼？`;
  }
  if (composeInput) {
    composeInput.placeholder = `${accountInfo.name}，想說些什麼？`;
  }
  
  const drawerUserName = document.getElementById('drawer-user-name');
  if (drawerUserName) {
    drawerUserName.textContent = accountInfo.name;
  }
}

function updateProfileAvatars() {
  const avatar = state.profile.avatar?.trim();
  document.querySelectorAll('.profile-avatar-bind').forEach((el) => {
    if (avatar) {
      el.style.backgroundImage = `url(${avatar})`;
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
    } else {
      el.style.backgroundImage = '';
      el.style.backgroundSize = '';
      el.style.backgroundPosition = '';
    }
  });

  if (postInput) {
    postInput.placeholder = `${state.profile.userName || '你'}，想說些什麼？`;
  }
  if (composeInput) {
    composeInput.placeholder = `${state.profile.userName || '你'}，想說些什麼？`;
  }
  const drawerUserName = document.getElementById('drawer-user-name');
  if (drawerUserName) {
    drawerUserName.textContent = state.profile.userName || '你';
  }
}

function renderFriendsSidebar() {
  const container = document.getElementById('friends-sidebar-list');
  if (!container) return;

  const allFriends = [...state.friends, ...state.npcFriends];
  if (allFriends.length === 0) {
    container.innerHTML = '<div class="muted-text">尚未新增好友</div>';
    return;
  }

  container.innerHTML = allFriends.map(name => `
    <div class="friend-item" data-friend="${escapeHTML(name)}">
      <div class="avatar-sm"></div>
      <span>${escapeHTML(name)}</span>
    </div>
  `).join('');
}

function renderOnlineFriends() {
  const container = document.getElementById('online-friends-list');
  if (!container) return;

  const allFriends = [...state.friends, ...state.npcFriends];
  if (allFriends.length === 0) {
    container.innerHTML = '<div class="muted-text">沒有線上好友</div>';
    return;
  }

  const onlineCount = Math.min(Math.floor(Math.random() * 3) + 1, allFriends.length);
  const onlineFriends = allFriends.slice(0, onlineCount);

  container.innerHTML = onlineFriends.map(name => `
    <div class="contact">
      <div class="avatar-sm online"></div>
      <span>${escapeHTML(name)}</span>
    </div>
  `).join('');
}

function renderStories() {
  const container = document.getElementById('stories-track');
  if (!container) return;

  const igStories = getIgStories();
  const allFriends = [...state.friends, ...state.npcFriends];
  
  let storiesHtml = `
    <div class="story create" id="create-story-btn">
      <div class="story-bg"></div>
      <div class="story-add"><i class="fas fa-plus"></i></div>
      <div class="story-label">建立限時動態</div>
    </div>
  `;

  igStories.slice(0, 5).forEach(story => {
    const avatarStyle = story.avatar 
      ? `style="background-image: url(${story.avatar}); background-size: cover; background-position: center;"`
      : 'style="background: linear-gradient(135deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888);"';
    storiesHtml += `
      <div class="story" data-name="${escapeHTML(story.name)}" data-from-ig="true">
        <div class="story-bg"></div>
        <div class="story-avatar" ${avatarStyle}></div>
        <div class="story-label">${escapeHTML(story.name)}</div>
      </div>
    `;
  });

  allFriends.slice(0, 5).forEach(name => {
    storiesHtml += `
      <div class="story" data-name="${escapeHTML(name)}">
        <div class="story-bg"></div>
        <div class="story-avatar"></div>
        <div class="story-label">${escapeHTML(name)}</div>
      </div>
    `;
  });

  container.innerHTML = storiesHtml;
  
  const createBtn = document.getElementById('create-story-btn');
  createBtn?.addEventListener('click', () => {
    window.parent?.postMessage({ type: 'openApp', appId: 'instagram' }, '*');
  });
}

function getIgStories() {
  const raw = localStorage.getItem(IG_STORIES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function canViewPost(post, viewerType = 'user') {
  if (post.visibility === 'public') return true;
  if (post.visibility === 'private') {
    return post.authorType === 'user' && viewerType === 'user';
  }
  if (post.visibility === 'friends') {
    if (viewerType === 'user') return true;
    if (viewerType === 'friend') {
      return state.friends.includes(post.author) || post.author === state.profile.userName;
    }
    if (viewerType === 'npc') {
      return post.authorType === 'user' || state.friends.includes(post.author);
    }
  }
  return false;
}

function addPostMemory(post) {
  if (post.authorType === 'user') return;
  
  const existingMemory = state.postMemories.find(m => m.id === post.id);
  if (existingMemory) return;
  
  const date = new Date(post.timestamp || Date.now());
  const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  
  state.postMemories.push({
    id: post.id,
    author: post.author,
    authorType: post.authorType,
    text: post.text,
    date: dateStr,
    timestamp: post.timestamp
  });
  
  if (state.postMemories.length > 500) {
    state.postMemories = state.postMemories.slice(-500);
  }
}

function cleanupPosts() {
  const savedIds = new Set(state.savedPosts);
  const userIds = new Set(state.userPosts.map(p => p.id));
  
  const preservedIds = new Set([...savedIds, ...userIds]);
  
  const toRemove = state.generatedPosts.filter(p => !preservedIds.has(p.id));
  toRemove.forEach(post => addPostMemory(post));
  
  const regularPosts = state.generatedPosts.filter(p => !preservedIds.has(p.id));
  if (regularPosts.length > 50) {
    const keepPosts = regularPosts.slice(0, 50);
    const removePosts = regularPosts.slice(50);
    removePosts.forEach(post => addPostMemory(post));
    state.generatedPosts = [
      ...state.generatedPosts.filter(p => preservedIds.has(p.id)),
      ...keepPosts
    ];
  }
  
  saveFacebookData();
}

function renderPosts() {
  if (!feedEl) return;

  cleanupPosts();

  const allPosts = [...state.userPosts, ...state.generatedPosts];
  const visiblePosts = allPosts.filter(post => canViewPost(post, 'user'));

  const userPosts = visiblePosts.filter(post => post.authorType === 'user');
  const savedPosts = visiblePosts.filter(post => state.savedPosts.includes(post.id));
  const otherPosts = visiblePosts.filter(post => post.authorType !== 'user' && !state.savedPosts.includes(post.id));
  
  const displayPosts = [...userPosts, ...savedPosts, ...otherPosts.slice(0, 50)];
  displayPosts.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  if (displayPosts.length === 0) {
    feedEl.innerHTML = '<div class="card muted">尚無貼文，請在設定中加入好友或生成貼文</div>';
    return;
  }

  feedEl.innerHTML = displayPosts.map(post => {
    const isUserPost = post.authorType === 'user';
    const isSaved = state.savedPosts.includes(post.id);
    const avatarStyle = isUserPost && state.profile.avatar 
      ? `style="background-image: url(${state.profile.avatar}); background-size: cover; background-position: center;"`
      : '';
    
    const visibilityIcon = post.visibility === 'friends' 
      ? '<i class="fas fa-user-friends" title="好友限定"></i>'
      : post.visibility === 'private'
      ? '<i class="fas fa-lock" title="僅自己"></i>'
      : '';

    const bookmarkIcon = isSaved 
      ? '<i class="fas fa-bookmark"></i>'
      : '<i class="far fa-bookmark"></i>';

    return `
      <article class="post card" data-post-id="${post.id}">
        <div class="avatar-sm" ${avatarStyle}></div>
        <div class="post-content">
          <div class="post-header">
            <div>
              <div class="post-author">${escapeHTML(post.author)} ${visibilityIcon}</div>
              <div class="post-meta">${escapeHTML(post.time)}</div>
            </div>
            <button class="icon-btn" aria-label="更多"><i class="fas fa-ellipsis-h"></i></button>
          </div>
          <div class="post-body">${escapeHTML(post.text)}</div>
          <div class="post-actions">
            <button type="button" data-action="like"><i class="far fa-thumbs-up"></i><span>${post.stats.like}</span></button>
            <button type="button" data-action="comment"><i class="far fa-comment"></i><span>${post.stats.comment}</span></button>
            <button type="button" data-action="share"><i class="fas fa-share"></i><span>${post.stats.share}</span></button>
            <button type="button" data-action="bookmark" data-saved="${isSaved}">${bookmarkIcon}</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
  
  bindBookmarkEvents();
}

function bindBookmarkEvents() {
  feedEl?.querySelectorAll('[data-action="bookmark"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const postEl = btn.closest('.post');
      const postId = postEl?.dataset.postId;
      if (!postId) return;
      
      const isSaved = state.savedPosts.includes(postId);
      if (isSaved) {
        state.savedPosts = state.savedPosts.filter(id => id !== postId);
        btn.innerHTML = '<i class="far fa-bookmark"></i>';
        btn.dataset.saved = 'false';
      } else {
        state.savedPosts.push(postId);
        btn.innerHTML = '<i class="fas fa-bookmark"></i>';
        btn.dataset.saved = 'true';
      }
      saveFacebookData();
    });
  });
}

function renderSavedPosts() {
  if (!feedEl) return;

  const allPosts = [...state.userPosts, ...state.generatedPosts];
  const savedPosts = allPosts.filter(post => state.savedPosts.includes(post.id));

  if (savedPosts.length === 0) {
    feedEl.innerHTML = '<div class="card muted">尚未儲存任何貼文</div>';
    return;
  }

  savedPosts.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  feedEl.innerHTML = savedPosts.map(post => {
    const isUserPost = post.authorType === 'user';
    const avatarStyle = isUserPost && state.profile.avatar 
      ? `style="background-image: url(${state.profile.avatar}); background-size: cover; background-position: center;"`
      : '';
    
    const visibilityIcon = post.visibility === 'friends' 
      ? '<i class="fas fa-user-friends" title="好友限定"></i>'
      : post.visibility === 'private'
      ? '<i class="fas fa-lock" title="僅自己"></i>'
      : '';

    return `
      <article class="post card" data-post-id="${post.id}">
        <div class="avatar-sm" ${avatarStyle}></div>
        <div class="post-content">
          <div class="post-header">
            <div>
              <div class="post-author">${escapeHTML(post.author)} ${visibilityIcon}</div>
              <div class="post-meta">${escapeHTML(post.time)}</div>
            </div>
            <button class="icon-btn" aria-label="更多"><i class="fas fa-ellipsis-h"></i></button>
          </div>
          <div class="post-body">${escapeHTML(post.text)}</div>
          <div class="post-actions">
            <button type="button" data-action="like"><i class="far fa-thumbs-up"></i><span>${post.stats.like}</span></button>
            <button type="button" data-action="comment"><i class="far fa-comment"></i><span>${post.stats.comment}</span></button>
            <button type="button" data-action="share"><i class="fas fa-share"></i><span>${post.stats.share}</span></button>
            <button type="button" data-action="bookmark" data-saved="true"><i class="fas fa-bookmark"></i></button>
          </div>
        </div>
      </article>
    `;
  }).join('');
  
  bindBookmarkEvents();
}

function addPost(content, visibility = 'public') {
  const trimmed = content.trim();
  if (!trimmed) return;
  
  const accountValue = getCurrentPostingAccount();
  const accountInfo = getAccountInfo(accountValue);
  
  const post = normalizePost({
    author: accountInfo.name,
    authorType: accountInfo.type,
    time: '剛剛',
    text: trimmed,
    visibility,
    stats: { like: 0, comment: 0, share: 0 },
    timestamp: Date.now()
  });
  
  state.userPosts.unshift(post);
  saveFacebookData();
  renderPosts();
}

function openComposeModal() {
  if (!composeModal) return;
  composeModal.classList.remove('hidden');
  if (composeInput) {
    composeInput.value = '';
    setTimeout(() => composeInput.focus(), 20);
  }
}

function closeComposeModal() {
  composeModal?.classList.add('hidden');
}

function renderCharFriendsList() {
  const container = document.getElementById('char-friends-list');
  if (!container) return;

  const charList = getCharacterList();
  if (charList.length === 0) {
    container.innerHTML = '<div class="muted-text">尚未建立角色，請先到設定建立</div>';
    return;
  }

  container.innerHTML = charList.map(char => {
    const name = char.name || '未命名';
    const isFriend = state.friends.includes(name);
    return `
      <div class="friend-select-item">
        <label>
          <input type="checkbox" class="char-friend-check" data-char-name="${escapeHTML(name)}" ${isFriend ? 'checked' : ''}>
          <span>${escapeHTML(name)}</span>
        </label>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.char-friend-check').forEach(check => {
    check.addEventListener('change', () => {
      const charName = check.dataset.charName;
      if (check.checked) {
        if (!state.friends.includes(charName)) {
          state.friends.push(charName);
        }
      } else {
        state.friends = state.friends.filter(n => n !== charName);
      }
      saveFacebookData();
      renderFriendsSidebar();
      renderOnlineFriends();
      renderStories();
      updateAccountSelectors();
    });
  });
}

function renderNpcFriendsList() {
  const container = document.getElementById('npc-friends-list');
  if (!container) return;

  const npcList = getNpcList();
  if (npcList.length === 0) {
    container.innerHTML = '<div class="muted-text">尚未建立 NPC，請先到設定建立</div>';
    return;
  }

  container.innerHTML = npcList.map(npc => {
    const name = npc.name || '未命名';
    const isFriend = state.npcFriends.includes(name);
    return `
      <div class="friend-select-item">
        <label>
          <input type="checkbox" class="npc-friend-check" data-npc-name="${escapeHTML(name)}" ${isFriend ? 'checked' : ''}>
          <span>${escapeHTML(name)}</span>
        </label>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.npc-friend-check').forEach(check => {
    check.addEventListener('change', () => {
      const npcName = check.dataset.npcName;
      if (check.checked) {
        if (!state.npcFriends.includes(npcName)) {
          state.npcFriends.push(npcName);
        }
      } else {
        state.npcFriends = state.npcFriends.filter(n => n !== npcName);
      }
      saveFacebookData();
      renderFriendsSidebar();
      renderOnlineFriends();
      renderStories();
      updateAccountSelectors();
    });
  });
}

function getWorldbookIndex() {
  return loadJSON(WORLD_BOOK_INDEX_KEY, []);
}

function getWorldbookMounts() {
  return loadJSON(WORLD_BOOK_MOUNTS_KEY, []);
}

function renderWorldbookMountList() {
  const container = document.getElementById('wb-mount-list');
  if (!container) return;

  const index = getWorldbookIndex();
  const mounts = getWorldbookMounts();
  const mountMap = new Map(mounts.map(item => [item.name, item]));
  const items = index.length ? index : [{ title: '通用常識庫' }];

  container.innerHTML = items.map(entry => {
    const name = entry.title || entry.name || '未命名世界書';
    const mount = mountMap.get(name) || {};
    const enabled = mount.enabled ?? false;
    const position = mount.position || 'mid';
    return `
      <div class="wb-mount-item">
        <label>
          <input type="checkbox" class="wb-enable" data-wb-name="${escapeHTML(name)}" ${enabled ? 'checked' : ''}>
          <span>${escapeHTML(name)}</span>
        </label>
        <select class="wb-mount-position" data-wb-name="${escapeHTML(name)}">
          <option value="top" ${position === 'top' ? 'selected' : ''}>前</option>
          <option value="mid" ${position === 'mid' ? 'selected' : ''}>中</option>
          <option value="bottom" ${position === 'bottom' ? 'selected' : ''}>後</option>
        </select>
      </div>
    `;
  }).join('');
}

function saveWorldbookMounts() {
  const container = document.getElementById('wb-mount-list');
  if (!container) return;

  const rows = container.querySelectorAll('.wb-mount-item');
  const mounts = [];
  rows.forEach(row => {
    const checkbox = row.querySelector('.wb-enable');
    const select = row.querySelector('.wb-mount-position');
    const name = checkbox?.dataset.wbName || select?.dataset.wbName;
    if (!name) return;
    mounts.push({
      name,
      enabled: checkbox?.checked || false,
      position: select?.value || 'mid'
    });
  });

  localStorage.setItem(WORLD_BOOK_MOUNTS_KEY, JSON.stringify(mounts));
  localStorage.setItem(FB_WB_MOUNTS_KEY, JSON.stringify(mounts));
  
  const saveBtn = document.getElementById('wb-save');
  if (saveBtn) {
    saveBtn.textContent = '已儲存';
    setTimeout(() => { saveBtn.textContent = '儲存掛載設定'; }, 1200);
  }
}

function collectMountedWorldbookEntries() {
  const mountedNameSet = new Set(state.mountedWorldbooks.map((item) => item.name));
  if (!mountedNameSet.size) return [];

  const entries = [];
  WORLD_BOOK_KEYS.forEach((key) => {
    const data = loadJSON(key, []);
    if (!Array.isArray(data)) return;
    data.forEach((entry) => {
      const title = entry?.title || '';
      if (!title || !mountedNameSet.has(title)) return;
      entries.push({
        title,
        triggers: Array.isArray(entry?.triggers) ? entry.triggers : [],
        content: entry?.content || ''
      });
    });
  });

  return entries;
}

function getActiveApiConfig() {
  const configs = loadJSON('api_configs', []);
  const list = Array.isArray(configs) ? configs : [];
  const activeIndex = Number(localStorage.getItem('sx_active_api') || 0);
  return list[activeIndex] || list[0] || null;
}

function getChatHistoryContext() {
  const raw = localStorage.getItem('sx_chat_history');
  if (!raw) return '無聊天記錄';
  try {
    const history = JSON.parse(raw);
    const recent = history.slice(-15);
    if (recent.length === 0) return '無聊天記錄';
    const userName = localStorage.getItem('sx_user_name') || 'User';
    return recent.map(msg => {
      const role = msg.role === 'user' ? userName : '角色';
      return `${role}: ${msg.content.slice(0, 100)}`;
    }).join('\n');
  } catch {
    return '無聊天記錄';
  }
}

async function generateAIPosts() {
  const apiConfig = getActiveApiConfig();
  if (!apiConfig?.url) {
    alert('尚未設定 API，請先到設定頁面配置');
    return;
  }

  const generateBtn = document.getElementById('ai-generate-btn');
  if (generateBtn) {
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 生成中...';
  }

  try {
    const user = getUserData();
    const char = getActiveCharacter();
    const worldbooks = collectMountedWorldbookEntries();
    const chatHistory = getChatHistoryContext();

    const authors = [];
    if (state.postSettings.generateUserPosts) {
      authors.push({ name: user.name, type: 'user' });
    }
    state.friends.forEach(friendName => {
      if (state.postSettings.generateFriendPosts) {
        authors.push({ name: friendName, type: 'friend' });
      }
    });
    state.npcFriends.forEach(npcName => {
      if (state.postSettings.generateNpcPosts) {
        authors.push({ name: npcName, type: 'npc' });
      }
    });

    if (authors.length === 0) {
      alert('請至少選擇一個要生成貼文的對象');
      return;
    }

    const endpoint = apiConfig.url.endsWith('/chat/completions')
      ? apiConfig.url
      : `${apiConfig.url.replace(/\/$/, '')}/chat/completions`;

    const lang = localStorage.getItem('sxiphone_lang') || 'zh-TW';
    const communityContext = getCommunityContext();
    const systemPrompt = `你是一位專業的社群媒體內容創作者，擅長根據角色設定創作符合人物性格的 Facebook 貼文。
請使用 ${lang} 撰撰寫。
輸出格式為 JSON: {"posts":[{"author":"","text":"","visibility":"public|friends","like":0,"comment":0,"share":0}]}

visibility 說明：
- public: 公開貼文，所有人可見
- friends: 好友限定貼文，只有好友可見

請為每個作者生成 1-2 則貼文。`;

    const contextStr = `使用者: ${JSON.stringify(user, null, 2)}
${char ? `角色: ${JSON.stringify(char, null, 2)}` : ''}
世界書: ${worldbooks.length > 0 ? worldbooks.map(w => `【${w.title}】${w.content}`).join('\n') : '無'}
聊天記錄: ${chatHistory}

${communityContext}

要生成貼文的作者: ${authors.map(a => a.name).join('、')}

要求：
1. 符合各角色性格和設定
2. 自然融入世界書內容
3. 每則貼文 30-100 字
4. 語氣自然、有互動感
5. 好友的貼文可以設定為 friends 限制
6. 根據社群氛圍調整回應風格`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiConfig.key ? { Authorization: `Bearer ${apiConfig.key}` } : {})
      },
      body: JSON.stringify({
        model: apiConfig.model || 'gpt-4o-mini',
        temperature: 0.85,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: contextStr }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`API 錯誤 (${response.status})`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content || '';

    let parsed = null;
    try {
      parsed = JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
    }

    const posts = Array.isArray(parsed?.posts) ? parsed.posts : [];

    posts.forEach(p => {
      if (p.text) {
        const authorInfo = authors.find(a => a.name === p.author) || { type: 'user' };
        const post = normalizePost({
          author: p.author || user.name,
          authorType: authorInfo.type,
          time: '剛剛',
          text: p.text,
          visibility: p.visibility || 'public',
          stats: {
            like: Number(p.like || Math.floor(20 + Math.random() * 100)),
            comment: Number(p.comment || Math.floor(2 + Math.random() * 20)),
            share: Number(p.share || Math.floor(1 + Math.random() * 10))
          },
          timestamp: Date.now()
        });
        state.generatedPosts.unshift(post);
      }
    });

    state.generatedPosts = state.generatedPosts.slice(0, 100);
    saveFacebookData();
    renderPosts();

    if (posts.length === 0) {
      alert('生成失敗，請稍後重試');
    }
  } catch (err) {
    alert(`生成失敗: ${err.message}`);
  } finally {
    if (generateBtn) {
      generateBtn.disabled = false;
      generateBtn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> AI 生成貼文';
    }
  }
}

function loadPostSettings() {
  const generateUserPosts = document.getElementById('generate-user-posts');
  const generateFriendPosts = document.getElementById('generate-friend-posts');
  const generateNpcPosts = document.getElementById('generate-npc-posts');

  if (generateUserPosts) {
    generateUserPosts.checked = state.postSettings.generateUserPosts !== false;
    generateUserPosts.addEventListener('change', () => {
      state.postSettings.generateUserPosts = generateUserPosts.checked;
      saveFacebookData();
    });
  }

  if (generateFriendPosts) {
    generateFriendPosts.checked = state.postSettings.generateFriendPosts !== false;
    generateFriendPosts.addEventListener('change', () => {
      state.postSettings.generateFriendPosts = generateFriendPosts.checked;
      saveFacebookData();
    });
  }

  if (generateNpcPosts) {
    generateNpcPosts.checked = state.postSettings.generateNpcPosts === true;
    generateNpcPosts.addEventListener('change', () => {
      state.postSettings.generateNpcPosts = generateNpcPosts.checked;
      saveFacebookData();
    });
  }
}

function loadCommunitySettings() {
  const communityToneSelect = document.getElementById('community-tone');
  if (communityToneSelect) {
    communityToneSelect.value = state.communitySettings.tone;
    communityToneSelect.addEventListener('change', () => {
      state.communitySettings.tone = communityToneSelect.value;
      saveFacebookData();
    });
  }

  const criticismCheck = document.getElementById('allow-criticism');
  const sarcasmCheck = document.getElementById('allow-sarcasm');
  const argumentsCheck = document.getElementById('allow-arguments');
  const trollingCheck = document.getElementById('allow-trolling');
  
  if (criticismCheck) criticismCheck.checked = state.communitySettings.flags.criticism;
  if (sarcasmCheck) sarcasmCheck.checked = state.communitySettings.flags.sarcasm;
  if (argumentsCheck) argumentsCheck.checked = state.communitySettings.flags.arguments;
  if (trollingCheck) trollingCheck.checked = state.communitySettings.flags.trolling;

  const saveCommunityFlags = () => {
    state.communitySettings.flags = {
      criticism: criticismCheck?.checked || false,
      sarcasm: sarcasmCheck?.checked || false,
      arguments: argumentsCheck?.checked || false,
      trolling: trollingCheck?.checked || false
    };
    saveFacebookData();
  };

  criticismCheck?.addEventListener('change', saveCommunityFlags);
  sarcasmCheck?.addEventListener('change', saveCommunityFlags);
  argumentsCheck?.addEventListener('change', saveCommunityFlags);
  trollingCheck?.addEventListener('change', saveCommunityFlags);

  const npcPersonalityInput = document.getElementById('npc-personality');
  if (npcPersonalityInput) {
    npcPersonalityInput.value = state.communitySettings.npcPersonality;
  }

  const haterProfilesInput = document.getElementById('hater-profiles');
  if (haterProfilesInput) {
    haterProfilesInput.value = state.communitySettings.haterProfiles;
  }

  const enableHatersToggle = document.getElementById('enable-haters');
  const haterSettingsPanel = document.getElementById('hater-settings');
  
  if (enableHatersToggle) {
    enableHatersToggle.checked = state.communitySettings.enableHaters;
    if (haterSettingsPanel) {
      haterSettingsPanel.classList.toggle('hidden', !enableHatersToggle.checked);
    }
    enableHatersToggle.addEventListener('change', () => {
      state.communitySettings.enableHaters = enableHatersToggle.checked;
      if (haterSettingsPanel) {
        haterSettingsPanel.classList.toggle('hidden', !enableHatersToggle.checked);
      }
      saveFacebookData();
    });
  }

  const communitySaveBtn = document.getElementById('community-save');
  communitySaveBtn?.addEventListener('click', () => {
    if (npcPersonalityInput) {
      state.communitySettings.npcPersonality = npcPersonalityInput.value.trim();
    }
    if (haterProfilesInput) {
      state.communitySettings.haterProfiles = haterProfilesInput.value.trim();
    }
    saveFacebookData();
    communitySaveBtn.textContent = '已儲存';
    setTimeout(() => { communitySaveBtn.textContent = '儲存社群設定'; }, 1200);
  });
}

function bindEvents() {
  postBtn?.addEventListener('click', () => {
    const visibility = document.getElementById('compose-visibility')?.value || 'public';
    addPost(composeInput?.value || '', visibility);
    if (composeInput) composeInput.value = '';
    closeComposeModal();
  });

  composeInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      postBtn.click();
    }
  });

  postInput?.addEventListener('click', openComposeModal);
  composeCloseBtn?.addEventListener('click', closeComposeModal);
  composeModal?.addEventListener('click', (event) => {
    if (event.target === composeModal) closeComposeModal();
  });

  const settingsBtn = document.getElementById('settings-btn');
  settingsBtn?.addEventListener('click', () => {
    window.parent?.postMessage({ type: 'openApp', appId: 'facebook-settings' }, '*');
  });

  document.querySelectorAll('.nav-item[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-item[data-tab]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const tab = btn.dataset.tab;
      if (tab === 'saved') {
        renderSavedPosts();
      } else if (tab === 'newsfeed') {
        renderPosts();
      }
    });
  });

  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    
    if (data.type === 'APP_FOLDER_SYNC' && data.appId === 'settings' && data.data?.storage) {
      const storage = data.data.storage;
      if (storage.sx_characters) localStorage.setItem(CHAR_LIST_KEY, storage.sx_characters);
      if (storage.sx_users) localStorage.setItem(USER_LIST_KEY, storage.sx_users);
      if (storage.sx_npc_list) localStorage.setItem(NPC_LIST_KEY, storage.sx_npc_list);
      renderCharFriendsList();
      renderNpcFriendsList();
      updateAccountSelectors();
    }
  });

  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'REQUEST_APP_FOLDER_SYNC', appId: 'settings' }, '*');
  }
}

loadProfile();
updateProfileAvatars();
bindEvents();
renderPosts();
renderFriendsSidebar();
renderOnlineFriends();
renderStories();
updateAccountSelectors();
updateComposerAvatar();

if (state.isCharView && state.charViewName) {
  document.title = `${state.charViewName} 查看臉書`;
}

console.log('Loaded app: facebook');
