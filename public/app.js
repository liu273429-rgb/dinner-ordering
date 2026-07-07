// ===== 购物车状态 =====
let cart = {}; // { dishId: { id, name, qty } }

// ===== 收藏状态 (localStorage) =====
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem('dinnerFavs') || '[]');
  } catch { return []; }
}
function saveFavorites(favs) {
  localStorage.setItem('dinnerFavs', JSON.stringify(favs));
}

// ===== 收藏功能 =====
function initFavorites() {
  const favs = getFavorites();
  document.querySelectorAll('.fav-btn').forEach(btn => {
    const id = parseInt(btn.dataset.id);
    if (favs.includes(id)) {
      btn.textContent = '❤️';
      btn.classList.add('fav-active');
    }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      let favs = getFavorites();
      if (favs.includes(id)) {
        favs = favs.filter(f => f !== id);
        btn.textContent = '🤍';
        btn.classList.remove('fav-active');
      } else {
        favs.push(id);
        btn.textContent = '❤️';
        btn.classList.add('fav-active');
      }
      saveFavorites(favs);
      applyFavFilter();
    });
  });
}

// ===== 收藏筛选 =====
function applyFavFilter() {
  const onlyFav = document.getElementById('favFilter')?.checked;
  const favs = getFavorites();
  document.querySelectorAll('.dish-card').forEach(card => {
    const id = parseInt(card.dataset.id);
    if (onlyFav && !favs.includes(id)) {
      card.classList.add('fav-hidden');
    } else {
      card.classList.remove('fav-hidden');
    }
  });
}

// ===== 添加菜品到购物车 =====
function addToCart(dishId, dishName) {
  if (cart[dishId]) {
    cart[dishId].qty++;
  } else {
    cart[dishId] = { id: dishId, name: dishName, qty: 1 };
  }
  updateCartUI();
  // 按钮反馈
  const btn = document.querySelector(`.add-btn[data-id="${dishId}"]`);
  if (btn) {
    btn.textContent = '✓ 已加';
    btn.classList.add('added');
    setTimeout(() => {
      btn.textContent = '+ 加入';
      btn.classList.remove('added');
    }, 600);
  }
}

// ===== 更新购物车
function updateCartUI() {
  const total = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCount').textContent = total;
  document.getElementById('orderBtn').disabled = total === 0;
  document.getElementById('orderBtn2').disabled = total === 0;
}

// ===== 渲染购物车弹窗内容
function renderCartPanel() {
  const container = document.getElementById('cartItems');
  const items = Object.values(cart);
  if (items.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:#ccc;padding:20px 0;">还没有选菜哦 🍳</p>';
    return;
  }
  container.innerHTML = items.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <span class="cart-item-name">${item.name}</span>
      <div class="cart-item-qty">
        <button class="qty-btn qty-minus" data-id="${item.id}">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
        <button class="qty-btn" data-id="${item.id}" style="border-color:#ffe0e0;color:#c04040;" data-remove>✕</button>
      </div>
    </div>
  `).join('');

  // 数量调整
  container.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      if (cart[id]) {
        if (cart[id].qty <= 1) {
          delete cart[id];
        } else {
          cart[id].qty--;
        }
        updateCartUI();
        renderCartPanel();
      }
    });
  });
  container.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      if (cart[id]) {
        cart[id].qty++;
        updateCartUI();
        renderCartPanel();
      }
    });
  });
  container.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      delete cart[id];
      // 重置加入按钮文字
      const addBtn = document.querySelector(`.add-btn[data-id="${id}"]`);
      if (addBtn) { addBtn.textContent = '+ 加入'; addBtn.classList.remove('added'); }
      updateCartUI();
      renderCartPanel();
    });
  });
}

// ===== 提交订单
async function submitOrder() {
  const items = Object.values(cart).map(item => ({ dishId: item.id, qty: item.qty }));
  if (items.length === 0) return;

  const note = document.getElementById('orderNote').value || '';

  try {
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, note }),
    });
    const data = await res.json();
    if (data.success) {
      cart = {};
      updateCartUI();
      // 跳转到成功页
      window.location.href = `/order/${data.orderId}`;
    } else {
      alert('下单失败：' + (data.error || '未知错误'));
    }
  } catch (err) {
    alert('网络错误，请重试');
  }
}

// ===== 历史页：再来一单
function initReorder() {
  document.querySelectorAll('.reorder-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      try {
        const items = JSON.parse(btn.dataset.items);
        items.forEach(item => addToCart(item.dishId, item.name));
        // 跳转到点菜主页
        window.location.href = '/';
      } catch (e) {
        alert('再来一单失败');
      }
    });
  });
}

// ===== 页面初始化
document.addEventListener('DOMContentLoaded', () => {
  // ---- 点菜主页 ----
  initFavorites();

  const favFilter = document.getElementById('favFilter');
  if (favFilter) {
    favFilter.addEventListener('change', applyFavFilter);
  }

  // 加入按钮
  document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const card = btn.closest('.dish-card');
      const name = card.dataset.name;
      addToCart(id, name);
    });
  });

  // 购物车弹窗
  const cartToggle = document.getElementById('cartToggle');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  if (cartToggle) {
    cartToggle.addEventListener('click', () => {
      renderCartPanel();
      cartOverlay.classList.add('open');
    });
  }
  if (cartClose) {
    cartClose.addEventListener('click', () => cartOverlay.classList.remove('open'));
  }
  cartOverlay?.addEventListener('click', (e) => {
    if (e.target === cartOverlay) cartOverlay.classList.remove('open');
  });

  // 下单按钮
  document.getElementById('orderBtn')?.addEventListener('click', () => {
    renderCartPanel();
    cartOverlay.classList.add('open');
  });
  document.getElementById('orderBtn2')?.addEventListener('click', submitOrder);

  // ---- 想吃什么 ----
  const suggestInput = document.getElementById('suggestInput');
  const suggestBtn = document.getElementById('suggestBtn');
  const suggestTip = document.getElementById('suggestTip');
  if (suggestBtn && suggestInput) {
    suggestBtn.addEventListener('click', async () => {
      const name = suggestInput.value.trim();
      if (!name) {
        suggestTip.textContent = '告诉我你想吃什么嘛～';
        suggestTip.style.color = '#e06050';
        return;
      }
      suggestBtn.disabled = true;
      suggestBtn.textContent = '发送中…';
      try {
        const res = await fetch('/api/suggest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name }),
        });
        const data = await res.json();
        if (data.success) {
          suggestTip.textContent = `✅ 记下了！下次就做「${name}」给你吃 😊`;
          suggestTip.style.color = '#4caf50';
          suggestInput.value = '';
        } else {
          suggestTip.textContent = '哎？出错了，再试一次～';
          suggestTip.style.color = '#e06050';
        }
      } catch {
        suggestTip.textContent = '网络好像不太稳，再试试？';
        suggestTip.style.color = '#e06050';
      }
      suggestBtn.disabled = false;
      suggestBtn.textContent = '告诉我！';
    });
    // 回车提交
    suggestInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') suggestBtn.click();
    });
  }

  // ---- 历史页 ----
  initReorder();
});
