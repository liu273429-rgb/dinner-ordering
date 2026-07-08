let cart = {};

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem('dinnerFavs') || '[]');
  } catch {
    return [];
  }
}

function saveFavorites(favs) {
  localStorage.setItem('dinnerFavs', JSON.stringify(favs));
}

function initFavorites() {
  const favs = getFavorites();
  document.querySelectorAll('.fav-btn').forEach(btn => {
    const id = parseInt(btn.dataset.id);
    if (favs.includes(id)) {
      btn.textContent = '♥';
      btn.classList.add('fav-active');
    }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      let favs = getFavorites();
      if (favs.includes(id)) {
        favs = favs.filter(f => f !== id);
        btn.textContent = '♡';
        btn.classList.remove('fav-active');
      } else {
        favs.push(id);
        btn.textContent = '♥';
        btn.classList.add('fav-active');
      }
      saveFavorites(favs);
      applyFavFilter();
    });
  });
}

function applyFavFilter() {
  const onlyFav = document.getElementById('favFilter')?.checked;
  const favs = getFavorites();
  document.querySelectorAll('.dish-card').forEach(card => {
    const id = parseInt(card.dataset.id);
    card.classList.toggle('fav-hidden', Boolean(onlyFav && !favs.includes(id)));
  });
}

function addToCart(dishId, dishName) {
  if (cart[dishId]) {
    cart[dishId].qty++;
  } else {
    cart[dishId] = { id: dishId, name: dishName, qty: 1 };
  }
  updateCartUI();

  const btn = document.querySelector(`.add-btn[data-id="${dishId}"]`);
  if (btn) {
    btn.textContent = '已加';
    btn.classList.add('added');
    setTimeout(() => {
      btn.textContent = '加入';
      btn.classList.remove('added');
    }, 700);
  }
}

function updateCartUI() {
  const total = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  const cartCount = document.getElementById('cartCount');
  const orderBtn = document.getElementById('orderBtn');
  const orderBtn2 = document.getElementById('orderBtn2');
  if (cartCount) cartCount.textContent = total;
  if (orderBtn) orderBtn.disabled = total === 0;
  if (orderBtn2) orderBtn2.disabled = total === 0;
}

function renderCartPanel() {
  const container = document.getElementById('cartItems');
  if (!container) return;

  const items = Object.values(cart);
  if (items.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:#8f7a6c;padding:24px 0;">投喂单还是空的，先挑一道今晚想吃的。</p>';
    return;
  }

  container.innerHTML = items.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <span class="cart-item-name">${item.name}</span>
      <div class="cart-item-qty">
        <button class="qty-btn qty-minus" data-id="${item.id}">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
        <button class="qty-btn" data-id="${item.id}" style="border-color:#ffd5cd;color:#bd4b43;" data-remove>×</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      if (!cart[id]) return;
      if (cart[id].qty <= 1) {
        delete cart[id];
      } else {
        cart[id].qty--;
      }
      updateCartUI();
      renderCartPanel();
    });
  });

  container.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      if (!cart[id]) return;
      cart[id].qty++;
      updateCartUI();
      renderCartPanel();
    });
  });

  container.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      delete cart[id];
      const addBtn = document.querySelector(`.add-btn[data-id="${id}"]`);
      if (addBtn) {
        addBtn.textContent = '加入';
        addBtn.classList.remove('added');
      }
      updateCartUI();
      renderCartPanel();
    });
  });
}

async function submitOrder() {
  const items = Object.values(cart).map(item => ({ dishId: item.id, qty: item.qty }));
  if (items.length === 0) return;

  const note = document.getElementById('orderNote')?.value || '';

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
      window.location.href = `/order/${data.orderId}`;
    } else {
      alert('下单失败：' + (data.error || '未知错误'));
    }
  } catch (err) {
    alert('网络有点不稳，投喂单暂时没送到。稍后再试一下。');
  }
}

function initReorder() {
  document.querySelectorAll('.reorder-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      try {
        const items = JSON.parse(btn.dataset.items);
        items.forEach(item => addToCart(item.dishId, item.name));
        window.location.href = '/';
      } catch (e) {
        alert('再来一单失败了。');
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initFavorites();

  const favFilter = document.getElementById('favFilter');
  if (favFilter) {
    favFilter.addEventListener('change', applyFavFilter);
  }

  document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const card = btn.closest('.dish-card');
      const name = card?.dataset.name || '这道菜';
      addToCart(id, name);
    });
  });

  const cartToggle = document.getElementById('cartToggle');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');

  if (cartToggle && cartOverlay) {
    cartToggle.addEventListener('click', () => {
      renderCartPanel();
      cartOverlay.classList.add('open');
    });
  }

  if (cartClose && cartOverlay) {
    cartClose.addEventListener('click', () => cartOverlay.classList.remove('open'));
  }

  cartOverlay?.addEventListener('click', (e) => {
    if (e.target === cartOverlay) cartOverlay.classList.remove('open');
  });

  document.getElementById('orderBtn')?.addEventListener('click', () => {
    renderCartPanel();
    cartOverlay?.classList.add('open');
  });
  document.getElementById('orderBtn2')?.addEventListener('click', submitOrder);

  const suggestInput = document.getElementById('suggestInput');
  const suggestBtn = document.getElementById('suggestBtn');
  const suggestTip = document.getElementById('suggestTip');
  if (suggestBtn && suggestInput && suggestTip) {
    suggestBtn.addEventListener('click', async () => {
      const name = suggestInput.value.trim();
      if (!name) {
        suggestTip.textContent = '先写一道想吃的菜名。';
        suggestTip.style.color = '#d85245';
        return;
      }
      suggestBtn.disabled = true;
      suggestBtn.textContent = '发送中';
      try {
        const res = await fetch('/api/suggest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name }),
        });
        const data = await res.json();
        if (data.success) {
          suggestTip.textContent = `记下啦，下次安排「${name}」。`;
          suggestTip.style.color = '#638b64';
          suggestInput.value = '';
        } else {
          suggestTip.textContent = '好像没发出去，再试一次。';
          suggestTip.style.color = '#d85245';
        }
      } catch {
        suggestTip.textContent = '网络有点不稳，稍后再试一下。';
        suggestTip.style.color = '#d85245';
      }
      suggestBtn.disabled = false;
      suggestBtn.textContent = '告诉我';
    });

    suggestInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') suggestBtn.click();
    });
  }

  initReorder();
});
