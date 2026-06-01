/* ── PRODUCT PAGE JS ──────────────────────────────────────── */
'use strict';

// Gallery
(function() {
  const mainImgs = document.querySelectorAll('.gallery-main-img');
  const thumbs   = document.querySelectorAll('.gallery-thumb');
  if (!mainImgs.length) return;
  let current = 0;

  function goTo(idx) {
    mainImgs[current].classList.remove('active');
    thumbs[current].classList.remove('active');
    current = (idx + mainImgs.length) % mainImgs.length;
    mainImgs[current].classList.add('active');
    thumbs[current].classList.add('active');
  }

  thumbs.forEach((t, i) => t.addEventListener('click', () => goTo(i)));
  document.querySelector('.gallery-prev')?.addEventListener('click', () => goTo(current - 1));
  document.querySelector('.gallery-next')?.addEventListener('click', () => goTo(current + 1));

  // Keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });
})();

// Color selection
document.querySelectorAll('.color-options .color-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    document.querySelectorAll('.color-options .color-swatch').forEach(s => s.classList.remove('active'));
    sw.classList.add('active');
    const label = document.getElementById('selectedColor');
    if (label) label.textContent = sw.dataset.color || sw.title || '';
  });
});

// Size selection
document.querySelectorAll('.size-options .size-btn').forEach(btn => {
  if (btn.disabled) return;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.size-options .size-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const label = document.getElementById('selectedSize');
    if (label) label.textContent = btn.textContent.trim();
  });
});

// Qty
const qtyInput = document.getElementById('qtyInput');
document.getElementById('qtyDec')?.addEventListener('click', () => {
  if (qtyInput && +qtyInput.value > 1) qtyInput.value = +qtyInput.value - 1;
});
document.getElementById('qtyInc')?.addEventListener('click', () => {
  if (qtyInput) qtyInput.value = +qtyInput.value + 1;
});

// Add to Cart
document.getElementById('addToCartBtn')?.addEventListener('click', () => {
  const name    = document.querySelector('.product-detail-name')?.textContent?.trim() || 'Product';
  const price   = parseFloat(document.querySelector('.price-large')?.textContent?.replace(/[^0-9.]/g,'')) || 89;
  const size    = document.querySelector('.size-options .size-btn.active')?.textContent?.trim() || 'M';
  const color   = document.querySelector('.color-options .color-swatch.active')?.dataset.color || '';
  const qty     = parseInt(document.getElementById('qtyInput')?.value) || 1;
  const variant = [size, color].filter(Boolean).join(' / ');
  if (window.addToCart) {
    for (let i = 0; i < qty; i++) window.addToCart(name, price, variant);
  }
});

// Tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const pane = document.getElementById('tab-' + btn.dataset.tab);
    if (pane) pane.classList.add('active');
  });
});
