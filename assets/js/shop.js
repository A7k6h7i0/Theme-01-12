/* ── SHOP PAGE JS ─────────────────────────────────────────── */
'use strict';

// View toggle
(function() {
  const grid = document.getElementById('shopGrid');
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (btn.dataset.view === 'list') grid.classList.add('list-view');
      else grid.classList.remove('list-view');
    });
  });
})();

// Mobile filter toggle
(function() {
  const btn     = document.getElementById('mobileFilterBtn');
  const sidebar = document.querySelector('.shop-sidebar');
  const backdrop = document.querySelector('.overlay-backdrop');
  if (!btn || !sidebar) return;
  btn.addEventListener('click', () => {
    sidebar.classList.add('open');
    backdrop && backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  });
  backdrop && backdrop.addEventListener('click', () => {
    sidebar.classList.remove('open');
    document.body.style.overflow = '';
  });
})();

// Sidebar section toggle
document.querySelectorAll('.sidebar-toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const target   = document.getElementById(targetId);
    if (!target) return;
    const collapsed = target.style.display === 'none';
    target.style.display = collapsed ? '' : 'none';
    btn.classList.toggle('collapsed', !collapsed);
  });
});

// Price range
(function() {
  const minSlider   = document.getElementById('priceMin');
  const maxSlider   = document.getElementById('priceMax');
  const minLabel    = document.getElementById('priceMinLabel');
  const maxLabel    = document.getElementById('priceMaxLabel');
  if (!minSlider) return;

  function update() {
    let min = +minSlider.value, max = +maxSlider.value;
    if (min > max) [min, max] = [max, min];
    minLabel.textContent = '$' + min;
    maxLabel.textContent = '$' + max;
  }
  minSlider.addEventListener('input', update);
  maxSlider.addEventListener('input', update);
})();

// Size buttons in sidebar
document.querySelectorAll('.sidebar-size').forEach(btn => {
  btn.addEventListener('click', () => btn.classList.toggle('active'));
});

// Color buttons in sidebar
document.querySelectorAll('.sidebar-color-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// Sort
document.getElementById('sortSelect')?.addEventListener('change', function() {
  const grid = document.getElementById('shopGrid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.product-card')];
  const getPrice = c => parseFloat(c.querySelector('.price-current')?.textContent.replace(/[^0-9.]/g,'')) || 0;
  const getRating = c => c.querySelectorAll('.stars').length;
  if (this.value === 'price-asc')  cards.sort((a,b) => getPrice(a) - getPrice(b));
  if (this.value === 'price-desc') cards.sort((a,b) => getPrice(b) - getPrice(a));
  cards.forEach(c => { c.style.opacity='0'; c.style.transform='translateY(8px)'; });
  cards.forEach(c => grid.appendChild(c));
  requestAnimationFrame(() => {
    cards.forEach((c,i) => {
      setTimeout(() => { c.style.opacity='1'; c.style.transform='translateY(0)'; }, i*30);
    });
  });
});

// Pagination
document.querySelectorAll('.page-num').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.page-num').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    window.scrollTo({ top: document.querySelector('.shop-layout').offsetTop - 100, behavior: 'smooth' });
  });
});

// Clear filters
document.querySelectorAll('#clearFilters, #clearFilters2').forEach(btn => {
  btn?.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-check input').forEach(i => i.checked = false);
    document.querySelectorAll('.sidebar-size').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.sidebar-color-btn').forEach(b => b.classList.remove('active'));
    showToast('All filters cleared');
  });
});
