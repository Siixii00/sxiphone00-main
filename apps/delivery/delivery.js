const categoryRow = document.getElementById('category-row');
const restaurantList = document.getElementById('restaurant-list');
const searchInput = document.getElementById('search-input');
const sortBtn = document.getElementById('sort-btn');

const cartToggleBtn = document.getElementById('cart-toggle-btn');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartSheet = document.getElementById('cart-sheet');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const cartBadgeEl = document.getElementById('cart-badge');
const checkoutBtn = document.getElementById('checkout-btn');

const categories = ['全部', '便當', '早午餐', '炸物', '麵食', '甜點', '飲料'];

const stores = [
  {
    id: 'taipei-bento-lab',
    name: '台北便當研究所',
    category: '便當',
    rating: 4.8,
    eta: '18-28 分鐘',
    fee: 15,
    distance: '1.3 km',
    cover: 'linear-gradient(135deg,#ffd89b,#19547b)',
    dishes: [
      { id: 'bento-1', name: '炙燒雞腿便當', price: 165 },
      { id: 'bento-2', name: '椒鹽排骨便當', price: 170 },
      { id: 'bento-3', name: '香煎鮭魚便當', price: 198 }
    ]
  },
  {
    id: 'soul-noodle',
    name: '麵魂 SOUL Noodle',
    category: '麵食',
    rating: 4.7,
    eta: '20-30 分鐘',
    fee: 10,
    distance: '1.8 km',
    cover: 'linear-gradient(135deg,#f6d365,#fda085)',
    dishes: [
      { id: 'noodle-1', name: '紅燒牛肉麵', price: 210 },
      { id: 'noodle-2', name: '麻醬拌麵', price: 130 },
      { id: 'noodle-3', name: '炸醬麵', price: 120 }
    ]
  },
  {
    id: 'crispy-lab',
    name: '酥炸研究室',
    category: '炸物',
    rating: 4.6,
    eta: '15-25 分鐘',
    fee: 20,
    distance: '0.9 km',
    cover: 'linear-gradient(135deg,#f093fb,#f5576c)',
    dishes: [
      { id: 'fried-1', name: '無骨鹽酥雞', price: 95 },
      { id: 'fried-2', name: '黃金地瓜條', price: 70 },
      { id: 'fried-3', name: '酥炸杏鮑菇', price: 80 }
    ]
  },
  {
    id: 'morning-room',
    name: '晨間房間 Morning Room',
    category: '早午餐',
    rating: 4.9,
    eta: '25-35 分鐘',
    fee: 0,
    distance: '2.1 km',
    cover: 'linear-gradient(135deg,#84fab0,#8fd3f4)',
    dishes: [
      { id: 'brunch-1', name: '嫩蛋酪梨吐司', price: 180 },
      { id: 'brunch-2', name: '煙燻鮭魚貝果', price: 210 },
      { id: 'brunch-3', name: '蜂蜜優格碗', price: 150 }
    ]
  },
  {
    id: 'sugar-cloud',
    name: '糖霧甜點店',
    category: '甜點',
    rating: 4.5,
    eta: '20-30 分鐘',
    fee: 25,
    distance: '2.6 km',
    cover: 'linear-gradient(135deg,#fbc2eb,#a6c1ee)',
    dishes: [
      { id: 'dessert-1', name: '海鹽焦糖生乳卷', price: 140 },
      { id: 'dessert-2', name: '提拉米蘇盒子', price: 160 },
      { id: 'dessert-3', name: '草莓奶酪', price: 120 }
    ]
  },
  {
    id: 'tea-wave',
    name: '茶浪 Tea Wave',
    category: '飲料',
    rating: 4.7,
    eta: '10-18 分鐘',
    fee: 0,
    distance: '0.7 km',
    cover: 'linear-gradient(135deg,#a1c4fd,#c2e9fb)',
    dishes: [
      { id: 'drink-1', name: '黑糖珍珠鮮奶', price: 75 },
      { id: 'drink-2', name: '青檸四季春', price: 65 },
      { id: 'drink-3', name: '焙茶拿鐵', price: 90 }
    ]
  }
];

let activeCategory = '全部';
let sortMode = 'rating';
let keyword = '';
const cart = new Map();

function formatPrice(price) {
  return `NT$ ${price}`;
}

function getFilteredStores() {
  return stores
    .filter(store => activeCategory === '全部' || store.category === activeCategory)
    .filter(store => {
      if (!keyword) return true;
      const merged = `${store.name} ${store.category} ${store.dishes.map(d => d.name).join(' ')}`.toLowerCase();
      return merged.includes(keyword.toLowerCase());
    })
    .sort((a, b) => {
      if (sortMode === 'delivery') return a.fee - b.fee;
      return b.rating - a.rating;
    });
}

function renderCategories() {
  categoryRow.innerHTML = categories
    .map(category => `<button class="chip-btn ${category === activeCategory ? 'active' : ''}" data-category="${category}">${category}</button>`)
    .join('');
}

function renderStores() {
  const data = getFilteredStores();
  if (data.length === 0) {
    restaurantList.innerHTML = `<div class="restaurant-card"><div class="restaurant-body">找不到符合條件的餐廳，試試其他分類或關鍵字。</div></div>`;
    return;
  }

  restaurantList.innerHTML = data
    .map(store => {
      const dishes = store.dishes
        .map(dish => `
          <article class="dish-pill">
            <h5>${dish.name}</h5>
            <p>${formatPrice(dish.price)}</p>
            <button type="button" data-action="add" data-store-id="${store.id}" data-dish-id="${dish.id}">加入購物車</button>
          </article>
        `)
        .join('');

      return `
        <article class="restaurant-card">
          <div class="cover" style="background:${store.cover};">
            <span class="eta-badge">${store.eta}</span>
          </div>
          <div class="restaurant-body">
            <div class="restaurant-head">
              <h4>${store.name}</h4>
              <strong>⭐ ${store.rating.toFixed(1)}</strong>
            </div>
            <p class="restaurant-meta">${store.category} · ${store.distance} · 運費 ${store.fee === 0 ? '免費' : formatPrice(store.fee)}</p>
            <div class="dish-row">${dishes}</div>
          </div>
        </article>
      `;
    })
    .join('');
}

function getDishById(storeId, dishId) {
  const store = stores.find(item => item.id === storeId);
  if (!store) return null;
  const dish = store.dishes.find(item => item.id === dishId);
  if (!dish) return null;
  return { ...dish, storeId, storeName: store.name };
}

function addToCart(storeId, dishId) {
  const dish = getDishById(storeId, dishId);
  if (!dish) return;
  const key = `${storeId}:${dishId}`;
  const item = cart.get(key);
  if (item) {
    item.qty += 1;
    cart.set(key, item);
  } else {
    cart.set(key, { ...dish, qty: 1 });
  }
  renderCart();
}

function updateCartItem(key, delta) {
  const item = cart.get(key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart.delete(key);
  } else {
    cart.set(key, item);
  }
  renderCart();
}

function renderCart() {
  const items = [...cart.entries()];
  const totalQty = items.reduce((sum, [, item]) => sum + item.qty, 0);
  const total = items.reduce((sum, [, item]) => sum + (item.price * item.qty), 0);

  cartBadgeEl.textContent = String(totalQty);
  cartTotalEl.textContent = formatPrice(total);

  if (items.length === 0) {
    cartItemsEl.innerHTML = '<p style="color:#8b8d92;font-size:13px;">購物車是空的，去選幾道餐點吧。</p>';
    return;
  }

  cartItemsEl.innerHTML = items
    .map(([key, item]) => `
      <article class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <p>${item.storeName} · ${formatPrice(item.price)}</p>
        </div>
        <div class="qty-control">
          <button type="button" data-action="qty-minus" data-key="${key}">-</button>
          <span>${item.qty}</span>
          <button type="button" data-action="qty-plus" data-key="${key}">+</button>
        </div>
      </article>
    `)
    .join('');
}

categoryRow?.addEventListener('click', event => {
  const btn = event.target.closest('[data-category]');
  if (!btn) return;
  activeCategory = btn.dataset.category;
  renderCategories();
  renderStores();
});

restaurantList?.addEventListener('click', event => {
  const btn = event.target.closest('[data-action="add"]');
  if (!btn) return;
  addToCart(btn.dataset.storeId, btn.dataset.dishId);
});

cartItemsEl?.addEventListener('click', event => {
  const plus = event.target.closest('[data-action="qty-plus"]');
  if (plus) {
    updateCartItem(plus.dataset.key, 1);
    return;
  }
  const minus = event.target.closest('[data-action="qty-minus"]');
  if (minus) {
    updateCartItem(minus.dataset.key, -1);
  }
});

searchInput?.addEventListener('input', () => {
  keyword = searchInput.value.trim();
  renderStores();
});

sortBtn?.addEventListener('click', () => {
  sortMode = sortMode === 'rating' ? 'delivery' : 'rating';
  sortBtn.textContent = sortMode === 'rating' ? '依評分' : '依運費';
  renderStores();
});

cartToggleBtn?.addEventListener('click', () => {
  cartSheet?.classList.toggle('hidden');
});

cartCloseBtn?.addEventListener('click', () => {
  cartSheet?.classList.add('hidden');
});

checkoutBtn?.addEventListener('click', () => {
  if (cart.size === 0) {
    checkoutBtn.textContent = '請先加入餐點';
    setTimeout(() => {
      checkoutBtn.textContent = '前往結帳';
    }, 900);
    return;
  }
  
  const items = [...cart.entries()];
  const total = items.reduce((sum, [, item]) => sum + (item.price * item.qty), 0);
  const itemNames = items.map(([, item]) => `${item.name} x${item.qty}`).join('、');
  const storeNames = [...new Set(items.map(([, item]) => item.storeName))].join('、');
  
  // 發送付款通知到 kakaopay
  window.parent?.postMessage({
    type: 'KAKAOPAY_DELIVERY',
    amount: total,
    storeName: storeNames,
    items: itemNames,
    source: 'delivery'
  }, '*');
  
  checkoutBtn.textContent = '下單成功 ✓';
  cart.clear();
  renderCart();
  setTimeout(() => {
    checkoutBtn.textContent = '前往結帳';
    cartSheet?.classList.add('hidden');
  }, 1000);
});

function loadSxSettings() {
  if (typeof SxSettings === 'undefined') return null;
  const settings = SxSettings.getSettingsSnapshot();
  console.log('[delivery] Loaded settings:', {
    characters: settings.characters.length,
    users: settings.users.length,
    apis: settings.apis.length
  });
  return settings;
}

loadSxSettings();
renderCategories();
renderStores();
renderCart();

console.log('Loaded app: delivery');

