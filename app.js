/* ==========================================================================
   KADAM™ — Storefront & PDP Interactive Engine (Cart, Quick-Size, COD)
   ========================================================================== */

const PRODUCTS = [
  {
    id: 'kdm-01',
    sku: 'KDM-01',
    name: 'KDM-01 Asphalt Runner',
    color: 'Bone Cream / Charcoal Suede',
    category: 'runner',
    price: 8490,
    compareAt: 10990,
    badge: 'BESTSELLER',
    badgeClass: 'badge-acid',
    rating: '4.9 (412)',
    stockNote: 'LOW STOCK // ONLY 4 PAIRS LEFT IN EU 42',
    image: 'assets/shoe-runner-cream.jpg',
    gallery: [
      'assets/shoe-runner-cream.jpg',
      'assets/hero-sneaker.jpg',
      'assets/shoe-trail-olive.jpg',
      'assets/shoe-court-black.jpg'
    ],
    desc: 'Breathable open-cell ripstop mesh layered with brushed suede overlays, dual-density Phylon midsole, and wet-asphalt rubber outsole. Built for 12-hour Lahore & Karachi rotations.'
  },
  {
    id: 'kdm-02',
    sku: 'KDM-02',
    name: 'KDM-02 Court Low',
    color: 'Obsidian Black / Natural Gum',
    category: 'court',
    price: 7290,
    compareAt: 8990,
    badge: '-19% DROP',
    badgeClass: 'badge-save',
    rating: '4.8 (289)',
    stockNote: 'IN STOCK // SHIPS TODAY BEFORE 4 PM',
    image: 'assets/shoe-court-black.jpg',
    gallery: [
      'assets/shoe-court-black.jpg',
      'assets/shoe-runner-cream.jpg',
      'assets/shoe-slide-sand.jpg',
      'assets/hero-sneaker.jpg'
    ],
    desc: 'Matte full-grain action leather upper paired with a stitched natural gum cupsole. Clean enough for studio meetings, tough enough for daily concrete.'
  },
  {
    id: 'kdm-03',
    sku: 'KDM-03',
    name: 'KDM-03 Gorp Trail',
    color: 'Olive / Slate / Burnt Orange',
    category: 'trail',
    price: 9490,
    compareAt: 11990,
    badge: 'NEW DROP',
    badgeClass: 'badge-dark',
    rating: '5.0 (164)',
    stockNote: 'LIMITED BATCH // 6 PAIRS LEFT IN EU 43',
    image: 'assets/shoe-trail-olive.jpg',
    gallery: [
      'assets/shoe-trail-olive.jpg',
      'assets/hero-sneaker.jpg',
      'assets/shoe-runner-cream.jpg',
      'assets/shoe-court-black.jpg'
    ],
    desc: 'Water-repellent Cordura mesh, reinforced toe bumper, speed-lace hardware, and 4mm aggressive trail lugs tested on Margalla Trail 5 and wet city tarmac.'
  },
  {
    id: 'kdm-04',
    sku: 'KDM-04',
    name: 'KDM-04 Sand Slide',
    color: 'Desert Sand / Matte EVA',
    category: 'slides',
    price: 3990,
    compareAt: 4990,
    badge: 'RECOVERY',
    badgeClass: 'badge-dark',
    rating: '4.9 (520)',
    stockNote: 'IN STOCK // BUNDLE WITH SNEAKERS FOR FREE SHIPPING',
    image: 'assets/shoe-slide-sand.jpg',
    gallery: [
      'assets/shoe-slide-sand.jpg',
      'assets/shoe-runner-cream.jpg',
      'assets/shoe-court-black.jpg',
      'assets/shoe-trail-olive.jpg'
    ],
    desc: 'Single-piece compression-molded dual-EVA recovery slide with anatomical arch cradle and anti-slip wave tread. Zero glue seams.'
  }
];

const FREE_SHIPPING_THRESHOLD = 6000;
const CART_STORAGE_KEY = 'kadam_pk_cart_v1';

let cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');

function formatPKR(amount) {
  return 'Rs. ' + Number(amount).toLocaleString('en-PK');
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  renderCart();
}

function addToCart(productId, size = '42', openDrawer = true) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId && item.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: String(size),
      qty: 1
    });
  }
  saveCart();
  if (openDrawer) openCartDrawer();
}

function updateQty(index, delta) {
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
}

/* ==========================================================================
   Render Product Cards (Home & PDP Related)
   ========================================================================== */
function createProductCardHTML(p) {
  return `
    <article class="product-card" data-category="${p.category}">
      <div class="product-media">
        <a href="product.html?id=${p.id}" aria-label="View ${p.name}">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
        </a>
        <div class="product-badges">
          <span class="badge ${p.badgeClass}">${p.badge}</span>
        </div>
        <div class="quick-size-bar">
          <div class="quick-size-label">
            <span>QUICK ADD (EU)</span>
            <span>COD READY</span>
          </div>
          <div class="quick-sizes">
            ${['40', '41', '42', '43', '44'].map(sz =>
              `<button type="button" class="q-size-btn" data-add-id="${p.id}" data-size="${sz}">${sz}</button>`
            ).join('')}
          </div>
        </div>
      </div>

      <div class="product-info">
        <div class="product-meta-top">
          <span>${p.sku}</span>
          <span>&#9733; ${p.rating}</span>
        </div>
        <a href="product.html?id=${p.id}" class="product-title">${p.name}</a>
        <p class="product-color">${p.color}</p>
        <div class="product-price-row">
          <div class="price-wrap">
            <span class="price-current">${formatPKR(p.price)}</span>
            <span class="price-compare">${formatPKR(p.compareAt)}</span>
          </div>
          <span class="cod-tag">COD</span>
        </div>
      </div>
    </article>
  `;
}

function initStorefrontGrid() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  let activeFilter = 'all';
  let activeSort = 'featured';

  const renderGrid = () => {
    let list = activeFilter === 'all' ? [...PRODUCTS] : PRODUCTS.filter(p => p.category === activeFilter);
    if (activeSort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (activeSort === 'price-desc') list.sort((a, b) => b.price - a.price);
    grid.innerHTML = list.map(createProductCardHTML).join('');
  };

  renderGrid();

  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeFilter = tab.dataset.filter;
      renderGrid();
    });
  });

  document.getElementById('sortSelect')?.addEventListener('change', e => {
    activeSort = e.target.value;
    renderGrid();
  });
}

/* ==========================================================================
   PDP Hydration (product.html)
   ========================================================================== */
function initPDP() {
  const pdpTitle = document.getElementById('pdpTitle');
  if (!pdpTitle) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || 'kdm-01';
  const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];

  document.title = `${product.name} — KADAM™ Pakistan`;
  document.getElementById('pdpCrumb').textContent = product.sku;
  document.getElementById('pdpStockText').textContent = product.stockNote;
  pdpTitle.textContent = product.name;
  document.getElementById('pdpColor').textContent = product.color;
  document.getElementById('pdpPrice').textContent = formatPKR(product.price);
  document.getElementById('pdpCompare').textContent = formatPKR(product.compareAt);
  const pct = Math.round(((product.compareAt - product.price) / product.compareAt) * 100);
  document.getElementById('pdpSave').textContent = `SAVE ${pct}%`;
  document.getElementById('pdpDesc').textContent = product.desc;
  const descHeading = document.getElementById('descHeading');
  if (descHeading) descHeading.textContent = product.name;
  const specSku = document.getElementById('specSku');
  if (specSku) specSku.textContent = product.sku;

  let pdpQty = 1;
  const qtyValEl = document.getElementById('pdpQtyVal');
  document.getElementById('pdpQtyMinus')?.addEventListener('click', () => {
    if (pdpQty > 1) { pdpQty -= 1; if (qtyValEl) qtyValEl.textContent = pdpQty; }
  });
  document.getElementById('pdpQtyPlus')?.addEventListener('click', () => {
    pdpQty += 1;
    if (qtyValEl) qtyValEl.textContent = pdpQty;
  });

  document.querySelectorAll('.pdp-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pdp-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tabDesc')?.classList.toggle('active', btn.dataset.tab === 'desc');
      document.getElementById('tabReturns')?.classList.toggle('active', btn.dataset.tab === 'returns');
    });
  });

  const addBtn = document.getElementById('pdpAddToCartBtn');
  addBtn.textContent = `Add To Bag — ${formatPKR(product.price)}`;

  const mainImg = document.getElementById('pdpMainImg');
  mainImg.src = product.image;
  mainImg.alt = product.name;

  const thumbsWrap = document.getElementById('pdpThumbs');
  thumbsWrap.innerHTML = product.gallery.map((src, idx) => `
    <button type="button" class="pdp-thumb ${idx === 0 ? 'active' : ''}" data-src="${src}">
      <img src="${src}" alt="${product.name} angle ${idx + 1}" />
    </button>
  `).join('');

  thumbsWrap.addEventListener('click', e => {
    const btn = e.target.closest('.pdp-thumb');
    if (!btn) return;
    thumbsWrap.querySelectorAll('.pdp-thumb').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    mainImg.src = btn.dataset.src;
  });

  let selectedSize = '42';
  const sizeGrid = document.getElementById('pdpSizeGrid');
  const sizeLabel = document.getElementById('selectedSizeLabel');
  const hurryStockLabel = document.getElementById('hurryStockLabel');
  const hurryBarFill = document.getElementById('hurryBarFill');
  const stockBySize = { '40': [5, 72], '41': [4, 78], '42': [3, 86], '43': [2, 92], '44': [4, 80] };

  sizeGrid.addEventListener('click', e => {
    const btn = e.target.closest('.pdp-size-btn');
    if (!btn) return;
    sizeGrid.querySelectorAll('.pdp-size-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedSize = btn.dataset.size;
    sizeLabel.textContent = `EU ${selectedSize} (UK ${btn.dataset.uk})`;
    const [left, pctClaimed] = stockBySize[selectedSize] || [3, 85];
    const topStock = document.getElementById('pdpStockText');
    if (topStock) topStock.textContent = `LOW STOCK // ONLY ${left} PAIRS LEFT IN EU ${selectedSize}`;
    if (hurryStockLabel) hurryStockLabel.textContent = `HURRY! ONLY ${left} PAIRS LEFT IN EU ${selectedSize} (${pctClaimed}% CLAIMED)`;
    if (hurryBarFill) hurryBarFill.style.width = `${pctClaimed}%`;
  });

  // Colorway swatches
  document.getElementById('swatchRow')?.addEventListener('click', e => {
    const sw = e.target.closest('.swatch-btn');
    if (!sw) return;
    document.querySelectorAll('.swatch-btn').forEach(s => s.classList.remove('active'));
    sw.classList.add('active');
    const lbl = document.getElementById('swatchLabel');
    if (lbl) lbl.textContent = sw.dataset.swatch.toUpperCase();
  });

  // Hurry Dispatch Countdown Timer
  const countdownEl = document.getElementById('hurryCountdown');
  if (countdownEl) {
    let totalSecs = 2 * 3600 + 14 * 60 + 38;
    setInterval(() => {
      if (totalSecs <= 0) totalSecs = 3 * 3600;
      totalSecs -= 1;
      const h = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
      const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
      const s = String(totalSecs % 60).padStart(2, '0');
      countdownEl.textContent = `${h}:${m}:${s}`;
    }, 1000);
  }

  // Sticky PDP Bar
  const stickyBar = document.getElementById('stickyPdpBar');
  if (stickyBar) {
    document.getElementById('stickyImg').src = product.image;
    document.getElementById('stickyTitle').textContent = product.name;
    document.getElementById('stickyPrice').textContent = `${formatPKR(product.price)} • COD READY`;
    document.getElementById('stickyAddBtn').addEventListener('click', () => addToCart(product.id, selectedSize, true));
    window.addEventListener('scroll', () => {
      stickyBar.classList.toggle('visible', window.scrollY > 460);
    }, { passive: true });
  }

  addBtn.addEventListener('click', () => {
    for (let i = 0; i < pdpQty; i += 1) {
      addToCart(product.id, selectedSize, i === pdpQty - 1);
    }
  });

  document.getElementById('pdpBuyCodBtn').addEventListener('click', () => {
    for (let i = 0; i < pdpQty; i += 1) {
      addToCart(product.id, selectedSize, false);
    }
    openCheckoutModal();
  });

  // Related grid
  const relatedGrid = document.getElementById('relatedGrid');
  if (relatedGrid) {
    const others = PRODUCTS.filter(p => p.id !== product.id);
    relatedGrid.innerHTML = others.map(createProductCardHTML).join('');
  }
}

/* ==========================================================================
   Cart Drawer & COD Checkout Modal
   ========================================================================== */
const cartDrawer = document.getElementById('cartDrawer');
const drawerBackdrop = document.getElementById('drawerBackdrop');
const checkoutModal = document.getElementById('checkoutModal');
const sizeModal = document.getElementById('sizeModal');

function openCartDrawer() {
  cartDrawer?.classList.add('open');
  drawerBackdrop?.classList.add('open');
}

function closeCartDrawer() {
  cartDrawer?.classList.remove('open');
  drawerBackdrop?.classList.remove('open');
}

function renderCart() {
  const countEl = document.getElementById('cartCount');
  const drawerCountEl = document.getElementById('drawerCount');
  const itemsEl = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('cartSubtotal');
  const shippingMsgEl = document.getElementById('shippingMsg');
  const shippingBarEl = document.getElementById('shippingBar');

  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  if (countEl) countEl.textContent = totalQty;
  if (drawerCountEl) drawerCountEl.textContent = totalQty;
  if (subtotalEl) subtotalEl.textContent = formatPKR(subtotal);

  if (shippingBarEl && shippingMsgEl) {
    const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
    shippingBarEl.style.width = `${pct}%`;
    if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      shippingMsgEl.innerHTML = `<strong style="color: var(--green);">FREE PAKISTAN DELIVERY UNLOCKED</strong>`;
    } else if (subtotal === 0) {
      shippingMsgEl.textContent = `Add ${formatPKR(FREE_SHIPPING_THRESHOLD)} for FREE Pakistan delivery`;
    } else {
      shippingMsgEl.textContent = `Add ${formatPKR(FREE_SHIPPING_THRESHOLD - subtotal)} more for FREE delivery`;
    }
  }

  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <p class="mono" style="font-size: 12px; margin-bottom: 12px;">YOUR BAG IS EMPTY</p>
        <p style="font-size: 13px;">Hover over any shoe and click a size (40–44) to quick-add.</p>
      </div>
    `;
    return;
  }

  itemsEl.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div class="cart-item-details">
        <div>
          <div class="cart-item-top">
            <span class="cart-item-title">${item.name}</span>
            <button type="button" class="mono" style="font-size: 11px; color: var(--ink-muted);" data-remove="${idx}">REMOVE</button>
          </div>
          <div class="cart-item-meta">SIZE: EU ${item.size} &bull; ${formatPKR(item.price)}</div>
        </div>
        <div class="cart-item-bottom">
          <div class="qty-control">
            <button type="button" data-qty="${idx}" data-delta="-1">-</button>
            <span>${item.qty}</span>
            <button type="button" data-qty="${idx}" data-delta="1">+</button>
          </div>
          <strong class="mono" style="font-size: 13px;">${formatPKR(item.price * item.qty)}</strong>
        </div>
      </div>
    </div>
  `).join('');
}

function openCheckoutModal() {
  if (cart.length === 0) {
    alert('Add a pair to your bag first!');
    return;
  }
  closeCartDrawer();
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 250;
  const totalDisplay = document.getElementById('checkoutTotalDisplay');
  if (totalDisplay) {
    totalDisplay.value = `${formatPKR(subtotal + shipping)} (${shipping === 0 ? 'Free Ship' : '+Rs. 250 Ship'})`;
  }
  document.getElementById('codOrderForm').style.display = 'flex';
  document.getElementById('orderSuccessBox').style.display = 'none';
  checkoutModal?.classList.add('open');
}

/* ==========================================================================
   Global Event Listeners
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initStorefrontGrid();
  initPDP();
  renderCart();

  // Quick-Size Add delegation (works on Home & PDP related grid)
  document.body.addEventListener('click', e => {
    const qBtn = e.target.closest('.q-size-btn');
    if (qBtn) {
      addToCart(qBtn.dataset.addId, qBtn.dataset.size, true);
      return;
    }

    const qtyBtn = e.target.closest('[data-qty]');
    if (qtyBtn) {
      updateQty(Number(qtyBtn.dataset.qty), Number(qtyBtn.dataset.delta));
      return;
    }

    const remBtn = e.target.closest('[data-remove]');
    if (remBtn) {
      cart.splice(Number(remBtn.dataset.remove), 1);
      saveCart();
      return;
    }

    const faqBtn = e.target.closest('.faq-q');
    if (faqBtn) {
      faqBtn.closest('.faq-item').classList.toggle('open');
    }
  });

  // Cart open/close
  document.getElementById('openCartBtn')?.addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn')?.addEventListener('click', closeCartDrawer);
  drawerBackdrop?.addEventListener('click', closeCartDrawer);

  // Checkout Modal
  document.getElementById('openCheckoutBtn')?.addEventListener('click', openCheckoutModal);
  document.getElementById('closeCheckoutBtn')?.addEventListener('click', () => checkoutModal.classList.remove('open'));
  document.getElementById('checkoutBackdrop')?.addEventListener('click', () => checkoutModal.classList.remove('open'));
  document.getElementById('doneOrderBtn')?.addEventListener('click', () => checkoutModal.classList.remove('open'));

  // Payment Method Toggle
  document.querySelectorAll('.pay-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pay-opt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Order Submission
  document.getElementById('codOrderForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const tracking = 'KDM-' + Math.floor(10000 + Math.random() * 89999);
    document.getElementById('orderTrackingId').textContent = tracking;
    document.getElementById('codOrderForm').style.display = 'none';
    document.getElementById('orderSuccessBox').style.display = 'block';
    cart = [];
    saveCart();
  });

  // Size Guide Modal + Men/Women Tabs + CM Finder
  const openSize = e => { e?.preventDefault(); sizeModal?.classList.add('open'); };
  const closeSize = () => sizeModal?.classList.remove('open');
  document.getElementById('sizeGuideOpenBtn')?.addEventListener('click', openSize);
  document.getElementById('pdpSizeGuideBtn')?.addEventListener('click', openSize);
  document.getElementById('footerSizeGuide')?.addEventListener('click', openSize);
  document.getElementById('closeSizeBtn')?.addEventListener('click', closeSize);
  document.getElementById('sizeBackdrop')?.addEventListener('click', closeSize);

  document.querySelectorAll('.size-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.size-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const isMen = tab.dataset.gender === 'men';
      const menTbl = document.getElementById('sizeTableMen');
      const womenTbl = document.getElementById('sizeTableWomen');
      if (menTbl && womenTbl) {
        menTbl.style.display = isMen ? 'table' : 'none';
        womenTbl.style.display = isMen ? 'none' : 'table';
      }
    });
  });

  document.getElementById('cmInput')?.addEventListener('input', e => {
    const cm = parseFloat(e.target.value);
    const out = document.getElementById('cmResult');
    if (!out) return;
    if (isNaN(cm) || cm < 22 || cm > 29) {
      out.textContent = 'Enter 22.0 – 28.5 CM for exact EU size';
      return;
    }
    const eu = Math.min(46, Math.max(36, Math.round((cm - 22.5) / 0.5) + 36));
    out.textContent = `Recommended: EU ${eu} (Size up 1 if wide feet)`;
  });

  // Search Overlay
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const renderSearch = (q = '') => {
    if (!searchResults) return;
    const term = q.trim().toLowerCase();
    const hits = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term) || p.color.toLowerCase().includes(term)
    );
    searchResults.innerHTML = hits.map(p => `
      <a href="product.html?id=${p.id}" class="search-result-item">
        <img src="${p.image}" alt="${p.name}" />
        <div>
          <div style="font-family: var(--font-display); font-weight: 800; font-size: 14px; text-transform: uppercase;">${p.name}</div>
          <div class="mono" style="font-size: 11px; color: var(--ink-muted);">${p.color} &bull; ${formatPKR(p.price)}</div>
        </div>
      </a>
    `).join('') || `<p class="mono" style="font-size: 12px; color: var(--ink-muted);">No pairs matched "${q}"</p>`;
  };
  document.getElementById('openSearchBtn')?.addEventListener('click', () => {
    searchOverlay?.classList.add('open');
    renderSearch('');
    setTimeout(() => searchInput?.focus(), 60);
  });
  document.getElementById('closeSearchBtn')?.addEventListener('click', () => searchOverlay?.classList.remove('open'));
  searchOverlay?.addEventListener('click', e => { if (e.target === searchOverlay) searchOverlay.classList.remove('open'); });
  searchInput?.addEventListener('input', e => renderSearch(e.target.value));

  // Track Order Modal
  const trackModal = document.getElementById('trackModal');
  document.getElementById('openTrackBtn')?.addEventListener('click', () => trackModal?.classList.add('open'));
  document.getElementById('closeTrackBtn')?.addEventListener('click', () => trackModal?.classList.remove('open'));
  document.getElementById('trackBackdrop')?.addEventListener('click', () => trackModal?.classList.remove('open'));
  document.getElementById('trackForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const val = document.getElementById('trackIdInput').value.trim();
    const res = document.getElementById('trackResult');
    if (res) {
      res.style.display = 'block';
      res.innerHTML = `<strong>STATUS FOR ${val.toUpperCase()}:</strong> DISPATCHED FROM LAHORE HUB (TCS COD) &bull; ETA: 24-48 HOURS.`;
    }
  });
});
