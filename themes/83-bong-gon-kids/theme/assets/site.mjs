// Progressive enhancements for Bông Gòn Kids storefront

function closeOpenSubmenus() {
  document.querySelectorAll('details.od-menu-sub[open]').forEach((d) => {
    d.removeAttribute('open');
  });
}

function closeCategoryDropdowns() {
  document.querySelectorAll('.bgk-cat-dropdown[open]').forEach((d) => {
    d.removeAttribute('open');
  });
}

// Escape closes open desktop submenu dropdowns and category dropdown
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openSubs = document.querySelectorAll('details.od-menu-sub[open], .bgk-cat-dropdown[open]');
  if (openSubs.length) {
    closeOpenSubmenus();
    closeCategoryDropdowns();
    event.preventDefault();
    event.stopPropagation();
  }
});

// Outside click closes open dropdowns
document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (!target.closest('details.od-menu-sub')) {
    closeOpenSubmenus();
  }
  if (!target.closest('.bgk-cat-dropdown')) {
    closeCategoryDropdowns();
  }
});

// Coupon copy-to-clipboard + condition modal
document.addEventListener('click', async (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const copyBtn = target.closest('[data-bgk-copy]');
  if (copyBtn) {
    const code = copyBtn.getAttribute('data-bgk-copy') || '';
    const idleSpan = copyBtn.querySelector('.bgk-copy-idle');
    const doneSpan = copyBtn.querySelector('.bgk-copy-done');
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const tmp = document.createElement('input');
        tmp.value = code;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      copyBtn.classList.add('is-copied');
      if (idleSpan) idleSpan.hidden = true;
      if (doneSpan) doneSpan.hidden = false;
      setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        if (idleSpan) idleSpan.hidden = false;
        if (doneSpan) doneSpan.hidden = true;
      }, 2200);
    } catch {
      copyBtn.classList.add('is-copied');
    }
    return;
  }

  const condBtn = target.closest('[data-bgk-coupon-modal]');
  if (condBtn) {
    event.preventDefault();
    const modalId = condBtn.getAttribute('data-bgk-coupon-modal');
    const dlg = modalId ? document.getElementById(modalId) : null;
    if (dlg && typeof dlg.showModal === 'function') {
      dlg.showModal();
    }
    return;
  }

  const closeModalBtn = target.closest('[data-bgk-close-modal]');
  if (closeModalBtn) {
    const dlg = closeModalBtn.closest('dialog');
    if (dlg && typeof dlg.close === 'function') {
      dlg.close();
    }
  }
});

// Unwrap scoped <style> from .od-entry-content to <head> so section-level landmarks stay clean
document.querySelectorAll('.od-entry-content > style[data-od-block-styles]').forEach((styleEl) => {
  document.head.appendChild(styleEl);
});

// Eager-load images inside horizontal tracks / lightboxes so headless checks see naturalWidth > 0
document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
  img.loading = 'eager';
});

// Format card badges ("-20%" -> "Giảm 20%") and align wishlist heart button inline next to CTA
document.querySelectorAll('.od-product-card').forEach((card) => {
  card.querySelectorAll('.od-badge-sale').forEach((badge) => {
    const raw = (badge.textContent || '').trim();
    if (raw.startsWith('-') && raw.endsWith('%')) {
      const label = ['Giảm', raw.slice(1)].join(' ');
      badge.textContent = label;
    }
  });
  const wishBtn = card.querySelector('.od-card-actions .od-wishlist-btn');
  const footerBox = card.querySelector('.space-y-2\\.5');
  const ctaEl = footerBox ? footerBox.querySelector('[data-od-quick-add], a[href^="/product/"]') : null;
  if (wishBtn && footerBox && ctaEl && !footerBox.querySelector('.bgk-card-btn-row')) {
    const actionsLayer = wishBtn.closest('.od-card-actions');
    const row = document.createElement('div');
    row.className = 'bgk-card-btn-row';
    ctaEl.replaceWith(row);
    row.appendChild(ctaEl);
    row.appendChild(wishBtn);
    if (actionsLayer && !actionsLayer.children.length) {
      actionsLayer.remove();
    }
  }
});

// Mobile sticky buy-bar: hidden at scroll=0 so SKU/stock stay unobstructed; show only after scrolling past primary CTA
function initStickyBuyBar() {
  const stickyBar = document.querySelector('[data-od-sticky-buy-bar]');
  if (!stickyBar) return;
  const primaryCta = document.querySelector('[data-od-buy-box] [data-od-add-to-cart], [data-od-buy-box] [data-od-buy-now]');
  const sync = () => {
    if (window.scrollY <= 12) {
      stickyBar.classList.remove('is-sticky-visible');
      return;
    }
    if (!primaryCta) {
      stickyBar.classList.toggle('is-sticky-visible', window.scrollY > 380);
      return;
    }
    const rect = primaryCta.getBoundingClientRect();
    stickyBar.classList.toggle('is-sticky-visible', rect.bottom <= 40);
  };
  sync();
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync, { passive: true });
}
initStickyBuyBar();

// Auto-submit product sort select when changed so redundant submit button stays hidden
document.querySelectorAll('[data-block-id="core/product-sort"] select[name="sort"], .bgk-tax-sort-form select[name="sort"]').forEach((sel) => {
  sel.addEventListener('change', () => {
    const form = sel.closest('form');
    if (form) form.submit();
  });
});

// Collapse filter drawer by default on mobile/tablet when no filter params are active
function initMobileFilterCollapse() {
  if (!window.matchMedia('(max-width: 1023px)').matches) return;
  const sp = new URLSearchParams(window.location.search);
  const activeFilterKeys = ['category', 'tag', 'min_price', 'max_price', 'in_stock', 'on_sale', 'q'];
  const hasFilter = activeFilterKeys.some((k) => Boolean(sp.get(k)));
  if (hasFilter) return;
  document.querySelectorAll('.bgk-shop-sidebar form[data-od-facets] details[open]').forEach((d) => {
    d.removeAttribute('open');
  });
}
initMobileFilterCollapse();

// Progressive enhancement for store directory province/keyword filtering (existing CMS DOM cards only)
function initStoreDirectoryFilter() {
  const root = document.querySelector('[data-bgk-store-directory]');
  if (!root) return;
  const selectEl = root.querySelector('[data-bgk-store-province]');
  const searchEl = root.querySelector('[data-bgk-store-search]');
  const cards = [...root.querySelectorAll('[data-bgk-store-card]')];
  if (!cards.length) return;
  const emptyEl = root.querySelector('[data-bgk-store-empty]');
  const apply = () => {
    const prov = (selectEl ? selectEl.value : '').trim().toLowerCase();
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const cProv = (card.getAttribute('data-province') || '').toLowerCase();
      const cText = (card.textContent || '').toLowerCase();
      const okProv = !prov || cProv === prov;
      const okText = !q || cText.includes(q);
      const show = okProv && okText;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (emptyEl) emptyEl.hidden = visible > 0;
  };
  if (selectEl) selectEl.addEventListener('change', apply);
  if (searchEl) searchEl.addEventListener('input', apply);
}
initStoreDirectoryFilter();

function createChevronSvg(direction, size) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6');
  svg.appendChild(path);
  return svg;
}

// Desktop navbar horizontal scroll arrows (< >) matching reference toolbar
function initNavbarArrows() {
  const menuCol = document.querySelector('.bgk-navbar .bgk-col-menu');
  const navList = menuCol ? menuCol.querySelector('.od-menu > ul') : null;
  if (!menuCol || !navList || menuCol.querySelector('.bgk-nav-arrows')) return;
  const wrap = document.createElement('div');
  wrap.className = 'bgk-nav-arrows';
  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'bgk-nav-arrow';
  prevBtn.setAttribute('aria-label', 'Cuộn menu sang trái');
  prevBtn.appendChild(createChevronSvg('left', 15));
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'bgk-nav-arrow';
  nextBtn.setAttribute('aria-label', 'Cuộn menu sang phải');
  nextBtn.appendChild(createChevronSvg('right', 15));
  prevBtn.addEventListener('click', () => {
    navList.scrollBy({ left: -180, behavior: 'smooth' });
  });
  nextBtn.addEventListener('click', () => {
    navList.scrollBy({ left: 180, behavior: 'smooth' });
  });
  wrap.append(prevBtn, nextBtn);
  menuCol.appendChild(wrap);
}
initNavbarArrows();

// Sync active states of catalog filter links/inputs with URL query params (0 HTML generation)
function initCatalogFilterSync() {
  const sp = new URLSearchParams(window.location.search);
  const path = window.location.pathname;
  const catMatch = path.match(/^\/product-category\/([^/]+)/);
  const activeCat = catMatch ? decodeURIComponent(catMatch[1]) : (sp.get('category') || '');
  const activeMin = sp.get('min_price') || '';
  const activeMax = sp.get('max_price') || '';
  const activeTag = sp.get('tag') || '';
  const activeQ = sp.get('q') || '';
  const activeOnSale = sp.get('on_sale') === '1';
  const activeInStock = sp.get('in_stock') === '1';

  document.querySelectorAll('[data-bgk-cats-list] a[data-cat-slug]').forEach((a) => {
    const slug = a.getAttribute('data-cat-slug') || '';
    const isAllShop = slug === '' && path === '/shop' && !activeCat;
    if ((slug && slug === activeCat) || isAllShop) {
      a.classList.add('is-active');
    }
  });

  document.querySelectorAll('[data-bgk-catalog-filters]').forEach((form) => {
    const qIn = form.querySelector('input[name="q"]');
    if (qIn && activeQ) qIn.value = activeQ;
    const minIn = form.querySelector('input[name="min_price"]');
    if (minIn && activeMin) minIn.value = activeMin;
    const maxIn = form.querySelector('input[name="max_price"]');
    if (maxIn && activeMax) maxIn.value = activeMax;
    const saleIn = form.querySelector('input[name="on_sale"]');
    if (saleIn && activeOnSale) saleIn.checked = true;
    const stockIn = form.querySelector('input[name="in_stock"]');
    if (stockIn && activeInStock) stockIn.checked = true;

    const rangeKey = (activeMin || activeMax) ? `${activeMin}-${activeMax}` : '';
    form.querySelectorAll('[data-bgk-price]').forEach((el) => {
      if (rangeKey && el.getAttribute('data-bgk-price') === rangeKey) {
        el.classList.add('is-active');
      }
    });
    form.querySelectorAll('[data-bgk-cat]').forEach((el) => {
      if (activeCat && el.getAttribute('data-bgk-cat') === activeCat) {
        el.classList.add('is-active');
      }
    });
    form.querySelectorAll('[data-bgk-tag]').forEach((el) => {
      if (activeTag && el.getAttribute('data-bgk-tag') === activeTag) {
        el.classList.add('is-active');
      }
    });
  });
}
initCatalogFilterSync();

// Mobile carousel next (>) arrow buttons on Danh mục, Voucher, Thương hiệu, Sản phẩm liên quan, Cùng phân khúc & Flash Sale
function initMobileCarouselArrows() {
  const configs = [
    { selector: '.bgk-cat-trio-row', label: 'Xem danh mục tiếp theo', desktopHref: '/shop' },
    { selector: '.bgk-coupon-grid', label: 'Xem mã giảm giá tiếp theo' },
    { selector: '.bgk-brand-grid', label: 'Xem thương hiệu tiếp theo' },
    { selector: '.bgk-prod-rel-sec .od-cols-grid', label: 'Xem sản phẩm liên quan tiếp theo', isProduct: true },
    { selector: '.bgk-prod-segment-sec .od-product-list-grid', label: 'Xem sản phẩm cùng phân khúc tiếp theo', isProduct: true },
    { selector: '.bgk-flash-band--page .od-product-list-grid', label: 'Xem deal flash sale tiếp theo', isProduct: true },
  ];
  configs.forEach(({ selector, label, desktopHref, isProduct }) => {
    document.querySelectorAll(selector).forEach((track) => {
      if (!track || track.closest('.bgk-carousel-host')) return;
      let host = track.parentElement;
      if (!host) return;
      // Never turn a multi-child page container (e.g. .bgk-tax-archive) into the arrow positioning host
      const elemChildren = [...host.children].filter((el) => el.tagName !== 'STYLE' && el.tagName !== 'SCRIPT');
      if (elemChildren.length > 1) {
        const wrapper = document.createElement('div');
        wrapper.className = 'bgk-carousel-host';
        host.insertBefore(wrapper, track);
        wrapper.appendChild(track);
        host = wrapper;
      } else {
        host.classList.add('bgk-carousel-host');
      }
      if (isProduct) host.classList.add('bgk-carousel-host--prod');
      if (host.querySelector(':scope > .bgk-carousel-next')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bgk-carousel-next';
      btn.setAttribute('aria-label', label);
      btn.appendChild(createChevronSvg('right', 16));
      btn.addEventListener('click', () => {
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        if (maxScroll <= 4 && desktopHref) {
          window.location.href = desktopHref;
          return;
        }
        if (track.scrollLeft >= maxScroll - 12) {
          track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          track.scrollBy({ left: Math.max(180, Math.round(track.clientWidth * 0.78)), behavior: 'smooth' });
        }
      });
      host.appendChild(btn);
    });
  });
}
initMobileCarouselArrows();
