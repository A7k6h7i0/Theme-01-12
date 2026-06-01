/* ============================================================
   CLOTYA THEME — MAIN JAVASCRIPT
   ============================================================ */

'use strict';

/* ─── LOADING SCREEN ────────────────────────────────────────── */
window.addEventListener('load', () => {
  const loader = document.querySelector('.loading-screen');
  if (loader) {
    setTimeout(() => loader.classList.add('hidden'), 1200);
  }
});

/* ─── ANNOUNCEMENT BAR CLOSE ────────────────────────────────── */
(function initAnnouncement() {
  const closeBtn = document.querySelector('.ann-close');
  const bar = document.querySelector('.announcement-bar');
  if (!closeBtn || !bar) return;
  closeBtn.addEventListener('click', () => {
    bar.style.maxHeight = bar.scrollHeight + 'px';
    bar.style.overflow = 'hidden';
    bar.style.transition = 'max-height .4s ease, opacity .4s ease';
    requestAnimationFrame(() => {
      bar.style.maxHeight = '0';
      bar.style.opacity = '0';
      setTimeout(() => bar.remove(), 420);
    });
  });
})();

/* ─── STICKY HEADER ─────────────────────────────────────────── */
(function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ─── HERO SLIDER ───────────────────────────────────────────── */
(function initHeroSlider() {
  const slider = document.querySelector('.hero-slider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.hero-slide');
  const dots   = slider.querySelectorAll('.hero-dot');
  const prevBtn = slider.querySelector('.hero-prev');
  const nextBtn = slider.querySelector('.hero-next');

  if (!slides.length) return;

  let current = 0;
  let timer   = null;
  let isAnimating = false;

  function goTo(idx, direction = 1) {
    if (isAnimating || idx === current) return;
    isAnimating = true;

    slides[current].classList.remove('active');
    slides[current].classList.add('exiting');
    if (dots[current]) dots[current].classList.remove('active');

    const prev = current;
    current = (idx + slides.length) % slides.length;

    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');

    setTimeout(() => {
      slides[prev].classList.remove('exiting');
      isAnimating = false;
    }, 900);
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(next, 5000);
  }

  // Init
  slides[0].classList.add('active');
  if (dots[0]) dots[0].classList.add('active');
  startTimer();

  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startTimer(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startTimer(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); startTimer(); });
  });

  // Touch/swipe
  let touchStartX = 0;
  slider.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); startTimer(); }
  }, { passive: true });

  // Pause on hover
  slider.addEventListener('mouseenter', () => clearInterval(timer));
  slider.addEventListener('mouseleave', startTimer);
})();

/* ─── MOBILE NAV ─────────────────────────────────────────────── */
(function initMobileNav() {
  const openBtn  = document.querySelector('.mobile-menu-btn');
  const nav      = document.querySelector('.mobile-nav');
  const closeBtn = document.querySelector('.mobile-nav-close');
  const backdrop = document.querySelector('.overlay-backdrop');
  if (!nav) return;

  function open()  { nav.classList.add('open'); backdrop && backdrop.classList.add('active'); document.body.style.overflow = 'hidden'; }
  function close() { nav.classList.remove('open'); backdrop && backdrop.classList.remove('active'); document.body.style.overflow = ''; }

  openBtn  && openBtn.addEventListener('click', open);
  closeBtn && closeBtn.addEventListener('click', close);
  backdrop && backdrop.addEventListener('click', close);

  // Accordion sub-menus
  nav.querySelectorAll('.mobile-nav-link[data-toggle]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const sub = nav.querySelector('#' + link.dataset.toggle);
      if (!sub) return;
      sub.classList.toggle('open');
      const arrow = link.querySelector('.arrow');
      if (arrow) arrow.style.transform = sub.classList.contains('open') ? 'rotate(180deg)' : '';
    });
  });
})();

/* ─── SEARCH OVERLAY ─────────────────────────────────────────── */
(function initSearch() {
  const overlay   = document.querySelector('.search-overlay');
  const openBtns  = document.querySelectorAll('[data-search-open]');
  const closeBtn  = document.querySelector('.search-close-btn');
  const input     = overlay && overlay.querySelector('.search-big-input');
  if (!overlay) return;

  function open()  { overlay.classList.add('open'); document.body.style.overflow = 'hidden'; setTimeout(() => input && input.focus(), 300); }
  function close() { overlay.classList.remove('open'); document.body.style.overflow = ''; }

  openBtns.forEach(btn => btn.addEventListener('click', open));
  closeBtn && closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) close(); });

  // Search tag clicks
  overlay.querySelectorAll('.search-tag').forEach(tag => {
    tag.addEventListener('click', () => { if (input) input.value = tag.textContent; });
  });
})();

/* ─── CART DRAWER ─────────────────────────────────────────────── */
(function initCart() {
  const drawer   = document.querySelector('.cart-drawer');
  const openBtns = document.querySelectorAll('[data-cart-open]');
  const closeBtn = document.querySelector('.cart-close');
  const backdrop = document.querySelector('.overlay-backdrop');
  const itemsList= drawer && drawer.querySelector('.cart-items');
  const subtotal = drawer && drawer.querySelector('.cart-subtotal-price');
  const countBadge = document.querySelectorAll('.cart-count');
  if (!drawer) return;

  let cart = JSON.parse(localStorage.getItem('clotya_cart') || '[]');

  function save()   { localStorage.setItem('clotya_cart', JSON.stringify(cart)); }
  function open()   { drawer.classList.add('open'); backdrop && backdrop.classList.add('active'); document.body.style.overflow = 'hidden'; render(); }
  function close()  { drawer.classList.remove('open'); backdrop && backdrop.classList.remove('active'); document.body.style.overflow = ''; }

  function updateCount() {
    const total = cart.reduce((s, i) => s + i.qty, 0);
    countBadge.forEach(el => { el.textContent = total; el.style.display = total ? '' : 'none'; });
    const badge = drawer.querySelector('.cart-count-badge');
    if (badge) badge.textContent = total + (total === 1 ? ' item' : ' items');
  }

  function render() {
    if (!itemsList) return;
    if (!cart.length) {
      itemsList.innerHTML = `<div class="cart-empty">
        <svg width="64" height="64" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
        <p>Your cart is empty</p>
        <a href="shop.html" class="btn btn-primary btn-sm">Start Shopping</a>
      </div>`;
      if (subtotal) subtotal.textContent = '$0.00';
      return;
    }
    let total = 0;
    itemsList.innerHTML = cart.map((item, i) => {
      total += item.price * item.qty;
      return `<div class="cart-item" data-idx="${i}">
        <div class="cart-item-img prod-bg-${(i % 8) + 1}"></div>
        <div class="cart-item-body">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-variant">${item.variant || 'Default'}</div>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
          <div class="cart-item-qty">
            <button class="cart-qty-btn" data-action="dec" data-idx="${i}">−</button>
            <span class="cart-qty-num">${item.qty}</span>
            <button class="cart-qty-btn" data-action="inc" data-idx="${i}">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-remove="${i}">✕</button>
      </div>`;
    }).join('');
    if (subtotal) subtotal.textContent = '$' + total.toFixed(2);

    // Events
    itemsList.querySelectorAll('.cart-qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = +btn.dataset.idx;
        if (btn.dataset.action === 'inc') cart[idx].qty++;
        else cart[idx].qty = Math.max(1, cart[idx].qty - 1);
        save(); render(); updateCount();
      });
    });
    itemsList.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        cart.splice(+btn.dataset.remove, 1);
        save(); render(); updateCount();
      });
    });
  }

  window.addToCart = function(name, price, variant) {
    const existing = cart.find(i => i.name === name && i.variant === variant);
    if (existing) existing.qty++;
    else cart.push({ name, price, variant: variant || 'Default', qty: 1 });
    save(); updateCount(); open();
    showToast('Added to cart — ' + name);
  };

  openBtns.forEach(btn => btn.addEventListener('click', open));
  closeBtn && closeBtn.addEventListener('click', close);

  backdrop && backdrop.addEventListener('click', e => {
    if (drawer.classList.contains('open')) close();
    const modal = document.querySelector('.modal-overlay');
    if (modal && modal.classList.contains('open')) modal.classList.remove('open');
  });

  updateCount();
  render();
})();

/* ─── WISHLIST ───────────────────────────────────────────────── */
(function initWishlist() {
  let wishlist = JSON.parse(localStorage.getItem('clotya_wishlist') || '[]');
  const countEls = document.querySelectorAll('.wishlist-count');

  function update() {
    countEls.forEach(el => { el.textContent = wishlist.length; el.style.display = wishlist.length ? '' : 'none'; });
    localStorage.setItem('clotya_wishlist', JSON.stringify(wishlist));
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('.wishlist-btn');
    if (!btn) return;
    const name = btn.dataset.name || 'Item';
    const idx  = wishlist.indexOf(name);
    if (idx > -1) {
      wishlist.splice(idx, 1);
      btn.classList.remove('active');
      showToast('Removed from wishlist');
    } else {
      wishlist.push(name);
      btn.classList.add('active');
      showToast('Added to wishlist — ' + name);
    }
    update();
  });

  // Mark existing
  wishlist.forEach(name => {
    document.querySelectorAll(`.wishlist-btn[data-name="${name}"]`).forEach(b => b.classList.add('active'));
  });

  update();
})();

/* ─── PRODUCT FILTER TABS ────────────────────────────────────── */
(function initProductFilter() {
  document.querySelectorAll('.products-filter').forEach(bar => {
    bar.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        bar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter || 'all';
        const grid   = bar.nextElementSibling;
        if (!grid) return;
        grid.querySelectorAll('.product-card').forEach(card => {
          const cat = card.dataset.category || 'all';
          const show = filter === 'all' || cat === filter;
          card.style.transition = 'opacity .3s ease, transform .3s ease';
          card.style.opacity = show ? '1' : '0';
          card.style.transform = show ? 'translateY(0)' : 'translateY(10px)';
          card.style.pointerEvents = show ? '' : 'none';
        });
      });
    });
  });
})();

/* ─── ADD TO CART BUTTONS ────────────────────────────────────── */
document.addEventListener('click', e => {
  const btn = e.target.closest('.product-add-to-cart, [data-add-cart]');
  if (!btn) return;
  const card  = btn.closest('.product-card');
  const name  = card ? card.querySelector('.product-name')?.textContent?.trim() : btn.dataset.name || 'Product';
  const priceEl = card ? card.querySelector('.price-current') : null;
  const price = priceEl ? parseFloat(priceEl.textContent.replace(/[^0-9.]/g, '')) : 29.99;
  if (window.addToCart) window.addToCart(name, price);
});

/* ─── QUICK VIEW MODAL ───────────────────────────────────────── */
(function initQuickView() {
  const overlay = document.querySelector('.modal-overlay');
  if (!overlay) return;
  const modal  = overlay.querySelector('.quick-view-modal');
  const closeBtn = overlay.querySelector('.modal-close');

  function open(card) {
    const name  = card.querySelector('.product-name')?.textContent?.trim() || 'Product';
    const brand = card.querySelector('.product-brand')?.textContent?.trim() || 'Brand';
    const price = card.querySelector('.price-current')?.textContent || '$0.00';
    const orig  = card.querySelector('.price-original')?.textContent || '';
    const bgs   = card.querySelector('.product-img-placeholder');
    const bgClass = bgs ? Array.from(bgs.classList).find(c => c.startsWith('prod-bg')) || 'prod-bg-1' : 'prod-bg-1';

    overlay.querySelector('.modal-product-brand').textContent = brand;
    overlay.querySelector('.modal-product-name').textContent  = name;
    overlay.querySelector('.modal-price-current').textContent = price;
    if (overlay.querySelector('.modal-price-original')) overlay.querySelector('.modal-price-original').textContent = orig;

    const mainImg = overlay.querySelector('.modal-gallery-main > div');
    if (mainImg) { mainImg.className = 'product-img-placeholder ' + bgClass; }

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() { overlay.classList.remove('open'); document.body.style.overflow = ''; }

  document.addEventListener('click', e => {
    const qvBtn = e.target.closest('[data-quickview]');
    if (qvBtn) {
      const card = qvBtn.closest('.product-card');
      if (card) open(card);
    }
  });

  closeBtn && closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) close(); });

  // Size selection
  overlay.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => { overlay.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); });
  });
  // Color selection
  overlay.querySelectorAll('.color-swatch').forEach(sw => {
    sw.addEventListener('click', () => { overlay.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active')); sw.classList.add('active'); });
  });
  // Qty
  const qtyNum = overlay.querySelector('.modal-qty-num');
  overlay.querySelectorAll('.modal-qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      let n = parseInt(qtyNum.textContent);
      n = btn.textContent === '+' ? n + 1 : Math.max(1, n - 1);
      qtyNum.textContent = n;
    });
  });
  // Add to cart
  const modalAddBtn = overlay.querySelector('.modal-add-btn');
  modalAddBtn && modalAddBtn.addEventListener('click', () => {
    const name  = overlay.querySelector('.modal-product-name')?.textContent;
    const price = parseFloat(overlay.querySelector('.modal-price-current')?.textContent.replace(/[^0-9.]/g, '')) || 29.99;
    const size  = overlay.querySelector('.size-btn.active')?.textContent;
    const color = overlay.querySelector('.color-swatch.active')?.dataset.color;
    const variant = [size, color].filter(Boolean).join(' / ');
    if (window.addToCart) window.addToCart(name, price, variant);
    close();
  });
})();

/* ─── COUNTDOWN TIMER ────────────────────────────────────────── */
(function initCountdown() {
  const els = {
    h: document.querySelector('.countdown-hours'),
    m: document.querySelector('.countdown-minutes'),
    s: document.querySelector('.countdown-seconds'),
    d: document.querySelector('.countdown-days'),
  };
  if (!els.h) return;

  const target = new Date();
  target.setHours(target.getHours() + 47, target.getMinutes() + 23, target.getSeconds() + 15);
  const targetMs = target.getTime();

  function pad(n) { return String(n).padStart(2, '0'); }
  function flip(el, val) {
    if (el && el.textContent !== val) {
      el.classList.add('flip');
      el.textContent = val;
      setTimeout(() => el.classList.remove('flip'), 320);
    }
  }

  function tick() {
    const diff = Math.max(0, targetMs - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    flip(els.d, pad(d));
    flip(els.h, pad(h));
    flip(els.m, pad(m));
    flip(els.s, pad(s));
  }
  tick();
  setInterval(tick, 1000);
})();

/* ─── TESTIMONIALS SLIDER ────────────────────────────────────── */
(function initTestimonials() {
  const wrap  = document.querySelector('.testimonials-track');
  const dots  = document.querySelectorAll('.testi-dot');
  if (!wrap) return;
  const slides = wrap.querySelectorAll('.testimonial-slide');
  let current  = 0;
  let timer    = null;

  function goTo(idx) {
    current = (idx + slides.length) % slides.length;
    wrap.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startTimer() { clearInterval(timer); timer = setInterval(() => goTo(current + 1), 5500); }
  goTo(0); startTimer();
  dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); startTimer(); }));
})();

/* ─── SCROLL ANIMATIONS (AOS-lite) ──────────────────────────── */
(function initAOS() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('[data-aos]').forEach(el => el.classList.add('aos-animated'));
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = el.dataset.aosDelay || 0;
        setTimeout(() => el.classList.add('aos-animated'), +delay);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-aos]').forEach(el => obs.observe(el));
})();

/* ─── BACK TO TOP ────────────────────────────────────────────── */
(function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ─── STOCK BAR ANIMATION ────────────────────────────────────── */
(function initStockBar() {
  const fills = document.querySelectorAll('.stock-fill');
  if (!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.style.width = e.target.dataset.width || '65%'; obs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  fills.forEach(el => { el.style.width = '0%'; obs.observe(el); });
})();

/* ─── TOAST ──────────────────────────────────────────────────── */
window.showToast = function(msg, icon = '✓') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2900);
};

/* ─── SMOOTH SCROLL FOR ANCHOR LINKS ─────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const el = document.querySelector(id);
    if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

/* ─── VARIANT COLOR SWATCHES ─────────────────────────────────── */
document.addEventListener('click', e => {
  const swatch = e.target.closest('.variant-swatch');
  if (!swatch) return;
  const container = swatch.closest('.product-variants');
  if (container) { container.querySelectorAll('.variant-swatch').forEach(s => s.classList.remove('active')); swatch.classList.add('active'); }
});

/* ─── HEADER SEARCH (INLINE) ─────────────────────────────────── */
(function initHeaderSearch() {
  const form  = document.querySelector('.header-search-form');
  const input = form && form.querySelector('input');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) window.location.href = `shop.html?q=${encodeURIComponent(q)}`;
  });
})();

/* ─── LOOKBOOK HOVER EFFECT ──────────────────────────────────── */
document.querySelectorAll('.lookbook-item').forEach(item => {
  item.addEventListener('click', () => {
    showToast('Opening lookbook image…', '📸');
  });
});

/* ─── PRODUCT IMAGE HOVER (real img swap fallback) ───────────── */
document.querySelectorAll('.product-card').forEach(card => {
  const media = card.querySelector('.product-media');
  if (!media) return;
  // Add slight parallax on mouse move
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - .5) * 8;
    const y = ((e.clientY - rect.top)  / rect.height - .5) * 6;
    if (media) media.style.transform = `perspective(600px) rotateY(${x}deg) rotateX(${-y}deg) scale(1.02)`;
  });
  card.addEventListener('mouseleave', () => {
    if (media) media.style.transform = '';
  });
});

/* ─── NEWSLETTER FORM ────────────────────────────────────────── */
(function initNewsletter() {
  const form = document.querySelector('.newsletter-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('.newsletter-input');
    if (input && input.value.trim()) {
      showToast('🎉 Subscribed! Check your email for your discount.');
      input.value = '';
    }
  });
})();

/* ─── PARALLAX ON SCROLL ─────────────────────────────────────── */
(function initParallax() {
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (!parallaxEls.length) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        parallaxEls.forEach(el => {
          const rect   = el.getBoundingClientRect();
          const speed  = parseFloat(el.dataset.parallax) || 0.3;
          const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
          el.style.transform = `translateY(${offset}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

console.info('%cClotya Theme Loaded ✓', 'color:#c8a97e;font-size:14px;font-weight:bold;');
