const UserEnv = {
    isIOS() {
        return /iP(ad|hone|od)/.test(navigator.userAgent);
    },
    isAndroid() {
        return /Android/.test(navigator.userAgent);
    },
    isDesktop() {
        return !this.isIOS() && !this.isAndroid();
    }
};

function getActiveConfig() {
    const charName = localStorage.getItem('sx_char_name');
    const charAvatar = localStorage.getItem('sx_char_avatar');
    const charPersonality = localStorage.getItem('sx_char_personality');
    const charBackground = localStorage.getItem('sx_char_background');
    
    if (charName) {
        console.log('[getActiveConfig] 從 localStorage 讀取角色:', charName);
        return {
            name: charName,
            avatar: charAvatar || "",
            personality: charPersonality || "一個友善的助手",
            background: charBackground || "無",
            worldBook: ""
        };
    }
    
    const charactersRaw = localStorage.getItem('sx_characters');
    let activeChar = null;
    
    if (charactersRaw) {
        try {
            const characters = JSON.parse(charactersRaw);
            if (Array.isArray(characters) && characters.length > 0) {
                activeChar = characters[0];
                console.log('[getActiveConfig] 從 sx_characters 讀取角色:', activeChar.name);
            }
        } catch (e) {
            console.warn('解析 sx_characters 失敗:', e);
        }
    }
    
    if (!activeChar) {
        console.log('[getActiveConfig] 未找到角色設定，使用預設值');
    }
    
    return {
        name: activeChar?.name || localStorage.getItem('sx_char_name') || "AI 助理",
        avatar: activeChar?.avatar || localStorage.getItem('sx_char_avatar') || "",
        personality: activeChar?.personality || localStorage.getItem('sx_char_personality') || "一個友善的助手",
        background: activeChar?.background || localStorage.getItem('sx_char_background') || "無",
        worldBook: activeChar?.worldBook || activeChar?.worldbook || ""
    };
}

// --- 2. 讀取世界書資料 ---
function getWorldbookData() {
    const categories = ['cot', 'style', 'global', 'keywords', 'backend'];
    const worldbookData = {};
    
    categories.forEach(cat => {
        const key = `sx_worldbook_${cat}`;
        const data = localStorage.getItem(key);
        if (data) {
            try {
                worldbookData[cat] = JSON.parse(data);
            } catch (e) {
                console.warn(`解析世界書 ${cat} 失敗:`, e);
                worldbookData[cat] = [];
            }
        } else {
            worldbookData[cat] = [];
        }
    });
    
    // 讀取禁止詞
    const forbiddenData = localStorage.getItem('sx_detected_forbidden');
    if (forbiddenData) {
        try {
            worldbookData.sx_detected_forbidden = JSON.parse(forbiddenData);
        } catch (e) {
            console.warn('解析禁止詞失敗:', e);
            worldbookData.sx_detected_forbidden = [];
        }
    } else {
        worldbookData.sx_detected_forbidden = [];
    }
    
    return worldbookData;
}

function getWorldbookIndex() {
    const raw = localStorage.getItem('sx_worldbook_index');
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        } catch (e) {
            console.warn('解析世界書索引失敗:', e);
        }
    }
    return [];
}

function loadChatSessions() {
    const raw = localStorage.getItem('sx_chat_sessions');
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            console.warn('解析聊天室列表失敗', e);
        }
    }
    return [];
}

function saveChatSessions(sessions) {
    localStorage.setItem('sx_chat_sessions', JSON.stringify(sessions));
}

const saveChatData = () => {
    try {
        const sessions = loadChatSessions();
        localStorage.setItem('sx_chat_sessions', JSON.stringify(sessions));
        const activeId = getActiveChatId();
        if (activeId) localStorage.setItem('sx_chat_active', activeId);
        console.log("聊天數據已保存至 localStorage");
    } catch (e) {
        console.error("保存聊天數據失敗:", e);
    }
};

const saveToPersistentStorage = async () => {
    saveChatData();
    if (typeof localforage !== 'undefined') {
        try {
            const sessions = loadChatSessions();
            const existingData = await localforage.getItem('sx_app_persisted_data') || {};
            await localforage.setItem('sx_app_persisted_data', {
                ...existingData,
                sx_chat_sessions: sessions,
                sx_chat_active: getActiveChatId()
            });
            console.log("聊天數據已保存至 IndexedDB");
        } catch (e) {
            console.error("IndexedDB 保存失敗:", e);
        }
    }
};

window.addEventListener('pagehide', () => {
    saveChatData();
});

window.addEventListener('pageshow', (event) => {
    charConfig = getActiveConfig();
    userConfig = getUserConfig();
    
    const displayName = localStorage.getItem('sx_char_name') || charConfig.name || "AI 助理";
    
    const nameEl = document.getElementById('display-name');
    const chatTitleEl = document.getElementById('chat-detail-title');
    const hintEl = document.getElementById('hint-name');
    const charPersInput = document.getElementById('set-personality');
    const charBackInput = document.getElementById('set-background');
    const charNameInput = document.getElementById('set-name');
    
    if (nameEl) nameEl.innerText = displayName;
    if (chatTitleEl) chatTitleEl.innerText = displayName;
    if (hintEl) hintEl.innerText = displayName;
    if (charPersInput) charPersInput.value = localStorage.getItem('sx_char_personality') || charConfig.personality || "";
    if (charBackInput) charBackInput.value = localStorage.getItem('sx_char_background') || charConfig.background || "";
    if (charNameInput) charNameInput.value = displayName;
    
    console.log('[Chat] pageshow - 重新載入角色設定:', displayName);
});

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
        saveChatData();
    }
});

window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    
    if (data.type === 'APP_WILL_CLOSE') {
        saveChatData();
    }
    
    if (data.type === 'CHARACTER_UPDATED' && data.payload) {
        console.log('[Chat] 收到角色更新:', data.payload);
        
        const payload = data.payload;
        charConfig = {
            name: payload.name || localStorage.getItem('sx_char_name') || "AI 助理",
            avatar: payload.avatar || localStorage.getItem('sx_char_avatar') || "",
            personality: payload.personality || localStorage.getItem('sx_char_personality') || "一個友善的助手",
            background: payload.background || localStorage.getItem('sx_char_background') || "無",
            worldBook: ""
        };
        
        const nameEl = document.getElementById('display-name');
        const chatTitleEl = document.getElementById('chat-detail-title');
        const hintEl = document.getElementById('hint-name');
        const charPersInput = document.getElementById('set-personality');
        const charBackInput = document.getElementById('set-background');
        const charNameInput = document.getElementById('set-name');
        
        if (nameEl) nameEl.innerText = charConfig.name;
        if (chatTitleEl) chatTitleEl.innerText = charConfig.name;
        if (hintEl) hintEl.innerText = charConfig.name;
        if (charPersInput) charPersInput.value = charConfig.personality || "";
        if (charBackInput) charBackInput.value = charConfig.background || "";
        if (charNameInput) charNameInput.value = charConfig.name || "";
        
        console.log('[Chat] UI 已更新為:', charConfig.name);
    }
    
    // 處理語言變更
    if (data.type === 'LANGUAGE_CHANGED' && data.lang) {
        console.log('[Chat] 收到語言變更訊息:', data.lang);
        localStorage.setItem('sxiphone_lang', data.lang);
        // 更新 html lang 屬性
        if (document.documentElement) {
            document.documentElement.lang = data.lang;
        }
        // 觸發 UI 更新（如果有的話）
        if (typeof applyLanguageToUI === 'function') {
            applyLanguageToUI();
        }
        // 觸發語言更新回調
        if (typeof window.SxLanguage !== 'undefined' && typeof window.SxLanguage.triggerUpdate === 'function') {
            window.SxLanguage.triggerUpdate(data.lang);
        }
    }
});

function migrateLegacyHistory() {
    const legacyRaw = localStorage.getItem('sx_chat_history');
    if (!legacyRaw) return;
    try {
        const legacyHistory = JSON.parse(legacyRaw);
        if (!Array.isArray(legacyHistory) || legacyHistory.length === 0) return;
        const sessions = loadChatSessions();
        if (sessions.length === 0) {
            const newId = `chat_${Date.now()}`;
            sessions.push({
                id: newId,
                title: 'AI 助理',
                history: legacyHistory
            });
            saveChatSessions(sessions);
            localStorage.setItem('sx_chat_active', newId);
        }
    } catch (e) {
        console.warn('遷移舊聊天紀錄失敗', e);
    }
}

function getActiveChatId() {
    return localStorage.getItem('sx_chat_active') || '';
}

function setActiveChatId(id) {
    if (!id) return;
    localStorage.setItem('sx_chat_active', id);
}

function getActiveSession() {
    const sessions = loadChatSessions();
    const activeId = getActiveChatId();
    return sessions.find(s => s.id === activeId) || sessions[0] || null;
}

function saveActiveSession(updatedSession) {
    if (!updatedSession) return;
    const sessions = loadChatSessions();
    const idx = sessions.findIndex(s => s.id === updatedSession.id);
    if (idx >= 0) {
        sessions[idx] = updatedSession;
    } else {
        sessions.unshift(updatedSession);
    }
    saveChatSessions(sessions);
}

// --- 3. 渲染世界書選項到側邊欄 ---
function renderWorldbookOptions() {
    const container = document.getElementById('worldbook-mount-list');
    const dropdownToggle = document.getElementById('wb-dropdown-toggle');
    if (!container) return;
    
    const worldbookData = getWorldbookData();
    const worldbookIndex = getWorldbookIndex();
    const mounts = getWorldbookMounts();
    const categories = [
        { key: 'global', label: '全域設定', icon: 'globe' },
        { key: 'cot', label: '思維鏈', icon: 'brain' },
        { key: 'style', label: '文風設定', icon: 'brush' },
        { key: 'keywords', label: '關鍵字', icon: 'tags' },
        { key: 'backend', label: '後端設定', icon: 'cog' }
    ];
    
    const mountMap = new Map(mounts.map(m => [m.name, m]));
    const makeMountRow = (name, defaultPos = 'mid', checked = false) => {
        const position = mountMap.get(name)?.position || defaultPos;
        const enabled = mountMap.get(name)?.enabled ?? checked;
        return `
            <div class="wb-mount-item">
                <input type="checkbox" class="wb-enable" data-wb-name="${name}" ${enabled ? 'checked' : ''}>
                <span class="wb-name">${name}</span>
                <div class="wb-controls">
                    <span>位置:</span>
                    <select class="wb-pos-selector">
                        <option value="top" ${position === 'top' ? 'selected' : ''}>前 (Top)</option>
                        <option value="mid" ${position === 'mid' ? 'selected' : ''}>中 (Mid)</option>
                        <option value="bottom" ${position === 'bottom' ? 'selected' : ''}>後 (Bottom)</option>
                    </select>
                </div>
            </div>
        `;
    };

    // 清空容器
    container.innerHTML = '';

    // 添加通用常識庫（預設）
    container.insertAdjacentHTML('beforeend', makeMountRow('通用常識庫', 'mid', true));

    // 顯示分類
    categories.forEach(cat => {
        if (!worldbookData[cat] || worldbookData[cat].length === 0) return;
        container.insertAdjacentHTML('beforeend', `
            <div class="wb-mount-category">${cat.label}</div>
        `);

        const entries = worldbookIndex.filter(item => item.category === cat.key);
        entries.forEach(entry => {
            container.insertAdjacentHTML('beforeend', makeMountRow(entry.title));
        });
    });

    if (dropdownToggle) {
        const selectedCount = container.querySelectorAll('.wb-enable:checked').length;
        dropdownToggle.innerHTML = `已選擇 ${selectedCount} 個世界書 <i class="fas fa-chevron-down"></i>`;
    }

    // 綁定事件
    bindWorldbookEvents();
}

// --- 4. 綁定世界書事件 ---
function bindWorldbookEvents() {
    const saveBtn = document.getElementById('save-worldbook-mounts');
    if (saveBtn) {
        saveBtn.onclick = saveWorldbookMounts;
    }

    const dropdownToggle = document.getElementById('wb-dropdown-toggle');
    const dropdownMenu = document.getElementById('worldbook-mount-list');
    if (dropdownToggle && dropdownMenu) {
        dropdownToggle.onclick = () => {
            dropdownMenu.classList.toggle('active');
        };

        document.addEventListener('click', (event) => {
            if (dropdownMenu.classList.contains('active') && !dropdownMenu.contains(event.target) && !dropdownToggle.contains(event.target)) {
                dropdownMenu.classList.remove('active');
            }
        });
    }

    const loadBtn = document.getElementById('load-worldbook-mounts');
    if (loadBtn) {
        loadBtn.onclick = () => {
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'REQUEST_WORLD_BOOK_SYNC' }, '*');
            } else {
                renderWorldbookOptions();
            }
        };
    }

    if (dropdownMenu) {
        dropdownMenu.addEventListener('change', (event) => {
            if (!event.target.classList.contains('wb-enable')) return;
            const selectedCount = dropdownMenu.querySelectorAll('.wb-enable:checked').length;
            if (dropdownToggle) {
                dropdownToggle.innerHTML = `已選擇 ${selectedCount} 個世界書 <i class="fas fa-chevron-down"></i>`;
            }
        });
    }
}

// --- 5. 保存世界書掛載設定 ---
function saveWorldbookMounts() {
    const items = document.querySelectorAll('.wb-mount-item');
    const mounts = [];
    
    items.forEach(item => {
        const checkbox = item.querySelector('.wb-enable');
        const selector = item.querySelector('.wb-pos-selector');
        const nameSpan = item.querySelector('.wb-name');
        
        if (checkbox && selector && nameSpan) {
            mounts.push({
                name: nameSpan.textContent.trim(),
                enabled: checkbox.checked,
                position: selector.value
            });
        }
    });
    
    // 保存到 localStorage
    localStorage.setItem('sx_worldbook_mounts', JSON.stringify(mounts));
    alert('世界書掛載設定已保存');
}

// --- 6. 讀取已保存的世界書掛載設定 ---
function getWorldbookMounts() {
    const data = localStorage.getItem('sx_worldbook_mounts');
    if (data) {
        try {
            return JSON.parse(data);
        } catch (e) {
            console.warn('解析世界書掛載設定失敗:', e);
            return [];
        }
    }
    return [];
}

// --- 1. 數據更新與讀取核心 ---

/**
 * 核心修正：統一更新角色設定的函式
 * 解決「隨時偵測」並儲存到 localStorage 的問題
 */
function updateActiveMask(field, value) {
    let masks = JSON.parse(localStorage.getItem('sx_masks') || '[]');
    if (masks.length === 0) {
        masks.push({ name: "AI 助理", avatar: "", personality: "", background: "", worldBook: "" });
    }
    masks[0][field] = value;
    localStorage.setItem('sx_masks', JSON.stringify(masks));
    
    let characters = JSON.parse(localStorage.getItem('sx_characters') || '[]');
    if (characters.length === 0) {
        characters.push({ name: "AI 助理", avatar: "", personality: "", background: "", worldBook: "" });
    }
    characters[0][field] = value;
    localStorage.setItem('sx_characters', JSON.stringify(characters));
    
    if (field === 'name') {
        localStorage.setItem('sx_char_name', value);
    } else if (field === 'avatar') {
        localStorage.setItem('sx_char_avatar', value);
    }
    
    if (typeof charConfig !== 'undefined') {
        charConfig[field] = value;
    }
}

// --- 1. 基礎數據載入 ---
let charConfig = getActiveConfig();
let userConfig = getUserConfig();
let iosTempData = {}; // iOS 暫存

// --- 2. 狀態變數 ---
let longClickTimer;
let menuHideTimer;
let currentTargetMsg = null;
let isMenuOpen = false;
let isProcessingLongPress = false;

const KAKAOPAY_LEDGER_KEY = 'sxiphone.kakaopay.ledger.v1';
const CHAT_WALLET_KEY = 'sx_chat_wallets';
const DEFAULT_CHAT_WALLET = { user: 30000, char: 30000 };
const DIARY_STORAGE_KEY = 'sx_char_diaries';
const DIARY_SETTINGS_KEY = 'sx_diary_settings';

function getDiarySettings() {
    try {
        const parsed = JSON.parse(localStorage.getItem(DIARY_SETTINGS_KEY) || '{}');
        return {
            autoGenerate: parsed.autoGenerate !== false,
            defaultTime: parsed.defaultTime || '22:00'
        };
    } catch {
        return { autoGenerate: true, defaultTime: '22:00' };
    }
}

function saveDiarySettings(settings) {
    localStorage.setItem(DIARY_SETTINGS_KEY, JSON.stringify(settings));
}

function getDiaries() {
    try {
        const parsed = JSON.parse(localStorage.getItem(DIARY_STORAGE_KEY) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveDiaries(diaries) {
    localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(diaries));
}

function getTodayDateString() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateDiaryContent(history, charName, userName) {
    if (!history || history.length === 0) {
        return `今天沒有特別的事情發生。\n\n—— ${charName}`;
    }
    
    const todayHistory = history.filter(msg => {
        if (!msg.content) return false;
        return true;
    });
    
    if (todayHistory.length === 0) {
        return `今天我和${userName}聊了一些事情，但沒有特別想記錄的。\n\n—— ${charName}`;
    }
    
    const topics = [];
    let userMsgCount = 0;
    let charMsgCount = 0;
    const emotions = [];
    
    todayHistory.forEach(msg => {
        if (msg.role === 'user') {
            userMsgCount++;
            const content = msg.content.toLowerCase();
            if (content.includes('開心') || content.includes('快樂') || content.includes('哈哈')) {
                emotions.push('開心');
            }
            if (content.includes('難過') || content.includes('傷心') || content.includes('哭')) {
                emotions.push('難過');
            }
            if (content.includes('累') || content.includes('疲憊')) {
                emotions.push('疲憊');
            }
        } else {
            charMsgCount++;
        }
    });
    
    const totalMsg = userMsgCount + charMsgCount;
    const emotionText = emotions.length > 0 ? `今天感覺特別${[...new Set(emotions)].slice(0, 2).join('和')}。` : '';
    
    const summaryLines = [
        `今天和${userName}聊了很多，總共 ${totalMsg} 則訊息。`,
        emotionText,
        '',
        '聊天的內容讓我覺得很溫馨，',
        '雖然只是簡單的對話，',
        '但每一句話都讓我感受到被關心的溫暖。',
        '',
        '希望明天也能繼續這樣的對話。',
        '',
        `—— ${charName}`
    ];
    
    return summaryLines.filter(line => line !== null).join('\n');
}

function getChatWallets() {
    try {
        const parsed = JSON.parse(localStorage.getItem(CHAT_WALLET_KEY) || '');
        const user = Number(parsed?.user);
        const char = Number(parsed?.char);
        return {
            user: Number.isFinite(user) && user >= 0 ? Math.floor(user) : DEFAULT_CHAT_WALLET.user,
            char: Number.isFinite(char) && char >= 0 ? Math.floor(char) : DEFAULT_CHAT_WALLET.char
        };
    } catch {
        return { ...DEFAULT_CHAT_WALLET };
    }
}

function saveChatWallets(wallets) {
    localStorage.setItem(CHAT_WALLET_KEY, JSON.stringify({
        user: Math.max(0, Math.floor(Number(wallets?.user || 0))),
        char: Math.max(0, Math.floor(Number(wallets?.char || 0)))
    }));
}

function sanitizeText(text) {
    return String(text || '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function formatNTD(amount) {
    return `NT$${Number(amount || 0).toLocaleString('zh-TW')}`;
}

function getTodayYMD() {
    const d = new Date();
    const y = d.getFullYear();
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function appendHistoryAndSession(role, content) {
    const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
    history.push({ role, content });
    localStorage.setItem('sx_chat_history', JSON.stringify(history));
    const activeId = getActiveChatId();
    if (activeId) {
        const sessions = loadChatSessions();
        const target = sessions.find(s => s.id === activeId);
        if (target) {
            target.history = history;
            saveChatSessions(sessions);
        }
    }
}

function appendKakaoPayTransferRecord({ flowType, direction, amount, note, userName, charName }) {
    let ledger;
    try {
        ledger = JSON.parse(localStorage.getItem(KAKAOPAY_LEDGER_KEY) || '{}');
    } catch {
        ledger = {};
    }
    const budget = Number(ledger?.budget) > 0 ? Number(ledger.budget) : 30000;
    const transactions = Array.isArray(ledger?.transactions) ? ledger.transactions : [];
    const txType = direction === 'user_to_char' ? 'expense' : 'income';
    const flowLabel = flowType === 'envelope' ? '紅包' : (flowType === 'request' ? '收款' : '轉帳');
    const pairLabel = direction === 'user_to_char'
        ? `${userName} -> ${charName}`
        : `${charName} -> ${userName}`;

    transactions.unshift({
        id: `${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
        type: txType,
        category: '其他',
        amount: Number(amount),
        note: `${flowLabel}｜${pairLabel}${note ? `｜${note}` : ''}`,
        date: getTodayYMD(),
        createdAt: Date.now(),
        source: 'chat-transfer',
        flowType,
        direction
    });

    localStorage.setItem(KAKAOPAY_LEDGER_KEY, JSON.stringify({ budget, transactions }));
}

// --- 3. 核心功能：角色資料儲存與 UI 同步 ---

/**
 * 儲存 AI 角色設定並同步 UI
 */
function saveCharSettings(newName) {
    if (!newName) return;

    // 1. 儲存到 localStorage
    localStorage.setItem('sx_char_name', newName);
    
    let masks = JSON.parse(localStorage.getItem('sx_masks') || '[]');
    if (masks.length === 0) {
        masks.push({ name: newName, avatar: "", personality: "", background: "", worldBook: "" });
    } else {
        masks[0].name = newName;
    }
    localStorage.setItem('sx_masks', JSON.stringify(masks));

    // 2. 同步全域變數
    charConfig.name = newName;

    // 3. 同步更新 UI 上所有顯示名字的地方
    const nameEl = document.getElementById('display-name');
    const chatTitleEl = document.getElementById('chat-detail-title');
    const hintEl = document.getElementById('hint-name');
    if (nameEl) nameEl.innerText = newName;
    if (chatTitleEl) chatTitleEl.innerText = newName;
    if (hintEl) hintEl.innerText = newName;

    // 同步對話流中「對手(other)」的名字標籤
    const charLabels = document.querySelectorAll('.other .user-name');
    charLabels.forEach(label => label.innerText = newName);

    console.log("AI 角色資料已更新並同步 UI:", newName);
}

/**
 * 儲存用戶資料並同步 UI
 */
function saveUserSettings(newUserName) {
    if (!newUserName) return;

    // 1. 儲存到 localStorage
    localStorage.setItem('sx_user_name', newUserName);
    
    // 2. 同步全域變數
    userConfig.name = newUserName;

    // 3. 同步對話流中「自己(mine)」的名字標籤
    const userLabels = document.querySelectorAll('.mine .user-name');
    userLabels.forEach(label => label.innerText = newUserName);

    console.log("用戶資料已更新並同步 UI:", newUserName);
}

/**
 * 獲取當前用戶配置的工具函式
 */
function getUserConfig() {
    const name = localStorage.getItem('sx_user_name') || "User";
    const avatar = localStorage.getItem('sx_user_avatar') || "";
    return { name, avatar };
}

function loadCharPresets() {
    try {
        const raw = localStorage.getItem('sx_characters');
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function loadUserPresets() {
    try {
        const raw = localStorage.getItem('sx_users');
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}
function initUserUI() {
    // 1. 取得最新用戶資料
    const user = getUserConfig();
    
    // 2. 抓取側邊欄的用戶設定 DOM 元素
    const userNameInput = document.getElementById('set-user-name');
    const userAvatarPreview = document.getElementById('preview-user-avatar');
    
    // 3. 填入資料
    if (userNameInput) {
        userNameInput.value = user.name;
        
        // 順便幫用戶名稱加上「隨時偵測」的監聽器
        userNameInput.addEventListener('input', (e) => {
            saveUserSettings(e.target.value);
        });
    }

    if (userAvatarPreview && user.avatar) {
        userAvatarPreview.src = user.avatar;
    }

    console.log("用戶 UI 初始化完成:", user.name);
}

// --- 手機檢查事件設定 ---
const PHONE_CHECK_KEY = 'sx_phone_check_enabled';
const PASSKEY_CONTROL_KEY = 'sx_passkey_control_enabled';

function initPhoneCheckToggle() {
    const toggle = document.getElementById('phone-check-toggle');
    const status = document.getElementById('phone-check-status');
    if (!toggle) return;
    const enabled = localStorage.getItem(PHONE_CHECK_KEY) === '1';
    toggle.checked = enabled;
    if (status) status.textContent = enabled ? '已允許隨機觸發' : '關閉時不會觸發';
    toggle.addEventListener('change', () => {
        const isOn = toggle.checked;
        localStorage.setItem(PHONE_CHECK_KEY, isOn ? '1' : '0');
        if (status) status.textContent = isOn ? '已允許隨機觸發' : '關閉時不會觸發';
        if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'PHONE_CHECK_TOGGLE', enabled: isOn }, '*');
        }
    });
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'PHONE_CHECK_TOGGLE', enabled }, '*');
    }
}

function initPasskeyControlToggle() {
    const toggle = document.getElementById('passkey-control-toggle');
    const status = document.getElementById('passkey-control-status');
    if (!toggle) return;
    const enabled = localStorage.getItem(PASSKEY_CONTROL_KEY) === '1';
    toggle.checked = enabled;
    if (status) status.textContent = enabled ? '已啟用 NSFW 自動交接' : '關閉時不會自動交接';
    toggle.addEventListener('change', () => {
        const isOn = toggle.checked;
        localStorage.setItem(PASSKEY_CONTROL_KEY, isOn ? '1' : '0');
        if (status) status.textContent = isOn ? '已啟用 NSFW 自動交接' : '關閉時不會自動交接';
        if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'PASSKEY_CONTROL_TOGGLE', enabled: isOn }, '*');
        }
    });
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'PASSKEY_CONTROL_TOGGLE', enabled }, '*');
    }
}

function isPasskeyControlEnabled() {
    return localStorage.getItem(PASSKEY_CONTROL_KEY) === '1';
}

function checkNsfwTopic(text) {
    if (!text) return false;
    const lowered = text.toLowerCase();
    const keywords = [
        'nsfw', '成人', '18禁', '18+', '性', '性愛', '色情', '裸', '裸露', '內衣', '內褲',
        '胸', '乳', '乳房', '私處', '陰部', '陰道', '陰莖', '龜頭', '高潮', '射精',
        '自慰', '口交', '肛交', '性虐', '調教', 'SM', '捆綁', '性玩具', 'a片', 'av',
        '欲望', '做愛', '床上', '摸', '舔', '約炮', '開房', '啪', '親熱'
    ];
    return keywords.some(word => word && lowered.includes(word.toLowerCase()));
}

function triggerPasskeyControlHandoff(reason, payload = {}) {
    const detail = {
        reason,
        text: payload.text || '',
        chatId: getActiveChatId() || '',
        timestamp: Date.now(),
        character: localStorage.getItem('sx_passkey_character') || ''
    };
    localStorage.setItem('sx_passkey_control_handoff', JSON.stringify(detail));
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'PASSKEY_CONTROL_HANDOFF', payload: detail }, '*');
    }
}
/**
 * 補定義：檢查角色是否被拉黑
 * 邏輯：檢查 localStorage 中的封鎖時間，若未滿 1 小時則禁用輸入
 */
function checkBlockStatus() {
    const blockKey = `block_${charConfig.name}`;
    const blockTime = localStorage.getItem(blockKey);
    const sendBtn = document.getElementById('send-trigger');
    const genBtn = document.getElementById('generate-trigger');
    const msgInput = document.getElementById('msg-input');

    if (blockTime) {
        const now = new Date().getTime();
        const timeLeft = parseInt(blockTime) - now;

        if (timeLeft > 0) {
            // 還在封鎖時間內
            const minutes = Math.ceil(timeLeft / (1000 * 60));
            console.log(`角色已被拉黑，剩餘 ${minutes} 分鐘`);
            
            if (msgInput) {
                msgInput.disabled = true;
                msgInput.placeholder = `角色已被拉黑 (剩餘 ${minutes} 分鐘)`;
            }
            if (sendBtn) sendBtn.style.opacity = '0.5';
            if (genBtn) genBtn.style.opacity = '0.5';
            
            return true; // 已被封鎖
        } else {
            // 封鎖時間已過，清除記錄
            localStorage.removeItem(blockKey);
        }
    }

    // 恢復正常狀態
    if (msgInput) {
        msgInput.disabled = false;
        msgInput.placeholder = "輸入訊息...";
    }
    return false;
}
// --- 2. DOMContentLoaded 初始化 (整合去重版) ---
document.addEventListener('DOMContentLoaded', () => {
    charConfig = getActiveConfig();
    userConfig = getUserConfig();
    
    // A. 抓取必要的 DOM 元素
    const nameEl = document.getElementById('display-name');
    const chatTitleEl = document.getElementById('chat-detail-title');
    const charPersInput = document.getElementById('set-personality');
    const charBackInput = document.getElementById('set-background');
    const charNameInput = document.getElementById('set-name');
    const sendBtnTrigger = document.getElementById('send-trigger');
    const genBtnTrigger = document.getElementById('generate-trigger');
    const blockBtn = document.getElementById('block-char'); // 拉黑按鈕
    const deleteChatBtn = document.getElementById('delete-chat');
    const clearChatBtn = document.getElementById('clear-chat');
    const clearMemoryBtn = document.getElementById('clear-memory');
    const chatListView = document.getElementById('chat-list-view');
    const chatDetailView = document.getElementById('chat-detail-view');
    const chatListHeader = document.getElementById('chat-list-header');

    const backToListBtn = document.getElementById('back-to-list');
    const newChatBtn = document.getElementById('new-chat-btn');
    if (newChatBtn) {
        newChatBtn.style.display = 'none';
    }
    const charPresetSelect = document.getElementById('char-preset-select');
    const userPresetSelect = document.getElementById('user-preset-select');

    const renderPresetOptions = () => {
        if (charPresetSelect) {
            const chars = loadCharPresets();
            charPresetSelect.innerHTML = '<option value="">選擇角色</option>' + chars.map((char, index) => `
                <option value="${index}">${char.name || '未命名角色'}</option>
            `).join('');
        }
        if (userPresetSelect) {
            const users = loadUserPresets();
            userPresetSelect.innerHTML = '<option value="">選擇用戶</option>' + users.map((user, index) => `
                <option value="${index}">${user.name || '未命名用戶'}</option>
            `).join('');
        }
    };

    const applyCharPreset = (preset) => {
        if (!preset) return;
        const charName = preset.name || 'AI 助理';
        
        if (charNameInput) charNameInput.value = charName;
        if (charPersInput) charPersInput.value = preset.personality || '';
        if (charBackInput) charBackInput.value = preset.background || '';
        if (nameEl) nameEl.innerText = charName;
        if (chatTitleEl) chatTitleEl.innerText = charName;
        
        localStorage.setItem('sx_char_name', charName);
        if (preset.avatar) {
            localStorage.setItem('sx_char_avatar', preset.avatar);
            const preview = document.getElementById('preview-avatar');
            if (preview) preview.src = preset.avatar;
        }
        if (preset.personality) localStorage.setItem('sx_char_personality', preset.personality);
        if (preset.background) localStorage.setItem('sx_char_background', preset.background);
        
        charConfig = {
            name: charName,
            avatar: preset.avatar || '',
            personality: preset.personality || '一個友善的助手',
            background: preset.background || '無',
            worldBook: preset.worldBook || ''
        };
        
        renderChatListFromStorage();
        console.log('[Chat] 已套用角色預設:', charName);
    };

    const applyUserPreset = (preset) => {
        if (!preset) return;
        const userNameInput = document.getElementById('set-user-name');
        const userBgInput = document.getElementById('set-user-background');
        if (userNameInput) userNameInput.value = preset.name || '';
        if (userBgInput) userBgInput.value = preset.background || '';
        localStorage.setItem('sx_user_name', preset.name || 'User');
        if (preset.avatar) {
            localStorage.setItem('sx_user_avatar', preset.avatar);
            const preview = document.getElementById('preview-user-avatar');
            if (preview) preview.src = preset.avatar;
        }
        if (preset.personality) localStorage.setItem('sx_user_personality', preset.personality);
        if (preset.background) localStorage.setItem('sx_user_background', preset.background);
        userConfig = getUserConfig();
        const userLabels = document.querySelectorAll('.mine .user-name');
        userLabels.forEach(label => label.innerText = preset.name || 'User');
    };

    charPresetSelect?.addEventListener('change', () => {
        const index = Number(charPresetSelect.value);
        const list = loadCharPresets();
        applyCharPreset(list[index]);
    });

    userPresetSelect?.addEventListener('change', () => {
        const index = Number(userPresetSelect.value);
        const list = loadUserPresets();
        applyUserPreset(list[index]);
    });

    const requestWorldbookSync = () => {
        if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'REQUEST_WORLD_BOOK_SYNC' }, '*');
        } else {
            renderWorldbookOptions();
        }
    };

    const chatApp = document.querySelector('.chat-app');

    const showChatList = () => {
      chatApp?.classList.remove('detail-active');
      chatDetailView?.classList.add('hidden');
      document.querySelector('.kakao-bottom-tabs')?.classList.remove('hidden');
    };
  
    const showChatDetail = () => {
      chatApp?.classList.add('detail-active');
      chatDetailView?.classList.remove('hidden');
      document.querySelector('.kakao-bottom-tabs')?.classList.add('hidden');
    };

    const chatListActions = document.getElementById('chat-list-actions');
    const chatHideBtn = document.getElementById('chat-hide-btn');
    const chatDeleteBtn = document.getElementById('chat-delete-btn');
    const bottomTabs = document.querySelectorAll('.kakao-bottom-tab');
    const tabPanels = {
        chats: document.getElementById('chat-tab-chats'),
        friends: document.getElementById('chat-tab-friends'),
        more: document.getElementById('chat-tab-more')
    };

    const morePanels = {
        'emoji-shop': {
            panel: document.getElementById('emoji-shop-panel'),
            back: document.getElementById('emoji-shop-back')
        },
        'theme-shop': {
            panel: document.getElementById('theme-shop-panel'),
            back: document.getElementById('theme-shop-back')
        },
        'gift-shop': {
            panel: document.getElementById('gift-shop-panel'),
            back: document.getElementById('gift-shop-back')
        },
        'payment-code': {
            panel: document.getElementById('payment-code-panel'),
            back: document.getElementById('payment-code-back')
        }
    };
    const moreGrid = document.getElementById('more-grid');
    let selectedChatItem = null;

    const closeAllMorePanels = () => {
        Object.values(morePanels).forEach(({ panel }) => panel?.classList.remove('active'));
    };

    bottomTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.stopPropagation();
            console.log('Tab clicked:', tab.dataset.tab);
            bottomTabs.forEach(btn => btn.classList.remove('active'));
            tab.classList.add('active');
            Object.values(tabPanels).forEach(panel => panel?.classList.remove('active'));
            const target = tab.dataset.tab;
            if (target && tabPanels[target]) {
                tabPanels[target].classList.add('active');
            }
            closeAllMorePanels();
            document.querySelector('.kakao-bottom-tabs')?.classList.remove('hidden');
            if (newChatBtn) {
                newChatBtn.style.display = target === 'friends' ? 'flex' : 'none';
            }
            if (target !== 'chats') {
                chatApp?.classList.remove('detail-active');
                chatDetailView?.classList.add('hidden');
            } else {
                showChatList();
            }
        });
    });

    moreGrid?.addEventListener('click', (event) => {
        const item = event.target.closest('.more-item');
        if (!item) return;
        const panelKey = item.dataset.more;
        if (panelKey && morePanels[panelKey]) {
            closeAllMorePanels();
            morePanels[panelKey].panel?.classList.add('active');
            document.querySelector('.kakao-bottom-tabs')?.classList.add('hidden');
        }
    });

    Object.values(morePanels).forEach(({ panel, back }) => {
        back?.addEventListener('click', () => {
            panel?.classList.remove('active');
            document.querySelector('.kakao-bottom-tabs')?.classList.remove('hidden');
            const moreTab = document.querySelector('.kakao-bottom-tab[data-tab="more"]');
            bottomTabs.forEach(btn => btn.classList.remove('active'));
            moreTab?.classList.add('active');
            Object.values(tabPanels).forEach(tabPanel => tabPanel?.classList.remove('active'));
            tabPanels.more?.classList.add('active');
        });
    });

    const renderChatListFromStorage = () => {
        if (!chatListView) return;
        chatListView.innerHTML = '';
        const sessions = loadChatSessions();
        const charName = localStorage.getItem('sx_char_name') || charConfig.name || 'AI 助理';
        sessions.forEach(session => {
            const history = session.history || [];
            const lastMsg = history[history.length - 1];
            const preview = lastMsg?.content ? lastMsg.content.slice(0, 20) : '點擊開始對話';
            const item = document.createElement('div');
            item.className = 'chat-list-item';
            item.dataset.chatId = session.id;
            item.innerHTML = `
                <div class="chat-avatar"></div>
                <div class="chat-info">
                    <div class="chat-name">${session.title || charName}</div>
                    <div class="chat-preview">${preview}</div>
                </div>
                <div class="chat-meta">剛剛</div>
            `;
            chatListView.appendChild(item);
        });
        
        if (sessions.length === 0) {
            chatListView.innerHTML = `
                <div class="chat-list-item" style="justify-content: center; color: #888;">
                    <div class="chat-info" style="text-align: center;">
                        <div class="chat-name">${charName}</div>
                        <div class="chat-preview">點擊開始對話</div>
                    </div>
                </div>
            `;
        }
    };

    const showChatActions = (item) => {
        selectedChatItem = item;
        if (chatListActions) {
            chatListActions.classList.add('active');
        }
    };

    const hideChatActions = () => {
        selectedChatItem = null;
        if (chatListActions) {
            chatListActions.classList.remove('active');
        }
    };

    chatListView?.addEventListener('click', (event) => {
        if (chatListActions?.classList.contains('active')) {
            hideChatActions();
            return;
        }
        const item = event.target.closest('.chat-list-item');
        if (!item) return;
        const sessions = loadChatSessions();
        const target = sessions.find(s => s.id === item.dataset.chatId);
        const charName = charConfig.name || localStorage.getItem('sx_char_name') || 'AI 助理';
        if (target) {
            setActiveChatId(target.id);
            localStorage.setItem('sx_chat_history', JSON.stringify(target.history || []));
            if (chatTitleEl) chatTitleEl.innerText = target.title || charName;
        }
        showChatDetail();
        renderHistory();
    });

    chatListView?.addEventListener('contextmenu', (event) => {
        const item = event.target.closest('.chat-list-item');
        if (!item) return;
        event.preventDefault();
        showChatActions(item);
    });

    let longPressTimer = null;
    chatListView?.addEventListener('touchstart', (event) => {
        const item = event.target.closest('.chat-list-item');
        if (!item) return;
        longPressTimer = setTimeout(() => {
            showChatActions(item);
        }, 500);
    });

    chatListView?.addEventListener('touchend', () => {
        if (longPressTimer) {
            clearTimeout(longPressTimer);
            longPressTimer = null;
        }
    });

    chatHideBtn?.addEventListener('click', () => {
        if (!selectedChatItem) return;
        selectedChatItem.style.display = 'none';
        hideChatActions();
    });

    chatDeleteBtn?.addEventListener('click', () => {
        if (!selectedChatItem) return;
        const sessions = loadChatSessions().filter(s => s.id !== selectedChatItem.dataset.chatId);
        saveChatSessions(sessions);
        selectedChatItem.remove();
        hideChatActions();
    });


    backToListBtn?.addEventListener('click', () => {
        showChatList();
    });

    newChatBtn?.addEventListener('click', () => {
        const charName = charConfig.name || localStorage.getItem('sx_char_name') || 'AI 助理';
        const newSession = {
            id: `chat_${Date.now()}`,
            title: charName,
            history: []
        };
        const sessions = loadChatSessions();
        sessions.unshift(newSession);
        saveChatSessions(sessions);
        setActiveChatId(newSession.id);
        renderChatListFromStorage();
        localStorage.setItem('sx_chat_history', JSON.stringify(newSession.history));
        if (chatTitleEl) chatTitleEl.innerText = charName;
        showChatDetail();
        renderHistory();
    });

    migrateLegacyHistory();
    renderChatListFromStorage();
    const activeSession = getActiveSession();
    if (activeSession) {
        setActiveChatId(activeSession.id);
    }
    showChatList();

    // B. 初始化 UI 顯示
    const hintEl = document.getElementById('hint-name');
    const displayName = localStorage.getItem('sx_char_name') || charConfig.name || "AI 助理";
    if (nameEl) nameEl.innerText = displayName;
    if (chatTitleEl) chatTitleEl.innerText = displayName;
    if (hintEl) hintEl.innerText = displayName;
    if (charPersInput) charPersInput.value = localStorage.getItem('sx_char_personality') || charConfig.personality || "";
    if (charBackInput) charBackInput.value = localStorage.getItem('sx_char_background') || charConfig.background || "";
    if (charNameInput) charNameInput.value = displayName;
    
    console.log('[Chat] 初始化 UI，角色名稱:', displayName);

    renderPresetOptions();

    // C. 執行初始化函數
    renderHistory();
    initSideDrawer();
    initAPISettings();
    initUserUI();
    initPhoneCheckToggle();
    initPasskeyControlToggle();
    checkBlockStatus(); // 【新增】初始化時檢查是否正在拉黑狀態
    
    // 【新增】初始化世界書選項
    requestWorldbookSync();

    // --- 約會邀請系統 ---
    initDatingInvitation();


    const chatFontRange = document.getElementById('chat-font-range');
    const chatFontOutput = document.getElementById('chat-font-output');
    if (chatFontRange) {
        const savedFont = localStorage.getItem('sx_chat_font_size');
        if (savedFont) {
            chatFontRange.value = savedFont;
            if (chatFontOutput) chatFontOutput.value = savedFont;
            document.documentElement.style.setProperty('--chat-font-size', `${savedFont}px`);
        }
        chatFontRange.addEventListener('input', (event) => {
            const value = event.target.value;
            if (chatFontOutput) chatFontOutput.value = value;
            localStorage.setItem('sx_chat_font_size', value);
            document.documentElement.style.setProperty('--chat-font-size', `${value}px`);
        });
    }

    // D. 綁定文字輸入監聽
    charPersInput?.addEventListener('input', (e) => updateActiveMask('personality', e.target.value));
    charBackInput?.addEventListener('input', (e) => updateActiveMask('background', e.target.value));
    charNameInput?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (nameEl) nameEl.innerText = val; 
        if (chatTitleEl) chatTitleEl.innerText = val || 'AI 助理';
        saveCharSettings(val); 
    });

    // E. 綁定按鈕點擊事件
    if (sendBtnTrigger) {
        sendBtnTrigger.onclick = (e) => {
            e.preventDefault();
            // 傳送前再次檢查拉黑狀態，若已被拉黑則不執行
            if (checkBlockStatus()) return; 
            handleJustSend();
        };
    }

    if (genBtnTrigger) {
        genBtnTrigger.onclick = (e) => {
            e.preventDefault();
            if (checkBlockStatus()) return;
            handleTriggerAI();
        };
    }

    window.addEventListener('message', (event) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'WORLD_BOOK_SYNC_READY') {
            renderWorldbookOptions();
        }
        if (data.type === 'MEMORY_HISTORY_READY') {
            const items = data.payload?.items || [];
            if (!items.length) return;
            const chatFlow = document.getElementById('chat-flow');
            if (!chatFlow || chatFlow.children.length > 0) return;
            const seed = items.map(item => ({ role: 'assistant', content: `【記憶】${item.summary}` }));
            seed.forEach(m => appendMsg('other', m.content));
        }
        if (data.type === 'MEMORY_CLEAR_DONE') {
            alert('✅ 記憶已清理');
        }
        if (data.type === 'APP_FOLDER_SYNC' && data.appId === 'settings' && data.data?.storage) {
            const storage = data.data.storage;
            if (storage.sx_characters) localStorage.setItem('sx_characters', storage.sx_characters);
            if (storage.sx_users) localStorage.setItem('sx_users', storage.sx_users);
            if (storage.sx_nova_api_url) localStorage.setItem('sx_nova_api_url', storage.sx_nova_api_url);
            if (storage.sx_nova_api_key) localStorage.setItem('sx_nova_api_key', storage.sx_nova_api_key);
            renderPresetOptions();
        }
    });

    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'REQUEST_APP_FOLDER_SYNC', appId: 'settings' }, '*');
    }

    // 【核心新增】綁定拉黑按鈕點擊動作
    if (blockBtn) {
        blockBtn.onclick = () => {
            const charName = charConfig.name || "此角色";
            if (confirm(`確定要拉黑 ${charName} 一小時嗎？這期間將無法發送訊息。`)) {
                // 設定一小時後的 timestamp
                const blockUntil = new Date().getTime() + (1 * 60 * 60 * 1000); 
                localStorage.setItem(`block_${charName}`, blockUntil);
                
                // 立即更新 UI 狀態
                checkBlockStatus(); 
                alert("已將該角色暫時拉黑。");
            }
        };
    }

    if (deleteChatBtn) {
        deleteChatBtn.onclick = () => {
            if (!confirm('確定要刪除目前對話嗎？')) return;
            const activeId = getActiveChatId();
            const sessions = loadChatSessions().filter(s => s.id !== activeId);
            saveChatSessions(sessions);
            localStorage.removeItem('sx_chat_history');
            renderHistory();
            renderChatListFromStorage();
            showChatList();
            alert('目前對話已刪除');
        };
    }

    if (clearChatBtn) {
        clearChatBtn.onclick = () => {
            if (!confirm('只清除當前對話內容？（記憶摘要不會被清掉）')) return;
            localStorage.setItem('sx_chat_history', JSON.stringify([]));
            const activeId = getActiveChatId();
            if (activeId) {
                const sessions = loadChatSessions();
                const target = sessions.find(s => s.id === activeId);
                if (target) {
                    target.history = [];
                    saveChatSessions(sessions);
                }
            }
            renderHistory();
        };
    }

    if (clearMemoryBtn) {
        clearMemoryBtn.onclick = () => {
            if (!confirm('確定要清理「記憶摘要」嗎？這會影響連續對話。')) return;
            window.parent?.postMessage({
                type: 'MEMORY_CLEAR_REQUEST',
                payload: { scope: 'user' }
            }, '*');
            alert('已送出記憶清理請求');
        };
    }

    // F. 處理圖片讀取與 iOS 適配 (保持原樣)
    const avatarInputs = [
        { inputId: 'avatar-file', previewId: 'preview-avatar', type: 'char' },
        { inputId: 'user-avatar-file', previewId: 'preview-user-avatar', type: 'user' }
    ];

    avatarInputs.forEach(config => {
        const input = document.getElementById(config.inputId);
        const preview = document.getElementById(config.previewId);
        if (input && preview) {
            if (config.type === 'char' && charConfig.avatar) preview.src = charConfig.avatar;
            else if (config.type === 'user' && userConfig.avatar) preview.src = userConfig.avatar;

            input.addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (!file || file.size > 1024 * 1024) return;
                const reader = new FileReader();
                reader.onload = function(event) {
                    const base64 = event.target.result;
                    preview.src = base64; 
                    if (config.type === 'char') updateActiveMask('avatar', base64);
                    else {
                        localStorage.setItem('sx_user_avatar', base64);
                        userConfig.avatar = base64;
                    }
                };
                reader.readAsDataURL(file);
            });
        }
    }); 
});

    // --- 歷史紀錄長度控制 (獨立於迴圈外) ---
    const rangeInput = document.getElementById('history-range');
    if (rangeInput) {
        rangeInput.value = localStorage.getItem('chat_history_range') || 30;
        const output = rangeInput.nextElementSibling;
        if(output) output.value = rangeInput.value;
        rangeInput.oninput = (e) => {
            if(output) output.value = e.target.value;
            localStorage.setItem('chat_history_range', e.target.value);
        };
    }
    // 初始化右鍵選單
    if (!document.getElementById('context-menu')) {
        const menu = document.createElement('div');
        menu.className = 'context-menu';
        menu.id = 'context-menu';
        menu.innerHTML = `
            <div class="context-menu-item" onclick="copyText(event)">複製</div>
            <div class="context-menu-item" onclick="triggerRegen(event)">重新生成</div>
            <div class="context-menu-item danger" onclick="deleteMsg(event)">刪除</div>
        `;
        document.body.appendChild(menu);
    }

// --- 3. 側邊欄邏輯 ---
function initSideDrawer() {
    const drawer = document.getElementById('config-drawer');
    const openBtn = document.getElementById('open-menu');
    const closeBtn = document.getElementById('close-menu');
    const plusBtn = document.getElementById('plus-btn');
    const plusMenu = document.getElementById('plus-menu');

    if (openBtn && drawer) {
        openBtn.onclick = (e) => { 
            e.stopPropagation(); 
            charConfig = getActiveConfig();
            userConfig = getUserConfig();
            drawer.classList.add('open'); 
        };
    }
    if (closeBtn && drawer) {
        closeBtn.onclick = (e) => { e.stopPropagation(); drawer.classList.remove('open'); };
    }

    const emojiPanel = document.getElementById('emoji-panel');
    const emojiRow = document.getElementById('emoji-row');
    const emojiBack = document.getElementById('emoji-back');
    const locationPanel = document.getElementById('location-panel');
    const locationInput = document.getElementById('location-input');
    const sendLocationBtn = document.getElementById('send-location');
    const transferPanel = document.getElementById('transfer-panel');
    const transferTypeInput = document.getElementById('transfer-type');
    const transferDirectionInput = document.getElementById('transfer-direction');
    const transferAmountInput = document.getElementById('transfer-amount');
    const transferNoteInput = document.getElementById('transfer-note');
    const transferWalletMount = document.getElementById('transfer-wallets');
    const sendTransferBtn = document.getElementById('send-transfer');
    const envelopeStyleSection = document.getElementById('envelope-style-section');
    const envelopeStylesContainer = document.getElementById('envelope-styles');
    const envelopeCustomUpload = document.getElementById('envelope-custom-upload');
    const envelopeCustomFile = document.getElementById('envelope-custom-file');
    const envelopeCustomPreview = document.getElementById('envelope-custom-preview');
    const imageUpload = document.getElementById('image-upload');
    const diaryPanel = document.getElementById('diary-panel');
    const diaryTimeInput = document.getElementById('diary-time');
    const diaryDateInput = document.getElementById('diary-date');
    const diaryPreview = document.getElementById('diary-preview');
    const diaryCancelBtn = document.getElementById('diary-cancel');
    const diaryGenerateBtn = document.getElementById('diary-generate');
    const checkPhonePanel = document.getElementById('check-phone-panel');
    const checkPhoneCharName = document.getElementById('check-phone-char-name');
    const checkPhoneCloseBtn = document.getElementById('check-phone-close');
    const checkPhoneCloseHeader = document.getElementById('check-phone-close-header');
    const checkPhoneApps = document.getElementById('check-phone-apps');
    const charAppViewer = document.getElementById('char-app-viewer');
    const charAppFrame = document.getElementById('char-app-frame');
    const charAppTitle = document.getElementById('char-app-title');
    const backToPhoneBtn = document.getElementById('back-to-phone-btn');
    const innerVoicePanel = document.getElementById('inner-voice-panel');
    const innerVoiceLoading = document.getElementById('inner-voice-loading');
    const innerVoiceContent = document.getElementById('inner-voice-content');
    const innerVoiceCloseBtn = document.getElementById('inner-voice-close');
    const innerVoiceRegenBtn = document.getElementById('inner-voice-regen');
    const voiceCallPanel = document.getElementById('voice-call-panel');
    const voiceCallStatus = document.getElementById('voice-call-status');
    const voiceCallVisualizer = document.getElementById('voice-call-visualizer');
    const voiceCallTranscript = document.getElementById('voice-call-transcript');
    const voiceCallStartBtn = document.getElementById('voice-call-start');
    const voiceCallEndBtn = document.getElementById('voice-call-end');
    const voiceCallSettingsHint = document.getElementById('voice-call-settings-hint');
    const voiceGotoSettingsBtn = document.getElementById('voice-goto-settings');
    const callStatusIcon = document.getElementById('call-status-icon');
    const callStatusText = document.getElementById('call-status-text');
    const callTimer = document.getElementById('call-timer');

    const VOICE_SETTINGS_KEY = 'sx_voice_settings';
    let callState = 'idle';
    let callTimerInterval = null;
    let callSeconds = 0;
    let callStartTime = 0;
    let callTranscriptData = [];
    let callTtsBlobs = [];
    let mediaStream = null;
    let mediaRecorder = null;
    let audioContext = null;
    let analyser = null;

    const getVoiceSettings = () => {
        try {
            const raw = localStorage.getItem(VOICE_SETTINGS_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return {
                sttApiUrl: parsed.sttApiUrl || '',
                sttApiKey: parsed.sttApiKey || '',
                sttModel: parsed.sttModel || 'whisper-1',
                sttLanguage: parsed.sttLanguage || 'zh-TW',
                ttsApiUrl: parsed.ttsApiUrl || '',
                ttsApiKey: parsed.ttsApiKey || '',
                ttsModel: parsed.ttsModel || 'tts-1',
                ttsVoice: parsed.ttsVoice || 'alloy',
                ttsSpeed: parsed.ttsSpeed || 1.0,
                voiceAutoTts: parsed.voiceAutoTts !== false,
                voiceThinkDelay: parsed.voiceThinkDelay || 1.5,
                voiceProvider: parsed.voiceProvider || '',
                thirdPartyVoiceUrl: parsed.thirdPartyVoiceUrl || '',
                thirdPartyVoiceKey: parsed.thirdPartyVoiceKey || '',
                thirdPartyGroupId: parsed.thirdPartyGroupId || '',
                thirdPartySttPath: parsed.thirdPartySttPath || '/audio/transcriptions',
                thirdPartyTtsPath: parsed.thirdPartyTtsPath || '/text_to_speech',
                thirdPartyVoiceName: parsed.thirdPartyVoiceName || '',
                thirdPartyRequestFormat: parsed.thirdPartyRequestFormat || 'openai',
                thirdPartyAudioFormat: parsed.thirdPartyAudioFormat || 'binary',
                audioResponsePath: parsed.audioResponsePath || 'data.audio',
                customTtsBody: parsed.customTtsBody || '',
                useBuiltIn: parsed.useBuiltIn !== false,
                builtInVoice: parsed.builtInVoice || '',
                useTransformers: parsed.useTransformers || false,
                transformersModel: parsed.transformersModel || 'Xenova/whisper-small',
                ttsLanguage: parsed.ttsLanguage || 'zh-TW',
                enableTranslation: parsed.enableTranslation !== false,
                translateApiUrl: parsed.translateApiUrl || '',
                translateApiKey: parsed.translateApiKey || ''
            };
        } catch {
            return {
                sttApiUrl: '', sttApiKey: '', sttModel: 'whisper-1', sttLanguage: 'zh-TW',
                ttsApiUrl: '', ttsApiKey: '', ttsModel: 'tts-1', ttsVoice: 'alloy', ttsSpeed: 1.0,
                voiceAutoTts: true, voiceThinkDelay: 1.5,
                voiceProvider: '', thirdPartyVoiceUrl: '', thirdPartyVoiceKey: '',
                thirdPartyGroupId: '', thirdPartySttPath: '/audio/transcriptions',
                thirdPartyTtsPath: '/text_to_speech', thirdPartyVoiceName: '',
                thirdPartyRequestFormat: 'openai', thirdPartyAudioFormat: 'binary',
                audioResponsePath: 'data.audio', customTtsBody: '',
                useBuiltIn: true, builtInVoice: '',
                useTransformers: false, transformersModel: 'Xenova/whisper-small',
                ttsLanguage: 'zh-TW',
                enableTranslation: true,
                translateApiUrl: '',
                translateApiKey: ''
            };
        }
    };

    const TransformersWhisperService = {
        transcriber: null,
        isLoading: false,
        loadProgress: 0,
        
        async initialize(onProgress) {
            if (this.transcriber) return this.transcriber;
            if (this.isLoading) {
                return new Promise((resolve) => {
                    const checkInterval = setInterval(() => {
                        if (this.transcriber) {
                            clearInterval(checkInterval);
                            resolve(this.transcriber);
                        }
                    }, 500);
                });
            }
            
            if (!window.TransformersReady) {
                await new Promise((resolve) => {
                    window.addEventListener('transformers-ready', resolve, { once: true });
                });
            }
            
            this.isLoading = true;
            
            try {
                const settings = getVoiceSettings();
                const modelName = settings.transformersModel || 'Xenova/whisper-small';
                
                if (window.TransformersEnv) {
                    window.TransformersEnv.allowLocalModels = false;
                }
                
                this.transcriber = await window.TransformersPipeline(
                    'automatic-speech-recognition',
                    modelName,
                    {
                        progress_callback: (progress) => {
                            this.loadProgress = progress;
                            if (onProgress) onProgress(progress);
                        }
                    }
                );
                
                this.isLoading = false;
                return this.transcriber;
            } catch (err) {
                this.isLoading = false;
                console.error('Transformers.js 初始化失敗:', err);
                throw err;
            }
        },
        
        async transcribe(audioBlob, language = 'zh') {
            const transcriber = await this.initialize();
            
            const audioBuffer = await audioBlob.arrayBuffer();
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const audioData = await audioContext.decodeAudioData(audioBuffer);
            
            const audioArray = audioData.getChannelData(0);
            const sampleRate = audioData.sampleRate;
            
            const targetSampleRate = 16000;
            let resampledAudio;
            if (sampleRate !== targetSampleRate) {
                resampledAudio = await this.resampleAudio(audioArray, sampleRate, targetSampleRate);
            } else {
                resampledAudio = audioArray;
            }
            
            audioContext.close();
            
            const transcribeOptions = {
                task: 'transcribe',
                chunk_length_s: 30,
                stride_length_s: 5
            };
            
            if (language && language !== 'auto') {
                transcribeOptions.language = language.split('-')[0];
            }
            
            const result = await transcriber(resampledAudio, transcribeOptions);
            
            return result.text || '';
        },
        
        async resampleAudio(audioData, fromSampleRate, toSampleRate) {
            const ratio = fromSampleRate / toSampleRate;
            const newLength = Math.round(audioData.length / ratio);
            const result = new Float32Array(newLength);
            
            for (let i = 0; i < newLength; i++) {
                const srcIndex = Math.floor(i * ratio);
                result[i] = audioData[srcIndex];
            }
            
            return result;
        },
        
        isAvailable() {
            return typeof window.TransformersPipeline === 'function' || window.TransformersReady === true;
        }
    };

    const BuiltInSpeechService = {
        recognition: null,
        synthesis: window.speechSynthesis,
        isListening: false,
        voices: [],
        
        isSupported() {
            const hasRecognition = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
            const hasSynthesis = 'speechSynthesis' in window;
            return { stt: hasRecognition, tts: hasSynthesis };
        },
        
        getVoices() {
            if (this.voices.length === 0 && this.synthesis) {
                this.voices = this.synthesis.getVoices() || [];
            }
            return this.voices;
        },
        
        getChineseVoices() {
            const voices = this.getVoices();
            return voices.filter(v => 
                v.lang.startsWith('zh') || 
                v.lang.startsWith('cmn') ||
                v.name.toLowerCase().includes('chinese') ||
                v.name.toLowerCase().includes('中文') ||
                v.name.toLowerCase().includes('台灣')
            );
        },
        
        findBestVoice(lang = 'zh-TW') {
            const voices = this.getVoices();
            let voice = voices.find(v => v.lang === lang);
            if (voice) return voice;
            
            voice = voices.find(v => v.lang.startsWith(lang.split('-')[0]));
            if (voice) return voice;
            
            const chineseVoices = this.getChineseVoices();
            if (chineseVoices.length > 0) return chineseVoices[0];
            
            return voices[0] || null;
        },
        
        startRecognition(options = {}) {
            return new Promise((resolve, reject) => {
                const support = this.isSupported();
                if (!support.stt) {
                    reject(new Error('此瀏覽器不支援語音辨識功能'));
                    return;
                }
                
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                this.recognition = new SpeechRecognition();
                
                this.recognition.lang = options.lang || 'zh-TW';
                this.recognition.continuous = options.continuous || false;
                this.recognition.interimResults = options.interimResults || false;
                this.recognition.maxAlternatives = 1;
                
                let finalTranscript = '';
                
                this.recognition.onresult = (event) => {
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        if (event.results[i].isFinal) {
                            finalTranscript += event.results[i][0].transcript;
                        }
                    }
                };
                
                this.recognition.onend = () => {
                    this.isListening = false;
                    resolve(finalTranscript.trim());
                };
                
                this.recognition.onerror = (event) => {
                    this.isListening = false;
                    if (event.error === 'no-speech') {
                        resolve('');
                    } else {
                        reject(new Error(`語音辨識錯誤: ${event.error}`));
                    }
                };
                
                this.isListening = true;
                this.recognition.start();
            });
        },
        
        stopRecognition() {
            if (this.recognition && this.isListening) {
                this.recognition.stop();
                this.isListening = false;
            }
        },
        
        speak(text, options = {}) {
            return new Promise((resolve, reject) => {
                const support = this.isSupported();
                if (!support.tts) {
                    reject(new Error('此瀏覽器不支援語音合成功能'));
                    return;
                }
                
                if (!text || !text.trim()) {
                    resolve();
                    return;
                }
                
                const utterance = new SpeechSynthesisUtterance(text);
                
                const voice = options.voice || this.findBestVoice(options.lang || 'zh-TW');
                if (voice) {
                    utterance.voice = voice;
                    utterance.lang = voice.lang;
                } else {
                    utterance.lang = options.lang || 'zh-TW';
                }
                
                utterance.rate = options.rate || 1.0;
                utterance.pitch = options.pitch || 1.0;
                utterance.volume = options.volume || 1.0;
                
                utterance.onend = () => resolve();
                utterance.onerror = (event) => reject(new Error(`語音合成錯誤: ${event.error}`));
                
                this.synthesis.speak(utterance);
            });
        },
        
        stopSpeaking() {
            if (this.synthesis) {
                this.synthesis.cancel();
            }
        }
    };

    if (BuiltInSpeechService.synthesis) {
        BuiltInSpeechService.synthesis.onvoiceschanged = () => {
            BuiltInSpeechService.voices = BuiltInSpeechService.synthesis.getVoices() || [];
        };
    }

    const UnifiedSpeechService = {
        async recognizeSpeech(options = {}) {
            const settings = getVoiceSettings();
            const support = BuiltInSpeechService.isSupported();
            
            const hasExternalSTT = !!(settings.sttApiUrl && settings.sttApiKey) || 
                                   !!(settings.voiceProvider && settings.thirdPartyVoiceUrl && settings.thirdPartyVoiceKey);
            
            const hasTransformers = TransformersWhisperService.isAvailable();
            
            if (settings.useTransformers && hasTransformers && options.audioBlob) {
                try {
                    const lang = (settings.sttLanguage || 'zh-TW').split('-')[0];
                    return await TransformersWhisperService.transcribe(options.audioBlob, lang);
                } catch (err) {
                    console.warn('Transformers.js STT 失敗，嘗試其他方式:', err);
                }
            }
            
            if (options.audioBlob && hasExternalSTT) {
                return await this.recognizeWithExternalAPI(options.audioBlob, settings);
            }
            
            if (support.stt && settings.useBuiltIn) {
                return await BuiltInSpeechService.startRecognition({
                    lang: settings.sttLanguage || 'zh-TW',
                    continuous: options.continuous || false,
                    interimResults: options.interimResults || false
                });
            }
            
            if (hasTransformers && options.audioBlob) {
                try {
                    const lang = (settings.sttLanguage || 'zh-TW').split('-')[0];
                    return await TransformersWhisperService.transcribe(options.audioBlob, lang);
                } catch (err) {
                    console.warn('Transformers.js STT 失敗:', err);
                }
            }
            
            if (hasExternalSTT && options.audioBlob) {
                return await this.recognizeWithExternalAPI(options.audioBlob, settings);
            }
            
            throw new Error('沒有可用的語音辨識服務');
        },
        
        async recognizeWithTransformers(audioBlob, settings) {
            const lang = (settings.sttLanguage || 'zh-TW').split('-')[0];
            return await TransformersWhisperService.transcribe(audioBlob, lang);
        },
        
        async recognizeWithExternalAPI(audioBlob, settings) {
            try {
                const formData = new FormData();
                formData.append('file', audioBlob, 'speech.webm');
                formData.append('model', settings.sttModel || 'whisper-1');
                if (settings.sttLanguage) {
                    formData.append('language', settings.sttLanguage);
                }
                
                const response = await fetch(settings.sttApiUrl, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${settings.sttApiKey}` },
                    body: formData
                });
                
                const result = await response.json();
                return result.text || null;
            } catch (err) {
                console.error('External STT Error:', err);
                return null;
            }
        },
        
        async translateText(text, targetLang) {
            const settings = getVoiceSettings();
            
            if (!settings.translateApiUrl || !settings.translateApiKey) {
                return null;
            }
            
            try {
                const response = await fetch(settings.translateApiUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${settings.translateApiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        text: text,
                        target_lang: targetLang,
                        source_lang: settings.ttsLanguage || 'en'
                    })
                });
                
                if (!response.ok) return null;
                
                const result = await response.json();
                return result.translated_text || result.translation || result.text || null;
            } catch (err) {
                console.error('Translation Error:', err);
                return null;
            }
        },
        
        async speakText(text, options = {}) {
            const settings = getVoiceSettings();
            const support = BuiltInSpeechService.isSupported();
            
            const hasExternalTTS = !!(settings.ttsApiUrl && settings.ttsApiKey) ||
                                   !!(settings.voiceProvider && settings.thirdPartyVoiceUrl && settings.thirdPartyVoiceKey);
            
            const systemLang = localStorage.getItem('sxiphone_lang') || 'zh-TW';
            const ttsLang = settings.ttsLanguage || 'zh-TW';
            const needsTranslation = ttsLang !== systemLang && settings.enableTranslation !== false;
            
            let displayText = text;
            let translatedText = null;
            
            if (needsTranslation && settings.translateApiUrl) {
                translatedText = await this.translateText(text, systemLang);
                if (translatedText) {
                    displayText = translatedText;
                }
            }
            
            if (options.onDisplayText && displayText) {
                options.onDisplayText(displayText, translatedText !== null);
            }
            
            if (!settings.useBuiltIn && hasExternalTTS) {
                return await this.speakWithExternalAPI(text, settings);
            }
            
            if (support.tts && (settings.useBuiltIn || !hasExternalTTS)) {
                return await BuiltInSpeechService.speak(text, {
                    lang: ttsLang || settings.sttLanguage || 'zh-TW',
                    voice: settings.builtInVoice ? 
                           BuiltInSpeechService.getVoices().find(v => v.name === settings.builtInVoice) : 
                           null,
                    rate: settings.ttsSpeed || 1.0
                });
            }
            
            if (hasExternalTTS) {
                return await this.speakWithExternalAPI(text, settings);
            }
            
            throw new Error('沒有可用的語音合成服務');
        },
        
        async speakWithExternalAPI(text, settings) {
            try {
                const response = await fetch(settings.ttsApiUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${settings.ttsApiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: settings.ttsModel || 'tts-1',
                        voice: settings.ttsVoice || 'alloy',
                        input: text,
                        speed: settings.ttsSpeed || 1.0
                    })
                });
                
                if (!response.ok) throw new Error(`TTS HTTP ${response.status}`);
                
                const audioBlob = await response.blob();
                const audioUrl = URL.createObjectURL(audioBlob);
                const audio = new Audio(audioUrl);
                
                await new Promise((resolve, reject) => {
                    audio.onended = () => {
                        URL.revokeObjectURL(audioUrl);
                        resolve();
                    };
                    audio.onerror = () => {
                        URL.revokeObjectURL(audioUrl);
                        reject(new Error('Audio playback error'));
                    };
                    audio.play().catch(reject);
                });
            } catch (err) {
                console.error('External TTS Error:', err);
                throw err;
            }
        },
        
        stopAll() {
            BuiltInSpeechService.stopRecognition();
            BuiltInSpeechService.stopSpeaking();
        },
        
        getAvailableVoices() {
            return BuiltInSpeechService.getVoices();
        },
        
        getChineseVoices() {
            return BuiltInSpeechService.getChineseVoices();
        },
        
        isAvailable() {
            const support = BuiltInSpeechService.isSupported();
            const settings = getVoiceSettings();
            const hasExternal = !!(settings.sttApiUrl && settings.sttApiKey) || 
                               !!(settings.ttsApiUrl && settings.ttsApiKey);
            const hasTransformers = TransformersWhisperService.isAvailable();
            
            return {
                stt: support.stt || hasExternal || hasTransformers,
                tts: support.tts || hasExternal,
                builtInSTT: support.stt,
                builtInTTS: support.tts,
                transformersSTT: hasTransformers,
                external: hasExternal
            };
        },
        
        async initTransformers(onProgress) {
            return await TransformersWhisperService.initialize(onProgress);
        }
    };

    const checkVoiceSettingsReady = () => {
        const availability = UnifiedSpeechService.isAvailable();
        return availability.stt || availability.tts;
    };

    const CHAR_VIEWER_KEY = 'sx_char_viewer_mode';
    const CHAR_ACTIVE_KEY = 'sx_char_active_account';

    const appNames = {
        facebook: 'Facebook',
        'facebook-settings': 'Facebook 設定',
        instagram: 'Instagram',
        twitter: 'Twitter',
        weverse: 'Weverse',
        kakaopay: 'KakaoPay',
        weather: '天氣',
        music: '音樂',
        chrome: 'Chrome',
        album: '相簿',
        diary: '日記',
        notes: '備忘錄',
        settings: '設定'
    };

    let selectedEnvelopeStyle = 'default';
    let customEnvelopeImage = '';
    let currentDiaryContent = '';

    const openDiaryPanel = () => {
        if (diaryPanel) {
            diaryPanel.classList.add('active');
        }
        if (diaryTimeInput) {
            const settings = getDiarySettings();
            diaryTimeInput.value = settings.defaultTime;
        }
        if (diaryDateInput) {
            diaryDateInput.value = getTodayDateString();
        }
        if (diaryPreview) {
            diaryPreview.textContent = '';
        }
        currentDiaryContent = '';
        plusMenu?.classList.remove('open');
    };

    const closeDiaryPanel = () => {
        diaryPanel?.classList.remove('active');
    };

    const handleGenerateDiary = () => {
        const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
        const charName = charConfig?.name || getActiveConfig().name || 'AI 助理';
        const userName = userConfig?.name || localStorage.getItem('sx_user_name') || '我';
        
        currentDiaryContent = generateDiaryContent(history, charName, userName);
        
        if (diaryPreview) {
            const time = diaryTimeInput?.value || '22:00';
            const date = diaryDateInput?.value || getTodayDateString();
            diaryPreview.innerHTML = `<strong>${date} ${time}</strong>\n\n${currentDiaryContent}`;
        }
    };

    const handleSaveDiary = () => {
        if (!currentDiaryContent) {
            handleGenerateDiary();
        }
        
        const date = diaryDateInput?.value || getTodayDateString();
        const time = diaryTimeInput?.value || '22:00';
        
        const diaries = getDiaries();
        const existingIndex = diaries.findIndex(d => d.date === date);
        
        const diaryEntry = {
            id: `diary_${Date.now()}`,
            date,
            time,
            content: currentDiaryContent,
            charName: charConfig?.name || getActiveConfig().name || 'AI 助理',
            createdAt: Date.now()
        };
        
        if (existingIndex !== -1) {
            diaries[existingIndex] = diaryEntry;
        } else {
            diaries.unshift(diaryEntry);
        }
        
        saveDiaries(diaries);
        closeDiaryPanel();
        alert('日記已儲存！');
    };

    const openCheckPhonePanel = () => {
        if (checkPhonePanel) {
            checkPhonePanel.classList.add('active');
        }
        const charName = charConfig?.name || getActiveConfig().name || 'AI 助理';
        if (checkPhoneCharName) {
            checkPhoneCharName.textContent = `${charName} 的手機`;
        }
        plusMenu?.classList.remove('open');
    };

    const closeCheckPhonePanel = () => {
        checkPhonePanel?.classList.remove('active');
        closeCharAppViewer();
    };

    const openCharApp = (appId) => {
        if (!charAppViewer || !charAppFrame) return;
        
        const charName = charConfig?.name || getActiveConfig().name || 'AI 助理';
        const appName = appNames[appId] || appId;
        
        if (charAppTitle) {
            charAppTitle.textContent = `${charName} 的${appName}`;
        }
        
        localStorage.setItem(CHAR_VIEWER_KEY, '1');
        localStorage.setItem(CHAR_ACTIVE_KEY, charName);
        
        let appUrl;
        if (appId === 'facebook-settings') {
            appUrl = `../facebook-settings/facebook-settings.html?charView=1&charName=${encodeURIComponent(charName)}`;
        } else {
            appUrl = `../${appId}/${appId}.html?charView=1&charName=${encodeURIComponent(charName)}`;
        }
        charAppFrame.src = appUrl;
        
        charAppViewer.classList.add('active');
        checkPhonePanel?.classList.remove('active');
    };

    const closeCharAppViewer = () => {
        if (!charAppViewer) return;
        charAppViewer.classList.remove('active');
        if (charAppFrame) {
            charAppFrame.src = '';
        }
        localStorage.removeItem(CHAR_VIEWER_KEY);
    };

    const handlePhoneAppClick = (e) => {
        const appItem = e.target.closest('.phone-app-item');
        if (!appItem) return;
        
        const appId = appItem.dataset.app;
        if (appId) {
            openCharApp(appId);
        }
    };

    diaryCancelBtn?.addEventListener('click', closeDiaryPanel);
    diaryGenerateBtn?.addEventListener('click', handleSaveDiary);
    checkPhoneCloseBtn?.addEventListener('click', closeCheckPhonePanel);
    checkPhoneCloseHeader?.addEventListener('click', closeCheckPhonePanel);
    backToPhoneBtn?.addEventListener('click', () => {
        closeCharAppViewer();
        checkPhonePanel?.classList.add('active');
    });

    diaryPanel?.addEventListener('click', (e) => {
        if (e.target === diaryPanel) closeDiaryPanel();
    });

    checkPhonePanel?.addEventListener('click', (e) => {
        if (e.target === checkPhonePanel) closeCheckPhonePanel();
    });

    checkPhoneApps?.addEventListener('click', handlePhoneAppClick);

    const openInnerVoicePanel = () => {
        if (innerVoicePanel) {
            innerVoicePanel.classList.add('active');
        }
        plusMenu?.classList.remove('open');
        generateInnerVoice();
    };

    const closeInnerVoicePanel = () => {
        innerVoicePanel?.classList.remove('active');
    };

    const assembleInnerVoicePrompt = () => {
        const currentChars = JSON.parse(localStorage.getItem('sx_masks') || '[]');
        const activeChar = currentChars[0] || {};
        const charName = activeChar.name || 'AI 助理';
        const personality = activeChar.personality || '友善';
        const background = activeChar.background || '';
        
        const userName = localStorage.getItem('sx_user_name') || 'User';
        const userBio = document.getElementById('set-user-background')?.value || '';
        
        const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
        const recentHistory = history.slice(-10);
        const historyText = recentHistory.map(m => {
            const role = m.role === 'user' ? userName : charName;
            const content = String(m.content || '').replace(/<[^>]*>/g, '').substring(0, 200);
            return `${role}: ${content}`;
        }).join('\n');
        
        const lastCharMsg = [...history].reverse().find(m => m.role === 'assistant');
        const lastCharContent = lastCharMsg ? String(lastCharMsg.content || '').replace(/<[^>]*>/g, '') : '';
        
        const worldbookData = getWorldbookData();
        const dynamicWI = WorldInfoEngine.scanAndGetContent(lastCharContent, worldbookData);
        
        return `# 角色設定
- 名字: ${charName}
- 性格: ${personality}
- 背景: ${background}

# 用戶資訊
- 名字: ${userName}
- 背景: ${userBio}

# 世界書相關內容
${dynamicWI || '無'}

# 最近對話記錄
${historyText || '無'}

# 角色最後說的話
${lastCharContent || '（尚未有對話）'}

# 任務說明
請以第一人稱視角，撰寫 ${charName} 在說出最後那句話時的內心獨白。

要求：
1. 使用第一人稱「我」來敘述
2. 字數不少於 300 字
3. 要展現角色內心真實的想法和情感
4. 可以包含對 ${userName} 的觀察和感受
5. 要符合角色的性格設定
6. 可以透露一些表面話語背後的深層想法
7. 語言風格要與角色性格一致

請直接開始內心獨白，不需要任何開頭或說明：`;
    };

    const generateInnerVoice = async () => {
        if (!innerVoiceLoading || !innerVoiceContent) return;
        
        innerVoiceLoading.classList.add('active');
        innerVoiceContent.innerHTML = '<div class="inner-voice-empty">正在生成...</div>';
        
        try {
            const prompt = assembleInnerVoicePrompt();
            const payload = [
                { role: 'system', content: '你是一位擅長描寫角色內心戲的作家。請用細膩的筆觸，以第一人稱視角描寫角色的內心獨白。' },
                { role: 'user', content: prompt }
            ];
            
            const apis = JSON.parse(localStorage.getItem('api_configs') || '[]');
            const config = apis[0];
            
            if (!config || !config.url) {
                innerVoiceContent.innerHTML = '<div class="inner-voice-empty">請先設定 API</div>';
                innerVoiceLoading.classList.remove('active');
                return;
            }
            
            let targetUrl = config.url.endsWith('/chat/completions') 
                ? config.url 
                : config.url.replace(/\/$/, '') + '/chat/completions';
            
            const response = await fetch(targetUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': config.key ? `Bearer ${config.key}` : ''
                },
                body: JSON.stringify({
                    model: config.model || 'gpt-3.5-turbo',
                    messages: payload,
                    temperature: 0.9,
                    max_tokens: 800
                })
            });
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error.message);
            }
            
            const innerVoiceText = data.choices?.[0]?.message?.content || '生成失敗';
            innerVoiceContent.innerHTML = `<div class="inner-voice-text">${innerVoiceText}</div>`;
            
        } catch (err) {
            innerVoiceContent.innerHTML = `<div class="inner-voice-empty">生成失敗：${err.message}</div>`;
        } finally {
            innerVoiceLoading.classList.remove('active');
        }
    };

    innerVoiceCloseBtn?.addEventListener('click', closeInnerVoicePanel);
    innerVoiceRegenBtn?.addEventListener('click', generateInnerVoice);

    innerVoicePanel?.addEventListener('click', (e) => {
        if (e.target === innerVoicePanel) closeInnerVoicePanel();
    });

    const openVoiceCallPanel = () => {
        if (!voiceCallPanel) return;
        voiceCallPanel.classList.add('active');
        plusMenu?.classList.remove('open');
        
        const isReady = checkVoiceSettingsReady();
        if (voiceCallSettingsHint) {
            voiceCallSettingsHint.classList.toggle('active', !isReady);
        }
        if (voiceCallStartBtn) {
            voiceCallStartBtn.disabled = !isReady;
        }
        
        resetCallUI();
    };

    const closeVoiceCallPanel = () => {
        if (callState !== 'idle') {
            endCall();
        }
        voiceCallPanel?.classList.remove('active');
    };

    const voiceMessagePanel = document.getElementById('voice-message-panel');
    const voiceRecordBtn = document.getElementById('voice-record-btn');
    const voiceRecordStatus = document.getElementById('voice-record-status');
    const voiceRecordHint = document.getElementById('voice-record-hint');
    const recordTimeEl = document.getElementById('record-time');
    const voiceRecordPreview = document.getElementById('voice-record-preview');
    const previewTranscriptText = document.getElementById('preview-transcript-text');
    const previewPlayBtn = document.getElementById('preview-play-btn');
    const previewDurationEl = document.getElementById('preview-duration');
    const voiceCancelBtn = document.getElementById('voice-cancel-btn');
    const voiceSendBtn = document.getElementById('voice-send-btn');
    const voiceMessageCloseBtn = document.getElementById('voice-message-close');
    const voiceMsgGotoSettings = document.getElementById('voice-msg-goto-settings');
    const voiceMessageSettingsHint = document.getElementById('voice-message-settings-hint');
    const textToVoiceText = document.getElementById('text-to-voice-text');
    const showTextBubble = document.getElementById('show-text-bubble');
    const textVoiceCancelBtn = document.getElementById('text-voice-cancel-btn');
    const textVoiceSendBtn = document.getElementById('text-voice-send-btn');

    let voiceMsgRecorder = null;
    let voiceMsgChunks = [];
    let voiceMsgStartTime = 0;
    let voiceMsgTimerInterval = null;
    let voiceMsgAudioBlob = null;
    let voiceMsgTranscript = '';
    let voiceMsgPreviewAudio = null;

    const openVoiceMessagePanel = () => {
        if (!voiceMessagePanel) return;
        voiceMessagePanel.classList.add('active');
        plusMenu?.classList.remove('open');
        
        const availability = UnifiedSpeechService.isAvailable();
        const settings = getVoiceSettings();
        
        const hasAnyService = availability.stt || availability.tts;
        
        if (voiceMessageSettingsHint) {
            voiceMessageSettingsHint.classList.toggle('active', !hasAnyService);
            
            if (!hasAnyService) {
                const hintSpan = voiceMessageSettingsHint.querySelector('span');
                if (hintSpan) {
                    hintSpan.textContent = '此瀏覽器不支援語音功能，請使用 Chrome/Edge 或設定外部 API';
                }
            } else if (settings.useTransformers && availability.transformersSTT) {
                const hintSpan = voiceMessageSettingsHint.querySelector('span');
                if (hintSpan) {
                    hintSpan.textContent = '使用 Transformers.js Whisper 本機運算（首次需下載模型）';
                    voiceMessageSettingsHint.classList.add('active');
                    voiceMessageSettingsHint.style.background = 'rgba(125, 231, 255, 0.15)';
                    voiceMessageSettingsHint.style.borderColor = 'rgba(125, 231, 255, 0.3)';
                }
            } else if (availability.builtInSTT || availability.builtInTTS) {
                const hintSpan = voiceMessageSettingsHint.querySelector('span');
                if (hintSpan && !availability.external) {
                    hintSpan.textContent = '使用瀏覽器內建語音功能（可在設定中切換）';
                    voiceMessageSettingsHint.classList.add('active');
                    voiceMessageSettingsHint.style.background = 'rgba(125, 231, 255, 0.15)';
                    voiceMessageSettingsHint.style.borderColor = 'rgba(125, 231, 255, 0.3)';
                }
            }
        }
        
        if (voiceRecordBtn) {
            voiceRecordBtn.disabled = !availability.stt;
        }
        
        resetVoiceMessagePanel();
    };

    const closeVoiceMessagePanel = () => {
        stopVoiceMsgRecording();
        voiceMessagePanel?.classList.remove('active');
        voiceMessagePanel?.classList.remove('recording');
        resetVoiceMessagePanel();
    };

    const resetVoiceMessagePanel = () => {
        voiceMsgRecorder = null;
        voiceMsgChunks = [];
        voiceMsgStartTime = 0;
        voiceMsgAudioBlob = null;
        voiceMsgTranscript = '';
        
        if (voiceMsgTimerInterval) {
            clearInterval(voiceMsgTimerInterval);
            voiceMsgTimerInterval = null;
        }
        
        if (voiceMsgPreviewAudio) {
            voiceMsgPreviewAudio.pause();
            voiceMsgPreviewAudio = null;
        }
        
        if (recordTimeEl) recordTimeEl.textContent = '00:00';
        if (voiceRecordHint) voiceRecordHint.textContent = '點擊麥克風開始錄音';
        if (voiceRecordBtn) {
            voiceRecordBtn.classList.remove('recording');
            voiceRecordBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        }
        if (voiceRecordPreview) voiceRecordPreview.classList.add('hidden');
        if (previewTranscriptText) previewTranscriptText.textContent = '';
        if (previewDurationEl) previewDurationEl.textContent = '00:00';
        if (textToVoiceText) textToVoiceText.value = '';
        
        voiceMessagePanel?.classList.remove('recording');
    };

    const startVoiceMsgRecording = async () => {
        const availability = UnifiedSpeechService.isAvailable();
        
        if (!availability.stt) {
            alert('沒有可用的語音辨識服務。請在 Settings 啟用 Transformers.js 或設定 STT API。');
            return;
        }

        const support = BuiltInSpeechService.isSupported();
        const settings = getVoiceSettings();
        
        if (settings.useTransformers && availability.transformersSTT) {
            startMediaRecorderVoice(true);
        } else if (support.stt && settings.useBuiltIn) {
            startBuiltInVoiceRecognition();
        } else if (availability.transformersSTT) {
            startMediaRecorderVoice(true);
        } else {
            startMediaRecorderVoice(false);
        }
    };

    const startBuiltInVoiceRecognition = async () => {
        voiceMessagePanel?.classList.add('recording');
        if (voiceRecordBtn) {
            voiceRecordBtn.classList.add('recording');
            voiceRecordBtn.innerHTML = '<i class="fas fa-stop"></i>';
        }
        if (voiceRecordHint) voiceRecordHint.textContent = '請說話...點擊停止';
        
        voiceMsgStartTime = Date.now();
        
        voiceMsgTimerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - voiceMsgStartTime) / 1000);
            if (recordTimeEl) {
                recordTimeEl.textContent = formatTime(elapsed);
            }
        }, 1000);
        
        try {
            const transcript = await BuiltInSpeechService.startRecognition({
                lang: getVoiceSettings().sttLanguage || 'zh-TW',
                continuous: false
            });
            
            stopBuiltInVoiceRecognition();
            
            const duration = Math.floor((Date.now() - voiceMsgStartTime) / 1000);
            voiceMsgTranscript = transcript || '';
            voiceMsgAudioBlob = null;
            
            showVoiceMsgPreview(duration, voiceMsgTranscript);
            
        } catch (err) {
            stopBuiltInVoiceRecognition();
            alert('語音辨識失敗：' + err.message);
        }
    };

    const stopBuiltInVoiceRecognition = () => {
        BuiltInSpeechService.stopRecognition();
        
        if (voiceMsgTimerInterval) {
            clearInterval(voiceMsgTimerInterval);
            voiceMsgTimerInterval = null;
        }
        
        voiceMessagePanel?.classList.remove('recording');
        if (voiceRecordBtn) {
            voiceRecordBtn.classList.remove('recording');
            voiceRecordBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        }
        if (voiceRecordHint) voiceRecordHint.textContent = '處理中...';
    };

    const startMediaRecorderVoice = async (useTransformers = false) => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            voiceMsgChunks = [];
            voiceMsgStartTime = Date.now();
            
            const options = { mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4' };
            voiceMsgRecorder = new MediaRecorder(stream, options);
            
            voiceMsgRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) voiceMsgChunks.push(e.data);
            };
            
            voiceMsgRecorder.onstop = async () => {
                stream.getTracks().forEach(track => track.stop());
                
                voiceMsgAudioBlob = new Blob(voiceMsgChunks, { type: options.mimeType });
                const duration = Math.floor((Date.now() - voiceMsgStartTime) / 1000);
                
                if (voiceRecordHint) voiceRecordHint.textContent = '辨識中...';
                
                try {
                    const transcript = await UnifiedSpeechService.recognizeSpeech({ audioBlob: voiceMsgAudioBlob });
                    voiceMsgTranscript = transcript || '';
                } catch (err) {
                    console.error('STT Error:', err);
                    voiceMsgTranscript = '';
                }
                
                showVoiceMsgPreview(duration, voiceMsgTranscript);
            };
            
            voiceMsgRecorder.start();
            
            voiceMessagePanel?.classList.add('recording');
            if (voiceRecordBtn) {
                voiceRecordBtn.classList.add('recording');
                voiceRecordBtn.innerHTML = '<i class="fas fa-stop"></i>';
            }
            if (voiceRecordHint) {
                voiceRecordHint.textContent = useTransformers ? '錄音中（將使用 Whisper 辨識）...' : '錄音中...點擊停止';
            }
            
            voiceMsgTimerInterval = setInterval(() => {
                const elapsed = Math.floor((Date.now() - voiceMsgStartTime) / 1000);
                if (recordTimeEl) {
                    recordTimeEl.textContent = formatTime(elapsed);
                }
            }, 1000);
            
        } catch (err) {
            alert('無法啟動麥克風：' + err.message);
        }
    };

    const stopVoiceMsgRecording = () => {
        const support = BuiltInSpeechService.isSupported();
        const settings = getVoiceSettings();
        
        if (support.stt && (settings.useBuiltIn || !(settings.sttApiUrl && settings.sttApiKey))) {
            stopBuiltInVoiceRecognition();
            return;
        }
        
        if (voiceMsgRecorder && voiceMsgRecorder.state === 'recording') {
            voiceMsgRecorder.stop();
        }
        
        if (voiceMsgTimerInterval) {
            clearInterval(voiceMsgTimerInterval);
            voiceMsgTimerInterval = null;
        }
        
        voiceMessagePanel?.classList.remove('recording');
        if (voiceRecordBtn) {
            voiceRecordBtn.classList.remove('recording');
            voiceRecordBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        }
        if (voiceRecordHint) voiceRecordHint.textContent = '處理中...';
    };

    const sendVoiceMsgToSTT = async (audioBlob, settings) => {
        try {
            const formData = new FormData();
            formData.append('file', audioBlob, 'voice_message.webm');
            formData.append('model', settings.sttModel || 'whisper-1');
            if (settings.sttLanguage) {
                formData.append('language', settings.sttLanguage);
            }
            
            const response = await fetch(settings.sttApiUrl, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${settings.sttApiKey}` },
                body: formData
            });
            
            const result = await response.json();
            return result.text || null;
        } catch (err) {
            console.error('STT Error:', err);
            return null;
        }
    };

    const showVoiceMsgPreview = (duration, transcript) => {
        if (voiceRecordPreview) voiceRecordPreview.classList.remove('hidden');
        if (previewDurationEl) previewDurationEl.textContent = formatTime(duration);
        if (previewTranscriptText) {
            previewTranscriptText.textContent = transcript || '（無法辨識語音內容）';
        }
        if (voiceRecordHint) voiceRecordHint.textContent = '錄音完成';
    };

    const playVoiceMsgPreview = () => {
        if (!voiceMsgAudioBlob) return;
        
        if (voiceMsgPreviewAudio) {
            voiceMsgPreviewAudio.pause();
            voiceMsgPreviewAudio = null;
            if (previewPlayBtn) previewPlayBtn.innerHTML = '<i class="fas fa-play"></i>';
            return;
        }
        
        const url = URL.createObjectURL(voiceMsgAudioBlob);
        voiceMsgPreviewAudio = new Audio(url);
        
        voiceMsgPreviewAudio.onended = () => {
            URL.revokeObjectURL(url);
            voiceMsgPreviewAudio = null;
            if (previewPlayBtn) previewPlayBtn.innerHTML = '<i class="fas fa-play"></i>';
        };
        
        voiceMsgPreviewAudio.play();
        if (previewPlayBtn) previewPlayBtn.innerHTML = '<i class="fas fa-pause"></i>';
    };

    const sendVoiceMessage = async () => {
        const duration = Math.floor((Date.now() - voiceMsgStartTime) / 1000);
        const transcript = voiceMsgTranscript;
        
        let audioDataUrl = null;
        if (voiceMsgAudioBlob) {
            audioDataUrl = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.readAsDataURL(voiceMsgAudioBlob);
            });
        }
        
        const voiceBubbleHtml = `
            <div class="voice-bubble" ${audioDataUrl ? `data-audio="${audioDataUrl}"` : ''} data-duration="${duration}" data-transcript="${transcript || ''}">
                <button class="voice-bubble-play" onclick="playVoiceBubble(this)"><i class="fas fa-play"></i></button>
                <div class="voice-bubble-info">
                    <div class="voice-bubble-duration">${formatTime(duration)}</div>
                    ${transcript ? `<div class="voice-bubble-text">${transcript}</div>` : ''}
                </div>
            </div>
        `;
        
        appendMsg('mine', voiceBubbleHtml);
        
        const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
        const contentText = transcript || '[語音訊息]';
        history.push({ role: 'user', content: contentText });
        localStorage.setItem('sx_chat_history', JSON.stringify(history));
        
        const activeId = getActiveChatId();
        if (activeId) {
            const sessions = loadChatSessions();
            const target = sessions.find(s => s.id === activeId);
            if (target) {
                target.history = history;
                saveChatSessions(sessions);
            }
        }
        
        closeVoiceMessagePanel();
        
        const charReply = await getAIReplyForVoice(contentText);
        if (charReply) {
            appendMsg('other', charReply);
            const updatedHistory = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
            updatedHistory.push({ role: 'assistant', content: charReply });
            localStorage.setItem('sx_chat_history', JSON.stringify(updatedHistory));
            if (activeId) {
                const sessions = loadChatSessions();
                const target = sessions.find(s => s.id === activeId);
                if (target) {
                    target.history = updatedHistory;
                    saveChatSessions(sessions);
                }
            }
        }
    };

    const sendTextToVoiceMessage = async () => {
        const text = textToVoiceText?.value?.trim();
        if (!text) return;
        
        const settings = getVoiceSettings();
        const showText = showTextBubble?.checked;
        const availability = UnifiedSpeechService.isAvailable();
        
        let audioDataUrl = null;
        let duration = Math.ceil(text.length * 0.15);
        
        if (availability.tts && !settings.useBuiltIn) {
            try {
                const response = await fetch(settings.ttsApiUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${settings.ttsApiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: settings.ttsModel || 'tts-1',
                        voice: settings.ttsVoice || 'alloy',
                        input: text,
                        speed: settings.ttsSpeed || 1.0
                    })
                });
                
                if (response.ok) {
                    const audioBlob = await response.blob();
                    audioDataUrl = await new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result);
                        reader.readAsDataURL(audioBlob);
                    });
                }
            } catch (err) {
                console.warn('External TTS Error:', err);
            }
        }
        
        const voiceBubbleHtml = `
            <div class="voice-bubble" ${audioDataUrl ? `data-audio="${audioDataUrl}"` : ''} data-duration="${duration}" data-transcript="${text}" data-use-builtin="${settings.useBuiltIn && availability.builtInTTS}">
                <button class="voice-bubble-play" onclick="playVoiceBubble(this)"><i class="fas fa-play"></i></button>
                <div class="voice-bubble-info">
                    <div class="voice-bubble-duration">${formatTime(duration)}</div>
                    ${showText ? `<div class="voice-bubble-text">${text}</div>` : ''}
                </div>
            </div>
        `;
        
        appendMsg('mine', voiceBubbleHtml);
        
        const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
        history.push({ role: 'user', content: text });
        localStorage.setItem('sx_chat_history', JSON.stringify(history));
        
        const activeId = getActiveChatId();
        if (activeId) {
            const sessions = loadChatSessions();
            const target = sessions.find(s => s.id === activeId);
            if (target) {
                target.history = history;
                saveChatSessions(sessions);
            }
        }
        
        closeVoiceMessagePanel();
        
        const charReply = await getAIReplyForVoice(text);
        if (charReply) {
            appendMsg('other', charReply);
            const updatedHistory = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
            updatedHistory.push({ role: 'assistant', content: charReply });
            localStorage.setItem('sx_chat_history', JSON.stringify(updatedHistory));
            if (activeId) {
                const sessions = loadChatSessions();
                const target = sessions.find(s => s.id === activeId);
                if (target) {
                    target.history = updatedHistory;
                    saveChatSessions(sessions);
                }
            }
        }
    };

    const getAIReplyForVoice = async (userInput) => {
        try {
            const systemPrompt = await ChatEngine.assembleSystemPrompt(userInput);
            const payload = [
                { role: 'system', content: systemPrompt },
                ...ChatEngine.getHistorySlice()
            ];
            return await callAIAPI(payload);
        } catch (err) {
            console.warn('AI Reply Error:', err);
            return null;
        }
    };

    window.playVoiceBubble = async (btn) => {
        const bubble = btn.closest('.voice-bubble');
        if (!bubble) return;
        
        const audioUrl = bubble.dataset.audio;
        const transcript = bubble.dataset.transcript || '';
        const useBuiltIn = bubble.dataset.useBuiltin === 'true';
        
        if (bubble.dataset.playing === 'true') {
            if (bubble._audio) {
                bubble._audio.pause();
                bubble._audio.currentTime = 0;
            }
            BuiltInSpeechService.stopSpeaking();
            bubble.dataset.playing = 'false';
            btn.innerHTML = '<i class="fas fa-play"></i>';
            return;
        }
        
        if (audioUrl) {
            const audio = new Audio(audioUrl);
            bubble._audio = audio;
            bubble.dataset.playing = 'true';
            btn.innerHTML = '<i class="fas fa-pause"></i>';
            
            audio.onended = () => {
                bubble.dataset.playing = 'false';
                btn.innerHTML = '<i class="fas fa-play"></i>';
            };
            
            audio.play().catch(err => {
                console.error('Audio play error:', err);
                bubble.dataset.playing = 'false';
                btn.innerHTML = '<i class="fas fa-play"></i>';
            });
        } else if (useBuiltIn && transcript) {
            bubble.dataset.playing = 'true';
            btn.innerHTML = '<i class="fas fa-pause"></i>';
            
            try {
                await BuiltInSpeechService.speak(transcript);
            } catch (err) {
                console.error('Built-in TTS error:', err);
            }
            
            bubble.dataset.playing = 'false';
            btn.innerHTML = '<i class="fas fa-play"></i>';
        } else if (transcript) {
            bubble.dataset.playing = 'true';
            btn.innerHTML = '<i class="fas fa-pause"></i>';
            
            try {
                await UnifiedSpeechService.speakText(transcript);
            } catch (err) {
                console.error('TTS error:', err);
            }
            
            bubble.dataset.playing = 'false';
            btn.innerHTML = '<i class="fas fa-play"></i>';
        } else {
            alert('此語音訊息無法播放');
        }
    };

    voiceRecordBtn?.addEventListener('click', () => {
        if (voiceMsgRecorder && voiceMsgRecorder.state === 'recording') {
            stopVoiceMsgRecording();
        } else {
            startVoiceMsgRecording();
        }
    });

    previewPlayBtn?.addEventListener('click', playVoiceMsgPreview);
    voiceCancelBtn?.addEventListener('click', resetVoiceMessagePanel);
    voiceSendBtn?.addEventListener('click', sendVoiceMessage);
    voiceMessageCloseBtn?.addEventListener('click', closeVoiceMessagePanel);
    textVoiceCancelBtn?.addEventListener('click', closeVoiceMessagePanel);
    textVoiceSendBtn?.addEventListener('click', sendTextToVoiceMessage);

    voiceMsgGotoSettings?.addEventListener('click', () => {
        closeVoiceMessagePanel();
        window.parent?.postMessage({ type: 'openApp', appId: 'settings' }, '*');
    });

    voiceMessagePanel?.addEventListener('click', (e) => {
        if (e.target === voiceMessagePanel) {
            closeVoiceMessagePanel();
        }
    });

    document.querySelectorAll('.voice-msg-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.voice-msg-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.voice-msg-panel').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            const panelId = tab.dataset.tab;
            document.getElementById(panelId)?.classList.add('active');
        });
    });

    const resetCallUI = () => {
        callState = 'idle';
        callSeconds = 0;
        if (callTimer) callTimer.textContent = '00:00';
        if (callStatusText) callStatusText.textContent = '準備中...';
        if (callStatusIcon) {
            callStatusIcon.className = 'call-status-icon';
            callStatusIcon.innerHTML = '<i class="fas fa-phone"></i>';
        }
        if (voiceCallVisualizer) voiceCallVisualizer.classList.remove('active');
        if (voiceCallStartBtn) voiceCallStartBtn.classList.remove('hidden');
        if (voiceCallEndBtn) voiceCallEndBtn.classList.add('hidden');
        if (voiceCallTranscript) {
            voiceCallTranscript.innerHTML = '<div class="transcript-empty">通話內容將顯示在這裡</div>';
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const startCall = async () => {
        const settings = getVoiceSettings();
        if (!settings.sttApiUrl || !settings.sttApiKey || !settings.ttsApiUrl || !settings.ttsApiKey) {
            alert('請先在 Settings 設定 STT/TTS 服務');
            return;
        }

        callState = 'calling';
        callStartTime = Date.now();
        callTranscriptData = [];
        callTtsBlobs = [];
        if (callStatusText) callStatusText.textContent = '正在連接...';
        if (callStatusIcon) {
            callStatusIcon.className = 'call-status-icon calling';
            callStatusIcon.innerHTML = '<i class="fas fa-phone"></i>';
        }
        if (voiceCallStartBtn) voiceCallStartBtn.classList.add('hidden');
        if (voiceCallEndBtn) voiceCallEndBtn.classList.remove('hidden');

        try {
            mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioContext.createAnalyser();
            const source = audioContext.createMediaStreamSource(mediaStream);
            source.connect(analyser);
            analyser.fftSize = 256;

            callState = 'in-call';
            if (callStatusText) callStatusText.textContent = '通話中';
            if (callStatusIcon) {
                callStatusIcon.className = 'call-status-icon in-call';
                callStatusIcon.innerHTML = '<i class="fas fa-phone-alt"></i>';
            }
            if (voiceCallVisualizer) voiceCallVisualizer.classList.add('active');

            callTimerInterval = setInterval(() => {
                callSeconds++;
                if (callTimer) callTimer.textContent = formatTime(callSeconds);
            }, 1000);

            startListeningLoop();

        } catch (err) {
            alert('無法啟動麥克風：' + err.message);
            resetCallUI();
        }
    };

    const startListeningLoop = async () => {
        if (callState !== 'in-call' || !mediaStream) return;

        const settings = getVoiceSettings();
        const audioChunks = [];
        const recorder = new MediaRecorder(mediaStream);
        
        recorder.ondataavailable = (e) => audioChunks.push(e.data);
        
        recorder.onstop = async () => {
            if (callState !== 'in-call') return;
            
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            const userText = await sendToSTT(audioBlob, settings);
            
            if (userText && userText.trim()) {
                addTranscript('user', userText);
                await processUserSpeech(userText);
            }

            if (callState === 'in-call') {
                setTimeout(() => startListeningLoop(), 300);
            }
        };

        recorder.start();
        setTimeout(() => {
            if (recorder.state === 'recording') {
                recorder.stop();
            }
        }, 3000);
    };

    const sendToSTT = async (audioBlob, settings) => {
        if (settings.voiceProvider && settings.thirdPartyVoiceUrl && settings.thirdPartyVoiceKey) {
            return await sendToThirdPartySTT(audioBlob, settings);
        }
        return await sendToBasicSTT(audioBlob, settings);
    };

    const sendToBasicSTT = async (audioBlob, settings) => {
        if (!settings.sttApiUrl || !settings.sttApiKey) return null;
        
        const formData = new FormData();
        formData.append('file', audioBlob, 'speech.webm');
        formData.append('model', settings.sttModel || 'whisper-1');
        if (settings.sttLanguage) {
            formData.append('language', settings.sttLanguage);
        }

        try {
            const response = await fetch(settings.sttApiUrl, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${settings.sttApiKey}` },
                body: formData
            });
            const result = await response.json();
            return result.text || null;
        } catch (err) {
            console.error('STT Error:', err);
            return null;
        }
    };

    const sendToThirdPartySTT = async (audioBlob, settings) => {
        const baseUrl = settings.thirdPartyVoiceUrl.replace(/\/$/, '');
        const sttPath = settings.thirdPartySttPath || '/audio/transcriptions';
        let url = baseUrl + sttPath;

        const formData = new FormData();
        formData.append('file', audioBlob, 'speech.webm');

        const headers = { 'Authorization': `Bearer ${settings.thirdPartyVoiceKey}` };

        if (settings.voiceProvider === 'minimax' && settings.thirdPartyGroupId) {
            url = `${baseUrl}/audio/transcriptions?GroupId=${settings.thirdPartyGroupId}`;
            formData.append('model', settings.sttModel || 'speech-01');
        } else if (settings.voiceProvider === 'huggingface') {
            formData.delete('file');
            formData.append('audio', audioBlob, 'speech.webm');
        } else {
            formData.append('model', settings.sttModel || 'whisper-1');
            if (settings.sttLanguage) {
                formData.append('language', settings.sttLanguage);
            }
        }

        try {
            const response = await fetch(url, { method: 'POST', headers, body: formData });
            const result = await response.json();
            return result.text || result.transcription || result.result || null;
        } catch (err) {
            console.error('Third-party STT Error:', err);
            return null;
        }
    };

    const processUserSpeech = async (text) => {
        if (callState !== 'in-call') return;

        const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
        history.push({ role: 'user', content: text });
        localStorage.setItem('sx_chat_history', JSON.stringify(history));

        const settings = getVoiceSettings();
        const delay = (settings.voiceThinkDelay || 1.5) * 1000;
        
        await new Promise(resolve => setTimeout(resolve, delay));

        const apis = JSON.parse(localStorage.getItem('api_configs') || '[]');
        const config = apis[0];
        
        if (!config || !config.url) {
            addTranscript('char', '(未設定 API)');
            return;
        }

        try {
            const targetUrl = config.url.endsWith('/chat/completions') 
                ? config.url 
                : config.url.replace(/\/$/, '') + '/chat/completions';

            const currentChars = JSON.parse(localStorage.getItem('sx_masks') || '[]');
            const activeChar = currentChars[0] || {};
            const charName = activeChar.name || 'AI 助理';
            const systemPrompt = await ChatEngine.assembleSystemPrompt(text);

            const payload = [
                { role: 'system', content: systemPrompt },
                ...ChatEngine.getHistorySlice()
            ];

            const response = await fetch(targetUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': config.key ? `Bearer ${config.key}` : ''
                },
                body: JSON.stringify({
                    model: config.model || 'gpt-3.5-turbo',
                    messages: payload,
                    temperature: 0.8
                })
            });

            const data = await response.json();
            const reply = data.choices?.[0]?.message?.content || '...';
            
            history.push({ role: 'assistant', content: reply });
            localStorage.setItem('sx_chat_history', JSON.stringify(history));

            addTranscript('char', reply);

            if (settings.voiceAutoTts !== false) {
                await speakText(reply, settings);
            }

        } catch (err) {
            addTranscript('char', `(錯誤: ${err.message})`);
        }
    };

    const speakText = async (text, settings) => {
        if (settings.voiceProvider && settings.thirdPartyVoiceUrl && settings.thirdPartyVoiceKey) {
            return await speakTextThirdParty(text, settings);
        }
        return await speakTextBasic(text, settings);
    };

    const speakTextBasic = async (text, settings) => {
        if (!settings.ttsApiUrl || !settings.ttsApiKey) return;

        try {
            const response = await fetch(settings.ttsApiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${settings.ttsApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: settings.ttsModel || 'tts-1',
                    voice: settings.ttsVoice || 'alloy',
                    input: text,
                    speed: settings.ttsSpeed || 1.0
                })
            });

            if (!response.ok) throw new Error('TTS request failed');

            const audioBlob = await response.blob();
            callTtsBlobs.push(audioBlob);
            const audioUrl = URL.createObjectURL(audioBlob);
            const audio = new Audio(audioUrl);

            audio.onended = () => URL.revokeObjectURL(audioUrl);
            await audio.play();

        } catch (err) {
            console.error('TTS Error:', err);
        }
    };

    const speakTextThirdParty = async (text, settings) => {
        const baseUrl = settings.thirdPartyVoiceUrl.replace(/\/$/, '');
        const ttsPath = settings.thirdPartyTtsPath || '/text_to_speech';
        let url = baseUrl + ttsPath;

        const headers = {
            'Authorization': `Bearer ${settings.thirdPartyVoiceKey}`,
            'Content-Type': 'application/json'
        };

        let body = {};

        if (settings.voiceProvider === 'moss') {
            body = {
                text: text,
                speaker: settings.thirdPartyVoiceName || 'default'
            };
        } else if (settings.voiceProvider === 'minimax') {
            if (settings.thirdPartyGroupId) {
                url = `${baseUrl}/text_to_speech?GroupId=${settings.thirdPartyGroupId}`;
            }
            body = {
                text: text,
                voice_id: settings.thirdPartyVoiceName || 'male-qn-qingse',
                model: 'speech-01',
                audio_format: 'mp3'
            };
        } else if (settings.voiceProvider === 'huggingface') {
            body = { inputs: text };
        } else if (settings.thirdPartyRequestFormat === 'custom' && settings.customTtsBody) {
            try {
                const customStr = settings.customTtsBody
                    .replace(/\{\{TEXT\}\}/g, text)
                    .replace(/\{\{VOICE\}\}/g, settings.thirdPartyVoiceName || 'default');
                body = JSON.parse(customStr);
            } catch {
                body = { text, voice: settings.thirdPartyVoiceName || 'default' };
            }
        } else {
            body = {
                model: settings.ttsModel || 'tts-1',
                voice: settings.thirdPartyVoiceName || settings.ttsVoice || 'alloy',
                input: text,
                speed: settings.ttsSpeed || 1.0
            };
        }

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers,
                body: JSON.stringify(body)
            });

            if (!response.ok) throw new Error(`TTS HTTP ${response.status}`);

            let audioUrl;
            const audioFormat = settings.thirdPartyAudioFormat || 'binary';

            if (audioFormat === 'binary') {
                const audioBlob = await response.blob();
                callTtsBlobs.push(audioBlob);
                audioUrl = URL.createObjectURL(audioBlob);
            } else if (audioFormat === 'json_base64') {
                const data = await response.json();
                const audioData = getNestedValue(data, settings.audioResponsePath || 'data.audio');
                if (!audioData) throw new Error('No audio data in response');
                const binaryString = atob(audioData);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                }
                const audioBlob = new Blob([bytes], { type: 'audio/mp3' });
                callTtsBlobs.push(audioBlob);
                audioUrl = URL.createObjectURL(audioBlob);
            } else if (audioFormat === 'json_url') {
                const data = await response.json();
                audioUrl = getNestedValue(data, settings.audioResponsePath || 'data.audio');
                if (!audioUrl) throw new Error('No audio URL in response');
            }

            const audio = new Audio(audioUrl);
            audio.onended = () => {
                if (audioFormat !== 'json_url') URL.revokeObjectURL(audioUrl);
            };
            await audio.play();

        } catch (err) {
            console.error('Third-party TTS Error:', err);
        }
    };

    const getNestedValue = (obj, path) => {
        if (!path) return obj;
        const keys = path.split('.');
        let result = obj;
        for (const key of keys) {
            if (result && typeof result === 'object' && key in result) {
                result = result[key];
            } else {
                return null;
            }
        }
        return result;
    };

    const addTranscript = (speaker, text) => {
        callTranscriptData.push({ role: speaker, text, timestamp: Date.now() });
        if (!voiceCallTranscript) return;
        
        const isEmpty = voiceCallTranscript.querySelector('.transcript-empty');
        if (isEmpty) isEmpty.remove();

        const charName = charConfig?.name || getActiveConfig().name || 'AI 助理';
        const userName = userConfig?.name || localStorage.getItem('sx_user_name') || '我';
        const displayName = speaker === 'user' ? userName : charName;

        const item = document.createElement('div');
        item.className = `transcript-item ${speaker}`;
        item.innerHTML = `<span class="transcript-label">${displayName}:</span>${text}`;
        voiceCallTranscript.appendChild(item);
        voiceCallTranscript.scrollTop = voiceCallTranscript.scrollHeight;
    };

    const saveInlineCallRecording = async () => {
        if (callTranscriptData.length === 0 && callTtsBlobs.length === 0) return;
        const RECORDINGS_KEY = 'sx_voice_call_recordings';
        const duration = callStartTime ? Math.floor((Date.now() - callStartTime) / 1000) : 0;
        const charName = charConfig?.name || getActiveConfig().name || '未知';

        let audioData = null;
        if (callTtsBlobs.length > 0) {
            try {
                const combined = new Blob(callTtsBlobs, { type: 'audio/webm' });
                audioData = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.onerror = () => resolve(null);
                    reader.readAsDataURL(combined);
                });
            } catch {}
        }

        const recording = {
            id: `rec-${Date.now()}`,
            charName,
            timestamp: callStartTime || Date.now(),
            duration,
            audioData,
            mimeType: 'audio/webm',
            transcript: callTranscriptData.slice()
        };

        let recordings = [];
        try {
            const raw = localStorage.getItem(RECORDINGS_KEY);
            recordings = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(recordings)) recordings = [];
        } catch { recordings = []; }

        recordings.unshift(recording);
        if (recordings.length > 100) recordings.pop();
        localStorage.setItem(RECORDINGS_KEY, JSON.stringify(recordings));

        callTranscriptData = [];
        callTtsBlobs = [];
    };

    const endCall = () => {
        callState = 'ended';
        
        if (callTimerInterval) {
            clearInterval(callTimerInterval);
            callTimerInterval = null;
        }

        if (mediaStream) {
            mediaStream.getTracks().forEach(track => track.stop());
            mediaStream = null;
        }

        if (audioContext) {
            audioContext.close();
            audioContext = null;
        }

        saveInlineCallRecording();

        if (callStatusText) callStatusText.textContent = '通話結束';
        if (callStatusIcon) {
            callStatusIcon.className = 'call-status-icon ended';
            callStatusIcon.innerHTML = '<i class="fas fa-phone-slash"></i>';
        }
        if (voiceCallVisualizer) voiceCallVisualizer.classList.remove('active');

        setTimeout(() => {
            resetCallUI();
        }, 2000);
    };

    const gotoSettings = () => {
        closeVoiceCallPanel();
        window.parent?.postMessage({ type: 'openApp', appId: 'settings' }, '*');
    };

    voiceCallStartBtn?.addEventListener('click', startCall);
    voiceCallEndBtn?.addEventListener('click', endCall);
    voiceGotoSettingsBtn?.addEventListener('click', gotoSettings);

    voiceCallPanel?.addEventListener('click', (e) => {
        if (e.target === voiceCallPanel) closeVoiceCallPanel();
    });

    const showEnvelopeStyleSection = () => {
        if (!envelopeStyleSection) return;
        const isEnvelope = transferTypeInput?.value === 'envelope';
        envelopeStyleSection.classList.toggle('hidden', !isEnvelope);
    };

    const handleEnvelopeStyleSelect = (styleItem) => {
        const allItems = envelopeStylesContainer?.querySelectorAll('.envelope-style-item');
        allItems?.forEach(item => item.classList.remove('selected'));
        styleItem.classList.add('selected');
        selectedEnvelopeStyle = styleItem.dataset.style || 'default';
        
        if (selectedEnvelopeStyle === 'custom') {
            envelopeCustomUpload?.classList.remove('hidden');
        } else {
            envelopeCustomUpload?.classList.add('hidden');
        }
    };

    const handleCustomEnvelopeUpload = (file) => {
        if (!file || !file.type.startsWith('image/')) return;
        if (file.size > 2 * 1024 * 1024) {
            alert('圖片大小請勿超過 2MB');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            customEnvelopeImage = reader.result;
            if (envelopeCustomPreview) {
                envelopeCustomPreview.innerHTML = `<img src="${customEnvelopeImage}" alt="自訂紅包封面">`;
                envelopeCustomPreview.classList.add('active');
            }
            const customPreview = envelopeStylesContainer?.querySelector('[data-style="custom"] .envelope-preview');
            if (customPreview) {
                customPreview.style.backgroundImage = `url('${customEnvelopeImage}')`;
                customPreview.classList.add('custom-image');
                customPreview.innerHTML = '';
            }
        };
        reader.readAsDataURL(file);
    };

    const getEnvelopeCardHtml = (flowLabel, amount, note, fromName, toName) => {
        let coverClass = selectedEnvelopeStyle;
        let coverStyle = '';
        let coverContent = '';
        
        if (selectedEnvelopeStyle === 'custom' && customEnvelopeImage) {
            coverClass = 'custom-image';
            coverStyle = `background-image: url('${customEnvelopeImage}');`;
            coverContent = '封';
        } else if (selectedEnvelopeStyle === 'default') {
            coverContent = '福';
        } else if (selectedEnvelopeStyle === 'gold') {
            coverContent = '發';
        } else if (selectedEnvelopeStyle === 'pink') {
            coverContent = '愛';
        }
        
        return `
            <div class="envelope-card">
                <div class="envelope-card-cover ${coverClass}" style="${coverStyle}">${coverContent}</div>
                <div class="envelope-card-info">
                    <div class="amount">${formatNTD(amount)}</div>
                    <div class="note">${note ? sanitizeText(note) : '恭喜發財'}</div>
                </div>
            </div>
        `;
    };

    const renderTransferWallets = () => {
        if (!transferWalletMount) return;
        const wallets = getChatWallets();
        const userName = sanitizeText(userConfig?.name || localStorage.getItem('sx_user_name') || '我');
        const charName = sanitizeText(charConfig?.name || getActiveConfig().name || 'AI 助理');
        transferWalletMount.innerHTML = `
            <div class="transfer-wallet">
                <div class="label">${userName} 錢包</div>
                <div class="value">${formatNTD(wallets.user)}</div>
            </div>
            <div class="transfer-wallet">
                <div class="label">${charName} 錢包</div>
                <div class="value">${formatNTD(wallets.char)}</div>
            </div>
        `;
    };

    const closeTransferPanel = () => {
        transferPanel?.classList.remove('active');
        selectedEnvelopeStyle = 'default';
        customEnvelopeImage = '';
        const allItems = envelopeStylesContainer?.querySelectorAll('.envelope-style-item');
        allItems?.forEach(item => item.classList.remove('selected'));
        const defaultItem = envelopeStylesContainer?.querySelector('[data-style="default"]');
        defaultItem?.classList.add('selected');
        envelopeCustomUpload?.classList.add('hidden');
        if (envelopeCustomPreview) {
            envelopeCustomPreview.innerHTML = '';
            envelopeCustomPreview.classList.remove('active');
        }
        const customPreview = envelopeStylesContainer?.querySelector('[data-style="custom"] .envelope-preview');
        if (customPreview) {
            customPreview.style.backgroundImage = '';
            customPreview.classList.remove('custom-image');
            customPreview.innerHTML = '<i class="fas fa-plus"></i>';
        }
    };

    const openTransferPanel = () => {
        renderTransferWallets();
        showEnvelopeStyleSection();
        transferPanel?.classList.add('active');
        plusMenu?.classList.remove('open');
    };

    transferTypeInput?.addEventListener('change', showEnvelopeStyleSection);

    envelopeStylesContainer?.addEventListener('click', (e) => {
        const styleItem = e.target.closest('.envelope-style-item');
        if (!styleItem) return;
        handleEnvelopeStyleSelect(styleItem);
    });

    envelopeCustomFile?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleCustomEnvelopeUpload(file);
        e.target.value = '';
    });

    const submitTransfer = () => {
        const flowType = transferTypeInput?.value || 'transfer';
        const direction = transferDirectionInput?.value || 'user_to_char';
        const amount = Math.floor(Number(transferAmountInput?.value || 0));
        const note = (transferNoteInput?.value || '').trim();
        if (!amount || amount <= 0) {
            alert('請輸入正確金額');
            return;
        }

        const wallets = getChatWallets();
        const payerKey = direction === 'user_to_char' ? 'user' : 'char';
        const receiverKey = payerKey === 'user' ? 'char' : 'user';
        if (wallets[payerKey] < amount) {
            alert('付款方餘額不足');
            return;
        }

        wallets[payerKey] -= amount;
        wallets[receiverKey] += amount;
        saveChatWallets(wallets);
        renderTransferWallets();

        const userName = userConfig?.name || localStorage.getItem('sx_user_name') || '我';
        const charName = charConfig?.name || getActiveConfig().name || 'AI 助理';
        const flowLabel = flowType === 'envelope' ? '紅包' : (flowType === 'request' ? '收款' : '轉帳');
        const fromName = direction === 'user_to_char' ? userName : charName;
        const toName = direction === 'user_to_char' ? charName : userName;

        let payCard;
        if (flowType === 'envelope') {
            payCard = getEnvelopeCardHtml(flowLabel, amount, note, fromName, toName);
        } else {
            payCard = `
                <div class="map-card">
                    <div class="map-info" style="font-weight:700;">💳 ${flowLabel}成功</div>
                    <div class="map-info">${sanitizeText(fromName)} -> ${sanitizeText(toName)}</div>
                    <div class="map-info">金額：${formatNTD(amount)}</div>
                    <div class="map-info">${note ? sanitizeText(note) : '無備註'}</div>
                </div>
            `;
        }

        const msgType = direction === 'user_to_char' ? 'mine' : 'other';
        appendMsg(msgType, payCard);
        appendHistoryAndSession(msgType === 'mine' ? 'user' : 'assistant', payCard);
        appendKakaoPayTransferRecord({ flowType, direction, amount, note, userName, charName });

        if (transferAmountInput) transferAmountInput.value = '';
        if (transferNoteInput) transferNoteInput.value = '';
        closeTransferPanel();
    };

    const renderEmojiButtons = (emojiList) => {
        if (!emojiRow) return;
        emojiRow.innerHTML = '';
        emojiList.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = item;
            btn.addEventListener('click', () => {
                appendMsg('mine', item);
                const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
                history.push({ role: "user", content: item });
                localStorage.setItem('sx_chat_history', JSON.stringify(history));
                const activeId = getActiveChatId();
                if (activeId) {
                    const sessions = loadChatSessions();
                    const target = sessions.find(s => s.id === activeId);
                    if (target) {
                        target.history = history;
                        saveChatSessions(sessions);
                    }
                }
            });
            emojiRow.appendChild(btn);
        });
    };

    const emojiFallback = ['(￣▽￣)', '(｡◕‿◕｡)', '(≧∇≦)', '( •̀ᴗ•́ )', '(╯°□°）╯︵ ┻━┻', 'ㅠㅠ', '(ಥ﹏ಥ)', '(´･ω･`)', '(づ｡◕‿‿◕｡)づ', '(*´∀`)~♥', '(•̀ω•́)✧', '(￣︶￣)'];

    if (emojiRow) {
        fetch('emoji-data.json')
            .then(res => res.json())
            .then(list => {
                if (Array.isArray(list) && list.length) {
                    renderEmojiButtons(list);
                } else {
                    renderEmojiButtons(emojiFallback);
                }
            })
            .catch(() => {
                renderEmojiButtons(emojiFallback);
            });
    }

    if (plusBtn && plusMenu) {
        plusBtn.onclick = (e) => {
            e.stopPropagation();
            plusMenu.classList.toggle('open');
            emojiPanel?.classList.remove('active');
            locationPanel?.classList.remove('active');
        };

        plusMenu.addEventListener('click', (e) => {
            if (e.target.closest('.menu-item')) return;
            if (emojiPanel?.classList.contains('active') || locationPanel?.classList.contains('active')) {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
            }
        });
    }

    document.querySelectorAll('.menu-item[data-action]').forEach(item => {
        item.addEventListener('click', () => {
            const action = item.dataset.action;
            if (action === 'emoji') {
                emojiPanel?.classList.toggle('active');
                locationPanel?.classList.remove('active');
            }
            if (action === 'location') {
                locationPanel?.classList.toggle('active');
                emojiPanel?.classList.remove('active');
                plusMenu?.classList.remove('open');
            }
            if (action === 'transfer') {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
                openTransferPanel();
            }
            if (action === 'image') {
                imageUpload?.click();
            }
            if (action === 'generate-image') {
                const apiUrl = localStorage.getItem('sx_nova_api_url') || '';
                const apiKey = localStorage.getItem('sx_nova_api_key') || '';
                if (!apiUrl || !apiKey) {
                    alert('NovaAI 尚未設定，請到 Settings > API 設定填入 API URL 與 API Key');
                    return;
                }
                alert('NovaAI 已設定，待接入生成流程');
            }
            if (action === 'phone-appearance') {
                showPhoneAppearanceDialog();
                plusMenu?.classList.remove('open');
            }
            if (action === 'generate-diary') {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
                openDiaryPanel();
            }
            if (action === 'check-phone') {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
                openCheckPhonePanel();
            }
            if (action === 'inner-voice') {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
                openInnerVoicePanel();
            }
            if (action === 'voice-call') {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
                openVoiceCallPanel();
            }
            if (action === 'voice-message') {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
                openVoiceMessagePanel();
            }
            if (action === 'recommend-product') {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
                openProductRecommendPanel();
            }
            if (action === 'memory-table') {
                emojiPanel?.classList.remove('active');
                locationPanel?.classList.remove('active');
                plusMenu?.classList.remove('open');
                openMemoryTablePanel();
            }
        });
    });

    locationPanel?.addEventListener('click', (e) => {
        if (e.target.id === 'location-panel') {
            locationPanel.classList.remove('active');
        }
    });

    transferPanel?.addEventListener('click', (e) => {
        if (e.target.id === 'transfer-panel') {
            closeTransferPanel();
        }
    });

    sendTransferBtn?.addEventListener('click', submitTransfer);

    if (emojiBack) {
        emojiBack.addEventListener('click', () => {
            emojiPanel?.classList.remove('active');
        });
    }

    if (sendLocationBtn) {
        sendLocationBtn.addEventListener('click', () => {
            const locationText = locationInput?.value.trim();
            if (!locationText) return;
            const mapMessage = `
                <div class="map-card">
                    <div class="map-image">
                        <div class="map-pin"></div>
                    </div>
                    <div class="map-info">${locationText}</div>
                </div>
            `;
            appendMsg('mine', mapMessage);
            const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
            history.push({ role: "user", content: mapMessage });
            localStorage.setItem('sx_chat_history', JSON.stringify(history));
            const activeId = getActiveChatId();
            if (activeId) {
                const sessions = loadChatSessions();
                const target = sessions.find(s => s.id === activeId);
                if (target) {
                    target.history = history;
                    saveChatSessions(sessions);
                }
            }
            if (locationInput) locationInput.value = '';
            locationPanel?.classList.remove('active');
        });
    }

    if (imageUpload) {
        imageUpload.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const imgHtml = `<img src="${reader.result}" style="max-width:180px;border-radius:10px;" />`;
                appendMsg('mine', imgHtml);
                const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
                history.push({ role: "user", content: imgHtml });
                localStorage.setItem('sx_chat_history', JSON.stringify(history));
                const activeId = getActiveChatId();
                if (activeId) {
                    const sessions = loadChatSessions();
                    const target = sessions.find(s => s.id === activeId);
                    if (target) {
                        target.history = history;
                        saveChatSessions(sessions);
                    }
                }
                window.parent?.postMessage({
                    type: 'ALBUM_ADD_IMAGE',
                    url: reader.result,
                    source: 'chat'
                }, '*');
            };
            reader.readAsDataURL(file);
        });
    }

    const PHONE_APPEARANCE_KEY = 'sx_phone_appearance_config';

    const getDefaultPhoneAppearanceConfig = () => ({
        brand: 'Sxiphone',
        model: 'Classic',
        font: "'SF Pro Display', sans-serif",
        color: '#333333',
        showBorder: true
    });

    const loadPhoneAppearanceConfigSafe = () => {
        const defaults = getDefaultPhoneAppearanceConfig();
        try {
            const saved = localStorage.getItem(PHONE_APPEARANCE_KEY);
            if (!saved) return defaults;
            const parsed = JSON.parse(saved);
            if (!parsed || typeof parsed !== 'object') return defaults;
            return {
                brand: String(parsed.brand || defaults.brand),
                model: String(parsed.model || defaults.model),
                font: String(parsed.font || defaults.font),
                color: /^#[0-9a-fA-F]{6}$/.test(String(parsed.color || '')) ? parsed.color : defaults.color,
                showBorder: parsed.showBorder !== false
            };
        } catch {
            return defaults;
        }
    };

    const applyPhoneAppearanceConfig = (config = loadPhoneAppearanceConfigSafe()) => {
        const safe = {
            ...getDefaultPhoneAppearanceConfig(),
            ...config
        };
        const resolvedFont = String(safe.font || '').startsWith('custom:')
            ? String(safe.font).slice(7) || getDefaultPhoneAppearanceConfig().font
            : safe.font;

        document.documentElement.style.setProperty('--sx-phone-border', safe.color);
        document.documentElement.style.setProperty('--sx-phone-border-visible', safe.showBorder ? '1' : '0');
        document.documentElement.style.setProperty('--sx-phone-brand', `'${safe.brand}'`);
        document.documentElement.style.setProperty('--sx-font-family', resolvedFont);

        if (!localStorage.getItem(PHONE_APPEARANCE_KEY)) {
            localStorage.setItem(PHONE_APPEARANCE_KEY, JSON.stringify(safe));
        }
    };

    applyPhoneAppearanceConfig();

    const showPhoneAppearanceDialog = () => {
        const dialogId = 'phone-appearance-dialog';
        let dialog = document.getElementById(dialogId);
        if (!dialog) {
            dialog = document.createElement('div');
            dialog.id = dialogId;
            dialog.className = 'phone-appearance-dialog';
            dialog.innerHTML = `
                <div class="dialog-content">
                    <div class="dialog-header">
                        <span>手機外觀設定</span>
                        <button class="dialog-close">&times;</button>
                    </div>
                    <div class="dialog-body">
                        <div class="phone-appearance-form">
                            <div class="form-group">
                                <label for="phone-appearance-brand">手機廠牌</label>
                                <input type="text" id="phone-appearance-brand" placeholder="例：iPhone, Samsung, Sxiphone">
                            </div>
                            <div class="form-group">
                                <label for="phone-appearance-model">手機型號/名稱</label>
                                <input type="text" id="phone-appearance-model" placeholder="例：iPhone 15 Pro, Galaxy S24">
                            </div>
                            <div class="form-group">
                                <label for="phone-appearance-font">字體</label>
                                <select id="phone-appearance-font">
                                    <option value="'SF Pro Display', sans-serif">SF Pro Display (iOS)</option>
                                    <option value="'Inter', sans-serif">Inter (現代)</option>
                                    <option value="'Roboto', sans-serif">Roboto (Android)</option>
                                    <option value="'Segoe UI', sans-serif">Segoe UI (Windows)</option>
                                    <option value="'Arial', sans-serif">Arial (通用)</option>
                                    <option value="custom">自訂字型</option>
                                </select>
                                <input type="text" id="phone-appearance-font-custom" class="hidden" placeholder="例：'Helvetica Neue', sans-serif">
                            </div>
                            <div class="form-group">
                                <label for="phone-appearance-color">主色調</label>
                                <input type="color" id="phone-appearance-color" value="#333333">
                            </div>
                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="phone-appearance-show-border" checked>
                                    <span>顯示手機邊框</span>
                                </label>
                            </div>
                            <div class="preview-area">
                                <div class="preview-phone-mini">
                                    <div class="preview-phone-border-mini"></div>
                                    <div class="preview-phone-screen-mini">
                                        <div class="preview-brand-mini">手機預覽</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="dialog-footer">
                        <button class="dialog-btn secondary" id="phone-appearance-cancel">取消</button>
                        <button class="dialog-btn primary" id="phone-appearance-save">套用設定</button>
                    </div>
                </div>
            `;
            document.body.appendChild(dialog);
            
            const closeBtn = dialog.querySelector('.dialog-close');
            const cancelBtn = dialog.querySelector('#phone-appearance-cancel');
            const saveBtn = dialog.querySelector('#phone-appearance-save');
            const fontSelect = dialog.querySelector('#phone-appearance-font');
            const customFontInput = dialog.querySelector('#phone-appearance-font-custom');
            const brandInput = dialog.querySelector('#phone-appearance-brand');
            const modelInput = dialog.querySelector('#phone-appearance-model');
            const colorInput = dialog.querySelector('#phone-appearance-color');
            const showBorderInput = dialog.querySelector('#phone-appearance-show-border');
            
            const updatePreview = () => {
                const brand = brandInput?.value || '手機';
                const color = colorInput?.value || '#333333';
                const showBorder = !!showBorderInput?.checked;
                
                const previewBorder = dialog.querySelector('.preview-phone-border-mini');
                const previewBrand = dialog.querySelector('.preview-brand-mini');
                
                if (previewBorder) {
                    previewBorder.style.borderColor = color;
                    previewBorder.style.borderWidth = showBorder ? '4px' : '0px';
                }
                if (previewBrand) previewBrand.textContent = brand;
            };
            
            const config = loadPhoneAppearanceConfigSafe();
            
            if (brandInput) brandInput.value = config.brand;
            if (modelInput) modelInput.value = config.model;
            if (colorInput) colorInput.value = config.color;
            if (showBorderInput) showBorderInput.checked = config.showBorder !== false;
            
            if (String(config.font || '').startsWith('custom:')) {
                fontSelect.value = 'custom';
                customFontInput.value = config.font.replace('custom:', '');
                customFontInput.classList.remove('hidden');
            } else {
                fontSelect.value = config.font;
                customFontInput.classList.add('hidden');
            }
            
            [brandInput, colorInput, showBorderInput].forEach(el => {
                el.addEventListener('input', updatePreview);
                el.addEventListener('change', updatePreview);
            });
            
            fontSelect.addEventListener('change', () => {
                if (fontSelect.value === 'custom') {
                    customFontInput.classList.remove('hidden');
                } else {
                    customFontInput.classList.add('hidden');
                }
                updatePreview();
            });
            
            customFontInput.addEventListener('input', updatePreview);
            
            const closeDialog = () => {
                dialog.classList.remove('active');
                setTimeout(() => dialog.remove(), 300);
            };
            
            closeBtn?.addEventListener('click', closeDialog);
            cancelBtn?.addEventListener('click', closeDialog);
            
            saveBtn?.addEventListener('click', () => {
                const config = {
                    brand: brandInput?.value.trim() || 'Sxiphone',
                    model: modelInput?.value.trim() || 'Classic',
                    font: fontSelect.value === 'custom' 
                        ? `custom:${customFontInput.value.trim() || "'SF Pro Display', sans-serif"}` 
                        : fontSelect.value,
                    color: colorInput?.value || '#333333',
                    showBorder: !!showBorderInput?.checked
                };
                
                localStorage.setItem(PHONE_APPEARANCE_KEY, JSON.stringify(config));
                applyPhoneAppearanceConfig(config);
                
                window.parent?.postMessage({
                    type: 'PHONE_APPEARANCE_UPDATED',
                    config
                }, '*');
                
                closeDialog();
            });
            
            dialog.addEventListener('click', (e) => {
                if (e.target === dialog) closeDialog();
            });
            
            updatePreview();
        }
        
        dialog.classList.add('active');
    };

    const accordions = drawer.querySelectorAll('.accordion-header');
    accordions.forEach(header => {
        header.onclick = () => {
            const item = header.parentElement;
            const body = item.querySelector('.accordion-body');
            if(body) body.style.display = (body.style.display === 'block') ? 'none' : 'block';
            const icon = header.querySelector('i');
            if(icon) icon.classList.toggle('fa-chevron-down');
            if(icon) icon.classList.toggle('fa-chevron-up');
        };
    });

    document.addEventListener('click', (e) => {
        if (isProcessingLongPress) return;

        const isInsideDrawer = drawer && drawer.contains(e.target);
        if (!isInsideDrawer) drawer?.classList.remove('open');
        if (plusMenu?.classList.contains('open') && !plusMenu.contains(e.target) && e.target !== plusBtn) {
            plusMenu.classList.remove('open');
        }
        const contextMenu = document.getElementById('context-menu');
        if (contextMenu && contextMenu.contains(e.target)) return;
        if (!currentTargetMsg?.contains(e.target) && contextMenu?.style.display === 'flex') {
            closeContextMenu();
        }    
    });
    // 綁定角色設定儲存按鈕
    document.getElementById('save-char')?.addEventListener('click', () => {
    const val = document.getElementById('set-name').value.trim();
    saveCharSettings(val);
    alert('角色設定已套用');
});

    // 綁定用戶面具儲存按鈕
    document.getElementById('save-mask')?.addEventListener('click', () => {
    const val = document.getElementById('set-user-name').value.trim();
    saveUserSettings(val);
    alert('個人面具已套用');
});
}

// --- 4. 關閉右鍵選單 ---
function closeContextMenu() {
    const menu = document.getElementById('context-menu');
    if (menu) menu.style.display = 'none';
    if (currentTargetMsg) {
        const bubble = currentTargetMsg.querySelector('.bubble');
        if (bubble) bubble.classList.remove('long-press-active');
    }
    isMenuOpen = false;
    isProcessingLongPress = false;
    clearTimeout(menuHideTimer);
}

// --- 5. 世界書引擎 ---
const WorldInfoEngine = {
    /**
     * @param {string} latestText - 用戶最新的輸入文字
     * @param {object} allWorldsData - 包含所有世界書的物件包
     * @param {string} currentBookTitle - (可選) 當前 UI 選中的書名
     */
    scanAndGetContent(latestText, allWorldsData, currentBookTitle = "") {
        if (!allWorldsData) return "";
        
        let activeContent = "";
        
        // --- 第一步：讀取已保存的世界書掛載設定 ---
        const mounts = getWorldbookMounts();
        
        // --- 第二步：處理禁止詞 (最高優先權) ---
        const forbiddenList = allWorldsData.sx_detected_forbidden || [];
        if (forbiddenList.length > 0) {
            activeContent += `\n<CRITICAL_RULE>\n絕對禁止在回覆中出現以下詞彙：[${forbiddenList.join(', ')}]\n</CRITICAL_RULE>\n`;
        }

        // --- 第三步：根據掛載設定和類別封裝內容 ---
        const categories = ['cot', 'style', 'global', 'keywords', 'backend'];
        
        // 按位置分組
        const contentByPosition = {
            top: [],
            mid: [],
            bottom: []
        };
        
        categories.forEach(cat => {
            const key = `sx_worldbook_${cat}`;
            const entries = allWorldsData[key];
            
            if (!entries || !Array.isArray(entries)) return;

            entries.forEach(entry => {
                // 檢查是否被掛載
                const mount = mounts.find(m => m.name === entry.title);
                if (!mount || !mount.enabled) return;

                // 這裡就是你說的「抽書」邏輯：
                // 1. 全域 (global) 永遠載入
                // 2. 如果條目標題匹配，或關鍵字命中，才視為「抽出這部分內容」
                const isGlobal = (cat === 'global');
                const titleMatch = entry.title && latestText.includes(entry.title);
                const keywordMatch = entry.triggers && entry.triggers.some(k => latestText.includes(k));

                if (isGlobal || titleMatch || keywordMatch) {
                    const content = `<${cat.toUpperCase()} title="${entry.title}">\n${entry.content}\n</${cat.toUpperCase()}>\n`;
                    
                    // 根據掛載位置分組
                    const position = mount.position || 'mid';
                    contentByPosition[position].push(content);
                }
            });
        });

        // --- 第四步：按順序組合內容 ---
        // Top -> Mid -> Bottom
        activeContent += contentByPosition.top.join('');
        activeContent += contentByPosition.mid.join('');
        activeContent += contentByPosition.bottom.join('');

        return activeContent;
    }
};

// --- 6. AI 核心邏輯 (修正版) ---
const ChatEngine = {
    getHistorySlice() {
        const depth = parseInt(localStorage.getItem('chat_history_range')) || 30;
        let history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
        return history.slice(-depth);
    },
    async getAwakeningContext() {
        if (window.dailyAwakening) {
            const context = await getAwakeningContextForPrompt();
            return context;
        }
        return null;
    },
    async assembleSystemPrompt(latestUserInput) {
        const charactersRaw = localStorage.getItem('sx_characters');
        let activeChar = null;
        
        if (charactersRaw) {
            try {
                const characters = JSON.parse(charactersRaw);
                if (Array.isArray(characters) && characters.length > 0) {
                    activeChar = characters[0];
                }
            } catch (e) {
                console.warn('解析 sx_characters 失敗:', e);
            }
        }
        
        if (!activeChar) {
            const currentChars = JSON.parse(localStorage.getItem('sx_masks') || '[]');
            activeChar = currentChars[0] || {};
        }
        
        const userName = localStorage.getItem('sx_user_name') || "User";
        const userBio = document.getElementById('set-user-background')?.value || "";
        
        const region = localStorage.getItem('sxiphone_region') || "未知";
        const lang = localStorage.getItem('sxiphone_lang') || "zh-TW";
        
        const worldbookData = getWorldbookData();
        const dynamicWI = WorldInfoEngine.scanAndGetContent(latestUserInput, worldbookData);
        
        const mounts = getWorldbookMounts();
        const enabledMounts = mounts.filter(m => m.enabled);
        const worldbookContext = enabledMounts.length > 0 
            ? `\n\n# MOUNTED_WORLD_BOOKS\n已掛載 ${enabledMounts.length} 個世界書條目，請參考 WORLD_INFO 中的相關內容。`
            : '';

        const personality = activeChar.personality || "友善、樂於助人";
        const background = activeChar.background || "無特定背景";
        
        let awakeningContext = '';
        try {
            const awakeningData = await this.getAwakeningContext();
            if (awakeningData) {
                awakeningContext = formatAwakeningForSystemPrompt(awakeningData);
            }
        } catch (e) {
            console.warn('[ChatEngine] 獲取喚醒上下文失敗:', e);
        }

        return `
# CHARACTER_PROFILE
## 基本資訊
- 名字: ${activeChar.name || "AI 助理"}
- 性格特質: ${personality}
- 背景故事: ${background}

## 角色扮演指南
你現在要扮演 ${activeChar.name || "AI 助理"} 這個角色。請完全沉浸在這個角色中，用角色的視角和語氣來思考和回應。

# USER_CONTEXT
- 用戶名稱: ${userName}
- 用戶背景: ${userBio || "未知"}
- 所在地區: ${region}

# WORLD_INFORMATION
${dynamicWI || "（無觸發的世界書內容）"}
${worldbookContext}
${awakeningContext}
# RESPONSE_GUIDELINES
1. **角色一致性**: 始終保持 ${activeChar.name || "AI 助理"} 的角色特質，包括說話方式、用詞習慣、情感表達等。
2. **語言**: 使用 ${lang} 進行交流。
3. **身分保密**: 絕對不要提及你是 AI 或語言模型。
4. **回應風格**: 
   - 根據角色性格和世界書設定來決定回應的長度和風格
   - 如果角色設定或世界書要求詳細描寫、動態敘述，請遵循這些要求
   - 如果角色設定要求簡短對話，則保持精簡
   - 靈活運用動作描寫（如 *微笑*、*嘆氣* 等）來增強角色表現力
5. **情境適應**: 根據對話內容和情境，自然地調整回應方式。
6. **情感真實**: 讓角色的情感反應真實自然，符合其性格設定。

請記住：你的回應應該完全由角色設定和世界書內容來引導，而不是固定的格式。`.trim();
    },
    assembleSystemPromptSync(latestUserInput) {
        const charactersRaw = localStorage.getItem('sx_characters');
        let activeChar = null;
        
        if (charactersRaw) {
            try {
                const characters = JSON.parse(charactersRaw);
                if (Array.isArray(characters) && characters.length > 0) {
                    activeChar = characters[0];
                }
            } catch (e) {
                console.warn('解析 sx_characters 失敗:', e);
            }
        }
        
        if (!activeChar) {
            const currentChars = JSON.parse(localStorage.getItem('sx_masks') || '[]');
            activeChar = currentChars[0] || {};
        }
        
        const userName = localStorage.getItem('sx_user_name') || "User";
        const userBio = document.getElementById('set-user-background')?.value || "";
        
        const region = localStorage.getItem('sxiphone_region') || "未知";
        const lang = localStorage.getItem('sxiphone_lang') || "zh-TW";
        
        const worldbookData = getWorldbookData();
        const dynamicWI = WorldInfoEngine.scanAndGetContent(latestUserInput, worldbookData);
        
        const mounts = getWorldbookMounts();
        const enabledMounts = mounts.filter(m => m.enabled);
        const worldbookContext = enabledMounts.length > 0 
            ? `\n\n# MOUNTED_WORLD_BOOKS\n已掛載 ${enabledMounts.length} 個世界書條目，請參考 WORLD_INFO 中的相關內容。`
            : '';

        const personality = activeChar.personality || "友善、樂於助人";
        const background = activeChar.background || "無特定背景";

        return `
# CHARACTER_PROFILE
## 基本資訊
- 名字: ${activeChar.name || "AI 助理"}
- 性格特質: ${personality}
- 背景故事: ${background}

## 角色扮演指南
你現在要扮演 ${activeChar.name || "AI 助理"} 這個角色。請完全沉浸在這個角色中，用角色的視角和語氣來思考和回應。

# USER_CONTEXT
- 用戶名稱: ${userName}
- 用戶背景: ${userBio || "未知"}
- 所在地區: ${region}

# WORLD_INFORMATION
${dynamicWI || "（無觸發的世界書內容）"}
${worldbookContext}

# RESPONSE_GUIDELINES
1. **角色一致性**: 始終保持 ${activeChar.name || "AI 助理"} 的角色特質，包括說話方式、用詞習慣、情感表達等。
2. **語言**: 使用 ${lang} 進行交流。
3. **身分保密**: 絕對不要提及你是 AI 或語言模型。
4. **回應風格**: 
   - 根據角色性格和世界書設定來決定回應的長度和風格
   - 如果角色設定或世界書要求詳細描寫、動態敘述，請遵循這些要求
   - 如果角色設定要求簡短對話，則保持精簡
   - 靈活運用動作描寫（如 *微笑*、*嘆氣* 等）來增強角色表現力
5. **情境適應**: 根據對話內容和情境，自然地調整回應方式。
6. **情感真實**: 讓角色的情感反應真實自然，符合其性格設定。

請記住：你的回應應該完全由角色設定和世界書內容來引導，而不是固定的格式。`.trim();
    }
};

// --- 7. AI 呼叫 ---
async function callAIAPI(payload) {
    const apis = JSON.parse(localStorage.getItem('api_configs') || '[]');
    const config = apis[0];
    if (!config || !config.url) return "（錯誤：未偵測到 API 配置，請至控制中心設定）";

    let targetUrl = config.url.endsWith('/chat/completions') ? config.url : config.url.replace(/\/$/, '') + '/chat/completions';
    try {
        const response = await fetch(targetUrl, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": config.key ? `Bearer ${config.key}` : undefined
            },
            body: JSON.stringify({ model: config.model || "gpt-3.5-turbo", messages: payload, temperature: 0.8 })
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error.message);
        return data.choices[0].message.content;
    } catch (err) { return `（連線失敗：${err.message}）`; }
}

// --- 8. 訊息渲染 ---
const msgInput = document.getElementById('msg-input');

    function appendMsg(type, text) {
    const chatFlow = document.getElementById('chat-flow');
    if (!chatFlow) return; // 防止因為找不到元素而崩潰
    const row = document.createElement('div');
    row.className = `msg-row ${type}`;
    const charAvatar = charConfig.avatar || "default-avatar.png";
    const userAvatar = userConfig.avatar || "default-user.png";

    if (type === 'other') {
        row.innerHTML = `
            <div class="avatar" style="background-image:url('${charAvatar}')"></div>
            <div class="bubble-group">
                <div class="user-name">${charConfig.name}</div>
                <div class="bubble">${text}</div>
            </div>`;
    } else {
        row.innerHTML = `
            <div class="bubble-group">
                <div class="user-name" style="text-align:right;">${userConfig.name}</div>
                <div style="display:flex; justify-content:flex-end;">
                    <div class="bubble">${text}</div>
                </div>
            </div>
            <div class="avatar" style="background-image:url('${userAvatar}'); margin-left:8px;"></div>`;
    }

    chatFlow.appendChild(row);
    chatFlow.scrollTop = chatFlow.scrollHeight;
    bindLongPress(row);
}

    function bindLongPress(row) {
    const bubble = row.querySelector('.bubble');
    if (!bubble) return;

    const LONG_PRESS_MS = 520;
    let startX = 0;
    let startY = 0;

    const hideMenu = () => {
        clearTimeout(longClickTimer);
        longClickTimer = null;
    };

    const showMenu = (x, y) => {
        const menu = document.getElementById('context-menu');
        if (!menu) return;

        closeContextMenu();
        currentTargetMsg = row;
        bubble.classList.add('long-press-active');

        const menuWidth = 140;
        const menuHeight = 126;
        const maxX = window.innerWidth - menuWidth - 8;
        const maxY = window.innerHeight - menuHeight - 8;
        const left = Math.max(8, Math.min(x - menuWidth / 2, maxX));
        const top = Math.max(8, Math.min(y - 12, maxY));

        menu.style.left = `${left}px`;
        menu.style.top = `${top}px`;
        menu.style.display = 'flex';
        isMenuOpen = true;
        isProcessingLongPress = true;
        setTimeout(() => {
            isProcessingLongPress = false;
        }, 0);
    };

    const startPress = (e) => {
        hideMenu();
        const point = e.touches ? e.touches[0] : e;
        startX = point.clientX;
        startY = point.clientY;
        longClickTimer = setTimeout(() => {
            showMenu(point.clientX, point.clientY);
        }, LONG_PRESS_MS);
    };

    const movePress = (e) => {
        if (!longClickTimer) return;
        const point = e.touches ? e.touches[0] : e;
        const dx = Math.abs(point.clientX - startX);
        const dy = Math.abs(point.clientY - startY);
        if (dx > 12 || dy > 12) {
            hideMenu();
        }
    };

    const endPress = () => {
        hideMenu();
    };

    bubble.addEventListener('touchstart', startPress, { passive: true });
    bubble.addEventListener('touchmove', movePress, { passive: true });
    bubble.addEventListener('touchend', endPress);
    bubble.addEventListener('touchcancel', endPress);
    bubble.addEventListener('mousedown', startPress);
    bubble.addEventListener('mousemove', movePress);
    bubble.addEventListener('mouseup', endPress);
    bubble.addEventListener('mouseleave', endPress);
    bubble.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        showMenu(e.clientX, e.clientY);
    });
}
function renderHistory() {
    const chatFlow = document.getElementById('chat-flow'); // 進入函式時再抓取
    if (!chatFlow) return;
    chatFlow.innerHTML = "";
    const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
    const activeName = charConfig?.name || getActiveConfig().name || 'AI 助理';
    const notice = document.createElement('div');
    notice.className = 'system-notice';
    notice.innerHTML = `現在正與 <span id="hint-name">${activeName}</span> 對話中`;
    chatFlow.appendChild(notice);
    if (history.length === 0) {
        window.parent?.postMessage({
            type: 'MEMORY_REQUEST_HISTORY',
            payload: { limit: 8, source: 'chat:history-seed' }
        }, '*');
        return;
    }
    history.forEach(m => appendMsg(m.role === 'user' ? 'mine' : 'other', m.content));
}

// --- 9. 訊息發送與 AI 生成觸發邏輯 (整理版) ---

/**
 * [功能 A] 純發送訊息：僅將文字貼到對話流，不觸發 AI
 */
function handleJustSend() {
    const val = msgInput.value.trim();
    if (!val) return;

    // 1. 在 UI 渲染用戶訊息並清空輸入框
    appendMsg('mine', val);
    msgInput.value = '';

    // 2. 僅更新本地儲存的對話歷史，不呼叫 API
    let history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
    history.push({ role: "user", content: val });
    localStorage.setItem('sx_chat_history', JSON.stringify(history));
    window.parent?.postMessage({
        type: 'MEMORY_CHAT_EVENT',
        payload: { role: 'user', content: val, source: 'chat:manual' }
    }, '*');

    if (isPasskeyControlEnabled() && checkNsfwTopic(val)) {
        triggerPasskeyControlHandoff('nsfw_detected', { text: val });
    }

    const activeId = getActiveChatId();
    if (activeId) {
        const sessions = loadChatSessions();
        const target = sessions.find(s => s.id === activeId);
        if (target) {
            target.history = history;
            saveChatSessions(sessions);
        }
    }
}

/**
 * [功能 B] 觸發 AI 生成：點擊迴轉鈕 (#generate-trigger) 才送出訊號
 */
async function handleTriggerAI() {
    const genBtn = document.getElementById('generate-trigger');
    if (!genBtn) return;
    // 精準抓取內部的 i 標籤
    const icon = genBtn.querySelector('i');
    
    let history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
    if (history.length === 0) return;
    
    const wbParts = (typeof window.getSerializedWorldbookParts === 'function')
                    ? window.getSerializedWorldbookParts()
                    : {};
    const forbiddenList = wbParts.sx_detected_forbidden || [];

    // --- 開始旋轉 ---
    if (icon) {
        icon.classList.add('rotating');
    } else {
        genBtn.classList.add('rotating'); // 備案：萬一 i 沒抓到，讓整個按鈕轉
    }

 try {
        const lastUserInput = history[history.length - 1].content;
        if (isPasskeyControlEnabled() && checkNsfwTopic(lastUserInput)) {
            triggerPasskeyControlHandoff('nsfw_detected', { text: lastUserInput });
        }
        const systemPrompt = await ChatEngine.assembleSystemPrompt(lastUserInput);
        const payload = [
            { role: "system", content: systemPrompt },
            ...ChatEngine.getHistorySlice()
        ];

        let aiReply = await callAIAPI(payload);
        aiReply = applyForbiddenGuard(aiReply, forbiddenList);
        appendMsg('other', aiReply);

        history.push({ role: "assistant", content: aiReply });
        localStorage.setItem('sx_chat_history', JSON.stringify(history));
        window.parent?.postMessage({
            type: 'MEMORY_CHAT_EVENT',
            payload: { role: 'assistant', content: aiReply, source: 'chat:ai' }
        }, '*');

        const activeId = getActiveChatId();
        if (activeId) {
            const sessions = loadChatSessions();
            const target = sessions.find(s => s.id === activeId);
            if (target) {
                target.history = history;
                saveChatSessions(sessions);
            }
        }
        
    } catch (error) {
        console.error("AI 生成出錯:", error);
    } finally {
        // --- 停止旋轉 ---
        if (icon) icon.classList.remove('rotating');
        genBtn.classList.remove('rotating');
    }
}
function applyForbiddenGuard(text, forbiddenList) {
    if (!forbiddenList || forbiddenList.length === 0) return text;
    let safeText = text;
    forbiddenList.forEach(word => {
        if (!word) return;
        // 使用正則表達式，不分大小寫全域替換為黑條
        const regex = new RegExp(word, 'gi');
        safeText = safeText.replace(regex, "███");
    });
    return safeText;
}
// --- 事件綁定 ---

// 2. 綁定鍵盤 Enter 鍵：執行 handleJustSend
if (msgInput) {
    msgInput.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleJustSend();
        }
    });
}
// --- 10. 訊息選單功能 ---
window.deleteMsg = (e) => {
    e.stopPropagation();
    if (!currentTargetMsg) return;
    const chatFlow = document.getElementById('chat-flow');
    if (!chatFlow) return;
    const allRows = Array.from(chatFlow.querySelectorAll('.msg-row'));
    const index = allRows.indexOf(currentTargetMsg);
    if (index !== -1) {
        currentTargetMsg.remove();
        let history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
        history.splice(index, 1);
        localStorage.setItem('sx_chat_history', JSON.stringify(history));

        const activeId = getActiveChatId();
        if (activeId) {
            const sessions = loadChatSessions();
            const target = sessions.find(s => s.id === activeId);
            if (target) {
                target.history = history;
                saveChatSessions(sessions);
            }
        }
    }
    closeContextMenu();
};

window.copyText = async (e) => {
    e.stopPropagation();
    if (!currentTargetMsg) return;
    const bubble = currentTargetMsg.querySelector('.bubble');
    const text = bubble?.innerText?.trim() || '';
    if (!text) {
        closeContextMenu();
        return;
    }

    try {
        await navigator.clipboard.writeText(text);
    } catch (err) {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.focus();
        temp.select();
        document.execCommand('copy');
        temp.remove();
    }
    closeContextMenu();
};

window.triggerRegen = async (e) => {
    e.stopPropagation();
    closeContextMenu();

    let history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
    if (history.length === 0) return;
    if (history[history.length - 1]?.role !== 'assistant') return;

    history.pop();
    localStorage.setItem('sx_chat_history', JSON.stringify(history));

    const activeId = getActiveChatId();
    if (activeId) {
        const sessions = loadChatSessions();
        const target = sessions.find(s => s.id === activeId);
        if (target) {
            target.history = history;
            saveChatSessions(sessions);
        }
    }

    renderHistory();
    await handleTriggerAI();
};

// --- 11. API 設定初始化 (手機/iOS 兼容) ---
function initAPISettings() {
    const saveBtn = document.getElementById('save-api');
    const urlInput = document.getElementById('api-url');
    const keyInput = document.getElementById('api-key');
    const modelInput = document.getElementById('api-model');
    
    if(!saveBtn || !urlInput || !keyInput || !modelInput) return;

    try {
        const apis = JSON.parse(localStorage.getItem('api_configs') || '[]');
        if(apis[0]){
            urlInput.value = apis[0].url || '';
            keyInput.value = apis[0].key || '';
            modelInput.value = apis[0].model || 'gpt-3.5-turbo';
        }
    } catch(e){ console.warn('API 配置解析錯誤', e); }

    const saveHandler = (e) => {
        e.stopPropagation();
        const config = {
            url: urlInput.value.trim(),
            key: keyInput.value.trim(),
            model: modelInput.value.trim() || 'gpt-3.5-turbo'
        };
        try {
            localStorage.setItem('api_configs', JSON.stringify([config]));
            alert('API 配置已儲存 ✅');
        } catch(e){
            alert('儲存失敗，請確認瀏覽器允許 localStorage');
            console.error(e);
        }
    };

    saveBtn.addEventListener('click', saveHandler);
    saveBtn.addEventListener('touchend', saveHandler);
}
function handleBack() {
    console.log("正在執行返回與同步邏輯...");

    // 1. 視覺動畫
    document.body.style.transition = 'all 0.3s ease';
    document.body.style.opacity = '0';
    document.body.style.transform = 'scale(0.95)';

    // 2. 資料收集與同步
    try {
        // 先收集當前的設定值 (保留您提到的讀取 settings 元素邏輯)
        const lang = document.getElementById('langSelect')?.value;
        const region = document.getElementById('regionInput')?.value;
        const userName = document.getElementById('userNameInput')?.value;

        if (lang) localStorage.setItem('sxiphone_lang', lang);
        if (region) localStorage.setItem('sxiphone_region', region);
        if (userName) localStorage.setItem('sx_user_name', userName);

        // 封裝所有資料到 payload (包含關鍵的頭貼)
        const currentPayload = {
            masks: JSON.parse(localStorage.getItem('sx_masks') || '[]'),
            api_configs: JSON.parse(localStorage.getItem('api_configs') || '[]'),
            chat_history: JSON.parse(localStorage.getItem('sx_chat_history') || '[]'),
            user_name: localStorage.getItem('sx_user_name') || 'User',
            user_avatar: localStorage.getItem('sx_user_avatar') || '',
            lang: localStorage.getItem('sxiphone_lang') || '',
            region: localStorage.getItem('sxiphone_region') || ''
        };

        if (typeof UserEnv !== 'undefined' && UserEnv.isIOS()) {
            window.iosTempData = currentPayload;
            console.log("iOS 數據封裝完成");
        }

        // 3. 執行傳輸邏輯
        const isIframe = window.parent && window.parent !== window;
        if (isIframe) {
            // 發送指令給 iOS App 容器，並帶上完整的 payload
            window.parent.postMessage({
                type: 'closeApp',
                appId: 'chat', // 統一代碼為 chat
                payload: currentPayload
            }, '*');
            console.log("已通過 postMessage 發送 closeApp");
        } else {
            // 非容器環境：跳轉
            setTimeout(() => {
                window.location.replace("../index.html");
            }, 300);
        }

    } catch (e) {
        console.error("同步或返回過程發生錯誤:", e);
    }
}

// --- 12. 語音通話功能 ---
const VoiceCallEngine = {
    settings: null,
    isActive: false,
    isMuted: false,
    isSpeaker: false,
    mediaStream: null,
    mediaRecorder: null,
    audioChunks: [],
    timerInterval: null,
    callStartTime: 0,
    callTranscript: [],
    callTtsAudioBlobs: [],

    loadSettings() {
        try {
            const raw = localStorage.getItem('sx_voice_settings');
            if (!raw) return null;
            return JSON.parse(raw);
        } catch {
            return null;
        }
    },

    isReady() {
        const s = this.loadSettings();
        return !!(s && s.sttApiUrl && s.sttApiKey && s.ttsApiUrl && s.ttsApiKey);
    },

    async startCall() {
        if (this.isActive) return;
        this.settings = this.loadSettings();
        if (!this.isReady()) {
            alert('請先到 Settings 設定 STT 與 TTS 服務');
            return;
        }

        this.isActive = true;
        this.isMuted = false;
        this.isSpeaker = false;
        this.callStartTime = Date.now();
        this.callTranscript = [];
        this.callTtsAudioBlobs = [];

        const panel = document.getElementById('voice-call-panel');
        const statusText = document.getElementById('call-status-text');
        const startBtn = document.getElementById('voice-call-start');
        const endBtn = document.getElementById('voice-call-end');
        const transcript = document.getElementById('voice-call-transcript');
        const timerEl = document.getElementById('call-timer');

        if (panel) panel.classList.add('active');
        if (startBtn) startBtn.classList.add('hidden');
        if (endBtn) endBtn.classList.remove('hidden');
        if (statusText) statusText.textContent = '正在連線...';
        if (transcript) transcript.innerHTML = '';

        this.startTimer(timerEl);

        try {
            this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (statusText) statusText.textContent = '通話中';
            this.startListening();
        } catch (err) {
            if (statusText) statusText.textContent = `無法存取麥克風：${err.message}`;
            this.endCall();
        }
    },

    startTimer(timerEl) {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.callStartTime) / 1000);
            const min = String(Math.floor(elapsed / 60)).padStart(2, '0');
            const sec = String(elapsed % 60).padStart(2, '0');
            if (timerEl) timerEl.textContent = `${min}:${sec}`;
        }, 1000);
    },

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    startListening() {
        if (!this.mediaStream || !this.isActive) return;

        this.audioChunks = [];
        const options = { mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4' };
        this.mediaRecorder = new MediaRecorder(this.mediaStream, options);

        this.mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) this.audioChunks.push(e.data);
        };

        this.mediaRecorder.onstop = async () => {
            if (!this.isActive) return;

            const audioBlob = new Blob(this.audioChunks, { type: options.mimeType });
            const userText = await this.sendToSTT(audioBlob);

            if (userText && this.isActive) {
                this.addTranscript('user', userText);
                appendMsg('mine', userText);
                let history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
                history.push({ role: 'user', content: userText });
                localStorage.setItem('sx_chat_history', JSON.stringify(history));
                const activeId = getActiveChatId();
                if (activeId) {
                    const sessions = loadChatSessions();
                    const target = sessions.find(s => s.id === activeId);
                    if (target) { target.history = history; saveChatSessions(sessions); }
                }

                const statusText = document.getElementById('call-status-text');
                if (statusText) statusText.textContent = '對方正在思考...';

                const thinkDelay = this.settings?.voiceThinkDelay || 1.5;
                await new Promise(r => setTimeout(r, thinkDelay * 1000));

                if (!this.isActive) return;

                const charReply = await this.getAIReply(userText);

                if (charReply && this.isActive) {
                    this.addTranscript('char', charReply);
                    appendMsg('other', charReply);
                    history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
                    history.push({ role: 'assistant', content: charReply });
                    localStorage.setItem('sx_chat_history', JSON.stringify(history));
                    if (activeId) {
                        const sessions = loadChatSessions();
                        const target = sessions.find(s => s.id === activeId);
                        if (target) { target.history = history; saveChatSessions(sessions); }
                    }

                    if (this.settings?.voiceAutoTts !== false) {
                        await this.sendToTTS(charReply);
                    }
                }

                if (statusText) statusText.textContent = '通話中';
            }

            if (this.isActive) {
                this.audioChunks = [];
                setTimeout(() => this.startListening(), 300);
            }
        };

        this.mediaRecorder.start();
        setTimeout(() => {
            if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
                this.mediaRecorder.stop();
            }
        }, 5000);
    },

    addTranscript(role, text) {
        this.callTranscript.push({ role, text, timestamp: Date.now() });
        const transcript = document.getElementById('voice-call-transcript');
        if (!transcript) return;
        const emptyEl = transcript.querySelector('.transcript-empty');
        if (emptyEl) emptyEl.remove();

        const entry = document.createElement('div');
        entry.className = `transcript-entry ${role === 'user' ? 'transcript-user' : 'transcript-char'}`;
        entry.textContent = text;
        transcript.appendChild(entry);
        transcript.scrollTop = transcript.scrollHeight;
    },

    async sendToSTT(audioBlob) {
        if (!this.settings) return null;
        try {
            const formData = new FormData();
            formData.append('file', audioBlob, 'recording.webm');
            formData.append('model', this.settings.sttModel || 'whisper-1');
            if (this.settings.sttLanguage) {
                formData.append('language', this.settings.sttLanguage);
            }
            const response = await fetch(this.settings.sttApiUrl, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${this.settings.sttApiKey}` },
                body: formData
            });
            const result = await response.json();
            return result.text || null;
        } catch (err) {
            console.warn('STT 請求失敗:', err);
            return null;
        }
    },

    async getAIReply(userInput) {
        try {
            const systemPrompt = await ChatEngine.assembleSystemPrompt(userInput);
            const payload = [
                { role: 'system', content: systemPrompt },
                ...ChatEngine.getHistorySlice()
            ];
            return await callAIAPI(payload);
        } catch (err) {
            console.warn('AI 回覆失敗:', err);
            return null;
        }
    },

    async sendToTTS(text) {
        if (!this.settings) return;
        const statusText = document.getElementById('call-status-text');
        const transcript = document.getElementById('voice-call-transcript');
        
        try {
            if (statusText) statusText.textContent = '對方正在說話...';
            
            await UnifiedSpeechService.speakText(text, {
                onDisplayText: (displayText, wasTranslated) => {
                    if (transcript) {
                        const emptyEl = transcript.querySelector('.transcript-empty');
                        if (emptyEl) emptyEl.remove();
                        
                        const entry = document.createElement('div');
                        entry.className = 'transcript-entry transcript-char';
                        
                        if (wasTranslated) {
                            entry.innerHTML = `
                                <div class="transcript-original">${text}</div>
                                <div class="transcript-translated">↳ ${displayText}</div>
                            `;
                        } else {
                            entry.textContent = text;
                        }
                        
                        transcript.appendChild(entry);
                        transcript.scrollTop = transcript.scrollHeight;
                    }
                }
            });

            if (statusText) statusText.textContent = '通話中';
        } catch (err) {
            console.warn('TTS 播放失敗:', err);
            if (statusText) statusText.textContent = '通話中';
        }
    },

    endCall() {
        this.isActive = false;
        this.stopTimer();

        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            try { this.mediaRecorder.stop(); } catch {}
        }
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }

        if (this.callTranscript.length > 0 || this.callTtsAudioBlobs.length > 0) {
            this.saveCallRecording();
        }

        const panel = document.getElementById('voice-call-panel');
        const startBtn = document.getElementById('voice-call-start');
        const endBtn = document.getElementById('voice-call-end');
        const timerEl = document.getElementById('call-timer');
        const statusText = document.getElementById('call-status-text');

        if (startBtn) startBtn.classList.remove('hidden');
        if (endBtn) endBtn.classList.add('hidden');
        if (timerEl) timerEl.textContent = '00:00';
        if (statusText) statusText.textContent = '通話結束';

        setTimeout(() => {
            if (panel) panel.classList.remove('active');
        }, 1500);
    },

    async saveCallRecording() {
        const RECORDINGS_KEY = 'sx_voice_call_recordings';
        const duration = Math.floor((Date.now() - this.callStartTime) / 1000);
        const charName = localStorage.getItem('sx_char_name') || '未知';

        let audioData = null;
        if (this.callTtsAudioBlobs.length > 0) {
            try {
                const combined = new Blob(this.callTtsAudioBlobs, { type: 'audio/webm' });
                audioData = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.onerror = () => resolve(null);
                    reader.readAsDataURL(combined);
                });
            } catch (err) {
                console.warn('錄音資料轉換失敗:', err);
            }
        }

        const recording = {
            id: `rec-${Date.now()}`,
            charName,
            timestamp: this.callStartTime,
            duration,
            audioData,
            mimeType: 'audio/webm',
            transcript: this.callTranscript.slice()
        };

        let recordings = [];
        try {
            const raw = localStorage.getItem(RECORDINGS_KEY);
            recordings = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(recordings)) recordings = [];
        } catch { recordings = []; }

        recordings.unshift(recording);
        if (recordings.length > 100) recordings.pop();
        localStorage.setItem(RECORDINGS_KEY, JSON.stringify(recordings));

        this.callTranscript = [];
        this.callTtsAudioBlobs = [];
    },

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.mediaStream) {
            this.mediaStream.getAudioTracks().forEach(track => {
                track.enabled = !this.isMuted;
            });
        }
        const muteBtn = document.getElementById('voice-call-mute');
        if (muteBtn) {
            muteBtn.innerHTML = this.isMuted
                ? '<i class="fas fa-microphone-slash"></i>'
                : '<i class="fas fa-microphone"></i>';
            muteBtn.classList.toggle('active', this.isMuted);
        }
    },

    toggleSpeaker() {
        this.isSpeaker = !this.isSpeaker;
        const speakerBtn = document.getElementById('voice-call-speaker');
        if (speakerBtn) {
            speakerBtn.innerHTML = this.isSpeaker
                ? '<i class="fas fa-volume-up"></i>'
                : '<i class="fas fa-volume-down"></i>';
            speakerBtn.classList.toggle('active', this.isSpeaker);
        }
    }
};

// 語音通話事件綁定
document.addEventListener('DOMContentLoaded', () => {
    const voiceCallStartBtn = document.getElementById('voice-call-start');
    const voiceCallEndBtn = document.getElementById('voice-call-end');
    const voiceCallMuteBtn = document.getElementById('voice-call-mute');
    const voiceCallSpeakerBtn = document.getElementById('voice-call-speaker');
    const voiceGotoSettingsBtn = document.getElementById('voice-goto-settings');
    const voiceCallPanel = document.getElementById('voice-call-panel');

    if (voiceCallStartBtn) {
        voiceCallStartBtn.addEventListener('click', () => VoiceCallEngine.startCall());
    }

    if (voiceCallEndBtn) {
        voiceCallEndBtn.addEventListener('click', () => VoiceCallEngine.endCall());
    }

    if (voiceCallMuteBtn) {
        voiceCallMuteBtn.addEventListener('click', () => VoiceCallEngine.toggleMute());
    }

    if (voiceCallSpeakerBtn) {
        voiceCallSpeakerBtn.addEventListener('click', () => VoiceCallEngine.toggleSpeaker());
    }

    if (voiceGotoSettingsBtn) {
        voiceGotoSettingsBtn.addEventListener('click', () => {
            window.parent?.postMessage({ type: 'openApp', appId: 'settings' }, '*');
        });
    }

    if (voiceCallPanel) {
        voiceCallPanel.addEventListener('click', (e) => {
            if (e.target === voiceCallPanel) {
                VoiceCallEngine.endCall();
            }
        });
    }

    const voiceCallSettingsHint = document.getElementById('voice-call-settings-hint');
    if (voiceCallSettingsHint) {
        const isReady = VoiceCallEngine.isReady();
        voiceCallSettingsHint.classList.toggle('hidden', isReady);
        if (voiceCallStartBtn) {
            voiceCallStartBtn.disabled = !isReady;
            if (!isReady) {
                voiceCallStartBtn.textContent = '尚未設定語音服務';
            } else {
                voiceCallStartBtn.innerHTML = '<i class="fas fa-phone"></i> 開始通話';
            }
        }
    }
});

const SHOP_PRODUCTS_KEY = 'sx_shop_products';
const SHOP_CART_KEY = 'sx_shop_cart';
const SHOP_SETTINGS_KEY = 'sx_shop_settings';

const adultKeywords = [
    '情趣', '成人', '性感', '內衣', '內褲', '情趣用品', '自慰', '按摩棒',
    '跳蛋', '潤滑', '保險套', '避孕', '性感內衣', '絲襪', '吊帶襪',
    '成人用品', '性玩具', '陰莖', '陰道', '肛塞', '飛機杯', '充氣娃娃',
    '情趣內衣', '開襠', '透明裝', '性感睡衣', '束縛', 'SM', '調教',
    '乳環', 'bdsm', '鞭子', '手銬', '眼罩', '蠟燭',
    'adult', 'sex', 'erotic', 'lingerie', 'vibrator', 'dildo', 'condom',
    'masturbat', 'intimate', 'sensual', ' bondage', 'fetish', 'toy',
    'nsfw', '18+', '色色', '做愛', '愛愛', '親熱', '床上', '晚上'
];

const nsfwConversationKeywords = [
    '情趣', '內衣', '性感', '睡衣', '絲襪', '床上', '親熱', '做愛', '愛愛',
    '晚上一起', '今晚', '脫', '摸', '舔', '咬', '敏感', '舒服',
    '想要你', '抱抱', '親親', '貼貼', '蹭蹭', '濕', '硬',
    '玩玩', '試試', '新花樣', '刺激', '興奮', '敏感帶',
    'nsfw', '18+', '色色', '開車', '飆車'
];

function isAdultProduct(product) {
    const title = (product.title || '').toLowerCase();
    const category = (product.category || '').toLowerCase();
    const combined = `${title} ${category}`;
    
    return adultKeywords.some(keyword => combined.includes(keyword.toLowerCase()));
}

function getShopSettings() {
    try {
        const raw = localStorage.getItem(SHOP_SETTINGS_KEY);
        if (raw) {
            return JSON.parse(raw);
        }
    } catch {}
    return { showAdultContent: false, allowAdultRecommend: false };
}

function checkUserAdultConsent() {
    const settings = getShopSettings();
    return settings.allowAdultRecommend === true;
}

let productRecommendPanel = null;
let productRecommendList = null;
let selectedRecommendProduct = null;
let recommendType = 'recommend';

function openProductRecommendPanel() {
    productRecommendPanel = document.getElementById('product-recommend-panel');
    productRecommendList = document.getElementById('product-recommend-list');
    const plusMenu = document.getElementById('plus-menu');
    
    if (!productRecommendPanel || !productRecommendList) return;
    
    plusMenu?.classList.remove('open');
    
    loadAndRenderProducts();
    
    productRecommendPanel.classList.add('active');
    
    const closeBtn = document.getElementById('product-recommend-close');
    const cancelBtn = document.getElementById('product-recommend-cancel');
    const sendBtn = document.getElementById('product-recommend-send');
    
    closeBtn?.addEventListener('click', closeProductRecommendPanel);
    cancelBtn?.addEventListener('click', closeProductRecommendPanel);
    sendBtn?.addEventListener('click', sendProductRecommend);
    
    const radioButtons = document.querySelectorAll('input[name="recommend-type"]');
    radioButtons.forEach(radio => {
        radio.addEventListener('change', (e) => {
            recommendType = e.target.value;
        });
    });
}

function closeProductRecommendPanel() {
    productRecommendPanel?.classList.remove('active');
    selectedRecommendProduct = null;
}

function loadAndRenderProducts() {
    let products = [];
    
    try {
        const raw = localStorage.getItem(SHOP_PRODUCTS_KEY);
        if (raw) {
            products = JSON.parse(raw);
        }
    } catch (e) {
        console.warn('Failed to load products', e);
    }
    
    if (products.length === 0) {
        products = generateDefaultProducts();
    }
    
    const userConsent = checkUserAdultConsent();
    if (!userConsent) {
        products = products.filter(p => !isAdultProduct(p));
    }
    
    renderProductList(products);
}

function generateDefaultProducts() {
    const defaultItems = [
        { id: 'default_1', title: '精選護膚組', price: 456, platform: 'coupang', category: '美妝', thumb: 'linear-gradient(135deg,#f093fb,#f5576c)' },
        { id: 'default_2', title: '潮流服飾', price: 328, platform: 'shopee', category: '服飾', thumb: 'linear-gradient(135deg,#667eea,#764ba2)' },
        { id: 'default_3', title: '無線耳機', price: 899, platform: 'amazon', category: '3C', thumb: 'linear-gradient(135deg,#5ee7df,#b490ca)' },
        { id: 'default_4', title: '居家收納', price: 199, platform: 'taobao', category: '家居', thumb: 'linear-gradient(135deg,#ff9a9e,#fecfef)' }
    ];
    
    return defaultItems;
}

function renderProductList(products) {
    if (!productRecommendList) return;
    
    productRecommendList.innerHTML = products.map(product => `
        <div class="product-recommend-item" data-product-id="${product.id}">
            <div class="product-recommend-thumb" style="background: ${product.thumb};"></div>
            <div class="product-recommend-info">
                <h4>${product.title}</h4>
                <p>NT$ ${product.price}</p>
                <span>${product.platform || '推薦'} · ${product.category || ''}</span>
            </div>
        </div>
    `).join('');
    
    const items = productRecommendList.querySelectorAll('.product-recommend-item');
    items.forEach(item => {
        item.addEventListener('click', () => {
            items.forEach(i => i.classList.remove('selected'));
            item.classList.add('selected');
            selectedRecommendProduct = products.find(p => p.id === item.dataset.productId);
        });
    });
}

function sendProductRecommend() {
    if (!selectedRecommendProduct) {
        alert('請選擇一個商品');
        return;
    }
    
    const productCard = createProductCardHTML(selectedRecommendProduct, recommendType);
    
    appendMsg('other', productCard);
    
    const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
    history.push({ 
        role: 'assistant', 
        content: productCard,
        productData: selectedRecommendProduct,
        recommendType: recommendType
    });
    localStorage.setItem('sx_chat_history', JSON.stringify(history));
    
    const activeId = getActiveChatId();
    if (activeId) {
        const sessions = loadChatSessions();
        const target = sessions.find(s => s.id === activeId);
        if (target) {
            target.history = history;
            saveChatSessions(sessions);
        }
    }
    
    if (recommendType === 'order') {
        addToCart(selectedRecommendProduct);
    }
    
    closeProductRecommendPanel();
}

function createProductCardHTML(product, type) {
    const orderBadge = type === 'order' ? '<span class="product-order-badge">已為你下單</span>' : '';
    const message = type === 'order' 
        ? `我覺得這個不錯，已經幫你下單了！` 
        : `推薦你這個商品，看看喜不喜歡～`;
    
    const platformUrls = {
        amazon: 'https://www.amazon.com/s?k=',
        coupang: 'https://www.coupang.com/np/search?q=',
        shopee: 'https://shopee.tw/search?keyword=',
        taobao: 'https://s.taobao.com/search?q=',
        pinduoduo: 'https://mobile.yangkeduo.com/search_result.html?search_key=',
        mercari: 'https://www.mercari.com/jp/search/?keyword=',
        xianyu: 'https://www.goofish.com/search?q='
    };
    
    const platformConfig = platformUrls[product.platform];
    const externalUrl = product.sourceUrl || (platformConfig ? `${platformConfig}${encodeURIComponent(product.title)}` : null);
    const externalLink = externalUrl ? `<a href="${externalUrl}" target="_blank" class="product-external-link" onclick="event.stopPropagation()"><i class="fas fa-external-link-alt"></i> 前往平台</a>` : '';
    
    const isAdult = isAdultProduct(product);
    const shopSettings = getShopSettings();
    const showAdult = shopSettings.showAdultContent;
    const blurStyle = isAdult && !showAdult ? 'filter: blur(20px);' : '';
    const adultBadge = isAdult ? '<span style="position:absolute;top:8px;right:8px;background:rgba(239,68,68,0.9);color:#fff;font-size:10px;padding:2px 6px;border-radius:4px;">🔞</span>' : '';
    
    return `
        <div class="product-card-message" data-product-id="${product.id}" onclick="openProductDetail('${product.id}')">
            <div class="product-thumb" style="background: ${product.thumb}; ${blurStyle} position: relative;">
                ${adultBadge}
            </div>
            <h4>${product.title}</h4>
            <p>NT$ ${product.price}</p>
            <span>${product.platform || ''} · ${product.category || ''}</span>
            ${orderBadge}
        </div>
        <div style="margin-top:8px;color:#fff;font-size:13px;">${message}</div>
        ${externalLink}
    `;
}

function addToCart(product) {
    try {
        let cart = [];
        const raw = localStorage.getItem(SHOP_CART_KEY);
        if (raw) {
            cart = JSON.parse(raw);
        }
        
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.qty = (existingItem.qty || 1) + 1;
        } else {
            cart.push({ ...product, qty: 1 });
        }
        
        localStorage.setItem(SHOP_CART_KEY, JSON.stringify(cart));
        
        window.parent?.postMessage({
            type: 'SHOP_CART_UPDATED',
            payload: { product, action: 'add' }
        }, '*');
    } catch (e) {
        console.warn('Failed to add to cart', e);
    }
}

window.openProductDetail = function(productId) {
    window.parent?.postMessage({
        type: 'openApp',
        appId: 'taobao',
        payload: { productId: productId, action: 'viewDetail' }
    }, '*');
};

window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    
    if (data.type === 'SHOP_SEND_PRODUCT_RECOMMEND') {
        selectedRecommendProduct = data.product;
        recommendType = data.recommendType || 'recommend';
        sendProductRecommend();
    }
    
    if (data.type === 'SHOP_PRODUCTS_UPDATED') {
        if (productRecommendPanel?.classList.contains('active')) {
            loadAndRenderProducts();
        }
    }

    if (data.type === 'GIFT_SENT_TO_CHAT') {
        const gift = data.gift;
        if (gift) {
            const giftBubbleHtml = `
                <div class="gift-message-bubble" style="background: ${gift.bg}; padding: 16px; border-radius: 16px; display: inline-block; min-width: 150px; text-align: center;">
                    <div style="font-size: 48px; margin-bottom: 8px;">${gift.icon}</div>
                    <div style="font-weight: 600; color: #fff; font-size: 14px;">${gift.name}</div>
                    ${gift.message ? `<div style="font-size: 12px; color: rgba(255,255,255,0.9); margin-top: 6px; font-style: italic;">"${gift.message}"</div>` : ''}
                    <div style="font-size: 11px; color: rgba(255,255,255,0.7); margin-top: 8px;">來自 ${gift.sender}</div>
                </div>
            `;
            appendMsg('mine', giftBubbleHtml);

            const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
            history.push({ 
                role: 'user', 
                content: `送出了禮物券「${gift.name}」${gift.message ? `，留言：「${gift.message}」` : ''}`
            });
            localStorage.setItem('sx_chat_history', JSON.stringify(history));

            const activeId = getActiveChatId();
            if (activeId) {
                const sessions = loadChatSessions();
                const target = sessions.find(s => s.id === activeId);
                if (target) {
                    target.history = history;
                    saveChatSessions(sessions);
                }
            }
        }
    }

    if (data.type === 'GIFT_SEND_TO_FAN') {
        const giftId = data.giftId;
        const senderName = data.senderName || '藝人';
        const anonymous = data.anonymous;
        const message = data.message || '';

        const giftCatalog = {
            'coffee_basic': { name: '美式咖啡券', icon: '☕', bg: 'linear-gradient(135deg, #8B4513 0%, #D2691E 100%)' },
            'bubble_tea': { name: '珍珠奶茶券', icon: '🧋', bg: 'linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)' },
            'dessert': { name: '甜點券', icon: '🍰', bg: 'linear-gradient(135deg, #F48FB1 0%, #EC407A 100%)' },
            'birthday': { name: '生日禮物券', icon: '🎂', bg: 'linear-gradient(135deg, #F06292 0%, #E91E63 100%)' },
            'love': { name: '愛心禮物券', icon: '💝', bg: 'linear-gradient(135deg, #EF5350 0%, #C62828 100%)' }
        };

        const gift = giftCatalog[giftId] || { name: '神秘禮物', icon: '🎁', bg: 'linear-gradient(135deg, #666 0%, #999 100%)' };

        const giftBubbleHtml = `
            <div class="gift-message-bubble received" style="background: ${gift.bg}; padding: 16px; border-radius: 16px; display: inline-block; min-width: 150px; text-align: center;">
                <div style="font-size: 48px; margin-bottom: 8px;">${gift.icon}</div>
                <div style="font-weight: 600; color: #fff; font-size: 14px;">${gift.name}</div>
                ${message ? `<div style="font-size: 12px; color: rgba(255,255,255,0.9); margin-top: 6px; font-style: italic;">"${message}"</div>` : ''}
                <div style="font-size: 11px; color: rgba(255,255,255,0.7); margin-top: 8px;">來自 ${anonymous ? '神秘人' : senderName}</div>
            </div>
        `;
        appendMsg('other', giftBubbleHtml);

        const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
        history.push({ 
            role: 'assistant', 
            content: `送給你「${gift.name}」${message ? `：「${message}」` : ''}`
        });
        localStorage.setItem('sx_chat_history', JSON.stringify(history));

        const activeId = getActiveChatId();
        if (activeId) {
            const sessions = loadChatSessions();
            const target = sessions.find(s => s.id === activeId);
            if (target) {
                target.history = history;
                saveChatSessions(sessions);
            }
        }
    }
});

const MEMORY_TABLE_KEY = 'sx_memory_tables';
const MEMORY_SETTINGS_KEY = 'sx_memory_table_settings';
let currentMemoryTableData = null;

function getMemoryTableSettings() {
    try {
        const raw = localStorage.getItem(MEMORY_SETTINGS_KEY);
        if (raw) return JSON.parse(raw);
    } catch {}
    return { autoGenerate: false, autoRounds: 20 };
}

function saveMemoryTableSettings(settings) {
    localStorage.setItem(MEMORY_SETTINGS_KEY, JSON.stringify(settings));
}

function getMemoryTables() {
    try {
        const raw = localStorage.getItem(MEMORY_TABLE_KEY);
        if (raw) return JSON.parse(raw);
    } catch {}
    return [];
}

function saveMemoryTables(tables) {
    localStorage.setItem(MEMORY_TABLE_KEY, JSON.stringify(tables));
}

function openMemoryTablePanel() {
    const panel = document.getElementById('memory-table-panel');
    const autoToggle = document.getElementById('auto-memory-toggle');
    const autoRoundsInput = document.getElementById('auto-memory-rounds');
    const autoRoundsRow = document.getElementById('auto-memory-rounds-row');
    const roundsInput = document.getElementById('memory-rounds-input');
    const preview = document.getElementById('memory-table-preview');
    const addBtn = document.getElementById('memory-add-btn');
    
    if (!panel) return;
    
    const settings = getMemoryTableSettings();
    if (autoToggle) autoToggle.checked = settings.autoGenerate;
    if (autoRoundsInput) autoRoundsInput.value = settings.autoRounds;
    if (roundsInput) roundsInput.value = 30;
    
    if (autoRoundsRow) {
        autoRoundsRow.classList.toggle('active', settings.autoGenerate);
    }
    
    if (preview) {
        preview.innerHTML = '<div class="memory-table-empty">點擊「生成記憶表格」開始</div>';
    }
    
    if (addBtn) addBtn.disabled = true;
    currentMemoryTableData = null;
    
    renderSavedMemoryTables();
    panel.classList.add('active');
}

function closeMemoryTablePanel() {
    const panel = document.getElementById('memory-table-panel');
    panel?.classList.remove('active');
}

function generateMemoryTable() {
    const roundsInput = document.getElementById('memory-rounds-input');
    const preview = document.getElementById('memory-table-preview');
    const addBtn = document.getElementById('memory-add-btn');
    
    const rounds = parseInt(roundsInput?.value) || 30;
    const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
    
    if (history.length === 0) {
        if (preview) {
            preview.innerHTML = '<div class="memory-table-empty">目前沒有對話記錄</div>';
        }
        return;
    }
    
    const recentHistory = history.slice(-rounds * 2);
    
    const memoryEntries = [];
    let currentTopic = '';
    let topicStart = 0;
    
    for (let i = 0; i < recentHistory.length; i += 2) {
        const userMsg = recentHistory[i];
        const aiMsg = recentHistory[i + 1];
        
        if (!userMsg || !aiMsg) continue;
        
        const userContent = String(userMsg.content || '').replace(/<[^>]*>/g, '').substring(0, 100);
        const aiContent = String(aiMsg.content || '').replace(/<[^>]*>/g, '').substring(0, 200);
        
        const keywords = extractKeywords(userContent + ' ' + aiContent);
        
        memoryEntries.push({
            round: Math.floor(i / 2) + 1,
            timestamp: new Date().toISOString(),
            userSummary: userContent.substring(0, 50) + (userContent.length > 50 ? '...' : ''),
            aiSummary: aiContent.substring(0, 80) + (aiContent.length > 80 ? '...' : ''),
            keywords: keywords,
            topic: currentTopic || '日常對話'
        });
    }
    
    currentMemoryTableData = {
        id: `memory_${Date.now()}`,
        createdAt: new Date().toISOString(),
        charName: charConfig?.name || getActiveConfig().name || 'AI 助理',
        userName: userConfig?.name || localStorage.getItem('sx_user_name') || 'User',
        entries: memoryEntries,
        rounds: rounds
    };
    
    renderMemoryTablePreview(currentMemoryTableData);
    
    if (addBtn) addBtn.disabled = false;
}

function extractKeywords(text) {
    const stopWords = ['的', '是', '了', '我', '你', '他', '她', '它', '我們', '你們', '他們', '這', '那', '有', '在', '不', '就', '也', '會', '能', '要', '可以', '什麼', '怎麼', '為什麼', '嗎', '呢', '吧', '啊', '嗯', '哦', '好', '對', '很', '都', '還', '但', '如果', '因為', '所以', '然後', '或者', '而且', '可是', '不過'];
    
    const words = text.split(/[\s,，。！？!?.;；：:""''「」【】\[\]()（）]+/);
    const filtered = words.filter(w => w.length >= 2 && !stopWords.includes(w));
    
    const uniqueWords = [...new Set(filtered)];
    return uniqueWords.slice(0, 5).join(', ');
}

function renderMemoryTablePreview(data) {
    const preview = document.getElementById('memory-table-preview');
    if (!preview || !data) return;
    
    let html = `
        <div class="memory-table-content">
            <table>
                <thead>
                    <tr>
                        <th>輪次</th>
                        <th>${sanitizeText(data.userName)} 說</th>
                        <th>${sanitizeText(data.charName)} 回應</th>
                        <th>關鍵字</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    data.entries.forEach(entry => {
        html += `
            <tr>
                <td>${entry.round}</td>
                <td>${sanitizeText(entry.userSummary)}</td>
                <td>${sanitizeText(entry.aiSummary)}</td>
                <td>${sanitizeText(entry.keywords)}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    preview.innerHTML = html;
}

function addMemoryToLongTerm() {
    if (!currentMemoryTableData) return;
    
    const tables = getMemoryTables();
    tables.unshift(currentMemoryTableData);
    saveMemoryTables(tables);
    
    renderSavedMemoryTables();
    
    const addBtn = document.getElementById('memory-add-btn');
    if (addBtn) addBtn.disabled = true;
    
    alert('已加入長期記憶！');
}

function renderSavedMemoryTables() {
    const container = document.getElementById('memory-saved-items');
    if (!container) return;
    
    const tables = getMemoryTables();
    
    if (tables.length === 0) {
        container.innerHTML = '<div class="memory-saved-empty">尚未儲存任何記憶表格</div>';
        return;
    }
    
    container.innerHTML = tables.map((table, index) => {
        const date = new Date(table.createdAt).toLocaleString('zh-TW');
        return `
            <div class="memory-saved-item" data-index="${index}">
                <div class="memory-saved-item-info">
                    <div class="memory-saved-item-name">${sanitizeText(table.charName)} - ${table.rounds} 輪對話</div>
                    <div class="memory-saved-item-date">${date}</div>
                </div>
                <div class="memory-saved-item-actions">
                    <button onclick="viewMemoryTable(${index})" title="查看"><i class="fas fa-eye"></i></button>
                    <button onclick="exportMemoryTable(${index}, 'html')" title="匯出 HTML"><i class="fas fa-code"></i></button>
                    <button onclick="exportMemoryTable(${index}, 'txt')" title="匯出 TXT"><i class="fas fa-file-alt"></i></button>
                    <button class="delete-btn" onclick="deleteMemoryTable(${index})" title="刪除"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    }).join('');
}

window.viewMemoryTable = function(index) {
    const tables = getMemoryTables();
    const table = tables[index];
    if (table) {
        currentMemoryTableData = table;
        renderMemoryTablePreview(table);
    }
};

window.deleteMemoryTable = function(index) {
    if (!confirm('確定要刪除此記憶表格嗎？')) return;
    
    const tables = getMemoryTables();
    tables.splice(index, 1);
    saveMemoryTables(tables);
    renderSavedMemoryTables();
};

function exportMemoryTableToFormat(table, format) {
    const date = new Date(table.createdAt).toLocaleString('zh-TW');
    
    if (format === 'html') {
        let html = `<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>記憶表格 - ${sanitizeText(table.charName)}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: #fff; padding: 20px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #333; border-bottom: 2px solid #fbe100; padding-bottom: 10px; }
        .meta { color: #666; font-size: 14px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; font-size: 14px; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background: #fbe100; color: #333; }
        tr:nth-child(even) { background: #f9f9f9; }
        .footer { margin-top: 20px; font-size: 12px; color: #999; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <h1>記憶表格</h1>
        <div class="meta">
            <p><strong>角色：</strong>${sanitizeText(table.charName)}</p>
            <p><strong>用戶：</strong>${sanitizeText(table.userName)}</p>
            <p><strong>對話輪數：</strong>${table.rounds} 輪</p>
            <p><strong>生成時間：</strong>${date}</p>
        </div>
        <table>
            <thead>
                <tr>
                    <th>輪次</th>
                    <th>${sanitizeText(table.userName)} 說</th>
                    <th>${sanitizeText(table.charName)} 回應</th>
                    <th>關鍵字</th>
                </tr>
            </thead>
            <tbody>
`;
        
        table.entries.forEach(entry => {
            html += `                <tr>
                    <td>${entry.round}</td>
                    <td>${sanitizeText(entry.userSummary)}</td>
                    <td>${sanitizeText(entry.aiSummary)}</td>
                    <td>${sanitizeText(entry.keywords)}</td>
                </tr>
`;
        });
        
        html += `            </tbody>
        </table>
        <div class="footer">
            <p>由 SxiPhone 聊天應用生成</p>
        </div>
    </div>
</body>
</html>`;
        return html;
        
    } else {
        let txt = `記憶表格
========================================

角色：${table.charName}
用戶：${table.userName}
對話輪數：${table.rounds} 輪
生成時間：${date}

----------------------------------------

`;
        
        table.entries.forEach(entry => {
            txt += `【第 ${entry.round} 輪】
${table.userName}：${entry.userSummary}
${table.charName}：${entry.aiSummary}
關鍵字：${entry.keywords}

`;
        });
        
        txt += `----------------------------------------
由 SxiPhone 聊天應用生成
`;
        return txt;
    }
}

window.exportMemoryTable = function(index, format) {
    const tables = getMemoryTables();
    const table = tables[index];
    if (!table) return;
    
    const content = exportMemoryTableToFormat(table, format);
    const mimeType = format === 'html' ? 'text/html' : 'text/plain';
    const extension = format === 'html' ? 'html' : 'txt';
    const filename = `memory_${table.charName}_${new Date(table.createdAt).toISOString().split('T')[0]}.${extension}`;
    
    const blob = new Blob([content], { type: mimeType + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    saveToSettingsFolder(table, format, filename);
};

function saveToSettingsFolder(table, format, filename) {
    try {
        const content = exportMemoryTableToFormat(table, format);
        const folderKey = 'sx_app_settings_folder';
        
        let folder = {};
        try {
            const raw = localStorage.getItem(folderKey);
            if (raw) folder = JSON.parse(raw);
        } catch {}
        
        if (!folder.memoryTables) folder.memoryTables = [];
        
        folder.memoryTables.push({
            id: table.id,
            filename: filename,
            format: format,
            createdAt: new Date().toISOString(),
            charName: table.charName,
            content: content
        });
        
        localStorage.setItem(folderKey, JSON.stringify(folder));
    } catch (e) {
        console.warn('Failed to save to settings folder', e);
    }
}

function exportCurrentMemoryTable(format) {
    if (!currentMemoryTableData) {
        alert('請先生成記憶表格');
        return;
    }
    
    const content = exportMemoryTableToFormat(currentMemoryTableData, format);
    const mimeType = format === 'html' ? 'text/html' : 'text/plain';
    const extension = format === 'html' ? 'html' : 'txt';
    const filename = `memory_${currentMemoryTableData.charName}_${new Date().toISOString().split('T')[0]}.${extension}`;
    
    const blob = new Blob([content], { type: mimeType + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

let conversationRoundCounter = 0;

function checkAutoMemoryGeneration() {
    const settings = getMemoryTableSettings();
    if (!settings.autoGenerate) return;
    
    const history = JSON.parse(localStorage.getItem('sx_chat_history') || '[]');
    const rounds = Math.floor(history.length / 2);
    
    if (rounds > 0 && rounds % settings.autoRounds === 0 && rounds !== conversationRoundCounter) {
        conversationRoundCounter = rounds;
        
        const autoRoundsInput = document.getElementById('memory-rounds-input');
        if (autoRoundsInput) autoRoundsInput.value = settings.autoRounds;
        
        generateMemoryTable();
        
        if (currentMemoryTableData) {
            addMemoryToLongTerm();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const memoryPanel = document.getElementById('memory-table-panel');
    const memoryCloseBtn = document.getElementById('memory-table-close');
    const autoToggle = document.getElementById('auto-memory-toggle');
    const autoRoundsRow = document.getElementById('auto-memory-rounds-row');
    const generateBtn = document.getElementById('memory-generate-btn');
    const addBtn = document.getElementById('memory-add-btn');
    const exportHtmlBtn = document.getElementById('memory-export-html');
    const exportTxtBtn = document.getElementById('memory-export-txt');
    
    memoryCloseBtn?.addEventListener('click', closeMemoryTablePanel);
    
    memoryPanel?.addEventListener('click', (e) => {
        if (e.target === memoryPanel) closeMemoryTablePanel();
    });
    
    autoToggle?.addEventListener('change', () => {
        const settings = getMemoryTableSettings();
        settings.autoGenerate = autoToggle.checked;
        saveMemoryTableSettings(settings);
        
        if (autoRoundsRow) {
            autoRoundsRow.classList.toggle('active', autoToggle.checked);
        }
    });
    
    document.getElementById('auto-memory-rounds')?.addEventListener('change', (e) => {
        const settings = getMemoryTableSettings();
        settings.autoRounds = parseInt(e.target.value) || 20;
        saveMemoryTableSettings(settings);
    });
    
    generateBtn?.addEventListener('click', generateMemoryTable);
    addBtn?.addEventListener('click', addMemoryToLongTerm);
    exportHtmlBtn?.addEventListener('click', () => exportCurrentMemoryTable('html'));
    exportTxtBtn?.addEventListener('click', () => exportCurrentMemoryTable('txt'));
});

const originalAppendHistoryAndSession = appendHistoryAndSession;
appendHistoryAndSession = function(role, content) {
    originalAppendHistoryAndSession(role, content);
    checkAutoMemoryGeneration();
    
    if (window.AppMemoryHelper) {
        window.AppMemoryHelper.hold(content, {
            type: 'chat_message',
            importance: 5,
            tags: [role === 'user' ? 'user_message' : 'ai_response'],
            metadata: {
                role,
                sessionId: getActiveChatId(),
                charName: charConfig?.name || localStorage.getItem('sx_char_name') || 'AI',
                userName: userConfig?.name || localStorage.getItem('sx_user_name') || 'User'
            }
        }).catch(e => {
            console.warn('[Chat] 記憶儲存失敗:', e);
        });
    }
};

const initAppMemoryHelper = () => {
    if (window.AppMemoryHelper) {
        window.AppMemoryHelper.init('chat');
        console.log('[Chat] AppMemoryHelper 已初始化');
    }
};

const checkAndPerformAwakening = async () => {
    if (!window.AppMemoryHelper) {
        await initAppMemoryHelper();
    }
    
    if (window.AppMemoryHelper) {
        try {
            const result = await window.AppMemoryHelper.conversationStart();
            
            if (result && result.needsAwakening) {
                console.log('[Chat] 每日喚醒完成:', {
                    surfaced: result.awakening?.surfaced?.length || 0,
                    collects: result.awakening?.collects?.length || 0
                });
                
                return result.context;
            }
            
            return result?.context || null;
        } catch (e) {
            console.warn('[Chat] 喚醒檢查失敗:', e);
            return null;
        }
    }
    
    return null;
};

const getAwakeningContextForPrompt = async () => {
    if (!window.AppMemoryHelper) {
        await initAppMemoryHelper();
    }
    
    if (window.AppMemoryHelper) {
        try {
            const result = await window.AppMemoryHelper.conversationStart();
            return result?.context || null;
        } catch (e) {
            console.warn('[Chat] 獲取喚醒上下文失敗:', e);
            return null;
        }
    }
    
    return null;
};

const formatAwakeningForSystemPrompt = (context) => {
    if (!context) return '';
    
    let prompt = '\n\n【每日喚醒記憶】\n';
    
    if (context.collects && context.collects.length > 0) {
        prompt += '昨日留下的感受：\n';
        for (const c of context.collects.slice(0, 5)) {
            prompt += `- ${c.feel}\n`;
        }
        prompt += '\n';
    }
    
    if (context.surfaced && context.surfaced.length > 0) {
        prompt += '記得的片段：\n';
        for (const m of context.surfaced.slice(0, 5)) {
            prompt += `- ${m.content}\n`;
        }
        prompt += '\n';
    }
    
    if (context.emotionalTone) {
        prompt += `目前情緒狀態：${context.emotionalTone.label}\n`;
    }
    
    if (context.greeting) {
        prompt += `\n開場白建議：${context.greeting}\n`;
    }
    
    return prompt;
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(initAppMemoryHelper, 1000);
    });
} else {
    setTimeout(initAppMemoryHelper, 1000);
}

// 監聽資料還原事件
window.addEventListener('sxiphone-data-restored', (event) => {
    console.log('[Chat] 收到資料還原通知，重新載入設定...');
    charConfig = getActiveConfig();
    userConfig = getUserConfig();
    
    const nameEl = document.getElementById('display-name');
    const chatTitleEl = document.getElementById('chat-detail-title');
    const hintEl = document.getElementById('hint-name');
    const charPersInput = document.getElementById('set-personality');
    const charBackInput = document.getElementById('set-background');
    const charNameInput = document.getElementById('set-name');
    
    const displayName = localStorage.getItem('sx_char_name') || charConfig.name || "AI 助理";
    
    if (nameEl) nameEl.innerText = displayName;
    if (chatTitleEl) chatTitleEl.innerText = displayName;
    if (hintEl) hintEl.innerText = displayName;
    if (charPersInput) charPersInput.value = localStorage.getItem('sx_char_personality') || charConfig.personality || "";
    if (charBackInput) charBackInput.value = localStorage.getItem('sx_char_background') || charConfig.background || "";
    if (charNameInput) charNameInput.value = displayName;
    
    renderChatListFromStorage();
});
