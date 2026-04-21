const groupListEl = document.getElementById('group-list');
const feedEl = document.getElementById('community-feed');
const storyStripEl = document.getElementById('story-strip');
const memberCountEl = document.getElementById('member-count');
const onlineCountEl = document.getElementById('online-count');

const activeNameEl = document.getElementById('active-group-name');
const activeBioEl = document.getElementById('active-group-bio');
const activeTypeEl = document.getElementById('active-group-type');
const rolePillEl = document.getElementById('role-pill');

const postInput = document.getElementById('post-input');
const postBtn = document.getElementById('post-btn');

const artistPanelEl = document.getElementById('artist-panel');
const artistDisplayNameEl = document.getElementById('artist-display-name');
const artistMemberListEl = document.getElementById('artist-member-list');
const simulateMemberPostBtn = document.getElementById('simulate-member-post-btn');

const appRootEl = document.querySelector('.weverse-app');
const mainViewEl = document.querySelector('.wv-main');
const roleToggleBtn = document.getElementById('role-toggle');
const userSettingsBtn = document.getElementById('user-settings-btn');
const artistSettingsBtn = document.getElementById('artist-settings-btn');
const resetBtn = document.getElementById('reset-btn');

const userSettingsPage = document.getElementById('user-settings-page');
const userSettingsBack = document.getElementById('user-settings-back');
const userSettingsApply = document.getElementById('user-settings-apply');
const userGroupSelect = document.getElementById('user-group-select');
const userCustomGroupFields = document.getElementById('user-custom-group-fields');
const userCustomGroupName = document.getElementById('user-custom-group-name');
const userCustomGroupType = document.getElementById('user-custom-group-type');
const userCustomGroupBio = document.getElementById('user-custom-group-bio');
const userAiSourceType = document.getElementById('user-ai-source-type');
const importAiMembersBtn = document.getElementById('import-ai-members-btn');
const userSettingsStatus = document.getElementById('user-settings-status');
const publicPostSourceUrlInput = document.getElementById('public-post-source-url');
const publicPostSourceFormatInput = document.getElementById('public-post-source-format');
const importPublicPostsBtn = document.getElementById('import-public-posts-btn');
const publicPostsStatus = document.getElementById('public-posts-status');

const artistSettingsPage = document.getElementById('artist-settings-page');
const artistSettingsBack = document.getElementById('artist-settings-back');
const artistSettingsSave = document.getElementById('artist-settings-save');
const settingsSaveStatusEl = document.getElementById('settings-save-status');
const exportSettingsBtn = document.getElementById('export-settings-btn');

const artistGroupNameInput = document.getElementById('artist-group-name');
const artistGroupBioInput = document.getElementById('artist-group-bio');
const aiSourceTypeInput = document.getElementById('ai-source-type');
const newMemberNameInput = document.getElementById('new-member-name');
const newMemberSourceTypeInput = document.getElementById('new-member-source-type');
const newMemberPersonaInput = document.getElementById('new-member-persona');
const newMemberAvatarInput = document.getElementById('new-member-avatar');
const newMemberAvatarFileInput = document.getElementById('new-member-avatar-file');
const avatarUploadPreviewEl = document.getElementById('avatar-upload-preview');
const addMemberBtn = document.getElementById('add-member-btn');
const memberEditorListEl = document.getElementById('member-editor-list');

let pendingAvatarImageData = '';
let saveTimer = null;
let viewerSettings = {
  selectedGroupId: '',
  aiSourceType: 'all'
};

const WEVERSE_SETTINGS_KEY = 'weverse_artist_settings_v1';

const saveWeverseData = () => {
    try {
        const settings = localStorage.getItem(WEVERSE_SETTINGS_KEY);
        console.log("Weverse數據已保存至 localStorage");
    } catch (e) {
        console.error("保存Weverse數據失敗:", e);
    }
};

const saveToPersistentStorage = async () => {
    saveWeverseData();
    if (typeof localforage !== 'undefined') {
        try {
            const existingData = await localforage.getItem('sx_app_persisted_data') || {};
            const settings = localStorage.getItem(WEVERSE_SETTINGS_KEY);
            if (settings) {
                await localforage.setItem('sx_app_persisted_data', {
                    ...existingData,
                    weverse_artist_settings_v1: JSON.parse(settings)
                });
            }
            console.log("Weverse數據已保存至 IndexedDB");
        } catch (e) {
            console.error("IndexedDB 保存失敗:", e);
        }
    }
};

window.addEventListener('pagehide', () => {
    saveWeverseData();
});

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
        saveWeverseData();
    }
});

window.addEventListener('message', (event) => {
    if (event.data?.type === 'APP_WILL_CLOSE') {
        saveWeverseData();
    }
});

const baseGroups = [
  {
    id: 'bts',
    name: 'BTS',
    type: 'K-POP',
    bio: 'Official weverse community for BTS fans.',
    members: 14600000,
    online: 28700,
    artistProfile: {
      name: 'BTS Official',
      bio: '7-member team sharing music making and daily moments.',
      members: [
        { id: 'rm', name: 'RM', persona: '理性又溫暖，常分享創作與書單', avatar: 'R', sourceType: 'char' },
        { id: 'jin', name: 'Jin', persona: '幽默感強，愛和粉絲打招呼', avatar: 'J', sourceType: 'char' },
        { id: 'v', name: 'V', persona: '感性風格，喜歡貼照片與短句', avatar: 'V', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'RM', color: '#34d399' },
      { name: 'Jin', color: '#10b981' },
      { name: 'ARMY', color: '#22c55e' }
    ],
    posts: [
      { author: 'BTS Official', text: '오늘도 와줘서 고마워요 💜', time: '3 分鐘前', likes: 23320, comments: 1860 },
      { author: 'ARMY_97', text: '新照片真的太好看了！', time: '8 分鐘前', likes: 4800, comments: 322 }
    ]
  },
  {
    id: 'seventeen',
    name: 'SEVENTEEN',
    type: 'K-POP',
    bio: 'SEVENTEEN global fan community.',
    members: 9800000,
    online: 16300,
    artistProfile: {
      name: 'SEVENTEEN Official',
      bio: 'Performance unit + vocal unit + hiphop unit updates.',
      members: [
        { id: 'scoups', name: 'S.Coups', persona: '可靠隊長，發文節奏穩定', avatar: 'S', sourceType: 'char' },
        { id: 'hoshi', name: 'Hoshi', persona: '熱情活力，常用驚嘆語氣', avatar: 'H', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'S.Coups', color: '#14b8a6' },
      { name: 'Hoshi', color: '#0ea5e9' },
      { name: 'CARAT', color: '#22d3ee' }
    ],
    posts: [
      { author: 'SVT Official', text: '今天舞台見！', time: '11 分鐘前', likes: 12770, comments: 900 },
      { author: 'CARAT_hk', text: '等新歌等到心癢癢 😭', time: '20 分鐘前', likes: 2390, comments: 171 }
    ]
  },
  {
    id: 'newjeans',
    name: 'NewJeans',
    type: 'K-POP',
    bio: 'NewJeans fan space and updates.',
    members: 7400000,
    online: 11200,
    artistProfile: {
      name: 'NewJeans Official',
      bio: 'Team diary and studio snippets.',
      members: [
        { id: 'minji', name: 'Minji', persona: '語氣溫柔，會關心粉絲日常', avatar: 'M', sourceType: 'char' },
        { id: 'hanni', name: 'Hanni', persona: '活潑可愛，常用顏文字', avatar: 'H', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Minji', color: '#2dd4bf' },
      { name: 'Hanni', color: '#06b6d4' },
      { name: 'Bunnies', color: '#0891b2' }
    ],
    posts: [
      { author: 'NJ Official', text: '오늘도 즐거운 하루 보내요!', time: '15 分鐘前', likes: 9450, comments: 612 }
    ]
  },
  {
    id: 'lesserafim',
    name: 'LE SSERAFIM',
    type: 'K-POP',
    bio: 'LE SSERAFIM global fan community.',
    members: 6200000,
    online: 9400,
    artistProfile: {
      name: 'LE SSERAFIM Official',
      bio: 'Performance diary and comeback updates.',
      members: [
        { id: 'chaewon', name: 'Chaewon', persona: '俐落直率，喜歡分享練習日常', avatar: 'C', sourceType: 'char' },
        { id: 'yunjin', name: 'Yunjin', persona: '溫暖又有主見，會分享感想', avatar: 'Y', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Chaewon', color: '#22c55e' },
      { name: 'Yunjin', color: '#16a34a' },
      { name: 'FEARNOT', color: '#4ade80' }
    ],
    posts: [
      { author: 'LE SSERAFIM Official', text: '오늘도 함께해줘서 고마워요 🤍', time: '18 分鐘前', likes: 8320, comments: 540 },
      { author: 'FEARNOT_tw', text: '舞台影片重看三次了！', time: '29 分鐘前', likes: 1210, comments: 94 }
    ]
  },
  {
    id: 'enhypen',
    name: 'ENHYPEN',
    type: 'K-POP',
    bio: 'ENHYPEN official community and updates.',
    members: 7600000,
    online: 12100,
    artistProfile: {
      name: 'ENHYPEN Official',
      bio: 'Practice log, stage photos, and live notices.',
      members: [
        { id: 'jungwon', name: 'Jungwon', persona: '沉穩可靠，貼文簡潔', avatar: 'J', sourceType: 'char' },
        { id: 'heeseung', name: 'Heeseung', persona: '細膩感性，常和粉絲互動', avatar: 'H', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Jungwon', color: '#0ea5e9' },
      { name: 'Heeseung', color: '#0284c7' },
      { name: 'ENGENE', color: '#38bdf8' }
    ],
    posts: [
      { author: 'ENHYPEN Official', text: '오늘 리허설 끝! 곧 만나요 🔥', time: '25 分鐘前', likes: 10420, comments: 801 },
      { author: 'ENGENE_kr', text: '新造型真的超帥！', time: '33 分鐘前', likes: 1740, comments: 130 }
    ]
  },
  {
    id: 'txt',
    name: 'TXT',
    type: 'K-POP',
    bio: 'TXT fan hub for MOA around the world.',
    members: 6900000,
    online: 9800,
    artistProfile: {
      name: 'TXT Official',
      bio: 'MOA-friendly updates, photos, and behind the scenes.',
      members: [
        { id: 'soobin', name: 'Soobin', persona: '溫柔安定，常鼓勵粉絲', avatar: 'S', sourceType: 'char' },
        { id: 'yeonjun', name: 'Yeonjun', persona: '活力滿滿，語氣明快', avatar: 'Y', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Soobin', color: '#a78bfa' },
      { name: 'Yeonjun', color: '#8b5cf6' },
      { name: 'MOA', color: '#c4b5fd' }
    ],
    posts: [
      { author: 'TXT Official', text: '오늘도 좋은 하루 보내요, MOA 💙', time: '31 分鐘前', likes: 8790, comments: 623 },
      { author: 'MOA_hk', text: '今天自拍更新好快樂', time: '42 分鐘前', likes: 1320, comments: 88 }
    ]
  },
  {
    id: 'illit',
    name: 'ILLIT',
    type: 'K-POP',
    bio: 'ILLIT official fan community on Weverse.',
    members: 4100000,
    online: 6200,
    artistProfile: {
      name: 'ILLIT Official',
      bio: 'Daily updates, behind photos, and stage moments.',
      members: [
        { id: 'yunah', name: 'Yunah', persona: '活潑明快，常分享彩排片段', avatar: 'Y', sourceType: 'char' },
        { id: 'minju', name: 'Minju', persona: '溫柔互動型，喜歡回覆粉絲', avatar: 'M', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Yunah', color: '#f97316' },
      { name: 'Minju', color: '#fb923c' },
      { name: 'GLLIT', color: '#fdba74' }
    ],
    posts: [
      { author: 'ILLIT Official', text: '오늘도 와줘서 고마워요 ✨', time: '27 分鐘前', likes: 5120, comments: 390 },
      { author: 'GLLIT_jp', text: '新舞台服太可愛了！', time: '36 分鐘前', likes: 930, comments: 66 }
    ]
  },
  {
    id: 'boynextdoor',
    name: 'BOYNEXTDOOR',
    type: 'K-POP',
    bio: 'BOYNEXTDOOR community and artist updates.',
    members: 3500000,
    online: 5300,
    artistProfile: {
      name: 'BOYNEXTDOOR Official',
      bio: 'Neighborhood vibe updates with ONEDOOR.',
      members: [
        { id: 'jaehyun', name: 'Jaehyun', persona: '親切自然，互動感強', avatar: 'J', sourceType: 'char' },
        { id: 'riwoo', name: 'Riwoo', persona: '語氣輕快，常發練習心得', avatar: 'R', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Jaehyun', color: '#10b981' },
      { name: 'Riwoo', color: '#34d399' },
      { name: 'ONEDOOR', color: '#6ee7b7' }
    ],
    posts: [
      { author: 'BOYNEXTDOOR Official', text: '오늘도 같이 놀아줘서 고마워요!', time: '22 分鐘前', likes: 4380, comments: 280 },
      { author: 'ONEDOOR_tw', text: '新歌 loop 一整天', time: '41 分鐘前', likes: 780, comments: 51 }
    ]
  },
  {
    id: 'zb1',
    name: 'ZEROBASEONE',
    type: 'K-POP',
    bio: 'ZEROBASEONE official fan community.',
    members: 5900000,
    online: 8600,
    artistProfile: {
      name: 'ZEROBASEONE Official',
      bio: 'Comeback teasers, live updates, and fan letters.',
      members: [
        { id: 'hanbin', name: 'Sung Hanbin', persona: '穩定溫柔，常鼓勵粉絲', avatar: 'H', sourceType: 'char' },
        { id: 'zhanghao', name: 'Zhang Hao', persona: '細膩感性，分享日常心情', avatar: 'Z', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Hanbin', color: '#3b82f6' },
      { name: 'Zhang Hao', color: '#60a5fa' },
      { name: 'ZEROSE', color: '#93c5fd' }
    ],
    posts: [
      { author: 'ZEROBASEONE Official', text: '오늘 무대도 함께해줘서 고마워요 💫', time: '19 分鐘前', likes: 7340, comments: 520 },
      { author: 'ZEROSE_hk', text: '舞台直拍真的神', time: '35 分鐘前', likes: 1010, comments: 73 }
    ]
  },
  {
    id: 'tws',
    name: 'TWS',
    type: 'K-POP',
    bio: 'TWS official updates and fan community.',
    members: 2800000,
    online: 4200,
    artistProfile: {
      name: 'TWS Official',
      bio: 'Fresh daily stories and practice behind clips.',
      members: [
        { id: 'shinyu', name: 'Shinyu', persona: '沉穩可愛，語氣溫和', avatar: 'S', sourceType: 'char' },
        { id: 'dohoon', name: 'Dohoon', persona: '熱情活潑，喜歡聊天式發文', avatar: 'D', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Shinyu', color: '#14b8a6' },
      { name: 'Dohoon', color: '#2dd4bf' },
      { name: '42', color: '#5eead4' }
    ],
    posts: [
      { author: 'TWS Official', text: '오늘도 좋은 하루! 곧 또 올게요', time: '26 分鐘前', likes: 3820, comments: 244 },
      { author: '42_kr', text: '照片更新 너무 좋아요', time: '47 分鐘前', likes: 620, comments: 39 }
    ]
  },
  {
    id: 'ateez',
    name: 'ATEEZ',
    type: 'K-POP',
    bio: 'ATEEZ global ATINY community.',
    members: 6700000,
    online: 9600,
    artistProfile: {
      name: 'ATEEZ Official',
      bio: 'Tour logs, comeback signals, and member notes.',
      members: [
        { id: 'hongjoong', name: 'Hongjoong', persona: '創作導向，分享音樂想法', avatar: 'H', sourceType: 'char' },
        { id: 'san', name: 'San', persona: '能量滿滿，舞台感很強', avatar: 'S', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Hongjoong', color: '#ef4444' },
      { name: 'San', color: '#f87171' },
      { name: 'ATINY', color: '#fca5a5' }
    ],
    posts: [
      { author: 'ATEEZ Official', text: 'ATINY! 오늘도 함께라서 행복해요', time: '21 分鐘前', likes: 8250, comments: 610 },
      { author: 'ATINY_ph', text: '투어 브이로그 너무 재밌어요', time: '40 分鐘前', likes: 1190, comments: 84 }
    ]
  },
  {
    id: 'fromis9',
    name: 'fromis_9',
    type: 'K-POP',
    bio: 'fromis_9 fan community and official posts.',
    members: 2400000,
    online: 3300,
    artistProfile: {
      name: 'fromis_9 Official',
      bio: 'Friendly daily messages and fan content.',
      members: [
        { id: 'saerom', name: 'Saerom', persona: '溫柔細膩，經常分享近況', avatar: 'S', sourceType: 'char' },
        { id: 'jiheon', name: 'Jiheon', persona: '明亮可愛，發文有親和力', avatar: 'J', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'Saerom', color: '#ec4899' },
      { name: 'Jiheon', color: '#f472b6' },
      { name: 'flover', color: '#f9a8d4' }
    ],
    posts: [
      { author: 'fromis_9 Official', text: '오늘 하루도 수고했어요 💗', time: '24 分鐘前', likes: 2980, comments: 210 },
      { author: 'flover_th', text: '新照片超可愛', time: '44 分鐘前', likes: 540, comments: 33 }
    ]
  },
  {
    id: 'andteam',
    name: '&TEAM',
    type: 'J-POP',
    bio: '&TEAM official global community.',
    members: 2100000,
    online: 3000,
    artistProfile: {
      name: '&TEAM Official',
      bio: 'Daily check-ins and stage behind stories.',
      members: [
        { id: 'k', name: 'K', persona: '穩重可靠，語氣簡潔', avatar: 'K', sourceType: 'char' },
        { id: 'maki', name: 'Maki', persona: '活力親切，喜歡分享當天心情', avatar: 'M', sourceType: 'char' }
      ]
    },
    stories: [
      { name: 'K', color: '#6366f1' },
      { name: 'Maki', color: '#818cf8' },
      { name: 'LUNE', color: '#a5b4fc' }
    ],
    posts: [
      { author: '&TEAM Official', text: '오늘도 함께해줘서 고마워요, LUNE!', time: '34 分鐘前', likes: 2560, comments: 170 },
      { author: 'LUNE_jp', text: '今日の投稿ありがとう！', time: '49 分鐘前', likes: 470, comments: 28 }
    ]
  }
];

const aiPostStarters = ['今天練習結束了', '剛剛彩排回來', '想來打個招呼', '晚安前留個訊息'];
const aiPostClosers = ['你們今天也辛苦了', '等等見', '記得吃飯', '我會再來'];

let groups = JSON.parse(JSON.stringify(baseGroups));
let activeGroupId = groups[0]?.id || '';
let isArtistMode = false;

function formatCompact(num) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${Math.round(num / 100) / 10}K`;
  return `${num}`;
}

function getActiveGroup() {
  return groups.find((group) => group.id === activeGroupId) || null;
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function setSaveStatus(text) {
  if (settingsSaveStatusEl) {
    settingsSaveStatusEl.textContent = text;
  }
}

function buildSettingsSnapshot() {
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    viewerSettings,
    groups: groups.map((group) => ({
      id: group.id,
      name: group.name,
      bio: group.bio,
      artistProfile: group.artistProfile || { name: `${group.name} Official`, bio: '', members: [], aiSourceType: 'all' }
    }))
  };
}

function saveSettingsToStorage() {
  try {
    const payload = buildSettingsSnapshot();
    localStorage.setItem(WEVERSE_SETTINGS_KEY, JSON.stringify(payload));
    setSaveStatus(`已儲存 ${new Date(payload.savedAt).toLocaleString('zh-TW')}`);
  } catch (error) {
    setSaveStatus('儲存失敗，請重試');
  }
}

function scheduleSettingsSave() {
  setSaveStatus('有未儲存變更...');
  if (saveTimer) {
    clearTimeout(saveTimer);
  }
  saveTimer = setTimeout(() => {
    saveSettingsToStorage();
  }, 260);
}

function applySavedSettings(snapshot) {
  if (!snapshot || !Array.isArray(snapshot.groups)) return;

  if (snapshot.viewerSettings && typeof snapshot.viewerSettings === 'object') {
    viewerSettings = {
      selectedGroupId: snapshot.viewerSettings.selectedGroupId || '',
      aiSourceType: snapshot.viewerSettings.aiSourceType || 'all'
    };
  }

  snapshot.groups.forEach((savedGroup) => {
    const target = groups.find((group) => group.id === savedGroup.id);
    if (!target) {
      groups.push(savedGroup);
      return;
    }

    if (typeof savedGroup.name === 'string') {
      target.name = savedGroup.name;
    }
    if (typeof savedGroup.bio === 'string') {
      target.bio = savedGroup.bio;
    }
    if (savedGroup.artistProfile) {
      target.artistProfile = savedGroup.artistProfile;
    }
  });
}

function loadSettingsFromStorage() {
  try {
    const raw = localStorage.getItem(WEVERSE_SETTINGS_KEY);
    if (!raw) {
      setSaveStatus('目前使用預設設定');
      return;
    }

    const parsed = JSON.parse(raw);
    applySavedSettings(parsed);

    if (parsed.savedAt) {
      setSaveStatus(`已載入備份 ${new Date(parsed.savedAt).toLocaleString('zh-TW')}`);
    } else {
      setSaveStatus('已載入本機設定');
    }
  } catch (error) {
    setSaveStatus('載入備份失敗，改用預設設定');
  }
}

function exportSettingsBackup() {
  const snapshot = buildSettingsSnapshot();
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = snapshot.savedAt.slice(0, 19).replace(/[:T]/g, '-');
  link.href = url;
  link.download = `weverse-settings-backup-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  setSaveStatus(`已匯出備份 ${new Date(snapshot.savedAt).toLocaleString('zh-TW')}`);
}

function ensureArtistProfile(group) {
  if (!group.artistProfile) {
    group.artistProfile = {
      name: `${group.name} Official`,
      bio: '',
      members: []
    };
  }
  if (!Array.isArray(group.artistProfile.members)) {
    group.artistProfile.members = [];
  }
}

function getArtistMembersText(group) {
  ensureArtistProfile(group);
  if (!group.artistProfile.members.length) return '尚未設定成員';
  return group.artistProfile.members.map((member) => member.name).join(' / ');
}

function renderGroupList() {
  if (!groupListEl) return;
  groupListEl.innerHTML = groups.map((group) => `
    <button class="group-chip ${group.id === activeGroupId ? 'active' : ''}" data-group-id="${group.id}" type="button">
      ${group.name}
    </button>
  `).join('');
}

function renderStories(group) {
  if (!storyStripEl) return;
  const stories = group?.stories || [];
  storyStripEl.innerHTML = stories.map((story) => `
    <article class="story-item">
      <span class="avatar" style="background:${story.color}">${story.name.slice(0, 1).toUpperCase()}</span>
      <span class="name">${story.name}</span>
    </article>
  `).join('');
}

function renderFeed(group) {
  feedEl.innerHTML = group.posts.map((post) => `
    <article class="post">
      <div class="post-head">
        <span>${post.author}</span>
        <span>${post.time}</span>
      </div>
      <div class="post-text">${post.text}</div>
      <div class="post-actions">
        <span>讚 ${formatCompact(post.likes || 0)}</span>
        <span>留言 ${formatCompact(post.comments || 0)}</span>
      </div>
    </article>
  `).join('');
  feedEl.scrollTop = 0;
}

function renderArtistPreview(group) {
  ensureArtistProfile(group);
  artistDisplayNameEl.textContent = group.artistProfile.name || '尚未設定藝人團體';
  artistMemberListEl.textContent = getArtistMembersText(group);
}

function renderMemberEditorList(group) {
  ensureArtistProfile(group);
  if (!group.artistProfile.members.length) {
    memberEditorListEl.innerHTML = '<div class="empty-members">目前沒有成員，先新增至少一位成員。</div>';
    return;
  }

  memberEditorListEl.innerHTML = group.artistProfile.members.map((member) => `
    <article class="member-item" data-member-id="${member.id}">
      <span class="member-avatar ${member.avatarImage ? 'has-image' : ''}" ${member.avatarImage ? `style="background-image:url('${member.avatarImage}')"` : ''}>${(member.avatar || member.name || '?').slice(0, 2).toUpperCase()}</span>
      <div class="member-text">
        <strong>${member.name}<span class="member-source">${member.sourceType || 'char'}</span></strong>
        <span>${member.persona || '未設定個性'}</span>
      </div>
      <button class="remove-member-btn" type="button" data-remove-member-id="${member.id}">移除</button>
    </article>
  `).join('');
}

function renderActiveCommunity() {
  const group = getActiveGroup();
  if (!group) return;

  activeNameEl.textContent = group.name;
  activeBioEl.textContent = group.bio;
  activeTypeEl.textContent = group.type;

  memberCountEl.textContent = `${formatCompact(group.members || 0)} 成員`;
  onlineCountEl.textContent = `${formatCompact(group.online || 0)} 在線`;

  renderStories(group);
  renderFeed(group);
  renderArtistPreview(group);
}

function renderRoleUI() {
  if (isArtistMode) {
    appRootEl?.classList.add('artist-mode');
    rolePillEl.textContent = 'Artist Mode';
    postInput.placeholder = '以藝人身分向粉絲發文...';
    postBtn.textContent = '官方發布';
    roleToggleBtn?.setAttribute('aria-label', '切換成粉絲介面');
    userSettingsBtn?.classList.add('hidden');
    artistSettingsBtn?.classList.remove('hidden');
    artistPanelEl?.classList.remove('hidden');
    closeUserSettingsPage();
    return;
  }

  appRootEl?.classList.remove('artist-mode');
  rolePillEl.textContent = 'Fan Mode';
  postInput.placeholder = '在社群裡發布貼文...';
  postBtn.textContent = '發布';
  roleToggleBtn?.setAttribute('aria-label', '切換成藝人介面');
  userSettingsBtn?.classList.remove('hidden');
  artistSettingsBtn?.classList.add('hidden');
  artistPanelEl?.classList.add('hidden');
  closeArtistSettingsPage();
}

function setUserSettingsStatus(text) {
  if (userSettingsStatus) {
    userSettingsStatus.textContent = text;
  }
}

function setPublicPostsStatus(text) {
  if (publicPostsStatus) {
    publicPostsStatus.textContent = text;
  }
}

function ensureViewerTargetGroup() {
  const hasActive = groups.some((group) => group.id === viewerSettings.selectedGroupId);
  if (!hasActive) {
    viewerSettings.selectedGroupId = groups[0]?.id || '';
  }
  activeGroupId = viewerSettings.selectedGroupId;
}

function buildUserGroupSelect() {
  if (!userGroupSelect) return;

  const options = groups
    .filter((group) => group.id !== 'custom-viewer-group')
    .map((group) => `<option value="${group.id}">${group.name}</option>`)
    .join('');

  userGroupSelect.innerHTML = `${options}<option value="custom">自訂團體</option>`;

  if (viewerSettings.selectedGroupId === 'custom-viewer-group') {
    userGroupSelect.value = 'custom';
  } else {
    userGroupSelect.value = viewerSettings.selectedGroupId || groups[0]?.id || 'custom';
  }
}

function toggleCustomGroupFields() {
  const isCustom = userGroupSelect?.value === 'custom';
  userCustomGroupFields?.classList.toggle('hidden', !isCustom);
}

function hydrateUserSettingsPage() {
  buildUserGroupSelect();
  toggleCustomGroupFields();
  userAiSourceType.value = viewerSettings.aiSourceType || 'all';

  const customGroup = groups.find((group) => group.id === 'custom-viewer-group');
  userCustomGroupName.value = customGroup?.name || '';
  userCustomGroupType.value = customGroup?.type || 'K-POP';
  userCustomGroupBio.value = customGroup?.bio || '';
  setUserSettingsStatus('可調整觀看團體與 AI 成員來源');
}

function openUserSettingsPage() {
  if (isArtistMode) return;
  closeArtistSettingsPage();
  hydrateUserSettingsPage();
  appRootEl?.classList.add('show-user-settings');
  userSettingsPage?.classList.remove('hidden');
  userSettingsPage?.setAttribute('aria-hidden', 'false');
  mainViewEl?.setAttribute('aria-hidden', 'true');
}

function closeUserSettingsPage() {
  appRootEl?.classList.remove('show-user-settings');
  userSettingsPage?.classList.add('hidden');
  userSettingsPage?.setAttribute('aria-hidden', 'true');
  mainViewEl?.setAttribute('aria-hidden', 'false');
}

function upsertCustomViewerGroup() {
  const name = userCustomGroupName.value.trim();
  if (!name) return '';

  const existing = groups.find((group) => group.id === 'custom-viewer-group');
  const payload = {
    id: 'custom-viewer-group',
    name,
    type: userCustomGroupType.value || 'K-POP',
    bio: userCustomGroupBio.value.trim() || '自訂觀看團體',
    members: 0,
    online: 0,
    artistProfile: {
      name: `${name} Official`,
      bio: userCustomGroupBio.value.trim() || '',
      aiSourceType: viewerSettings.aiSourceType || 'all',
      members: []
    },
    stories: [],
    posts: [{ author: 'System', text: `已建立 ${name} 觀看頁面`, time: '剛剛', likes: 0, comments: 0 }]
  };

  if (existing) {
    Object.assign(existing, payload);
  } else {
    groups.unshift(payload);
  }
  return payload.id;
}

function applyUserSettings() {
  const selected = userGroupSelect?.value || groups[0]?.id || '';
  viewerSettings.aiSourceType = userAiSourceType?.value || 'all';

  if (selected === 'custom') {
    const customId = upsertCustomViewerGroup();
    if (!customId) {
      setUserSettingsStatus('請先輸入自訂團體名稱');
      return;
    }
    viewerSettings.selectedGroupId = customId;
  } else {
    viewerSettings.selectedGroupId = selected;
  }

  ensureViewerTargetGroup();
  renderGroupList();
  renderActiveCommunity();
  scheduleSettingsSave();
  setUserSettingsStatus('已套用觀看團體設定');
  closeUserSettingsPage();
}

function buildAIMembersBySource(sourceType) {
  const templates = {
    char: [
      { name: 'Ari', persona: '細膩且會分享排練心情' },
      { name: 'Nox', persona: '冷靜風格，語氣簡短有力' }
    ],
    user: [
      { name: 'FanHost', persona: '互動感強，常回覆粉絲留言' },
      { name: 'Mina', persona: '親切自然，喜歡用生活語氣' }
    ],
    npc: [
      { name: 'Manager Kim', persona: '公告導向，資訊整理清楚' },
      { name: 'Staff Lee', persona: '溫和提醒，常給活動預告' }
    ]
  };

  if (sourceType === 'all') {
    return [...templates.char, ...templates.user, ...templates.npc].map((member, idx) => ({
      ...member,
      sourceType: idx < 2 ? 'char' : idx < 4 ? 'user' : 'npc'
    }));
  }

  return (templates[sourceType] || []).map((member) => ({ ...member, sourceType }));
}

function importAIMembersToCurrentGroup() {
  const group = getActiveGroup();
  if (!group) return;
  ensureArtistProfile(group);

  const sourceType = userAiSourceType?.value || 'all';
  const imported = buildAIMembersBySource(sourceType);
  if (!imported.length) {
    setUserSettingsStatus('沒有可導入的 AI 成員資料');
    return;
  }

  imported.forEach((item, index) => {
    const exists = group.artistProfile.members.some((member) => member.name === item.name && (member.sourceType || 'char') === item.sourceType);
    if (exists) return;
    group.artistProfile.members.push({
      id: `ai-${Date.now()}-${index}`,
      name: item.name,
      sourceType: item.sourceType,
      persona: item.persona,
      avatar: item.name.slice(0, 2).toUpperCase(),
      avatarImage: ''
    });
  });

  viewerSettings.aiSourceType = sourceType;
  renderArtistPreview(group);
  scheduleSettingsSave();
  setUserSettingsStatus(`已導入 ${sourceType} 成員資料`);
}

function normalizeImportedPosts(rawItems, groupName) {
  return rawItems
    .map((item, index) => {
      if (typeof item === 'string') {
        return {
          author: `${groupName} Public`,
          text: item.trim(),
          time: '導入',
          likes: 0,
          comments: 0
        };
      }

      if (!item || typeof item !== 'object') return null;
      const text = String(item.text || item.content || item.body || '').trim();
      if (!text) return null;

      return {
        author: String(item.author || item.writer || `${groupName} Public`),
        text,
        time: String(item.time || item.createdAt || '導入'),
        likes: Number(item.likes || item.likeCount || 0),
        comments: Number(item.comments || item.commentCount || 0),
        _order: index
      };
    })
    .filter(Boolean);
}

function parseTextLinesToPosts(text, groupName) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({
      author: `${groupName} Public`,
      text: line,
      time: '導入',
      likes: 0,
      comments: 0
    }));
}

async function importPublicPosts() {
  const group = getActiveGroup();
  if (!group) return;

  const url = (publicPostSourceUrlInput?.value || '').trim();
  const format = publicPostSourceFormatInput?.value || 'json';

  if (!url) {
    setPublicPostsStatus('請先填入公開來源 URL');
    return;
  }

  if (!/^https?:\/\//i.test(url)) {
    setPublicPostsStatus('URL 格式錯誤，需以 http:// 或 https:// 開頭');
    return;
  }

  setPublicPostsStatus('導入中...');

  try {
    const response = await fetch(url);
    if (!response.ok) {
      setPublicPostsStatus(`導入失敗：HTTP ${response.status}`);
      return;
    }

    let importedPosts = [];

    if (format === 'json') {
      const data = await response.json();
      const items = Array.isArray(data) ? data : Array.isArray(data.posts) ? data.posts : [];
      importedPosts = normalizeImportedPosts(items, group.name);
    } else {
      const text = await response.text();
      importedPosts = parseTextLinesToPosts(text, group.name);
    }

    if (!importedPosts.length) {
      setPublicPostsStatus('沒有可導入的公開貼文');
      return;
    }

    group.posts = [...importedPosts, ...group.posts].slice(0, 120);
    renderFeed(group);
    scheduleSettingsSave();
    setPublicPostsStatus(`已導入 ${importedPosts.length} 則公開貼文`);
  } catch (error) {
    setPublicPostsStatus('導入失敗，請確認來源可公開存取且支援 CORS');
  }
}

function addPost() {
  const group = getActiveGroup();
  const text = postInput.value.trim();
  if (!group || !text) return;

  ensureArtistProfile(group);

  group.posts.unshift({
    author: isArtistMode ? (group.artistProfile.name || `${group.name} Official`) : '你',
    text,
    time: '剛剛',
    likes: 0,
    comments: 0
  });

  postInput.value = '';
  renderFeed(group);
}

function simulateMemberPost() {
  const group = getActiveGroup();
  if (!group || !isArtistMode) return;

  ensureArtistProfile(group);
  if (!group.artistProfile.members.length) return;

  const selectedSource = aiSourceTypeInput?.value || 'all';
  const candidateMembers = selectedSource === 'all'
    ? group.artistProfile.members
    : group.artistProfile.members.filter((member) => (member.sourceType || 'char') === selectedSource);

  if (!candidateMembers.length) return;

  const member = randomFrom(candidateMembers);
  const moodText = member.persona ? `（${member.persona.split('，')[0]}）` : '';
  const text = `${randomFrom(aiPostStarters)} ${moodText}，${randomFrom(aiPostClosers)}。`;

  group.posts.unshift({
    author: `${member.name} · ${group.artistProfile.name}`,
    text,
    time: '剛剛',
    likes: Math.floor(Math.random() * 80),
    comments: Math.floor(Math.random() * 20)
  });

  renderFeed(group);
}

function resetCommunities() {
  groups = JSON.parse(JSON.stringify(baseGroups));
  activeGroupId = groups[0]?.id || '';
  saveSettingsToStorage();
  renderGroupList();
  renderActiveCommunity();
  if (!artistSettingsPage?.classList.contains('hidden')) {
    const active = getActiveGroup();
    if (active) {
      hydrateSettingsPage(active);
    }
  }
}

function syncSettingsDraftToGroup() {
  const group = getActiveGroup();
  if (!group) return;
  ensureArtistProfile(group);

  const customName = artistGroupNameInput.value.trim();
  const customBio = artistGroupBioInput.value.trim();

  group.artistProfile.name = customName || `${group.name} Official`;
  group.artistProfile.bio = customBio;
  group.artistProfile.aiSourceType = aiSourceTypeInput?.value || 'all';

  if (typeof customBio === 'string') {
    group.bio = customBio || group.bio;
  }

  renderGroupList();
  renderArtistPreview(group);
}

function toggleRoleMode() {
  isArtistMode = !isArtistMode;
  renderRoleUI();
  ensureViewerTargetGroup();
  renderActiveCommunity();
}

function hydrateSettingsPage(group) {
  ensureArtistProfile(group);
  artistGroupNameInput.value = group.artistProfile.name || '';
  artistGroupBioInput.value = group.artistProfile.bio || '';
  aiSourceTypeInput.value = group.artistProfile.aiSourceType || 'all';
  newMemberSourceTypeInput.value = 'char';
  resetAvatarUploadPreview();
  renderMemberEditorList(group);
}

function openArtistSettingsPage() {
  if (!isArtistMode) return;
  const group = getActiveGroup();
  if (!group) return;

  closeUserSettingsPage();
  hydrateSettingsPage(group);
  appRootEl?.classList.add('show-settings');
  artistSettingsPage?.classList.remove('hidden');
  artistSettingsPage?.setAttribute('aria-hidden', 'false');
  mainViewEl?.setAttribute('aria-hidden', 'true');
}

function closeArtistSettingsPage() {
  appRootEl?.classList.remove('show-settings');
  artistSettingsPage?.classList.add('hidden');
  artistSettingsPage?.setAttribute('aria-hidden', 'true');
  mainViewEl?.setAttribute('aria-hidden', 'false');
}

function resetAvatarUploadPreview() {
  pendingAvatarImageData = '';
  if (newMemberAvatarFileInput) {
    newMemberAvatarFileInput.value = '';
  }
  if (avatarUploadPreviewEl) {
    avatarUploadPreviewEl.classList.remove('has-image');
    avatarUploadPreviewEl.style.backgroundImage = '';
    avatarUploadPreviewEl.textContent = '未上傳頭貼';
  }
}

function handleAvatarFileChange() {
  const file = newMemberAvatarFileInput?.files?.[0];
  if (!file) {
    resetAvatarUploadPreview();
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    pendingAvatarImageData = typeof reader.result === 'string' ? reader.result : '';
    if (!pendingAvatarImageData) return;
    avatarUploadPreviewEl.classList.add('has-image');
    avatarUploadPreviewEl.style.backgroundImage = `url('${pendingAvatarImageData}')`;
    avatarUploadPreviewEl.textContent = '已上傳';
  };
  reader.readAsDataURL(file);
}

function addMemberToActiveGroup() {
  const group = getActiveGroup();
  if (!group) return;
  ensureArtistProfile(group);

  const name = newMemberNameInput.value.trim();
  const sourceType = newMemberSourceTypeInput.value;
  const persona = newMemberPersonaInput.value.trim();
  const avatar = newMemberAvatarInput.value.trim();
  if (!name) return;

  group.artistProfile.members.push({
    id: `member-${Date.now()}`,
    name,
    sourceType: sourceType || 'char',
    persona,
    avatar: (avatar || name).slice(0, 2),
    avatarImage: pendingAvatarImageData || ''
  });

  newMemberNameInput.value = '';
  newMemberPersonaInput.value = '';
  newMemberAvatarInput.value = '';
  newMemberSourceTypeInput.value = 'char';
  resetAvatarUploadPreview();

  renderMemberEditorList(group);
  renderArtistPreview(group);
  scheduleSettingsSave();
}

function removeMemberFromActiveGroup(memberId) {
  const group = getActiveGroup();
  if (!group || !memberId) return;
  ensureArtistProfile(group);
  group.artistProfile.members = group.artistProfile.members.filter((member) => member.id !== memberId);
  renderMemberEditorList(group);
  renderArtistPreview(group);
  scheduleSettingsSave();
}

function saveArtistSettings() {
  syncSettingsDraftToGroup();
  saveSettingsToStorage();
  renderActiveCommunity();
  closeArtistSettingsPage();
}

loadSettingsFromStorage();

function bindEvents() {
  groupListEl?.addEventListener('click', (event) => {
    const button = event.target.closest('.group-chip');
    if (!button) return;
    activeGroupId = button.dataset.groupId || activeGroupId;
    renderGroupList();
    renderActiveCommunity();
    const active = getActiveGroup();
    if (active && !artistSettingsPage?.classList.contains('hidden')) {
      hydrateSettingsPage(active);
    }
  });

  postBtn?.addEventListener('click', addPost);
  postInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addPost();
    }
  });

  simulateMemberPostBtn?.addEventListener('click', simulateMemberPost);

  roleToggleBtn?.addEventListener('click', toggleRoleMode);
  userSettingsBtn?.addEventListener('click', openUserSettingsPage);
  artistSettingsBtn?.addEventListener('click', openArtistSettingsPage);
  resetBtn?.addEventListener('click', resetCommunities);

  userSettingsBack?.addEventListener('click', closeUserSettingsPage);
  userSettingsApply?.addEventListener('click', applyUserSettings);
  userGroupSelect?.addEventListener('change', toggleCustomGroupFields);
  importAiMembersBtn?.addEventListener('click', importAIMembersToCurrentGroup);
  importPublicPostsBtn?.addEventListener('click', importPublicPosts);

  artistSettingsBack?.addEventListener('click', closeArtistSettingsPage);
  artistSettingsSave?.addEventListener('click', saveArtistSettings);
  exportSettingsBtn?.addEventListener('click', exportSettingsBackup);
  addMemberBtn?.addEventListener('click', addMemberToActiveGroup);
  newMemberAvatarFileInput?.addEventListener('change', handleAvatarFileChange);

  artistGroupNameInput?.addEventListener('input', () => {
    syncSettingsDraftToGroup();
    scheduleSettingsSave();
  });
  artistGroupBioInput?.addEventListener('input', () => {
    syncSettingsDraftToGroup();
    scheduleSettingsSave();
  });
  aiSourceTypeInput?.addEventListener('change', () => {
    syncSettingsDraftToGroup();
    scheduleSettingsSave();
  });

  memberEditorListEl?.addEventListener('click', (event) => {
    const button = event.target.closest('.remove-member-btn');
    if (!button) return;
    removeMemberFromActiveGroup(button.dataset.removeMemberId);
  });
}

ensureViewerTargetGroup();
renderGroupList();
renderActiveCommunity();
renderRoleUI();
bindEvents();

function loadCharactersFromSettings() {
  if (typeof SxSettings === 'undefined') return;
  const chars = SxSettings.getCharacters();
  const users = SxSettings.getUsers();
  const npcs = SxSettings.getNpcs();
  const apis = SxSettings.getApiConfigs();
  
  if (chars.length > 0) {
    console.log('[weverse] Loaded characters from settings:', chars.length);
  }
  if (users.length > 0) {
    console.log('[weverse] Loaded users from settings:', users.length);
  }
  if (npcs.length > 0) {
    console.log('[weverse] Loaded NPCs from settings:', npcs.length);
  }
  if (apis.length > 0) {
    console.log('[weverse] Loaded API configs from settings:', apis.length);
  }
  
  return { chars, users, npcs, apis };
}

function getCharPersonaForWeverse(charName) {
  if (typeof SxSettings === 'undefined') return null;
  const char = SxSettings.getCharByName(charName);
  if (char) {
    return {
      name: char.name,
      persona: char.personality || char.persona || '',
      avatar: char.avatar || '',
      background: char.background || ''
    };
  }
  return null;
}

window.getSxSettingsForWeverse = function() {
  if (typeof SxSettings === 'undefined') return null;
  return SxSettings.getSettingsSnapshot();
};

function getWeverseWorldbookData() {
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

function getWeverseWorldbookContext() {
  const data = getWeverseWorldbookData();
  const entries = [];
  for (const [cat, list] of Object.entries(data)) {
    if (list && list.length > 0) {
      list.slice(0, 5).forEach(e => {
        if (e.title && e.content) {
          entries.push(`【${e.title}】${e.content.slice(0, 200)}`);
        }
      });
    }
  }
  return entries.length > 0 ? entries.join('\n') : '無世界書設定';
}

function getWeverseCharacterData(name) {
  if (!name) return null;
  const raw = localStorage.getItem('sx_characters');
  if (!raw) return null;
  try {
    const list = JSON.parse(raw);
    return list.find(c => c.name === name) || null;
  } catch {
    return null;
  }
}

function getWeverseActiveCharacter() {
  const activeName = localStorage.getItem('sx_char_name');
  return getWeverseCharacterData(activeName);
}

function getWeverseUserData() {
  return {
    name: localStorage.getItem('sx_user_name') || 'User',
    personality: localStorage.getItem('sx_user_personality') || '',
    background: localStorage.getItem('sx_user_background') || ''
  };
}

function getWeverseChatHistory(limit = 15) {
  const raw = localStorage.getItem('sx_chat_history');
  if (!raw) return [];
  try {
    const history = JSON.parse(raw);
    return history.slice(-limit);
  } catch {
    return [];
  }
}

function getWeverseChatHistoryContext() {
  const history = getWeverseChatHistory(15);
  if (history.length === 0) return '無聊天記錄';
  const user = getWeverseUserData();
  return history.map(msg => {
    const role = msg.role === 'user' ? user.name : '角色';
    return `${role}: ${msg.content.slice(0, 100)}`;
  }).join('\n');
}

function getWeverseApiConfig() {
  const raw = localStorage.getItem('api_configs');
  if (!raw) return null;
  try {
    const configs = JSON.parse(raw);
    const activeIndex = Number(localStorage.getItem('sx_active_api') || 0);
    return configs[activeIndex] || configs[0] || null;
  } catch {
    return null;
  }
}

async function callWeverseAIAPI(messages, temperature = 0.85) {
  const config = getWeverseApiConfig();
  if (!config || !config.url) {
    throw new Error('尚未設定 API');
  }

  const endpoint = config.url.endsWith('/chat/completions')
    ? config.url
    : `${config.url.replace(/\/$/, '')}/chat/completions`;

  const headers = { 'Content-Type': 'application/json' };
  if (config.key) {
    headers.Authorization = `Bearer ${config.key}`;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: config.model || 'gpt-3.5-turbo',
      messages,
      temperature
    })
  });

  if (!response.ok) {
    throw new Error(`API 錯誤 (${response.status})`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

function buildWeverseContext() {
  const user = getWeverseUserData();
  const char = getWeverseActiveCharacter();
  const worldbook = getWeverseWorldbookContext();
  const chatHistory = getWeverseChatHistoryContext();

  let context = `# 使用者設定\n名稱: ${user.name}\n`;
  if (user.personality) context += `性格: ${user.personality}\n`;
  if (user.background) context += `背景: ${user.background}\n`;

  if (char) {
    context += `\n# 角色設定\n名稱: ${char.name}\n`;
    if (char.personality) context += `性格: ${char.personality}\n`;
    if (char.background) context += `背景: ${char.background}\n`;
  }

  context += `\n# 世界書\n${worldbook}\n`;

  if (chatHistory !== '無聊天記錄') {
    context += `\n# 近期對話\n${chatHistory}\n`;
  }

  return context;
}

let isGeneratingWeversePosts = false;

async function generateWeverseAIPosts() {
  if (isGeneratingWeversePosts) {
    alert('正在生成中，請稍候...');
    return;
  }

  isGeneratingWeversePosts = true;

  try {
    const group = getActiveGroup();
    if (!group) {
      alert('請先選擇一個社群');
      return;
    }

    const context = buildWeverseContext();
    const lang = localStorage.getItem('sxiphone_lang') || 'zh-TW';

    const systemPrompt = `你是一位 K-POP 社群內容創作者，擅長根據角色設定和使用者背景創作符合人物性格的社群貼文。
請使用 ${lang} 撰撰寫。
輸出格式為 JSON: {"posts": [{"author": "作者名稱", "text": "貼文內容", "likes": 隨機讚數, "comments": 隨機留言數}]}`;

    const prompt = `${context}

社群: ${group.name}
請生成 3 則 Weverse 社群貼文，要求：
1. 符合角色性格和使用者設定
2. 自然融入世界書設定
3. 可以是藝人發文或粉絲留言風格
4. 語氣親切、有互動感

輸出 JSON 格式。`;

    const result = await callWeverseAIAPI([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ]);

    let parsed = null;
    try {
      parsed = JSON.parse(result);
    } catch {
      const match = result.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
    }

    const posts = Array.isArray(parsed?.posts) ? parsed.posts : [];

    posts.forEach(post => {
      if (post.text) {
        group.posts.unshift({
          author: post.author || 'AI 內容',
          text: post.text,
          time: '剛剛',
          likes: post.likes || Math.floor(Math.random() * 100),
          comments: post.comments || Math.floor(Math.random() * 30)
        });
      }
    });

    if (posts.length > 0) {
      renderFeed(group);
      scheduleSettingsSave();
    } else {
      alert('生成失敗，請稍後重試');
    }
  } catch (err) {
    alert(`生成失敗: ${err.message}`);
  } finally {
    isGeneratingWeversePosts = false;
  }
}

document.addEventListener('click', (event) => {
  if (event.target.closest('#ai-generate-weverse-btn')) {
    generateWeverseAIPosts();
  }
});

loadCharactersFromSettings();
console.log('Loaded app: weverse');
