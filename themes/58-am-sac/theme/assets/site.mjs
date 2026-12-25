function initHeaderMenus() {
  const desktopSubmenus = () => Array.from(document.querySelectorAll('details.od-menu-sub[open]'));

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openDetails = desktopSubmenus();
    if (openDetails.length > 0) {
      openDetails.forEach((node) => node.removeAttribute('open'));
      event.stopPropagation();
    }
  }, true);

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    desktopSubmenus().forEach((node) => {
      if (!node.contains(target)) {
        node.removeAttribute('open');
      }
    });
  });
}

function initCompareSliders() {
  const widgets = document.querySelectorAll('[data-ams-compare]');
  widgets.forEach((widget) => {
    const range = widget.querySelector('.ams-compare-range');
    if (!(range instanceof HTMLInputElement)) return;

    const applyValue = (raw) => {
      const pct = Math.max(15, Math.min(85, Number(raw) || 50));
      widget.style.setProperty('--ams-split', `${pct}%`);
    };

    applyValue(range.value);
    range.addEventListener('input', () => applyValue(range.value));
    range.addEventListener('change', () => applyValue(range.value));
  });
}

function initProductSwatches() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const btn = target.closest('[data-ams-swatch]');
    if (!(btn instanceof HTMLButtonElement)) return;
    const card = btn.closest('[data-ams-pcard]');
    if (!card) return;

    card.querySelectorAll('[data-ams-swatch].is-active').forEach((node) => node.classList.remove('is-active'));
    btn.classList.add('is-active');

    const imgUrl = btn.getAttribute('data-swatch-img');
    const cardImg = card.querySelector('[data-ams-card-img]');
    if (imgUrl && cardImg instanceof HTMLImageElement) {
      cardImg.src = imgUrl;
    }

    const priceVal = btn.getAttribute('data-swatch-price');
    const priceEl = card.querySelector('[data-ams-card-price]');
    if (priceVal && priceEl) {
      priceEl.textContent = priceVal;
    }

    const compareVal = btn.getAttribute('data-swatch-compare') || '';
    const compareEl = card.querySelector('[data-ams-card-compare]');
    if (compareEl) {
      compareEl.textContent = compareVal;
      compareEl.toggleAttribute('hidden', !compareVal);
    }

    const vid = btn.getAttribute('data-swatch-vid');
    const quickAddBtn = card.querySelector('[data-ams-quick-add]');
    if (vid && quickAddBtn) {
      quickAddBtn.setAttribute('data-od-quick-add', vid);
    }
  });
}

function initFooterAccordions() {
  const sections = document.querySelectorAll('.ams-footer-acc');
  sections.forEach((sec) => {
    const heading = sec.querySelector('h3');
    if (!(heading instanceof HTMLElement)) return;
    heading.setAttribute('role', 'button');
    heading.setAttribute('tabindex', '0');
    heading.setAttribute('aria-expanded', 'false');

    const toggle = () => {
      if (window.innerWidth >= 768) return;
      const nextOpen = !sec.classList.contains('is-open');
      sec.classList.toggle('is-open', nextOpen);
      heading.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    };

    heading.addEventListener('click', toggle);
    heading.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggle();
      }
    });
  });
}

function initShopControls() {
  const toolbar = document.querySelector('.ams-shop-toolbar');
  if (!toolbar) return;

  const filterForm = toolbar.querySelector('[data-block-id="core/product-filters"]');
  const filterDetails = filterForm ? filterForm.querySelector('details') : null;
  if (filterDetails instanceof HTMLDetailsElement) {
    const params = new URLSearchParams(window.location.search);
    const hasFilter = ['category', 'on_sale', 'in_stock', 'stars'].some((k) => Boolean(params.get(k)));
    if (!hasFilter) {
      filterDetails.removeAttribute('open');
    }
  }

  const sortSelect = toolbar.querySelector('[data-block-id="core/product-sort"] select[name="sort"]');
  if (sortSelect instanceof HTMLSelectElement && sortSelect.form) {
    sortSelect.addEventListener('change', () => {
      sortSelect.form.requestSubmit ? sortSelect.form.requestSubmit() : sortSelect.form.submit();
    });
  }
}

function initTaxonomySort() {
  const taxSelect = document.querySelector('.od-commerce-taxonomy-archive [data-od-facets] select[name="sort"]');
  if (taxSelect instanceof HTMLSelectElement && taxSelect.form) {
    taxSelect.addEventListener('change', () => {
      taxSelect.form.requestSubmit ? taxSelect.form.requestSubmit() : taxSelect.form.submit();
    });
  }
}

function initStoreLocator() {
  const roots = document.querySelectorAll('[data-ams-stores]');
  roots.forEach((root) => {
    const citySel = root.querySelector('[data-ams-store-city]');
    const queryInp = root.querySelector('[data-ams-store-query]');
    const cards = Array.from(root.querySelectorAll('[data-ams-store-card]'));
    const panels = Array.from(root.querySelectorAll('[data-ams-stage-panel]'));

    const activateCard = (card) => {
      const idx = card.getAttribute('data-store-idx') || '0';
      cards.forEach((c) => c.classList.remove('is-active'));
      card.classList.add('is-active');
      panels.forEach((panel) => {
        panel.toggleAttribute('hidden', panel.getAttribute('data-ams-stage-panel') !== idx);
      });
    };

    const applyFilter = () => {
      const city = citySel instanceof HTMLSelectElement ? citySel.value.trim().toLowerCase() : '';
      const q = queryInp instanceof HTMLInputElement ? queryInp.value.trim().toLowerCase() : '';
      let firstVisible = null;
      cards.forEach((card) => {
        const cCity = (card.dataset.city || '').toLowerCase();
        const hay = `${card.dataset.name || ''} ${card.dataset.address || ''} ${cCity}`.toLowerCase();
        const match = (!city || cCity === city) && (!q || hay.includes(q));
        card.toggleAttribute('hidden', !match);
        if (match && !firstVisible) firstVisible = card;
      });
      if (firstVisible && !cards.some((c) => c.classList.contains('is-active') && !c.hasAttribute('hidden'))) {
        activateCard(firstVisible);
      }
    };

    cards.forEach((card) => {
      const btn = card.querySelector('[data-ams-store-select]');
      const handler = () => activateCard(card);
      if (btn) btn.addEventListener('click', handler);
      card.addEventListener('click', (event) => {
        if (!(event.target instanceof Element) || event.target.closest('button')) return;
        handler();
      });
    });

    if (citySel) citySel.addEventListener('change', applyFilter);
    if (queryInp) queryInp.addEventListener('input', applyFilter);
  });
}

function ensureImagesEager() {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (!img.closest('[hidden]')) {
      img.loading = 'eager';
    }
  });
}

const boot = () => {
  initHeaderMenus();
  initCompareSliders();
  initProductSwatches();
  initFooterAccordions();
  initShopControls();
  initTaxonomySort();
  initStoreLocator();
  ensureImagesEager();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
