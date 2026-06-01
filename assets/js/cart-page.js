/* ── CART PAGE JS ─────────────────────────────────────────── */
'use strict';

(function initCartPage() {
  const tbody       = document.getElementById('cartTableBody');
  const emptyMsg    = document.getElementById('cartEmptyMsg');
  const subtotalEl  = document.getElementById('summarySubtotal');
  const taxEl       = document.getElementById('summaryTax');
  const totalEl     = document.getElementById('summaryTotal');
  const shippingEl  = document.getElementById('summaryShipping');
  const discountRow = document.getElementById('discountRow');
  const discountEl  = document.getElementById('discountAmt');
  const fillEl      = document.getElementById('shippingFill');
  const leftEl      = document.getElementById('shippingLeft');
  const barWrap     = document.getElementById('shippingBarWrap');
  const FREE_THRESH = 75;

  let cart     = JSON.parse(localStorage.getItem('clotya_cart') || '[]');
  let discount = 0;

  function save()   { localStorage.setItem('clotya_cart', JSON.stringify(cart)); }
  function fmt(n)   { return '$' + n.toFixed(2); }

  function updateCount() {
    const total = cart.reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => { el.textContent = total; el.style.display = total ? '' : 'none'; });
    const badge = document.querySelector('.cart-count-badge');
    if (badge) badge.textContent = total + (total === 1 ? ' item' : ' items');
  }

  function render() {
    if (!tbody) return;
    if (!cart.length) {
      tbody.innerHTML = '';
      emptyMsg && (emptyMsg.style.display = '');
      const table = document.querySelector('.cart-table');
      table && (table.style.display = 'none');
      const actionsRow = document.querySelector('.cart-actions-row');
      actionsRow && (actionsRow.style.display = 'none');
      updateSummary(0);
      return;
    }
    emptyMsg && (emptyMsg.style.display = 'none');
    const table = document.querySelector('.cart-table');
    table && (table.style.display = '');
    const actionsRow = document.querySelector('.cart-actions-row');
    actionsRow && (actionsRow.style.display = '');

    let subtotal = 0;
    tbody.innerHTML = cart.map((item, i) => {
      subtotal += item.price * item.qty;
      return `<tr>
        <td style="width:80px"><div class="cart-product-img prod-bg-${(i%8)+1}"></div></td>
        <td><div class="cart-product-cell"><div>
          <div class="cart-product-name">${item.name}</div>
          <div class="cart-product-variant">${item.variant || 'Default'}</div>
        </div></div></td>
        <td style="font-weight:500">${fmt(item.price)}</td>
        <td>
          <div class="cart-table-qty">
            <button class="cart-table-qty-btn" data-action="dec" data-idx="${i}">−</button>
            <span class="cart-table-qty-num">${item.qty}</span>
            <button class="cart-table-qty-btn" data-action="inc" data-idx="${i}">+</button>
          </div>
        </td>
        <td style="font-weight:600;color:var(--clr-accent)">${fmt(item.price * item.qty)}</td>
        <td><button class="cart-remove-btn" data-remove="${i}"><svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M6 18L18 6M6 6l12 12"/></svg></button></td>
      </tr>`;
    }).join('');

    // Events
    tbody.querySelectorAll('.cart-table-qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = +btn.dataset.idx;
        if (btn.dataset.action === 'inc') cart[idx].qty++;
        else cart[idx].qty = Math.max(1, cart[idx].qty - 1);
        save(); render(); updateCount();
      });
    });
    tbody.querySelectorAll('.cart-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        cart.splice(+btn.dataset.remove, 1);
        save(); render(); updateCount();
        showToast('Item removed from cart');
      });
    });

    updateSummary(subtotal);
  }

  function updateSummary(sub) {
    const discAmt  = discount > 0 ? sub * discount : 0;
    const taxed    = (sub - discAmt) * 0.08;
    const shipping = sub >= FREE_THRESH ? 0 : (sub > 0 ? 6.99 : 0);
    const total    = sub - discAmt + taxed + shipping;

    if (subtotalEl) subtotalEl.textContent = fmt(sub);
    if (taxEl)      taxEl.textContent = fmt(taxed);
    if (totalEl)    totalEl.textContent = fmt(total);
    if (shippingEl) shippingEl.textContent = shipping === 0 && sub > 0 ? 'Free' : (sub > 0 ? fmt(shipping) : '$0.00');

    if (discount > 0 && discountRow && discountEl) {
      discountRow.style.display = '';
      discountEl.textContent = '-' + fmt(discAmt);
    } else if (discountRow) {
      discountRow.style.display = 'none';
    }

    // Free shipping bar
    if (fillEl && leftEl && barWrap) {
      if (sub >= FREE_THRESH) {
        barWrap.innerHTML = '<div style="font-size:.78rem;color:var(--clr-green);font-weight:500">🎉 You\'ve unlocked free shipping!</div>';
      } else {
        const pct = Math.min(100, (sub / FREE_THRESH) * 100);
        fillEl.style.width = pct + '%';
        leftEl.textContent = fmt(FREE_THRESH - sub);
      }
    }
  }

  // Coupon
  document.getElementById('applyCoupon')?.addEventListener('click', () => {
    const code = document.getElementById('couponInput')?.value?.trim().toUpperCase();
    if (code === 'SUMMER50') { discount = 0.5; showToast('50% discount applied!'); }
    else if (code === 'CLOTYA10') { discount = 0.1; showToast('10% discount applied!'); }
    else { showToast('Invalid coupon code', '✕'); return; }
    render();
  });

  render();
  updateCount();
})();
