/**
 * Mila Atelier progressive frontend interactions.
 */

function preloadHiddenTabImages() {
  document.querySelectorAll('.mila-main img, [role="tabpanel"] img').forEach((img) => {
    const src = img.currentSrc || img.getAttribute('src');
    img.loading = 'eager';
    img.decoding = 'sync';
    img.removeAttribute('loading');
    img.setAttribute('loading', 'eager');
    if (src && (!img.complete || img.naturalWidth === 0)) {
      img.src = src;
    }
  });
}

function initHeroSliders() {
  document.querySelectorAll('[data-mila-hero-slider]').forEach((root) => {
    const slides = [...root.querySelectorAll('[data-mila-slide-index]')];
    if (slides.length <= 1) return;

    const dots = [...root.querySelectorAll('[data-mila-hero-dot]')];
    const prevBtn = root.querySelector('[data-mila-hero-prev]');
    const nextBtn = root.querySelector('[data-mila-hero-next]');
    const intervalSec = Number.parseInt(root.dataset.autoplay || '5', 10);
    let current = 0;
    let timer = null;

    const goTo = (nextIndex) => {
      current = ((nextIndex % slides.length) + slides.length) % slides.length;
      slides.forEach((slide, idx) => {
        const active = idx === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        slide.querySelectorAll('a, button').forEach((el) => {
          if (active) el.removeAttribute('tabindex');
          else el.setAttribute('tabindex', '-1');
        });
      });
      dots.forEach((dot, idx) => {
        const active = idx === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    };

    const stopAuto = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const startAuto = () => {
      stopAuto();
      if (intervalSec > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        timer = window.setInterval(() => goTo(current + 1), intervalSec * 1000);
      }
    };

    prevBtn?.addEventListener('click', () => {
      goTo(current - 1);
      startAuto();
    });
    nextBtn?.addEventListener('click', () => {
      goTo(current + 1);
      startAuto();
    });
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goTo(idx);
        startAuto();
      });
    });

    root.addEventListener('mouseenter', stopAuto);
    root.addEventListener('mouseleave', startAuto);
    startAuto();
  });
}

function initHeaderSubmenuClose() {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('details.od-menu-sub[open]').forEach((details) => {
      details.removeAttribute('open');
    });
  });
}

function initCardSwatches() {
  document.addEventListener('click', (event) => {
    const dot = event.target.closest('.mila-swatch-dot');
    if (!dot) return;
    const group = dot.closest('.mila-card-swatches');
    if (!group) return;
    group.querySelectorAll('.mila-swatch-dot').forEach((btn) => {
      btn.classList.toggle('is-active', btn === dot);
    });
  });
}

function initBuyBoxColorSwatches() {
  const colorMap = {
    'đen': '#1e1e20',
    'trắng': '#ffffff',
    'trắng kem': '#f6f3ec',
    'xám': '#8e949e',
    'xám nhạt': '#cfd4dc',
    'xanh navy': '#1f3251',
    'xanh dương': '#5b86b8',
    'xanh nhạt': '#a6c8e8',
    'xanh ngọc': '#9ebbb3',
    'xanh mint': '#b7dac2',
    'xanh cốm': '#a3d977',
    'xanh rêu': '#6f775d',
    'đào nhạt': '#f4cfc6',
    'hồng phấn': '#f6cdd4',
    'đỏ đô': '#c93b3b',
    'tím': '#6d28d9',
    'be': '#ded6c8',
    'nâu': '#7c4a26',
    'nâu cát': '#c89b7b',
    'nâu cafe': '#8b684c',
    'vàng nắng': '#f5be5b',
  };

  document.querySelectorAll('[data-od-buy-box]').forEach((box) => {
    const groups = [...box.querySelectorAll('.space-y-1\\.5')];
    groups.forEach((group) => {
      const labelEl = group.querySelector(':scope > .text-sm.font-medium');
      if (!labelEl) return;
      const baseLabel = (labelEl.textContent || '').split(':')[0].trim();
      const lower = baseLabel.toLowerCase();
      const pills = [...group.querySelectorAll('.od-opt-pill[data-od-opt-idx]')];
      if (!pills.length) return;

      const isColor = lower.includes('màu') || lower.includes('color');
      if (isColor) {
        pills.forEach((btn) => {
          const val = (btn.getAttribute('data-od-opt-val') || btn.textContent || '').trim();
          const hex = colorMap[val.toLowerCase()] || '#64748b';
          btn.style.setProperty('--swatch-color', hex);
          btn.classList.add('mila-buybox-swatch');
          btn.setAttribute('title', val);
          btn.setAttribute('aria-label', `Màu ${val}`);
        });
      }

      const syncSelectedText = () => {
        const active = group.querySelector('.od-opt-pill[aria-pressed="true"], .od-opt-pill.od-opt-active');
        const selVal = active ? (active.getAttribute('data-od-opt-val') || active.textContent || '').trim() : '';
        if (selVal) {
          const nextLabel = [baseLabel, selVal].join(': ');
          labelEl.textContent = nextLabel;
        }
      };

      syncSelectedText();
      group.addEventListener('click', () => {
        window.requestAnimationFrame(syncSelectedText);
      });
    });
  });
}

function initStickyBuyBarReveal() {
  const bar = document.querySelector('[data-od-sticky-buy-bar]');
  const primaryCta = document.querySelector('[data-od-buy-box] [data-od-add-to-cart]');
  if (!bar || !primaryCta) return;

  const update = () => {
    const rect = primaryCta.getBoundingClientRect();
    const shouldShow = rect.bottom < 0;
    bar.classList.toggle('is-sticky-shown', shouldShow);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

function initShopFilterPolish() {
  document.querySelectorAll('form[data-od-facets]').forEach((form) => {
    const details = form.querySelector('details');
    if (details) {
      const hasActive = Boolean(form.querySelector('input:checked, select[name="category"] option[selected]:not([value=""])'));
      const urlHasParams = [...new URLSearchParams(window.location.search).keys()].some(
        (k) => !['sort', 'page'].includes(k)
      );
      if (!hasActive && !urlHasParams) {
        details.removeAttribute('open');
      }
    }

    form.querySelectorAll('fieldset').forEach((fs) => {
      const legendTxt = (fs.querySelector('legend')?.textContent || '').trim();
      const firstEmpty = fs.querySelector('select option[value=""]');
      if (firstEmpty && legendTxt && ['—', '----', 'Tất cả'].includes((firstEmpty.textContent || '').trim())) {
        firstEmpty.textContent = legendTxt;
      }
    });

    form.querySelectorAll('select[name="sort"], .mila-shop-inline-pills select[name="category"], .mila-shop-inline-pills select[name="tag"]').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.submit();
      });
    });
  });

  document.querySelectorAll('[data-mila-seo-toggle], .mila-seo-more-btn .od-btn').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      const box = btn.closest('.mila-catalog-story-box');
      if (!box) return;
      const expanded = box.classList.toggle('is-expanded');
      btn.textContent = expanded ? 'Thu gọn' : 'Xem thêm';
    });
  });
}

function initBundleAddAll() {
  document.querySelectorAll('[data-mila-bundle]').forEach((root) => {
    const items = [...root.querySelectorAll('[data-mila-bundle-item]')];
    const totalEl = root.querySelector('[data-mila-bundle-total]');
    const addBtn = root.querySelector('[data-mila-bundle-add]');
    const msgEl = root.querySelector('[data-mila-bundle-msg]');
    if (!items.length || !totalEl || !addBtn) return;

    const emptyMsg = root.getAttribute('data-msg-empty') || '';
    const addedTpl = root.getAttribute('data-msg-added') || '';
    const errMsg = root.getAttribute('data-msg-err') || '';

    const recalc = () => {
      let sum = 0;
      items.forEach((card) => {
        const chk = card.querySelector('[data-mila-bundle-chk]');
        if (chk && chk.checked) {
          sum += Number.parseInt(card.getAttribute('data-price-minor') || '0', 10) || 0;
        }
      });
      const formattedSum = sum.toLocaleString('vi-VN') + String.fromCharCode(8363);
      totalEl.textContent = formattedSum;
    };

    items.forEach((card) => {
      card.querySelector('[data-mila-bundle-chk]')?.addEventListener('change', recalc);
    });
    recalc();

    addBtn.addEventListener('click', async () => {
      const selected = items
        .filter((card) => card.querySelector('[data-mila-bundle-chk]')?.checked)
        .map((card) => Number.parseInt(card.getAttribute('data-variant-id') || '0', 10))
        .filter((vid) => vid > 0);
      if (!selected.length) {
        if (msgEl) msgEl.textContent = emptyMsg;
        return;
      }
      addBtn.disabled = true;
      try {
        let lastCart = null;
        for (const vid of selected) {
          const res = await fetch('/api/public/commerce/cart/items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ variant_id: vid, quantity: 1 }),
          });
          if (res.ok) lastCart = await res.json();
        }
        if (lastCart && typeof lastCart.item_count === 'number') {
          document.querySelectorAll('[data-od-cart-badge-count]').forEach((el) => {
            el.textContent = String(lastCart.item_count);
          });
        }
        const okTxt = addedTpl.replace('{n}', String(selected.length));
        if (msgEl) msgEl.textContent = okTxt;
      } catch (_) {
        if (msgEl) msgEl.textContent = errMsg;
      } finally {
        addBtn.disabled = false;
      }
    });
  });
}

function initStoreLocator() {
  document.querySelectorAll('[data-mila-store-locator]').forEach((root) => {
    const citySel = root.querySelector('[data-mila-store-city]');
    const distSel = root.querySelector('[data-mila-store-district]');
    const wardSel = root.querySelector('[data-mila-store-ward]');
    const items = [...root.querySelectorAll('.mila-store-item')];
    const emptyMsg = root.querySelector('[data-mila-store-empty]');
    if (!items.length) return;

    const filter = () => {
      const c = citySel?.value || '';
      const d = distSel?.value || '';
      const w = wardSel?.value || '';
      let visibleCount = 0;
      items.forEach((item) => {
        const ok =
          (!c || item.dataset.city === c) &&
          (!d || item.dataset.district === d) &&
          (!w || item.dataset.ward === w);
        item.hidden = !ok;
        if (ok) visibleCount += 1;
      });
      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
    };

    citySel?.addEventListener('change', filter);
    distSel?.addEventListener('change', filter);
    wardSel?.addEventListener('change', filter);
  });
}

function initMilaAtelier() {
  preloadHiddenTabImages();
  initHeroSliders();
  initHeaderSubmenuClose();
  initCardSwatches();
  initBuyBoxColorSwatches();
  initStickyBuyBarReveal();
  initShopFilterPolish();
  initBundleAddAll();
  initStoreLocator();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMilaAtelier, { once: true });
} else {
  initMilaAtelier();
}
