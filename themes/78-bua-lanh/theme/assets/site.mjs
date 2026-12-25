function copyCouponText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  fallbackCopy(text);
  return Promise.resolve();
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch (_) {}
  ta.remove();
}

function initFooterAccordions() {
  const cols = document.querySelectorAll('.bl-footer-col-acc');
  cols.forEach((col) => {
    const h3 = col.querySelector('h3');
    if (!h3) return;
    h3.setAttribute('role', 'button');
    h3.setAttribute('tabindex', '0');
    h3.setAttribute('aria-expanded', col.classList.contains('is-open') ? 'true' : 'false');
    const toggle = () => {
      if (window.innerWidth >= 768) return;
      const next = !col.classList.contains('is-open');
      col.classList.toggle('is-open', next);
      h3.setAttribute('aria-expanded', next ? 'true' : 'false');
    };
    h3.addEventListener('click', toggle);
    h3.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        toggle();
      }
    });
  });
}

function initMenuEnhancements() {
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('details.od-menu-sub')) {
      document.querySelectorAll('details.od-menu-sub[open]').forEach((sub) => {
        sub.removeAttribute('open');
      });
    }
  });
}

function initShopEnhancements() {
  const sortSelects = document.querySelectorAll('.bl-shop-toolbar select[name="sort"]');
  sortSelects.forEach((sel) => {
    sel.addEventListener('change', () => {
      const form = sel.closest('form');
      if (form) {
        if (typeof form.requestSubmit === 'function') {
          form.requestSubmit();
        } else {
          form.submit();
        }
      }
    });
  });

  if (window.innerWidth < 1024) {
    document.querySelectorAll('.bl-shop-sidebar .od-commerce-facets details[open]').forEach((det) => {
      const hasChecked = det.querySelector('input:checked, select option[selected]:not([value=""])');
      if (!hasChecked) {
        det.removeAttribute('open');
      }
    });
  }

  document.querySelectorAll('.bl-shop-sidebar select[name="category"] option[value=""]').forEach((opt) => {
    if (opt.textContent.trim() === '—' || opt.textContent.trim() === '-') {
      opt.textContent = 'Tất cả danh mục';
    }
  });
}

function initStoreLocator() {
  const roots = document.querySelectorAll('[data-bl-store-locator]');
  roots.forEach((root) => {
    const citySel = root.querySelector('[data-bl-store-city]');
    const branchSel = root.querySelector('[data-bl-store-branch]');
    const cards = Array.from(root.querySelectorAll('[data-bl-store-card]'));
    const details = Array.from(root.querySelectorAll('[data-bl-store-detail]'));
    if (!cards.length) return;

    const selectCard = (card) => {
      const idx = card.getAttribute('data-index') || '0';
      cards.forEach((c) => {
        const active = c === card;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      details.forEach((d) => {
        d.hidden = d.getAttribute('data-bl-store-detail') !== idx;
      });
      if (branchSel) {
        branchSel.value = idx;
      }
    };

    cards.forEach((card) => {
      card.addEventListener('click', () => selectCard(card));
    });

    if (citySel) {
      citySel.addEventListener('change', () => {
        const city = citySel.value;
        let firstVisible = null;
        cards.forEach((card) => {
          const match = !city || card.getAttribute('data-city') === city;
          card.hidden = !match;
          if (match && !firstVisible) firstVisible = card;
        });
        if (firstVisible) selectCard(firstVisible);
      });
    }

    if (branchSel) {
      branchSel.addEventListener('change', () => {
        const idx = branchSel.value;
        if (!idx) return;
        const target = cards.find((c) => c.getAttribute('data-index') === idx);
        if (target) {
          target.hidden = false;
          selectCard(target);
        }
      });
    }
  });
}

function initProductStickyBar() {
  const sec = document.querySelector('.bl-product-sec');
  if (!sec) return;
  const bar = sec.querySelector('[data-od-sticky-buy-bar]');
  const btn = sec.querySelector('[data-od-add-to-cart]');
  if (!bar || !btn) return;
  const update = () => {
    const rect = btn.getBoundingClientRect();
    const show = window.innerWidth < 768 && rect.bottom < 72;
    bar.classList.toggle('is-visible', show);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

function initCouponStrip() {
  initFooterAccordions();
  initMenuEnhancements();
  initShopEnhancements();
  initStoreLocator();
  initProductStickyBar();

  document.addEventListener('click', (ev) => {
    const copyBtn = ev.target.closest('[data-bl-copy-code]');
    if (copyBtn) {
      const code = copyBtn.getAttribute('data-bl-copy-code') || '';
      const defLbl = copyBtn.getAttribute('data-bl-copy-default') || 'Sao chép';
      const doneLbl = copyBtn.getAttribute('data-bl-copy-done') || 'Đã sao chép';
      copyCouponText(code).then(() => {
        copyBtn.textContent = doneLbl;
        copyBtn.classList.add('is-copied');
        window.clearTimeout(copyBtn._blTimer);
        copyBtn._blTimer = window.setTimeout(() => {
          copyBtn.textContent = defLbl;
          copyBtn.classList.remove('is-copied');
        }, 2200);
      });
      return;
    }

    const infoBtn = ev.target.closest('[data-bl-coupon-info-toggle]');
    if (infoBtn) {
      const card = infoBtn.closest('.bl-coupon-card');
      const pop = card ? card.querySelector('[data-bl-coupon-popover]') : null;
      if (pop) {
        const nextHidden = !pop.hidden;
        document.querySelectorAll('[data-bl-coupon-popover]').forEach((el) => {
          el.hidden = true;
        });
        document.querySelectorAll('[data-bl-coupon-info-toggle]').forEach((btn) => {
          btn.setAttribute('aria-expanded', 'false');
        });
        pop.hidden = nextHidden;
        infoBtn.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
      }
      return;
    }

    if (!ev.target.closest('[data-bl-coupon-popover]')) {
      document.querySelectorAll('[data-bl-coupon-popover]').forEach((el) => {
        el.hidden = true;
      });
      document.querySelectorAll('[data-bl-coupon-info-toggle]').forEach((btn) => {
        btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    document.querySelectorAll('[data-bl-coupon-popover]').forEach((el) => {
      el.hidden = true;
    });
    document.querySelectorAll('[data-bl-coupon-info-toggle]').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
    });
    const openSubs = document.querySelectorAll('details.od-menu-sub[open]');
    if (openSubs.length) {
      openSubs.forEach((sub) => {
        sub.removeAttribute('open');
      });
      ev.preventDefault();
      ev.stopPropagation();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCouponStrip);
} else {
  initCouponStrip();
}