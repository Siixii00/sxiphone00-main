const roleButtons = document.querySelectorAll('.role-btn');
const artistView = document.getElementById('artist-view');
const userView = document.getElementById('user-view');

const artistFeed = document.getElementById('artist-feed');
const userFeed = document.getElementById('user-feed');

const artistInput = document.getElementById('artist-input');
const userInput = document.getElementById('user-input');

const artistSendBtn = document.getElementById('artist-send');
const userSendBtn = document.getElementById('user-send');
const refreshBtn = document.getElementById('refresh-btn');
const fanToneSelect = document.getElementById('fan-tone');
const fanCountSelect = document.getElementById('fan-count');
const generateFansBtn = document.getElementById('generate-fans');
const fanGenStatus = document.getElementById('fan-gen-status');

const GIFT_RECEIVED_KEY = 'sx_bubbles_received_gifts';

const state = {
  artistMessages: [
    { role: 'artist', text: '안녕 💜 今天也謝謝你來 bubble！' },
    { role: 'artist', text: '我剛練完舞，等等會去吃晚餐～' },
    { role: 'user', text: '今天辛苦了！記得多喝水 🫶' }
  ],
  userMessages: [
    { role: 'artist', text: '早安！我正在車上去拍攝現場。' },
    { role: 'user', text: '路上小心～今天會看直播！' },
    { role: 'artist', text: '收到！等我下班後再來聊 😆' }
  ],
  receivedGifts: []
};

const saveBubblesData = () => {
  try {
    localStorage.setItem(GIFT_RECEIVED_KEY, JSON.stringify(state.receivedGifts));
    console.log("Bubbles數據已保存至 localStorage");
  } catch (e) {
    console.error("保存Bubbles數據失敗:", e);
  }
};

const saveToPersistentStorage = async () => {
  saveBubblesData();
  if (typeof localforage !== 'undefined') {
    try {
      const existingData = await localforage.getItem('sx_app_persisted_data') || {};
      await localforage.setItem('sx_app_persisted_data', {
        ...existingData,
        sx_bubbles_received_gifts: state.receivedGifts
      });
      console.log("Bubbles數據已保存至 IndexedDB");
    } catch (e) {
      console.error("IndexedDB 保存失敗:", e);
    }
  }
};

window.addEventListener('pagehide', () => {
  saveBubblesData();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    saveBubblesData();
  }
});

window.addEventListener('message', (event) => {
  if (event.data?.type === 'APP_WILL_CLOSE') {
    saveBubblesData();
  }
});

const fanReplyPool = {
  cute: [
    '歐膩今天也超漂亮！一直都在這裡等你 💜',
    '看到你的訊息就被治癒了，真的好幸福！',
    '今天也要記得好好吃飯喔，我們都很愛你！'
  ],
  emotional: [
    '你一句「辛苦了」真的讓我哭出來，謝謝你。',
    '你的存在讓我撐過了很難的日子，真的很感謝。',
    '不管你今天狀態如何，我都會一直支持你。'
  ],
  hype: [
    '啊啊啊啊今天又是封神現場！！！',
    '這個舞台我可以重播 100 次，太誇張了！',
    '女王降臨！！全場都在尖叫我也是！！'
  ]
};

function renderFeed(element, messages) {
  if (!element) return;

  element.innerHTML = messages.map(message => `
    <article class="msg ${message.role}">${message.text}</article>
  `).join('');

  element.scrollTop = element.scrollHeight;
}

function renderAll() {
  renderFeed(artistFeed, state.artistMessages);
  renderFeed(userFeed, state.userMessages);
}

function switchView(viewName) {
  const isArtist = viewName === 'artist';

  artistView.classList.toggle('active', isArtist);
  userView.classList.toggle('active', !isArtist);

  roleButtons.forEach(button => {
    const active = button.dataset.view === viewName;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
}

function sendArtistMessage() {
  const text = artistInput.value.trim();
  if (!text) return;

  state.artistMessages.push({ role: 'artist', text });
  artistInput.value = '';
  renderFeed(artistFeed, state.artistMessages);
}

async function generateFanReplies() {
  const tone = fanToneSelect?.value || 'cute';
  const count = Number.parseInt(fanCountSelect?.value || '5', 10);
  const pool = fanReplyPool[tone] || fanReplyPool.cute;

  if (fanGenStatus) fanGenStatus.textContent = 'AI 生成中...';
  if (generateFansBtn) generateFansBtn.disabled = true;

  for (let index = 0; index < count; index += 1) {
    await new Promise(resolve => setTimeout(resolve, 120));
    const text = pool[Math.floor(Math.random() * pool.length)];
    state.artistMessages.push({ role: 'fan', text });
  }

  renderFeed(artistFeed, state.artistMessages);
  if (fanGenStatus) fanGenStatus.textContent = `已生成 ${count} 則粉絲回覆`;
  if (generateFansBtn) generateFansBtn.disabled = false;
}

function sendUserMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  state.userMessages.push({ role: 'user', text });
  userInput.value = '';
  renderFeed(userFeed, state.userMessages);

  setTimeout(() => {
    const autoReplies = [
      '看到了！謝謝你留言給我 💜',
      '等等空檔我會再上來回大家～',
      '收到你的訊息了！今天也一起加油 ✨'
    ];

    const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
    state.userMessages.push({ role: 'artist', text: reply });
    renderFeed(userFeed, state.userMessages);
  }, 900);
}

function bindEvents() {
  roleButtons.forEach(button => {
    button.addEventListener('click', () => {
      switchView(button.dataset.view || 'artist');
    });
  });

  artistSendBtn?.addEventListener('click', sendArtistMessage);
  userSendBtn?.addEventListener('click', sendUserMessage);
  generateFansBtn?.addEventListener('click', generateFanReplies);

  artistInput?.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      sendArtistMessage();
    }
  });

  userInput?.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      sendUserMessage();
    }
  });

  refreshBtn?.addEventListener('click', renderAll);

  const artistGiftBtn = document.getElementById('artist-gift-btn');
  const giftPanel = document.getElementById('artist-gift-panel');
  const giftPanelClose = document.getElementById('gift-panel-close');
  const giftSendBtn = document.getElementById('gift-send-btn');
  const giftOptions = document.querySelectorAll('.gift-option');

  let selectedGiftId = null;

  artistGiftBtn?.addEventListener('click', () => {
    giftPanel?.classList.add('active');
  });

  giftPanelClose?.addEventListener('click', () => {
    giftPanel?.classList.remove('active');
  });

  giftOptions.forEach(option => {
    option.addEventListener('click', () => {
      giftOptions.forEach(o => o.classList.remove('selected'));
      option.classList.add('selected');
      selectedGiftId = option.dataset.gift;
    });
  });

  giftSendBtn?.addEventListener('click', () => {
    if (!selectedGiftId) {
      alert('請選擇一個禮物券');
      return;
    }

    const message = document.getElementById('gift-fan-message')?.value || '';
    const anonymous = document.getElementById('gift-anonymous')?.checked || false;

    sendGiftToFan(selectedGiftId, message, anonymous);

    giftPanel?.classList.remove('active');
    selectedGiftId = null;
    giftOptions.forEach(o => o.classList.remove('selected'));
    if (document.getElementById('gift-fan-message')) {
      document.getElementById('gift-fan-message').value = '';
    }
    if (document.getElementById('gift-anonymous')) {
      document.getElementById('gift-anonymous').checked = false;
    }
  });
}

function loadSxSettings() {
  if (typeof SxSettings === 'undefined') return null;
  const settings = SxSettings.getSettingsSnapshot();
  console.log('[bubbles] Loaded settings:', {
    characters: settings.characters.length,
    users: settings.users.length,
    npcs: settings.npcs.length
  });
  return settings;
}

loadSxSettings();
loadReceivedGifts();
renderAll();
bindEvents();
setupGiftListener();
console.log('Loaded app: bubbles');

function loadReceivedGifts() {
  try {
    state.receivedGifts = JSON.parse(localStorage.getItem(GIFT_RECEIVED_KEY) || '[]');
  } catch {
    state.receivedGifts = [];
  }
}

function saveReceivedGifts() {
  localStorage.setItem(GIFT_RECEIVED_KEY, JSON.stringify(state.receivedGifts));
}

function setupGiftListener() {
  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;

    if (data.type === 'GIFT_SENT_TO_BUBBLES') {
      const gift = data.gift;
      state.receivedGifts.push({
        id: `gift_${Date.now()}`,
        giftId: gift.id,
        name: gift.name,
        icon: gift.icon,
        bg: gift.bg,
        message: gift.message || '',
        sender: gift.sender || '神秘人',
        timestamp: Date.now()
      });
      saveReceivedGifts();

      state.artistMessages.push({
        role: 'user',
        text: `${gift.icon} ${gift.sender} 送出了禮物券「${gift.name}」${gift.message ? `：${gift.message}` : ''}`
      });
      renderFeed(artistFeed, state.artistMessages);

      setTimeout(() => {
        const replies = [
          '哇！謝謝你的禮物 💜',
          '收到你的心意了！好開心 ✨',
          '這是我最喜歡的！謝謝你 🥹',
          '你太貼心了！會好好使用的 💕'
        ];
        const reply = replies[Math.floor(Math.random() * replies.length)];
        state.artistMessages.push({ role: 'artist', text: reply });
        renderFeed(artistFeed, state.artistMessages);
      }, 1000);
    }
  });
}

function sendGiftToFan(giftId, fanMessage, anonymous) {
  const giftCatalog = {
    'coffee_basic': { name: '美式咖啡券', icon: '☕', bg: 'linear-gradient(135deg, #8B4513 0%, #D2691E 100%)', price: 80 },
    'bubble_tea': { name: '珍珠奶茶券', icon: '🧋', bg: 'linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)', price: 50 },
    'dessert': { name: '甜點券', icon: '🍰', bg: 'linear-gradient(135deg, #F48FB1 0%, #EC407A 100%)', price: 150 },
    'birthday': { name: '生日禮物券', icon: '🎂', bg: 'linear-gradient(135deg, #F06292 0%, #E91E63 100%)', price: 500 },
    'love': { name: '愛心禮物券', icon: '💝', bg: 'linear-gradient(135deg, #EF5350 0%, #C62828 100%)', price: 999 }
  };

  const gift = giftCatalog[giftId] || { name: '神秘禮物', icon: '🎁', bg: 'linear-gradient(135deg, #666 0%, #999 100%)', price: 100 };
  const charName = localStorage.getItem('sx_char_name') || '藝人';

  state.artistMessages.push({
    role: 'artist',
    text: `${gift.icon} 送給大家「${gift.name}」！${fanMessage ? `\n${fanMessage}` : ''}`
  });
  renderFeed(artistFeed, state.artistMessages);

  // 發送付款通知到 kakaopay
  if (gift.price) {
    window.parent?.postMessage({
      type: 'KAKAOPAY_CREATOR_SUPPORT',
      amount: gift.price,
      creatorName: charName,
      source: 'bubbles'
    }, '*');
  }

  if (window.parent && window.parent !== window) {
    window.parent.postMessage({
      type: 'GIFT_SEND_TO_FAN',
      giftId,
      senderName: anonymous ? '' : charName,
      anonymous,
      message: fanMessage || ''
    }, '*');
  }
}

window.sendGiftToFan = sendGiftToFan;

